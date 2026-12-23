(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const HR = (window.HR = { views: {} });

  // ---------------------------------------------------------------- state
  const S = (HR.S = {
    lang: localStorage.getItem('hr_lang') || C.DEFAULT_LANG || 'en',
    user: null,
    profile: null,
    role: null,
    myEmp: null,
    cfg: {},
    emps: [],
    vtypes: [],
    holidays: [],
    holSet: new Set(),
    profiles: [],
    faqs: [],
    data: {},
    route: null,
    pendingPasswordSet: /type=(invite|recovery)/.test(location.hash)
  });

  // ---------------------------------------------------------------- i18n
  const t = (HR.t = (k, vars) => {
    const L = window.HR_I18N || {};
    let s = (L[S.lang] && L[S.lang][k]) != null ? L[S.lang][k] : (L.en && L.en[k]) != null ? L.en[k] : k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(b);
    return s;
  });
  HR.credit = () => { const c = C.CREDIT || ''; return typeof c === 'string' ? c : c[S.lang] || c.en || ''; };
  HR.locale = () => (S.lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : S.lang === 'ja' ? 'ja-JP' : 'en-GB');

  // ---------------------------------------------------------------- utils
  const esc = (HR.esc = (v) =>
    String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const $ = (HR.$ = (s, r = document) => r.querySelector(s));
  const $$ = (HR.$$ = (s, r = document) => Array.from(r.querySelectorAll(s)));
  const pad = (HR.pad = (n) => String(n).padStart(2, '0'));
  const iso = (HR.iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  const parse = (HR.parse = (s) => {
    const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  });
  const addDays = (HR.addDays = (s, n) => {
    const d = parse(s);
    d.setDate(d.getDate() + n);
    return iso(d);
  });
  const diffDays = (HR.diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000));
  const today = (HR.today = () => iso(new Date()));
  const round2 = (HR.round2 = (x) => Math.round((Number(x) || 0) * 100) / 100);
  HR.money = (n) => (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  HR.int = (n) => (Number(n) || 0).toLocaleString('en-US');
  HR.fmtDate = (s, opt) => (s ? parse(s).toLocaleDateString(HR.locale(), opt || { year: 'numeric', month: 'short', day: 'numeric' }) : '-');
  HR.fmtDay = (s) => (s ? parse(s).toLocaleDateString(HR.locale(), { weekday: 'short', day: 'numeric', month: 'short' }) : '-');
  HR.fmtDT = (s) => (s ? new Date(s).toLocaleString(HR.locale(), { dateStyle: 'medium', timeStyle: 'short' }) : '-');
  HR.time = (s) => (s ? String(s).slice(0, 5) : '-');
  const mins = (HR.mins = (s) => {
    if (!s) return null;
    const [h, m] = String(s).split(':').map(Number);
    return h * 60 + (m || 0);
  });
  HR.uid = () => Math.random().toString(36).slice(2, 10);
  HR.initials = (n) =>
    String(n || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((x) => x[0])
      .join('')
      .toUpperCase();

  // ---------------------------------------------------------------- icons
  const P = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    sparkle: '<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/><path d="M19 3v4"/><path d="M17 5h4"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    left: '<polyline points="15 18 9 12 15 6"/>',
    right: '<polyline points="9 18 15 12 9 6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    money: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    portal: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
  };
  const ic = (HR.ic = (n) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`);

  // ---------------------------------------------------------------- feedback
  HR.toast = (msg, kind) => {
    let box = $('.toasts');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toasts';
      document.body.appendChild(box);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), kind === 'err' ? 6500 : 3500);
  };
  HR.fail = (e) => {
    console.error(e);
    HR.toast((e && (e.message || e.error_description)) || t('err_generic'), 'err');
  };

  HR.modal = ({ title, body, foot, size, onClose, locked, key, name, plain }) => {
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="modal ${size || ''}" role="dialog" aria-modal="true">
      <div class="modal-h"><h3>${title || ''}</h3>${locked ? '' : `<button class="icon-btn" data-x>${ic('x')}</button>`}</div>
      <div class="modal-b">${body || ''}</div>
      ${foot ? `<div class="modal-f">${foot}</div>` : ''}
    </div>`;
    let kept = null;
    const close = () => {
      o.remove();
      document.removeEventListener('keydown', onKey);
      kept && kept.end();
      onClose && onClose();
    };
    // Escape and a press outside ask first when something is not saved
    const leave = async () => { if (!kept || (await kept.leave())) close(); };
    const onKey = (e) => {
      if (!o.isConnected) return document.removeEventListener('keydown', onKey);
      if (!locked && e.key === 'Escape' && !e.isComposing && $$('.overlay').pop() === o) leave();
    };
    document.addEventListener('keydown', onKey);
    if (!locked) {
      o.addEventListener('mousedown', (e) => e.target === o && leave());
      $('[data-x]', o).onclick = close;
    }
    document.body.appendChild(o);
    if (!plain) kept = HR.keep.modal(o, key, name || title);
    const first = $('input,select,textarea', o);
    first && setTimeout(() => first.focus(), 50);
    return { el: o, close };
  };

  HR.confirm = (msg, okLabel) =>
    new Promise((res) => {
      const m = HR.modal({
        title: t('confirm'),
        size: 'narrow',
        body: `<p style="margin:0">${esc(msg)}</p>`,
        foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${esc(okLabel || t('confirm'))}</button>`,
        onClose: () => res(false)
      });
      $('[data-n]', m.el).onclick = () => m.close();
      $('[data-y]', m.el).onclick = () => {
        res(true);
        m.el.remove();
      };
    });

  HR.prompt = (title, label, opts = {}) =>
    new Promise((res) => {
      const m = HR.modal({
        title,
        key: opts.key,
        size: 'narrow',
        body: `<div class="field"><label>${esc(label)}</label>${
          opts.textarea ? `<textarea class="input" id="pv">${esc(opts.value || '')}</textarea>` : `<input class="input" id="pv" type="${opts.type || 'text'}" value="${esc(opts.value || '')}">`
        }</div>`,
        foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('confirm')}</button>`,
        onClose: () => res(null)
      });
      $('[data-n]', m.el).onclick = () => m.close();
      $('[data-y]', m.el).onclick = () => {
        const v = $('#pv', m.el).value;
        if (opts.required && !v.trim()) return HR.toast(t('err_required'), 'err');
        res(v);
        m.close();
        if (opts.key && v !== (opts.value || '')) HR.keep.put(opts.key, title, { '#pv': v });   // stays until the save went through
      };
    });

  HR.spinner = () => '<div class="spinner"></div>';
  HR.empty = (msg, icon) => `<div class="empty">${ic(icon || 'inbox')}${esc(msg || t('no_data'))}</div>`;
  HR.badge = (txt, tone) => `<span class="badge b-${tone || 'grey'}">${esc(txt)}</span>`;

  // ---------------------------------------------------------------- csv
  HR.parseCSV = (text) => {
    text = text.replace(/^\uFEFF/, '');
    const delim = (text.split('\n')[0].match(/\t/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? '\t' : (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = [];
    let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows.filter((r) => r.some((x) => String(x).trim() !== ''));
  };
  HR.downloadCSV = (name, rows) => {
    const csv = rows.map((r) => r.map((v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  HR.readFile = (file) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsText(file);
    });

  // ---------------------------------------------------------------- domain helpers
  HR.emp = (id) => S.emps.find((e) => e.id === id);
  HR.ename = (e) => (e ? (S.lang === 'ar' && e.full_name_ar ? e.full_name_ar : e.full_name_en) : '-');
  HR.empName = (id) => HR.ename(HR.emp(id));
  HR.vtype = (code) => S.vtypes.find((v) => v.code === Number(code));
  HR.vtName = (code) => {
    const v = HR.vtype(code);
    if (!v) return '#' + code;
    return (S.lang === 'ar' ? v.name_ar : S.lang === 'ja' ? v.name_ja || v.name_en : v.name_en) || v.name_en;
  };
  HR.wage = (e) => {
    const total = (+e.basic_salary || 0) + (+e.housing_allowance || 0) + (+e.other_allowance || 0);
    const daily = total / 30;
    return { total, daily, hourly: daily / 8 };
  };
  HR.isWorkday = (ds) => !(S.cfg.weekend || [5, 6]).includes(parse(ds).getDay()) && !S.holSet.has(ds);
  HR.workdays = (a, b) => {
    if (!a || !b || b < a) return 0;
    let n = 0, d = a;
    while (d <= b) { if (HR.isWorkday(d)) n++; d = addDays(d, 1); }
    return n;
  };
  HR.addDaysSkipHolidays = (s, n) => {
    let d = s, c = 0;
    while (c < n) { d = addDays(d, 1); if (!S.holSet.has(d)) c++; }
    return d;
  };
  HR.cycleOf = (ds) => {
    const day = Number(S.cfg.cycle_day || 15);
    const d = parse(ds || today());
    const st = d.getDate() >= day ? new Date(d.getFullYear(), d.getMonth(), day) : new Date(d.getFullYear(), d.getMonth() - 1, day);
    const en = new Date(st.getFullYear(), st.getMonth() + 1, day - 1);
    return { start: iso(st), end: iso(en) };
  };
  HR.shiftCycle = (c, n) => {
    const d = parse(c.start);
    d.setMonth(d.getMonth() + n);
    return HR.cycleOf(iso(d));
  };
  HR.cycleLabel = (c) => `${HR.fmtDate(c.start, { day: 'numeric', month: 'short' })} - ${HR.fmtDate(c.end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  HR.datesIn = (a, b) => {
    const out = [];
    let d = a;
    while (d <= b) { out.push(d); d = addDays(d, 1); }
    return out;
  };

  HR.dayInfo = (ds, rec, onLeave) => {
    const ws = mins(S.cfg.work_start || '08:00');
    const we = mins(S.cfg.work_end || '16:15');
    if (!HR.isWorkday(ds)) return { k: S.holSet.has(ds) ? 'holiday' : 'weekend' };
    if (onLeave) return { k: 'leave' };
    if (!rec) return ds > today() ? { k: 'future' } : ds === today() ? { k: 'pending' } : { k: 'absent' };
    if (rec.is_remote) {
      if (!rec.remote_start) return { k: 'remote_noreport' };
      const late = mins(rec.remote_start) - ws;
      return late > 0 ? { k: 'remote_late', late } : { k: 'remote' };
    }
    if (!rec.check_in) return { k: 'missing_in' };
    const late = Math.max(0, mins(rec.check_in) - ws);
    const early = rec.check_out ? Math.max(0, we - mins(rec.check_out)) : 0;
    return { k: late > 0 ? 'late' : 'ontime', late, early, missingOut: !rec.check_out };
  };
  HR.dayBadge = (info) => {
    const tone = { ontime: 'green', late: 'amber', absent: 'red', leave: 'blue', weekend: 'grey', holiday: 'grey', remote: 'blue', remote_late: 'amber', remote_noreport: 'red', missing_in: 'red', future: 'grey', pending: 'grey' }[info.k];
    let s = HR.badge(t('day_' + info.k) + (info.late ? ` ${info.late}${t('min_short')}` : ''), tone);
    if (info.early) s += ' ' + HR.badge(t('early_leave') + ` ${info.early}${t('min_short')}`, 'amber');
    if (info.missingOut) s += ' ' + HR.badge(t('missing_out'), 'grey');
    return s;
  };

  HR.stepText = (st) => {
    if (!st) return '-';
    if (st.k === 'pct') return t('st_pct', { v: st.v });
    if (st.k === 'days') return t(st.v == 1 ? 'st_day' : 'st_days', { v: st.v });
    return t('st_' + st.k);
  };

  HR.calcViolation = (v, excludeId) => {
    const e = HR.emp(v.employee_id);
    const vt = HR.vtype(v.code);
    if (!e || !vt || !v.date_from) return null;
    const all = (S.data.violations || []).filter((x) => x.id !== excludeId && x.employee_id === v.employee_id && x.status !== 'cancelled');
    const w = HR.wage(e);
    const win = Number(S.cfg.repeat_window_days || 180);
    const prior = all.filter((x) => x.code === Number(v.code) && x.date_from < v.date_from && diffDays(x.date_from, v.date_from) <= win);
    const occ = prior.length + 1;
    const steps = vt.steps || [];
    const step = steps.length ? steps[Math.min(occ - 1, steps.length - 1)] : { k: 'warning' };
    let fine = 0;
    if (step.k === 'pct') fine = (w.daily * step.v) / 100;
    else if (step.k === 'days') fine = w.daily * step.v;
    let wageDed = 0;
    if (vt.deduct_absence) wageDed += (Number(v.absent_days) || 0) * w.daily;
    if (vt.deduct_late_minutes) wageDed += ((Number(v.late_minutes) || 0) / 60) * w.hourly;
    const prePolicy = !!(S.cfg.deduction_start && v.date_from < S.cfg.deduction_start);
    if (prePolicy) { fine = 0; wageDed = 0; }
    const month = v.date_from.slice(0, 7);
    const others = all.filter((x) => x.date_from.slice(0, 7) === month).reduce((a, x) => a + (+x.fine_amount || 0), 0);
    const capAmt = Number(S.cfg.monthly_fine_cap_days || 5) * w.daily;
    let capped = false;
    if (fine > 0 && others + fine > capAmt + 0.005) { fine = Math.max(0, capAmt - others); capped = true; }
    const dt = v.date_to || v.date_from;
    const overlap = all.some((x) => !(x.date_to < v.date_from || x.date_from > dt));
    return {
      occ, step, fine: round2(fine), wageDed: round2(wageDed), capped, capAmt: round2(capAmt), others: round2(others), prePolicy, overlap, w, vt,
      invDeadline: v.discovered_on ? addDays(v.discovered_on, 30) : null,
      penDeadline: v.investigation_on ? addDays(v.investigation_on, 30) : null
    };
  };

  HR.vioDeadline = (v) => {
    if (['applied', 'cancelled'].includes(v.status)) return null;
    if (['draft', 'investigation'].includes(v.status) && !v.investigation_on) return { kind: 'inv', date: addDays(v.discovered_on, 30) };
    if (v.investigation_on) return { kind: 'pen', date: addDays(v.investigation_on, 30) };
    return null;
  };
  HR.deadlineChip = (dl) => {
    if (!dl) return '';
    const left = diffDays(today(), dl.date);
    const tone = left < 0 ? 'red' : left <= 7 ? 'amber' : 'grey';
    const txt = left < 0 ? t('overdue_by', { n: -left }) : t('days_left', { n: left });
    return `<span class="badge b-${tone}" title="${esc(t(dl.kind === 'inv' ? 'deadline_inv' : 'deadline_pen'))}">${esc(txt)}</span>`;
  };

  HR.statusBadge = (scope, st) => {
    const tones = {
      draft: 'grey', investigation: 'blue', review: 'amber', gm: 'amber', approved: 'green', applied: 'dark', cancelled: 'grey',
      pending_hr: 'amber', pending_manager: 'amber', pending_gm: 'amber', rejected: 'red',
      issued: 'green', delivered: 'dark', refused: 'red', submitted: 'amber', accepted: 'green'
    };
    return HR.badge(t(scope + '_' + st), tones[st]);
  };

  HR.histEntry = (from, to, note) => ({
    at: new Date().toISOString(),
    by: (S.profile && (S.profile.full_name || S.profile.email)) || '',
    role: S.role,
    from, to, note: note || null
  });

  HR.contractLeft = (e) => (e && e.contract_end ? diffDays(today(), e.contract_end) : null);
  // Marubeni rule: 30 days on each joining anniversary, opening balance imported on a set date
  HR.leaveEntitlement = (e) => (e && e.leave_per_year != null ? Number(e.leave_per_year) : 30);
  HR.balanceInfo = (empId, asOf, excludeId) => {
    const e = HR.emp(empId);
    let on = String(asOf || today());
    if (on.length === 4) on = today();
    const od = (e && (e.leave_opening_date || e.hire_date)) || on;
    const open = (e && Number(e.leave_opening)) || 0;
    const per = HR.leaveEntitlement(e);
    const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const plus3m = (ds) => { const [y, m, d] = ds.split('-').map(Number); const last = new Date(y, m + 3, 0).getDate(); return iso(new Date(y, m + 2, Math.min(d, last))); };
    const mine = (S.data.leaves || []).filter((l) => l.employee_id === empId && HR.kindDeducts(l.kind) && l.id !== excludeId && l.start_date >= od);
    const appr = mine.filter((l) => l.status === 'approved');
    const usedIn = (a, b) => appr.filter((l) => l.start_date >= a && l.start_date < b).reduce((x, l) => x + (+l.days || 0), 0);
    let credit = 0, lost = 0;
    let blk = e && Number(e.carry_expire_days) > 0 && e.carry_expire_date ? { amt: Number(e.carry_expire_days), dl: e.carry_expire_date, st: od } : null;
    const close = () => { lost += Math.max(0, blk.amt - usedIn(blk.st, blk.dl)); blk = null; };
    if (e && e.hire_date) {
      const [hy, hm, hd] = e.hire_date.split('-').map(Number);
      for (let n = 1; n <= 80; n++) {
        const a = iso(new Date(hy + n, hm - 1, hd));
        if (blk && blk.dl <= (a < on ? a : on) && blk.dl > od) close();
        if (a > on) break;
        if (a > od) {
          const before = open + credit - lost - usedIn(od, a);
          if (before > 0) {
            // unused days are kept only with an approved carry-over request for this anniversary
            const ok = (S.data.leaves || []).filter((l) => l.employee_id === empId && l.kind === 'carry_over' && l.status === 'approved' && l.start_date === a && l.id !== excludeId).reduce((x, l) => x + (+l.days || 0), 0);
            const amt = Math.min(before, ok);
            lost += before - amt;
            if (amt > 0) blk = { amt, dl: plus3m(a), st: a };
          }
          credit += per;
        }
      }
    }
    if (blk && blk.dl <= on) close();
    const used = appr.reduce((x, l) => x + (+l.days || 0), 0);
    const pending = mine.filter((l) => l.status.startsWith('pending')).reduce((x, l) => x + (+l.days || 0), 0);
    const carryLeft = blk ? Math.max(0, blk.amt - usedIn(blk.st, blk.dl)) : 0;
    return { open, od, credit, lost, used, pending, ent: credit, carry: open - lost, carryLeft, carryDeadline: carryLeft ? blk.dl : null, available: open + credit - lost - used };
  };
  HR.leaveBalance = (e) => (e ? HR.balanceInfo(e.id).available : 0);
  HR.leaveUsed = (empId) => HR.balanceInfo(empId).used;
  HR.leaveDays = (kind, a, b) => {
    if (!a || !b || b < a) return 0;
    if (kind === 'business_trip' || S.cfg.leave_count === 'calendar') return HR.diffDays(a, b) + 1;
    // weekend days count only when the leave runs across them (Sun to Sun counts Fri and Sat, Sun to Thu does not)
    let x = a, y = b;
    while (x <= y && !HR.isWorkday(x)) x = addDays(x, 1);
    while (y >= x && !HR.isWorkday(y)) y = addDays(y, -1);
    if (x > y) return 0;
    let n = 0, d = x;
    while (d <= y) { if (!S.holSet.has(d)) n++; d = addDays(d, 1); }
    return n;
  };
  HR.modOn = (k) => !S.cfg.modules || S.cfg.modules[k] !== false;

  // ---------------------------------------------------------------- roles
  HR.can = {
    hr: () => ['admin', 'hr'].includes(S.role),
    staff: () => ['admin', 'hr', 'reviewer', 'gm'].includes(S.role),
    admin: () => S.role === 'admin',
    gm: () => S.role === 'gm' || S.role === 'admin',
    reviewer: () => S.role === 'reviewer' || S.role === 'admin',
    manager: () => S.role === 'manager' || !!S.emps.find((e) => S.myEmp && e.manager_id === S.myEmp)
  };
  HR.canActLeave = (r) => {
    if (!r.status.startsWith('pending')) return false;
    if (S.role === 'admin') return true;
    if (r.status === 'pending_hr') return S.role === 'hr';
    if (r.status === 'pending_reviewer') return S.role === 'reviewer';
    if (r.status === 'pending_manager') {
      const e = HR.emp(r.employee_id);
      return !!(e && S.myEmp && e.manager_id === S.myEmp);
    }
    if (r.status === 'pending_gm') return S.role === 'gm';
    return false;
  };
  HR.leaveSteps = (r) => {
    const e = HR.emp(r.employee_id);
    const mgr = (S.cfg.leave_manager_step === true && e && e.manager_id) || r.status === 'pending_manager' || (r.history || []).some((h) => h.to === 'pending_manager');
    const gm = S.cfg.leave_gm_step === true || r.status === 'pending_gm' || (r.history || []).some((h) => h.to === 'pending_gm' || h.from === 'pending_gm');
    return ['pending_hr', 'pending_reviewer', ...(mgr ? ['pending_manager'] : []), ...(gm ? ['pending_gm'] : [])];
  };

  // ---------------------------------------------------------------- data
  let sb = null;
  HR.sb = () => sb;
  const q = (HR.q = async (p) => {
    const { data, error } = await p;
    if (error) throw error;
    return data;
  });

  const loaders = {
    violations: () => q(sb.from('violations').select('*').order('date_from', { ascending: false })),
    leaves: () => q(sb.from('leave_requests').select('*').order('start_date', { ascending: false })),
    letters: () => q(sb.from('letters').select('*').order('created_at', { ascending: false })),
    documents: () => q(sb.from('documents').select('*').order('created_at', { ascending: false })),
    profiles: () => (HR.can.staff() ? q(sb.from('profiles').select('*').order('created_at')) : Promise.resolve([]))
  };
  HR.need = async (...names) => {
    await Promise.all(
      names.filter((n) => !S.data[n]).map(async (n) => {
        try { S.data[n] = await loaders[n](); }
        catch (e) { S.data[n] = []; console.warn(n, e); }
      })
    );
  };
  HR.invalidate = (...names) => names.forEach((n) => delete S.data[n]);
  HR.attendance = async (from, to, empId) => {
    let qq = sb.from('attendance').select('*').gte('work_date', from).lte('work_date', to);
    if (empId) qq = qq.eq('employee_id', empId);
    return q(qq.limit(20000));
  };
  HR.leaveDaySet = (empId) => {
    const set = new Set();
    (S.data.leaves || []).filter((l) => l.employee_id === empId && l.status === 'approved').forEach((l) => HR.datesIn(l.start_date, l.end_date).forEach((d) => set.add(d)));
    return set;
  };

  HR.loadCore = async () => {
    const [settings, vtypes, hols, emps, faqs, ltypes] = await Promise.all([
      q(sb.from('settings').select('*')),
      q(sb.from('violation_types').select('*').order('code')),
      q(sb.from('holidays').select('*').order('day')),
      q(sb.from('employees').select('*').order('full_name_en')),
      q(sb.from('faqs').select('*').order('sort')).catch(() => []),
      q(sb.from('leave_types').select('*').order('sort')).catch(() => [])
    ]);
    S.cfg = {};
    settings.forEach((r) => (S.cfg[r.key] = r.value));
    S.vtypes = vtypes;
    S.holidays = hols;
    S.holSet = new Set(hols.map((h) => h.day));
    S.emps = emps;
    S.faqs = faqs || [];
    S.ltypes = ltypes || [];
  };
  HR.kindLabel = (k) => {
    const x = (S.ltypes || []).find((y) => y.code === k);
    if (x) return (S.lang === 'ar' ? x.name_ar : S.lang === 'ja' ? x.name_ja : null) || x.name_en;
    return t('leave_' + k);
  };
  HR.withWhom = (r) => {
    const names = (k) => (Array.isArray(S.cfg[k]) ? S.cfg[k] : []).filter((x) => x.active !== false).map((x) => x.name || x.email).filter(Boolean);
    if (r.status === 'pending_reviewer') return names('approvers_review').join(' / ');
    if (r.status === 'pending_gm') return names('approvers_gm').join(' / ');
    if (r.status === 'pending_hr') return [t('role_hr'), ...names('approvers_hr')].join(' / ');
    return '';
  };
  HR.kindCodes = (all) => {
    const L = (S.ltypes || []).filter((x) => all || x.active);
    return L.length ? L.map((x) => x.code) : HR.kindCodes();
  };
  HR.kindDeducts = (k) => { const x = (S.ltypes || []).find((y) => y.code === k); return x ? !!x.deducts_balance : k === 'annual'; };
  HR.reloadEmps = async () => { S.emps = await q(sb.from('employees').select('*').order('full_name_en')); };

  // ---------------------------------------------------------------- language
  HR.setLang = (l) => {
    S.lang = l;
    localStorage.setItem('hr_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = `${C.APP_NAME || 'HR OS'} | Marubeni`;
  };
  const langSwitch = (cls) =>
    `<div class="${cls}">${['en', 'ja', 'ar'].map((l) => `<button data-lang="${l}" class="${S.lang === l ? 'on' : ''}">${{ en: 'EN', ja: '日本語', ar: 'عربي' }[l]}</button>`).join('')}</div>`;

  // ---------------------------------------------------------------- login
  function renderLogin(msg) {
    document.body.innerHTML = `
    <div class="login">
      <div class="login-art">
        <div><img src="marubeni-logo.png" alt="Marubeni" class="logo-img lg"></div>
        <div style="position:relative;z-index:1">
          <h1><span class="grad-text">${esc(C.APP_NAME || 'HR OS')}</span><br>${t('login_tag')}</h1>
          <p>${t('login_sub')}</p>
          <div class="login-feats">
            <div class="login-feat"><i>${ic('chart')}</i>${t('feat_exec')}</div>
            <div class="login-feat"><i>${ic('clock')}</i>${t('feat_att')}</div>
            <div class="login-feat"><i>${ic('shield')}</i>${t('feat_comp')}</div>
            <div class="login-feat"><i>${ic('sparkle')}</i>${t('feat_bot')}</div>
          </div>
        </div>
        <div class="small muted" style="position:relative;z-index:1">${esc(C.BRANCH || '')}</div>
      </div>
      <div class="login-box">
        <form class="login-card" id="lf">
          ${langSwitch('lang-pills')}
          <h2>${t('login_title')}</h2>
          <p class="sub">${t('login_hint')}</p>
          ${msg ? `<div class="alert info">${ic('info')}<div>${esc(msg)}</div></div>` : ''}
          <div class="field mb"><label>${t('email')}</label><input class="input" type="email" name="email" autocomplete="username" required></div>
          <div class="field mb"><label>${t('password')}</label><input class="input" type="password" name="password" autocomplete="current-password" required></div>
          <button class="btn primary block" type="submit">${t('sign_in')}</button>
          <div class="flex between mt">
            <a href="#" id="forgot" class="small">${t('forgot')}</a>
            <span class="small muted">${ic('lock').replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"')} ${t('secure')}</span>
          </div>
        </form>
      </div>
    </div>`;
    $$('[data-lang]').forEach((b) => (b.onclick = () => { const old = $$('#lf input').map((x) => x.value); HR.setLang(b.dataset.lang); renderLogin(msg); $$('#lf input').forEach((x, i) => (x.value = old[i])); }));
    $('#lf').onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const btn = $('button[type=submit]', e.target);
      btn.disabled = true;
      try {
        const { data, error } = await sb.auth.signInWithPassword({ email: f.get('email').trim(), password: f.get('password') });
        if (error) throw error;
        await boot(data.user);
      } catch (err) {
        HR.fail(err);
        btn.disabled = false;
      }
    };
    $('#forgot').onclick = async (e) => {
      e.preventDefault();
      const em = await HR.prompt(t('forgot'), t('email'), { type: 'email', required: true });
      if (!em) return;
      const { error } = await sb.auth.resetPasswordForEmail(em.trim(), { redirectTo: location.origin + location.pathname });
      if (error) return HR.fail(error);
      HR.toast(t('reset_sent'), 'ok');
    };
  }

  HR.setPassword = async (force) => {
    const m = HR.modal({
      title: t('set_password'),
      size: 'narrow',
      locked: !!force,
      body: `${force ? `<div class="alert info mb"><div>${t('pw_first_login')}</div></div>` : ''}<div class="field mb"><label>${t('new_password')}</label><input class="input" type="password" id="np1" autocomplete="new-password"></div>
             <div class="field"><label>${t('confirm_password')}</label><input class="input" type="password" id="np2" autocomplete="new-password"></div>`,
      foot: `${force ? '' : `<button class="btn" data-n>${t('cancel')}</button>`}<button class="btn primary" data-y>${t('save')}</button>`
    });
    if (!force) $('[data-n]', m.el).onclick = m.close;
    $('[data-y]', m.el).onclick = async () => {
      const a = $('#np1', m.el).value, b = $('#np2', m.el).value;
      if (a.length < 8) return HR.toast(t('pw_short'), 'err');
      if (a !== b) return HR.toast(t('pw_mismatch'), 'err');
      const { error } = await sb.auth.updateUser({ password: a, data: { must_change_password: false } });
      if (error) return HR.fail(error);
      HR.toast(t('saved'), 'ok');
      m.close();
    };
  };

  // ---------------------------------------------------------------- shell
  const NAV = [
    { id: 'exec', mod: 'exec', icon: 'chart', roles: ['admin', 'hr', 'gm', 'reviewer'] },
    { id: 'dash', mod: 'dash', icon: 'home', roles: ['admin', 'hr', 'reviewer'] },
    { id: 'manager', mod: 'manager', icon: 'inbox', roles: ['admin', 'hr', 'gm', 'reviewer', 'manager'], badge: true },
    { sep: 'sec_people' },
    { id: 'employees', icon: 'users', roles: ['admin', 'hr', 'gm', 'reviewer', 'manager'] },
    { id: 'attendance', mod: 'attendance', icon: 'clock', roles: ['admin', 'hr', 'reviewer', 'manager'] },
    { id: 'violations', mod: 'violations', icon: 'alert', roles: ['admin', 'hr', 'reviewer', 'gm'] },
    { id: 'leave', icon: 'calendar', roles: ['admin', 'hr', 'gm', 'reviewer', 'manager', 'employee'] },
    { id: 'overtime', mod: 'overtime', icon: 'clock', roles: ['admin', 'hr'] },
    { id: 'letters', mod: 'letters', icon: 'file', roles: ['admin', 'hr', 'reviewer', 'gm'] },
    { id: 'documents', mod: 'documents', icon: 'folder', roles: ['admin', 'hr', 'reviewer'] },
    { sep: 'sec_tools' },
    { id: 'automation', mod: 'automation', icon: 'zap', roles: ['admin', 'hr'] },
    { id: 'portal', mod: 'portal', icon: 'portal', roles: ['admin', 'hr', 'gm', 'reviewer', 'manager', 'employee'], needEmp: true },
    { id: 'regs', mod: 'regs', icon: 'book', roles: ['admin', 'hr', 'gm', 'reviewer', 'manager', 'employee'] },
    { id: 'settings', icon: 'settings', roles: ['admin', 'hr'] }
  ];
  const navFor = () => NAV.filter((n) => n.sep || (n.roles.includes(S.role) && (!n.mod || HR.modOn(n.mod)) && (!n.needEmp || S.myEmp || S.role === 'employee')));
  const homeRoute = () => {
    const pref = { admin: ['exec', 'dash'], hr: ['dash', 'exec'], gm: ['exec', 'manager'], reviewer: ['manager', 'dash'], manager: ['manager', 'portal'], employee: ['portal'] }[S.role] || ['portal'];
    const ok = navFor().filter((n) => !n.sep).map((n) => n.id);
    return pref.find((r) => ok.includes(r)) || (ok.includes('leave') ? 'leave' : ok[0]);
  };

  HR.inboxCount = () => {
    let n = 0;
    (S.data.leaves || []).forEach((r) => HR.canActLeave(r) && n++);
    (HR.modOn('violations') ? S.data.violations || [] : []).forEach((v) => ((S.role === 'reviewer' && v.status === 'review') || (S.role === 'gm' && v.status === 'gm')) && n++);
    (HR.modOn('letters') ? S.data.letters || [] : []).forEach((l) => ((S.role === 'reviewer' && l.status === 'review') || (S.role === 'gm' && l.status === 'gm')) && n++);
    return n;
  };

  function renderShell() {
    const items = navFor();
    const cleaned = items.filter((n, i) => !(n.sep && (!items[i + 1] || items[i + 1].sep)));
    const p = S.profile;
    document.body.innerHTML = `
    <div class="app">
      <aside class="side" id="side">
        <div class="brand-wrap">
          <img src="marubeni-logo.png" alt="Marubeni" class="logo-img">
          <div class="os"><b>${esc(C.APP_NAME || 'HR OS')}</b><span>${esc(C.BRANCH || '')}</span></div>
        </div>
        <nav class="nav">${cleaned
          .map((n) => (n.sep ? `<div class="sep">${t(n.sep)}</div>` : `<a href="#/${n.id}" data-r="${n.id}">${ic(n.icon)}<span>${t('nav_' + n.id)}</span>${n.badge ? '<span class="count hidden" data-inbox></span>' : ''}</a>`))
          .join('')}</nav>
        <div class="side-foot">${esc(HR.credit())}</div>
      </aside>
      <main>
        <header class="top">
          <button class="burger icon-btn" id="burger">${ic('menu')}</button>
          <h1 id="ttl"></h1>
          <div class="grow"></div>
          ${langSwitch('lang-sel')}
          <button class="icon-btn bell" id="bell" title="${t('notifications')}">${ic('bell')}<span class="dotn hidden" id="belln"></span></button>
          <div class="user-chip" id="uchip">
            <div class="avatar">${esc(HR.initials(p.full_name || p.email))}</div>
            <div class="u"><b>${esc(p.full_name || p.email)}</b><span>${esc(t('role_' + S.role))}${p.is_backup ? ' . ' + esc(t('backup')) + (S.role === 'employee' ? ' (' + esc(t('inactive')) + ')' : '') : ''}${p.delegate_active ? ' . ' + esc(t('backup_on')) : ''}</span></div>
          </div>
        </header>
        <section id="view"></section>
      </main>
    </div>`;
    $$('[data-lang]').forEach((b) => (b.onclick = async () => { HR.setLang(b.dataset.lang); S.sameTab = true; renderShell(); HR.mountBot(); await route(); S.sameTab = false; }));
    $('#burger').onclick = () => $('#side').classList.toggle('open');
    $('#bell').onclick = (e) => { e.stopPropagation(); HR.openNotifs(); };
    HR.pollNotifs();
    $('#uchip').onclick = (e) => {
      e.stopPropagation();
      const ex = $('.menu');
      if (ex) return ex.remove();
      const m = document.createElement('div');
      m.className = 'menu';
      m.innerHTML = `<div class="small muted" style="padding:8px 12px">${esc(p.email)}</div>
        ${S.data.profiles && S.data.profiles.some((x) => x.backup_of === p.id) ? `<button data-a="away">${p.delegate_active ? t('backup_deactivate') : t('backup_activate')}</button>` : ''}
        <button data-a="pw">${t('set_password')}</button>
        <button data-a="out">${t('sign_out')}</button>`;
      $('#uchip').appendChild(m);
      $('[data-a=pw]', m).onclick = () => { m.remove(); HR.setPassword(); };
      if ($('[data-a=away]', m)) $('[data-a=away]', m).onclick = async () => {
        m.remove();
        try { await q(sb.rpc('set_my_backup', { active: !p.delegate_active })); p.delegate_active = !p.delegate_active; HR.invalidate('profiles'); await HR.need('profiles'); HR.toast(p.delegate_active ? t('backup_on_msg') : t('backup_off_msg'), 'ok'); renderShell(); route(); HR.mountBot(); } catch (e) { HR.fail(e); }
      };
      $('[data-a=out]', m).onclick = async () => { if (!(await HR.keep.signOut())) return; await sb.auth.signOut(); S.data = {}; renderLogin(); };
      setTimeout(() => document.addEventListener('click', () => m.remove(), { once: true }));
    };
    if (HR.backup) setTimeout(() => HR.backup.check(), 300);
  }

  HR.mountBot = () => {
    const f = $('.bot-fab');
    if (f) f.remove();
    if (HR.modOn('assistant')) HR.bot.mount();
  };
  HR.renderShell = () => renderShell();
  let notifTimer = null;
  // Super Admin account management (edge function admin-users)
  HR.adminUsers = async (body) => {
    const { data, error } = await sb.functions.invoke('admin-users', { body });
    if (error) {
      let code = error.message;
      try { const j = await error.context.json(); code = j.error || code; } catch (e) { /* ignore */ }
      throw new Error(t('au_' + code) !== 'au_' + code ? t('au_' + code) : code);
    }
    if (data && data.error) throw new Error(t('au_' + data.error) !== 'au_' + data.error ? t('au_' + data.error) : data.error);
    return data;
  };

  // Multi-select dropdown with search. Empty selection means "all".
  HR.multiSelect = (host, { allLabel, options, search, onChange, icon }) => {
    const sel = new Set();
    host.classList.add('msel');
    host.innerHTML = `<button type="button" class="msel-btn">${icon ? ic(icon) : ''}<span class="msel-txt"></span>${ic('right')}</button>
      <div class="msel-pop hidden">
        ${search ? `<div class="msel-s">${ic('search')}<input class="input" placeholder="${esc(t('search'))}"></div>` : ''}
        <div class="msel-acts"><button type="button" data-all>${esc(t('ms_select_all'))}</button><button type="button" data-clr>${esc(t('ms_clear'))}</button></div>
        <div class="msel-list">${options.map((o) => `<label class="msel-opt" data-q="${esc((o.label + ' ' + (o.sub || '') + ' ' + (o.alt || '')).toLowerCase())}"><input type="checkbox" value="${esc(o.value)}"><span><b>${esc(o.label)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></label>`).join('')}</div>
      </div>`;
    const btn = $('.msel-btn', host), pop = $('.msel-pop', host), txt = $('.msel-txt', host);
    const paint = () => {
      if (!sel.size) { txt.textContent = allLabel; host.classList.remove('on'); }
      else if (sel.size === 1) { const o = options.find((x) => x.value === [...sel][0]); txt.textContent = o ? o.label : ''; host.classList.add('on'); }
      else { txt.textContent = t('ms_n_selected', { n: sel.size }); host.classList.add('on'); }
      $$('input[type=checkbox]', pop).forEach((c) => (c.checked = sel.has(c.value)));
    };
    const fire = () => { paint(); onChange && onChange(new Set(sel)); };
    const close = (e) => { if (!host.contains(e.target)) { pop.classList.add('hidden'); document.removeEventListener('mousedown', close); } };
    btn.onclick = () => {
      const open = pop.classList.toggle('hidden') === false;
      if (open) { document.addEventListener('mousedown', close); const si = $('.msel-s input', pop); if (si) setTimeout(() => si.focus(), 30); }
    };
    $$('input[type=checkbox]', pop).forEach((c) => (c.onchange = () => { c.checked ? sel.add(c.value) : sel.delete(c.value); fire(); }));
    $('[data-all]', pop).onclick = () => { $$('.msel-opt', pop).forEach((l) => { if (l.style.display !== 'none') sel.add($('input', l).value); }); fire(); };
    $('[data-clr]', pop).onclick = () => { sel.clear(); fire(); };
    const si = $('.msel-s input', pop);
    const norm = (x) => String(x || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();
    if (si) si.oninput = () => { const q = norm(si.value); $$('.msel-opt', pop).forEach((l) => (l.style.display = !q || norm(l.dataset.q).includes(q) ? '' : 'none')); };
    paint();
    return { get: () => new Set(sel), clear: () => { sel.clear(); fire(); } };
  };

  HR.kickEmails = () => { try { sb.functions.invoke('send-emails').catch(() => {}); } catch (e) { /* ignore */ } };
  HR.notifText = (n) => {
    const d = n.data || {};
    const nm = S.lang === 'ar' && d.name_ar ? d.name_ar : d.name_en || '';
    const kind = d.kind ? HR.kindLabel(d.kind) : '';
    const base = t('nt_' + n.kind, { name: nm, kind, stage: d.stage ? t('chain_' + d.stage) : '' });
    return { title: base, sub: `${kind}${d.start ? ' . ' + HR.fmtDate(d.start) + ' - ' + HR.fmtDate(d.end) : ''}${d.reason ? '\n' + t('reason') + ': ' + d.reason : ''}` };
  };
  HR.pollNotifs = async () => {
    clearTimeout(notifTimer);
    try {
      const list = await q(sb.from('notifications').select('*').is('read_at', null).order('created_at', { ascending: false }).limit(50));
      S.unread = list;
      const el = $('#belln');
      if (el) { el.textContent = list.length > 9 ? '9+' : list.length; el.classList.toggle('hidden', !list.length); }
    } catch (e) { /* table may not exist yet */ }
    notifTimer = setTimeout(HR.pollNotifs, 60000);
  };
  HR.openNotifs = async () => {
    const ex = $('.notif-pop');
    if (ex) return ex.remove();
    let list = [];
    try { list = await q(sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(30)); } catch (e) { /* ignore */ }
    const box = document.createElement('div');
    box.className = 'menu notif-pop';
    box.innerHTML = `<div class="flex between" style="padding:8px 10px"><b>${t('notifications')}</b>${list.some((n) => !n.read_at) ? `<button class="btn sm ghost" id="nread">${t('mark_all_read')}</button>` : ''}</div>
      <div class="notif-list">${list.length ? list.map((n) => { const x = HR.notifText(n); return `<button class="notif ${n.read_at ? '' : 'unread'}" data-n="${n.id}" data-link="${esc(n.link || '')}"><b>${esc(x.title)}</b><span>${esc(x.sub)}</span><small>${HR.fmtDT(n.created_at)}</small></button>`; }).join('') : `<div class="empty small">${t('no_notifs')}</div>`}</div>`;
    $('.top').appendChild(box);
    const markAll = async () => { try { await q(sb.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null)); } catch (e) { /* ignore */ } HR.pollNotifs(); };
    if ($('#nread', box)) $('#nread', box).onclick = async (e) => { e.stopPropagation(); await markAll(); box.remove(); };
    $$('.notif', box).forEach((b) => (b.onclick = async () => {
      try { await q(sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', b.dataset.n)); } catch (e) { /* ignore */ }
      box.remove();
      HR.invalidate('leaves');
      await HR.need('leaves');
      HR.pollNotifs();
      if (b.dataset.link) { location.hash = b.dataset.link; HR.route(); }
    }));
    setTimeout(() => document.addEventListener('click', function h(ev) { if (!box.contains(ev.target)) { box.remove(); document.removeEventListener('click', h); } }));
  };
  HR.refreshInbox = () => {
    const el = $('[data-inbox]');
    if (!el) return;
    const n = HR.inboxCount();
    el.textContent = n;
    el.classList.toggle('hidden', !n);
  };

  async function route() {
    let r = (location.hash.match(/^#\/([a-z]+)/) || [])[1];
    const allowed = navFor().filter((n) => !n.sep).map((n) => n.id);
    if (!r || !allowed.includes(r)) r = homeRoute();
    if (r === 'portal' && !S.myEmp && S.role !== 'employee') r = homeRoute();
    if (!HR.views[r]) r = 'leave';
    S.route = r;
    HR.keep.stop();
    $$('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.r === r));
    $('#side') && $('#side').classList.remove('open');
    $('#ttl').textContent = t('nav_' + r);
    const v = $('#view');
    v.innerHTML = HR.spinner();
    try {
      await HR.views[r](v);
    } catch (e) {
      HR.fail(e);
      v.innerHTML = HR.empty(t('err_generic'), 'alert');
    }
    HR.refreshInbox();
    window.scrollTo(0, 0);
  }
  HR.route = route;
  HR.go = (r) => {
    if (location.hash === '#/' + r) route();
    else location.hash = '#/' + r;
  };

  async function boot(user) {
    S.user = user;
    document.body.innerHTML = HR.spinner();
    const prof = await q(sb.from('profiles').select('*').eq('id', user.id).maybeSingle());
    if (!prof) {
      await sb.auth.signOut();
      return renderLogin(t('no_profile'));
    }
    S.profile = prof;
    S.role = prof.role;
    S.myEmp = prof.employee_id;
    await HR.loadCore();
    await HR.need('leaves', 'violations', 'letters', 'profiles');
    renderShell();
    if (!window.__hrRouted) {
      window.addEventListener('hashchange', route);
      window.__hrRouted = true;
    }
    if (/access_token|type=/.test(location.hash)) history.replaceState(null, '', location.pathname + '#/');
    await route();
    HR.keep.boot();
    HR.mountBot();
    if (S.pendingPasswordSet) {
      S.pendingPasswordSet = false;
      HR.setPassword();
    } else if (S.user && S.user.user_metadata && S.user.user_metadata.must_change_password) {
      HR.setPassword(true);
    }
  }

  // ---------------------------------------------------------------- printing
  HR.printHTML = (title, inner) => {
    const w = window.open('', '_blank');
    if (!w) return HR.toast(t('popup_blocked'), 'err');
    const dir = /[\u0600-\u06FF]/.test(inner) ? 'rtl' : 'ltr';
    w.document.write(`<!doctype html><html dir="${dir}"><head><meta charset="utf-8"><title>${esc(title)}</title>
      <meta name="author" content="Khadijah Kinanah">
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Inter:wght@400;600;700&family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">
      <style>
        @page{size:A4;margin:18mm 18mm 20mm}
        body{font-family:Inter,"IBM Plex Sans Arabic","Noto Sans JP",sans-serif;color:#15171C;font-size:13.5px;line-height:1.85;margin:0}
        .lh{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #C8102E;padding-bottom:12px;margin-bottom:22px}
        .lh img{height:26px}
        .lh .r{font-size:11.5px;color:#555;text-align:end;line-height:1.6}
        .meta{display:flex;justify-content:space-between;font-size:12px;color:#444;margin-bottom:18px}
        .body{white-space:pre-wrap}
        .sig{display:grid;grid-template-columns:repeat(2,1fr);gap:28px 40px;margin-top:48px;font-size:12px}
        .sig div{border-top:1px solid #999;padding-top:6px}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th,td{border:1px solid #ddd;padding:6px 8px;text-align:start}
        th{background:#f5f5f7}
        h1,h2,h3{margin:0 0 10px}
      </style></head><body>
      <div class="lh"><img src="${location.href.split('#')[0].replace(/[^/]*$/, '')}marubeni-logo.png" alt="Marubeni"><div class="r">Marubeni Corporation<br>${esc(C.BRANCH || 'Riyadh Branch')}</div></div>
      ${inner}
      <script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script>
      </body></html>`);
    w.document.close();
  };

  // ---------------------------------------------------------------- start
  HR.start = async () => {
    HR.setLang(S.lang);
    if (!window.supabase || !C.SUPABASE_URL || /YOUR-/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY)) {
      document.body.innerHTML = `<div class="login-box" style="min-height:100vh"><div class="login-card">
        <img src="marubeni-logo.png" class="logo-img lg" alt="Marubeni" style="margin-bottom:24px">
        <h2>${t('setup_title')}</h2><p class="sub">${t('setup_body')}</p>
        <div class="alert info">${ic('info')}<div><code>config.js</code></div></div></div></div>`;
      return;
    }
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    sb.auth.onAuthStateChange((ev) => {
      if (ev === 'PASSWORD_RECOVERY') S.pendingPasswordSet = true;
      if (ev === 'SIGNED_OUT') { S.data = {}; }
    });
    const { data } = await sb.auth.getSession();
    if (data && data.session) {
      try { await boot(data.session.user); }
      catch (e) { HR.fail(e); renderLogin(); }
    } else renderLogin();
  };
})();
