/* account-hub.js — «حسابي» بيجمع كل حاجة في مكان واحد.
   كارت صغير فوق خانات الحساب: ترتيبك في البطولة + ماتشك الجاي + حالة اختيارك في الفانتاسي + روابط سريعة.
   إضافة بس: مفيش تعديل على app.js. للرجوع: شيل سطر الـscript من index.html. */
(function () {
  var SB = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var DEMO = /[?&]demo=1/.test(location.search);
  var TNAME = DEMO ? 'تجربة الفانتاسي' : 'البطولة 49';
  var FANT = '49-fantasy.html' + (DEMO ? '?demo=1' : '');
  var cache = null, busy = false;

  function sess() { try { var s = JSON.parse(localStorage.getItem('as') || sessionStorage.getItem('as') || 'null'); return s && s.a ? s : null; } catch (e) { return null; } }
  function H(x) { var ss = sess(); var tok = (ss && ss.a) ? ss.a : KEY; var h = { apikey: KEY, Authorization: 'Bearer ' + tok }; for (var k in x) h[k] = x[k]; return h; }
  function get(p) { return fetch(SB + '/rest/v1/' + p, { headers: H() }).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function left(c) {
    var ms = c - Date.now(); if (ms <= 0) return 'قفلت';
    var h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
    return (h ? h + ':' : '') + pad(m) + ':' + pad(s);
  }
  function openRound(rounds) {
    var now = Date.now();
    for (var i = 0; i < rounds.length; i++) {
      var r = rounds[i], o = r.opens_at ? Date.parse(r.opens_at) : 0, c = r.closes_at ? Date.parse(r.closes_at) : 0;
      if (o && c && now >= o && now < c) return r;
    }
    return null;
  }
  function css() {
    if (document.getElementById('achubcss')) return;
    var st = document.createElement('style'); st.id = 'achubcss';
    st.textContent = [
      '#achub{max-width:720px;margin:0 auto 10px;padding:0 12px;direction:rtl;font-family:inherit}',
      '#achub .ah{background:linear-gradient(160deg,#0d2a52,#0a1f3d);border:1px solid #ffffff1f;border-radius:18px;padding:12px;color:#eaf1ff}',
      '#achub .ah-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}',
      '#achub .ah-t{font-weight:900;font-size:.9rem}',
      '#achub .ah-demo{background:#3a2a05;color:#f7ce58;border:1px solid #f0c24a55;font-weight:800;font-size:.68rem;padding:2px 8px;border-radius:999px}',
      '#achub .ah-row{display:flex;gap:8px;margin-bottom:8px}',
      '#achub .ah-tile{flex:1;background:#ffffff0d;border-radius:14px;padding:9px 8px;text-align:center}',
      '#achub .ah-tile b{display:block;font-size:1.05rem;color:#f0c24a;font-weight:900;line-height:1.2}',
      '#achub .ah-tile span{display:block;font-size:.66rem;color:#9fb3d9;margin-top:2px}',
      '#achub .ah-line{font-size:.78rem;color:#cfe0ff;display:flex;justify-content:space-between;gap:8px;padding:6px 2px}',
      '#achub .ah-line b{color:#eaf1ff}',
      '#achub .ah-clock{color:#f0c24a;font-weight:900;font-variant-numeric:tabular-nums;direction:ltr}',
      '#achub .ah-links{display:flex;gap:8px;margin-top:8px}',
      '#achub .ah-links a{flex:1;text-align:center;text-decoration:none;font-weight:800;font-size:.78rem;padding:9px 6px;border-radius:12px;background:#ffffff14;color:#cfe0ff}',
      '#achub .ah-links a.g{background:#f0c24a;color:#08213f}'
    ].join('');
    document.head.appendChild(st);
  }

  function render() {
    if (!/^#account/.test(location.hash || '')) { var old = document.getElementById('achub'); if (old) old.remove(); return; }
    var app = document.getElementById('app');
    if (!app || !cache) return;
    css();
    var host = document.getElementById('achub');
    if (!host) {
      host = document.createElement('div'); host.id = 'achub';
      app.insertBefore(host, app.firstChild);
    } else if (host.parentNode !== app) { app.insertBefore(host, app.firstChild); }
    var d = cache, h = '';
    h += '<div class="ah"><div class="ah-h"><span class="ah-t">كل حاجة في مكان واحد</span>' + (DEMO ? '<span class="ah-demo">تجربة</span>' : '') + '</div>';
    h += '<div class="ah-row">';
    h += '<div class="ah-tile"><b>' + (d.rank ? '#' + d.rank : '—') + '</b><span>ترتيبك في البطولة</span></div>';
    h += '<div class="ah-tile"><b>' + (d.points != null ? d.points : '—') + '</b><span>نقط البطولة</span></div>';
    h += '<div class="ah-tile"><b>' + (d.fan ? '✓' : '—') + '</b><span>فانتاسي الجولة</span></div>';
    h += '</div>';
    if (d.match) h += '<div class="ah-line"><span>ماتشك الجاي</span><b>' + esc(d.match.opp) + '</b></div>';
    else if (d.round) h += '<div class="ah-line"><span>الجولة ' + d.round.number + '</span><b>مفيش ماتش ليك</b></div>';
    else h += '<div class="ah-line"><span>البطولة</span><b>مفيش جولة مفتوحة دلوقتي</b></div>';
    if (d.round && d.round.closes_at && !(d.match && d.match.scored)) h += '<div class="ah-line"><span>بتقفل بعد</span><span class="ah-clock" id="ahClock">' + left(Date.parse(d.round.closes_at)) + '</span></div>';
    if (d.fan) h += '<div class="ah-line"><span>اختياراتك</span><b style="font-size:.74rem">' + esc(d.fan) + '</b></div>';
    h += '<div class="ah-links"><a class="g" href="' + FANT + '">' + (d.fan ? 'الفانتاسي' : 'اختار فانتاسي') + '</a><a href="index.html#standings">الترتيب</a><a href="49-chat.html">اسأل</a></div>';
    h += '</div>';
    host.innerHTML = h;
  }

  function load() {
    if (busy) return Promise.resolve();
    busy = true;
    var s = sess();
    if (!s) { cache = null; busy = false; render(); return Promise.resolve(); }
    return fetch(SB + '/auth/v1/user', { headers: H({ Authorization: 'Bearer ' + s.a }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (u) {
      if (!u) { cache = null; return; }
      var ref = String(u.phone || '').replace(/\D/g, '') || String((u.email || '').split('@')[0] || '').replace(/^p/, '').replace(/\D/g, '');
      return get('swiss_tournaments?select=id&name=eq.' + encodeURIComponent(TNAME) + '&limit=1').then(function (ts) {
        var t = (ts || [])[0]; if (!t) return;
        return Promise.all([
          get('swiss_rounds?tournament_id=eq.' + t.id + '&select=id,number,opens_at,closes_at&order=number.asc'),
          get('swiss_players?tournament_id=eq.' + t.id + '&select=id,name,player_key')
        ]).then(function (res) {
          var rounds = res[0] || [], pls = res[1] || [];
          var me = ref ? pls.filter(function (p) { return String(p.player_key) === ref; })[0] : null;
          var rids = rounds.map(function (r) { return r.id; });
          var mp = rids.length ? get('swiss_matches?round_id=in.(' + rids.join(',') + ')&select=player_a,player_b,score_a,score_b,is_bye').catch(function () { return []; }) : Promise.resolve([]);
          return mp.then(function (ms) {
          var pts = {}, gd = {};
          (ms || []).forEach(function (m) {
            if (m.score_a == null || m.score_b == null || m.is_bye) return;
            var add = function (id, p, g) { var k = String(id); pts[k] = (pts[k] || 0) + p; gd[k] = (gd[k] || 0) + g; };
            add(m.player_a, m.score_a > m.score_b ? 3 : (m.score_a === m.score_b ? 1 : 0), m.score_a - m.score_b);
            add(m.player_b, m.score_b > m.score_a ? 3 : (m.score_a === m.score_b ? 1 : 0), m.score_b - m.score_a);
          });
          var sorted = pls.slice().sort(function (a, b) { var ka = String(a.id), kb = String(b.id); return ((pts[kb] || 0) - (pts[ka] || 0)) || ((gd[kb] || 0) - (gd[ka] || 0)); });
          var idx = me ? sorted.findIndex(function (x) { return String(x.id) === String(me.id); }) : -1;
          var d = { rank: idx >= 0 ? idx + 1 : null, points: idx >= 0 ? (pts[String(me.id)] || 0) : null, round: null, match: null, fan: '' };
          var r = openRound(rounds);
          if (r) {
            d.round = r;
            var jobs = [get('fantasy_picks?tournament_id=eq.' + t.id + '&round_id=eq.' + r.id + '&account_ref=eq.' + encodeURIComponent(ref) + '&select=p1,p2,p3').catch(function () { return []; })];
            jobs.push(me ? get('swiss_matches?round_id=eq.' + r.id + '&select=player_a,player_b,score_a,score_b').catch(function () { return []; }) : Promise.resolve([]));
            return Promise.all(jobs).then(function (rr) {
              var pk = (rr[0] || [])[0];
              if (pk) {
                var nm = function (id) { var p = pls.filter(function (x) { return String(x.id) === String(id); })[0]; return p ? p.name : ''; };
                d.fan = [nm(pk.p1), nm(pk.p2), nm(pk.p3)].filter(Boolean).join(' · ');
              }
              var mine = me ? (rr[1] || []).filter(function (m) { return String(m.player_a) === String(me.id) || String(m.player_b) === String(me.id); })[0] : null;
              if (mine) {
                var iA = String(mine.player_a) === String(me.id), oid = iA ? mine.player_b : mine.player_a;
                var o = pls.filter(function (p) { return String(p.id) === String(oid); })[0];
                d.match = { opp: o ? o.name : 'الخصم', scored: mine.score_a != null && mine.score_b != null };
              }
              cache = d;
            });
          }
          cache = d;
          });
        });
      });
    }).catch(function () { }).then(function () { busy = false; render(); });
  }

  function start() {
    load();
    setInterval(function () {
      if (!/^#account/.test(location.hash || '')) { var old = document.getElementById('achub'); if (old) old.remove(); return; }
      render();
      var c = document.getElementById('ahClock');
      if (c && cache && cache.round) c.textContent = left(Date.parse(cache.round.closes_at));
    }, 1200);
    setInterval(load, 120000);
    window.addEventListener('hashchange', function () { load(); render(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
