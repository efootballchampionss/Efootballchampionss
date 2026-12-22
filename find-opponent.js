/* find-opponent.js — «ابحث عن خصم» (نسخة تجريبية MVP، efc-test فقط)
   إضافي بالكامل: مفيش أي تعديل على كود قائم. بيضيف تاب «المزيد» فيه زرار «ابحث عن خصم».
   الباك-إند: جداول fo_* ودوال fo_* جديدة على نفس مشروع سوبابيس.
   مفيش نقاط ولا تأثير على الترتيب أو الإيلو. مفيش رسائل حرة بين اللاعبين. */
(function () {
  'use strict';
  if (window.__foDone) return; window.__foDone = 1;

  var U = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var K = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var POLL = 5000;

  /* ---------- helpers ---------- */
  function g(n) { try { return (0, eval)('typeof ' + n + '!=="undefined"?' + n + ':null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() {
    try { var sv = localStorage.getItem('as') || sessionStorage.getItem('as'); if (sv) { var sj = JSON.parse(sv); if (sj && sj.a) return sj.a; } } catch (e) {}
    try {
      var a = [localStorage, sessionStorage];
      for (var i = 0; i < 2; i++) {
        var ks = Object.keys(a[i]).filter(function (k) { return /^sb-.*-auth-token$/.test(k); });
        if (ks.length) {
          var j = JSON.parse(a[i].getItem(ks[0]) || 'null');
          if (j && j.access_token) return j.access_token;
          if (j && j.currentSession && j.currentSession.access_token) return j.currentSession.access_token;
        }
      }
    } catch (e) {}
    return '';
  }
  function hdrs(t) { return { apikey: K, Authorization: 'Bearer ' + (t || K), 'Content-Type': 'application/json' }; }
  function rpc(n, b) {
    return fetch(U + '/rest/v1/rpc/' + n, { method: 'POST', headers: hdrs(tok() || K), body: JSON.stringify(b || {}) })
      .then(function (r) { return r.json(); }).catch(function () { return { err: 'net' }; });
  }
  function rest(p) {
    return fetch(U + '/rest/v1/' + p, { headers: hdrs(tok() || K) })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }
  function mmss(s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function waLink(ph, name) {
    var d = String(ph || '').replace(/\D/g, '');
    if (!d) return '';
    var txt = 'أنا ' + (name || 'لاعب') + ' من أبطال إيفوتبول — جاهز للماتش؟';
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(txt);
  }

  /* ---------- state ---------- */
  var st = { data: null, kind: 'friendly', prof: null, busy: 0, msg: '', rep: 0, blk: 0, timer: null, poll: null };

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#foPage{display:none;position:fixed;top:0;left:0;right:0;bottom:72px;z-index:40;overflow:auto;background:var(--n,#0b2e63);padding:14px 14px 24px;color:var(--t,#e8f0fc);font-family:Alexandria,Tahoma,sans-serif}',
    '#foPage.on{display:block}',
    '#nav a.fo-navmore{display:flex!important;flex:1 1 0;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#b9cdee;text-decoration:none;font-weight:700;font-size:.8rem;padding:14px 2px}',
    '#foPage .foh{text-align:center;padding:22px 14px;border-radius:24px;background:radial-gradient(circle at 50% 0,#1556b8,#0b3274 55%,#06183d);border:2px solid #e9b93e;box-shadow:0 10px 30px #0006}',
    '#foPage .foh small{display:block;color:#e9b93e;font-weight:800;letter-spacing:2px;font-size:11px}',
    '#foPage .foh h2{margin:6px 0;font-size:24px;font-weight:900}',
    '#foPage .foh p{color:#cfe0ff;font-size:13px;margin:4px 0 0}',
    '#foPage .foc{margin-top:14px;padding:16px;border-radius:20px;background:rgba(255,255,255,.07);border:1px solid rgba(233,185,62,.45)}',
    '#foPage .foc h3{font-size:17px;margin:0 0 10px;color:#ffd86b}',
    '#foPage .fob{display:block;width:100%;margin-top:12px;padding:14px;border:0;border-radius:14px;background:linear-gradient(100deg,#fff3bd,#e9b93e 55%,#c28e22);color:#1a1200;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer}',
    '#foPage .fob[disabled]{opacity:.45}',
    '#foPage .fob.s{background:#12306a;color:#fff;border:1px solid #e9b93e}',
    '#foPage .fob.g{background:#1c7c4a;color:#fff}',
    '#foPage .fob.r{background:#7a1f1f;color:#fff}',
    '#foPage .fok{display:flex;gap:8px;margin-top:10px}',
    '#foPage .fok .fob{margin-top:0}',
    '#foPage .fog{display:flex;gap:8px;margin:6px 0 4px}',
    '#foPage .fog button{flex:1;padding:13px 8px;border-radius:14px;border:1px solid #e9b93e;background:#0a2250;color:#fff;font:inherit;font-weight:800;cursor:pointer}',
    '#foPage .fog button.on{background:linear-gradient(100deg,#fff3bd,#e9b93e);color:#1a1200}',
    '#foPage .fop{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:#0d2a5e;margin-top:10px}',
    '#foPage .fop .av{width:46px;height:46px;border-radius:50%;background:#12306a;border:2px solid #e9b93e;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;color:#ffd86b;flex:none}',
    '#foPage .fop b{display:block;font-size:16px}',
    '#foPage .fop span{display:block;font-size:12px;color:#cfe0ff}',
    '#foPage .fop em{margin-inline-start:auto;font-style:normal;background:#12306a;border:1px solid #e9b93e;border-radius:12px;padding:6px 10px;font-weight:900;color:#ffd86b;font-size:14px}',
    '#foPage .fon{margin-top:10px;padding:12px;border-radius:14px;background:rgba(233,185,62,.15);text-align:center;font-weight:700}',
    '#foPage .fon.bad{background:rgba(200,60,60,.18)}',
    '#foPage .fow{text-align:center;padding:18px 8px}',
    '#foPage .fow .sp{width:38px;height:38px;border-radius:50%;border:4px solid #e9b93e55;border-top-color:#e9b93e;margin:0 auto 12px;animation:fosp 1s linear infinite}',
    '@keyframes fosp{to{transform:rotate(360deg)}}',
    '#foPage .fot{font-size:26px;font-weight:900;color:#ffd86b;text-align:center;margin:8px 0}',
    '#foPage .fol{display:block;margin-top:12px;background:none;border:0;color:#9db8e6;font-size:12px;text-decoration:underline;cursor:pointer;width:100%;font-family:inherit}',
    '#foPage .fox{display:flex;gap:8px;margin-top:12px}',
    '#foPage .fox button{flex:1;padding:10px;border-radius:12px;border:1px solid #ffffff33;background:#0a2250;color:#cfe0ff;font:inherit;font-size:12px;cursor:pointer}',
    '#foPage .fop2{font-size:12px;color:#9db8e6;text-align:center;margin-top:8px}',
    '.fo-navic{font-size:1.15rem}',
    '#foPage .fst{display:flex;gap:10px;align-items:flex-start;background:#0d2a5e;border:1px solid #ffffff22;border-radius:14px;padding:11px 12px;margin:8px 0;font-size:13.5px;line-height:1.7}',
    '#foPage .fst b{flex:none;width:24px;height:24px;border-radius:50%;background:#e9b93e;color:#1a1200;display:flex;align-items:center;justify-content:center;font-size:13px}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- pages ---------- */
  var page = document.createElement('div');
  page.id = 'foPage';
  document.body.appendChild(page);

  function renderMore() {
    var h = '<div class="foh"><small>MORE</small><h2>⋯ المزيد</h2><p>أدوات زيادة في الموقع.</p></div>';
    h += '<div class="foc" style="cursor:pointer" onclick="location.hash=\'#findopp\'"><h3>⚔️ ابحث عن خصم</h3><p style="font-size:13px;color:#cfe0ff;margin:0">ماتش ودّي أو تحدي دلوقتي — الموقع يجيبلك خصم من مستواك.</p><button class="fob">افتح</button></div>';
    page.innerHTML = h;
  }

  function render() {
    var acc = g('ACC');
    var d = st.data || { state: 'idle' };
    var h = '';
    if (!acc) {
      h += '<div class="foh"><small>MATCH MAKING</small><h2>⚔️ ابحث عن خصم</h2><p>ماتش ودّي أو تحدي في أي وقت — من غير ما تلف على جروبات الواتساب.</p></div>';
      h += '<div class="foc"><h3>محتاج حساب</h3><p style="font-size:13px;color:#cfe0ff">سجّل دخولك الأول عشان تقدر تدخل الطابور.</p><button class="fob" onclick="FOT.login()">دخول / حساب جديد</button></div>';
      page.innerHTML = h; return;
    }
    if (st.msg) h += '<div class="fon' + (st.msgBad ? ' bad' : '') + '">' + esc(st.msg) + '</div>';
    if (d.state === 'idle') {
      h += '<div class="foh"><small>MATCH MAKING</small><h2>⚔️ ابحث عن خصم</h2><p>اختار نوع الماتش وانزل الطابور. بنوصلك بخصم من مستواك.</p></div>';
      h += '<div class="foc"><h3>نوع الماتش</h3>';
      h += '<div class="fog"><button class="' + (st.kind === 'friendly' ? 'on' : '') + '" onclick="FOT.kind(\'friendly\')">🤝 ودّي</button>';
      h += '<button class="' + (st.kind === 'challenge' ? 'on' : '') + '" onclick="FOT.kind(\'challenge\')">🔥 تحدي</button></div>';
      h += '<p class="fop2">مفيش نقاط ولا تأثير على الترتيب أو الإيلو. ودّي وتحدي بس.</p>';
      var cd = Math.max(d.qw || 0, d.mw || 0);
      if (cd > 0) h += '<button class="fob" disabled>استنى ' + mmss(cd) + ' وبعدين ابحث تاني</button>';
      else h += '<button class="fob" onclick="FOT.join()">🔍 ابحث عن خصم</button>';
      if ((d.mw || 0) > 0) h += '<p class="fop2">عليك كولداون ساعة بعد ماتش ملغى أو خصم مظهرش: ' + mmss(d.mw) + '</p>';
      h += '</div>';
    } else if (d.state === 'waiting') {
      h += '<div class="foc"><div class="fow"><div class="sp"></div><h3>بندوّر على خصم…</h3><p style="color:#cfe0ff;font-size:13px">أول ما حد ينزل الطابور هتلاقي إشعار هنا. الطابور بيسقط لوحده بعد 10 دقايق.</p><div class="fot">' + mmss(d.left || 0) + '</div></div>';
      h += '<button class="fob s" onclick="FOT.cancel()">إلغاء البحث</button></div>';
    } else if (d.state === 'offer') {
      var c = d.card || {};
      h += '<div class="foc"><h3>فيه حد جاهز! 🔥</h3>';
      h += '<div class="fop"><div class="av">' + esc((c.opp && c.opp.name || '؟').slice(0, 1)) + '</div><div><b>' + esc(c.opp && c.opp.name) + '</b><span>' + esc((c.opp && c.opp.team) || 'بدون فريق') + '</span></div><em>' + (c.opp && c.opp.rating ? c.opp.rating : '—') + '</em></div>';
      if (c.mine) {
        h += '<div class="fon" style="font-size:15px">✅ قبلت — مستني قبول الخصم</div>';
        h += '<div class="fot">' + mmss(c.left || 0) + '</div>';
        h += '<p class="fop2">لو الخصم ما ردش في الوقت ده، هنرجعك للطابور.</p>';
        h += '<button class="fob s" onclick="FOT.decline()">إلغاء</button>';
      } else {
        h += '<div class="fot">' + mmss(c.left || 0) + '</div>';
        h += '<div class="fok"><button class="fob g" onclick="FOT.accept()">قبول</button><button class="fob r" onclick="FOT.decline()">رفض</button></div>';
        h += '<p class="fop2">رقم الخصم بيظهر بعد ما الاتنين يقبلوا.</p>';
      }
      h += '</div>';
    } else if (d.state === 'matched') {
      var c2 = d.card || {};
      var link = waLink(c2.phone, st.prof && st.prof.name);
      h += '<div class="foh" style="margin-bottom:12px"><small>MATCH FOUND</small><h2>✅ الخصم جاهز</h2><p>اتفقوا وابدأوا الماتش.</p></div>';
      h += '<div class="foc"><h3>الخصم</h3>';
      h += '<div class="fop"><div class="av">' + esc((c2.opp && c2.opp.name || '؟').slice(0, 1)) + '</div><div><b>' + esc(c2.opp && c2.opp.name) + '</b><span>' + esc((c2.opp && c2.opp.team) || 'بدون فريق') + '</span></div><em>' + (c2.opp && c2.opp.rating ? c2.opp.rating : '—') + '</em></div>';
      h += '</div>';
      h += '<div class="foc"><h3>الخطوات</h3>';
      h += '<div class="fst"><b>1</b> كلمه على واتساب واتفقوا على الميعاد</div>';
      if (link) h += '<a class="fob g" style="text-align:center;text-decoration:none" href="' + esc(link) + '" target="_blank" rel="noopener">💬 كلمه على واتساب</a>';
      else h += '<p class="fop2">الخصم مش حاطط رقم واتساب في حسابه — استناه يبعتلك.</p>';
      h += '<div class="fst"><b>2</b> اتفقوا مين يعمل الروم في اللعبة، واللي يعمله يبعت دعوة لصاحبه</div>';
      h += '</div>';
      h += '<div class="foc">';
      if (st.blockConfirm) {
        h += '<div class="fon">متأكد إنك عايز بلوك للخصم ده؟ مش هتتقابلوا تاني في البحث.<div class="fok"><button class="fob r" onclick="FOT.blockYes()">أيوه، بلوك</button><button class="fob s" onclick="FOT.blockNo()">إلغاء</button></div></div>';
      } else if (st.reportOpen) {
        h += '<div class="fon">سبب البلاغ:<div class="fok" style="flex-wrap:wrap"><button class="fob s" onclick="FOT.repSend(\'سلوك سيء\')">سلوك سيء</button><button class="fob s" onclick="FOT.repSend(\'غش\')">غش</button><button class="fob s" onclick="FOT.repSend(\'إزعاج\')">إزعاج</button><button class="fob s" onclick="FOT.repClose()">إلغاء</button></div></div>';
      } else {
        h += '<div class="fox"><button onclick="FOT.noshow()">الخصم مظهرش</button><button onclick="FOT.blockAsk()">🚫 بلوك</button><button onclick="FOT.repAsk()">⚠️ تبليغ</button></div>';
      }
      if (st.blk) h += '<div class="fon">🚫 اتعمل بلوك — مش هتتقابلوا تاني في البحث.</div>';
      if (st.rep) h += '<div class="fon">⚠️ البلاغ اتسجل. شكرًا.</div>';
      h += '<button class="fob s" onclick="FOT.fresh()">ابحث عن خصم تاني</button></div>';
    }
    page.innerHTML = h;
  }

  /* ---------- actions ---------- */
  async function prof() {
    var acc = g('ACC'); if (!acc) return null;
    var pl = g('PL');
    var name = (pl && pl.name) || acc.name || 'لاعب';
    var phone = acc.ph || '';
    var team = '', rating = 1000;
    try {
      var ps = await rest('players?select=id,name&name=eq.' + encodeURIComponent(name));
      if (ps && ps[0]) {
        var pi = await rest('player_info?select=team&player_id=eq.' + ps[0].id);
        team = (pi && pi[0] && pi[0].team) || '';
      }
    } catch (e) {}
    try { var f = g('ELV'); if (typeof f === 'function') { var v = f(name); if (v && v.r) rating = v.r; } } catch (e) {}
    return { name: name, phone: phone, team: team, rating: rating };
  }

  async function status() {
    if (!tok()) { st.data = null; render(); return; }
    var r = await rpc('fo_status');
    if (r && r.err === 'auth') { st.data = null; render(); return; }
    if (r && !r.err) {
      if (r.state === 'matched' && st.hideOffer && r.card && r.card.id === st.hideOffer) { st.data = { state: 'idle', qw: r.qw, mw: r.mw }; render(); return; }
      if (r.state === 'matched' && st.holdMatched) { st.data = { state: 'idle' }; render(); return; }
      var prev = st.data && st.data.state;
      if (r.state === 'offer' && r.card) st.lastOffer = r.card.id;
      if (prev === 'offer' && st.lastOffer && (r.state === 'idle' || r.state === 'waiting') && !st.msg) {
        st.msg = 'الخصم ما ردش في الوقت، رجعناك للطابور. تقدر تبحث تاني.';
        st.lastOffer = null;
      }
      st.data = r; render();
    }
  }

  function say(m, bad) { st.msg = m || ''; st.msgBad = !!bad; render(); }

  var API = {
    login: function () { var f = g('openLogin'); if (typeof f === 'function') f(); else location.hash = '#account'; },
    kind: function (k) { st.kind = k; render(); },
    join: async function () {
      if (st.busy) return; st.busy = 1; st.holdMatched = 0; say('بننزلك الطابور…');
      st.prof = await prof();
      var p = st.prof;
      var r = await rpc('fo_join', { p_k: st.kind, p_n: p.name, p_t: p.team, p_r: p.rating, p_p: p.phone });
      st.busy = 0;
      if (r && r.err === 'throttle') { say('استنى ' + r.wait + ' ثانية قبل ما تدخل تاني.', 1); return; }
      if (r && r.err === 'cooldown') { say('عليك كولداون ساعة. فاضل ' + mmss(r.wait) + '.', 1); return; }
      if (r && r.err === 'profile') { say('حسابك مش مكتمل (اسم أو رقم). كمّل حسابك الأول.', 1); return; }
      if (r && r.err) { say('حصل خطأ — جرب تاني.', 1); return; }
      st.msg = ''; st.data = r; render();
    },
    accept: async function () {
      if (st.busy) return; st.busy = 1;
      var r = await rpc('fo_accept', { p_i: st.data.card.id }); st.busy = 0;
      if (r && !r.err) { st.data = r; render(); }
    },
    decline: async function () {
      if (st.busy) return; st.busy = 1;
      st.lastOffer = null;
      var r = await rpc('fo_cancel', { p_i: st.data.card.id }); st.busy = 0;
      if (r && !r.err) { st.data = r; say('رفضت العرض. تقدر تدخل تاني بعد دقيقة.'); }
    },
    cancel: async function () {
      if (st.busy) return; st.busy = 1;
      st.lastOffer = null;
      var r = await rpc('fo_cancel', {}); st.busy = 0;
      if (r && !r.err) { st.data = r; say('لغيت البحث. تقدر تدخل تاني بعد دقيقة.'); }
    },
    fresh: function () { st.hideOffer = st.data && st.data.card ? st.data.card.id : null; st.msg = ''; st.rep = 0; st.blk = 0; st.data = { state: 'idle' }; render(); status(); },
    blockAsk: function () { st.blockConfirm = 1; st.reportOpen = 0; render(); },
    blockNo: function () { st.blockConfirm = 0; render(); },
    blockYes: async function () {
      st.blockConfirm = 0; st.lastOffer = null;
      var r = await rpc('fo_block', { p_i: st.data.card.id });
      if (r && r.ok) { st.blk = 1; st.data = { state: 'idle' }; render(); }
    },
    repAsk: function () { st.reportOpen = 1; st.blockConfirm = 0; render(); },
    repClose: function () { st.reportOpen = 0; render(); },
    repSend: async function (rsn) {
      st.reportOpen = 0;
      var r = await rpc('fo_report', { p_i: st.data.card.id, p_rs: rsn });
      if (r && r.ok) { st.rep = 1; render(); }
    },
    noshow: async function () {
      var r = await rpc('fo_report', { p_i: st.data.card.id, p_rs: 'no_show' });
      if (r && r.ok) { st.rep = 1; st.data = { state: 'idle' }; render(); }
    }
  };
  window.FOT = API;

  /* ---------- nav ---------- */
  function syncNav() {
    var nav = document.getElementById('nav');
    if (!nav || nav.querySelector('.fo-navmore')) return;
    if (nav.querySelector('a[href$="#more"]')) return;
    var a = document.createElement('a');
    a.href = '#more'; a.className = 'fo-navmore';
    a.innerHTML = '<span class="fo-navic">⋯</span><span>المزيد</span>';
    a.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); location.hash = '#more'; }, true);
    nav.appendChild(a);
  }

  function onHash() {
    var h = location.hash || '';
    var on = (h === '#more' || h === '#findopp');
    page.classList.toggle('on', on);
    document.querySelectorAll('#nav a').forEach(function (a) { if (a.classList.contains('fo-navmore')) a.classList.toggle('on', on); });
    if (!on) { st.msg = ''; return; }
    window.scrollTo(0, 0);
    if (h === '#findopp') { status(); } else { renderMore(); }
  }

  setInterval(function () {
    syncNav();
    if (page.classList.contains('on') && location.hash === '#findopp') status();
  }, POLL);

  /* عدّاد ثانية بثانية: لما وقت القبول يخلص من غير رد، نقولها صريحة */
  setInterval(function () {
    if (!page.classList.contains('on') || location.hash !== '#findopp') return;
    var d = st.data;
    if (!d || d.state !== 'offer' || !d.card) return;
    d.card.left = Math.max(0, (d.card.left || 0) - 1);
    if (d.card.left === 0 && !st.msg) {
      st.msg = 'الخصم ما ردش في الوقت، رجعناك للطابور. تقدر تبحث تاني.';
      st.lastOffer = null;
      st.holdMatched = 1;
      st.data = { state: 'idle' };
      render();
      return;
    }
    var el = page.querySelector('.fot');
    if (el) el.textContent = mmss(d.card.left);
  }, 1000);
  window.addEventListener('hashchange', onHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { syncNav(); onHash(); });
  else { syncNav(); onHash(); }
})();
