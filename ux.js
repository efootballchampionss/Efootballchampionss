/* معاينة تصميم أبسط للاعب. بتشتغل فوق الموقع، مبتغيرش أي وظيفة ولا بيانات. */
(function () {
  'use strict';
  if (window.__ux) return; window.__ux = 1;
  var NOTE = { 177: 'مؤجل لحد نهاية الجولة 6' };
  function g(name) { try { return (0, eval)('typeof ' + name + '!=="undefined"?' + name + ':null'); } catch (e) { return null; } }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function rest(path) {
    var sb = g('SB'), k = g('KEY');
    return fetch(sb + '/rest/v1/' + path, { headers: { apikey: k, Authorization: 'Bearer ' + k } }).then(function (r) { return r.json(); });
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  var state = { sched: null, tick: null };
  function curRound(s) {
    var now = Date.now(), i, r;
    for (i = 0; i < s.length; i++) { r = s[i]; if (now >= Date.parse(r.opens_at) && now < Date.parse(r.closes_at)) return r; }
    return null;
  }
  function stripEl(s, PL) {
    var box = el('div', 'ux-top');
    var hi = el('div', 'ux-hi', PL ? 'أهلاً يا ' + PL.name + ' 👋' : 'أهلاً بيك في أبطال إيفوتبول 👋');
    hi.appendChild(el('small', '', PL ? 'كل اللي محتاجه قدامك هنا' : 'سجّل دخولك وشوف ماتشك والترتيب'));
    box.appendChild(hi);
    var cur = s && curRound(s);
    var dots = el('div', 'ux-dots');
    if (s) {
      s.forEach(function (r) {
        var i = el('i'); var now = Date.now();
        if (now >= Date.parse(r.closes_at)) i.className = 'd';
        else if (cur && cur.round === r.round) i.className = 'n';
        dots.appendChild(i);
      });
    }
    if (cur) {
      var pill = el('div', 'ux-round');
      pill.appendChild(el('span', '', 'الجولة ' + cur.round + ' من ' + s.length + ' · بتقفل بعد'));
      var b = el('b', '', '--:--:--'); b.id = 'uxcd'; pill.appendChild(b);
      box.appendChild(pill);
      clearInterval(state.tick);
      var end = Date.parse(cur.closes_at);
      var upd = function () {
        var x = Math.max(0, Math.floor((end - Date.now()) / 1000));
        var hh = Math.floor(x / 3600), mm = Math.floor(x % 3600 / 60), ss = x % 60;
        var e2 = document.getElementById('uxcd'); if (e2) e2.textContent = two(hh) + ':' + two(mm) + ':' + two(ss);
      };
      upd(); state.tick = setInterval(upd, 1000);
    }
    box.appendChild(dots);
    return box;
  }
  function meCard(PL, s) {
    var card = el('div', 'card ux-me');
    card.appendChild(el('small', '', 'ماتشك الجاي'));
    var h = el('h2', '', 'بحمّل ماتشك...'); card.appendChild(h);
    var p = el('p', '', ''); card.appendChild(p);
    var bt = el('div', 'ux-btns');
    var a1 = el('a', 'btn', '📲 افتح الماتش وكلّمه'); a1.href = '#fixtures';
    var a2 = el('a', 'btn sec', '📝 سجّل النتيجة'); a2.href = '#fixtures';
    bt.appendChild(a1); bt.appendChild(a2); card.appendChild(bt);
    var st = el('div', 'ux-st', ''); card.appendChild(st);
    rest('matches?select=id,league_id,round,home_id,away_id,home_goals,away_goals&or=(home_id.eq.' + PL.id + ',away_id.eq.' + PL.id + ')&order=round').then(function (ms) {
      if (!Array.isArray(ms)) throw 0;
      var w = 0, d = 0, l = 0, pts = 0;
      ms.forEach(function (m) {
        if (m.home_goals == null) return;
        var mine = m.home_id === PL.id ? m.home_goals : m.away_goals, th = m.home_id === PL.id ? m.away_goals : m.home_goals;
        if (mine > th) { w++; pts += 3; } else if (mine === th) { d++; pts += 1; } else l++;
      });
      st.appendChild(document.createTextNode('نقطك '));
      st.appendChild(el('b', '', String(pts)));
      st.appendChild(document.createTextNode(' · لعبت ' + (w + d + l)));
      var sm2 = el('div', '', 'فوز ' + w + ' · تعادل ' + d + ' · خسارة ' + l); sm2.style.cssText = 'font-size:.8rem;color:#b9cdee;margin-top:2px'; st.appendChild(sm2);
      var nx = ms.filter(function (m) { return m.home_goals == null; })[0];
      if (!nx) {
        h.textContent = 'خلصت ماتشاتك المفتوحة 👏';
        p.textContent = 'ماتشك الجاي هيظهر هنا أول ما الجولة الجاية تفتح الساعة 10 م';
        bt.style.display = 'none';
        return;
      }
      var oid = nx.home_id === PL.id ? nx.away_id : nx.home_id;
      return rest('players?select=id,name&id=eq.' + oid).then(function (ps) {
        var on = (ps && ps[0] && ps[0].name) || 'خصمك';
        h.textContent = '';
        h.appendChild(document.createTextNode(PL.name)); h.appendChild(el('em', '', '⚔️')); h.appendChild(document.createTextNode(on));
        p.textContent = 'الجولة ' + nx.round + (NOTE[nx.id] ? ' · ' + NOTE[nx.id] : ' · العب قبل 10 م');
      });
    }).catch(function () { h.textContent = PL.name; p.textContent = 'افتح صفحة المباريات تشوف ماتشك.'; });
    return card;
  }
  function acc(card, title, sum) {
    var d = el('details', 'card ux-acc');
    var s = el('summary'); s.appendChild(document.createTextNode(title));
    if (sum) s.appendChild(el('span', 'ux-sum', sum));
    var inn = el('div', 'ux-in');
    while (card.firstChild) inn.appendChild(card.firstChild);
    d.appendChild(s); d.appendChild(inn);
    card.parentNode.replaceChild(d, card);
    return d;
  }
  var busy = false;
  function build(s) {
    var app = document.getElementById('app'); if (!app || busy) return;
    var h = location.hash || '#home'; if (h !== '#home') return;
    if (app.getAttribute('data-ux') || !app.querySelector('.hero')) return;
    busy = true;
    try {
      var PL = g('PL'); var kids = [].slice.call(app.children);
      var byH = function (t) { return kids.filter(function (k) { var x = k.querySelector('h2'); return x && x.textContent.indexOf(t) >= 0; })[0]; };
      var tabs = kids[0];
      var audio = kids.filter(function (k) { return /اسمع شرح النظام/.test(k.textContent) && k.textContent.length < 120; })[0];
      var inst = byH('ثبّت التطبيق');
      var hero = app.querySelector('.hero'), chips = app.querySelector('.chips');
      var anchor = tabs;
      var strip = stripEl(s, PL);
      app.insertBefore(strip, anchor.nextSibling);
      var after = strip;
      if (PL) { var mc = meCard(PL, s); app.insertBefore(mc, after.nextSibling); after = mc; }
      else {
        var cta = el('div', 'ux-cta');
        var b1 = el('a', 'btn', '🔑 دخول / حساب جديد'); b1.href = '#home'; b1.addEventListener('click', function (e) { e.preventDefault(); try { (0, eval)('openLogin()'); } catch (x) {} });
        var b2 = el('a', 'btn sec', '🏅 شوف الترتيب'); b2.href = '#standings';
        cta.appendChild(b1); cta.appendChild(b2); app.insertBefore(cta, after.nextSibling); after = cta;
      }
      if (!PL && hero) { hero.style.padding = '6px 0 0'; var im0 = hero.querySelector('img'); if (im0) { im0.style.width = '84px'; im0.style.height = '84px'; } app.insertBefore(hero, after.nextSibling); after = hero; if (chips) { app.insertBefore(chips, after.nextSibling); after = chips; } hero = null; chips = null; }
      var lead = byH('متصدرين كل دوري'), elo = kids.filter(function (k) { return /أقوى اللاعبين \(Elo\)/.test(k.textContent) && k.tagName === 'A'; })[0], lev = byH('متصدرين المستويات');
      [lead, elo, lev].forEach(function (x) { if (x) { app.insertBefore(x, after.nextSibling); after = x; } });
      if (hero) { hero.style.padding = '6px 0 0'; var im = hero.querySelector('img'); if (im) { im.style.width = '84px'; im.style.height = '84px'; } app.insertBefore(hero, after.nextSibling); after = hero; if (chips) { app.insertBefore(chips, after.nextSibling); after = chips; } }
      var t = el('div', 'ux-sec-t', 'عن البطولة'); app.insertBefore(t, after.nextSibling); after = t;
      var defs = [['التسجيل', 'التسجيل والموسم الجاي'], ['نظام الدوري', 'نظام الدوري والنقط'], ['مواعيد الجولات', 'مواعيد الجولات'], ['بعد الدوري', 'الكأس والسوبر']];
      defs.forEach(function (df) { var c = byH(df[0]); if (c) { var d = acc(c, df[1]); app.insertBefore(d, after.nextSibling); after = d; } });
      var f = byH('تابعنا'); if (f) { app.insertBefore(f, after.nextSibling); after = f; }
      var hp = el('details', 'card ux-acc'); var sm = el('summary', '', 'مساعدة وتثبيت التطبيق'); var hi = el('div', 'ux-in');
      [audio, inst].forEach(function (x) { if (x) { x.style.margin = '10px 0'; hi.appendChild(x); } });
      hp.appendChild(sm); hp.appendChild(hi); app.insertBefore(hp, after.nextSibling);
      [].slice.call(document.querySelectorAll('nav a span')).forEach(function (sp) { if (sp.textContent.trim() === 'The Best') sp.textContent = 'الأفضل'; });
      app.setAttribute('data-ux', '1');
    } catch (e) { try { console.warn('ux', e); } catch (x) {} }
    busy = false;
  }
  function ribbon() {
    var r = el('div', '', ''); r.style.cssText = 'background:#d9a93a;color:#041c47;text-align:center;font-weight:800;font-size:.82rem;padding:6px 10px;position:relative;z-index:50';
    r.appendChild(document.createTextNode('👀 ده شكل تجريبي للموقع · '));
    var a = el('a', '', 'ارجع للموقع الحالي'); a.href = 'index.html'; a.style.cssText = 'color:#041c47;text-decoration:underline'; r.appendChild(a);
    document.body.insertBefore(r, document.body.firstChild);
  }
  function boot() {
    ribbon();
    var go = function () {
      if (state.sched) return build(state.sched);
      rest('round_schedule?select=round,opens_at,closes_at&order=round').then(function (s) { state.sched = Array.isArray(s) ? s : []; build(state.sched); }).catch(function () { state.sched = []; build([]); });
    };
    var app = document.getElementById('app');
    try { new MutationObserver(function () { if (!busy) { if (app.getAttribute('data-ux') && !app.querySelector('.ux-top') && (location.hash || '#home') === '#home') app.removeAttribute('data-ux'); go(); } }).observe(app, { childList: true }); } catch (e) {}
    window.addEventListener('hashchange', function () { app.removeAttribute('data-ux'); setTimeout(go, 400); });
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
