/* cpfill-fix.js — retry fill for cup hero images (elite/shield).
   Additive patch: if an img.cpimg has no src, fill it from window.__CI when
   ready; if its cupimg-*.js script never executed, reload it (bounded). */
(function(){
  if (window.__cpfillFix) return;
  window.__cpfillFix = 1;
  var lastRetry = {}, tries = {};
  function tick(){
    try {
      if (typeof CPFILL !== 'function') return;
      var imgs = document.querySelectorAll('img.cpimg'), now = Date.now();
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i], k = im.getAttribute('data-k');
        if (!k || im.getAttribute('src')) continue;
        if (window.__CI && window.__CI[k]) { CPFILL(); continue; }
        tries[k] = tries[k] || 0;
        if (tries[k] >= 12) continue;
        if (lastRetry[k] && now - lastRetry[k] < 15000) continue;
        lastRetry[k] = now; tries[k]++;
        var old = document.getElementById('cpjs_' + k);
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var s = document.createElement('script');
        s.id = 'cpjs_' + k;
        s.src = 'cupimg-' + k + '.js?v=1&cpf=' + tries[k];
        document.head.appendChild(s);
      }
    } catch (e) {}
  }
  setInterval(tick, 2000);
})();
