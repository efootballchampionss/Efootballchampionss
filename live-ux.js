try{var __q=/[?&]nav=([a-d])/.exec(location.search);document.documentElement.setAttribute('data-nav',__q?__q[1]:'d')}catch(e){}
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
  var DEMO = null;
  if (DEMO) { var _g0 = g; g = function (n) { if (n === 'PL') return state.demoPL || null; if (n === 'ACC') return state.demoPL ? { id: 'demo', name: state.demoPL.name } : null; return _g0(n); }; }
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
    a1.addEventListener('click', function (e) { e.preventDefault(); if (DEMO) { alert('تجربة: هنا بيفتح واتساب الخصم بالرقم الحقيقي بعد تسجيل الدخول.'); return; } state.goto = 'wa'; location.hash = '#fixtures'; }); a2.addEventListener('click', function (e) { e.preventDefault(); if (DEMO) { alert('تجربة: تسجيل النتيجة الحقيقي بيشتغل بعد تسجيل الدخول. هنا قراءة بس.'); return; } state.goto = 'sub'; location.hash = '#fixtures'; });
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
      else if (g('ACC')) {
        var cm = g('CMY'); var pend = cm && cm.status === 'pending';
        var cc = el('div', 'card ux-me');
        cc.appendChild(el('small', '', 'خطوة أخيرة'));
        cc.appendChild(el('h2', '', pend ? '⏳ طلب الربط وصل' : 'لو انت لاعب موجود في البطولة'));
        cc.appendChild(el('p', '', pend ? 'بانتظار موافقة المنظمين. هتوصلك رسالة بالنتيجة.' : 'اختار اسمك واربط حسابك بيه عشان ترفع نتايجك.'));
        if (!pend) { var cb = el('a', 'btn', 'ده أنا ✋'); cb.href = '#claim'; cc.appendChild(cb); }
        app.insertBefore(cc, after.nextSibling); after = cc;
      } else {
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
      [].slice.call(app.children).forEach(function (k) { if (k.tagName === 'DIV' && !k.className && k.querySelector && k.querySelector('a[href="#claim"]')) k.style.display = ''; });
      app.setAttribute('data-ux', '1');
    } catch (e) { try { console.warn("ux", e && e.message); } catch (x) {} }
    busy = false;
  }

  /* ===== صفحات المباريات والترتيب وحسابي ===== */
  var RULE_LATE = 'التأخر عن موعد المباراة لأكثر من 10 دقائق أو الانسحاب بدون عذر يعرضك للخسارة الاعتبارية أو الاستبعاد.';
  var RULE_TALK = 'يجب على الفريقين التواصل فور بدء الجولة للاتفاق على موعد محدد للمباراة.';
  var RULE_NOSHOW = 'إذا لم يستجب منافسك أو لم ينضم للمجموعة، اتبع الخطوات التالية قبل نهاية الجولة بـ 30 دقيقة: اذهب إلى "بوست الجولة" واكتب تعليقاً بالصيغة التالية: (فوز لعدم حضور المنافس: "اسم المنافس" - مجموعة رقم: "رقم المجموعة"). النتيجة المعتمدة: سيتم احتسابك فائزاً بنتيجة 2 - 0.';
  var RULE_LAST = 'الدخول في وقت متأخر جداً (قبل النهاية بفترة قصيرة) والادعاء بأن المنافس غير موجود لا يُعتبر فوزاً تلقائياً. الإدارة ستراجع سجل المحادثات بين الطرفين قبل اتخاذ القرار.';
  function rulesBox() {
    var d = el('details', 'card ux-acc'); d.setAttribute('data-ux-rules', '1');
    var sm = el('summary', '', '⚖️ لو اتأخر أو ما ظهرش؟'); d.appendChild(sm);
    var inn = el('div', 'ux-in');
    function blk(t, x) { var b = el('div', 'ux-rule'); b.appendChild(el('b', '', t)); b.appendChild(el('p', '', x)); inn.appendChild(b); }
    blk('1) لو اتفقتم على ميعاد', RULE_TALK + ' ' + RULE_LATE);
    blk('2) لو خصمك ما ظهرش', RULE_NOSHOW);
    blk('3) مش فوز تلقائي', RULE_LAST);
    d.appendChild(inn); return d;
  }
  function lazyMatches(PL) {
    if (state.pm || state.pmLoading) return;
    state.pmLoading = true;
    rest('matches?select=id,league_id,round,home_id,away_id,home_goals,away_goals&or=(home_id.eq.' + PL.id + ',away_id.eq.' + PL.id + ')&order=round').then(function (ms) { state.pm = Array.isArray(ms) ? ms : []; state.pmLoading = false; [].slice.call(document.querySelectorAll('.ux-mine-card,[data-ux-rules]')).forEach(function (n) { n.remove(); }); run(); }).catch(function () { state.pm = []; state.pmLoading = false; });
  }
  function ownRow(app, PL) {
    var rows = [].slice.call(app.querySelectorAll('.card .mt'));
    for (var i = 0; i < rows.length; i++) { var ps = rows[i].querySelectorAll('.pn'); for (var j = 0; j < ps.length; j++) if (ps[j].getAttribute('data-p') === PL.name) return rows[i]; }
    return null;
  }
  function mlCard(PL) {
    var ml = el('div', 'card ux-ml'); ml.appendChild(el('h2', '', '📅 مبارياتي')); var mlb = el('div', 'ux-mlb', 'بحمّل مبارياتك...'); ml.appendChild(mlb);
    
    rest('matches?select=id,league_id,round,home_id,away_id,home_goals,away_goals&or=(home_id.eq.' + PL.id + ',away_id.eq.' + PL.id + ')&order=round').then(function (ms) {
      if (!Array.isArray(ms)) throw 0;
      var ids = {}; ms.forEach(function (m) { ids[m.home_id === PL.id ? m.away_id : m.home_id] = 1; });
      var il = Object.keys(ids); if (!il.length) { mlb.textContent = 'مفيش ماتشات لسه.'; return; }
      return rest('players?select=id,name&id=in.(' + il.join(',') + ')').then(function (ps) {
        var nm = {}; (ps || []).forEach(function (x) { nm[x.id] = x.name; });
        mlb.textContent = '';
        ms.forEach(function (m) {
          var oid = m.home_id === PL.id ? m.away_id : m.home_id, done = m.home_goals != null;
          var row = el('div', 'ux-mr'); var rd = el('span', 'ux-mr-r', 'ج' + m.round); row.appendChild(rd);
          row.appendChild(el('span', 'ux-mr-o', nm[oid] || 'خصم'));
          var st;
          if (done) { var a = m.home_id === PL.id ? m.home_goals : m.away_goals, b = m.home_id === PL.id ? m.away_goals : m.home_goals; st = el('span', 'ux-mr-s ' + (a > b ? 'w' : a < b ? 'l' : 'd'), (a > b ? 'فزت ' : a < b ? 'خسرت ' : 'تعادل ') + a + ' - ' + b); }
          else st = el('span', 'ux-mr-s p', NOTE[m.id] ? 'مؤجل' : 'لسه');
          row.appendChild(st); mlb.appendChild(row);
        });
      });
    }).catch(function () { mlb.textContent = 'مقدرتش أحمّل المباريات، افتح صفحة المباريات.'; });
    return ml;
  }
  function demoFixtures(app, PL) {
    if (app.querySelector('.ux-demo-fx')) return;
    app.innerHTML = '';
    var wrap = el('div', 'ux-demo-fx'); app.appendChild(wrap);
    var mc = meCard(PL, state.sched); wrap.appendChild(mc);
    wrap.appendChild(rulesBox());
    wrap.appendChild(mlCard(PL));
  }
  function pageFixtures(app) {
    var PL = g('PL'); if (!PL || !state.sched) return;
    var w = window, cur = state.sched && curRound(state.sched);
    if (!state.fxAuto && cur && typeof w.sl === 'function') {
      state.fxAuto = 1;
      for (var l = 0; l < 6; l++) { w.sl(l); w.sr(cur.round - 1); if (ownRow(document.getElementById('app'), PL)) break; }
      app = document.getElementById('app');
    }
    if (app.querySelector('.ux-mine-card')) return;
    lazyMatches(PL);
    var list = [].slice.call(app.querySelectorAll('.card')).filter(function (c) { return /الجولة/.test((c.querySelector('h2') || {}).textContent || ''); })[0];
    if (!list) return;
    var rn = ((list.querySelector('h2').textContent.match(/الجولة\s*(\d+)/)) || [])[1];
    var row = ownRow(app, PL);
    var box = el('div', 'card ux-me ux-mine-card');
    if (!row) {
      box.appendChild(el('small', '', 'الجولة ' + rn));
      box.appendChild(el('h2', '', 'مفيش ماتش ليك في الجولة دي'));
      box.appendChild(el('p', '', 'ماتشك في دوري تاني أو جولة تانية. غيّر الدوري أو الجولة من فوق.'));
      app.insertBefore(box, list); return;
    }
    row.classList.add('ux-mine');
    var ps = row.querySelectorAll('.pn'), opp = ps[0].getAttribute('data-p') === PL.name ? ps[1] : ps[0];
    var em = row.querySelector('em'), et = em ? em.textContent.trim() : '';
    var scored = /^\d+\s*-\s*\d+$/.test(et);
    var det = null; for (var sib = row.nextElementSibling; sib && !sib.classList.contains('mt'); sib = sib.nextElementSibling) { if (sib.matches && sib.matches('details.wd')) { det = sib; break; } }
    if (det) det.open = true;
    box.appendChild(el('small', '', 'ماتشك في الجولة ' + rn));
    var h = el('h2', '', ''); h.appendChild(document.createTextNode(PL.name)); h.appendChild(el('em', '', '⚔️')); h.appendChild(document.createTextNode(opp.textContent)); box.appendChild(h);
    var p = el('p', '', ''); box.appendChild(p);
    var mm = null;
    (state.pm || []).forEach(function (m) { if (String(m.round) === String(rn) && state.pmLeague(m, w)) mm = m; });
    if (scored) {
      p.textContent = 'اتلعب ✅ النتيجة ' + et;
      if (mm && mm.home_goals != null) {
        var a = mm.home_id === PL.id ? mm.home_goals : mm.away_goals, b = mm.home_id === PL.id ? mm.away_goals : mm.home_goals;
        p.textContent = 'اتلعب ✅ ' + (a > b ? 'فزت ' : a < b ? 'خسرت ' : 'تعادلتم ') + a + ' - ' + b;
      }
    } else {
      p.textContent = (mm && NOTE[mm.id]) ? NOTE[mm.id] : 'العب قبل 10 م وسجّل النتيجة';
      var wa = det && det.querySelector('a.wa.wg');
      if (wa) { var dg = (wa.getAttribute('href') || '').replace(/^.*wa\.me\//, '').replace(/\D/g, ''); if (!dg || /^0+$/.test(dg) || dg.length < 8) { wa.style.display = 'none'; wa = null; } }
      var bt = el('div', 'ux-btns');
      if (wa) { var a1 = el('a', 'btn ux-wa', '📲 كلّم ' + opp.textContent + ' على واتساب'); a1.href = wa.href; a1.target = '_blank'; a1.rel = 'noopener'; bt.appendChild(a1); }
      else if (DEMO) { var a2 = el('a', 'btn ux-wa', '📲 كلّم ' + opp.textContent + ' على واتساب'); a2.href = '#'; a2.addEventListener('click', function (e) { e.preventDefault(); alert('تجربة: الزرار ده بيفتح واتساب الخصم بالرقم الحقيقي لما تسجل دخول.'); }); bt.appendChild(a2); }
      else { var nb = el('div', 'ux-nowa', 'رقم واتساب الخصم لسه مش ظاهر ليك'); bt.appendChild(nb); }
      box.appendChild(bt);
    }
    var old5 = (state.pm || []).filter(function (m) { return m.home_goals == null && m.round < Number(rn); })[0];
    if (old5 && !scored) {
      var ob = el('div', 'ux-old'); ob.appendChild(document.createTextNode('⏳ عندك ماتش من الجولة ' + old5.round + ' لسه ما اتلعبش' + (NOTE[old5.id] ? ' (' + NOTE[old5.id] + ')' : '') + ' '));
      var oa = el('a', '', 'افتحه'); oa.href = '#fixtures'; oa.addEventListener('click', function (e) { e.preventDefault(); try { window.sr(old5.round - 1); } catch (x) {} });
      ob.appendChild(oa); box.appendChild(ob);
    }
    if (!scored) {
      var nat = [].slice.call(document.querySelectorAll('.sb button')).filter(function (b) { return /سجّل النتيجة/.test(b.textContent); })[0];
      if (!nat && DEMO) { var pd = el('button', 'btn ux-sub', '📝 سجّل النتيجة'); pd.type = 'button'; pd.addEventListener('click', function () { alert('تجربة: تسجيل النتيجة الحقيقي بيشتغل بعد تسجيل الدخول. هنا قراءة بس.'); }); box.appendChild(pd); }
      if (nat) { var pb = el('button', 'btn ux-sub', '📝 سجّل النتيجة'); pb.type = 'button'; pb.addEventListener('click', function () { nat.click(); }); box.appendChild(pb); if (state.goto === 'sub') { state.goto = null; setTimeout(function () { nat.click(); }, 300); } }
    }
    if (state.goto === 'wa') state.goto = null;
    app.insertBefore(box, list);
    
  }
  state.pmLeague = function () { return true; };
  function standRows(app) { return [].slice.call(app.querySelectorAll('table.bt tr')).filter(function (r) { return r.querySelector('.pn'); }); }
  function pageStandings(app) {
    var PL = g('PL'); if (!PL) return;
    var w = window;
    var find = function () { return standRows(document.getElementById('app')).filter(function (r) { return r.querySelector('.pn').getAttribute('data-p') === PL.name; })[0]; };
    if (!state.stAuto && typeof w.sl === 'function') { state.stAuto = 1; for (var l = 0; l < 6; l++) { w.sl(l); if (find()) break; } app = document.getElementById('app'); }
    if (app.querySelector('.ux-st-card')) return;
    var row = find(); var tb = app.querySelector('table.bt'); if (!tb) return;
    var card = tb.closest('.card');
    if (row) {
      row.classList.add('ux-me-row');
      var tds = row.querySelectorAll('td');
      var box = el('div', 'card ux-me ux-st-card');
      box.appendChild(el('small', '', 'مكانك في الدوري'));
      var h = el('h2', '', 'المركز ' + tds[1].textContent + ' · ' + tds[8].textContent + ' نقطة'); box.appendChild(h);
      box.appendChild(el('p', '', 'لعبت ' + tds[3].textContent + ' · فوز ' + tds[4].textContent + ' · تعادل ' + tds[5].textContent + ' · خسارة ' + tds[6].textContent));
      app.insertBefore(box, card);
    }
    var lg = el('div', 'ux-legend', 'ل = لعب · ف = فاز · ت = تعادل · خ = خسر · ن = النقط');
    card.appendChild(lg);
  }
  function mkAcc(title, nodes, after, app) {
    var d = el('details', 'card ux-acc'); d.appendChild(el('summary', '', title)); var inn = el('div', 'ux-in'); d.appendChild(inn);
    nodes.forEach(function (n) { if (n) inn.appendChild(n); });
    app.insertBefore(d, after ? after.nextSibling : app.firstChild); return d;
  }
  function accTop(app, after, PL) {
    var card = meCard(PL, state.sched); app.insertBefore(card, after.nextSibling); after = card;
    var qn = el('div', 'ux-quick'); var navA = [].slice.call(document.querySelectorAll('#nav a'));
    [['📊', 'ترتيبي', /الترتيب/], ['📅', 'ماتشاتي', /المباريات/], ['👑', 'الأبطال', /الأبطال/], ['🏆', 'The Best', /Best/]].forEach(function (q) { var n = navA.filter(function (a) { return q[2].test(a.textContent); })[0]; if (!n) return; var a = el('a', 'ux-q'); a.href = n.getAttribute('href'); a.appendChild(el('i', '', q[0])); a.appendChild(el('span', '', q[1])); qn.appendChild(a); });
    app.insertBefore(qn, after.nextSibling); after = qn;
    var stp = el('div', 'card ux-steps'); stp.appendChild(el('b', '', 'الخطوات الجاية'));
    ['كلّم خصمك واتفقوا على ميعاد', 'العب قبل 10 م وخد سكرين للنتيجة', 'سجّل النتيجة من زرار ماتشك فوق'].forEach(function (t, k) { var r = el('div', 'ux-step'); r.appendChild(el('i', '', String(k + 1))); r.appendChild(el('span', '', t)); stp.appendChild(r); });
    app.insertBefore(stp, after.nextSibling); after = stp;
    var mlc = mlCard(PL); app.insertBefore(mlc, after.nextSibling); after = mlc;
    return after;
  }
  function demoAccount(app, PL) {
    if (app.querySelector('.ux-demo-acc')) return;
    app.innerHTML = '';
    var hero = el('div', 'card pah ux-demo-acc');
    var av = el('div', '', (PL.name || '?').charAt(0).toUpperCase()); av.style.cssText = 'width:84px;height:84px;border-radius:50%;border:3px solid #f7ce58;background:#16407f;color:#f7ce58;font-weight:800;font-size:2.2rem;display:flex;align-items:center;justify-content:center;margin:0 auto 8px';
    hero.appendChild(av); var nm = el('h2', '', PL.name); nm.style.cssText = 'text-align:center;margin:0;color:#f7ce58'; hero.appendChild(nm);
    var sm = el('div', '', 'شكل تجريبي لحساب اللاعب (قراءة بس)'); sm.style.cssText = 'text-align:center;color:#b9cdee;font-size:.8rem;margin-top:4px'; hero.appendChild(sm);
    app.appendChild(hero);
    var after = accTop(app, hero, PL);
  }
  function pageAccount(app) {
    if (DEMO && g('PL')) { return demoAccount(app, g('PL')); }
    var PL = g('PL'); if (!PL || app.querySelector('details.ux-acc')) return;
    var kids = [].slice.call(app.children);
    var by = function (t) { return kids.filter(function (k) { var x = k.querySelector && k.querySelector('h2'); return x && x.textContent.indexOf(t) >= 0; })[0]; };
    var pah = kids.filter(function (k) { return k.classList && k.classList.contains('pah'); })[0];
    if (!pah) return;
    var stats = by('إحصائيات'), lev = by('لاعب') && kids.filter(function (k) { return /المستوى\s*\d/.test(k.textContent) && k.textContent.length < 200; })[0];
    var elo = kids.filter(function (k) { return k.classList && k.classList.contains('elc2'); })[0];
    var squad = by('التشكيلة'), chg = by('طلبات التغيير');
    var legends = by('أساطير'), season = kids.filter(function (k) { var x = k.querySelector && k.querySelector('h2'); return x && /موسم\s*\d+\s*·/.test(x.textContent); })[0];
    var bh = kids.filter(function (k) { return k.tagName === 'H2' && /الأوسمة/.test(k.textContent); })[0];
    var btns = kids.filter(function (k) { return k.tagName === 'BUTTON' && !/اعمل بطاقتي/.test(k.textContent) || (k.tagName === 'A' && /بروفايلات/.test(k.textContent)); });
    var welcome = kids[0]; if (welcome && /أهلا يا/.test(welcome.textContent) && welcome.textContent.length < 100) welcome.style.display = '';
    var after = pah;
    after = accTop(app, after, PL);
    
    [stats, lev, elo].forEach(function (x) { if (x) { app.insertBefore(x, after.nextSibling); after = x; } });
    var a1 = mkAcc('🏅 أوسمتي', [bh, legends, season], after, app); after = a1;
    var a2 = mkAcc('📋 التشكيلة وطلبات التغيير', [squad, chg], after, app); after = a2;
    var a3 = mkAcc('⚙️ إعدادات الحساب', btns, after, app); after = a3;
    [].slice.call(a3.querySelectorAll('.btn,button')).forEach(function (b) { b.style.display = 'block'; b.style.width = '100%'; b.style.margin = '8px 0'; });
  }
  function floaters() {
    var q = document.getElementById('q'), b = document.getElementById('bell'), t = document.getElementById('thm');
    if (!q || !b || !t || q.parentNode.getAttribute('data-ux-fl')) return;
    var wr = q.parentNode; wr.setAttribute('data-ux-fl', '1'); wr.classList.add('ux-fl'); wr.appendChild(b); wr.appendChild(t);
  }
  window.__uxrun = function () { return run(); };
  function pageElite(app) {
    if (!app.querySelector('.cpg') || app.querySelector('.ux-el')) return;
    var txt = app.innerText, mm = /اتلعب\s+(\d+)\s+من\s+(\d+)/.exec(txt);
    var cards = app.querySelectorAll('.pc'), nq = 0, nt = 0;
    cards.forEach(function (c) {
      var sm = c.querySelector('small'), t = sm ? sm.textContent : '', pts = (/(\d+)\s*ن/.exec(t) || [])[1], df = (/فارق\s*([+\-]?\d+)/.exec(t) || [])[1], left = (/باقي\s*(\d+)/.exec(t) || [])[1];
      var third = c.classList.contains('pv'); if (third) nt++; else nq++;
      var rk = c.querySelector('em'), rkt = rk ? rk.textContent : '';
      var n = rkt.indexOf('الأول') > -1 ? '1' : rkt.indexOf('التاني') > -1 ? '2' : '3';
      c.classList.add('ux-pc'); c.setAttribute('data-rk', n); if (rk) rk.setAttribute('data-n', n);
      if (sm && pts != null) { sm.className = 'ux-meta'; sm.innerHTML = '<span class="ux-pts"><b>' + pts + '</b> نقطة</span><span class="ux-ch">فارق ' + (df || 0) + '</span><span class="ux-ch">باقي ' + (left || 0) + ' ماتش</span>'; }
      var q = c.querySelector('.cq'); if (q) { q.title = 'التأهل حسب الترتيب الحالي، بيتحدث مع النتائج'; }
    });
    var box = el('div', 'ux-el card');
    var pc = mm ? Math.round(mm[1] * 100 / mm[2]) : 0;
    box.innerHTML = '<div class="ux-elh"><b>' + (mm ? mm[1] + ' من ' + mm[2] : '') + '</b><span>ماتش دوري اتلعبوا</span></div><div class="ux-bar"><i style="width:' + pc + '%"></i></div>' +
      '<div class="ux-leg"><span><i class="d1"></i>🔥 على المحك: مركزه دلوقتي أول أو تاني، لسه ممكن يتغير</span><span><i class="d3"></i>⏳ مؤقت: التالت، بيتنافس على 4 أماكن بس</span></div>';
    var sec = app.querySelector('.cpsec'); if (sec) sec.parentNode.insertBefore(box, sec); else app.appendChild(box);
    app.querySelectorAll('.cpl').forEach(function (l) { var h3 = l.querySelector('h3'); if (h3) { var cnt = l.querySelectorAll('.pc').length; h3.innerHTML = h3.textContent + ' <small class="ux-cn">' + cnt + ' متأهلين</small>'; } });
  }
  function run() {
    if (busy) return; busy = true;
    try {
      floaters();
      var app = document.getElementById('app'); if (!app) return;
      var h = location.hash || '#home';
      if (h === '#elite') pageElite(app); if (h === '#fixtures') pageFixtures(app); else if (h === '#standings') pageStandings(app); else if (h === '#account') pageAccount(app);
    } catch (e) { try { console.warn("ux", e && e.message); } catch (x) {} }
    finally { busy = false; }
  }

  function ribbon() {
    var r = el('div', '', ''); r.style.cssText = 'background:#f0c24a;color:#0b2e63;text-align:center;font-weight:800;font-size:.82rem;padding:6px 10px;position:relative;z-index:50';
    r.appendChild(document.createTextNode('👀 ده شكل تجريبي للموقع · '));
    var a = el('a', '', 'ارجع للموقع الحالي'); a.href = 'index.html'; a.style.cssText = 'color:#0b2e63;text-decoration:underline'; r.appendChild(a);
    document.body.insertBefore(r, document.body.firstChild);
  }
  function topBtn() {
    var b = el('button', 'ux-top-btn', '⬆'); b.setAttribute('aria-label', 'لفوق'); b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(b);
    window.addEventListener('scroll', function () { b.classList.toggle('on', window.scrollY > 700); }, { passive: true });
  }
  function picker() {
    var bar = el('div', 'ux-pick'); bar.appendChild(el('span', '', '🎭 شوف الموقع كلاعب:'));
    var sel = el('select', ''); sel.appendChild(el('option', '', 'بحمّل اللاعبين...')); bar.appendChild(sel);
    document.body.insertBefore(bar, document.body.children[1] || null);
    rest('players?select=id,name&order=name&limit=500').then(function (ps) {
      sel.textContent = ''; (ps || []).forEach(function (x) { var o = el('option', '', x.name); o.value = x.id; if (String(x.id) === String(DEMO)) o.selected = true; sel.appendChild(o); });
    });
    sel.addEventListener('change', function () { location.href = location.pathname + '?demo=' + sel.value + (location.hash || '#home'); });
  }
  function boot() {
    topBtn();
    if (DEMO) { picker(); rest('players?select=id,name&id=eq.' + DEMO).then(function (r) { if (r && r[0]) { state.demoPL = r[0]; var app0 = document.getElementById('app'); if (app0) app0.removeAttribute('data-ux'); state.fxAuto = 0; state.stAuto = 0; run(); setTimeout(run, 600); } }); }
    var go = function () {
      if (state.sched) { build(state.sched); return run(); }
      rest('round_schedule?select=round,opens_at,closes_at&order=round').then(function (s) { state.sched = Array.isArray(s) ? s : []; build(state.sched); run(); }).catch(function () { state.sched = []; build([]); });
    };
    var app = document.getElementById('app');
    try { new MutationObserver(function () { if (!busy) { setTimeout(run, 30); if (app.getAttribute('data-ux') && !app.querySelector('.ux-top') && (location.hash || '#home') === '#home') app.removeAttribute('data-ux'); go(); } }).observe(app, { childList: true }); } catch (e) {}
    window.addEventListener('hashchange', function () { app.removeAttribute('data-ux'); state.fxAuto = 0; state.stAuto = 0; setTimeout(go, 400); setTimeout(run, 500); });
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

;(function(){function f(){try{var a=document.querySelector('#nav a[href="#fixtures"]');var hid=!a||getComputedStyle(a).display==='none';document.documentElement.toggleAttribute('data-nofx',hid)}catch(e){}}setInterval(f,800);f()})();


;(function(){var last='';function move(){var nav=document.getElementById('nav');if(!nav)return;var active=nav.querySelector('a.on');if(!active)return;var pos=active.offsetLeft+':'+active.offsetWidth;if(last===pos)return;last=pos;var pill=nav.querySelector('.nav-glide');if(!pill){pill=document.createElement('i');pill.className='nav-glide';pill.setAttribute('aria-hidden','true');nav.prepend(pill)}pill.style.width=active.offsetWidth+'px';pill.style.transform='translateX('+active.offsetLeft+'px)'}function start(){var nav=document.getElementById('nav');if(nav)new MutationObserver(move).observe(nav,{attributes:true,subtree:true,attributeFilter:['class','style']});addEventListener('hashchange',function(){requestAnimationFrame(move)});addEventListener('resize',function(){last='';move()});move()}if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start()})();
