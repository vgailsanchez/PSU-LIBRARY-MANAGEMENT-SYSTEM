'use strict';

/* -----DB module: Now connects to MySQL via PHP API----- */
const DB = (function () {
  const API_URL = 'api.php';
  const FAKE_DELAY = 150;     // Keeps the loading animations feeling natural

  // Helper to make API calls to our PHP backend
  async function apiCall(action, method = 'GET', body = null) {
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          const url = `${API_URL}?action=${action}`;
          const options = {
            method: method,
            headers: { 'Content-Type': 'application/json' }
          };
          if (body) options.body = JSON.stringify(body);
          
          const response = await fetch(url, options);
          const data = await response.json();
          resolve(data);
        } catch (error) {
          console.error("API Error:", error);
          resolve({ success: false, message: 'Network error. Is XAMPP running?' });
        }
      }, FAKE_DELAY);
    });
  }

  return {
    MAX_DAYS: 14,
    MAX_ACTIVE: 3,
    
    // Auth & Profile
    loginStudent: (id, pwd) => apiCall('loginStudent', 'POST', { studentId: id, password: pwd }),
    loginLibrarian: (user, pwd) => apiCall('loginLibrarian', 'POST', { username: user, password: pwd }),
    registerStudent: (form) => apiCall('registerStudent', 'POST', form),
    getUserById: (id) => apiCall(`getUserById&id=${id}`),
    updateStudentProfile: (id, form) => apiCall('updateStudentProfile', 'POST', { userId: id, form: form }),
    changePassword: (id, curr, next) => apiCall('changePassword', 'POST', { userId: id, current: curr, next: next }),
    
    // Books
    searchBooks: (kw, status) => apiCall(`searchBooks&keyword=${encodeURIComponent(kw)}&status=${encodeURIComponent(status)}`),
    addBook: (form) => apiCall('addBook', 'POST', form),
    updateBook: (id, form) => apiCall('updateBook', 'POST', { bookId: id, form: form }),
    deleteBook: (id) => apiCall(`deleteBook&id=${id}`),
    
    // Borrowing
    requestBorrow: (bookId, studentId, borrowDate, dueDate) => apiCall('requestBorrow', 'POST', { bookId, studentId, borrowDate, dueDate }),
    cancelRequest: (borrowId, studentId) => apiCall('cancelRequest', 'POST', { borrowId, studentId }),
    approveRequest: (borrowId) => apiCall('approveRequest', 'POST', { borrowId }),
    declineRequest: (borrowId, remarks) => apiCall('declineRequest', 'POST', { borrowId, remarks }),
    returnBook: (borrowId, remarks) => apiCall('returnBook', 'POST', { borrowId, remarks }),
    getBorrowRecords: (filters) => apiCall(`getBorrowRecords&keyword=${encodeURIComponent(filters.keyword || '')}&status=${encodeURIComponent(filters.status || 'all')}&college=${encodeURIComponent(filters.college || '')}&course=${encodeURIComponent(filters.course || '')}&sort=${filters.sort || 'recent'}`),
    getMyBooks: (studentId) => apiCall(`getMyBooks&studentId=${studentId}`),
    
    // Dashboard
    getDashboardStats: () => apiCall('getDashboardStats'),
    getCollegeStats: () => apiCall('getCollegeStats'),
    resetSampleData: () => apiCall('resetSampleData', 'POST')
  };
})();

/* -----Auth: Keeps you logged in on the frontend----- */
const Auth = (function () {
  function key(app) { return 'psuLibrary.session.' + app; }
  function current(app) {
    try { return JSON.parse(sessionStorage.getItem(key(app))); } catch (e) { return null; }
  }
  function set(app, user) {
    try { sessionStorage.setItem(key(app), JSON.stringify(user)); } catch (e) { /* ignore */ }
  }
  function clear(app) {
    try { sessionStorage.removeItem(key(app)); } catch (e) { /* ignore */ }
  }
  return { current: current, set: set, clear: clear };
})();

