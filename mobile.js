/* Mobile layer: turns wide tables into cards and folds the language switch.
   Developed by Khadijah Kinanah */
(function () {
  var NARROW = '(max-width:860px)';
  function narrow() { return window.matchMedia(NARROW).matches; }

  // keep everything in one cell on the value side, so text and badges stack neatly
  function wrapCell(td) {
    if (td.querySelector(':scope > .mv')) return;
    var nodes = Array.prototype.filter.call(td.childNodes, function (n) {
      return !(n.nodeType === 3 && !n.textContent.trim());
    });
    if (nodes.length < 2) return;
    var box = document.createElement('div');
    box.className = 'mv';
    while (td.firstChild) box.appendChild(td.firstChild);
    td.appendChild(box);
  }

  function labelTable(tb) {
    var heads = [];
    var hr = tb.querySelector('thead tr') || null;
    if (!hr) return;
    Array.prototype.forEach.call(hr.children, function (th) {
      var span = parseInt(th.getAttribute('colspan') || '1', 10);
      var txt = (th.textContent || '').replace(/\s+/g, ' ').trim();
      for (var i = 0; i < span; i++) heads.push(txt);
    });
    var cols = heads.length;
    var rows = tb.querySelectorAll('tbody tr');
    Array.prototype.forEach.call(rows, function (tr) {
      if (tr.dataset.ml === String(cols)) return;
      var idx = 0;
      Array.prototype.forEach.call(tr.children, function (td, n) {
        if (td.tagName !== 'TD') return;
        if (!td.hasAttribute('colspan')) {
          td.setAttribute('data-label', heads[idx] || '');
          if (n === 0 && cols > 2) td.classList.add('mhead');
          else wrapCell(td);
        }
        idx += parseInt(td.getAttribute('colspan') || '1', 10);
      });
      tr.dataset.ml = String(cols);
    });
    tb.classList.add('mcards');
  }

  var queued = false;
  function scan() {
    queued = false;
    var list = document.querySelectorAll('table.t');
    Array.prototype.forEach.call(list, function (tb) {
      if (tb.closest('.no-mcards')) return;
      labelTable(tb);
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(scan); } }

  // language switch: on phones show only the current language, tap to open
  document.addEventListener('click', function (e) {
    var open = document.querySelectorAll('.lang-sel.open');
    var sel = e.target.closest && e.target.closest('.lang-sel');
    Array.prototype.forEach.call(open, function (s) { if (s !== sel) s.classList.remove('open'); });
    if (!sel || !narrow()) return;
    if (!sel.classList.contains('open')) {
      e.preventDefault();
      e.stopPropagation();
      sel.classList.add('open');
    } else {
      sel.classList.remove('open');
    }
  }, true);

  function start() {
    scan();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
