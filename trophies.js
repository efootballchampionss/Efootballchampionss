/* trophies.js - قسم "البطولات" في البروفايل: لوجو الدوري/الكأس/الدرع اللي اللاعب كسبه + ×العدد.
   إضافي بالكامل: قراءة بس من جدول badge_awards (مفيش أي تعديل في الداتا).
   للتراجع: شيل سطر السكريبت ده من index.html. */
(function () {
  'use strict';
  if (window.__trophies) return; window.__trophies = 1;
  var LEAGUES = [
    ['champ_en', 'epl', 'الدوري الإنجليزي'], ['champ_es', 'laliga', 'الدوري الإسباني'],
    ['champ_it', 'seriea', 'الدوري الإيطالي'], ['champ_pt', 'ligaport', 'الدوري البرتغالي'],
    ['champ_fr', 'ligue1', 'الدوري الفرنسي'], ['champ_de', 'bundes', 'الدوري الألماني']
  ];
  var CUPS = [['champ_elite', 'e', 'كأس النخبة'], ['champ_super', 's', 'درع السوبر']];
  function g(n) { try { return (0, eval)('typeof ' + n + '!=="undefined"?' + n + ':null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bnk(s) { return String(s || '').trim().toLowerCase(); }

  var css = document.createElement('style');
  css.textContent = [
    '.trph{background:linear-gradient(180deg,#0f2c63,#0a2250);border:1px solid #f0c24a55;border-radius:16px;padding:14px 12px 12px;margin:12px 0;color:#fff;font-family:inherit}',
    '.trph h2{margin:0 0 12px;font-size:1.05rem;color:#f0c24a;font-weight:800;text-align:right}',
    '.trph-g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 10px}',
    '.trph-t{position:relative;text-align:center;padding-top:4px}',
    '.trph-i{position:relative;height:84px;border-radius:14px;display:flex;align-items:center;justify-content:center;border:1px solid #f0c24a88;box-shadow:0 4px 12px #0006}',
    '.trph-i.lg{background:linear-gradient(160deg,#fff,#dfe8f7)}',
    '.trph-i.cp{background:#06163a;overflow:hidden}',
    '.trph-i img{max-width:84%;max-height:70px;object-fit:contain}',
    '.trph-i.cp img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:cover}',
    '.trph-n{position:absolute;top:-9px;inset-inline-end:-6px;z-index:2;min-width:34px;background:#f0c24a;color:#0a2250;font-weight:900;font-size:.9rem;padding:2px 9px;border-radius:12px;direction:ltr;font-family:Arial,sans-serif;box-shadow:0 2px 8px #0009;border:2px solid #0a2250}',
    '.trph-l{font-size:.72rem;margin-top:7px;font-weight:700;color:#e8f0fc;line-height:1.3}',
    '.trph-e{font-size:.8rem;color:#b9cdee;text-align:center;padding:6px 0}'
  ].join('');
  document.head.appendChild(css);

  var cache = { at: 0, rows: null, pr: null }, imgs = null, imgP = null;
  function awards() {
    if (cache.rows && Date.now() - cache.at < 60000) return Promise.resolve(cache.rows);
    if (cache.pr) return cache.pr;
    var KEY = g('KEY'), SB = g('SB');
    cache.pr = fetch(SB + '/rest/v1/badge_awards?select=player_name,badge_key&limit=2000', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
      .then(function (x) { cache.rows = x; cache.at = Date.now(); cache.pr = null; return x; });
    return cache.pr;
  }
  function loadImgs() {
    if (imgs) return Promise.resolve(imgs);
    if (imgP) return imgP;
    function txt(u) { return fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }); }
    imgP = Promise.all([txt('lgc.js'), txt('cupimg-e.js'), txt('cupimg-s.js')]).then(function (t) {
      var o = { L: {}, e: '', s: '' };
      var m = /LOGOS\s*=\s*(\{[\s\S]*?\});/.exec(t[0]);
      if (m) { try { o.L = JSON.parse(m[1]); } catch (e) { } }
      var a = /"(data:image\/[a-z]+;base64,[^"]+)"/.exec(t[1]); if (a) o.e = a[1];
      var b = /"(data:image\/[a-z]+;base64,[^"]+)"/.exec(t[2]); if (b) o.s = b[1];
      imgs = o; return o;
    });
    return imgP;
  }
  function build(name, mine) {
    return Promise.all([awards(), loadImgs()]).then(function (r) {
      var key = bnk(name), cnt = {};
      r[0].forEach(function (a) { if (bnk(a.player_name) === key && /^champ_/.test(a.badge_key)) cnt[a.badge_key] = (cnt[a.badge_key] || 0) + 1; });
      var im = r[1], tiles = [];
      LEAGUES.forEach(function (d) { if (cnt[d[0]] && im.L[d[1]]) tiles.push(['lg', im.L[d[1]], cnt[d[0]], d[2]]); });
      CUPS.forEach(function (d) { if (cnt[d[0]] && im[d[1]]) tiles.push(['cp', im[d[1]], cnt[d[0]], d[2]]); });
      if (!tiles.length && !mine) return null;
      var el = document.createElement('div'); el.className = 'trph'; el.setAttribute('data-trph', key);
      el.innerHTML = '<h2>🏆 البطولات</h2>' + (tiles.length ? '<div class="trph-g">' + tiles.map(function (t) {
        return '<div class="trph-t"><span class="trph-n">×' + t[2] + '</span><div class="trph-i ' + t[0] + '"><img src="' + t[1] + '" alt=""></div><div class="trph-l">' + esc(t[3]) + '</div></div>';
      }).join('') + '</div>' : '<div class="trph-e">لسه مفيش ألقاب. أول لقب هيظهر هنا بلوجو البطولة ورقمه.</div>');
      return el;
    });
  }

  var busy = false;
  function pass() {
    if (busy) return; busy = true;
    var jobs = [];
    // 1) صفحة بروفايل لاعب تاني (الاختيار من القائمة) أو صفحة حسابي
    var pfs = document.getElementById('pfs');
    if (pfs && pfs.closest('.card')) {
      var card = pfs.closest('.card'), nm = pfs.value;
      if (!(card.nextElementSibling && card.nextElementSibling.getAttribute('data-trph') === bnk(nm)) && nm) {
        if (card.nextElementSibling && card.nextElementSibling.classList.contains('trph')) card.nextElementSibling.remove();
        jobs.push(build(nm, false).then(function (el) { if (el && card.isConnected) card.after(el); }));
      }
    } else {
      var pw = Array.prototype.slice.call(document.querySelectorAll('button')).filter(function (b) { return /pwm\(/.test(b.getAttribute('onclick') || ''); })[0];
      var PL = g('PL');
      if (pw && PL && PL.name && !(pw.previousElementSibling && pw.previousElementSibling.classList.contains('trph') && pw.previousElementSibling.getAttribute('data-trph') === bnk(PL.name))) {
        var old = pw.previousElementSibling; if (old && old.classList.contains('trph')) old.remove();
        jobs.push(build(PL.name, true).then(function (el) { if (el && pw.isConnected) pw.before(el); }));
      }
    }
    // 2) شيت بروفايل اللاعب (دوس على اسم لاعب)
    var pc = document.querySelector('.pp-card .pp-name');
    if (pc) {
      var host = pc.closest('.pp-card'), n2 = pc.textContent;
      if (!host.querySelector('.trph')) {
        jobs.push(build(n2, false).then(function (el) {
          if (!el || host.querySelector('.trph')) return;
          el.style.margin = '0 0 14px';
          var grid = host.querySelector('.pp-grid'); if (grid) grid.after(el); else host.appendChild(el);
        }));
      }
    }
    Promise.all(jobs).catch(function () { }).then(function () { busy = false; });
  }
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(pass, 250); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(pass, 800);
})();
