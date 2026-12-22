/* login-phone-fix.js — إصلاح خانة رقم الموبايل في فورم الدخول (إضافي بالكامل)
   المشكلة: منتقي كود الدولة بيمسح الرقم لو مفيش دولة متختارة، والفورم بيقول
   «اكتب رقم الموبايل صح» وهو الرقم مكتوب.
   الحل: بنسجّل اللي المستخدم بيكتبه، وبنطبّعه لصيغة دولية قبل الدخول:
   - 010/011/012/015...  → 2010...
   - 0020... / +20...    → 2010...
   - أرقام دولة تانية أو يوزر نيم المنظمين → زي ما هي، من غير أي تغيير. */
(function () {
  'use strict';
  if (window.__lpfDone) return; window.__lpfDone = 1;

  var last = '', lastAt = 0;

  function digits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

  /* بيرجع الرقم الدولي لو الرقم مصري، وإلا سلسلة فاضية */
  function normEg(raw) {
    var d = digits(raw);
    if (!d) return '';
    if (d.indexOf('0020') === 0) d = d.slice(2);            // 0020xxxxxxxxxx
    if (d.length === 12 && d.indexOf('20') === 0) return d;  // 20 + 10
    if (d.length === 11 && d.charAt(0) === '0') return '2' + d; // 01xxxxxxxxx
    if (d.length === 10 && d.charAt(0) === '1') return '20' + d; // 1xxxxxxxxx
    return '';
  }

  /* بنسجّل اللي اتكتب قبل ما المنتقي يمسحه (capture = قبل هاندلرز الموقع) */
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'li_p') { last = e.target.value || ''; lastAt = Date.now(); }
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.target && e.target.id === 'li_p') { last = e.target.value || ''; lastAt = Date.now(); }
  }, true);

  function wrap() {
    if (typeof window.alogin !== 'function' || window.alogin.__lpf) return false;
    var orig = window.alogin;
    var patched = function () {
      try {
        var p = document.getElementById('li_p');
        var cc = document.getElementById('li_p_cc');
        var msg = document.getElementById('li_m');
        var shown = p ? (p.value || '') : '';
        var raw = shown || (Date.now() - lastAt < 120000 ? last : '');
        if (!String(raw).trim()) {
          if (msg) msg.textContent = 'اكتب رقم الموبايل';
          return;
        }
        if (/[a-z\u0600-\u06FF]/i.test(String(raw))) {   // يوزر نيم منظم أو نص
          if (p && !p.value) p.value = raw;
          return orig.apply(this, arguments);
        }
        var full = normEg(raw);
        if (full && p) {
          p.value = full;                                 // الرقم الدولي الكامل
          if (cc && !cc.value) { try { cc.value = 'مصر (+20)'; } catch (e) {} }
        } else if (p && !p.value && raw) {
          p.value = raw;                                  // رقم دولة تانية: زي ما هو
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    patched.__lpf = 1;
    window.alogin = patched;
    return true;
  }

  wrap();
  var t = setInterval(function () { if (wrap()) clearInterval(t); }, 400);
  setTimeout(function () { clearInterval(t); }, 20000);
})();
