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
      + '  <div class="rgw-hd"><div class="t">★ سجّل في موسم 48</div><div class="s">٣ خطوات بس وانت جوه البطولة.<br>مش محتاج غير اسمك ورقمك.</div></div>'
      + '  <div class="rgw-bd">'
      + '    <div class="rgw-cnt" data-cnt hidden></div>'
      + '    <button class="rgw-btn" data-go="1">ابدأ التسجيل ←</button>'
      + '    <button class="rgw-btn gr" data-help>▶ إزاي أسجّل؟ (فيديو قصير)</button>'
      + '    <div class="rgw-link" data-login>عندك حساب من الموسم اللي فات؟ <b>سجّل دخول</b></div>'
      + '    <div class="rgw-note">لعبت معانا قبل كده؟ سجّل بنفس رقمك وهنلاقي حسابك ونربطه لوحدنا، من غير أي خطوات زيادة.</div>'
      + '  </div>'
      + '</div>'
      + '<div class="rgw-sc" data-sc="1" hidden>'
      + '  ' + screenDots(1)
      + '  <div class="rgw-bd">'
      + '    <label>اسمك (الاسم اللي هيظهر في البطولة)</label>'
      + '    <input type="text" data-f="name" placeholder="مثال: يوسف العربي">'
      + '    <label>رقم الواتساب</label>'
      + '    <input type="tel" dir="ltr" data-f="phone" placeholder="01XXXXXXXXX" style="text-align:left">'
      + '    <div class="rgw-note">رقمك بيظهر لخصمك بس عشان تتفقوا على الماتش. بندخل بيه وبنبعتلك عليه تأكيد التسجيل.</div>'
      + '    <div class="rgw-err" data-err></div>'
      + '    <button class="rgw-btn" data-go="2">التالي ←</button>'
      + '  </div>'
      + '</div>'
      + '<div class="rgw-sc" data-sc="2" hidden>'
      + '  ' + screenDots(2)
      + '  <div class="rgw-bd">'
      + '    <label>اسم الفريق (ثابت طول الموسم)</label>'
      + '    <input type="text" data-f="team" placeholder="مثال: الفيرماخت">'
      + '    <label>صورة التشكيلة <span style="color:#5f7bb0;font-weight:400">(ممكن تضيفها بعدين)</span></label>'
      + '    <div class="rgw-upl" data-upl>+ اضغط عشان ترفع صورة التشكيلة</div>'
      + '    <input type="file" accept="image/*" data-file hidden>'
      + '    <div class="rgw-rev">'
      + '      <div class="r"><span class="k">الاسم</span><span data-r="name"></span></div>'
      + '      <div class="r"><span class="k">الواتساب</span><span dir="ltr" data-r="phone"></span></div>'
      + '      <div class="r"><span class="k">الفريق</span><span data-r="team"></span></div>'
      + '    </div>'
      + '    <div class="rgw-chk" data-terms><span class="box">✓</span><span>موافق على <b style="color:#e9b93e">الشروط والأحكام</b> (اسم فريقي وصورتي هيظهروا في الموقع، والمنظمين بيراجعوا كل تسجيل)</span></div>'
      + '    <div class="rgw-err" data-err></div>'
      + '    <button class="rgw-btn" data-done disabled>✓ أكّد التسجيل</button>'
      + '    <button class="rgw-btn gr" data-go="1">← ارجع</button>'
      + '  </div>'
      + '</div>'
      + '<div class="rgw-sc" data-sc="3" hidden>'
      + '  <div class="rgw-ok">'
      + '    <div class="ic">✓</div>'
      + '    <div class="t">اتسجلت في موسم 48</div>'
      + '    <div class="s">طلبك عند المنظمين دلوقتي.<br>أول ما يتأكد هيوصلك إشعار،<br>وهتلاقي دوريك وماتشاتك في الصفحة الرئيسية.</div>'
      + '    <div class="rgw-note" style="text-align:right;margin-top:18px">حالة التسجيل: <b style="color:#e9b93e">قيد المراجعة</b> — تقدر ترجع للصفحة دي في أي وقت وتشوف حالتك.</div>'
      + '    <div class="rgw-note" style="border-right-color:#b3540c">🧪 نسخة تجريبية: ده عرض للشكل الجديد بس — لم يتم حفظ أي بيانات.</div>'
      + '    <button class="rgw-btn" data-home>الصفحة الرئيسية ←</button>'
      + '  </div>'
      + '</div>'

  }

  function show(root, n) {
    root.querySelectorAll('.rgw-sc').forEach(function (sc) { sc.hidden = sc.dataset.sc !== String(n); });
    if (n === 2) {
      root.querySelector('[data-r="name"]').textContent = st.name;
      root.querySelector('[data-r="phone"]').textContent = st.phone;
      root.querySelector('[data-r="team"]').textContent = st.team || '—';
    }
  }

  function wire(root) {
    root.addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]');
      var err;
      if (go) {
        var n = Number(go.dataset.go);
        if (n === 2) {
          err = root.querySelector('[data-sc="1"] [data-err]');
          var nm = root.querySelector('[data-f="name"]').value.trim();
          var ph = root.querySelector('[data-f="phone"]').value.trim().replace(/[\s-]/g, '');
          if (nm.length < 2) { err.textContent = 'اكتب اسمك الأول'; return; }
          if (!/^01[0-9]{9}$/.test(ph)) { err.textContent = 'رقم الواتساب لازم يكون 11 رقم ويبدأ بـ 01'; return; }
          st.name = nm; st.phone = ph; err.textContent = '';
        }
        show(root, n); return;
      }
      if (e.target.closest('[data-login]')) {
        var li = document.getElementById('li_b');
        var lp = document.getElementById('lp_s');
        if (lp) lp.hidden = true;
        if (li) li.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      var upl = e.target.closest('[data-upl]');
      if (upl) { root.querySelector('[data-file]').click(); return; }
      var chk = e.target.closest('[data-terms]');
      if (chk) {
        st.terms = !st.terms;
        chk.classList.toggle('on', st.terms);
        root.querySelector('[data-done]').disabled = !st.terms;
        return;
      }
      if (e.target.closest('[data-done]')) {
        err = root.querySelector('[data-sc="2"] [data-err]');
        var tm = root.querySelector('[data-f="team"]').value.trim();
        if (tm.length < 2) { err.textContent = 'اكتب اسم الفريق الأول'; return; }
        st.team = tm;
        show(root, 3); return;
      }
      if (e.target.closest('[data-help]')) { helpModal().hidden = false; return; }
      if (e.target.closest('[data-home]')) {
        show(root, 0);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    });
    root.addEventListener('input', function (e) {
      if (e.target.matches('[data-f="team"]')) root.querySelector('[data-r="team"]').textContent = e.target.value.trim() || '—';
    });
    root.addEventListener('change', function (e) {
      if (e.target.matches('[data-file]') && e.target.files && e.target.files[0]) {
        st.lineup = e.target.files[0].name;
        root.querySelector('[data-upl]').textContent = '✓ ' + st.lineup;
      }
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
