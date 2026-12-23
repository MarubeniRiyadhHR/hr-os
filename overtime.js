(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const T = {
    en: {
      title: 'Overtime Record', who: 'Who are you?', who_sub: 'Tap your name to sign in', pw: 'Password', pw_ph: 'Enter your password', show: 'Show', hide: 'Hide',
      sign_in: 'Sign in', not_you: 'Not you?', signing: 'Signing in...', e_bad: 'Wrong password. Try again.', e_locked: 'Too many tries. Please wait 15 minutes or contact HR.',
      e_no_pw: 'You do not have a password yet. Ask Khadijah-san for one.', forgot: 'Forgot your password? Ask Khadijah-san to reset it.',
      set_title: 'Choose your own password', set_sub: 'This is your first sign in. Pick a password that is easy for you to remember.', new_pw: 'New password', new_pw2: 'Type it again',
      e_short: 'Use at least 4 characters.', e_match: 'The two passwords are not the same.', set_btn: 'Save and continue',
      hi: 'Hi {name}', logout: 'Sign out', tab_new: 'New trip', tab_rec: 'My record', this_cycle: 'This pay cycle', k_trips: 'Trips', k_hours: 'Hours', k_days: 'Days',
      which_day: 'Which day?', today: 'Today', yesterday: 'Yesterday', workday: 'Working day', weekend: 'Weekend', trips: 'Your trips for this day', trip: 'Trip', remove: 'Remove',
      start: 'Start time', end: 'End time', next_day: 'Ends after midnight (next day)', route: 'Where to?', pass: 'With who? (choose one or more)',
      comment: 'Comment', optional: 'optional', add_trip: '+ Add another trip', submit: 'Submit', sending: 'Sending...',
      total: '{n} trip(s) . {h} in total', need_times: 'Enter start and end time.', need_route: 'Choose where you went.',
      ok_title: 'Thank you, received!', ok_body: '{n} trip(s) recorded for {d}.', again: 'Add more', see_rec: 'See my record',
      edit: 'Edit', del: 'Delete', sure: 'Sure?', editing: 'Editing a saved trip', cancel: 'Cancel', save: 'Save changes', saved: 'Changes saved', deleted: 'Trip deleted',
      rec_none: 'No trips in this period yet.', dup: 'Duplicate', dup_title: 'Already entered before',
      dup_body: 'The trip(s) marked in red match an earlier entry exactly (same day, times and destination). Check your record before sending again.',
      back: 'Go back and check', send_anyway: 'Submit anyway', rec_note: 'You can edit or delete trips for {d} days. After that, contact HR.',
      e_generic: 'Something went wrong. Please try again.', e_locked_edit: 'This trip can no longer be changed. Please contact HR.', not_set: 'This page is not set up yet.',
      e_session: 'Please sign in again.', help: 'Need help? Contact Khadijah-san.', h: 'h', m: 'm', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      morning: 'Good morning', evening: 'Good evening',
      other: 'Other', other_route_ph: 'Type where you went', other_pass_ph: 'Type the name(s)', guest: 'Guest', guest_ph: 'Guest name', add_guest: '+ Add another guest', need_other: 'Type the destination.',
      kept: 'We kept what you typed before.', clear: 'Clear', e_notsaved: 'Not saved. What you typed is still here. Check the connection and try again.', out_unsent: 'You have trips that are not sent. Tap Sign out again to leave without them.'
    },
    ar: {
      title: 'سجل العمل الإضافي', who: 'مين أنت؟', who_sub: 'اضغط على اسمك عشان تدخل', pw: 'كلمة المرور', pw_ph: 'اكتب كلمة المرور', show: 'إظهار', hide: 'إخفاء',
      sign_in: 'دخول', not_you: 'مو أنت؟', signing: 'جاري الدخول...', e_bad: 'كلمة المرور غلط. حاول مرة ثانية.', e_locked: 'محاولات كثيرة. انتظر 15 دقيقة أو تواصل مع الموارد البشرية.',
      e_no_pw: 'ما عندك كلمة مرور للحين. اطلبها من خديجة.', forgot: 'نسيت كلمة المرور؟ اطلب من خديجة تعيد تعيينها.',
      set_title: 'اختر كلمة المرور حقتك', set_sub: 'هذا أول دخول لك. اختر كلمة مرور سهلة تتذكرها.', new_pw: 'كلمة المرور الجديدة', new_pw2: 'اكتبها مرة ثانية',
      e_short: 'لازم تكون 4 خانات على الأقل.', e_match: 'كلمتين المرور مو متطابقة.', set_btn: 'حفظ ومتابعة',
      hi: 'أهلا {name}', logout: 'تسجيل خروج', tab_new: 'مشوار جديد', tab_rec: 'سجلي', this_cycle: 'دورة الرواتب الحالية', k_trips: 'المشاوير', k_hours: 'الساعات', k_days: 'الأيام',
      which_day: 'أي يوم؟', today: 'اليوم', yesterday: 'أمس', workday: 'يوم عمل', weekend: 'ويكند', trips: 'مشاويرك في هذا اليوم', trip: 'مشوار', remove: 'حذف',
      start: 'وقت البداية', end: 'وقت النهاية', next_day: 'ينتهي بعد منتصف الليل (اليوم التالي)', route: 'وين رحت؟', pass: 'مع مين؟ (اختر واحد أو أكثر)',
      comment: 'ملاحظة', optional: 'اختياري', add_trip: '+ أضف مشوار ثاني', submit: 'إرسال', sending: 'جاري الإرسال...',
      total: '{n} مشوار . المجموع {h}', need_times: 'اكتب وقت البداية والنهاية.', need_route: 'اختر الوجهة.',
      ok_title: 'شكرا، تم الاستلام!', ok_body: 'تم تسجيل {n} مشوار ليوم {d}.', again: 'إضافة المزيد', see_rec: 'شوف سجلي',
      edit: 'تعديل', del: 'حذف', sure: 'متأكد؟', editing: 'تعديل مشوار محفوظ', cancel: 'إلغاء', save: 'حفظ التعديل', saved: 'تم حفظ التعديل', deleted: 'تم حذف المشوار',
      rec_none: 'ما فيه مشاوير في هذي الفترة.', dup: 'مكرر', dup_title: 'ترا هذا المشوار مُدخل سابقًا',
      dup_body: 'المشوار اللي باللون الأحمر مطابق لإدخال سابق (نفس اليوم والأوقات والوجهة). شيّك على سجلك قبل ما ترسله مرة ثانية.',
      back: 'ارجع وتأكد', send_anyway: 'أرسله على أي حال', rec_note: 'تقدر تعدل أو تحذف مشاويرك خلال {d} أيام. بعدها تواصل مع الموارد البشرية.',
      e_generic: 'صار خطأ، حاول مرة ثانية.', e_locked_edit: 'ما يمكن تعديل هذا المشوار الحين. تواصل مع الموارد البشرية.', not_set: 'هذه الصفحة غير مهيأة بعد.',
      e_session: 'سجل دخولك مرة ثانية.', help: 'تحتاج مساعدة؟ تواصل مع خديجة.', h: 'س', m: 'د', days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      morning: 'صباح الخير', evening: 'مساء الخير',
      other: 'أخرى', other_route_ph: 'اكتب وين رحت', other_pass_ph: 'اكتب الاسم', guest: 'ضيف', guest_ph: 'اسم الضيف', add_guest: '+ أضف ضيف ثاني', need_other: 'اكتب الوجهة.',
      kept: 'حفظنا لك اللي كتبته قبل.', clear: 'مسح', e_notsaved: 'ما انحفظ. اللي كتبته باقي هنا. تأكد من الاتصال وحاول مرة ثانية.', out_unsent: 'عندك مشاوير ما انرسلت. اضغط تسجيل خروج مرة ثانية إذا تبي تطلع بدونها.'
    },
    ja: {
      title: '残業記録', who: 'お名前を選んでください', who_sub: '名前をタップしてサインイン', pw: 'パスワード', pw_ph: 'パスワードを入力', show: '表示', hide: '非表示',
      sign_in: 'サインイン', not_you: '別の人ですか？', signing: 'サインイン中...', e_bad: 'パスワードが違います。', e_locked: '試行回数が多すぎます。15分待つか人事にご連絡ください。',
      e_no_pw: 'まだパスワードがありません。カディージャーさんに依頼してください。', forgot: 'パスワードを忘れた場合はカディージャーさんにリセットを依頼してください。',
      set_title: '自分のパスワードを決めてください', set_sub: '初回のサインインです。覚えやすいパスワードを選んでください。', new_pw: '新しいパスワード', new_pw2: 'もう一度入力',
      e_short: '4文字以上にしてください。', e_match: 'パスワードが一致しません。', set_btn: '保存して続ける',
      hi: '{name}さん', logout: 'サインアウト', tab_new: '新しい運転', tab_rec: '自分の記録', this_cycle: '今回の給与期間', k_trips: '運転数', k_hours: '時間', k_days: '日数',
      which_day: '日付', today: '今日', yesterday: '昨日', workday: '平日', weekend: '週末', trips: 'この日の運転', trip: '運転', remove: '削除',
      start: '開始時刻', end: '終了時刻', next_day: '深夜0時を過ぎて終了（翌日）', route: '行き先', pass: '同乗者（複数選択可）',
      comment: 'コメント', optional: '任意', add_trip: '+ 運転を追加', submit: '送信', sending: '送信中...',
      total: '{n}件 . 合計 {h}', need_times: '開始時刻と終了時刻を入力してください。', need_route: '行き先を選んでください。',
      ok_title: '受け付けました', ok_body: '{d}の運転{n}件を記録しました。', again: 'さらに追加', see_rec: '記録を見る',
      edit: '編集', del: '削除', sure: '削除しますか？', editing: '保存済みの運転を編集中', cancel: 'キャンセル', save: '変更を保存', saved: '保存しました', deleted: '削除しました',
      rec_none: 'この期間の記録はまだありません。', dup: '重複', dup_title: 'すでに登録されています',
      dup_body: '赤で示した運転は以前の記録と完全に同じです（同じ日付・時刻・行き先）。送信する前に記録をご確認ください。',
      back: '戻って確認', send_anyway: 'このまま送信', rec_note: '記録は{d}日以内であれば編集・削除できます。それ以降は人事にご連絡ください。',
      e_generic: 'エラーが発生しました。もう一度お試しください。', e_locked_edit: 'この記録は変更できません。人事にご連絡ください。', not_set: 'このページはまだ設定されていません。',
      e_session: 'もう一度サインインしてください。', help: 'ご不明な点はカディージャーさんまで。', h: '時間', m: '分', days: ['日', '月', '火', '水', '木', '金', '土'],
      morning: 'おはようございます', evening: 'こんばんは',
      other: 'その他', other_route_ph: '行き先を入力', other_pass_ph: '名前を入力', guest: 'ゲスト', guest_ph: 'ゲストの名前', add_guest: '+ ゲストを追加', need_other: '行き先を入力してください。',
      kept: '入力途中の内容を復元しました。', clear: '消去', e_notsaved: '保存できませんでした。入力内容は残っています。接続を確認して、もう一度お試しください。', out_unsent: '未送信の運転があります。送信せずに終了する場合は、もう一度サインアウトを押してください。'
    }
  };
  let lang = localStorage.getItem('hr_lang') || C.DEFAULT_LANG || 'en';
  const t = (k, v) => { let s = (T[lang] && T[lang][k]) || T.en[k] || k; if (v && typeof s === 'string') Object.keys(v).forEach((x) => (s = s.split('{' + x + '}').join(v[x]))); return s; };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseD = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const toMin = (s) => { if (!s) return null; const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
  const span = (a, b) => { const x = toMin(a), y0 = toMin(b); if (x == null || y0 == null) return null; let y = y0; if (y <= x) y += 1440; return [x, y]; };
  const fmtH = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return (h ? h + t('h') + ' ' : '') + (m || !h ? m + t('m') : ''); };
  const credit = () => { const c = C.CREDIT || ''; return typeof c === 'string' ? c : c[lang] || c.en || ''; };
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const IC = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M5 17a2 2 0 1 1-4 0v-4l2.5-6h15L21 13v4a2 2 0 1 1-4 0"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>'
  };
  const HUES = [[200, 16, 46], [122, 79, 209], [15, 138, 95], [31, 95, 191], [184, 110, 0], [224, 64, 95], [60, 90, 160]];
  const ROLE = { driver: { e: '🚗', c: [31, 95, 191] }, chef: { e: '👨‍🍳', c: [184, 110, 0] }, reception: { e: '🛎️', c: [122, 79, 209] } };
  const roleOf = (name) => ((S.staff || {})[name] || {}).role || 'driver';
  const avatar = (name, size) => { const r = ROLE[roleOf(name)] || ROLE.driver; return `<span class="ot-av" style="--c:${r.c.join(',')};${size ? `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.5)}px` : ''}">${r.e}</span>`; };

  let sb = null, S = {}, sess = null, pick = '', screen = 'who', tab = 'new';
  let day = ymd(new Date()), trips = [], editing = null, done = null, hcyc = null, force = false, recRows = [];
  const newTrip = () => ({ start: '', end: '', route: '', routeOther: '', pass: [], passOn: false, passOther: '', guestOn: false, guests: [''], comment: '', err: {} });
  const OTHER = 'Other: ', GUEST = 'Guest: ';
  const routeOf = (tr) => (tr.route === '__other' ? OTHER + tr.routeOther.trim() : tr.route);
  const paxOf = (tr) => [...tr.pass, ...(tr.passOn && tr.passOther.trim() ? [OTHER + tr.passOther.trim()] : []), ...(tr.guestOn ? tr.guests.map((g) => g.trim()).filter(Boolean).map((g) => GUEST + g) : [])];
  const paxLabel = (p) => (p.startsWith(GUEST) ? t('guest') + ': ' + p.slice(GUEST.length) : p.startsWith(OTHER) ? p.slice(OTHER.length) : p);
  const tripFrom = (r) => {
    const known = (S.routes || []).some((x) => x.en === r.route);
    const px = r.passengers || [];
    const g = px.filter((p) => p.startsWith(GUEST)).map((p) => p.slice(GUEST.length));
    const o = px.filter((p) => p.startsWith(OTHER)).map((p) => p.slice(OTHER.length)).join(', ');
    return { start: r.start_time.slice(0, 5), end: r.end_time.slice(0, 5), route: known ? r.route : '__other', routeOther: known ? '' : String(r.route).replace(OTHER, ''),
      pass: px.filter((p) => !p.startsWith(GUEST) && !p.startsWith(OTHER)), passOn: !!o, passOther: o, guestOn: g.length > 0, guests: g.length ? g : [''], comment: r.comment || '', err: {} };
  };
  const isWeekend = (d) => (S.weekend || [5, 6]).includes(parseD(d).getDay());
  const fmtDay = (d) => { const x = parseD(d); return `${t('days')[x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
  const routeLabel = (en) => { const r = (S.routes || []).find((x) => x.en === en); return r ? (lang === 'ar' ? r.ar || r.en : r.en) : String(en).startsWith('Other: ') ? String(en).slice(7) : en; };
  const editDays = () => (S.editDays == null ? 7 : +S.editDays);
  const canEdit = (d) => d >= ymd(new Date(Date.now() - editDays() * 864e5));
  const cycleOf = (ds) => {
    const n = Math.min(28, Math.max(1, +S.cycleStart || 16)), d = parseD(ds);
    const st = d.getDate() >= n ? new Date(d.getFullYear(), d.getMonth(), n) : new Date(d.getFullYear(), d.getMonth() - 1, n);
    return { start: ymd(st), end: ymd(new Date(st.getFullYear(), st.getMonth() + 1, n - 1)) };
  };
  const dupKey = (r) => [r.work_date, String(r.start_time).slice(0, 5), String(r.end_time).slice(0, 5), r.route].join('|');
  const dayMins = (rs) => {
    const iv = rs.map((r) => span(r.start_time, r.end_time)).filter(Boolean).sort((a, b) => a[0] - b[0]), mg = [];
    iv.forEach((x) => { const l = mg[mg.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else mg.push([...x]); });
    return mg.reduce((s2, x) => s2 + x[1] - x[0], 0);
  };
  // a request that never answers becomes an error, so the form is never stuck
  const net = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 20000))]);

  // ---------------------------------------------------------------- drafts
  // What a driver types stays on the phone, per driver, until it is sent or cleared. Passwords are never kept.
  let dayPicked = false;   // the day was chosen by hand
  let stash = null;        // new trips put aside while a saved trip is edited
  let edits = {};          // unsaved changes per saved trip
  let base = '';           // the saved trip as it was opened
  let kept = false;        // show the "we kept what you typed" bar
  let busy = false;
  const dKey = () => 'ot_draft_' + sess.d;
  const cur = () => ({ day, dayPicked, trips: trips.map(({ err, ...x }) => x) });
  const sig = () => JSON.stringify([day, cur().trips]);
  const filled = (tr) => !!(tr.start || tr.end || tr.route || tr.pass.length || tr.passOther.trim() || tr.guests.some((g) => g.trim()) || tr.comment.trim());
  const dirty = () => screen === 'app' && !!sess && !done && (editing ? sig() !== base : dayPicked || trips.length > 1 || trips.some(filled));
  const useDraft = (c) => { day = c.day; dayPicked = !!c.dayPicked; trips = c.trips.map((x) => ({ ...newTrip(), ...x, err: {} })); if (!trips.length) trips = [newTrip()]; };
  function saveDraft() {
    if (!sess || screen !== 'app' || busy) return;
    const c = dirty() ? cur() : null, ed = { ...edits };
    if (editing) { if (c) ed[editing] = c; else delete ed[editing]; }
    const st = editing ? stash : c;
    if (!st && !editing && !Object.keys(ed).length) { store.del(dKey()); return; }
    store.set(dKey(), JSON.stringify({ editing, base, stash: st, edits: ed }));
  }
  function loadDraft() {
    resetForm(); stash = null; edits = {}; base = '';
    try {
      const d = JSON.parse(store.get(dKey()) || 'null');
      if (!d) return;
      edits = d.edits || {}; stash = d.stash || null;
      const c = d.editing && edits[d.editing];
      if (c) { editing = d.editing; base = d.base; delete edits[editing]; useDraft(c); kept = true; } else restoreForm();
    } catch (e) { /* a broken draft is ignored */ }
  }
  // back to the new trips that were being typed, or to an empty form
  function restoreForm() { resetForm(); base = ''; if (stash) { useDraft(stash); stash = null; kept = true; } }
  ['input', 'change', 'click'].forEach((ev) => document.addEventListener(ev, () => setTimeout(saveDraft, 0)));
  window.addEventListener('beforeunload', (e) => { if (dirty()) { saveDraft(); e.preventDefault(); e.returnValue = ''; } });

  const rpc = async (fn, args) => {
    const { data, error } = await net(sb.rpc(fn, args));
    if (error && /session/.test(error.message || '')) { signOutLocal(); toast(t('e_session')); throw error; }
    if (error) throw error;
    return data;
  };

  const setLang = (l) => {
    lang = l;
    store.set('hr_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t('title')} | Marubeni`;
  };

  function shell(inner, cls) {
    document.body.className = 'r-body';
    document.body.innerHTML = `
      <div class="r-wrap ot-wrap">
        <div class="r-head"><img src="marubeni-logo.png" alt="Marubeni"><div class="lang-sel">${['en', 'ja', 'ar'].map((l) => `<button data-lang="${l}" class="${lang === l ? 'on' : ''}">${{ en: 'EN', ja: '日本語', ar: 'عربي' }[l]}</button>`).join('')}</div></div>
        <div class="r-card ot-in ${cls || ''}" id="card">${inner}</div>
        <div class="x-foot">${esc(t('help'))}<br>${esc(credit())}</div>
      </div>`;
    $$('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); render(); }));
  }

  function render() {
    if (screen === 'who') return renderWho();
    if (screen === 'pass') return renderPass();
    if (screen === 'setpw') return renderSetPw();
    return renderApp();
  }

  // ---------------------------------------------------------------- sign in
  function renderWho() {
    shell(`<div class="ot-hero"><div class="r-icon">${IC.clock}</div><h1>${t('title')}</h1><p class="muted">${t('who_sub')}</p></div>
      <div class="ot-people">${(S.drivers || []).map((n, i) => `<button type="button" class="ot-person" data-d="${esc(n)}" style="animation-delay:${i * 60}ms">${avatar(n)}<b>${esc(n)}</b></button>`).join('')}</div>`);
    $$('[data-d]').forEach((b) => (b.onclick = () => { pick = b.dataset.d; b.classList.add('tap'); setTimeout(() => { screen = 'pass'; render(); }, 160); }));
  }
  function renderPass(err) {
    shell(`<div class="ot-who">${avatar(pick, 76)}<h2>${esc(t('hi', { name: pick }))}</h2><button type="button" class="ot-link" id="notme">${t('not_you')}</button></div>
      <form id="lf" class="ot-form" autocomplete="on">
        <input type="text" name="username" value="${esc(pick)}" autocomplete="username" class="hidden">
        <label class="ot-lbl" for="pw">${t('pw')}</label>
        <div class="ot-pw"><span class="ot-pw-ic">${IC.lock}</span><input class="input" type="password" id="pw" autocomplete="current-password" placeholder="${esc(t('pw_ph'))}"><button type="button" class="ot-eye" id="eye">${t('show')}</button></div>
        <div id="lerr">${err ? `<div class="alert err" style="margin:10px 0 0">${esc(err)}</div>` : ''}</div>
        <button class="btn primary block ot-big" type="submit" id="lb">${t('sign_in')}</button>
        <p class="small muted" style="text-align:center;margin:14px 0 0">${t('forgot')}</p>
      </form>`);
    $('#notme').onclick = () => { pick = ''; screen = 'who'; render(); };
    $('#eye').onclick = () => { const i = $('#pw'); const sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; $('#eye').textContent = sh ? t('hide') : t('show'); i.focus(); };
    setTimeout(() => $('#pw') && $('#pw').focus(), 250);
    $('#lf').onsubmit = async (e) => {
      e.preventDefault();
      const pw = $('#pw').value;
      if (!pw) { $('#pw').focus(); return; }
      const b = $('#lb'); b.disabled = true; b.textContent = t('signing');
      const { data, error } = await sb.rpc('ot_login', { p_driver: pick, p_password: pw });
      if (error || !data || data.error) {
        const k = data && data.error ? { bad: 'e_bad', locked: 'e_locked', no_pw: 'e_no_pw' }[data.error] || 'e_generic' : 'e_generic';
        $('#lerr').innerHTML = `<div class="alert err" style="margin:10px 0 0">${esc(t(k))}</div>`;
        $('#card').classList.remove('shake'); void $('#card').offsetWidth; $('#card').classList.add('shake');
        b.disabled = false; b.textContent = t('sign_in'); $('#pw').select();
        return;
      }
      sess = { t: data.token, d: data.driver };
      store.set('ot_sess', JSON.stringify(sess));
      screen = data.must_change ? 'setpw' : 'app';
      tab = 'new'; loadDraft(); render();
    };
  }
  function renderSetPw() {
    shell(`<div class="ot-who">${avatar(sess.d, 64)}<h2>${t('set_title')}</h2><p class="muted" style="margin:4px 0 0">${t('set_sub')}</p></div>
      <form id="sf" class="ot-form">
        <input type="text" name="username" value="${esc(sess.d)}" autocomplete="username" class="hidden">
        <label class="ot-lbl">${t('new_pw')}</label><div class="ot-pw"><span class="ot-pw-ic">${IC.lock}</span><input class="input" type="password" id="p1" autocomplete="new-password"></div>
        <label class="ot-lbl">${t('new_pw2')}</label><div class="ot-pw"><span class="ot-pw-ic">${IC.lock}</span><input class="input" type="password" id="p2" autocomplete="new-password"></div>
        <div id="serr"></div>
        <button class="btn primary block ot-big" type="submit">${t('set_btn')}</button>
      </form>`);
    setTimeout(() => $('#p1') && $('#p1').focus(), 250);
    $('#sf').onsubmit = async (e) => {
      e.preventDefault();
      const a = $('#p1').value, b = $('#p2').value;
      const er = (k) => { $('#serr').innerHTML = `<div class="alert err" style="margin:10px 0 0">${esc(t(k))}</div>`; };
      if (a.length < 4) return er('e_short');
      if (a !== b) return er('e_match');
      try { await rpc('ot_set_password', { p_token: sess.t, p_new: a }); screen = 'app'; render(); } catch (x) { if (sess) er('e_generic'); }
    };
  }
  function signOutLocal() { busy = false; saveDraft(); sess = null; store.del('ot_sess'); screen = 'who'; pick = ''; editing = null; done = null; hcyc = null; render(); }
  async function logout() {
    const b = $('#out');
    if (dirty() || stash || Object.keys(edits).length) { if (!b.dataset.sure) { b.dataset.sure = '1'; toast(t('out_unsent')); return; } }
    resetForm(); stash = null; edits = {}; store.del(dKey());
    try { await net(sb.rpc('ot_logout', { p_token: sess.t })); } catch (e) { /* ignore */ }
    signOutLocal();
  }

  // ---------------------------------------------------------------- app
  function resetForm() { editing = null; done = null; force = false; trips = [newTrip()]; day = ymd(new Date()); dayPicked = false; kept = false; }
  function renderApp() {
    const hr = new Date().getHours();
    shell(`<div class="ot-top">${avatar(sess.d, 48)}<div class="ot-top-t"><small>${hr < 12 ? t('morning') : t('evening')}</small><b>${esc(sess.d)}</b></div><button type="button" class="btn sm ot-out" id="out">${IC.out}<span>${t('logout')}</span></button></div>
      <div class="ot-tabs"><button type="button" data-tab="new" class="${tab === 'new' ? 'on' : ''}">${IC.car}<span>${t('tab_new')}</span></button><button type="button" data-tab="rec" class="${tab === 'rec' ? 'on' : ''}">${IC.list}<span>${t('tab_rec')}</span></button></div>
      <div id="pane" class="ot-pane"></div>`);
    $('#out').onclick = logout;
    $$('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; if (tab === 'new' && done) resetForm(); renderApp(); }));
    if (tab === 'rec') return renderRec();
    if (done) return renderDone();
    renderForm();
  }

  function renderForm() {
    const wk = isWeekend(day);
    const td = ymd(new Date()), yd = ymd(new Date(Date.now() - 864e5));
    $('#pane').innerHTML = `
      ${editing ? `<div class="ot-editbar"><span>${t('editing')}</span><button type="button" class="btn sm" id="cancel">${t('cancel')}</button></div>` : ''}
      ${kept ? `<div class="ot-editbar" id="keptBar"><span>${t('kept')}</span>${editing ? '' : `<button type="button" class="btn sm" id="clr">${t('clear')}</button>`}</div>` : ''}
      <h3 class="r-q">${t('which_day')}</h3>
      <div class="ot-day"><input class="input" type="date" id="day" value="${day}"><span class="badge ${wk ? 'b-amber' : 'b-grey'}">${t('days')[parseD(day).getDay()]} . ${wk ? t('weekend') : t('workday')}</span></div>
      <div class="ot-quick"><button type="button" data-q="${td}" class="${day === td ? 'on' : ''}">${t('today')}</button><button type="button" data-q="${yd}" class="${day === yd ? 'on' : ''}">${t('yesterday')}</button></div>
      <h3 class="r-q">${t('trips')}</h3>
      <div id="trips"></div>
      ${editing ? '' : `<button type="button" class="ot-add" id="addTrip">${t('add_trip')}</button>`}
      <div class="ot-total" id="total"></div>
      <div id="rerr"></div>
      <button class="btn primary block ot-big" id="send">${editing ? t('save') : t('submit')}</button>`;
    $('#day').onchange = (e) => { if (e.target.value) { day = e.target.value; dayPicked = true; force = false; renderForm(); } };
    $$('[data-q]').forEach((b) => (b.onclick = () => { day = b.dataset.q; dayPicked = true; force = false; renderForm(); }));
    if ($('#addTrip')) $('#addTrip').onclick = () => { trips.push(newTrip()); drawTrips(); setTimeout(() => { const c = $('#trips').lastElementChild; if (c) c.classList.add('ot-new'); c && c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };
    if ($('#cancel')) $('#cancel').onclick = () => { restoreForm(); tab = 'rec'; renderApp(); };
    if ($('#clr')) $('#clr').onclick = (e) => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('sure'); b.classList.add('primary'); return; } resetForm(); renderForm(); };
    $('#send').onclick = send;
    drawTrips();
  }

  function drawTrips() {
    $('#trips').innerHTML = trips.map((tr, i) => {
      const sp = span(tr.start, tr.end);
      const nd = sp && toMin(tr.end) <= toMin(tr.start);
      return `<div class="ot-trip${tr.err.dup ? ' ot-dup' : ''}" data-i="${i}">
        <div class="ot-trip-h"><b><span class="ot-num">${i + 1}</span>${t('trip')} <span class="muted small" data-dur>${sp ? fmtH(sp[1] - sp[0]) : ''}</span></b>${trips.length > 1 ? `<button type="button" class="btn ghost sm" data-rm="${i}">${t('remove')}</button>` : ''}</div>
        <div class="ot-times">
          <div class="field"><label>${t('start')}</label><input class="input ${tr.err.time && !tr.start ? 'ot-err' : ''}" type="time" data-f="start" value="${tr.start}"></div>
          <div class="field"><label>${t('end')}</label><input class="input ${tr.err.time && !tr.end ? 'ot-err' : ''}" type="time" data-f="end" value="${tr.end}"></div>
        </div>
        <div class="small${nd ? '' : ' hidden'}" data-nd style="color:var(--amber);margin-top:6px">${t('next_day')}</div>
        ${tr.err.time ? `<div class="alert err" data-et style="margin:8px 0 0">${t('need_times')}</div>` : ''}
        ${tr.err.dup ? `<div class="alert err" data-ed-dup style="margin:8px 0 0"><b>${t('dup_title')}</b></div>` : ''}
        <div class="ot-lbl">${t('route')}</div>
        <div class="ot-chips">${(S.routes || []).map((r) => `<button type="button" class="ot-chip ${tr.route === r.en ? 'on' : ''}" data-route="${esc(r.en)}">${esc(lang === 'ar' ? r.ar || r.en : r.en)}${lang !== 'ar' && r.ar ? `<small>${esc(r.ar)}</small>` : ''}</button>`).join('')}<button type="button" class="ot-chip ot-other ${tr.route === '__other' ? 'on' : ''}" data-route="__other">${t('other')}</button></div>
        ${tr.route === '__other' ? `<input class="input ot-slide ${tr.err.other ? 'ot-err' : ''}" data-f="routeOther" value="${esc(tr.routeOther)}" placeholder="${esc(t('other_route_ph'))}" style="margin-top:8px">` : ''}
        ${tr.err.route ? `<div class="alert err" style="margin:8px 0 0">${t(tr.err.other ? 'need_other' : 'need_route')}</div>` : ''}
        <div class="ot-lbl">${t('pass')}</div>
        <div class="ot-chips">${(S.passengers || []).map((p) => `<button type="button" class="ot-chip multi ${tr.pass.includes(p) ? 'on' : ''}" data-pass="${esc(p)}">${esc(p)}</button>`).join('')}<button type="button" class="ot-chip multi ot-other ${tr.passOn ? 'on' : ''}" data-tog="passOn">${t('other')}</button><button type="button" class="ot-chip multi ot-other ${tr.guestOn ? 'on' : ''}" data-tog="guestOn">${t('guest')}</button></div>
        ${tr.passOn ? `<input class="input ot-slide" data-f="passOther" value="${esc(tr.passOther)}" placeholder="${esc(t('other_pass_ph'))}" style="margin-top:8px">` : ''}
        ${tr.guestOn ? `<div class="ot-guests ot-slide">${tr.guests.map((g, gi) => `<div class="ot-guest"><span class="ot-gnum">${gi + 1}</span><input class="input" data-g="${gi}" value="${esc(g)}" placeholder="${esc(t('guest_ph'))}">${tr.guests.length > 1 ? `<button type="button" class="btn ghost sm" data-grm="${gi}">✕</button>` : ''}</div>`).join('')}<button type="button" class="ot-addg" data-gadd>${t('add_guest')}</button></div>` : ''}
        <div class="field" style="margin-top:12px"><label>${t('comment')} <span class="muted small">(${t('optional')})</span></label><textarea class="input" rows="1" data-f="comment" style="min-height:42px">${esc(tr.comment)}</textarea></div>
      </div>`;
    }).join('');
    $$('#trips .ot-trip').forEach((card) => {
      const tr = trips[+card.dataset.i];
      $$('[data-f]', card).forEach((inp) => {
        inp.oninput = () => { tr[inp.dataset.f] = inp.value; if (inp.dataset.f !== 'comment') force = false; total(); };
        if (inp.dataset.f === 'start' || inp.dataset.f === 'end') inp.onchange = () => {
          // updated in place, so the time field being typed in keeps the cursor
          const sp = span(tr.start, tr.end), drop = (q) => { const x = $(q, card); if (x) x.remove(); };
          $('[data-dur]', card).textContent = sp ? fmtH(sp[1] - sp[0]) : '';
          $('[data-nd]', card).classList.toggle('hidden', !(sp && toMin(tr.end) <= toMin(tr.start)));
          if (inp.value) inp.classList.remove('ot-err');
          if (sp) { tr.err.time = false; drop('[data-et]'); }
          tr.err.dup = false; drop('[data-ed-dup]'); card.classList.remove('ot-dup');
        };
      });
      $$('[data-route]', card).forEach((b) => (b.onclick = () => { tr.route = b.dataset.route; tr.err.route = false; tr.err.other = false; tr.err.dup = false; force = false; drawTrips(); if (tr.route === '__other') { const f = $(`.ot-trip[data-i="${card.dataset.i}"] [data-f=routeOther]`); f && f.focus(); } }));
      $$('[data-pass]', card).forEach((b) => (b.onclick = () => { const p = b.dataset.pass; tr.pass = tr.pass.includes(p) ? tr.pass.filter((x) => x !== p) : [...tr.pass, p]; b.classList.toggle('on'); }));
      $$('[data-tog]', card).forEach((b) => (b.onclick = () => { tr[b.dataset.tog] = !tr[b.dataset.tog]; drawTrips(); const f = $(`.ot-trip[data-i="${card.dataset.i}"] ${b.dataset.tog === 'guestOn' ? '[data-g]' : '[data-f=passOther]'}`); if (f && tr[b.dataset.tog]) f.focus(); }));
      $$('[data-g]', card).forEach((inp) => (inp.oninput = () => { tr.guests[+inp.dataset.g] = inp.value; }));
      $$('[data-grm]', card).forEach((b) => (b.onclick = () => { tr.guests.splice(+b.dataset.grm, 1); drawTrips(); }));
      const ga = $('[data-gadd]', card);
      if (ga) ga.onclick = () => { tr.guests.push(''); drawTrips(); const all = $$(`.ot-trip[data-i="${card.dataset.i}"] [data-g]`); all[all.length - 1].focus(); };
      const rm = $('[data-rm]', card);
      if (rm) rm.onclick = () => { if (filled(tr) && !rm.dataset.sure) { rm.dataset.sure = '1'; rm.textContent = t('sure'); rm.style.color = 'var(--red)'; return; } trips.splice(+rm.dataset.rm, 1); drawTrips(); };
    });
    total();
  }
  function total() {
    const sum = trips.reduce((s, tr) => { const sp = span(tr.start, tr.end); return s + (sp ? sp[1] - sp[0] : 0); }, 0);
    $('#total').textContent = sum ? t('total', { n: trips.length, h: fmtH(sum) }) : '';
  }

  async function send() {
    if (busy) return;
    let ok = true;
    trips.forEach((tr) => { const oth = tr.route === '__other' && !tr.routeOther.trim(); tr.err = { time: !tr.start || !tr.end, route: !tr.route || oth, other: oth }; if (tr.err.time || tr.err.route) ok = false; });
    drawTrips();
    if (!ok) { const e = $('.alert.err'); e && e.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const btn = $('#send');
    btn.disabled = true; btn.textContent = t('sending');
    saveDraft();
    const wrap = $('.r-wrap');
    busy = true; wrap.inert = true;   // nothing can be typed while sending, so nothing typed can be cleared by the answer
    const reset = () => { busy = false; wrap.inert = false; btn.disabled = false; btn.textContent = editing ? t('save') : t('submit'); };
    const fail = (k) => { $('#rerr').innerHTML = `<div class="alert err">${esc(t(k))}</div>`; reset(); };
    const rows = trips.map((tr) => ({ work_date: day, start_time: tr.start, end_time: tr.end, route: routeOf(tr), passengers: paxOf(tr), comment: tr.comment.trim() || null, skip_id: editing || null }));
    try {
      if (!force) {
        const ex = await rpc('ot_check_dupes', { p_token: sess.t, p_rows: rows });
        const seen = {};
        let any = false;
        trips.forEach((tr, i) => { const k = dupKey(rows[i]); tr.err.dup = !!(ex && ex[i]) || !!seen[k]; seen[k] = 1; if (tr.err.dup) any = true; });
        if (any) {
          drawTrips();
          $('#rerr').innerHTML = `<div class="alert err" style="display:block"><b>${t('dup_title')}</b><div style="margin:4px 0 10px">${t('dup_body')}</div><div class="flex"><button type="button" class="btn sm" id="dBack">${t('back')}</button><button type="button" class="btn sm primary" id="dGo">${t('send_anyway')}</button></div></div>`;
          reset();
          $('#dBack').onclick = () => { $('#rerr').innerHTML = ''; tab = 'rec'; renderApp(); };
          $('#dGo').onclick = () => { force = true; $('#rerr').innerHTML = ''; send(); };
          $('#rerr').scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }
      force = false;
      if (editing) {
        const r = rows[0];
        await rpc('ot_update_entry', { p_token: sess.t, p_id: editing, p_work_date: r.work_date, p_start: r.start_time, p_end: r.end_time, p_route: r.route, p_passengers: r.passengers, p_comment: r.comment });
        busy = false; delete edits[editing];
        restoreForm(); saveDraft(); tab = 'rec'; renderApp(); toast(t('saved'));
        return;
      }
      await rpc('ot_submit', { p_token: sess.t, p_rows: rows.map(({ skip_id, ...x }) => x) });
      done = { day, trips: trips.map((x) => ({ start: x.start, end: x.end, route: routeOf(x), pass: paxOf(x) })) };
      busy = false; saveDraft();   // sent: the draft is no longer needed
      renderApp();
      window.scrollTo(0, 0);
    } catch (e) {
      if (!sess) return;
      fail(/locked/.test(e.message || '') ? 'e_locked_edit' : 'e_notsaved');
    }
  }

  function renderDone() {
    $('#pane').innerHTML = `<div class="r-done ot-in"><div class="r-ok ot-pop">${IC.ok}</div><h2>${t('ok_title')}</h2><p>${esc(t('ok_body', { n: done.trips.length, d: fmtDay(done.day) }))}</p>
      <div class="ot-donelist">${done.trips.map((tr) => `<div><b>${tr.start} → ${tr.end}</b> . ${esc(routeLabel(tr.route))}${tr.pass.length ? ` . ${esc(tr.pass.map(paxLabel).join(', '))}` : ''}</div>`).join('')}</div>
      <div class="flex" style="justify-content:center;margin-top:16px"><button class="btn" id="again">${t('again')}</button><button class="btn primary" id="seeRec">${t('see_rec')}</button></div></div>`;
    $('#again').onclick = () => { resetForm(); renderForm(); };
    $('#seeRec').onclick = () => { resetForm(); tab = 'rec'; renderApp(); };
  }

  async function renderRec() {
    const pane = $('#pane');
    hcyc = hcyc || cycleOf(ymd(new Date()));
    pane.innerHTML = '<div class="spinner" style="position:static;margin:30px auto"></div>';
    let rows = [];
    try { rows = await rpc('ot_history', { p_token: sess.t, p_from: hcyc.start, p_to: hcyc.end }) || []; } catch (e) { if (sess) pane.innerHTML = `<div class="alert err">${t('e_generic')}</div>`; return; }
    recRows = rows;
    const seen = {}, dup = new Set();
    [...rows].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).forEach((r) => { const k = dupKey(r); if (seen[k]) dup.add(r.id); else seen[k] = 1; });
    const by = {};
    rows.forEach((r) => (by[r.work_date] = by[r.work_date] || []).push(r));
    const totalMin = Object.values(by).reduce((s2, rs) => s2 + dayMins(rs), 0);
    const lbl = (d) => { const x = parseD(d); return `${x.getDate()}/${x.getMonth() + 1}`; };
    const arr = (dir) => `<button type="button" class="btn sm" data-cy="${dir}">${(lang === 'ar' ? dir > 0 : dir < 0) ? '‹' : '›'}</button>`;
    const isNow = hcyc.start === cycleOf(ymd(new Date())).start;
    pane.innerHTML = `
      <div class="ot-rech"><div><small class="muted">${isNow ? t('this_cycle') : ''}</small><b>${lbl(hcyc.start)} - ${lbl(hcyc.end)}</b></div><div class="flex" style="flex-wrap:nowrap">${arr(-1)}${arr(1)}</div></div>
      <div class="ot-stats"><div><b>${rows.length}</b><small>${t('k_trips')}</small></div><div><b>${Object.keys(by).length}</b><small>${t('k_days')}</small></div><div><b>${fmtH(totalMin)}</b><small>${t('k_hours')}</small></div></div>
      ${rows.length ? '' : `<p class="muted small" style="text-align:center;margin:20px 0">${t('rec_none')}</p>`}
      ${Object.keys(by).sort().reverse().map((d) => `<div class="ot-mday">${fmtDay(d)} ${isWeekend(d) ? `<span class="badge b-amber">${t('weekend')}</span>` : ''}<span class="grow"></span><span>${fmtH(dayMins(by[d]))}</span></div>
        ${by[d].sort((a, b) => (a.start_time < b.start_time ? -1 : 1)).map((r) => `<div class="ot-mitem${dup.has(r.id) ? ' ot-dup' : ''}">
          <div class="ot-mtx"><b>${r.start_time.slice(0, 5)} → ${r.end_time.slice(0, 5)}</b> . ${esc(routeLabel(r.route))}${dup.has(r.id) ? ` <span class="badge b-red">${t('dup')}</span>` : ''}
            ${(r.passengers || []).length || r.comment ? `<small>${esc([(r.passengers || []).map(paxLabel).join(', '), r.comment || ''].filter(Boolean).join(' . '))}</small>` : ''}</div>
          ${canEdit(r.work_date) ? `<div class="ot-mact"><button type="button" class="btn sm" data-ed="${r.id}">${t('edit')}</button><button type="button" class="btn sm" data-dl="${r.id}" style="color:var(--red)">${t('del')}</button></div>` : `<span class="ot-lock">${IC.lock}</span>`}
        </div>`).join('')}`).join('')}
      <p class="small muted" style="margin:14px 0 0">${esc(t('rec_note', { d: editDays() }))}</p>`;
    $$('[data-cy]', pane).forEach((b) => (b.onclick = () => { const d = parseD(hcyc.start); hcyc = cycleOf(ymd(new Date(d.getFullYear(), d.getMonth() + +b.dataset.cy, d.getDate()))); renderRec(); }));
    $$('[data-ed]', pane).forEach((b) => (b.onclick = () => {
      const r = recRows.find((x) => x.id === b.dataset.ed);
      if (editing !== r.id) {
        // put aside what is open now, so nothing typed is lost
        if (editing) { if (dirty()) edits[editing] = cur(); else delete edits[editing]; } else if (dirty()) stash = cur();
        resetForm(); editing = r.id; day = r.work_date;
        trips = [tripFrom(r)]; base = sig();
        if (edits[r.id]) { useDraft(edits[r.id]); delete edits[r.id]; kept = true; }
      }
      tab = 'new'; renderApp(); window.scrollTo(0, 0);
    }));
    $$('[data-dl]', pane).forEach((b) => (b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('sure'); b.classList.add('primary'); b.style.color = ''; return; }
      try { await rpc('ot_delete_entry', { p_token: sess.t, p_id: b.dataset.dl }); delete edits[b.dataset.dl]; if (editing === b.dataset.dl) restoreForm(); saveDraft(); toast(t('deleted')); renderRec(); } catch (e) { if (sess) toast(t(/locked/.test(e.message || '') ? 'e_locked_edit' : 'e_generic')); }
    }));
  }

  function toast(msg) {
    let el = $('.toasts');
    if (!el) { el = document.createElement('div'); el.className = 'toasts'; document.body.appendChild(el); }
    const x = document.createElement('div');
    x.className = 'toast';
    x.textContent = msg;
    el.appendChild(x);
    setTimeout(() => x.remove(), 3000);
  }

  window.HRO = {
    start: async () => {
      setLang(lang);
      if (!C.SUPABASE_URL || !window.supabase) { shell(`<div class="alert err">${t('not_set')}</div>`); return; }
      sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const { data, error } = await sb.rpc('ot_public_config');
      if (error) { shell(`<div class="alert err">${t('not_set')}</div>`); return; }
      S = data || {};
      trips = [newTrip()];
      try { sess = JSON.parse(store.get('ot_sess') || 'null'); } catch (e) { sess = null; }
      if (sess && sess.t) {
        // no answer from the server is not a sign out: only a clear "no" is
        const { data: s2, error: e2 } = await net(sb.rpc('ot_session', { p_token: sess.t })).catch((x) => ({ error: x }));
        if (e2) screen = 'app';
        else if (s2 && s2.driver) { sess.d = s2.driver; screen = s2.must_change ? 'setpw' : 'app'; }
        else { sess = null; store.del('ot_sess'); }
        if (sess && screen === 'app') loadDraft();
      }
      render();
    }
  };
})();
