/* Puskas tab: simple goal upload + voting page. Additive. Backend rules (one goal per player, one vote per account, no self vote, video only) are enforced by the database. Hidden before OPEN_AT below (server clock, same source as the Best section); organizers see it earlier. */
(function(){
if(window.__pkDone)return;window.__pkDone=1;
var OPEN_AT="2026-12-03T00:00:00+02:00"; /* everyone sees the tab at this time; organizers earlier */
try{if(/\/efc-test\//.test(location.pathname)){var q=/[?&]pkopen=([^&]+)/.exec(location.search);if(q)OPEN_AT=decodeURIComponent(q[1])}}catch(e){}
var st={t:null,pub:null,mine:null,voted:[],cfg:null,msg:"",up:0,fm:0,org:false,lu:null};
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function tok(){try{var sv=localStorage.getItem("as")||sessionStorage.getItem("as");var ks=[localStorage,sessionStorage];for(var i=0;i<2;i++){var k=Object.keys(ks[i]).filter(function(x){return /^sb-.*-auth-token$/.test(x)})[0];if(k){var j=JSON.parse(ks[i].getItem(k)||"null");if(j&&j.currentSession)j=j.currentSession;if(j&&j.access_token&&(!j.expires_at||j.expires_at*1000>Date.now()))return j.access_token}}}catch(e){}return ""}
function uid(t){try{return JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub}catch(e){return ""}}
function H(t){return{apikey:KEY,Authorization:"Bearer "+(t||KEY),"Content-Type":"application/json"}}
function vurl(p){return SB+"/storage/v1/object/public/puskas/"+p.split("/").map(encodeURIComponent).join("/")}
function isPlayer(){try{return !!(typeof PL!=="undefined"&&PL&&typeof ACC!=="undefined"&&ACC)&&!st.org}catch(e){return false}}
function isAcc(){try{return !!(typeof ACC!=="undefined"&&ACC)}catch(e){return false}}
function hasLu(){return !!(st.lu&&String(st.lu).trim())}
async function load(){
 try{
  var tr=await fetch(SB+"/rest/v1/tournaments?select=id,name,config&order=id",{headers:H()}).then(function(r){return r.json()});
  st.t=tr[0];st.cfg=((st.t.config||{}).thebest)||{};
  var pub=await fetch(SB+"/rest/v1/puskas_public?select=id,video_path&tournament_id=eq."+st.t.id+"&order=id",{headers:H()}).then(function(r){return r.json()});
  st.pub=Array.isArray(pub)?pub:[];
  st.mine=[];st.voted=[];var t=tok();
  if(t&&!st.org){var u=uid(t);
   var m=await fetch(SB+"/rest/v1/puskas_goals?select=id&user_id=eq."+u+"&tournament_id=eq."+st.t.id,{headers:H(t)}).then(function(r){return r.json()});st.mine=Array.isArray(m)?m.map(function(z){return z.id}):[];
   var v=await fetch(SB+"/rest/v1/puskas_goal_votes?select=goal_id&user_id=eq."+u+"&tournament_id=eq."+st.t.id,{headers:H(t)}).then(function(r){return r.json()});st.voted=Array.isArray(v)?v.map(function(z){return z.goal_id}):[];st.lu=null;try{var lr=await fetch(SB+"/rest/v1/rpc/my_formation",{method:"POST",headers:H(t),body:"{}"});var ltx=await lr.text();var lv=null;try{lv=JSON.parse(ltx)}catch(_){lv=ltx}if(typeof lv==="string"&&lv.trim())st.lu=lv}catch(e){st.lu=null}}
 }catch(e){st.pub=st.pub||[];st.mine=st.mine||[]}
 paint()}
function css(){if(document.getElementById("pkCss"))return;var s=document.createElement("style");s.id="pkCss";s.textContent=
"#pkV{padding:16px 14px 30px;color:#fff;font-family:inherit}#pkV .pkh{text-align:center;padding:22px 14px;border-radius:24px;background:radial-gradient(circle at 50% 0,#1556b8,#0b3274 55%,#06183d);border:2px solid #e9b93e;box-shadow:0 10px 30px #0006}"+
"#pkV .pkh small{display:block;color:#e9b93e;font-weight:800;letter-spacing:3px;font-size:11px}#pkV .pkh h2{margin:6px 0;font-size:26px;font-weight:900}#pkV .pkh p{color:#cfe0ff;font-size:14px;margin:4px 0 0}"+
"#pkV .pkc{margin-top:14px;padding:16px;border-radius:20px;background:rgba(255,255,255,.07);border:1px solid rgba(233,185,62,.45)}#pkV .pkc h3{font-size:17px;margin:0 0 10px;color:#ffd86b}"+
"#pkV label{display:block;font-size:13px;color:#cfe0ff;margin:10px 0 4px}#pkV input,#pkV select{width:100%;padding:12px;border-radius:12px;border:1px solid rgba(233,185,62,.5);background:#0a2250;color:#fff;font-size:15px;font-family:inherit}"+
"#pkV .pkb{display:block;width:100%;margin-top:14px;padding:14px;border:0;border-radius:14px;background:linear-gradient(100deg,#fff3bd,#e9b93e 55%,#c28e22);color:#1a1200;font-weight:900;font-size:16px;font-family:inherit;cursor:pointer}#pkV .pkb[disabled]{opacity:.45}#pkV .pkb.s{background:#12306a;color:#fff;border:1px solid #e9b93e}"+
"#pkV .pkn{padding:12px;border-radius:14px;background:#0d2a5e;margin-top:10px}#pkV .pkn b{color:#ffd86b}#pkV video{width:100%;border-radius:12px;background:#000;margin:8px 0}#pkV .pkm{margin-top:12px;padding:12px;border-radius:14px;background:rgba(233,185,62,.15);text-align:center;font-weight:700}"+
"#pkV .pkt{display:inline-block;padding:3px 10px;border-radius:12px;background:#12306a;color:#ffd86b;font-size:12px;font-weight:800}#pkV .pkp{margin-top:10px;color:#ffd86b;font-size:12px}"+
"#pkHome{margin:12px 0;padding:16px;border-radius:20px;background:linear-gradient(100deg,#0d3b82,#082456);border:2px solid #e9b93e;display:flex;align-items:center;gap:12px;cursor:pointer;color:#fff;text-decoration:none}#pkHome b{font-size:18px;display:block}#pkHome span{font-size:13px;color:#cfe0ff}#pkHome i{font-style:normal;font-size:30px}#pkHome em{margin-inline-start:auto;font-style:normal;background:#e9b93e;color:#1a1200;font-weight:900;font-size:11px;padding:3px 8px;border-radius:9px}";
document.head.appendChild(s)}
function voteOpen(){return !!(st.cfg&&st.cfg.vote)}
function revealed(){return !!(st.cfg&&st.cfg.rev)}
function view(){
 var h='<div class="pkh"><small>THE BEST · PUSKAS</small><h2>⚽ جايزة بوشكاش</h2><p>أجمل هدف في الموسم. ارفع هدفك وصوّت لأحلى هدف.</p>'+(st.org?'<p class="pkp">معاينة المنظمين فقط. الرفع للاعبين المسجلين، التصويت لأي حساب.</p>':'')+'</div>';
 if(st.msg)h+='<div class="pkm">'+E(st.msg)+'</div>';
 /* upload */
 var up='';
 if(st.mine&&st.mine.length&&!st.org)up='<p class="pkn">✅ أرسلت هدفك. هدف واحد لكل لاعب.</p>';
 else if(st.org)up='<p class="pkn">الفورم بيظهر للاعب المسجل بس. فيديو فقط (mp4 / webm / mov) لحد 30 ميجا، وهدف واحد لكل لاعب.</p>';
 else if(!isAcc())up='<p class="pkn">سجّل دخولك بحساب لاعب عشان ترفع هدفك.</p><button class="pkb" onclick="PKT.login()">دخول / حساب جديد</button>';
 else if(!isPlayer())up='<p class="pkn">رفع الهدف للاعبين المسجلين بس. حسابك مش مربوط بلاعب.</p>';
 else if(revealed())up='<p class="pkn">الرفع اتقفل.</p>';
 else if(!st.fm)up='<button class="pkb" onclick="PKT.fm(1)">🎬 ارفع هدفك</button>';
 else up='<label>الجولة (رقم)</label><input id="pk_r" type="number" min="1" max="99" inputmode="numeric"><label>اسم الخصم</label><input id="pk_o" maxlength="60"><label>نوع الماتش</label><select id="pk_c"><option value="league">دوري</option><option value="cup">كأس</option></select><label>فيديو الهدف (فيديو فقط)</label><input id="pk_f" type="file" accept="video/mp4,video/webm,video/quicktime"><p class="pkp">mp4 / webm / mov لحد 30 ميجا. أي ملف غير فيديو بيترفض.</p><button class="pkb" '+(st.up?"disabled":"")+' onclick="PKT.go()">'+(st.up?"جاري الرفع...":"إرسال الهدف")+'</button><button class="pkb s" onclick="PKT.fm(0)">إلغاء</button>';
 h+='<div class="pkc"><h3>1) ارفع هدفك</h3>'+up+'</div>';
 /* vote */
 var l=(st.pub||[]).map(function(n,i){var own=st.mine&&st.mine.indexOf(n.id)>=0,btn="";
  if(own)btn='<span class="pkt">هدفك</span>';
  else if(st.voted.indexOf(n.id)>=0)btn='<span class="pkt">✅ صوتك</span>';
  else if(voteOpen()&&!revealed()&&!st.org&&st.voted.length<3){btn=isAcc()?(hasLu()?'<button class="pkb" onclick="PKT.vote('+n.id+')">صوّت للهدف</button>':'<button class="pkb s" onclick="PKT.acc()">ارفع تشكيلتك الأول</button>'):'<button class="pkb s" onclick="PKT.login()">سجّل دخولك عشان تصوّت</button>'}
  return '<div class="pkn"><b>هدف رقم '+(i+1)+'</b><video src="'+E(vurl(n.video_path))+'#t=0.1" controls playsinline preload="metadata"></video>'+btn+'</div>'}).join("");
 var vs=voteOpen()?'<span class="pkt">التصويت مفتوح</span>':'<span class="pkt">التصويت لسه مفتحش</span>';
 var luN=(isAcc()&&!st.org&&!hasLu())?'<div class="pkm">📋 عشان تصوّت لازم تكون رفعت صورة تشكيلتك. ارفعها من صفحة حسابي الأول.<button class="pkb s" style="margin-top:8px" onclick="PKT.acc()">ارفع تشكيلتك</button></div>':'';
 h+='<div class="pkc"><h3>2) صوّت لأحلى هدف '+vs+(voteOpen()&&isAcc()&&hasLu()?'<span class="pkt">فاضلك '+(3-st.voted.length)+' من 3 أصوات</span>':'')+'</h3><p class="pkp" style="margin-bottom:8px">لأي حساب مسجل 3 أصوات، صوت واحد لكل هدف. مينفعش تصوّت لهدفك.</p>'+luN+(l||'<p class="pkn">لسه مفيش أهداف مرفوعة.</p>')+'</div>';
 return '<div id="pkV">'+h+'</div>'}
function paint(){if(location.hash!=="#puskas")return;var a=document.getElementById("app");if(!a)return;css();var v=document.getElementById("pkV");var html=view();if(v&&v.dataset.h===html)return;
 var d=document.createElement("div");d.innerHTML=html;var n=d.firstChild;n.dataset.h=html;a.innerHTML="";a.appendChild(n);window.scrollTo(0,0)}
function homeCard(){var h=location.hash;if(h&&h!=="#home"&&h!=="#")return;var a=document.getElementById("app");if(!a||!a.children.length||document.getElementById("pkHome"))return;css();
 var c=document.createElement("a");c.id="pkHome";c.href="#puskas";c.innerHTML='<i>⚽</i><div><b>جايزة بوشكاش</b><span>ارفع هدفك وصوّت لأحلى هدف</span></div><em>جديد</em>';a.insertBefore(c,a.firstChild)}
function tick(){if(location.hash==="#puskas"){if(!document.getElementById("pkV"))paint()}else homeCard()}
window.PKT={fm:function(v){st.fm=v;paint()},login:function(){try{openLogin("s")}catch(e){}},
 acc:function(){try{location.hash="#account"}catch(e){}},
 vote:async function(id){try{if(!st.org&&!hasLu()){st.msg="لازم ترفع صورة تشكيلتك من حسابي الأول عشان تصوّت.";paint();return}var t=tok();if(!t){PKT.login();return}var x=await fetch(SB+"/rest/v1/puskas_goal_votes",{method:"POST",headers:H(t),body:JSON.stringify({goal_id:id,tournament_id:st.t.id})});if(!x.ok){var eb="";try{eb=await x.text()}catch(_){ }throw (x.status+"|"+eb)}st.msg="✅ تم تسجيل صوتك. فاضلك "+(2-st.voted.length)+" من 3"}catch(e){var es=String(e);st.msg=(es.indexOf("409")===0||es.indexOf("23505")>=0)?"صوّت لنفس الهدف قبل كده.":es.indexOf("max_3_votes")>=0?"خلصت 3 أصواتك. مقدرش تصوّت لأهداف تانية.":(es.indexOf("42501")>=0||es.indexOf("row-level security")>=0)?"لازم ترفع صورة تشكيلتك الأول عشان تصوّت.":"مقدرناش نسجل الصوت. مينفعش تصوّت لهدفك."}await load()},
 go:async function(){var v=function(i){return document.getElementById(i)};var f=v("pk_f").files[0],rd=+v("pk_r").value,op=v("pk_o").value.trim(),cp=v("pk_c").value;
  if(!f||!rd||!op){st.msg="كمّل كل الخانات واختار الفيديو.";paint();return}
  if(!/^video\/(mp4|webm|quicktime)$/.test(f.type)){st.msg="لازم فيديو (mp4 أو webm أو mov). أي ملف تاني مرفوض.";paint();return}
  if(f.size>31457280){st.msg="الفيديو أكبر من 30 ميجا.";paint();return}
  st.up=1;st.msg="جاري رفع الفيديو، استنى...";paint();
  try{var t=tok();if(!t)throw 0;var u=uid(t);var ex=f.type==="video/webm"?"webm":f.type==="video/quicktime"?"mov":"mp4";var p=u+"/"+Date.now()+"."+ex;
   var x=await fetch(SB+"/storage/v1/object/puskas/"+p,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+t,"Content-Type":f.type,"x-upsert":"false"},body:f});if(!x.ok)throw 1;
   var y=await fetch(SB+"/rest/v1/puskas_goals",{method:"POST",headers:H(t),body:JSON.stringify({tournament_id:st.t.id,round:rd,opponent:op,comp:cp,video_path:p})});if(!y.ok)throw 2;
   st.fm=0;st.msg="✅ تم إرسال هدفك."}catch(e){st.msg="مقدرناش نرفع الهدف. لازم تكون داخل بحساب لاعب ومقدمتش هدف قبل كده."}
  st.up=0;await load()}};
function start(){
 var go=function(){new MutationObserver(tick).observe(document.body,{childList:true,subtree:true});window.addEventListener("hashchange",function(){tick();if(location.hash==="#puskas")load()});tick();load()};
 var opened=false;var go1=function(){if(opened)return;opened=true;go()};
 var at=Date.parse(OPEN_AT);
 if(!isFinite(at)||Date.now()>=at){go1()}
 else{var t0=Date.now();
  /* server clock from round_status (same as the Best section), not the visitor device */
  fetch(SB+"/rest/v1/rpc/round_status",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:"{}"}).then(function(r){return r.json()}).then(function(j){var off=0;if(Array.isArray(j)&&j[0]&&j[0].server_now)off=Date.parse(j[0].server_now)-t0;(function tk(){if(opened)return;if(Date.now()+off>=at)go1();else setTimeout(tk,Math.min(5000,Math.max(250,at-(Date.now()+off))))})()}).catch(function(){(function tk(){if(opened)return;if(Date.now()>=at)go1();else setTimeout(tk,Math.min(5000,Math.max(250,at-Date.now())))})()})}
 /* ORGANIZERS EARLY OPEN: server confirms the organizer session (organizers table answers only a real organizer). */
 var SB_=SB,KEY_=KEY;
 function cb(){st.org=true;go1()}
 function orgCheck(cb){
  try{
   var cands=[];
   [localStorage,sessionStorage].forEach(function(S){try{
    var sv=S.getItem("as");if(sv){var o=JSON.parse(sv);if(o&&(o.a||o.r))cands.push({S:S,k:"as",t:"as",a:o.a,r:o.r,e:o.e||0})}
    Object.keys(S).filter(function(x){return /^sb-.*-auth-token$/.test(x)}).forEach(function(k){var q=JSON.parse(S.getItem(k)||"null");if(q&&q.currentSession)q=q.currentSession;if(q&&(q.access_token||q.refresh_token))cands.push({S:S,k:k,t:"sb",a:q.access_token,r:q.refresh_token,e:(q.expires_at||0)*1000})})}catch(e){}});
   if(!cands.length)return;
   function ask(tk){return fetch(SB_+"/rest/v1/organizers?select=email&limit=1",{headers:{apikey:KEY_,Authorization:"Bearer "+tk}}).then(function(r){return r.json()}).then(function(j){return Array.isArray(j)&&j.length>0}).catch(function(){return false})}
   function save(c,n){try{var exp=n.expires_at||Math.floor(Date.now()/1000)+(n.expires_in||3600);
    if(c.t==="as"){c.S.setItem("as",JSON.stringify({a:n.access_token,r:n.refresh_token||c.r,e:exp*1000}))}
    else{var cur=JSON.parse(c.S.getItem(c.k)||"{}");var m=Object.assign({},cur,n);m.expires_at=exp;c.S.setItem(c.k,JSON.stringify(m))}}catch(e){}}
   function renew(c){if(!c.r)return Promise.resolve(false);
    return fetch(SB_+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:KEY_,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:c.r})}).then(function(r){return r.ok?r.json():null}).then(function(n){
     if(!n||!n.access_token)return false;save(c,n);return ask(n.access_token)}).catch(function(){return false})}
   function one(c){var fresh=c.a&&(!c.e||c.e-60000>Date.now());return (fresh?ask(c.a).then(function(ok){return ok||renew(c)}):renew(c))}
   var p=Promise.resolve(false);cands.forEach(function(c){p=p.then(function(ok){return ok||one(c)})});
   p.then(function(ok){if(ok)cb()})
  }catch(e){}}
 orgCheck(cb)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