/* -----UI: No changes here, just standard rendering----- */
const UI = (function () {
  const PROGRAMS = {
    'College of Arts and Humanities': ['Bachelor of Arts in Communication', 'Bachelor of Arts in Political Science', 'Bachelor of Arts in Philippine Studies', 'Bachelor of Science in Social Work', 'Bachelor of Science in Psychology – Clinical Psychology Track', 'Bachelor of Science in Psychology – Industrial Organization Track'],
    'College of Business and Accountancy': ['Bachelor of Science in Accountancy', 'Bachelor of Science in Management Accounting', 'Bachelor of Science in Business Administration – Human Resource Management', 'Bachelor of Science in Business Administration – Business Economics', 'Bachelor of Science in Business Administration – Financial Management', 'Bachelor of Science in Business Administration – Marketing Management', 'Bachelor of Science in Entrepreneurship – Track 1: Franchising and Trading', 'Bachelor of Science in Entrepreneurship – Track 2: Agri-business', 'Bachelor of Science in Entrepreneurship – Track 3: Innovation and Technology', 'Bachelor of Science in Public Administration'],
    'College of Criminal Justice Education': ['Bachelor of Science in Criminology'],
    'College of Engineering, Architecture and Technology': ['Bachelor of Science in Architecture', 'Bachelor of Science in Civil Engineering', 'Bachelor of Science in Electrical Engineering', 'Bachelor of Science in Mechanical Engineering', 'Bachelor of Science in Petroleum Engineering'],
    'College of Hospitality Management and Tourism': ['Bachelor of Science in Hospitality Management – Culinary Arts and Kitchen Management', 'Bachelor of Science in Hospitality Management – Hotel, Resort and Club Management', 'Bachelor of Science in Tourism Management'],
    'College of Nursing and Health Sciences': ['Bachelor of Science in Nursing', 'Bachelor of Science in Midwifery', 'Diploma in Midwifery'],
    'College of Sciences': ['Bachelor of Science in Biology – Medical Biology', 'Bachelor of Science in Biology – Preparatory Medicine', 'Bachelor of Science in Marine Biology', 'Bachelor of Science in Computer Science', 'Bachelor of Science in Environmental Science', 'Bachelor of Science in Information Technology'],
    'College of Teacher Education': ['Bachelor of Elementary Education', 'Bachelor of Secondary Education – English', 'Bachelor of Secondary Education – Filipino', 'Bachelor of Secondary Education – Mathematics', 'Bachelor of Secondary Education – Science', 'Bachelor of Secondary Education – Social Studies', 'Bachelor of Secondary Education – Values Education', 'Bachelor of Physical Education']
  };
  const COLLEGES = Object.keys(PROGRAMS);
  const COLLEGE_SHORT = {
    'College of Arts and Humanities': 'CAH', 'College of Business and Accountancy': 'CBA', 'College of Criminal Justice Education': 'CCJE', 'College of Engineering, Architecture and Technology': 'CEAT', 'College of Hospitality Management and Tourism': 'CHMT', 'College of Nursing and Health Sciences': 'CNHS', 'College of Sciences': 'CS', 'College of Teacher Education': 'CTE'
  };

  const ICONS = {
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5', books: 'M4 4h4v16H4zM10 4h4v16h-4zM16.5 4.5l3.9-1 3.6 15.5-3.9 1z', inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4.3-4.3', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', users: 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', plus: 'M12 5v14M5 12h14', pencil: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6', check: 'M20 6 9 17l-5-5', x: 'M18 6 6 18M6 6l12 12', arrowRight: 'M5 12h14M13 6l6 6-6 6', undo: 'M3 7v6h6M3 13a9 9 0 1 0 3-7.7L3 8', logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 16v-4M12 8h.01', alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2', calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2', hand: 'M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0', eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', eyeOff: 'M17.9 17.9A10 10 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M1 1l22 22', key: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4'
  };

  function icon(name, size) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', size || 18); svg.setAttribute('height', size || 18); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '2'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'icon');
    const path = document.createElementNS(ns, 'path'); path.setAttribute('d', ICONS[name] || ''); svg.appendChild(path); return svg;
  }
  function fillIcons(rootEl) {
    (rootEl || document).querySelectorAll('[data-icon]').forEach(function (holder) { if (holder.firstChild) return; holder.appendChild(icon(holder.dataset.icon, holder.dataset.size ? Number(holder.dataset.size) : 18)); });
  }
  function el(tag, props) {
    const node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      const value = props[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'dataset') Object.assign(node.dataset, value);
      else if (key.indexOf('on') === 0 && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
      else if (value === true) node.setAttribute(key, '');
      else node.setAttribute(key, value);
    });
    Array.prototype.slice.call(arguments, 2).flat().forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.append(child.nodeType ? child : document.createTextNode(String(child)));
    });
    return node;
  }
  const $ = function (id) { return document.getElementById(id); };
  function fillSelect(select, values, placeholder) {
    const current = select.value; select.textContent = ''; if (placeholder) select.append(el('option', { value: '' }, placeholder));
    values.forEach(function (v) { select.append(el('option', { value: v }, v)); }); if (values.indexOf(current) !== -1) select.value = current;
  }
  function bindCollegeProgram(collegeSelect, programSelect, opts) {
    const o = Object.assign({ college: 'Select your college', program: 'Select your program', programFirst: 'Choose a college first', allPrograms: false }, opts || {});
    fillSelect(collegeSelect, COLLEGES, o.college);
    function sync() {
      const list = collegeSelect.value ? PROGRAMS[collegeSelect.value] : (o.allPrograms ? allPrograms() : []);
      fillSelect(programSelect, list, collegeSelect.value || o.allPrograms ? o.program : o.programFirst);
      programSelect.disabled = !collegeSelect.value && !o.allPrograms;
    }
    collegeSelect.addEventListener('change', sync); sync();
    return { set: function (college, program) { collegeSelect.value = college || ''; sync(); programSelect.value = program || ''; } };
  }
  function allPrograms() { return COLLEGES.reduce(function (all, c) { return all.concat(PROGRAMS[c]); }, []); }
  function formValues(form) {
    const values = {}; new FormData(form).forEach(function (value, key) { values[key] = typeof value === 'string' ? value.trim() : value; }); return values;
  }
  function formError(form, box, message, field) {
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
    box.textContent = message || '';
    if (field && form.elements[field]) { const input = form.elements[field]; input.setAttribute('aria-invalid', 'true'); input.focus(); }
  }
  function clearInvalidOnInput(form) { form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); }); }
  function digitsOnly(input) {
    input.addEventListener('input', function () { const cleaned = input.value.replace(/\D/g, ''); if (cleaned !== input.value) input.value = cleaned; });
  }
  function passwordToggle(input) {
    const btn = el('button', { class: 'field-action', type: 'button', 'aria-label': 'Show password', 'aria-pressed': 'false' }, icon('eye', 18));
    btn.addEventListener('click', function () {
      const show = input.type === 'password'; input.type = show ? 'text' : 'password'; btn.setAttribute('aria-pressed', String(show)); btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); btn.textContent = ''; btn.append(icon(show ? 'eyeOff' : 'eye', 18));
    });
    const wrap = el('div', { class: 'field-wrap' }); input.parentNode.insertBefore(wrap, input); wrap.append(input, btn);
  }
  function busy(button, isBusy, busyText) {
    if (isBusy) { button.dataset.label = button.dataset.label || button.textContent; button.disabled = true; button.setAttribute('aria-busy', 'true'); if (busyText) button.textContent = busyText; }
    else { button.disabled = false; button.removeAttribute('aria-busy'); if (busyText && button.dataset.label) button.textContent = button.dataset.label; }
  }
  function toast(message, type, action) {
    let box = $('toast-container');
    if (!box) { box = el('div', { id: 'toast-container', class: 'toast-container', 'aria-live': 'polite' }); document.body.appendChild(box); }
    const item = el('div', { class: 'toast toast--' + (type || 'success'), role: 'status' }, icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check', 18), el('span', { class: 'toast__text' }, message), action ? el('a', { class: 'toast__action', href: action.href }, action.label) : null);
    box.appendChild(item);
    setTimeout(function () { item.classList.add('toast--leaving'); setTimeout(function () { item.remove(); }, 250); }, action ? 6000 : 3500);
  }
  function errorToast() { toast('Something went wrong. Please try again.', 'error'); }
  function openModal(opts) {
    const lastFocus = document.activeElement;
    const closeBtn = el('button', { class: 'icon-btn icon-btn--plain', type: 'button', 'aria-label': 'Close' }, icon('x', 18));
    const dialog = el('div', { class: 'modal' + (opts.wide ? ' modal--wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-title' }, el('div', { class: 'modal__header' }, el('div', {}, el('h2', { class: 'modal__title', id: 'modal-title' }, opts.title), opts.subtitle ? el('p', { class: 'modal__subtitle' }, opts.subtitle) : null), closeBtn), el('div', { class: 'modal__body' }, opts.body || null), opts.actions ? el('div', { class: 'modal__actions' }, opts.actions) : null);
    const backdrop = el('div', { class: 'modal-backdrop' }, dialog);
    let closed = false;
    function focusables() { return Array.prototype.slice.call(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]):not([readonly]), select:not([disabled]), textarea, a[href]')); }
    function close(result) {
      if (closed) return; closed = true; document.removeEventListener('keydown', onKey); backdrop.remove(); document.body.classList.remove('has-modal'); if (lastFocus && lastFocus.focus) lastFocus.focus(); if (opts.onClose) opts.onClose(result);
    }
    function onKey(e) {
      if (e.key === 'Escape') close(false);
      if (e.key === 'Tab') {
        const items = focusables(); if (!items.length) return; const first = items[0]; const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    closeBtn.addEventListener('click', function () { close(false); });
    backdrop.addEventListener('mousedown', function (e) { if (e.target === backdrop) close(false); });
    document.addEventListener('keydown', onKey); document.body.appendChild(backdrop); document.body.classList.add('has-modal');
    const firstField = dialog.querySelector('.modal__body input:not([readonly]):not([disabled]), .modal__body select, .modal__body textarea'); (firstField || focusables()[focusables().length - 1] || closeBtn).focus();
    return { close: close };
  }
  function confirmDialog(message, options) {
    const o = Object.assign({ title: 'Are you sure?', confirmText: 'Confirm', tone: 'primary' }, options || {});
    return new Promise(function (resolve) {
      const cancel = el('button', { class: 'btn btn--ghost', type: 'button' }, o.cancelText || 'Cancel');
      const okBtn = el('button', { class: 'btn btn--' + o.tone, type: 'button' }, o.confirmText);
      const modal = openModal({ title: o.title, body: el('p', { class: 'modal__message' }, message), actions: [cancel, okBtn], onClose: function (result) { resolve(result === true); } });
      cancel.addEventListener('click', function () { modal.close(false); }); okBtn.addEventListener('click', function () { modal.close(true); }); okBtn.focus();
    });
  }
  function remarksDialog(message, options) {
    const o = Object.assign({ title: 'Add remarks', confirmText: 'Confirm', tone: 'primary', label: 'Remarks (optional)', placeholder: '' }, options || {});
    return new Promise(function (resolve) {
      const area = el('textarea', { class: 'input input--area', id: 'remarks-field', rows: '3', maxlength: '200', placeholder: o.placeholder });
      const cancel = el('button', { class: 'btn btn--ghost', type: 'button' }, 'Cancel');
      const okBtn = el('button', { class: 'btn btn--' + o.tone, type: 'button' }, o.confirmText);
      let value = null;
      const modal = openModal({ title: o.title, body: el('div', { class: 'form' }, el('p', { class: 'modal__message' }, message), el('div', { class: 'field' }, el('label', { class: 'field__label', for: 'remarks-field' }, o.label), area)), actions: [cancel, okBtn], onClose: function () { resolve(value); } });
      cancel.addEventListener('click', function () { modal.close(false); }); okBtn.addEventListener('click', function () { value = area.value.trim(); modal.close(true); });
    });
  }
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pad(n) { return String(n).padStart(2, '0'); }
  function toDateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return toDateStr(new Date()); }
  function addDays(dateStr, days) { const p = dateStr.split('-').map(Number); return toDateStr(new Date(p[0], p[1] - 1, p[2] + days)); }
  function parse(value) { if (/^\d{4}-\d{2}-\d{2}$/.test(value)) { const p = value.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); } return new Date(value); }
  function formatDateOnly(value) { if (!value) return '—'; const d = parse(value); return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
  function formatShort(value) { if (!value) return '—'; const d = parse(value); const base = MONTHS[d.getMonth()] + ' ' + d.getDate(); return d.getFullYear() === new Date().getFullYear() ? base : base + ', ' + d.getFullYear(); }
  function formatTime(iso) { const d = new Date(iso); const h = d.getHours(); return (h % 12 || 12) + ':' + pad(d.getMinutes()) + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function formatDate(iso) { return iso ? formatDateOnly(iso) + ' · ' + formatTime(iso) : '—'; }
  function daysLeftText(days) { if (days < 0) return Math.abs(days) + (days === -1 ? ' day overdue' : ' days overdue'); if (days === 0) return 'Due today'; return days + (days === 1 ? ' day left' : ' days left'); }
  const TONES = { Available: 'available', Borrowed: 'borrowed', Pending: 'pending', Overdue: 'overdue', 'Due this week': 'soon', 'On time': 'neutral', Returned: 'neutral', Declined: 'declined', Cancelled: 'declined' };
  function badge(status, label) { return el('span', { class: 'badge badge--' + (TONES[status] || 'neutral') }, label || status); }
  function recordBadge(r) { return r.is_overdue ? badge('Overdue') : badge(r.status); }
  function dueBadge(r) { if (r.is_overdue) return badge('Overdue'); if (r.days_left <= 7) return badge('Due this week'); return badge('On time'); }
  function tableMessage(tbody, colspan, text, action) { tbody.textContent = ''; tbody.append(el('tr', { class: 'table__message' }, el('td', { colspan: colspan }, el('p', {}, text), action ? el('a', { class: 'btn btn--ghost btn--sm', href: action.href }, action.label) : null))); }
  function tableLoading(tbody, colspan) { tableMessage(tbody, colspan, 'Loading…'); }
  function selectableRow(tr, onSelect) {
    tr.tabIndex = 0; tr.classList.add('is-selectable'); tr.setAttribute('aria-selected', 'false');
    tr.addEventListener('click', function (e) { if (!e.target.closest('button')) onSelect(); });
    tr.addEventListener('keydown', function (e) { if (e.target !== tr) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } });
    return tr;
  }
  function markSelected(container, selector, isSelected) {
    container.querySelectorAll(selector).forEach(function (tr) { const on = isSelected(tr); tr.classList.toggle('is-selected', on); tr.setAttribute('aria-selected', String(on)); });
  }
  function stack(main, sub, subNoWrap) { return el('div', { class: 'stack' }, el('span', { class: 'stack__main' }, main), sub ? el('span', { class: 'stack__sub' + (subNoWrap ? ' nowrap' : '') }, sub) : null); }
  function statCard(label, value, iconName, tone, hint) { return el('div', { class: 'stat' + (tone ? ' stat--' + tone : '') }, el('span', { class: 'stat__icon' }, icon(iconName, 20)), el('div', {}, el('p', { class: 'stat__label' }, label), el('p', { class: 'stat__value' }, String(value)), hint ? el('p', { class: 'stat__hint' }, hint) : null)); }
  function debounce(fn, ms) { let timer; return function () { const args = arguments; clearTimeout(timer); timer = setTimeout(function () { fn.apply(null, args); }, ms); }; }
  function segmented(group, onChange) {
    const buttons = group.querySelectorAll('[data-value]');
    function set(value) { buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === value)); }); }
    buttons.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.value); onChange(b.dataset.value); }); });
    return { set: set };
  }
  function tabs(tablist, onChange) {
    const list = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    function show(tab) {
      list.forEach(function (t) { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $(t.getAttribute('aria-controls')).hidden = !on; });
      if (onChange) onChange(tab.id);
    }
    list.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length]; show(next); next.focus(); });
    });
    return { show: function (id) { show($(id)); } };
  }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function initials(first, last) { return ((first || '').charAt(0) + (last || '').charAt(0)).toUpperCase(); }

  return {
    PROGRAMS: PROGRAMS, COLLEGES: COLLEGES, COLLEGE_SHORT: COLLEGE_SHORT, $: $, el: el, icon: icon, fillIcons: fillIcons, fillSelect: fillSelect, bindCollegeProgram: bindCollegeProgram, formValues: formValues, formError: formError, clearInvalidOnInput: clearInvalidOnInput, digitsOnly: digitsOnly, passwordToggle: passwordToggle, busy: busy, toast: toast, errorToast: errorToast, openModal: openModal, confirmDialog: confirmDialog, remarksDialog: remarksDialog, todayStr: todayStr, addDays: addDays, formatDate: formatDate, formatDateOnly: formatDateOnly, formatShort: formatShort, formatTime: formatTime, daysLeftText: daysLeftText, badge: badge, recordBadge: recordBadge, dueBadge: dueBadge, tableMessage: tableMessage, tableLoading: tableLoading, selectableRow: selectableRow, markSelected: markSelected, stack: stack, statCard: statCard, debounce: debounce, segmented: segmented, tabs: tabs, plural: plural, initials: initials
  };
})();

