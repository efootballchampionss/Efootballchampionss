/* home49.js — الرئيسية = إعلان البطولة 49 (النظام السويسري)
   بيشتغل بعد ما app.js يرسم أي صفحة: بيحط البوستر فوق على الرئيسية، وبيشيل
   من الواجهة نهائيًا (remove من الـ DOM، من غير أي لمس للداتا) كل أثر لموسم 47
   القديم: كأس النخبة، درع السوبر، تبويبات الموسم، كارت القفل، جوايز بوشكاش،
   أقوى اللاعبين، متصدرين المستويات، وقسم «ده أنا».
   الصفحات القديمة (elite-cup.html / super-shield.html) بتحوّل على index.html. */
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
      'background:#0b2e63;box-shadow:0 8px 26px #00000066;overflow-anchor:none}' +
      '#h49-frame,#h49-cta,#app{overflow-anchor:none}' +
      '#h49 picture,#h49 img{display:block;width:100%;height:auto}' +
      '@media (max-width:600px){#h49{margin:8px 0 12px;border-radius:16px}}' +
      /* إخفاء فوري للحظات اللي قبل الشيل النهائي (منع الوميض) */
      '#app,#app>*,main.w.pg,.w.pg{min-height:0!important}' +
      '#app .chips,' +
      '#app .tt,' +
      '#app .fxp-homelock,' +
      '#app .fxp-champs,' +
      '#app #pkHome,' +
      '#app #claim,' +
      '#app a[href*="puskas"],' +
      '#app a[href="#elo"],' +
      '#app a[href*="elite-cup"],' +
      '#app a[href*="super-shield"],' +
      'body.h49-home #app .hero{display:none!important}' +
      /* أي حاجة اتشالت بالـ JS بتتشال من الـ DOM خلاص */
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
      'window.addEventListener("load",h);setTimeout(h,250);setTimeout(h,700);setTimeout(h,1500);' +
      'if(document.fonts&&document.fonts.ready){document.fonts.ready.then(h).catch(function(){});}' +
      'document.addEventListener("click",function(){setTimeout(h,60);setTimeout(h,380);},true);' +
      'window.addEventListener("transitionend",function(){setTimeout(h,30);},true);\u003c/script>' +
      '</body></html>';
    fr.srcdoc = inner;
    sec.appendChild(fr);
    /* الإعلان بيتحط برّه #app: app.js بيعيد رسم #app باستمرار، وكل إعادة رسم كانت
       بتشيل الإطار وتعيد إدخاله (reload) فيرجع ارتفاعه 1250px من جديد = رعشة مستمرة. */
    sec.className = 'w';
    var host = app.parentNode || app;
    host.insertBefore(sec, app);
    window.addEventListener('message', function (e) {
      if (!e.data || typeof e.data.h49 !== 'number') return;
      var want = Math.max(420, Math.ceil(e.data.h49) + 4);
      var cur = parseFloat(fr.style.height) || 0;
      if (Math.abs(want - cur) < 3) return;  /* نفس الارتفاع: مفيش أي لمس للـ DOM */
      fr.style.height = want + 'px';
    });
    return true;
  }

  function hero(app) {
    var host = app.parentNode || app;
    if (interactive(app)) {
      var ex = document.getElementById('h49');
      if (ex && ex.parentNode !== host) host.insertBefore(ex, app);
      var c = document.getElementById('h49-cta');
      if (c && ex && c.parentNode !== host) host.insertBefore(c, ex.nextSibling);
      return;
    }
    var existing = document.getElementById('h49');
    if (existing) {
      if (existing.parentNode !== host) host.insertBefore(existing, app);
      return;
    }
    var sec = document.createElement('section');
    sec.id = 'h49';
    sec.innerHTML =
      '<picture>' +
      '<source media="(max-width:600px)" srcset="49-story.png">' +
      '<img src="49-square.png" alt="البطولة 49 — النظام السويسري · ٦٤ لاعب · ٥ جولات">' +
      '</picture>';
    sec.className = 'w';
    host.insertBefore(sec, app);
  }

  function cta(app) {
    var host = app.parentNode || app;
    var have = document.getElementById('h49-cta');
    if (have) { if (have.parentNode !== host) host.insertBefore(have, app); return; }
    var d = document.createElement('div');
    d.id = 'h49-cta';
    d.className = 'w';
    d.innerHTML = '<a href="49-register.html" style="display:block;text-align:center;margin:12px 0 18px;' +
      'padding:15px 12px;border-radius:16px;background:#f0c24a;color:#08122a;font-weight:900;font-size:17px;' +
      'text-decoration:none;box-shadow:0 6px 18px #00000055">سجّل في البطولة 49</a>';
    var h = document.getElementById('h49');
    if (h && h.parentNode === host) host.insertBefore(d, h.nextSibling);
    else host.insertBefore(d, app);
  }

  var CUP_RE = /كأس\s*النخبة|درع\s*السوبر|كأس\s*السوبر|الكأس\s*والسوبر|elite-?cup|super-?shield/i;
  var AWARD_RE = /جايزة\s*بوشكاش|جائزة\s*بوشكاش|أقوى\s*اللاعبين/;
  var BLOCK_RE = /متصدرين\s*المستويات|متصدرين\s*كل\s*دوري/;
  var OLD48_RE = /موسم\s*(٤٨|48)/;
  var OLD47_RE = /موسم\s*(٤٧|47)/;

  function each(list, fn) { Array.prototype.slice.call(list).forEach(fn); }

  function hide(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.getAttribute('data-h49-off') === '1') return;
    el.setAttribute('data-h49-off', '1');
    el.style.setProperty('display', 'none', 'important');
  }

  /* يخفي العنصر، ولو هو جزء من كارت صغير يخفي الكارت كله */
  function hideUp(el, maxLen) {
    if (!el || !el.parentNode) return;
    var c = el.closest ? el.closest('.card, details.ux-acc, li') : null;
    if (c && c !== document.getElementById('app') && !c.querySelector('#h49') &&
        ((c.innerText || '').length <= (maxLen || 600))) { hide(c); return; }
    hide(el);
  }

  /* إخفاء كل أثر للموسم القديم — بالستايل مش بحذف النود، لأن app.js بيعيد رسم
     نفس العناصر وده كان بيعمل لوب إعادة رسم لا نهائي. مفيش أي حاجة بتظهر للمستخدم. */
  function hideOld(app) {
    var home = route() === 'home';

    each(app.querySelectorAll('.tt, .chips, .fxp-homelock, .fxp-champs, #pkHome, #claim, [data-claim], a[href="#claim"], a[href*="puskas"], a[href="#elo"], a[href*="elite-cup"], a[href*="super-shield"]'), hide);
    each(app.querySelectorAll('details.ux-acc'), function (d) {
      var sm = d.querySelector('summary');
      var st = ((sm ? sm.innerText : d.innerText) || '').replace(/\s+/g, ' ').trim();
      if (st.length <= 60 && CUP_RE.test(st)) hide(d);
    });

    each(app.querySelectorAll('.card, details, a, button, section, p, li, span, h1, h2, h3, div'), function (el) {
      if (!el.isConnected || !el.parentNode) return;
      var t = (el.innerText || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 400) return;
      if (CUP_RE.test(t)) { hideUp(el); return; }
      if (BLOCK_RE.test(t)) { hideUp(el); return; }
      if (OLD48_RE.test(t)) { hideUp(el); return; }
      if (t.length <= 120 && OLD47_RE.test(t)) { hideUp(el, 400); return; }
      if (home && AWARD_RE.test(t)) hideUp(el);
    });

    each(app.querySelectorAll('p, div, span, small, b'), function (el) {
      if (el.children.length || !el.isConnected) return;
      if ((el.textContent || '').indexOf('ده أنا') > -1) hideUp(el, 400);
    });
  }

  /* صفحة «الأفضل»: تتفرّغ من كل جوايز موسم ٤٧ وتفضل برسالة واحدة نظيفة */
  function bestClean(app) {
    each(app.children, function (c) { if (c.id !== 'h49-bestnotice') hide(c); });
    if (document.getElementById('h49-bestnotice')) return;
    var d = document.createElement('section');
    d.id = 'h49-bestnotice';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'margin:14px 0;padding:26px 16px;border-radius:18px;background:#0b2e63;' +
      'border:2px solid #f0c24a;text-align:center;color:#f5e6b8;font-weight:800;font-size:17px;line-height:2';
    d.textContent = 'جوائز الموسم هتتعلن بعد نهاية البطولة ٤٩';
    app.insertBefore(d, app.firstElementChild || null);
  }

  /* رسالة واضحة بدل الصفحة البيضاء */
  function notice(app, id, text) {
    if (document.getElementById(id)) return;
    var d = document.createElement('section');
    d.id = id;
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'margin:14px 0;padding:26px 16px;border-radius:18px;background:#0b2e63;' +
      'border:2px solid #f0c24a;text-align:center;color:#f5e6b8;font-weight:800;font-size:17px;line-height:2';
    d.textContent = text;
    /* برّه #app: الموقع بيخفي كل ولاد #app لما الصفحة تبقى فاضية */
    var host = app.parentElement || app;
    if (host === app) app.insertBefore(d, app.firstElementChild || null);
    else app.parentNode.insertBefore(d, app.nextSibling);
  }

  function standingsClean(app) {
    /* لو فيه أي جدول/تبويب دوري ظاهر فعلاً، الصفحة مش فاضية */
    var hasContent = false;
    each(app.querySelectorAll('table, .lgc-pn, .tabs, .card'), function (el) {
      if (hasContent) return;
      if (getComputedStyle(el).display === 'none') return;
      var r = el.getBoundingClientRect();
      if (r.height < 5 || r.width < 5) return;
      if ((el.innerText || '').replace(/\s+/g, '').length < 10) return;
      hasContent = true;
    });
    if (hasContent) return;
    notice(app, 'h49-standnotice', 'الترتيب هيفتح مع بداية البطولة ٤٩');
  }

  function apply() {
    var home = route() === 'home';
    document.body.classList.toggle('h49-home', home);
    var app = document.getElementById('app');
    if (!app || !app.children.length) return;

    styles();
    hideOld(app);
    var standNotice = document.getElementById('h49-standnotice');
    if (standNotice && route() !== 'standings') standNotice.parentNode.removeChild(standNotice);
    if (route() === 'thebest') { bestClean(app); return; }
    if (route() === 'standings') { standingsClean(app); return; }
    if (!home) return;

    hero(app);
    cta(app);
  }

  var t = null;
  /* مفيش إعادة جدولة للطلب المعلّق — لو الصفحة بتتغير باستمرار الطلب القديم بيلغي
     نفسه وما بيتنفذش أبدًا، فبنخلي أول طلب هو اللي ينفّذ. */
  function schedule() {
    if (t) return;
    t = setTimeout(function () { t = null; apply(); }, 120);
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
    window.addEventListener('load', schedule);
    /* app.js بيعيد رسم #app أكتر من مرة، فبنراقب الصفحة كلها مش #app بس */
    if (window.MutationObserver) {
      var mine = function (n) { return n && n.nodeType === 1 && (n.id === 'h49' || n.id === 'h49-cta'); };
      new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i], skip = true;
          if (r.target && (r.target.id === 'h49' || r.target.id === 'h49-cta')) continue;
          for (var j = 0; j < r.addedNodes.length; j++) if (!mine(r.addedNodes[j])) skip = false;
          for (var k = 0; k < r.removedNodes.length; k++) if (!mine(r.removedNodes[k])) skip = false;
          if (skip) continue;
          schedule(); return;
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
    /* شبكة أمان: مراجعة دورية خفيفة */
    setInterval(function () { if (!document.hidden) schedule(); }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
