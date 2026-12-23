/* Keeps what was typed, chosen or attached in the HR screens until it is saved or thrown away on purpose. */
(function () {
  'use strict';
  const HR = window.HR;
  const { S, esc, $, $$ } = HR;
  const TX = {
    en: { back: 'Your unsaved input is back.', file: 'If you had attached a file, please choose it again.', over: 'Start over', sure: 'Sure?', t: 'Not saved yet', q: 'What you entered here is not saved. If you leave now it will be deleted.', stay: 'Keep editing', drop: 'Delete it', out: 'You have input that is not saved yet. Signing out will delete it.', open: 'You have input that is not saved yet. Open the same form to continue: {x}', ok: 'OK', regen: 'You changed the text of this letter by hand. Replace it with new text?', regeny: 'Replace' },
    ar: { back: 'رجعنا لك اللي كتبته وما حفظته.', file: 'إذا كنت مرفق ملف، اختره مرة ثانية لو سمحت.', over: 'ابدأ من جديد', sure: 'متأكد؟', t: 'ما انحفظ للحين', q: 'اللي كتبته هنا ما انحفظ. إذا طلعت الحين بينحذف.', stay: 'أكمل الكتابة', drop: 'احذفه', out: 'عندك شي كتبته وما انحفظ. إذا سجلت خروج بينحذف.', open: 'عندك شي كتبته وما انحفظ. افتح نفس النموذج عشان تكمل: {x}', ok: 'تمام', regen: 'عدلت نص الخطاب بيدك. نستبدله بنص جديد؟', regeny: 'استبدله' },
    ja: { back: '保存していない入力内容を復元しました。', file: 'ファイルを添付していた場合は、もう一度選択してください。', over: '最初からやり直す', sure: 'よろしいですか？', t: 'まだ保存されていません', q: '入力内容はまだ保存されていません。このまま閉じると削除されます。', stay: '入力を続ける', drop: '削除する', out: '保存していない入力があります。サインアウトすると削除されます。', open: '保存していない入力があります。同じフォームを開くと続きから入力できます: {x}', ok: 'OK', regen: '文面は手動で変更されています。新しい文面に置き換えますか？', regeny: '置き換える' }
  };
  const tx = (k) => (TX[S.lang] || TX.en)[k];

  // ---------------------------------------------------------------- drafts
  // Kept in this browser tab only, per signed in user. Passwords and files are never written to it.
  const P = 'hr_keep|';
  const id = (key) => P + ((S.user && S.user.id) || '') + '|' + key;
  const get = (key) => { try { return JSON.parse(sessionStorage.getItem(id(key)) || 'null'); } catch (e) { return null; } };
  const put = (key, title, v) => { try { if (v == null) sessionStorage.removeItem(id(key)); else sessionStorage.setItem(id(key), JSON.stringify({ title, v })); } catch (e) { /* still on the screen */ } };
  const mine = (all) => Object.keys(sessionStorage).filter((k) => k.startsWith(all ? P : id('')));

  // ---------------------------------------------------------------- fields
  const secret = (x) => x.type === 'password' || x.type === 'file' || /pass/i.test(x.name || '');
  const fields = (root) => {
    const seen = {}, m = new Map();
    $$('input,select,textarea', root).forEach((x) => {
      if (x.type === 'hidden' || x.readOnly || x.disabled) return;
      let k = x.name ? x.name + (x.name === 'wk' ? ':' + x.value : '') : x.id ? '#' + x.id : JSON.stringify(Object.assign({}, x.dataset));
      seen[k] = (seen[k] || 0) + 1;
      if (seen[k] > 1) k += '/' + seen[k];
      m.set(k, x);
    });
    if ($('#emode', root)) m.set('#emode', { mode: true, type: '', el: $('#emode', root) });
    return m;
  };
  const val = (x) => (x.mode ? ($('button.on', x.el) || { dataset: {} }).dataset.m : x.type === 'checkbox' ? x.checked : x.type === 'file' ? [...x.files].map((f) => f.name + f.size).join() : x.value);
  const setVal = (x, v) => { if (x.mode) { const b = $(`[data-m="${v}"]`, x.el); if (b) b.click(); } else if (x.type === 'checkbox') x.checked = v; else x.value = v; };
  const read = (root) => { const o = {}; fields(root).forEach((x, k) => (o[k] = val(x))); return o; };
  const changed = (root, base) => { const o = {}; fields(root).forEach((x, k) => { if (k in base && val(x) !== base[k]) o[k] = val(x); }); return o; };
  const plain = (root, o) => { const f = fields(root), r = {}; Object.keys(o).forEach((k) => { const x = f.get(k); if (x && !secret(x)) r[k] = o[k]; }); return Object.keys(r).length ? r : null; };
  // put values back one by one, so that the calculations of the form run, then make sure nothing else moved
  const apply = (root, base, v) => {
    HR.keep.restoring = true;
    const all = Object.assign({}, base, v);
    Object.keys(all).forEach((k) => {
      const x = fields(root).get(k);
      if (!x || x.type === 'file' || val(x) === all[k]) return;
      setVal(x, all[k]);
      if (!x.mode) ['input', 'change'].forEach((n) => x.dispatchEvent(new Event(n, { bubbles: true })));
    });
    const f = fields(root);
    f.forEach((x, k) => { if (k in all && x.type !== 'file' && val(x) !== all[k]) setVal(x, all[k]); });
    const form = $('form', root);
    if (form) form.dispatchEvent(new Event('input'));
    HR.keep.restoring = false;
  };
  const bar = (root, over) => {
    const old = $('[data-kept]', root);
    if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'alert info';
    b.dataset.kept = '1';
    b.style.alignItems = 'center';
    b.innerHTML = `${HR.ic('info')}<div style="flex:1">${esc(tx('back') + ($('input[type=file]', root) ? ' ' + tx('file') : ''))}</div><button type="button" class="btn sm">${esc(tx('over'))}</button>`;
    const btn = $('button', b);
    btn.onclick = () => { if (sure(btn)) { b.remove(); over(); } };
    root.insertBefore(b, root.firstChild);
  };
  // first press asks, second press does it
  const sure = (btn) => {
    if (btn.dataset.sure) return true;
    btn.dataset.sure = '1';
    btn.textContent = tx('sure');
    btn.style.color = 'var(--red)';
    return false;
  };

  const ask = (msg, yes, stay) => new Promise((res) => {
    const m = HR.modal({
      title: esc(tx('t')), size: 'narrow', plain: true,
      body: `<p style="margin:0">${esc(msg)}</p>`,
      foot: `<button class="btn ghost" data-drop style="color:var(--red)">${esc(yes || tx('drop'))}</button><button class="btn primary" data-stay>${esc(stay || tx('stay'))}</button>`,
      onClose: () => res(false)
    });
    $('[data-stay]', m.el).onclick = () => m.close();
    $('[data-drop]', m.el).onclick = () => { res(true); m.close(); };
    setTimeout(() => $('[data-stay]', m.el).focus(), 50);
  });

  // ---------------------------------------------------------------- pop-up forms
  const open = new Set();
  const modal = (o, key, title) => {
    const root = $('.modal-b', o);
    const st = { o, base: null, files: new Map(), dirty: () => !!st.base && o.isConnected && Object.keys(changed(o, st.base)).length > 0 };
    open.add(st);
    const save = () => { if (key && st.base) put(key, title, plain(o, changed(o, st.base))); };
    // closing the file window without choosing keeps the file that was chosen before
    o.addEventListener('change', (e) => {
      const x = e.target;
      if (x.type !== 'file') return;
      if (x.files.length) st.files.set(x, [...x.files]);
      else if (st.files.has(x)) { const d = new DataTransfer(); st.files.get(x).forEach((f) => d.items.add(f)); x.files = d.files; }
    }, true);
    ['input', 'change', 'click'].forEach((n) => o.addEventListener(n, () => setTimeout(() => o.isConnected && save(), 0)));
    // the form is ready once the code that opened it has finished
    Promise.resolve().then(() => {
      st.base = read(o);
      const d = key && get(key);
      if (!d) return;
      const b0 = Object.assign({}, st.base);
      apply(o, b0, d.v);
      if (st.dirty()) bar(root, () => { apply(o, b0, {}); put(key); });
    });
    let going = false;
    st.leave = async () => {
      if (!st.dirty()) return true;
      if (going) return false;
      going = true;
      const y = await ask(tx('q'));
      going = false;
      return y;
    };
    // buttons that would close the form without saving it
    o.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-n],[data-x],[data-letter],[data-arch],[data-rest]');
      if (!b || !st.dirty()) return;
      e.stopPropagation();
      e.preventDefault();
      if (await st.leave()) { st.base = read(o); if (key) put(key); b.click(); }
    }, true);
    st.end = () => { open.delete(st); if (key) put(key); };
    return st;
  };

  // ---------------------------------------------------------------- forms inside a page (settings)
  let page = null;
  const panel = (root, key, title) => {
    const st = { root, key, title, base: read(root) };
    page = st;
    if (!root.dataset.keeping) {
      root.dataset.keeping = '1';
      ['input', 'change'].forEach((n) => root.addEventListener(n, () => { if (page && page.root === root) page.save(); }));
    }
    st.save = () => put(key, title, plain(root, changed(root, st.base)));
    const d = get(key);
    if (!d) return;
    const f = fields(root);
    Object.keys(d.v).forEach((k) => { const x = f.get(k); if (x) setVal(x, d.v[k]); });
    if (Object.keys(changed(root, st.base)).length) bar(root, () => { f.forEach((x, k) => setVal(x, st.base[k])); st.save(); });
  };
  // saved: the fields (all of them, or the ones that pass the test) are no longer unsaved
  const done = (key, test) => {
    if (!page || page.key !== key) return put(key);
    fields(page.root).forEach((x, k) => { if (!test || test(x)) page.base[k] = val(x); });
    page.save();
    const b = $('[data-kept]', page.root);
    if (b && !get(key)) b.remove();
  };

  window.addEventListener('beforeunload', (e) => {
    if (HR.keep.leaving) return;
    if ([...open].some((x) => x.dirty()) || mine().length) { e.preventDefault(); e.returnValue = ''; }
  });

  HR.keep = {
    get, put, modal, panel, done, bar, ask, sure, tx,
    drop: (key) => put(key),
    stop: () => { page = null; },
    clear: () => mine(true).forEach((k) => sessionStorage.removeItem(k)),
    signOut: async () => { if (mine().length && !(await ask(tx('out')))) return false; HR.keep.clear(); return true; },
    // after signing in: another person's drafts go, my own are pointed out
    boot: () => {
      const my = mine();
      mine(true).filter((k) => !my.includes(k)).forEach((k) => sessionStorage.removeItem(k));
      const view = $('#view');
      if (!my.length || !view) return;
      const names = my.map((k) => { try { return JSON.parse(sessionStorage.getItem(k)).title; } catch (e) { return ''; } }).filter(Boolean);
      const b = document.createElement('div');
      b.className = 'alert info';
      b.id = 'keepbar';
      b.style.cssText = 'margin:14px 24px 0;align-items:center';
      b.innerHTML = `${HR.ic('info')}<div style="flex:1">${esc(tx('open').replace('{x}', () => [...new Set(names)].join(' . ')))}</div><button class="btn sm">${esc(tx('ok'))}</button>`;
      $('button', b).onclick = () => b.remove();
      view.parentNode.insertBefore(b, view);
    }
  };
})();
