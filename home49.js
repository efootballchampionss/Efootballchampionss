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
      'body.h49-home #app .chips,' +
      'body.h49-home #app .hero,' +
      'body.h49-home #app div:has(> #rgw){display:none!important}';
    document.head.appendChild(st);
  }

  function hero(app) {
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

  function accIsOld(el) {
    var s = el.querySelector('summary');
    var t = ((s ? s.textContent : el.textContent) || '').replace(/\s+/g, ' ').trim();
    return /^(التسجيل والموسم الجاي|نظام الدوري والنقط|مواعيد الجولات|الكأس والسوبر)/.test(t);
  }

  function apply() {
    var home = route() === 'home';
    document.body.classList.toggle('h49-home', home);
    if (!home) return;

    var app = document.getElementById('app');
    if (!app || !app.children.length) return;

    styles();
    hero(app);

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

  function boot() {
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
