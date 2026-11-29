/* eFootball Champions intro: original artwork and original synthesized score. 9 s. */
(function () {
  var D = 9;
  var S = window.__intro = { D: D };
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  var R = rng(47), P = [];
  for (var i = 0; i < 90; i++) P.push({ x: R(), y: R(), v: .03 + R() * .09, r: .6 + R() * 2.2, p: R() * 6.28, d: R() * 2 });
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function eo(x) { x = cl(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function eob(x) { x = cl(x, 0, 1); var c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }

  /* ---------- score: [start, duration, freq, instrument, gain] ---------- */
  var N = { D2: 73.42, A2: 110, Bb2: 116.54, F2: 87.31, G2: 98, D3: 146.83, F3: 174.61, G3: 196, A3: 220, Bb3: 233.08, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, A5: 880, D6: 1174.66, F6: 1396.9, A6: 1760 };
  var sc = [];
  function ch(t, d, notes, inst, g) { notes.forEach(function (n) { sc.push([t, d, N[n], inst, g]); }); }
  // strings pad: Dm -> Bb -> Gm -> A -> D (final)
  ch(0, 2.2, ['D3', 'A3', 'D4', 'F4'], 'str', .09);
  ch(2, 2.2, ['Bb2', 'F3', 'Bb3', 'D4'], 'str', .1);
  ch(4, 1.7, ['G2', 'D3', 'Bb3', 'D4'], 'str', .1);
  ch(5.6, 1.1, ['A2', 'E4', 'A3', 'C5'], 'str', .11);
  ch(6.6, 2.4, ['D3', 'A3', 'D4', 'F4', 'A4', 'D5'], 'str', .14);
  // low brass swell
  ch(2, 2, ['Bb2'], 'brs', .12); ch(4, 1.6, ['G2'], 'brs', .12); ch(5.6, 1, ['A2'], 'brs', .13); ch(6.6, 2.4, ['D2', 'D3'], 'brs', .2);
  // rising horn melody
  [[2.6, .5, 'D4'], [3.1, .5, 'F4'], [3.6, .9, 'Bb4'], [4.5, .5, 'D5'], [5.0, .5, 'C5'], [5.5, 1, 'E5'], [6.6, 2.2, 'F5']].forEach(function (m) { sc.push([m[0], m[1] + .25, N[m[2]], 'brs', .12]); });
  // shimmer bells
  [[1.2, 'A5'], [1.55, 'D6'], [1.9, 'F6'], [3.2, 'A6'], [3.4, 'F6'], [3.6, 'D6'], [6.6, 'D6'], [6.75, 'A6'], [6.9, 'F6']].forEach(function (m) { sc.push([m[0], 1.4, N[m[1]], 'bel', .05]); });
  // timpani rolls and hits
  for (var k = 0; k < 14; k++) sc.push([.3 + k * .11 + k * k * .002, .4, 73.42, 'tim', .1 + k * .006]);
  sc.push([2, 1, 58.27, 'tim', .5]); sc.push([4, 1, 49, 'tim', .5]); sc.push([5.6, 1, 55, 'tim', .5]); sc.push([6.6, 2, 73.42, 'tim', .9]); sc.push([6.62, 2, 36.7, 'tim', .8]);
  // cymbal swell
  sc.push([5.0, 1.6, 0, 'cym', .25]); sc.push([6.6, 2.4, 0, 'cym', .35]);
  S.score = sc;

  /* ---------- live WebAudio ---------- */
  var AC = null, master = null, startAt = 0;
  function noiseBuf(c) { var b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  S.playAudio = function (offset) {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    if (!AC) AC = new A(); if (AC.state === 'suspended') AC.resume();
    master = AC.createGain(); master.gain.value = .8; master.connect(AC.destination);
    var nb = noiseBuf(AC), t0 = AC.currentTime + .05 - offset;
    sc.forEach(function (e) {
      var s = e[0], d = e[1], f = e[2], ins = e[3], g = e[4];
      if (s + d < offset) return; var T = Math.max(t0 + s, AC.currentTime + .02); var dur = d - Math.max(0, offset - s);
      if (ins === 'str' || ins === 'brs') {
        [-6, 6].forEach(function (dt) {
          var o = AC.createOscillator(), fl = AC.createBiquadFilter(), gn = AC.createGain();
          o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; fl.type = 'lowpass'; fl.frequency.value = ins === 'str' ? 1600 : 900; fl.Q.value = .7;
          var at = ins === 'str' ? .7 : .5, g2 = g / 2; gn.gain.setValueAtTime(0, T); gn.gain.linearRampToValueAtTime(g2, T + at); gn.gain.setValueAtTime(g2, T + Math.max(at, dur - .5)); gn.gain.linearRampToValueAtTime(0, T + dur + .3);
          o.connect(fl); fl.connect(gn); gn.connect(master); o.start(T); o.stop(T + dur + .4);
        });
      } else if (ins === 'bel') {
        var o = AC.createOscillator(), gn = AC.createGain(); o.type = 'sine'; o.frequency.value = f;
        gn.gain.setValueAtTime(0, T); gn.gain.linearRampToValueAtTime(g, T + .01); gn.gain.exponentialRampToValueAtTime(.0001, T + 1.4); o.connect(gn); gn.connect(master); o.start(T); o.stop(T + 1.5);
      } else if (ins === 'tim') {
        var o2 = AC.createOscillator(), g3 = AC.createGain(); o2.type = 'sine'; o2.frequency.setValueAtTime(f * 1.9, T); o2.frequency.exponentialRampToValueAtTime(f, T + .12);
        g3.gain.setValueAtTime(0, T); g3.gain.linearRampToValueAtTime(g, T + .005); g3.gain.exponentialRampToValueAtTime(.0001, T + Math.min(d, 1.6)); o2.connect(g3); g3.connect(master); o2.start(T); o2.stop(T + 1.7);
      } else if (ins === 'cym') {
        var src = AC.createBufferSource(), hp = AC.createBiquadFilter(), g4 = AC.createGain(); src.buffer = nb; hp.type = 'highpass'; hp.frequency.value = 5000;
        g4.gain.setValueAtTime(0, T); g4.gain.linearRampToValueAtTime(g * .5, T + Math.min(d * .8, 1.4)); g4.gain.exponentialRampToValueAtTime(.0001, T + d + .6);
        src.connect(hp); hp.connect(g4); g4.connect(master); src.start(T, 0, d + .7);
      }
    });
  };
  S.stopAudio = function () { try { if (master) { master.gain.cancelScheduledValues(0); master.gain.setTargetAtTime(0, AC.currentTime, .08); } } catch (e) {} };

  /* ---------- artwork ---------- */
  function emblem(c, cx, cy, s, a, t) {
    // ring
    var g = c.createLinearGradient(cx, cy - s, cx, cy + s); g.addColorStop(0, '#fff1b8'); g.addColorStop(.5, '#e0b13a'); g.addColorStop(1, '#8a6414');
    c.save(); c.lineCap = 'round';
    var ra = eo((t - 1.0) / 1.6);
    c.strokeStyle = g; c.lineWidth = s * .05; c.globalAlpha = a; c.beginPath(); c.arc(cx, cy, s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ra); c.stroke();
    c.lineWidth = s * .012; c.globalAlpha = a * .6; c.beginPath(); c.arc(cx, cy, s * 1.1, -Math.PI / 2, -Math.PI / 2 - Math.PI * 2 * ra, true); c.stroke();
    // shield
    var sa = ss(2.2, 3.2, t) * a; if (sa > 0) {
      c.globalAlpha = sa; var sg = c.createLinearGradient(cx, cy - s, cx, cy + s); sg.addColorStop(0, '#13306b'); sg.addColorStop(1, '#071733');
      c.beginPath(); c.moveTo(cx - s * .62, cy - s * .55); c.lineTo(cx + s * .62, cy - s * .55); c.lineTo(cx + s * .62, cy + s * .1); c.quadraticCurveTo(cx + s * .6, cy + s * .55, cx, cy + s * .78); c.quadraticCurveTo(cx - s * .6, cy + s * .55, cx - s * .62, cy + s * .1); c.closePath();
      c.fillStyle = sg; c.fill(); c.strokeStyle = g; c.lineWidth = s * .035; c.stroke();
      // trophy
      var k = eob((t - 2.8) / 1.0), ta = ss(2.7, 3.4, t) * a; c.globalAlpha = ta; c.save(); c.translate(cx, cy - s * .04); c.scale(k, k);
      c.fillStyle = g; c.beginPath(); c.moveTo(-s * .26, -s * .38); c.lineTo(s * .26, -s * .38); c.quadraticCurveTo(s * .26, s * .06, 0, s * .12); c.quadraticCurveTo(-s * .26, s * .06, -s * .26, -s * .38); c.fill();
      c.lineWidth = s * .05; c.strokeStyle = g; c.beginPath(); c.arc(-s * .27, -s * .22, s * .1, Math.PI * .5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(s * .27, -s * .22, s * .1, Math.PI * 1.5, Math.PI * .5); c.stroke();
      c.fillRect(-s * .04, s * .1, s * .08, s * .16); c.beginPath(); c.moveTo(-s * .2, s * .34); c.lineTo(s * .2, s * .34); c.lineTo(s * .15, s * .26); c.lineTo(-s * .15, s * .26); c.closePath(); c.fill();
      // star on cup
      c.fillStyle = '#0a1d45'; c.beginPath(); for (var i = 0; i < 10; i++) { var rr = i % 2 ? s * .05 : s * .12, an = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(an) * rr, -s * .17 + Math.sin(an) * rr); } c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
  }
  S.render = function (c, w, h, t) {
    var u = Math.min(w, h * 1.1) / 1000, cx = w / 2, cy = h * .4, fade = 1 - ss(8.3, 9, t);
    c.save(); c.clearRect(0, 0, w, h);
    var bg = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * .8); bg.addColorStop(0, '#0f2a5e'); bg.addColorStop(.55, '#071a3f'); bg.addColorStop(1, '#030a1c'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    // light beams
    c.globalCompositeOperation = 'lighter';
    for (var b = 0; b < 7; b++) { var ang = -Math.PI / 2 + (b - 3) * .22 + Math.sin(t * .4 + b) * .04, al = ss(.2, 2, t) * .1 * fade; var gr = c.createLinearGradient(cx, cy, cx + Math.cos(ang) * h, cy + Math.sin(ang) * h); gr.addColorStop(0, 'rgba(240,190,70,' + al + ')'); gr.addColorStop(1, 'rgba(240,190,70,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, h * 1.2, ang - .03, ang + .03); c.closePath(); c.fill(); }
    // particles
    P.forEach(function (p) { var y = (p.y - t * p.v + 10) % 1, a2 = ss(p.d * .5, p.d * .5 + 1, t) * (.35 + .35 * Math.sin(t * 2 + p.p)) * fade; c.fillStyle = 'rgba(255,214,110,' + a2 + ')'; c.beginPath(); c.arc(p.x * w, y * h, p.r * u * 1.4, 0, 6.3); c.fill(); });
    c.globalCompositeOperation = 'source-over';
    // glow behind emblem
    var gl = ss(1.0, 3.2, t) * .55 * fade; var gg = c.createRadialGradient(cx, cy, 0, cx, cy, 380 * u); gg.addColorStop(0, 'rgba(255,200,80,' + gl + ')'); gg.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h);
    // emblem
    var sc2 = 1 + .04 * ss(0, 9, t); c.save(); c.translate(cx, cy); c.scale(sc2, sc2); c.translate(-cx, -cy); emblem(c, cx, cy, 190 * u, fade, t); c.restore();
    // flare on impact at 6.6
    var fl = Math.exp(-Math.pow((t - 6.62) * 3.2, 2)) * fade; if (fl > .01) { c.globalCompositeOperation = 'lighter'; var fg = c.createRadialGradient(cx, cy, 0, cx, cy, 700 * u); fg.addColorStop(0, 'rgba(255,235,170,' + fl * .8 + ')'); fg.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = fg; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
    // title
    var ty = cy + 290 * u, ta2 = eo((t - 4.4) / 1.2) * fade; if (ta2 > 0) {
      c.save(); c.globalAlpha = ta2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
      var rev = eo((t - 4.4) / 1.8); c.beginPath(); c.rect(cx - 420 * u * rev, ty - 90 * u, 840 * u * rev, 180 * u); c.clip();
      c.font = '900 ' + (92 * u) + 'px Alexandria,"Noto Sans Arabic",Tahoma,sans-serif'; var tg = c.createLinearGradient(0, ty - 50 * u, 0, ty + 50 * u); tg.addColorStop(0, '#fff3c4'); tg.addColorStop(.5, '#f0c24a'); tg.addColorStop(1, '#b07f1c'); c.fillStyle = tg; c.shadowColor = 'rgba(240,190,70,.55)'; c.shadowBlur = 24 * u; c.fillText('أبطال إيفوتبول', cx, ty); c.restore();
    }
    var sa2 = eo((t - 5.6) / 1.0) * fade; if (sa2 > 0) {
      c.save(); c.globalAlpha = sa2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = '#dfe8ff'; c.font = '600 ' + (30 * u) + 'px Alexandria,"Noto Sans Arabic",Arial,sans-serif';
      var tx = 'EFOOTBALL CHAMPIONS'; try { c.letterSpacing = (10 * u * (1 - .4 * sa2)) + 'px'; } catch (e) {} c.fillText(tx, cx, ty + 82 * u);
      c.letterSpacing = '0px'; c.fillStyle = '#f0c24a'; c.font = '700 ' + (34 * u) + 'px Alexandria,"Noto Sans Arabic",Tahoma,sans-serif'; c.direction = 'rtl'; c.fillText('الموسم 47', cx, ty + 138 * u);
      var lw = 300 * u * eo((t - 5.8) / 1.2); c.strokeStyle = 'rgba(240,194,74,.8)'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(cx - lw, ty + 56 * u); c.lineTo(cx + lw, ty + 56 * u); c.stroke(); c.restore();
    }
    // vignette
    var vg = c.createRadialGradient(cx, h / 2, Math.min(w, h) * .4, cx, h / 2, Math.max(w, h) * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
    // open fade from black
    c.fillStyle = 'rgba(2,6,18,' + (1 - ss(0, .7, t)) + ')'; c.fillRect(0, 0, w, h);
    c.restore();
  };

  /* ---------- live overlay ---------- */
  S.start = function (force) {
    if (!force) { try { if (sessionStorage.getItem('introSeen') || /nointro/.test(location.search)) return; sessionStorage.setItem('introSeen', '1'); } catch (e) {} }
    var ov = document.createElement('div'); ov.id = 'introOv'; ov.setAttribute('dir', 'ltr');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#030a1c;opacity:1;transition:opacity .5s';
    var cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block'; ov.appendChild(cv);
    var bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;padding:0 18px';
    function btn(txt) { var b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'background:rgba(7,26,63,.7);color:#f0c24a;border:1px solid rgba(240,194,74,.6);border-radius:20px;padding:9px 16px;font:600 14px Alexandria,Tahoma,sans-serif;cursor:pointer'; return b; }
    var sk = btn('تخطي ⏭'), snd = btn('🔇 الصوت'); bar.appendChild(snd); bar.appendChild(sk); ov.appendChild(bar); document.body.appendChild(ov);
    var c = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W, H;
    function rs() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; } rs(); addEventListener('resize', rs);
    var t0 = performance.now(), done = false, on = false;
    function end() { if (done) return; done = true; S.stopAudio(); ov.style.opacity = '0'; setTimeout(function () { ov.remove(); }, 600); }
    snd.onclick = function () { on = !on; snd.textContent = on ? '🔊 الصوت' : '🔇 الصوت'; if (on) S.playAudio((performance.now() - t0) / 1000); else S.stopAudio(); };
    sk.onclick = end;
    (function loop() { if (done) return; var t = (performance.now() - t0) / 1000; if (t >= D) return end(); c.setTransform(dpr, 0, 0, dpr, 0, 0); S.render(c, W, H, t); requestAnimationFrame(loop); })();
  };
  if (document.body) S.start(); else addEventListener('DOMContentLoaded', function () { S.start(); });
})();
