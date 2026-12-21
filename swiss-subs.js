/* واجهة نتايج اللاعبين المرفوعة — البطولة 49 (سويسري)
   عرض خالص: مفيش شبكة هنا. لوحة المنظم هي اللي بتجيب الداتا وبتنفّذ القرارات.
   القاعدة: مفيش نتيجة بتدخل الترتيب غير بعد اعتماد المنظّم. */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(ts) {
    if (!ts) return '';
    try {
      var d = new Date(ts);
      return d.toLocaleDateString('ar-EG') + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ts; }
  }

  /* نتيجة الصف من ناحية الماتش: player_a / player_b */
  function norm(row, m) {
    if (!m) return { a: row.score_a, b: row.score_b };
    var isA = String(row.player_id) === String(m.player_a);
    return isA ? { a: row.score_a, b: row.score_b } : { a: row.score_b, b: row.score_a };
  }

  /* تجميع الرفوعات بالماتش + حساب الاتفاق/التضارب */
  function group(subs, matches, players, rounds) {
    var byId = {}, rm = {}, mm = {};
    (players || []).forEach(function (p) { byId[p.id] = p; });
    (rounds || []).forEach(function (r) { rm[r.id] = r; });
    (matches || []).forEach(function (m) { mm[m.id] = m; });

    var map = {}, out = [];
    (subs || []).forEach(function (s) {
      var k = String(s.match_id);
      if (!map[k]) { map[k] = { matchId: s.match_id, match: mm[s.match_id] || null, rows: [] }; out.push(map[k]); }
      map[k].rows.push(s);
    });

    out.forEach(function (g) {
      g.rows.sort(function (x, y) { return String(x.created_at || '') < String(y.created_at || '') ? -1 : 1; });
      g.pending = g.rows.filter(function (r) { return r.status === 'pending'; });
      g.approved = g.rows.filter(function (r) { return r.status === 'approved'; });
      var norms = g.pending.map(function (r) { return g.match ? norm(r, g.match) : null; }).filter(Boolean);
      g.agree = norms.length > 1 && norms.every(function (n) { return n.a === norms[0].a && n.b === norms[0].b; });
      g.conflict = norms.length > 1 && !g.agree;
      g.aName = g.match && byId[g.match.player_a] ? byId[g.match.player_a].name : '—';
      g.bName = g.match && byId[g.match.player_b] ? byId[g.match.player_b].name : '—';
      g.roundNo = g.match && rm[g.match.round_id] ? rm[g.match.round_id].number : null;
      g.board = g.match ? g.match.board : null;
      g.saved = g.match && g.match.score_a != null && g.match.score_b != null
        ? (g.match.score_a + ' - ' + g.match.score_b) : null;
      g.agreeScore = g.agree ? (norms[0].a + ' - ' + norms[0].b) : null;
    });

    /* المتضارب والمستني الأول، وبعدين الأحدث جولة */
    out.sort(function (x, y) {
      var wx = x.conflict ? 0 : (x.pending.length ? 1 : 2);
      var wy = y.conflict ? 0 : (y.pending.length ? 1 : 2);
      if (wx !== wy) return wx - wy;
      return (y.roundNo || 0) - (x.roundNo || 0);
    });
    return out;
  }

  function stats(groups) {
    var s = { pending: 0, agree: 0, conflict: 0, approved: 0 };
    groups.forEach(function (g) {
      s.pending += g.pending.length;
      s.approved += g.approved.length;
      if (g.agree) s.agree++;
      if (g.conflict) s.conflict++;
    });
    return s;
  }

  function pass(g, filter) {
    if (!filter || filter === 'all') return true;
    if (filter === 'pending') return g.pending.length > 0;
    if (filter === 'agree') return g.agree;
    if (filter === 'conflict') return g.conflict;
    if (filter === 'approved') return g.approved.length > 0;
    return true;
  }

  function statusBadge(g) {
    if (g.conflict) return '<span class="badge b-rejected">متضاربة</span>';
    if (g.agree) return '<span class="badge b-accepted">متفقين</span>';
    if (g.pending.length) return '<span class="badge b-pending">رفع واحد · مستنية</span>';
    if (g.approved.length) return '<span class="badge b-accepted">معتمدة</span>';
    return '<span class="badge b-out">مرفوضة</span>';
  }

  function rowBlock(g, r) {
    var n = norm(r, g.match);
    var nm = '—';
    if (g.match) {
      var isA = String(r.player_id) === String(g.match.player_a);
      nm = isA ? g.aName : g.bName;
    }
    var pill = r.status === 'approved' ? '<span class="badge b-accepted">معتمدة</span>'
      : r.status === 'rejected' ? '<span class="badge b-rejected">مرفوضة</span>'
        : '<span class="badge b-pending">مستنية</span>';
    var h = '<div class="subc"><div class="nm">' + esc(nm) + ' ' + pill + '</div>' +
      '<div class="scbig" dir="ltr">' + esc(n.a) + ' - ' + esc(n.b) + '</div>' +
      '<div class="dt">' + esc(fmt(r.created_at)) + '</div>';
    if (r.screenshot_url) {
      h += '<a href="' + esc(r.screenshot_url) + '" target="_blank" rel="noopener">' +
        '<img class="thumb" src="' + esc(r.screenshot_url) + '" alt="سكرين النتيجة" loading="lazy"></a>';
    } else {
      h += '<div class="dt">مفيش سكرين</div>';
    }
    if (r.note) h += '<div class="dt">' + esc(r.note) + '</div>';
    if (r.status === 'pending' && g.match) {
      h += '<div class="acts"><button class="btn ok sm" data-sub-approve="' + esc(r.id) + '">اعتمد نتيجة ' + esc(nm) + '</button></div>';
    }
    h += '</div>';
    return h;
  }

  function render(groups, filter) {
    var list = groups.filter(function (g) { return pass(g, filter); });
    if (!list.length) {
      return '<div class="empty">مفيش نتايج مرفوعة في الفلتر ده.</div>';
    }
    return list.map(function (g) {
      var head = '<div class="subhead"><div class="nm">' +
        (g.roundNo ? ('الجولة ' + g.roundNo) : 'مباراة محذوفة') +
        (g.board ? (' · بورد ' + g.board) : '') + '</div>' +
        '<div class="sub">' + esc(g.aName) + ' ضد ' + esc(g.bName) + ' ' + statusBadge(g) + '</div>' +
        (g.saved ? ('<div class="dt">المسجّل في الماتش: <b dir="ltr">' + esc(g.saved) + '</b></div>') : '') +
        (g.agreeScore ? ('<div class="dt">النتيجة المتفق عليها: <b dir="ltr">' + esc(g.agreeScore) + '</b></div>') : '') +
        '</div>';

      var body = '<div class="subgrid' + (g.rows.length === 1 ? ' one' : '') + '">' + g.rows.map(function (r) { return rowBlock(g, r); }).join('') + '</div>';

      var acts = '';
      if (g.match && g.pending.length) {
        acts = '<div class="acts">' +
          (g.agree ? '<button class="btn ok sm" data-sub-approve="' + esc(g.pending[0].id) + '">اعتماد النتيجة المتفق عليها</button>' : '') +
          '<button class="btn no sm" data-sub-reject="' + esc(g.matchId) + '">رفض الرفعين</button>' +
          '<input type="number" min="0" max="20" data-msa="' + esc(g.matchId) + '" placeholder="أ">' +
          '<span>—</span>' +
          '<input type="number" min="0" max="20" data-msb="' + esc(g.matchId) + '" placeholder="ب">' +
          '<button class="btn gh sm" data-sub-manual="' + esc(g.matchId) + '">سجّل النتيجة يدوي</button>' +
          '</div>';
      }
      return '<div class="rnd">' + head + body + acts + '</div>';
    }).join('');
  }

  window.SwissSubs = { group: group, stats: stats, render: render, norm: norm, fmt: fmt, esc: esc };
})();
