/* لوحة المنظم — البطولة 49 (سويسري) */
(function () {
  'use strict';
  var SB = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var H = { apikey: KEY, Authorization: 'Bearer ' + KEY };
  var E = window.SwissEngine;
  var TNAME = (function(){ try { var v=new URLSearchParams(location.search).get('tour'); return v ? v : 'البطولة 49'; } catch(e){ return 'البطولة 49'; } })();
  var D = { tid: null, players: [], rounds: [], matches: [], regs: [], view: [], cap: 64, open: true, filter: 'all' };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function msg(t) { $('msg').textContent = t || ''; }
  function fmt(iso) { if (!iso) return ''; try { var d = new Date(iso); return d.toLocaleDateString('ar-EG') + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; } }

  function api(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, opts.headers || {});
    return fetch(SB + '/rest/v1/' + path, Object.assign({}, opts, { headers: headers }))
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 200)); return t ? JSON.parse(t) : null; }); });
  }

  function sess() { try { var s = JSON.parse(localStorage.getItem('as') || sessionStorage.getItem('as') || 'null'); return s && s.a ? s : null; } catch (e) { return null; } }

  function boot() {
    var s = sess();
    if (!s) { $('gate').hidden = false; return; }
    fetch(SB + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + s.a } })
      .then(function (r) { if (!r.ok) throw new Error('auth'); return r.json(); })
      .then(function (u) {
        var email = (u && u.email) || '';
        var meta = (u && u.user_metadata) || {};
        var isOrg = /@organizers\.example\.com$/i.test(email) || /organizer|admin/i.test(String(meta.role || ''));
        if (!isOrg) { $('gate').hidden = false; return; }
        $('panel').hidden = false;
        loadAll().then(renderAll).catch(function (e) { msg('مشكلة في التحميل: ' + (e.message || e)); });
      })
      .catch(function () { $('gate').hidden = false; });
  }

  function loadAll() {
    return api('swiss_tournaments?select=id,players_count&name=eq.' + encodeURIComponent(TNAME))
      .then(function (t) {
        if (t && t.length) return t[0];
        return api('swiss_tournaments', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ name: TNAME, season: '49', players_count: 64, rounds_total: 5, qualify_count: 16, seed_mode: 'rating', first_round: 'fold', status: 'draft' }) }).then(function (r) { return r[0]; });
      })
      .then(function (t) {
        D.tid = t.id; D.cap = t.players_count || 64;
        return Promise.all([
          api('swiss_players?tournament_id=eq.' + D.tid + '&select=id,player_key,name,rating,seed,withdrawn&order=seed.asc,id.asc'),
          api('swiss_rounds?tournament_id=eq.' + D.tid + '&select=id,number,floats&order=number.asc'),
          api('swiss_registrations?select=id,player_name,team_name,whatsapp,lineup_url,status,consent,created_at&order=created_at.desc'),
          api('swiss_settings?tournament_id=eq.' + D.tid + '&select=*')
        ]);
      })
      .then(function (r) {
        D.players = r[0] || []; D.rounds = r[1] || []; D.regs = r[2] || [];
        var set = (r[3] || [])[0];
        if (!set) return api('swiss_settings', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ tournament_id: D.tid, players_cap: D.cap, registration_open: true }) }).then(function (x) { D.cap = x[0].players_cap; D.open = x[0].registration_open; });
        D.cap = set.players_cap; D.open = set.registration_open;
      })
      .then(function () {
        var ids = D.rounds.map(function (r) { return r.id; });
        var q = ids.length ? 'swiss_matches?round_id=in.(' + ids.join(',') + ')&select=id,round_id,board,player_a,player_b,score_a,score_b,is_bye&order=board.asc' : null;
        var jobs = [q ? api(q) : Promise.resolve([]), api('swiss_standings?tournament_id=eq.' + D.tid + '&select=*')];
        return Promise.all(jobs).then(function (x) { D.matches = x[0] || []; D.view = x[1] || []; });
      });
  }

  function dbById() { var m = {}; D.players.forEach(function (p) { m[p.id] = p; }); return m; }
  function keyOf(p) { return p.player_key || ('db' + p.id); }

  function toState() {
    var byId = dbById();
    var state = { players: [], rounds: [], firstRoundPairing: 'fold', seedMode: 'rating' };
    D.players.forEach(function (p) {
      state.players.push({ id: keyOf(p), name: p.name, rating: p.rating, seed: p.seed || 999, withdrawn: !!p.withdrawn });
    });
    var roundIds = {};
    D.rounds.forEach(function (r) { roundIds[r.id] = r.number; });
    D.rounds.forEach(function (r) {
      state.rounds.push({
        number: r.number,
        floats: r.floats || 0,
        matches: D.matches.filter(function (m) { return m.round_id === r.id; }).sort(function (a, b) { return a.board - b.board; }).map(function (m) {
          return {
            dbId: m.id, board: m.board,
            a: m.player_a && byId[m.player_a] ? keyOf(byId[m.player_a]) : null,
            b: m.player_b && byId[m.player_b] ? keyOf(byId[m.player_b]) : null,
            sa: m.score_a, sb: m.score_b, bye: m.is_bye
          };
        })
      });
    });
    return state;
  }

  /* ---------- rendering ---------- */
  function renderAll() { renderReg(); renderPlayers(); renderTour(); renderStand(); renderSet(); }

  function missing(r) {
    var m = [];
    if (!r.player_name || !String(r.player_name).trim()) m.push('اسم اللعبة');
    if (!r.team_name || !String(r.team_name).trim()) m.push('اسم الفريق');
    if (!r.whatsapp || !String(r.whatsapp).replace(/\D/g, '')) m.push('الواتساب');
    if (!r.lineup_url) m.push('صورة التشكيل');
    if (r.consent !== true) m.push('الموافقة');
    return m;
  }
  function complete(r) { return missing(r).length === 0; }

  function renderReg() {
    var all = D.regs.length, pend = 0, acc = 0, inc = 0;
    D.regs.forEach(function (r) {
      if (r.status === 'accepted' || r.status === 'approved') acc++; else if (!r.status || r.status === 'pending') pend++;
      if (!complete(r)) inc++;
    });
    $('c-all').textContent = all; $('c-pending').textContent = pend; $('c-accepted').textContent = acc; $('c-incomplete').textContent = inc;
    var ST = { pending: 'قيد المراجعة', accepted: 'مقبول', rejected: 'مرفوض', approved: 'مقبول' };
    var CL = { pending: 'b-pending', accepted: 'b-accepted', rejected: 'b-rejected', approved: 'b-accepted' };
    var list = D.regs.filter(function (r) {
      if (D.filter === 'all') return true;
      if (D.filter === 'accepted') return r.status === 'accepted' || r.status === 'approved';
      return (r.status || 'pending') === D.filter;
    });
    if (!list.length) { $('reglist').innerHTML = '<div class="empty">مفيش تسجيلات في القسم ده.</div>'; return; }
    var out = '';
    list.forEach(function (r) {
      var st = r.status || 'pending', miss = missing(r);
      out += '<div class="row">' +
        (r.lineup_url ? '<a href="' + esc(r.lineup_url) + '" target="_blank" rel="noopener"><img src="' + esc(r.lineup_url) + '" alt="" loading="lazy"></a>' : '') +
        '<div class="in"><div class="nm">' + esc(r.player_name || '—') + '<span class="badge ' + (CL[st] || 'b-pending') + '">' + (ST[st] || st) + '</span></div>' +
        '<div class="sub">الفريق: ' + esc(r.team_name || '—') + '</div>' +
        '<div class="ph">' + (r.whatsapp ? '+' + esc(r.whatsapp) + ' · <a href="https://wa.me/' + esc(r.whatsapp) + '" target="_blank" rel="noopener" style="color:#f0c24a">واتساب</a>' : 'الرقم ناقص') + '</div>' +
        '<div class="dt">' + esc(fmt(r.created_at)) + '</div>' +
        (miss.length ? '<div class="dt" style="color:#ffb4b4">ناقص: ' + esc(miss.join(' · ')) + '</div>' : '') +
        '<div class="acts">' +
        '<button class="btn ok sm" data-reg-set="accepted" data-id="' + esc(r.id) + '"' + (miss.length ? ' disabled' : '') + '>قبول</button>' +
        '<button class="btn no sm" data-reg-set="rejected" data-id="' + esc(r.id) + '">رفض</button>' +
        '<button class="btn gh sm" data-reg-set="pending" data-id="' + esc(r.id) + '">قيد المراجعة</button>' +
        '</div></div></div>';
    });
    $('reglist').innerHTML = out;
  }

  function renderPlayers() {
    var active = D.players.filter(function (p) { return !p.withdrawn; }).length;
    $('p-count').textContent = D.players.length;
    $('p-active').textContent = active;
    $('p-out').textContent = D.players.length - active;
    $('p-cap').textContent = D.cap;
    if (!D.players.length) { $('plist').innerHTML = '<div class="empty">مفيش لاعبين لسه — رحّل المقبولين من التسجيل المسبق.</div>'; return; }
    var out = '';
    D.players.forEach(function (p, i) {
      out += '<div class="row"><div class="in"><div class="nm">' + (i + 1) + '. ' + esc(p.name) +
        (p.withdrawn ? '<span class="badge b-out">مستبعد</span>' : '') + '</div>' +
        '<div class="sub">' + (p.player_key ? ('الواتساب: ' + esc(p.player_key)) : 'مفيش رقم') + ' · التقييم ' + esc(p.rating) + '</div>' +
        '<div class="acts">' +
        (p.withdrawn
          ? '<button class="btn ok sm" data-pl="restore" data-id="' + p.id + '">رجّعه</button>'
          : '<button class="btn no sm" data-pl="withdraw" data-id="' + p.id + '">استبعاد (انسحاب)</button>') +
        '<button class="btn gh sm" data-pl="sub" data-id="' + p.id + '">استبدال</button>' +
        '</div></div></div>';
    });
    $('plist').innerHTML = out;
  }

  function renderTour() {
    var played = D.matches.filter(function (m) { return m.score_a != null || m.is_bye; }).length;
    $('t-rounds').textContent = D.rounds.length;
    $('t-matches').textContent = D.matches.length;
    $('t-played').textContent = played;
    var inv = null; try { inv = E.invariants(toState()); } catch (e) { }
    $('t-rep').textContent = inv ? inv.repeatPairs.length : 0;

    if (!D.rounds.length) { $('rounds').innerHTML = '<div class="empty">مفيش جولات — اضغط «ولّد الجولة التالية».</div>'; return; }
    var byId = dbById();
    var out = '';
    D.rounds.slice().reverse().forEach(function (r) {
      var ms = D.matches.filter(function (m) { return m.round_id === r.id; }).sort(function (a, b) { return a.board - b.board; });
      out += '<div class="rnd"><h3>الجولة ' + r.number + (r.floats ? (' · ' + r.floats + ' تعويم') : '') + '</h3>';
      ms.forEach(function (m) {
        var A = m.player_a && byId[m.player_a] ? byId[m.player_a].name : '—';
        var B = m.player_b && byId[m.player_b] ? byId[m.player_b].name : (m.is_bye ? 'باي (راحة)' : '—');
        out += '<div class="mrow"><div class="vs">' + esc(A) + ' <b style="color:#f0c24a">ضد</b> ' + esc(B) + '</div>' +
          (m.is_bye ? '<span class="badge b-accepted">باي</span>' :
            '<input type="number" min="0" max="20" data-sa="' + m.id + '" value="' + (m.score_a == null ? '' : m.score_a) + '">' +
            '<span>—</span>' +
            '<input type="number" min="0" max="20" data-sb="' + m.id + '" value="' + (m.score_b == null ? '' : m.score_b) + '">' +
            '<button class="btn ok sm" data-save="' + m.id + '">حفظ</button>' +
            '<button class="btn gh sm" data-abs="' + m.id + '" title="الغياب = 2-0 للخصم">غياب 2-0</button>') +
          '</div>';
      });
      out += '</div>';
    });
    $('rounds').innerHTML = out;
  }

  function renderStand() {
    if (!D.players.length) { $('standings').innerHTML = '<div class="empty">مفيش لاعبين.</div>'; $('bracket').innerHTML = ''; return; }
    var state = toState();
    var st; try { st = E.standings(state); } catch (e) { st = []; }
    var out = '<table><thead><tr><th>#</th><th>اللاعب</th><th>لعب</th><th>ف</th><th>ت</th><th>خ</th><th>له</th><th>عليه</th><th>فارق</th><th>نقاط</th><th>بوخهولز</th></tr></thead><tbody>';
    st.forEach(function (p) {
      out += '<tr class="' + (p.rank <= 16 ? 'q' : '') + '"><td>' + p.rank + '</td><td>' + esc(p.name) + '</td><td>' + p.played + '</td><td>' + p.wins + '</td><td>' + p.draws + '</td><td>' + p.losses + '</td><td>' + p.gf + '</td><td>' + p.ga + '</td><td>' + p.gd + '</td><td><b>' + p.points + '</b></td><td>' + p.buchholz + '</td></tr>';
    });
    out += '</tbody></table>';
    $('standings').innerHTML = out;

    var roundsDone = D.rounds.length;
    if (roundsDone >= 5) {
      var q = E.qualify(state, 16);
      var b = '<div class="brk"><h3 style="margin:0 0 8px;color:#f0c24a;font-size:14.5px">براكيت دور الـ16 (أفضل 16)</h3>';
      q.bracket.forEach(function (m, i) {
        b += '<div class="m"><span>' + (i + 1) + '. ' + esc(m.a ? m.a.name : '—') + '</span><span>ضد ' + esc(m.b ? m.b.name : '—') + '</span></div>';
      });
      b += '</div>';
      $('bracket').innerHTML = b;
    } else {
      $('bracket').innerHTML = '<div class="empty">البراكيت بيظهر بعد الجولة الخامسة (دلوقتي ' + roundsDone + '/5).</div>';
    }
  }

  function renderSet() {
    $('s-cap').value = D.cap;
    $('s-open').checked = !!D.open;
    $('set-note').textContent = 'المسجلين دلوقتي: ' + D.regs.length + ' من ' + D.cap + (D.open ? ' · التسجيل مفتوح' : ' · التسجيل مقفول');
  }

  /* ---------- actions ---------- */
  function setRegStatus(ids, status) {
    if (!ids.length) return Promise.resolve();
    return api('swiss_registrations?id=in.(' + ids.join(',') + ')', { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status: status }) });
  }

  function reload() { return loadAll().then(renderAll); }

  document.addEventListener('click', function (e) {
    var t = e.target;

    var tab = t.closest && t.closest('.tab');
    if (tab) {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('on'); });
      document.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('on'); });
      tab.classList.add('on');
      var p = $('p-' + tab.getAttribute('data-t'));
      if (p) p.classList.add('on');
      return;
    }

    var f = t.closest && t.closest('[data-f]');
    if (f) { D.filter = f.getAttribute('data-f'); renderReg(); return; }

    var rs = t.closest && t.closest('[data-reg-set]');
    if (rs) {
      var id = rs.getAttribute('data-id'), st = rs.getAttribute('data-reg-set');
      var row = D.regs.filter(function (x) { return String(x.id) === String(id); })[0];
      if (st === 'accepted' && row && !complete(row)) { msg('مينفعش تقبل — ناقص: ' + missing(row).join(' · ')); return; }
      rs.disabled = true; msg('بنحدّث…');
      setRegStatus([id], st).then(function () { row.status = st; msg('اتحدّثت الحالة.'); renderReg(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); rs.disabled = false; });
      return;
    }

    if (t.id === 'approve-all') {
      var pend = D.regs.filter(function (r) { return !r.status || r.status === 'pending'; });
      var ids = pend.filter(complete).map(function (r) { return r.id; });
      var skip = pend.length - ids.length;
      if (!ids.length) { msg(skip ? ('مفيش حد جاهز — ' + skip + ' ناقص بيانات.') : 'مفيش حد قيد المراجعة.'); return; }
      if (!confirm('تقبل ' + ids.length + ' تسجيل كامل؟' + (skip ? (' و ' + skip + ' ناقص هيفضل قيد المراجعة.') : ''))) return;
      msg('بنقبل ' + ids.length + '…');
      setRegStatus(ids, 'accepted').then(function () { ids.forEach(function (i) { D.regs.forEach(function (r) { if (r.id === i) r.status = 'accepted'; }); }); msg('اتقبل ' + ids.length + '.' + (skip ? (' و ' + skip + ' ناقص فضل.') : '')); renderReg(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); });
      return;
    }

    if (t.id === 'promote' || t.id === 'promote2') {
      var acc = D.regs.filter(function (r) { return (r.status === 'accepted' || r.status === 'approved') && complete(r); });
      var have = {}; D.players.forEach(function (p) { if (p.player_key) have[p.player_key] = 1; });
      var todo = acc.filter(function (r) { return !have[r.whatsapp]; });
      if (!todo.length) { msg('مفيش مقبولين جدد يترحّلوا.'); return; }
      msg('بنرحّل ' + todo.length + ' لاعب…');
      var seed0 = D.players.length;
      var rows = todo.map(function (r, i) { return { tournament_id: D.tid, player_key: r.whatsapp, name: r.player_name, rating: 1000, seed: seed0 + i + 1 }; });
      api('swiss_players', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(rows) })
        .then(function () { msg('اترحّل ' + rows.length + ' لاعب.'); return reload(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); });
      return;
    }

    if (t.id === 'reload-reg' || t.id === 'reload-pl' || t.id === 'reload-t' || t.id === 'reload-s') { reload().then(function () { msg('اتحدّث.'); }); return; }

    var pl = t.closest && t.closest('[data-pl]');
    if (pl) {
      var pid = pl.getAttribute('data-id'), act = pl.getAttribute('data-pl');
      if (act === 'sub') {
        var cur = D.players.filter(function (p) { return String(p.id) === String(pid); })[0];
        var nm = prompt('اسم البديل (هيورث سجل ' + (cur ? cur.name : '') + '):', '');
        if (!nm || !nm.trim()) return;
        api('swiss_players?id=eq.' + pid, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ name: nm.trim(), withdrawn: false }) })
          .then(function () { msg('اتبدّل الاسم، والسجل فضل زي ما هو.'); return reload(); })
          .catch(function (err) { msg('مش قادر: ' + err.message); });
        return;
      }
      api('swiss_players?id=eq.' + pid, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ withdrawn: act === 'withdraw' }) })
        .then(function () { msg(act === 'withdraw' ? 'اتستبعد — مش هيتعمله ماتشات جديدة.' : 'رجع للبطولة.'); return reload(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); });
      return;
    }

    if (t.id === 'gen') { generateRound(false); return; }
    if (t.id === 'regen') { if (confirm('هتمسح الجولة الأخيرة ونتايجها وتتولد من جديد. تكمل؟')) generateRound(true); return; }

    var sv = t.closest && t.closest('[data-save]');
    if (sv) {
      var mid = sv.getAttribute('data-save');
      var sa = document.querySelector('[data-sa="' + mid + '"]').value;
      var sb = document.querySelector('[data-sb="' + mid + '"]').value;
      if (sa === '' || sb === '') { msg('اكتب النتيجة الأول.'); return; }
      api('swiss_matches?id=eq.' + mid, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ score_a: +sa, score_b: +sb, entered_by: 'organizer', entered_at: new Date().toISOString() }) })
        .then(function () { msg('اتحفظت النتيجة — الترتيب اتحدّث.'); return reload(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); });
      return;
    }

    var ab = t.closest && t.closest('[data-abs]');
    if (ab) {
      var aid = ab.getAttribute('data-abs');
      var m = D.matches.filter(function (x) { return String(x.id) === String(aid); })[0];
      if (!m) return;
      api('swiss_matches?id=eq.' + aid, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ score_a: 2, score_b: 0, entered_by: 'organizer-absence', entered_at: new Date().toISOString() }) })
        .then(function () { msg('اتسجل غياب 2-0.'); return reload(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); });
      return;
    }

    if (t.id === 'save-set') {
      var cap = +$('s-cap').value || 64, open = $('s-open').checked;
      api('swiss_settings?tournament_id=eq.' + D.tid, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ players_cap: cap, registration_open: open, updated_at: new Date().toISOString() }) })
        .then(function () { return api('swiss_tournaments?id=eq.' + D.tid, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ players_count: cap }) }); })
        .then(function () { D.cap = cap; D.open = open; msg('اتحفظت الإعدادات.'); renderSet(); })
        .catch(function (err) { msg('مش قادر: ' + err.message); });
      return;
    }
  });

  function generateRound(regenerate) {
    if (!D.players.filter(function (p) { return !p.withdrawn; }).length) { msg('مفيش لاعبين نشطين.'); return; }
    var state = toState();
    var chain = Promise.resolve();
    if (regenerate) {
      var last = D.rounds[D.rounds.length - 1];
      if (!last) { msg('مفيش جولة تتعاد.'); return; }
      chain = api('swiss_matches?round_id=eq.' + last.id, { method: 'DELETE' })
        .then(function () { return api('swiss_rounds?id=eq.' + last.id, { method: 'DELETE' }); })
        .then(function () { return loadAll(); })
        .then(function () { state = toState(); });
    }
    chain.then(function () {
      if (state.rounds.length >= 5) { msg('خلصت الـ5 جولات.'); renderAll(); return; }
      var round = E.nextRound(state);
      var dbId = {}; D.players.forEach(function (p) { dbId[keyOf(p)] = p.id; });
      msg('بنولّد الجولة ' + round.number + '…');
      return api('swiss_rounds', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ tournament_id: D.tid, number: round.number, floats: round.floats }) })
        .then(function (rows) {
          var rid = rows[0].id;
          var ins = round.matches.map(function (m) { return { round_id: rid, board: m.board, player_a: dbId[m.a], player_b: m.b ? dbId[m.b] : null, is_bye: !!m.bye }; });
          return api('swiss_matches', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(ins) })
            .then(function () { msg('اتولدت الجولة ' + round.number + ' · ' + ins.length + ' ماتش · تعويم ' + round.floats); return reload(); });
        });
    }).catch(function (err) { msg('مش قادر: ' + (err.message || err)); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
