/* home49.js — الرئيسية = إعلان البطولة 49 (النظام السويسري)
   بيشتغل بعد ما app.js يرسم الرئيسية: بيحط البوستر فوق، وبيخفي كروت موسم 47
   و الكأس و السوبر من الواجهة بس. مفيش أي داتا بتتمسح، والصفحات القديمة
   (elite-cup.html / super-shield.html) شغالة زي ما هي باللينك المباشر. */
(function () {
  'use strict';

  var MARK = 'data-h49';

  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return h || 'home';
  }

  function hide(el) {
    if (el && !el.hasAttribute(MARK)) {
      el.setAttribute(MARK, '1');
      el.style.setProperty('display', 'none', 'important');
    }
  }

  function accIsOld(el) {
    var s = el.querySelector('summary');
    var t = ((s ? s.textContent : el.textContent) || '').replace(/\s+/g, ' ').trim();
    return /^(التسجيل والموسم الجاي|نظام الدوري والنقط|مواعيد الجولات|الكأس والسوبر)/.test(t);
  }

  function styles() {
    if (document.getElementById('h49-css')) return;
    var st = document.createElement('style');
    st.id = 'h49-css';
    st.textContent =
      '#h49{margin:10px 0 14px;border-radius:20px;overflow:hidden;border:2px solid #f0c24a;' +
      'background:#0b2e63;box-shadow:0 8px 26px #00000066}' +
      '#h49 picture,#h49 img{display:block;width:100%;height:auto}' +
      '@media (max-width:600px){#h49{margin:8px 0 12px;border-radius:16px}}';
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
    app.insertBefore(sec, app.firstChild);
  }

  function apply() {
    if (route() !== 'home') return;
    var app = document.getElementById('app');
    if (!app || !app.children.length) return;

    styles();
    hero(app);

    var oldHero = app.querySelector('.hero');
    if (oldHero) hide(oldHero);

    Array.prototype.forEach.call(
      app.querySelectorAll('.fxp-champs, .fxp-homelock, .tt, .chips'),
      hide
    );

    // كارت تسجيل موسم 48 (التسجيل مقفول أصلاً) — بيتشال من الرئيسية
    var rgw = document.getElementById('rgw');
    if (rgw) hide(rgw.parentElement || rgw);

    Array.prototype.forEach.call(app.querySelectorAll('details.ux-acc'), function (d) {
      if (accIsOld(d)) hide(d);
    });

    Array.prototype.forEach.call(app.querySelectorAll('.card'), function (c) {
      var h = c.querySelector('h2');
      if (h && /متصدرين كل دوري/.test(h.textContent)) hide(c);
    });
  }

  var t = null;
  function schedule() {
    clearTimeout(t);
    t = setTimeout(apply, 60);
  }

  function boot() {
    schedule();
    window.addEventListener('hashchange', schedule);
    var app = document.getElementById('app');
    if (app && window.MutationObserver) {
      new MutationObserver(schedule).observe(app, { childList: true, subtree: false });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
