(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const T = {
    en: {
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
        <div class="r-head"><img src="marubeni-logo.png" alt="Marubeni"><div class="lang-sel">${['en', 'ar', 'ja'].map((l) => `<button data-lang="${l}" class="${lang === l ? 'on' : ''}">${{ en: 'EN', ar: 'ع', ja: '日本' }[l]}</button>`).join('')}</div></div>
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
  const kindName = (k) => { const x = (ltypes || []).find((y) => y.code === k); return x ? x[lang] || x.en : t(k); };
  function render() {
    if (tab === 'track') return renderTrack();
    const kindCard = (k, icon, label, sub) => `<button type="button" class="r-kind ${pickKind === k ? 'on' : ''}" data-k="${k}"><span class="r-kic">${icon}</span><b>${label}</b><small>${sub}</small></button>`;
    shell(`<div class="r-stepper"><span class="${pickKind ? 'done' : 'now'}">1</span><i></i><span class="${pickEmp ? 'done' : pickKind ? 'now' : ''}">2</span><i></i><span class="${pickEmp ? 'now' : ''}">3</span></div>
      <h3 class="r-q">${t('q_kind')}</h3>
      <div class="r-kinds">${kindCard('leave', ic.cal, t('leave'), t('leave_sub'))}${kindCard('business_trip', ic.plane, t('business_trip'), t('trip_sub'))}${kindCard('carry_over', ic.cal, t('carry'), t('carry_sub'))}</div>
      <div id="r2"></div>`);
    $$('[data-k]').forEach((b) => (b.onclick = () => { pickKind = b.dataset.k; render(); }));
    if (!pickKind) return;
    const nm = (x) => (lang === 'ar' && x.name_ar ? x.name_ar : x.name_en);
    const step2 = () => `<h3 class="r-q">${t('q_name')}</h3>
      <input class="input" id="nsearch" placeholder="${t('search_name')}" autocomplete="off">
      <select class="select input mt" id="nsel" size="6" style="height:auto;min-height:0">${(emps || []).map((x) => `<option value="${x.id}" ${x.id === pickEmp ? 'selected' : ''}>${esc(nm(x))}</option>`).join('')}</select>
      <div id="r3"></div>`;
    const box = $('#r2');
    const draw2 = () => {
      box.innerHTML = step2();
      const sel = $('#nsel');
      $('#nsearch').oninput = (e) => {
        const q = e.target.value.toLowerCase();
        sel.innerHTML = (emps || []).filter((x) => (x.name_en + ' ' + (x.name_ar || '')).toLowerCase().includes(q)).map((x) => `<option value="${x.id}" ${x.id === pickEmp ? 'selected' : ''}>${esc(nm(x))}</option>`).join('');
      };
      sel.onchange = () => { pickEmp = sel.value; $$('.r-stepper span')[1].className = 'done'; $$('.r-stepper span')[2].className = 'now'; draw3(); };
      if (pickEmp) draw3();
    };
    const draw3 = () => {
      const who = (emps || []).find((x) => x.id === pickEmp);
      const carry = pickKind === 'carry_over';
      $('#r3').innerHTML = `<div class="r-who">${t('hello', { name: esc(nm(who).split(' ')[0]) })} 👋</div>
        <form class="form" id="rf">
          <div class="field full"><label>${t('form_how')}</label><div class="r-seg"><button type="button" data-mode="fill" class="on">${t('mode_fill')}</button><button type="button" data-mode="upload">${t('mode_upload')}</button></div></div>
          <div class="field full hidden" id="upbox"><label>${t('upload_form')} *</label><label class="drop" id="dz" style="padding:20px">${ic.up}<b id="fn">${t('upload_hint')}</b><small class="muted" id="fs">${t('attach_hint')}</small><input type="file" name="file" class="hidden" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label></div>
          ${pickKind === 'leave' ? `<div class="field full"><label>${t('type')}</label><select class="select input" name="kind">${(ltypes || []).filter((x) => x.code !== 'business_trip' && x.code !== 'carry_over').map((x) => `<option value="${esc(x.code)}">${esc(x[lang] || x.en)}</option>`).join('')}</select></div>` : `<input type="hidden" name="kind" value="${pickKind}">`}
          ${carry ? `<div class="field full"><label>${t('carry_days')} *</label><input class="input" type="number" name="cdays" min="0.5" step="0.5" required><span class="hint">${t('carry_hint')}</span></div>` : `
          <div class="field"><label>${t('start')} *</label><input class="input" type="date" name="start" required></div>
          <div class="field"><label>${t('end')} *</label><input class="input" type="date" name="end" required></div>
          <div class="full hint muted small" style="margin-top:-6px">${t('dates_hint')}</div>`}
          ${pickKind === 'business_trip' ? `<div class="field"><label>${t('scope')}</label><select class="select input" name="scope"><option value="domestic">${t('domestic')}</option><option value="international">${t('international')}</option></select></div><div class="field"><label>${t('destination')} *</label><input class="input" name="destination" required></div>` : ''}
          <div class="full" id="fillbox"><div class="form">
            ${pickKind === 'leave' ? `<div class="field"><label>${t('in_out')}</label><select class="select input" name="inout"><option value="">-</option><option value="Inside KSA">${t('inside')}</option><option value="Outside KSA">${t('outside')}</option></select></div>
            <div class="field"><label>${t('contact')}</label><input class="input" name="contact" inputmode="tel"></div>` : ''}
            <div class="field full"><label>${t('sign_name')} *</label><input class="input" name="signed_name" value="${esc(who ? who.name_en || '' : '')}"></div>
            <div class="field full"><label>${t('sign_draw')} <span class="muted small">(${t('optional')})</span></label><canvas id="sig" class="r-sig" width="600" height="160"></canvas><button type="button" class="btn ghost sm" id="sigclr" style="margin-top:6px">${t('clear')}</button></div>
            <label class="full r-check"><input type="checkbox" name="agree"> <span>${t('agree')}</span></label>
          </div></div>
          <div class="field full"><label>${t('notes')}</label><textarea class="input" name="notes" style="min-height:70px"></textarea></div>
          <div class="full" id="rerr"></div>
          <div class="full"><button class="btn primary block" type="submit">${t('submit')}</button></div>
        </form>`;
      const f = $('#rf');
      let mode = 'fill';
      $$('[data-mode]', f).forEach((b) => (b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]', f).forEach((x) => x.classList.toggle('on', x === b)); $('#upbox').classList.toggle('hidden', mode !== 'upload'); $('#fillbox').classList.toggle('hidden', mode !== 'fill'); }));
      const cv = $('#sig'); const cx = cv.getContext('2d'); let drawing = false, signed = false;
      cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.strokeStyle = '#1F2937';
      const pos = (e) => { const r = cv.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return [(p.clientX - r.left) * (cv.width / r.width), (p.clientY - r.top) * (cv.height / r.height)]; };
      const down = (e) => { e.preventDefault(); drawing = true; const [x, y] = pos(e); cx.beginPath(); cx.moveTo(x, y); };
      const move = (e) => { if (!drawing) return; e.preventDefault(); const [x, y] = pos(e); cx.lineTo(x, y); cx.stroke(); signed = true; };
      const up2 = () => { drawing = false; };
      cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', up2);
      cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up2);
      $('#sigclr').onclick = () => { cx.clearRect(0, 0, cv.width, cv.height); signed = false; };
      const dz = $('#dz');
      const showFile = () => { const x = f.file.files[0]; $('#fn').textContent = x ? x.name : t('upload_hint'); $('#fs').textContent = x ? Math.round(x.size / 1024) + ' KB' : t('attach_hint'); dz.classList.toggle('over', !!x); };
      f.file.onchange = showFile;
      dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); };
      dz.ondrop = (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) { const dt = new DataTransfer(); dt.items.add(e.dataTransfer.files[0]); f.file.files = dt.files; showFile(); } };
      f.onsubmit = async (e) => {
        e.preventDefault();
        const btn = $('button[type=submit]', f);
        const err = (k) => { $('#rerr').innerHTML = `<div class="alert err">${esc(t(k))}</div>`; btn.disabled = false; btn.textContent = t('submit'); };
        let path = null, form = null;
        if (!carry && f.end.value < f.start.value) return err('e_bad_dates');
        if (mode === 'upload') {
          const file = f.file.files[0];
          if (!file) return err('e_need_file');
          if (file.size > 10 * 1024 * 1024) return err('e_file');
        } else {
          if (!f.signed_name.value.trim()) return err('e_need_name');
          if (!f.agree.checked) return err('e_need_agree');
          form = { signed_name: f.signed_name.value.trim(), in_out: f.inout ? f.inout.value : null, contact: f.contact ? f.contact.value.trim() : null, signature: signed ? cv.toDataURL('image/png') : null, signed_at: new Date().toISOString() };
        }
        btn.disabled = true;
        btn.textContent = t('sending');
        if (mode === 'upload') {
          const file = f.file.files[0];
          const safe = file.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-60);
          const rnd = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
          path = `incoming/${rnd}_${safe}`;
          const up = await sb.storage.from('leave-forms').upload(path, file, { upsert: false, contentType: file.type || undefined });
          if (up.error) return err('e_upload');
        }
        const td = new Date().toISOString().slice(0, 10);
        const { data, error } = await sb.rpc('submit_leave_public', {
          p_employee: pickEmp, p_kind: f.kind.value, p_start: carry ? td : f.start.value, p_end: carry ? td : f.end.value, p_attachment: path,
          p_destination: f.destination ? f.destination.value : null, p_trip_scope: f.scope ? f.scope.value : null, p_notes: f.notes.value || null,
          p_form: form, p_carry_days: carry ? Number(f.cdays.value) : null
        });
        if (error) return err('e_generic');
        if (data && data.error) return err('e_' + data.error);
        try { sb.functions.invoke('send-emails'); } catch (e2) { /* ignore */ }
        $('#rb').innerHTML = `<div class="r-done"><div class="r-ok">${ic.ok}</div><h2>${t('ok_title')}</h2><p>${esc(t(carry ? 'ok_carry' : 'ok_body', { name: nm(who).split(' ')[0], days: data.days }))}</p>${data.has_email ? `<p class="small muted">${t('ok_email')}</p>` : ''}
          <button class="btn ghost mt" id="again">${t('another')}</button></div>`;
        $('#again').onclick = () => { pickKind = null; pickEmp = ''; render(); };
      };
    };
    if (emps) draw2();
    else {
      box.innerHTML = '<div class="spinner" style="margin:20px auto"></div>';
      Promise.all([sb.rpc('public_employee_list'), sb.rpc('public_leave_types')]).then(([a, b]) => { emps = a.data || []; ltypes = b.data || []; draw2(); });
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
      render();
    }
  };
})();
