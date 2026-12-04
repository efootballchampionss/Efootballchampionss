/* match-time.js — اللاعب يحدد ميعاد ماتش الجولة، والخصم يوصله إشعار.
   إضافي بالكامل: ملف مستقل، مبيغيرش أي كود موجود. الشغل الفعلي محتاج
   الدالة propose_match_time وعمود matches.scheduled_at (SQL بموافقة المستخدم). */
(function () {
  'use strict';
  if (window.__mt) return; window.__mt = 1;
  var TZ = 'Africa/Cairo';
  function g(n) { try { return (0, eval)('typeof ' + n + '!=="undefined"?' + n + ':null'); } catch (e) { return null; } }
  function hdrs() {
    var t = null;
    try { var k = Object.keys(localStorage).filter(function (x) { return /-auth-token$/.test(x); })[0]; if (k) t = (JSON.parse(localStorage.getItem(k)) || {}).access_token; } catch (e) {}
    var KEY = g('KEY');
    return { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' };
  }
  function rest(path) { return fetch(g('SB') + '/rest/v1/' + path, { headers: hdrs() }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }); }
  function rpc(name, body) {
    return fetch(g('SB') + '/rest/v1/rpc/' + name, { method: 'POST', headers: hdrs(), body: JSON.stringify(body) })
      .then(function (r) { if (r.status === 404) return '__missing__'; return r.json(); });
  }
  function cairoParts(d) { var p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d), o = {}; p.forEach(function (x) { o[x.type] = x.value; }); return o; }
  function cairoISO(y, m, d, h, mi) {
    // احسب فرق التوقيت في اللحظة دي بالظبط
    var guess = Date.UTC(y, m - 1, d, h, mi);
    var off = +cairoParts(new Date(guess)).hour - h; // تقريب أول
    var utc = guess - off * 3600000;
    var chk = cairoParts(new Date(utc));
    if (+chk.hour !== h || +chk.day !== d) utc = guess - (off - (h - +chk.hour)) * 3600000; // تصحيح
    return new Date(utc).toISOString();
  }
  function fmtAr(iso) {
    var d = new Date(iso);
    var day = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long' }).format(d);
    var tm = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(d);
    return day + ' ' + tm;
  }
  var css = document.createElement('style');
  css.textContent = [
    '.mt-btn{display:block;width:100%;margin-top:8px;background:transparent;border:1.5px solid #f0c24a;color:#f0c24a;border-radius:12px;padding:9px;font:inherit;font-weight:800;cursor:pointer}',
    '.mt-btn.has{background:#f0c24a22;border-style:solid}',
    '.mt-sh{position:fixed;inset:0;z-index:99997;background:rgba(3,10,28,.8);display:flex;align-items:flex-end;justify-content:center}',
    '.mt-card{background:#0b1f4a;border:1px solid #f0c24a66;border-radius:20px 20px 0 0;padding:18px 16px 22px;width:100%;max-width:430px;color:#fff;font-family:Alexandria,Tahoma,sans-serif;text-align:center;box-shadow:0 -10px 40px #000a}',
    '.mt-card h3{margin:0 0 4px;color:#f0c24a;font-size:1.05rem}',
    '.mt-card p{margin:0 0 12px;font-size:.85rem;color:#b9cdee}',
    '.mt-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:12px}',
    '.mt-chip{background:#122c5e;border:1.5px solid #ffffff26;color:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;font-size:.9rem;cursor:pointer}',
    '.mt-chip.on{background:#f0c24a;color:#071733;border-color:#f0c24a}',
    '.mt-ok{width:100%;background:#f0c24a;color:#071733;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:800;font-size:1rem;cursor:pointer}',
    '.mt-ok:disabled{opacity:.4}',
    '.mt-x{position:absolute;inset-inline-start:14px;top:12px;background:none;border:0;color:#b9cdee;font-size:1.2rem;cursor:pointer}',
    '.mt-pp{border-color:#e07a5f}.mt-pp.on{background:#e07a5f;border-color:#e07a5f;color:#fff}',
    '.mt-when{margin:2px 0 10px;font-weight:800;color:#f0c24a;min-height:1.2em}'
  ].join('');
  document.head.appendChild(css);

  var st = { day: null, time: null, pp: false };
  function chips(list, cur, fn) {
    var row = document.createElement('div'); row.className = 'mt-row';
    list.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mt-chip' + (cur === it.v ? ' on' : ''); b.textContent = it.t;
      b.onclick = function () { fn(it.v); row.querySelectorAll('.mt-chip').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
      row.appendChild(b);
    });
    return row;
  }
  function tkey2(k) { var a = k.split('-'); return a[0] + '-' + (+a[1] < 10 ? '0' : '') + (+a[1]) + '-' + (+a[2] < 10 ? '0' : '') + (+a[2]); }
  function openSheet(match, onDone) {
    var old = document.querySelector('.mt-sh'); if (old) old.remove();
    st.day = null; st.time = null; st.pp = false;
    var sh = document.createElement('div'); sh.className = 'mt-sh';
    var c = document.createElement('div'); c.className = 'mt-card'; c.style.position = 'relative';
    var x = document.createElement('button'); x.className = 'mt-x'; x.textContent = '✕'; x.onclick = function () { sh.remove(); }; c.appendChild(x);
    var h = document.createElement('h3'); h.textContent = '📅 حدّد ميعاد الماتش'; c.appendChild(h);
    var p = document.createElement('p'); p.textContent = 'خصمك هيوصله إشعار بالميعاد فورًا'; c.appendChild(p);
    // أيام نافذة الجولة
    var days = [], seen = {};
    var t = new Date(Math.max(Date.now(), Date.parse(match.opens_at)));
    var end = new Date(Date.parse(match.closes_at));
    while (t < end) {
      var cp = cairoParts(t), key = cp.year + '-' + cp.month + '-' + cp.day;
      if (!seen[key]) { seen[key] = 1; days.push({ y: +cp.year, m: +cp.month, d: +cp.day }); }
      t = new Date(t.getTime() + 3600000);
    }
    var today = cairoParts(new Date()), tkey = today.year + '-' + today.month + '-' + today.day;
    days = days.filter(function (d) { return d.y + '-' + (d.m < 10 ? '0' : '') + d.m + '-' + (d.d < 10 ? '0' : '') + d.d === tkey2(tkey); }).slice(0, 1);
    if (!days.length) days = [];
    var when = document.createElement('div'); when.className = 'mt-when';
    var ok = document.createElement('button'); ok.className = 'mt-ok'; ok.disabled = true; ok.textContent = 'تمام، ابعت الميعاد';
    function refresh() {
      if (st.pp) { when.textContent = 'تأجيل لبكرة: نفس مواعيد الجولة (من ١٠ لـ ١٠). الطلب بيتبعت للمنظم يوافق أو لا.'; ok.textContent = 'ابعت طلب التأجيل'; ok.disabled = false; return; }
      ok.textContent = 'تمام، ابعت الميعاد';
      when.textContent = (st.day && st.time) ? fmtAr(cairoISO(st.day.y, st.day.m, st.day.d, st.time.h, st.time.mi)) : '';
      ok.disabled = !(st.day && st.time);
    }
    c.appendChild(chips(days.map(function (d, i) {
      var k = d.y + '-' + (d.m < 10 ? '0' : '') + d.m + '-' + (d.d < 10 ? '0' : '') + d.d;
      var lbl = (k === tkey ? 'النهارده' : (i === 1 ? 'بكرة' : 'بعد بكرة')) + ' ' + d.d + '/' + d.m;
      return { v: d, t: lbl };
    }), days[0] || null, function (v) { st.day = v; st.pp = false; refresh(); }));
    if (days[0]) st.day = days[0];
    var times = [{ h: 17, mi: 0 }, { h: 18, mi: 0 }, { h: 19, mi: 0 }, { h: 20, mi: 0 }, { h: 21, mi: 0 }, { h: 21, mi: 30 }];
    var nowMs = Date.now();
    times = times.filter(function (x) { return !days[0] || Date.parse(cairoISO(days[0].y, days[0].m, days[0].d, x.h, x.mi)) > nowMs; });
    var trow = chips(times.map(function (x) {
      var hr = x.h > 12 ? x.h - 12 : x.h, ap = x.h >= 12 ? 'م' : 'ص';
      return { v: x, t: hr + (x.mi ? ':٣٠' : '') + ' ' + ap };
    }), null, function (v) { st.time = v; st.pp = false; ppb.classList.remove('on'); refresh(); });
    var ppb = document.createElement('button'); ppb.type = 'button'; ppb.className = 'mt-chip mt-pp'; ppb.textContent = '⏸ تأجيل';
    ppb.onclick = function () { st.pp = true; st.time = null; trow.querySelectorAll('.mt-chip').forEach(function (x) { x.classList.remove('on'); }); ppb.classList.add('on'); refresh(); };
    trow.appendChild(ppb);
    c.appendChild(trow);
    c.appendChild(when);
    ok.onclick = function () {
      ok.disabled = true; ok.textContent = 'بيبعت...';
      if (st.pp) {
        rpc('request_match_postpone', { p_match_id: match.id }).then(function (res) {
          if (res === '__missing__') { ok.textContent = 'الخاصية لسه بتتفعّل، جرّب بعدين'; return; }
          if (res === 'ok') { sh.remove(); alert('اتبعت طلب التأجيل للمنظم. هيوصلك إشعار بالقرار.'); return; }
          var M = { dup: 'طلب التأجيل متبعت قبل كده وبيستنى المنظم', already: 'الماتش ده اتأجل قبل كده', badtime: 'التأجيل متاح بس جوه وقت الجولة وقبل تسجيل النتيجة', notyours: 'الماتش ده مش بتاعك' };
          ok.textContent = M[res] || 'حصل خطأ، جرّب تاني'; ok.disabled = false;
        }).catch(function () { ok.textContent = 'حصل خطأ، جرّب تاني'; ok.disabled = false; });
        return;
      }
      var iso = cairoISO(st.day.y, st.day.m, st.day.d, st.time.h, st.time.mi);
      rpc('propose_match_time', { p_match_id: match.id, p_starts_at: iso }).then(function (res) {
        if (res === '__missing__') { ok.textContent = 'الخاصية لسه بتتفعّل، جرّب بعدين'; return; }
        if (res === 'ok') { sh.remove(); onDone(iso); return; }
        if (res === 'badtime') { ok.textContent = 'الميعاد لازم يكون جوه وقت الجولة'; ok.disabled = false; return; }
        ok.textContent = 'حصل خطأ، جرّب تاني'; ok.disabled = false;
      }).catch(function () { ok.textContent = 'حصل خطأ، جرّب تاني'; ok.disabled = false; });
    };
    c.appendChild(ok);
    sh.appendChild(c);
    sh.addEventListener('click', function (e) { if (e.target === sh) sh.remove(); });
    document.body.appendChild(sh);
  }
  function curRoundWin(sched) { var n = Date.now(); for (var i = 0; i < (sched || []).length; i++) if (n >= Date.parse(sched[i].opens_at) && n < Date.parse(sched[i].closes_at)) return sched[i]; return null; }
  function enhance() {
    var PL = g('PL'); if (!PL || !PL.id) return;
    var card = document.querySelector('.ux-mine-card');
    if (!card || card.querySelector('.mt-btn') || card.__mtBusy) return;
    card.__mtBusy = 1;
    rest('matches?select=id,scheduled_at&or=(home_id.eq.' + PL.id + ',away_id.eq.' + PL.id + ')&home_goals=is.null&order=round&limit=1').then(function (ms) {
      var m = ms && ms[0];
      if (!m) return;
      var btn = document.createElement('button'); btn.type = 'button';
      function paint(iso) {
        if (iso) { btn.className = 'mt-btn has'; btn.innerHTML = '📅 الميعاد: <b>' + fmtAr(iso) + '</b> — اضغط للتعديل'; }
        else { btn.className = 'mt-btn'; btn.textContent = '📅 حدّد ميعاد الماتش'; }
      }
      paint(m.scheduled_at);
      btn.onclick = function () {
        rest('round_schedule?select=round,opens_at,closes_at&order=round').then(function (s) {
          var w = curRoundWin(s) || { opens_at: new Date().toISOString(), closes_at: new Date(Date.now() + 86400000).toISOString() };
          openSheet({ id: m.id, opens_at: w.opens_at, closes_at: w.closes_at }, paint);
        });
      };
      card.appendChild(btn);
    }).catch(function () { /* العمود لسه مش موجود — منضيفش الزرار */ });
  }
  try { new MutationObserver(function () { setTimeout(enhance, 200); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  setTimeout(enhance, 800);
})();
