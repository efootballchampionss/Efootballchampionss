/* إصلاح: رقم واتساب وهمي (فاضي / أصفار / أقل من 8 أرقام) ما يظهرش زرار */
(function () {
  function fix() {
    var as = document.querySelectorAll('a.wa.wg');
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      if (a.getAttribute('data-wf')) continue;
      var dg = (a.getAttribute('href') || '').replace(/^.*wa\.me\//, '').replace(/\D/g, '');
      if (!dg || /^0+$/.test(dg) || dg.length < 8) {
        a.setAttribute('data-wf', '1');
        a.style.display = 'none';
        var n = document.createElement('div');
        n.textContent = 'رقم واتساب الخصم لسه مش ظاهر ليك';
        n.style.cssText = 'padding:10px;margin-top:6px;border:1px dashed #ffffff40;border-radius:12px;font-size:.88rem;color:#b9cdee;text-align:center';
        a.parentNode.insertBefore(n, a.nextSibling);
      }
    }
  }
  try { new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  fix();
})();
