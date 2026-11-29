/* tiebreak.js  (add-on 1)
   Ranks a league by: points, goal difference, head-to-head points, head-to-head goal difference,
   head-to-head goals scored. If still equal, the old order stays (goals scored) and the pair is marked
   for a play-off match (entry.po = true). Changes no data, no look.
   Install: add <script src="tiebreak.js?v=1" defer></script> in index.html after the thebest.js tag.
   Roll back: delete that script tag (and the file). Nothing else was changed. */
(function () {
  if (window.__efcTiebreak) return;
  window.__efcTiebreak = 1;
  if (typeof tb !== 'function' || typeof L === 'undefined') return;
  var orig = tb;

  function nt(d) {
    var t = orig(d);
    try {
      var i = 0, out = [];
      while (i < t.length) {
        var j = i + 1;
        while (j < t.length && t[j].Pt === t[i].Pt && t[j].GD === t[i].GD) j++;
        var grp = t.slice(i, j);
        if (grp.length > 1) grp = h2h(d, grp);
        for (var k = 0; k < grp.length; k++) out.push(grp[k]);
        i = j;
      }
      return out;
    } catch (e) { return t; }
  }

  function h2h(d, grp) {
    var m = {}, k, r;
    for (k = 0; k < grp.length; k++) m[grp[k].n] = { p: 0, d: 0, f: 0, ix: k, g: 0 };
    (d.f || []).forEach(function (rd) {
      (rd || []).forEach(function (x) {
        if (!x || !x.g) return;
        var a = d.p[x.a], b = d.p[x.b];
        if (!m[a] || !m[b]) return;
        var ga = x.g[0], gb = x.g[1];
        m[a].f += ga; m[b].f += gb; m[a].g++; m[b].g++;
        m[a].d += ga - gb; m[b].d += gb - ga;
        if (ga > gb) m[a].p += 3; else if (ga < gb) m[b].p += 3; else { m[a].p++; m[b].p++; }
      });
    });
    var s = grp.slice().sort(function (x, y) {
      var X = m[x.n], Y = m[y.n];
      return (Y.p - X.p) || (Y.d - X.d) || (Y.f - X.f) || (X.ix - Y.ix);
    });
    for (k = 0; k < s.length; k++) {
      s[k].po = false;
    }
    for (k = 1; k < s.length; k++) {
      var A = m[s[k - 1].n], B = m[s[k].n];
      if (A.g > 0 && A.p === B.p && A.d === B.d && A.f === B.f) { s[k - 1].po = true; s[k].po = true; }
    }
    return s;
  }

  /* text on the home page: show the new rule */
  var OLD = 'عند التساوي: فارق الأهداف ثم الأهداف المسجلة';
  var NEW = 'عند التساوي: فارق الأهداف ثم المواجهة المباشرة ثم أهداف المواجهة ثم ماتش فاصل';
  function fixText(root) {
    try {
      var w = document.createTreeWalker(root || document.body, 4, null, false), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && n.nodeValue.indexOf(OLD) >= 0) n.nodeValue = n.nodeValue.replace(OLD, NEW);
      }
    } catch (e) {}
  }
  var pend = 0;
  function later() {
    if (pend) return;
    pend = 1;
    setTimeout(function () { pend = 0; fixText(); }, 50);
  }

  window.tb = nt;
  try { L.forEach(function (d) { if (d && d.p && d.f) d.t = nt(d); }); } catch (e) {}
  window.EFC_TIES = function () {
    var o = [];
    try { L.forEach(function (d) { (d.t || []).forEach(function (x) { if (x.po) o.push(d.n + ': ' + x.n); }); }); } catch (e) {}
    return o;
  };
  try { if (typeof r === 'function') r(); } catch (e) {}
  fixText();
  try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
