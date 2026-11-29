/* Round windows (10 PM to 10 PM Cairo). State comes from the server (round_status), never the device clock. */
(function(){
  if(typeof SB==="undefined"||typeof KEY==="undefined")return;
  var RS=[],off=0,fmt=function(d){try{return new Date(d).toLocaleDateString("ar-EG",{timeZone:"Africa/Cairo",day:"numeric",month:"long"})}catch(e){return ""}};
  function now(){return Date.now()+off}
  function st(r){var n=now();return n<Date.parse(r.opens_at)?"upcoming":n>=Date.parse(r.closes_at)?"closed":"open"}
  window.RND={get:function(n){for(var i=0;i<RS.length;i++)if(RS[i].round==n)return Object.assign({},RS[i],{state:st(RS[i])});return null}};
  function load(){var t0=Date.now();return fetch(SB+"/rest/v1/rpc/round_status",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:"{}"}).then(function(r){return r.json()}).then(function(j){if(!Array.isArray(j)||!j.length){setTimeout(load,4000);return}RS=j;off=Date.parse(j[0].server_now)-t0;paint()}).catch(function(){setTimeout(load,4000)})}
  function paint(){
    tabsFix();document.querySelectorAll(".rd").forEach(function(row){
      var sp=row.querySelectorAll("span");if(sp.length<2)return;var m=/الجولة\s+(\d+)/.exec(sp[0].textContent);if(!m)return;
      var r=null;for(var i=0;i<RS.length;i++)if(RS[i].round==+m[1])r=RS[i];if(!r)return;
      if(!sp[1].dataset.o)sp[1].dataset.o=sp[1].textContent;var s=st(r),c=/(\d+\/\d+)/.exec(sp[1].dataset.o),cnt=c?" · "+c[1]:"";
      var txt=s==="upcoming"?"🔒 مقفولة · تفتح "+fmt(r.opens_at)+" الساعة 10 م":s==="open"?"🟢 مفتوحة · تقفل الساعة 10 م"+cnt:"✅ اتقفلت"+cnt;
      if(sp[1].textContent!==txt){sp[1].textContent=txt;sp[1].style.opacity=s==="upcoming"?".75":"1"}
    });
  }
  function openIdx(){for(var i=0;i<RS.length;i++)if(st(RS[i])==="open")return RS[i].round-1;return -1}
  function locked(i){if(!RS.length)return false;var r=null;for(var k=0;k<RS.length;k++)if(RS[k].round==i+1)r=RS[k];return !r||st(r)==="upcoming"}
  function tabsFix(){
    try{
      if(RS.length&&location.hash==="#fixtures"&&!window.__ch&&!window.__dflt&&typeof L!=="undefined"){var o1=openIdx();if(o1>=0&&L[lg]&&L[lg].f[o1]&&rd!==o1){window.__dflt=1;rd=o1;if(typeof r==="function")r();return}}
      if(RS.length&&typeof rd!=="undefined"&&!window.__rdSet){window.__rdSet=1;var o=openIdx();if(rd===1&&o>=0&&o!==1&&typeof r==="function"){rd=o;r()}}
    }catch(e){}
    try{if(RS.length&&typeof rd!=="undefined"&&location.hash==="#fixtures"){var cr=null;for(var q=0;q<RS.length;q++)if(RS[q].round==rd+1)cr=RS[q];if(cr&&st(cr)==="closed")document.querySelectorAll("#app button").forEach(function(b){if(/\u0639\u062F\u0651\u0644 \u0627\u0644\u0646\u062A\u064A\u062C\u0629|\u0633\u062C\u0651\u0644 \u0627\u0644\u0646\u062A\u064A\u062C\u0629/.test(b.textContent))b.remove()})}}catch(e){}
    try{var me=(typeof ACC!=="undefined"&&ACC&&ACC.name)?String(ACC.name).trim():"";document.querySelectorAll("details.wd").forEach(function(d){if(d.getAttribute("data-wf"))return;var cs=[].slice.call(d.querySelectorAll(".wbx"));var mine=me&&cs.filter(function(c){var b=c.querySelector("b");return b&&b.textContent.trim()===me});if(mine&&mine.length){mine.forEach(function(c){c.remove()});d.setAttribute("data-wf","1");if(!d.querySelector(".wbx"))d.remove()}else{cs.forEach(function(c){var sm=c.querySelector("small");if(sm&&sm.textContent.trim()==="\u0627\u0644\u062E\u0635\u0645")sm.textContent=""});d.setAttribute("data-wf","1")}})}catch(e){}
    document.querySelectorAll('button[onclick^="sr("]').forEach(function(b){var m=/^sr\((\d+)\)/.exec(b.getAttribute("onclick")||"");if(!m)return;var i=+m[1];if(locked(i)){b.removeAttribute("onclick");b.disabled=true;b.style.opacity=".45";b.style.cursor="not-allowed";if(b.textContent.indexOf("🔒")<0)b.textContent="🔒 "+b.textContent}});
  }
  var _sr=window.sr;if(typeof _sr==="function")window.sr=function(d){if(locked(d))return;window.__ch=1;return _sr.apply(this,arguments)};
  var _X=window.X;if(typeof _X==="function")window.X=function(){try{if(RS.length&&!window.__ch&&!window.__dflt){var o0=openIdx();if(o0>=0&&typeof L!=="undefined"&&L[lg]&&L[lg].f[o0]){window.__dflt=1;rd=o0}}if(RS.length&&typeof L!=="undefined"&&L[lg]&&!L[lg].f[rd]){var o=openIdx();rd=(o>=0&&L[lg].f[o])?o:L[lg].f.length-1}}catch(e){}return _X.apply(this,arguments)};
  var _CLK=window.CLK;if(typeof _CLK==="function")window.CLK=function(){var h=_CLK.apply(this,arguments);try{if(typeof h!=="string"||h.indexOf("\u23F3")>=0||h.indexOf("\u2705")>=0)return h;return '<div class="card" style="text-align:center"><h2 style="margin:0 0 6px">\u2705 \u062D\u0633\u0627\u0628\u0643 \u062C\u0627\u0647\u0632</h2><p class="lg" style="margin:0">\u0644\u0648 \u0627\u0646\u062A \u0644\u0627\u0639\u0628 \u062C\u062F\u064A\u062F \u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u062A\u0639\u0645\u0644\u0647\u0627. \u0623\u0648\u0644 \u0645\u0627 \u0627\u0644\u0645\u0646\u0638\u0645 \u064A\u0636\u064A\u0641\u0643 \u0623\u0648 \u064A\u0628\u062F\u0651\u0644\u0643 \u0645\u0643\u0627\u0646 \u0644\u0627\u0639\u0628 \u0647\u062A\u0638\u0647\u0631 \u0644\u0643 \u0645\u0627\u062A\u0634\u0627\u062A\u0643 \u0647\u0646\u0627.</p></div><details class="card"><summary style="font-weight:800;cursor:pointer">\u0644\u0627\u0639\u0628 \u0642\u062F\u064A\u0645 \u0641\u064A \u0627\u0644\u0628\u0637\u0648\u0644\u0629\u061F \u0627\u0631\u0628\u0637 \u062D\u0633\u0627\u0628\u0643 (\u062F\u0647 \u0623\u0646\u0627 \u270B)</summary>'+h+'</details>'}catch(e){return h}};
  var _f2=window.fetch;window.fetch=function(u,o){try{var url=typeof u==="string"?u:(u&&u.url)||"";if(url.indexOf(SB+"/rest/v1/")===0&&/\/rest\/v1\/(players|matches)(\?|$)/.test(url)&&(!o||!o.method||String(o.method).toUpperCase()==="GET")){var ss=JSON.parse(localStorage.getItem("as")||sessionStorage.getItem("as")||"null");if(ss&&ss.a&&ss.e>Date.now()+60000){var hh=Object.assign({},o&&o.headers);hh.Authorization="Bearer "+ss.a;var o2=Object.assign({},o,{headers:hh}),self=this;return _f2.call(self,u,o2).then(function(r){return r.status===401?_f2.call(self,u,o):r})}}}catch(e){}return _f2.apply(this,arguments)};
  var tm=0;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(paint,120)}).observe(document.body,{childList:true,subtree:true});
  setInterval(load,60000);load();
  /* friendly message when the server refuses a result for a locked round */
  var of=window.fetch;window.fetch=function(u,o){var p=of.apply(this,arguments);try{if(String(u).indexOf("/rpc/submit_result")>-1)p.then(function(r){r.clone().text().then(function(t){var k=t.replace(/"/g,"").trim();if(k==="notopen"||k==="closed")note(k==="notopen"?"الجولة دي لسه مقفولة. بتفتح الساعة 10 مساءً بتوقيت القاهرة.":"الجولة دي اتقفلت الساعة 10 مساءً. كلّم المنظم لو عندك نتيجة.")})}).catch(function(){})}catch(e){}return p};
  function note(msg){var d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:99998;background:rgba(3,10,28,.78);display:flex;align-items:center;justify-content:center;padding:20px";d.innerHTML='<div style="background:#0b1f4a;border:1px solid #f0c24a;border-radius:16px;padding:22px;max-width:340px;text-align:center;color:#fff;font-family:Alexandria,Tahoma,sans-serif"><div style="font-size:34px">🔒</div><p style="margin:10px 0 16px;line-height:1.7">'+msg+'</p><button style="background:#f0c24a;color:#071733;border:0;border-radius:12px;padding:10px 22px;font-weight:700;font-family:inherit">تمام</button></div>';d.querySelector("button").onclick=function(){d.remove()};document.body.appendChild(d)}
})();
