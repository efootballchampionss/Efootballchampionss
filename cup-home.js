/* cup home card: shows a player his cup tie at the top of the home page.
   Additive, self-contained. Remove the script tag from index.html to undo. */
(function () {
  var SUPA = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var CUPS = [{ slug: 'elite', file: 'elite-cup.html' }, { slug: 'shield', file: 'super-shield.html' }];
  var busy = false, tries = 0, settled = false;

  function me() {
    try { var c = JSON.parse(localStorage.getItem('cr') || 'null'); if (c && c.n) return { n: c.n, p: c.p || '' }; } catch (e) {}
    try { var q = JSON.parse(localStorage.getItem('plc') || 'null'); if (q && q.name) return { n: q.name, p: q.ph || '' }; } catch (e) {}
    return null;
  }
  function rpc(fn, body) {
    return fetch(SUPA + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json().catch(function () { return null; }); });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function app() { return document.getElementById('app') || document.querySelector('main'); }
  function existing() { return document.getElementById('cupHomeCard'); }

  function render(list) {
    var host = app();
    var old = existing();
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!host || !list.length) return;
    var c = list[0];
    var div = document.createElement('div');
    div.className = 'card';
    div.id = 'cupHomeCard';
    div.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;margin:0 0 4px">' +
        '<span style="font-size:1.15rem">🏆</span><h2 style="margin:0;font-size:1.05rem">' + esc(c.cup) + '</h2>' +
      '</div>' +
      '<p style="margin:0 0 8px;font-size:.9rem;color:#B9CDEE">' + esc(c.round) + ' · ضد ' + esc(c.opp) + '</p>' +
      '<a class="btn" href="' + c.file + '?m=' + c.mu + '" style="display:block;text-align:center;text-decoration:none">افتح ماتشك</a>';
    host.insertBefore(div, host.firstChild);
    [250, 900, 2000, 3500].forEach(function (t) { setTimeout(top, t); });
  }

  function top() {
    var host = app(), c = existing();
    if (!host || !c) return;
    if (host.firstElementChild !== c) host.insertBefore(c, host.firstElementChild);
  }

  function load() {
    if (busy || settled || tries > 8) return;
    var m = me();
    if (!m) return;
    busy = true; tries++;
    Promise.all(CUPS.map(function (c) {
      return rpc('ef_cup_state', { p_slug: c.slug, p_name: m.n, p_phone: m.p }).then(function (j) {
        if (!j || !j.ok || !j.me) return null;
        var mine = (j.matchups || []).filter(function (x) { return (x.home === j.me || x.away === j.me) && !x.winner; });
        if (!mine.length) return null;
        var mu = mine[0], rn = '';
        (j.rounds || []).forEach(function (r) { if (r.rnd === mu.rnd) rn = r.name; });
        var oppId = mu.home === j.me ? mu.away : mu.home;
        var p = (j.players || {})[String(oppId)] || {};
        return { cup: (j.tournament || {}).name || c.slug, round: rn || ('دور ' + mu.rnd), opp: p.name || 'بانتظار المتأهل', mu: mu.id, file: c.file };
      }).catch(function () { return null; });
    })).then(function (res) {
      var list = res.filter(Boolean);
      render(list);
      busy = false;
      if (list.length) settled = true;
    }).catch(function () { busy = false; });
  }

  function boot() {
    load();
    var host = app();
    if (host && window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (settled) { mo.disconnect(); return; }
        if (!existing()) load();
      });
      mo.observe(host, { childList: true });
    }
    setTimeout(load, 1200);
    setTimeout(load, 3500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(load, 600); });
})();
