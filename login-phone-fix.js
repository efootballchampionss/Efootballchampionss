/* login-phone-fix.js — إصلاح خانة رقم الموبايل في فورم الدخول (إضافي بالكامل)
   المشكلة: منتقي كود الدولة بيمسح الرقم لو مفيش دولة متختارة، والفورم بيقول
   «اكتب رقم الموبايل صح» وهو الرقم مكتوب.
   الحل: بنسجّل اللي المستخدم بيكتبه، وبنطبّعه لصيغة دولية قبل الدخول:
   - 010/011/012/015...  → +2010...
   - 0020... / +20...    → +2010... (من غير تكرار +20)
   - أرقام دولة تانية    → +<الدولة><الرقم> زي ما هي
   - يوزر نيم المنظمين أو لو المستخدم اختار دولة من القائمة → من غير أي تغيير */
(function () {
  'use strict';
  if (window.__lpfDone) return; window.__lpfDone = 1;

  var buf = '';

  function digits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

  /* بيرجع الرقم الدولي المصري لو الرقم مصري، وإلا سلسلة فاضية */
  function normEg(raw) {
    var d = digits(raw);
    if (!d) return '';
    if (d.indexOf('0020') === 0) d = d.slice(2);              // 0020xxxxxxxxxx
    if (d.length === 12 && d.indexOf('20') === 0) return '+' + d;   // +20 + 1xxxxxxxxx
    if (d.length === 11 && d.charAt(0) === '0') return '+2' + d;    // 01xxxxxxxxx
    if (d.length === 10 && d.charAt(0) === '1') return '+20' + d;   // 1xxxxxxxxx
    return '';
  }

  /* المنتقي بيمسح خانة الرقم مع كل ضغطة لما مفيش دولة متختارة،
     فبنسجّل الأرقام من keydown نفسه (capture = قبل هاندلرز الموقع). */
  document.addEventListener('keydown', function (e) {
    if (!e.target || e.target.id !== 'li_p') return;
    var k = e.key;
    if (k && k.length === 1 && k >= '0' && k <= '9') buf += k;
    else if (k === 'Backspace') buf = buf.slice(0, -1);
    else if (k === 'Delete' || k === 'Escape') buf = '';
  }, true);
  /* أي محاولة جديدة بتبدأ من أول الخانة → بنصفّر اللي متسجل */
  document.addEventListener('focusin', function (e) {
    if (e.target && e.target.id === 'li_p') buf = '';
  }, true);
  document.addEventListener('paste', function (e) {
    if (!e.target || e.target.id !== 'li_p') return;
    try { buf = String((e.clipboardData || window.clipboardData).getData('text') || ''); } catch (x) {}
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
        var ccv = cc ? String(cc.value || '').trim() : '';
        /* المستخدم اختار دولة من القائمة بنفسه (مش مصر) → نسيب الفورم يتصرف */
        if (ccv && !/مصر|20/.test(ccv)) return orig.apply(this, arguments);

        var raw = (buf && digits(buf).length >= digits(shown).length) ? buf : shown;
        if (!String(raw).trim()) {
          if (msg) msg.textContent = 'اكتب رقم الموبايل';
          return;
        }
        if (/[a-z\u0600-\u06FF]/i.test(String(raw))) {   // يوزر نيم منظم أو نص
          if (p && !p.value) p.value = raw;
          return orig.apply(this, arguments);
        }
        var full = normEg(raw);
        if (!full) {                                     // دولة تانية
          var d = digits(raw);
          if (d.length >= 11) full = '+' + d;
        }
        try { window.__lpfLast = { raw: String(raw), full: full || String(raw) }; } catch (x) {}
        if (full && p) {
          p.value = full;                                // الرقم الدولي الكامل
          if (cc && !cc.value) { try { cc.value = 'مصر (+20)'; } catch (e) {} }
        } else if (p && !p.value && raw) {
          p.value = raw;
        }
      } catch (e) {}
      var out = orig.apply(this, arguments);
      buf = '';
      return out;
    };
    patched.__lpf = 1;
    window.alogin = patched;
    return true;
  }

  wrap();
  var t = setInterval(function () { if (wrap()) clearInterval(t); }, 400);
  setTimeout(function () { clearInterval(t); }, 20000);
})();
