/* player-profile.js — دوس على اسم أي لاعب (في الترتيب أو الماتشات) يفتح بروفايله.
   إضافي بالكامل، قراءة فقط من الجداول العامة (players/leagues/matches).
   من غير أي بيانات مخفية: مفيش تليفون ولا واتساب. */
(function () {
  'use strict';
  if (window.__pprof) return; window.__pprof = 1;
  var TZ = 'Africa/Cairo', cache = { at: 0, players: null, leagues: null };
  function g(n) { try { return (0, eval)('typeof ' + n + '!=="undefined"?' + n + ':null'); } catch (e) { return null; } }
  function rest(path) {
    var KEY = g('KEY');
    return fetch(g('SB') + '/rest/v1/' + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(function (r) { return r.ok ? r.json() : []; });
  }
  function baseData() {
    if (Date.now() - cache.at < 60000 && cache.players) return Promise.resolve(cache);
    return Promise.all([
      rest('players?select=id,name,league_id'),
      rest('leagues?select=id,name')
    ]).then(function (x) { cache.at = Date.now(); cache.players = x[0] || []; cache.leagues = x[1] || []; return cache; });
  }
  var css = document.createElement('style');
  css.textContent = [
    '.pp-sh{position:fixed;inset:0;z-index:99998;background:rgba(3,10,28,.82);display:flex;align-items:flex-end;justify-content:center}',
    '.pp-card{background:#0b1f4a;border:1px solid #f0c24a66;border-radius:20px 20px 0 0;padding:20px 16px 24px;width:100%;max-width:430px;color:#fff;font-family:Alexandria,Tahoma,sans-serif;text-align:center;box-shadow:0 -10px 40px #000a;max-height:82vh;overflow-y:auto}',
    '.pp-name{margin:0;font-size:1.25rem;color:#f0c24a;font-weight:800}',
    '.pp-league{margin:2px 0 14px;font-size:.85rem;color:#b9cdee}',
    '.pp-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}',
    '.pp-stat{background:#122c5e;border:1px solid #ffffff1f;border-radius:12px;padding:9px 4px}',
    '.pp-stat b{display:block;font-size:1.15rem;color:#f0c24a}',
    '.pp-stat span{font-size:.72rem;color:#b9cdee}',
    '.pp-form{display:flex;gap:6px;justify-content:center;margin-bottom:14px;min-height:28px}',
    '.pp-fb{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.85rem}',
    '.pp-w{background:#1c7c4a;color:#fff}.pp-d{background:#5a6b8c;color:#fff}.pp-l{background:#a33;color:#fff}',
    '.pp-sec{font-size:.8rem;color:#b9cdee;margin:0 0 6px}',
    '.pp-next{background:#122c5e;border:1px solid #f0c24a44;border-radius:12px;padding:10px;font-size:.9rem;line-height:1.8}',
    '.pp-next b{color:#f0c24a}',
    '.pp-x{position:absolute;inset-inline-start:14px;top:12px;background:none;border:0;color:#b9cdee;font-size:1.2rem;cursor:pointer;z-index:2}',
    '.pp-load{padding:30px 0;color:#b9cdee}'
  ].join('');
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtAr(iso) {
    var d = new Date(iso);
    return new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long' }).format(d) + ' ' + new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(d);
  }
  function show(playerId) {
    var old = document.querySelector('.pp-sh'); if (old) old.remove();
    var sh = document.createElement('div'); sh.className = 'pp-sh';
    var c = document.createElement('div'); c.className = 'pp-card'; c.style.position = 'relative';
    var x = document.createElement('button'); x.className = 'pp-x'; x.textContent = '✕'; x.onclick = function () { sh.remove(); };
    c.appendChild(x);
    var load = document.createElement('div'); load.className = 'pp-load'; load.textContent = 'بنحمّل...'; c.appendChild(load);
    sh.appendChild(c);
    sh.addEventListener('click', function (e) { if (e.target === sh) sh.remove(); });
    document.body.appendChild(sh);
    Promise.all([baseData(), rest('matches?select=round,home_id,away_id,home_goals,away_goals,scheduled_at,league_id&or=(home_id.eq.' + playerId + ',away_id.eq.' + playerId + ')&order=round')]).then(function (r) {
      var bd = r[0], ms = r[1] || [];
      var me = bd.players.filter(function (p) { return p.id === playerId; })[0];
      if (!me) { load.textContent = 'اللاعب مش موجود'; return; }
      var lg = bd.leagues.filter(function (l) { return l.id === me.league_id; })[0];
      var w = 0, d = 0, l = 0, gf = 0, ga = 0, form = [], next = null;
      ms.forEach(function (m) {
        var home = m.home_id === playerId;
        if (m.home_goals == null || m.away_goals == null) { if (!next) next = m; return; }
        var mf = home ? m.home_goals : m.away_goals, mo = home ? m.away_goals : m.home_goals;
        gf += mf; ga += mo;
        if (mf > mo) { w++; form.push('w'); } else if (mf === mo) { d++; form.push('d'); } else { l++; form.push('l'); }
      });
      var pts = w * 3 + d, played = w + d + l;
      form = form.slice(-5);
      var html = '<h2 class="pp-name">' + esc(me.name) + '</h2>' +
        '<p class="pp-league">' + esc(lg ? lg.name : '') + '</p>' +
        '<div class="pp-grid">' +
        '<div class="pp-stat"><b>' + played + '</b><span>لعب</span></div>' +
        '<div class="pp-stat"><b>' + w + '</b><span>فوز</span></div>' +
        '<div class="pp-stat"><b>' + d + '</b><span>تعادل</span></div>' +
        '<div class="pp-stat"><b>' + l + '</b><span>خسارة</span></div>' +
        '<div class="pp-stat"><b>' + pts + '</b><span>نقاط</span></div>' +
        '<div class="pp-stat"><b>' + gf + '</b><span>له</span></div>' +
        '<div class="pp-stat"><b>' + ga + '</b><span>عليه</span></div>' +
        '<div class="pp-stat"><b>' + (played ? Math.round(w / played * 100) : 0) + '٪</b><span>نسبة الفوز</span></div>' +
        '</div>';
      if (form.length) {
        html += '<p class="pp-sec">آخر النتائج</p><div class="pp-form">' + form.map(function (f) {
          return '<div class="pp-fb pp-' + f + '">' + (f === 'w' ? 'ف' : f === 'd' ? 'ت' : 'خ') + '</div>';
        }).join('') + '</div>';
      }
      if (next) {
        var opp = bd.players.filter(function (p) { return p.id === (next.home_id === playerId ? next.away_id : next.home_id); })[0];
        html += '<p class="pp-sec">الماتش الجاي — الجولة ' + next.round + '</p><div class="pp-next">ضد <b>' + esc(opp ? opp.name : '؟') + '</b>' +
          (next.scheduled_at ? '<br>📅 ' + fmtAr(next.scheduled_at) : '') + '</div>';
      }
      load.remove();
      var div = document.createElement('div'); div.innerHTML = html; c.appendChild(div);
    }).catch(function () { load.textContent = 'حصل خطأ في التحميل، جرّب تاني'; });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('button, a, .pp-sh, .mt-sh')) return;
    var el = e.target.closest('.pn[data-p], [data-pname]');
    if (!el) return;
    var name = el.getAttribute('data-p') || el.getAttribute('data-pname');
    if (!name) return;
    baseData().then(function (bd) {
      var me = bd.players.filter(function (p) { return p.name === name; })[0];
      if (me) show(me.id);
    });
  }, true);
})();
