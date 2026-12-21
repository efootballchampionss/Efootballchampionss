/* fxplus.js v14: additive. "available 10PM to 10PM" line + yellow postponed pill (from matches.extended_until) + matches share poster */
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
  function ltr(x) { return '<bdi dir="ltr" style="unicode-bidi:isolate">' + x + '</bdi>'; }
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
  var CHAMPS = { 1: ['Ziad Mahmoud', 24], 2: ['HS__hassan', 27], 3: ['زيزو المايسترو', 24], 4: ['Yousef Ahmed', 22], 5: ['DR_KADER', 25], 6: ['مولودية البيض', 22] };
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
    var on = LOCK_STANDINGS && (location.hash.indexOf('#standings') === 0 || location.hash.indexOf('#fixtures') === 0);
    if (!document.getElementById('fxplockcss')) { var st = document.createElement('style'); st.id = 'fxplockcss'; st.textContent =
      'main.fxp-locked>*:not(.fxp-lock){display:none!important}main.fxp-locked .card.shx-hide.fxp-show{display:none!important}' +
      '.fxp-lock{text-align:center;padding:34px 18px;border:2px solid #f0c24a;pointer-events:none;user-select:none}' +
      '.fxp-lock .fxp-li{font-size:2.4rem;margin-bottom:6px}.fxp-lock h2{margin:0;color:#f0c24a;font-size:1.3rem}'; document.head.appendChild(st); }
    var box = main.querySelector('.fxp-lock:not(.fxp-homelock)');
    if (!on) { main.classList.remove('fxp-locked'); if (box) box.remove(); return; }
    main.classList.add('fxp-locked');
    if (!box) { box = document.createElement('div'); box.className = 'card fxp-lock'; box.innerHTML = '<div class="fxp-li">🔒</div><h2>انتهى دوري الموسم ٤٧</h2><p class="lg" style="text-align:center;margin:8px 0 0">الجاي في الموسم القادم — الكؤوس شغالة دلوقتي: كأس النخبة ودرع السوبر، وماتشاتك من خانة «مبارياتي».</p>'; main.insertBefore(box, main.firstChild); }
  }


  /* Home lock (Yusef, Dec 5): until next season, the league-only home sections go behind the same lock as
     #standings/#fixtures. Hidden: "متصدرين كل دوري" (league leaders = standings), "نظام الدوري", "مواعيد الجولات".
     Kept on purpose: the cups content, "أقوى اللاعبين (Elo)" and "متصدرين المستويات" (not league standings). */
  var LOCK_HOME = ['متصدرين كل دوري', 'نظام الدوري', 'مواعيد الجولات'];
  function lockHome() {
    var main = document.querySelector('main'); if (!main) return;
    var on = LOCK_STANDINGS && (location.hash === '#home' || location.hash === '' || location.hash === '#');
    if (!on) {
      [].forEach.call(main.querySelectorAll('[data-fxphl]'), function (x) { x.style.display = ''; x.removeAttribute('data-fxphl'); });
      var o = main.querySelector('.fxp-homelock'); if (o) o.remove();
      return;
    }
    var first = null;
    [].forEach.call(main.children, function (c) {
      if (c.getAttribute && c.getAttribute('data-fxphl')) return;
      var t = (c.textContent || '').slice(0, 120);
      for (var i = 0; i < LOCK_HOME.length; i++) {
        if (t.indexOf(LOCK_HOME[i]) >= 0) { c.style.display = 'none'; c.setAttribute('data-fxphl', '1'); if (!first) first = c; break; }
      }
    });
    if (!first) first = main.querySelector('[data-fxphl]');
    if (first && !main.querySelector('.fxp-homelock')) {
      var box = document.createElement('div'); box.className = 'card fxp-lock fxp-homelock';
      box.innerHTML = '<div class="fxp-li">🔒</div><h2>انتهى دوري الموسم ٤٧</h2>' +
        '<p class="lg" style="text-align:center;margin:8px 0 0">الجاي في الموسم القادم — الكؤوس شغالة دلوقتي: كأس النخبة ودرع السوبر، وماتشاتك من خانة «مبارياتي».</p>';
      main.insertBefore(box, first);
    }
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
  /* withdrawn players in the cups (Yusef, Dec 5): marked منسحب everywhere their name shows */
  var CUP_WDN = { 'Abu Ismail': 1 };
  function fxWd(n) { return (n && CUP_WDN[String(n).trim()]) ? ' <small class="fxp-wd">منسحب</small>' : ''; }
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
  /* "view as player" (read-only preview): only an organizer session can use it; it never writes anything */
  function cupIsOrg() {
    var t = cupOrgTok(); if (!t) return false;
    try {
      var seg = t.split('.')[1] || '';
      var b = atob(seg.replace(/-/g, '+').replace(/_/g, '/'));
      var p = JSON.parse(b);
      var em = String(p.email || '').toLowerCase();
      if (/@organizers\.example\.com$/.test(em)) return true;
      var md = JSON.stringify(p.user_metadata || p.app_metadata || {});
      return /organizer|admin/i.test(md);
    } catch (e) { return false; }
  }
  function asName() {
    try { var n = localStorage.getItem('fxp_as'); return n && cupOrgTok() ? n : null; } catch (e) { return null; }
  }
  function cupMe() {
    var an = asName(); if (an) return { n: an, p: null };
    try { var c = JSON.parse(localStorage.getItem('cr') || 'null'); if (c && c.n) return c; } catch (e) {}
    /* organizer controlling a player account: the site keeps the linked player in plc (name/ph shape) */
    try { var p = JSON.parse(localStorage.getItem('plc') || 'null'); if (p && p.name) return { n: p.name, p: p.ph || p.p || null }; } catch (e) {}
    return null;
  }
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
  function tieStat(l1, l2) {
    var d1 = l1 && l1.home_goals != null && l1.away_goals != null;
    var d2 = l2 && l2.home_goals != null && l2.away_goals != null;
    if (!d1) return { code: 'wait1', text: '⏳ مستنية نتيجة الذهاب' };
    if (!d2) return { code: 'wait2', text: '⚽ مستنية ماتش العودة' };
    var A = l1.home_goals + l2.away_goals, B = l1.away_goals + l2.home_goals;
    var r = { code: 'done', agg: [A, B], text: '✅ خلصت' };
    if (A !== B) r.winner = A > B ? 'a' : 'b';
    else {
      var hp = l2.home_pen, ap = l2.away_pen;
      if (hp != null && ap != null && hp !== ap) { r.winner = hp > ap ? 'b' : 'a'; r.pens = [hp, ap]; r.text = '✅ خلصت · ضربات جزاء'; }
      else { r.code = 'pens'; r.text = '⚖️ المجموع متساوي · بتتحسم بضربات جزاء'; }
    }
    return r;
  }
  function cupTies(d, lg) {
    var ms = d.ms.filter(function (m) { return m.league_id === lg.id; });
    var by = {}, out = [];
    ms.forEach(function (m) {
      var base = (m.slot || 0) % 100, k = m.round + '|' + base;
      if (!by[k]) { by[k] = { round: m.round, base: base }; out.push(by[k]); }
      if ((m.slot || 0) >= 100) by[k].l2 = m; else by[k].l1 = m;
    });
    out.sort(function (a, b) { return (a.round - b.round) || (a.base - b.base); });
    return out;
  }
  function cupBracketHtml(d, lg) {
    var ms = d.ms.filter(function (m) { return m.league_id === lg.id; });
    var tot = cupRounds(ms);
    if (!tot) return '';
    var ties = cupTies(d, lg), out = '';
    for (var r = 1; r <= tot; r++) {
      var rd = ties.filter(function (t) { return t.round === r; });
      out += '<div class="rc"><h3>' + cupRName(r, tot) + '</h3><div class="rb" style="height:' + (104 * rd.length) + 'px">';
      rd.forEach(function (t) {
        var m = t.l1 || {}, ret = t.l2 || null;
        var st = tieStat(t.l1, t.l2);
        var h = d.nm[m.home_id] || null, a = d.nm[m.away_id] || null;
        var winA = st.winner === 'a', winB = st.winner === 'b';
        function cell(n, win, lose) {
          if (!n) return '<div class="p e"><span>؟</span></div>';
          return '<div class="p ' + (win ? 'w' : (lose ? 'l' : '')) + '"><span><span dir="auto" class="pn" data-p="' + esc(n) + '">' + esc(n) + '</span>' + fxWd(n) + '</span></div>';
        }
        var l1 = (t.l1 && t.l1.home_goals != null && t.l1.away_goals != null) ? t.l1.home_goals + '-' + t.l1.away_goals : '';
        var l2 = (ret && ret.home_goals != null && ret.away_goals != null) ? ret.away_goals + '-' + ret.home_goals : '';
        var line = '';
        if (l1 || l2) line = 'ذهاب ' + ltr(l1 || '—') + ' · عودة ' + ltr(l2 || '—');
        if (st.agg) line += ' · مجموع ' + ltr(st.agg[0] + '-' + st.agg[1]);
        if (st.pens) line += ' · ترجيح ' + ltr(st.pens[1] + '-' + st.pens[0]);
        /* status line only once something was actually played (Yusef, Dec 5): wait1 blocks stay clean */
        out += '<div class="mw"><div class="fxp-mw2"><div class="mc">' + cell(h, winA, winB) + cell(a, winB, winA) + '</div>' +
          (line ? '<b class="fxp-sc">' + line + '</b>' : '') +
          (st.code === 'wait1' ? '' : '<b class="fxp-tst fxp-tst-' + st.code + '">' + st.text + '</b>') + '</div></div>';
      });
      out += '</div></div>';
    }
    return out;
  }
  function cupMyCard(d, lg, cupName, pendMap, onlyOpen) {
    pendMap = pendMap || {};
    var myNames = {};
    var cr = cupMe(); if (!cr) return null;
    var me = String(cr.n).trim().toLowerCase();
    var tot = cupRounds(d.ms.filter(function (m) { return m.league_id === lg.id; }));
    function isMe(n) { return !!n && String(n).trim().toLowerCase() === me; }
    var ties = cupTies(d, lg).filter(function (t) {
      var mine = [t.l1, t.l2].some(function (m) { return m && (isMe(d.nm[m.home_id]) || isMe(d.nm[m.away_id])); });
      if (!mine) return false;
      if (!onlyOpen) return true;
      var st = tieStat(t.l1, t.l2); return st.code === 'wait1' || st.code === 'wait2';
    });
    if (!ties.length) return null;
    var box = document.createElement('div'); box.className = 'card fxp-mycup';
    var html = '<h2>' + (onlyOpen ? '🏆 ماتشك الجاي في ' : 'ماتشك في ') + esc(cupName) + '</h2>';
    ties.forEach(function (t) {
      var l1 = t.l1, l2 = t.l2, st = tieStat(l1, l2);
      var plg = st.code === 'wait1' ? l1 : st.code === 'wait2' ? l2 : null;
      if (plg && pendMap[plg.id]) st = { code: st.code, text: '⏳ مستنية تأكيد الإدارة' };
      var ref = l1 || l2;
      var rh = d.nm[ref.home_id], ra = d.nm[ref.away_id];
      var meHome = isMe(rh);
      var oppName = meHome ? ra : rh;
      var oppId = meHome ? ref.away_id : ref.home_id;
      if (!oppName) return;
      var jn = JSON.stringify(oppName).replace(/"/g, '&quot;');
      function row(m, label) {
        if (!m) return '<div class="fxp-leg fxp-lk"><span>' + label + '</span><em>لسه مش متحددة</em></div>';
        var hh = d.nm[m.home_id], aa = d.nm[m.away_id];
        var hn = isMe(hh) ? 'أنت' : 'الخصم', an = isMe(aa) ? 'أنت' : 'الخصم';
        var done = m.home_goals != null && m.away_goals != null;
        var sc = done ? m.home_goals + ' - ' + m.away_goals : (pendMap[m.id] ? '⏳' : '—');
        var scs = done ? ltr(m.home_goals + ' – ' + m.away_goals) : sc;
        return '<div class="fxp-leg' + (done ? ' fxp-legdone' : '') + '"><span>' + label + ':</span><em dir="ltr"><bdi>' + hn + '</bdi> <b>' + scs + '</b> <bdi>' + an + '</bdi></em></div>';
      }
      function legBlock(m, label, open) {
        if (!m) return '';
        var hh = d.nm[m.home_id], aa = d.nm[m.away_id];
        var done = m.home_goals != null && m.away_goals != null;
        var pend = !done && pendMap[m.id];
        myNames[m.id] = isMe(hh) ? hh : aa;
        var isL2 = label === 'عودة';
        var a1v = l1 && l1.home_goals != null ? l1.home_goals : '';
        var b1v = l1 && l1.away_goals != null ? l1.away_goals : '';
        return '<div class="fxp-cm fxp-cm' + (isL2 ? '2' : '1') + '" data-mid="' + m.id + '"' +
          (isL2 && a1v !== '' ? ' data-a1="' + a1v + '" data-b1="' + b1v + '"' : '') + '>' +
          (done ? '' : pend ? '<div class="fxp-pend">⏳ النتيجة مرفوعة، مستنية تأكيد الإدارة</div>'
            : (open ? '' : '<div class="fxp-l2lk">🔒 هتفتح بعد ماتش الذهاب</div>')) +
          (open && !done && !pend ? '<button class="fxp-btn fxp-subbtn' + (isL2 ? ' fxp-big' : '') + '">' +
            (isL2 ? '⚽ العب ماتش العودة — ارفع النتيجة' : '📤 ارفع نتيجة ماتش الذهاب') + '</button>' + cupSubForm(hh, aa, isL2) : '') +
          '</div>';
      }
      var agg = st.agg ? '<div class="fxp-agg">المجموع: <span dir="ltr" style="unicode-bidi:isolate"><bdi>أنت</bdi> <b>' + (meHome ? st.agg[0] + ' – ' + st.agg[1] : st.agg[1] + ' – ' + st.agg[0]) + '</b> <bdi>الخصم</bdi></span></div>' : '';
      html += '<div class="fxp-tie">' +
        '<small class="fxp-tiehd">' + cupRName(t.round, tot) + ' · مباراة ذهاب وعودة</small>' +
        '<div class="fxp-op">الخصم: <b onclick="cardgo(' + jn + ',null)">' + esc(oppName) + '</b>' + fxWd(oppName) + '</div>' +
        row(l1, 'الذهاب') + row(l2, 'العودة') + agg +
        '<div class="fxp-tst fxp-tst-' + st.code + '">' + st.text + (st.winner ? ' · تأهل ' + esc(st.winner === 'a' ? rh : ra) : '') + '</div>' +
        '<div class="fxp-cb"><button class="fxp-btn" onclick="cardgo(' + jn + ',null)">🪪 بروفايل الخصم</button>' +
        '<button class="fxp-btn" onclick="fxpLineup(' + jn + ')">📋 التشكيلة</button>' +
        '<a class="fxp-btn fxp-wa" data-opp="' + oppId + '" href="#">واتساب</a></div>' +
        legBlock(l1, 'ذهاب', true) + legBlock(l2, 'عودة', st.code !== 'wait1') +
        '</div>';
    });
    box.innerHTML = html;
    [].forEach.call(box.querySelectorAll('.fxp-cm'), function (cm) {
      var mid = cm.getAttribute('data-mid'), btn = cm.querySelector('.fxp-subbtn'), form = cm.querySelector('.fxp-subf');
      if (!btn || !form) return;
      var mm = null; ties.forEach(function (t) { [t.l1, t.l2].forEach(function (x) { if (x && String(x.id) === String(mid)) mm = x; }); });
      btn.onclick = function () {
        form.style.display = form.style.display === 'block' ? 'none' : 'block';
        if (form.style.display === 'block') { try { form.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      };
      form.querySelector('.fxp-go').onclick = function () { cupSend(form, mm, myNames[mid]); };
      var etB = form.querySelector('.fxp-et'), penB = form.querySelector('.fxp-pens');
      if (etB && cm.getAttribute('data-a1') !== null && cm.getAttribute('data-a1') !== '') {
        var a1 = +cm.getAttribute('data-a1'), b1 = +cm.getAttribute('data-b1');
        var hgI = form.querySelector('.fxp-hg'), agI = form.querySelector('.fxp-ag');
        var ethI = form.querySelector('.fxp-eth'), etaI = form.querySelector('.fxp-eta');
        var chk = function () {
          if (hgI.value === '' || agI.value === '') { etB.style.display = 'none'; penB.style.display = 'none'; return; }
          var hg = +hgI.value, ag = +agI.value;
          var level = (a1 + ag) === (b1 + hg);
          etB.style.display = level ? 'block' : 'none';
          if (!level) { penB.style.display = 'none'; return; }
          var eh = ethI.value === '' ? 0 : +ethI.value, ea = etaI.value === '' ? 0 : +etaI.value;
          penB.style.display = ((a1 + ag + ea) === (b1 + hg + eh)) ? 'block' : 'none';
        };
        hgI.addEventListener('input', chk); agI.addEventListener('input', chk);
        ethI.addEventListener('input', chk); etaI.addEventListener('input', chk);
      }
    });
    cupPhones(cr).then(function (phones) {
      [].forEach.call(box.querySelectorAll('.fxp-wa'), function (a) {
        var id = a.getAttribute('data-opp'), p = phones[id];
        if (!p) { a.style.display = 'none'; return; }
        var tie = a.closest('.fxp-tie');
        var nm = tie && tie.querySelector('.fxp-op b') ? tie.querySelector('.fxp-op b').textContent : '';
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
    var etB2 = form.querySelector('.fxp-et');
    if (etB2 && etB2.style.display !== 'none') {
      var ehV = form.querySelector('.fxp-eth').value, eaV = form.querySelector('.fxp-eta').value;
      a += (ehV === '' ? 0 : +ehV); b += (eaV === '' ? 0 : +eaV);
      if (a > 30 || b > 30) return say('النتيجة كبيرة أوي، راجع الأرقام', 1);
    }
    var penB2 = form.querySelector('.fxp-pens'), ph = null, pa = null;
    if (penB2 && penB2.style.display !== 'none') {
      var phV = form.querySelector('.fxp-ph').value, paV = form.querySelector('.fxp-pa').value;
      if (phV === '' || paV === '') return say('اكتب نتيجة ضربات الجزاء للطرفين', 1);
      ph = +phV; pa = +paV;
      if (ph === pa) return say('ضربات الجزاء لازم يكون فيها فايز', 1);
    }
    if (asName()) return say('وضع معاينة — الرفع متعطل', 1);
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
        JSON.stringify({ p_match: m.id, p_name: myName, p_phone: tok ? null : ((cupMe() || {}).p || null), p_home: a, p_away: b, p_shot: url, p_home_pen: ph, p_away_pen: pa })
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
  function cupSubForm(h, a, isL2) {
    return '<div class="fxp-subf"><div class="fxp-sr"><span>' + esc(h) + '</span>' +
      '<input type="number" min="0" max="30" inputmode="numeric" class="fxp-hg"><b>-</b>' +
      '<input type="number" min="0" max="30" inputmode="numeric" class="fxp-ag"><span>' + esc(a) + '</span></div>' +
      (isL2 ? '<div class="fxp-et" style="display:none"><span>⏱️ أهداف الوقت الإضافي (لو المجموع متساوي)</span>' +
        '<input class="fxp-eth" type="number" min="0" max="30" inputmode="numeric"><b>-</b>' +
        '<input class="fxp-eta" type="number" min="0" max="30" inputmode="numeric"><i>اتركها فاضية لو ماتمش وقت إضافي</i></div>' : '') +
      (isL2 ? '<div class="fxp-pens" style="display:none"><span>⚖️ ضربات الجزاء</span>' +
        '<input class="fxp-ph" type="number" min="0" max="30" inputmode="numeric"><b>-</b>' +
        '<input class="fxp-pa" type="number" min="0" max="30" inputmode="numeric"><i>' + esc(h || '') + ' × ' + esc(a || '') + '</i></div>' : '') +
      '<input type="file" accept="image/*" class="fxp-file"><div class="fxp-smsg"></div>' +
      '<div class="fxp-sb"><button class="fxp-btn fxp-go">إرسال للمراجعة</button></div></div>';
  }
  /* top scorers of one cup: goals summed across every played match row (both legs), per player */
  function cupScorersCard(d, lg, cupName) {
    var g = {}, p = {};
    d.ms.forEach(function (m) {
      if (m.league_id !== lg.id || m.home_goals == null || m.away_goals == null) return;
      var hn = d.nm[m.home_id], an = d.nm[m.away_id]; if (!hn || !an) return;
      g[hn] = (g[hn] || 0) + m.home_goals; g[an] = (g[an] || 0) + m.away_goals;
      p[hn] = (p[hn] || 0) + 1; p[an] = (p[an] || 0) + 1;
    });
    var rows = Object.keys(g).map(function (n) { return { n: n, g: g[n], p: p[n] }; })
      .filter(function (r) { return r.g > 0; })
      .sort(function (a, b) { return b.g - a.g || a.p - b.p || (a.n < b.n ? -1 : 1); }).slice(0, 10);
    if (!rows.length) return null;
    var box = document.createElement('div'); box.className = 'card fxp-scorers';
    var h = '<h2>🎯 الهدافين — ' + esc(cupName) + '</h2>' +
      '<table class="fxp-sct"><tr><th>#</th><th style="text-align:right">اللاعب</th><th>لعب</th><th>أهداف</th></tr>';
    rows.forEach(function (r, i) {
      h += '<tr><td>' + (i + 1) + '</td><td style="text-align:right;direction:auto">' + esc(r.n) + fxWd(r.n) + '</td><td>' + r.p + '</td><td><b>' + r.g + '</b></td></tr>';
    });
    box.innerHTML = h + '</table>';
    return box;
  }
  /* organizer viewer (Yusef, Dec 5): when Yusef is in as organizer (not impersonating a player),
     every tie's players get profile + lineup + WhatsApp buttons. View only: uploads moved to the admin panel.
     Phones come from player_wa/player_contacts read with the organizer's own Supabase session (same source as the admin panel). */
  var orgPhP = null;
  function cupOrgPhones() {
    if (!orgPhP) {
      var tok = cupOrgTok(); if (!tok) return Promise.resolve({});
      var H = { apikey: KEY, Authorization: 'Bearer ' + tok };
      orgPhP = cupXhr(SUPA + '/rest/v1/player_wa?select=player_id,phone&limit=1000', 'GET', H).then(function (r) {
        var ph = {}; ((r && r.json) || []).forEach(function (x) { if (x && x.player_id && x.phone) ph[x.player_id] = x.phone; });
        return cupXhr(SUPA + '/rest/v1/player_contacts?select=player_id,phone&limit=1000', 'GET', H).then(function (r2) {
          ((r2 && r2.json) || []).forEach(function (x) { if (x && x.player_id && x.phone && !ph[x.player_id]) ph[x.player_id] = x.phone; });
          return ph;
        });
      }).catch(function () { orgPhP = null; return {}; });
    }
    return orgPhP;
  }
  function cupOrgView(d, lg, cupName) {
    return null; /* organizer card removed at Yusef's request (v27); organizers use admin.html */
    var ties = cupTies(d, lg).filter(function (t) { return [t.l1, t.l2].some(function (m) { return m && d.nm[m.home_id] && d.nm[m.away_id]; }); });
    if (!ties.length) return null;
    var tot = cupRounds(d.ms.filter(function (m) { return m.league_id === lg.id; }));
    var box = document.createElement('div'); box.className = 'card fxp-mycup fxp-orgview';
    var html = '<h2>👁️ وضع المنظم — ' + esc(cupName) + '</h2>' +
      '<p class="lg" style="text-align:center;margin:0 0 6px">بروفايل وتشكيلة وواتساب أي لاعب. الرفع من لوحة الإدارة.</p>';
    function btns(n, id) {
      if (!n) return '<span class="fxp-ovp">؟</span>';
      var jn = JSON.stringify(n).replace(/"/g, '&quot;');
      return '<span class="fxp-ovp"><b onclick="cardgo(' + jn + ',null)">' + esc(n) + '</b>' + fxWd(n) +
        '<button class="fxp-btn" onclick="cardgo(' + jn + ',null)">🪪 بروفايل</button>' +
        '<button class="fxp-btn" onclick="fxpLineup(' + jn + ')">📋 تشكيلة</button>' +
        '<a class="fxp-btn fxp-wa" data-opp="' + id + '" href="#">واتساب</a></span>';
    }
    ties.forEach(function (t) {
      var ref = t.l1 || t.l2, rh = d.nm[ref.home_id], ra = d.nm[ref.away_id];
      var st = tieStat(t.l1, t.l2);
      var line = '';
      [t.l1, t.l2].forEach(function (m, i) {
        if (m && m.home_goals != null && m.away_goals != null) line += (line ? ' · ' : '') + (i === 0 ? 'ذهاب ' : 'عودة ') + ltr(m.home_goals + '-' + m.away_goals);
      });
      if (st.agg) line += (line ? ' · ' : '') + 'مجموع ' + ltr(st.agg[0] + '-' + st.agg[1]);
      html += '<div class="fxp-tie"><small class="fxp-tiehd">' + cupRName(t.round, tot) + '</small>' +
        '<div class="fxp-ovr">' + btns(rh, ref.home_id) + ' <i>×</i> ' + btns(ra, ref.away_id) + '</div>' +
        (line ? '<b class="fxp-sc">' + line + '</b>' : '') +
        (st.code === 'wait1' ? '' : '<b class="fxp-tst fxp-tst-' + st.code + '">' + st.text + (st.winner ? ' · تأهل ' + esc(st.winner === 'a' ? rh : ra) : '') + '</b>') +
        '</div>';
    });
    box.innerHTML = html;
    cupOrgPhones().then(function (ph) {
      [].forEach.call(box.querySelectorAll('a.fxp-wa[data-opp]'), function (a) {
        var p = ph[a.getAttribute('data-opp')];
        if (!p) { a.style.display = 'none'; return; }
        a.href = 'https://wa.me/' + cupPhone(p) + '?text=' + encodeURIComponent('السلام عليكم، أنا منظم البطولة — بخصوص ماتش ' + cupName + '.');
        a.target = '_blank'; a.rel = 'noopener';
      });
    });
    return box;
  }
  /* organizer: upload a result on behalf of either player, for every cup tie */
  function cupOrgCard(d, lg, cupName, pendMap) {
    pendMap = pendMap || {};
    var tot = cupRounds(d.ms.filter(function (m) { return m.league_id === lg.id; }));
    var ties = cupTies(d, lg).filter(function (t) { return [t.l1, t.l2].some(function (m) { return m && d.nm[m.home_id] && d.nm[m.away_id]; }); });
    if (!ties.length) return null;
    var box = document.createElement('div'); box.className = 'card fxp-mycup fxp-orgcup';
    var html = '<h2>🏆 رفع نتائج ' + esc(cupName) + '</h2>' +
      '<p class="lg" style="text-align:center;margin:0 0 6px">وضع المنظم: ارفع نتيجة أي مباراة بالنيابة عن اللاعبين، وبعدها أكدها من لوحة الإدارة.</p>';
    ties.forEach(function (t) {
      var st = tieStat(t.l1, t.l2);
      var ref = t.l1 || t.l2, rh = d.nm[ref.home_id], ra = d.nm[ref.away_id];
      function legBlock(m, label) {
        if (!m || !d.nm[m.home_id] || !d.nm[m.away_id]) return '';
        var h = d.nm[m.home_id], a = d.nm[m.away_id];
        var done = m.home_goals != null && m.away_goals != null;
        var pend = !done && pendMap[m.id];
        return '<div class="fxp-cm" data-mid="' + m.id + '">' +
          '<small class="fxp-leglab">' + label + ': ' + esc(h) + ' × ' + esc(a) + '</small>' +
          (done ? '<div class="fxp-done">النتيجة: ' + m.home_goals + '-' + m.away_goals + '</div>' : '') +
          (pend ? '<div class="fxp-pend">⏳ النتيجة مرفوعة، مستنية التأكيد</div>' : '') +
          (!done && !pend ? '<button class="fxp-btn fxp-subbtn">📤 رفع النتيجة</button>' + cupSubForm(h, a) : '') +
          '</div>';
      }
      var agg = st.agg ? '<div class="fxp-agg">المجموع: <b>' + st.agg[0] + ' - ' + st.agg[1] + '</b>' + '' + '</div>' : '';
      html += '<div class="fxp-tie">' +
        '<small class="fxp-tiehd">' + cupRName(t.round, tot) + ' · ' + esc(rh || '؟') + ' × ' + esc(ra || '؟') + '</small>' +
        legBlock(t.l1, 'الذهاب') + legBlock(t.l2, 'العودة') + agg +
        '<div class="fxp-tst fxp-tst-' + st.code + '">' + st.text + (st.winner ? ' · تأهل ' + esc(st.winner === 'a' ? rh : ra) : '') + '</div></div>';
    });
    box.innerHTML = html;
    [].forEach.call(box.querySelectorAll('.fxp-cm'), function (cm) {
      var mid = cm.getAttribute('data-mid'), btn = cm.querySelector('.fxp-subbtn'), form = cm.querySelector('.fxp-subf');
      if (!btn || !form) return;
      var mm = null; d.ms.forEach(function (x) { if (String(x.id) === String(mid)) mm = x; });
      if (!mm) return;
      btn.onclick = function () {
        form.style.display = form.style.display === 'block' ? 'none' : 'block';
        if (form.style.display === 'block') { try { form.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      };
      form.querySelector('.fxp-go').onclick = function () { cupSend(form, mm, d.nm[mm.home_id], true); };
    });
    return box;
  }
  /* organizer: a small upload button on the open leg of every tie inside the bracket */
  function cupBrkButtons(main, d, lg, pendMap) {
    return; /* organizer upload moved to the organizers panel (admin.html); no buttons on the public bracket */
    if (!cupOrgTok()) return;
    var br = main.querySelector('.br'); if (!br) return;
    var byPair = {};
    cupTies(d, lg).forEach(function (t) {
      var l1 = t.l1; if (!l1) return;
      var h = d.nm[l1.home_id], a = d.nm[l1.away_id];
      if (!h || !a) return;
      var open = null;
      [t.l1, t.l2].forEach(function (m) { if (!open && m && (m.home_goals == null || m.away_goals == null) && !(pendMap && pendMap[m.id])) open = m; });
      if (!open) return;
      byPair[h.trim() + '|' + a.trim()] = open.id;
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
        var card = main.querySelector('.fxp-orgcup');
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
  var cupTextDirty = true;
  function cupTextFix() {
    if (!cupTextDirty) return;
    var m0 = document.querySelector('main'); if (!m0) return;
    var root = /^#(elite|shield)/.test(location.hash) ? m0 : m0.querySelector('.br');
    if (!root) return;
    cupTextDirty = false;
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
  /* no periodic bracket re-render: the guarded MutationObserver (arm) heals stomps */
  /* pause the animated cup hero (cp3d/cpsh/cpshd run infinite CSS animations) while it is off-screen */
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var on = en.isIntersecting ? '' : 'paused';
        en.target.querySelectorAll('.cp3d,.cpsh,.cpshd').forEach(function (x) { x.style.animationPlayState = on; });
      });
    });
    setInterval(function () {
      ['.cp3d', '.cpsh', '.cpshd'].forEach(function (sel) {
        [].forEach.call(document.querySelectorAll(sel), function (x) {
          var host = x.closest('.card') || x.parentElement;
          if (host && !seen[host]) { seen[host] = 1; io.observe(host); }
        });
      });
    }, 3000);
  })();
  /* navfx re-renders the bottom nav asynchronously and can wipe the مبارياتي link; re-add it (idempotent) */
  setInterval(ensureMyNav, 1500);
  /* which cup a bracket belongs to: the nearest wrapper that names exactly one cup (home has no cup hash) */
  function cupNameFor(br) {
    var el = br;
    while (el && el !== document.body) {
      var t = el.textContent || '';
      var e = t.indexOf('كأس النخبة') >= 0, s2 = t.indexOf('درع السوبر') >= 0;
      if (e !== s2) return e ? 'كأس النخبة' : 'درع السوبر';
      el = el.parentElement;
    }
    return null;
  }
  function showCups() {
    var h = location.hash; var cupName = h.indexOf('#elite') === 0 ? 'كأس النخبة' : (h.indexOf('#shield') === 0 ? 'درع السوبر' : null);
    var main = document.querySelector('main'); if (!main) return;
    [].forEach.call(main.querySelectorAll('.fxp-orgcup'), function (x) { x.remove(); });
    if (!cupName) { var br0 = document.querySelector('.br'); cupName = br0 ? cupNameFor(br0) : null; }
    if (!cupName && document.querySelector('.br')) cupName = 'كأس النخبة';
    if (!cupName) { [].forEach.call(main.querySelectorAll('.fxp-mycup:not(.fxp-fixcup)'), function (x) { x.remove(); }); return; }
    if (!document.getElementById('fxpcupcss')) {
      var st = document.createElement('style'); st.id = 'fxpcupcss'; st.textContent =
        '.fxp-mycup{border:2px solid #f0c24a;background:linear-gradient(180deg,rgba(240,194,74,.14),rgba(240,194,74,.03))}' +
        '.fxp-mycup h2{margin:0 0 6px;color:#f0c24a;text-align:center;font-size:1.1rem}' +
        '.fxp-cm{border-top:1px solid rgba(255,255,255,.1);padding:8px 4px}.fxp-cm small{display:block;opacity:.75;font-size:.75rem}' +
        '.fxp-op{font-size:.98rem;margin:2px 0 6px}.fxp-op b{color:#f0c24a;cursor:pointer}' +
        '.fxp-cb{display:flex;gap:6px;flex-wrap:wrap}.fxp-cb .fxp-btn{margin:0;font-size:13px;padding:8px 10px;text-decoration:none;display:inline-block}' +
        '.fxp-wa{background:#25d366;color:#062b12;font-weight:800}' +
        '.fxp-wd{color:#ffb4a8;font-size:.62rem;font-weight:800}' +
        '.fxp-sct{width:100%;border-collapse:collapse;font-size:.85rem;margin-top:6px}' +
        '.fxp-sct th,.fxp-sct td{padding:5px 6px;text-align:center;border-bottom:1px solid rgba(255,255,255,.08)}' +
        '.fxp-sct th{opacity:.7;font-size:.72rem}.fxp-sct b{color:#f0c24a}' +
        'main>*{content-visibility:auto;contain-intrinsic-size:auto 320px}' +
        '.fxp-ln{color:#fff;font-weight:800;text-align:center;padding:20px}' +
        '.fxp-sc{font-size:.72rem;opacity:.85;margin-inline-start:4px}' +
        '.br .fxp-mw2{display:flex;flex-direction:column;justify-content:center;width:100%;min-width:0}' +
        '.br .fxp-mw2>.fxp-sc{display:block;text-align:center;font-size:.62rem;color:#cfe3ff;padding-top:3px;margin:0}' +
        '.br .fxp-mw2>.fxp-tst{display:block;text-align:center;font-size:.66rem;font-weight:800;border:none!important;background:none!important;padding:1px 0 0;margin:0}' +
        '.br .mc .p span:first-child{max-width:none!important;overflow:visible!important;text-overflow:clip!important;white-space:normal!important}' +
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
        '.fxp-tie{border-top:1px solid rgba(255,255,255,.14);padding:10px 2px 4px;margin-top:6px}' +
        '.fxp-tiehd{display:block;opacity:.8;font-size:.75rem;margin-bottom:2px}' +
        '.fxp-leg{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.85rem;background:rgba(255,255,255,.05);border-radius:8px;padding:5px 8px;margin:3px 0}' +
        '.fxp-leg span{opacity:.8;font-size:.72rem;white-space:nowrap}' +
        '.fxp-leg em{font-style:normal;flex:1;text-align:left;direction:ltr}' +
        '.fxp-leg b{color:#f0c24a}' +
        '.fxp-legdone b{color:#9dffb0}' +
        '.fxp-lk em{opacity:.55}' +
        '.fxp-agg{text-align:center;font-size:.85rem;font-weight:800;margin:5px 0 2px;color:#cfe3ff}' +
        '.fxp-et,.fxp-pens{margin-top:8px;border:1px dashed rgba(240,194,74,.7);border-radius:10px;padding:8px;text-align:center;font-size:12px;color:#ffd45e;font-weight:800}' +
        '.fxp-et input,.fxp-pens input{width:54px;padding:7px;margin:4px 3px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:#0a1b3a;color:#fff;text-align:center;font:800 14px Alexandria,Cairo,sans-serif}' +
        '.fxp-et i,.fxp-pens i{display:block;font-style:normal;opacity:.7;font-size:11px;margin-top:2px;font-weight:600}' +
        '.fxp-tst-pens{background:rgba(240,194,74,.16);border:1px solid rgba(240,194,74,.6);color:#ffd45e}' +
        '.fxp-agg b{color:#f0c24a}' +
        '.fxp-tst{text-align:center;font-size:.78rem;font-weight:800;border-radius:9px;padding:5px 8px;margin:6px 0}' +
        '.fxp-tst-wait1,.fxp-tst-wait2{background:rgba(240,194,74,.14);border:1px solid rgba(240,194,74,.5);color:#ffd45e}' +
        '.fxp-tst-need{background:rgba(255,120,110,.16);border:1px solid rgba(255,120,110,.6);color:#ffb4a8}' +
        '.fxp-tst-done{background:rgba(60,220,130,.14);border:1px solid rgba(60,220,130,.5);color:#9dffb0}' +
        '.fxp-l2lk{margin-top:6px;text-align:center;font-size:12px;font-weight:800;opacity:.6;border:1px dashed rgba(255,255,255,.25);border-radius:10px;padding:7px}' +
        '.fxp-big{background:#25d366;color:#062b12;font-size:14px;padding:12px 14px;box-shadow:0 0 0 2px rgba(37,211,102,.35)}' +
        '.fxp-leglab{display:block;opacity:.75;font-size:.72rem;margin-bottom:2px}' +
        '.fxp-ovr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}' +
        '.fxp-ovr i{font-style:normal;opacity:.6}' +
        '.fxp-ovp{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}' +
        '.fxp-ovp b{color:#f0c24a;cursor:pointer}' +
        '.fxp-ovp .fxp-btn{margin:0;font-size:11px;padding:4px 8px}';
      document.head.appendChild(st);
    }
    Promise.all([cupLoad(), cupPendLoad()]).then(function (res) {
      var d = res[0], pend = res[1] || {};
      if (!d.lgs.length) return;
      var lg = null;
      d.lgs.forEach(function (l) { if (!lg && l.name === cupName) lg = l; });
      if (!lg) return;
      /* the "matches are set after the league ends" line is stale now that the draw is done */
      [].forEach.call(main.querySelectorAll('p.lg'), function (p) {
        if ((p.textContent || '').indexOf('المواجهات بتتحدد') >= 0) p.style.display = 'none';
      });
      [].forEach.call(document.querySelectorAll('.fxp-scorers:not([data-fxpsc])'), function (x) { x.remove(); });
      /* draw the bracket(s) from the cup rows so the two legs of each tie sit in one block - on any page that has one, home included */
      [].forEach.call(document.querySelectorAll('.br'), function (br) {
        var cn = cupNameFor(br) || cupName;
        var lgb = lg; if (!lgb || lgb.name !== cn) { lgb = null; d.lgs.forEach(function (l) { if (!lgb && l.name === cn) lgb = l; }); }
        if (!lgb) return;
        var html = cupBracketHtml(d, lgb);
        if (html) {
          var sg = cupSig(html);
          if (br.getAttribute('data-fxpcup') !== sg || !br.querySelector('.fxp-mw2')) { br.innerHTML = html; br.setAttribute('data-fxpcup', sg); }
        }
        var old2 = br.parentElement ? br.parentElement.querySelector(':scope > .fxp-scorers') : null;
        var sc = null; try { sc = cupScorersCard(d, lgb, cn); } catch (e) { sc = null; }
        if (sc && br.parentElement) {
          var sgs = cupSig(sc.textContent || '');
          if (old2 && old2.getAttribute('data-fxpsc') === sgs) return;
          if (old2) old2.remove();
          sc.setAttribute('data-fxpsc', sgs);
          if (br.nextSibling) br.parentElement.insertBefore(sc, br.nextSibling); else br.parentElement.appendChild(sc);
        }
      });
      /* the "my cup matches" card stays on the cup pages only, not on home */
      if (h.indexOf('#elite') === 0 || h.indexOf('#shield') === 0) {
        if (!main.querySelector('.fxp-mycup:not(.fxp-fixcup):not(.fxp-orgcup)')) {
          var mc2 = cupOrgTok() && !cupMe() ? cupOrgView(d, lg, cupName) : cupMyCard(d, lg, cupName, pend);
          if (mc2) main.insertBefore(mc2, main.firstElementChild);
        }
        cupBrkButtons(main, d, lg, pend);
      } else {
        [].forEach.call(main.querySelectorAll('.fxp-orgview'), function (x) { x.remove(); });
      }
    });
  }
  var t = null;
  /* fixtures tab: the player's open cup tie, so "العب ماتش العودة" is right there */
  function showCupFix() {
    var main = document.querySelector('main'); if (!main) return;
    var onFix = location.hash === '#fixtures' || location.hash === '#home' || location.hash === '';
    if (!onFix || !cupMe()) { [].forEach.call(main.querySelectorAll('.fxp-fixcup'), function (x) { x.remove(); }); return; }
    if (main.querySelector('.fxp-fixcup')) return;
    Promise.all([cupLoad(), cupPendLoad()]).then(function (res) {
      var d = res[0], pend = res[1] || {};
      if (!d.lgs || !d.lgs.length) return;
      (d.lgs || []).forEach(function (l) {
        var box = null;
        try { box = cupMyCard(d, l, l.name, pend, true); } catch (e) { box = null; }
        if (!box) return;
        box.className = 'card fxp-mycup fxp-fixcup';
        main.insertBefore(box, main.firstElementChild);
      });
    }).catch(function () {});
  }
  /* My Matches: one page with the player's cup ties - legs together, results, opponent card, upload, status.
     Rendered as a body-level overlay (not inside <main>) so app.js re-renders can never wipe it. */
  var mmD = null, mmPend = null, mmLoading = false;
  function mmCards(box) {
    var any = false, orgOnly = cupOrgTok() && !cupMe();
    ((mmD && mmD.lgs) || []).forEach(function (l) {
      if (l.id !== 25 && l.id !== 26) return;
      var card = null;
      try { card = orgOnly ? cupOrgView(mmD, l, l.name) : cupMyCard(mmD, l, l.name, mmPend, false); } catch (e) { card = null; }
      if (card) { any = true; box.appendChild(card); }
    });
    if (!any) { var c1 = document.createElement('div'); c1.className = 'card'; c1.style.cssText = 'text-align:center;padding:18px'; c1.textContent = orgOnly ? 'مفيش مواجهات على حسابك.' : 'لسه ماعندكش مواجهات في الكؤوس الحالية.'; box.appendChild(c1); }
  }
  function showMyMatches() {
    var on = location.hash === '#mymatches';
    var box = document.getElementById('fxpmm');
    if (!on) { if (box) box.remove(); return; }
    if (box) return;
    if (!document.getElementById('fxpmmcss')) {
      var s = document.createElement('style'); s.id = 'fxpmmcss'; s.textContent =
        '.fxp-mymatches{position:fixed;left:0;right:0;top:0;bottom:78px;overflow-y:auto;z-index:900;background:#0a1b3a;padding:10px 10px 20px;direction:rtl}' +
        '.fxp-mymatches h2.mmh{text-align:center;color:#f0c24a;margin:6px 0 12px;font-size:1.2rem}' +
        '.fxp-mymatches .fxp-mycup{border:2px solid #f0c24a;background:linear-gradient(180deg,rgba(240,194,74,.14),rgba(240,194,74,.03))}' +
        '.fxp-mymatches .fxp-mycup h2{margin:0 0 6px;color:#f0c24a;text-align:center;font-size:1.1rem}' +
        '.fxp-mymatches .fxp-tie{border-top:1px solid rgba(255,255,255,.14);padding:10px 2px 4px;margin-top:6px}' +
        '.fxp-mymatches .fxp-tiehd{display:block;opacity:.8;font-size:.75rem;margin-bottom:2px}' +
        '.fxp-mymatches .fxp-ovr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}' +
        '.fxp-mymatches .fxp-ovr i{font-style:normal;opacity:.6}' +
        '.fxp-mymatches .fxp-ovp{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}' +
        '.fxp-mymatches .fxp-ovp b{color:#f0c24a;cursor:pointer}' +
        '.fxp-mymatches .fxp-ovp .fxp-btn{margin:0;font-size:11px;padding:4px 8px}' +
        '.fxp-mymatches .fxp-wa{background:#25d366;color:#062b12;font-weight:800}' +
        '.fxp-mymatches .fxp-sc{font-size:.72rem;opacity:.85;display:block;margin-top:3px}' +
        '.fxp-mymatches .fxp-tst{display:block;text-align:center;font-size:.78rem;font-weight:800;border-radius:9px;padding:5px 8px;margin:6px 0}' +
        '.fxp-mymatches .fxp-tst-wait1,.fxp-mymatches .fxp-tst-wait2{background:rgba(240,194,74,.14);border:1px solid rgba(240,194,74,.5);color:#ffd45e}' +
        '.fxp-mymatches .fxp-tst-done{background:rgba(60,220,130,.14);border:1px solid rgba(60,220,130,.5);color:#9dffb0}';
      document.head.appendChild(s);
    }
    box = document.createElement('div'); box.id = 'fxpmm'; box.className = 'fxp-mymatches';
    document.body.appendChild(box);
    var ttl = document.createElement('h2'); ttl.className = 'mmh'; ttl.textContent = '⚽ مبارياتي'; box.appendChild(ttl);
    if (cupIsOrg() && !asName()) {
      var vb = document.createElement('button'); vb.className = 'fxp-btn'; vb.style.cssText = 'display:block;margin:0 auto 10px'; vb.textContent = '👁️ شوف زي لاعب'; vb.onclick = showAsPicker; box.appendChild(vb);
    }
    var me = cupMe();
    if (!me && !cupOrgTok()) { var c0 = document.createElement('div'); c0.className = 'card'; c0.style.cssText = 'text-align:center;padding:18px'; c0.textContent = 'سجّل دخولك الأول من خانة «حسابي» عشان تشوف ماتشاتك.'; box.appendChild(c0); return; }
    if (mmD) { mmCards(box); return; }
    if (mmLoading) return;
    mmLoading = true;
    Promise.all([cupLoad(), cupPendLoad()]).then(function (res) {
      mmD = res[0]; mmPend = res[1] || {}; mmLoading = false;
      var b2 = document.getElementById('fxpmm');
      if (location.hash === '#mymatches' && b2) mmCards(b2);
    }).catch(function () {
      mmLoading = false;
      var b2 = document.getElementById('fxpmm');
      if (b2 && b2.childElementCount === 1) { var c2 = document.createElement('div'); c2.className = 'card'; c2.style.cssText = 'text-align:center;padding:18px'; c2.textContent = 'حصل خطأ في التحميل — حدّث الصفحة.'; b2.appendChild(c2); }
    });
  }
  function showAsPicker() {
    if (document.getElementById('fxpaspick')) return;
    var ov = document.createElement('div'); ov.id = 'fxpaspick'; ov.className = 'fxp-aspick';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;direction:rtl';
    var bx = document.createElement('div'); bx.className = 'card';
    bx.style.cssText = 'width:min(92vw,380px);max-height:80vh;display:flex;flex-direction:column;gap:8px;padding:14px;background:#0a1b3a;border:2px solid #f0c24a;border-radius:14px';
    bx.innerHTML = '<h2 style="margin:0;text-align:center;color:#f0c24a;font-size:1.1rem">👁️ شوف زي لاعب</h2>' +
      '<input class="fxp-asq" placeholder="ابحث باسم اللاعب" style="padding:9px;border-radius:9px;border:1px solid #f0c24a;background:#06122a;color:#fff">' +
      '<div class="fxp-asl" style="overflow-y:auto;flex:1;min-height:120px">جاري التحميل...</div>' +
      '<button class="fxp-btn fxp-asx">إلغاء</button>';
    ov.appendChild(bx); document.body.appendChild(ov);
    bx.querySelector('.fxp-asx').onclick = function () { ov.remove(); };
    var lst = bx.querySelector('.fxp-asl'), q = bx.querySelector('.fxp-asq'), names = [];
    function draw() {
      var k = q.value.trim().toLowerCase(); lst.innerHTML = '';
      names.filter(function (n) { return !k || n.toLowerCase().indexOf(k) >= 0; }).slice(0, 120).forEach(function (n) {
        var b = document.createElement('button'); b.className = 'fxp-btn'; b.style.cssText = 'display:block;width:100%;margin:3px 0;text-align:right';
        b.textContent = n;
        b.onclick = function () { try { localStorage.setItem('fxp_as', n); } catch (e) {} location.reload(); };
        lst.appendChild(b);
      });
      if (!lst.childElementCount) lst.textContent = 'مفيش نتائج';
    }
    q.oninput = draw;
    get('/rest/v1/players?select=name&limit=1000').then(function (r) {
      var seen = {}; (r || []).forEach(function (p) { if (p && p.name && !seen[p.name]) { seen[p.name] = 1; names.push(p.name); } });
      names.sort(function (a, b) { return a.localeCompare(b); }); draw();
    }).catch(function () { lst.textContent = 'حصل خطأ في التحميل'; });
  }
  /* account page: the player saves his WhatsApp number (stored for all his seasons by set_my_phone) */
  function phoneMsg(box, t, bad) { var m = box.querySelector('.fxp-phmsg'); m.textContent = t; m.style.color = bad ? '#ff9b9b' : '#9dffb0'; }
  function showPhoneBox() {
    var main = document.querySelector('main'), box = document.getElementById('fxpphone');
    var plc = null; try { plc = JSON.parse(localStorage.getItem('plc') || 'null'); } catch (e) {}
    var ok = location.hash === '#account' && main && plc && plc.name && cupOrgTok() && !localStorage.getItem('fxp_as');
    if (!ok) { if (box) box.remove(); return; }
    if (box) return;
    box = document.createElement('div'); box.id = 'fxpphone'; box.className = 'card fxp-phone';
    box.style.cssText = 'direction:rtl;text-align:right;border:1px solid rgba(37,211,102,.5)';
    box.innerHTML = '<h2 style="margin:0 0 6px;font-size:1rem">📱 رقم الواتساب بتاعك</h2>' +
      '<div style="font-size:.78rem;opacity:.8;margin-bottom:6px">الرقم ده بيظهر لخصومك في الكأس كزرار واتساب. اكتبه بكود الدولة من غير + (مثال: 201012345678).</div>' +
      '<input class="fxp-phin" inputmode="numeric" dir="ltr" placeholder="201012345678" style="width:100%;box-sizing:border-box;padding:10px;border-radius:9px;border:1px solid #f0c24a;background:#06122a;color:#fff;margin-bottom:6px">' +
      '<button class="fxp-btn fxp-phsave">حفظ الرقم</button><div class="fxp-phmsg" style="font-size:.8rem;margin-top:6px"></div>';
    main.appendChild(box);
    box.querySelector('.fxp-phsave').onclick = function () {
      var btn = this, raw = box.querySelector('.fxp-phin').value, d = String(raw || '').replace(/[^0-9]/g, '');
      if (d.indexOf('00') === 0) d = d.slice(2);
      else if (d.length === 11 && d.indexOf('01') === 0) d = '2' + d;
      if (!/^[0-9]{8,15}$/.test(d)) return phoneMsg(box, 'الرقم لازم يكون من ٨ لـ ١٥ رقم بكود الدولة', 1);
      var tok = cupOrgTok(); if (!tok) return phoneMsg(box, 'سجّل دخولك الأول', 1);
      btn.disabled = true; phoneMsg(box, 'جاري الحفظ...', 0);
      cupXhr(SUPA + '/rest/v1/rpc/set_my_phone', 'POST',
        { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, JSON.stringify({ p_phone: d })
      ).then(function (r) {
        btn.disabled = false;
        var u = r.json || {};
        if (r.ok && u.ok) { return phoneMsg(box, '✅ اتحفظ. الرقم هيظهر لخصومك في زرار واتساب.', 0); }
        var E = { auth: 'سجّل دخولك الأول', phone: 'الرقم غير صحيح', noaccount: 'الحساب ده مش مربوط بلاعب', dup_name: 'الاسم متكرر على أكتر من حساب، كلّم الإدارة', phone_taken: 'الرقم ده مسجّل لحد تاني' };
        phoneMsg(box, E[u.err] || 'حصل خطأ، جرب تاني', 1);
      });
    };
  }
  function showAsBar() {
    var bar = document.getElementById('fxpasbar'), an = asName();
    if (!an) {
      try { if (localStorage.getItem('fxp_as') && !cupOrgTok()) localStorage.removeItem('fxp_as'); } catch (e) {}
      if (bar) { bar.remove(); document.body.style.paddingTop = ''; }
      return;
    }
    if (bar) return;
    bar = document.createElement('div'); bar.id = 'fxpasbar'; bar.className = 'fxp-asbar';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#f0c24a;color:#0a1b3a;font-weight:800;font-size:.8rem;padding:7px 10px;display:flex;gap:8px;align-items:center;justify-content:space-between;direction:rtl';
    bar.innerHTML = '<span>👁️ وضع اللاعب: ' + esc(an) + ' (معاينة فقط)</span><a href="#" style="color:#0a1b3a;text-decoration:underline">رجوع لحسابي</a>';
    bar.querySelector('a').onclick = function (e) { e.preventDefault(); try { localStorage.removeItem('fxp_as'); } catch (x) {} location.reload(); };
    document.body.appendChild(bar); document.body.style.paddingTop = '34px';
    if (!document.getElementById('fxpascss')) { var st = document.createElement('style'); st.id = 'fxpascss'; st.textContent = 'body:has(#fxpasbar) .fxp-mymatches{top:34px}'; document.head.appendChild(st); }
  }
  function ensureMyNav() {
    var nav = document.getElementById('nav'); if (!nav) return;
    if (nav.querySelector('a[href="#mymatches"]')) return;
    var a = document.createElement('a'); a.href = '#mymatches';
    a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg><span>مبارياتي</span>';
    nav.insertBefore(a, nav.querySelector('#navbuilds') || null);
  }
  function kick() { cupTextDirty = true; fixPlace(); showCombined(); showChamps(); lockStandings(); lockHome(); showWall(); showCups(); showCupFix(); showMyMatches(); showAsBar(); showPhoneBox(); ensureMyNav(); clearTimeout(t); t = setTimeout(enhance, 300); }
  window.addEventListener('hashchange', kick);
  var mo = null;
  function rearm() { var m = document.querySelector('main'); if (m && mo) { try { mo.observe(m, { childList: true, subtree: true }); } catch (e) {} } }
  function arm() {
    var m = document.querySelector('main'); if (!m) { setTimeout(arm, 500); return; }
    mo = new MutationObserver(function (ml) {
      var ours = true;
      for (var i = 0; i < ml.length; i++) {
        var tg = ml[i].target;
        if (!(tg && tg.nodeType === 1 && tg.closest && tg.closest('.fxp-phone,.fxp-mw2,.fxp-scorers,.fxp-mycup,.fxp-orgcup,.fxp-orgview,.fxp-homelock,.fxp-fixcup'))) { ours = false; break; }
      }
      if (ours) return;
      mo.disconnect();
      try { kick(); } finally { setTimeout(rearm, 120); }
    });
    mo.observe(m, { childList: true, subtree: true });
  }
  arm(); kick();
})();
