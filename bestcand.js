/* The Best: top-20 Golden Ball nominees so far. Additive, read-only, public data only. */
(function(){
if(window.__bcDone)return;window.__bcDone=1;
/* TIME GATE: nothing is added to the page before OPEN_AT. Change the date below to move it. Cairo time (+02:00).
   Clock = server time from the round_status call (same source as the round locks), not the visitor device. */
var OPEN_AT="2026-12-03T00:00:00+02:00";
try{if(/\/efc-test\//.test(location.pathname)){var q=/[?&]bcopen=([^&]+)/.exec(location.search);if(q)OPEN_AT=decodeURIComponent(q[1])}}catch(e){}
var WD0=["M0HAsd","ARSENAL","Adham","MostafaAtwa2003","Hadary","فارس اشرف","احمد اشرف"];
var st={rows:null,at:0,busy:false,leagues:{}};
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function api(p){return fetch(SB+"/rest/v1/"+p,{headers:{apikey:KEY,Authorization:"Bearer "+KEY}}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function wdSet(){var s=new Set(WD0);try{if(typeof WDS!=="undefined"&&WDS)WDS.forEach(function(x){s.add(x)})}catch(e){}return s}
async function load(){
 if(st.busy)return;st.busy=true;
 try{
  var a=await Promise.all([api("players?select=id,name,league_id&limit=1000"),api("matches?select=home_id,away_id,home_goals,away_goals&limit=3000"),api("leagues?select=id,name&limit=100")]);
  a[2].forEach(function(l){st.leagues[l.id]=l.name});
  var wd=wdSet(),wid=new Set(),T={};
  a[0].forEach(function(p){if(wd.has((p.name||"").trim()))wid.add(p.id);else T[p.id]={n:p.name,l:p.league_id,P:0,F:0,A:0,Pt:0}});
  a[1].forEach(function(m){if(m.home_goals==null||m.away_goals==null)return;
   var h=T[m.home_id],v=T[m.away_id],x=m.home_goals,y=m.away_goals;
   if(h){h.P++;h.F+=x;h.A+=y;h.Pt+=x>y?3:x==y?1:0}
   if(v){v.P++;v.F+=y;v.A+=x;v.Pt+=y>x?3:x==y?1:0}});
  var A=Object.keys(T).map(function(k){return T[k]}).filter(function(z){return z.P>0});
  var mx=A.reduce(function(m,z){return Math.max(m,z.P)},0),mn=Math.max(2,Math.ceil(mx/2));
  var R=A.filter(function(z){return z.P>=mn});
  R.sort(function(a,b){return b.Pt/b.P-a.Pt/a.P||(b.F-b.A)/b.P-(a.F-a.A)/a.P||b.F-a.F||a.n.localeCompare(b.n)});
  st.rows=R.slice(0,20);st.mn=mn;st.mx=mx;st.n=R.length;st.at=Date.now();
 }catch(e){st.rows=st.rows||[];}
 st.busy=false;paint();
}
function css(){if(document.getElementById("bcCss"))return;var s=document.createElement("style");s.id="bcCss";s.textContent=
"#bcCard{position:relative;overflow:hidden;opacity:1!important;filter:none!important;background:linear-gradient(160deg,#0f3a80,#081e4a 55%,#050f2b)!important;border:1.5px solid #e9b93e;border-radius:22px;padding:18px 14px 14px;margin:14px 0;box-shadow:0 12px 34px #0009}"+
"#bcCard:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 80% -10%,rgba(255,216,107,.28),transparent 55%);pointer-events:none}"+
"#bcCard .bch{text-align:center;position:relative}#bcCard .bch small{display:block;color:#e9b93e;font-weight:700;letter-spacing:3px;font-size:12px;margin-bottom:4px;direction:ltr}"+
"#bcCard .bch h2{margin:0;font-size:24px;font-weight:900;color:#fff}#bcCard .bch p{margin:6px 0 0;color:#9db5de;font-size:13px;line-height:1.6}"+
"#bcCard .bcl{position:relative;margin-top:12px;display:flex;flex-direction:column;gap:7px}"+
"#bcCard .bcr{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(233,185,62,.18)}"+
"#bcCard .bcr.t1{background:linear-gradient(100deg,rgba(255,216,107,.34),rgba(255,255,255,.08));border:1.5px solid #ffd86b;box-shadow:0 0 18px rgba(255,216,107,.35)}"+
"#bcCard .bcr.t2,#bcCard .bcr.t3{background:linear-gradient(100deg,rgba(233,185,62,.18),rgba(255,255,255,.07));border-color:rgba(233,185,62,.6)}"+
"#bcCard .bcn{flex:0 0 34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;color:#e9b93e;background:rgba(233,185,62,.12);border:1px solid rgba(233,185,62,.45)}"+
"#bcCard .t1 .bcn,#bcCard .t2 .bcn,#bcCard .t3 .bcn{color:#1a1200;border:none;background:linear-gradient(145deg,#fff3bd,#e9b93e 55%,#a8761a)}"+
"#bcCard .bcm{flex:1;min-width:0}#bcCard .bcm b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:15.5px;line-height:1.25;font-weight:800;color:#fff;overflow:hidden;word-break:break-word}"+
"#bcCard .bcm span{display:block;margin-top:2px;font-size:11.5px;color:#9db5de;white-space:nowrap}"+
"#bcCard .bcs{text-align:center;flex:0 0 70px}#bcCard .bcs i{white-space:nowrap}#bcCard .bcs i{display:block;font-style:normal;font-size:10px;color:#e9b93e;font-weight:700}#bcCard .bcs em{display:block;font-style:normal;font-weight:900;font-size:19px;color:#fff;direction:ltr}"+
"#bcCard .t1 .bcs em.k{color:#ffd86b}"+
"#bcCard .bcf{position:relative;margin-top:10px;text-align:center;color:#9db5de;font-size:11.5px;line-height:1.6}";
document.head.appendChild(s)}
function html(){
 var h='<div class="bch"><small>THE BEST · GOLDEN BALL</small><h2>★ أول 20 مرشح للكرة الذهبية</h2><p>الترتيب لحد دلوقتي بحسب النتايج، ويتغير مع كل ماتش.</p></div><div class="bcl">';
 if(!st.rows)h+='<p style="text-align:center;color:#9db5de">جاري التحميل...</p>';
 else if(!st.rows.length)h+='<p style="text-align:center;color:#9db5de">مفيش بيانات كفاية لسه.</p>';
 else st.rows.forEach(function(z,i){var gd=(z.F-z.A)/z.P,g=(gd>0?"+":"")+gd.toFixed(1);
  h+='<div class="bcr'+(i<3?' t'+(i+1):'')+'"><div class="bcn">'+(i+1)+'</div><div class="bcm"><b>'+E(z.n)+'</b><span>'+E((st.leagues[z.l]||"").replace(/^الدوري\s*/,""))+' · '+z.P+' ماتش · '+z.Pt+' نقطة</span></div><div class="bcs"><i>فارق/ماتش</i><em>'+g+'</em></div><div class="bcs"><i>نقاط/ماتش</i><em class="k">'+(z.Pt/z.P).toFixed(2)+'</em></div></div>'});
 h+='</div><div class="bcf">أعلى متوسط نقاط في الماتش، ولو تساووا فارق الأهداف في الماتش ثم الأهداف المسجلة. بيدخل اللي لعب '+(st.mn||2)+' ماتشات أو أكتر. المنسحبين مستبعدين وفوز الانسحاب (2-0) محسوب لخصومهم.</div>';
 return h}
function paint(){
 var el=document.getElementById("bcCard");if(!el)return;
 var m=html();if(el.dataset.h!==m){el.dataset.h=m;el.innerHTML=m}}
function place(){
 var g=document.querySelector("#app .tbh");
 if(!g||!document.querySelector("#app .tbg"))return;
 if(document.getElementById("bcCard")&&document.getElementById("bcCard").previousElementSibling===g)return;
 var old=document.getElementById("bcCard");if(old)old.remove();
 css();var c=document.createElement("div");c.id="bcCard";g.insertAdjacentElement("afterend",c);paint();
 if(!st.rows||Date.now()-st.at>60000)load()}
function badge(){
 var a=document.querySelector('nav a[href="#thebest"]');if(!a)return;
 var seen=false;try{seen=localStorage.getItem("bcSeen")==="1"}catch(e){}
 var b=a.querySelector(".bcB");
 if(location.hash==="#thebest"){try{localStorage.setItem("bcSeen","1")}catch(e){}seen=true}
 if(seen){if(b)b.remove();return}
 if(b)return;css();a.style.position="relative";
 b=document.createElement("span");b.className="bcB";b.textContent="جديد";a.appendChild(b)}
function css2(){if(document.getElementById("bcCss2"))return;var s=document.createElement("style");s.id="bcCss2";s.textContent=
".bcB{position:absolute;top:-2px;left:50%;margin-left:6px;background:linear-gradient(145deg,#fff3bd,#e9b93e 60%,#a8761a);color:#1a1200;font-size:10px;font-weight:900;line-height:1;padding:3px 6px;border-radius:9px;box-shadow:0 0 0 2px #06183d,0 0 12px rgba(255,216,107,.8);animation:bcP 1.6s ease-in-out infinite;pointer-events:none}"+
"@media(max-width:430px){#bcCard{padding:16px 10px 12px}#bcCard .bcr{gap:7px;padding:8px 8px}#bcCard .bcn{flex:0 0 28px;height:28px;font-size:13px}#bcCard .bcr{display:grid;grid-template-columns:28px 1fr 1fr;column-gap:14px;row-gap:6px;align-items:center}#bcCard .bcm{grid-column:2/4;min-width:0;overflow:visible}#bcCard .bcm b{display:block;font-size:15px;line-height:1.3;white-space:normal;overflow-wrap:break-word}#bcCard .bcm span{display:block;font-size:11px;line-height:1.4;white-space:normal}#bcCard .bcm~.bcs{grid-column:2;flex:none;text-align:center}#bcCard .bcm~.bcs~.bcs{grid-column:3}#bcCard .bcs i{font-size:9px}#bcCard .bcs em{font-size:14px}}"+"@keyframes bcP{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}";document.head.appendChild(s)}
function open_(){
 css2();var app=document.getElementById("app");
 new MutationObserver(function(){place();badge()}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener("hashchange",badge);place();badge()}
function start(){
 var off=0,t0=Date.now(),opened=false,at=Date.parse(OPEN_AT);if(!isFinite(at))return;
 function go(){if(opened)return;opened=true;open_()}
 function tick(){if(opened)return;if(Date.now()+off>=at)go();else setTimeout(tick,Math.min(5000,Math.max(250,at-(Date.now()+off))))}
 /* ORGANIZERS EARLY OPEN: a signed-in organizer sees it now. Server-side check: the organizers table only answers a real organizer session (visitors get a permission error), so it cannot be faked from the URL. An expired login token is renewed the same way the site's own auth library does (new session is written back). */
 function orgCheck(){
  try{
   var cands=[];
   [localStorage,sessionStorage].forEach(function(S){try{
    var sv=S.getItem("as");if(sv){var o=JSON.parse(sv);if(o&&(o.a||o.r))cands.push({S:S,k:"as",t:"as",a:o.a,r:o.r,e:o.e||0})}
    Object.keys(S).filter(function(x){return /^sb-.*-auth-token$/.test(x)}).forEach(function(k){var q=JSON.parse(S.getItem(k)||"null");if(q&&q.currentSession)q=q.currentSession;if(q&&(q.access_token||q.refresh_token))cands.push({S:S,k:k,t:"sb",a:q.access_token,r:q.refresh_token,e:(q.expires_at||0)*1000})})}catch(e){}});
   if(!cands.length)return;
   function ask(tk){return fetch(SB+"/rest/v1/organizers?select=email&limit=1",{headers:{apikey:KEY,Authorization:"Bearer "+tk}}).then(function(r){return r.json()}).then(function(j){return Array.isArray(j)&&j.length>0}).catch(function(){return false})}
   function save(c,n){try{var exp=n.expires_at||Math.floor(Date.now()/1000)+(n.expires_in||3600);
    if(c.t==="as"){c.S.setItem("as",JSON.stringify({a:n.access_token,r:n.refresh_token||c.r,e:exp*1000}))}
    else{var cur=JSON.parse(c.S.getItem(c.k)||"{}");var m=Object.assign({},cur,n);m.expires_at=exp;c.S.setItem(c.k,JSON.stringify(m))}}catch(e){}}
   function renew(c){if(!c.r)return Promise.resolve(false);
    return fetch(SB+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:c.r})}).then(function(r){return r.ok?r.json():null}).then(function(n){
     if(!n||!n.access_token)return false;save(c,n);return ask(n.access_token)}).catch(function(){return false})}
   function one(c){var fresh=c.a&&(!c.e||c.e-60000>Date.now());return (fresh?ask(c.a).then(function(ok){return ok||renew(c)}):renew(c))}
   var p=Promise.resolve(false);cands.forEach(function(c){p=p.then(function(ok){return ok||one(c)})});
   p.then(function(ok){if(ok)go()})
  }catch(e){}}
 orgCheck();
 fetch(SB+"/rest/v1/rpc/round_status",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:"{}"}).then(function(r){return r.json()}).then(function(j){if(Array.isArray(j)&&j[0]&&j[0].server_now)off=Date.parse(j[0].server_now)-t0;tick()}).catch(function(){tick()})}
start();
})();
