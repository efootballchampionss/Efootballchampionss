/* store.js — تبويب المتجر على النسخة التجريبية: شحن + حسابات (فري فاير/ببجي/إيفوتبول).
   إضافي بالكامل. الدفع يدوي (فودافون كاش/انستاباي) — الطلب بيفتح واتساب المنظم.
   رقم الواتساب placeholder لحد ما يتبعت الرقم الرسمي: غيّر ORG_WA تحت. */
(function () {
  'use strict';
  if (window.__efcStore) return; window.__efcStore = 1;
  var ORG_WA = '200000000000'; // PLACEHOLDER — يتبدل برقم المنظم الرسمي قبل النقل للموقع الرئيسي

  var GAMES = [
    { k: 'ff', t: 'فري فاير', i: '🔥', logo: null }, // مفيش ملف لوجو رسمي نضيف متاح — أيقونة بديلة
    { k: 'pb', t: 'ببجي', i: '🔫', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/PUBG_Studios_Logo.svg?width=240' },
    { k: 'ef', t: 'إيفوتبول', i: '⚽', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/EFootball_colored_logo.svg?width=240' }
  ];
  function gicon(g, big) {
    if (g.logo) return '<img src="' + g.logo + '" alt="' + g.t + '" style="height:' + (big ? '46px' : '18px') + ';vertical-align:middle;filter:drop-shadow(0 1px 3px #0008)" onerror="this.outerHTML=\'' + g.i + '\'">';
    return '<span style="font-size:' + (big ? '2rem' : '1rem') + '">' + g.i + '</span>';
  }
  var TOPUP = {
    ff: [['💎 100 جوهرة', '٤٥ جنيه'], ['💎 310 جوهرة', '١٣٠ جنيه'], ['💎 520 جوهرة', '٢١٥ جنيه'], ['💎 1060 جوهرة', '٤٣٠ جنيه']],
    pb: [['🪙 60 شدة UC', '٤٥ جنيه'], ['🪙 325 شدة UC', '٢٢٠ جنيه'], ['🪙 660 شدة UC', '٤٤٠ جنيه']],
    ef: [['🪙 100 كوينز', '٤٠ جنيه'], ['🪙 550 كوينز', '٢٠٠ جنيه'], ['🪙 1050 كوينز', '٣٨٠ جنيه']]
  };
  var ACCOUNTS = {
    ff: [['حساب فري فاير لفل عالي', 'تفاصيل وسعر عند الطلب'], ['حساب فري فاير نادر السكنات', 'تفاصيل وسعر عند الطلب']],
    pb: [['حساب ببجي كونكر', 'تفاصيل وسعر عند الطلب'], ['حساب ببجي سيزونات قديمة', 'تفاصيل وسعر عند الطلب']],
    ef: [['حساب إيفوتبول أيكونز', 'تفاصيل وسعر عند الطلب'], ['حساب إيفوتبول فريق قوي', 'تفاصيل وسعر عند الطلب']]
  };

  var css = document.createElement('style');
  css.textContent = [
    '#st-page{position:fixed;inset:0;z-index:9000;background:#071733;overflow-y:auto;font-family:Alexandria,Tahoma,sans-serif;color:#fff;direction:rtl;padding:14px 14px 90px;display:none}',
    '#st-page.on{display:block}',
    '.st-wrap{max-width:520px;margin:0 auto}',
    '.st-h1{margin:6px 0 2px;font-size:1.3rem;color:#f0c24a;font-weight:800;text-align:center}',
    '.st-sub{text-align:center;color:#b9cdee;font-size:.85rem;margin:0 0 14px}',
    '.st-seg{display:flex;background:#0b1f4a;border:1px solid #f0c24a55;border-radius:14px;padding:4px;margin-bottom:12px}',
    '.st-seg button{flex:1;background:none;border:0;color:#b9cdee;font:inherit;font-weight:800;padding:9px;border-radius:10px;cursor:pointer;font-size:.95rem}',
    '.st-seg button.on{background:#f0c24a;color:#071733}',
    '.st-games{display:flex;gap:8px;justify-content:center;margin-bottom:14px}',
    '.st-g{background:#122c5e;border:1.5px solid #ffffff26;color:#fff;border-radius:999px;padding:8px 16px;font:inherit;font-weight:700;font-size:.9rem;cursor:pointer}',
    '.st-g.on{background:#f0c24a;color:#071733;border-color:#f0c24a}',
    '.st-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}',
    '.st-item{background:#0b1f4a;border:1px solid #f0c24a44;border-radius:16px;padding:14px 12px;text-align:center}',
    '.st-item b{display:block;font-size:1rem;margin-bottom:2px}',
    '.st-item .pr{color:#f0c24a;font-weight:800;font-size:.95rem;display:block;margin-bottom:10px}',
    '.st-item .ask{background:#f0c24a;color:#071733;border:0;border-radius:10px;padding:8px 0;width:100%;font:inherit;font-weight:800;cursor:pointer;font-size:.9rem;text-decoration:none;display:block}',
    '.st-pay{background:#0b1f4a;border:1px solid #ffffff22;border-radius:16px;padding:12px;text-align:center;margin-bottom:14px}',
    '.st-pay h4{margin:0 0 8px;font-size:.85rem;color:#b9cdee;font-weight:700}',
    '.st-badges{display:flex;gap:10px;justify-content:center}',
    '.st-badge{border-radius:10px;padding:8px 14px;font-weight:800;font-size:.85rem;color:#fff}',
    '.st-vf{background:#e60000}.st-ip{background:linear-gradient(135deg,#6d28d9,#0ea5e9)}',
    '.st-note{color:#b9cdee;font-size:.78rem;text-align:center;margin:0 0 16px;line-height:1.9}',
    '.st-guides{display:block;text-align:center;background:transparent;border:1.5px solid #f0c24a;color:#f0c24a;border-radius:12px;padding:11px;font:inherit;font-weight:800;text-decoration:none;font-size:.95rem}'
  ].join('');
  document.head.appendChild(css);

  var st = { game: 'ef', list: 'topup' };
  var page = document.createElement('div'); page.id = 'st-page';

  function waLink(text) { return 'https://wa.me/' + ORG_WA + '?text=' + encodeURIComponent(text); }
  function render() {
    var game = GAMES.filter(function (g) { return g.k === st.game; })[0];
    var items = (st.list === 'topup' ? TOPUP : ACCOUNTS)[st.game];
    var html = '<div class="st-wrap">' +
      '<h1 class="st-h1">🛍️ المتجر</h1>' +
      '<p class="st-sub">شحن وحسابات — الدفع فودافون كاش أو انستاباي</p>' +
      '<div class="st-seg">' +
      '<button type="button" data-l="topup" class="' + (st.list === 'topup' ? 'on' : '') + '">⚡ شحن</button>' +
      '<button type="button" data-l="acc" class="' + (st.list === 'acc' ? 'on' : '') + '">👤 حسابات</button>' +
      '</div>' +
      '<div class="st-games">' + GAMES.map(function (g) {
        return '<button type="button" class="st-g' + (g.k === st.game ? ' on' : '') + '" data-g="' + g.k + '">' + gicon(g) + ' ' + g.t + '</button>';
      }).join('') + '</div>' +
      '<div style="text-align:center;margin:2px 0 12px">' + gicon(game, true) + '</div>' +
      '<div class="st-grid">' + items.map(function (it) {
        var msg = 'أهلًا، عايز أطلب من متجر eFootball Champions: ' + it[0] + ' (' + game.t + ')';
        return '<div class="st-item"><b>' + it[0] + '</b><span class="pr">' + it[1] + '</span>' +
          '<a class="ask" href="' + waLink(msg) + '" target="_blank" rel="noopener">اطلب 🟢</a></div>';
      }).join('') + '</div>' +
      '<div class="st-pay"><h4>طرق الدفع</h4><div class="st-badges">' +
      '<span class="st-badge st-vf">فودافون كاش</span><span class="st-badge st-ip">InstaPay انستاباي</span>' +
      '</div></div>' +
      '<p class="st-note">الدفع يدوي: بعد ما تطلب على واتساب، المنظم هيبعتلك رقم المحفظة، تحوّل وتبعت صورة التحويل — والطلب يوصلك على طول. ⚡</p>' +
      '<a class="st-guides" href="#guides">📚 شروحات البطولة</a>' +
      '</div>';
    page.innerHTML = html;
    page.querySelectorAll('.st-seg button').forEach(function (b) {
      b.onclick = function () { st.list = b.getAttribute('data-l'); render(); };
    });
    page.querySelectorAll('.st-g').forEach(function (b) {
      b.onclick = function () { st.game = b.getAttribute('data-g'); render(); };
    });
  }
  function syncNav() {
    var a = document.querySelector('#nav a[href="#guides"]');
    if (a && !a.__store) {
      a.__store = 1;
      a.classList.add('st-navstore');
      a.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); location.hash = '#store'; }, true);
      var ic = a.querySelector('svg, img, i'); if (ic) ic.style.display = 'none';
      if (!a.querySelector('.st-navic')) {
        var s = document.createElement('span'); s.className = 'st-navic'; s.textContent = '🛍️'; s.style.fontSize = '1.15rem';
        a.insertBefore(s, a.firstChild);
      }
      [].slice.call(a.children).forEach(function (ch) { if (!ch.classList || (!ch.classList.contains('st-navic') && !ch.classList.contains('st-navlbl'))) ch.style.display = 'none'; });
      a.childNodes.forEach(function (n) { if (n.nodeType === 3) n.nodeValue = ''; });
      var t = a.querySelector('.st-navlbl'); if (!t) { t = document.createElement('span'); t.className = 'st-navlbl'; a.appendChild(t); }
      t.textContent = 'المتجر';
    }
  }
  function onHash() {
    var on = location.hash === '#store';
    page.classList.toggle('on', on);
    if (on) { render(); window.scrollTo(0, 0); page.scrollTop = 0; }
    document.querySelectorAll('#nav a').forEach(function (a) {
      if (a.classList.contains('st-navstore')) { a.classList.toggle('on', on); }
      else if (on) { a.classList.remove('on'); }
    });
  }
  document.body.appendChild(page);
  window.addEventListener('hashchange', onHash);
  try { new MutationObserver(function () { syncNav(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  syncNav(); onHash();
})();
