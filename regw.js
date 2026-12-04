/* regw.js — simplified registration wizard, DEMO mode (test site only, no writes) */
(function () {
  'use strict';
  var SUPA = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';

  var CSS = ''
    + '#pr_box{display:none!important}'
    + '.rgw-badge{position:fixed;top:8px;left:8px;z-index:999;background:#b3540c;color:#fff;font-size:11px;font-weight:800;padding:5px 12px;border-radius:99px;box-shadow:0 2px 10px rgba(0,0,0,.4);pointer-events:none}'
    + '.rgw-ph{background:#06183a;border-radius:22px;overflow:hidden;border:2px solid #d9a93a55;box-shadow:0 10px 40px #00000055;margin:12px 0;text-align:right}'
    + '.rgw-hd{background:linear-gradient(135deg,#0a2d63,#06183a);padding:18px 18px 14px;text-align:center;border-bottom:1px solid #d9a93a44}'
    + '.rgw-hd .t{color:#e9b93e;font-size:22px;font-weight:800}'
    + '.rgw-hd .s{color:#bcd0f0;font-size:12.5px;margin-top:5px;line-height:1.7}'
    + '.rgw-dots{display:flex;justify-content:center;gap:7px;padding:14px 0 4px}'
    + '.rgw-dot{width:30px;height:6px;border-radius:99px;background:#1c3560}'
    + '.rgw-dot.on{background:#e9b93e}'
    + '.rgw-bd{padding:14px 18px 20px}'
    + '.rgw-bd label{display:block;color:#bcd0f0;font-size:12.5px;font-weight:700;margin:12px 0 6px}'
    + '.rgw-bd input[type=text],.rgw-bd input[type=tel]{width:100%;background:#0a2d63;border:1.5px solid #2a4a80;border-radius:12px;padding:12px 14px;color:#fff;font-size:15px;font-weight:600}'
    + '.rgw-bd input::placeholder{color:#5f7bb0}'
    + '.rgw-upl{width:100%;border:1.5px dashed #2a4a80;border-radius:12px;padding:14px;text-align:center;color:#8fa8d0;font-size:13px;margin-top:6px;background:#081f45;cursor:pointer}'
    + '.rgw-btn{display:block;width:100%;background:linear-gradient(135deg,#e9b93e,#d9a93a);color:#06183a;font-weight:800;font-size:16px;border:none;border-radius:14px;padding:14px;margin-top:18px;text-align:center;cursor:pointer}'
    + '.rgw-btn.gr{background:#12315f;color:#cfe0ff}'
    + '.rgw-btn[disabled]{opacity:.45;cursor:not-allowed}'
    + '.rgw-link{color:#8fa8d0;font-size:12px;text-align:center;margin-top:12px;cursor:pointer}'
    + '.rgw-link b{color:#e9b93e}'
    + '.rgw-note{background:#0a2d63;border-radius:12px;padding:10px 12px;color:#bcd0f0;font-size:12px;line-height:1.7;margin-top:14px;border-right:3px solid #e9b93e}'
    + '.rgw-rev{background:#0a2d63;border-radius:12px;padding:12px 14px;margin-top:8px}'
    + '.rgw-rev .r{display:flex;justify-content:space-between;padding:7px 0;font-size:13.5px;color:#fff;border-bottom:1px solid #12315f}'
    + '.rgw-rev .r:last-child{border:none}'
    + '.rgw-rev .k{color:#8fa8d0}'
    + '.rgw-chk{display:flex;gap:9px;align-items:flex-start;margin-top:14px;font-size:12.5px;color:#bcd0f0;line-height:1.7;cursor:pointer}'
    + '.rgw-chk .box{width:20px;height:20px;border-radius:6px;border:2px solid #e9b93e;flex:0 0 auto;display:flex;align-items:center;justify-content:center;color:#06183a;font-weight:800}'
    + '.rgw-chk.on .box{background:#e9b93e}'
    + '.rgw-ok{text-align:center;padding:26px 18px}'
    + '.rgw-ok .ic{width:74px;height:74px;border-radius:50%;background:#143d1f;border:2px solid #35c76f;color:#35c76f;font-size:36px;display:flex;align-items:center;justify-content:center;margin:0 auto 14px}'
    + '.rgw-ok .t{color:#fff;font-size:19px;font-weight:800}'
    + '.rgw-ok .s{color:#bcd0f0;font-size:13px;margin-top:8px;line-height:1.8}'
    + '.rgw-cnt{color:#8fa8d0;font-size:11.5px;text-align:center;margin:4px 0 2px}'
    + '.rgw-cnt b{color:#e9b93e}'
    + '.rgw-err{color:#ff9b8a;font-size:12px;text-align:center;margin-top:10px;min-height:14px}'
    + '.rgw-vm[hidden]{display:none!important}'
    + '.rgw-vm{position:fixed;inset:0;z-index:1000;background:rgba(0,10,30,.75);display:flex;align-items:center;justify-content:center;padding:18px}'
    + '.rgw-vb{background:#06183a;border:2px solid #d9a93a55;border-radius:18px;padding:16px;width:100%;max-width:420px}'
    + '.rgw-vt{color:#e9b93e;font-weight:800;font-size:16px;display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}'
    + '.rgw-vx{color:#8fa8d0;cursor:pointer;font-size:18px;padding:4px 8px}'
    + '.rgw-vv{aspect-ratio:16/9;background:#081f45;border:1.5px dashed #2a4a80;border-radius:14px;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;color:#8fa8d0;font-size:13px}'
    + '.rgw-vv span{font-size:34px;color:#e9b93e}'
    + '.rgw-vs{color:#bcd0f0;font-size:12.5px;line-height:1.8;margin-top:12px;text-align:center}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var st = { name: '', phone: '', team: '', lineup: '', terms: false };

  function screenDots(n) {
    return '<div class="rgw-dots"><span class="rgw-dot on"></span><span class="rgw-dot' + (n > 1 ? ' on' : '') + '"></span></div>';
  }

  function html() {
    return ''
      + '<div class="rgw-sc" data-sc="0">'
      + '  <div class="rgw-hd"><div class="t">★ سجّل في موسم 48</div><div class="s">سجّل دخول بحسابك وأكّد تسجيلك في خطوتين.</div></div>'
      + '  <div class="rgw-bd">'
      + '    <div class="rgw-cnt" data-cnt hidden></div>'
      + '    <button class="rgw-btn" data-start>ابدأ التسجيل ←</button>'
      + '    <button class="rgw-btn gr" data-help>▶ إزاي أسجّل؟ (فيديو قصير)</button>'
      + '    <div class="rgw-link" data-login>عندك حساب من الموسم اللي فات؟ <b>سجّل دخول</b></div>'
      + '    <div class="rgw-note">لعبت معانا قبل كده؟ سجّل بنفس رقمك وهنلاقي حسابك ونربطه لوحدنا، من غير أي خطوات زيادة.</div>'
      + '  </div>'
      + '</div>'
      + '<div class="rgw-sc" data-sc="1" hidden>'
      + '  <div class="rgw-bd" data-acct><div class="rgw-note">...</div></div>'
      + '</div>'
      + '<div class="rgw-sc" data-sc="3" hidden>'
      + '  <div class="rgw-ok">'
      + '    <div class="ic">✓</div>'
      + '    <div class="t">اتسجلت في موسم 48</div>'
      + '    <div class="s">طلبك عند المنظمين دلوقتي.<br>أول ما يتأكد هيوصلك إشعار،<br>وهتلاقي دوريك وماتشاتك في الصفحة الرئيسية.</div>'
      + '    <button class="rgw-btn" data-home>الصفحة الرئيسية ←</button>'
      + '  </div>'
      + '</div>'

  }


  var MISS = { wa: 'رقم واتساب مربوط بحسابك', lineup: 'التشكيلة (بتتحفظ من «حسابي»)', link: 'ربط حسابك بلاعبك (زرار «ده أنا»)', name: 'اسم الحساب' };
  var ERR = { auth: 'سجّل دخول الأول.', phone: 'الحساب ده مش حساب لاعب أو رقمه مسجل قبل كده.', net: 'النت فصل. جرّب تاني.', missing: 'في بيانات ناقصة.' };
  var busy = false;
  function tok() {
    try { var sv = localStorage.getItem('as') || sessionStorage.getItem('as'); if (sv) { var sj = JSON.parse(sv); if (sj && sj.a) return sj.a; } } catch (e) {}
    try {
      var a = [localStorage, sessionStorage];
      for (var i = 0; i < 2; i++) {
        var ks = Object.keys(a[i]).filter(function (k) { return /^sb-.*-auth-token$/.test(k); });
        if (ks.length) { var j = JSON.parse(a[i].getItem(ks[0]) || 'null'); if (j && j.access_token) return j.access_token; if (j && j.currentSession && j.currentSession.access_token) return j.currentSession.access_token; }
      }
    } catch (e) {}
    return '';
  }
  function rpc(n) {
    var tp = (typeof atok === 'function' && tok()) ? atok().then(function (x) { return x || tok(); }).catch(function () { return tok(); }) : Promise.resolve(tok());
    return tp.then(function (t) {
      if (!t) return { err: 'auth' };
      return fetch(SUPA + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (r) { return r.json(); }).catch(function () { return { err: 'net' }; });
    });
  }
  function openLoginUI() {
    if (typeof openLogin === 'function') { openLogin(); return; }
    var l = [].slice.call(document.querySelectorAll('button')).filter(function (x) { return /حساب\s*جديد/.test(x.textContent) && !x.closest('#rgw'); })[0];
    if (l) l.click();
  }
  function acct(root) { return root.querySelector('[data-acct]'); }
  function renderAcct(root, r, msg) {
    var box = acct(root), h;
    if (!r) { h = '<div class="rgw-note">...</div>'; }
    else if (r.err) { h = '<div class="rgw-err">' + esc(ERR[r.err] || 'حصل خطأ') + '</div><button class="rgw-btn gr" data-go="0">← رجوع</button>'; }
    else if (r.joined) { show(root, 3); return; }
    else if (r.missing && r.missing.length) {
      h = '<label>الحساب: ' + esc(r.name || '') + '</label><div class="rgw-note" style="border-right-color:#c0392b">ناقص عشان تسجل:</div><ul style="margin:6px 18px;text-align:right;color:#ffb4a8">'
        + r.missing.map(function (x) { return '<li>' + esc(MISS[x] || x) + '</li>'; }).join('')
        + '</ul><div class="rgw-note">كمّلهم من «حسابي» وارجع هنا.</div><button class="rgw-btn gr" data-go="0">← رجوع</button>';
    } else {
      h = '<label>الحساب</label><div class="rgw-rev"><div class="r"><span class="k">الاسم</span><span>' + esc(r.name || '') + '</span></div></div>'
        + '<div class="rgw-chk' + (st.terms ? ' on' : '') + '" data-terms><span class="box">✓</span><span>موافق على <b style="color:#e9b93e">الشروط والأحكام</b> (المنظمين بيراجعوا كل تسجيل)</span></div>'
        + '<div class="rgw-err" data-err>' + esc(msg || '') + '</div><button class="rgw-btn" data-done' + (st.terms ? '' : ' disabled') + '>✓ أكّد التسجيل</button><button class="rgw-btn gr" data-go="0">← رجوع</button>';
    }
    box.innerHTML = h;
  }
  function begin(root) {
    if (!tok()) { openLoginUI(); return; }
    show(root, 1); renderAcct(root, null);
    rpc('prereg_status').then(function (r) { st.status = r; renderAcct(root, r); });
  }

  function show(root, n) {
    root.querySelectorAll('.rgw-sc').forEach(function (sc) { sc.hidden = sc.dataset.sc !== String(n); });
  }

  function wire(root) {
    root.addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]');
      if (go) { show(root, Number(go.dataset.go)); return; }
      if (e.target.closest('[data-start]')) { begin(root); return; }
      if (e.target.closest('[data-login]')) { if (!tok()) openLoginUI(); else begin(root); return; }
      var chk = e.target.closest('[data-terms]');
      if (chk) {
        st.terms = !st.terms;
        chk.classList.toggle('on', st.terms);
        var dn = root.querySelector('[data-done]'); if (dn) dn.disabled = !st.terms;
        return;
      }
      var done = e.target.closest('[data-done]');
      if (done) {
        if (busy || !st.terms) return;
        busy = true; done.disabled = true;
        rpc('prereg_join').then(function (r) {
          busy = false;
          if (r && r.joined) { show(root, 3); loadCounter(root); return; }
          if (r && r.err === 'missing') { begin(root); return; }
          renderAcct(root, st.status, ERR[r && r.err] || 'حصل خطأ، جرّب تاني.');
        });
        return;
      }
      if (e.target.closest('[data-help]')) { helpModal().hidden = false; return; }
      if (e.target.closest('[data-home]')) { show(root, 0); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    });
  }

  function loadCounter(root) {
    fetch(SUPA + '/rest/v1/rpc/prereg_public', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.total != null) {
        var c = root.querySelector('[data-cnt]');
        c.innerHTML = 'اتسجل لحد دلوقتي: <b>' + esc(d.total) + '</b> لاعب';
        c.hidden = false;
      }
    }).catch(function () {});
  }

  var vm = null;
  function helpModal() {
    if (vm) return vm;
    vm = document.createElement('div');
    vm.className = 'rgw-vm';
    vm.hidden = true;
    vm.innerHTML = '<div class="rgw-vb">'
      + '<div class="rgw-vt">إزاي أسجّل؟ <span class="rgw-vx" data-vx>✕</span></div>'
      + '<div class="rgw-vv" style="aspect-ratio:auto;border-style:solid;padding:8px"><video src="register-guide.mp4" controls playsinline preload="metadata" style="max-width:100%;max-height:60vh;border-radius:12px;background:#000;display:block;margin:0 auto"></video></div>'
      + '<div class="rgw-vs">٣ خطوات بس: اسمك ورقمك ← اسم فريقك ← تأكيد. ومستنيينك في موسم 48.</div>'
      + '</div>';
    vm.addEventListener('click', function (e) {
      if (e.target.closest('[data-vx]') || e.target === vm) vm.hidden = true;
    });
    document.body.appendChild(vm);
    return vm;
  }

  function mount() {
    var main = document.querySelector('main');
    if (!main || !main.offsetParent) return false;
    var d = document.getElementById('rgw');
    if (d && d.parentNode && d.parentNode.parentNode === main) return true;
    if (d) d.remove();
    d = document.createElement('div');
    d.id = 'rgw';
    d.className = 'rgw-ph';
    d.innerHTML = html();
    var wrap = document.createElement('div');
    wrap.appendChild(d);
    main.insertBefore(wrap, main.firstChild);
    wire(d);
    show(d, 0);
    loadCounter(d);
    return true;
  }

  function ribbon() { return; /* test badge removed on live */
    if (document.querySelector('.rgw-badge')) return;
    var b = document.createElement('div');
    b.className = 'rgw-badge';
    b.textContent = '🧪 نسخة تجريبية';
    document.body.appendChild(b);
  }

  var stl = document.createElement('style');
  stl.textContent = CSS;
  document.head.appendChild(stl);

  function tick() {
    ribbon();
    if (location.hash === '' || location.hash.indexOf('#home') === 0) mount();
  }
  setInterval(tick, 500);
  window.addEventListener('hashchange', function () { setTimeout(tick, 300); });
  tick();
})();
