
const $=s=>document.querySelector(s), icons={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',checklist:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="m8 10 1 1 2-3m2 2h3m-8 6 1 1 2-3m2 2h3"/>',heart:'<path d="M20.8 8.5c0 4.6-8.8 10-8.8 10s-8.8-5.4-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/>',food:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M20 3c-4 2-5 6-5 10h5m0-10v18"/>',car:'<path d="m5 11 2-6h10l2 6M3 17v-4l2-2h14l2 2v4H3Zm2 0v3m14-3v3M6 14h2m8 0h2"/>',book:'<path d="M12 6c-3-3-6-3-9-2v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2v15"/>',image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 5-5 4 4 4-6 5 6"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM9 12l2 2 4-4"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-9 13h6"/>',plus:'<path d="M12 5v14M5 12h14"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4 4L19 6"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',tool:'<path d="M14 6a5 5 0 0 0-6 6L3 17l4 4 5-5a5 5 0 0 0 6-6l-4 2-2-2z"/>'};const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]||icons.grid}</svg>`;document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));

icons.edit = '<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14z"/>';
icons.trash = '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sections = [['home','Tổng quan','home'],['calendar','Lịch gia đình','calendar'],['tasks','Việc cần làm','checklist'],['health','Sức khỏe','heart'],['kitchen','Bếp & mua sắm','food'],['house','Nhà cửa','tool'],['family','Thành viên','users'],['memories','Kỷ niệm','image'],['documents','Giấy tờ','shield'],['vehicle','Phương tiện','car'],['goals','Mục tiêu','target'],['apps','Ứng dụng','grid'],['settings','Cài đặt','settings']];
const map = Object.fromEntries(sections.map(s => [s[0], s]));
const descriptions = { health:'Lịch khám & chăm sóc', kitchen:'Thực đơn & đi chợ', house:'Bảo trì & bảo hành', memories:'Những ngày đáng nhớ', documents:'Tài liệu quan trọng', vehicle:'Bảo dưỡng & chi phí', goals:'Điều muốn đạt được' };
const people = [['B','Bố','Thành viên'],['M','Mẹ','Thành viên'],['T','Bạn','Quản trị viên'],['E','Em','Thành viên']];
const todayKey = () => { const d = new Date(); return dateKey(d.getFullYear(), d.getMonth(), d.getDate()); };
function dateKey(y,m,d) { return `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }
const fmt = d => d ? d.split('-').reverse().join('/') : 'Chưa đặt ngày';
const initial = new Date();
let state = {tasks:[], apps:[], version:1}, loaded = false, current = 'home', filter = 'all', query = '', year = initial.getFullYear(), month = initial.getMonth(), selected = todayKey(), edit, lastFocus, confirmAction, toastTimer;
const avatar = (p,i) => `<span class="avatar person-${i}" title="${p[1]}">${p[0]}</span>`;
const navItem = s => `<button class="nav-item" data-go="${s[0]}">${icon(s[2])}<span>${s[1]}</span>${s[0]==='tasks'?'<span class="nav-count" id="navCount">0</span>':''}</button>`;
$('#nav').innerHTML = sections.slice(0,3).map(navItem).join('');
$('#houseNav').innerHTML = sections.filter(s=>['health','kitchen','house','family'].includes(s[0])).map(navItem).join('');
$('#personal').innerHTML = sections.filter(s=>['memories','documents','vehicle','goals','settings'].includes(s[0])).map(navItem).join('');
$('#bottomNav').innerHTML = [sections[0],sections[1],sections[2],map.apps,['more','Tiện ích','grid']].map(s=>`<button data-go="${s[0]}">${icon(s[2])}<span>${s[1]}</span></button>`).join('');
const moduleHtml = () => Object.keys(descriptions).map(k=>`<button class="module" data-go="${k}"><span class="module-icon ${k}">${icon(map[k][2])}</span><span><b>${map[k][1]}</b><small>${descriptions[k]}</small></span><span class="module-arrow">${icon('right')}</span></button>`).join('');
$('#modules').innerHTML = moduleHtml();
$('#members').innerHTML = people.map(avatar).join('');
const dateLine = $('.date-line');
dateLine.lastChild.textContent = ' ' + new Intl.DateTimeFormat('vi-VN', {weekday:'long',day:'2-digit',month:'long'}).format(initial);

async function api(path, method='GET', body) {
  const response = await fetch(`/api/${path}`, {method, headers:body === undefined ? {} : {'Content-Type':'application/json'}, body:body === undefined ? undefined : JSON.stringify(body)});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Không thể thực hiện thao tác.');
  return result;
}
function toast(message, undo) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message; $('#toast').classList.add('show');
  $('#undo').hidden = !undo;
  $('#undo').onclick = undo ? async () => { $('#undo').disabled = true; try { await undo(); $('#undo').hidden = true; } catch(error) { toast(error.message); } finally { $('#undo').disabled = false; } } : null;
  toastTimer = setTimeout(() => { $('#toast').classList.remove('show'); $('#undo').hidden = true; }, undo ? 15000 : 6000);
}
const sorted = tasks => [...tasks].sort((a,b) => Number(a.done)-Number(b.done) || (a.due || '9999').localeCompare(b.due || '9999') || b.createdAt.localeCompare(a.createdAt));
function taskMarkup(t, tools=false) {
  const today = todayKey(), overdue = !t.done && t.due && t.due < today;
  return `<div class="task ${t.done?'done':''}"><button class="check" role="checkbox" aria-checked="${t.done}" aria-label="${esc(t.title)}" data-task="${esc(t.id)}"><span>${t.done?icon('check'):''}</span></button><div class="task-body"><b>${esc(t.title)}</b><small>${t.due===today?'Hôm nay':fmt(t.due)}</small>${t.note?`<small class="task-note" title="${esc(t.note)}">${esc(t.note)}</small>`:''}</div><span class="task-status ${t.done?'complete':overdue?'overdue':t.due===today?'due':''}">${t.done?'Đã xong':overdue?'Quá hạn':t.due===today?'Hôm nay':'Chưa xong'}</span>${tools?`<div class="task-tools"><button class="icon-btn" data-edit-task="${esc(t.id)}" aria-label="Sửa ${esc(t.title)}">${icon('edit')}</button><button class="icon-btn" data-delete-task="${esc(t.id)}" aria-label="Xóa ${esc(t.title)}">${icon('trash')}</button></div>`:''}</div>`;
}
function filteredTasks() {
  return sorted(state.tasks.filter(t => (filter==='all'||(filter==='open'?!t.done:t.done)) && `${t.title} ${t.note}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi'))));
}
function renderTasks() {
  const done = state.tasks.filter(t=>t.done).length, remaining = state.tasks.length-done;
  $('#taskList').innerHTML = filteredTasks().slice(0,5).map(t=>taskMarkup(t)).join('') || '<div class="empty">Chưa có công việc trong mục này. Thêm một việc cho gia đình mình nhé.</div>';
  $('#taskCount').textContent = `${done}/${state.tasks.length}`;
  $('#taskProgress').style.width = `${state.tasks.length?done/state.tasks.length*100:0}%`;
  $('#taskRemaining').textContent = `${remaining} việc chưa xong`;
  $('#navCount').textContent = remaining;
  document.querySelectorAll('[data-filter]').forEach(b=>{ b.classList.toggle('active',b.dataset.filter===filter); b.setAttribute('aria-pressed',b.dataset.filter===filter); });
}
function renderCalendar() {
  const first = (new Date(year,month,1).getDay()+6)%7, days = new Date(year,month+1,0).getDate();
  $('#month').textContent = `Tháng ${month+1}, ${year}`;
  const tasks = state.tasks.filter(t=>t.due && !t.done);
  let html = ['T2','T3','T4','T5','T6','T7','CN'].map(d=>`<span class="weekday">${d}</span>`).join('') + '<span></span>'.repeat(first);
  for(let d=1;d<=days;d++) {
    const key = dateKey(year,month,d);
    html += `<button class="day ${key===selected?'selected':''} ${key===todayKey()?'today':''} ${tasks.some(t=>t.due===key)?'event':''}" aria-label="Ngày ${fmt(key)}" aria-pressed="${key===selected}" data-date="${key}">${d}</button>`;
  }
  $('#calendar').innerHTML = html;
  $('#selectedDate').textContent = selected===todayKey()?'Sắp tới':'Từ ngày '+fmt(selected);
  $('#events').innerHTML = sorted(tasks.filter(t=>t.due>=selected)).slice(0,3).map((t,i)=>`<div class="event-row"><div class="event-date"><b>${t.due.slice(-2)}</b><small>TH ${Number(t.due.slice(5,7))}</small></div><div class="event-copy"><b>${esc(t.title)}</b><small>Công việc đến hạn</small></div><span class="event-dot e${i}"></span></div>`).join('') || '<div class="empty">Chưa có công việc đến hạn.</div>';
}
const orderedApps = () => [...state.apps].sort((a,b) => (a.id==='perlora'?-2:a.id==='lexora'?-1:0)-(b.id==='perlora'?-2:b.id==='lexora'?-1:0));
const appLogos = { perlora:'/assets/perlora-emblem.webp', lexora:'/assets/lexora-emblem.webp' };
function renderApps() {
  const apps = orderedApps();
  $('#appCards').innerHTML = apps.map(a=>`<article class="app-card"><span class="app-mark ${appLogos[a.id]?'app-logo':a.icon==='book'?'lex':''}">${appLogos[a.id]?`<img src="${appLogos[a.id]}" alt="" width="54" height="54">`:icon(a.icon)}</span><div class="app-copy"><h3>${esc(a.name)}</h3><p>${esc(a.description)}</p></div><div class="app-bottom"><a class="app-open" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" aria-label="Mở ${esc(a.name)} trong tab mới">Mở ứng dụng ${icon('arrow')}</a></div></article>`).join('') || '<p class="empty">Chưa có ứng dụng. Thêm liên kết trong mục Quản lý.</p>';
  $('#appNav').innerHTML = apps.map(a=>`<a class="nav-item" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer"><span class="app-nav-icon">${icon(a.icon)}</span><span class="app-nav-label">${esc(a.name)}</span></a>`).join('');
}
function taskToolbar() { return `<div class="detail-toolbar"><div class="filters" aria-label="Lọc công việc">${[['all','Tất cả'],['open','Chưa xong'],['done','Đã xong']].map(([value,label])=>`<button data-filter="${value}" class="${value===filter?'active':''}" aria-pressed="${value===filter}">${label}</button>`).join('')}</div><input type="search" id="task-search" aria-label="Tìm công việc" placeholder="Tìm công việc…" value="${esc(query)}"></div>`; }
function renderTaskDetail() {
  const list = $('#detailTaskList');
  if (!list) return;
  list.innerHTML = filteredTasks().map(t=>taskMarkup(t,true)).join('') || '<div class="empty">Chưa có công việc phù hợp.</div>';
  $('#task-search-summary').textContent = `${filteredTasks().length} việc đang hiển thị`;
}
function settingsMarkup() {
  return `<section class="settings-section"><h3>Dữ liệu trên máy này</h3><p>Faedra lưu công việc và liên kết ứng dụng trong SQLite. Các trình duyệt truy cập máy này dùng chung dữ liệu.</p><div class="setting-fact"><span>Nơi lưu</span><span class="settings-code">runtime/faedra.sqlite</span></div><p class="muted small">Bản local chưa có tài khoản hoặc phân quyền gia đình. Các hồ sơ Bố, Mẹ, Bạn và Em trong giao diện là minh họa từ thiết kế.</p></section><section class="settings-section"><h3>Sao lưu & khôi phục</h3><p>Tải bản sao để lưu giữ hoặc chuyển máy. Chỉ chứa dữ liệu Faedra, không bao gồm dữ liệu Perlora và Lexora.</p><div class="backup-actions"><a class="secondary" href="/api/backup" download>Tải bản sao lưu</a><button class="secondary" id="import-button">Nhập bản sao lưu</button><input id="import-file" type="file" accept=".json,application/json" hidden></div></section><section class="settings-section"><h3>Chạy hệ sinh thái</h3><p>Trong thư mục Faedra, chạy <code class="settings-code">node scripts/ecosystem.mjs</code> để mở cùng Perlora và Lexora. Thêm lệnh của ứng dụng con trong <code class="settings-code">ecosystem.json</code>.</p><p class="muted small">Mỗi ứng dụng giữ dữ liệu và đăng nhập riêng. Perlora vẫn dùng Supabase hiện có.</p></section>`;
}
function renderDetail() {
  const target = $('#detailContent');
  if(current==='tasks') { target.innerHTML = taskToolbar()+'<div id="detailTaskList"></div><p class="task-search-summary" id="task-search-summary"></p>'; renderTaskDetail(); }
  else if(current==='calendar') target.innerHTML = '<p class="muted app-intro">Lịch hiển thị các công việc có hạn làm. Thêm hoặc sửa công việc để cập nhật lịch.</p>'+sorted(state.tasks.filter(t=>t.due)).map(t=>taskMarkup(t,true)).join('');
  else if(current==='apps') target.innerHTML = `<p class="muted app-intro">Quản lý liên kết đến các ứng dụng riêng của bạn. Thêm app mới để mở rộng hệ sinh thái Faedra.</p><div class="app-list">${orderedApps().map(a=>`<article class="app-config"><h3>${esc(a.name)}</h3><p class="muted small">${esc(a.description)}</p><p class="small">${esc(a.url)}</p><div class="app-management"><button class="secondary" data-edit-app="${esc(a.id)}">Sửa liên kết</button><button class="secondary" data-delete-app="${esc(a.id)}">Gỡ liên kết</button><a class="primary" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">Mở ứng dụng</a></div></article>`).join('')}</div>`;
  else if(current==='settings') target.innerHTML = settingsMarkup();
  else if(current==='family') target.innerHTML = '<p class="muted app-intro">Các hồ sơ minh họa từ bản thiết kế. Chưa có tài khoản và chia sẻ dữ liệu theo thành viên.</p>'+people.map((p,i)=>`<div class="record">${avatar(p,i)}<div><b>${p[1]}</b><small>${p[2]}</small></div></div>`).join('');
  else if(current==='more') target.innerHTML = '<div class="module-grid">'+moduleHtml()+'</div><div class="detail-links">'+navItem(map.apps)+navItem(map.family)+navItem(map.settings)+'</div>';
  else target.innerHTML = `<div class="unavailable"><h3>${map[current]?.[1] || 'Không gian gia đình'}</h3><p>Không gian này được giữ theo thiết kế và sẽ được bổ sung ở các bản tiếp theo.</p><p>Hiện bạn có thể quản lý việc cần làm và các ứng dụng đã liên kết.</p><button class="secondary" data-go="apps">Đến ứng dụng</button></div>`;
}
function go(key,updateHash=true) {
  if(!map[key] && key!=='more') key='home';
  current = key;
  document.querySelectorAll('[data-go]').forEach(b=>{
    b.classList.toggle('active',b.dataset.go===key);
    if(b.classList.contains('nav-item')||b.closest('#bottomNav')) { if(b.dataset.go===key) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); }
  });
  $('#homePanel').hidden = key!=='home'; $('#detailPanel').hidden = key==='home';
  $('#crumb').textContent = map[key]?.[1] || 'Tiện ích';
  $('#pageTitle').textContent = key==='home'?'Chào buổi sáng, cả nhà!':map[key]?.[1]||'Tiện ích gia đình';
  $('#subtitle').textContent = key==='home'?'Một ngày mới để chăm sóc những người mình yêu thương.':key==='apps'?'Quản lý liên kết đến các ứng dụng riêng của bạn.':descriptions[key]||'Không gian chung của gia đình mình.';
  $('#detailTitle').textContent = map[key]?.[1]||'Tất cả tiện ích';
  $('#detailAdd').hidden = !['tasks','calendar','apps'].includes(key);
  $('#detailAdd').textContent = key==='apps'?'+ Thêm ứng dụng':'+ Thêm mới';
  $('#add').hidden = !['home','tasks','calendar','apps'].includes(key);
  $('#add').innerHTML = icon('plus') + (key==='apps'?' Thêm ứng dụng':' Tạo mới');
  $('#add').disabled = !loaded;
  document.title = `${map[key]?.[1] || 'Tiện ích'} · Faedra`;
  if(key!=='home') renderDetail();
  if(updateHash && location.hash!=='#'+key) location.hash=key;
  if(updateHash) window.scrollTo({top:0,behavior:'instant'});
}
function render() {
  renderTasks(); renderCalendar(); renderApps();
  const pending = sorted(state.tasks.filter(t=>!t.done && t.due && t.due<=todayKey()));
  $('#notificationContent').innerHTML = pending.length ? pending.slice(0,5).map(t=>`<p>${esc(t.title)} · ${fmt(t.due)}</p>`).join('') : '<p>Chưa có công việc cần nhắc hôm nay.</p>';
  $('.notification i').hidden = !pending.length;
  if(current!=='home') renderDetail();
}
async function refresh() {
  try { state = await api('state'); loaded=true; $('#connection-error').hidden=true; render(); $('#add').disabled=false; }
  catch(error) { $('#connection-error').hidden=false; throw error; }
}
function field(label,name,value,options='') { return `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${options}></label>`; }
function openEditor(kind,item,due='') {
  if(!loaded) return toast('Đợi kết nối Faedra rồi thử lại.');
  lastFocus=document.activeElement; edit={kind,item};
  $('#editor-error').textContent='';
  $('#editor-title').textContent=`${item?'Sửa':'Thêm'} ${kind==='tasks'?'việc':'ứng dụng'}`;
  $('#editor-save').textContent=kind==='tasks'?'Lưu công việc':'Lưu ứng dụng';
  $('#editor-fields').innerHTML = kind==='tasks'
    ? field('Việc cần làm','title',item?.title||'','required maxlength="160" autocomplete="off" placeholder="Ví dụ: Thanh toán tiền điện"') + field('Hạn làm · tùy chọn','due',item?.due||due,'type="date" min="1900-01-01" max="9999-12-31"') + `<label class="field">Ghi chú · tùy chọn<textarea name="note" maxlength="2000" rows="3">${esc(item?.note||'')}</textarea></label>`
    : field('Tên ứng dụng','name',item?.name||'','required maxlength="60"') + field('Địa chỉ ứng dụng','url',item?.url||'','type="url" required maxlength="2048" placeholder="http://localhost:5173"') + '<p class="muted small">Dùng URL HTTP/HTTPS. Ứng dụng mở trong tab riêng và giữ dữ liệu, đăng nhập riêng.</p>' + `<label class="field">Mô tả ngắn<textarea name="description" maxlength="200" rows="2">${esc(item?.description||'')}</textarea></label><label class="field">Biểu tượng<select name="icon">${[['grid','Ứng dụng'],['wallet','Tài chính'],['book','Học tập'],['heart','Chăm sóc'],['home','Gia đình']].map(([value,label])=>`<option value="${value}" ${item?.icon===value?'selected':''}>${label}</option>`).join('')}</select></label>`;
  $('#editor').showModal(); $('#editor-fields input').focus();
}
$('#editor-close').onclick = $('#editor-cancel').onclick = () => $('#editor').close();
$('#editor').addEventListener('close',()=>{ if(lastFocus?.isConnected) lastFocus.focus(); else $('#add').focus(); });
$('#editor-form').onsubmit = async event => {
  event.preventDefault(); const {kind,item}=edit, data=Object.fromEntries(new FormData(event.currentTarget));
  if(kind==='tasks') data.done=item?.done||false;
  $('#editor-save').disabled=true; $('#editor-error').textContent='';
  try { await api(`${kind}${item?'/'+item.id:''}`,item?'PUT':'POST',data); await refresh(); $('#editor').close(); toast('Đã lưu.'); }
  catch(error) { $('#editor-error').textContent=error.message; }
  finally { $('#editor-save').disabled=false; }
};
function confirm(title,message,label,action) {
  lastFocus=document.activeElement; confirmAction=action;
  $('#confirm-title').textContent=title; $('#confirm-message').textContent=message; $('#confirm-submit').textContent=label; $('#confirm-error').textContent='';
  $('#confirm-dialog').showModal(); $('#confirm-cancel').focus();
}
$('#confirm-cancel').onclick=()=>$('#confirm-dialog').close();
$('#confirm-dialog').addEventListener('close',()=>{ if(lastFocus?.isConnected) lastFocus.focus(); else $('#add').focus(); });
$('#confirm-form').onsubmit=async event=>{
  event.preventDefault(); $('#confirm-submit').disabled=true;
  try { await confirmAction(); $('#confirm-dialog').close(); }
  catch(error) { $('#confirm-error').textContent=error.message; }
  finally { $('#confirm-submit').disabled=false; }
};
$('#add').onclick=$('#detailAdd').onclick=()=>openEditor(current==='apps'?'apps':'tasks',null,current==='calendar'?selected:'');
$('#retry').onclick=()=>refresh().catch(()=>{});
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(button?.disabled) return;
  const goButton=event.target.closest('[data-go]');
  if(goButton) go(goButton.dataset.go);
  const d=button?.dataset;
  if(!d) return;
  if(d.add) openEditor('tasks',null,d.add==='calendar'?selected:'');
  if(d.filter) { filter=d.filter; renderTasks(); if(current==='tasks') { renderDetail(); $('#detailContent [data-filter="'+filter+'"]').focus(); } }
  if(d.date) { selected=d.date; renderCalendar(); document.querySelector('[data-date="'+selected+'"]').focus(); }
  if(d.editTask) openEditor('tasks',state.tasks.find(t=>t.id===d.editTask));
  if(d.editApp) openEditor('apps',state.apps.find(a=>a.id===d.editApp));
  if(d.task) {
    const task=state.tasks.find(t=>t.id===d.task); button.disabled=true;
    try { await api('tasks/'+task.id,'PUT',{...task,done:!task.done}); await refresh(); const selector=current==='home'?'#taskList':'#detailContent'; const replacement=$(selector+' [data-task="'+task.id+'"]'); (replacement||$('#add')).focus(); toast(task.done?'Đã chuyển về chưa xong.':'Đã hoàn thành công việc.'); }
    catch(error) {button.disabled=false;toast(error.message);}
  }
  if(d.deleteTask) {
    const task=state.tasks.find(t=>t.id===d.deleteTask); button.disabled=true;
    try { await api('tasks/'+task.id,'DELETE'); await refresh(); toast('Đã xóa công việc.',async()=>{await api('tasks','POST',task);await refresh();toast('Đã khôi phục công việc.');}); $('#detailAdd').focus(); }
    catch(error) {button.disabled=false;toast(error.message);}
  }
  if(d.deleteApp) { const app=state.apps.find(a=>a.id===d.deleteApp); confirm(`Gỡ ${app.name}?`,'Chỉ gỡ liên kết khỏi Faedra. Ứng dụng và dữ liệu của nó vẫn còn trên máy.','Gỡ liên kết',async()=>{await api('apps/'+app.id,'DELETE');await refresh();toast('Đã gỡ liên kết.');}); }
  if(button.id==='import-button') $('#import-file').click();
});
document.addEventListener('input',event=>{if(event.target.id==='task-search') {query=event.target.value;renderTaskDetail();}});
$('#prev').onclick=()=>{if(--month<0){month=11;year--;} selected=dateKey(year,month,1);renderCalendar();};
$('#next').onclick=()=>{if(++month>11){month=0;year++;} selected=dateKey(year,month,1);renderCalendar();};
$('#notify').onclick=()=>{const p=$('#notifications');p.hidden=!p.hidden;$('#notify').setAttribute('aria-expanded',!p.hidden);};
$('#profile').onclick=()=>go('family');
document.addEventListener('click',event=>{if(!event.target.closest('#notifications,#notify')){$('#notifications').hidden=true;$('#notify').setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){$('#notifications').hidden=true;$('#notify').setAttribute('aria-expanded','false');}});
const fold=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
function searchRender() {const q=fold($('#searchInput').value.trim()),items=[...sections,...orderedApps().map(a=>['apps',a.name,a.icon])];$('#searchResults').innerHTML=items.filter(x=>fold(x[1]).includes(q)).map(x=>`<button class="search-result" data-result="${x[0]}">${icon(x[2])}<span>${esc(x[1])}</span>${icon('right')}</button>`).join('')||'<p class="empty">Không tìm thấy tiện ích phù hợp.</p>';}
let searchFocus;
function searchOpen() {if($('#editor').open||$('#confirm-dialog').open||$('#searchDialog').open)return;searchFocus=document.activeElement;$('#searchInput').value='';searchRender();$('#searchDialog').showModal();$('#searchInput').focus();}
$('#searchTrigger').onclick=searchOpen;
$('#searchClose').onclick=()=>$('#searchDialog').close();
$('#searchInput').oninput=searchRender;
$('#searchDialog').addEventListener('click',event=>{const b=event.target.closest('[data-result]');if(b){$('#searchDialog').close();go(b.dataset.result);}});
$('#searchDialog').addEventListener('close',()=>searchFocus?.focus());
document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();searchOpen();}});
function download(data,name) {const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
document.addEventListener('change',async event=>{
  if(event.target.id!=='import-file')return;
  const file=event.target.files[0];event.target.value='';if(!file)return;
  if(file.size>2_000_000)return toast('Bản sao lưu tối đa 2 MB.');
  let data;try{data=JSON.parse(await file.text());}catch{return toast('Không đọc được tệp JSON.');}
  if(data?.version!==1||!Array.isArray(data.tasks)||!Array.isArray(data.apps))return toast('Đây chưa phải bản sao lưu Faedra hợp lệ.');
  confirm('Thay thế dữ liệu Faedra?',`Nhập ${data.tasks.length} công việc và ${data.apps.length} ứng dụng. Dữ liệu hiện tại sẽ được thay thế; một bản sao được tải xuống trước khi nhập.`,'Sao lưu và khôi phục',async()=>{const old=await api('state');download(old,`faedra-truoc-khoi-phuc-${Date.now()}.json`);await api('restore','POST',data);await refresh();toast('Đã khôi phục dữ liệu.');});
});
window.addEventListener('hashchange',()=>{const key=location.hash.slice(1)||'home';if(key!=='main'&&key!==current)go(key,false);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#editor').open&&!$('#confirm-dialog').open)refresh().catch(()=>{});});
go(location.hash.slice(1)||'home',false);refresh().catch(()=>{});