/* -----Router & UI initializers (unchanged)----- */
function startRouter(config) {
  let first = true;
  function render() {
    const requested = location.hash.replace('#', '');
    const name = config.views[requested] ? requested : config.fallback;
    document.querySelectorAll('.view').forEach(function (v) { v.hidden = v.dataset.view !== name; });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      const on = a.dataset.nav === name; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const section = document.querySelector('.view[data-view="' + name + '"]');
    document.title = section.dataset.title + ' · ' + config.appName + ' · PSU Library';
    config.views[name]();
    if (!first) { const heading = section.querySelector('h1'); if (heading) heading.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    first = false;
  }
  window.addEventListener('hashchange', render);
  render();
}
function showScreen(signedIn) {
  UI.$('screen-login').hidden = signedIn; UI.$('screen-app').hidden = !signedIn; UI.$('masthead-user').hidden = !signedIn;
}
function fillMastheadUser(user, meta) {
  UI.$('user-avatar').textContent = UI.initials(user.first_name, user.last_name);
  UI.$('user-name').textContent = user.full_name || (user.first_name + ' ' + user.last_name);
  UI.$('user-meta').textContent = meta;
}

/* -----Student App----- */
const StudentApp = (function () {
  const el = UI.el; const $ = UI.$; let user = null; let started = false;

  function initSignIn() {
    UI.tabs($('auth-tabs'));
    const loginForm = $('login-form'); const loginError = $('login-error'); const loginBtn = $('login-btn');
    UI.digitsOnly(loginForm.elements.student_id); UI.passwordToggle(loginForm.elements.password); UI.clearInvalidOnInput(loginForm);

    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const v = UI.formValues(loginForm);
      if (!v.student_id) return UI.formError(loginForm, loginError, 'Please enter your Student ID.', 'student_id');
      if (!v.password) return UI.formError(loginForm, loginError, 'Please enter your password.', 'password');
      UI.formError(loginForm, loginError, ''); UI.busy(loginBtn, true, 'Signing in…');
      try {
        const res = await DB.loginStudent(v.student_id, v.password);
        if (!res.success) return UI.formError(loginForm, loginError, res.message, res.field);
        Auth.set('student', res.data); loginForm.reset(); enterApp(res.data);
      } catch (err) { UI.errorToast(); } finally { UI.busy(loginBtn, false, 'Signing in…'); }
    });

    $('forgot-password').addEventListener('click', function (e) { e.preventDefault(); UI.toast('Please visit the library counter to reset your password.', 'info'); });

    const regForm = $('register-form'); const regError = $('register-error'); const regBtn = $('register-btn');
    const collegeProgram = UI.bindCollegeProgram(regForm.elements.college, regForm.elements.course);
    UI.digitsOnly(regForm.elements.student_id); UI.digitsOnly(regForm.elements.contact_number); UI.clearInvalidOnInput(regForm);

    regForm.addEventListener('submit', async function (e) {
      e.preventDefault(); const v = UI.formValues(regForm); UI.formError(regForm, regError, ''); UI.busy(regBtn, true, 'Creating account…');
      try {
        const res = await DB.registerStudent(v);
        if (!res.success) return UI.formError(regForm, regError, res.message, res.field);
        regForm.reset(); collegeProgram.set('', ''); $('tab-signin').click(); loginForm.elements.student_id.value = res.data.student_id; loginForm.elements.password.focus();
        UI.toast('Account created! Your password is your Student ID: ' + res.data.student_id + '.', 'success');
      } catch (err) { UI.errorToast(); } finally { UI.busy(regBtn, false, 'Creating account…'); }
    });

    $('reset-data').addEventListener('click', async function () {
      const yes = await UI.confirmDialog('All changes will be lost and the original sample books, students and records will come back.', { title: 'Reset sample data?', confirmText: 'Reset data', tone: 'danger' });
      if (!yes) return; const res = await DB.resetSampleData(); UI.toast(res.message, res.success ? 'success' : 'error');
    });
  }

  function enterApp(account) {
    user = account; showScreen(true); fillMastheadUser(user, 'Student · ' + user.student_id);
    if (!started) {
      started = true; initBrowse(); initMyBooks(); initProfile();
      startRouter({ appName: 'Student Portal', fallback: 'browse', views: { browse: loadBrowse, 'my-books': loadMyBooks, profile: loadProfile } });
    } else { if (location.hash !== '#browse') location.hash = '#browse'; else loadBrowse(); }
    refreshNavCount();
  }

  function logout() {
    Auth.clear('student'); user = null; showScreen(false); history.replaceState(null, '', location.pathname);
    document.title = 'Sign in · Student Portal · PSU Library'; $('login-form').elements.student_id.focus();
  }

  async function refreshNavCount() {
    try {
      const res = await DB.getMyBooks(user.student_id); if (!res.success) return;
      const n = res.data.pending.length + res.data.borrowed.length; const badge = $('nav-count-mybooks');
      badge.textContent = String(n); badge.hidden = n === 0; badge.setAttribute('aria-label', n + ' active');
    } catch (e) { /* ignore */ }
  }

  const browse = { keyword: '', status: 'all', mine: {} };
  function initBrowse() {
    UI.segmented($('browse-filter'), function (value) { browse.status = value; loadBrowse(); });
    $('browse-search').addEventListener('input', UI.debounce(function (e) { browse.keyword = e.target.value; loadBrowse(); }, 300));
  }

  function openRequestForm(book) {
    const today = UI.todayStr(); const error = el('p', { class: 'form-error', role: 'alert' });
    const from = el('input', { class: 'input', id: 'rq-from', name: 'date_borrowed', type: 'date', value: today, min: today, max: UI.addDays(today, DB.MAX_DAYS), required: true });
    const to = el('input', { class: 'input', id: 'rq-to', name: 'due_date', type: 'date', required: true });
    const length = el('p', { class: 'field__hint', id: 'rq-length', 'aria-live': 'polite' });
    function sync() {
      const start = from.value || today; to.min = UI.addDays(start, 1); to.max = UI.addDays(start, DB.MAX_DAYS);
      if (!to.value || to.value < to.min || to.value > to.max) to.value = UI.addDays(start, 7);
      const days = Math.round((new Date(to.value) - new Date(start)) / 86400000);
      length.textContent = 'Borrowing for ' + UI.plural(days, 'day') + ' (up to ' + DB.MAX_DAYS + ' days allowed).';
    }
    from.addEventListener('change', sync); to.addEventListener('change', sync); sync();

    const form = el('form', { class: 'form', id: 'request-form', novalidate: true },
      el('div', { class: 'book-summary' }, el('span', { class: 'book-summary__icon' }, UI.icon('book', 20)), el('div', {}, el('p', { class: 'book-summary__title' }, book.title), el('p', { class: 'book-summary__meta' }, book.author + ' · ' + book.publisher))),
      el('div', { class: 'form-grid' }, el('div', { class: 'field' }, el('label', { class: 'field__label', for: 'rq-from' }, 'Date to borrow'), from), el('div', { class: 'field' }, el('label', { class: 'field__label', for: 'rq-to' }, 'Date to return'), to)),
      length, el('div', { class: 'notice' }, UI.icon('info', 18), el('p', {}, 'The librarian will review your request. Once approved, pick up the book at the library counter and return it in person.')), error);
    UI.clearInvalidOnInput(form);

    const cancel = el('button', { class: 'btn btn--ghost', type: 'button' }, 'Cancel');
    const save = el('button', { class: 'btn btn--primary', type: 'submit', form: 'request-form' }, 'Save request');
    const modal = UI.openModal({ title: 'Borrow this book', subtitle: 'Choose when you will pick it up and return it.', body: form, actions: [cancel, save] });
    cancel.addEventListener('click', function () { modal.close(false); });

    form.addEventListener('submit', async function (e) {
      e.preventDefault(); UI.busy(save, true, 'Saving…');
      try {
        const res = await DB.requestBorrow(book.book_id, user.student_id, from.value, to.value);
        if (!res.success) return UI.formError(form, error, res.message, res.field);
        modal.close(true); UI.toast('Request sent to the librarian.', 'success', { label: 'View in My Books', href: '#my-books' }); loadBrowse(); refreshNavCount();
      } catch (err) { UI.errorToast(); } finally { UI.busy(save, false, 'Saving…'); }
    });
  }

  function bookCard(book, index) {
    const mine = browse.mine[book.book_id]; let action;
    if (mine === 'Pending') action = el('span', { class: 'badge badge--pending' }, 'Requested');
    else if (mine === 'Borrowed') action = el('span', { class: 'badge badge--soon' }, 'You have this');
    else if (book.status === 'Available') {
      action = el('button', { class: 'btn btn--success btn--sm', type: 'button', 'aria-label': 'Borrow ' + book.title }, 'Borrow');
      action.addEventListener('click', function () { openRequestForm(book); });
    } else { action = el('button', { class: 'btn btn--ghost btn--sm', type: 'button', disabled: true }, 'Not available'); }
    const letter = book.title.replace(/^[^A-Za-zÀ-ÿ]+/, '').charAt(0).toUpperCase();
    return el('article', { class: 'book-card' }, el('div', { class: 'book-card__cover book-card__cover--' + (index % 3), 'aria-hidden': 'true' }, el('span', {}, letter)),
      el('div', { class: 'book-card__body' }, el('p', { class: 'book-card__id' }, 'Book ID ' + book.book_id), el('h2', { class: 'book-card__title' }, book.title), el('p', { class: 'book-card__meta' }, book.author), el('p', { class: 'book-card__meta book-card__meta--light' }, book.publisher), el('div', { class: 'book-card__footer' }, UI.badge(book.status), action)));
  }

  async function loadBrowse() {
    const grid = $('book-grid'); grid.setAttribute('aria-busy', 'true');
    try {
      const results = await Promise.all([DB.searchBooks(browse.keyword, browse.status), DB.getMyBooks(user.student_id)]);
      const res = results[0]; browse.mine = {};
      if (results[1].success) {
        results[1].data.pending.forEach(function (r) { browse.mine[r.book_id] = 'Pending'; });
        results[1].data.borrowed.forEach(function (r) { browse.mine[r.book_id] = 'Borrowed'; });
      }
      grid.textContent = ''; if (!res.success) { grid.append(el('p', { class: 'empty' }, res.message)); return; }
      $('browse-count').textContent = UI.plural(res.data.length, 'book') + (browse.keyword || browse.status !== 'all' ? ' found' : ' in the library');
      if (!res.data.length) { grid.append(el('div', { class: 'empty' }, UI.icon('search', 28), el('p', {}, 'No books match your search.'), el('p', { class: 'muted' }, 'Try a different title, author or publisher.'))); return; }
      res.data.forEach(function (book, i) { grid.append(bookCard(book, i)); });
    } catch (err) { UI.errorToast(); } finally { grid.removeAttribute('aria-busy'); }
  }

  function initMyBooks() { UI.tabs($('mybooks-tabs')); }
  async function cancelRequest(r) {
    const yes = await UI.confirmDialog('Cancel your request for "' + r.title + '"? You can request it again later.', { title: 'Cancel request?', confirmText: 'Cancel request', cancelText: 'Keep request', tone: 'danger' });
    if (!yes) return;
    try { const res = await DB.cancelRequest(r.borrow_id, user.student_id); UI.toast(res.message, res.success ? 'success' : 'error'); if (res.success) { loadMyBooks(); refreshNavCount(); } } catch (err) { UI.errorToast(); }
  }

  async function loadMyBooks() {
    const pendingBody = $('pending-body'); const borrowedBody = $('borrowed-body'); const historyBody = $('history-body');
    try {
      const res = await DB.getMyBooks(user.student_id); if (!res.success) { UI.toast(res.message, 'error'); return; }
      const d = res.data; const dueThisWeek = d.borrowed.filter(function (r) { return !r.is_overdue && r.days_left <= 7; }).length; const overdue = d.borrowed.filter(function (r) { return r.is_overdue; }).length;
      const stats = $('mybooks-stats'); stats.textContent = '';
      stats.append(UI.statCard('Pending', d.pending.length, 'clock', 'pending', 'Waiting for approval'), UI.statCard('Borrowed', d.borrowed.length, 'book', 'borrowed', 'Return to the library'), UI.statCard('Due this week', dueThisWeek, 'calendar', 'soon', 'Within 7 days'), UI.statCard('Overdue', overdue, 'alert', 'overdue', overdue ? 'Please return soon' : 'Nothing overdue'));
      $('count-pending').textContent = String(d.pending.length); $('count-borrowed').textContent = String(d.borrowed.length);
      
      if (!d.pending.length) UI.tableMessage(pendingBody, 5, 'No pending requests.', { label: 'Browse books', href: '#browse' });
      else {
        pendingBody.textContent = '';
        d.pending.forEach(function (r) {
          const cancel = el('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'aria-label': 'Cancel request for ' + r.title }, 'Cancel request'); cancel.addEventListener('click', function () { cancelRequest(r); });
          pendingBody.append(el('tr', {}, el('td', {}, UI.stack(r.title, r.author)), el('td', { class: 'nowrap' }, UI.stack(UI.formatDateOnly(r.date_requested), UI.formatTime(r.date_requested))), el('td', { class: 'nowrap' }, UI.formatDateOnly(r.date_borrowed)), el('td', { class: 'nowrap' }, UI.formatDateOnly(r.due_date)), el('td', { class: 'cell-actions' }, el('div', { class: 'row-actions' }, UI.badge('Pending', 'Waiting for approval'), cancel))));
        });
      }
      if (!d.borrowed.length) UI.tableMessage(borrowedBody, 5, 'You have no borrowed books right now.');
      else {
        borrowedBody.textContent = '';
        d.borrowed.forEach(function (r) { borrowedBody.append(el('tr', {}, el('td', {}, UI.stack(r.title, r.author)), el('td', { class: 'nowrap' }, UI.formatDateOnly(r.date_approved)), el('td', { class: 'nowrap' }, UI.formatDateOnly(r.date_borrowed)), el('td', { class: 'nowrap' + (r.is_overdue ? ' text-overdue' : '') }, UI.stack(UI.formatDateOnly(r.due_date), UI.daysLeftText(r.days_left))), el('td', {}, UI.dueBadge(r)))); });
      }
      if (!d.pending.length && d.borrowed.length && $('tab-pending').getAttribute('aria-selected') === 'true') $('tab-borrowed').click();

      if (!d.history.length) UI.tableMessage(historyBody, 8, 'No borrowing history yet.');
      else {
        historyBody.textContent = '';
        d.history.forEach(function (r) { historyBody.append(el('tr', {}, el('td', {}, UI.stack(r.title, r.author)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_requested)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_approved)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_borrowed)), el('td', { class: 'nowrap' + (r.is_overdue ? ' text-overdue' : '') }, UI.formatShort(r.due_date)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_returned)), el('td', {}, UI.recordBadge(r)), el('td', { class: 'muted' }, r.remarks || '—'))); });
      }
    } catch (err) { UI.errorToast(); }
  }

  let profileCollege = null;
  function initProfile() {
    const form = $('profile-form'); const error = $('profile-error'); const saveBtn = $('profile-save');
    profileCollege = UI.bindCollegeProgram(form.elements.college, form.elements.course); UI.digitsOnly(form.elements.contact_number); UI.clearInvalidOnInput(form);
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); UI.formError(form, error, ''); UI.busy(saveBtn, true, 'Saving…');
      try {
        const res = await DB.updateStudentProfile(user.user_id, UI.formValues(form));
        if (!res.success) return UI.formError(form, error, res.message, res.field);
        user = res.data; Auth.set('student', user); fillMastheadUser(user, 'Student · ' + user.student_id); fillProfile(user); UI.toast(res.message, 'success');
      } catch (err) { UI.errorToast(); } finally { UI.busy(saveBtn, false, 'Saving…'); }
    });
    const pwForm = $('password-form'); const pwError = $('password-error'); const pwBtn = $('password-save');
    ['current_password', 'new_password', 'confirm_password'].forEach(function (n) { UI.passwordToggle(pwForm.elements[n]); }); UI.clearInvalidOnInput(pwForm);
    pwForm.addEventListener('submit', async function (e) {
      e.preventDefault(); const v = UI.formValues(pwForm);
      if (!v.current_password) return UI.formError(pwForm, pwError, 'Please enter your current password.', 'current_password');
      if (!v.new_password) return UI.formError(pwForm, pwError, 'Please enter a new password.', 'new_password');
      if (v.new_password !== v.confirm_password) return UI.formError(pwForm, pwError, 'The new passwords do not match.', 'confirm_password');
      UI.formError(pwForm, pwError, ''); UI.busy(pwBtn, true, 'Changing…');
      try {
        const res = await DB.changePassword(user.user_id, v.current_password, v.new_password);
        if (!res.success) return UI.formError(pwForm, pwError, res.message, res.field);
        pwForm.reset(); UI.toast(res.message, 'success');
      } catch (err) { UI.errorToast(); } finally { UI.busy(pwBtn, false, 'Changing…'); }
    });
  }

  function fillProfile(account) {
    const form = $('profile-form'); form.elements.student_id.value = account.student_id; form.elements.first_name.value = account.first_name; form.elements.middle_name.value = account.middle_name || ''; form.elements.last_name.value = account.last_name; profileCollege.set(account.college, account.course); form.elements.contact_number.value = account.contact_number; $('profile-avatar').textContent = UI.initials(account.first_name, account.last_name); $('profile-name').textContent = account.full_name || (account.first_name + ' ' + account.last_name); $('profile-sub').textContent = account.course + ' · ' + account.college;
  }
  async function loadProfile() { try { const res = await DB.getUserById(user.user_id); if (res.success) fillProfile(res.data); } catch (err) { UI.errorToast(); } }

  function start() {
    initSignIn(); $('btn-logout').addEventListener('click', logout);
    const saved = Auth.current('student'); if (saved) enterApp(saved); else { showScreen(false); document.title = 'Sign in · Student Portal · PSU Library'; }
  }
  return { start: start };
})();

