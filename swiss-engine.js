/* ============================================================================
   Swiss-system engine — أبطال إيفوتبول
   ----------------------------------------------------------------------------
   Pure JavaScript, no dependencies, no database access.
   Give it players and results; it returns pairings, standings, tie-breaks,
   top-16 qualification and the knockout seeding.

   Works in the browser  ->  window.SwissEngine
   Works in Node         ->  require('./swiss-engine.js')

   Nothing here reads or writes the site's Supabase tables. Wiring it to the
   site is a separate step (see swiss-schema.sql).
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SwissEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var WIN = 3;          // نقاط الفوز
  var DRAW = 1;         // نقاط التعادل
  var BYE_POINTS = 3;   // نقاط الباي (لاعب من غير خصم) — ٦٤ لاعب عدد زوجي فمش بيحصل

  /* ---------- helpers ---------- */

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rand) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  /* ---------- create ---------- */

  /**
   * createTournament({players:[{id,name,rating}], seedMode:'rating'|'random', rngSeed})
   * seedMode decides the round-1 order only: rating = strongest first (default),
   * random = draw. Both are deterministic for a given rngSeed.
   */
  function createTournament(opts) {
    opts = opts || {};
    var seedMode = opts.seedMode === 'random' ? 'random' : 'rating';
    var rand = mulberry32(opts.rngSeed == null ? 20261220 : opts.rngSeed);
    var players = (opts.players || []).map(function (p, i) {
      return {
        id: String(p.id != null ? p.id : 'p' + (i + 1)),
        name: p.name || ('لاعب ' + (i + 1)),
        rating: p.rating == null ? 1000 : Number(p.rating),
        withdrawn: !!p.withdrawn
      };
    });
    var idx = players.map(function (_, i) { return i; });
    if (seedMode === 'random') shuffle(idx, rand);          // قرعة موثقة بـ rngSeed
    else idx.sort(function (a, b) { return (players[b].rating - players[a].rating) || String(players[a].name).localeCompare(String(players[b].name), 'ar'); });
    idx.forEach(function (playerIndex, pos) { players[playerIndex].seed = pos + 1; });
    return {
      players: players,
      rounds: [],
      seedMode: seedMode,
      // 'fold' = الجولة الأولى: النص الأول ضد النص التاني (1×33) — قاعدة FIDE
      // 'top-bottom' = الأقوى ضد الأضعف (1×64)
      firstRoundPairing: opts.firstRoundPairing === 'top-bottom' ? 'top-bottom' : 'fold'
    };
  }

  /* ---------- stats / standings ---------- */

  function computeStats(state) {
    var stats = {};
    state.players.forEach(function (p) {
      stats[p.id] = {
        id: p.id, name: p.name, rating: p.rating, seed: p.seed,
        played: 0, wins: 0, draws: 0, losses: 0,
        gf: 0, ga: 0, gd: 0, points: 0, byes: 0, withdrawn: !!p.withdrawn,
        opponents: [], met: {}
      };
    });
    state.rounds.forEach(function (r) {
      r.matches.forEach(function (m) {
        var A = stats[m.a];
        if (!A) return;
        if (m.b == null || m.bye) {                    // باي
          A.played++; A.byes++; A.wins++; A.points += BYE_POINTS;
          return;
        }
        if (m.sa == null || m.sb == null) return;       // ماتش لسه ما اتلعبتش
        var B = stats[m.b];
        A.played++; B.played++;
        A.gf += m.sa; A.ga += m.sb;
        B.gf += m.sb; B.ga += m.sa;
        A.opponents.push(m.b); B.opponents.push(m.a);
        if (A.met[m.b]) { A.met[m.b].gf += m.sa; A.met[m.b].ga += m.sb; }
        else A.met[m.b] = { gf: m.sa, ga: m.sb };
        if (B.met[m.a]) { B.met[m.a].gf += m.sb; B.met[m.a].ga += m.sa; }
        else B.met[m.a] = { gf: m.sb, ga: m.sa };
        if (m.sa > m.sb) { A.wins++; B.losses++; A.points += WIN; }
        else if (m.sa < m.sb) { B.wins++; A.losses++; B.points += WIN; }
        else { A.draws++; B.draws++; A.points += DRAW; B.points += DRAW; }
      });
    });
    /* الباي: خصم وهمي بنقطة = متوسط نقط خصومه الحقيقيين (أو متوسط البطولة لو مفيش خصوم)،
       عشان اللاعب اللي خد باي ما يتظلمش في البوكهولز بسبب إنه لعب ماتش أقل. */
    var tourSum = 0, tourCnt = 0;
    Object.keys(stats).forEach(function (k) { tourSum += stats[k].points; tourCnt++; });
    var tourAvg = tourCnt ? (tourSum / tourCnt) : 0;
    Object.keys(stats).forEach(function (id) {
      var s = stats[id];
      s.gd = s.gf - s.ga;
      var realSum = s.opponents.reduce(function (total, oid) {
        return total + (stats[oid] ? stats[oid].points : 0);
      }, 0);
      s.buchholzReal = realSum;
      s.virtualOpponentPoints = 0;
      if (s.byes) {
        var avg = s.opponents.length ? (realSum / s.opponents.length) : tourAvg;
        s.virtualOpponentPoints = avg * s.byes;
      }
      s.buchholz = realSum + s.virtualOpponentPoints;
    });
    return stats;
  }

  /**
   * standings(state) -> array sorted by the tournament's tie-break order:
   *   points -> opponent points (Buchholz) -> goal difference -> head-to-head -> seed
   *   (النقاط ← بوكهولز ← فارق الأهداف ← المواجهة المباشرة) — موحّد في كل الصفحات
   * Each row: {rank,id,name,played,wins,draws,losses,gf,ga,gd,points,buchholz,seed}
   */
  function standings(state) {
    var stats = computeStats(state);
    var arr = Object.keys(stats).map(function (k) { return stats[k]; });
    arr.sort(function (x, y) {
      return (y.points - x.points) ||
             (y.buchholz - x.buchholz) ||
             (y.gd - x.gd) ||
             (x.seed - y.seed) ||
             String(x.name).localeCompare(String(y.name), 'ar');
    });
    // head-to-head: inside a run tied on points/GD/Buchholz, rank by the mini-league
    // of the matches played among the tied players (direct result when it is two of them).
    var i = 0;
    while (i < arr.length) {
      var j = i + 1;
      while (j < arr.length &&
             arr[j].points === arr[i].points &&
             arr[j].buchholz === arr[i].buchholz &&
             arr[j].gd === arr[i].gd) j++;
      if (j - i > 1) {
        var run = arr.slice(i, j);
        var ids = {};
        run.forEach(function (p) { ids[p.id] = true; });
        var anyMet = run.some(function (p) {
          return Object.keys(p.met).some(function (oid) { return ids[oid]; });
        });
        if (anyMet) {
          var mini = {};
          run.forEach(function (p) { mini[p.id] = 0; });
          run.forEach(function (p) {
            Object.keys(p.met).forEach(function (oid) {
              if (!ids[oid]) return;
              var h = p.met[oid];
              if (h.gf > h.ga) mini[p.id] += WIN;
              else if (h.gf === h.ga) mini[p.id] += DRAW;
            });
          });
          var ordered = run.slice().sort(function (x, y) {
            return (mini[y.id] - mini[x.id]) || (x.seed - y.seed);
          });
          for (var k = 0; k < ordered.length; k++) arr[i + k] = ordered[k];
        }
      }
      i = j;
    }
    arr.forEach(function (s, k) { s.rank = k + 1; });
    return arr;
  }

  /* ---------- pairing ---------- */

  function metChecker(state) {
    var met = {};
    state.rounds.forEach(function (r) {
      r.matches.forEach(function (m) {
        if (m.b == null) return;
        met[m.a + '|' + m.b] = true;
        met[m.b + '|' + m.a] = true;
      });
    });
    return function (a, b) { return !!met[a + '|' + b]; };
  }

  // Exact matching inside one score bracket. Prefers top-half vs bottom-half
  // (the classic fold) and never returns a pair that has already met.
  function matchGroup(pool, hasMet) {
    var nodes = 0;
    function rec(list) {
      if (list.length === 0) return [];
      if (++nodes > 60000) return null;
      var a = list[0];
      var rest = list.slice(1);
      for (var i = rest.length - 1; i >= 0; i--) {   // farthest (bottom half) first
        var b = rest[i];
        if (hasMet(a, b)) continue;
        var remaining = rest.slice(0, i).concat(rest.slice(i + 1));
        var sub = rec(remaining);
        if (sub) return [[a, b]].concat(sub);
      }
      return null;
    }
    return rec(pool.slice());
  }

  /**
   * nextRound(state) -> {number, matches:[{board,a,b,sa,sb,bye}], floats}
   * Does not mutate the tournament; pass the result to addRound().
   * Pairing rule: score brackets, no repeat pairings, odd bracket floats one
   * player down to the bracket below.
   */
  /* يرفض التوليد لو الجولة اللي قبلها فيها أي ماتش من غير نتيجة */
  function openMatches(round) {
    if (!round) return [];
    return (round.matches || []).filter(function (m) {
      return !(m.bye || m.b == null) && (m.sa == null || m.sb == null);
    });
  }

  /* تزاوج كامل من غير أي مواجهة متكررة — بيرجع null لو مفيش حل */
  function pairPool(pool, st, rankIndex, hasMet) {
    var pts = {};
    st.forEach(function (s) { pts[s.id] = s.points; });
    var remaining = pool.slice().sort(function (a, b) { return rankIndex[a] - rankIndex[b]; });
    var out = [];
    var nodes = 0;
    var LIMIT = 400000;
    function rec() {
      if (remaining.length === 0) return true;
      if (++nodes > LIMIT) return false;
      var a = remaining.shift();
      var cands = remaining.slice().sort(function (x, y) {
        var dx = Math.abs((pts[x] || 0) - (pts[a] || 0));
        var dy = Math.abs((pts[y] || 0) - (pts[a] || 0));
        if (dx !== dy) return dx - dy;
        return Math.abs(rankIndex[x] - rankIndex[a]) - Math.abs(rankIndex[y] - rankIndex[a]);
      });
      for (var i = 0; i < cands.length; i++) {
        var b = cands[i];
        if (hasMet(a, b)) continue;
        var idx = remaining.indexOf(b);
        remaining.splice(idx, 1);
        out.push([a, b]);
        if (rec()) return true;
        out.pop();
        remaining.splice(idx, 0, b);
      }
      remaining.unshift(a);
      return false;
    }
    return rec() ? out : null;
  }

  /* تزاوج مجموعات النقاط بطيّ كل مجموعة (fold) — بيقلل التعويم بين المجموعات.
     المجموعة الفردية بتعوّم أقل لاعب لتحت، ولو التزاوج اتقفل بمواجهات متكررة
     بيعوّم لاعبين كمان. بيرجع null لو مفيش حل، وساعتها بنرجع للتزاوج العام. */
  function matchFold(pool, hasMet) {
    var nodes = 0;
    function rec(list) {
      if (!list.length) return [];
      if (++nodes > 120000) return null;
      var a = list[0], rest = list.slice(1), half = Math.floor(list.length / 2);
      var order = rest.map(function (_, i) { return i; })
        .sort(function (x, y) { return Math.abs((x + 1) - half) - Math.abs((y + 1) - half); });
      for (var k = 0; k < order.length; k++) {
        var b = rest[order[k]];
        if (hasMet(a, b)) continue;
        var sub = rec(rest.slice(0, order[k]).concat(rest.slice(order[k] + 1)));
        if (sub) return [[a, b]].concat(sub);
      }
      return null;
    }
    return rec(pool.slice());
  }

  function pairBrackets(pool, st, hasMet) {
    var pts = {};
    st.forEach(function (x) { pts[x.id] = x.points; });
    var groups = {}, keys = [];
    pool.forEach(function (id) {
      if (!groups[pts[id]]) { groups[pts[id]] = []; keys.push(pts[id]); }
      groups[pts[id]].push(id);
    });
    keys.sort(function (a, b) { return b - a; });
    var pairs = [], carry = [];
    for (var gi = 0; gi < keys.length; gi++) {
      var grp = carry.concat(groups[keys[gi]]); carry = [];
      var last = gi === keys.length - 1;
      while (true) {
        if (grp.length % 2 === 1) {
          if (last) return null;
          carry = [grp.pop()];
        }
        var m = matchFold(grp, hasMet);
        if (m) { pairs = pairs.concat(m); break; }
        if (last || grp.length <= 2) return null;
        carry.unshift(grp.pop());
        if (grp.length % 2 === 1) carry.unshift(grp.pop());
      }
    }
    return carry.length ? null : pairs;
  }

  function nextRound(state) {
    var prev = state.rounds.length ? state.rounds[state.rounds.length - 1] : null;
    var open = openMatches(prev);
    if (open.length) {
      var gerr = new Error('الجولة ' + prev.number + ' فيها ' + open.length + ' ماتش من غير نتيجة — سجّل النتايج الأول.');
      gerr.code = 'ROUND_INCOMPLETE';
      throw gerr;
    }
    var st = standings(state);
    var hasMet = metChecker(state);
    var rankIndex = {};
    st.forEach(function (s, i) { rankIndex[s.id] = i; });

    var pool = st.map(function (s) { return s.id; })
      .filter(function (id) {
        var p = state.players.filter(function (x) { return x.id === id; })[0];
        return !(p && p.withdrawn);
      });
    var byeId = null;

    if (pool.length % 2 === 1) {
      var byeCount = {};
      state.rounds.forEach(function (r) {
        r.matches.forEach(function (m) { if (m.bye || m.b == null) byeCount[m.a] = (byeCount[m.a] || 0) + 1; });
      });
      for (var k = pool.length - 1; k >= 0; k--) {          // lowest-ranked without a bye yet
        if (!byeCount[pool[k]]) { byeId = pool[k]; pool.splice(k, 1); break; }
      }
      if (!byeId) byeId = pool.pop();
    }

    var pairs = null;

    // الجولة الأولى: مفيش نتايج، فالتزاوج على حسب الترتيب الأولي بس
    if (state.rounds.length === 0 && state.firstRoundPairing === 'fold') {
      var half = Math.floor(pool.length / 2);
      pairs = [];
      for (var f = 0; f < half; f++) pairs.push([pool[f], pool[f + half]]);
    } else {
      pairs = pairBrackets(pool, st, hasMet) || pairPool(pool, st, rankIndex, hasMet);
      if (!pairs) {
        var perr = new Error('مفيش تزاوج ممكن من غير مواجهة متكررة — المحرك رفض توليد الجولة. زوّد التعويم أو راجع الانسحابات.');
        perr.code = 'NO_PAIRING';
        throw perr;
      }
    }

    pairs.sort(function (p, q) {
      return Math.min(rankIndex[p[0]], rankIndex[p[1]]) - Math.min(rankIndex[q[0]], rankIndex[q[1]]);
    });
    pairs = pairs.map(function (p) {
      return rankIndex[p[0]] <= rankIndex[p[1]] ? p : [p[1], p[0]];   // higher-ranked listed first
    });

    var matches = pairs.map(function (p, i) {
      return { board: i + 1, a: p[0], b: p[1], sa: null, sb: null, bye: false };
    });
    if (byeId) matches.push({ board: matches.length + 1, a: byeId, b: null, sa: null, sb: null, bye: true });

    var pointsBefore = {};
    st.forEach(function (s) { pointsBefore[s.id] = s.points; });
    var floats = matches.filter(function (m) {
      return m.b != null && pointsBefore[m.a] !== pointsBefore[m.b];
    }).length;

    return { number: state.rounds.length + 1, matches: matches, floats: floats };
  }

  function addRound(state, round) {
    if (round.number !== state.rounds.length + 1) throw new Error('round out of order');
    state.rounds.push(round);
    return round;
  }

  function setResult(state, roundNumber, board, sa, sb) {
    var r = state.rounds[roundNumber - 1];
    if (!r) throw new Error('no such round');
    var m = r.matches.filter(function (x) { return x.board === board; })[0];
    if (!m) throw new Error('no such board');
    if (m.bye || m.b == null) throw new Error('bye has no score');
    if (!Number.isInteger(sa) || !Number.isInteger(sb) || sa < 0 || sb < 0 || sa > 20 || sb > 20) throw new Error('bad score');
    m.sa = sa; m.sb = sb;
    return m;
  }

  /* ---------- withdrawals / substitutes / absences ---------- */

  function player(state, id) {
    return state.players.filter(function (p) { return p.id === id; })[0];
  }

  /**
   * withdraw(state, id) — اللاعب بينسحب: نتايجه اللي لعبها بتفضل زي ما هي،
   * وخصومه في الماتشات اللي ما اتلعبتش بياخدوا ٢-٠، ومش بيتزاوج في الجولات الجاية.
   */
  function withdraw(state, id) {
    var p = player(state, id);
    if (!p) throw new Error('no such player');
    p.withdrawn = true;
    var awarded = 0;
    state.rounds.forEach(function (r) {
      r.matches.forEach(function (m) {
        if (m.bye || m.b == null) return;
        if (m.sa != null && m.sb != null) return;         // نتيجته اتلعبت: تفضل زي ما هي
        if (m.a === id) { m.sa = 0; m.sb = 2; awarded++; }
        else if (m.b === id) { m.sa = 2; m.sb = 0; awarded++; }
      });
    });
    return awarded;
  }

  /**
   * substitute(state, oldId, newPlayer) — بديل بيورث مكان المنسحب:
   * نفس النتايج ونفس المواجهات (فمش بيتقابل مع حد اللاعب القديم قابل).
   */
  function substitute(state, oldId, newPlayer) {
    var p = player(state, oldId);
    if (!p) throw new Error('no such player');
    var nid = String(newPlayer.id);
    if (player(state, nid)) throw new Error('id already used');
    state.rounds.forEach(function (r) {
      r.matches.forEach(function (m) {
        if (m.a === oldId) m.a = nid;
        if (m.b === oldId) m.b = nid;
      });
    });
    p.id = nid;
    p.name = newPlayer.name || p.name;
    if (newPlayer.rating != null) p.rating = Number(newPlayer.rating);
    p.withdrawn = false;
    return p;
  }

  /**
   * setAbsence(state, roundNumber, board, absentPlayerId) — غياب: الخصم ٢-٠.
   */
  function setAbsence(state, roundNumber, board, absentId) {
    var r = state.rounds[roundNumber - 1];
    if (!r) throw new Error('no such round');
    var m = r.matches.filter(function (x) { return x.board === board; })[0];
    if (!m || m.bye) throw new Error('no such match');
    if (m.a === absentId) { m.sa = 0; m.sb = 2; }
    else if (m.b === absentId) { m.sa = 2; m.sb = 0; }
    else throw new Error('player not in this match');
    return m;
  }

  /* ---------- qualification + knockout seeding ---------- */

  /**
   * qualify(state, 16) -> {standings, qualified, bracket}
   * bracket: [{slot, a, b}] with 1v16, 2v15, ... 8v9 (a = better seed)
   */
  function qualify(state, size) {
    size = size || 16;
    var st = standings(state);
    var top = st.filter(function (x) { return !x.withdrawn; }).slice(0, size);   // المنسحب برّه التأهل
    var bracket = [];
    for (var i = 0; i < Math.floor(size / 2); i++) {
      bracket.push({ slot: i + 1, a: top[i], b: top[size - 1 - i] });
    }
    return { standings: st, qualified: top, bracket: bracket };
  }

  /* ---------- self-checks ---------- */

  /**
   * invariants(state) -> a report the page and the test harness both print.
   */
  function invariants(state) {
    var stats = computeStats(state);
    var ids = Object.keys(stats);
    var repeatPairs = [];
    var seen = {};
    var byes = 0;
    var decisive = 0, drawn = 0, unplayed = 0, playedMatches = 0;

    state.rounds.forEach(function (r) {
      r.matches.forEach(function (m) {
        if (m.b == null || m.bye) { byes++; return; }
        var key = [m.a, m.b].sort().join('|');
        if (seen[key]) repeatPairs.push({ pair: key, rounds: [seen[key], r.number] });
        else seen[key] = r.number;
        if (m.sa == null || m.sb == null) { unplayed++; return; }
        playedMatches++;
        if (m.sa === m.sb) drawn++; else decisive++;
      });
    });

    var playedCounts = ids.map(function (id) { return stats[id].played; });
    var totalPoints = ids.reduce(function (t, id) { return t + stats[id].points; }, 0);
    var expectedPoints = decisive * WIN + drawn * (DRAW * 2) + byes * BYE_POINTS;
    var gdSum = ids.reduce(function (t, id) { return t + stats[id].gd; }, 0);

    var buchholzChecks = ids.slice(0, 3).map(function (id) {
      var s = stats[id];
      var manual = s.opponents.map(function (oid) { return stats[oid] ? stats[oid].points : 0; });
      return {
        id: id, name: s.name,
        opponents: s.opponents.slice(),
        opponentPoints: manual,
        computed: s.buchholz,
        manualSum: manual.reduce(function (a, b) { return a + b; }, 0)
      };
    });

    return {
      players: ids.length,
      rounds: state.rounds.length,
      matchesPerRound: state.rounds.map(function (r) { return r.matches.filter(function (m) { return m.b != null; }).length; }),
      floatsPerRound: state.rounds.map(function (r) { return r.floats || 0; }),
      playedMatches: playedMatches,
      unplayed: unplayed,
      byes: byes,
      decisive: decisive,
      drawn: drawn,
      repeatPairs: repeatPairs,
      minPlayed: Math.min.apply(null, playedCounts),
      maxPlayed: Math.max.apply(null, playedCounts),
      totalPoints: totalPoints,
      expectedPoints: expectedPoints,
      gdSum: gdSum,
      buchholzChecks: buchholzChecks,
      ok: repeatPairs.length === 0 && unplayed === 0 &&
          Math.min.apply(null, playedCounts) === state.rounds.length &&
          Math.max.apply(null, playedCounts) === state.rounds.length &&
          totalPoints === expectedPoints && gdSum === 0
    };
  }

  return {
    WIN: WIN, DRAW: DRAW, BYE_POINTS: BYE_POINTS,
    createTournament: createTournament,
    computeStats: computeStats,
    standings: standings,
    nextRound: nextRound,
    addRound: addRound,
    setResult: setResult,
    qualify: qualify,
    withdraw: withdraw,
    substitute: substitute,
    setAbsence: setAbsence,
    invariants: invariants,
    mulberry32: mulberry32
  };
});
