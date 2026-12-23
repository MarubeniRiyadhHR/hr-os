(function () {
  'use strict';
  const HR = window.HR, S = HR.S, t = HR.t, esc = HR.esc, $ = HR.$, $$ = HR.$$, ic = HR.ic, q = HR.q;

  // ---------------------------------------------------------------- i18n
  const L = window.HR_I18N = window.HR_I18N || {};
  Object.assign(L.en = L.en || {}, {
    print_form: 'Form (print / PDF)', nav_overtime: 'Overtime', mod_overtime: 'Drivers, chef and reception log their overtime from the phone. Monthly summary with rates.',
    ot_add_ot: 'Add overtime', ot_am: 'Yellow = morning trip (starts before 12:00 noon)', ot_pm: 'Blue = evening trip (starts from 12:00 noon)', ot_lg_dup: 'Red = duplicate entry, not counted twice', ot_legend: 'Color key', ot_add_hint: 'For office employees whose overtime the General Manager approved by email. Add it here and attach the approval email if you have it. It is saved and counted in the summary with everyone else.', ot_pick: 'Choose the name', ot_add_ph: 'Example: approved by GM email, 21 Dec', ot_att: 'Approval email / attachment', ot_att_big: 'The file is larger than 10 MB.', ot_by_hr: 'Added by HR', ot_summary: 'Monthly summary', ot_records: 'All records', ot_settings: 'Overtime settings', ot_set_hint: 'These settings are for overtime only: staff passwords, each person\'s working hours, overtime rates, destinations and passengers. The rest of the system settings are under System settings in the side menu.', ot_link: 'Overtime link', ot_link_hint: 'Send this link on WhatsApp to the drivers, the chef and reception. They open it on the phone, sign in with their name and password and log their overtime. Tip: they can add it to the home screen.',
    ot_export: 'Export to Excel', ot_k_drivers: 'Staff with entries', ot_k_trips: 'Trips', ot_k_worked: 'Hours worked', ot_k_ot: 'Overtime hours', ot_k_pay: 'Payable hours',
    ot_driver: 'Name', ot_days: 'Days', ot_trips: 'Trips', ot_worked: 'Worked', ot_total: 'Total OT', ot_pay: 'Payable hours', ot_date: 'Date', ot_start: 'Start', ot_end: 'End',
    ot_dur: 'Duration', ot_route: 'Destination', ot_pass: 'Passengers', ot_comment: 'Comment', ot_edited: 'Edited by staff', ot_weekend: 'Weekend', ot_all_drivers: 'All staff',
    ot_none: 'No entries for this month yet.', ot_details: 'Details', ot_del_q: 'Delete this trip?', ot_sum_row: 'Total',
    ot_s_hours: 'Regular working hours (Sun to Thu)', ot_s_hours_n: 'Time outside these hours counts as overtime. Friday and Saturday count fully as overtime.', ot_from: 'From', ot_to: 'To',
    ot_s_rates: 'Overtime rates', ot_s_low: 'Working days ×', ot_s_high: 'Weekend and night hours ×', ot_s_night: 'Night hours on working days', ot_s_rates_n: 'Payable hours = overtime hours × rate. On working days the night hours use the higher rate.',
    ot_s_edit: 'Staff can edit their entries for (days)', ot_role: 'Role', ot_r_driver: 'Driver', ot_r_chef: 'Chef', ot_r_reception: 'Reception', ot_hours: 'Working hours', ot_hours_n: 'Empty = regular hours', ot_s_drivers: 'Staff (drivers, chef, reception)', ot_s_routes: 'Destinations', ot_s_pass: 'Passengers', ot_new_name: 'New name', ot_name_en: 'Name in English', ot_name_ar: 'Name in Arabic', ot_add: 'Add', ot_save: 'Save settings',
    ot_rule: 'Working days: overtime ×{lo}, night hours ({ns} to {ne}) ×{hi}. Weekend: ×{hi}.', ot_h: 'h',
    ot_p_cycle: 'Pay cycle', ot_p_week: 'Week', ot_p_custom: 'From - To', ot_week_of: 'Week of', ot_print: 'Print', ot_pdf: 'Download PDF', ot_dup: 'Duplicate', ot_dups: '{n} duplicate(s)',
    ot_dup_note: 'Rows marked Duplicate are exact copies of an earlier entry (same person, day, times and destination). They are not counted twice in the hours.',
    ot_s_cycle: 'Pay cycle starts on day', ot_s_cycle_n: 'Example: 16 means from the 16th of each month to the 15th of the next.', ot_report: 'Overtime Report', ot_period: 'Period', ot_generated: 'Generated', ot_k_dups: 'Duplicates',
    ql_ex: 'Executive summary (live) for the General Manager', ql_ex_d: 'Opens the live summary with no sign in. Share it only with management. You can change it from Settings.', ql_msg_ex: 'Hello, this is the live executive summary of the Riyadh Branch: {link}', ql_email: 'Copy for email', ql_email_ok: 'Copied as a named link. Paste it in the email.', ql_name_req: 'Leave & Business Trip Requests', ql_name_ot: 'Overtime Record', ql_name_ex: 'Executive Summary (Live)', ql_btn: 'Links', ql_title: 'Links to share', ql_hint: 'Copy a link and send it on WhatsApp or email.', ql_req: 'Employees: leave, business trip and carry-over requests', ql_req_d: 'Employees pick their name and submit a leave, business trip or carry-over request. No account needed.',
    ql_ot: 'Overtime: drivers, chef and reception', ql_ot_d: 'They sign in with their name and password and log their overtime.', ql_copy: 'Copy link', ql_open: 'Open', ql_wa: 'Copy WhatsApp message',
    ql_msg_req: 'Hello, this is the link for leave, business trip and carry-over requests: {link}', ql_msg_ot: 'Hello, this is the overtime record link: {link}\nSign in with your name and your password.',
    ot_other: 'Other', ot_acc: 'Sign-in', ot_acc_n: 'Each person signs in with his name and a password. Create a temporary password, send it to him, and he chooses his own on first sign in.',
    ot_st_none: 'No password', ot_st_wait: 'Waiting for first sign in', ot_st_on: 'Active', ot_st_lock: 'Locked for 15 min', ot_last: 'Last sign in', ot_dev: '{n} device(s)',
    ot_mk: 'Create password', ot_reset: 'Reset password', ot_kick: 'Sign out all devices', ot_kick_q: 'Sign {name} out of all phones?', ot_reset_q: 'Create a new temporary password for {name}? His old password and phones will stop working.',
    ot_tmp_t: 'Temporary password for {name}', ot_tmp_n: 'Send this to him. He uses it once, then chooses his own password. It is shown only now.', ot_copy_msg: 'Copy WhatsApp message',
    ot_msg: 'Hello {name}, this is your overtime record link: {link}\nYour name: {name}\nTemporary password: {pw}\nOn first sign in you will choose your own password.'
  });
  Object.assign(L.ar = L.ar || {}, {
    print_form: 'النموذج (طباعة / PDF)', nav_overtime: 'العمل الإضافي', mod_overtime: 'السواقين والطباخ والاستقبال يسجلون العمل الإضافي من الجوال، مع ملخص شهري بالمعاملات.',
    ot_add_ot: 'إضافة عمل إضافي', ot_am: 'الأصفر = مشوار صباحي (يبدأ قبل 12 الظهر)', ot_pm: 'الأزرق = مشوار مسائي (يبدأ من 12 الظهر وبعد)', ot_lg_dup: 'الأحمر = إدخال مكرر، ما ينحسب مرتين', ot_legend: 'دليل الألوان', ot_add_hint: 'للموظفين المكتبيين اللي وافق المدير العام على عملهم الإضافي بالإيميل. أضيفيه هنا وارفقي إيميل الموافقة إذا عندك. ينحفظ وينحسب بالملخص مع الكل.', ot_pick: 'اختر الاسم', ot_add_ph: 'مثال: موافقة المدير العام بالإيميل 21 ديسمبر', ot_att: 'إيميل الموافقة / مرفق', ot_att_big: 'حجم الملف أكبر من 10 ميجا.', ot_by_hr: 'مضاف من الموارد البشرية', ot_summary: 'الملخص الشهري', ot_records: 'كل السجلات', ot_settings: 'إعدادات العمل الإضافي', ot_set_hint: 'هذي الإعدادات خاصة بالعمل الإضافي بس: كلمات مرور السواقين والطباخ والاستقبال، ساعات دوام كل موظف، معاملات الحساب، الوجهات والركاب. باقي إعدادات النظام موجودة في (إعدادات النظام) بالقائمة الجانبية.', ot_link: 'رابط العمل الإضافي', ot_link_hint: 'أرسل هذا الرابط بالواتساب للسواقين والطباخ والاستقبال. يفتحونه من الجوال ويدخلون بأسماءهم وكلمة المرور ويسجلون العمل الإضافي. ويقدرون يضيفونه للشاشة الرئيسية.',
    ot_export: 'تصدير Excel', ot_k_drivers: 'موظفين سجلوا', ot_k_trips: 'المشاوير', ot_k_worked: 'ساعات العمل', ot_k_ot: 'ساعات الإضافي', ot_k_pay: 'الساعات المستحقة',
    ot_driver: 'الاسم', ot_days: 'الأيام', ot_trips: 'المشاوير', ot_worked: 'ساعات العمل', ot_total: 'إجمالي الإضافي', ot_pay: 'الساعات المستحقة', ot_date: 'التاريخ', ot_start: 'البداية', ot_end: 'النهاية',
    ot_dur: 'المدة', ot_route: 'الوجهة', ot_pass: 'الركاب', ot_comment: 'ملاحظة', ot_edited: 'معدّل من صاحبه', ot_weekend: 'ويكند', ot_all_drivers: 'الكل',
    ot_none: 'ما فيه سجلات لهذا الشهر.', ot_details: 'التفاصيل', ot_del_q: 'تحذف هذا المشوار؟', ot_sum_row: 'المجموع',
    ot_s_hours: 'ساعات الدوام الرسمي (الأحد إلى الخميس)', ot_s_hours_n: 'أي وقت برا هذي الساعات ينحسب إضافي. الجمعة والسبت تنحسب كلها إضافي.', ot_from: 'من', ot_to: 'إلى',
    ot_s_rates: 'معاملات الإضافي', ot_s_low: 'أيام العمل ×', ot_s_high: 'الويكند والساعات الليلية ×', ot_s_night: 'الساعات الليلية في أيام العمل', ot_s_rates_n: 'الساعات المستحقة = ساعات الإضافي × المعامل. في أيام العمل الساعات الليلية تنحسب بالمعامل الأعلى.',
    ot_s_edit: 'يقدرون يعدلون إدخالاتهم خلال (أيام)', ot_role: 'الوظيفة', ot_r_driver: 'سائق', ot_r_chef: 'طباخ', ot_r_reception: 'استقبال', ot_hours: 'ساعات الدوام', ot_hours_n: 'فاضي = الدوام الرسمي', ot_s_drivers: 'الموظفين (سواقين، طباخ، استقبال)', ot_s_routes: 'الوجهات', ot_s_pass: 'الركاب', ot_new_name: 'اسم جديد', ot_name_en: 'الاسم بالإنجليزي', ot_name_ar: 'الاسم بالعربي', ot_add: 'إضافة', ot_save: 'حفظ الإعدادات',
    ot_rule: 'أيام العمل: الإضافي ×{lo}، والساعات الليلية ({ns} إلى {ne}) ×{hi}. الويكند: ×{hi}.', ot_h: 'س',
    ot_p_cycle: 'دورة الرواتب', ot_p_week: 'أسبوع', ot_p_custom: 'من - إلى', ot_week_of: 'أسبوع يوم', ot_print: 'طباعة', ot_pdf: 'تحميل PDF', ot_dup: 'مكرر', ot_dups: '{n} مكرر',
    ot_dup_note: 'السطور اللي عليها "مكرر" نسخة مطابقة لإدخال سابق (نفس الشخص واليوم والأوقات والوجهة). وما تنحسب ساعاتها مرتين.',
    ot_s_cycle: 'دورة الرواتب تبدأ يوم', ot_s_cycle_n: 'مثال: 16 يعني من يوم 16 في كل شهر إلى يوم 15 من الشهر اللي بعده.', ot_report: 'تقرير العمل الإضافي', ot_period: 'الفترة', ot_generated: 'تاريخ الإصدار', ot_k_dups: 'مكرر',
    ql_ex: 'الملخص التنفيذي اللايف للمدير العام', ql_ex_d: 'يفتح الملخص مباشرة بدون تسجيل دخول. شاركيه مع الإدارة فقط، وتقدرين تغيرينه من الإعدادات.', ql_msg_ex: 'السلام عليكم، هذا رابط الملخص التنفيذي المباشر لفرع الرياض: {link}', ql_email: 'نسخ للإيميل', ql_email_ok: 'تم النسخ كرابط باسمه، الصقيه في الإيميل.', ql_name_req: 'طلبات الإجازة والانتداب', ql_name_ot: 'سجل العمل الإضافي', ql_name_ex: 'الملخص التنفيذي المباشر', ql_btn: 'الروابط', ql_title: 'روابط للمشاركة', ql_hint: 'انسخ الرابط وأرسله بالواتساب أو الإيميل.', ql_req: 'الموظفين: طلبات الإجازة والانتداب والترحيل', ql_req_d: 'الموظف يختار اسمه ويقدم طلب إجازة أو انتداب أو ترحيل إجازة، بدون حساب.',
    ql_ot: 'العمل الإضافي: السواقين والطباخ والاستقبال', ql_ot_d: 'يدخلون بأسماءهم وكلمة المرور ويسجلون العمل الإضافي.', ql_copy: 'نسخ الرابط', ql_open: 'فتح', ql_wa: 'نسخ رسالة الواتساب',
    ql_msg_req: 'هلا، هذا رابط طلبات الإجازة والانتداب وترحيل الإجازة: {link}', ql_msg_ot: 'هلا، هذا رابط سجل العمل الإضافي: {link}\nادخل باسمك وكلمة المرور حقتك.',
    ot_other: 'أخرى', ot_acc: 'الدخول وكلمات المرور', ot_acc_n: 'كل واحد يدخل باسمه وكلمة مرور. سوّي له كلمة مرور مؤقتة وأرسلها له، وأول ما يدخل يختار كلمة المرور حقته.',
    ot_st_none: 'ما عنده كلمة مرور', ot_st_wait: 'بانتظار أول دخول', ot_st_on: 'مفعّل', ot_st_lock: 'مقفل 15 دقيقة', ot_last: 'آخر دخول', ot_dev: '{n} جهاز',
    ot_mk: 'إنشاء كلمة مرور', ot_reset: 'إعادة تعيين', ot_kick: 'تسجيل خروج من كل الأجهزة', ot_kick_q: 'تسجل خروج {name} من كل الجوالات؟', ot_reset_q: 'تسوي كلمة مرور مؤقتة جديدة لـ {name}؟ كلمة المرور القديمة والجوالات اللي داخل منها بتوقف.',
    ot_tmp_t: 'كلمة المرور المؤقتة لـ {name}', ot_tmp_n: 'أرسلها له. يستخدمها مرة وحدة وبعدها يختار كلمة المرور حقته. ما تطلع إلا الحين.', ot_copy_msg: 'نسخ رسالة الواتساب',
    ot_msg: 'هلا {name}، هذا رابط سجل العمل الإضافي: {link}\nاسمك: {name}\nكلمة المرور المؤقتة: {pw}\nأول ما تدخل بتختار كلمة المرور حقتك.'
  });
  Object.assign(L.ja = L.ja || {}, {
    print_form: '申請書（印刷 / PDF）', nav_overtime: '残業', mod_overtime: 'スタッフがスマホで運転を記録。割増率付きの月次残業集計。',
    ot_add_ot: '残業を追加', ot_am: '黄色 = 午前の運転（正午前に開始）', ot_pm: '青 = 午後・夜の運転（正午以降に開始）', ot_lg_dup: '赤 = 重複入力（二重に計算されません）', ot_legend: '色の凡例', ot_add_hint: 'GMがメールで承認した事務職員の残業用です。ここで追加し、承認メールがあれば添付してください。保存され、集計に含まれます。', ot_pick: '名前を選択', ot_add_ph: '例：GMメール承認 12/21', ot_att: '承認メール・添付', ot_att_big: 'ファイルが10MBを超えています。', ot_by_hr: '人事が追加', ot_summary: '月次集計', ot_records: '全記録', ot_settings: '残業の設定', ot_set_hint: 'ここは残業専用の設定です。スタッフのパスワード、各自の勤務時間、割増率、行き先、同乗者。その他の設定はサイドメニューの「システム設定」にあります。', ot_link: '残業記録リンク', ot_link_hint: 'このリンクをWhatsAppでスタッフに送ってください。スマホで開き、名前を選んで運転を記録します。アカウントは不要です。ホーム画面に追加できます。',
    ot_export: 'Excelに出力', ot_k_drivers: '記録のあるスタッフ', ot_k_trips: '運転数', ot_k_worked: '勤務時間', ot_k_ot: '残業時間', ot_k_pay: '支給対象時間',
    ot_driver: '名前', ot_days: '日数', ot_trips: '運転数', ot_worked: '勤務時間', ot_total: '残業合計', ot_pay: '支給対象時間', ot_date: '日付', ot_start: '開始', ot_end: '終了',
    ot_dur: '時間', ot_route: '行き先', ot_pass: '同乗者', ot_comment: 'コメント', ot_edited: 'スタッフが編集', ot_weekend: '週末', ot_all_drivers: '全員',
    ot_none: '今月の記録はまだありません。', ot_details: '詳細', ot_del_q: 'この運転を削除しますか？', ot_sum_row: '合計',
    ot_s_hours: '所定勤務時間（日〜木）', ot_s_hours_n: 'この時間外は残業になります。金曜・土曜はすべて残業です。', ot_from: '開始', ot_to: '終了',
    ot_s_rates: '割増率', ot_s_low: '平日 ×', ot_s_high: '週末・深夜 ×', ot_s_night: '平日の深夜時間帯', ot_s_rates_n: '支給対象時間 = 残業時間 × 割増率。平日の深夜時間帯は高い方の率です。',
    ot_s_edit: 'ドライバーが編集できる日数', ot_role: '役割', ot_r_driver: 'ドライバー', ot_r_chef: '料理人', ot_r_reception: '受付', ot_hours: '勤務時間', ot_hours_n: '空欄 = 所定時間', ot_s_drivers: 'スタッフ（ドライバー・料理人・受付）', ot_s_routes: '行き先', ot_s_pass: '同乗者', ot_new_name: '新しい名前', ot_name_en: '英語名', ot_name_ar: 'アラビア語名', ot_add: '追加', ot_save: '設定を保存',
    ot_rule: '平日：残業 ×{lo}、深夜（{ns}〜{ne}）×{hi}。週末：×{hi}。', ot_h: '時間',
    ot_p_cycle: '給与期間', ot_p_week: '週', ot_p_custom: '期間指定', ot_week_of: '週（日付）', ot_print: '印刷', ot_pdf: 'PDFをダウンロード', ot_dup: '重複', ot_dups: '重複{n}件',
    ot_dup_note: '「重複」は以前の記録と完全に同じ内容（同じスタッフ・日付・時刻・行き先）です。時間は二重に計算されません。',
    ot_s_cycle: '給与期間の開始日', ot_s_cycle_n: '例：16は毎月16日から翌月15日まで。', ot_report: '残業レポート', ot_period: '期間', ot_generated: '作成日', ot_k_dups: '重複',
    ql_ex: 'GM向けエグゼクティブサマリー（ライブ）', ql_ex_d: 'サインインなしでライブ集計を開きます。経営陣とのみ共有してください。設定から変更できます。', ql_msg_ex: 'リヤド支店のライブ・エグゼクティブサマリーのリンクです：{link}', ql_email: 'メール用にコピー', ql_email_ok: '名前付きリンクとしてコピーしました。メールに貼り付けてください。', ql_name_req: '休暇・出張申請', ql_name_ot: '残業記録', ql_name_ex: 'エグゼクティブサマリー（ライブ）', ql_btn: 'リンク', ql_title: '共有用リンク', ql_hint: 'リンクをコピーしてWhatsAppやメールで送ってください。', ql_req: '社員：休暇・出張・繰越の申請', ql_req_d: '社員が名前を選んで休暇・出張・繰越を申請します。アカウント不要。',
    ql_ot: '残業記録：スタッフ・料理人・受付', ql_ot_d: 'スタッフが名前とパスワードでサインインして運転を記録します。', ql_copy: 'リンクをコピー', ql_open: '開く', ql_wa: 'WhatsAppメッセージをコピー',
    ql_msg_req: '休暇・出張・繰越の申請リンクです：{link}', ql_msg_ot: '残業記録のリンクです：{link}\n名前とパスワードでサインインしてください。',
    ot_other: 'その他', ot_acc: 'サインイン', ot_acc_n: '各スタッフは名前とパスワードでサインインします。仮パスワードを作成して送ると、初回サインイン時に本人が自分のパスワードを決めます。',
    ot_st_none: 'パスワード未設定', ot_st_wait: '初回サインイン待ち', ot_st_on: '有効', ot_st_lock: '15分ロック中', ot_last: '最終サインイン', ot_dev: '{n}台',
    ot_mk: 'パスワード作成', ot_reset: 'リセット', ot_kick: '全端末からサインアウト', ot_kick_q: '{name}さんを全端末からサインアウトしますか？', ot_reset_q: '{name}さんの仮パスワードを新しく作成しますか？以前のパスワードと端末は使えなくなります。',
    ot_tmp_t: '{name}さんの仮パスワード', ot_tmp_n: 'スタッフに送ってください。一度だけ使い、その後本人がパスワードを決めます。表示は今だけです。', ot_copy_msg: 'WhatsAppメッセージをコピー',
    ot_msg: '{name}さん、残業記録のリンクです：{link}\n名前：{name}\n仮パスワード：{pw}\n初回サインイン時に自分のパスワードを決めてください。'
  });

  // ---------------------------------------------------------------- settings + calc
  const DEF = {
    regStart: '07:40', regEnd: '17:30', rateLow: 1.5, rateHigh: 2, nightStart: '00:00', nightEnd: '06:00', weekend: [5, 6], editDays: 7, cycleStart: 16, staff: { MAURICIO: { role: 'chef', regStart: '08:00', regEnd: '17:00' }, ANAMUL: { role: 'reception' } },
    drivers: ['ADNAN', 'MITHAQ', 'RASHEED', 'ANAMUL', 'MAURICIO'],
    routes: [{ en: 'Office', ar: 'المكتب' }, { en: 'GM KAFD', ar: 'كافد' }, { en: 'Nakhla', ar: 'النخلة' }, { en: 'Bank', ar: 'البنك' }, { en: 'Airport', ar: 'المطار' }, { en: 'Mauri', ar: 'موري الطباخ' }, { en: 'Hotel', ar: 'الفندق' }, { en: 'Shopping', ar: 'تسوق' }],
    passengers: ['Toyoda-san', 'Mizunoya-san', 'Anamul-san', 'A.Razzak-san', 'Alsalem-san', 'Lama-san', 'Khadijah-san', 'Yasser-san', 'Jehad-san', 'Kita-san']
  };
  const cfg = () => Object.assign({}, DEF, S.cfg.overtime || {});
  const mins = (s) => { if (!s) return null; const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
  const span = (a, b) => { const x = mins(a), y0 = mins(b); if (x == null || y0 == null) return null; let y = y0; if (y <= x) y += 1440; return [x, y]; };
  const isWk = (d) => cfg().weekend.includes(HR.parse(d).getDay());
  const dec = (m) => Math.round((m / 60) * 100) / 100;
  const fmtH = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}:${HR.pad(r)}` : `0:${HR.pad(r)}`; };
  const routeLabel = (en) => { const r = cfg().routes.find((x) => x.en === en); return r ? (S.lang === 'ar' ? r.ar || r.en : r.en) : String(en).startsWith('Other: ') ? `${t('ot_other')}: ${String(en).slice(7)}` : en; };

  // one driver, one day: merge overlapping trips, gaps between trips do not count
  HR.otDay = (date, rows) => {
    const c = cfg();
    const iv = rows.map((r) => span(r.start_time, r.end_time)).filter(Boolean).sort((a, b) => a[0] - b[0]);
    const mg = [];
    iv.forEach((x) => { const l = mg[mg.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else mg.push([...x]); });
    const worked = mg.reduce((s, x) => s + x[1] - x[0], 0);
    const ov = (x, y) => mg.reduce((s, [a, b]) => s + Math.max(0, Math.min(b, y) - Math.max(a, x)), 0);
    const lo = +c.rateLow || 1.5, hi = +c.rateHigh || 2;
    if (isWk(date)) return { worked, ot: worked, otLo: 0, otHi: worked, pay: worked * hi, wk: true };
    const sf = ((c.staff || {})[rows[0] && rows[0].driver] || {});
    const ot = worked - ov(mins(sf.regStart || c.regStart), mins(sf.regEnd || c.regEnd));
    let ns = mins(c.nightStart), ne = mins(c.nightEnd);
    if (ne <= ns) ne += 1440;
    const night = Math.min(ot, ov(ns, ne) + ov(ns + 1440, ne + 1440));
    return { worked, ot, otLo: ot - night, otHi: night, pay: (ot - night) * lo + night * hi, wk: false };
  };
  const summarize = (rows) => {
    const by = {};
    rows.forEach((r) => { by[r.driver] = by[r.driver] || {}; (by[r.driver][r.work_date] = by[r.driver][r.work_date] || []).push(r); });
    return Object.keys(by).sort().map((d) => {
      const a = { worked: 0, ot: 0, otLo: 0, otHi: 0, pay: 0 }, dayList = [];
      let trips = 0;
      Object.keys(by[d]).sort().forEach((date) => {
        const c = HR.otDay(date, by[d][date]);
        Object.keys(a).forEach((k) => (a[k] += c[k]));
        trips += by[d][date].length;
        dayList.push({ date, rows: by[d][date].sort((x, y) => (x.start_time < y.start_time ? -1 : 1)), ...c });
      });
      return { driver: d, days: dayList.length, trips, ...a, dayList };
    });
  };
  const monthRange = (ym) => { const [y, m] = ym.split('-').map(Number); return [`${ym}-01`, HR.iso(new Date(y, m, 0))]; };
  HR.otLink = () => location.href.split('#')[0].replace(/[^/]*$/, '') + 'overtime.html';

  // ---------------------------------------------------------------- view
  // pay cycle: from day N of a month to day N-1 of the next month
  HR.otCycle = (ds) => {
    const n = Math.min(28, Math.max(1, +cfg().cycleStart || 16));
    const d = HR.parse(ds || HR.today());
    const st = d.getDate() >= n ? new Date(d.getFullYear(), d.getMonth(), n) : new Date(d.getFullYear(), d.getMonth() - 1, n);
    return { start: HR.iso(st), end: HR.iso(new Date(st.getFullYear(), st.getMonth() + 1, n - 1)) };
  };
  // exact duplicates: same driver, day, start, end and destination. The first one is the original.
  HR.otDupes = (rows) => {
    const seen = {}, dup = new Set();
    [...rows].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).forEach((r) => {
      const k = [r.driver, r.work_date, HR.time(r.start_time), HR.time(r.end_time), r.route].join('|');
      if (seen[k]) dup.add(r.id); else seen[k] = 1;
    });
    return dup;
  };
  const rangeLabel = (a, b) => `${HR.fmtDate(a, { day: 'numeric', month: 'short' })} - ${HR.fmtDate(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;

  // ---------------------------------------------------------------- quick links (top bar, HR only)
  HR.openLinks = () => {
    const base = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
    const items = [
      { k: 'req', icon: 'calendar', link: base + 'request.html' },
      ...(HR.modOn('overtime') ? [{ k: 'ot', icon: 'clock', link: base + 'overtime.html' }] : []),
      ...(S.cfg && S.cfg.exec_link_key ? [{ k: 'ex', icon: 'chart', link: base + 'exec.html?k=' + S.cfg.exec_link_key }] : [])
    ];
    const m = HR.modal({
      title: t('ql_title'),
      body: `<p class="muted" style="margin-top:0">${t('ql_hint')}</p>${items.map((x) => `<div class="card" style="margin-bottom:12px;box-shadow:none"><div class="card-b">
        <div class="flex" style="align-items:flex-start;flex-wrap:nowrap;gap:12px"><div class="kpi red" style="padding:0;flex:none;overflow:visible"><div class="ic" style="position:static">${ic(x.icon)}</div></div>
        <div style="min-width:0;flex:1"><b style="display:block;line-height:1.45">${t('ql_' + x.k)}</b><span class="small muted" style="line-height:1.5">${t('ql_' + x.k + '_d')}</span></div></div>
        <input class="input mt" value="${esc(x.link)}" readonly dir="ltr" style="margin-top:12px" data-sel>
        <div class="flex" style="margin-top:10px"><button class="btn sm primary" data-cp="${esc(x.link)}">${ic('link')}${t('ql_copy')}</button><button class="btn sm" data-wa="${x.k}" data-l="${esc(x.link)}">${ic('chat')}${t('ql_wa')}</button><button class="btn sm" data-em="${x.k}" data-l="${esc(x.link)}">${ic('mail')}${t('ql_email')}</button><a class="btn sm ghost" style="text-decoration:none" href="${esc(x.link)}" target="_blank" rel="noopener">${ic('eye')}${t('ql_open')}</a></div>
      </div></div>`).join('')}`,
      foot: `<button class="btn" data-n>${t('close')}</button>`
    });
    $('[data-n]', m.el).onclick = m.close;
    const copy = async (txt) => { try { await navigator.clipboard.writeText(txt); HR.toast(t('copied'), 'ok'); } catch (e) { /* ignore */ } };
    $$('[data-sel]', m.el).forEach((i) => (i.onclick = () => i.select()));
    $$('[data-cp]', m.el).forEach((b) => (b.onclick = () => copy(b.dataset.cp)));
    $$('[data-wa]', m.el).forEach((b) => (b.onclick = () => copy(t('ql_msg_' + b.dataset.wa, { link: b.dataset.l }))));
    // email: copy the link as a named link, so it pastes in Outlook / Gmail as the title, not the long address
    $$('[data-em]', m.el).forEach((b) => (b.onclick = async () => {
      const name = t('ql_name_' + b.dataset.em), href = b.dataset.l;
      const html = `<a href="${esc(href)}" style="color:#C8102E;font-weight:bold">${esc(name)}</a>`;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([name + ': ' + href], { type: 'text/plain' }) })]);
        HR.toast(t('ql_email_ok'), 'ok');
      } catch (e) { copy(href); }
    }));
  };
  const mountLinks = () => {
    const bell = document.getElementById('bell');
    if (!bell || document.getElementById('qlinks') || !HR.can || !HR.can.hr()) return;
    const b = document.createElement('button');
    b.id = 'qlinks';
    b.className = 'btn sm';
    b.title = t('ql_title');
    b.innerHTML = `${ic('link')}<span>${esc(t('ql_btn'))}</span>`;
    b.onclick = (e) => { e.stopPropagation(); HR.openLinks(); };
    bell.parentNode.insertBefore(b, bell);
    if (!document.getElementById('qlstyle')) { const st = document.createElement('style'); st.id = 'qlstyle'; st.textContent = '@media(max-width:700px){#qlinks span{display:none}#qlinks{padding:5px 8px}}'; document.head.appendChild(st); }
  };
  new MutationObserver(mountLinks).observe(document.documentElement, { childList: true, subtree: true });

  // ---------------------------------------------------------------- view
  HR.views.overtime = async (v) => {
    let mode = 'cycle', cyc = HR.otCycle(), wkDay = HR.today(), cFrom = cyc.start, cTo = cyc.end;
    let tab = (S.sameTab && S.otTab) || 'summary', rows = [], drvF = '', dup = new Set();
    const period = () => {
      if (mode === 'cycle') return [cyc.start, cyc.end];
      if (mode === 'week') { const d = HR.parse(wkDay); const s0 = HR.addDays(wkDay, -d.getDay()); return [s0, HR.addDays(s0, 6)]; }
      return cFrom <= cTo ? [cFrom, cTo] : [cTo, cFrom];
    };
    v.innerHTML = `
      <div class="ptabs" id="otabs">${['summary', 'records', 'settings'].map((k) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t('ot_' + k)}</button>`).join('')}</div>
      <div id="otools">
        <div class="filters">
          <div class="r-seg" id="pmode" style="flex:none">${['cycle', 'week', 'custom'].map((k) => `<button type="button" data-m="${k}" class="${k === mode ? 'on' : ''}" style="padding:7px 12px">${t('ot_p_' + k)}</button>`).join('')}</div>
          <div id="pctl" class="flex"></div>
          <select class="select input" id="odrv" style="width:auto"></select>
          <div class="grow"></div>
        </div>
        <div class="toolbar">
          <span class="small muted" id="orule"></span>
          <div class="grow"></div>
          <button class="btn" id="oadd">${ic('plus')}${t('ot_add_ot')}</button>
          <button class="btn" id="oprint">${ic('printer')}${t('ot_print')}</button>
          <button class="btn" id="opdf">${ic('download')}${t('ot_pdf')}</button>
          <button class="btn" id="oexp">${ic('download')}${t('ot_export')}</button>
          <button class="btn primary" id="olink">${ic('link')}${t('ot_link')}</button>
        </div>
      </div>
      <div id="obody"></div>`;
    const body = $('#obody');
    const drawCtl = () => {
      const [a, b] = period();
      if (mode === 'cycle') $('#pctl').innerHTML = `<button class="btn sm" id="pprev">${ic(S.lang === 'ar' ? 'right' : 'left')}</button><b class="small" style="min-width:170px;text-align:center">${rangeLabel(a, b)}</b><button class="btn sm" id="pnext">${ic(S.lang === 'ar' ? 'left' : 'right')}</button>`;
      if (mode === 'week') $('#pctl').innerHTML = `<label class="fdate"><span>${t('ot_week_of')}</span><input class="input" type="date" id="pwk" value="${wkDay}"></label><span class="small muted">${rangeLabel(a, b)}</span>`;
      if (mode === 'custom') $('#pctl').innerHTML = `<label class="fdate"><span>${t('ms_from')}</span><input class="input" type="date" id="pf" value="${cFrom}"></label><label class="fdate"><span>${t('ms_to')}</span><input class="input" type="date" id="pt" value="${cTo}"></label>`;
      const mv = (n) => { const d = HR.parse(cyc.start); cyc = HR.otCycle(HR.iso(new Date(d.getFullYear(), d.getMonth() + n, d.getDate()))); drawCtl(); load(); };
      if ($('#pprev')) { $('#pprev').onclick = () => mv(-1); $('#pnext').onclick = () => mv(1); }
      if ($('#pwk')) $('#pwk').onchange = (e) => { if (e.target.value) { wkDay = e.target.value; drawCtl(); load(); } };
      if ($('#pf')) { $('#pf').onchange = (e) => { if (e.target.value) { cFrom = e.target.value; load(); } }; $('#pt').onchange = (e) => { if (e.target.value) { cTo = e.target.value; load(); } }; }
    };
    const drawDrv = () => {
      const drivers = [...new Set([...cfg().drivers, ...rows.map((r) => r.driver)])];
      $('#odrv').innerHTML = [`<option value="">${t('ot_all_drivers')}</option>`, ...drivers.map((d) => `<option ${d === drvF ? 'selected' : ''}>${esc(d)}</option>`)].join('');
    };
    $('#odrv').onchange = (e) => { drvF = e.target.value; draw(); };
    $$('#pmode button').forEach((b) => (b.onclick = () => { mode = b.dataset.m; $$('#pmode button').forEach((x) => x.classList.toggle('on', x === b)); drawCtl(); load(); }));
    const view = () => rows.filter((r) => !drvF || r.driver === drvF);
    const load = async () => {
      body.innerHTML = HR.spinner();
      const [a, b] = period();
      rows = await q(HR.sb().from('ot_entries').select('*').gte('work_date', a).lte('work_date', b).order('work_date').order('start_time'));
      dup = HR.otDupes(rows);
      drawDrv();
      draw();
    };
    const draw = () => {
      const c = cfg();
      $('#orule').textContent = t('ot_rule', { lo: c.rateLow, hi: c.rateHigh, ns: c.nightStart, ne: c.nightEnd });
      $('#otools').classList.toggle('hidden', tab === 'settings');
      if (tab === 'summary') drawSummary();
      if (tab === 'records') drawRecords();
      if (tab === 'settings') drawSettings();
    };
    const dupBadge = (r) => (dup.has(r.id) ? ' ' + HR.badge(t('ot_dup'), 'red') : '');
    const dupStyle = (r) => (dup.has(r.id) ? ' style="background:#FDECEE"' : '');

    const drawSummary = () => {
      const list = view(), sum = summarize(list), c = cfg();
      const tot = { trips: 0, days: 0, worked: 0, ot: 0, otLo: 0, otHi: 0, pay: 0 };
      sum.forEach((s) => Object.keys(tot).forEach((k) => (tot[k] += s[k])));
      const nd = list.filter((r) => dup.has(r.id)).length;
      const unit = `<span class="unit"> ${t('ot_h')}</span>`;
      body.innerHTML = `
        ${nd ? `<div class="alert err">${ic('alert')}<div><b>${t('ot_dups', { n: nd })}</b>. ${t('ot_dup_note')}</div></div>` : ''}
        <div class="grid g4">
          ${HR.kpi(t('ot_k_trips'), HR.int(tot.trips), `${sum.length} ${esc(t('ot_k_drivers'))}`, 'briefcase', 'blue')}
          ${HR.kpi(t('ot_k_worked'), fmtH(tot.worked) + unit, '', 'clock', 'green')}
          ${HR.kpi(t('ot_k_ot'), fmtH(tot.ot) + unit, `×${c.rateLow} ${fmtH(tot.otLo)} . ×${c.rateHigh} ${fmtH(tot.otHi)}`, 'trend', 'amber')}
          ${HR.kpi(t('ot_k_pay'), dec(tot.pay) + unit, '', 'check', 'red')}
        </div>
        <div class="card mt"><div class="table-wrap">${sum.length ? `<table class="t" style="min-width:760px"><thead><tr>
          <th>${t('ot_driver')}</th><th class="num">${t('ot_days')}</th><th class="num">${t('ot_trips')}</th><th class="num">${t('ot_worked')}</th><th class="num">OT ×${c.rateLow}</th><th class="num">OT ×${c.rateHigh}</th><th class="num">${t('ot_total')}</th><th class="num">${t('ot_pay')}</th></tr></thead><tbody>
          ${sum.map((s) => { const n = list.filter((r) => r.driver === s.driver && dup.has(r.id)).length; return `<tr class="click" data-drv="${esc(s.driver)}"><td><b>${esc(s.driver)}</b>${n ? ' ' + HR.badge(t('ot_dups', { n }), 'red') : ''}</td><td class="num">${s.days}</td><td class="num">${s.trips}</td><td class="num">${fmtH(s.worked)}</td><td class="num">${fmtH(s.otLo)}</td><td class="num">${fmtH(s.otHi)}</td><td class="num">${fmtH(s.ot)}</td><td class="num">${HR.badge(dec(s.pay) + ' ' + t('ot_h'), 'red')}</td></tr>`; }).join('')}
          <tr><td><b>${t('ot_sum_row')}</b></td><td class="num"><b>${tot.days}</b></td><td class="num"><b>${tot.trips}</b></td><td class="num"><b>${fmtH(tot.worked)}</b></td><td class="num"><b>${fmtH(tot.otLo)}</b></td><td class="num"><b>${fmtH(tot.otHi)}</b></td><td class="num"><b>${fmtH(tot.ot)}</b></td><td class="num"><b>${dec(tot.pay)} ${t('ot_h')}</b></td></tr>
          </tbody></table>` : HR.empty(t('ot_none'), 'clock')}</div></div>
        <div id="odet"></div>`;
      $$('[data-drv]', body).forEach((tr) => (tr.onclick = () => detail(sum.find((s) => s.driver === tr.dataset.drv))));
      if (drvF && sum.length === 1) detail(sum[0], true);
    };
    const detail = (s, quiet) => {
      const c = cfg();
      $('#odet').innerHTML = `<div class="card mt"><div class="card-h"><h3>${esc(s.driver)} . ${t('ot_details')}</h3><button class="btn sm ghost" id="odx">${ic('x')}</button></div><div class="table-wrap"><table class="t" style="min-width:880px"><thead><tr>
        <th>${t('ot_date')}</th><th>${t('ot_start')}</th><th>${t('ot_end')}</th><th>${t('ot_route')}</th><th>${t('ot_pass')}</th><th>${t('ot_comment')}</th><th class="num">${t('ot_worked')}</th><th class="num">OT ×${c.rateLow}</th><th class="num">OT ×${c.rateHigh}</th><th class="num">${t('ot_pay')}</th></tr></thead><tbody>
        ${s.dayList.map((d) => d.rows.map((r, j) => `<tr${dupStyle(r)}>
          ${j === 0 ? `<td rowspan="${d.rows.length}" class="nowrap" style="background:#fff"><b>${HR.fmtDay(d.date)}</b>${d.wk ? `<div>${HR.badge(t('ot_weekend'), 'amber')}</div>` : ''}</td>` : ''}
          <td class="nowrap">${HR.time(r.start_time)}</td><td class="nowrap">${HR.time(r.end_time)}</td><td>${esc(routeLabel(r.route))}${dupBadge(r)}</td><td>${esc((r.passengers || []).join(', '))}</td><td>${esc(r.comment || '')}${r.updated_at ? ` ${HR.badge(t('ot_edited'), 'blue')}` : ''}</td>
          ${j === 0 ? `<td rowspan="${d.rows.length}" class="num" style="background:#fff">${fmtH(d.worked)}</td><td rowspan="${d.rows.length}" class="num" style="background:#fff">${fmtH(d.otLo)}</td><td rowspan="${d.rows.length}" class="num" style="background:#fff">${fmtH(d.otHi)}</td><td rowspan="${d.rows.length}" class="num" style="background:#fff"><b>${dec(d.pay)}</b></td>` : ''}
        </tr>`).join('')).join('')}</tbody></table></div></div>`;
      $('#odx').onclick = () => ($('#odet').innerHTML = '');
      if (!quiet) $('#odet').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const drawRecords = () => {
      const list = view();
      const nd = list.filter((r) => dup.has(r.id)).length;
      body.innerHTML = `${nd ? `<div class="alert err">${ic('alert')}<div><b>${t('ot_dups', { n: nd })}</b>. ${t('ot_dup_note')}</div></div>` : ''}
        <div class="card"><div class="table-wrap">${list.length ? `<table class="t" style="min-width:880px"><thead><tr><th>${t('ot_date')}</th><th>${t('ot_driver')}</th><th>${t('ot_start')}</th><th>${t('ot_end')}</th><th class="num">${t('ot_dur')}</th><th>${t('ot_route')}</th><th>${t('ot_pass')}</th><th>${t('ot_comment')}</th><th></th></tr></thead><tbody>
          ${list.map((r) => { const sp = span(r.start_time, r.end_time); return `<tr${dupStyle(r)}><td class="nowrap">${HR.fmtDay(r.work_date)}${isWk(r.work_date) ? ' ' + HR.badge(t('ot_weekend'), 'amber') : ''}</td><td><b>${esc(r.driver)}</b>${dupBadge(r)}${r.updated_at ? `<div>${HR.badge(t('ot_edited'), 'blue')}</div>` : ''}${r.source === 'hr' ? `<div>${HR.badge(t('ot_by_hr'), 'blue')}</div>` : ''}</td>
            <td class="nowrap">${HR.time(r.start_time)}</td><td class="nowrap">${HR.time(r.end_time)}</td><td class="num">${sp ? fmtH(sp[1] - sp[0]) : ''}</td><td>${esc(routeLabel(r.route))}</td><td>${esc((r.passengers || []).join(', '))}</td><td>${esc(r.comment || '')}${r.attachment_path ? ` <button class="btn sm ghost" data-att="${esc(r.attachment_path)}" title="${esc(t('ot_att'))}">${ic('file')}</button>` : ''}</td>
            <td class="right"><button class="btn sm ghost" data-del="${r.id}" title="${esc(t('ot_del_q'))}">${ic('trash')}</button></td></tr>`; }).join('')}
          </tbody></table>` : HR.empty(t('ot_none'), 'clock')}</div></div>`;
      $$('[data-att]', body).forEach((b) => (b.onclick = async () => { const { data, error } = await HR.sb().storage.from('leave-forms').createSignedUrl(b.dataset.att, 300); if (error) return HR.fail(error); window.open(data.signedUrl, '_blank'); }));
      $$('[data-del]', body).forEach((b) => (b.onclick = async () => {
        if (!(await HR.confirm(t('ot_del_q'), t('delete')))) return;
        try { await q(HR.sb().from('ot_entries').delete().eq('id', b.dataset.del)); rows = rows.filter((r) => r.id !== b.dataset.del); dup = HR.otDupes(rows); drawRecords(); HR.toast(t('saved'), 'ok'); } catch (e) { HR.fail(e); }
      }));
    };

    let ed = null;
    // changes in the settings stay until they are saved, also names typed but not added yet
    const OK = 'set:overtime';
    const RAW = '#nDr,#nPa,#nRe,#nRa,[data-hs],[data-he]';
    const rawKey = (x) => x.id || Object.keys(x.dataset)[0] + ':' + (x.dataset.hs || x.dataset.he);
    const drawSettings = () => {
      const old = HR.keep.get(OK);
      const first = !ed && old;
      if (first) ed = old.v[0];
      ed = ed || JSON.parse(JSON.stringify(cfg()));
      const chips = (arr, key, lab) => arr.map((x, i) => `<span class="tag" style="display:inline-flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;font-size:13px">${esc(lab(x))}<button class="btn sm ghost" style="min-height:22px;padding:0 4px" data-rk="${key}" data-ri="${i}">${ic('x')}</button></span>`).join(' ');
      const box = (title, inner) => `<div class="card"><div class="card-h"><h3>${title}</h3></div><div class="card-b">${inner}</div></div>`;
      body.innerHTML = `<p class="small muted" style="margin:0 0 14px">${t('ot_set_hint')}</p><div class="card" style="margin-bottom:16px"><div class="card-h"><h3>${t('ot_acc')}</h3></div><div class="card-b"><p class="small muted" style="margin-top:0">${t('ot_acc_n')}</p><div id="oacc">${HR.spinner()}</div></div></div>
      <div class="grid g2">
        ${box(t('ot_s_hours'), `<div class="flex" style="gap:10px;align-items:center"><span>${t('ot_from')}</span><input class="input" type="time" id="sRs" value="${ed.regStart}" style="width:auto"><span>${t('ot_to')}</span><input class="input" type="time" id="sRe" value="${ed.regEnd}" style="width:auto"></div><p class="small muted">${t('ot_s_hours_n')}</p>
          <div class="form mt"><div class="field"><label>${t('ot_s_cycle')}</label><input class="input" type="number" min="1" max="28" id="sCy" value="${ed.cycleStart}"><span class="hint">${t('ot_s_cycle_n')}</span></div>
          <div class="field"><label>${t('ot_s_edit')}</label><input class="input" type="number" min="0" max="60" id="sEd" value="${ed.editDays}"></div></div>`)}
        ${box(t('ot_s_rates'), `<div class="form">
          <div class="field"><label>${t('ot_s_low')}</label><input class="input" type="number" step="0.25" min="1" id="sLo" value="${ed.rateLow}"></div>
          <div class="field"><label>${t('ot_s_high')}</label><input class="input" type="number" step="0.25" min="1" id="sHi" value="${ed.rateHigh}"></div>
          <div class="field"><label>${t('ot_s_night')}: ${t('ot_from')}</label><input class="input" type="time" id="sNs" value="${ed.nightStart}"></div>
          <div class="field"><label>${t('ot_to')}</label><input class="input" type="time" id="sNe" value="${ed.nightEnd}"></div></div><p class="small muted">${t('ot_s_rates_n')}</p>`)}
        ${box(t('ot_s_drivers'), `<div class="table-wrap"><table class="t" style="min-width:520px"><thead><tr><th></th><th>${t('ot_role')}</th><th>${t('ot_hours')}</th><th></th></tr></thead><tbody>${ed.drivers.map((d, i) => { const sf = (ed.staff || {})[d] || {}; return `<tr><td><b>${esc(d)}</b></td>
          <td><select class="select input" data-role="${esc(d)}" style="width:auto">${['driver', 'chef', 'reception'].map((r) => `<option value="${r}" ${(sf.role || 'driver') === r ? 'selected' : ''}>${{ driver: '🚗', chef: '👨‍🍳', reception: '🛎️' }[r]} ${t('ot_r_' + r)}</option>`).join('')}</select></td>
          <td class="nowrap"><input class="input" type="time" data-hs="${esc(d)}" value="${sf.regStart || ''}" style="width:auto"> - <input class="input" type="time" data-he="${esc(d)}" value="${sf.regEnd || ''}" style="width:auto"></td>
          <td class="right"><button class="btn sm ghost" data-rk="drivers" data-ri="${i}">${ic('x')}</button></td></tr>`; }).join('')}</tbody></table></div>
          <p class="small muted">${t('ot_hours_n')}: ${ed.regStart} - ${ed.regEnd}</p><div class="flex" style="gap:8px;flex-wrap:nowrap"><input class="input" id="nDr" placeholder="${esc(t('ot_new_name'))}"><button class="btn" data-add="drivers">${ic('plus')}${t('ot_add')}</button></div>`)}
        ${box(t('ot_s_pass'), `<div style="margin-bottom:10px">${chips(ed.passengers, 'passengers', (x) => x)}</div><div class="flex" style="gap:8px;flex-wrap:nowrap"><input class="input" id="nPa" placeholder="${esc(t('ot_new_name'))}"><button class="btn" data-add="passengers">${ic('plus')}${t('ot_add')}</button></div>`)}
        ${box(t('ot_s_routes'), `<div style="margin-bottom:10px">${chips(ed.routes, 'routes', (x) => (x.ar ? `${x.en} . ${x.ar}` : x.en))}</div><div class="flex" style="gap:8px"><input class="input" id="nRe" placeholder="${esc(t('ot_name_en'))}" style="flex:1;min-width:140px"><input class="input" id="nRa" dir="rtl" placeholder="${esc(t('ot_name_ar'))}" style="flex:1;min-width:140px"><button class="btn" data-add="routes">${ic('plus')}${t('ot_add')}</button></div>`)}
      </div>
      <div class="mt"><button class="btn primary" id="sSave">${ic('check')}${t('ot_save')}</button></div>`;
      const keep = () => {
        ed.staff = ed.staff || {};
        $$('[data-role]', body).forEach((x) => { const d = x.dataset.role, hs = $(`[data-hs="${d}"]`, body).value, he = $(`[data-he="${d}"]`, body).value; const o = { role: x.value }; if (hs && he) { o.regStart = hs; o.regEnd = he; } if (o.role === 'driver' && !o.regStart) delete ed.staff[d]; else ed.staff[d] = o; });
        ed.regStart = $('#sRs').value || DEF.regStart; ed.regEnd = $('#sRe').value || DEF.regEnd; ed.editDays = $('#sEd').value === '' ? DEF.editDays : Math.max(0, +$('#sEd').value); ed.cycleStart = Math.min(28, Math.max(1, +$('#sCy').value || DEF.cycleStart)); ed.rateLow = +$('#sLo').value || DEF.rateLow; ed.rateHigh = +$('#sHi').value || DEF.rateHigh; ed.nightStart = $('#sNs').value || DEF.nightStart; ed.nightEnd = $('#sNe').value || DEF.nightEnd; };
      if (old) $$(RAW, body).forEach((x) => { const k = rawKey(x); if (k in old.v[1]) x.value = old.v[1][k]; });
      const store = () => {
        keep();
        const raw = {};
        $$(RAW, body).forEach((x) => { const d = x.dataset.hs || x.dataset.he; if (x.value && !(d && ((ed.staff || {})[d] || {}).regStart)) raw[rawKey(x)] = x.value; });
        HR.keep.put(OK, `${t('nav_overtime')} . ${t('ot_settings')}`, [ed, raw]);
      };
      body.oninput = body.onchange = () => { if (tab === 'settings' && $('#sSave')) store(); };
      if (first) HR.keep.bar(body, () => { HR.keep.drop(OK); ed = null; drawSettings(); });
      $$('[data-rk]', body).forEach((b) => (b.onclick = () => { if (!HR.keep.sure(b)) return; keep(); ed[b.dataset.rk].splice(+b.dataset.ri, 1); store(); drawSettings(); }));
      $$('[data-add]', body).forEach((b) => (b.onclick = () => {
        keep();
        const k = b.dataset.add;
        if (k === 'routes') { const en = $('#nRe').value.trim(), ar = $('#nRa').value.trim(); if (!en && !ar) return; ed.routes.push({ en: en || ar, ar }); }
        else { const v2 = $(k === 'drivers' ? '#nDr' : '#nPa').value.trim(); if (!v2) return; ed[k].push(k === 'drivers' ? v2.toUpperCase() : v2); }
        (k === 'routes' ? ['#nRe', '#nRa'] : [k === 'drivers' ? '#nDr' : '#nPa']).forEach((x) => ($(x).value = ''));
        store();
        drawSettings();
      }));
      drawAccess();
      $('#sSave').onclick = async () => {
        keep();
        try { await q(HR.sb().from('settings').upsert({ key: 'overtime', value: ed })); HR.keep.drop(OK); const kb = $('[data-kept]', body); if (kb) kb.remove(); S.cfg.overtime = JSON.parse(JSON.stringify(ed)); cyc = HR.otCycle(); HR.toast(t('saved'), 'ok'); } catch (e) { HR.fail(e); }
      };
    };

    const drawAccess = async () => {
      const box2 = $('#oacc');
      if (!box2) return;
      let st = [];
      try { st = await q(HR.sb().rpc('ot_admin_status')); } catch (e) { box2.innerHTML = `<div class="alert err">${esc(e.message)}</div>`; return; }
      const by = {}; (st || []).forEach((x) => (by[x.driver] = x));
      box2.innerHTML = `<div class="table-wrap"><table class="t" style="min-width:620px"><tbody>${cfg().drivers.map((d) => {
        const x = by[d];
        const badge = !x ? HR.badge(t('ot_st_none'), 'grey') : x.locked ? HR.badge(t('ot_st_lock'), 'red') : x.must_change ? HR.badge(t('ot_st_wait'), 'amber') : HR.badge(t('ot_st_on'), 'green');
        return `<tr><td><b>${esc(d)}</b></td><td>${badge}</td><td class="small muted">${x && x.last_login ? `${t('ot_last')}: ${HR.fmtDT(x.last_login)}` : ''}${x && x.devices ? `<br>${t('ot_dev', { n: x.devices })}` : ''}</td>
          <td class="right nowrap"><button class="btn sm ${x ? '' : 'primary'}" data-rs="${esc(d)}">${ic('lock')}${x ? t('ot_reset') : t('ot_mk')}</button>${x && x.devices ? ` <button class="btn sm ghost" data-ko="${esc(d)}" title="${esc(t('ot_kick'))}">${ic('logout')}</button>` : ''}</td></tr>`;
      }).join('')}</tbody></table></div>`;
      $$('[data-rs]', box2).forEach((b) => (b.onclick = async () => {
        const d = b.dataset.rs;
        if (by[d] && !(await HR.confirm(t('ot_reset_q', { name: d }), t('ot_reset')))) return;
        try {
          const pw = await q(HR.sb().rpc('ot_admin_reset', { p_driver: d }));
          const msg = t('ot_msg', { name: d, link: HR.otLink(), pw });
          const m = HR.modal({ title: t('ot_tmp_t', { name: d }), size: 'narrow', body: `<p class="muted" style="margin-top:0">${t('ot_tmp_n')}</p><div style="text-align:center;font-size:34px;font-weight:800;letter-spacing:6px;font-family:ui-monospace,Menlo,monospace;background:var(--bg);border:1px dashed #CCD0D8;border-radius:14px;padding:14px;direction:ltr">${esc(pw)}</div>`, foot: `<button class="btn" id="cpw">${t('copy')}</button><button class="btn primary" id="cmsg">${ic('chat')}${t('ot_copy_msg')}</button>` });
          $('#cpw', m.el).onclick = async () => { try { await navigator.clipboard.writeText(pw); HR.toast(t('copied'), 'ok'); } catch (e) { /* ignore */ } };
          $('#cmsg', m.el).onclick = async () => { try { await navigator.clipboard.writeText(msg); HR.toast(t('copied'), 'ok'); } catch (e) { /* ignore */ } };
          drawAccess();
        } catch (e) { HR.fail(e); }
      }));
      $$('[data-ko]', box2).forEach((b) => (b.onclick = async () => {
        if (!(await HR.confirm(t('ot_kick_q', { name: b.dataset.ko }), t('ot_kick')))) return;
        try { await q(HR.sb().rpc('ot_admin_signout', { p_driver: b.dataset.ko })); HR.toast(t('saved'), 'ok'); drawAccess(); } catch (e) { HR.fail(e); }
      }));
    };

    // ------------------------------------------------ printable report (print + PDF)
    const report = () => {
      const c = cfg(), list = view(), sum = summarize(list), [a, b] = period();
      const ar = S.lang === 'ar';
      const tot = { trips: 0, worked: 0, ot: 0, otLo: 0, otHi: 0, pay: 0 };
      sum.forEach((s) => Object.keys(tot).forEach((k) => (tot[k] += s[k])));
      const logo = location.href.split('#')[0].replace(/[^/]*$/, '') + 'marubeni-logo.png';
      const th = (x, n) => `<th${n ? ' class="n"' : ''}>${x}</th>`;
      return `<div class="otr" dir="${ar ? 'rtl' : 'ltr'}" lang="${S.lang}">
        <div class="otr-h"><img src="${logo}" alt="Marubeni"><div><h1>${t('ot_report')}</h1><p>${t('ot_period')}: <b>${rangeLabel(a, b)}</b> . ${t('ot_driver')}: <b>${esc(drvF || t('ot_all_drivers'))}</b></p><p class="m">${t('ot_rule', { lo: c.rateLow, hi: c.rateHigh, ns: c.nightStart, ne: c.nightEnd })}</p><div class="lg"><b>${t('ot_legend')}:</b><span><i class="sw am"></i>${t('ot_am')}</span><span><i class="sw pm"></i>${t('ot_pm')}</span><span><i class="sw dp2"></i>${t('ot_lg_dup')}</span></div></div></div>
        ${sum.length ? `<table><thead><tr>${th(t('ot_driver'))}${th(t('ot_days'), 1)}${th(t('ot_trips'), 1)}${th(t('ot_worked'), 1)}${th('OT ×' + c.rateLow, 1)}${th('OT ×' + c.rateHigh, 1)}${th(t('ot_total'), 1)}${th(t('ot_pay'), 1)}</tr></thead><tbody>
          ${sum.map((s) => `<tr><td><b>${esc(s.driver)}</b></td><td class="n">${s.days}</td><td class="n">${s.trips}</td><td class="n">${fmtH(s.worked)}</td><td class="n">${fmtH(s.otLo)}</td><td class="n">${fmtH(s.otHi)}</td><td class="n">${fmtH(s.ot)}</td><td class="n"><b>${dec(s.pay)}</b></td></tr>`).join('')}
          ${sum.length > 1 ? `<tr class="tot"><td>${t('ot_sum_row')}</td><td></td><td class="n">${tot.trips}</td><td class="n">${fmtH(tot.worked)}</td><td class="n">${fmtH(tot.otLo)}</td><td class="n">${fmtH(tot.otHi)}</td><td class="n">${fmtH(tot.ot)}</td><td class="n">${dec(tot.pay)}</td></tr>` : ''}
        </tbody></table>
        ${sum.map((s) => `<div class="otr-d"><h2>${esc(s.driver)}</h2><p class="m hrs">${t('ot_hours')}: <b>${esc(((c.staff || {})[s.driver] || {}).regStart || c.regStart)} - ${esc(((c.staff || {})[s.driver] || {}).regEnd || c.regEnd)}</b></p><table><thead><tr>${th(t('ot_date'))}${th(t('ot_start'))}${th(t('ot_end'))}${th(t('ot_route'))}${th(t('ot_pass'))}${th(t('ot_comment'))}${th(t('ot_worked'), 1)}${th('×' + c.rateLow, 1)}${th('×' + c.rateHigh, 1)}${th(t('ot_pay'), 1)}</tr></thead><tbody>
          ${s.dayList.map((d) => d.rows.map((r, j) => `<tr class="${dup.has(r.id) ? 'dup' : (parseInt(String(r.start_time || '0'), 10) < 12 ? 'am' : 'pm')}">${j === 0 ? `<td rowspan="${d.rows.length}" class="d"><b>${HR.fmtDay(d.date)}</b>${d.wk ? `<br><span class="wk">${t('ot_weekend')}</span>` : ''}</td>` : ''}<td>${HR.time(r.start_time)}</td><td>${HR.time(r.end_time)}</td><td>${esc(routeLabel(r.route))}${dup.has(r.id) ? ` <span class="dp">${t('ot_dup')}</span>` : ''}</td><td>${esc((r.passengers || []).join(', '))}</td><td>${esc(r.comment || '')}</td>${j === 0 ? `<td rowspan="${d.rows.length}" class="n d">${fmtH(d.worked)}</td><td rowspan="${d.rows.length}" class="n d">${fmtH(d.otLo)}</td><td rowspan="${d.rows.length}" class="n d">${fmtH(d.otHi)}</td><td rowspan="${d.rows.length}" class="n d"><b>${dec(d.pay)}</b></td>` : ''}</tr>`).join('')).join('')}
          <tr class="tot"><td colspan="6">${t('ot_sum_row')}</td><td class="n">${fmtH(s.worked)}</td><td class="n">${fmtH(s.otLo)}</td><td class="n">${fmtH(s.otHi)}</td><td class="n">${dec(s.pay)}</td></tr>
        </tbody></table></div>`).join('')}` : `<p>${t('ot_none')}</p>`}
        ${list.some((r) => dup.has(r.id)) ? `<p class="m">${t('ot_dup_note')}</p>` : ''}
        <div class="otr-f">${t('ot_generated')}: ${HR.fmtDT(new Date().toISOString())} . ${esc(HR.credit())}</div>
      </div>`;
    };
    const RCSS = `.otr{font-family:Inter,"IBM Plex Sans Arabic","Noto Sans JP",Arial,sans-serif;color:#15171C;font-size:11px;line-height:1.45;background:#fff;padding:6px}
      .otr-h{display:flex;gap:18px;align-items:flex-start;border-bottom:3px solid #C8102E;padding-bottom:10px;margin-bottom:14px}.otr-h img{height:26px;margin-top:4px}
      .otr h1{margin:0 0 2px;font-size:18px}.otr p{margin:2px 0}.otr .m{color:#6B7280;font-size:10px}
      .otr h2{font-size:13px;margin:18px 0 6px;color:#C8102E}.otr table{width:100%;border-collapse:collapse;margin-bottom:6px}
      .otr th{background:#F3F4F6;text-align:start;font-size:9.5px;color:#4B5563;padding:5px 6px;border:1px solid #E5E7EB}
      .otr td{padding:5px 6px;border:1px solid #E5E7EB;vertical-align:top}.otr .n{text-align:end;white-space:nowrap}.otr td.d{background:#fff}
      .otr tr.dup td{background:#FDECEE}.otr tr.am td:not(.d){background:#FFF6D9}.otr tr.pm td:not(.d){background:#E3EEFB}.otr .lg{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;border:1px solid #E5E7EB;border-radius:6px;padding:6px 10px;margin-top:6px;font-size:10.5px}.otr .lg span{white-space:nowrap}.otr .sw.dp2{background:#FDECEE}.otr .sw{display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid #D1D5DB;vertical-align:-2px;margin:0 4px}.otr .sw.am{background:#FFF6D9}.otr .sw.pm{background:#E3EEFB}.otr *{-webkit-print-color-adjust:exact;print-color-adjust:exact}.otr .dp{background:#C8102E;color:#fff;border-radius:4px;padding:0 5px;font-size:9px}
      .otr .hrs{margin:-2px 0 6px}.otr .wk{color:#B86E00;font-size:9.5px}.otr tr.tot td{font-weight:700;background:#FAFAFB}.otr-d{page-break-inside:auto}.otr tr{page-break-inside:avoid}
      .otr-f{margin-top:16px;color:#9AA0AA;font-size:9px;text-align:center}`;
    $('#oprint').onclick = () => {
      const w = window.open('', '_blank');
      if (!w) return HR.toast(t('popup_blocked'), 'err');
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${t('ot_report')}</title><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><style>@page{size:A4 landscape;margin:12mm}body{margin:0}${RCSS}</style></head><body>${report()}<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`);
      w.document.close();
    };
    $('#opdf').onclick = async () => {
      const btn = $('#opdf');
      btn.disabled = true;
      try {
        if (!window.html2pdf) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:-10000px;top:0;width:1060px';
        host.innerHTML = `<style>${RCSS}</style>${report()}`;
        document.body.appendChild(host);
        const [a, b] = period();
        await window.html2pdf().set({ margin: [8, 8, 8, 8], filename: `Overtime_${drvF || 'All'}_${a}_${b}.pdf`, image: { type: 'jpeg', quality: 0.95 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }, pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' } }).from(host.querySelector('.otr')).save();
        host.remove();
      } catch (e) { HR.fail(e); }
      btn.disabled = false;
    };

    $$('#otabs button').forEach((b) => (b.onclick = () => { tab = S.otTab = b.dataset.t; $$('#otabs button').forEach((x) => x.classList.toggle('on', x === b)); if (tab !== 'settings') ed = null; draw(); }));
    $('#oadd').onclick = () => {
      const names = [...new Set([...cfg().drivers, ...(S.emps || []).filter((e) => e.status !== 'terminated').map((e) => e.full_name_en).filter(Boolean)])].sort((x, y) => x.localeCompare(y));
      const m = HR.modal({
        title: t('ot_add_ot'),
        key: 'ot:new',
        body: `<div class="alert info">${ic('info')}<div>${t('ot_add_hint')}</div></div><form class="form" id="oaf">
          <div class="field full"><label>${t('ot_driver')} *</label><select class="select input" name="who" required><option value="">${t('ot_pick')}</option>${names.map((n) => `<option>${esc(n)}</option>`).join('')}</select></div>
          <div class="field"><label>${t('ot_date')} *</label><input class="input" type="date" name="d" value="${HR.today()}" required></div>
          <div class="field"><label>${t('ot_start')} *</label><input class="input" type="time" name="a" required></div>
          <div class="field"><label>${t('ot_end')} *</label><input class="input" type="time" name="b" required></div>
          <div class="field full"><label>${t('ot_comment')}</label><input class="input" name="c" placeholder="${esc(t('ot_add_ph'))}"></div>
          <div class="field full"><label>${t('ot_att')}</label><input class="input" type="file" name="f" accept=".pdf,.png,.jpg,.jpeg,.msg,.eml"></div>
        </form>`,
        foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
      });
      const f = $('#oaf', m.el);
      $('[data-n]', m.el).onclick = m.close;
      $('[data-y]', m.el).onclick = async () => {
        if (!f.reportValidity()) return;
        const btn = $('[data-y]', m.el); btn.disabled = true;
        try {
          let path = null;
          const file = f.f.files[0];
          if (file) {
            if (file.size > 10 * 1024 * 1024) { btn.disabled = false; return HR.toast(t('ot_att_big'), 'err'); }
            path = `incoming/overtime/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${(file.name.split('.').pop() || 'pdf').toLowerCase()}`;
            const { error: ue } = await HR.sb().storage.from('leave-forms').upload(path, file, { contentType: file.type || 'application/octet-stream' });
            if (ue) throw ue;
          }
          await q(HR.sb().from('ot_entries').insert({ driver: f.who.value, work_date: f.d.value, start_time: f.a.value, end_time: f.b.value, route: 'Office', passengers: [], comment: f.c.value.trim() || null, source: 'hr', attachment_path: path }));
          m.close(); HR.toast(t('saved'), 'ok'); load();
        } catch (e) { HR.fail(e); btn.disabled = false; }
      };
    };
    $('#olink').onclick = () => {
      const link = HR.otLink();
      const m = HR.modal({ title: t('ot_link'), size: 'narrow', body: `<p class="muted" style="margin-top:0">${t('ot_link_hint')}</p><div class="flex"><input class="input" value="${esc(link)}" readonly dir="ltr" style="flex:1"><button class="btn primary" id="cpo">${t('copy')}</button></div>`, foot: `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${t('open_link')}</a><button class="btn" data-n>${t('close')}</button>` });
      $('[data-n]', m.el).onclick = m.close;
      $('#cpo', m.el).onclick = async () => { try { await navigator.clipboard.writeText(link); HR.toast(t('copied'), 'ok'); } catch (e) { /* ignore */ } };
    };
    $('#oexp').onclick = async () => {
      try {
        if (!window.XLSX) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
        const X = window.XLSX, c = cfg(), list = view(), sum = summarize(list), [a, b] = period();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const s1 = [['Name', 'Days', 'Trips', 'Hours worked', `OT x${c.rateLow} (h)`, `OT x${c.rateHigh} (h)`, 'Total OT (h)', 'Payable hours']];
        sum.forEach((s) => s1.push([s.driver, s.days, s.trips, dec(s.worked), dec(s.otLo), dec(s.otHi), dec(s.ot), dec(s.pay)]));
        const s2 = [['Name', 'Date', 'Day', 'Weekend', 'Hours worked', `OT x${c.rateLow} (h)`, `OT x${c.rateHigh} (h)`, 'Total OT (h)', 'Payable hours']];
        sum.forEach((s) => s.dayList.forEach((d) => s2.push([s.driver, d.date, days[HR.parse(d.date).getDay()], d.wk ? 'Yes' : '', dec(d.worked), dec(d.otLo), dec(d.otHi), dec(d.ot), dec(d.pay)])));
        const s3 = [['Date', 'Day', 'Weekend', 'Name', 'Start', 'End', 'Duration (h)', 'Destination', 'Passengers', 'Comment', 'Edited', 'Duplicate']];
        [...list].sort((x, y) => (x.driver + x.work_date + x.start_time < y.driver + y.work_date + y.start_time ? -1 : 1)).forEach((r) => {
          const sp = span(r.start_time, r.end_time), ro = c.routes.find((x) => x.en === r.route);
          s3.push([r.work_date, days[HR.parse(r.work_date).getDay()], isWk(r.work_date) ? 'Yes' : '', r.driver, HR.time(r.start_time), HR.time(r.end_time), sp ? dec(sp[1] - sp[0]) : '', ro && ro.ar ? `${r.route} / ${ro.ar}` : r.route, (r.passengers || []).join(', '), r.comment || '', r.updated_at ? 'Yes' : '', dup.has(r.id) ? 'Yes' : '']);
        });
        const wb = X.utils.book_new();
        wb.Props = { Title: `Overtime ${a} to ${b}`, Author: 'Khadijah Kinanah', Company: 'Marubeni Corporation, Riyadh Branch' };
        [[s1, 'Summary', [14, 8, 8, 14, 13, 13, 13, 15]], [s2, 'Daily', [14, 12, 8, 10, 14, 13, 13, 13, 15]], [s3, 'Trips', [12, 8, 10, 12, 8, 8, 13, 24, 34, 30, 8, 10]]].forEach(([d, n, w]) => {
          const ws = X.utils.aoa_to_sheet(d); ws['!cols'] = w.map((x) => ({ wch: x })); X.utils.book_append_sheet(wb, ws, n);
        });
        X.writeFile(wb, `Overtime_${drvF || 'All'}_${a}_${b}.xlsx`);
      } catch (e) { HR.fail(e); }
    };
    drawCtl();
    await load();
  };
})();
