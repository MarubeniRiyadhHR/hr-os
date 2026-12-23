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
    bk_last: 'Last backup', bk_side: 'Last backup', bk_open: 'Open backup', bk_log: 'Download history', bk_type: 'File', bk_when: 'Last downloaded', bk_who: 'By', bk_due_side: 'Backup due', bk_pick_t: 'Download a backup', bk_pick_d: 'Choose the formats and the language. The Excel file is laid out for reading: colored headers, filters, real dates, a summary sheet and one sheet per section.', bk_dl: 'Download', bk_lang: 'File language', bk_files: 'Uploaded files (.zip)', bk_files_d: 'Every file uploaded to the system: signed forms, attachments and HR documents, with a list showing which request each file belongs to.', bk_pick_none: 'Choose at least one format.', bk_never: 'Never', bk_days_ago: '{n} days ago', bk_today: 'Today',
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
    bk_last: 'آخر نسخة', bk_side: 'آخر نسخة احتياطية', bk_open: 'افتح النسخ الاحتياطي', bk_log: 'سجل التحميل', bk_type: 'الملف', bk_when: 'آخر تحميل', bk_who: 'بواسطة', bk_due_side: 'حان وقت النسخة', bk_pick_t: 'تحميل نسخة احتياطية', bk_pick_d: 'اختاري الصيغ واللغة. ملف الإكسل مرتب للقراءة: عناوين ملونة، فلاتر، تواريخ واضحة، ورقة ملخص، وورقة لكل قسم.', bk_dl: 'تحميل', bk_lang: 'لغة الملف', bk_files: 'الملفات المرفوعة (مضغوطة)', bk_files_d: 'كل ملف انرفع على النظام: النماذج الموقعة والمرفقات ومستندات الموارد البشرية، مع قائمة توضح كل ملف لأي طلب.', bk_pick_none: 'اختاري صيغة وحدة على الأقل.', bk_never: 'ما فيه', bk_days_ago: 'قبل {n} يوم', bk_today: 'اليوم',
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
    bk_last: '前回のバックアップ', bk_side: '前回のバックアップ', bk_open: 'バックアップを開く', bk_log: 'ダウンロード履歴', bk_type: 'ファイル', bk_when: '最終ダウンロード', bk_who: '実行者', bk_due_side: 'バックアップ時期です', bk_pick_t: 'バックアップをダウンロード', bk_pick_d: '形式と言語を選んでください。Excelは読みやすい形式です：色付きの見出し、フィルター、日付、概要シート、項目ごとのシート。', bk_dl: 'ダウンロード', bk_lang: 'ファイルの言語', bk_files: 'アップロードファイル（.zip）', bk_files_d: 'システムにアップロードされた全ファイル（署名済み申請書・添付・人事書類）と、各ファイルがどの申請のものかの一覧。', bk_pick_none: '形式を1つ以上選んでください。', bk_never: 'なし', bk_days_ago: '{n}日前', bk_today: '今日',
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
  const COLS = {"absent_days": ["غياب (أيام)", "欠勤日数"], "action": ["الإجراء", "操作"], "active": ["نشط", "有効"], "actor": ["المستخدم", "実行者"], "actor_email": ["إيميل المستخدم", "実行者メール"], "advance_amount": ["مبلغ السلفة", "前借金額"], "annual_leave_carry": ["رصيد مرحّل", "繰越休暇"], "at": ["الوقت", "日時"], "attachment_path": ["المرفق", "添付ファイル"], "away": ["غائب", "不在"], "backup_of": ["بديل عن", "代理対象"], "balance_after": ["الرصيد بعد", "残日数（後）"], "balance_before": ["الرصيد قبل", "残日数（前）"], "basic_salary": ["الراتب الأساسي", "基本給"], "body": ["المحتوى", "本文"], "capped": ["محدود", "上限あり"], "carry_expire_date": ["انتهاء الترحيل", "繰越期限"], "carry_expire_days": ["أيام صلاحية الترحيل", "繰越有効日数"], "category": ["الفئة", "カテゴリ"], "check_in": ["الدخول", "出勤"], "check_out": ["الخروج", "退勤"], "code": ["الرمز", "コード"], "comment": ["ملاحظة", "コメント"], "contract_end": ["نهاية العقد", "契約終了日"], "contract_type": ["نوع العقد", "契約種別"], "created_at": ["تاريخ الإنشاء", "作成日時"], "created_by": ["أنشأه", "作成者"], "date_from": ["من تاريخ", "開始日"], "date_to": ["إلى تاريخ", "終了日"], "day": ["اليوم", "日付"], "days": ["عدد الأيام", "日数"], "deduct_absence": ["خصم الغياب", "欠勤控除"], "deduct_late_minutes": ["خصم دقائق التأخير", "遅刻控除（分）"], "deducts_balance": ["يخصم من الرصيد", "残日数から差引"], "delegate_active": ["البديل مفعّل", "代理有効"], "delivered_on": ["تاريخ التسليم", "交付日"], "department": ["القسم", "部署"], "destination": ["الوجهة", "行き先"], "device_id": ["رقم جهاز البصمة", "打刻端末ID"], "discovered_on": ["تاريخ الاكتشاف", "発覚日"], "driver": ["الموظف", "スタッフ"], "email": ["الإيميل", "メール"], "emp_no": ["الرقم الوظيفي", "社員番号"], "employee_id": ["رقم الموظف (النظام)", "社員ID（システム）"], "employee_statement": ["إفادة الموظف", "本人の説明"], "end_date": ["تاريخ النهاية", "終了日"], "end_time": ["وقت النهاية", "終了時刻"], "entered_by_hr": ["أدخلته الموارد البشرية", "人事が入力"], "expires_on": ["تاريخ الانتهاء", "有効期限"], "file_path": ["مسار الملف", "ファイル"], "file_size": ["حجم الملف", "ファイルサイズ"], "fine_amount": ["مبلغ الغرامة", "罰金額"], "form_data": ["بيانات النموذج", "申請書データ"], "full_name": ["الاسم الكامل", "氏名"], "full_name_ar": ["الاسم بالعربي", "氏名（アラビア語）"], "full_name_en": ["الاسم بالإنجليزي", "氏名（英語）"], "hire_date": ["تاريخ التعيين", "入社日"], "history": ["السجل", "履歴"], "hotel_needed": ["يحتاج فندق", "ホテル手配"], "housing_allowance": ["بدل السكن", "住宅手当"], "hr_note": ["ملاحظة الموارد البشرية", "人事メモ"], "id": ["المعرّف", "ID"], "investigation_notes": ["ملاحظات التحقيق", "調査メモ"], "investigation_on": ["تاريخ التحقيق", "調査日"], "is_backup": ["بديل", "代理"], "is_remote": ["عن بعد", "リモート"], "issued_on": ["تاريخ الإصدار", "発行日"], "job_title": ["المسمى الوظيفي", "役職"], "key": ["المفتاح", "キー"], "keywords": ["كلمات مفتاحية", "キーワード"], "kind": ["النوع", "種類"], "lang": ["اللغة", "言語"], "last_reminded_at": ["آخر تذكير", "最終リマインド"], "late_minutes": ["دقائق التأخير", "遅刻（分）"], "leave_opening": ["الرصيد الافتتاحي", "期首残日数"], "leave_opening_date": ["تاريخ الرصيد الافتتاحي", "期首日"], "leave_per_year": ["الإجازة السنوية (أيام)", "年間休暇日数"], "manager_id": ["المدير المباشر", "直属上司"], "name": ["الاسم", "名前"], "name_ar": ["الاسم بالعربي", "名前（アラビア語）"], "name_en": ["الاسم بالإنجليزي", "名前（英語）"], "name_ja": ["الاسم بالياباني", "名前（日本語）"], "nationality": ["الجنسية", "国籍"], "new_data": ["البيانات الجديدة", "変更後"], "notes": ["ملاحظات", "備考"], "occurrence": ["التكرار", "回数"], "old_data": ["البيانات القديمة", "変更前"], "other_allowance": ["بدلات أخرى", "その他手当"], "passengers": ["الركاب", "同乗者"], "penalty_kind": ["نوع الجزاء", "処分の種類"], "penalty_value": ["قيمة الجزاء", "処分内容"], "per_diem": ["البدل اليومي", "日当"], "per_diem_rate": ["قيمة البدل اليومي", "日当単価"], "phone": ["الجوال", "電話番号"], "purpose": ["الغرض", "目的"], "q_ar": ["السؤال بالعربي", "質問（アラビア語）"], "q_en": ["السؤال بالإنجليزي", "質問（英語）"], "q_ja": ["السؤال بالياباني", "質問（日本語）"], "record_id": ["رقم السجل", "レコードID"], "ref_no": ["الرقم المرجعي", "参照番号"], "rejected_stage": ["مرحلة الرفض", "却下段階"], "rejection_reason": ["سبب الرفض", "却下理由"], "remote_end": ["نهاية العمل عن بعد", "リモート終了"], "remote_start": ["بداية العمل عن بعد", "リモート開始"], "reviewer_notes": ["ملاحظات المراجع", "確認者メモ"], "role": ["الدور", "役割"], "route": ["المسار", "経路"], "sort": ["الترتيب", "並び順"], "source": ["المصدر", "入力元"], "start_date": ["تاريخ البداية", "開始日"], "start_time": ["وقت البداية", "開始時刻"], "status": ["الحالة", "状況"], "steps": ["المراحل", "ステップ"], "subject": ["الموضوع", "件名"], "submitted_via": ["طريقة التقديم", "提出方法"], "table_name": ["الجدول", "テーブル"], "ticket_needed": ["يحتاج تذكرة", "航空券手配"], "title": ["العنوان", "タイトル"], "tracking_code": ["رمز المتابعة", "追跡コード"], "trip_scope": ["نوع الانتداب", "出張区分"], "updated_at": ["آخر تحديث", "更新日時"], "uploaded_by": ["رفعه", "アップロード者"], "value": ["القيمة", "値"], "verified": ["تم التحقق", "確認済み"], "violation_id": ["رقم المخالفة", "違反ID"], "wage_deduction": ["خصم من الراتب", "給与控除"], "witness_name": ["اسم الشاهد", "証人"], "work_date": ["تاريخ العمل", "勤務日"], "employee_name": ["اسم الموظف", "社員名"], "employee_name_ar": ["اسم الموظف بالعربي", "社員名（アラビア語）"]};
  const SHEET_AR = { 'Emails Sent': 'الإيميلات', 'Notifications': 'التنبيهات', 'Approval Links': 'روابط الموافقة', 'Role Presets': 'الأدوار', 'Staff Logins': 'دخول الموظفين', 'Exec Summary Visits': 'زيارات الملخص', 'Employees': 'الموظفين', 'Leave & Trips': 'الإجازات والسفر', 'Overtime': 'العمل الإضافي', 'Attendance': 'الحضور', 'Violations': 'المخالفات', 'Violation Types': 'أنواع المخالفات', 'Letters': 'الخطابات', 'Documents': 'المستندات', 'Leave Types': 'أنواع الإجازات', 'Holidays': 'العطل', 'Users': 'المستخدمين', 'Settings': 'الإعدادات', 'FAQ': 'الأسئلة', 'Audit Log': 'سجل التغييرات' };
  const tri = (k, v) => ['en', 'ar', 'ja'].map((lg) => { let x = (L[lg] && L[lg][k]) || (L.en && L.en[k]) || k; if (v) Object.keys(v).forEach((n) => (x = x.replace('{' + n + '}', v[n]))); return x; }).filter((x, i, a) => a.indexOf(x) === i).join(' | ');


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
    ['leave_types', 'Leave Types', 'sort'],
    ['holidays', 'Holidays', 'day'],
    ['profiles', 'Users', 'created_at'],
    ['settings', 'Settings', 'key'],
    ['faqs', 'FAQ', 'sort'],
    ['email_outbox', 'Emails Sent', 'created_at'],
    ['notifications', 'Notifications', 'created_at'],
    ['approval_tokens', 'Approval Links', 'created_at'],
    ['role_presets', 'Role Presets', 'email'],
    ['ot_creds', 'Staff Logins', 'driver'],
    ['exec_attempts', 'Exec Summary Visits', 'at'],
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

  // never exported: passwords, secret links and session keys
  const SECRET = new Set(['pass_hash', 'token', 'edit_token', 'session_token', 'secret']);
  async function fetchAll(table, order) {
    const sb = HR.sb();
    const out = [];
    const size = 1000;
    for (let from = 0; ; from += size) {
      let qq = sb.from(table).select('*').range(from, from + size - 1);
      if (order) qq = qq.order(order, { ascending: true });
      const { data, error } = await qq;
      if (error) { if (from === 0) return []; break; }
      out.push(...data.map((r) => { const o = {}; Object.keys(r).forEach((k) => { if (!SECRET.has(k)) o[k] = r[k]; }); return o; }));
      if (data.length < size) break;
    }
    return out;
  }
  const flat = (v) => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v);
  const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
  const p2 = (n) => String(n).padStart(2, '0');
  const cell = (v) => {
    if (typeof v === 'string' && ISO.test(v)) { const d = new Date(v); if (!isNaN(d)) return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; }
    return flat(v);
  };
  const head = (c) => c.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()).replace(/\bId\b/g, 'ID');
  function pretty(d, tb) {
    const rows = d[tb] || [];
    let cols = rows.length ? Object.keys(rows[0]) : [];
    const emps = d.employees || [];
    const hasEmp = cols.includes('employee_id');
    const out = [];
    const H = [];
    const hd = (c) => { const x = COLS[c]; const lg = lang(); return x && lg === 'ar' ? x[0] : x && lg === 'ja' ? x[1] : head(c); };
    const en = (id) => { const e = emps.find((x) => x.id === id); return e ? e.full_name_en || '' : ''; };
    const ar = (id) => { const e = emps.find((x) => x.id === id); return e ? e.full_name_ar || '' : ''; };
    cols.forEach((c) => { H.push(hd(c)); if (c === 'employee_id' && hasEmp) { H.push(hd('employee_name')); H.push(hd('employee_name_ar')); } });
    rows.forEach((r) => { const line = []; cols.forEach((c) => { line.push(cell(r[c])); if (c === 'employee_id' && hasEmp) { line.push(en(r[c])); line.push(ar(r[c])); } }); out.push(line); });
    return { head: H.length ? H : ['(empty)'], rows: out };
  }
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

  async function markDone(kind) {
    const at = new Date().toISOString();
    const cfg = (HR.S && HR.S.cfg) || {};
    const who = (HR.S && HR.S.profile && (HR.S.profile.full_name || HR.S.profile.email)) || '';
    const log = Object.assign({}, cfg.last_backup_log || {});
    log[kind] = { at, by: who };
    try { await HR.sb().from('settings').upsert({ key: 'last_backup_log', value: log }); } catch (e) { /* ignore */ }
    cfg.last_backup_log = log;
    if (kind === 'xlsx' || kind === 'csv') {
      try { await HR.sb().from('settings').upsert({ key: 'last_backup_at', value: at }); } catch (e) { /* ignore */ }
      cfg.last_backup_at = at;
    }
    if (HR.S) HR.S.cfg = cfg;
    if (HR.backup) HR.backup.side();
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
      ['HR OS | Marubeni Riyadh Branch | 丸紅 リヤド支店'],
      [tri('bk_generated'), today()],
      [tri('bk_by'), AUTHOR],
      [],
      [tri('bk_headcount'), s.headcount],
      [tri('bk_leave_days'), s.leaveDays],
      [tri('bk_trips'), s.trips],
      [tri('bk_pending'), s.pending.length],
      [tri('bk_contracts90'), s.contracts.length],
      [],
      [tri('bk_table'), tri('bk_rows')]
    ].concat(TABLES.map(([tb, name]) => [`${name} | ${SHEET_AR[name] || name}`, (d[tb] || []).length]));
    const ws0 = X.utils.aoa_to_sheet(sumRows);
    ws0['!cols'] = [{ wch: 62 }, { wch: 18 }];
    X.utils.book_append_sheet(wb, ws0, 'Summary ملخص');
    for (const [tb, name] of TABLES) {
      const pr = pretty(d, tb);
      const aoa = [pr.head].concat(pr.rows);
      const ws = X.utils.aoa_to_sheet(aoa);
      ws['!cols'] = pr.head.map((c, i) => ({ wch: Math.min(48, Math.max(14, Math.min(48, c.length + 2), ...pr.rows.slice(0, 200).map((r) => Math.min(42, String(r[i] == null ? '' : r[i]).length + 1)))) }));
      if (pr.rows.length) { ws['!autofilter'] = { ref: X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: pr.rows.length, c: pr.head.length - 1 } }) }; ws['!freeze'] = { xSplit: 0, ySplit: 1 }; ws['!views'] = [{ state: 'frozen', ySplit: 1 }]; }
      X.utils.book_append_sheet(wb, ws, `${name} ${SHEET_AR[name] || ''}`.trim().slice(0, 31));
    }
    const out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `HR-OS-Backup-${stamp()}.xlsx`);
  }

  // ------------------------------------------------------------ Excel (styled, one language)
  const EXCELJS_URL = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
  const XT = {
    en: {
      sum: 'Summary', mgr: 'Direct Manager', dev: 'Fingerprint ID', odate: 'Opening Balance Date', upd: 'Last Updated', trail: 'Approval Trail', perdiem: 'Per Diem (SAR)', hotel: 'Hotel Needed', ticket: 'Ticket Needed', byhr: 'Entered by HR', att: 'Attached File', remind: 'Last Reminder', legs: 'Travel Details', hotels: 'Hotel Details', acct: 'Payment', tm: 'Trip Money', a_air: 'Advance: Air', a_otr: 'Advance: Other Transport', a_hotel: 'Advance: Hotel', a_daily: 'Advance: Daily', a_other: 'Advance: Other', a_tot: 'Advance Total', s_air: 'Actual: Air', s_tb: 'Actual: Train / Bus', s_pet: 'Actual: Petrol', s_tel: 'Actual: Phone', s_post: 'Actual: Post', s_hotel: 'Actual: Hotel', s_allow: 'Daily Allowance', s_other: 'Actual: Other', s_tot: 'Total Cost', s_pay: 'To Pay Employee', s_days: 'Allowance Days', bsettings: 'Settings', setting: 'Setting', value: 'Value', bal: 'Leave Balances', hire2: 'Hire Date', opening: 'Opening Balance', credited: 'Days Added', taken: 'Days Taken', pend: 'Pending', lost: 'Days Lapsed', carry: 'Carry-over Left', carry_dl: 'Carry-over Until', avail: 'Available Balance', settle: 'Settlement (SAR)', not_ded: 'Not deducted', k_avail: 'Total available leave days', emp: 'Employees', lv: 'Leave & Trips', ot: 'Overtime', ots: 'Overtime by Staff', lt: 'Leave Types', hol: 'Holidays', usr: 'Users', log: 'Change Log',
      title: 'HR OS Backup', branch: 'Marubeni Corporation . Riyadh Branch', gen: 'Generated', by: 'Prepared by', recs: '{n} records',
      k_head: 'Active employees', k_leave: 'Leave days taken this year', k_trips: 'Business trips this year', k_pend: 'Requests waiting for approval', k_ot: 'Overtime trips this year', k_oth: 'Overtime hours this year',
      contents: 'What is in this file', sheet: 'Sheet', rows: 'Records', note: 'Tip: every sheet has filters on the header row. Click the arrow to sort or filter.',
      empno: 'Emp. No.', name: 'Name', name_ar: 'Name (Arabic)', job: 'Job Title', dept: 'Department', nat: 'Nationality', email: 'Email', phone: 'Phone', hire: 'Hire Date', ctype: 'Contract Type', cend: 'Contract End', lpy: 'Annual Leave / Year', status: 'Status',
      active: 'Active', removed: 'Removed', ref: 'Ref.', employee: 'Employee', type: 'Type', scope: 'Domestic / Overseas', from: 'From', to: 'To', days: 'Days', dest: 'Destination', purpose: 'Purpose', bb: 'Balance Before', ba: 'Balance After', adv: 'Advance (SAR)', via: 'Submitted By', reason: 'Rejection Reason', notes: 'Notes', created: 'Submitted On',
      domestic: 'Domestic', overseas: 'Overseas', v_upload: 'Uploaded form', v_form: 'Filled online', v_hr: 'HR',
      date: 'Date', day: 'Day', staff: 'Staff', start: 'Start', end: 'End', dur: 'Duration', shift: 'Shift', route: 'Where to', pax: 'Passengers', comment: 'Comment', source: 'Entered By', morning: 'Morning', evening: 'Evening', s_staff: 'Staff', s_hr: 'HR',
      trips: 'Trips', total: 'Total Hours', first: 'First Trip', last: 'Last Trip', total_row: 'Total',
      code: 'Code', name_en: 'Name (English)', name_ja: 'Name (Japanese)', deducts: 'Deducts Balance', shown: 'Shown in Lists', yes: 'Yes', no: 'No',
      hname: 'Holiday', role: 'Role', backup: 'Backup', time: 'Time', user: 'User', action: 'Action', table: 'Section', record: 'Record'
    },
    ar: {
      sum: 'الملخص', mgr: 'المدير المباشر', dev: 'رقم البصمة', odate: 'تاريخ الرصيد الافتتاحي', upd: 'آخر تحديث', trail: 'مسار الموافقات', perdiem: 'البدل اليومي (ريال)', hotel: 'يحتاج فندق', ticket: 'يحتاج تذكرة', byhr: 'أدخلته الموارد البشرية', att: 'ملف مرفق', remind: 'آخر تذكير', legs: 'تفاصيل السفر', hotels: 'تفاصيل الفندق', acct: 'طريقة الدفع', tm: 'مبالغ الانتدابات', a_air: 'سلفة: طيران', a_otr: 'سلفة: مواصلات أخرى', a_hotel: 'سلفة: فندق', a_daily: 'سلفة: يومي', a_other: 'سلفة: أخرى', a_tot: 'مجموع السلفة', s_air: 'فعلي: طيران', s_tb: 'فعلي: قطار / باص', s_pet: 'فعلي: بنزين', s_tel: 'فعلي: اتصالات', s_post: 'فعلي: بريد', s_hotel: 'فعلي: فندق', s_allow: 'البدل اليومي', s_other: 'فعلي: أخرى', s_tot: 'مجموع التكلفة', s_pay: 'المستحق للموظف', s_days: 'أيام البدل', bsettings: 'الإعدادات', setting: 'الإعداد', value: 'القيمة', bal: 'أرصدة الإجازات', hire2: 'تاريخ التعيين', opening: 'الرصيد الافتتاحي', credited: 'أيام مضافة', taken: 'أيام مأخوذة', pend: 'بانتظار الموافقة', lost: 'أيام سقطت', carry: 'المرحّل المتبقي', carry_dl: 'المرحّل صالح لين', avail: 'الرصيد المتاح', settle: 'التسوية (ريال)', not_ded: 'ما يخصم', k_avail: 'مجموع أيام الإجازات المتاحة', emp: 'الموظفين', lv: 'الإجازات والانتدابات', ot: 'العمل الإضافي', ots: 'العمل الإضافي لكل موظف', lt: 'أنواع الإجازات', hol: 'العطل الرسمية', usr: 'المستخدمين', log: 'سجل التغييرات',
      title: 'نسخة احتياطية HR OS', branch: 'شركة ماروبيني . فرع الرياض', gen: 'تاريخ الإصدار', by: 'إعداد', recs: '{n} سجل',
      k_head: 'الموظفين النشطين', k_leave: 'أيام الإجازات هذي السنة', k_trips: 'الانتدابات هذي السنة', k_pend: 'طلبات بانتظار الموافقة', k_ot: 'مشاوير العمل الإضافي هذي السنة', k_oth: 'ساعات العمل الإضافي هذي السنة',
      contents: 'محتوى الملف', sheet: 'الورقة', rows: 'عدد السجلات', note: 'ملاحظة: كل ورقة فيها فلتر في صف العناوين. اضغطي السهم عشان ترتبين أو تفلترين.',
      empno: 'الرقم الوظيفي', name: 'الاسم', name_ar: 'الاسم بالعربي', job: 'المسمى الوظيفي', dept: 'القسم', nat: 'الجنسية', email: 'الإيميل', phone: 'الجوال', hire: 'تاريخ التعيين', ctype: 'نوع العقد', cend: 'نهاية العقد', lpy: 'الإجازة السنوية', status: 'الحالة',
      active: 'نشط', removed: 'محذوف من القائمة', ref: 'المرجع', employee: 'الموظف', type: 'النوع', scope: 'داخلي / خارجي', from: 'من', to: 'إلى', days: 'الأيام', dest: 'الوجهة', purpose: 'الغرض', bb: 'الرصيد قبل', ba: 'الرصيد بعد', adv: 'السلفة (ريال)', via: 'طريقة التقديم', reason: 'سبب الرفض', notes: 'ملاحظات', created: 'تاريخ التقديم',
      domestic: 'داخلي', overseas: 'خارجي', v_upload: 'رفع نموذج', v_form: 'تعبئة من النظام', v_hr: 'الموارد البشرية',
      date: 'التاريخ', day: 'اليوم', staff: 'الموظف', start: 'البداية', end: 'النهاية', dur: 'المدة', shift: 'الفترة', route: 'الوجهة', pax: 'الركاب', comment: 'ملاحظة', source: 'أدخله', morning: 'صباحي', evening: 'مسائي', s_staff: 'الموظف', s_hr: 'الموارد البشرية',
      trips: 'المشاوير', total: 'مجموع الساعات', first: 'أول مشوار', last: 'آخر مشوار', total_row: 'المجموع',
      code: 'الرمز', name_en: 'الاسم بالإنجليزي', name_ja: 'الاسم بالياباني', deducts: 'يخصم من الرصيد', shown: 'ظاهر في القوائم', yes: 'نعم', no: 'لا',
      hname: 'العطلة', role: 'الدور', backup: 'بديل', time: 'الوقت', user: 'المستخدم', action: 'الإجراء', table: 'القسم', record: 'السجل'
    },
    ja: {
      sum: '概要', mgr: '直属上司', dev: '打刻ID', odate: '期首日', upd: '最終更新', trail: '承認履歴', perdiem: '日当（SAR）', hotel: 'ホテル手配', ticket: '航空券手配', byhr: '人事が入力', att: '添付ファイル', remind: '最終リマインド', legs: '移動の詳細', hotels: 'ホテルの詳細', acct: '支払方法', tm: '出張費', a_air: '前借：航空券', a_otr: '前借：その他交通', a_hotel: '前借：ホテル', a_daily: '前借：日当', a_other: '前借：その他', a_tot: '前借合計', s_air: '実費：航空券', s_tb: '実費：電車・バス', s_pet: '実費：ガソリン', s_tel: '実費：電話', s_post: '実費：郵便', s_hotel: '実費：ホテル', s_allow: '日当', s_other: '実費：その他', s_tot: '費用合計', s_pay: '本人への支払', s_days: '日当日数', bsettings: '設定', setting: '設定項目', value: '値', bal: '休暇残日数', hire2: '入社日', opening: '期首残日数', credited: '付与日数', taken: '取得日数', pend: '承認待ち', lost: '失効日数', carry: '繰越残', carry_dl: '繰越期限', avail: '利用可能残日数', settle: '精算（SAR）', not_ded: '差引なし', k_avail: '利用可能な休暇日数の合計', emp: '社員', lv: '休暇・出張', ot: '残業', ots: 'スタッフ別残業', lt: '休暇の種類', hol: '祝日', usr: 'ユーザー', log: '変更履歴',
      title: 'HR OS バックアップ', branch: '丸紅株式会社 . リヤド支店', gen: '作成日', by: '作成者', recs: '{n}件',
      k_head: '在籍社員', k_leave: '今年の休暇取得日数', k_trips: '今年の出張', k_pend: '承認待ちの申請', k_ot: '今年の残業（運転回数）', k_oth: '今年の残業時間',
      contents: 'このファイルの内容', sheet: 'シート', rows: '件数', note: 'ヒント：各シートの見出し行にフィルターがあります。矢印で並べ替え・絞り込みができます。',
      empno: '社員番号', name: '氏名', name_ar: '氏名（アラビア語）', job: '役職', dept: '部署', nat: '国籍', email: 'メール', phone: '電話番号', hire: '入社日', ctype: '契約種別', cend: '契約終了日', lpy: '年間休暇日数', status: '状況',
      active: '在籍', removed: 'リストから削除', ref: '参照番号', employee: '社員', type: '種類', scope: '国内 / 海外', from: '開始', to: '終了', days: '日数', dest: '行き先', purpose: '目的', bb: '残日数（前）', ba: '残日数（後）', adv: '前借（SAR）', via: '提出方法', reason: '却下理由', notes: '備考', created: '申請日',
      domestic: '国内', overseas: '海外', v_upload: '申請書アップロード', v_form: 'オンライン入力', v_hr: '人事',
      date: '日付', day: '曜日', staff: 'スタッフ', start: '開始', end: '終了', dur: '時間', shift: '時間帯', route: '行き先', pax: '同乗者', comment: 'コメント', source: '入力者', morning: '午前', evening: '午後・夜', s_staff: '本人', s_hr: '人事',
      trips: '運転回数', total: '合計時間', first: '最初', last: '最後', total_row: '合計',
      code: 'コード', name_en: '名前（英語）', name_ja: '名前（日本語）', deducts: '残日数から差引', shown: 'リストに表示', yes: 'はい', no: 'いいえ',
      hname: '祝日名', role: '役割', backup: '代理', time: '日時', user: 'ユーザー', action: '操作', table: '区分', record: 'レコード'
    }
  };
  const RED = 'FFC8102E', INK = 'FF1F2430', MUTED = 'FF6B7280', LINE = 'FFE6E8EE', ZEBRA = 'FFF8F9FB';
  const TONE = { green: ['FFE7F6EC', 'FF166534'], amber: ['FFFFF4D6', 'FF92400E'], red: ['FFFDE7EA', 'FF9F1239'], blue: ['FFE6F0FB', 'FF1E4E8C'], grey: ['FFF1F2F5', 'FF4B5563'], yellow: ['FFFFF6D9', 'FF7A5B00'] };
  const toDate = (s) => { if (!s) return null; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); if (!m) return null; if (m[4] != null) { const d = new Date(s); return isNaN(d) ? null : new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes())); } return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); };
  const hm = (s) => (s ? String(s).slice(0, 5) : '');
  const mins = (a, b) => { if (!a || !b) return 0; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); let x = h2 * 60 + m2 - (h1 * 60 + m1); if (x < 0) x += 1440; return x; };

  const human = (v) => {
    if (v == null || v === '') return '';
    if (Array.isArray(v)) return v.map(human).filter(Boolean).join(' ; ');
    if (typeof v === 'object') return Object.keys(v).filter((k) => v[k] != null && v[k] !== '' && !SECRET.has(k)).map((k) => `${k.replace(/_/g, ' ')}: ${human(v[k])}`).join(', ');
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    return String(v);
  };
  async function exportExcelStyled(d, lg) {
    await loadLib('exceljs', EXCELJS_URL);
    const X = XT[lg] || XT.en;
    const rtl = lg === 'ar';
    const font = lg === 'ja' ? 'Yu Gothic UI' : lg === 'ar' ? 'Segoe UI' : 'Calibri';
    const wb = new window.ExcelJS.Workbook();
    wb.creator = AUTHOR; wb.lastModifiedBy = AUTHOR; wb.company = COMPANY; wb.title = 'HR OS Backup ' + stamp(); wb.created = new Date(); wb.modified = new Date();
    const S0 = HR.S; S0.data = S0.data || {}; const keepLeaves = S0.data.leaves; if (!keepLeaves || !keepLeaves.length) S0.data.leaves = d.leave_requests || [];
    const emps = d.employees || [];
    const ename = (id) => { const e = emps.find((x) => x.id === id); if (!e) return ''; return lg === 'ar' ? e.full_name_ar || e.full_name_en : e.full_name_en || e.full_name_ar || ''; };
    const yn = (b) => (b ? X.yes : X.no);
    const dayName = (dt) => (dt ? dt.toLocaleDateString(loc(), { weekday: 'long', timeZone: 'UTC' }) : '');
    const genAt = new Date();
    const sheetsMade = [];

    // one styled data sheet
    function sheet(title, cols, rows, opt) {
      opt = opt || {};
      if (rows.length) cols = cols.filter((c, i) => c.keep || i === 0 || rows.some((r) => r[c.k] != null && r[c.k] !== '') || (opt.total && opt.total[c.k] != null));
      const ws = wb.addWorksheet(title.slice(0, 31), { views: [{ rightToLeft: rtl, state: 'frozen', ySplit: 4, showGridLines: false }], properties: { tabColor: { argb: opt.tab || RED } } });
      ws.columns = cols.map((c) => ({ key: c.k, width: c.w || 16 }));
      const n = cols.length;
      ws.mergeCells(1, 1, 1, Math.max(n, 2));
      const t1 = ws.getCell(1, 1); t1.value = title; t1.font = { name: font, size: 18, bold: true, color: { argb: INK } }; t1.alignment = { vertical: 'middle', horizontal: rtl ? 'right' : 'left' };
      ws.getRow(1).height = 32;
      ws.mergeCells(2, 1, 2, Math.max(n, 2));
      const t2 = ws.getCell(2, 1); t2.value = `${X.branch}   .   ${X.gen}: ${genAt.toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' })}   .   ${X.recs.replace('{n}', rows.length)}`; t2.font = { name: font, size: 10, color: { argb: MUTED } }; t2.alignment = { horizontal: rtl ? 'right' : 'left' };
      ws.getRow(3).height = 8;
      const hr = ws.getRow(4);
      cols.forEach((c, i) => { const cell = hr.getCell(i + 1); cell.value = c.h; cell.font = { name: font, size: 11, bold: true, color: { argb: 'FFFFFFFF' } }; cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RED } }; cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; cell.border = { bottom: { style: 'thin', color: { argb: RED } } }; });
      hr.height = 30;
      rows.forEach((r, ri) => {
        const row = ws.getRow(5 + ri);
        cols.forEach((c, i) => {
          const cell = row.getCell(i + 1);
          let v = r[c.k];
          cell.value = v == null || v === '' ? null : v;
          cell.font = { name: font, size: 11, color: { argb: INK }, bold: !!c.bold };
          cell.alignment = { vertical: 'middle', horizontal: c.al || (rtl ? 'right' : 'left'), wrapText: !!c.wrap };
          if (c.fmt) cell.numFmt = c.fmt;
          cell.border = { bottom: { style: 'hair', color: { argb: LINE } } };
          if (ri % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA } };
          if (c.tone && r['_' + c.k]) { const tn = TONE[r['_' + c.k]]; if (tn) { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: tn[0] } }; cell.font = { name: font, size: 11, bold: true, color: { argb: tn[1] } }; cell.alignment = { vertical: 'middle', horizontal: 'center' }; } }
        });
        row.height = 22;
      });
      if (opt.total) {
        const row = ws.getRow(5 + rows.length);
        cols.forEach((c, i) => { const cell = row.getCell(i + 1); const v = opt.total[c.k]; cell.value = v == null ? null : v; cell.font = { name: font, size: 11, bold: true, color: { argb: INK } }; if (c.fmt) cell.numFmt = c.fmt; cell.alignment = { vertical: 'middle', horizontal: c.al || (rtl ? 'right' : 'left') }; cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDECEF' } }; cell.border = { top: { style: 'thin', color: { argb: RED } } }; });
        row.height = 24;
      }
      if (rows.length) ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + rows.length, column: n } };
      ws.pageSetup = { orientation: n > 7 ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9, printTitlesRow: '4:4', margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } };
      ws.headerFooter = { oddFooter: `&L${X.branch}&R&P / &N` };
      sheetsMade.push([title, rows.length]);
      return ws;
    }
    const D = 'dd mmm yyyy', DT = 'dd mmm yyyy  hh:mm';

    // employees
    const empRows = emps.slice().sort((a, b) => String(a.full_name_en || '').localeCompare(String(b.full_name_en || ''))).map((e) => ({
      empno: e.emp_no || '', name: e.full_name_en || '', name_ar: e.full_name_ar || '', job: e.job_title || '', dept: e.department || '', nat: e.nationality || '', email: e.email || '', phone: e.phone || '',
      mgr: e.manager_id ? ename(e.manager_id) : '', dev: e.device_id || '', odate: toDate(e.leave_opening_date), notes: e.notes || '', upd: toDate(e.updated_at),
      hire: toDate(e.hire_date), ctype: e.contract_type ? (t('ct_' + e.contract_type) !== 'ct_' + e.contract_type ? t('ct_' + e.contract_type) : e.contract_type) : '', cend: toDate(e.contract_end), lpy: e.leave_per_year == null ? null : Number(e.leave_per_year),
      status: e.status === 'terminated' ? X.removed : X.active, _status: e.status === 'terminated' ? 'grey' : 'green'
    }));
    // leave & trips
    const toneOf = (s) => (s === 'approved' ? 'green' : s === 'rejected' ? 'red' : s === 'cancelled' ? 'grey' : /^pending/.test(s || '') ? 'amber' : '');
    const viaOf = (v) => { if (v === 'upload') return X.v_upload; if (v === 'form') return X.v_form; const k = 'via_' + (v || 'app'); return t(k) !== k ? t(k) : v || ''; };
    const ded = (k) => (HR.kindDeducts ? HR.kindDeducts(k) : k === 'annual');
    const safeBal = (id, on, ex) => { try { return HR.balanceInfo(id, on, ex); } catch (e) { return null; } };
    const lvRows = (d.leave_requests || []).slice().sort((a, b) => String(b.start_date || '').localeCompare(String(a.start_date || ''))).map((l) => {
      const fd = l.form_data || {}, tr = fd.trip || {};
      const legs = Array.isArray(tr.legs) ? tr.legs : [];
      const dests = [...new Set(legs.slice(0, legs.length > 1 ? -1 : undefined).map((g) => g && g.ap).filter(Boolean))].join(' / ');
      let mon = null;
      if (l.kind === 'business_trip' && window.tripMoney && (tr.adv || tr.set)) { try { mon = window.tripMoney(tr.adv, tr.set, l.trip_scope, Number(l.days) || 0); } catch (e) { mon = null; } }
      let bb = null, ba = null;
      if (ded(l.kind)) {
        if (l.balance_before != null) { bb = Number(l.balance_before); ba = l.balance_after != null ? Number(l.balance_after) : bb - (Number(l.days) || 0); }
        else { const b = safeBal(l.employee_id, l.start_date, l.id); if (b) { bb = b.available; ba = bb - (Number(l.days) || 0); } }
      }
      return {
        ref: l.tracking_code || '', employee: ename(l.employee_id), type: kindLabel(l.kind), scope: l.kind === 'business_trip' ? (l.trip_scope === 'international' || l.trip_scope === 'overseas' ? X.overseas : X.domestic) : '',
        from: toDate(l.start_date), to: toDate(l.end_date), days: l.days == null ? null : Number(l.days), status: stageLabel(l.status), _status: toneOf(l.status),
        dest: l.destination || dests || '', purpose: l.purpose || tr.purpose || '',
        bb: ded(l.kind) ? bb : X.not_ded, ba: ded(l.kind) ? ba : '', adv: l.advance_amount != null && Number(l.advance_amount) ? Number(l.advance_amount) : mon && mon.advTotal ? mon.advTotal : null, settle: mon && mon.settle ? mon.settle : null,
        via: viaOf(l.submitted_via), reason: l.rejection_reason || '', notes: l.notes || fd.notes || fd.reason || '', created: toDate(l.created_at),
        trail: (Array.isArray(l.history) ? l.history : []).map((h) => { const dt = h.at ? new Date(h.at) : null; return `${dt && !isNaN(dt) ? dt.toLocaleDateString(loc(), { day: 'numeric', month: 'short' }) + ' ' + p2(dt.getHours()) + ':' + p2(dt.getMinutes()) : ''} ${h.by || ''}: ${h.to ? stageLabel(h.to) : ''}${h.note ? ' (' + h.note + ')' : ''}`.trim(); }).join('\n'),
        perdiem: l.per_diem != null && Number(l.per_diem) ? Number(l.per_diem) : null, hotel: l.hotel_needed == null ? (tr.hotels && tr.hotels.length ? yn(true) : '') : yn(l.hotel_needed), ticket: l.ticket_needed == null ? '' : yn(l.ticket_needed),
        byhr: l.entered_by_hr ? yn(true) : '', att: l.attachment_path ? String(l.attachment_path).split('/').pop() : '', remind: toDate(l.last_reminded_at), upd: toDate(l.updated_at),
        legs: legs.map((g) => [g.mode, g.fno, g.dp && g.ap ? g.dp + ' > ' + g.ap : g.ap || g.dp, g.dd, g.dt].filter(Boolean).join(' ')).join('\n'),
        hotels: (Array.isArray(tr.hotels) ? tr.hotels : []).map(human).join('\n'), acct: [tr.account, tr.sec].filter(Boolean).join(' . '), _mon: mon, _tr: tr, _l: l
      };
    });
    // balances per employee
    const balRows = emps.filter((e) => e.status !== 'terminated').slice().sort((a, b) => String(a.full_name_en || '').localeCompare(String(b.full_name_en || ''))).map((e) => {
      const b = safeBal(e.id) || {};
      const av = b.available == null ? null : Math.round(b.available * 100) / 100;
      return { employee: lg === 'ar' ? e.full_name_ar || e.full_name_en : e.full_name_en, empno: e.emp_no || '', hire2: toDate(e.hire_date), lpy: e.leave_per_year == null ? null : Number(e.leave_per_year),
        opening: b.open == null ? null : b.open, credited: b.credit == null ? null : b.credit, taken: b.used == null ? null : b.used, pend: b.pending || null, lost: b.lost || null,
        carry: b.carryLeft || null, carry_dl: b.carryDeadline ? toDate(b.carryDeadline) : null, avail: av, _avail: av == null ? '' : av < 0 ? 'red' : av <= 5 ? 'amber' : 'green' };
    });
    const totAvail = balRows.reduce((a, r) => a + (r.avail || 0), 0);
    // overtime
    const ot = (d.ot_entries || []).slice().sort((a, b) => String(b.work_date).localeCompare(String(a.work_date)) || String(a.driver).localeCompare(String(b.driver)) || String(a.start_time).localeCompare(String(b.start_time)));
    const otRows = ot.map((o) => { const dt = toDate(o.work_date); const m = mins(hm(o.start_time), hm(o.end_time)); const am = parseInt(String(o.start_time || '0'), 10) < 12; return {
      att: o.attachment_path ? String(o.attachment_path).split('/').pop() : '', upd: toDate(o.updated_at),
      date: dt, day: dayName(dt), staff: o.driver || '', start: hm(o.start_time), end: hm(o.end_time), dur: m / 1440, shift: am ? X.morning : X.evening, _shift: am ? 'yellow' : 'blue',
      route: o.route || '', pax: Array.isArray(o.passengers) ? o.passengers.join(', ') : o.passengers || '', comment: o.comment || '', source: o.source === 'hr' ? X.s_hr : X.s_staff
    }; });
    const totalMin = ot.reduce((a, o) => a + mins(hm(o.start_time), hm(o.end_time)), 0);
    const byStaff = {};
    ot.forEach((o) => { const k = o.driver || '-'; const b = (byStaff[k] = byStaff[k] || { staff: k, trips: 0, m: 0, first: null, last: null }); b.trips++; b.m += mins(hm(o.start_time), hm(o.end_time)); if (!b.first || o.work_date < b.first) b.first = o.work_date; if (!b.last || o.work_date > b.last) b.last = o.work_date; });
    const otsRows = Object.values(byStaff).sort((a, b) => b.m - a.m).map((b) => ({ staff: b.staff, trips: b.trips, total: b.m / 1440, first: toDate(b.first), last: toDate(b.last) }));

    // summary
    const s = summarize(d);
    const y = String(new Date().getFullYear());
    const otY = ot.filter((o) => String(o.work_date || '').slice(0, 4) === y);
    const otYm = otY.reduce((a, o) => a + mins(hm(o.start_time), hm(o.end_time)), 0);
    {
      const ws = wb.addWorksheet(X.sum.slice(0, 31), { views: [{ rightToLeft: rtl, showGridLines: false }], properties: { tabColor: { argb: INK } } });
      ws.columns = [{ width: 4 }, { width: 44 }, { width: 22 }, { width: 4 }, { width: 44 }, { width: 22 }];
      ws.pageSetup = { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9 };
      ws.mergeCells('B2:F2'); const a = ws.getCell('B2'); a.value = X.title; a.font = { name: font, size: 22, bold: true, color: { argb: RED } }; ws.getRow(2).height = 36;
      ws.mergeCells('B3:F3'); const b = ws.getCell('B3'); b.value = X.branch; b.font = { name: font, size: 12, color: { argb: MUTED } };
      ws.mergeCells('B4:F4'); const c = ws.getCell('B4'); c.value = `${X.gen}: ${genAt.toLocaleString(loc(), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}   .   ${X.by}: ${AUTHOR}`; c.font = { name: font, size: 10, color: { argb: MUTED } };
      const kpis = [[X.k_head, s.headcount, '0'], [X.k_pend, s.pending.length, '0'], [X.k_leave, s.leaveDays, '0.##'], [X.k_trips, s.trips, '0'], [X.k_ot, otY.length, '0'], [X.k_oth, otYm / 1440, '[h]:mm'], [X.k_avail, totAvail, '0.##']];
      kpis.forEach((k, i) => {
        const r = 6 + Math.floor(i / 2) * 3, col = i % 2 === 0 ? 2 : 5;
        ws.mergeCells(r, col, r, col + 1); ws.mergeCells(r + 1, col, r + 1, col + 1);
        const l = ws.getCell(r, col), v = ws.getCell(r + 1, col);
        l.value = k[0]; l.font = { name: font, size: 10, color: { argb: MUTED } };
        v.value = k[1]; v.numFmt = k[2]; v.font = { name: font, size: 24, bold: true, color: { argb: INK } }; v.alignment = { horizontal: rtl ? 'right' : 'left' };
        [l, v].forEach((x) => (x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF5F6' } }));
        l.border = { top: { style: 'medium', color: { argb: RED } } };
        ws.getRow(r).height = 22; ws.getRow(r + 1).height = 36;
      });
      const r0 = 19;
      ws.getCell(r0, 2).value = X.contents; ws.getCell(r0, 2).font = { name: font, size: 14, bold: true, color: { argb: INK } };
      ws.getCell(r0 + 1, 2).value = X.sheet; ws.getCell(r0 + 1, 3).value = X.rows;
      [2, 3].forEach((cc) => { const x = ws.getCell(r0 + 1, cc); x.font = { name: font, bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RED } }; x.alignment = { horizontal: 'center' }; });
      ws.__contentsRow = r0 + 2;
      ws.__note = X.note;
      wb.__sum = ws;
    }

    sheet(X.emp, [{ k: 'empno', h: X.empno, w: 11, al: 'center' }, { k: 'name', h: X.name, w: 28, bold: true }, { k: 'name_ar', h: X.name_ar, w: 24 }, { k: 'job', h: X.job, w: 24 }, { k: 'dept', h: X.dept, w: 18 }, { k: 'nat', h: X.nat, w: 14 }, { k: 'email', h: X.email, w: 30 }, { k: 'phone', h: X.phone, w: 16 }, { k: 'hire', h: X.hire, w: 14, fmt: D, al: 'center' }, { k: 'ctype', h: X.ctype, w: 14 }, { k: 'cend', h: X.cend, w: 14, fmt: D, al: 'center' }, { k: 'lpy', h: X.lpy, w: 12, al: 'center' }, { k: 'mgr', h: X.mgr, w: 24 }, { k: 'dev', h: X.dev, w: 12, al: 'center' }, { k: 'odate', h: X.odate, w: 14, fmt: D, al: 'center' }, { k: 'notes', h: X.notes, w: 26, wrap: true }, { k: 'upd', h: X.upd, w: 18, fmt: DT, al: 'center' }, { k: 'status', h: X.status, w: 16, tone: 1, keep: 1 }], empRows);
    sheet(X.bal, [{ k: 'employee', h: X.employee, w: 28, bold: true }, { k: 'empno', h: X.empno, w: 11, al: 'center' }, { k: 'hire2', h: X.hire2, w: 14, fmt: D, al: 'center' }, { k: 'lpy', h: X.lpy, w: 12, al: 'center' }, { k: 'opening', h: X.opening, w: 13, al: 'center', fmt: '0.##' }, { k: 'credited', h: X.credited, w: 12, al: 'center', fmt: '0.##' }, { k: 'taken', h: X.taken, w: 12, al: 'center', fmt: '0.##' }, { k: 'pend', h: X.pend, w: 12, al: 'center', fmt: '0.##' }, { k: 'lost', h: X.lost, w: 12, al: 'center', fmt: '0.##' }, { k: 'carry', h: X.carry, w: 13, al: 'center', fmt: '0.##' }, { k: 'carry_dl', h: X.carry_dl, w: 15, fmt: D, al: 'center' }, { k: 'avail', h: X.avail, w: 15, fmt: '0.##', tone: 1 }], balRows, { tab: 'FF166534', total: { employee: X.total_row, avail: totAvail } });
    sheet(X.lv, [{ k: 'ref', h: X.ref, w: 12, al: 'center' }, { k: 'employee', h: X.employee, w: 26, bold: true }, { k: 'type', h: X.type, w: 20 }, { k: 'scope', h: X.scope, w: 14, al: 'center' }, { k: 'from', h: X.from, w: 14, fmt: D, al: 'center' }, { k: 'to', h: X.to, w: 14, fmt: D, al: 'center' }, { k: 'days', h: X.days, w: 8, al: 'center', fmt: '0.##' }, { k: 'status', h: X.status, w: 16, tone: 1 }, { k: 'dest', h: X.dest, w: 18 }, { k: 'purpose', h: X.purpose, w: 26, wrap: true }, { k: 'bb', h: X.bb, w: 12, al: 'center', fmt: '0.##' }, { k: 'ba', h: X.ba, w: 12, al: 'center', fmt: '0.##' }, { k: 'adv', h: X.adv, w: 13, fmt: '#,##0.00', al: 'center' }, { k: 'settle', h: X.settle, w: 14, fmt: '#,##0.00', al: 'center' }, { k: 'via', h: X.via, w: 16 }, { k: 'reason', h: X.reason, w: 24, wrap: true }, { k: 'notes', h: X.notes, w: 24, wrap: true }, { k: 'trail', h: X.trail, w: 46, wrap: true }, { k: 'legs', h: X.legs, w: 40, wrap: true }, { k: 'hotels', h: X.hotels, w: 30, wrap: true }, { k: 'acct', h: X.acct, w: 16 }, { k: 'perdiem', h: X.perdiem, w: 13, fmt: '#,##0.00', al: 'center' }, { k: 'hotel', h: X.hotel, w: 11, al: 'center' }, { k: 'ticket', h: X.ticket, w: 11, al: 'center' }, { k: 'byhr', h: X.byhr, w: 12, al: 'center' }, { k: 'att', h: X.att, w: 26 }, { k: 'remind', h: X.remind, w: 18, fmt: DT, al: 'center' }, { k: 'created', h: X.created, w: 18, fmt: DT, al: 'center' }, { k: 'upd', h: X.upd, w: 18, fmt: DT, al: 'center' }], lvRows);
    const n0 = (v) => { const x = parseFloat(v); return isFinite(x) && x ? x : null; };
    const tmRows = lvRows.filter((r) => r._l.kind === 'business_trip').map((r) => { const a = (r._tr && r._tr.adv) || {}, m = r._mon; return {
      ref: r.ref, employee: r.employee, from: r.from, to: r.to, status: r.status, _status: r._status,
      a_air: n0(a.air), a_otr: n0(a.otr), a_hotel: n0(a.hotel), a_daily: n0(a.daily), a_other: n0(a.other), a_tot: m && m.advTotal ? m.advTotal : r.adv,
      s_days: m && r._tr.set ? m.days : null, s_air: m ? n0(m.e.air) : null, s_tb: m ? n0(m.e.tb) : null, s_pet: m ? n0(m.e.petrol) : null, s_tel: m ? n0(m.e.tel) : null, s_post: m ? n0(m.e.post) : null, s_hotel: m ? n0(m.e.hotel) : null, s_allow: m ? n0(m.allow) : null, s_other: m ? n0(m.e.other) : null,
      s_tot: m && m.total ? m.total : null, s_pay: m && r._tr.set ? m.toPay : null }; });
    const MF = '#,##0.00';
    sheet(X.tm, [{ k: 'ref', h: X.ref, w: 12, al: 'center' }, { k: 'employee', h: X.employee, w: 24, bold: true }, { k: 'from', h: X.from, w: 13, fmt: D, al: 'center' }, { k: 'to', h: X.to, w: 13, fmt: D, al: 'center' }, { k: 'status', h: X.status, w: 15, tone: 1 }].concat(['a_air', 'a_otr', 'a_hotel', 'a_daily', 'a_other', 'a_tot', 's_days', 's_air', 's_tb', 's_pet', 's_tel', 's_post', 's_hotel', 's_allow', 's_other', 's_tot', 's_pay'].map((k) => ({ k, h: X[k], w: 13, fmt: k === 's_days' ? '0' : MF, al: 'center', bold: k === 'a_tot' || k === 's_tot' || k === 's_pay' }))), tmRows, { tab: 'FF166534' });
    sheet(X.ot, [{ k: 'date', h: X.date, w: 14, fmt: D, al: 'center' }, { k: 'day', h: X.day, w: 12 }, { k: 'staff', h: X.staff, w: 16, bold: true }, { k: 'start', h: X.start, w: 9, al: 'center' }, { k: 'end', h: X.end, w: 9, al: 'center' }, { k: 'dur', h: X.dur, w: 10, fmt: '[h]:mm', al: 'center' }, { k: 'shift', h: X.shift, w: 11, tone: 1 }, { k: 'route', h: X.route, w: 16 }, { k: 'pax', h: X.pax, w: 24, wrap: true }, { k: 'comment', h: X.comment, w: 26, wrap: true }, { k: 'source', h: X.source, w: 14 }, { k: 'att', h: X.att, w: 24 }], otRows, { tab: 'FF1E4E8C', total: { date: X.total_row, dur: totalMin / 1440 } });
    sheet(X.ots, [{ k: 'staff', h: X.staff, w: 20, bold: true }, { k: 'trips', h: X.trips, w: 10, al: 'center' }, { k: 'total', h: X.total, w: 14, fmt: '[h]:mm', al: 'center' }, { k: 'first', h: X.first, w: 14, fmt: D, al: 'center' }, { k: 'last', h: X.last, w: 14, fmt: D, al: 'center' }], otsRows, { tab: 'FF1E4E8C', total: { staff: X.total_row, trips: ot.length, total: totalMin / 1440 } });
    const lname = (r) => (lg === 'ar' ? r.name_ar || r.name_en : lg === 'ja' ? r.name_ja || r.name_en : r.name_en);
    sheet(X.lt, [{ k: 'code', h: X.code, w: 18 }, { k: 'name', h: X.name, w: 24, bold: true }, { k: 'name_en', h: X.name_en, w: 24 }, { k: 'name_ar', h: X.name_ar, w: 22 }, { k: 'name_ja', h: X.name_ja, w: 18 }, { k: 'deducts', h: X.deducts, w: 14, al: 'center' }, { k: 'shown', h: X.shown, w: 14, al: 'center' }],
      (d.leave_types || []).map((r) => ({ code: r.code, name: lname(r), name_en: r.name_en || '', name_ar: r.name_ar || '', name_ja: r.name_ja || '', deducts: yn(r.deducts_balance), shown: yn(r.active !== false) })), { tab: 'FF6B7280' });
    sheet(X.hol, [{ k: 'date', h: X.date, w: 16, fmt: D, al: 'center' }, { k: 'day', h: X.day, w: 14 }, { k: 'hname', h: X.hname, w: 34, bold: true }], (d.holidays || []).map((h) => { const dt = toDate(h.day); return { date: dt, day: dayName(dt), hname: h.name || '' }; }), { tab: 'FF6B7280' });
    sheet(X.usr, [{ k: 'name', h: X.name, w: 28, bold: true }, { k: 'email', h: X.email, w: 32 }, { k: 'role', h: X.role, w: 20 }, { k: 'backup', h: X.backup, w: 10, al: 'center' }],
      (d.profiles || []).map((p) => ({ name: p.full_name || '', email: p.email || '', role: t('role_' + p.role) !== 'role_' + p.role ? t('role_' + p.role) : p.role || '', backup: yn(p.is_backup) })), { tab: 'FF6B7280' });
    sheet(X.log, [{ k: 'time', h: X.time, w: 20, fmt: DT, al: 'center' }, { k: 'user', h: X.user, w: 30 }, { k: 'action', h: X.action, w: 14 }, { k: 'table', h: X.table, w: 20 }, { k: 'record', h: X.record, w: 38 }],
      (d.audit_log || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).map((r) => ({ time: toDate(r.at), user: r.actor_email || '', action: r.action || '', table: r.table_name || '', record: r.record_id || '' })), { tab: 'FF6B7280' });

    // settings, readable
    sheet(X.bsettings, [{ k: 'setting', h: X.setting, w: 32, bold: true }, { k: 'value', h: X.value, w: 90, wrap: true }, { k: 'upd', h: X.upd, w: 18, fmt: DT, al: 'center' }],
      (d.settings || []).map((r) => ({ setting: head(r.key || ''), value: human(r.value), upd: toDate(r.updated_at) })), { tab: 'FF6B7280' });
    // every other table in the system, so nothing is left out
    const DONE = new Set(['employees', 'leave_requests', 'ot_entries', 'leave_types', 'holidays', 'profiles', 'audit_log', 'settings']);
    const colName = (c) => { const x = COLS[c]; return x && lg === 'ar' ? x[0] : x && lg === 'ja' ? x[1] : head(c); };
    const reqRef = (id) => { const l = (d.leave_requests || []).find((x) => x.id === id); return l ? (l.tracking_code || '') + ' ' + ename(l.employee_id) : ''; };
    const isTs = (k) => /_at$|^at$|_until$|last_login/.test(k), isD = (k) => /date|_on$|^day$/.test(k);
    for (const [tb, name] of TABLES) {
      if (DONE.has(tb)) continue;
      const rows = d[tb] || [];
      if (!rows.length) continue;
      const keys = Object.keys(rows[0]).filter((k) => !SECRET.has(k) && k !== 'id' && k !== 'body_html' && k !== 'recipient');
      const cols = keys.map((k) => ({ k, h: k === 'request_id' ? X.ref : k === 'employee_id' ? X.employee : colName(k), w: /note|reason|subject|data|value|statement|error/.test(k) ? 40 : 18, wrap: /note|reason|subject|data|value|statement|error/.test(k), fmt: isTs(k) ? DT : isD(k) ? D : undefined, al: isTs(k) || isD(k) ? 'center' : undefined }));
      const out = rows.map((r) => { const o = {}; keys.forEach((k) => { const v = r[k]; o[k] = k === 'employee_id' ? ename(v) : k === 'request_id' ? reqRef(v) : isTs(k) || isD(k) ? toDate(v) || (v == null ? '' : String(v)) : human(v); }); return o; });
      sheet(lg === 'ar' && SHEET_AR[name] ? SHEET_AR[name] : name, cols, out, { tab: 'FF9CA3AF' });
    }

    // contents table on the summary
    const ws = wb.__sum;
    let rr = ws.__contentsRow;
    sheetsMade.forEach(([n, c], i) => {
      const a = ws.getCell(rr, 2), b = ws.getCell(rr, 3);
      a.value = { text: n, hyperlink: `#'${n.slice(0, 31).replace(/'/g, "''")}'!A1` }; a.font = { name: font, size: 11, color: { argb: 'FF1E4E8C' }, underline: true };
      b.value = c; b.font = { name: font, size: 11, bold: true, color: { argb: INK } }; b.alignment = { horizontal: 'center' };
      if (i % 2 === 1) [a, b].forEach((x) => (x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA } }));
      rr++;
    });
    ws.mergeCells(rr + 1, 2, rr + 1, 6); const nt = ws.getCell(rr + 1, 2); nt.value = ws.__note; nt.font = { name: font, size: 10, italic: true, color: { argb: MUTED } };
    delete wb.__sum;
    if (!keepLeaves || !keepLeaves.length) S0.data.leaves = keepLeaves;
    const buf = await wb.xlsx.writeBuffer();
    download(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `HR-OS-Backup-${stamp()}-${lg.toUpperCase()}.xlsx`);
  }

  // every uploaded file (signed forms, attachments, HR documents) in one zip
  async function listAll(bucket, prefix, out) {
    const sb = HR.sb();
    for (let off = 0; ; off += 1000) {
      const { data, error } = await sb.storage.from(bucket).list(prefix, { limit: 1000, offset: off, sortBy: { column: 'name', order: 'asc' } });
      if (error || !data) break;
      for (const it of data) {
        const path = prefix ? prefix + '/' + it.name : it.name;
        if (it.id == null && !it.metadata) await listAll(bucket, path, out);
        else if (it.name !== '.emptyFolderPlaceholder') out.push({ path, size: (it.metadata && it.metadata.size) || 0, at: it.created_at || it.updated_at || '' });
      }
      if (data.length < 1000) break;
    }
    return out;
  }
  async function exportFiles(d, btn) {
    await loadLib('zip', ZIP_URL);
    const zip = new window.JSZip();
    const sb = HR.sb();
    const lines = [['Folder', 'File', 'Size (KB)', 'Uploaded', 'Linked to']];
    const link = {};
    (d.leave_requests || []).forEach((l) => { if (l.attachment_path) link[l.attachment_path] = `${l.tracking_code || ''} ${empName(d.employees || [], l.employee_id)} (${kindLabel(l.kind)})`.trim(); });
    (d.ot_entries || []).forEach((o) => { if (o.attachment_path) link[o.attachment_path] = `Overtime ${o.driver || ''} ${o.work_date || ''}`.trim(); });
    let n = 0, fail = 0;
    for (const bucket of ['leave-forms', 'hr-docs']) {
      const files = await listAll(bucket, '', []);
      for (const f of files) {
        n++;
        if (btn) btn.textContent = `${t('bk_working')} ${n}`;
        const { data, error } = await sb.storage.from(bucket).download(f.path);
        if (error || !data) { fail++; continue; }
        zip.file(`${bucket}/${f.path}`, data);
        lines.push([bucket, f.path, Math.round((f.size || data.size || 0) / 102.4) / 10, f.at ? String(f.at).slice(0, 16).replace('T', ' ') : '', link[f.path] || '']);
      }
    }
    zip.file('FILES-INDEX.csv', '\uFEFF' + lines.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n'));
    zip.file('README.txt', `HR OS | Marubeni Riyadh Branch\r\nUploaded files backup: ${today()}\r\nFiles: ${n - fail}${fail ? ' (could not download: ' + fail + ')' : ''}\r\nFILES-INDEX.csv lists every file and the request it belongs to.\r\n`);
    const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
    download(blob, `HR-OS-Backup-Files-${stamp()}.zip`);
  }

  async function exportCSV(d) {
    await loadLib('zip', ZIP_URL);
    const zip = new window.JSZip();
    for (const [tb] of TABLES) {
      const pr = pretty(d, tb);
      const csv = [pr.head].concat(pr.rows).map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      zip.file(`${tb}.csv`, '\uFEFF' + csv);
    }
    zip.file('README.txt', `HR OS | Marubeni Riyadh Branch | 丸紅 リヤド支店\r\nBackup date | تاريخ النسخة | バックアップ日: ${today()}\r\nPrepared by | إعداد | 作成者: ${AUTHOR}\r\nColumn names are in English, Arabic and Japanese.\r\nأسماء الأعمدة بالإنجليزي والعربي والياباني.\r\n列名は英語・アラビア語・日本語で表示しています。\r\n`);
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    download(blob, `HR-OS-Backup-CSV-${stamp()}-${lang().toUpperCase()}.zip`);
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

  async function run(kind, btn, lg) {
    const old = btn ? btn.innerHTML : '';
    const keepLang = HR.S.lang;
    lg = lg || 'en';
    if (btn) { btn.disabled = true; btn.innerHTML = esc(t('bk_working')); }
    try {
      const d = await gather();
      HR.S.lang = lg;
      if (kind === 'xlsx') await exportExcelStyled(d, lg);
      if (kind === 'csv') await exportCSV(d);
      if (kind === 'files') await exportFiles(d, btn);
      if (kind === 'pdf') exportPDF(d);
      if (kind === 'pptx') await exportPPTX(d);
      HR.S.lang = keepLang;
      await markDone(kind);
      HR.toast(t('bk_done'), 'ok');
    } catch (e) {
      HR.S.lang = keepLang;
      HR.fail(e);
    } finally {
      HR.S.lang = keepLang;
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  const loc = () => ({ ar: 'ar-SA-u-ca-gregory-nu-latn', ja: 'ja-JP' }[lang()] || 'en-GB');
  function fmtAt(at) {
    if (!at) return t('bk_never');
    const d = new Date(at);
    const n = Math.floor((Date.now() - d.getTime()) / 864e5);
    const ago = n <= 0 ? t('bk_today') : t('bk_days_ago', { n });
    const ds = d.toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' });
    const ts = d.toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
    return `${ds} . ${ts} (${ago})`;
  }
  function lastText() { return fmtAt(HR.S && HR.S.cfg && HR.S.cfg.last_backup_at); }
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
      body.innerHTML = `<div class="alert info">${HR.ic('info')}<div>${esc(t('bk_intro'))}<br><b>${esc(t('bk_last'))}: ${esc(lastText())}</b> . ${esc(t('bk_reminder_on'))}</div></div><div style="margin-top:14px"><button class="btn primary" data-pick>${HR.ic('download')}${esc(t('bk_pick_t'))}</button></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:16px">
        ${card('shield', ['#FDECEF', '#C8102E'], t('bk_full'), t('bk_full_d'), `<button class="btn primary" data-bk="xlsx">${HR.ic('download')}${esc(t('bk_excel'))}</button>`)}
        ${card('download', ['#EEF2FF', '#4F46E5'], t('bk_csv'), t('bk_csv_d'), `<button class="btn" data-bk="csv">${HR.ic('download')}${esc(t('bk_csv'))}</button>`)}
        ${card('folder', ['#ECFDF5', '#047857'], t('bk_files'), t('bk_files_d'), `<button class="btn" data-bk="files">${HR.ic('download')}${esc(t('bk_files'))}</button>`)}
        ${card('chart', ['#F3EEFF', '#7A5AF8'], t('bk_reports'), t('bk_reports_d'), `<button class="btn" data-bk="pdf">${HR.ic('printer')}${esc(t('bk_pdf'))}</button><button class="btn" data-bk="pptx">${HR.ic('file')}${esc(t('bk_pptx'))}</button>`)}
        </div>
        <div class="card" style="margin-top:16px"><div class="card-h"><h3>${esc(t('bk_log'))}</h3></div><div class="card-b" style="padding:0"><table class="t"><thead><tr><th>${esc(t('bk_type'))}</th><th>${esc(t('bk_when'))}</th><th>${esc(t('bk_who'))}</th></tr></thead><tbody>
        ${[['xlsx', t('bk_excel')], ['csv', t('bk_csv')], ['files', t('bk_files')], ['pdf', t('bk_pdf')], ['pptx', t('bk_pptx')]].map(([k, l]) => { const r = ((HR.S && HR.S.cfg && HR.S.cfg.last_backup_log) || {})[k] || (k === 'xlsx' && HR.S && HR.S.cfg && HR.S.cfg.last_backup_at ? { at: HR.S.cfg.last_backup_at } : null); return `<tr><td data-label="${esc(t('bk_type'))}"><b>${esc(l)}</b></td><td data-label="${esc(t('bk_when'))}">${esc(r ? fmtAt(r.at) : t('bk_never'))}</td><td data-label="${esc(t('bk_who'))}">${esc((r && r.by) || '-')}</td></tr>`; }).join('')}
        </tbody></table></div></div>`;
      body.querySelector('[data-pick]').onclick = () => HR.backup.pick();
      body.querySelectorAll('[data-bk]').forEach((b) => (b.onclick = () => HR.backup.pick(b.dataset.bk)));
    },
    pick(only) {
      const opts = [['xlsx', t('bk_excel'), !only || only === 'xlsx'], ['csv', t('bk_csv'), only === 'csv'], ['files', t('bk_files'), only === 'files'], ['pdf', t('bk_pdf'), only === 'pdf'], ['pptx', t('bk_pptx'), only === 'pptx']];
      const langs = [['en', 'English'], ['ar', 'عربي'], ['ja', '日本語']];
      const m = HR.modal({
        title: esc(t('bk_pick_t')),
        size: 'narrow',
        body: `<p class="muted" style="margin:0 0 12px">${esc(t('bk_pick_d'))}</p><div style="display:grid;gap:10px">${opts.map(([k, l, on]) => `<label class="check" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px"><input type="checkbox" data-pk="${k}" ${on ? 'checked' : ''}> <b>${esc(l)}</b></label>`).join('')}</div>
          <p style="margin:18px 0 8px;font-weight:700">${esc(t('bk_lang'))}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${langs.map(([k, l]) => `<label class="check" style="padding:9px 14px;border:1px solid #E5E7EB;border-radius:10px"><input type="radio" name="bklang" value="${k}" ${k === 'en' ? 'checked' : ''}> <b>${l}</b></label>`).join('')}</div>`,
        foot: `<button class="btn" data-n>${esc(t('bk_later'))}</button><button class="btn primary" data-y>${HR.ic('download')}${esc(t('bk_dl'))}</button>`
      });
      m.el.querySelector('[data-n]').onclick = () => m.close();
      m.el.querySelector('[data-y]').onclick = async (e) => {
        const ks = [...m.el.querySelectorAll('[data-pk]:checked')].map((x) => x.dataset.pk);
        if (!ks.length) return HR.toast(t('bk_pick_none'), 'warn');
        const b = e.currentTarget;
        const lg = (m.el.querySelector('[name="bklang"]:checked') || {}).value || 'en';
        for (const k of ks) await run(k, b, lg);
        m.close();
        const v = document.querySelector('#stabs button[data-t="backup"]');
        if (v) v.click();
      };
    },
    side() {
      const role = HR.S && HR.S.role;
      if (role !== 'admin' && role !== 'hr') return;
      const foot = document.querySelector('.side-foot');
      if (!foot) return;
      let el = document.getElementById('bkside');
      if (!el) { el = document.createElement('a'); el.id = 'bkside'; el.href = '#/settings'; foot.parentNode.insertBefore(el, foot); }
      const due = isDue();
      el.style.cssText = `display:flex;gap:9px;align-items:flex-start;margin:8px 14px 6px;padding:10px 12px;border-radius:12px;text-decoration:none;font-size:12px;line-height:1.5;border:1px solid ${due ? '#F5C2CB' : '#D6EBDD'};background:${due ? '#FDECEF' : '#EEF8F1'};color:${due ? '#9F1239' : '#166534'}`;
      el.innerHTML = `<span style="width:16px;height:16px;flex:none;margin-top:1px">${HR.ic('shield')}</span><span><b>${esc(due ? t('bk_due_side') : t('bk_side'))}</b><br>${esc(lastText())}</span>`;
      el.onclick = () => setTimeout(() => { const b = document.querySelector('#stabs button[data-t="backup"]'); if (b) b.click(); }, 350);
    },
    check() {
      const role = HR.S && HR.S.role;
      if (role !== 'admin' && role !== 'hr') return;
      HR.backup.side();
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
      bar.querySelector('[data-now]').onclick = () => HR.backup.pick();
      bar.querySelector('[data-later]').onclick = () => { sessionStorage.setItem('hr_bk_later', '1'); bar.remove(); };
    }
  };
})();
