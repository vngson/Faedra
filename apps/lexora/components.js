const chevron = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 8 4 4 4-4"/></svg>';
const check = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>';
const selects = new Set();
let activeSelect;

// Keep the native select as the form value; only the Lexora control is exposed to users.
class LexoraSelect {
  constructor(select) {
    this.select = select;
    this.options = [...select.options];
    this.index = select.selectedIndex;
    this.opened = false;
    this.typed = '';
    const id = select.id;
    const label = document.querySelector(`label[for="${id}"]`);
    label.id ||= `${id}-label`;
    select.id = `${id}-native`;
    select.hidden = true;
    select.tabIndex = -1;
    this.root = document.createElement('div');
    this.root.className = 'lexora-select';
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.id = id;
    this.button.className = 'select-trigger';
    this.button.setAttribute('role', 'combobox');
    this.button.setAttribute('aria-labelledby', label.id);
    this.button.setAttribute('aria-haspopup', 'listbox');
    this.button.setAttribute('aria-expanded', 'false');
    this.button.setAttribute('aria-controls', `${id}-options`);
    this.value = document.createElement('span');
    this.value.className = 'select-value';
    this.button.append(this.value);
    this.button.insertAdjacentHTML('beforeend', chevron);
    this.list = document.createElement('div');
    this.list.id = `${id}-options`;
    this.list.className = 'select-menu';
    this.list.setAttribute('role', 'listbox');
    this.list.setAttribute('aria-labelledby', label.id);
    this.list.hidden = true;
    // Keep focus on the combobox while choosing a non-focusable option.
    this.list.addEventListener('pointerdown',event=>event.preventDefault());
    this.rows = this.options.map((option,index) => {
      const row = document.createElement('div');
      row.id = `${id}-option-${index}`;
      row.className = 'select-option';
      row.setAttribute('role','option');
      const text = document.createElement('span');
      text.className = 'select-option-copy';
      const title = document.createElement('span');
      title.textContent = option.textContent;
      text.append(title);
      if(option.dataset.note){
        const note = document.createElement('small');
        note.textContent = option.dataset.note;
        text.append(note);
      }
      row.append(text);
      row.insertAdjacentHTML('beforeend',check);
      row.addEventListener('pointermove',()=>this.highlight(index));
      row.addEventListener('click',()=>this.commit(index));
      this.list.append(row);
      return row;
    });
    select.after(this.root);
    this.root.append(this.button,this.list);
    this.button.addEventListener('click',()=>this.opened?this.close():this.open());
    this.button.addEventListener('keydown',event=>this.keydown(event));
    select.addEventListener('change',()=>this.sync());
    selects.add(this);
    this.sync();
  }

  sync() {
    if(this.options.length!==this.select.options.length||this.options.some((o,i)=>o!==this.select.options[i])){
      this.options=[...this.select.options];this.list.replaceChildren();
      this.rows=this.options.map((option,index)=>{
        const row=document.createElement('div');row.id=`${this.button.id}-option-${index}`;row.className='select-option';row.setAttribute('role','option');
        const text=document.createElement('span');text.className='select-option-copy';const title=document.createElement('span');title.textContent=option.textContent;text.append(title);
        if(option.dataset.note){const note=document.createElement('small');note.textContent=option.dataset.note;text.append(note);}
        row.append(text);row.insertAdjacentHTML('beforeend',check);row.addEventListener('pointermove',()=>this.highlight(index));row.addEventListener('click',()=>this.commit(index));this.list.append(row);return row;
      });
    }
    this.index = this.select.selectedIndex;
    this.value.textContent = this.options[this.index]?.textContent || 'Chọn một mục';
    this.button.disabled = this.select.disabled || !this.options.length;
    this.rows.forEach((row,index)=>row.setAttribute('aria-selected',String(index===this.index)));
  }

