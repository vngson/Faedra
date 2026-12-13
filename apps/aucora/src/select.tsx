'use client';
import {useEffect,useLayoutEffect,useRef,useState,Fragment,createContext,useContext,type ReactNode,type SelectHTMLAttributes} from 'react';
const updates=new WeakMap<HTMLSelectElement,()=>void>();
const Active=createContext<{id:string;set:(id:string)=>void}>({id:'',set:()=>{}});
export function SelectProvider({children}:{children:ReactNode}){const[id,set]=useState('');return <Active.Provider value={{id,set}}>{children}</Active.Provider>;}
export function syncControls(root:ParentNode){root.querySelectorAll('select').forEach(select=>updates.get(select)?.());}
export function initControls(root:ParentNode){syncControls(root);}
const Chevron=()=> <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 8 4 4 4-4"/></svg>;
const Check=()=> <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>;
export default function Select({id,children,searchable=false,...props}:SelectHTMLAttributes<HTMLSelectElement>&{id:string;searchable?:boolean}){
 const [query,setQuery]=useState('');
 const searchInput=useRef<HTMLInputElement>(null);
 const native=useRef<HTMLSelectElement>(null),button=useRef<HTMLButtonElement>(null),root=useRef<HTMLDivElement>(null),typed=useRef({text:'',time:0});
 const [options,setOptions]=useState<{label:string;note:string;value:string;disabled:boolean;group:string}[]>([]),[selected,setSelected]=useState(0),[index,setIndex]=useState(0);const[invalid,setInvalid]=useState(false);const active=useContext(Active),opened=active.id===id;const[placement,setPlacement]=useState({top:false,height:260});
 useEffect(()=>{const select=native.current!;const sync=()=>{active.set('');setOptions([...select.options].map(o=>({label:o.textContent||'',note:o.dataset.note||'',value:o.value,disabled:o.disabled||(o.parentElement instanceof HTMLOptGroupElement&&o.parentElement.disabled),group:o.parentElement instanceof HTMLOptGroupElement?o.parentElement.label:''})));setSelected(select.selectedIndex);setIndex(Math.max(0,select.selectedIndex));if(select.validity.valid)setInvalid(false);};updates.set(select,sync);sync();return()=>{updates.delete(select);};},[children,props.value,props.defaultValue]);
 useLayoutEffect(()=>{if(!opened||!button.current||!root.current)return;const bounds=button.current.getBoundingClientRect(),frame=root.current.closest('.preferences-scroll,.family-form-body,dialog')?.getBoundingClientRect()||{top:0,bottom:innerHeight},list=root.current.querySelector<HTMLElement>('.select-menu'),below=Math.min(innerHeight,frame.bottom)-bounds.bottom-16,above=bounds.top-Math.max(0,frame.top)-16,up=below<Math.min(list?.scrollHeight||220,220)&&above>below;setPlacement({top:up,height:Math.max(80,Math.min(260,up?above:below))});},[opened]);
 useLayoutEffect(()=>{if(!opened)return;const list=root.current?.querySelector<HTMLElement>('.select-menu'),option=list?.querySelector<HTMLElement>('[aria-selected="true"]');if(list&&option)list.scrollTop=Math.max(0,option.offsetTop-(list.clientHeight-option.clientHeight)/2);},[opened,placement.height,selected,options]);
 useEffect(()=>{if(!opened)return;const outside=(event:Event)=>{if(!root.current?.contains(event.target as Node))active.set('');};const close=()=>active.set('');const scroll=(event:Event)=>{if(!root.current?.querySelector('.select-menu')?.contains(event.target as Node))close();};document.addEventListener('pointerdown',outside);document.addEventListener('focusin',outside);document.addEventListener('close',close,true);document.addEventListener('scroll',scroll,true);window.addEventListener('resize',close);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);document.removeEventListener('close',close,true);document.removeEventListener('scroll',scroll,true);window.removeEventListener('resize',close);};},[opened,active]);
 useLayoutEffect(()=>{
   if(!searchable)return;
   if(opened)searchInput.current?.focus({preventScroll:true});
   else setQuery('');
 },[opened,searchable]);
 const close=()=>{active.set('');button.current?.focus();};
 const commit=(next:number)=>{if(!options[next]||options[next].disabled)return;setInvalid(false);native.current!.value=options[next].value;setSelected(next);setIndex(next);close();native.current!.dispatchEvent(new Event('change',{bubbles:true}));};
 const highlight=(next:number,direction=1)=>{for(let count=0;count<options.length&&options[next]?.disabled;count++)next=(next+direction+options.length)%options.length;setIndex(next);requestAnimationFrame(()=>document.getElementById(`${id}-option-${next}`)?.scrollIntoView({block:'nearest'}));};
 const fold=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
 const matches=(label:string,text:string)=>fold(label).includes(fold(text.trim()));
 function searchKey(event:React.KeyboardEvent<HTMLInputElement>){
   if(event.nativeEvent.isComposing)return;
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();return;}
   if(event.key==='Enter'){event.preventDefault();if(index>=0)commit(index);return;}
   if(!['ArrowDown','ArrowUp'].includes(event.key))return;
   event.preventDefault();
   const direction=event.key==='ArrowDown'?1:-1;
   for(let step=1;step<=options.length;step++){
     const next=(index+direction*step+options.length)%options.length;
     if(!options[next].disabled&&matches(options[next].label,query)){highlight(next);break;}
   }
 }
 function key(event:React.KeyboardEvent<HTMLButtonElement>){const k=event.key;if(k==='Escape'){if(opened){event.preventDefault();event.stopPropagation();close();}return;}if(['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape'].includes(k))event.preventDefault();if(k==='Tab'){active.set('');return;}if(k==='Enter'||k===' '){if(opened)commit(index);else active.set(id);return;}if(k==='ArrowDown'||k==='ArrowUp'){active.set(id);highlight(opened?(index+(k==='ArrowDown'?1:-1)+options.length)%options.length:Math.max(0,selected),k==='ArrowUp'?-1:1);return;}if(k==='Home'||k==='End'){active.set(id);highlight(k==='Home'?0:options.length-1,k==='Home'?1:-1);return;}if(k.length===1&&!event.ctrlKey&&!event.metaKey){const now=Date.now();typed.current={text:(now-typed.current.time<700?typed.current.text:'')+k.toLocaleLowerCase('vi'),time:now};const found=options.findIndex(o=>!o.disabled&&fold(o.label).startsWith(fold(typed.current.text)));if(found>=0){active.set(id);highlight(found);}}}
 return <><select {...props} id={`${id}-native`} ref={native} hidden tabIndex={-1} onInvalid={event=>{props.onInvalid?.(event);event.preventDefault();setInvalid(true);active.set(id);button.current?.focus();}}>{children}</select><div className="aucora-select" data-placement={placement.top?'top':'bottom'} ref={root}><button ref={button} type="button" id={id} className="select-trigger" role="combobox" disabled={!options.length||props.disabled} aria-labelledby={props['aria-labelledby']||(props['aria-label']?undefined:`${id}-label`)} aria-label={props['aria-label']} aria-required={props.required||undefined} aria-invalid={invalid||props['aria-invalid']||undefined} aria-haspopup="listbox" aria-expanded={opened} aria-controls={`${id}-options`} aria-activedescendant={opened?`${id}-option-${index}`:undefined} onClick={()=>{setIndex(Math.max(0,selected));active.set(opened?'':id);}} onKeyDown={key}><span className="select-value">{options[selected]?.label||''}</span><Chevron/></button><div className="select-menu" style={{maxHeight:placement.height}} id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} hidden={!opened} onPointerDown={event=>{if(event.target!==searchInput.current)event.preventDefault();}}>
 {searchable&&<input ref={searchInput} type="search" className="select-search" placeholder="Tìm quan hệ…" aria-label="Tìm quan hệ" autoComplete="off" value={query} onKeyDown={searchKey} onChange={event=>{
   const text=event.target.value;
   setQuery(text);
   setIndex(options.findIndex(option=>!option.disabled&&matches(option.label,text)));
   event.currentTarget.parentElement!.scrollTop=0;
 }}/>}
 {searchable&&index<0&&<div className="select-group-label" role="status">Không tìm thấy quan hệ</div>}
 {options.map((option,i)=>query&&!matches(option.label,query)?null:<Fragment key={option.value}>{!query&&option.group&&option.group!==options[i-1]?.group&&<div className="select-group-label" role="presentation">{option.group}</div>}<div id={`${id}-option-${i}`} className={'select-option'+(i===index?' is-highlighted':'')+(i===selected?' selected':'')} role="option" aria-disabled={option.disabled||undefined} aria-selected={i===selected} onPointerMove={()=>{if(!option.disabled)setIndex(i);}} onClick={()=>commit(i)}><span className="select-option-copy"><span>{option.label}</span>{option.note&&<small>{option.note}</small>}</span><Check/></div></Fragment>)}</div>{invalid&&<span className="select-validation" role="alert">Chọn một giá trị.</span>}</div></>;
}
