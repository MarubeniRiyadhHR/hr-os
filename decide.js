/* HR OS | Marubeni Riyadh Branch
 * Approval page opened from the email link. No account needed.
 * Developed by Khadijah Kinanah
 */
(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const T = {
    en: {
      title: 'Leave and business trip approval', sub: 'Review the request below, then approve or reject it.',
      hello: 'Hello {name}', employee: 'Employee', type: 'Type', dates: 'Dates', days: 'days', destination: 'Destination', notes: 'Employee notes',
      form: 'Approved form', open_form: 'Open the form', no_form: 'No form attached',
      bal: 'Annual leave balance', bal_before: 'Available now', bal_this: 'This request', bal_after: 'After approval',
      history: 'What happened so far', submitted: 'Submitted', approved_by: 'Approved', rejected_by: 'Rejected',
      comment: 'Your comment', comment_hint: 'Optional when approving. Required when rejecting. The employee and HR will see it.',
      approve: 'Approve', reject: 'Reject', confirm_approve: 'Approve this request?', confirm_reject: 'Reject this request?',
      need_reason: 'Please write the reason for rejecting.', sending: 'Saving...',
      done_ok: 'Thank you. The request is approved.', done_no: 'Thank you. The request is rejected.', done_s: 'The employee and HR are informed by email. You can close this page.',
      already: 'This request has already been decided.', already_s: 'Current status: {st}. Nothing more is needed from you.',
      expired: 'This link has expired.', expired_s: 'Please ask HR to send the request again.',
      invalid: 'This link is not valid.', invalid_s: 'Please use the latest email you received.',
      err: 'Something went wrong. Please try again.',
      st_pending_hr: 'With HR', st_pending_reviewer: 'With reviewer', st_pending_manager: 'With manager', st_pending_gm: 'With General Manager', st_approved: 'Approved', st_rejected: 'Rejected', st_cancelled: 'Cancelled'
    },
    ar: {
      title: 'اعتماد الإجازات والانتدابات', sub: 'راجع الطلب، ثم اعتمده أو ارفضه.',
      hello: 'أهلاً {name}', employee: 'الموظف', type: 'النوع', dates: 'التاريخ', days: 'يوم', destination: 'الوجهة', notes: 'ملاحظات الموظف',
      form: 'النموذج المعتمد', open_form: 'فتح النموذج', no_form: 'ما فيه نموذج مرفق',
      bal: 'رصيد الإجازة السنوية', bal_before: 'المتاح الحين', bal_this: 'هذا الطلب', bal_after: 'بعد الاعتماد',
      history: 'مسار الطلب', submitted: 'تقديم الطلب', approved_by: 'موافقة', rejected_by: 'رفض',
      comment: 'ملاحظتك', comment_hint: 'اختيارية عند الموافقة، وإجبارية عند الرفض. يشوفها الموظف والموارد البشرية.',
      approve: 'موافقة', reject: 'رفض', confirm_approve: 'تعتمد هذا الطلب؟', confirm_reject: 'ترفض هذا الطلب؟',
      need_reason: 'اكتب سبب الرفض لو سمحت.', sending: 'جاري الحفظ...',
      done_ok: 'شكراً لك. تم اعتماد الطلب.', done_no: 'شكراً لك. تم رفض الطلب.', done_s: 'وصل الموظف والموارد البشرية إيميل بالقرار. تقدر تسكر الصفحة.',
      already: 'هذا الطلب انتهى القرار فيه.', already_s: 'حالته الحين: {st}. ما يحتاج منك شي.',
      expired: 'انتهت صلاحية هذا الرابط.', expired_s: 'اطلب من الموارد البشرية إعادة إرسال الطلب.',
      invalid: 'هذا الرابط غير صحيح.', invalid_s: 'استخدم آخر إيميل وصلك.',
      err: 'صار خطأ. جرب مرة ثانية.',
      st_pending_hr: 'عند الموارد البشرية', st_pending_reviewer: 'عند المراجعة', st_pending_manager: 'عند المدير المباشر', st_pending_gm: 'عند المدير العام', st_approved: 'معتمد', st_rejected: 'مرفوض', st_cancelled: 'ملغى'
    },
    ja: {
      title: '休暇・出張の承認', sub: '申請内容を確認し、承認または却下してください。',
      hello: '{name} 様', employee: '申請者', type: '休暇の種類', dates: '期間', days: '日間', destination: '出張先', notes: '申請者のコメント',
      form: '申請書', open_form: '申請書を開く', no_form: '添付なし',
      bal: '年次有給休暇の残日数', bal_before: '現在の残日数', bal_this: '今回の申請', bal_after: '承認後',
      history: 'これまでの経過', submitted: '申請', approved_by: '承認', rejected_by: '却下',
      comment: 'コメント', comment_hint: '承認時は任意、却下時は必須です。申請者と人事に表示されます。',
      approve: '承認', reject: '却下', confirm_approve: 'この申請を承認しますか？', confirm_reject: 'この申請を却下しますか？',
      need_reason: '却下の理由を入力してください。', sending: '保存中...',
      done_ok: 'ありがとうございます。申請を承認しました。', done_no: 'ありがとうございます。申請を却下しました。', done_s: '申請者と人事にメールで通知しました。このページは閉じていただいて構いません。',
      already: 'この申請はすでに処理済みです。', already_s: '現在の状態：{st}。これ以上のご対応は不要です。',
      expired: 'このリンクの有効期限が切れています。', expired_s: '人事に再送を依頼してください。',
      invalid: 'このリンクは無効です。', invalid_s: '最新のメールのリンクを使用してください。',
      err: 'エラーが発生しました。もう一度お試しください。',
      st_pending_hr: '人事確認中', st_pending_reviewer: 'レビュー中', st_pending_manager: '上司確認中', st_pending_gm: 'GM確認中', st_approved: '承認済み', st_rejected: '却下', st_cancelled: '取消済み'
    }
  };
  let lang = localStorage.getItem('hr_lang') || C.DEFAULT_LANG || 'en';
  const t = (k, v) => { let s = (T[lang] && T[lang][k]) || T.en[k] || k; if (v) Object.keys(v).forEach((x) => (s = s.split('{' + x + '}').join(v[x]))); return s; };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const loc = () => (lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : lang === 'ja' ? 'ja-JP' : 'en-GB');
  const fd = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  const fdt = (s) => new Date(s).toLocaleString(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const credit = () => { const c = C.CREDIT || ''; return typeof c === 'string' ? c : c[lang] || c.en || ''; };
  const I = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    stamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
  };
  const token = new URLSearchParams(location.search).get('t') || '';
  let sb = null, d = null, fileUrl = null, result = null;

  // the comment stays while this tab is open: after a language change, a failed send or a reload
  let noteText = null;
  const note = {
    key: () => 'hr_note_' + token,
    get: () => { if (noteText == null) { try { noteText = sessionStorage.getItem(note.key()) || ''; } catch (e) { noteText = ''; } } return noteText; },
    set: (v) => { noteText = v; try { if (v) sessionStorage.setItem(note.key(), v); else sessionStorage.removeItem(note.key()); } catch (e) { /* ignore */ } }
  };
  const setLang = (l) => { lang = l; try { localStorage.setItem('hr_lang', l); } catch (e) { /* ignore */ } document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = `${t('title')} | Marubeni`; };
  const name = (x) => (lang === 'ar' && x.name_ar ? x.name_ar : x.name_en);
  const kind = (x) => (lang === 'ar' ? x.kind_ar : lang === 'ja' ? x.kind_ja : x.kind_en);

  function shell(inner) {
    document.body.className = 'r-body';
    document.body.innerHTML = `
      <div class="r-wrap">
        <div class="r-head"><img src="marubeni-logo.png" alt="Marubeni"><div class="lang-sel">${['en', 'ja', 'ar'].map((l) => `<button data-lang="${l}" class="${lang === l ? 'on' : ''}">${{ en: 'EN', ja: '日本語', ar: 'عربي' }[l]}</button>`).join('')}</div></div>
        <div class="r-card">${inner}</div>
        <div class="x-foot">${esc(credit())}</div>
      </div>`;
    $$('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); render(); }));
  }
  const notice = (icon, tone, h, p) => shell(`<div class="r-done"><div class="r-ok" style="background:${tone[0]};color:${tone[1]}">${icon}</div><h2>${esc(h)}</h2><p>${esc(p)}</p></div>`);

  function render() {
    if (result) return notice(result === 'approved' ? I.check : I.x, result === 'approved' ? ['var(--green-soft)', 'var(--green)'] : ['var(--red-soft)', 'var(--red)'], t(result === 'approved' ? 'done_ok' : 'done_no'), t('done_s'));
    if (!d || d.error === 'invalid') return notice(I.x, ['var(--red-soft)', 'var(--red)'], t('invalid'), t('invalid_s'));
    if (d.state === 'expired') return notice(I.clock, ['var(--amber-soft)', 'var(--amber)'], t('expired'), t('expired_s'));
    if (d.state === 'done') return notice(I.stamp, ['var(--blue-soft)', 'var(--blue)'], t('already'), t('already_s', { st: t('st_' + d.status) }));
    const b = d.balance;
    const avail = b ? Number(b.entitlement) + Number(b.carry) - Number(b.used) : null;
    const hist = (d.history || []).map((h) => {
      const lbl = !h.from ? t('submitted') : h.to === 'rejected' ? t('rejected_by') : t('approved_by');
      return `<div class="r-step"><i style="background:${h.to === 'rejected' ? 'var(--red)' : 'var(--green)'};border-color:transparent;color:#fff">${h.to === 'rejected' ? I.x : I.check}</i><div><b>${esc(lbl)}</b><span>${esc(h.by || '')} . ${fdt(h.at)}</span>${h.note ? `<p style="margin:4px 0 0;color:var(--ink-2)">${esc(h.note)}</p>` : ''}</div></div>`;
    }).join('');
    shell(`
      <div class="r-icon">${I.stamp}</div>
      <h1>${t('title')}</h1><p class="muted">${t('hello', { name: esc(d.approver) })}. ${t('sub')}</p>
      <div class="r-sum" style="margin-top:16px"><div><small>${t('employee')}</small><b>${esc(name(d))}</b><span>${esc([d.title, d.department].filter(Boolean).join(' . '))}</span></div>
        <div style="text-align:end"><small>${t('type')}</small><b>${esc(kind(d))}</b><span>${d.destination ? esc(d.destination) : ''}</span></div></div>
      <div class="r-sum"><div><small>${t('dates')}</small><b>${fd(d.start)}</b><span>${fd(d.end)}</span></div><div style="text-align:end"><small>&nbsp;</small><b>${d.days} ${t('days')}</b></div></div>
      ${d.notes ? `<div class="r-sum"><div><small>${t('notes')}</small><span>${esc(d.notes)}</span></div></div>` : ''}
      ${b ? `<h3 class="r-q" style="margin-top:16px">${t('bal')}</h3><div class="r-bal"><div><small>${t('bal_before')}</small><b>${avail}</b></div><div><small>${t('bal_this')}</small><b>-${d.days}</b></div><div><small>${t('bal_after')}</small><b style="color:${avail - d.days < 0 ? 'var(--red)' : 'var(--green)'}">${avail - d.days}</b></div></div>` : ''}
      <div style="margin:14px 0">${d.attachment ? `<a class="btn" id="dform" href="#" target="_blank" rel="noopener">${I.file}<span>${t('open_form')}</span></a>` : `<span class="muted small">${t('no_form')}</span>`}</div>
      ${hist ? `<h3 class="r-q">${t('history')}</h3><div class="r-steps">${hist}</div>` : ''}
      <div class="field" style="margin-top:16px"><label>${t('comment')}</label><textarea class="input" id="dc" rows="3">${esc(note.get())}</textarea><span class="hint">${t('comment_hint')}</span></div>
      <div class="r-actions" style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
        <button class="btn green" id="dok" style="flex:1;min-height:48px;justify-content:center">${I.check}<span>${t('approve')}</span></button>
        <button class="btn" id="dno" style="flex:1;min-height:48px;justify-content:center;color:var(--red);border-color:#F3C2CB">${I.x}<span>${t('reject')}</span></button>
      </div>`);
    if ($('#dform')) $('#dform').onclick = async (e) => {
      e.preventDefault();
      const w = window.open('', '_blank');
      try {
        if (!fileUrl) { const { data: s, error } = await sb.storage.from('leave-forms').createSignedUrl(d.attachment, 600); if (error) throw error; fileUrl = s.signedUrl; }
        if (w) w.location = fileUrl; else location.href = fileUrl;
      } catch (err) { if (w) w.close(); alert(t('err')); }
    };
    $('#dc').oninput = () => note.set($('#dc').value);
    const act = async (approve) => {
      const c = $('#dc').value.trim();
      if (!approve && !c) { $('#dc').focus(); return alert(t('need_reason')); }
      if (!confirm(t(approve ? 'confirm_approve' : 'confirm_reject'))) return;
      $$('.r-actions .btn').forEach((x) => (x.disabled = true));
      try {
        const { data: r, error } = await sb.rpc('decide_submit', { t: token, approve, comment: c || null });
        if (error) throw error;
        if (r && r.error) { await load(); return; }
        note.set('');
        result = approve && r.status !== 'rejected' ? 'approved' : 'rejected';
        try { sb.functions.invoke('send-emails').catch(() => {}); } catch (e) { /* ignore */ }
        render();
      } catch (err) { $$('.r-actions .btn').forEach((x) => (x.disabled = false)); alert(t('err')); }
    };
    $('#dok').onclick = () => act(true);
    $('#dno').onclick = () => act(false);
  }

  async function load() {
    try {
      const { data: r, error } = await sb.rpc('decide_view', { t: token });
      if (error) throw error;
      d = r;
    } catch (e) { d = null; }
    render();
  }

  window.HRD = {
    start() {
      setLang(lang);
      sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      if (!token) { d = null; return render(); }
      shell('<div class="spinner"></div>');
      load();
    }
  };
})();
