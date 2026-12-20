/* home49.js — الرئيسية = إعلان البطولة 49 (النظام السويسري)
   بيشتغل بعد ما app.js يرسم الرئيسية: بيحط البوستر فوق، وبيخفي كروت موسم 47
   و الكأس و السوبر من الرئيسية بس (hide مش delete). الصفحات القديمة
   (elite-cup.html / super-shield.html) شغالة زي ما هي باللينك المباشر. */
(function () {
  'use strict';

  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return h || 'home';
  }

  function styles() {
    if (document.getElementById('h49-css')) return;
    var st = document.createElement('style');
    st.id = 'h49-css';
    st.textContent =
      '#h49{margin:10px 0 14px;border-radius:20px;overflow:hidden;border:2px solid #f0c24a;' +
      'background:#0b2e63;box-shadow:0 8px 26px #00000066}' +
      '#h49 picture,#h49 img{display:block;width:100%;height:auto}' +
      '@media (max-width:600px){#h49{margin:8px 0 12px;border-radius:16px}}' +
      /* كل اللي بيتشال من الرئيسية — على الرئيسية بس */
      'body.h49-home #app .fxp-champs,' +
      'body.h49-home #app .fxp-homelock,' +
      'body.h49-home #app .tt,' +
      '#app .chips,' +
      '#app .tt,' +
      'body.h49-home #app .chips,' +
      'body.h49-home #app .hero,' +
      'body.h49-home #app div:has(> #rgw){display:none!important}';
    document.head.appendChild(st);
  }

  function interactive(app) {
    if (!window.S49_HERO) return false;
    if (document.getElementById('h49')) return true;
    var sec = document.createElement('section');
    sec.id = 'h49';
    sec.style.cssText = 'margin:10px 0 14px;border-radius:20px;overflow:hidden;background:#04122c;' +
      'border:2px solid #f0c24a;box-shadow:0 8px 26px #00000066';
    var fr = document.createElement('iframe');
    fr.id = 'h49-frame';
    fr.setAttribute('title', 'البطولة 49 · النظام السويسري');
    fr.setAttribute('scrolling', 'no');
    fr.style.cssText = 'display:block;width:100%;border:0;height:1250px;background:#04122c';
    var inner = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '\u003cstyle>html,body{margin:0;padding:0;background:#04122c}.s49{min-height:0!important}\u003c/style>' +
      window.S49_HERO.css + '</head><body>' + window.S49_HERO.html +
      '\u003cscript>' + (window.S49_HERO.js || '') + '\u003c/script>' +
      '\u003cscript>function h(){try{var sec=document.querySelector(".s49");var v=0;if(sec){var kids=sec.children;for(var i=0;i<kids.length;i++){var k=kids[i];var cs=window.getComputedStyle(k);if(cs.position===\"fixed\"||cs.position===\"absolute\")continue;if(/modal|overlay|backdrop/.test(k.className))continue;var r=k.getBoundingClientRect();if(r.height>0){var b=r.bottom+window.scrollY;if(b>v)v=b;}}}if(!v){v=Math.max(document.body.scrollHeight,document.documentElement.scrollHeight);}parent.postMessage({h49:Math.ceil(v)+8},"*")}catch(e){}}' +
      'window.addEventListener("load",h);setTimeout(h,250);setTimeout(h,900);setInterval(h,900);\u003c/script>' +
      '</body></html>';
    fr.srcdoc = inner;
    sec.appendChild(fr);
    app.insertBefore(sec, app.firstElementChild || null);
    window.addEventListener('message', function (e) {
      if (!e.data || typeof e.data.h49 !== 'number') return;
      fr.style.height = Math.max(420, Math.ceil(e.data.h49) + 4) + 'px';
    });
    return true;
  }

  function hero(app) {
    if (interactive(app)) {
      var ex = document.getElementById('h49');
      if (ex && app.firstElementChild !== ex) app.insertBefore(ex, app.firstElementChild || null);
      var c = document.getElementById('h49-cta');
      if (c && ex && c.previousSibling !== ex) ex.parentNode.insertBefore(c, ex.nextSibling);
      return;
    }
    var existing = document.getElementById('h49');
    if (existing) {
      if (app.firstElementChild !== existing) app.insertBefore(existing, app.firstElementChild);
      return;
    }
    var sec = document.createElement('section');
    sec.id = 'h49';
    sec.innerHTML =
      '<picture>' +
      '<source media="(max-width:600px)" srcset="49-story.png">' +
      '<img src="49-square.png" alt="البطولة 49 — النظام السويسري · ٦٤ لاعب · ٥ جولات">' +
      '</picture>';
    app.insertBefore(sec, app.firstElementChild || null);
  }

  function cta(app) {
    if (document.getElementById('h49-cta')) return;
    var d = document.createElement('div');
    d.id = 'h49-cta';
    d.innerHTML = '<a href="49-register.html" style="display:block;text-align:center;margin:12px 0 18px;' +
      'padding:15px 12px;border-radius:16px;background:#f0c24a;color:#08122a;font-weight:900;font-size:17px;' +
      'text-decoration:none;box-shadow:0 6px 18px #00000055">سجّل في البطولة 49</a>';
    var h = document.getElementById('h49');
    if (h && h.parentNode) h.parentNode.insertBefore(d, h.nextSibling);
    else app.insertBefore(d, app.firstElementChild || null);
  }

  function accIsOld(el) {
    var s = el.querySelector('summary');
    var t = ((s ? s.textContent : el.textContent) || '').replace(/\s+/g, ' ').trim();
    return /^(التسجيل والموسم الجاي|نظام الدوري والنقط|مواعيد الجولات|الكأس والسوبر)/.test(t);
  }

  function hideClaim(app) {
    Array.prototype.forEach.call(app.querySelectorAll('a[href="#claim"], #claim, [data-claim]'), function (el) {
      var card = el.closest ? el.closest('.card') : null;
      if (card) card.style.setProperty('display', 'none', 'important');
      el.style.setProperty('display', 'none', 'important');
    });
    Array.prototype.forEach.call(app.querySelectorAll('a[href]'), function (a) {
      var h = (a.getAttribute('href') || '').toLowerCase();
      if (/(elite-cup|super-shield)/.test(h)) {
        var card = a.closest ? a.closest('.card') : null;
        if (card) card.style.setProperty('display', 'none', 'important');
        a.style.setProperty('display', 'none', 'important');
      }
    });
    // أي كارت/تفاصيل فيه كلام عن «ده أنا» أو ربط لاعب قديم أو رفض الطلب يتشال
    var RE_CLAIM = /ده أنا|لاعب قديم|اربط حسابك|تم رفض الطلب|رفض الطلب/;
    Array.prototype.forEach.call(app.querySelectorAll('details, .card, .jok, .jf, section'), function (el) {
      if (el.hasAttribute('data-h49-claim')) return;
      var txt = (el.innerText || '').replace(/\s+/g, ' ');
      if (!txt || txt.length > 400) return;
      if (!RE_CLAIM.test(txt)) return;
      if (/دخول|ادخل|اعمل حساب|تسجيل الدخول/.test(txt)) return;
      if (el.querySelector('.card') && !el.classList.contains('card')) return;
      el.setAttribute('data-h49-claim', '1');
      el.style.setProperty('display', 'none', 'important');
    });
    Array.prototype.forEach.call(app.querySelectorAll('p, div, span, small'), function (el) {
      if (el.children.length) return;
      var txt = el.textContent || '';
      if (txt.indexOf('ده أنا') > -1) {
        el.textContent = 'أول مرة؟ اعمل حساب، وبعدها سجّل في البطولة وتابع نتايجك من حسابك.';
      }
    });
    Array.prototype.forEach.call(app.querySelectorAll('a, button, div'), function (el) {
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (/^انت لاعب قديم/.test(t) || /^ده أنا/.test(t)) el.style.setProperty('display', 'none', 'important');
    });
  }

  function apply() {
    var home = route() === 'home';
    document.body.classList.toggle('h49-home', home);
    var app = document.getElementById('app');
    if (!app || !app.children.length) return;

    hideClaim(app);
    styles();
    if (!home) return;

    hero(app);
    cta(app);

    Array.prototype.forEach.call(app.querySelectorAll('details.ux-acc'), function (d) {
      if (accIsOld(d) && !d.hasAttribute('data-h49')) {
        d.setAttribute('data-h49', '1');
        d.style.setProperty('display', 'none', 'important');
      }
    });

    Array.prototype.forEach.call(app.querySelectorAll('.card'), function (c) {
      var h = c.querySelector('h2');
      if (h && /متصدرين كل دوري/.test(h.textContent) && !c.hasAttribute('data-h49')) {
        c.setAttribute('data-h49', '1');
        c.style.setProperty('display', 'none', 'important');
      }
    });
  }

  var t = null;
  function schedule() {
    clearTimeout(t);
    t = setTimeout(apply, 50);
  }

  function oldPageRedirect() {
    var p = (location.pathname || '').toLowerCase();
    if (/(elite-cup|super-shield|builds|changelog|release-check|templates-preview|admin-candidate|admin-preview|2-idx-fix|rollback-)/.test(p)) {
      try { location.replace('index.html'); } catch (e) {}
      return true;
    }
    return false;
  }

  function boot() {
    if (oldPageRedirect()) return;
    if (/^#\/?claim/.test(location.hash || '')) {
      try { location.replace(location.pathname + location.search + '#/'); } catch (e) {}
    }
    schedule();
    window.addEventListener('hashchange', schedule);
    var app = document.getElementById('app');
    if (app && window.MutationObserver) {
      new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
