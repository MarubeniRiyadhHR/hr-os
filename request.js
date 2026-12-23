(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const T = {
    en: {
      d_have: 'You have a request you did not finish. Your answers are saved on this device.', d_go: 'Continue', d_new: 'Delete it and start new', d_sure: 'Sure?', d_again: 'If you had chosen a file or signed, please do it again.', e_noconf: 'Not confirmed. Everything you filled in is still here. Check the connection and try again.',
      choose: 'Choose', e_need_scope: 'Please choose the trip type (domestic or international).', e_need_inout: 'Please choose inside or outside KSA.',
      choose_type: 'Choose the leave type', e_need_type: 'Please choose the leave type.',
      q1: 'What is the trip for?', q2: 'How will you travel?', q3: 'Going', q4: 'Coming back', q5: 'Do you need a hotel?', q6: 'Who pays for the trip?', q7: 'Do you need advance money for the trip?', q8: 'Trip expenses (settlement)', adv_note: 'Submit the advance at least 2 working days before you travel.', a_air: 'Transportation (air / train / bus)', a_otr: 'Other transportation', a_hotel: 'Hotel allowance', a_daily: 'Daily allowance', a_other: 'Others (say what)', a_rem: 'Remarks', a_total: 'Advance total', st_now: 'Fill expenses now', st_later: 'After the trip', st_later_note: 'No problem. After the trip send your receipts to HR and the expenses will be added to the same request.', s_air: 'Air ticket (paid by agent / company)', s_tb: 'Train / bus', s_petrol: 'Causeway / parking / petrol', s_tel: 'Phone & internet', s_post: 'Postage', s_days: 'Travel days', s_allow: 'Daily allowance', s_rate_d: 'Domestic 160 SAR a day', s_rate_o: 'Overseas 65 USD a day', s_hotel: 'Hotel (paid by you)', s_other: 'Others', s_onote: 'What are the others?', s_total: 'Total expenses', s_adv: 'Advance from company', s_topay: 'To be paid to you', s_agent: 'Paid to travel agent', s_others3: 'Others', sar: 'SAR', tp_from: 'From', tp_to: 'To', tp_dtime: 'Leaves at', tp_atime: 'Arrives at', tp_back_same: 'I come back the same way', tp_one_way: 'One way only', yes: 'Yes', no: 'No', tp_extra: '+ Add another stop', tp_stop: 'Stop', tp_ph_purpose: 'Example: visit to Jubail plant', tp_riyadh: 'Riyadh', tp_optional: 'optional',
      tp_title: 'Application for Travel', tp_dept: 'Position / department', tp_purpose: 'Purpose of the trip', tp_legs: 'Flight / car details', tp_mode: 'By', m_car: 'Car', m_flight: 'Flight', m_train: 'Train', m_bus: 'Bus', tp_fno: 'Flight no.', tp_dep: 'Departure', tp_arr: 'Arrival', tp_date: 'Date', tp_time: 'Time', tp_place: 'Place', tp_add_leg: '+ Add another trip leg', tp_hotel: 'Hotel', tp_hotel_need: 'I need a hotel', tp_cin: 'Check in', tp_cout: 'Check out', tp_hname: 'Hotel name', tp_htel: 'Hotel phone', tp_add_hotel: '+ Add another hotel', tp_acc: 'Account (cost)', tp_own: 'Own A/C (RYD)', tp_tr: 'Transfer (section code)', tp_sec: 'Section code', tp_leg: 'Leg', remove: 'Remove', e_need_purpose: 'Please write the purpose of the trip.', e_need_reason: 'Please write the reason for the carry-over.', e_need_leg: 'Please choose how you travel and fill the going date, from and to.',
      carry: 'Carry-over', carry_sub: 'Keep unused days for 3 more months', carry_days: 'Days to carry over', carry_hint: 'Unused annual leave you want to keep. If approved, you can use them within 3 months after your new leave year starts.', ok_carry: 'Thank you {name}. Your carry-over request for {days} days has been sent to HR.', form_how: 'Leave form', mode_fill: 'Fill it here', mode_upload: 'Upload the form', in_out: 'IN / OUT', inside: 'Inside KSA', outside: 'Outside KSA', contact: 'Contact during leave', sign_name: 'Your full name (as signature)', sign_draw: 'Draw your signature', optional: 'optional', clear: 'Clear', agree: 'I confirm the information above is correct.', e_need_name: 'Please type your full name.', e_need_agree: 'Please tick the confirmation box.', e_bad_carry: 'Please enter the number of days to carry over.',
      q_kind: 'What would you like to request?', leave: 'Leave', leave_sub: 'Annual, sick or other', trip_sub: 'Domestic or international', q_name: 'Choose your name', search_name: 'Search your name...', upload_form: 'Upload the approved request form', upload_hint: 'Drop the Word or PDF form here, or tap to choose', dates_hint: 'Same dates as in your form. HR will check them.', ok_email: 'You will get an email with the final decision.', e_need_file: 'Please attach the filled request form.', e_upload: 'The file could not be uploaded. Please try again.', title: 'Leave & Business Trip Request', sub: 'Submit your leave or business trip request.', new_tab: 'New request', track_tab: 'Track a request',
      emp_no: 'Employee no.', email: 'Your registered email', who_hint: 'We use these to confirm it is you. They must match HR records.',
      type: 'Request type', annual: 'Annual leave', sick: 'Sick leave', emergency: 'Emergency leave', unpaid: 'Unpaid leave', business_trip: 'Business trip', other: 'Other leave',
      start: 'Start date', end: 'End date', scope: 'Trip type', domestic: 'Domestic', international: 'International', destination: 'Destination', purpose: 'Purpose', notes: 'Notes for HR (optional)',
      attach: 'Attach the signed application (optional)', attach_hint: 'PDF or photo, up to 10 MB', submit: 'Submit request', sending: 'Sending...',
      ok_title: 'Request received', ok_body: 'Thank you {name}. Your request for {days} days has been sent to HR.', code: 'Tracking code', copy: 'Copy link', copied: 'Copied', track_now: 'Track it now', another: 'Submit another request',
      track_code: 'Tracking code', track_btn: 'Check status', track_hint: 'Use the code or link you received after submitting.',
      e_not_found: 'Employee no. and email do not match HR records. Check them or contact HR.', e_locked: 'Too many attempts. Please try again in 15 minutes.', e_bad_dates: 'Please check the dates.', e_need_destination: 'Please add the trip destination.', e_code: 'No request found for this code.', e_generic: 'Something went wrong. Please try again.', e_file: 'The file is larger than 10 MB.',
      s_submitted: 'Submitted', s_pending_hr: 'HR review', s_pending_reviewer: 'Review', s_pending_manager: 'Direct manager', s_pending_gm: 'General Manager', s_final: 'Final decision',
      st_pending: 'In progress', st_approved: 'Approved', st_rejected: 'Not approved', st_cancelled: 'Cancelled',
      waiting_at: 'Waiting at: {stage}', approved_msg: 'Your request has been approved. Enjoy your time.', rejected_msg: 'Not approved at the {stage} step.', reason: 'Reason', days: 'days', hello: 'Hello {name}', bal_before: 'Balance before', this_req: 'This request', bal_after: 'Balance after approval', bal_now: 'Remaining balance', not_set: 'This page is not set up yet.'
    },
    ar: {
      d_have: 'عندك طلب ما كملته. إجاباتك محفوظة على هذا الجهاز.', d_go: 'أكمل', d_new: 'احذفه وابدأ جديد', d_sure: 'متأكد؟', d_again: 'إذا كنت اخترت ملف أو وقعت، سوّها مرة ثانية لو سمحت.', e_noconf: 'ما وصلنا تأكيد. كل اللي عبيته باقي هنا. تأكد من الاتصال وحاول مرة ثانية.',
      choose: 'اختر', e_need_scope: 'اختر نوع الانتداب (داخلي أو خارجي).', e_need_inout: 'اختر داخل المملكة أو خارجها.',
      choose_type: 'اختر نوع الإجازة', e_need_type: 'اختر نوع الإجازة.',
      q1: 'وش الغرض من الانتداب؟', q2: 'كيف بتسافر؟', q3: 'الذهاب', q4: 'العودة', q5: 'تحتاج فندق؟', q6: 'مين يتحمل التكلفة؟', q7: 'تحتاج سلفة للانتداب؟', q8: 'مصاريف الانتداب (التسوية)', adv_note: 'قدّم طلب السلفة قبل السفر بيومين عمل على الأقل.', a_air: 'المواصلات (طيران / قطار / باص)', a_otr: 'مواصلات أخرى', a_hotel: 'بدل السكن', a_daily: 'البدل اليومي', a_other: 'أخرى (اذكرها)', a_rem: 'ملاحظات', a_total: 'إجمالي السلفة', st_now: 'أعبي المصاريف الحين', st_later: 'بعد الرحلة', st_later_note: 'ولا يهمك. بعد الرحلة سلّم الفواتير للموارد البشرية وتنضاف المصاريف على نفس الطلب.', s_air: 'تذكرة الطيران (تدفعها الوكالة / الشركة)', s_tb: 'قطار / باص', s_petrol: 'الجسر / المواقف / البنزين', s_tel: 'الجوال والإنترنت', s_post: 'البريد', s_days: 'أيام الانتداب', s_allow: 'البدل اليومي', s_rate_d: 'داخلي 160 ريال باليوم', s_rate_o: 'خارجي 65 دولار باليوم', s_hotel: 'الفندق (دفعته أنت)', s_other: 'أخرى', s_onote: 'وش هي الأخرى؟', s_total: 'إجمالي المصاريف', s_adv: 'السلفة من الشركة', s_topay: 'المستحق لك', s_agent: 'مدفوع لوكالة السفر', s_others3: 'أخرى', sar: 'ريال', tp_from: 'من', tp_to: 'إلى', tp_dtime: 'وقت المغادرة', tp_atime: 'وقت الوصول', tp_back_same: 'برجع بنفس الطريقة', tp_one_way: 'ذهاب بس', yes: 'نعم', no: 'لا', tp_extra: '+ أضف محطة ثانية', tp_stop: 'محطة', tp_ph_purpose: 'مثال: زيارة مصنع الجبيل', tp_riyadh: 'Riyadh', tp_optional: 'اختياري',
      tp_title: 'طلب الانتداب (Application for Travel)', tp_dept: 'الوظيفة / القسم', tp_purpose: 'الغرض من الانتداب', tp_legs: 'بيانات الطيران أو السيارة', tp_mode: 'الوسيلة', m_car: 'سيارة', m_flight: 'طيران', m_train: 'قطار', m_bus: 'باص', tp_fno: 'رقم الرحلة', tp_dep: 'المغادرة', tp_arr: 'الوصول', tp_date: 'التاريخ', tp_time: 'الوقت', tp_place: 'المكان', tp_add_leg: '+ أضف رحلة ثانية', tp_hotel: 'الفندق', tp_hotel_need: 'أحتاج فندق', tp_cin: 'تاريخ الدخول', tp_cout: 'تاريخ الخروج', tp_hname: 'اسم الفندق', tp_htel: 'رقم الفندق', tp_add_hotel: '+ أضف فندق ثاني', tp_acc: 'جهة التكلفة', tp_own: 'حساب الفرع (RYD)', tp_tr: 'تحويل (رمز القسم)', tp_sec: 'رمز القسم', tp_leg: 'رحلة', remove: 'حذف', e_need_purpose: 'اكتب الغرض من الانتداب.', e_need_reason: 'اكتب سبب ترحيل الإجازة.', e_need_leg: 'اختر وسيلة السفر وعبّي تاريخ الذهاب ومن وين وإلى وين.',
      carry: 'ترحيل إجازة', carry_sub: 'تحتفظ بالأيام المتبقية 3 أشهر إضافية', carry_days: 'عدد الأيام المطلوب ترحيلها', carry_hint: 'أيام الإجازة السنوية اللي ما استخدمتها وتبي تحتفظ فيها. إذا انعتمد الطلب تقدر تستخدمها خلال 3 أشهر من بداية سنة إجازتك الجديدة.', ok_carry: 'شكرا {name}. وصل طلب ترحيل {days} يوم إلى الموارد البشرية.', form_how: 'نموذج الإجازة', mode_fill: 'تعبئة هنا', mode_upload: 'رفع النموذج', in_out: 'داخل / خارج', inside: 'داخل المملكة', outside: 'خارج المملكة', contact: 'رقم التواصل أثناء الإجازة', sign_name: 'اسمك الكامل (كتوقيع)', sign_draw: 'ارسم توقيعك', optional: 'اختياري', clear: 'مسح', agree: 'أقر بأن البيانات أعلاه صحيحة.', e_need_name: 'اكتب اسمك الكامل.', e_need_agree: 'أشّر على مربع الإقرار.', e_bad_carry: 'اكتب عدد الأيام المطلوب ترحيلها.',
      q_kind: 'وش تبي تطلب؟', leave: 'إجازة', leave_sub: 'سنوية أو مرضية أو غيرها', trip_sub: 'داخلي أو خارجي', q_name: 'اختر اسمك', search_name: 'ابحث عن اسمك...', upload_form: 'ارفع نموذج الطلب المعتمد', upload_hint: 'اسحب نموذج Word أو PDF هنا، أو اضغط للاختيار', dates_hint: 'نفس التواريخ المكتوبة في النموذج، والموارد البشرية بتراجعها.', ok_email: 'بيوصلك إيميل بالقرار النهائي.', e_need_file: 'أرفق نموذج الطلب المعبأ.', e_upload: 'تعذر رفع الملف. حاول مرة أخرى.', title: 'طلب إجازة أو انتداب', sub: 'قدّم طلب الإجازة أو الانتداب.', new_tab: 'طلب جديد', track_tab: 'متابعة طلب',
      emp_no: 'الرقم الوظيفي', email: 'بريدك المسجل', who_hint: 'نستخدمها للتأكد من هويتك، ولازم تطابق سجلات الموارد البشرية.',
      type: 'نوع الطلب', annual: 'إجازة سنوية', sick: 'إجازة مرضية', emergency: 'إجازة اضطرارية', unpaid: 'إجازة بدون راتب', business_trip: 'انتداب', other: 'إجازة أخرى',
      start: 'تاريخ البداية', end: 'تاريخ النهاية', scope: 'نوع الانتداب', domestic: 'داخلي', international: 'خارجي', destination: 'الوجهة', purpose: 'الغرض', notes: 'ملاحظات للموارد البشرية (اختياري)',
      attach: 'إرفاق نموذج الطلب الموقع (اختياري)', attach_hint: 'PDF أو صورة، حتى 10 ميجابايت', submit: 'إرسال الطلب', sending: 'جاري الإرسال...',
      ok_title: 'تم استلام طلبك', ok_body: 'شكرا {name}. وصل طلبك لمدة {days} يوم إلى الموارد البشرية.', code: 'رقم المتابعة', copy: 'نسخ الرابط', copied: 'تم النسخ', track_now: 'تابع الطلب الآن', another: 'تقديم طلب آخر',
      track_code: 'رقم المتابعة', track_btn: 'عرض الحالة', track_hint: 'استخدم الرقم أو الرابط اللي وصلك بعد التقديم.',
      e_not_found: 'الرقم الوظيفي والبريد لا يطابقان سجلات الموارد البشرية. تأكد منهما أو تواصل مع الموارد البشرية.', e_locked: 'محاولات كثيرة. حاول بعد 15 دقيقة.', e_bad_dates: 'تأكد من التواريخ.', e_need_destination: 'أضف وجهة الانتداب.', e_code: 'لا يوجد طلب بهذا الرقم.', e_generic: 'حدث خطأ. حاول مرة أخرى.', e_file: 'حجم الملف أكبر من 10 ميجابايت.',
      s_submitted: 'تم التقديم', s_pending_hr: 'مراجعة الموارد البشرية', s_pending_reviewer: 'المراجعة', s_pending_manager: 'المدير المباشر', s_pending_gm: 'المدير العام', s_final: 'القرار النهائي',
      st_pending: 'قيد الإجراء', st_approved: 'معتمد', st_rejected: 'غير معتمد', st_cancelled: 'ملغى',
      waiting_at: 'الطلب الآن عند: {stage}', approved_msg: 'تم اعتماد طلبك. نتمنى لك وقتا طيبا.', rejected_msg: 'لم يعتمد الطلب في مرحلة {stage}.', reason: 'السبب', days: 'يوم', hello: 'أهلا {name}', bal_before: 'الرصيد قبل الطلب', this_req: 'هذا الطلب', bal_after: 'الرصيد بعد الاعتماد', bal_now: 'الرصيد المتبقي', not_set: 'هذه الصفحة غير مهيأة بعد.'
    },
    ja: {
      d_have: '入力途中の申請があります。入力内容はこの端末に保存されています。', d_go: '続ける', d_new: '削除して新しく始める', d_sure: 'よろしいですか？', d_again: 'ファイルの選択や署名をしていた場合は、もう一度お願いします。', e_noconf: '確認できませんでした。入力内容は残っています。接続を確認して、もう一度お試しください。',
      choose: '選択', e_need_scope: '出張区分（国内・海外）を選んでください。', e_need_inout: 'サウジ国内か国外かを選んでください。',
      choose_type: '休暇の種類を選択', e_need_type: '休暇の種類を選んでください。',
      q1: '出張の目的は？', q2: '移動手段は？', q3: '往路', q4: '復路', q5: 'ホテルは必要ですか？', q6: '費用負担', q7: '出張費の前借りは必要ですか？', q8: '出張費用（精算）', adv_note: '前借申請は出発の2営業日前までに提出してください。', a_air: '交通費（航空・電車・バス）', a_otr: 'その他の交通費', a_hotel: '宿泊費', a_daily: '日当', a_other: 'その他（内容）', a_rem: '備考', a_total: '前借合計', st_now: '今入力する', st_later: '出張後', st_later_note: '出張後に領収書を人事に提出すれば、同じ申請に費用が追加されます。', s_air: '航空券（代理店・会社払い）', s_tb: '電車・バス', s_petrol: 'コーズウェイ・駐車・ガソリン', s_tel: '電話・インターネット', s_post: '郵送', s_days: '出張日数', s_allow: '日当', s_rate_d: '国内 1日160 SAR', s_rate_o: '海外 1日65 USD', s_hotel: '宿泊費（本人払い）', s_other: 'その他', s_onote: 'その他の内容', s_total: '費用総額', s_adv: '会社からの前金', s_topay: '本人への支払額', s_agent: '代理店への支払', s_others3: 'その他', sar: 'SAR', tp_from: '出発地', tp_to: '到着地', tp_dtime: '出発時刻', tp_atime: '到着時刻', tp_back_same: '同じ手段で戻る', tp_one_way: '片道のみ', yes: 'はい', no: 'いいえ', tp_extra: '+ 経由地を追加', tp_stop: '区間', tp_ph_purpose: '例：ジュベイル工場訪問', tp_riyadh: 'Riyadh', tp_optional: '任意',
      tp_title: '出張申請書', tp_dept: '役職 / 部署', tp_purpose: '出張目的', tp_legs: 'フライト・車の情報', tp_mode: '手段', m_car: '車', m_flight: '飛行機', m_train: '電車', m_bus: 'バス', tp_fno: '便名', tp_dep: '出発', tp_arr: '到着', tp_date: '日付', tp_time: '時刻', tp_place: '場所', tp_add_leg: '+ 区間を追加', tp_hotel: '宿泊', tp_hotel_need: 'ホテルが必要', tp_cin: 'チェックイン', tp_cout: 'チェックアウト', tp_hname: 'ホテル名', tp_htel: 'ホテル電話番号', tp_add_hotel: '+ ホテルを追加', tp_acc: '費用負担', tp_own: '自部署（RYD）', tp_tr: '付替（部署コード）', tp_sec: '部署コード', tp_leg: '区間', remove: '削除', e_need_purpose: '出張目的を入力してください。', e_need_reason: '繰越の理由を入力してください。', e_need_leg: '出発日と出発地を含む区間を1つ以上入力してください。',
      carry: '休暇繰越', carry_sub: '未使用日数をさらに3か月保持', carry_days: '繰越する日数', carry_hint: '使い切れなかった年次休暇です。承認されると、新しい休暇年度の開始から3か月以内に使えます。', ok_carry: '{name}さん、ありがとうございます。{days}日の繰越申請を人事に送信しました。', form_how: '休暇申請書', mode_fill: 'ここで記入', mode_upload: '申請書をアップロード', in_out: '国内 / 国外', inside: 'サウジ国内', outside: 'サウジ国外', contact: '休暇中の連絡先', sign_name: '氏名（署名として）', sign_draw: '署名を描く', optional: '任意', clear: 'クリア', agree: '上記の内容に相違ありません。', e_need_name: '氏名を入力してください。', e_need_agree: '確認欄にチェックしてください。', e_bad_carry: '繰越日数を入力してください。',
      q_kind: '申請の種類を選んでください', leave: '休暇', leave_sub: '年次、病気、その他', trip_sub: '国内または海外', q_name: 'お名前を選んでください', search_name: '名前を検索...', upload_form: '承認済み申請書をアップロード', upload_hint: 'WordまたはPDFの申請書をここにドロップ、またはタップして選択', dates_hint: '申請書と同じ日付を入力してください。人事が確認します。', ok_email: '最終結果はメールでお知らせします。', e_need_file: '記入済みの申請書を添付してください。', e_upload: 'ファイルをアップロードできませんでした。もう一度お試しください。', title: '休暇・出張申請', sub: '休暇または出張の申請を提出します。', new_tab: '新規申請', track_tab: '申請状況の確認',
      emp_no: '社員番号', email: '登録メールアドレス', who_hint: 'ご本人確認に使用します。人事の登録情報と一致している必要があります。',
      type: '申請の種類', annual: '年次休暇', sick: '病気休暇', emergency: '緊急休暇', unpaid: '無給休暇', business_trip: '出張', other: 'その他の休暇',
      start: '開始日', end: '終了日', scope: '出張区分', domestic: '国内', international: '海外', destination: '行き先', purpose: '目的', notes: '人事への連絡事項（任意）',
      attach: '署名済み申請書を添付（任意）', attach_hint: 'PDFまたは写真、10MBまで', submit: '申請する', sending: '送信中...',
      ok_title: '申請を受け付けました', ok_body: '{name}さん、ありがとうございます。{days}日間の申請を人事に送信しました。', code: '受付番号', copy: 'リンクをコピー', copied: 'コピーしました', track_now: '状況を確認', another: '別の申請をする',
      track_code: '受付番号', track_btn: '状況を確認', track_hint: '申請後に表示された番号またはリンクを使用してください。',
      e_not_found: '社員番号とメールアドレスが登録情報と一致しません。確認するか人事にお問い合わせください。', e_locked: '試行回数が多すぎます。15分後に再度お試しください。', e_bad_dates: '日付を確認してください。', e_need_destination: '出張の行き先を入力してください。', e_code: 'この番号の申請は見つかりません。', e_generic: 'エラーが発生しました。もう一度お試しください。', e_file: 'ファイルが10MBを超えています。',
      s_submitted: '提出', s_pending_hr: '人事確認', s_pending_reviewer: 'レビュー', s_pending_manager: '直属の上司', s_pending_gm: 'ゼネラルマネージャー', s_final: '最終決定',
      st_pending: '処理中', st_approved: '承認', st_rejected: '不承認', st_cancelled: '取消',
      waiting_at: '現在の段階：{stage}', approved_msg: '申請は承認されました。', rejected_msg: '{stage}の段階で承認されませんでした。', reason: '理由', days: '日', hello: '{name}さん', bal_before: '申請前の残日数', this_req: '今回の申請', bal_after: '承認後の残日数', bal_now: '残日数', not_set: 'このページはまだ設定されていません。'
    }
  };
  let lang = localStorage.getItem('hr_lang') || C.DEFAULT_LANG || 'en';
  const t = (k, v) => { let s = (T[lang] && T[lang][k]) || T.en[k] || k; if (v) Object.keys(v).forEach((x) => (s = s.split('{' + x + '}').join(v[x]))); return s; };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const loc = () => (lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : lang === 'ja' ? 'ja-JP' : 'en-GB');
  const fd = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }); };
  const fdt = (s) => new Date(s).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' });
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const credit = () => { const c = C.CREDIT || ''; return typeof c === 'string' ? c : c[lang] || c.en || ''; };
  const ic = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
  };
  let sb = null, tab = 'new', lastTrack = new URLSearchParams(location.search).get('track') || '';
  lastTrack = ''; tab = 'new';

  const setLang = (l) => {
    lang = l;
    localStorage.setItem('hr_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t('title')} | Marubeni`;
  };
  const trackUrl = (code) => location.href.split('?')[0].split('#')[0] + '?track=' + code;

  function shell(inner) {
    document.body.className = 'r-body';
    document.body.innerHTML = `
      <div class="r-wrap">
        <div class="r-head"><img src="marubeni-logo.png" alt="Marubeni"><div class="lang-sel">${['en', 'ja', 'ar'].map((l) => `<button data-lang="${l}" class="${lang === l ? 'on' : ''}">${{ en: 'EN', ja: '日本語', ar: 'عربي' }[l]}</button>`).join('')}</div></div>
        <div class="r-card">
          <div class="r-icon">${ic.cal}</div>
          <h1>${t('title')}</h1><p class="muted">${t('sub')}</p>
          <div style="height:14px"></div>
          <div id="rb">${inner}</div>
        </div>
        <div class="x-foot">${esc(credit())}</div>
      </div>`;
    $$('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); render(); }));
    $$('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; render(); }));
  }

  let emps = null, pickKind = null, pickEmp = '', ltypes = null;

  // ---------------------------------------------------------------- drafts
  // What is filled in is kept per request type, so changing the language, the name or the type does not clear it.
  // Text and choices also stay on this device until the request is sent. The file and the signature are kept only while the page is open.
  const DK = 'lv_draft';
  let F = {}, offer = null, again = false;
  const unsent = () => Object.keys(F).some((k) => F[k].touched);
  function saveDraft() {
    if (offer) return;
    try {
      if (!unsent()) { localStorage.removeItem(DK); return; }
      const forms = {};
      Object.keys(F).forEach((k) => { if (F[k].touched) forms[k] = { v: F[k].v, auto: F[k].auto, mode: F[k].mode, TR: F[k].TR, touched: true }; });
      localStorage.setItem(DK, JSON.stringify({ kind: forms[pickKind] ? pickKind : Object.keys(forms)[0], emp: pickEmp, forms }));
    } catch (e) { /* the page still keeps it while open */ }
  }
  function readDraft() { try { const d = JSON.parse(localStorage.getItem(DK) || 'null'); return d && d.forms && Object.keys(d.forms).length ? d : null; } catch (e) { return null; } }
  window.addEventListener('beforeunload', (e) => { if (unsent()) { saveDraft(); e.preventDefault(); e.returnValue = ''; } });
  const net = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]).catch((error) => ({ error }));
  function renderOffer() {
    shell(`<div class="alert info" style="display:block">${t('d_have')}</div><div class="flex mt" style="flex-wrap:wrap"><button type="button" class="btn primary" id="dgo">${t('d_go')}</button><button type="button" class="btn" id="dnew">${t('d_new')}</button></div>`);
    $('#dgo').onclick = () => { F = offer.forms; pickKind = offer.kind; pickEmp = offer.emp || ''; offer = null; again = true; render(); };
    $('#dnew').onclick = (e) => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('d_sure'); b.style.color = 'var(--red)'; return; } offer = null; saveDraft(); render(); };
  }
  const kindName = (k) => { const x = (ltypes || []).find((y) => y.code === k); return x ? x[lang] || x.en : t(k); };
  function render() {
    if (tab === 'track') return renderTrack();
    if (offer) return renderOffer();
    const kindCard = (k, icon, label, sub) => `<button type="button" class="r-kind ${pickKind === k ? 'on' : ''}" data-k="${k}"><span class="r-kic">${icon}</span><b>${label}</b><small>${sub}</small></button>`;
    shell(`<div class="r-stepper"><span class="${pickKind ? 'done' : 'now'}">1</span><i></i><span class="${pickEmp ? 'done' : pickKind ? 'now' : ''}">2</span><i></i><span class="${pickEmp ? 'now' : ''}">3</span></div>
      <h3 class="r-q">${t('q_kind')}</h3>
      <div class="r-kinds">${kindCard('leave', ic.cal, t('leave'), t('leave_sub'))}${kindCard('business_trip', ic.plane, t('business_trip'), t('trip_sub'))}${kindCard('carry_over', ic.cal, t('carry'), t('carry_sub'))}</div>
      <div id="r2"></div>`);
    $$('[data-k]').forEach((b) => (b.onclick = () => { pickKind = b.dataset.k; saveDraft(); render(); }));
    if (!pickKind) return;
    const nm = (x) => (lang === 'ar' && x.name_ar ? x.name_ar : x.name_en);
    const step2 = () => `<h3 class="r-q">${t('q_name')}</h3>
      <select class="select input r-name" id="nsel"><option value="">${t('q_name')}</option>${(emps || []).slice().sort((a, b) => nm(a).localeCompare(nm(b))).map((x) => `<option value="${x.id}" ${x.id === pickEmp ? 'selected' : ''}>${esc(nm(x))}</option>`).join('')}</select>
      <div id="r3"></div>`;
    const box = $('#r2');
    const draw2 = () => {
      box.innerHTML = step2();
      const sel = $('#nsel');
      sel.onchange = () => { if (!sel.value) return; pickEmp = sel.value; saveDraft(); $$('.r-stepper span')[1].className = 'done'; $$('.r-stepper span')[2].className = 'now'; draw3(); };
      if (pickEmp && (emps || []).some((x) => x.id === pickEmp)) draw3();
    };
    const draw3 = () => {
      const who = (emps || []).find((x) => x.id === pickEmp);
      const carry = pickKind === 'carry_over';
      $('#r3').innerHTML = `<div class="r-who">${t('hello', { name: esc(nm(who).split(' ')[0]) })} 👋</div>
        <form class="form" id="rf">
          <div class="field full"><label>${pickKind === 'business_trip' ? t('tp_title') : t('form_how')}</label><div class="r-seg"><button type="button" data-mode="fill" class="on">${t('mode_fill')}</button><button type="button" data-mode="upload">${t('mode_upload')}</button></div></div>
          <div class="field full hidden" id="upbox"><label>${t('upload_form')} *</label><label class="drop" id="dz" style="padding:20px">${ic.up}<b id="fn">${t('upload_hint')}</b><small class="muted" id="fs">${t('attach_hint')}</small><input type="file" name="file" class="hidden" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label></div>
          ${pickKind === 'leave' ? `<div class="field full"><label>${t('type')} *</label><select class="select input" name="kind" required><option value="">${t('choose_type')}</option>${(ltypes || []).filter((x) => x.code !== 'business_trip' && x.code !== 'carry_over').map((x) => `<option value="${esc(x.code)}">${esc(x[lang] || x.en)}</option>`).join('')}</select></div>` : `<input type="hidden" name="kind" value="${pickKind}">`}
          ${carry ? `<div class="field full"><label>${t('carry_days')} *</label><input class="input" type="number" name="cdays" min="0.5" step="0.5" required><span class="hint">${t('carry_hint')}</span></div>` : `
          <div class="field"><label>${t('start')} *</label><input class="input" type="date" name="start" required></div>
          <div class="field"><label>${t('end')} *</label><input class="input" type="date" name="end" required></div>
          <div class="full hint muted small" style="margin-top:-6px">${t('dates_hint')}</div>`}
          ${pickKind === 'business_trip' ? `<div class="field"><label>${t('scope')} *</label><select class="select input" name="scope" required><option value="">${t('choose')}</option><option value="domestic">${t('domestic')}</option><option value="international">${t('international')}</option></select></div><div class="field"><label>${t('destination')} *</label><input class="input" name="destination" required></div>` : ''}
          <div class="full" id="fillbox"><div class="form">
            ${pickKind === 'business_trip' ? '<div class="full" id="tripbox"></div>' : ''}
            ${pickKind === 'leave' ? `<div class="field"><label>${t('in_out')} *</label><select class="select input" name="inout"><option value="">${t('choose')}</option><option value="Inside KSA">${t('inside')}</option><option value="Outside KSA">${t('outside')}</option></select></div>
            <div class="field"><label>${t('contact')}</label><input class="input" name="contact" inputmode="tel"></div>` : ''}
            <div class="field full"><label>${t('sign_name')} *</label><input class="input" name="signed_name" value="${esc(who ? who.name_en || '' : '')}"></div>
            <div class="field full"><label>${t('sign_draw')} <span class="muted small">(${t('optional')})</span></label><canvas id="sig" class="r-sig" width="600" height="160"></canvas><button type="button" class="btn ghost sm" id="sigclr" style="margin-top:6px">${t('clear')}</button></div>
            <label class="full r-check"><input type="checkbox" name="agree"> <span>${t('agree')}</span></label>
          </div></div>
          <div class="field full"><label>${carry ? t('reason') + ' *' : t('notes')}</label><textarea class="input" name="notes" style="min-height:70px"></textarea></div>
          <div class="full" id="rerr"></div>
          <div class="full"><button class="btn primary block" type="submit">${t('submit')}</button></div>
        </form>`;
      const f = $('#rf');
      const kind0 = pickKind, M = (F[kind0] = F[kind0] || {});
      let mode = M.mode || 'fill';
      const named = () => [...f.elements].filter((x) => x.name && x.type !== 'file' && x.type !== 'hidden');
      const keep = () => { M.touched = true; M.v = {}; named().forEach((x) => { M.v[x.name] = x.type === 'checkbox' ? x.checked : x.value; }); saveDraft(); };
      // put back what was filled in; the printed name follows the chosen employee unless it was typed by hand
      const auto = f.signed_name.value;
      if (M.v) named().forEach((x) => { if (!(x.name in M.v) || (x.name === 'signed_name' && M.v.signed_name === M.auto)) return; if (x.type === 'checkbox') x.checked = M.v[x.name]; else x.value = M.v[x.name]; });
      M.auto = auto;
      if (M.v) keep();
      f.addEventListener('input', keep);
      f.addEventListener('change', keep);
      f.addEventListener('click', (e) => { if (e.target.closest('button') && !e.target.closest('[type=submit]')) setTimeout(() => { if (f.isConnected && F[kind0] === M) keep(); }, 0); });
      const TR = M.TR = M.TR || { purpose: '', mode: '', go: { d: '', t: '', at: '', from: 'Riyadh', to: '', fno: '' }, back: true, ret: { d: '', t: '', at: '', fno: '' }, extra: [], hotel: null, h: { cin: '', cout: '', name: '', tel: '' }, acc: 'own', sec: '', adv: null, a: { air: '', otr: '', hotel: '', daily: '', other: '', rem: '' }, st: null, s: { air: '', tb: '', petrol: '', tel: '', post: '', hotel: '', other: '', onote: '', days: '', rem: '' } };
      const tripDays = () => { const a = f.start && f.start.value, b = f.end && f.end.value; if (!a || !b) return 0; return Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5) + 1); };
      const money = () => window.tripMoney(TR.adv ? TR.a : null, TR.st === 'now' ? TR.s : null, (f.scope && f.scope.value) || 'domestic', tripDays());
      const fmt = (v) => (Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const legsOf = () => {
        const g = TR.go, out = [{ mode: TR.mode, fno: g.fno, dd: g.d, dt: g.t, dp: g.from, ad: g.d, at: g.at, ap: g.to }];
        TR.extra.forEach((x) => out.push({ mode: TR.mode, fno: x.fno, dd: x.d, dt: x.t, dp: x.from, ad: x.d, at: x.at, ap: x.to }));
        if (TR.back) { const last = out[out.length - 1]; out.push({ mode: TR.mode, fno: TR.ret.fno, dd: TR.ret.d, dt: TR.ret.t, dp: last.ap, ad: TR.ret.d, at: TR.ret.at, ap: g.from }); }
        return out.filter((l) => l.dd || l.dp || l.ap);
      };
      const drawTrip = () => {
        const tb = $('#tripbox');
        if (!tb) return;
        if (!document.getElementById('rtripcss')) { const st = document.createElement('style'); st.id = 'rtripcss'; st.textContent = '@keyframes rtIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.r-trip{border:1px solid var(--line);border-radius:16px;padding:16px;background:#FCFCFE}.r-trip-h{font-weight:800;font-size:15px;margin-bottom:6px;line-height:1.4}.r-q2{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;margin:16px 0 8px;line-height:1.4}.r-q2 i{font-style:normal;width:22px;height:22px;border-radius:50%;background:var(--red);color:#fff;font-size:12px;display:grid;place-items:center;flex:none}.r-sec{animation:rtIn .25s ease both}.r-sec.hidden{display:none}.r-chips{display:flex;flex-wrap:wrap;gap:8px}.r-chip{border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:9px 16px;font:inherit;font-size:14px;cursor:pointer;line-height:1.35}.r-chip.on{background:var(--red);border-color:var(--red);color:#fff}.r-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.r-g2 .field label{font-size:12px}.r-leg{border:1px solid var(--line);border-radius:14px;padding:12px;background:#fff;margin-top:8px}.r-leg-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:13px;line-height:1.4}.r-note{background:#FFF8E6;border:1px solid #F3E2B3;color:#7A5A00;border-radius:12px;padding:9px 12px;font-size:12.5px;margin-top:8px;line-height:1.5}.r-money{border:1px solid var(--line);border-radius:14px;background:#fff;padding:8px 12px;margin-top:8px}.r-mrow{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed var(--line)}.r-mrow span{flex:1;font-size:13px;line-height:1.35}.r-mrow span small{display:block;color:var(--muted);font-size:11px}.r-mrow .input{width:120px;flex:none;text-align:end;padding:8px 10px}.r-mrow em{font-style:normal;font-size:11px;color:var(--muted);width:30px}.r-mtot{margin-top:8px;background:#F7F8FB;border-radius:10px;padding:8px 12px;font-size:13px}.r-mtot>span,.r-mtot div span{color:var(--muted)}.r-mtot,.r-mtot div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}.r-mtot div{width:100%;padding:3px 0}.r-mtot small{width:100%;text-align:end;color:var(--muted)}.r-mtot .big{border-top:1px solid var(--line);margin-top:4px;padding-top:6px;font-size:14.5px}.r-mtot .big b{color:var(--red)}.r-addrow{width:100%;border:1.5px dashed #D8CFE6;background:#fff;border-radius:12px;padding:9px;font:inherit;font-size:13px;font-weight:700;color:var(--red);cursor:pointer;margin-top:8px}'; document.head.appendChild(st); }
        const modes = ['car', 'flight', 'train', 'bus'];
        const fl = TR.mode === 'flight';
        const legBox = (o, key, withFrom) => `<div class="r-g2">
          ${withFrom ? `<div class="field"><label>${t('tp_from')}</label><input class="input" data-o="${key}" data-k="from" value="${esc(o.from)}"></div><div class="field"><label>${t('tp_to')}</label><input class="input" data-o="${key}" data-k="to" value="${esc(o.to)}"></div>` : ''}
          <div class="field"><label>${t('tp_date')}</label><input class="input" type="date" data-o="${key}" data-k="d" value="${o.d}"></div>
          <div class="field"><label>${t('tp_dtime')}</label><input class="input" type="time" data-o="${key}" data-k="t" value="${o.t}"></div>
          <div class="field"><label>${t('tp_atime')} <span class="muted small">(${t('tp_optional')})</span></label><input class="input" type="time" data-o="${key}" data-k="at" value="${o.at}"></div>
          ${fl ? `<div class="field"><label>${t('tp_fno')}</label><input class="input" data-o="${key}" data-k="fno" value="${esc(o.fno)}" dir="ltr"></div>` : ''}
        </div>`;
        tb.innerHTML = `<div class="r-trip">
          <div class="r-trip-h">${t('tp_title')}</div>
          <div class="r-q2"><i>1</i>${t('q1')}</div>
          <textarea class="input" data-tr="purpose" style="min-height:54px" placeholder="${esc(t('tp_ph_purpose'))}">${esc(TR.purpose)}</textarea>
          <div class="r-sec" id="s2"><div class="r-q2"><i>2</i>${t('q2')}</div><div class="r-chips">${modes.map((m) => `<button type="button" class="r-chip ${TR.mode === m ? 'on' : ''}" data-mode2="${m}">${{ car: '🚗', flight: '✈️', train: '🚆', bus: '🚌' }[m]} ${t('m_' + m)}</button>`).join('')}</div></div>
          <div class="r-sec" id="s3"><div class="r-q2"><i>3</i>${t('q3')}</div>${legBox(TR.go, 'go', true)}
            ${TR.extra.map((x, i) => `<div class="r-leg"><div class="r-leg-h"><b>${t('tp_stop')} ${i + 2}</b><button type="button" class="btn ghost sm" data-xrm="${i}">${t('remove')}</button></div>${legBox(x, 'x' + i, true)}</div>`).join('')}
            ${TR.extra.length < 5 ? `<button type="button" class="r-addrow" data-xadd>${t('tp_extra')}</button>` : ''}</div>
          <div class="r-sec" id="s4"><div class="r-q2"><i>4</i>${t('q4')}</div><div class="r-chips"><button type="button" class="r-chip ${TR.back ? 'on' : ''}" data-back="1">${t('tp_back_same')}</button><button type="button" class="r-chip ${!TR.back ? 'on' : ''}" data-back="0">${t('tp_one_way')}</button></div>
            ${TR.back ? `<div style="margin-top:8px">${legBox(TR.ret, 'ret', false)}</div>` : ''}</div>
          <div class="r-sec" id="s5"><div class="r-q2"><i>5</i>${t('q5')}</div><div class="r-chips"><button type="button" class="r-chip ${TR.hotel === true ? 'on' : ''}" data-hotel="1">🏨 ${t('yes')}</button><button type="button" class="r-chip ${TR.hotel === false ? 'on' : ''}" data-hotel="0">${t('no')}</button></div>
            ${TR.hotel ? `<div class="r-g2" style="margin-top:8px"><div class="field" style="grid-column:1/-1"><label>${t('tp_hname')}</label><input class="input" data-hh="name" value="${esc(TR.h.name)}"></div><div class="field"><label>${t('tp_cin')}</label><input class="input" type="date" data-hh="cin" value="${TR.h.cin}"></div><div class="field"><label>${t('tp_cout')}</label><input class="input" type="date" data-hh="cout" value="${TR.h.cout}"></div><div class="field" style="grid-column:1/-1"><label>${t('tp_htel')} <span class="muted small">(${t('tp_optional')})</span></label><input class="input" data-hh="tel" value="${esc(TR.h.tel)}" inputmode="tel" dir="ltr"></div></div>` : ''}</div>
          <div class="r-sec" id="s6"><div class="r-q2"><i>6</i>${t('q6')}</div><div class="r-chips"><button type="button" class="r-chip ${TR.acc === 'own' ? 'on' : ''}" data-acc="own">${t('tp_own')}</button><button type="button" class="r-chip ${TR.acc === 'transfer' ? 'on' : ''}" data-acc="transfer">${t('tp_tr')}</button></div>
            ${TR.acc === 'transfer' ? `<input class="input" style="margin-top:8px" data-tr="sec" value="${esc(TR.sec)}" placeholder="${esc(t('tp_sec'))}">` : ''}</div>
          <div class="r-sec" id="s7"><div class="r-q2"><i>7</i>${t('q7')}</div><div class="r-chips"><button type="button" class="r-chip ${TR.adv === true ? 'on' : ''}" data-adv="1">💵 ${t('yes')}</button><button type="button" class="r-chip ${TR.adv === false ? 'on' : ''}" data-adv="0">${t('no')}</button></div>
            ${TR.adv ? `<div class="r-note">${t('adv_note')}</div><div class="r-money">${['air', 'otr', 'hotel', 'daily', 'other'].map((k) => `<label class="r-mrow"><span>${t('a_' + k)}</span><input class="input" type="number" min="0" step="0.01" inputmode="decimal" data-am="${k}" value="${esc(TR.a[k])}" placeholder="0" dir="ltr"><em>${t('sar')}</em></label>`).join('')}
              <input class="input" data-am="rem" value="${esc(TR.a.rem)}" placeholder="${esc(t('a_rem'))}" style="margin-top:6px"><div class="r-mtot" id="advsum"></div></div>` : ''}</div>
          <div class="r-sec" id="s8"><div class="r-q2"><i>8</i>${t('q8')}</div><div class="r-chips"><button type="button" class="r-chip ${TR.st === 'now' ? 'on' : ''}" data-st="now">🧾 ${t('st_now')}</button><button type="button" class="r-chip ${TR.st === 'later' ? 'on' : ''}" data-st="later">${t('st_later')}</button></div>
            ${TR.st === 'later' ? `<div class="r-note">${t('st_later_note')}</div>` : ''}
            ${TR.st === 'now' ? `<div class="r-money">${['air', 'tb', 'petrol', 'tel', 'post', 'hotel'].map((k) => `<label class="r-mrow"><span>${t('s_' + k)}</span><input class="input" type="number" min="0" step="0.01" inputmode="decimal" data-sm="${k}" value="${esc(TR.s[k])}" placeholder="0" dir="ltr"><em>${t('sar')}</em></label>`).join('')}
              <label class="r-mrow"><span>${t('s_days')}<small>${(f.scope && f.scope.value) === 'international' ? t('s_rate_o') : t('s_rate_d')}</small></span><input class="input" type="number" min="0" step="1" inputmode="numeric" data-sm="days" value="${esc(TR.s.days)}" placeholder="${tripDays() || 0}" dir="ltr"><em>📅</em></label>
              <label class="r-mrow"><span>${t('s_other')}</span><input class="input" type="number" min="0" step="0.01" inputmode="decimal" data-sm="other" value="${esc(TR.s.other)}" placeholder="0" dir="ltr"><em>${t('sar')}</em></label>
              <input class="input" data-sm="onote" value="${esc(TR.s.onote)}" placeholder="${esc(t('s_onote'))}" style="margin-top:6px">
              <input class="input" data-sm="rem" value="${esc(TR.s.rem)}" placeholder="${esc(t('a_rem'))}" style="margin-top:6px"><div class="r-mtot" id="setsum"></div></div>` : ''}</div>
        </div>`;
        const obj = (k) => (k === 'go' ? TR.go : k === 'ret' ? TR.ret : TR.extra[+k.slice(1)]);
        $$('[data-tr]', tb).forEach((x) => (x.oninput = () => { TR[x.dataset.tr] = x.value; reveal(); }));
        $$('[data-o]', tb).forEach((x) => (x.oninput = () => { obj(x.dataset.o)[x.dataset.k] = x.value; reveal(); }));
        $$('[data-hh]', tb).forEach((x) => (x.oninput = () => { TR.h[x.dataset.hh] = x.value; }));
        $$('[data-mode2]', tb).forEach((b) => (b.onclick = () => { TR.mode = b.dataset.mode2; drawTrip(); }));
        $$('[data-back]', tb).forEach((b) => (b.onclick = () => { TR.back = b.dataset.back === '1'; drawTrip(); }));
        $$('[data-hotel]', tb).forEach((b) => (b.onclick = () => { TR.hotel = b.dataset.hotel === '1'; if (TR.hotel) { TR.h.cin = TR.h.cin || TR.go.d; TR.h.cout = TR.h.cout || TR.ret.d || (f.end && f.end.value) || ''; } drawTrip(); }));
        $$('[data-acc]', tb).forEach((b) => (b.onclick = () => { TR.acc = b.dataset.acc; drawTrip(); }));
        $$('[data-adv]', tb).forEach((b) => (b.onclick = () => { TR.adv = b.dataset.adv === '1'; drawTrip(); }));
        $$('[data-st]', tb).forEach((b) => (b.onclick = () => { TR.st = b.dataset.st; drawTrip(); }));
        $$('[data-am]', tb).forEach((x) => (x.oninput = () => { TR.a[x.dataset.am] = x.value; sums(); }));
        $$('[data-sm]', tb).forEach((x) => (x.oninput = () => { TR.s[x.dataset.sm] = x.value; sums(); }));
        sums();
        $$('[data-xrm]', tb).forEach((b) => (b.onclick = () => { const x = TR.extra[+b.dataset.xrm]; if ((x.to || x.t || x.at || x.fno) && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('d_sure'); b.style.color = 'var(--red)'; return; } TR.extra.splice(+b.dataset.xrm, 1); drawTrip(); }));
        const xa = $('[data-xadd]', tb);
        if (xa) xa.onclick = () => { const p = TR.extra.length ? TR.extra[TR.extra.length - 1] : TR.go; TR.extra.push({ d: p.d, t: '', at: '', from: p.to, to: '', fno: '' }); drawTrip(); };
        reveal();
      };
      const sums = () => {
        const m = money();
        const a = $('#advsum'); if (a) a.innerHTML = `<span>${t('a_total')}</span><b>${fmt(m.advTotal)} ${t('sar')}</b><small>= ${fmt(m.advTotal / 3.75)} USD</small>`;
        const s2 = $('#setsum'); if (s2) s2.innerHTML = `<div><span>${t('s_allow')} (${m.days} × ${fmt(m.rate)})</span><b>${fmt(m.allow)}</b></div><div><span>${t('s_total')}</span><b>${fmt(m.total)}</b></div>${m.advTotal ? `<div><span>${t('s_adv')}</span><b>- ${fmt(m.advTotal)}</b></div>` : ''}<div><span>${t('s_agent')}</span><b>${fmt(m.p2)}</b></div><div class="big"><span>${t('s_topay')}</span><b>${fmt(m.toPay)} ${t('sar')}</b></div>`;
      };
      const reveal = () => {
        const on = (id, v) => { const el = $('#' + id); if (el) el.classList.toggle('hidden', !v); };
        const a = !!TR.purpose.trim(), b = a && !!TR.mode, c = b && !!(TR.go.d && TR.go.from.trim() && TR.go.to.trim());
        on('s2', a); on('s3', b); on('s4', c); on('s5', c); on('s6', c && TR.hotel !== null); on('s7', c && TR.hotel !== null); on('s8', c && TR.hotel !== null);
      };
      drawTrip();
      if (pickKind === 'business_trip' && f.start) {
        f.start.addEventListener('change', () => { if (!TR.go.d) { TR.go.d = f.start.value; drawTrip(); } });
        f.end.addEventListener('change', () => { if (!TR.ret.d) { TR.ret.d = f.end.value; drawTrip(); } });
        f.start.addEventListener('change', () => sums()); f.end.addEventListener('change', () => sums());
        if (f.scope) f.scope.addEventListener('change', () => { if (TR.st === 'now') drawTrip(); else sums(); });
        if (f.destination) f.destination.addEventListener('input', () => { if (!TR.go.to || TR.go.to === TR._lastDest) { TR.go.to = f.destination.value; TR._lastDest = f.destination.value; const el = $('[data-o="go"][data-k="to"]'); if (el) el.value = TR.go.to; reveal(); } });
      }
      const setMode = (m) => { mode = M.mode = m; $$('[data-mode]', f).forEach((x) => x.classList.toggle('on', x.dataset.mode === m)); $('#upbox').classList.toggle('hidden', mode !== 'upload'); $('#fillbox').classList.toggle('hidden', mode !== 'fill'); };
      $$('[data-mode]', f).forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
      setMode(mode);
      const cv = $('#sig'); const cx = cv.getContext('2d'); let drawing = false, signed = false;
      cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.strokeStyle = '#1F2937';
      const pos = (e) => { const r = cv.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return [(p.clientX - r.left) * (cv.width / r.width), (p.clientY - r.top) * (cv.height / r.height)]; };
      const down = (e) => { e.preventDefault(); drawing = true; const [x, y] = pos(e); cx.beginPath(); cx.moveTo(x, y); };
      const move = (e) => { if (!drawing) return; e.preventDefault(); const [x, y] = pos(e); cx.lineTo(x, y); cx.stroke(); signed = true; };
      const up2 = () => { if (drawing && signed) { M.sig = cv.toDataURL('image/png'); M.touched = true; saveDraft(); } drawing = false; };
      if (M.sig) { const im = new Image(); im.onload = () => cx.drawImage(im, 0, 0); im.src = M.sig; signed = true; }
      cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', up2);
      cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up2);
      $('#sigclr').onclick = () => { cx.clearRect(0, 0, cv.width, cv.height); signed = false; M.sig = null; };
      const dz = $('#dz');
      const showFile = () => { const x = f.file.files[0]; M.file = x || null; $('#fn').textContent = x ? x.name : t('upload_hint'); $('#fs').textContent = x ? Math.round(x.size / 1024) + ' KB' : t('attach_hint'); dz.classList.toggle('over', !!x); };
      const putFile = () => { const dt = new DataTransfer(); dt.items.add(M.file); f.file.files = dt.files; };
      if (M.file) { putFile(); showFile(); }
      f.file.onchange = () => { if (!f.file.files[0] && M.file) putFile(); showFile(); };   // cancelling the file window keeps the chosen file
      if (again) { again = false; $('#rerr').innerHTML = `<div class="alert info">${t('d_again')}</div>`; }
      dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); };
      dz.ondrop = (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) { const dt = new DataTransfer(); dt.items.add(e.dataTransfer.files[0]); f.file.files = dt.files; showFile(); keep(); } };
      f.onsubmit = async (e) => {
        e.preventDefault();
        const btn = $('button[type=submit]', f);
        const err = (k) => { $('#rerr').innerHTML = `<div class="alert err">${esc(t(k))}</div>`; btn.disabled = false; btn.textContent = t('submit'); $('.r-wrap').inert = false; };
        let path = null, form = null;
        if (!f.kind.value) return err('e_need_type');
        if (f.scope && !f.scope.value) return err('e_need_scope');
        if (!carry && f.end.value < f.start.value) return err('e_bad_dates');
        if (carry && mode !== 'upload' && !f.notes.value.trim()) return err('e_need_reason');
        if (mode === 'upload') {
          const file = f.file.files[0];
          if (!file) return err('e_need_file');
          if (file.size > 10 * 1024 * 1024) return err('e_file');
        } else {
          if (f.inout && !f.inout.value) return err('e_need_inout');
          if (!f.signed_name.value.trim()) return err('e_need_name');
          if (!f.agree.checked) return err('e_need_agree');
          if (pickKind === 'business_trip') {
            if (!TR.purpose.trim()) return err('e_need_purpose');
            if (!TR.mode || !TR.go.d || !TR.go.from.trim() || !TR.go.to.trim()) return err('e_need_leg');
          }
          form = { signed_name: f.signed_name.value.trim(), in_out: f.inout ? f.inout.value : null, contact: f.contact ? f.contact.value.trim() : null, signature: signed ? cv.toDataURL('image/png') : null, signed_at: new Date().toISOString() };
          if (pickKind === 'business_trip') form.trip = { purpose: TR.purpose.trim(), legs: legsOf(), hotels: TR.hotel ? [TR.h] : [], account: TR.acc, sec: TR.acc === 'transfer' ? TR.sec.trim() : '', adv: TR.adv ? Object.assign({}, TR.a) : null, set: TR.st === 'now' ? Object.assign({}, TR.s, { days: TR.s.days || String(tripDays() || '') }) : null, set_later: TR.st === 'later' };
        }
        btn.disabled = true;
        btn.textContent = t('sending');
        $('.r-wrap').inert = true;   // nothing can change while sending
        if (mode === 'upload') {
          const file = f.file.files[0];
          const safe = file.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-60);
          const rnd = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
          path = `incoming/${rnd}_${safe}`;
          const up = await net(sb.storage.from('leave-forms').upload(path, file, { upsert: false, contentType: file.type || undefined }), 120000);
          if (up.error) return err('e_upload');
        }
        const td = new Date().toISOString().slice(0, 10);
        const { data, error } = await net(sb.rpc('submit_leave_public', {
          p_employee: pickEmp, p_kind: f.kind.value, p_start: carry ? td : f.start.value, p_end: carry ? td : f.end.value, p_attachment: path,
          p_destination: f.destination ? f.destination.value : null, p_trip_scope: f.scope ? f.scope.value : null, p_notes: f.notes.value || null,
          p_form: form, p_carry_days: carry ? Number(f.cdays.value) : null
        }), 30000);
        if (error) return err('e_noconf');
        if (data && data.error) return err('e_' + data.error);
        delete F[kind0];
        saveDraft();   // sent: the draft is no longer needed
        $('.r-wrap').inert = false;
        try { sb.functions.invoke('send-emails'); } catch (e2) { /* ignore */ }
        $('#rb').innerHTML = `<div class="r-done"><div class="r-ok">${ic.ok}</div><h2>${t('ok_title')}</h2><p>${esc(t(carry ? 'ok_carry' : 'ok_body', { name: nm(who).split(' ')[0], days: data.days }))}</p>${data.has_email ? `<p class="small muted">${t('ok_email')}</p>` : ''}
          <button class="btn ghost mt" id="again">${t('another')}</button></div>`;
        $('#again').onclick = () => { pickKind = null; pickEmp = ''; render(); };
      };
    };
    if (emps) draw2();
    else {
      box.innerHTML = '<div class="spinner" style="margin:20px auto"></div>';
      Promise.all([sb.rpc('public_employee_list'), sb.rpc('public_leave_types')]).then(([a, b]) => { emps = a.data || (a.error ? null : []); ltypes = b.data || []; draw2(); });
    }
  }

  async function renderTrack() {
    shell(`<form class="flex" id="tf" style="flex-wrap:nowrap"><input class="input" name="code" placeholder="${t('track_code')}" value="${esc(lastTrack)}" dir="ltr" style="flex:1"><button class="btn primary" type="submit">${t('track_btn')}</button></form>
      <div class="small muted" style="margin-top:6px">${t('track_hint')}</div><div id="tr" class="mt"></div>`);
    $('#tf').onsubmit = (e) => { e.preventDefault(); lastTrack = $('#tf').code.value.trim(); history.replaceState(null, '', trackUrl(lastTrack)); load(); };
    if (lastTrack) load();
  }

  async function load() {
    const box = $('#tr');
    box.innerHTML = '<div class="spinner" style="margin:20px auto"></div>';
    const { data, error } = await sb.rpc('leave_status_public', { p_code: lastTrack });
    if (error || !data || data.error) { box.innerHTML = `<div class="alert err">${t(error ? 'e_generic' : 'e_code')}</div>`; return; }
    const d = data;
    const steps = ['pending_hr', 'pending_reviewer', ...(d.manager_step ? ['pending_manager'] : []), 'pending_gm'];
    const passed = new Set((d.steps || []).filter((s) => s.from).map((s) => s.from));
    const when = {};
    (d.steps || []).forEach((s) => { if (s.from) when[s.from] = s.at; });
    const sub = (d.steps || [])[0];
    const st = d.status;
    const nm = lang === 'ar' ? d.name_ar : d.name_en;
    const row = (state, label, time, extra) => `<div class="r-step ${state}"><i>${state === 'done' ? ic.ok : state === 'no' ? ic.x : ''}</i><div><b>${esc(label)}</b>${time ? `<small>${fdt(time)}</small>` : ''}${extra || ''}</div></div>`;
    let rows = row('done', t('s_submitted'), sub && sub.at);
    steps.forEach((s) => {
      let state = '';
      if (st === 'rejected' && d.stage === s) state = 'no';
      else if (passed.has(s) && !(st === 'rejected' && d.stage === s)) state = 'done';
      else if (st === s) state = 'now';
      rows += row(state, t('s_' + s), state === 'done' || state === 'no' ? when[s] : null, state === 'no' && d.reason ? `<div class="r-reason"><small>${t('reason')}</small>${esc(d.reason)}</div>` : '');
    });
    const head = st === 'approved' ? `<div class="alert ok">${t('approved_msg')}</div>` : st === 'rejected' ? `<div class="alert err"><div><b>${t('rejected_msg', { stage: t('s_' + d.stage) })}</b>${d.reason ? `<br>${t('reason')}: ${esc(d.reason)}` : ''}</div></div>` : st === 'cancelled' ? `<div class="alert warn">${t('st_cancelled')}</div>` : `<div class="alert info">${t('waiting_at', { stage: t('s_' + st) })}</div>`;
    box.innerHTML = `<div class="r-sum"><div><small>${t('hello', { name: esc(nm) })}</small><b>${esc(kindName(d.kind))}${d.destination ? ' . ' + esc(d.destination) : ''}</b><span>${fd(d.start)} - ${fd(d.end)} . ${d.days} ${t('days')}</span></div><span class="badge ${st === 'approved' ? 'b-green' : st === 'rejected' ? 'b-red' : st === 'cancelled' ? 'b-grey' : 'b-amber'}">${t(st === 'approved' ? 'st_approved' : st === 'rejected' ? 'st_rejected' : st === 'cancelled' ? 'st_cancelled' : 'st_pending')}</span></div>
      ${head}${d.balance && !['rejected', 'cancelled'].includes(st) ? (() => { const bb = d.balance; const before = Number(bb.entitlement) + Number(bb.carry) - Number(bb.used); const after = d.balance_after != null ? Number(d.balance_after) : before - Number(d.days); return `<div class="r-bal"><div><small>${t('bal_before')}</small><b>${before}</b></div><div><small>${t('this_req')}</small><b>- ${d.days}</b></div><div><small>${t(st === 'approved' ? 'bal_now' : 'bal_after')}</small><b style="color:${after < 0 ? 'var(--red)' : 'var(--green)'}">${after}</b></div></div>`; })() : ''}<div class="r-steps">${rows}</div>`;
  }

  window.HRR = {
    start() {
      setLang(lang);
      if (!window.supabase || /YOUR-/.test((C.SUPABASE_URL || '') + (C.SUPABASE_ANON_KEY || ''))) {
        document.body.innerHTML = `<div class="x-login"><div class="x-login-card"><img src="marubeni-logo.png" alt="Marubeni"><p>${t('not_set')}</p></div></div>`;
        return;
      }
      sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      offer = readDraft();
      render();
    }
  };
})();
