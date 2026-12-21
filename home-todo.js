/* home-todo.js — «اللي يهمك دلوقتي» في الرئيسية.
   بطاقة واحدة تحت إعلان البطولة: ماتشك في الجولة المفتوحة + العداد + واتساب الخصم + اختياراتك في الفانتاسي.
   إضافة بس: مفيش أي تعديل على app.js. لو عايز ترجّعها، شيل الـscript من index.html. */
(function () {
  var SB = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var DEMO = /[?&]demo=1/.test(location.search);
  var TNAME = DEMO ? 'تجربة الفانتاسي' : 'البطولة 49';
  var FANT = '49-fantasy.html' + (DEMO ? '?demo=1' : '');
  var data = null, timer = null;

  function sess() { try { var s = JSON.parse(localStorage.getItem('as') || sessionStorage.getItem('as') || 'null'); return s && s.a ? s : null; } catch (e) { return null; } }
  function H(x) { var ss = sess(); var tok = (ss && ss.a) ? ss.a : KEY; var h = { apikey: KEY, Authorization: 'Bearer ' + tok }; for (var k in x) h[k] = x[k]; return h; }
  function get(p) { return fetch(SB + '/rest/v1/' + p, { headers: H() }).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { return String(n == null ? '' : n); }

  function account() {
    var s = sess(); if (!s) return Promise.resolve(null);
    return fetch(SB + '/auth/v1/user', { headers: H({ Authorization: 'Bearer ' + s.a }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (u) {
      if (!u) return null;
      var phone = String(u.phone || '').replace(/\D/g, '');
      var email = String(u.email || '').toLowerCase();
      var fromEmail = (email.split('@')[0] || '').replace(/^p/, '').replace(/\D/g, '');
      var ref = phone || fromEmail || email;
      return { ref: ref, email: email };
    }).catch(function () { return null; });
  }

  function pickOpen(rounds) {
    var now = Date.now();
    for (var i = 0; i < rounds.length; i++) {
      var r = rounds[i];
      var o = r.opens_at ? Date.parse(r.opens_at) : 0, c = r.closes_at ? Date.parse(r.closes_at) : 0;
      if (o && c && now >= o && now < c) return r;
    }
    return null;
  }
  function nextRound(rounds) {
    var now = Date.now(), best = null;
    rounds.forEach(function (r) { var o = r.opens_at ? Date.parse(r.opens_at) : 0; if (o && o > now && (!best || o < Date.parse(best.opens_at))) best = r; });
    return best;
  }

  function left(c) {
    var ms = c - Date.now(); if (ms <= 0) return 'قفلت';
    var h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return (h ? h + ':' : '') + p(m) + ':' + p(s);
  }

  function css() {
    if (document.getElementById('todo49css')) return;
    var st = document.createElement('style'); st.id = 'todo49css';
    st.textContent = [
      '#todo49{max-width:720px;margin:10px auto 6px;padding:0 12px;font-family:inherit;direction:rtl}',
      '#todo49 .tt-card{background:linear-gradient(160deg,#0d2a52,#0a1f3d);border:1px solid #ffffff1f;border-radius:18px;padding:14px;color:#eaf1ff;box-shadow:0 8px 22px #00000038}',
      '#todo49 .tt-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
      '#todo49 .tt-t{font-weight:900;font-size:.95rem}',
      '#todo49 .tt-pill{background:#f0c24a;color:#08213f;font-weight:900;font-size:.72rem;padding:3px 9px;border-radius:999px}',
      '#todo49 .tt-demo{background:#3a2a05;color:#f7ce58;border:1px solid #f0c24a55;font-weight:800;font-size:.7rem;padding:3px 8px;border-radius:999px}',
      '#todo49 .tt-vs{display:flex;align-items:center;gap:8px;justify-content:space-between;background:#ffffff0d;border-radius:14px;padding:10px}',
      '#todo49 .tt-side{flex:1;text-align:center;font-weight:800;font-size:.86rem;line-height:1.3}',
      '#todo49 .tt-side small{display:block;font-weight:600;font-size:.68rem;color:#9fb3d9;margin-top:2px}',
      '#todo49 .tt-mid{font-weight:900;color:#f0c24a;font-size:.95rem}',
      '#todo49 .tt-line{margin-top:10px;font-size:.78rem;color:#cfe0ff;display:flex;justify-content:space-between;gap:8px;align-items:center}',
      '#todo49 .tt-clock{font-weight:900;color:#f0c24a;font-variant-numeric:tabular-nums;direction:ltr}',
      '#todo49 .tt-btns{display:flex;gap:8px;margin-top:12px}',
      '#todo49 .tt-b{flex:1;text-align:center;text-decoration:none;font-weight:900;font-size:.82rem;padding:11px 8px;border-radius:12px}',
      '#todo49 .tt-wa{background:#1f8a4c;color:#fff}',
      '#todo49 .tt-gh{background:#f0c24a;color:#08213f}',
      '#todo49 .tt-mut{background:#ffffff14;color:#cfe0ff}',
      '#todo49 .tt-note{margin:0;font-size:.8rem;color:#cfe0ff;line-height:1.5}'
    ].join('');
    document.head.appendChild(st);
  }

  function html() {
    var d = data, out = '';
    if (!d) return '';
    if (d.state === 'open' && d.mine) {
      var m = d.mine, oppName = m.oppName || 'الخصم', oppKey = String(m.oppKey || '').replace(/\D/g, '');
      var wa = oppKey.length >= 10 ? 'https://wa.me/' + oppKey + '?text=' + encodeURIComponent('السلام عليكم، أنا خصمك في الجولة ' + d.round.number + ' — بطولة أبطال إيفوتبول.') : '';
      out += '<div class="tt-top"><span class="tt-t">دورك دلوقتي</span><span class="tt-pill">الجولة ' + d.round.number + '</span>' + (DEMO ? '<span class="tt-demo">تجربة</span>' : '') + '</div>';
      out += '<div class="tt-vs"><div class="tt-side">' + esc(d.myName) + '<small>انت</small></div><div class="tt-mid">' + (m.scored ? (num(m.score_a) + ' - ' + num(m.score_b)) : 'VS') + '</div><div class="tt-side">' + esc(oppName) + '<small>الخصم</small></div></div>';
      out += '<div class="tt-line"><span>' + (m.scored ? 'النتيجة اتسجلت — ' + (m.won ? 'فوز 🎉' : (m.draw ? 'تعادل' : 'خسارة')) : 'بتقفل بعد') + '</span>' + (m.scored ? '' : '<span class="tt-clock" id="ttClock">' + left(Date.parse(d.round.closes_at)) + '</span>') + '</div>';
      if (d.fan) out += '<div class="tt-line"><span>فانتاسي الجولة</span><span style="font-weight:800;color:#eaf1ff">' + esc(d.fan) + '</span></div>';
      else out += '<div class="tt-line"><span>فانتاسي الجولة</span><span style="font-weight:800;color:#f0c24a">لسه ما اخترتش</span></div>';
      out += '<div class="tt-btns">' + (wa ? '<a class="tt-b tt-wa" href="' + wa + '" target="_blank" rel="noopener">كلّم الخصم واتساب</a>' : '') + '<a class="tt-b tt-gh" href="#h49">سجّل النتيجة</a></div>';
      out += '<div class="tt-btns"><a class="tt-b tt-mut" href="' + FANT + '">الفانتاسي: ' + (d.fan ? 'غيّر اختيارك' : 'اختار ٣ لاعبين') + '</a></div>';
      return out;
    }
    if (d.state === 'open') {
      out += '<div class="tt-top"><span class="tt-t">الجولة ' + d.round.number + ' مفتوحة</span>' + (DEMO ? '<span class="tt-demo">تجربة</span>' : '') + '</div>';
      out += '<p class="tt-note">' + (d.myName ? 'مفيش ماتش ليك في الجولة دي (باي أو مش متأهل).' : 'انت مش مسجل في البطولة دي، بس تقدر تلعب فانتاسي.') + '</p>';
      out += '<div class="tt-line"><span>بتقفل بعد</span><span class="tt-clock" id="ttClock">' + left(Date.parse(d.round.closes_at)) + '</span></div>';
      out += '<div class="tt-btns"><a class="tt-b tt-gh" href="' + FANT + '">' + (d.fan ? 'فانتاسي: غيّر اختيارك' : 'اختار ٣ لاعبين فانتاسي') + '</a></div>';
      return out;
    }
    if (d.state === 'soon') {
      out += '<div class="tt-top"><span class="tt-t">الجولة ' + d.round.number + ' لسه ما فتحتش</span>' + (DEMO ? '<span class="tt-demo">تجربة</span>' : '') + '</div>';
      out += '<p class="tt-note">بتفتح ' + esc(d.round.opensText) + ' — أول ما تفتح هتلاقي ماتشك هنا.</p>';
      out += '<div class="tt-btns"><a class="tt-b tt-gh" href="' + FANT + '">الفانتاسي</a></div>';
      return out;
    }
    out += '<div class="tt-top"><span class="tt-t">' + (DEMO ? 'تجربة الفانتاسي' : 'البطولة 49') + '</span>' + (DEMO ? '<span class="tt-demo">تجربة</span>' : '') + '</div>';
    out += '<p class="tt-note">' + esc(d.msg || 'مفيش جولة مفتوحة دلوقتي.') + '</p>';
    return out;
  }

  function mount() {
    css();
    var h = html();
    if (!h) { var old = document.getElementById('todo49'); if (old) old.remove(); return; }
    var host = document.getElementById('todo49');
    if (!host) {
      host = document.createElement('section'); host.id = 'todo49';
      var anchor = document.getElementById('h49');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(host, anchor.nextSibling);
      else { var nc = document.getElementById('navcards'); if (nc && nc.parentNode) nc.parentNode.insertBefore(host, nc); else return; }
    }
    host.innerHTML = '<div class="tt-card">' + h + '</div>';
  }

  function tick() {
    var el = document.getElementById('ttClock');
    if (!el || !data || !data.round || !data.round.closes_at) return;
    el.textContent = left(Date.parse(data.round.closes_at));
  }

  function fmtDay(ts) {
    try { return new Date(ts).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ts; }
  }

  function load() {
    return account().then(function (acc) {
      return get('swiss_tournaments?select=id,name,status&name=eq.' + encodeURIComponent(TNAME) + '&limit=1').then(function (ts) {
        var t = (ts || [])[0];
        if (!t) { data = { state: 'none', msg: 'البطولة مش موجودة.' }; return; }
        return get('swiss_rounds?tournament_id=eq.' + t.id + '&select=id,number,opens_at,closes_at&order=number.asc').then(function (rounds) {
          rounds = rounds || [];
          var open = pickOpen(rounds), soon = nextRound(rounds);
          if (!open && !soon) { data = { state: 'none', msg: 'مفيش جولة مفتوحة دلوقتي. أول ما الجولة الجديدة تفتح، ماتشك واختياراتك هيظهروا هنا.' }; return; }
          var r = open || soon;
          var base = { round: { id: r.id, number: r.number, closes_at: r.closes_at, opensText: fmtDay(r.opens_at) } };
          return get('swiss_players?tournament_id=eq.' + t.id + '&select=id,name,player_key').then(function (pls) {
            pls = pls || [];
            var key = acc && acc.ref ? String(acc.ref) : '';
            var me = key ? pls.filter(function (p) { return String(p.player_key) === key; })[0] : null;
            base.myName = me ? me.name : '';
            var fanP = (acc && acc.ref) ? get('fantasy_picks?tournament_id=eq.' + t.id + '&round_id=eq.' + r.id + '&account_ref=eq.' + encodeURIComponent(acc.ref) + '&select=p1,p2,p3,captain_slot').catch(function () { return []; }) : Promise.resolve([]);
            var matchP = (open && me) ? get('swiss_matches?round_id=eq.' + r.id + '&select=id,board,player_a,player_b,score_a,score_b,is_bye').catch(function () { return []; }) : Promise.resolve([]);
            return Promise.all([fanP, matchP]).then(function (res) {
              var picks = (res[0] || [])[0], ms = res[1] || [];
              if (picks) {
                var nm = function (id) { var p = pls.filter(function (x) { return String(x.id) === String(id); })[0]; return p ? p.name : ''; };
                var arr = [nm(picks.p1), nm(picks.p2), nm(picks.p3)].filter(Boolean);
                if (picks.captain_slot) { var ci = Number(picks.captain_slot) - 1; if (arr[ci]) arr[ci] = arr[ci] + ' (ك)'; }
                if (arr.length) base.fan = arr.join(' · ');
              }
              var mine = null;
              if (me) mine = ms.filter(function (m) { return String(m.player_a) === String(me.id) || String(m.player_b) === String(me.id); })[0];
              if (!open) { data = Object.assign({ state: 'soon' }, base); return; }
              if (!mine) { data = Object.assign({ state: 'open' }, base); return; }
              var iAmA = String(mine.player_a) === String(me.id);
              var oppId = iAmA ? mine.player_b : mine.player_a;
              var opp = pls.filter(function (p) { return String(p.id) === String(oppId); })[0];
              var sa = iAmA ? mine.score_a : mine.score_b, sb = iAmA ? mine.score_b : mine.score_a;
              var scored = mine.score_a != null && mine.score_b != null;
              data = Object.assign({ state: 'open', mine: { oppName: opp ? opp.name : 'الخصم', oppKey: opp ? opp.player_key : '', scored: scored, score_a: scored ? sa : '', score_b: scored ? sb : '', won: scored && sa > sb, draw: scored && sa === sb } }, base);
            });
          });
        });
      });
    }).then(function () { mount(); }).catch(function () { data = { state: 'none', msg: 'مش قادر أجيب بيانات الجولة دلوقتي.' }; mount(); });
  }

  function start() {
    load();
    if (timer) clearInterval(timer);
    timer = setInterval(function () { tick(); if (!document.getElementById('todo49')) mount(); }, 1000);
    setInterval(load, 120000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
