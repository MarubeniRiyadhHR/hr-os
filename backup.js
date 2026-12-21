/* HR OS | Marubeni Riyadh Branch
 * Backup and export: full Excel workbook, CSV files (zip), PDF summary, PowerPoint summary.
 * Weekly reminder for the Super Admin and HR.
 * Developed by Khadijah Kinanah
 */
(function () {
  const HR = window.HR;
  const L = (window.HR_I18N = window.HR_I18N || {});
  const add = (lang, obj) => (L[lang] = Object.assign(L[lang] || {}, obj));

  add('en', {
    set_backup: 'Backup & export', bk_title: 'Backup & export',
    bk_intro: 'Free plans have no automatic database backup. Download a copy every week and keep it on the HR drive. Downloads do not use the plan storage.',
    bk_last: 'Last backup', bk_never: 'Never', bk_days_ago: '{n} days ago', bk_today: 'Today',
    bk_due: 'Weekly backup is due. Last backup: {when}.', bk_now: 'Back up now', bk_later: 'Later',
    bk_full: 'Full backup', bk_full_d: 'Every table, one sheet each, plus a summary sheet. Use this one for the weekly backup.',
    bk_excel: 'Excel (.xlsx)', bk_csv: 'CSV files (.zip)', bk_csv_d: 'One CSV per table, opens in any program.',
    bk_reports: 'Summary reports', bk_reports_d: 'A readable summary for management: headcount, leave and trips, approvals, violations and contracts.',
    bk_pdf: 'PDF summary', bk_pptx: 'PowerPoint summary',
    bk_working: 'Preparing the file...', bk_done: 'Downloaded. Keep it on the HR drive.',
    bk_summary: 'HR summary', bk_generated: 'Generated', bk_by: 'Prepared by',
    bk_headcount: 'Active employees', bk_leave_days: 'Leave days taken this year', bk_trips: 'Business trips this year',
    bk_pending: 'Requests waiting for approval', bk_violations: 'Violations this year', bk_contracts90: 'Contracts ending in 90 days',
    bk_by_dept: 'By department', bk_by_month: 'Leave and trips by month', bk_dept: 'Department', bk_count: 'Employees',
    bk_leave: 'Leave', bk_trip: 'Trips', bk_month: 'Month', bk_table: 'Table', bk_rows: 'Rows',
    bk_pending_list: 'Waiting for approval', bk_contracts_list: 'Contracts ending soon', bk_none: 'Nothing to show',
    bk_employee: 'Employee', bk_type: 'Type', bk_from: 'From', bk_to: 'To', bk_stage: 'Stage', bk_end: 'Contract end',
    bk_reminder_on: 'Weekly reminder is on for the Super Admin and HR.', bk_lib_fail: 'Could not load the export library. Check the internet connection and try again.'
  });
  add('ar', {
    set_backup: 'النسخ الاحتياطي والتصدير', bk_title: 'النسخ الاحتياطي والتصدير',
    bk_intro: 'الباقة المجانية ما فيها نسخ احتياطي تلقائي لقاعدة البيانات. نزّل نسخة كل أسبوع واحفظها في مجلد الموارد البشرية. التحميل ما ينقص من مساحة الباقة.',
    bk_last: 'آخر نسخة', bk_never: 'ما فيه', bk_days_ago: 'قبل {n} يوم', bk_today: 'اليوم',
    bk_due: 'حان وقت النسخة الأسبوعية. آخر نسخة: {when}.', bk_now: 'انسخ الحين', bk_later: 'لاحقاً',
    bk_full: 'نسخة كاملة', bk_full_d: 'كل الجداول، كل جدول في ورقة، مع ورقة ملخص. هذي اللي تستخدم للنسخة الأسبوعية.',
    bk_excel: 'إكسل (.xlsx)', bk_csv: 'ملفات CSV (مضغوطة)', bk_csv_d: 'ملف CSV لكل جدول، ينفتح في أي برنامج.',
    bk_reports: 'تقارير ملخصة', bk_reports_d: 'ملخص مقروء للإدارة: عدد الموظفين، الإجازات والانتدابات، الموافقات، المخالفات والعقود.',
    bk_pdf: 'ملخص PDF', bk_pptx: 'ملخص بوربوينت',
    bk_working: 'جاري تجهيز الملف...', bk_done: 'تم التحميل. احفظه في مجلد الموارد البشرية.',
    bk_summary: 'ملخص الموارد البشرية', bk_generated: 'تاريخ الإصدار', bk_by: 'إعداد',
    bk_headcount: 'الموظفين على رأس العمل', bk_leave_days: 'أيام الإجازات هذي السنة', bk_trips: 'الانتدابات هذي السنة',
    bk_pending: 'طلبات بانتظار الموافقة', bk_violations: 'المخالفات هذي السنة', bk_contracts90: 'عقود تنتهي خلال 90 يوم',
    bk_by_dept: 'حسب القسم', bk_by_month: 'الإجازات والانتدابات حسب الشهر', bk_dept: 'القسم', bk_count: 'الموظفين',
    bk_leave: 'إجازات', bk_trip: 'انتدابات', bk_month: 'الشهر', bk_table: 'الجدول', bk_rows: 'السجلات',
    bk_pending_list: 'بانتظار الموافقة', bk_contracts_list: 'عقود قربت تنتهي', bk_none: 'ما فيه شي',
    bk_employee: 'الموظف', bk_type: 'النوع', bk_from: 'من', bk_to: 'إلى', bk_stage: 'المرحلة', bk_end: 'نهاية العقد',
    bk_reminder_on: 'التنبيه الأسبوعي شغال للسوبر أدمن والموارد البشرية.', bk_lib_fail: 'ما قدرنا نحمّل أداة التصدير. تأكد من الإنترنت وجرب مرة ثانية.'
  });
  add('ja', {
    set_backup: 'バックアップと出力', bk_title: 'バックアップと出力',
    bk_intro: '無料プランにはデータベースの自動バックアップがありません。毎週コピーをダウンロードし、人事のフォルダに保管してください。ダウンロードはプランの容量を使いません。',
    bk_last: '前回のバックアップ', bk_never: 'なし', bk_days_ago: '{n}日前', bk_today: '今日',
    bk_due: '週次バックアップの時期です。前回: {when}。', bk_now: '今すぐバックアップ', bk_later: '後で',
    bk_full: '完全バックアップ', bk_full_d: '全テーブルを1シートずつ、概要シート付きで出力します。週次バックアップはこちらを使います。',
    bk_excel: 'Excel（.xlsx）', bk_csv: 'CSVファイル（.zip）', bk_csv_d: 'テーブルごとにCSV1件。どのソフトでも開けます。',
    bk_reports: '概要レポート', bk_reports_d: '経営向けの概要：人数、休暇と出張、承認待ち、違反、契約。',
    bk_pdf: 'PDF概要', bk_pptx: 'PowerPoint概要',
    bk_working: 'ファイルを準備中...', bk_done: 'ダウンロードしました。人事のフォルダに保管してください。',
    bk_summary: '人事概要', bk_generated: '作成日', bk_by: '作成者',
    bk_headcount: '在籍従業員', bk_leave_days: '今年の休暇取得日数', bk_trips: '今年の出張',
    bk_pending: '承認待ちの申請', bk_violations: '今年の違反', bk_contracts90: '90日以内に終了する契約',
    bk_by_dept: '部署別', bk_by_month: '月別の休暇と出張', bk_dept: '部署', bk_count: '従業員',
    bk_leave: '休暇', bk_trip: '出張', bk_month: '月', bk_table: 'テーブル', bk_rows: '件数',
    bk_pending_list: '承認待ち', bk_contracts_list: 'まもなく終了する契約', bk_none: '該当なし',
    bk_employee: '従業員', bk_type: '種類', bk_from: '開始', bk_to: '終了', bk_stage: '段階', bk_end: '契約終了',
    bk_reminder_on: 'スーパー管理者と人事に毎週通知します。', bk_lib_fail: '出力ライブラリを読み込めませんでした。接続を確認して再試行してください。'
  });

  const t = (k, v) => HR.t(k, v);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AUTHOR = 'Khadijah Kinanah';
  const COMPANY = 'Marubeni Corporation, Riyadh Branch';
  const WEEK = 7;

  // tables in the full backup: [table, sheet name, order column]
  const TABLES = [
    ['employees', 'Employees', 'full_name_en'],
    ['leave_requests', 'Leave & Trips', 'start_date'],
    ['ot_entries', 'Overtime', 'work_date'],
    ['attendance', 'Attendance', 'work_date'],
    ['violations', 'Violations', 'date_from'],
    ['violation_types', 'Violation Types', 'code'],
    ['letters', 'Letters', 'created_at'],
    ['documents', 'Documents', 'created_at'],
    ['holidays', 'Holidays', 'day'],
    ['profiles', 'Users', 'created_at'],
    ['settings', 'Settings', 'key'],
    ['faqs', 'FAQ', 'sort'],
    ['audit_log', 'Audit Log', 'created_at']
  ];

  const libs = {};
  const loadLib = (key, url) =>
    libs[key] ||
    (libs[key] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = url;
      s.onload = res;
      s.onerror = () => { delete libs[key]; rej(new Error(t('bk_lib_fail'))); };
      document.head.appendChild(s);
    }));
  const XLSX_URL = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
  const ZIP_URL = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
  const PPTX_URL = 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';

  async function fetchAll(table, order) {
    const sb = HR.sb();
    const out = [];
    const size = 1000;
    for (let from = 0; ; from += size) {
      let qq = sb.from(table).select('*').range(from, from + size - 1);
      if (order) qq = qq.order(order, { ascending: true });
      const { data, error } = await qq;
      if (error) { if (from === 0) return []; break; }
      out.push(...data);
      if (data.length < size) break;
    }
    return out;
  }
  const flat = (v) => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v);
  const today = () => new Date().toISOString().slice(0, 10);
  const stamp = () => today();
  const empName = (emps, id) => {
    const e = emps.find((x) => x.id === id);
    if (!e) return '';
    return HR.S && HR.S.lang === 'ar' ? e.full_name_ar || e.full_name_en : e.full_name_en;
  };
  const lang = () => (HR.S && HR.S.lang) || document.documentElement.lang || 'en';

  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  async function markDone() {
    const at = new Date().toISOString();
    try { await HR.sb().from('settings').upsert({ key: 'last_backup_at', value: at }); } catch (e) { /* ignore */ }
    if (HR.S && HR.S.cfg) HR.S.cfg.last_backup_at = at;
    const bar = document.getElementById('bkbar');
    if (bar) bar.remove();
  }

  // ------------------------------------------------------------ summary numbers
  function summarize(d) {
    const y = new Date().getFullYear();
    const inYear = (s) => s && s.slice(0, 4) === String(y);
    const emps = d.employees || [];
    const active = emps.filter((e) => e.status !== 'terminated');
    const lr = d.leave_requests || [];
    const ok = lr.filter((l) => l.status === 'approved' && inYear(l.start_date));
    const leaveDays = ok.filter((l) => l.kind !== 'business_trip').reduce((a, l) => a + (Number(l.days) || 0), 0);
    const trips = ok.filter((l) => l.kind === 'business_trip').length;
    const pending = lr.filter((l) => /^pending/.test(l.status));
    const vio = (d.violations || []).filter((v) => v.status !== 'cancelled' && inYear(v.date_from));
    const now = new Date();
    const lim = new Date(now.getTime() + 90 * 864e5).toISOString().slice(0, 10);
    const contracts = active.filter((e) => e.contract_end && e.contract_end >= today() && e.contract_end <= lim).sort((a, b) => a.contract_end.localeCompare(b.contract_end));
    const depts = {};
    active.forEach((e) => (depts[e.department || '-'] = (depts[e.department || '-'] || 0) + 1));
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`;
      const inM = lr.filter((l) => l.status === 'approved' && (l.start_date || '').slice(0, 7) === key);
      months.push({ key, leave: inM.filter((l) => l.kind !== 'business_trip').length, trips: inM.filter((l) => l.kind === 'business_trip').length });
    }
    return { year: y, headcount: active.length, leaveDays, trips, pending, violations: vio.length, contracts, depts, months, emps };
  }
  const stageLabel = (s) => (HR.t('ls_' + s) !== 'ls_' + s ? HR.t('ls_' + s) : s);
  const kindLabel = (k) => (HR.kindLabel(k) !== 'leave_' + k ? HR.kindLabel(k) : k);

  // ------------------------------------------------------------ exports
  async function gather() {
    const d = {};
    for (const [tb, , ord] of TABLES) d[tb] = await fetchAll(tb, ord);
    return d;
  }

  async function exportExcel(d) {
    await loadLib('xlsx', XLSX_URL);
    const X = window.XLSX;
    const wb = X.utils.book_new();
    wb.Props = { Title: 'HR OS Backup ' + stamp(), Subject: 'Marubeni Riyadh HR backup', Author: AUTHOR, Manager: AUTHOR, Company: COMPANY, LastAuthor: AUTHOR, CreatedDate: new Date() };
    const s = summarize(d);
    const sumRows = [
      ['HR OS | Marubeni Riyadh Branch'],
      [t('bk_generated'), today()],
      [t('bk_by'), AUTHOR],
      [],
      [t('bk_headcount'), s.headcount],
      [t('bk_leave_days'), s.leaveDays],
      [t('bk_trips'), s.trips],
      [t('bk_pending'), s.pending.length],
      [t('bk_violations'), s.violations],
      [t('bk_contracts90'), s.contracts.length],
      [],
      [t('bk_table'), t('bk_rows')]
    ].concat(TABLES.map(([tb, name]) => [name, (d[tb] || []).length]));
    const ws0 = X.utils.aoa_to_sheet(sumRows);
    ws0['!cols'] = [{ wch: 34 }, { wch: 18 }];
    X.utils.book_append_sheet(wb, ws0, 'Summary');
    for (const [tb, name] of TABLES) {
      const rows = d[tb] || [];
      const cols = rows.length ? Object.keys(rows[0]) : ['(empty)'];
      const aoa = [cols].concat(rows.map((r) => cols.map((c) => flat(r[c]))));
      const ws = X.utils.aoa_to_sheet(aoa);
      ws['!cols'] = cols.map((c) => ({ wch: Math.min(40, Math.max(10, c.length + 2)) }));
      X.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    }
    const out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `HR-OS-Backup-${stamp()}.xlsx`);
  }

  async function exportCSV(d) {
    await loadLib('zip', ZIP_URL);
    const zip = new window.JSZip();
    for (const [tb] of TABLES) {
      const rows = d[tb] || [];
      const cols = rows.length ? Object.keys(rows[0]) : [];
      const csv = [cols].concat(rows.map((r) => cols.map((c) => flat(r[c])))).map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      zip.file(`${tb}.csv`, '\uFEFF' + csv);
    }
    zip.file('README.txt', `HR OS | Marubeni Riyadh Branch\r\nBackup date: ${today()}\r\nPrepared by: ${AUTHOR}\r\n`);
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    download(blob, `HR-OS-Backup-CSV-${stamp()}.zip`);
  }

  function exportPDF(d) {
    const s = summarize(d);
    const kpi = (k, v) => `<div style="border:1px solid #e6e6ea;border-radius:10px;padding:10px 12px"><div style="font-size:11px;color:#666">${esc(t(k))}</div><div style="font-size:22px;font-weight:700">${esc(v)}</div></div>`;
    const inner = `<h2>${esc(t('bk_summary'))}</h2>
      <div class="meta"><span>${esc(t('bk_generated'))}: ${today()}</span><span>${esc(t('bk_by'))}: ${esc(AUTHOR)}</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:20px">
        ${kpi('bk_headcount', s.headcount)}${kpi('bk_leave_days', s.leaveDays)}${kpi('bk_trips', s.trips)}
        ${kpi('bk_pending', s.pending.length)}${kpi('bk_violations', s.violations)}${kpi('bk_contracts90', s.contracts.length)}
      </div>
      <h3>${esc(t('bk_by_month'))}</h3>
      <table><tr><th>${esc(t('bk_month'))}</th><th>${esc(t('bk_leave'))}</th><th>${esc(t('bk_trip'))}</th></tr>
      ${s.months.map((m) => `<tr><td>${m.key}</td><td>${m.leave}</td><td>${m.trips}</td></tr>`).join('')}</table>
      <h3 style="margin-top:18px">${esc(t('bk_by_dept'))}</h3>
      <table><tr><th>${esc(t('bk_dept'))}</th><th>${esc(t('bk_count'))}</th></tr>
      ${Object.entries(s.depts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('')}</table>
      <h3 style="margin-top:18px">${esc(t('bk_pending_list'))}</h3>
      ${s.pending.length ? `<table><tr><th>${esc(t('bk_employee'))}</th><th>${esc(t('bk_type'))}</th><th>${esc(t('bk_from'))}</th><th>${esc(t('bk_to'))}</th><th>${esc(t('bk_stage'))}</th></tr>
      ${s.pending.map((l) => `<tr><td>${esc(empName(s.emps, l.employee_id))}</td><td>${esc(kindLabel(l.kind))}</td><td>${l.start_date}</td><td>${l.end_date}</td><td>${esc(stageLabel(l.status))}</td></tr>`).join('')}</table>` : `<p>${esc(t('bk_none'))}</p>`}
      <h3 style="margin-top:18px">${esc(t('bk_contracts_list'))}</h3>
      ${s.contracts.length ? `<table><tr><th>${esc(t('bk_employee'))}</th><th>${esc(t('bk_dept'))}</th><th>${esc(t('bk_end'))}</th></tr>
      ${s.contracts.map((e) => `<tr><td>${esc(empName(s.emps, e.id))}</td><td>${esc(e.department || '')}</td><td>${e.contract_end}</td></tr>`).join('')}</table>` : `<p>${esc(t('bk_none'))}</p>`}
      <p style="margin-top:28px;font-size:11px;color:#777">${esc(HR.credit())}</p>`;
    HR.printHTML(`HR-Summary-${stamp()}`, inner);
  }

  async function imgData(src) {
    try {
      const r = await fetch(src);
      const b = await r.blob();
      return await new Promise((res) => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(b); });
    } catch (e) { return null; }
  }

  async function exportPPTX(d) {
    await loadLib('pptx', PPTX_URL);
    const s = summarize(d);
    const rtl = lang() === 'ar';
    const font = rtl ? 'Arial' : lang() === 'ja' ? 'Yu Gothic' : 'Calibri';
    const RED = 'C8102E', INK = '15171C', MUTED = '6B6F7A', SOFT = 'F6F6F8';
    const p = new window.PptxGenJS();
    p.layout = 'LAYOUT_WIDE';
    p.author = AUTHOR;
    p.company = COMPANY;
    p.title = t('bk_summary') + ' ' + today();
    p.subject = 'HR OS';
    if (rtl) p.rtlMode = true;
    const logo = await imgData('marubeni-logo.png');
    const al = rtl ? 'right' : 'left';
    const head = (sl, title) => {
      if (logo) sl.addImage({ data: logo, x: rtl ? 0.5 : 10.6, y: 0.35, w: 2.2, h: 0.36 });
      sl.addText(title, { x: rtl ? 3.0 : 0.5, y: 0.3, w: 9.8, h: 0.5, fontFace: font, fontSize: 24, bold: true, color: INK, align: al, rtlMode: rtl });
      sl.addShape(p.ShapeType.rect, { x: 0.5, y: 0.95, w: 12.33, h: 0.04, fill: { color: RED }, line: { color: RED } });
      sl.addText(HR.credit(), { x: 0.5, y: 7.05, w: 12.33, h: 0.3, fontFace: font, fontSize: 9, color: MUTED, align: al, rtlMode: rtl });
    };

    // cover
    let sl = p.addSlide();
    sl.background = { color: 'FFFFFF' };
    if (logo) sl.addImage({ data: logo, x: 0.8, y: 0.8, w: 3.2, h: 0.52 });
    sl.addShape(p.ShapeType.rect, { x: 0, y: 6.9, w: 13.33, h: 0.6, fill: { color: RED }, line: { color: RED } });
    sl.addText(t('bk_summary'), { x: 0.8, y: 2.6, w: 11.7, h: 1, fontFace: font, fontSize: 40, bold: true, color: INK, align: al, rtlMode: rtl });
    sl.addText(`${C_BRANCH()}  |  ${t('bk_generated')}: ${today()}`, { x: 0.8, y: 3.6, w: 11.7, h: 0.5, fontFace: font, fontSize: 16, color: MUTED, align: al, rtlMode: rtl });
    sl.addText(`${t('bk_by')}: ${AUTHOR}`, { x: 0.8, y: 4.1, w: 11.7, h: 0.5, fontFace: font, fontSize: 14, color: MUTED, align: al, rtlMode: rtl });

    // KPIs
    sl = p.addSlide();
    head(sl, `${t('bk_summary')} ${s.year}`);
    const k = [['bk_headcount', s.headcount], ['bk_leave_days', s.leaveDays], ['bk_trips', s.trips], ['bk_pending', s.pending.length], ['bk_violations', s.violations], ['bk_contracts90', s.contracts.length]];
    k.forEach(([key, v], i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 0.5 + (rtl ? 2 - col : col) * 4.18, y = 1.5 + row * 2.6;
      sl.addShape(p.ShapeType.roundRect, { x, y, w: 3.95, h: 2.25, fill: { color: SOFT }, line: { color: 'E6E6EA' }, rectRadius: 0.15 });
      sl.addText(String(v), { x: x + 0.3, y: y + 0.35, w: 3.35, h: 1, fontFace: font, fontSize: 44, bold: true, color: i === 3 || i === 5 ? RED : INK, align: al });
      sl.addText(t(key), { x: x + 0.3, y: y + 1.4, w: 3.35, h: 0.6, fontFace: font, fontSize: 15, color: MUTED, align: al, rtlMode: rtl });
    });

    // by month chart
    sl = p.addSlide();
    head(sl, t('bk_by_month'));
    sl.addChart(p.ChartType.bar, [
      { name: t('bk_leave'), labels: s.months.map((m) => m.key), values: s.months.map((m) => m.leave) },
      { name: t('bk_trip'), labels: s.months.map((m) => m.key), values: s.months.map((m) => m.trips) }
    ], { x: 0.6, y: 1.3, w: 12.1, h: 5.5, barGrouping: 'clustered', chartColors: [RED, '7A5AF8'], showLegend: true, legendPos: 'b', legendFontFace: font, catAxisLabelFontFace: font, valAxisLabelFontFace: font, valAxisMinVal: 0, showValue: true, dataLabelFontSize: 11 });

    // departments
    sl = p.addSlide();
    head(sl, t('bk_by_dept'));
    const dep = Object.entries(s.depts).sort((a, b) => b[1] - a[1]);
    const th = { bold: true, fill: { color: SOFT }, fontFace: font, color: INK };
    const rowsD = [[{ text: t('bk_dept'), options: th }, { text: t('bk_count'), options: th }]].concat(dep.map(([n, v]) => [{ text: n, options: { fontFace: font } }, { text: String(v), options: { fontFace: font } }]));
    sl.addTable(rtl ? rowsD.map((r) => r.slice().reverse()) : rowsD, { x: 0.6, y: 1.3, w: 12.1, colW: rtl ? [3, 9.1] : [9.1, 3], fontSize: 13, border: { type: 'solid', color: 'E6E6EA', pt: 1 }, align: al, autoPage: true, rtlMode: rtl });

    // pending approvals
    sl = p.addSlide();
    head(sl, t('bk_pending_list'));
    if (s.pending.length) {
      const hdr = [t('bk_employee'), t('bk_type'), t('bk_from'), t('bk_to'), t('bk_stage')].map((x) => ({ text: x, options: th }));
      let rows = [hdr].concat(s.pending.slice(0, 40).map((l) => [empName(s.emps, l.employee_id), kindLabel(l.kind), l.start_date, l.end_date, stageLabel(l.status)].map((x) => ({ text: String(x), options: { fontFace: font } }))));
      if (rtl) rows = rows.map((r) => r.slice().reverse());
      sl.addTable(rows, { x: 0.6, y: 1.3, w: 12.1, fontSize: 12, border: { type: 'solid', color: 'E6E6EA', pt: 1 }, align: al, autoPage: true, rtlMode: rtl });
    } else sl.addText(t('bk_none'), { x: 0.6, y: 3, w: 12.1, h: 1, fontFace: font, fontSize: 20, color: MUTED, align: 'center' });

    // contracts
    sl = p.addSlide();
    head(sl, t('bk_contracts_list'));
    if (s.contracts.length) {
      const hdr = [t('bk_employee'), t('bk_dept'), t('bk_end')].map((x) => ({ text: x, options: th }));
      let rows = [hdr].concat(s.contracts.map((e) => [empName(s.emps, e.id), e.department || '', e.contract_end].map((x) => ({ text: String(x), options: { fontFace: font } }))));
      if (rtl) rows = rows.map((r) => r.slice().reverse());
      sl.addTable(rows, { x: 0.6, y: 1.3, w: 12.1, fontSize: 13, border: { type: 'solid', color: 'E6E6EA', pt: 1 }, align: al, autoPage: true, rtlMode: rtl });
    } else sl.addText(t('bk_none'), { x: 0.6, y: 3, w: 12.1, h: 1, fontFace: font, fontSize: 20, color: MUTED, align: 'center' });

    await p.writeFile({ fileName: `HR-Summary-${stamp()}.pptx` });
  }
  const C_BRANCH = () => 'Marubeni Riyadh Branch';

  async function run(kind, btn) {
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = esc(t('bk_working')); }
    try {
      const d = await gather();
      if (kind === 'xlsx') await exportExcel(d);
      if (kind === 'csv') await exportCSV(d);
      if (kind === 'pdf') exportPDF(d);
      if (kind === 'pptx') await exportPPTX(d);
      if (kind === 'xlsx' || kind === 'csv') await markDone();
      HR.toast(t('bk_done'), 'ok');
    } catch (e) {
      HR.fail(e);
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  function lastText() {
    const at = HR.S && HR.S.cfg && HR.S.cfg.last_backup_at;
    if (!at) return t('bk_never');
    const n = Math.floor((Date.now() - new Date(at).getTime()) / 864e5);
    return n <= 0 ? t('bk_today') : t('bk_days_ago', { n });
  }
  function isDue() {
    const at = HR.S && HR.S.cfg && HR.S.cfg.last_backup_at;
    return !at || Date.now() - new Date(at).getTime() >= WEEK * 864e5;
  }

  const card = (icon, tone, title, desc, buttons) => `<div class="card" style="display:flex;flex-direction:column">
    <div class="card-b" style="display:flex;flex-direction:column;gap:12px;flex:1">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none;background:${tone[0]};color:${tone[1]}"><span style="width:20px;height:20px;display:grid;place-items:center">${HR.ic(icon)}</span></span>
        <h3 style="margin:0;font-size:16px">${esc(title)}</h3>
      </div>
      <p class="muted" style="margin:0;flex:1;line-height:1.7">${esc(desc)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${buttons}</div>
    </div></div>`;

  HR.backup = {
    render(body) {
      body.innerHTML = `<div class="alert info">${HR.ic('info')}<div>${esc(t('bk_intro'))}<br><b>${esc(t('bk_last'))}: ${esc(lastText())}</b> . ${esc(t('bk_reminder_on'))}</div></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:16px">
        ${card('shield', ['#FDECEF', '#C8102E'], t('bk_full'), t('bk_full_d'), `<button class="btn primary" data-bk="xlsx">${HR.ic('download')}${esc(t('bk_excel'))}</button>`)}
        ${card('download', ['#EEF2FF', '#4F46E5'], t('bk_csv'), t('bk_csv_d'), `<button class="btn" data-bk="csv">${HR.ic('download')}${esc(t('bk_csv'))}</button>`)}
        ${card('chart', ['#F3EEFF', '#7A5AF8'], t('bk_reports'), t('bk_reports_d'), `<button class="btn" data-bk="pdf">${HR.ic('printer')}${esc(t('bk_pdf'))}</button><button class="btn" data-bk="pptx">${HR.ic('file')}${esc(t('bk_pptx'))}</button>`)}
        </div>`;
      body.querySelectorAll('[data-bk]').forEach((b) => (b.onclick = async () => { await run(b.dataset.bk, b); HR.backup.render(body); }));
    },
    check() {
      const role = HR.S && HR.S.role;
      if (role !== 'admin' && role !== 'hr') return;
      if (!isDue() || sessionStorage.getItem('hr_bk_later')) return;
      if (document.getElementById('bkbar')) return;
      const view = document.getElementById('view');
      if (!view) return;
      const bar = document.createElement('div');
      bar.id = 'bkbar';
      bar.className = 'alert warn';
      bar.style.cssText = 'margin:14px 24px 0;align-items:center';
      bar.innerHTML = `${HR.ic('shield')}<div style="flex:1">${esc(t('bk_due', { when: lastText() }))}</div>
        <button class="btn sm primary" data-now>${esc(t('bk_now'))}</button> <button class="btn sm" data-later>${esc(t('bk_later'))}</button>`;
      view.parentNode.insertBefore(bar, view);
      bar.querySelector('[data-now]').onclick = (e) => run('xlsx', e.currentTarget);
      bar.querySelector('[data-later]').onclick = () => { sessionStorage.setItem('hr_bk_later', '1'); bar.remove(); };
    }
  };
})();
