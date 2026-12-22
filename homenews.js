/* homenews.js — كارت «آخر خبر» في الرئيسية.
   بيقرا آخر خبر منشور (أو المثبّت لو فيه مثبّت) ويعرضه بكارت صغير: صورة + عنوان + تاريخ.
   إضافة بس: مفيش أي تعديل على app.js. للرجوع: شيل سطر الـscript من index.html. */
(function () {
  var SB = 'https://vivlrocmcjbjakbdoubs.supabase.co';
  var KEY = 'sb_publishable_O6ZsViXAHXsMmx4WSgN3dw_mCfF8pND';
  var ID = 'homenews';
  var done = false, busy = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dt(s) { try { return new Date(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function get(p) {
    return fetch(SB + '/rest/v1/' + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function route() { return ((location.hash || '').replace(/^#\/?/, '').split('?')[0]) || 'home'; }

  function css() {
    if (document.getElementById('homenews-css')) return;
    var st = document.createElement('style');
    st.id = 'homenews-css';
    st.textContent =
      '#homenews{max-width:692px;margin:10px auto 14px;padding:0 12px;font-family:Cairo,Tahoma,Arial,sans-serif}' +
      '#homenews a.hn{display:flex;gap:11px;align-items:center;text-decoration:none;color:#eaf1ff;' +
      'background:linear-gradient(135deg,#0b2e63,#08213f);border:1px solid #f0c24a66;border-radius:16px;' +
      'padding:11px;box-shadow:0 6px 18px #00000044}' +
      '#homenews a.hn:active{border-color:#f0c24a}' +
      '#homenews .hnimg{width:62px;height:62px;flex:0 0 62px;border-radius:12px;object-fit:cover;background:#06183d;border:1px solid #ffffff1a}' +
      '#homenews .hnno{width:62px;height:62px;flex:0 0 62px;border-radius:12px;display:flex;align-items:center;justify-content:center;' +
      'font-size:26px;background:#06183d;border:1px solid #ffffff1a}' +
      '#homenews .hntx{min-width:0;flex:1}' +
      '#homenews .hnk{font-size:11px;font-weight:800;color:#f0c24a;letter-spacing:.2px}' +
      '#homenews .hnt{font-family:Alexandria,Tahoma,Arial,sans-serif;font-weight:800;font-size:14.5px;line-height:1.35;' +
      'margin:2px 0 3px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
      '#homenews .hnd{font-size:11.5px;color:#9fb6de}' +
      '#homenews .hnar{color:#f0c24a;font-size:18px;padding-inline-start:2px}';
    document.head.appendChild(st);
  }

  function place(el) {
    var app = document.getElementById('app');
    if (!app || !app.parentNode) return;
    var host = app.parentNode;
    if (el.parentNode === host) return;
    var after = document.getElementById('h49-cta') || document.getElementById('h49');
    if (after && after.parentNode === host) host.insertBefore(el, after.nextSibling);
    else host.insertBefore(el, app);
  }

  function render(p, imgPath) {
    css();
    var el = document.getElementById(ID);
    if (!el) { el = document.createElement('div'); el.id = ID; }
    el.innerHTML = '<a class="hn" href="news.html?id=' + encodeURIComponent(p.id) + '">' +
      (imgPath
        ? '<img class="hnimg" loading="lazy" alt="" src="' + esc(SB + '/storage/v1/object/public/news-images/' + imgPath) + '">'
        : '<span class="hnno">📰</span>') +
      '<span class="hntx"><span class="hnk">📰 آخر خبر</span>' +
      '<span class="hnt">' + esc(p.title) + '</span>' +
      '<span class="hnd">' + esc(dt(p.created_at)) + '</span></span>' +
      '<span class="hnar">‹</span></a>';
    place(el);
  }

  function mount() {
    if (busy) return;
    var el = document.getElementById(ID);
    if (route() !== 'home') { if (el) el.style.display = 'none'; return; }
    if (el && done) { el.style.display = ''; place(el); return; }
    if (!document.getElementById('app')) return;
    busy = true;
    get('news_posts?select=id,title,created_at&published=eq.true&order=pinned.desc,created_at.desc&limit=1').then(function (rows) {
      var p = rows && rows[0];
      if (!p) { var old = document.getElementById(ID); if (old) old.parentNode.removeChild(old); busy = false; return; }
      return get('news_post_images?post_id=eq.' + p.id + '&select=path&order=position&limit=1').then(function (im) {
        render(p, (im && im[0] && im[0].path) || null);
        done = true; busy = false;
      });
    }).catch(function () { busy = false; });
  }

  var t = null;
  function tick() { clearTimeout(t); t = setTimeout(mount, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick);
  else tick();
  setInterval(tick, 1200);
  addEventListener('hashchange', tick);
})();
