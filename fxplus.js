/* fxplus.js: additive. "available 10PM to 10PM" line + yellow postponed pill (from matches.extended_until) + matches share poster */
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
  var t = null;
  function kick() { fixPlace(); showCombined(); showChamps(); lockStandings(); showWall(); clearTimeout(t); t = setTimeout(enhance, 300); }
  window.addEventListener('hashchange', kick);
  function arm() { var m = document.querySelector('main'); if (m) new MutationObserver(kick).observe(m, { childList: true, subtree: true }); else setTimeout(arm, 500); }
  arm(); kick();
})();
