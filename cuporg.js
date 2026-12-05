/* Organizer cup-results upload card - lives ONLY in the organizers panel (admin.html, "res" section).
   Moved off the public cup pages on Dec 5, 2026 (Yusef's request). Same submit path as before:
   image -> cup-results bucket, then rpc cup_submit_result with the organizer token (asOrg).
   Rollback: remove the <script src="cuporg.js"> line from admin.html and delete this file. */
(function () {
  var SUPA = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function orgTok() {
    try {
      var ks = Object.keys(localStorage), k = null;
      for (var i = 0; i < ks.length; i++) { if (/^sb-.*-auth-token$/.test(ks[i])) { k = ks[i]; break; } }
      if (!k) return null;
      var a = JSON.parse(localStorage.getItem(k) || 'null');
      if (!a) return null;
      return a.access_token || (a.currentSession && a.currentSession.access_token) || null;
    } catch (e) { return null; }
  }
  function get(p) {
    return fetch(SUPA + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }
  function rpc(name, body, tok) {
    return fetch(SUPA + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY), 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function cupTies(ms, lgId) {
    var by = {}, out = [];
    ms.filter(function (m) { return m.league_id === lgId; }).forEach(function (m) {
      var base = (m.slot || 0) % 100, k = m.round + '|' + base;
      if (!by[k]) { by[k] = { round: m.round, base: base }; out.push(by[k]); }
      if ((m.slot || 0) >= 100) by[k].l2 = m; else by[k].l1 = m;
    });
    out.sort(function (a, b) { return (a.round - b.round) || (a.base - b.base); });
    return out;
  }
  function tieStat(l1, l2) {
    var d1 = l1 && l1.home_goals != null && l1.away_goals != null;
    var d2 = l2 && l2.home_goals != null && l2.away_goals != null;
    if (!d1) return { code: 'wait1', text: 'مستنية نتيجة الذهاب' };
    if (!d2) return { code: 'wait2', text: 'مستنية ماتش العودة' };
    return { code: 'done', text: 'خلصت' };
  }
  function cupJpeg(file) {
    return new Promise(function (ok) {
      function shrink(src, w, h) {
        if (!src || !w || !h) return ok(null);
        var k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        try { c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); } catch (e) { return ok(null); }
        c.toBlob(function (b) { ok(b); }, 'image/jpeg', 0.72);
      }
      function viaImg() {
        var url = null;
        try { url = URL.createObjectURL(file); } catch (e) { return ok(null); }
        var im = new Image();
        im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight; try { URL.revokeObjectURL(url); } catch (e) {} shrink(im, w, h); };
        im.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} ok(null); };
        im.src = url;
      }
      if (window.createImageBitmap) createImageBitmap(file).then(function (bm) { shrink(bm, bm.width, bm.height); }, viaImg);
      else viaImg();
    });
  }
  function cupUpload(file) {
    return cupJpeg(file).then(function (blob) {
      if (!blob || !blob.size) return null;
      var path = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : (Date.now() + '' + Math.random().toString(36).slice(2))) + '.jpg';
      return fetch(SUPA + '/storage/v1/object/cup-results/' + path, {
        method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/jpeg' }, body: blob
      }).then(function (r) {
        if (!r.ok) return null;
        return SUPA + '/storage/v1/object/public/cup-results/' + encodeURIComponent(path);
      }).catch(function () { return null; });
    });
  }
  function send(form, m, homeName, onDone) {
    var tok = orgTok(); if (!tok) { say(form, 'سجّل دخولك كمنظم الأول', 1); return; }
    var hg = form.querySelector('.co-hg'), ag = form.querySelector('.co-ag'), f = form.querySelector('.co-file'), btn = form.querySelector('.co-go');
    if (hg.value === '' || ag.value === '') return say(form, 'اكتب النتيجتين', 1);
    var a = +hg.value, b = +ag.value;
    if (a < 0 || b < 0 || a > 30 || b > 30) return say(form, 'النتيجة لازم تكون من 0 لـ 30', 1);
    var file = f.files && f.files[0];
    if (!file) return say(form, 'صورة النتيجة إجبارية', 1);
    if (btn.disabled) return;
    btn.disabled = true; say(form, 'جاري رفع الصورة...', 0);
    cupUpload(file).then(function (url) {
      if (!url) { btn.disabled = false; return say(form, 'الصورة مش واصلة، جرب تاني', 1); }
      say(form, 'جاري الإرسال...', 0);
      return rpc('cup_submit_result', { p_match: m.id, p_name: homeName, p_phone: null, p_home: a, p_away: b, p_shot: url, p_home_pen: null, p_away_pen: null }, tok)
        .then(function (u) {
          if (u && u.ok) { say(form, '✅ اترفعت - أكدها من كارت «نتايج الكؤوس المستنية» فوق', 0); setTimeout(onDone, 1200); return; }
          btn.disabled = false;
          say(form, 'حصل خطأ: ' + (u && u.error ? u.error : 'جرب تاني'), 1);
        });
    }).catch(function () { btn.disabled = false; say(form, 'حصل خطأ، جرب تاني', 1); });
  }
  function say(form, t, bad) { var msg = form.querySelector('.co-msg'); if (msg) { msg.textContent = t; msg.style.color = bad ? '#ffb4a8' : '#9dffb0'; } }
  function legHtml(m, label, nm, pend) {
    var h = nm[m.home_id], a = nm[m.away_id];
    if (!h || !a) return '';
    var done = m.home_goals != null && m.away_goals != null;
    var p = !done && pend[m.id];
    return '<div class="co-m" data-mid="' + m.id + '">' +
      '<small style="display:block;opacity:.75;font-size:.75rem;margin:6px 0 2px">' + label + ': ' + esc(h) + ' × ' + esc(a) + '</small>' +
      (done ? '<div style="font-size:12px;font-weight:800;color:#cfe3ff">النتيجة: ' + m.home_goals + ' - ' + m.away_goals + '</div>'
        : p ? '<div style="font-size:12px;font-weight:800;color:#ffd45e">⏳ النتيجة مرفوعة، مستنية التأكيد</div>'
          : '<button type="button" class="co-up" style="background:#f0c24a;color:#17171d;font-weight:800;border:none;border-radius:10px;padding:8px 14px;cursor:pointer">📤 رفع النتيجة</button>' +
            '<div class="co-f" style="display:none;margin-top:8px;border:1px dashed rgba(240,194,74,.6);border-radius:12px;padding:8px">' +
              '<div style="display:flex;align-items:center;gap:6px;justify-content:center;font-size:12px"><span>' + esc(h) + '</span>' +
              '<input type="number" min="0" max="30" inputmode="numeric" class="co-hg" style="width:54px;padding:7px;border-radius:8px;border:1px solid #666;text-align:center"><b>-</b>' +
              '<input type="number" min="0" max="30" inputmode="numeric" class="co-ag" style="width:54px;padding:7px;border-radius:8px;border:1px solid #666;text-align:center"><span>' + esc(a) + '</span></div>' +
              '<input type="file" accept="image/*" class="co-file" style="width:100%;margin:8px 0;font-size:11px">' +
              '<div class="co-msg" style="font-size:12px;font-weight:800;min-height:16px;text-align:center"></div>' +
              '<div style="text-align:center"><button type="button" class="co-go" style="background:#25d366;color:#062b12;font-weight:800;border:none;border-radius:10px;padding:8px 16px;cursor:pointer">إرسال للمراجعة</button></div>' +
            '</div>') +
      '</div>';
  }
  var LGS = [{ id: 25, name: 'كأس النخبة' }, { id: 26, name: 'درع السوبر' }];
  function render(anchor) {
    var old = document.getElementById('cupOrgUpCard'); if (old) old.remove();
    var box = document.createElement('div');
    box.className = 'card'; box.id = 'cupOrgUpCard'; box.setAttribute('data-sec', 'res');
    box.innerHTML = '<h2>🏆 رفع نتائج الكؤوس (وضع المنظم)</h2>' +
      '<p class="note">ارفع نتيجة أي مباراة كأس بالنيابة عن اللاعبين، وبعدها أكدها من كارت «نتايج الكؤوس المستنية» فوق.</p>' +
      '<div id="cupOrgUpBody"><p class="note">بيتم التحميل...</p></div>';
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    Promise.all([
      get('/rest/v1/matches?select=id,league_id,round,slot,home_id,away_id,home_goals,away_goals&league_id=in.(25,26)&limit=500'),
      get('/rest/v1/players?select=id,name,league_id&league_id=in.(25,26)&limit=500'),
      rpc('cup_pending_results', {})
    ]).then(function (r) {
      var ms = Array.isArray(r[0]) ? r[0] : [], nm = {}, pend = {};
      (Array.isArray(r[1]) ? r[1] : []).forEach(function (p) { nm[p.id] = p.name; });
      (Array.isArray(r[2]) ? r[2] : []).forEach(function (x) { if (x && x.match_id) pend[x.match_id] = x; });
      var body = box.querySelector('#cupOrgUpBody'); body.innerHTML = '';
      var any = false;
      LGS.forEach(function (lg) {
        var ties = cupTies(ms, lg.id).filter(function (t) {
          var m = t.l1 || t.l2; return m && nm[m.home_id] && nm[m.away_id];
        });
        if (!ties.length) return;
        any = true;
        var h = document.createElement('h3'); h.style.cssText = 'margin:10px 0 2px;font-size:.95rem'; h.textContent = lg.name; body.appendChild(h);
        ties.forEach(function (t) {
          var st = tieStat(t.l1, t.l2);
          var w = document.createElement('div');
          w.style.cssText = 'border-top:1px solid rgba(128,128,128,.25);padding:6px 0';
          w.innerHTML = legHtml(t.l1, 'الذهاب', nm, pend) + legHtml(t.l2, 'العودة', nm, pend) +
            '<small style="display:block;opacity:.7;font-size:.72rem">' + esc(st.text) + '</small>';
          body.appendChild(w);
        });
      });
      if (!any) body.innerHTML = '<p class="note">مفيش مباريات كؤوس متسجلة لسه.</p>';
      [].forEach.call(box.querySelectorAll('.co-m'), function (cm) {
        var btn = cm.querySelector('.co-up'), form = cm.querySelector('.co-f');
        if (!btn || !form) return;
        btn.onclick = function () { form.style.display = form.style.display === 'block' ? 'none' : 'block'; };
        var mid = cm.getAttribute('data-mid'), mm = null;
        ms.forEach(function (x) { if (String(x.id) === String(mid)) mm = x; });
        form.querySelector('.co-go').onclick = function () { send(form, mm, nm[mm.home_id], function () { render(anchor); }); };
      });
    }).catch(function () {
      var body = box.querySelector('#cupOrgUpBody'); if (body) body.innerHTML = '<p class="note">حصل خطأ في التحميل — حدّث الصفحة.</p>';
    });
  }
  function tick() {
    var anchor = document.getElementById('cupSubCard');
    if (!anchor) return;
    if (document.getElementById('cupOrgUpCard')) return;
    if (!orgTok()) return;
    render(anchor);
  }
  setInterval(tick, 1500);
  document.addEventListener('DOMContentLoaded', tick);
  tick();
})();
