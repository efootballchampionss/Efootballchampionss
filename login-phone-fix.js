/* login-phone-fix.js — إصلاح خانة رقم الموبايل في فورم الدخول (إضافي بالكامل)
   الخانة عندها مكوّن كود دولة (phonecc) بيقرأ النص الخام ويقسّمه لكود + رقم محلي،
   وبيرجّع فاضي لو مفيش دولة متختارة — فالفورم يقول «اكتب رقم الموبايل صح».
   الحل: قبل الدخول بنقرأ النص الخام، بنستنتج الدولة من الرقم، بنختارها من نفس
   القائمة بتاعة الموقع، وبنكتب الجزء المحلي بس في الخانة. مفيش أي تغيير في الموقع.
   - 010/011/012/015… → مصر (+20)
   - 0020… / +20…       → مصر (+20) من غير تكرار
   - +966… وأي دولة تانية → نفس الدولة، من غير ما نضيف +20
   - خانة فاضية          → «اكتب رقم الموبايل»
   - يوزر نيم منظمين أو دولة متختارة بالفعل → من غير أي تدخل */
(function () {
  'use strict';
  if (window.__lpfDone) return; window.__lpfDone = 1;

  var NAT = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  function digits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }
  function rawOf(inp) { try { return String(NAT.get.call(inp) || '').trim(); } catch (e) { return ''; } }

  function ccBox() { return document.getElementById('li_p_cc'); }
  function pickedCc() {
    var q = ccBox(); if (!q) return '';
    var m = /\(\+(\d+)\)/.exec(String(q.value || ''));
    return m ? m[1] : '';
  }

  /* بنفتح قائمة الدول بتاعة الموقع ونرجّع صفوفها [{code, el}] */
  function openList() {
    var q = ccBox(); if (!q) return [];
    try { q.dispatchEvent(new Event('focus')); } catch (e) {}
    var dd = q.nextElementSibling;
    if (!dd) return [];
    return Array.prototype.slice.call(dd.children).map(function (row) {
      var t = row.lastChild ? String(row.lastChild.textContent || '') : '';
      var m = /^\+(\d+)$/.exec(t.trim());
      return m ? { code: m[1], el: row } : null;
    }).filter(Boolean);
  }

  function pickCode(code, rows) {
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].code === code) {
        rows[i].el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
        return true;
      }
    }
    return false;
  }

  function wrap() {
    if (typeof window.alogin !== 'function' || window.alogin.__lpf) return false;
    var orig = window.alogin;
    var patched = function () {
      try {
        var p = document.getElementById('li_p');
        var msg = document.getElementById('li_m');
        var raw = p ? rawOf(p) : '';
        if (!raw) { if (msg) msg.textContent = 'اكتب رقم الموبايل'; return; }
        if (/[a-z\u0600-\u06FF]/i.test(raw)) return orig.apply(this, arguments);  // يوزر نيم منظم

        var d = digits(raw);
        var plus = /^\s*(\+|00)/.test(raw);
        var cc = pickedCc();
        var local = '';

        if (plus) {
          if (d.indexOf('00') === 0) d = d.slice(2);
          var rows = openList();
          var best = '';
          for (var i = 0; i < rows.length; i++) {
            if (d.indexOf(rows[i].code) === 0 && rows[i].code.length > best.length) best = rows[i].code;
          }
          if (best) { pickCode(best, rows); cc = best; local = d.slice(best.length); }
          else { local = d; }
        } else if (!cc) {
          if (d.length === 11 && d.charAt(0) === '0') { cc = '20'; local = d.slice(1); }
          else if (d.length === 10 && d.charAt(0) === '1') { cc = '20'; local = d; }
          else if (d.length === 12 && d.indexOf('20') === 0) { cc = '20'; local = d.slice(2); }
          else if (d.length > 10) {
            var rows2 = openList();
            var best2 = '';
            for (var j = 0; j < rows2.length; j++) {
              if (d.indexOf(rows2[j].code) === 0 && rows2[j].code.length > best2.length) best2 = rows2[j].code;
            }
            if (best2) { pickCode(best2, rows2); cc = best2; local = d.slice(best2.length); }
            else local = d;
          } else local = d;
          if (cc && !pickedCc()) { var r3 = openList(); pickCode(cc, r3); }
        } else {
          local = d.replace(/^0+/, '');
          if (cc && local.indexOf(cc) === 0 && local.length > cc.length + 6) local = local.slice(cc.length);
        }

        try { window.__lpfLast = { raw: raw, cc: cc, local: local, full: cc + local }; } catch (x) {}
        if (p && local) { try { p.value = local; } catch (e) {} }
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