  open(index = this.select.selectedIndex) {
    if(this.button.disabled)return;
    activeSelect?.close();
    activeSelect = this;
    this.opened = true;
    this.list.hidden = false;
    this.button.setAttribute('aria-expanded','true');
    const bounds = this.button.getBoundingClientRect();
    const dialog = this.root.closest('dialog');
    const frame = (this.root.closest('.preferences-scroll')||dialog)?.getBoundingClientRect() || {top:0,bottom:innerHeight};
    const below = Math.min(innerHeight,frame.bottom)-bounds.bottom-16;
    const above = bounds.top-Math.max(0,frame.top)-16;
    const upwards = below < Math.min(this.list.scrollHeight,220) && above > below;
    this.root.dataset.placement = upwards?'top':'bottom';
    this.list.style.maxHeight = `${Math.max(80,Math.min(260,upwards?above:below))}px`;
    this.highlight(index);
  }

  highlight(index) {
    this.index = Math.max(0,Math.min(this.options.length-1,index));
    this.rows.forEach((row,i)=>row.classList.toggle('is-highlighted',i===this.index));
    if(this.opened){
      this.button.setAttribute('aria-activedescendant',this.rows[this.index].id);
      const row = this.rows[this.index];
      const top = row.offsetTop;
      if(top < this.list.scrollTop)this.list.scrollTop=top;
      else if(top+row.offsetHeight>this.list.scrollTop+this.list.clientHeight)this.list.scrollTop=top+row.offsetHeight-this.list.clientHeight;
    }
  }

  commit(index) {
    this.select.selectedIndex=index;
    this.select.dispatchEvent(new Event('change',{bubbles:true}));
    this.close();
    this.button.focus({preventScroll:true});
  }

  close() {
    this.opened=false;
    this.list.hidden=true;
    this.button.setAttribute('aria-expanded','false');
    this.button.removeAttribute('aria-activedescendant');
    this.typed='';
    if(activeSelect===this)activeSelect=null;
  }

  keydown(event) {
    const key=event.key;
    if(key==='Tab'){this.close();return;}
    if(key==='Escape'&&this.opened){event.preventDefault();event.stopPropagation();this.close();return;}
    if(['ArrowDown','ArrowUp','Home','End'].includes(key)){
      event.preventDefault();
      if(!this.opened)this.open();
      else if(key==='ArrowDown')this.highlight((this.index+1)%this.options.length);
      else if(key==='ArrowUp')this.highlight((this.index-1+this.options.length)%this.options.length);
      if(key==='Home')this.highlight(0);
      if(key==='End')this.highlight(this.options.length-1);
    }else if(key==='Enter'||key===' '){
      event.preventDefault();
      if(this.opened)this.commit(this.index);else this.open();
    }else if(key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      event.preventDefault();
      if(!this.opened)this.open();
      this.typed=(Date.now()-(this.typedAt||0)>700?'':this.typed)+key;
      this.typedAt=Date.now();
      const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
      const index=this.options.findIndex(option=>normalize(option.textContent).startsWith(normalize(this.typed)));
      if(index>=0)this.highlight(index);
    }
  }
}

export function initControls(root=document) {
  root.querySelectorAll('select:not([data-lexora-select])').forEach(select=>{
    select.dataset.lexoraSelect='true';
    new LexoraSelect(select);
  });
}

export function syncControls(root=document) {
  for(const control of selects)if(root.contains(control.select)){control.close();control.sync();}
}

document.addEventListener('pointerdown',event=>{
  if(activeSelect&&!activeSelect.root.contains(event.target))activeSelect.close();
});
document.addEventListener('focusin',event=>{
  if(activeSelect&&!activeSelect.root.contains(event.target))activeSelect.close();
});
document.addEventListener('close',event=>{
  for(const control of selects)if(event.target.contains(control.root))control.close();
},true);
window.addEventListener('resize',()=>activeSelect?.close());
document.addEventListener('scroll',event=>{if(activeSelect&&!activeSelect.list.contains(event.target))activeSelect.close();},true);
