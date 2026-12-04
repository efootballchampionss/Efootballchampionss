/* store.js v5 — المتجر (النسخة التجريبية): سوق الحسابات + سحب المسابقات، متوصل بسوبابيس.
   إضافي بالكامل — لا يمس أي كود قائم. جداول: store_listings, store_buy_requests,
   giveaway_contests, giveaway_entries. تخزين: store-images (عام), store-proofs (خاص). */
(function () {
  'use strict';
  if (window.__efcStore) return; window.__efcStore = 1;
  var U = 'https://vivlrocmcjbjakbdoubs.supabase.co', K = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var ORG_WA = '200000000000'; // PLACEHOLDER — يتبدل برقم المنظم الرسمي قبل النقل للموقع الرئيسي
  var ADMINS = [ // وسطاء الإعلانات — الأرقام الناقصة تتكمل قبل النقل للموقع الرئيسي
    { n: 'يوسف هاني', wa: '201126931939' },
    { n: 'أحمد محسن', wa: '' },
    { n: 'إسلام عصام', wa: '' }
  ];
  var GAMES = [
    { k: 'ff', t: 'فري فاير', i: '🔥', logo: 'ff-logo.jpg' },
    { k: 'pb', t: 'ببجي', i: '🔫', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/PUBG_Studios_Logo.svg?width=240' },
    { k: 'ef', t: 'إيفوتبول', i: '⚽', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/EFootball_colored_logo.svg?width=240' }
  ];
  var CCODES = [['20', '🇪🇬 مصر +20'], ['966', '🇸🇦 السعودية +966'], ['971', '🇦🇹 الإمارات +971'], ['965', '🇰🇼 الكويت +965'], ['962', '🇯🇴 الأردن +962'], ['974', '🇶🇦 قطر +974'], ['218', '🇱🇾 ليبيا +218'], ['249', '🇸🇩 السودان +249'], ['', '🌍 كود تاني']];
  var PAYOUTS = { vf: 'فودافون كاش', instapay: 'انستاباي InstaPay' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() { try { var sv = localStorage.getItem('as') || sessionStorage.getItem('as'); if (sv) { var sj = JSON.parse(sv); if (sj && sj.a) return sj.a; } } catch (e) {} try { var a = [localStorage, sessionStorage]; for (var i = 0; i < 2; i++) { var ks = Object.keys(a[i]).filter(function (k) { return /^sb-.*-auth-token$/.test(k); }); if (ks.length) { var j = JSON.parse(a[i].getItem(ks[0]) || 'null'); if (j && j.access_token) return j.access_token; if (j && j.currentSession && j.currentSession.access_token) return j.currentSession.access_token; } } } catch (e) {} return ''; }
  function hdrs(t) { return { apikey: K, Authorization: 'Bearer ' + (t || K), 'Content-Type': 'application/json' }; }
  function rest(path, t) { return fetch(U + '/rest/v1/' + path, { headers: hdrs(t) }).then(function (r) { return r.json(); }).catch(function () { return null; }); }
  function rpc(n, b, t) { return fetch(U + '/rest/v1/rpc/' + n, { method: 'POST', headers: hdrs(t), body: JSON.stringify(b || {}) }).then(function (r) { return r.json(); }).catch(function () { return null; }); }
  function insert(table, row) { return fetch(U + '/rest/v1/' + table, { method: 'POST', headers: Object.assign(hdrs(), { Prefer: 'return=minimal' }), body: JSON.stringify(row) }).then(function (r) { return r.ok; }).catch(function () { return false; }); }
  function toJpeg(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { res(b); }, 'image/jpeg', 0.72);
        } catch (e) { URL.revokeObjectURL(url); res(null); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }
  function upload(bucket, blob) {
    var id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '' + Math.random().toString(36).slice(2)) + '.jpg';
    return fetch(U + '/storage/v1/object/' + bucket + '/' + id, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'image/jpeg' }, body: blob })
      .then(function (r) { return r.ok ? id : null; }).catch(function () { return null; });
  }
  function signProof(path, t) {
    return fetch(U + '/storage/v1/object/sign/store-proofs/' + path, { method: 'POST', headers: hdrs(t), body: JSON.stringify({ expiresIn: 600 }) })
      .then(function (r) { return r.json(); }).then(function (j) { return j && j.signedURL ? U + '/storage/v1' + j.signedURL : null; }).catch(function () { return null; });
  }
  function pubImg(id) { return id ? (U + '/storage/v1/object/public/store-images/' + id) : ''; }
  function gameOf(k) { return GAMES.filter(function (g) { return g.k === k; })[0] || GAMES[0]; }
  function gicon(g, big) {
    if (g.logo) return '<img src="' + g.logo + '" alt="' + g.t + '" style="height:' + (big ? '46px' : '30px') + ';vertical-align:middle;background:#fff;border-radius:8px;padding:3px" onerror="this.outerHTML=\'' + g.i + '\'">';
    return '<span style="font-size:' + (big ? '2rem' : '1.5rem') + '">' + g.i + '</span>';
  }
  function waLink(wa, text) { return 'https://wa.me/' + wa + '?text=' + encodeURIComponent(text); }
  function fmtDate(iso) { try { return new Date(iso).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }

  var css = document.createElement('style');
  css.textContent = [
    '#st-page{position:fixed;inset:0;z-index:9000;background:#0b2e63;overflow-y:auto;font-family:Alexandria,Tahoma,sans-serif;color:#fff;direction:rtl;padding:14px 14px 110px;display:none}',
    '#st-page.on{display:block}',
    '.st-wrap{max-width:520px;margin:0 auto}',
    '.st-h1{margin:6px 0 10px;font-size:1.3rem;color:#f0c24a;font-weight:800;text-align:center}',
    '.st-tabs{display:flex;background:#16407f;border:1px solid #f0c24a55;border-radius:999px;padding:4px;margin-bottom:14px}',
    '.st-tabs button{flex:1;background:none;border:0;color:#b9cdee;font:inherit;font-weight:800;padding:10px;border-radius:999px;cursor:pointer;font-size:.9rem}',
    '.st-tabs button.on{background:#f0c24a;color:#0b2e63}',
    '.st-sub2{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}',
    '.st-sub2 button{flex:1;background:#16407f;border:1px solid #ffffff1c;color:#b9cdee;font:inherit;font-weight:700;padding:8px;border-radius:12px;cursor:pointer;font-size:.85rem;min-width:80px}',
    '.st-sub2 button.on{background:#f0c24a;color:#0b2e63;border-color:#f0c24a}',
    '.st-search{display:flex;align-items:center;gap:8px;background:#16407f;border:1px solid #ffffff1c;border-radius:12px;padding:4px 10px;margin-bottom:12px}',
    '.st-search input{flex:1;background:none;border:0;outline:0;color:#fff;font:inherit;font-size:.9rem;padding:8px 2px}',
    '.st-search input::placeholder{color:#7d93c4}',
    '.st-games{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 12px;margin-bottom:2px;scrollbar-width:none}',
    '.st-games::-webkit-scrollbar{display:none}',
    '.st-gchip{flex:0 0 auto;width:86px;background:#16407f;border:1.5px solid #ffffff1c;border-radius:16px;padding:10px 6px;text-align:center;color:#fff;font:inherit;cursor:pointer}',
    '.st-gchip .gn{display:block;font-size:.78rem;font-weight:700;margin-top:6px;color:#b9cdee}',
    '.st-gchip.on{border-color:#f0c24a;box-shadow:0 0 0 2px #f0c24a33 inset}',
    '.st-gchip.on .gn{color:#f0c24a}',
    '.st-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}',
    '.st-item{background:#16407f;border:1px solid #f0c24a44;border-radius:16px;padding:12px;text-align:center;cursor:pointer}',
    '.st-item img.limg{width:100%;height:110px;object-fit:cover;border-radius:10px;margin-bottom:8px;background:#0b2e63}',
    '.st-item b{display:block;font-size:.9rem;margin-bottom:2px}',
    '.st-item .pr{color:#f0c24a;font-weight:800;font-size:.9rem;display:block;margin-top:4px}',
    '.st-empty{text-align:center;color:#b9cdee;padding:44px 0 30px}',
    '.st-empty .ic{width:88px;height:88px;border-radius:50%;background:#16407f;border:1.5px dashed #f0c24a66;display:flex;align-items:center;justify-content:center;font-size:2rem;margin:0 auto 14px}',
    '.st-empty h3{color:#fff;font-size:1rem;margin:0 0 6px}',
    '.st-empty p{font-size:.82rem;margin:0;line-height:1.9}',
    '.st-pay{background:#16407f;border:1px solid #ffffff22;border-radius:16px;padding:12px;text-align:center;margin-bottom:14px}',
    '.st-pay h4{margin:0 0 8px;font-size:.85rem;color:#b9cdee;font-weight:700}',
    '.st-badges{display:flex;gap:10px;justify-content:center}',
    '.st-badge{border-radius:10px;padding:8px 14px;font-weight:800;font-size:.85rem;color:#fff}',
    '.st-note{color:#b9cdee;font-size:.78rem;text-align:center;margin:0 0 16px;line-height:1.9}',
    '.st-card2{background:#16407f;border:1px solid #f0c24a44;border-radius:16px;padding:14px;margin-bottom:12px;text-align:right}',
    '.st-card2 h4{margin:0 0 10px;font-size:1rem;color:#f0c24a}',
    '.st-lbl{display:block;font-size:.78rem;color:#b9cdee;font-weight:700;margin:10px 0 4px}',
    '.st-in{width:100%;box-sizing:border-box;background:#0b2e63;border:1px solid #ffffff2a;border-radius:10px;color:#fff;font:inherit;font-size:.9rem;padding:10px;outline:0}',
    '.st-in:focus{border-color:#f0c24a}',
    'select.st-in{appearance:auto}',
    'textarea.st-in{min-height:70px;resize:vertical}',
    '.st-btn{width:100%;background:#f0c24a;color:#0b2e63;border:0;border-radius:12px;padding:12px;font:inherit;font-weight:900;font-size:.95rem;cursor:pointer;margin-top:14px}',
    '.st-btn:disabled{opacity:.55}',
    '.st-btn2{background:#0b2e63;border:1px solid #f0c24a;color:#f0c24a;border-radius:10px;padding:7px 12px;font:inherit;font-weight:800;font-size:.78rem;cursor:pointer}',
    '.st-btn2.gr{border-color:#4ade80;color:#4ade80}',
    '.st-btn2.rd{border-color:#f87171;color:#f87171}',
    '.st-btn2.gy{border-color:#7d93c4;color:#b9cdee}',
    '.st-rowbtns{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}',
    '.st-phone{display:flex;gap:6px;direction:ltr}',
    '.st-phone select{flex:0 0 44%!important;width:44%!important}',
    '.st-phone>button{flex:0 0 44%!important;width:44%!important;min-width:0!important}',
    '.st-phone input{flex:1 1 0!important;width:auto!important;min-width:0!important}',
    '.st-pick{display:flex;gap:8px}',
    '.st-pick button{flex:1;background:#0b2e63;border:1.5px solid #ffffff2a;border-radius:10px;color:#b9cdee;font:inherit;font-weight:800;padding:9px;cursor:pointer;font-size:.82rem}',
    '.st-pick button.on{border-color:#f0c24a;color:#f0c24a}',
    '.st-file{display:block;background:#0b2e63;border:1.5px dashed #f0c24a66;border-radius:10px;padding:12px;text-align:center;color:#b9cdee;font-size:.82rem;cursor:pointer}',
    '.st-file input{display:none}',
    '.st-msg{font-size:.8rem;margin-top:8px;min-height:1em;text-align:center}',
    '.st-fab{position:fixed;bottom:96px;left:calc(50% - min(240px,46%) + 12px);z-index:9501;width:52px;height:52px;border-radius:50%;background:#f0c24a;color:#0b2e63;border:4px solid #0b2e63;font-size:1.6rem;font-weight:900;cursor:pointer;box-shadow:0 6px 18px #0008;display:flex;align-items:center;justify-content:center}',
    '.st-back{background:none;border:0;color:#f0c24a;font:inherit;font-weight:800;font-size:.85rem;cursor:pointer;margin-bottom:10px}',
    '.st-tag{display:inline-block;font-size:.68rem;font-weight:800;border-radius:999px;padding:3px 9px;margin-inline-start:6px}',
    '.st-tag.p{background:#f59e0b33;color:#fbbf24}.st-tag.a{background:#22c55e33;color:#4ade80}.st-tag.h{background:#7d93c433;color:#b9cdee}.st-tag.s{background:#3b82f633;color:#93c5fd}.st-tag.n{background:#f8717133;color:#f87171}',
    '.st-kv{font-size:.82rem;color:#b9cdee;line-height:2}',
    '.st-kv b{color:#fff}',
    '.st-steps{background:#0b2e63;border-radius:12px;padding:12px 14px;font-size:.82rem;color:#b9cdee;line-height:2;margin:10px 0}',
    '.st-steps b{color:#f0c24a}',
    '.st-dcard{background:#16407f;border:1px solid #f0c24a55;border-radius:20px;overflow:hidden;margin-bottom:14px}',
    '.st-dbanner{position:relative;background:linear-gradient(135deg,#0a2450,#123a7a 55%,#0a2450);padding:26px 16px 20px;text-align:center;overflow:hidden}',
    '.st-dbanner:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 80% 15%,#f0c24a33,transparent 45%),radial-gradient(circle at 15% 85%,#f0c24a22,transparent 40%)}',
    '.st-dbanner.hasimg{padding:0;height:170px}',
    '.st-dbanner.hasimg img{width:100%;height:100%;object-fit:cover}',
    '.st-dlive{position:absolute;top:10px;right:10px;background:#e63946;color:#fff;font-size:.7rem;font-weight:800;border-radius:999px;padding:4px 10px;z-index:2}',
    '.st-dlive:before{content:"●";margin-left:4px;animation:stblink 1.2s infinite}',
    '.st-dlive.off{background:#4b5f85}',
    '.st-dlive.off:before{content:"■";animation:none}',
    '@keyframes stblink{50%{opacity:.25}}',
    '.st-dtitle{position:relative;font-size:1.4rem;font-weight:900;color:#f0c24a;text-shadow:0 2px 12px #000a;margin:0 0 4px}',
    '.st-dgame{position:relative;color:#fff;font-size:.85rem;font-weight:700;margin:0 0 8px}',
    '.st-dcoins{position:relative;font-size:2.1rem;font-weight:900;color:#fff;text-shadow:0 2px 10px #0009;margin:0}',
    '.st-dcoins small{display:block;font-size:.8rem;color:#f0c24a;font-weight:800}',
    '.st-dbody{padding:14px}',
    '.st-dprize{display:flex;align-items:center;justify-content:space-between;background:#f0c24a1a;border:1px solid #f0c24a44;border-radius:12px;padding:10px 14px;margin-bottom:12px}',
    '.st-dprize .lbl{color:#b9cdee;font-size:.8rem;font-weight:700}',
    '.st-dprize .val{color:#f0c24a;font-weight:900;font-size:1rem;text-align:left}',
    '.st-dcd{margin-bottom:12px}',
    '.st-dcd .lbl{color:#b9cdee;font-size:.8rem;font-weight:700;margin-bottom:8px;display:flex;align-items:center;gap:6px}',
    '.st-cdcells{display:flex;gap:8px;direction:ltr;justify-content:flex-end}',
    '.st-cdc{background:#0b2e63;border:1px solid #ffffff22;border-radius:10px;padding:7px 12px;font-weight:900;font-size:1rem;color:#fff;text-align:center;min-width:52px}',
    '.st-cdc small{display:block;font-size:.62rem;color:#b9cdee;font-weight:700;margin-top:2px}',
    '.st-seats{margin-bottom:14px}',
    '.st-seats .row{display:flex;justify-content:space-between;align-items:center;font-size:.8rem;color:#b9cdee;font-weight:700;margin-bottom:8px}',
    '.st-seats .row b{color:#fff}',
    '.st-dashes{display:flex;gap:4px;direction:ltr}',
    '.st-dashes i{flex:1;height:8px;border-radius:4px;background:#ffffff1a}',
    '.st-dashes i.f{background:#f0c24a}',
    '.st-djoin{width:100%;background:#f0c24a;color:#0b2e63;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:900;font-size:1rem;cursor:pointer}',
    '.st-djoin:disabled{background:#4b5f85;color:#cbd5e1;cursor:default}',
    '.st-toast{position:fixed;bottom:120px;left:50%;transform:translateX(-50%);background:#f0c24a;color:#0b2e63;font-weight:800;font-size:.85rem;border-radius:999px;padding:10px 20px;z-index:9999;opacity:0;transition:opacity .25s;pointer-events:none}',
    '.st-toast.on{opacity:1}',
    '.st-bbar{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:min(480px,92%);background:#16407f;border:1px solid #f0c24a55;border-radius:22px;display:flex;align-items:flex-end;justify-content:space-around;padding:8px 8px 10px;z-index:9500;box-shadow:0 8px 30px #0009}',
    '.st-bb{background:none;border:0;color:#b9cdee;font:inherit;font-size:.68rem;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:2px 10px}',
    '.st-bb .ic{font-size:1.25rem}',
    '.st-bb.on{color:#f0c24a}',
    '.st-bbcw{display:flex;flex-direction:column;align-items:center;margin-top:-28px}',
    '.st-bbc{width:56px;height:56px;border-radius:50%;background:#f0c24a;border:4px solid #0b2e63;color:#0b2e63;font:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:1.45rem;box-shadow:0 6px 18px #0008}',
    '.st-bbcw .lb{font-size:.66rem;font-weight:900;color:#b9cdee;margin-top:3px;line-height:1}',
    '.st-bbcw.on .lb{color:#f0c24a}',
    '.st-guides{display:block;text-align:center;background:transparent;border:1.5px solid #f0c24a;color:#f0c24a;border-radius:12px;padding:11px;font:inherit;font-weight:800;text-decoration:none;font-size:.95rem}',
    '.st-fab{width:auto!important;height:auto!important;border-radius:999px!important;padding:12px 18px!important;font-size:.95rem!important;gap:8px;white-space:nowrap}',
    '.st-fab b{font-size:1.5rem;line-height:1}',
    '.st-sellbox{background:linear-gradient(135deg,#16407f,#0f3470);border:2px solid #f0c24a;border-radius:18px;padding:16px;margin-bottom:14px;text-align:center}',
    '.st-sellbox h3{color:#f0c24a;font-size:1.05rem;margin:0 0 4px}',
    '.st-sellbox p{color:#b9cdee;font-size:.82rem;margin:0 0 12px}',
    '.st-sellsteps{display:flex;gap:8px;margin-bottom:12px}',
    '.st-sellsteps div{flex:1;background:#0b2e63;border-radius:12px;padding:8px 4px;font-size:.72rem;color:#fff;font-weight:700}',
    '.st-sellsteps div span{display:block;font-size:1.3rem;margin-bottom:2px}',
    '.st-sellbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#f0c24a;color:#0b2e63;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:900;font-size:1.05rem;cursor:pointer;box-shadow:0 4px 14px #0006}',
    '.st-sellbtn b{width:30px;height:30px;border-radius:50%;background:#0b2e63;color:#f0c24a;display:inline-flex;align-items:center;justify-content:center;font-size:1.4rem;line-height:1}'
  ].join('');
  document.head.appendChild(css);

  /* ============ الحالة والبيانات ============ */
  var st = {
    game: 'ef', tab: 'shop', shopTab: 'browse', drawTab: 'open', q: '',
    view: 'list',            // list | detail | sell
    listings: null, contests: null, seats: {}, mine: null, winners: {},
    org: 0, orgTab: 'listings', orgListings: null, orgReqs: null, orgEntries: {},
    detail: null, sell: { game: 'ef', payout: 'vf', cc: '20', file: null, busy: 0 },
    buyFile: null, buyBusy: 0
  };
  var page = document.createElement('div'); page.id = 'st-page';
  var toast = document.createElement('div'); toast.className = 'st-toast';
  document.body.appendChild(toast);
  function showToast(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toast.__t); toast.__t = setTimeout(function () { toast.classList.remove('on'); }, 2400); }

  function loadListings() {
    return rest('store_listings_public?select=*&order=created_at.desc').then(function (r) {
      if (r && r.length !== undefined) st.listings = r;
    });
  }
  function loadContests() {
    return rest('giveaway_contests?select=*&order=created_at.desc').then(function (r) {
      if (r && r.length !== undefined) st.contests = r;
      return rest('giveaway_seats?select=*').then(function (s) {
        st.seats = {};
        if (s && s.length !== undefined) s.forEach(function (x) { st.seats[x.contest_id] = x.seats_taken; });
        return rest('giveaway_winners_public?select=*&order=place.asc').then(function (w) {
          st.winners = {};
          if (w && w.length !== undefined) w.forEach(function (x) { (st.winners[x.contest_id] = st.winners[x.contest_id] || []).push(x); });
        });
      });
    });
  }
  function loadMine() {
    var t = tok(); if (!t) { st.mine = []; return Promise.resolve(); }
    return rpc('my_player_id', {}, t).then(function (pid) {
      if (!pid) { st.mine = []; return; }
      return rpc('my_giveaways', { p_player: pid }, t).then(function (r) { st.mine = (r && r.length !== undefined) ? r : []; });
    });
  }
  function orgLoad() {
    var t = tok(); if (!t) return Promise.resolve();
    return Promise.all([
      rpc('org_listings', {}, t).then(function (r) { if (r && r.length !== undefined) st.orgListings = r; }),
      rpc('org_buy_requests', {}, t).then(function (r) { if (r && r.length !== undefined) st.orgReqs = r; })
    ]);
  }
  function checkOrg() {
    var t = tok(); if (!t) { st.org = 0; return; }
    rpc('org_check', {}, t).then(function (r) { st.org = (r === true) ? 1 : 0; if (page.classList.contains('on')) render(); });
  }

  function cdParts(endsAt) {
    var ms = Math.max(0, new Date(endsAt).getTime() - Date.now());
    var d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
    return [[s, 'ث'], [m, 'د'], [h, 'س'], [d, 'يوم']];
  }
  function seatsBar(taken, total) {
    var segs = 14, filled = total ? Math.round(taken / total * segs) : 0, out = '';
    for (var i = 0; i < segs; i++) out += '<i class="' + (i < filled ? 'f' : '') + '"></i>';
    return out;
  }

  /* ============ عرض الحسابات ============ */
  function sellBox() {
    return '<div class="st-sellbox"><h3>💰 عندك حساب عايز تبيعه؟</h3><p>سهلة: 3 خطوات وخلاص، ومن غير ما تتعامل مع حد.</p>' +
      '<div class="st-sellsteps"><div><span>📝</span>1. اكتب بيانات حسابك والسعر</div><div><span>📷</span>2. ضيف صورة</div><div><span>✅</span>3. الإدارة تراجعه وتبيعه</div></div>' +
      '<button type="button" class="st-sellbtn" data-act="sell"><b>+</b> ابعت حسابك لو عايز تبيع</button></div>';
  }
  function renderBrowse() {
    var q = st.q.trim(), body = sellBox();
    body += '<div class="st-search">' +
      '<input type="text" id="st-q" placeholder="ابحث باسم الحساب" value="' + esc(q) + '">' +
      '<span style="color:#7d93c4">🔍</span></div>';
    body += '<div class="st-games">' + GAMES.map(function (g) {
      return '<button type="button" class="st-gchip' + (g.k === st.game ? ' on' : '') + '" data-g="' + g.k + '">' + gicon(g) + '<span class="gn">' + g.t + '</span></button>';
    }).join('') + '</div>';
    if (st.listings === null) { body += '<div class="st-empty"><p>جاري التحميل…</p></div>'; return body; }
    var items = st.listings.filter(function (l) { return l.game === st.game && (!q || (l.title || '').indexOf(q) >= 0); });
    if (items.length) {
      body += '<div class="st-grid">' + items.map(function (l) {
        return '<div class="st-item" data-lid="' + l.id + '">' +
          (l.image_url ? '<img class="limg" src="' + pubImg(l.image_url) + '" alt="" loading="lazy">' : '') +
          '<b>' + esc(l.title) + '</b><span class="pr">💰 ' + esc(l.price) + '</span></div>';
      }).join('') + '</div>';
    } else {
      body += '<div class="st-empty"><div class="ic">🛍️</div><h3>لا توجد حسابات ' + gameOf(st.game).t + ' معروضة دلوقتي</h3><p>الحسابات المعتمدة هتظهر هنا.<br>عندك حساب ' + gameOf(st.game).t + '؟ دوس على الزرار الأصفر فوق: <b>ابعت حسابك لو عايز تبيع</b>.</p></div>';
    }
    body += '<div class="st-pay"><h4>طرق الدفع</h4><div class="st-badges">' +
      '<span class="st-badge" style="background:#fff;padding:6px 14px;display:inline-flex;align-items:center"><img src="vf-cash-logo.jpg" alt="فودافون كاش" style="height:42px"></span><span class="st-badge" style="background:#fff;padding:6px 14px;display:inline-flex;align-items:center"><img src="instapay-logo.jpg" alt="انستاباي InstaPay" style="height:30px"></span>' +
      '</div></div>' +
      '<p class="st-note">البيع والشراء بيتم عن طريق أدمن وسيط من إدارة البطولة بس — مفيش تعامل مباشر مع البائع أبدًا. ⚡</p>' +
      '<a class="st-guides" href="#guides">📚 شروحات البطولة</a>';
    return body;
  }

  function renderDetail() {
    var l = st.detail; if (!l) return '';
    var g = gameOf(l.game);
    var wa = l.intermediary_wa || ORG_WA;
    var msg = 'أهلًا، عايز أشتري حساب من متجر eFootball Champions: ' + l.title + ' — السعر: ' + l.price;
    return '<button type="button" class="st-back" data-act="back">‹ رجوع للمتجر</button>' +
      '<div class="st-card2">' +
      (l.image_url ? '<img src="' + pubImg(l.image_url) + '" alt="" style="width:100%;border-radius:12px;margin-bottom:10px;max-height:280px;object-fit:cover">' : '') +
      '<h4>' + gicon(g) + ' ' + esc(l.title) + '</h4>' +
      '<div class="st-kv">🎮 اللعبة: <b>' + g.t + '</b><br>💰 السعر: <b style="color:#f0c24a">' + esc(l.price) + '</b></div>' +
      (l.details ? '<p style="font-size:.88rem;color:#e6edff;line-height:1.9;white-space:pre-wrap">' + esc(l.details) + '</p>' : '') +
      '</div>' +
      '<div class="st-card2"><h4>💳 خطوات الشراء</h4>' +
      '<div class="st-steps">1️⃣ كلم <b>الأدمن الوسيط</b> على واتساب من الزرار تحت.<br>2️⃣ حوّل المبلغ <b>فودافون كاش أو انستاباي</b> على الرقم اللي الأدمن هيدهولك.<br>3️⃣ ارفع <b>صورة التحويل</b> هنا وابعت طلبك.<br>4️⃣ الأدمن يراجع ويسلّمك الحساب. 🤝</div>' +
      '<a class="st-btn" style="display:block;text-decoration:none;text-align:center" href="' + waLink(wa, msg) + '" target="_blank" rel="noopener">🟢 كلم الأدمن الوسيط</a>' +
      '<div style="height:10px"></div>' +
      '<label class="st-file">📎 ارفع صورة إثبات التحويل<input type="file" id="st-proof" accept="image/*"></label>' +
      '<span class="st-lbl">اسمك</span><input class="st-in" id="st-bname" placeholder="اسمك">' +
      '<span class="st-lbl">رقم واتسابك (بالكود الدولي)</span><input class="st-in" id="st-bwa" inputmode="numeric" placeholder="مثال: 2010XXXXXXXX">' +
      '<span class="st-lbl">ملاحظة (اختياري)</span><input class="st-in" id="st-bnote" placeholder="أي تفاصيل إضافية">' +
      '<button type="button" class="st-btn" id="st-buy-send">📨 ابعت طلب الشراء</button>' +
      '<p class="st-msg" id="st-buy-msg"></p></div>';
  }

  function renderSell() {
    var s = st.sell, body = '';
    body += '<button type="button" class="st-back" data-act="back">‹ رجوع للمتجر</button>' +
      '<div class="st-card2"><h4>➕ ابعت حسابك للبيع</h4>' +
      '<p class="st-note" style="text-align:right;margin:0 0 8px">املا الخانات دي وخلاص. اللي عليه ⭐ لازم، والباقي اختياري.</p>' +
      '<span class="st-lbl">اللعبة</span><div class="st-pick" id="st-sgame">' + GAMES.map(function (g) {
        return '<button type="button" data-sg="' + g.k + '" class="' + (s.game === g.k ? 'on' : '') + '">' + g.t + '</button>';
      }).join('') + '</div>' +
      '<span class="st-lbl">⭐ عنوان الإعلان</span><input class="st-in" id="st-stitle" placeholder="مثال: حساب فري فاير لفل 65 سكنات نادرة">' +
      '<span class="st-lbl">تفاصيل الحساب</span><textarea class="st-in" id="st-sdet" placeholder="اللفل، السكنات، الأيقونز، أي تفاصيل تهم المشتري"></textarea>' +
      '<span class="st-lbl">⭐ السعر</span><input class="st-in" id="st-sprice" placeholder="مثال: 500 جنيه">' +
      '<span class="st-lbl">⭐ رقم واتسابك (للإدارة بس — مش بيظهر للمشترين) 🔒</span>' +
      '<div class="st-phone"><select class="st-in" id="st-scc">' + CCODES.map(function (c) {
        return '<option value="' + c[0] + '"' + (s.cc === c[0] ? ' selected' : '') + '>' + c[1] + '</option>';
      }).join('') + '</select><input class="st-in" id="st-sphone" inputmode="numeric" placeholder="1XXXXXXXXX"></div>' +
      '<span class="st-lbl">⭐ صورة للحساب (إجبارية)</span>' +
      '<label class="st-file">📷 ' + (s.file ? esc(s.file.name) : 'اختار صورة للحساب') + '<input type="file" id="st-simg" accept="image/*"></label>' +
      '<span class="st-lbl">هتستلم فلوسك إزاي؟</span><div class="st-pick" id="st-spayout">' +
      '<button type="button" data-sp="vf" class="' + (s.payout === 'vf' ? 'on' : '') + '">فودافون كاش</button>' +
      '<button type="button" data-sp="instapay" class="' + (s.payout === 'instapay' ? 'on' : '') + '">انستاباي</button></div>' +
      '<button type="button" class="st-btn" id="st-sell-send"' + (s.busy ? ' disabled' : '') + '>' + (s.busy ? 'جاري الإرسال…' : '📤 ابعت إعلانك للمراجعة') + '</button>' +
      '<p class="st-msg" id="st-sell-msg"></p>' +
      '<p class="st-note" style="text-align:right">الإعلان بيتراجع من الإدارة الأول، وبعد الاعتماد بيظهر في المتجر. البيع بيتم عن طريق أدمن وسيط — رقمك مش بيظهر لأي حد.</p></div>';
    return body;
  }

  function renderShop() {
    if (st.view === 'detail') return renderDetail();
    if (st.view === 'sell') return renderSell();
    if (st.shopTab === 'browse') return renderBrowse();
    if (st.shopTab === 'mine') return sellBox() + '<div class="st-empty"><div class="ic">📦</div><h3>حساباتك المعروضة</h3><p>أول ما تبعت حسابك، الإدارة بتراجعه وتتواصل معاك على واتساب. لما يتعتمد هتلاقيه في صفحة التصفح.</p></div>';
    var lbl = 'مشترياتك';
    return '<div class="st-empty"><div class="ic">📦</div><h3>لا يوجد شيء هنا بعد</h3><p>' + lbl + ' هتظهر في الصفحة دي بعد ما الإدارة تعتمدها.</p></div>';
  }

  /* ============ عرض السحب ============ */
  function contestCard(c, opts) {
    opts = opts || {};
    var ended = c.status === 'ended';
    var taken = st.seats[c.id] || 0;
    var gname = c.game ? (gameOf(c.game).t) : '';
    var banner;
    if (c.image_url) {
      banner = '<div class="st-dbanner hasimg"><span class="st-dlive' + (ended ? ' off' : '') + '">' + (ended ? 'منتهية' : 'مباشر') + '</span><img src="' + pubImg(c.image_url) + '" alt=""></div>';
    } else {
      banner = '<div class="st-dbanner"><span class="st-dlive' + (ended ? ' off' : '') + '">' + (ended ? 'منتهية' : 'مباشر') + '</span>' +
        '<p class="st-dtitle">🏆 ' + esc(c.title) + '</p>' +
        (gname ? '<p class="st-dgame">🎮 ' + esc(gname) + '</p>' : '') +
        '<p class="st-dcoins">' + (c.is_coins ? '🪙 ' : '🎁 ') + esc(c.prize_text) + '<small>' + esc(c.title) + '</small></p></div>';
    }
    var body = '<div class="st-dbody">';
    if (c.image_url) body += '<div class="st-dprize"><span class="lbl">الجائزة</span><span class="val">🏆 ' + esc(c.prize_text) + '</span></div>';
    if (c.ends_at && !ended) {
      body += '<div class="st-dcd"><div class="lbl">⏱️ تنتهي خلال</div><div class="st-cdcells" data-cd="' + c.ends_at + '">' +
        cdParts(c.ends_at).map(function (p) { return '<div class="st-cdc">' + String(p[0]).padStart(2, '0') + '<small>' + p[1] + '</small></div>'; }).join('') + '</div></div>';
    }
    body += '<div class="st-seats"><div class="row"><span>👥 المقاعد</span><b>' + taken + ' / ' + c.seats_total + '</b></div>' +
      '<div class="st-dashes">' + seatsBar(taken, c.seats_total) + '</div></div>';
    var ws = st.winners[c.id];
    if (ended && ws && ws.length) {
      body += '<div class="st-steps" style="margin-top:10px;border-color:#f0c24a"><b style="color:#f0c24a">🏅 الفائزون (' + ws.length + ')</b><br>' +
        ws.map(function (w) { return w.place + '. <b>' + esc(w.player_name || ('لاعب #' + w.player_id)) + '</b>'; }).join('<br>') + '</div>';
    }
    if (opts.orgView && !ended) {
      body += '<div class="st-steps" style="margin-top:10px"><b>🎲 سحب الفائزين</b><br><span class="st-lbl">عدد الفائزين (1 أو أي عدد)</span>' +
        '<input class="st-in" type="number" min="1" value="1" id="st-dn-' + c.id + '">' +
        '<button type="button" class="st-btn" data-org-draw="' + c.id + '">🎲 اسحب الآن</button></div>';
    }
    if (opts.orgView) {
      body += '<div class="st-rowbtns">' +
        (!ended ? '<button type="button" class="st-btn2 gy" data-org-end="' + c.id + '">⏹️ إنهاء السحب</button>' : '') +
        '<button type="button" class="st-btn2" data-org-entries="' + c.id + '">👥 المشتركين (' + taken + ')</button></div>' +
        '<div id="st-ent-' + c.id + '"></div>';
    } else {
      var full = taken >= c.seats_total;
      body += '<button type="button" class="st-djoin" data-join="' + c.id + '"' + (ended || full ? ' disabled' : '') + '>' +
        (ended ? 'السحب منتهي' : (full ? 'اكتمل عدد المقاعد' : 'انضم الآن ≫')) + '</button>';
    }
    return '<div class="st-dcard">' + banner + body + '</div></div>';
  }

  function renderDraw() {
    if (st.contests === null) return '<div class="st-empty"><p>جاري التحميل…</p></div>';
    if (st.drawTab === 'mine') {
      if (st.mine === null) return '<div class="st-empty"><p>جاري التحميل…</p></div>';
      if (!st.mine.length) return '<div class="st-empty"><div class="ic">🏆</div><h3>لا توجد مسابقات مشترك بها</h3><p>لما تنضم لسحب، هتلاقيه هنا.</p></div>';
      return st.mine.map(function (c) { return contestCard(c); }).join('');
    }
    var live = st.contests.filter(function (c) { return c.status === 'live'; });
    var ended = st.contests.filter(function (c) { return c.status === 'ended'; });
    var out = '';
    if (!live.length && !ended.length) return '<div class="st-empty"><div class="ic">🏆</div><h3>لا توجد سحوبات حاليًا</h3><p>أول ما الإدارة تبدأ سحب جديد هيظهر هنا.</p></div>';
    out += live.map(function (c) { return contestCard(c); }).join('');
    if (ended.length) out += '<h4 style="color:#b9cdee;font-size:.85rem;margin:14px 0 10px;text-align:center">سحوبات منتهية</h4>' + ended.map(function (c) { return contestCard(c); }).join('');
    return out;
  }

  /* ============ لوحة المنظم ============ */
  function tagFor(s) { return { pending: '<span class="st-tag p">⏳ بيتراجع</span>', approved: '<span class="st-tag a">✅ معتمد</span>', hidden: '<span class="st-tag h">🙈 مخفي</span>', sold: '<span class="st-tag s">💰 اتباع</span>' }[s] || ''; }
  function adminOptions(cur) {
    return '<option value="">— بدون وسيط —</option>' + ADMINS.map(function (a) {
      if (!a.wa) return '<option value="" disabled>' + a.n + ' (رقمه مش متسجل)</option>';
      return '<option value="' + a.wa + '"' + (cur === a.wa ? ' selected' : '') + '>' + a.n + '</option>';
    }).join('');
  }
  function renderOrgListings() {
    if (st.orgListings === null) return '<div class="st-empty"><p>جاري التحميل…</p></div>';
    if (!st.orgListings.length) return '<div class="st-empty"><div class="ic">📭</div><h3>لا توجد إعلانات</h3><p>إعلانات البائعين هتظهر هنا للمراجعة.</p></div>';
    return st.orgListings.map(function (l) {
      return '<div class="st-card2">' +
        '<h4>' + esc(l.title) + ' ' + tagFor(l.status) + '</h4>' +
        (l.image_url ? '<img src="' + pubImg(l.image_url) + '" alt="" style="width:100%;max-height:180px;object-fit:cover;border-radius:10px;margin-bottom:8px">' : '') +
        '<div class="st-kv">🎮 ' + gameOf(l.game).t + ' · 💰 <b>' + esc(l.price) + '</b><br>' +
        '📱 البائع: <b style="direction:ltr;display:inline-block">' + esc(l.seller_wa) + '</b> <a href="' + waLink(l.seller_wa, 'أهلًا، معاك إدارة eFootball Champions بخصوص إعلانك: ' + l.title) + '" target="_blank" rel="noopener" style="color:#4ade80">واتساب 🟢</a><br>' +
        '🏦 الاستلام: <b>' + esc(PAYOUTS[l.payout] || '—') + '</b>' +
        (l.details ? '<br>📝 ' + esc(l.details) : '') + '<br>🕐 ' + fmtDate(l.created_at) + '</div>' +
        '<span class="st-lbl">الأدمن الوسيط</span><select class="st-in" data-intm="' + l.id + '">' + adminOptions(l.intermediary_wa) + '</select>' +
        '<div class="st-rowbtns">' +
        (l.status !== 'approved' ? '<button type="button" class="st-btn2 gr" data-org-st="approved" data-lid="' + l.id + '">✅ اعتماد</button>' : '') +
        (l.status !== 'hidden' ? '<button type="button" class="st-btn2 gy" data-org-st="hidden" data-lid="' + l.id + '">🙈 إخفاء</button>' : '') +
        (l.status !== 'sold' ? '<button type="button" class="st-btn2" data-org-st="sold" data-lid="' + l.id + '">💰 اتباع</button>' : '') +
        '<button type="button" class="st-btn2 rd" data-org-st="delete" data-lid="' + l.id + '">🗑️ حذف</button></div></div>';
    }).join('');
  }
  function renderOrgReqs() {
    if (st.orgReqs === null) return '<div class="st-empty"><p>جاري التحميل…</p></div>';
    if (!st.orgReqs.length) return '<div class="st-empty"><div class="ic">📭</div><h3>لا توجد طلبات شراء</h3><p>طلبات المشترين مع صور التحويل هتظهر هنا.</p></div>';
    return st.orgReqs.map(function (r) {
      var ltitle = (st.orgListings || []).filter(function (l) { return l.id === r.listing_id; })[0];
      return '<div class="st-card2"><h4>🛒 ' + esc(r.buyer_name) + ' ' + (r.status === 'new' ? '<span class="st-tag n">جديد</span>' : '') + '</h4>' +
        '<div class="st-kv">📱 <b style="direction:ltr;display:inline-block">' + esc(r.buyer_wa) + '</b> <a href="' + waLink(r.buyer_wa, 'أهلًا ' + r.buyer_name + '، معاك إدارة eFootball Champions بخصوص طلب الشراء') + '" target="_blank" rel="noopener" style="color:#4ade80">واتساب 🟢</a><br>' +
        (ltitle ? '🛍️ الإعلان: <b>' + esc(ltitle.title) + '</b><br>' : '') +
        (r.note ? '📝 ' + esc(r.note) + '<br>' : '') + '🕐 ' + fmtDate(r.created_at) + '</div>' +
        (r.proof_url ? '<button type="button" class="st-btn2" data-proof="' + esc(r.proof_url) + '">🧾 شوف إثبات التحويل</button>' : '<span class="st-kv">بدون صورة إثبات</span>') +
        '</div>';
    }).join('');
  }
  function renderOrgDraw() {
    var cs = st.contests || [];
    return '<div class="st-card2"><h4>➕ سحب جديد</h4>' +
      '<span class="st-lbl">عنوان السحب (السحب على إيه)</span><input class="st-in" id="st-gt" placeholder="مثال: مسابقة على 4500 كوينز">' +
      '<span class="st-lbl">اللعبة (اختياري)</span><select class="st-in" id="st-gg"><option value="">—</option>' + GAMES.map(function (g) { return '<option value="' + g.k + '">' + g.t + '</option>'; }).join('') + '</select>' +
      '<span class="st-lbl">الجائزة (نص حر)</span><input class="st-in" id="st-gp" placeholder="مثال: 4500 كوينز / شحن 100 جنيه / حساب">' +
      '<span class="st-lbl">عدد المقاعد</span><input class="st-in" id="st-gs" inputmode="numeric" placeholder="100" value="100">' +
      '<span class="st-lbl">تاريخ الانتهاء (اختياري)</span><input class="st-in" id="st-ge" type="datetime-local">' +
      '<span class="st-lbl">النوع</span><div class="st-pick" id="st-gc">' +
      '<button type="button" data-gc="1" class="on">🪙 كوينز (تصميم الكوينز)</button>' +
      '<button type="button" data-gc="0">🎁 جائزة تانية</button></div>' +
      '<span class="st-lbl">صورة للجائزة (اختياري — للجوائز غير الكوينز)</span>' +
      '<label class="st-file">📷 اختار صورة<input type="file" id="st-gimg" accept="image/*"></label>' +
      '<button type="button" class="st-btn" id="st-g-create">🚀 ابدأ السحب</button>' +
      '<p class="st-msg" id="st-g-msg"></p></div>' +
      '<h4 style="color:#f0c24a;font-size:.95rem;margin:14px 0 10px">السحوبات الحالية</h4>' +
      (cs.length ? cs.map(function (c) { return contestCard(c, { orgView: 1 }); }).join('') : '<div class="st-empty"><p>لا توجد سحوبات بعد.</p></div>');
  }
  function renderOrg() {
    return '<div class="st-sub2">' +
      '<button type="button" data-ot="listings" class="' + (st.orgTab === 'listings' ? 'on' : '') + '">🛍️ الإعلانات</button>' +
      '<button type="button" data-ot="reqs" class="' + (st.orgTab === 'reqs' ? 'on' : '') + '">🧾 طلبات الشراء</button>' +
      '<button type="button" data-ot="draw" class="' + (st.orgTab === 'draw' ? 'on' : '') + '">🏆 السحب</button></div>' +
      (st.orgTab === 'listings' ? renderOrgListings() : st.orgTab === 'reqs' ? renderOrgReqs() : renderOrgDraw());
  }

  /* ============ الهيكل الرئيسي ============ */
  function render() {
    var html = '<div class="st-wrap">' +
      '<h1 class="st-h1">🛍️ المتجر</h1>' +
      '<div class="st-tabs">' +
      '<button type="button" data-tab="shop" class="' + (st.tab === 'shop' ? 'on' : '') + '">👤 الحسابات</button>' +
      '<button type="button" data-tab="draw" class="' + (st.tab === 'draw' ? 'on' : '') + '">🏆 السحب</button>' +
      (st.org ? '<button type="button" data-tab="org" class="' + (st.tab === 'org' ? 'on' : '') + '">⚙️ المنظم</button>' : '') +
      '</div>';
    if (st.tab === 'shop') {
      if (st.view === 'list') {
        html += '<div class="st-sub2">' +
          '<button type="button" data-st2="browse" class="' + (st.shopTab === 'browse' ? 'on' : '') + '">تصفح</button>' +
          '<button type="button" data-st2="mine" class="' + (st.shopTab === 'mine' ? 'on' : '') + '">حساباتي</button>' +
          '<button type="button" data-st2="purch" class="' + (st.shopTab === 'purch' ? 'on' : '') + '">مشترياتي</button></div>';
      }
      html += renderShop();
    } else if (st.tab === 'draw') {
      html += '<div class="st-sub2">' +
        '<button type="button" data-dt2="open" class="' + (st.drawTab === 'open' ? 'on' : '') + '">المتاحة</button>' +
        '<button type="button" data-dt2="mine" class="' + (st.drawTab === 'mine' ? 'on' : '') + '">مسابقاتي</button></div>' + renderDraw();
    } else if (st.tab === 'org' && st.org) {
      html += renderOrg();
    }
    html += '</div>';
    var shopOn = st.tab === 'shop';
    html += '<div class="st-bbar">' +
      '<button type="button" class="st-bb" data-act="home"><span class="ic">🏠</span>الرئيسية</button>' +
      '<button type="button" class="st-bb' + (shopOn ? ' on' : '') + '" data-tab="shop"><span class="ic">🛍️</span>المتجر</button>' +
      '<div class="st-bbcw' + (st.tab === 'draw' ? ' on' : '') + '"><button type="button" class="st-bbc" data-tab="draw" title="السحب">🏆</button><span class="lb">السحب</span></div>' +
      '<button type="button" class="st-bb' + (shopOn && st.shopTab === 'mine' ? ' on' : '') + '" data-st2nav="mine"><span class="ic">👤</span>حساباتي</button>' +
      (st.org ? '<button type="button" class="st-bb' + (st.tab === 'org' ? ' on' : '') + '" data-tab="org"><span class="ic">⚙️</span>المنظم</button>' : '<button type="button" class="st-bb" data-st2nav="purch"><span class="ic">📦</span>مشترياتي</button>') +
      '</div>';
    if (shopOn && st.view === 'list' && st.shopTab === 'browse') html += '<button type="button" class="st-fab" data-act="sell" title="ابعت حسابك لو عايز تبيع"><b>+</b> ابعت حسابك للبيع</button>';
    page.innerHTML = html;
    wire();
  }

  function wire() {
    page.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { st.tab = b.getAttribute('data-tab'); st.view = 'list'; if (st.tab === 'org') orgLoad().then(render); if (st.tab === 'draw' && st.drawTab === 'mine') loadMine().then(render); render(); }; });
    page.querySelectorAll('[data-st2]').forEach(function (b) { b.onclick = function () { st.shopTab = b.getAttribute('data-st2'); render(); }; });
    page.querySelectorAll('[data-st2nav]').forEach(function (b) { b.onclick = function () { st.tab = 'shop'; st.view = 'list'; st.shopTab = b.getAttribute('data-st2nav'); render(); }; });
    page.querySelectorAll('[data-dt2]').forEach(function (b) { b.onclick = function () { st.drawTab = b.getAttribute('data-dt2'); if (st.drawTab === 'mine') { st.mine = null; loadMine().then(render); } render(); }; });
    page.querySelectorAll('[data-ot]').forEach(function (b) { b.onclick = function () { st.orgTab = b.getAttribute('data-ot'); render(); }; });
    page.querySelectorAll('.st-gchip').forEach(function (b) { b.onclick = function () { st.game = b.getAttribute('data-g'); render(); }; });
    page.querySelectorAll('[data-lid].st-item').forEach(function (el) { el.onclick = function () { var l = st.listings.filter(function (x) { return x.id === el.getAttribute('data-lid'); })[0]; if (l) { st.detail = l; st.view = 'detail'; st.buyFile = null; render(); page.scrollTop = 0; } }; });
    var si = page.querySelector('#st-q');
    if (si) si.oninput = function () { st.q = si.value; var pos = si.selectionStart; render(); var n2 = page.querySelector('#st-q'); if (n2) { n2.focus(); n2.setSelectionRange(pos, pos); } };
    page.querySelectorAll('[data-act="back"]').forEach(function (b) { b.onclick = function () { st.view = 'list'; render(); }; });
    page.querySelectorAll('[data-act="sell"]').forEach(function (fb) { fb.onclick = function () { st.view = 'sell'; st.sell = { game: st.game, payout: 'vf', cc: '20', file: null, busy: 0 }; render(); page.scrollTop = 0; window.scrollTo(0, 0); }; });
    var hb = page.querySelector('[data-act="home"]');
    if (hb) hb.onclick = function () { location.hash = ''; };
    /* نموذج البائع */
    page.querySelectorAll('#st-sgame [data-sg]').forEach(function (b) { b.onclick = function () { st.sell.game = b.getAttribute('data-sg'); render(); }; });
    page.querySelectorAll('#st-spayout [data-sp]').forEach(function (b) { b.onclick = function () { st.sell.payout = b.getAttribute('data-sp'); render(); }; });
    var simg = page.querySelector('#st-simg');
    if (simg) simg.onchange = function () { st.sell.file = simg.files[0] || null; render(); };
    var scc = page.querySelector('#st-scc');
    if (scc) scc.onchange = function () { st.sell.cc = scc.value; };
    var ssend = page.querySelector('#st-sell-send');
    if (ssend) ssend.onclick = submitSell;
    /* طلب الشراء */
    var pf = page.querySelector('#st-proof');
    if (pf) pf.onchange = function () { st.buyFile = pf.files[0] || null; if (st.buyFile) showToast('الصورة جاهزة ✅'); };
    var bs = page.querySelector('#st-buy-send');
    if (bs) bs.onclick = submitBuy;
    /* انضمام السحب */
    page.querySelectorAll('[data-join]').forEach(function (b) { b.onclick = function () { joinDraw(b.getAttribute('data-join'), b); }; });
    /* المنظم */
    page.querySelectorAll('[data-org-st]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-org-st'), lid = b.getAttribute('data-lid');
        if (act === 'delete' && !confirm('متأكد من حذف الإعلان نهائيًا؟')) return;
        var sel = page.querySelector('[data-intm="' + lid + '"]');
        var intm = sel ? sel.value : null;
        if (act === 'approved' && !intm) { if (!confirm('معتمدش وسيط للإعلان ده. اعتماد بدون وسيط؟')) return; }
        b.disabled = true;
        rpc('org_set_listing', { p_id: lid, p_status: act, p_intermediary: intm || null }, tok()).then(function () {
          orgLoad().then(function () { loadListings().then(render); });
        });
      };
    });
    page.querySelectorAll('[data-intm]').forEach(function (sel) {
      sel.onchange = function () {
        rpc('org_set_listing', { p_id: sel.getAttribute('data-intm'), p_status: 'keep', p_intermediary: sel.value || null }, tok()).then(function (r) {
          if (r === 'bad_status') { /* ignore */ }
          showToast('اتحفظ الوسيط ✅'); orgLoad();
        });
      };
    });
    page.querySelectorAll('[data-proof]').forEach(function (b) {
      b.onclick = function () {
        b.disabled = true; b.textContent = '⏳ جاري فتح الصورة…';
        signProof(b.getAttribute('data-proof'), tok()).then(function (url) {
          b.disabled = false; b.textContent = '🧾 شوف إثبات التحويل';
          if (url) window.open(url, '_blank'); else showToast('مقدرتش أفتح الصورة');
        });
      };
    });
    page.querySelectorAll('[data-org-end]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('إنهاء السحب ده؟')) return;
        rpc('org_end_giveaway', { p_id: b.getAttribute('data-org-end') }, tok()).then(function () { loadContests().then(render); });
      };
    });
    page.querySelectorAll('[data-org-draw]').forEach(function (b) {
      b.onclick = function () {
        var cid = b.getAttribute('data-org-draw');
        var n = parseInt((page.querySelector('#st-dn-' + cid) || {}).value, 10);
        if (!n || n < 1) { showToast('اكتب عدد صحيح'); return; }
        if (!confirm('سحب ' + n + ' فائز؟ السحب نهائي ولا يمكن تكراره وهينهي المسابقة.')) return;
        b.disabled = true; b.textContent = '⏳ جاري السحب…';
        rpc('org_draw_winners', { p_contest: cid, p_count: n }, tok()).then(function (r) {
          if (r && r.length !== undefined) { showToast('تم السحب 🎉'); loadContests().then(render); }
          else {
            b.disabled = false; b.textContent = '🎲 اسحب الآن';
            var m = (r && r.message) || '';
            showToast(m === 'not_enough' ? 'عدد المشتركين أقل من المطلوب' : m === 'already_drawn' ? 'السحب اتعمل قبل كده' : m === 'denied' ? 'مش مسجل كمنظم' : 'حصل خطأ — جرب تاني');
          }
        });
      };
    });
    page.querySelectorAll('[data-org-entries]').forEach(function (b) {
      b.onclick = function () {
        var cid = b.getAttribute('data-org-entries');
        rpc('org_entries', { p_contest: cid }, tok()).then(function (r) {
          var box = page.querySelector('#st-ent-' + cid); if (!box) return;
          if (!r || !r.length) { box.innerHTML = '<p class="st-kv">لا يوجد مشتركين بعد.</p>'; return; }
          box.innerHTML = '<div class="st-steps" style="margin-top:10px;max-height:220px;overflow-y:auto">' + r.map(function (e, i) {
            return (i + 1) + '. <b>' + esc(e.player_name || ('لاعب #' + e.player_id)) + '</b> — ' + fmtDate(e.joined_at);
          }).join('<br>') + '</div>';
        });
      };
    });
    page.querySelectorAll('#st-gc [data-gc]').forEach(function (b) {
      b.onclick = function () { page.querySelectorAll('#st-gc [data-gc]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
    });
    var gc = page.querySelector('#st-g-create');
    if (gc) gc.onclick = submitGiveaway;
  }

  /* ============ الإجراءات ============ */
  function validWa(cc, local) {
    var d = (local || '').replace(/\D/g, '');
    if (d.length < 6 || d.length > 12) return null;
    if (cc && d.charAt(0) === '0') d = d.slice(1);
    return (cc || '') + d;
  }
  function submitSell() {
    var s = st.sell; if (s.busy) return;
    var msgEl = page.querySelector('#st-sell-msg');
    function bad(m) { if (msgEl) { msgEl.style.color = '#f87171'; msgEl.textContent = m; } }
    var title = (page.querySelector('#st-stitle').value || '').trim();
    var details = (page.querySelector('#st-sdet').value || '').trim();
    var price = (page.querySelector('#st-sprice').value || '').trim();
    var ccEl = page.querySelector('#st-scc');
    var cc = ccEl.value;
    var local = page.querySelector('#st-sphone').value;
    if (!cc) { var m = /^\+?(\d{6,15})/.exec(local.replace(/\D/g, '')); if (!m) return bad('اختار كود الدولة أو اكتب الرقم بالكود الدولي'); }
    var wa = validWa(cc, local);
    if (!title) return bad('اكتب عنوان الإعلان');
    if (!price) return bad('اكتب السعر');
    if (!s.file) return bad('لازم ترفع صورة للحساب قبل ما تبعت الإعلان — اضغط على "اختار صورة للحساب"');
    if (!wa) return bad('رقم الواتساب مش صح — اكتبه بالأرقام بعد كود الدولة');
    if (wa.length < 8 || wa.length > 15) return bad('رقم الواتساب مش صح');
    s.busy = 1; ssend_safe('st-sell-send', 'جاري الإرسال…');
    var done = function (ok) {
      s.busy = 0;
      if (ok) { st.view = 'list'; st.shopTab = 'browse'; render(); showToast('إعلانك اتبعت للمراجعة ✅'); }
      else { ssend_safe('st-sell-send', '📤 ابعت إعلانك للمراجعة'); bad('حصل خطأ في الإرسال — جرب تاني'); }
    };
    (s.file ? toJpeg(s.file).then(function (b) { return b ? upload('store-images', b) : null; }) : Promise.resolve(null)).then(function (img) {
      insert('store_listings', { game: s.game, title: title, details: details || null, price: price, image_url: img, seller_wa: wa, payout: s.payout, status: 'pending' }).then(done);
    });
  }
  function ssend_safe(id, t) { var b = page.querySelector('#' + id); if (b) { b.textContent = t; b.disabled = (t.indexOf('جاري') === 0); } }
  function submitBuy() {
    if (st.buyBusy || !st.detail) return;
    var msgEl = page.querySelector('#st-buy-msg');
    function bad(m) { if (msgEl) { msgEl.style.color = '#f87171'; msgEl.textContent = m; } }
    var name = (page.querySelector('#st-bname').value || '').trim();
    var wa = (page.querySelector('#st-bwa').value || '').replace(/\D/g, '');
    var note = (page.querySelector('#st-bnote').value || '').trim();
    if (!name) return bad('اكتب اسمك');
    if (wa.length < 8 || wa.length > 15) return bad('رقم الواتساب مش صح — اكتبه بالكود الدولي (مثال: 2010XXXXXXXX)');
    if (!st.buyFile) return bad('ارفع صورة إثبات التحويل الأول');
    st.buyBusy = 1; ssend_safe('st-buy-send', 'جاري الإرسال…');
    toJpeg(st.buyFile).then(function (blob) {
      if (!blob) { st.buyBusy = 0; ssend_safe('st-buy-send', '📨 ابعت طلب الشراء'); return bad('مقدرتش أقرا الصورة — جرب صورة تانية'); }
      upload('store-proofs', blob).then(function (pid) {
        insert('store_buy_requests', { listing_id: st.detail.id, buyer_name: name, buyer_wa: wa, note: note || null, proof_url: pid, status: 'new' }).then(function (ok) {
          st.buyBusy = 0;
          if (ok) { st.view = 'list'; render(); showToast('طلبك اتبعت للإدارة ✅'); }
          else { ssend_safe('st-buy-send', '📨 ابعت طلب الشراء'); bad('حصل خطأ في الإرسال — جرب تاني'); }
        });
      });
    });
  }
  function joinDraw(cid, btn) {
    var t = tok();
    if (!t) { showToast('سجّل دخولك الأول عشان تنضم للسحب'); return; }
    btn.disabled = true;
    rpc('my_player_id', {}, t).then(function (pid) {
      if (!pid) { btn.disabled = false; showToast('اربط حسابك بلاعبك الأول من «حسابي»'); return; }
      rpc('join_giveaway', { p_contest: cid, p_player: pid }, t).then(function (r) {
        btn.disabled = false;
        var M = { ok: 'تمام! انت في السحب 🎉', already: 'انت مشترك في السحب ده فعلًا', full: 'المقاعد خلصت 😔', ended: 'السحب ده انتهى', not_found: 'السحب مش موجود' };
        showToast(M[r] || 'حصل خطأ — جرب تاني');
        if (r === 'ok' || r === 'already' || r === 'ended' || r === 'full') loadContests().then(render);
      });
    });
  }
  function submitGiveaway() {
    var t = tok(); if (!t) return;
    var msgEl = page.querySelector('#st-g-msg');
    function bad(m) { if (msgEl) { msgEl.style.color = '#f87171'; msgEl.textContent = m; } }
    var title = (page.querySelector('#st-gt').value || '').trim();
    var game = page.querySelector('#st-gg').value || null;
    var prize = (page.querySelector('#st-gp').value || '').trim();
    var seats = parseInt(page.querySelector('#st-gs').value, 10);
    var ends = page.querySelector('#st-ge').value;
    var isCoins = (page.querySelector('#st-gc .on') || {}).getAttribute ? page.querySelector('#st-gc .on').getAttribute('data-gc') === '1' : true;
    var f = page.querySelector('#st-gimg').files[0];
    if (!title) return bad('اكتب عنوان السحب');
    if (!prize) return bad('اكتب الجائزة');
    if (!seats || seats < 1) return bad('اكتب عدد المقاعد');
    ssend_safe('st-g-create', 'جاري الإنشاء…');
    (f ? toJpeg(f).then(function (b) { return b ? upload('store-images', b) : null; }) : Promise.resolve(null)).then(function (img) {
      rpc('org_upsert_giveaway', { p_title: title, p_game: game, p_prize: prize, p_is_coins: isCoins, p_image: img, p_seats: seats, p_ends_at: ends ? new Date(ends).toISOString() : null, p_status: 'live' }, t).then(function (r) {
        if (r === 'created') { showToast('السحب بدأ 🚀'); loadContests().then(render); }
        else { ssend_safe('st-g-create', '🚀 ابدأ السحب'); bad(r === 'denied' ? 'مش مسجل كمنظم' : 'حصل خطأ — جرب تاني'); }
      });
    });
  }

  /* ============ التهيئة ============ */
  function syncNav() {
    var a = document.querySelector('#nav a[href="#guides"]');
    if (a && !a.__store) {
      a.__store = 1;
      a.classList.add('st-navstore');
      a.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); location.hash = '#store'; }, true);
      var ic = a.querySelector('svg, img, i'); if (ic) ic.style.display = 'none';
      if (!a.querySelector('.st-navic')) {
        var s = document.createElement('span'); s.className = 'st-navic'; s.textContent = '🛍️'; s.style.fontSize = '1.15rem';
        a.insertBefore(s, a.firstChild);
      }
      [].slice.call(a.children).forEach(function (ch) { if (!ch.classList || (!ch.classList.contains('st-navic') && !ch.classList.contains('st-navlbl'))) ch.style.display = 'none'; });
      a.childNodes.forEach(function (n) { if (n.nodeType === 3) n.nodeValue = ''; });
      var t = a.querySelector('.st-navlbl'); if (!t) { t = document.createElement('span'); t.className = 'st-navlbl'; a.appendChild(t); }
      t.textContent = 'المتجر';
    }
  }
  function onHash() {
    var on = location.hash === '#store';
    page.classList.toggle('on', on);
    if (on) {
      render(); window.scrollTo(0, 0); page.scrollTop = 0;
      loadListings().then(function () { if (page.classList.contains('on')) render(); });
      loadContests().then(function () { if (page.classList.contains('on')) render(); });
      checkOrg();
    }
    document.querySelectorAll('#nav a').forEach(function (a) {
      if (a.classList.contains('st-navstore')) { a.classList.toggle('on', on); }
      else if (on) { a.classList.remove('on'); }
    });
  }
  document.body.appendChild(page);
  window.addEventListener('hashchange', onHash);
  /* عداد السحب بيتحدث كل ثانية */
  setInterval(function () {
    if (!page.classList.contains('on')) return;
    page.querySelectorAll('[data-cd]').forEach(function (el) {
      el.innerHTML = cdParts(el.getAttribute('data-cd')).map(function (p) {
        return '<div class="st-cdc">' + String(p[0]).padStart(2, '0') + '<small>' + p[1] + '</small></div>';
      }).join('');
    });
  }, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { syncNav(); onHash(); });
  else { syncNav(); onHash(); }
})();
