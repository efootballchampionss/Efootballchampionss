/* fantasy-engine.js — محرك نقط الفانتاسي · البطولة 49
   دوال حساب خالصة: مفيش شبكة ولا DOM. الصفحة هي اللي بتجيب الداتا وبتنادي هنا.
   القواعد: مهاجم = أهدافه بس · وسط = أهدافه + نظافة الشباك · دفاع = نظافة الشباك بس ·
   فوز 3 / تعادل 1 · هدف = 1 · نظافة شباك = +2 · 3 أهداف أو أكتر = بونص +2 ·
   الكابتن ×2 · مفيش نقط سالبة · المنسحب صفر من الجولة اللي انسحب فيها.
   المركز بيجي من p.position (أو p.pos) — لو مش معروف بيتعامل كوسط. */
(function () {
  'use strict';

  /* ===== الكونفيج · كل أرقام النقط هنا وبس =====
    تعديل أي قاعدة = تعديل رقم واحد في السطر اللي تحته. */
 var P = {
 win: 3,           /* فوز */
 draw: 1,          /* تعادل */
 loss: 0,          /* خسارة */
 goal: 1,          /* هدف للاعب (المهاجم والوسط بس · الدفاع ملهوش أهداف) */
 hatTrickFrom: 3,  /* من كام هدف يبدأ بونص الهاتريك */
 hatTrickBonus: 2, /* قيمة بونص الهاتريك */
 cleanSheet: 2,    /* نظافة الشباك (الدفاع والوسط بس · المهاجم لأ) */
 captain: 2,        /* مضاعف الكابتن */
 positionSource: 'slot' /* منين ناخد مركز اللاعب: 'slot' = من الخانة (١ هجوم · ٢ وسط · ٣ دفاع) · 'player' = من بيانات اللاعب */
 };
 /* الخانة 1 هجوم · 2 وسط · 3 دفاع — بتتحسب بس لما positionSource = 'slot' */
 var SLOT_POS = ['att', 'mid', 'def'];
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
  function playerRoundPoints(ctx, playerId, roundId, slot) {
    var players = idx(ctx.players);
    var p = players[String(playerId)];
    if (!p) return 0;
    var ms = (ctx.matches || []).filter(function (m) {
      return String(m.round_id) === String(roundId) &&
        (String(m.player_a) === String(playerId) || String(m.player_b) === String(playerId));
    });
    var pts = 0;
    /* المركز: من الخانة لو الفلاج كده، وإلا من بيانات اللاعب، وإلا وسط */
    var pos = (P.positionSource === 'slot' && slot)
      ? (SLOT_POS[Number(slot) - 1] || 'mid')
      : String(p.position || p.pos || '').toLowerCase();
    ms.forEach(function (m) {
      if (m.is_bye) { pts += P.win; return; }
      if (m.score_a == null || m.score_b == null) return;
      var isA = String(m.player_a) === String(playerId);
      var gf = isA ? m.score_a : m.score_b;
      var ga = isA ? m.score_b : m.score_a;
      pts += gf > ga ? P.win : (gf === ga ? P.draw : P.loss);
      /* مهاجم = أهدافه بس · وسط = أهدافه + نظافة الشباك · دفاع = نظافة الشباك بس */
      var isAtt = pos === 'att' || pos === 'fw' || pos === 'st' || pos === 'هجوم' || pos === 'مهاجم';
      var isDef = pos === 'def' || pos === 'df' || pos === 'دفاع';
      if (!isDef) pts += gf * P.goal;                    /* هدف = نقطة (مش للدفاع) */
      if (gf >= P.hatTrickFrom) pts += P.hatTrickBonus;  /* 3 أهداف أو أكتر = +2 */
      if (ga === 0 && !isAtt) pts += P.cleanSheet;       /* نظافة الشباك مش للمهاجم */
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
      var v = playerRoundPoints(ctx, pid, rid, i + 1);
      var isCap = Number(pick.captain_slot) === i + 1;
      var got = isCap ? v * P.captain : v;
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