/* -----Librarian App----- */
const LibrarianApp = (function () {
  const el = UI.el; const $ = UI.$; let user = null; let started = false;

  function initSignIn() {
    const form = $('login-form'); const error = $('login-error'); const btn = $('login-btn');
    UI.passwordToggle(form.elements.password); UI.clearInvalidOnInput(form);
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); const v = UI.formValues(form);
      if (!v.username) return UI.formError(form, error, 'Please enter your username.', 'username');
      if (!v.password) return UI.formError(form, error, 'Please enter your password.', 'password');
      UI.formError(form, error, ''); UI.busy(btn, true, 'Signing in…');
      try {
        const res = await DB.loginLibrarian(v.username, v.password);
        if (!res.success) return UI.formError(form, error, res.message, res.field);
        Auth.set('librarian', res.data); form.reset(); enterApp(res.data);
      } catch (err) { UI.errorToast(); } finally { UI.busy(btn, false, 'Signing in…'); }
    });
    $('reset-data').addEventListener('click', async function () {
      const yes = await UI.confirmDialog('All changes will be lost and the original sample books, students and records will come back.', { title: 'Reset sample data?', confirmText: 'Reset data', tone: 'danger' });
      if (!yes) return; const res = await DB.resetSampleData(); UI.toast(res.message, res.success ? 'success' : 'error');
    });
  }

  function enterApp(account) {
    user = account; showScreen(true); fillMastheadUser(user, 'Librarian');
    if (!started) {
      started = true; initBooks(); initRequests(); initRecords();
      startRouter({ appName: 'Librarian Portal', fallback: 'dashboard', views: { dashboard: loadDashboard, books: loadBooks, requests: loadRequests, records: loadRecords } });
    } else { if (location.hash !== '#dashboard') location.hash = '#dashboard'; else loadDashboard(); }
    refreshNavCount();
  }

  function logout() { Auth.clear('librarian'); user = null; showScreen(false); history.replaceState(null, '', location.pathname); document.title = 'Sign in · Librarian Portal · PSU Library'; $('login-form').elements.username.focus(); }

  async function refreshNavCount() {
    try { const res = await DB.getDashboardStats(); if (!res.success) return; const n = res.data.pending_requests; const badge = $('nav-count-requests'); badge.textContent = String(n); badge.hidden = n === 0; badge.setAttribute('aria-label', n + ' pending'); } catch (e) { /* ignore */ }
  }

  const PERIODS = { today: { label: 'today', subtitle: 'Approved borrows today' }, week: { label: 'in the last 7 days', subtitle: 'Approved borrows in the last 7 days' }, month: { label: 'in the last 30 days', subtitle: 'Approved borrows in the last 30 days' } };
  const dash = { period: 'month', colleges: [], wired: false };
  function renderChart() {
    const period = dash.period; const list = dash.colleges.slice().sort(function (a, b) { return b[period] - a[period] || a.college.localeCompare(b.college); }); const max = Math.max.apply(null, list.map(function (c) { return c[period]; }).concat([1])); const total = list.reduce(function (sum, c) { return sum + c[period]; }, 0);
    $('chart-subtitle').textContent = PERIODS[period].subtitle;
    const summary = $('chart-summary'); summary.textContent = ''; summary.append(UI.icon('chart', 18));
    if (!total) summary.append(el('span', {}, 'No approved borrows ' + PERIODS[period].label + ' yet.'));
    else summary.append(el('span', {}, el('strong', {}, list[0].college), ' borrowed the most books ' + PERIODS[period].label + ' (' + UI.plural(list[0][period], 'book') + ' out of ' + total + ').'));
    const chart = $('college-chart'); chart.textContent = '';
    list.forEach(function (c, i) {
      const value = c[period]; const fill = el('div', { class: 'bar__fill' }); fill.style.width = (value / max * 100) + '%';
      chart.append(el('div', { class: 'bar' + (i === 0 && value > 0 ? ' bar--top' : '') }, el('span', { class: 'bar__label', title: c.college }, c.college.replace('College of ', '')), el('div', { class: 'bar__track', role: 'img', 'aria-label': c.college + ': ' + UI.plural(value, 'book') }, fill), el('span', { class: 'bar__value' }, String(value))));
    });
  }
  async function loadDashboard() {
    if (!dash.wired) { dash.wired = true; UI.segmented($('period-filter'), function (value) { dash.period = value; renderChart(); }); }
    $('dash-welcome').textContent = 'Magandang araw, ' + user.first_name + '! Here is today’s overview of the library.';
    $('dash-date').textContent = UI.formatDateOnly(UI.todayStr());
    try {
      const results = await Promise.all([DB.getDashboardStats(), DB.getCollegeStats(), DB.getBorrowRecords({ status: 'Pending', sort: 'recent' }), DB.getBorrowRecords({ status: 'Overdue', sort: 'due' })]);
      const s = results[0].data; const stats = $('dash-stats'); stats.textContent = '';
      stats.append(UI.statCard('Total books', s.total_books, 'books', 'brand'), UI.statCard('Available', s.available, 'check', 'available'), UI.statCard('Borrowed', s.borrowed, 'book', 'borrowed'), UI.statCard('Pending requests', s.pending_requests, 'clock', 'pending'), UI.statCard('Overdue', s.overdue, 'alert', 'overdue'), UI.statCard('Students', s.total_students, 'users', 'soon'));
      dash.colleges = results[1].data; renderChart();
      const breakdown = $('breakdown-body'); breakdown.textContent = '';
      dash.colleges.slice().sort(function (a, b) { return b.month - a.month || a.college.localeCompare(b.college); }).forEach(function (c) { breakdown.append(el('tr', {}, el('td', {}, UI.stack(c.college, UI.COLLEGE_SHORT[c.college])), el('td', { class: 'num' }, String(c.today)), el('td', { class: 'num' }, String(c.week)), el('td', { class: 'num' }, String(c.month)))); });
      const list = $('attention-list'); list.textContent = ''; const pending = results[2].data; const overdue = results[3].data;
      pending.slice(0, 4).forEach(function (r) { list.append(el('li', { class: 'attention' }, UI.stack(r.title, r.student_name + ' · requested ' + UI.formatShort(r.date_requested)), UI.badge('Pending'))); });
      overdue.slice(0, 4).forEach(function (r) { list.append(el('li', { class: 'attention' }, UI.stack(r.title, r.student_name + ' · due ' + UI.formatShort(r.due_date)), UI.badge('Overdue', UI.daysLeftText(r.days_left)))); });
      if (!pending.length && !overdue.length) list.append(el('li', { class: 'empty' }, 'All caught up. Nothing needs attention.'));
    } catch (err) { UI.errorToast(); }
  }

  const books = { selectedId: null, keyword: '', status: 'all', filter: null };
  function initBooks() {
    books.filter = UI.segmented($('books-filter'), function (value) { books.status = value; loadBooks(); });
    $('books-search').addEventListener('input', UI.debounce(function (e) { books.keyword = e.target.value; loadBooks(); }, 300));
    $('btn-add-book').addEventListener('click', function () { openBookForm(null); });
    $('books-clear').addEventListener('click', function () { books.selectedId = null; books.keyword = ''; books.status = 'all'; $('books-search').value = ''; books.filter.set('all'); loadBooks(); });
  }

  function openBookForm(book) {
    const isEdit = !!book; const error = el('p', { class: 'form-error', role: 'alert' });
    function field(id, label, name, value, hint) { return el('div', { class: 'field' }, el('label', { class: 'field__label', for: id }, label), el('input', { class: 'input', id: id, name: name, type: 'text', value: value || '', maxlength: '150', autocomplete: 'off' }), hint ? el('p', { class: 'field__hint' }, hint) : null); }
    const form = el('form', { class: 'form', id: 'book-form', novalidate: true }, field('bk-title', 'Title', 'title', isEdit ? book.title : '', 'Example: Noli Me Tangere'), field('bk-author', 'Author', 'author', isEdit ? book.author : '', 'Separate several authors with commas.'), field('bk-publisher', 'Publisher', 'publisher', isEdit ? book.publisher : ''), el('div', { class: 'field' }, el('label', { class: 'field__label', for: 'bk-status' }, 'Status'), el('input', { class: 'input', id: 'bk-status', name: 'status', type: 'text', value: isEdit ? book.status : 'Available', readonly: true }), el('p', { class: 'field__hint' }, 'Status changes automatically when a request is approved or a book is returned.')), error);
    UI.clearInvalidOnInput(form);
    const cancel = el('button', { class: 'btn btn--ghost', type: 'button' }, 'Cancel'); const submit = el('button', { class: 'btn btn--primary', type: 'submit', form: 'book-form' }, isEdit ? 'Save changes' : 'Add book');
    const modal = UI.openModal({ title: isEdit ? 'Edit book' : 'Add a new book', subtitle: isEdit ? 'Book ID ' + book.book_id : 'The Book ID is given automatically.', body: form, actions: [cancel, submit] });
    cancel.addEventListener('click', function () { modal.close(false); });
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); UI.busy(submit, true, 'Saving…');
      try {
        const data = UI.formValues(form); const res = isEdit ? await DB.updateBook(book.book_id, data) : await DB.addBook(data);
        if (!res.success) return UI.formError(form, error, res.message, res.field);
        modal.close(true); UI.toast(res.message, 'success'); books.selectedId = res.data.book_id; loadBooks();
      } catch (err) { UI.errorToast(); } finally { UI.busy(submit, false, 'Saving…'); }
    });
  }

  async function deleteBook(book) {
    const yes = await UI.confirmDialog('Delete "' + book.title + '" by ' + book.author + '? This cannot be undone.', { title: 'Delete this book?', confirmText: 'Delete book', tone: 'danger' });
    if (!yes) return;
    try { const res = await DB.deleteBook(book.book_id); UI.toast(res.message, res.success ? 'success' : 'error'); if (res.success) { books.selectedId = null; loadBooks(); } } catch (err) { UI.errorToast(); }
  }

  function updateBookSelection() {
    const tbody = $('books-body');
    tbody.querySelectorAll('tr[data-id]').forEach(function (tr) { const on = Number(tr.dataset.id) === books.selectedId; tr.classList.toggle('is-selected', on); tr.setAttribute('aria-selected', String(on)); tr.querySelectorAll('.icon-btn').forEach(function (b) { b.disabled = !on; }); });
    const row = tbody.querySelector('tr.is-selected'); const text = $('books-selection'); text.textContent = '';
    if (row) text.append('Selected: ', el('strong', {}, row.dataset.title), ' — use the pencil to edit or the trash to delete.');
    else text.textContent = 'Click a row to select a book. The pencil and trash buttons work only on the selected row.';
  }

  function bookRow(book) {
    const edit = el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Edit ' + book.title, title: 'Edit', disabled: true }, UI.icon('pencil', 16));
    const del = el('button', { class: 'icon-btn icon-btn--danger', type: 'button', 'aria-label': 'Delete ' + book.title, title: 'Delete', disabled: true }, UI.icon('trash', 16));
    edit.addEventListener('click', function () { openBookForm(book); }); del.addEventListener('click', function () { deleteBook(book); });
    const tr = el('tr', { dataset: { id: book.book_id, title: book.title } }, el('td', { class: 'cell-id' }, String(book.book_id)), el('td', {}, UI.stack(book.title, book.pending_requests ? UI.plural(book.pending_requests, 'pending request') : '')), el('td', {}, book.author), el('td', {}, book.publisher), el('td', {}, UI.badge(book.status)), el('td', { class: 'cell-actions' }, el('div', { class: 'row-actions' }, edit, del)));
    UI.selectableRow(tr, function () { books.selectedId = book.book_id; updateBookSelection(); });
    return tr;
  }

  async function loadBooks() {
    const tbody = $('books-body');
    try {
      const res = await DB.searchBooks(books.keyword, books.status);
      if (!res.success) return UI.tableMessage(tbody, 6, res.message);
      $('books-count').textContent = UI.plural(res.data.length, 'book') + (books.keyword || books.status !== 'all' ? ' found.' : ' in the collection.');
      if (!res.data.length) { UI.tableMessage(tbody, 6, 'No books match your search.'); updateBookSelection(); return; }
      tbody.textContent = ''; res.data.forEach(function (b) { tbody.append(bookRow(b)); }); updateBookSelection();
      const selected = tbody.querySelector('tr.is-selected'); if (selected) selected.scrollIntoView({ block: 'nearest' });
    } catch (err) { UI.tableMessage(tbody, 6, 'Could not load books.'); UI.errorToast(); }
  }

  const req = { selected: null, keyword: '' };
  function initRequests() {
    $('requests-search').addEventListener('input', UI.debounce(function (e) { req.keyword = e.target.value; req.selected = null; loadRequests(); }, 300));
    $('btn-approve').addEventListener('click', approve); $('btn-decline').addEventListener('click', decline); $('btn-return').addEventListener('click', markReturned);
  }

  function updateRequestButtons() {
    const s = req.selected;
    $('btn-approve').disabled = !(s && s.list === 'requests'); $('btn-decline').disabled = !(s && s.list === 'requests'); $('btn-return').disabled = !(s && s.list === 'borrowed');
    const hint = $('requests-hint'); hint.textContent = '';
    if (!s) hint.textContent = 'Select a request to approve or decline it, or a borrowed book to mark it as returned.';
    else hint.append('Selected: ', el('strong', {}, s.record.title), ' — ' + s.record.student_name + (s.list === 'requests' ? '. Approve or decline it.' : '. Mark it as returned once the book is back.'));
    UI.markSelected($('request-board'), 'tr[data-key]', function (tr) { return !!s && tr.dataset.key === s.list + '-' + s.record.borrow_id; });
  }

  function requestRow(list, r) {
    const sub = list === 'requests' && r.same_book_requests > 1 ? UI.plural(r.same_book_requests, 'request') + ' for this book' : '';
    const tr = el('tr', { dataset: { key: list + '-' + r.borrow_id } }, el('td', { class: 'cell-id' }, String(r.borrow_id)), el('td', {}, UI.stack(r.title, sub)), el('td', {}, UI.stack(r.student_name, r.student_id, true)), el('td', { class: 'nowrap' + (r.is_overdue ? ' text-overdue' : '') }, UI.formatShort(r.due_date), r.is_overdue ? el('span', { class: 'sr-only' }, ' (overdue)') : null), el('td', { class: 'nowrap' }, UI.formatShort(r.date_borrowed)));
    UI.selectableRow(tr, function () { req.selected = { list: list, record: r }; updateRequestButtons(); });
    return tr;
  }

  async function fillList(status, tbody, countId, list, emptyText) {
    const res = await DB.getBorrowRecords({ keyword: req.keyword, status: status, sort: 'due' });
    if (!res.success) return UI.tableMessage(tbody, 5, res.message);
    $(countId).textContent = String(res.data.length); if (!res.data.length) return UI.tableMessage(tbody, 5, emptyText);
    tbody.textContent = ''; res.data.forEach(function (r) { tbody.append(requestRow(list, r)); });
  }

  async function loadRequests() {
    try { await Promise.all([fillList('Pending', $('requests-body'), 'requests-count', 'requests', req.keyword ? 'No requests match your search.' : 'No pending requests. You are all caught up!'), fillList('Borrowed', $('borrowed-body'), 'borrowed-count', 'borrowed', req.keyword ? 'No borrowed books match your search.' : 'No borrowed books right now.')]); updateRequestButtons(); } catch (err) { UI.errorToast(); }
  }

  async function runAction(work) {
    try {
      const res = await work(); if (res === null) return; UI.toast(res.message, res.success ? 'success' : 'error');
      if (!res.success) return; req.selected = null; loadRequests(); refreshNavCount();
    } catch (err) { UI.errorToast(); }
  }

  function approve() {
    const r = req.selected && req.selected.record; if (!r) return;
    runAction(async function () {
      const others = r.same_book_requests - 1;
      const yes = await UI.confirmDialog('Lend "' + r.title + '" to ' + r.student_name + ' from ' + UI.formatDateOnly(r.date_borrowed) + ' to ' + UI.formatDateOnly(r.due_date) + '?' + (others > 0 ? ' The other ' + UI.plural(others, 'request') + ' for this book will be declined.' : ''), { title: 'Approve request?', confirmText: 'Approve', tone: 'success' });
      return yes ? DB.approveRequest(r.borrow_id) : null;
    });
  }

  function decline() {
    const r = req.selected && req.selected.record; if (!r) return;
    runAction(async function () {
      const reason = await UI.remarksDialog('Decline the request of ' + r.student_name + ' for "' + r.title + '"? The student will see your reason in their history.', { title: 'Decline request?', confirmText: 'Decline', tone: 'danger', label: 'Reason (optional)', placeholder: 'e.g. Copy is reserved for a class reading list.' });
      return reason === null ? null : DB.declineRequest(r.borrow_id, reason);
    });
  }

  function markReturned() {
    const r = req.selected && req.selected.record; if (!r) return;
    runAction(async function () {
      const remarks = await UI.remarksDialog(r.student_name + ' is returning "' + r.title + '". It will be removed from their borrowed books and become available again.', { title: 'Mark as returned?', confirmText: 'Mark as returned', label: 'Book condition / remarks (optional)', placeholder: 'e.g. Good condition' });
      return remarks === null ? null : DB.returnBook(r.borrow_id, remarks);
    });
  }

  const rec = { keyword: '', status: 'all', college: '', course: '', filter: null, colleges: null };
  function initRecords() {
    rec.filter = UI.segmented($('records-filter'), function (value) { rec.status = value; loadRecords(); });
    const college = $('records-college'); const course = $('records-course');
    rec.colleges = UI.bindCollegeProgram(college, course, { college: 'All colleges', program: 'All courses', allPrograms: true });
    college.addEventListener('change', function () { rec.college = college.value; rec.course = course.value; loadRecords(); });
    course.addEventListener('change', function () { rec.course = course.value; loadRecords(); });
    $('records-search').addEventListener('input', UI.debounce(function (e) { rec.keyword = e.target.value; loadRecords(); }, 300));
    $('records-clear').addEventListener('click', function () { rec.keyword = ''; rec.status = 'all'; rec.college = ''; rec.course = ''; $('records-search').value = ''; rec.filter.set('all'); rec.colleges.set('', ''); loadRecords(); });
  }

  async function loadRecords() {
    const tbody = $('records-body');
    try {
      const res = await DB.getBorrowRecords({ keyword: rec.keyword, status: rec.status, college: rec.college, course: rec.course, sort: 'recent' });
      if (!res.success) return UI.tableMessage(tbody, 11, res.message);
      $('records-count').textContent = UI.plural(res.data.length, 'record'); if (!res.data.length) return UI.tableMessage(tbody, 11, 'No records match these filters.');
      tbody.textContent = ''; const frag = document.createDocumentFragment();
      res.data.forEach(function (r) {
        frag.append(el('tr', {}, el('td', { class: 'cell-id' }, String(r.borrow_id)), el('td', {}, UI.stack(r.student_name, r.student_id, true)), el('td', {}, UI.stack(UI.COLLEGE_SHORT[r.college] || r.college, r.course)), el('td', {}, UI.stack(r.title, r.author + ' · Book ID ' + r.book_id)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_requested)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_borrowed)), el('td', { class: 'nowrap' + (r.is_overdue ? ' text-overdue' : '') }, UI.formatShort(r.due_date)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_approved)), el('td', { class: 'nowrap' }, UI.formatShort(r.date_returned)), el('td', {}, UI.recordBadge(r)), el('td', { class: 'muted cell-remarks' }, r.remarks || '—')));
      });
      tbody.append(frag);
    } catch (err) { UI.tableMessage(tbody, 11, 'Could not load records.'); UI.errorToast(); }
  }

  function start() {
    initSignIn(); $('btn-logout').addEventListener('click', logout);
    const saved = Auth.current('librarian'); if (saved) enterApp(saved); else { showScreen(false); document.title = 'Sign in · Librarian Portal · PSU Library'; }
  }
  return { start: start };
})();

document.addEventListener('DOMContentLoaded', function () {
  UI.fillIcons();
  const app = document.body.dataset.app;
  if (app === 'student') StudentApp.start();
  if (app === 'librarian') LibrarianApp.start();
});