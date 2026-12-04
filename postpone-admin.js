/* postpone-admin.js: طلبات التأجيل للمنظم (إضافي بالكامل). محتاج الدوال postpone_admin_list / postpone_decide (SQL بموافقة المستخدم). */
(function () {
  'use strict';
  if (window.__ppa) return; window.__ppa = 1;
  function mk(t, p, kids) { var e = document.createElement(t); Object.assign(e, p || {}); (kids || []).forEach(function (k) { e.append(k); }); return e; }
  function fmt(iso) { try { return new Date(iso).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' }); } catch (e) { return ''; } }
  var card, list;
  function call(name, args) {
    if (typeof sb === 'undefined' || !sb.rpc) return Promise.resolve({ error: { message: 'nosb' } });
    return sb.rpc(name, args || {});
  }
  function load() {
    list.textContent = '...';
    call('postpone_admin_list').then(function (r) {
      list.innerHTML = '';
      if (r.error || !r.data) { list.append(mk('p', { className: 'note', textContent: 'الخاصية لسه بتتفعّل أو مفيش صلاحية.' })); return; }
      if (r.data.err) { list.append(mk('p', { className: 'note', textContent: 'مفيش صلاحية.' })); return; }
      var rows = r.data.rows || [];
      var pend = rows.filter(function (x) { return x.status === 'pending'; }).length;
      card.querySelector('h2').textContent = '⏸ طلبات التأجيل (' + pend + ')';
      if (!rows.length) { list.append(mk('p', { className: 'note', textContent: 'مفيش طلبات تأجيل.' })); return; }
      rows.forEach(function (x) {
        var c = mk('div', { className: 'card' });
        c.append(mk('div', { style: 'font-weight:800;color:var(--g)', textContent: 'الجولة ' + x.round + ': ' + x.home + ' ضد ' + x.away }));
        c.append(mk('div', { className: 'note', textContent: 'الطالب: ' + (x.requester || '-') + ' · ' + fmt(x.at) }));
        if (x.status === 'pending') {
          var row = mk('div', { style: 'margin-top:8px;display:flex;gap:8px' });
          var ok = mk('button', { textContent: 'موافقة (الماتش يتفتح بكرة)' });
          var no = mk('button', { className: 'red', textContent: 'رفض' });
          function decide(v) { ok.disabled = no.disabled = true; call('postpone_decide', { p_id: x.id, p_approve: v }).then(function (r2) { if (r2.error || (r2.data && r2.data !== 'ok')) { alert('حصل خطأ: ' + ((r2.data) || (r2.error && r2.error.message) || '')); ok.disabled = no.disabled = false; return; } load(); }); }
          ok.onclick = function () { if (confirm('موافقة على التأجيل؟ الماتش هيتفتح بكرة بنفس مواعيد الجولة واللاعبين هيوصلهم إشعار.')) decide(true); };
          no.onclick = function () { if (confirm('رفض طلب التأجيل؟')) decide(false); };
          row.append(ok, no); c.append(row);
        } else {
          c.append(mk('div', { className: 'note', textContent: x.status === 'approved' ? '✅ اتوافق عليه' : '❌ اترفض' }));
        }
        list.append(c);
      });
    });
  }
  function mount() {
    var pr = document.getElementById('prCard');
    if (!pr || document.getElementById('ppCard')) return !!document.getElementById('ppCard');
    card = mk('div', { className: 'card', id: 'ppCard' });
    card.setAttribute('data-sec', 'reg');
    card.append(mk('h2', { textContent: '⏸ طلبات التأجيل' }));
    card.append(mk('p', { className: 'note', textContent: 'اللاعب بيطلب تأجيل ماتشه ليوم بكرة. لو وافقت الماتش بيتفتح بكرة بنفس مواعيد الجولة (١٠ م لـ ١٠ م).' }));
    list = mk('div', { id: 'ppList' });
    card.append(list);
    var ref = mk('button', { className: 'gray', style: 'margin-top:8px', textContent: 'تحديث' }); ref.onclick = load; card.append(ref);
    pr.parentNode.insertBefore(card, pr);
    load();
    return true;
  }
  var n = 0, iv = setInterval(function () { if (mount() || ++n > 60) clearInterval(iv); }, 500);
})();
