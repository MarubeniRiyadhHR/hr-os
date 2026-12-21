(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const T = {
    en: {
      title: 'Overtime Record', sub: 'Log your trips for the day. You can add more than one trip.',
      who: 'Who are you?', pick_name: 'Please choose your name.', which_day: 'Which day?', today: 'Today', yesterday: 'Yesterday',
      workday: 'Working day', weekend: 'Weekend', trips: 'Your trips for this day', trip: 'Trip', remove: 'Remove',
      start: 'Start time', end: 'End time', next_day: 'Ends after midnight (next day)', route: 'Where to?', pass: 'With who? (choose one or more)',
      comment: 'Comment', optional: 'optional', add_trip: '+ Add another trip', submit: 'Submit', sending: 'Sending...',
      total: '{n} trip(s) . {h} in total', need_times: 'Enter start and end time.', need_route: 'Choose where you went.',
      ok_title: 'Thank you, received!', ok_body: '{n} trip(s) recorded for {d}.', again: 'Add more',
      mine: 'My recent entries', edit: 'Edit', del: 'Delete', sure: 'Sure?', locked: 'Locked', editing: 'Editing a saved trip', cancel: 'Cancel',
      save: 'Save changes', saved: 'Changes saved', deleted: 'Trip deleted',
      mine_note: 'You can edit or delete your entries for {d} days. After that, contact HR. Entries show only on the phone they were sent from.',
      e_generic: 'Something went wrong. Please try again.', e_locked: 'This entry can no longer be changed. Please contact HR.', not_set: 'This page is not set up yet.',
      rec: 'My record', rec_none: 'No trips in this period yet.', rec_sum: '{n} trip(s) . {h}', dup: 'Duplicate',
      dup_title: 'Already entered before', dup_body: 'The trip(s) marked in red match an earlier entry exactly (same day, times and destination). Please check your record below before sending again.',
      back: 'Go back and check', send_anyway: 'Submit anyway', mine_note2: 'Trips sent from this phone can be edited or deleted for {d} days. For other changes, contact HR.',
      help: 'Need help? Contact Khadijah-san.', h: 'h', m: 'm', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    },
    ar: {
      title: 'سجل العمل الإضافي', sub: 'سجّل مشاويرك لليوم. تقدر تضيف أكثر من مشوار.',
      who: 'مين أنت؟', pick_name: 'اختر اسمك لو سمحت.', which_day: 'أي يوم؟', today: 'اليوم', yesterday: 'أمس',
      workday: 'يوم عمل', weekend: 'ويكند', trips: 'مشاويرك في هذا اليوم', trip: 'مشوار', remove: 'حذف',
      start: 'وقت البداية', end: 'وقت النهاية', next_day: 'ينتهي بعد منتصف الليل (اليوم التالي)', route: 'وين رحت؟', pass: 'مع مين؟ (اختر واحد أو أكثر)',
      comment: 'ملاحظة', optional: 'اختياري', add_trip: '+ أضف مشوار ثاني', submit: 'إرسال', sending: 'جاري الإرسال...',
      total: '{n} مشوار . المجموع {h}', need_times: 'اكتب وقت البداية والنهاية.', need_route: 'اختر الوجهة.',
      ok_title: 'شكرا، تم الاستلام!', ok_body: 'تم تسجيل {n} مشوار ليوم {d}.', again: 'إضافة المزيد',
      mine: 'آخر مشاويري', edit: 'تعديل', del: 'حذف', sure: 'متأكد؟', locked: 'مقفل', editing: 'تعديل مشوار محفوظ', cancel: 'إلغاء',
      save: 'حفظ التعديل', saved: 'تم حفظ التعديل', deleted: 'تم حذف المشوار',
      mine_note: 'تقدر تعدل أو تحذف مشاويرك خلال {d} أيام. بعدها تواصل مع الموارد البشرية. المشاوير تظهر فقط على الجوال اللي أرسلتها منه.',
      e_generic: 'صار خطأ، حاول مرة ثانية.', e_locked: 'ما يمكن تعديل هذا المشوار الحين. تواصل مع الموارد البشرية.', not_set: 'هذه الصفحة غير مهيأة بعد.',
      rec: 'سجلي', rec_none: 'ما فيه مشاوير في هذي الفترة.', rec_sum: '{n} مشوار . {h}', dup: 'مكرر',
      dup_title: 'ترا هذا المشوار مُدخل سابقًا', dup_body: 'المشوار اللي باللون الأحمر مطابق لإدخال سابق (نفس اليوم والأوقات والوجهة). شيّك على سجلك تحت قبل ما ترسله مرة ثانية.',
      back: 'ارجع وتأكد', send_anyway: 'أرسله على أي حال', mine_note2: 'المشاوير اللي أرسلتها من هذا الجوال تقدر تعدلها أو تحذفها خلال {d} أيام. لأي تعديل ثاني تواصل مع الموارد البشرية.',
      help: 'تحتاج مساعدة؟ تواصل مع خديجة.', h: 'س', m: 'د', days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
    },
    ja: {
      title: '残業記録', sub: 'その日の運転を記録してください。複数の運転を追加できます。',
      who: 'お名前を選んでください', pick_name: 'お名前を選んでください。', which_day: '日付', today: '今日', yesterday: '昨日',
      workday: '平日', weekend: '週末', trips: 'この日の運転', trip: '運転', remove: '削除',
      start: '開始時刻', end: '終了時刻', next_day: '深夜0時を過ぎて終了（翌日）', route: '行き先', pass: '同乗者（複数選択可）',
      comment: 'コメント', optional: '任意', add_trip: '+ 運転を追加', submit: '送信', sending: '送信中...',
      total: '{n}件 . 合計 {h}', need_times: '開始時刻と終了時刻を入力してください。', need_route: '行き先を選んでください。',
      ok_title: '受け付けました', ok_body: '{d}の運転{n}件を記録しました。', again: 'さらに追加',
      mine: '最近の記録', edit: '編集', del: '削除', sure: '削除しますか？', locked: 'ロック', editing: '保存済みの運転を編集中', cancel: 'キャンセル',
      save: '変更を保存', saved: '保存しました', deleted: '削除しました',
      mine_note: '記録は{d}日以内であれば編集・削除できます。それ以降は人事にご連絡ください。記録は送信した端末にのみ表示されます。',
      e_generic: 'エラーが発生しました。もう一度お試しください。', e_locked: 'この記録は変更できません。人事にご連絡ください。', not_set: 'このページはまだ設定されていません。',
      rec: '自分の記録', rec_none: 'この期間の記録はまだありません。', rec_sum: '{n}件 . {h}', dup: '重複',
      dup_title: 'すでに登録されています', dup_body: '赤で示した運転は以前の記録と完全に同じです（同じ日付・時刻・行き先）。もう一度送信する前に下の記録をご確認ください。',
      back: '戻って確認', send_anyway: 'このまま送信', mine_note2: 'この端末から送信した記録は{d}日以内であれば編集・削除できます。その他の変更は人事にご連絡ください。',
      help: 'ご不明な点はカディージャーさんまで。', h: '時間', m: '分', days: ['日', '月', '火', '水', '木', '金', '土']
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
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  const clockIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  const okIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  let sb = null, S = {}, driver = store.get('ot_driver') || '', day = ymd(new Date()), trips = [], editing = null, done = null, mineRows = [];
  let hcyc = null, force = false;
  const newTrip = () => ({ start: '', end: '', route: '', pass: [], comment: '', err: {} });
  const cycleOf = (ds) => {
    const n = Math.min(28, Math.max(1, +S.cycleStart || 16)), d = parseD(ds);
    const st = d.getDate() >= n ? new Date(d.getFullYear(), d.getMonth(), n) : new Date(d.getFullYear(), d.getMonth() - 1, n);
    return { start: ymd(st), end: ymd(new Date(st.getFullYear(), st.getMonth() + 1, n - 1)) };
  };
  const dupKey = (r) => [r.driver, r.work_date, String(r.start_time).slice(0, 5), String(r.end_time).slice(0, 5), r.route].join('|');
  const isWeekend = (d) => (S.weekend || [5, 6]).includes(parseD(d).getDay());
  const fmtDay = (d) => { const x = parseD(d); return `${t('days')[x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
  const routeLabel = (en) => { const r = (S.routes || []).find((x) => x.en === en); return r ? (lang === 'ar' ? r.ar || r.en : r.en) : en; };
  const tokens = () => { try { return JSON.parse(store.get('ot_tokens') || '[]'); } catch (e) { return []; } };
  const addTokens = (list) => { const cut = ymd(new Date(Date.now() - 40 * 864e5)); store.set('ot_tokens', JSON.stringify(tokens().filter((x) => x.d >= cut).concat(list))); };
  const editDays = () => (S.editDays == null ? 7 : +S.editDays);
  const canEdit = (d) => d >= ymd(new Date(Date.now() - editDays() * 864e5));

  const setLang = (l) => {
    lang = l;
    store.set('hr_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t('title')} | Marubeni`;
  };

  function shell(inner) {
    document.body.className = 'r-body';
    document.body.innerHTML = `
      <div class="r-wrap">
        <div class="r-head"><img src="marubeni-logo.png" alt="Marubeni"><div class="lang-sel">${['en', 'ar', 'ja'].map((l) => `<button data-lang="${l}" class="${lang === l ? 'on' : ''}">${{ en: 'EN', ar: 'ع', ja: '日本' }[l]}</button>`).join('')}</div></div>
        <div class="r-card">
          <div class="r-icon">${clockIc}</div>
          <h1>${t('title')}</h1><p class="muted">${t('sub')}</p>
          <div id="rb">${inner}</div>
        </div>
        <div id="mine"></div>
        <div class="x-foot">${esc(t('help'))}<br>${esc(credit())}</div>
      </div>`;
    $$('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); render(); }));
  }

  function render() {
    if (done) return renderDone();
    const wk = isWeekend(day);
    const td = ymd(new Date()), yd = ymd(new Date(Date.now() - 864e5));
    shell(`
      ${editing ? `<div class="ot-editbar"><span>${t('editing')}</span><button type="button" class="btn sm" id="cancel">${t('cancel')}</button></div>` : ''}
      <h3 class="r-q">${t('who')}</h3>
      <div class="ot-names">${(S.drivers || []).map((n) => `<button type="button" class="r-kind ot-name ${n === driver ? 'on' : ''}" data-d="${esc(n)}"><b>${esc(n)}</b></button>`).join('')}</div>
      <div id="eName"></div>
      <h3 class="r-q">${t('which_day')}</h3>
      <div class="ot-day">
        <input class="input" type="date" id="day" value="${day}">
        <span class="badge ${wk ? 'b-amber' : 'b-grey'}">${t('days')[parseD(day).getDay()]} . ${wk ? t('weekend') : t('workday')}</span>
      </div>
      <div class="ot-quick"><button type="button" data-q="${td}" class="${day === td ? 'on' : ''}">${t('today')}</button><button type="button" data-q="${yd}" class="${day === yd ? 'on' : ''}">${t('yesterday')}</button></div>
      <h3 class="r-q">${t('trips')}</h3>
      <div id="trips"></div>
      ${editing ? '' : `<button type="button" class="ot-add" id="addTrip">${t('add_trip')}</button>`}
      <div class="ot-total" id="total"></div>
      <div id="rerr"></div>
      <button class="btn primary block" id="send" style="min-height:48px;font-size:15px">${editing ? t('save') : t('submit')}</button>`);
    $$('[data-d]').forEach((b) => (b.onclick = () => { driver = b.dataset.d; store.set('ot_driver', driver); $$('[data-d]').forEach((x) => x.classList.toggle('on', x === b)); $('#eName').innerHTML = ''; renderMine(); }));
    $('#day').onchange = (e) => { if (e.target.value) { day = e.target.value; render(); } };
    $$('[data-q]').forEach((b) => (b.onclick = () => { day = b.dataset.q; render(); }));
    if ($('#addTrip')) $('#addTrip').onclick = () => { trips.push(newTrip()); drawTrips(); setTimeout(() => { const c = $('#trips').lastElementChild; c && c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };
    if ($('#cancel')) $('#cancel').onclick = stopEdit;
    $('#send').onclick = send;
    drawTrips();
    renderMine();
  }

  function drawTrips() {
    $('#trips').innerHTML = trips.map((tr, i) => {
      const sp = span(tr.start, tr.end);
      const nd = sp && toMin(tr.end) <= toMin(tr.start);
      return `<div class="ot-trip${tr.err.dup ? ' ot-dup' : ''}" data-i="${i}">
        <div class="ot-trip-h"><b>${t('trip')} ${i + 1}${sp ? ` <span class="muted small">${fmtH(sp[1] - sp[0])}</span>` : ''}</b>${trips.length > 1 ? `<button type="button" class="btn ghost sm" data-rm="${i}">${t('remove')}</button>` : ''}</div>
        <div class="ot-times">
          <div class="field"><label>${t('start')}</label><input class="input ${tr.err.time && !tr.start ? 'ot-err' : ''}" type="time" data-f="start" value="${tr.start}"></div>
          <div class="field"><label>${t('end')}</label><input class="input ${tr.err.time && !tr.end ? 'ot-err' : ''}" type="time" data-f="end" value="${tr.end}"></div>
        </div>
        ${nd ? `<div class="small" style="color:var(--amber);margin-top:6px">${t('next_day')}</div>` : ''}
        ${tr.err.time ? `<div class="alert err" style="margin:8px 0 0">${t('need_times')}</div>` : ''}
        ${tr.err.dup ? `<div class="alert err" style="margin:8px 0 0"><b>${t('dup_title')}</b></div>` : ''}
        <div class="ot-lbl">${t('route')}</div>
        <div class="ot-chips">${(S.routes || []).map((r) => `<button type="button" class="ot-chip ${tr.route === r.en ? 'on' : ''}" data-route="${esc(r.en)}">${esc(lang === 'ar' ? r.ar || r.en : r.en)}${lang !== 'ar' && r.ar ? `<small>${esc(r.ar)}</small>` : ''}</button>`).join('')}</div>
        ${tr.err.route ? `<div class="alert err" style="margin:8px 0 0">${t('need_route')}</div>` : ''}
        <div class="ot-lbl">${t('pass')}</div>
        <div class="ot-chips">${(S.passengers || []).map((p) => `<button type="button" class="ot-chip multi ${tr.pass.includes(p) ? 'on' : ''}" data-pass="${esc(p)}">${esc(p)}</button>`).join('')}</div>
        <div class="field" style="margin-top:12px"><label>${t('comment')} <span class="muted small">(${t('optional')})</span></label><textarea class="input" rows="1" data-f="comment" style="min-height:42px">${esc(tr.comment)}</textarea></div>
      </div>`;
    }).join('');
    $$('#trips .ot-trip').forEach((card) => {
      const tr = trips[+card.dataset.i];
      $$('[data-f]', card).forEach((inp) => {
        inp.oninput = () => { tr[inp.dataset.f] = inp.value; force = false; total(); };
        if (inp.dataset.f !== 'comment') inp.onchange = () => { tr.err.time = false; tr.err.dup = false; drawTrips(); };
      });
      $$('[data-route]', card).forEach((b) => (b.onclick = () => { tr.route = b.dataset.route; tr.err.route = false; tr.err.dup = false; force = false; drawTrips(); }));
      $$('[data-pass]', card).forEach((b) => (b.onclick = () => { const p = b.dataset.pass; tr.pass = tr.pass.includes(p) ? tr.pass.filter((x) => x !== p) : [...tr.pass, p]; b.classList.toggle('on'); }));
      const rm = $('[data-rm]', card);
      if (rm) rm.onclick = () => { trips.splice(+rm.dataset.rm, 1); drawTrips(); };
    });
    total();
  }
  function total() {
    const sum = trips.reduce((s, tr) => { const sp = span(tr.start, tr.end); return s + (sp ? sp[1] - sp[0] : 0); }, 0);
    $('#total').textContent = sum ? t('total', { n: trips.length, h: fmtH(sum) }) : '';
  }

  async function send() {
    let ok = true;
    if (!driver) { $('#eName').innerHTML = `<div class="alert err" style="margin:8px 0 0">${t('pick_name')}</div>`; ok = false; }
    trips.forEach((tr) => { tr.err = { time: !tr.start || !tr.end, route: !tr.route }; if (tr.err.time || tr.err.route) ok = false; });
    drawTrips();
    if (!ok) { const e = $('.alert.err'); e && e.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const btn = $('#send');
    btn.disabled = true; btn.textContent = t('sending');
    const fail = (k) => { $('#rerr').innerHTML = `<div class="alert err">${esc(t(k))}</div>`; btn.disabled = false; btn.textContent = editing ? t('save') : t('submit'); };
    const cand = trips.map((tr) => ({ driver, work_date: day, start_time: tr.start, end_time: tr.end, route: tr.route, skip_token: editing || null }));
    if (!force) {
      const { data: ex, error: e0 } = await sb.rpc('ot_check_dupes', { p_rows: cand });
      if (e0) return fail('e_generic');
      const seen = {};
      let any = false;
      trips.forEach((tr, i) => { const k = dupKey(cand[i]); tr.err.dup = !!(ex && ex[i]) || !!seen[k]; seen[k] = 1; if (tr.err.dup) any = true; });
      if (any) {
        drawTrips();
        $('#rerr').innerHTML = `<div class="alert err" style="display:block"><b>${t('dup_title')}</b><div style="margin:4px 0 10px">${t('dup_body')}</div><div class="flex"><button type="button" class="btn sm" id="dBack">${t('back')}</button><button type="button" class="btn sm primary" id="dGo">${t('send_anyway')}</button></div></div>`;
        btn.disabled = false; btn.textContent = editing ? t('save') : t('submit');
        $('#dBack').onclick = () => { $('#rerr').innerHTML = ''; const m = $('#mine'); m && m.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        $('#dGo').onclick = () => { force = true; $('#rerr').innerHTML = ''; send(); };
        $('#rerr').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
    force = false;
    if (editing) {
      const tr = trips[0];
      const { error } = await sb.rpc('ot_update_entry', { p_token: editing, p_work_date: day, p_start: tr.start, p_end: tr.end, p_route: tr.route, p_passengers: tr.pass, p_comment: tr.comment.trim() || null });
      if (error) return fail(/locked/.test(error.message) ? 'e_locked' : 'e_generic');
      toast(t('saved'));
      return stopEdit();
    }
    const rows = trips.map((tr) => ({ driver, work_date: day, start_time: tr.start, end_time: tr.end, route: tr.route, passengers: tr.pass, comment: tr.comment.trim() || null, edit_token: uuid() }));
    const { error } = await sb.rpc('ot_submit', { p_rows: rows });
    if (error) return fail('e_generic');
    addTokens(rows.map((r) => ({ t: r.edit_token, d: r.work_date })));
    done = { day, trips: trips.map((x) => ({ ...x })) };
    render();
    window.scrollTo(0, 0);
  }

  function renderDone() {
    shell(`<div class="r-done"><div class="r-ok">${okIc}</div><h2>${t('ok_title')}</h2><p>${esc(t('ok_body', { n: done.trips.length, d: fmtDay(done.day) }))}</p>
      <div class="ot-donelist">${done.trips.map((tr) => `<div><b>${tr.start} → ${tr.end}</b> . ${esc(routeLabel(tr.route))}${tr.pass.length ? ` . ${esc(tr.pass.join(', '))}` : ''}</div>`).join('')}</div>
      <button class="btn mt" id="again">${t('again')}</button></div>`);
    $('#again').onclick = () => { done = null; trips = [newTrip()]; render(); };
    renderMine();
  }

  async function renderMine() {
    const box = $('#mine');
    if (!box) return;
    if (!driver) { box.innerHTML = ''; return; }
    hcyc = hcyc || cycleOf(ymd(new Date()));
    const list = tokens().map((x) => x.t);
    const [h, m] = await Promise.all([
      sb.rpc('ot_driver_history', { p_driver: driver, p_from: hcyc.start, p_to: hcyc.end }),
      list.length ? sb.rpc('ot_my_entries', { tokens: list }) : Promise.resolve({ data: [] })
    ]);
    if (h.error) { box.innerHTML = ''; return; }
    const tok = {};
    (m.data || []).forEach((r) => (tok[r.id] = r));
    mineRows = m.data || [];
    const rows = h.data || [];
    const seen = {}, dup = new Set();
    [...rows].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).forEach((r) => { const k = dupKey(r); if (seen[k]) dup.add(r.id); else seen[k] = 1; });
    const by = {};
    rows.forEach((r) => (by[r.work_date] = by[r.work_date] || []).push(r));
    const dayMins = (rs) => {
      const iv = rs.map((r) => span(r.start_time, r.end_time)).filter(Boolean).sort((a, b) => a[0] - b[0]), mg = [];
      iv.forEach((x) => { const l = mg[mg.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else mg.push([...x]); });
      return mg.reduce((s2, x) => s2 + x[1] - x[0], 0);
    };
    const totalMin = Object.values(by).reduce((s2, rs) => s2 + dayMins(rs), 0);
    const lbl = (d) => { const x = parseD(d); return `${x.getDate()}/${x.getMonth() + 1}`; };
    const arr = (dir) => `<button type="button" class="btn sm" data-cy="${dir}">${(lang === 'ar' ? dir > 0 : dir < 0) ? '‹' : '›'}</button>`;
    box.innerHTML = `<div class="r-card ot-mine">
      <div class="ot-rech"><h3 class="r-q" style="margin:0">${t('rec')} . ${esc(driver)}</h3><div class="flex" style="flex-wrap:nowrap">${arr(-1)}<b class="small" style="white-space:nowrap">${lbl(hcyc.start)} - ${lbl(hcyc.end)}</b>${arr(1)}</div></div>
      ${rows.length ? `<div class="ot-recsum">${esc(t('rec_sum', { n: rows.length, h: fmtH(totalMin) }))}</div>` : `<p class="muted small">${t('rec_none')}</p>`}
      ${Object.keys(by).sort().reverse().map((d) => `<div class="ot-mday">${fmtDay(d)} ${isWeekend(d) ? `<span class="badge b-amber">${t('weekend')}</span>` : ''}<span class="grow"></span><span>${fmtH(dayMins(by[d]))}</span></div>
        ${by[d].sort((a, b) => (a.start_time < b.start_time ? -1 : 1)).map((r) => { const own = tok[r.id]; return `<div class="ot-mitem${dup.has(r.id) ? ' ot-dup' : ''}">
          <div class="ot-mtx"><b>${r.start_time.slice(0, 5)} → ${r.end_time.slice(0, 5)}</b> . ${esc(routeLabel(r.route))}${dup.has(r.id) ? ` <span class="badge b-red">${t('dup')}</span>` : ''}
            ${(r.passengers || []).length || r.comment ? `<small>${esc([(r.passengers || []).join(', '), r.comment || ''].filter(Boolean).join(' . '))}</small>` : ''}</div>
          ${own && canEdit(r.work_date) ? `<div class="ot-mact"><button type="button" class="btn sm" data-ed="${own.edit_token}">${t('edit')}</button><button type="button" class="btn sm" data-dl="${own.edit_token}" style="color:var(--red)">${t('del')}</button></div>` : ''}
        </div>`; }).join('')}`).join('')}
      <p class="small muted" style="margin:12px 0 0">${esc(t('mine_note2', { d: editDays() }))}</p></div>`;
    $$('[data-cy]', box).forEach((b) => (b.onclick = () => { const d = parseD(hcyc.start); hcyc = cycleOf(ymd(new Date(d.getFullYear(), d.getMonth() + +b.dataset.cy, d.getDate()))); renderMine(); }));
    $$('[data-ed]', box).forEach((b) => (b.onclick = () => startEdit(mineRows.find((r) => r.edit_token === b.dataset.ed))));
    $$('[data-dl]', box).forEach((b) => (b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('sure'); b.classList.add('primary'); b.style.color = ''; return; }
      const { error: e2 } = await sb.rpc('ot_delete_entry', { p_token: b.dataset.dl });
      if (e2) return toast(t(/locked/.test(e2.message) ? 'e_locked' : 'e_generic'));
      toast(t('deleted'));
      if (editing === b.dataset.dl) stopEdit(); else renderMine();
    }));
  }

  function startEdit(r) {
    editing = r.edit_token; done = null; driver = r.driver; day = r.work_date;
    trips = [{ start: r.start_time.slice(0, 5), end: r.end_time.slice(0, 5), route: r.route, pass: [...(r.passengers || [])], comment: r.comment || '', err: {} }];
    render();
    window.scrollTo(0, 0);
  }
  function stopEdit() { editing = null; trips = [newTrip()]; day = ymd(new Date()); render(); }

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
      if (driver && !(S.drivers || []).includes(driver)) driver = '';
      trips = [newTrip()];
      render();
    }
  };
})();
