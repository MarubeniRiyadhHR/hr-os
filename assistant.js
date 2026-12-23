(function () {
  'use strict';
  const HR = window.HR;
  const { S, t, esc, ic, $ } = HR;

  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const STOP = new Set(['the', 'a', 'an', 'is', 'are', 'do', 'i', 'my', 'how', 'what', 'to', 'of', 'in', 'can', 'me', 'and', 'or', 'for', 'وش', 'كيف', 'ايش', 'هل', 'في', 'من', 'على', 'عن', 'ابي', 'ابغى', 'انا', 'لي', 'ما', 'هو', 'هي', 'كم', 'は', 'の', 'を', 'に', 'が', 'です', 'か']);
  const tokens = (s) => {
    const n = norm(s);
    const words = n.split(' ').filter((w) => w && !STOP.has(w));
    const cjk = (n.match(/[\u3040-\u30ff\u4e00-\u9fff]+/g) || []).flatMap((w) => {
      const out = [];
      for (let i = 0; i < w.length - 1; i++) out.push(w.slice(i, i + 2));
      return out;
    });
    return [...words, ...cjk];
  };

  const INTENTS = [
    { id: 'balance', kw: ['رصيد', 'رصيدي', 'balance', 'remaining', '残', '残日数', 'كم باقي'] },
    { id: 'pending', kw: ['طلباتي', 'طلبي', 'my requests', 'pending', 'status', 'حاله', 'وين وصل', '申請状況', 'ステータス'] },
    { id: 'contract', kw: ['عقدي', 'العقد', 'contract', '契約'] },
    { id: 'late', kw: ['تاخيري', 'تاخير', 'late', 'lateness', '遅刻'] },
    { id: 'newleave', kw: ['اطلب اجازه', 'طلب اجازه', 'request leave', 'apply leave', '休暇申請'] }
  ];

  const intentAnswer = (id) => {
    const e = S.myEmp ? HR.emp(S.myEmp) : null;
    if (!e && id !== 'newleave') return t('bot_not_linked');
    if (id === 'balance') return t('bot_balance', { n: HR.leaveBalance(e), tot: HR.leaveEntitlement(e) });
    if (id === 'pending') {
      const p = (S.data.leaves || []).filter((r) => r.employee_id === e.id && r.status.startsWith('pending'));
      if (!p.length) return t('bot_no_pending');
      return t('bot_pending', { n: p.length }) + '\n' + p.map((r) => `. ${HR.kindLabel(r.kind)} ${HR.fmtDate(r.start_date)}: ${t('ls_' + r.status)}`).join('\n');
    }
    if (id === 'contract') return e.contract_type === 'indefinite' ? t('bot_contract_ind') : e.contract_end ? t('bot_contract', { d: HR.fmtDate(e.contract_end), n: HR.contractLeft(e) }) : t('bot_contract_none');
    if (id === 'late') return t('bot_late_hint');
    if (id === 'newleave') { setTimeout(() => HR.newLeave('annual', () => HR.route()), 300); return t('bot_opening_form'); }
  };

  const answer = (text) => {
    const n = norm(text);
    const leaveWord = /(leave|vacation|اجاز|休暇|有給)/.test(n);
    const countWord = /(how many|how much|balance|remaining|left|كم|رصيد|باقي|何日|残)/.test(n);
    if (leaveWord && countWord && !/(request|apply|اطلب|طلب|申請)/.test(n)) return { a: intentAnswer('balance') };
    for (const it of INTENTS) if (it.kw.some((k) => n.includes(norm(k)))) return { a: intentAnswer(it.id) };
    const qt = tokens(text);
    if (!qt.length) return null;
    let best = null, bestScore = 0;
    (S.faqs || []).filter((f) => f.active).forEach((f) => {
      const qx = new Set(tokens([f.q_en, f.q_ar, f.q_ja, f.keywords].join(' ')));
      const ax = new Set(tokens([f.a_en, f.a_ar, f.a_ja].join(' ')));
      let s = 0;
      qt.forEach((w) => {
        if (qx.has(w)) s += 2;
        else if ([...qx].some((x) => x.length > 3 && (x.startsWith(w) || w.startsWith(x)))) s += 1.2;
        else if (ax.has(w)) s += 0.5;
      });
      s = s / Math.sqrt(qt.length);
      if (s > bestScore) { bestScore = s; best = f; }
    });
    if (best && bestScore >= 1) return { a: best['a_' + S.lang] || best.a_en, f: best };
    return null;
  };

  const suggestions = () => {
    const base = (S.faqs || []).filter((f) => f.active).slice(0, 5).map((f) => f['q_' + S.lang] || f.q_en);
    const mine = S.myEmp ? [t('bot_q_balance'), t('bot_q_pending')] : [];
    return [...mine, ...base];
  };

  let panel = null;
  const push = (cls, text, chips) => {
    const b = $('.bot-b', panel);
    const m = document.createElement('div');
    m.className = 'msg ' + cls;
    m.textContent = text;
    b.appendChild(m);
    if (chips && chips.length) {
      const c = document.createElement('div');
      c.className = 'chips';
      chips.forEach((q) => {
        const btn = document.createElement('button');
        btn.textContent = q;
        btn.onclick = () => ask(q);
        c.appendChild(btn);
      });
      b.appendChild(c);
    }
    b.scrollTop = b.scrollHeight;
  };
  const ask = (q) => {
    if (!q.trim()) return;
    push('me', q);
    setTimeout(() => {
      const r = answer(q);
      if (r) push('it', r.a, r.f ? [] : null);
      else push('it', t('bot_fallback'), suggestions().slice(0, 4));
    }, 250);
  };

  const open = () => {
    if (panel) { $('input', panel).focus(); return; }
    panel = document.createElement('div');
    panel.className = 'bot';
    panel.innerHTML = `<div class="bot-h"><div class="avatar" style="background:rgba(255,255,255,.2);color:#fff">${ic('sparkle')}</div><div><b>${t('bot_name')}</b><span>${t('bot_tag')}</span></div><button class="icon-btn" data-x>${ic('x')}</button></div>
      <div class="bot-b"></div>
      <form class="bot-f"><input class="input" placeholder="${t('bot_ph')}" dir="auto"><button class="btn primary" type="submit">${ic('send')}</button></form>`;
    document.body.appendChild(panel);
    $('[data-x]', panel).onclick = close;
    $('form', panel).onsubmit = (e) => {
      e.preventDefault();
      const i = $('input', panel);
      ask(i.value);
      i.value = '';
    };
    const name = ((S.profile && S.profile.full_name) || '').split(' ')[0];
    push('it', t('bot_hello', { name }), suggestions());
    $('input', panel).focus();
  };
  const close = () => { panel && panel.remove(); panel = null; };

  HR.bot = {
    mount() {
      const typed = panel ? $('input', panel).value : '';
      close();
      const old = $('.bot-fab');
      old && old.remove();
      const fab = document.createElement('button');
      fab.className = 'bot-fab';
      fab.title = t('bot_name');
      fab.innerHTML = ic('sparkle');
      fab.onclick = () => (panel ? close() : open());
      document.body.appendChild(fab);
      if (typed) { open(); $('input', panel).value = typed; }
    },
    open,
    answer
  };
})();
