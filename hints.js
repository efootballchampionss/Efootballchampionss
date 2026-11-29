/* hints.js (add-on 9): small player-friendly details. One switch per detail in CFG below (true / false).
   1) welcome line on the account page, based on the player's state and the round state (from rounds.js).
   Nothing else is changed. No SQL. Install: <script src="hints.js?v=1" defer></script> after rounds.js.
   Roll back: remove that script tag (or set a switch to false). */
(function () {
  if (window.__efcHints) return;
  window.__efcHints = 1;
  var CFG = { welcome: true };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(d) { try { return new Date(d).toLocaleDateString('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function rounds() {
    var out = [];
    if (!window.RND || !RND.get) return out;
    for (var n = 1; n <= 60; n++) { var r = RND.get(n); if (r) out.push(r); }
    return out;
  }
  function line() {
    var acc = (typeof ACC !== 'undefined') ? ACC : null, pl = (typeof PL !== 'undefined') ? PL : null;
    if (!acc && !pl) return '';
    if (typeof OAD !== 'undefined' && OAD && acc) return '';
    var name = (pl && pl.name) || (acc && acc.name) || '';
    var rs = rounds(), open = null, next = null, i;
    for (i = 0; i < rs.length; i++) { if (rs[i].state === 'open' && !open) open = rs[i]; if (rs[i].state === 'upcoming' && !next) next = rs[i]; }
    var t = 'أهلا يا ' + esc(name) + '. ';
    if (!pl) return t + 'حسابك جاهز. لو انت لاعب في البطولة اربط حسابك من الكارت اللي تحت، وأول ما المنظم يوافق هتلاقي ماتشاتك هنا.';
    if (open) return t + 'الجولة ' + open.round + ' مفتوحة دلوقتي. آخر موعد النهارده الساعة 10 مساءً بتوقيت القاهرة.';
    if (next) return t + 'مفيش جولة مفتوحة دلوقتي. الجولة ' + next.round + ' بتفتح ' + fmt(next.opens_at) + ' الساعة 10 مساءً.';
    return t + 'ماتشاتك وإحصائياتك تحت.';
  }
  function paint() {
    if (!CFG.welcome || location.hash !== '#account') return;
    var app = document.getElementById('app');
    if (!app) return;
    var old = app.querySelector('[data-hint="w"]');
    var tx = line();
    if (!tx) { if (old) old.remove(); return; }
    if (old) { if (old.getAttribute('data-t') !== tx) { old.querySelector('p').innerHTML = tx; old.setAttribute('data-t', tx); } return; }
    var d = document.createElement('div');
    d.className = 'card';
    d.setAttribute('data-hint', 'w');
    d.setAttribute('data-t', tx);
    d.innerHTML = '<p class="lg" style="margin:0;text-align:center">' + tx + '</p>';
    app.insertBefore(d, app.firstChild);
  }
  var tm = 0;
  function sched() { clearTimeout(tm); tm = setTimeout(paint, 150); }
  function boot() {
    var app = document.getElementById('app');
    if (app) try { new MutationObserver(sched).observe(app, { childList: true }); } catch (e) {}
    window.addEventListener('hashchange', sched);
    setInterval(paint, 30000);
    sched();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
