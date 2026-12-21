/* fantasy-engine.js — محرك نقط الفانتاسي · البطولة 49
   دوال حساب خالصة: مفيش شبكة ولا DOM. الصفحة هي اللي بتجيب الداتا وبتنادي هنا.
   القواعد: فوز 3 / تعادل 1 / خسارة 0 · +1 لكل هدف لحد 3 · كلين شيت +2 ·
   الكابتن ×2 · مفيش نقط سالبة · المنسحب صفر من الجولة اللي انسحب فيها. */
(function () {
  'use strict';

  var P = { win: 3, draw: 1, loss: 0, goalCap: 3, cleanSheet: 2 };
  var TIERS = ['star', 'mid', 'dark'];

  function idx(list, key) {
    var m = {};
    (list || []).forEach(function (x) { m[String(x[key || 'id'])] = x; });
    return m;
  }

  /* الترتيب في لحظة فتح الجولة: 1..10 نجم · 11..32 وسط · 33..64 مفاجأة */
  function tierOf(rank) {
    var r = Number(rank) || 999;
    if (r <= 10) return 'star';
    if (r <= 32) return 'mid';
    return 'dark';
  }
  function tierLabel(t) {
    return t === 'star' ? 'نجم' : t === 'mid' ? 'وسط' : t === 'dark' ? 'مفاجأة' : 'حر';
  }
  function tierRange(t) {
    return t === 'star' ? 'توب 10' : t === 'mid' ? '11 - 32' : t === 'dark' ? '33 - 64' : 'أي حد';
  }

  /* نقط لاعب في جولة من النتايج المعتمدة بس */
  function playerRoundPoints(ctx, playerId, roundId) {
    var players = idx(ctx.players);
    var p = players[String(playerId)];
    if (!p) return 0;
    var ms = (ctx.matches || []).filter(function (m) {
      return String(m.round_id) === String(roundId) &&
        (String(m.player_a) === String(playerId) || String(m.player_b) === String(playerId));
    });
    var pts = 0;
    ms.forEach(function (m) {
      if (m.is_bye) { pts += P.win; return; }
      if (m.score_a == null || m.score_b == null) return;
      var isA = String(m.player_a) === String(playerId);
      var gf = isA ? m.score_a : m.score_b;
      var ga = isA ? m.score_b : m.score_a;
      pts += gf > ga ? P.win : (gf === ga ? P.draw : P.loss);
      pts += Math.min(gf, P.goalCap);
      if (ga === 0) pts += P.cleanSheet;
    });
    /* منسحب ومش لاعب في الجولة دي = صفر (مش بنحسبله حاجة من ورا الانسحاب) */
    if (p.withdrawn && !ms.length) pts = 0;
    return pts;
  }

  /* نقط اختيار واحد في جولة: {total, captain, dark} */
  function pickScore(ctx, pick, roundId) {
    var rid = roundId || pick.round_id;
    var slots = [pick.p1, pick.p2, pick.p3];
    var total = 0, captain = 0, dark = 0, parts = [];
    slots.forEach(function (pid, i) {
      var v = playerRoundPoints(ctx, pid, rid);
      var isCap = Number(pick.captain_slot) === i + 1;
      var got = isCap ? v * 2 : v;
      total += got;
      if (isCap) captain = got;
      if (i === 2) dark = got;
      parts.push({ slot: i + 1, player_id: pid, base: v, got: got, captain: isCap });
    });
    return { total: total, captain: captain, dark: dark, parts: parts };
  }

  /* ترتيب: مجموع النقط ← نقط الكابتن ← نقط المفاجأة */
  function rankRows(rows) {
    rows.sort(function (a, b) {
      return (b.total - a.total) || (b.captain - a.captain) || (b.dark - a.dark);
    });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return rows;
  }

  /* جدول جولة واحدة */
  function roundTable(ctx, picks, roundId) {
    var rows = (picks || []).filter(function (p) { return String(p.round_id) === String(roundId); })
      .map(function (p) {
        var s = pickScore(ctx, p, roundId);
        return {
          account_ref: p.account_ref, round_id: p.round_id, pick: p,
          total: s.total, captain: s.captain, dark: s.dark, parts: s.parts
        };
      });
    return rankRows(rows);
  }

  /* الترتيب العام: مجموع الجولات + عدد الجولات اللي اختار فيها */
  function overallTable(ctx, picks) {
    var by = {};
    (picks || []).forEach(function (p) {
      var k = p.account_ref;
      if (!by[k]) by[k] = { account_ref: k, total: 0, captain: 0, dark: 0, rounds: 0, byRound: {} };
      var s = pickScore(ctx, p, p.round_id);
      by[k].total += s.total;
      by[k].captain += s.captain;
      by[k].dark += s.dark;
      by[k].rounds += 1;
      by[k].byRound[p.round_id] = s.total;
    });
    return rankRows(Object.keys(by).map(function (k) { return by[k]; }));
  }

  /* مين كسب كل جولة (بادج «ملك الفانتاسي») */
  function roundWinners(ctx, picks, rounds) {
    var out = {};
    (rounds || []).forEach(function (r) {
      var t = roundTable(ctx, picks, r.id);
      if (t.length && t[0].total > 0) out[String(r.id)] = t[0].account_ref;
    });
    return out;
  }

  window.FantasyEngine = {
    P: P, TIERS: TIERS,
    tierOf: tierOf, tierLabel: tierLabel, tierRange: tierRange,
    playerRoundPoints: playerRoundPoints, pickScore: pickScore,
    roundTable: roundTable, overallTable: overallTable, roundWinners: roundWinners
  };
})();
