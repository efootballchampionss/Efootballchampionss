/* fxplus.js v12: additive. "available 10PM to 10PM" line + yellow postponed pill (from matches.extended_until) + matches share poster */
(function () {
  'use strict';
  var SUPA = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var LG = [
    { id: 1, en: 'PREMIER LEAGUE', ar: 'الدوري الإنجليزي', hd: ['#5a2d91', '#7367ff', '#2fdcff'], tx: '#fff', ac: '#5a2d91' },
    { id: 2, en: 'LALIGA', ar: 'الدوري الإسباني', hd: ['#ff4b44'], tx: '#fff', ac: '#ff4b44' },
    { id: 3, en: 'SERIE A', ar: 'الدوري الإيطالي', hd: ['#0a4d8f', '#1d5995', '#1877a4'], tx: '#fff', ac: '#0a4d8f' },
    { id: 4, en: 'LIGA PORTUGAL', ar: 'الدوري البرتغالي', hd: ['#001941'], tx: '#fff', ac: '#2e8b57' },
    { id: 5, en: 'LIGUE 1', ar: 'الدوري الفرنسي', hd: ['#085fff'], tx: '#fff', ac: '#085fff' },
    { id: 6, en: 'BUNDESLIGA', ar: 'الدوري الألماني', hd: ['#ffffff'], tx: '#001941', ac: '#d20515', border: '#d20515' }
  ];
  var W = 1080;
  var CSS = '.fxp-av{text-align:center;font-size:12px;font-weight:800;color:#fff;opacity:.92;margin:-2px 0 4px;letter-spacing:.2px}' +
    '.fxp-pp{display:flex;align-items:center;justify-content:center;gap:6px;margin:-2px auto 2px;background:linear-gradient(180deg,rgba(240,194,74,.28),rgba(240,194,74,.12));border:1px solid rgba(240,194,74,.7);color:#ffd45e;font-size:12px;font-weight:800;border-radius:999px;padding:5px 12px;width:fit-content;max-width:100%;direction:rtl}' +
    '.fxp-btn{border:0;border-radius:12px;padding:10px 14px;font:700 14px Alexandria,Cairo,sans-serif;background:#eef0f6;color:#17171d;margin:4px}' +
    '.fxp-row{display:flex;flex-wrap:wrap;justify-content:center;margin-top:8px}' +
    '.fxp-md{position:fixed;inset:0;z-index:99999;background:rgba(5,10,30,.88);display:flex;flex-direction:column;align-items:center;padding:14px;overflow:auto}' +
    '.fxp-md img{max-width:100%;border-radius:12px;background:#fff}' +
    '.fxp-md .fxp-bar{display:flex;gap:8px;margin:10px 0;flex-wrap:wrap;justify-content:center}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function addCss() { if (document.getElementById('fxpcss')) return; var s = document.createElement('style'); s.id = 'fxpcss'; s.textContent = CSS; document.head.appendChild(s); }
  function get(p) { return fetch(SUPA + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(function (r) { return r.json(); }); }
  var dataP = null;
  function load(force) {
    if (!dataP || force) dataP = Promise.all([
      get('/rest/v1/matches?league_id=in.(1,2,3,4,5,6)&select=id,league_id,round,home_id,away_id,home_goals,away_goals,extended_until&limit=1000'),
      get('/rest/v1/players?select=id,name&limit=500')
    ]).then(function (r) {
      var names = {}; (r[1] || []).forEach(function (p) { names[p.id] = p.name; });
      return { ms: Array.isArray(r[0]) ? r[0] : [], names: names };
    });
    return dataP;
  }
  function curRound(ms, lid) {
    var mine = ms.filter(function (m) { return m.league_id === lid; }), by = {};
    mine.forEach(function (m) { (by[m.round] = by[m.round] || []).push(m); });
    var rn = Object.keys(by).map(Number).sort(function (a, b) { return a - b; });
    if (!rn.length) return null;
    var cur = rn[rn.length - 1];
    for (var i = 0; i < rn.length; i++) if (by[rn[i]].some(function (m) { return m.home_goals == null; })) { cur = rn[i]; break; }
    return { round: cur, list: by[cur] };
  }
  function until(iso) {
    try {
      return new Date(iso).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  function isPost(m) { return m.home_goals == null && m.extended_until; }

  function enhance() {
    if (location.hash.indexOf('#standings') !== 0) return;
    var panel = document.querySelector('.lgc-pn');
    if (!panel) return;
    var fxw = panel.querySelector('.lgc-fxw');
    if (!fxw || !fxw.querySelector('.lgc-fx')) return;
    var li = Number(panel.dataset.lg || 0), lg = LG[li] || LG[0];
    var h = fxw.querySelector('.lgc-fxh');
    var m = h && /(\d+)/.exec(h.textContent || '');
    var key = lg.id + ':' + (m ? m[1] : '');
    if (fxw.dataset.fxp === key && fxw.querySelector('.fxp-av')) return;
    fxw.dataset.fxp = key;
    addCss();
    fxw.querySelectorAll('.fxp-av,.fxp-pp').forEach(function (e) { e.remove(); });
    var av = document.createElement('div'); av.className = 'fxp-av'; av.textContent = 'متاحة من 10 م حتى 10 م';
    if (h) h.insertAdjacentElement('afterend', av);
    load().then(function (d) {
      if (fxw.dataset.fxp !== key) return;
      var cr = curRound(d.ms, lg.id); if (!cr) return;
      fxw.querySelectorAll('.lgc-fx').forEach(function (row) {
        var hn = (row.querySelector('.s.h') || {}).textContent, an = (row.querySelector('.s.a') || {}).textContent;
        var mm = cr.list.filter(function (x) { return d.names[x.home_id] === hn && d.names[x.away_id] === an; })[0];
        if (mm && mm.home_goals != null) { var tt = row.querySelector('.t'); if (tt) tt.textContent = mm.away_goals + ' - ' + mm.home_goals; }
        if (mm && isPost(mm)) {
          var p = document.createElement('div'); p.className = 'fxp-pp';
          p.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7.5V12l3 1.8"></path></svg><b>مؤجلة</b><span>· مفتوحة لحد ' + esc(until(mm.extended_until)) + '</span>';
          row.insertAdjacentElement('afterend', p);
        }
      });
      addButton(panel, lg);
    }).catch(function () {});
  }
  function addButton(panel, lg) {
    var old = panel.querySelector('.fxp-row'); if (old) old.remove();
    var row = document.createElement('div'); row.className = 'fxp-row';
    var b = document.createElement('button'); b.className = 'fxp-btn'; b.textContent = '📤 صورة المواجهات';
    b.onclick = function () { b.disabled = true; poster(lg).then(function (c) { show(c, lg); }).catch(function () { alert('حصل خطأ في عمل الصورة'); }).then(function () { b.disabled = false; }); };
    row.appendChild(b);
    var fxw = panel.querySelector('.lgc-fxw'); fxw.appendChild(row);
  }

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function fit(ctx, t, mw) { if (ctx.measureText(t).width <= mw) return t; while (t.length && ctx.measureText(t + '…').width > mw) t = t.slice(0, -1); return t + '…'; }
  function poster(lg) {
    return load(true).then(function (d) {
      var cr = curRound(d.ms, lg.id); if (!cr) throw new Error('none');
      var logoSrc = (document.querySelector('.lgc-ph img') || {}).src;
      return Promise.all([
        new Promise(function (res) { if (!logoSrc) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = logoSrc; }),
        document.fonts ? document.fonts.ready : null
      ]).then(function (r) { return draw(lg, cr, d.names, r[0]); });
    });
  }
  function draw(lg, cr, names, img) {
    var list = cr.list.slice(), n = list.length, RH = 96;
    var post = list.filter(isPost).length;
    var H = 150 + 130 + n * RH + post * 0 + 110;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    var g;
    if (lg.hd.length > 1) { g = ctx.createLinearGradient(0, 0, W, 150); lg.hd.forEach(function (col, i) { g.addColorStop(i / (lg.hd.length - 1), col); }); } else g = lg.hd[0];
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 150);
    if (lg.border) { ctx.fillStyle = lg.border; ctx.fillRect(0, 146, W, 4); }
    ctx.fillStyle = lg.tx; ctx.textBaseline = 'middle';
    var tx0 = 48;
    if (img) { var hh = 96, ww = img.width * hh / img.height; ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(ctx, 32, 19, ww + 16, 112, 12); ctx.fill(); ctx.drawImage(img, 40, 27, ww, hh); tx0 = 40 + ww + 20; }
    ctx.fillStyle = lg.tx; ctx.textAlign = 'left'; ctx.direction = 'ltr'; ctx.font = '52px Anton, sans-serif'; ctx.fillText(lg.en, tx0, 62);
    ctx.font = '700 26px Alexandria, sans-serif'; ctx.textAlign = 'right'; ctx.direction = 'rtl'; ctx.fillText('المواجهات', W - 48, 58);
    ctx.font = '600 20px Alexandria, sans-serif'; ctx.globalAlpha = .85; ctx.fillText(lg.ar + ' · موسم 47 · الجولة ' + cr.round, W - 48, 96); ctx.globalAlpha = 1; ctx.direction = 'ltr';
    var y = 186;
    ctx.fillStyle = '#a3a3ad'; ctx.font = '800 18px Alexandria, sans-serif'; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillText('متاحة من 10 م حتى 10 م', W / 2, y); ctx.direction = 'ltr';
    ctx.strokeStyle = '#efeff1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, y + 24); ctx.lineTo(W - 40, y + 24); ctx.stroke();
    y += 44;
    list.forEach(function (m, i) {
      var cy = y + i * RH + RH / 2;
      if (i % 2) { ctx.fillStyle = '#fafafc'; ctx.fillRect(24, cy - RH / 2, W - 48, RH); }
      ctx.textBaseline = 'middle';
      var hn = names[m.home_id] || '؟', an = names[m.away_id] || '؟';
      ctx.fillStyle = '#17171d'; ctx.font = '700 26px Alexandria, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(fit(ctx, hn, 360), W / 2 + 100, cy - (isPost(m) ? 10 : 0));
      ctx.textAlign = 'right'; ctx.fillText(fit(ctx, an, 360), W / 2 - 100, cy - (isPost(m) ? 10 : 0));
      var mid = m.home_goals == null ? 'VS' : (m.away_goals + ' - ' + m.home_goals);
      ctx.textAlign = 'center'; ctx.fillStyle = m.home_goals == null ? '#a3a3ad' : lg.ac; ctx.font = '38px Anton, sans-serif';
      ctx.fillText(mid, W / 2, cy - (isPost(m) ? 10 : 0));
      if (isPost(m)) {
        var t = 'مؤجلة · مفتوحة لحد ' + until(m.extended_until);
        ctx.direction = 'rtl'; ctx.font = '800 17px Alexandria, sans-serif';
        var bw = ctx.measureText(t).width + 34;
        ctx.fillStyle = '#fff3d0'; rr(ctx, W / 2 - bw / 2, cy + 14, bw, 30, 15); ctx.fill();
        ctx.strokeStyle = '#e0a912'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#8a6200'; ctx.textAlign = 'center'; ctx.fillText(t, W / 2, cy + 30); ctx.direction = 'ltr';
      }
    });
    ctx.fillStyle = '#9aa0ab'; ctx.font = '600 20px Alexandria, sans-serif'; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillText('eFootball Champions · موسم 47 · efootballchampionss.github.io', W / 2, y + n * RH + 45); ctx.direction = 'ltr';
    return c;
  }
  function show(c, lg) {
    var url = c.toDataURL('image/png');
    var md = document.createElement('div'); md.className = 'fxp-md';
    md.innerHTML = '<div class="fxp-bar"></div><img alt="المواجهات">';
    md.querySelector('img').src = url;
    var bar = md.querySelector('.fxp-bar');
    function btn(t, f) { var b = document.createElement('button'); b.className = 'fxp-btn'; b.textContent = t; b.onclick = f; bar.appendChild(b); }
    btn('إغلاق', function () { md.remove(); });
    btn('حفظ', function () { var a = document.createElement('a'); a.href = url; a.download = 'matches-' + lg.en.toLowerCase().replace(/\s+/g, '-') + '.png'; a.click(); });
    if (navigator.canShare) btn('مشاركة', function () { c.toBlob(function (bl) { var f = new File([bl], 'matches.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {}); }); });
    document.body.appendChild(md);
  }

  /* logged-in players get a "your place" card (.ux-st-card) between the tabs and the table card. That broke lgc.js (it expects the table card right after the tabs), so the whole league design was missing for them. Move that card below the table card. */
  function fixPlace() {
    if (location.hash.indexOf('#standings') !== 0) return;
    var main = document.querySelector('main'); if (!main) return;
    var st = main.querySelector('.ux-st-card'), tabs = main.querySelector('.tabs');
    if (!st || !tabs || tabs.nextElementSibling !== st) return;
    var anchor = st.nextElementSibling;
    if (!anchor) return;
    anchor.insertAdjacentElement('afterend', st);
  }
  /* sharex.js hides the combined "all leagues" scorers card. Show only that one again. */
  function showCombined() {
    if (location.hash.indexOf('#standings') !== 0) return;
    var main = document.querySelector('main'); if (!main) return;
    if (!document.getElementById('fxpshow')) { var s = document.createElement('style'); s.id = 'fxpshow'; s.textContent = '.card.shx-hide.fxp-show{display:block!important}'; document.head.appendChild(s); }
    [].forEach.call(main.querySelectorAll('.card.shx-hide'), function (c) {
      if ((c.textContent || '').trim().indexOf('الهدافين (كل البطولة)') === 0) c.classList.add('fxp-show');
    });
  }

  /* Season 47 league end announcement card on the home page (static, final winners verified from the DB Dec 4 23:13) */
  var CHAMPS = { 1: ['manga_scrept', 24], 2: ['HS__hassan', 27], 3: ['زيزو المايسترو', 24], 4: ['Yousef Ahmed', 22], 5: ['DR_KADER', 25], 6: ['مولودية البيض', 22] };
  function showChamps() {
    var h = location.hash; if (h && h !== '#' && h !== '#home' && h !== '#/') return;
    var main = document.querySelector('main'); if (!main) return;
    var have = main.querySelector('.fxp-champs');
    if (have) { if (main.firstElementChild !== have && have.parentNode === main) main.insertBefore(have, main.firstElementChild); return; }
    if (!main.querySelector('.card')) return;
    if (!document.getElementById('fxpchcss2')) { var st = document.createElement('style'); st.id = 'fxpchcss2'; st.textContent =
      '.fxp-champs{border:2px solid #f0c24a;background:linear-gradient(180deg,rgba(240,194,74,.16),rgba(240,194,74,.04))}' +
      '.fxp-champs h2{margin:0 0 2px;text-align:center;color:#f0c24a;font-size:1.15rem}' +
      '.fxp-champs .fxp-sub{text-align:center;font-size:.85rem;opacity:.85;margin:0 0 10px}' +
      '.fxp-cr{display:flex;align-items:center;gap:10px;padding:8px 6px;border-top:1px solid rgba(255,255,255,.08)}' +
      '.fxp-cr i{width:6px;align-self:stretch;border-radius:3px;flex:none}' +
      '.fxp-cr div{flex:1;min-width:0}.fxp-cr small{display:block;opacity:.8;font-size:.76rem;line-height:1.2}' +
      '.fxp-cr b{display:block;font-weight:800;font-size:.98rem;line-height:1.3;word-break:break-word}' +
      '.fxp-cr span{flex:none;text-align:center;font-weight:800;font-size:1.15rem;line-height:1;color:#f0c24a}.fxp-cr span u{display:block;text-decoration:none;font-size:.62rem;opacity:.85;margin-top:2px}'; document.head.appendChild(st); }
    var d = document.createElement('div'); d.className = 'card fxp-champs';
    var rows = LG.map(function (l) { var c = CHAMPS[l.id]; return '<div class="fxp-cr"><i style="background:' + l.ac + '"></i><div><small>' + esc(l.ar) + '</small><b>🏆 ' + esc(c[0]) + '</b></div><span>' + c[1] + '<u>نقطة</u></span></div>'; }).join('');
    d.innerHTML = '<h2>🏁 انتهت الدوريات · موسم 47</h2><p class="fxp-sub">مبروك لأبطال الدوريات الستة</p>' + rows;
    main.insertBefore(d, main.firstElementChild);
  }

  /* Season 47 is over: the league standings page shows a locked message. Nothing is deleted, the blocks are only hidden by CSS.
     Set LOCK_STANDINGS = false (or revert this commit) to bring the page back. */
  var LOCK_STANDINGS = true;
  function lockStandings() {
    var main = document.querySelector('main'); if (!main) return;
    var on = LOCK_STANDINGS && location.hash.indexOf('#standings') === 0;
    if (!document.getElementById('fxplockcss')) { var st = document.createElement('style'); st.id = 'fxplockcss'; st.textContent =
      'main.fxp-locked>*:not(.fxp-lock){display:none!important}main.fxp-locked .card.shx-hide.fxp-show{display:none!important}' +
      '.fxp-lock{text-align:center;padding:34px 18px;border:2px solid #f0c24a;pointer-events:none;user-select:none}' +
      '.fxp-lock .fxp-li{font-size:2.4rem;margin-bottom:6px}.fxp-lock h2{margin:0;color:#f0c24a;font-size:1.3rem}'; document.head.appendChild(st); }
    var box = main.querySelector('.fxp-lock');
    if (!on) { main.classList.remove('fxp-locked'); if (box) box.remove(); return; }
    main.classList.add('fxp-locked');
    if (!box) { box = document.createElement('div'); box.className = 'card fxp-lock'; box.innerHTML = '<div class="fxp-li">🔒</div><h2>تم انتهاء جميع الدوريات</h2>'; main.insertBefore(box, main.firstChild); }
  }

  /* Champions wall: app.js builds its title counts from a hardcoded list (const CH inside app.js), so the season 47
     league winners are not on the wall. This adds one title per champ_* badge award from badge_awards and re-ranks
     the rows. Nothing in app.js or the database is changed; the rows are re-built from that list on every page load. */
  var WALL_ALIAS = { 'زيزو المايسترو': 'zezo almaistro' }; /* the wall's older spelling of player 21 */
  function wnrm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[\s_.\-\u0640\u00b7]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  }
  function showWall() {
    if (location.hash.indexOf('#wall') !== 0) return;
    var chw = document.querySelector('main .chw'); if (!chw) return;
    if (chw.getAttribute('data-fxpw') === '1') return;
    chw.setAttribute('data-fxpw', '1');
    var rows = [].slice.call(chw.querySelectorAll('.chr'));
    if (!rows.length) { chw.removeAttribute('data-fxpw'); return; }
    function cnt(r) { var m = /(\d+)/.exec((r.querySelector('.chc') || {}).textContent || ''); return m ? +m[1] : 0; }
    rows.forEach(function (r) { r._fxpw = cnt(r); });
    Promise.all([get('/rest/v1/badge_awards?select=badge_key,player_id,player_name&limit=200'), load()]).then(function (res) {
      var awards = Array.isArray(res[0]) ? res[0] : [], names = (res[1] || {}).names || {};
      var byKey = {};
      rows.forEach(function (r) { byKey[wnrm((r.querySelector('.chn') || {}).textContent)] = r; });
      var tpl = rows[rows.length - 1];
      awards.forEach(function (a) {
        if (String(a.badge_key || '').indexOf('champ_') !== 0) return;
        var nm = names[a.player_id] || a.player_name || '';
        var r = byKey[wnrm(WALL_ALIAS[nm] || nm)];
        if (r) { r._fxpw += 1; }
        else {
          r = tpl.cloneNode(true);
          r.querySelector('.chn').textContent = nm;
          r._fxpw = 1; byKey[wnrm(nm)] = r;
          chw.insertBefore(r, tpl);
          rows.push(r);
        }
      });
      rows.forEach(function (r) { var c = r.querySelector('.chc'); if (c) c.textContent = '🏆 ' + r._fxpw; });
      rows.sort(function (a, b) { return b._fxpw - a._fxpw; });
      var mark = document.createComment('fxpw');
      chw.insertBefore(mark, chw.querySelector('.chr'));
      rows.forEach(function (r) { chw.insertBefore(r, mark); });
      chw.removeChild(mark);
      rows.forEach(function (r, i) { var k = r.querySelector('.chk'); if (k) k.textContent = String(i + 1); r.style.animationDelay = (i * 18) + 'ms'; });
    }).catch(function () { chw.removeAttribute('data-fxpw'); });
  }

  /* ---- Cups (season 47): "ماتشك" card with the opponent's profile, WhatsApp and lineup for the logged-in player only,
     plus the درع السوبر bracket (the site renders only one knockout bracket, on #elite).
     Phones come only from the site's own my_opponents RPC with the player's saved login, so nothing leaks to visitors. ---- */
  var cupP = null;
  function cupLoad() {
    if (cupP) return cupP;
    cupP = get('/rest/v1/leagues?select=id,name,kind,tournament_id&kind=eq.knockout&limit=20').then(function (lgs) {
      lgs = (lgs || []).filter(function (l) { return l && l.id; });
      var ids = lgs.map(function (l) { return l.id; }).join(',');
      if (!ids) return { lgs: [], ms: [], nm: {}, shot: {} };
      return Promise.all([
        get('/rest/v1/matches?select=id,league_id,round,slot,home_id,away_id,home_goals,away_goals,home_pen,away_pen&league_id=in.(' + ids + ')&limit=500'),
        get('/rest/v1/players?select=id,name,league_id&league_id=in.(' + ids + ')&limit=500'),
        get('/rest/v1/players?select=id,name&limit=1000'),
        get('/rest/v1/player_info?select=player_id,shot_path&limit=500')
      ]).then(function (r) {
        var nm = {}; (r[1] || []).forEach(function (p) { nm[p.id] = p.name; });
        var allId = {}; (r[2] || []).forEach(function (p) { if (!(p.name in allId)) allId[p.name] = p.id; });
        var info = {}; (r[3] || []).forEach(function (i) { info[i.player_id] = i.shot_path; });
        var shot = {}; Object.keys(allId).forEach(function (n) { var sh = info[allId[n]]; if (sh) shot[n] = sh; });
        return { lgs: lgs, ms: (Array.isArray(r[0]) ? r[0] : []), nm: nm, shot: shot };
      });
    }).catch(function () { cupP = null; return { lgs: [], ms: [], nm: {}, shot: {} }; });
    return cupP;
  }
  function cupRounds(ms) { var n = 0; ms.forEach(function (m) { if (m.round > n) n = m.round; }); return n; }
  function cupRName(r, tot) { var f = tot - r + 1; return f === 1 ? 'النهائي' : f === 2 ? 'نصف النهائي' : f === 3 ? 'ربع النهائي' : 'دور الـ16'; }
  function cupMe() { try { var c = JSON.parse(localStorage.getItem('cr') || 'null'); return c && c.n ? c : null; } catch (e) { return null; } }
  /* organizer mode: the site keeps the organizer's Supabase session in sb-<ref>-auth-token.
     app.js limits window.fetch in that mode, so cup calls go through XMLHttpRequest. */
  function cupOrgTok() {
    try {
      var ks = Object.keys(localStorage), k = null;
      for (var i = 0; i < ks.length; i++) { if (/^sb-.*-auth-token$/.test(ks[i])) { k = ks[i]; break; } }
      if (!k) return null;
      var a = JSON.parse(localStorage.getItem(k) || 'null');
      if (!a) return null;
      if (a.access_token) return a.access_token;
      if (a.currentSession && a.currentSession.access_token) return a.currentSession.access_token;
      return null;
    } catch (e) { return null; }
  }
  function cupXhr(url, method, headers, body) {
    return new Promise(function (ok) {
      try {
        var x = new XMLHttpRequest();
        x.open(method, url, true);
        Object.keys(headers || {}).forEach(function (h) { x.setRequestHeader(h, headers[h]); });
        x.onload = function () {
          var j = null; try { j = JSON.parse(x.responseText); } catch (e) {}
          ok({ ok: x.status >= 200 && x.status < 300, status: x.status, json: j, text: x.responseText || '' });
        };
        x.onerror = function () { ok({ ok: false, status: 0, json: null, text: '' }); };
        x.send(body == null ? null : body);
      } catch (e) { ok({ ok: false, status: 0, json: null, text: '' }); }
    });
  }
  function cupPhone(m) {
    m = String(m == null ? '' : m).replace(/\D/g, '');
    if (m.indexOf('00') === 0) m = m.slice(2);
    else if (m.length === 11 && m.charAt(0) === '0') m = '2' + m;
    return m;
  }
  function cupPhones(cr) {
    return fetch(SUPA + '/rest/v1/rpc/my_opponents', {
      method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_name: cr.n, p_phone: cr.p })
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      var o = {}; (Array.isArray(rows) ? rows : []).forEach(function (x) { if (x && x.opp_id) o[x.opp_id] = x.ph; });
      return o;
    }).catch(function () { return {}; });
  }
  function fxpLineup(name) {
    cupLoad().then(function (d) {
      var p = d.shot[name];
      var md = document.createElement('div'); md.className = 'fxp-md';
      md.innerHTML = '<div class="fxp-bar"></div>' + (p ? '<img alt="التشكيلة">' : '<p class="fxp-ln">' + esc(name) + ' لسه ماحطش تشكيلة</p>');
      var bar = md.querySelector('.fxp-bar');
      var b = document.createElement('button'); b.className = 'fxp-btn'; b.textContent = 'إغلاق'; b.onclick = function () { md.remove(); }; bar.appendChild(b);
      if (p) md.querySelector('img').src = SUPA + '/storage/v1/object/public/formations/' + encodeURIComponent(p);
      md.onclick = function (e) { if (e.target === md) md.remove(); };
      document.body.appendChild(md);
    });
  }
  window.fxpLineup = fxpLineup;
  /* The shield page lists the best 2 runners-up by rule; the 8th spot is decided by the play-off
     (محمد سعيد × Ramzi_ELarbi), so show it as فائز الفاصل until the result is known. */
  function fixShieldEighth(main) {
    var h = null;
    [].forEach.call(main.querySelectorAll('h2.cpsec'), function (x) { if ((x.textContent || '').indexOf('أفضل وصيفين') >= 0) h = x; });
    if (!h || !h.nextElementSibling) return;
    [].forEach.call(h.nextElementSibling.querySelectorAll('.pc'), function (c) {
      var pn = c.querySelector('.pn');
      if (!pn || pn.textContent.trim() !== 'محمد سعيد' || c.getAttribute('data-fxp8') === '1') return;
      c.setAttribute('data-fxp8', '1');
      c.innerHTML = '<em>فاصل المركز الثامن</em><b dir="auto"><span dir="auto" class="pn">فائز الفاصل</span></b><small>محمد سعيد × Ramzi_ELarbi</small><span class="cq ok">متأهل</span>';
    });
  }
  function cupSig(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return String(h); }
  function cupBracketHtml(d, lg) {
    var ms = d.ms.filter(function (m) { return m.league_id === lg.id; });
    var tot = cupRounds(ms);
    if (!tot) return '';
    var out = '';
    for (var r = 1; r <= tot; r++) {
      var rd = ms.filter(function (m) { return m.round === r && (m.slot == null || m.slot < 100); }).sort(function (a, b) { return a.slot - b.slot; });
      out += '<div class="rc"><h3>' + cupRName(r, tot) + '</h3><div class="rb" style="height:' + (92 * rd.length) + 'px">';
      rd.forEach(function (m) {
        var ret = null;
        ms.forEach(function (x) { if (!ret && x.round === r && x.slot === (m.slot || 0) + 100) ret = x; });
        var h = d.nm[m.home_id] || null, a = d.nm[m.away_id] || null;
        var hw = m.home_goals != null && m.away_goals != null && (m.home_goals > m.away_goals || (m.home_goals === m.away_goals && m.home_pen > m.away_pen));
        var aw = m.home_goals != null && m.away_goals != null && (m.away_goals > m.home_goals || (m.home_goals === m.away_goals && m.away_pen > m.home_pen));
        var sc = m.home_goals != null && m.away_goals != null ? ' <b class="fxp-sc">' + m.home_goals + '-' + m.away_goals + '</b>' : '';
        function cell(n, win) {
          if (!n) return '<div class="p e"><span>؟</span></div>';
          return '<div class="p ' + (win ? 'w' : (m.home_goals != null ? 'l' : '')) + '"><span><span dir="auto" class="pn" data-p="' + esc(n) + '">' + esc(n) + '</span></span></div>';
        }
        var l1 = (m.home_goals != null && m.away_goals != null) ? m.home_goals + '-' + m.away_goals : '';
        var l2 = (ret && ret.home_goals != null && ret.away_goals != null) ? ret.away_goals + '-' + ret.home_goals : '';
        var agg = '';
        if (l1 && l2) {
          var ah = m.home_goals + (ret.away_goals || 0), aa = m.away_goals + (ret.home_goals || 0);
          agg = '<div class="fxp-agg">المجموع: ' + ah + ' - ' + aa + '</div>';
        }
        out += '<div class="mw"><div class="mc">' + cell(h, hw) + cell(a, aw) + '</div>' +
               '<div class="fxp-legs">' +
               '<span class="fxp-l1">ذهاب ' + (l1 || '-') + '</span>' +
               '<span class="fxp-l2">عودة ' + (l2 || '-') + '</span>' +
               '</div>' + agg + '</div>';
      });
      out += '</div></div>';
    }
    return out;
  }
  function cupMyCard(d, lg, cupName, pendMap) {
    pendMap = pendMap || {};
    var myNames = {};
    var cr = cupMe(); if (!cr) return null;
    var me = String(cr.n).trim().toLowerCase();
    var ms = d.ms.filter(function (m) {
      if (m.league_id !== lg.id) return false;
      var h = d.nm[m.home_id], a = d.nm[m.away_id];
      return (h && h.trim().toLowerCase() === me) || (a && a.trim().toLowerCase() === me);
    });
    if (!ms.length) return null;
    var tot = cupRounds(d.ms.filter(function (m) { return m.league_id === lg.id; }));
    var box = document.createElement('div'); box.className = 'card fxp-mycup';
    var html = '<h2>ماتشك في ' + esc(cupName) + '</h2>';
    ms.sort(function (a, b) { return a.round - b.round; }).forEach(function (m) {
      var h = d.nm[m.home_id], a = d.nm[m.away_id];
      var oppName = (h && h.trim().toLowerCase() === me) ? a : h;
      if (!oppName) { html += '<p class="lg">مستني المتأهل من الدور اللي قبله.</p>'; return; }
      var oppId = (h && h.trim().toLowerCase() === me) ? m.away_id : m.home_id;
      var done = m.home_goals != null && m.away_goals != null;
      var pend = !done && pendMap[m.id];
      myNames[m.id] = (h && h.trim().toLowerCase() === me) ? h : a;
      var jn = JSON.stringify(oppName).replace(/"/g, '&quot;');
      html += '<div class="fxp-cm" data-mid="' + m.id + '"><small>' + cupRName(m.round, tot) + ' · ' + ((m.slot || 0) >= 100 ? 'ماتش العودة' : 'ماتش الذهاب') + '</small><div class="fxp-op">الخصم: <b onclick="cardgo(' + jn + ',null)">' + esc(oppName) + '</b></div>' +
        '<div class="fxp-cb"><button class="fxp-btn" onclick="cardgo(' + jn + ',null)">🪪 بروفايل الخصم</button>' +
        '<button class="fxp-btn" onclick="fxpLineup(' + jn + ')">📋 التشكيلة</button>' +
        '<a class="fxp-btn fxp-wa" data-opp="' + oppId + '" href="#">واتساب</a></div>' +
        (done ? '<div class="fxp-done">النتيجة: ' + esc(h) + ' ' + m.home_goals + '-' + m.away_goals + ' ' + esc(a) + '</div>' : '') +
        (pend ? '<div class="fxp-pend">⏳ النتيجة مرفوعة، مستنية تأكيد الإدارة</div>' : '') +
        (!done && !pend ? '<button class="fxp-btn fxp-subbtn">📤 رفع النتيجة</button>' +
          '<div class="fxp-subf"><div class="fxp-sr"><span>' + esc(h) + '</span><input type="number" min="0" max="30" inputmode="numeric" class="fxp-hg"><b>-</b><input type="number" min="0" max="30" inputmode="numeric" class="fxp-ag"><span>' + esc(a) + '</span></div>' +
          '<input type="file" accept="image/*" class="fxp-file"><div class="fxp-smsg"></div><div class="fxp-sb"><button class="fxp-btn fxp-go">إرسال للمراجعة</button></div></div>' : '') +
        '</div>';
    });
    box.innerHTML = html;
    [].forEach.call(box.querySelectorAll('.fxp-cm'), function (cm) {
      var mid = cm.getAttribute('data-mid'), btn = cm.querySelector('.fxp-subbtn'), form = cm.querySelector('.fxp-subf');
      if (!btn || !form) return;
      var mm = null; ms.forEach(function (x) { if (String(x.id) === String(mid)) mm = x; });
      btn.onclick = function () {
        form.style.display = form.style.display === 'block' ? 'none' : 'block';
        if (form.style.display === 'block') { try { form.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      };
      form.querySelector('.fxp-go').onclick = function () { cupSend(form, mm, myNames[mid]); };
    });
    cupPhones(cr).then(function (phones) {
      [].forEach.call(box.querySelectorAll('.fxp-wa'), function (a) {
        var id = a.getAttribute('data-opp'), p = phones[id];
        if (!p) { a.style.display = 'none'; return; }
        var nm = a.closest('.fxp-cm').querySelector('.fxp-op b').textContent;
        a.href = 'https://wa.me/' + cupPhone(p) + '?text=' + encodeURIComponent('السلام عليكم، أنا ' + cr.n + ' — ماتش ' + cupName + '. إمتى تحب نلعب؟');
        a.target = '_blank'; a.rel = 'noopener';
      });
    });
    return box;
  }
  /* ---- Cup result upload (season 47): the player sends the score + a screenshot from the match card,
     Yusef confirms it in the admin panel and the winner advances. Cup rounds have no round_schedule window,
     so this uses the cup pipeline (cup_submit_result / cup_pending_results), not the league submit_result. ---- */
  var cupPendP = null;
  function cupPendLoad(force) {
    if (!cupPendP || force) cupPendP = cupXhr(SUPA + '/rest/v1/rpc/cup_pending_results', 'POST',
      { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, '{}'
    ).then(function (r) { return r.ok ? (r.json || []) : []; }).then(function (rows) {
      var o = {}; (Array.isArray(rows) ? rows : []).forEach(function (x) { if (x && x.match_id) o[x.match_id] = x; });
      return o;
    }).catch(function () { cupPendP = null; return {}; });
    return cupPendP;
  }
  function cupJpeg(file) {
    return new Promise(function (ok) {
      function shrink(src, w, h) {
        if (!src || !w || !h) return ok(null);
        var k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        try { c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); } catch (e) { return ok(null); }
        c.toBlob(function (b) { ok(b); }, 'image/jpeg', 0.72);
      }
      function viaImg() {
        var url = null;
        try { url = URL.createObjectURL(file); } catch (e) { return ok(null); }
        var im = new Image();
        im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight; try { URL.revokeObjectURL(url); } catch (e) {} shrink(im, w, h); };
        im.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} ok(null); };
        im.src = url;
      }
      if (window.createImageBitmap) createImageBitmap(file).then(function (bm) { shrink(bm, bm.width, bm.height); }, viaImg);
      else viaImg();
    });
  }
  function cupUpload(file) {
    return cupJpeg(file).then(function (blob) {
      if (!blob || !blob.size) return null;
      var path = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : (Date.now() + '' + Math.random().toString(36).slice(2))) + '.jpg';
      return cupXhr(SUPA + '/storage/v1/object/cup-results/' + path, 'POST',
        { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/jpeg' }, blob
      ).then(function (r) {
        if (!r.ok) return null;
        return SUPA + '/storage/v1/object/public/cup-results/' + encodeURIComponent(path);
      }).catch(function () { return null; });
    });
  }
  var CUPERR = { auth: 'سجّل دخولك تاني (الاسم والرقم) وبعدين ارفع النتيجة', not_yours: 'الماتش ده مش بتاعك', not_in_match: 'الاسم المسجل مش مطابق للماتش، كلم الإدارة', already_has_result: 'الماتش ده متسجل خلاص', bad_score: 'النتيجة مش صحيحة', match_not_found: 'الماتش مش موجود' };
  function cupSend(form, m, myName, asOrg) {
    if (!m || !myName) return;
    var hg = form.querySelector('.fxp-hg'), ag = form.querySelector('.fxp-ag'), f = form.querySelector('.fxp-file');
    var msg = form.querySelector('.fxp-smsg'), btn = form.querySelector('.fxp-go');
    function say(t, bad) { msg.textContent = t; msg.style.color = bad ? '#ffb4a8' : '#9dffb0'; }
    if (hg.value === '' || ag.value === '') return say('اكتب النتيجتين', 1);
    var a = +hg.value, b = +ag.value;
    if (a < 0 || b < 0 || a > 30 || b > 30) return say('النتيجة لازم تكون من 0 لـ 30', 1);
    var file = f.files && f.files[0];
    if (!file) return say('صورة النتيجة إجبارية', 1);
    if (btn.disabled) return;
    btn.disabled = true; say('جاري رفع الصورة...', 0);
    cupUpload(file).then(function (url) {
      if (!url) { btn.disabled = false; return say('الصورة مش واصلة، جرب تاخد لقطة تانية', 1); }
      say('جاري الإرسال...', 0);
      var tok = asOrg ? cupOrgTok() : null;
      return cupXhr(SUPA + '/rest/v1/rpc/cup_submit_result', 'POST',
        { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY), 'Content-Type': 'application/json' },
        JSON.stringify({ p_match: m.id, p_name: myName, p_phone: tok ? null : ((cupMe() || {}).p || null), p_home: a, p_away: b, p_shot: url })
      ).then(function (r) { return r.ok ? r.json : null; }).then(function (u) {
        if (u && u.ok) {
          cupPendP = null;
          var cm = form.closest('.fxp-cm');
          form.style.display = 'none';
          var b2 = cm.querySelector('.fxp-subbtn'); if (b2) b2.remove();
          var p = document.createElement('div'); p.className = 'fxp-pend'; p.textContent = '⏳ النتيجة مرفوعة، مستنية تأكيد الإدارة';
          cm.appendChild(p);
          return;
        }
        btn.disabled = false;
        var e = u && u.error;
        say(CUPERR[e] || 'حصل خطأ، جرب تاني', 1);
      });
    }).catch(function () { btn.disabled = false; say('حصل خطأ، جرب تاني', 1); });
  }
  function cupSubForm(h, a) {
    return '<div class="fxp-subf"><div class="fxp-sr"><span>' + esc(h) + '</span>' +
      '<input type="number" min="0" max="30" inputmode="numeric" class="fxp-hg"><b>-</b>' +
      '<input type="number" min="0" max="30" inputmode="numeric" class="fxp-ag"><span>' + esc(a) + '</span></div>' +
      '<input type="file" accept="image/*" class="fxp-file"><div class="fxp-smsg"></div>' +
      '<div class="fxp-sb"><button class="fxp-btn fxp-go">إرسال للمراجعة</button></div></div>';
  }
  /* organizer: upload a result on behalf of either player, for every cup match that has both players */
  function cupOrgCard(d, lg, cupName, pendMap) {
    pendMap = pendMap || {};
    var all = d.ms.filter(function (m) { return m.league_id === lg.id; });
    var ms = all.filter(function (m) { return d.nm[m.home_id] && d.nm[m.away_id]; });
    if (!ms.length) return null;
    var tot = cupRounds(all);
    var box = document.createElement('div'); box.className = 'card fxp-mycup';
    var html = '<h2>🏆 رفع نتائج ' + esc(cupName) + '</h2>' +
      '<p class="lg" style="text-align:center;margin:0 0 6px">وضع المنظم: ارفع النتيجة بالنيابة عن أي لاعب، وبعدها أكدها من لوحة الإدارة.</p>';
    ms.sort(function (a, b) { return (a.round - b.round) || ((a.slot || 0) - (b.slot || 0)); }).forEach(function (m) {
      var h = d.nm[m.home_id], a = d.nm[m.away_id];
      var done = m.home_goals != null && m.away_goals != null;
      var pend = !done && pendMap[m.id];
      html += '<div class="fxp-cm" data-mid="' + m.id + '"><small>' + cupRName(m.round, tot) + ' · ' + ((m.slot || 0) >= 100 ? 'ماتش العودة' : 'ماتش الذهاب') + '</small>' +
        '<div class="fxp-op">' + esc(h) + ' <b>×</b> ' + esc(a) + '</div>' +
        (done ? '<div class="fxp-done">النتيجة: ' + m.home_goals + '-' + m.away_goals + '</div>' : '') +
        (pend ? '<div class="fxp-pend">⏳ النتيجة مرفوعة، مستنية التأكيد</div>' : '') +
        (!done && !pend ? '<button class="fxp-btn fxp-subbtn">📤 رفع النتيجة</button>' + cupSubForm(h, a) : '') +
        '</div>';
    });
    box.innerHTML = html;
    [].forEach.call(box.querySelectorAll('.fxp-cm'), function (cm) {
      var mid = cm.getAttribute('data-mid'), btn = cm.querySelector('.fxp-subbtn'), form = cm.querySelector('.fxp-subf');
      if (!btn || !form) return;
      var mm = null; ms.forEach(function (x) { if (String(x.id) === String(mid)) mm = x; });
      btn.onclick = function () {
        form.style.display = form.style.display === 'block' ? 'none' : 'block';
        if (form.style.display === 'block') { try { form.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      };
      form.querySelector('.fxp-go').onclick = function () { cupSend(form, mm, d.nm[mm.home_id], true); };
    });
    return box;
  }
  /* organizer: a small upload button on every playable match inside the bracket */
  function cupBrkButtons(main, d, lg, pendMap) {
    if (!cupOrgTok()) return;
    var br = main.querySelector('.br'); if (!br) return;
    var byPair = {};
    d.ms.forEach(function (m) {
      if (m.league_id !== lg.id) return;
      var h = d.nm[m.home_id], a = d.nm[m.away_id];
      if (!h || !a) return;
      if (m.home_goals != null && m.away_goals != null) return;
      if (pendMap && pendMap[m.id]) return;
      byPair[h.trim() + '|' + a.trim()] = m.id;
    });
    [].forEach.call(br.querySelectorAll('.mw'), function (mw) {
      if (mw.getAttribute('data-fxpbb') === '1') return;
      mw.setAttribute('data-fxpbb', '1');
      var pn = [].map.call(mw.querySelectorAll('.pn'), function (x) { return (x.textContent || '').trim(); });
      if (pn.length < 2) return;
      var id = byPair[pn[0] + '|' + pn[1]];
      if (!id) return;
      var b = document.createElement('button');
      b.className = 'fxp-btn fxp-bb'; b.type = 'button'; b.textContent = '📤 رفع النتيجة'; b.setAttribute('data-mid', id);
      b.onclick = function (e) {
        e.stopPropagation(); e.preventDefault();
        var card = main.querySelector('.fxp-mycup');
        if (!card) return;
        var cm = card.querySelector('.fxp-cm[data-mid="' + id + '"]');
        if (!cm) return;
        var f = cm.querySelector('.fxp-subf'); if (f) f.style.display = 'block';
        try { cm.scrollIntoView({ block: 'center' }); } catch (err) {}
      };
      mw.appendChild(b);
    });
  }
  /* cup wording: no "نقطك X" in the cup, and round 1 reads "ماتش الذهاب" */
  function cupTextFix() {
    if (!/^#(elite|shield)/.test(location.hash)) return;
    var root = document.querySelector('main'); if (!root) return;
    var it = document.createNodeIterator(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = it.nextNode())) list.push(n);
    list.forEach(function (n) {
      var t = n.nodeValue; if (!t) return;
      var o = t;
      if (t.indexOf('نقطك') >= 0) {
        t = t.replace(/نقطك\s*[:：]?\s*\d+\s*/g, '').replace(/^[\s·]+/, '').replace(/[\s·]+$/, '');
      }
      if (t.indexOf('الجولة') >= 0) t = t.replace(/الجولة\s*\d+/g, 'ماتش الذهاب');
      if (t !== o) n.nodeValue = t;
    });
  }
  setInterval(cupTextFix, 800);
  function showCups() {
    var h = location.hash; var cupName = h.indexOf('#elite') === 0 ? 'كأس النخبة' : (h.indexOf('#shield') === 0 ? 'درع السوبر' : null);
    var main = document.querySelector('main'); if (!main) return;
    if (!cupName) { var old = main.querySelector('.fxp-mycup'); if (old) old.remove(); return; }
    if (!document.getElementById('fxpcupcss')) {
      var st = document.createElement('style'); st.id = 'fxpcupcss'; st.textContent =
        '.fxp-mycup{border:2px solid #f0c24a;background:linear-gradient(180deg,rgba(240,194,74,.14),rgba(240,194,74,.03))}' +
        '.fxp-mycup h2{margin:0 0 6px;color:#f0c24a;text-align:center;font-size:1.1rem}' +
        '.fxp-cm{border-top:1px solid rgba(255,255,255,.1);padding:8px 4px}.fxp-cm small{display:block;opacity:.75;font-size:.75rem}' +
        '.fxp-op{font-size:.98rem;margin:2px 0 6px}.fxp-op b{color:#f0c24a;cursor:pointer}' +
        '.fxp-cb{display:flex;gap:6px;flex-wrap:wrap}.fxp-cb .fxp-btn{margin:0;font-size:13px;padding:8px 10px;text-decoration:none;display:inline-block}' +
        '.fxp-wa{background:#25d366;color:#062b12;font-weight:800}' +
        '.fxp-ln{color:#fff;font-weight:800;text-align:center;padding:20px}' +
        '.fxp-sc{font-size:.72rem;opacity:.85;margin-inline-start:4px}' +
        '.fxp-subbtn{display:block;width:100%;background:#f0c24a;color:#17171d;font-weight:800;margin-top:8px;border-radius:12px;padding:10px 14px;text-align:center}' +
        '.fxp-subf{display:none;margin-top:8px;border:1px dashed rgba(240,194,74,.6);border-radius:12px;padding:8px;direction:rtl}' +
        '.fxp-sr{display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap;font-size:12px;color:#fff}' +
        '.fxp-sr span{max-width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.9}' +
        '.fxp-sr input{width:54px;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:#0a1b3a;color:#fff;text-align:center;font:800 15px Alexandria,Cairo,sans-serif}' +
        '.fxp-subf input[type=file]{width:100%;margin:8px 0;font-size:11px;color:#fff}' +
        '.fxp-smsg{font-size:12px;font-weight:800;min-height:16px;text-align:center;color:#9dffb0}' +
        '.fxp-sb{text-align:center}.fxp-sb .fxp-btn{background:#25d366;color:#062b12;font-weight:800}' +
        '.fxp-pend{margin-top:6px;background:rgba(240,194,74,.16);border:1px solid rgba(240,194,74,.55);color:#ffd45e;border-radius:10px;padding:7px 10px;font-size:12px;font-weight:800;text-align:center}' +
        '.fxp-done{margin-top:6px;font-size:12px;font-weight:800;color:#cfe3ff;text-align:center}' +
        '.fxp-bb{display:block;width:100%;margin:4px 0 0;background:#f0c24a;color:#17171d;font-weight:800;font-size:11px;padding:6px 4px;border-radius:10px}' +
        '.fxp-legs{display:flex;gap:6px;justify-content:center;margin-top:2px;font-size:10px;font-weight:800;opacity:.9}' +
        '.fxp-legs span{background:rgba(255,255,255,.08);border-radius:8px;padding:1px 6px}' +
        '.fxp-agg{text-align:center;font-size:10px;font-weight:800;color:#ffd45e;margin-top:1px}';
      document.head.appendChild(st);
    }
    Promise.all([cupLoad(), cupPendLoad()]).then(function (res) {
      var d = res[0], pend = res[1] || {};
      if (!d.lgs.length) return;
      var lg = null;
      d.lgs.forEach(function (l) { if (!lg && l.name === cupName) lg = l; });
      if (!lg) return;
      if (cupName === 'درع السوبر') {
        /* play-off decided: محمد سعيد qualified, so no placeholder override on the 8th spot */
        var br = main.querySelector('.br');
        var html = br ? cupBracketHtml(d, lg) : '';
        if (html) {
          var sg = cupSig(html);
          if (br.getAttribute('data-fxpcup') !== sg) { br.innerHTML = html; br.setAttribute('data-fxpcup', sg); }
        }
      }
      /* the "matches are set after the league ends" line is stale now that the draw is done */
      [].forEach.call(main.querySelectorAll('p.lg'), function (p) {
        if ((p.textContent || '').indexOf('المواجهات بتتحدد') >= 0) p.style.display = 'none';
      });
      if (!main.querySelector('.fxp-mycup')) {
        var card = cupOrgTok() ? cupOrgCard(d, lg, cupName, pend) : cupMyCard(d, lg, cupName, pend);
        if (card) main.insertBefore(card, main.firstElementChild);
      }
      cupBrkButtons(main, d, lg, pend);
    });
  }
  var t = null;
  function kick() { fixPlace(); showCombined(); showChamps(); lockStandings(); showWall(); showCups(); clearTimeout(t); t = setTimeout(enhance, 300); }
  window.addEventListener('hashchange', kick);
  function arm() { var m = document.querySelector('main'); if (m) new MutationObserver(kick).observe(m, { childList: true, subtree: true }); else setTimeout(arm, 500); }
  arm(); kick();
})();
