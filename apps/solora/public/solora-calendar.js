(async function () {
  const $ = id => document.getElementById(id),
    icons = {
      home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
      inbox: '<path d="M4 4h16l2 12v4H2v-4z"/><path d="M2 16h6l2 3h4l2-3h6"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      flag: '<path d="M5 21V4m0 1c6-5 8 5 14 0v10c-6 5-8-5-14 0"/>',
      'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
      bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
      'chevron-down': '<path d="m6 9 6 6 6-6"/>',
      'chevron-right': '<path d="m9 6 6 6-6 6"/>',
      'chevron-left': '<path d="m15 6-6 6 6 6"/>',
      'arrow-left': '<path d="m10 5-7 7 7 7M3 12h18"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="m10 2-1 3-3 1-3-1-1 3 2 2v4l-2 2 1 3 3-1 3 1 1 3h4l1-3 3-1 3 1 1-3-2-2v-4l2-2-1-3-3 1-3-1-1-3z"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
      layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
      more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
      x: '<path d="m6 6 12 12M18 6 6 18"/>',
      edit: '<path d="m14 5 5 5M4 20l4-1 12-12-4-4L4 15z"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
    };
  function icon(n) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n] || icons.list}</svg>`;
  }
  function fillIcons() {
    document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);
  }
  // Thay <select> native bằng dropdown custom, giữ nguyên id và .value của <select> gốc
  // để logic đọc/ghi hiện có không phải đổi.
  function enhanceNativeSelects() {
    document.querySelectorAll('select:not([data-nselect])').forEach(select => {
      select.dataset.nselect = '1';
      const wrap = document.createElement('div');
      wrap.className = 'nselect' + (select.classList.contains('filter-select') ? ' filter-select' : '');
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'nselect-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      const label = select.getAttribute('aria-label') || select.labels?.[0]?.textContent;
      if (label) trigger.setAttribute('aria-label', label);
      const valueSpan = document.createElement('span');
      valueSpan.className = 'nselect-value';
      const chevron = document.createElement('span');
      chevron.className = 'nselect-chevron';
      chevron.innerHTML = icon('chevron-down');
      trigger.append(valueSpan, chevron);
      const panel = document.createElement('div');
      panel.className = 'nselect-panel';
      panel.hidden = true;
      const list = document.createElement('ul');
      list.className = 'nselect-list';
      list.setAttribute('role', 'listbox');
      list.tabIndex = -1;
      panel.append(list);
      select.parentNode.insertBefore(wrap, select);
      wrap.append(select, trigger, panel);
      let activeIndex = -1;

      function currentOption() {
        return select.options[select.selectedIndex] || null;
      }
      function syncValue() {
        const opt = currentOption();
        const text = opt ? opt.textContent : '';
        valueSpan.textContent = text;
        const isPlaceholder = !opt || !opt.value;
        valueSpan.classList.toggle('is-placeholder', isPlaceholder);
      }
      function buildList() {
        list.innerHTML = Array.from(select.options).map((opt, i) => {
          const sel = i === select.selectedIndex;
          return `<li class="nselect-option" role="option" data-index="${i}" aria-selected="${sel}"><span class="nselect-label">${esc(opt.textContent)}</span><span class="nselect-check">${icon('check')}</span></li>`;
        }).join('');
        syncValue();
      }
      function setActive(i) {
        const items = list.children;
        if (!items.length) return;
        activeIndex = Math.max(0, Math.min(i, items.length - 1));
        Array.from(items).forEach((el, idx) => el.classList.toggle('active', idx === activeIndex));
        const el = items[activeIndex];
        if (el && list.scrollHeight > list.clientHeight) {
          const top = el.offsetTop, bottom = top + el.offsetHeight;
          if (top < list.scrollTop) list.scrollTop = top;
          else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
        }
      }
      function open() {
        buildList();
        panel.hidden = false;
        wrap.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        setActive(select.selectedIndex);
        list.focus();
      }
      function close(returnFocus) {
        panel.hidden = true;
        wrap.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        if (returnFocus) trigger.focus();
      }
      function choose(index) {
        if (index < 0 || index >= select.options.length) return;
        if (select.selectedIndex !== index) {
          select.selectedIndex = index;
          select.dispatchEvent(new Event('input', {bubbles: true}));
          select.dispatchEvent(new Event('change', {bubbles: true}));
        }
        syncValue();
        close(true);
      }
      trigger.addEventListener('click', () => panel.hidden ? open() : close(true));
      trigger.addEventListener('keydown', e => {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
          e.preventDefault();
          if (panel.hidden) open();
          else if (e.key === 'Enter' || e.key === ' ') choose(activeIndex);
          else setActive(activeIndex + (e.key === 'ArrowDown' ? 1 : -1));
        } else if (e.key === 'Escape') close(true);
      });
      list.addEventListener('click', e => {
        const li = e.target.closest('.nselect-option');
        if (li) choose(Number(li.dataset.index));
      });
      list.addEventListener('mousemove', e => {
        const li = e.target.closest('.nselect-option');
        if (li) setActive(Number(li.dataset.index));
      });
      list.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIndex + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1); }
        else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
        else if (e.key === 'End') { e.preventDefault(); setActive(list.children.length - 1); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(activeIndex); }
        else if (e.key === 'Escape') { e.preventDefault(); close(true); }
        else if (e.key === 'Tab') close(false);
      });
      document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(false); });
      // Đồng bộ qua change khi gán value; observer cập nhật khi danh sách option đổi.
      select.addEventListener('change', syncValue);
      new MutationObserver(() => { buildList(); if (!panel.hidden) setActive(select.selectedIndex); })
        .observe(select, {childList: true, subtree: true});
      buildList();
    });
  }
  function key(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  const now = new Date(),
    today = key(now);
  function offset(n) {
    const d = new Date(now);
    d.setDate(d.getDate() + n);
    return key(d);
  }
  function dateObj(s) {
    return new Date(s + 'T12:00:00');
  }
  function dateText(s) {
    if (!s) return 'Không hạn';
    if (s === today) return 'Hôm nay';
    if (s === offset(1)) return 'Ngày mai';
    if (s === offset(-1)) return 'Hôm qua';
    const d = dateObj(s);
    return `${d.getDate()}/${d.getMonth() + 1}`;
  }
  ;
  let data, persisted;
  const baseUrl = document.getElementById('soloraRoot').dataset.base;
  const homeUrl = document.getElementById('soloraRoot').dataset.home;
  const {expandRecurring, findOccurrence, storeOccurrence, workCalendarNotice} = await import(baseUrl + '/recurring.js');
  const workspaceRoot = document.querySelector('[data-faedra-app="solora"] .faedra-frame__content') || $('soloraRoot');
  let toolsSlot = null, profileAvatar = null;
  if (baseUrl) {
    // Put Solora's controls into the same Faedra header used by Perlora/Aucora.
    $('nav').setAttribute('aria-label', 'Điều hướng Solora');
    $('faedra-app-navigation').append($('nav'));
    // Cùng contract với Perlora/Aucora: bọc trong .faedra-tools, thứ tự [riêng app] · search · chuông · avatar.
    toolsSlot = document.createElement('div');
    toolsSlot.className = 'faedra-tools';
    const actions = document.querySelectorAll('#soloraRoot .top-actions > button');
    actions.forEach(button => {
      if (button.matches('.profile')) {
        // Thay "Tôi" tĩnh bằng avatar tài khoản thật (chữ cái đầu của email).
        profileAvatar = document.createElement('button');
        profileAvatar.type = 'button';
        profileAvatar.className = 'faedra-avatar';
        profileAvatar.dataset.action = 'workspace';
        profileAvatar.setAttribute('aria-label', 'Tài khoản và không gian làm việc');
        profileAvatar.innerHTML = '<span>T</span>';
        toolsSlot.append(profileAvatar);
      } else {
        toolsSlot.append(button);
      }
    });
    $('faedra-app-tools').append(toolsSlot);
    const projects = document.createElement('button');
    projects.dataset.action = 'menu';
    projects.className = 'solora-project-menu';
    projects.textContent = 'Dự án & tiện ích';
    $('faedra-app-navigation').append(projects);
    const createProject = document.createElement('button');
    createProject.dataset.action = 'project';
    createProject.className = 'icon-btn';
    createProject.setAttribute('aria-label', 'Thêm dự án');
    createProject.innerHTML = icon('plus');
    document.querySelector('.focus-heading').lastElementChild.replaceWith(createProject);
  }
  async function request(method = 'GET', body) {
    const response = await fetch(baseUrl + '/api/state', {
      method,
      headers: body ? {
        'Content-Type': 'application/json'
      } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
      cache: 'no-store'
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.error || 'Không kết nối được Solora.');
    return result;
  }
  try {
    const initial = await request();
    if (profileAvatar && initial.email) {
      const local = String(initial.email).split('@')[0] || '';
      profileAvatar.querySelector('span').textContent = (local[0] || '?').toUpperCase();
      profileAvatar.title = initial.email;
      profileAvatar.setAttribute('aria-label', `Tài khoản ${initial.email}`);
    }
    data = {
      ...initial,
      space: 'all'
    };
    persisted = structuredClone(data);
  } catch (error) {
    const panel = document.getElementById('soloraRoot');
    panel.replaceChildren();
    const message = document.createElement('p');
    message.className = 'connection';
    message.textContent = 'Chưa tải được công việc. ' + error.message;
    const retry = document.createElement('button');
    retry.textContent = 'Thử lại';
    retry.onclick = () => location.reload();
    message.append(' ', retry);
    panel.append(message);
    return;
  }
  let page = 'today',
    view = 'list',
    filter = 'all',
    owner = 'all',
    selected = today,
    month = new Date(now.getFullYear(), now.getMonth(), 1),
    editId = null,
    undoFn = null,
    timer;
  const navItems = [['today', 'calendar', 'Hôm nay'], ['inbox', 'inbox', 'Tất cả công việc'], ['upcoming', 'clock', 'Sắp tới'], ['overdue', 'flag', 'Quá hạn'], ['done', 'check-circle', 'Hoàn thành']];
  const statusLabels = {
      todo: 'Cần làm',
      doing: 'Đang làm',
      done: 'Hoàn thành'
    },
    priorityLabels = {
      high: 'Cao',
      medium: 'Vừa',
      low: 'Thấp',
      none: 'Bình thường'
    };
  async function save() {
    workspaceRoot.inert = true;
    try {
      const result = await request('PUT', data);
      data.revision = result.revision;
      persisted = structuredClone(data);
      $('connection').hidden = true;
      return true;
    } catch (error) {
      data = structuredClone(persisted);
      render();
      $('connection').textContent = error.message + ' Nội dung chưa lưu. Tải lại trang để cập nhật dữ liệu trước khi thử lại.';
      $('connection').hidden = false;
      showToast(error.message);
      return false;
    } finally {
      workspaceRoot.inert = false;
    }
  }
  // Giữ lịch sử việc hôm nay; các ngày tương lai chỉ được tính khi xem lịch.
  async function materializeRecurring() {
    const pending = expandRecurring(data, today, today, today).filter(t => t.virtual);
    if (!pending.length) return;
    data.tasks.push(...pending.map(storeOccurrence));
    await save();
  }
  function proj(id) {
    return data.projects.find(p => p.id === id) || {
      name: 'Hộp thư đến',
      color: '#a89a8d'
    };
  }
  function base() {
    return expandRecurring(data, today, today, today).filter(t => data.space !== 'mine' || t.owner === 'Tôi');
  }
  function count(p) {
    const a = assignedTasks();
    return a.filter(t => p === 'today' ? t.date === today && t.status !== 'done' : p === 'inbox' ? t.status !== 'done' : p === 'upcoming' ? t.date > today && t.status !== 'done' : p === 'overdue' ? t.date && t.date < today && t.status !== 'done' : p === 'done' ? t.status === 'done' : t.project === p && t.status !== 'done').length;
  }
  function assignedTasks(tasks = base()) {
    return tasks.filter(t => (data.space !== 'mine' || t.owner === 'Tôi') && (owner === 'all' || t.owner === owner));
  }
  function calendarTasks(from, to) {
    return assignedTasks(expandRecurring(data, from, to, today)).filter(t =>
      t.date >= from && t.date <= to && (filter === 'all' || t.status === filter) && (!page.startsWith('p:') || t.project === page.slice(2)));
  }
  function visibleTasks() {
    const tasks = page === 'date' ? calendarTasks(selected, selected) : assignedTasks();
    return tasks.filter(t => {
      if (page === 'today') return t.date === today || t.date && t.date < today && t.status !== 'done';
      if (page === 'upcoming') return t.date > today;
      if (page === 'overdue') return t.date && t.date < today && t.status !== 'done';
      if (page === 'done') return t.status === 'done';
      if (page === 'date') return t.date === selected;
      if (page.startsWith('p:')) return t.project === page.slice(2);
      return true;
    }).filter(t => filter === 'all' || t.status === filter).sort((a, b) => (a.status === 'done') - (b.status === 'done') || (a.date || '9999').localeCompare(b.date || '9999'));
  }
  function nav(p) {
    page = p;
    filter = 'all';
    if (p === 'today') selected = today;
    try {
      const url = p === 'date' ? (baseUrl || '/') + '?date=' + selected : baseUrl + (p === 'today' ? '' : p.startsWith('p:') ? '/projects/' + encodeURIComponent(p.slice(2)) : '/' + p) || '/';
      history.pushState(null, '', url);
    } catch {}
    render();
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });
  }
  function render() {
    const a = assignedTasks(),
      done = a.filter(t => t.date === today && t.status === 'done').length,
      total = a.filter(t => t.date === today).length,
      pct = total ? Math.round(done / total * 100) : 0;
    $('dateLine').textContent = new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(now);
    $('spaceLabel').textContent = data.space === 'mine' ? 'Cá nhân' : 'Nhà mình';
    $('heroText').textContent = total ? `Bạn đã hoàn thành ${done}/${total} việc hôm nay. ${done === total ? 'Tận hưởng thời gian còn lại nhé!' : 'Mỗi bước nhỏ đều đáng ghi nhận.'}` : 'Hôm nay chưa có việc nào. Dành chút thời gian cho bản thân nhé.';
    $('pct').textContent = pct + '%';
    $('ringProgress').setAttribute('stroke-dashoffset', 270.18 * (1 - pct / 100));
    $('statToday').textContent = total;
    $('statLate').textContent = count('overdue');
    $('statDone').textContent = count('done');
    $('nav').innerHTML = navItems.map(([id, ic, n]) => `<button class="side-link ${page === id ? 'active' : ''}" aria-current="${page === id ? 'page' : 'false'}" data-nav="${id}">${icon(ic)}<span>${n}</span><span class="count">${count(id)}</span></button>`).join('');
    $('projectNav').innerHTML = data.projects.map(p => `<button class="side-link ${page === 'p:' + p.id ? 'active' : ''}" data-nav="p:${esc(p.id)}"><span class="dot project-dot" style="background:${p.color}"></span><span>${esc(p.name)}</span><span class="count">${count(p.id)}</span></button>`).join('');
    const title = page.startsWith('p:') ? proj(page.slice(2)).name : page === 'date' ? dateText(selected) : navItems.find(i => i[0] === page)?.[2] || 'Tất cả công việc';
    document.title = title + ' · Solora | Faedra';
    $('heading').textContent = title;
    $('crumb').textContent = title;
    $('subheading').textContent = page === 'today' ? 'Một chút tiến bộ mỗi ngày, nhiều điều ý nghĩa cho gia đình.' : page === 'done' ? 'Nhìn lại những điều bạn và gia đình đã làm được.' : 'Sắp xếp công việc theo cách phù hợp với bạn.';
    const calendarNotice = workCalendarNotice(view === 'calendar' ? key(month) : page === 'date' ? selected : today);
    if (calendarNotice) $('subheading').textContent += ' ' + calendarNotice;
    $('overview').hidden = page !== 'today';
    $('listTitle').textContent = page === 'today' ? 'Lịch công việc' : title;
    const days = calendarDays(), shown = view === 'calendar' ? calendarTasks(key(days[0]), key(days.at(-1))) : visibleTasks();
    $('listSummary').textContent = `${shown.length} công việc · ${shown.filter(t => t.status === 'done').length} đã xong`;
    $('views').innerHTML = [['list', 'list', 'Danh sách'], ['board', 'board', 'Bảng'], ['calendar', 'calendar', 'Lịch']].map(([id, ic, n]) => `<button data-view="${id}" class="${view === id ? 'active' : ''}" aria-label="${n}" aria-pressed="${view === id}">${icon(ic)}<span>${n}</span></button>`).join('');
    $('tabs').innerHTML = [['all', 'Tất cả'], ['todo', 'Cần làm'], ['doing', 'Đang làm'], ['done', 'Đã xong']].map(([id, n]) => `<button data-filter="${id}" class="${filter === id ? 'active' : ''}" aria-pressed="${filter === id}">${n}</button>`).join('');
    $('mobileNav').innerHTML = [['today', 'home', 'Hôm nay'], ['inbox', 'inbox', 'Công việc'], ['add', 'plus', ''], ['upcoming', 'calendar', 'Sắp tới'], ['menu', 'grid', 'Thêm']].map(([id, ic, n]) => id === 'add' ? `<button class="add-mobile" data-action="add" aria-label="Thêm công việc">${icon(ic)}</button>` : `<button ${id === 'menu' ? 'data-action="menu"' : `data-nav="${id}"`} class="${page === id ? 'active' : ''}">${icon(ic)}${n}</button>`).join('');
    $('feadraLink').href = homeUrl;
    renderTasks();
    renderCalendar();
    renderProjects();
  }
  function avatar(t) {
    return `<span class="avatar ${t.owner === 'Mẹ' ? 'mom' : t.owner === 'Bố' ? 'dad' : ''}" title="${esc(t.owner)}">${esc(t.owner === 'Tôi' ? 'T' : t.owner === 'Mẹ' ? 'M' : 'B')}</span>`;
  }
  function taskRow(t) {
    const p = proj(t.project),
      late = t.date && t.date < today && t.status !== 'done';
    return `<div class="task ${t.status === 'done' ? 'completed' : ''}"><button class="check" data-toggle="${t.id}" aria-label="${t.status === 'done' ? 'Bỏ hoàn thành' : 'Hoàn thành'} ${esc(t.name)}" aria-pressed="${t.status === 'done'}"><span>${t.status === 'done' ? icon('check') : ''}</span></button><button class="task-text" data-edit="${t.id}"><b>${esc(t.name)}</b><span class="meta"><i class="dot" style="background:${p.color}"></i>${esc(p.name)}${t.status === 'doing' ? ' · Đang làm' : ''}${t.note ? ' · Có ghi chú' : ''}</span></button><span class="priority ${t.priority}">${icon('flag')}${priorityLabels[t.priority]}</span><span class="due ${late ? 'late' : ''}">${dateText(t.date)}</span>${avatar(t)}<button class="icon-btn" data-edit="${t.id}" aria-label="Sửa ${esc(t.name)}">${icon('more')}</button></div>`;
  }
  function renderTasks() {
    const a = visibleTasks();
    if (view === 'calendar') {
      renderBigCal();
      return;
    }
    if (view === 'board') {
      $('tasks').innerHTML = `<div class="board">${Object.entries(statusLabels).map(([k, n]) => `<div class="lane" data-lane="${k}"><h3>${n} · ${a.filter(t => t.status === k).length}</h3>${a.filter(t => t.status === k).map(t => `<div class="board-card" draggable="true" data-drag="${t.id}"><button data-edit="${t.id}">${esc(t.name)}</button><div class="meta"><span class="dot" style="background:${proj(t.project).color}"></span>${esc(proj(t.project).name)} · ${dateText(t.date)}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">${avatar(t)}<button data-toggle="${t.id}" aria-label="${t.status === 'done' ? 'Bỏ hoàn thành' : 'Hoàn thành'}" style="width:auto;color:var(--green)">${icon('check-circle')}</button></div></div>`).join('')}</div>`).join('')}</div>`;
      return;
    }
    if (!a.length) {
      $('tasks').innerHTML = `<div class="empty">${icon('check-circle')}<p>Không có công việc trong mục này.</p><p style="margin-top:6px">Thêm việc mới hoặc thay đổi bộ lọc.</p></div>`;
      return;
    }
    const groups = page === 'today' ? [['Quá hạn', a.filter(t => t.date && t.date < today && t.status !== 'done'), 'late'], ['Hôm nay', a.filter(t => t.date === today && t.status !== 'done'), ''], ['Đã hoàn thành', a.filter(t => t.status === 'done'), '']] : [['Cần làm', a.filter(t => t.status !== 'done'), ''], ['Đã hoàn thành', a.filter(t => t.status === 'done'), '']];
    $('tasks').innerHTML = groups.filter(g => g[1].length).map(([n, ts, c]) => `<div class="group-title ${c}">${n}<span class="group-count">${ts.length}</span></div>${ts.map(taskRow).join('')}`).join('');
  }
  function calendarDays() {
    const first = new Date(month.getFullYear(), month.getMonth(), 1),
      start = (first.getDay() + 6) % 7;
    return Array.from({
      length: Math.ceil((start + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7) * 7
    }, (_, i) => {
      const d = new Date(first);
      d.setDate(i - start + 1);
      return d;
    });
  }
  function renderCalendar() {
    $('monthLabel').textContent = `Th ${month.getMonth() + 1}, ${month.getFullYear()}`;
    $('miniCal').innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<div class="weekday">${d}</div>`).join('') + calendarDays().map(d => {
      const k = key(d);
      return `<button data-date="${k}" class="day ${d.getMonth() !== month.getMonth() ? 'outside' : ''} ${k === today ? 'today' : ''} ${k === selected ? 'selected' : ''} ${calendarTasks(k, k).some(t => t.date === k) ? 'has' : ''}" aria-label="${k}" aria-pressed="${k === selected}">${d.getDate()}</button>`;
    }).join('');
    $('calNote').textContent = `${dateText(selected)} · ${calendarTasks(selected, selected).filter(t => t.date === selected).length} công việc`;
  }
  function renderBigCal() {
    const days = calendarDays(), tasks = calendarTasks(key(days[0]), key(days.at(-1)));
    $('tasks').innerHTML = `<div class="month-view">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<div class="weekday">${d}</div>`).join('')}${calendarDays().map(d => {
      const k = key(d),
        a = tasks.filter(t => t.date === k);
      return `<button class="cell ${k === today ? 'today' : ''} ${d.getMonth() !== month.getMonth() ? 'outside' : ''}" data-date="${k}" aria-label="${k}, ${a.length} việc"><strong>${d.getDate()}</strong>${a.slice(0, 3).map(t => `<span>${esc(t.name)}</span>`).join('')}${a.length > 3 ? `<span>+${a.length - 3} việc</span>` : ''}</button>`;
    }).join('')}</div>`;
  }
  function renderProjects() {
    $('projectProgress').innerHTML = data.projects.map(p => {
      const ts = assignedTasks().filter(t => t.project === p.id),
        d = ts.filter(t => t.status === 'done').length;
      return `<button class="project-row" data-nav="p:${esc(p.id)}"><div><span class="dot" style="background:${p.color}"></span><b>${esc(p.name)}</b><small>${d}/${ts.length}</small></div><div class="bar"><span style="width:${ts.length ? d / ts.length * 100 : 0}%;background:${p.color}"></span></div></button>`;
    }).join('');
  }
  function showToast(s, fn) {
    clearTimeout(timer);
    undoFn = fn || null;
    $('toastText').textContent = s;
    $('undo').hidden = !fn;
    $('toast').hidden = false;
    timer = setTimeout(() => $('toast').hidden = true, 5000);
  }
  function uid() {
    return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  async function toggle(id) {
    const occurrence = findOccurrence(data, id, today);
    if (!occurrence) return;
    const t = storeOccurrence(occurrence);
    if (occurrence.virtual) data.tasks.push(t);
    else data.tasks = data.tasks.map(x => x.id === id ? t : x);
    const old = t.status;
    t.status = t.status === 'done' ? 'todo' : 'done';
    if (!(await save())) return;
    render();
    showToast(t.status === 'done' ? 'Đã hoàn thành công việc.' : 'Đã mở lại công việc.', async () => {
      t.status = old;
      if (!(await save())) return;
      render();
    });
  }
  function taskDefaults() {
    return {
      project: page.startsWith('p:') ? page.slice(2) : '',
      owner: owner === 'all' ? 'Tôi' : owner,
      date: page === 'date' ? selected : page === 'upcoming' ? offset(1) : page === 'overdue' ? offset(-1) : today,
      priority: 'none',
      status: page === 'done' ? 'done' : filter === 'all' ? 'todo' : filter
    };
  }
  function openTask(id) {
    const t = findOccurrence(data, id, today), defaults = taskDefaults();
    editId = t?.id || null;
    $('taskDlgTitle').textContent = t ? 'Chi tiết công việc' : 'Thêm công việc';
    $('taskName').value = t?.name || '';
    $('taskNote').value = t?.note || '';
    $('taskProject').innerHTML = '<option value="">Không có dự án</option>' + data.projects.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    $('taskProject').value = t?.project ?? defaults.project;
    $('taskOwner').value = t?.owner ?? defaults.owner;
    $('taskDate').value = t?.date ?? defaults.date;
    $('taskPriority').value = t?.priority ?? defaults.priority;
    $('taskStatus').value = t?.status ?? defaults.status;
    $('taskForm').querySelectorAll('select').forEach(select => select.dispatchEvent(new Event('change')));
    $('deleteTask').hidden = !t;
    $('taskDialog').showModal();
    $('taskName').focus();
  }
  $('taskForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('taskName').value.trim();
    if (!name) return;
    const source = editId ? findOccurrence(data, editId, today) : null;
    const t = {
      ...(source ? storeOccurrence(source) : {}),
      id: source && !source.virtual ? source.id : uid(),
      name,
      note: $('taskNote').value,
      project: $('taskProject').value,
      owner: $('taskOwner').value,
      date: $('taskDate').value,
      priority: $('taskPriority').value,
      status: $('taskStatus').value
    };
    if (source && !source.virtual) {
      data.tasks = data.tasks.map(x => x.id === editId ? t : x);
    } else data.tasks.push(t);
    if (!(await save())) return;
    $('taskDialog').close();
    render();
    showToast(editId ? 'Đã cập nhật công việc.' : 'Đã thêm công việc.');
  });
  $('deleteTask').onclick = async () => {
    const t = findOccurrence(data, editId, today);
    if (!t) return;
    const skipped = t.recurringId ? {recurringId:t.recurringId,date:t.recurringDate || t.date} : null;
    const previousSkipped = data.skipped || [];
    if (skipped) data.skipped = [...previousSkipped.filter(s => s.recurringId !== skipped.recurringId || s.date !== skipped.date), skipped];
    data.tasks = data.tasks.filter(x => x.id !== t.id);
    if (!(await save())) return;
    $('taskDialog').close();
    render();
    showToast('Đã xóa công việc.', async () => {
      if (skipped) data.skipped = data.skipped.filter(s => s.recurringId !== skipped.recurringId || s.date !== skipped.date);
      if (!t.virtual) data.tasks.push(t);
      if (!(await save())) return;
      render();
    });
  };
  $('quickForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('quickInput').value.trim();
    if (!name) return;
    data.tasks.push({
      id: uid(),
      name,
      note: '',
      ...taskDefaults()
    });
    if (!(await save())) return;
    $('quickInput').value = '';
    render();
    showToast('Đã thêm công việc.');
  });
  $('assignee').onchange = e => {
    owner = e.target.value;
    render();
  };
  function search() {
    const q = $('searchInput').value.trim().toLocaleLowerCase('vi');
    const a = base().filter(t => (t.name + ' ' + proj(t.project).name + ' ' + t.note).toLocaleLowerCase('vi').includes(q)).slice(0, 30);
    $('searchResults').innerHTML = a.length ? a.map(t => `<button class="result" data-search-edit="${t.id}">${icon('list')}<span>${esc(t.name)}<small>${esc(proj(t.project).name)} · ${dateText(t.date)}</small></span></button>`).join('') : '<p class="empty">Không tìm thấy công việc.</p>';
  }
  $('searchInput').oninput = search;
  function general(title, html) {
    $('generalTitle').textContent = title;
    $('generalBody').innerHTML = html;
    $('generalDialog').showModal();
  }
  function action(a) {
    if (a === 'add') openTask();
    if (a === 'search') {
      $('searchInput').value = '';
      search();
      $('searchDialog').showModal();
      $('searchInput').focus();
    }
    if (a === 'prev' || a === 'next') {
      month = new Date(month.getFullYear(), month.getMonth() + (a === 'prev' ? -1 : 1), 1);
      renderCalendar();
      if (view === 'calendar') renderBigCal();
    }
    if (a === 'resetDate') {
      month = new Date(now.getFullYear(), now.getMonth(), 1);
      selected = today;
      nav('today');
    }
    if (a === 'workspace') general('Không gian làm việc', `<div class="menu-list"><button data-space="all">${icon('users')} Nhà mình ${data.space === 'all' ? '✓' : ''}</button><button data-space="mine">${icon('home')} Cá nhân ${data.space === 'mine' ? '✓' : ''}</button></div><p class="demo">Bộ lọc công việc theo nhãn người phụ trách; chưa có tài khoản thành viên riêng.</p>`);
    if (a === 'menu') general('Thêm tiện ích', `<div class="menu-list">${navItems.map(([id, ic, n]) => `<button data-nav="${id}">${icon(ic)} ${n}</button>`).join('')}${data.projects.map(p => `<button data-nav="p:${esc(p.id)}"><span class="dot" style="background:${p.color}"></span>${esc(p.name)}</button>`).join('')}<button data-action="project">${icon('plus')} Thêm dự án</button><button data-action="settings">${icon('settings')} Cài đặt</button><a href="${esc(homeUrl)}" style="padding:10px">← Về Feadra</a></div>`);
    if (a === 'project') general('Tạo dự án', `<form id="projectForm"><label for="projectName">Tên dự án</label><input id="projectName" required maxlength="45" placeholder="Ví dụ: Du lịch"><label for="projectColor">Màu nhận diện</label><select id="projectColor"><option value="#a32c24">Đỏ son</option><option value="#bd934a">Vàng kim</option><option value="#527962">Xanh ngọc</option><option value="#84718e">Tím trầm</option><option value="#64829c">Xanh lam</option></select><div class="dlg-actions"><button class="primary">Tạo dự án</button></div></form>`);
    if (a === 'settings') general('Solora trong Faedra', `<p>Công việc và dự án được lưu trên máy chủ Faedra, dùng chung giữa các thiết bị đăng nhập bằng tài khoản chủ.</p><p class="demo" style="margin-top:12px">Người phụ trách là nhãn sắp xếp công việc. Chưa có tài khoản hoặc quyền chia sẻ riêng cho Bố, Mẹ.</p><div class="dlg-actions"><a class="secondary" href="${baseUrl}/api/state?download=1">Tải bản sao dữ liệu</a><a class="primary" href="${homeUrl}">Về Faedra</a></div>`);
    if (a === 'notifications') general('Nhắc việc', `<div class="menu-list">${base().filter(t => t.date && t.date <= today && t.status !== 'done').map(t => `<button data-general-edit="${t.id}">${icon(t.date < today ? 'flag' : 'calendar')}<span>${esc(t.name)}<small style="display:block;color:var(--muted)">${dateText(t.date)}</small></span></button>`).join('') || '<p class="empty">Không có việc cần nhắc.</p>'}</div>`);
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('button,a[data-nav]');
    if (!b) return;
    const d = b.dataset;
    if ('close' in d) {
      b.closest('dialog').close();
      return;
    }
    if (d.nav) {
      e.preventDefault();
      if ($('generalDialog').open) $('generalDialog').close();
      nav(d.nav);
    } else if (d.action) {
      if ($('generalDialog').open) $('generalDialog').close();
      action(d.action);
    } else if (d.stat) {
      nav(d.stat);
      if (d.stat === 'done') {
        filter = 'done';
        render();
      }
    } else if (d.view) {
      view = d.view;
      render();
    } else if (d.filter) {
      filter = d.filter;
      render();
    } else if (d.toggle) {
      await toggle(d.toggle);
    } else if (d.edit) {
      openTask(d.edit);
    } else if (d.date) {
      selected = d.date;
      const x = dateObj(selected);
      month = new Date(x.getFullYear(), x.getMonth(), 1);
      view = 'list';
      nav('date');
    } else if (d.space) {
      data.space = d.space;
      $('generalDialog').close();
      render();
    } else if (d.searchEdit) {
      $('searchDialog').close();
      openTask(d.searchEdit);
    } else if (d.generalEdit) {
      $('generalDialog').close();
      openTask(d.generalEdit);
    }
  });
  $('undo').onclick = async () => {
    if (undoFn) await undoFn();
    $('toast').hidden = true;
    undoFn = null;
  };
  document.addEventListener('submit', async e => {
    if (e.target.id === 'projectForm') {
      e.preventDefault();
      const name = $('projectName').value.trim();
      if (!name) return;
      const p = {
        id: uid(),
        name,
        color: $('projectColor').value
      };
      data.projects.push(p);
      if (!(await save())) return;
      $('generalDialog').close();
      nav('p:' + p.id);
      showToast('Đã tạo dự án.');
    }
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!$('searchDialog').open && !document.querySelector('dialog[open]')) action('search');
    }
  });
  document.addEventListener('dragstart', e => {
    const c = e.target.closest('[data-drag]');
    if (c) e.dataTransfer.setData('text/plain', c.dataset.drag);
  });
  document.addEventListener('dragover', e => {
    const l = e.target.closest('[data-lane]');
    if (l) {
      e.preventDefault();
      l.classList.add('over');
    }
  });
  document.addEventListener('dragleave', e => {
    const l = e.target.closest('[data-lane]');
    if (l && !l.contains(e.relatedTarget)) l.classList.remove('over');
  });
  document.addEventListener('drop', async e => {
    const l = e.target.closest('[data-lane]');
    if (!l) return;
    e.preventDefault();
    l.classList.remove('over');
    const occurrence = findOccurrence(data, e.dataTransfer.getData('text/plain'), today);
    if (occurrence) {
      const t = storeOccurrence(occurrence);
      if (occurrence.virtual) data.tasks.push(t);
      else data.tasks = data.tasks.map(x => x.id === t.id ? t : x);
      t.status = l.dataset.lane;
      if (!(await save())) return;
      render();
      showToast('Đã đổi trạng thái.');
    }
  });
  document.querySelectorAll('[data-motif]').forEach(el => {
    el.innerHTML = `<svg viewBox="0 0 300 300" style="width:100%;height:100%;stroke-width:1.1"><g stroke="currentColor"><circle cx="150" cy="150" r="145"/><circle cx="150" cy="150" r="139"/><circle cx="150" cy="150" r="129"/><circle cx="150" cy="150" r="101"/><circle cx="150" cy="150" r="95"/><circle cx="150" cy="150" r="65"/>${Array.from({
      length: 48
    }, (_, i) => `<path d="M150 11v10" transform="rotate(${i * 7.5} 150 150)"/>`).join('')}${Array.from({
      length: 12
    }, (_, i) => `<g transform="rotate(${i * 30} 150 150)"><path d="M138 28l12 9 12-9-8 14-4-5-4 5z"/><path d="M150 55l-9 30 9-11 9 11z"/></g>`).join('')}${Array.from({
      length: 16
    }, (_, i) => `<path d="M150 91l8 44 18-22-18 37-8-12-8 12-18-37 18 22z" transform="rotate(${i * 22.5} 150 150)"/>`).join('')}</g></svg>`;
  });
  $('assignee').value = owner;
  enhanceNativeSelects();
  fillIcons();
  function restoreRoute() {
    let route = '';
    try {
      route = decodeURIComponent(location.hash.slice(1) || location.pathname.slice(baseUrl.length).replace(/^\//, ''));
    } catch {}
    const value = route.startsWith('projects/') ? 'p:' + route.slice(9) : route;
    page = navItems.some(n => n[0] === value) || data.projects.some(p => 'p:' + p.id === value) ? value : 'today';
    const date = new URLSearchParams(location.search).get('date');
    if (page === 'today' && date && /^\d{4}-\d{2}-\d{2}$/.test(date) && key(dateObj(date)) === date) {
      selected = date;
      const d = dateObj(date);
      month = new Date(d.getFullYear(), d.getMonth(), 1);
      page = 'date';
    } else if (page === 'today') selected = today;
    filter = 'all';
  }
  restoreRoute();
  await materializeRecurring();
  render();
  window.addEventListener('popstate', () => {
    restoreRoute();
    render();
  });
})();
