/* Organizer home: UI-only launcher. Adds a "home" view; hides/removes nothing. */
(function(){
if(window.__orgHome)return;window.__orgHome=1;
var G=[
["🏆","بطولات",[
 ["بطولة جديدة","tour","newTour",1],["قرعة المسجلين","tour","exCard"],["قوالب أنظمة البطولة","tour","system-presets"],["استيراد بيانات الموسم","tour","importCard"],["إعداد يدوي","tour",""]]],
["⚽","مباريات ونتائج",[
 ["مراجعة نتائج اللاعبين","res","subCard",0,"subCard"],["إدخال النتائج","res",""],["الترتيب","stand",""]]],
["📝","لاعبين وتسجيل",[
 ["طلبات التسجيل","reg","regCard",0,"regCard"],["قائمة الانتظار","reg","waitCard",0,"waitCard"],["التسجيل المسبق","reg","prCard",0,"prCard"],["التسجيل على الموقع","reg","regGCard"]]],
["📥","الوارد والشكاوى",[
 ["الشكاوى","cmp","cmpCard",0,"cmpCard"],["طلبات التغيير","inbox","chCard",0,"chCard"],["طلبات \"ده أنا\"","inbox","clCard",0,"clCard"],["التعليقات","inbox","cmCard"],["الأخبار والإشعارات","inbox","newsCard"]]],
["🛠","أدوات وإعدادات",[
 ["المنظمين","tools","orgCard"],["الشارات","tools","bgCard"],["رسائل الجولة (واتساب)","tools","msgCard"],["مرشحو الكرة الذهبية","tools","gbCard"],["الدخول كلاعب","tools","vaCard"],["شروحات إيفوتبول","tools","gdCard"]]]
];
function css(){var s=document.createElement("style");s.textContent="#app[data-cur=home]>[data-sec]{display:none!important}#homeCard{display:none}#app[data-cur=home]>#homeCard{display:block}#homeCard .hg{margin:14px 0 4px;color:#e9b93e;font-weight:800;font-size:1rem}#homeCard .ht{display:grid;grid-template-columns:1fr 1fr;gap:8px}#homeCard .ht button{background:#ffffff12;border:1px solid #ffffff22;color:#fff;border-radius:14px;padding:12px 8px;font-size:.88rem;font-weight:700;position:relative;min-height:46px;cursor:pointer}#homeCard .ht button:active{background:#e9b93e33}#homeCard .ht i{font-style:normal;background:#c0392b;color:#fff;border-radius:9px;font-size:.68rem;padding:1px 6px;margin-inline-start:6px}#homeCard .hs{display:block;margin-top:14px;text-align:center;color:#e9b93e;font-weight:700;text-decoration:none;border:1px dashed #e9b93e66;border-radius:14px;padding:12px}";document.head.appendChild(s)}
function cnt(id){var e=document.getElementById(id);if(!e)return 0;var h=e.querySelector("h2,h3,summary,.t");var m=((h?h.textContent:e.textContent)||"").match(/\((\d+)\)/);return m?+m[1]:0}
function jump(sec,id,open){go(sec);setTimeout(function(){var e=id&&document.getElementById(id);if(e){if(e.tagName==="DETAILS"&&open)e.open=true;e.scrollIntoView({behavior:"smooth",block:"start"})}},60)}
function build(){var app=document.getElementById("app");if(!app||document.getElementById("homeCard"))return;css();
var c=document.createElement("div");c.className="card";c.id="homeCard";
var h='<h2 style="margin:0 0 4px">إيه اللي عايز تعمله؟</h2><div style="opacity:.75;font-size:.85rem">اختار المهمة وهتفتحلك مباشرة. كل الأدوات القديمة لسه في الأقسام اللي تحت.</div>';
G.forEach(function(g,gi){h+='<div class="hg">'+g[0]+" "+g[1]+'</div><div class="ht">';g[2].forEach(function(t,ti){h+='<button data-g="'+gi+'" data-t="'+ti+'">'+t[0]+'<i data-c="'+(t[4]||"")+'" style="display:none"></i></button>'});h+="</div>"});
h+='<a class="hs" href="index.html#store">🛍 المتجر والهدايا والقرعة (من تبويب المنظم في الموقع)</a>';
c.innerHTML=h;app.insertBefore(c,app.firstChild);
c.querySelectorAll("button").forEach(function(b){b.onclick=function(){var t=G[+b.dataset.g][2][+b.dataset.t];jump(t[1],t[2],t[3])}});
var nav=document.getElementById("anav");var hb=document.createElement("button");hb.dataset.go="home";hb.innerHTML="<b>🏠</b>الرئيسية";hb.onclick=function(){go("home")};nav.insertBefore(hb,nav.firstChild);
var orig=go;window.go=function(s){orig(s);document.querySelectorAll("#anav button").forEach(function(x){x.classList.toggle("on",x.dataset.go===s)})};
document.querySelectorAll("#anav button").forEach(function(x){x.onclick=function(){window.go(x.dataset.go)}});
var st=document.createElement("style");st.textContent="#anav button[data-go=stand],#anav button[data-go=reg],#anav button[data-go=cmp]{display:none}#anav button.on{display:flex!important}";document.head.appendChild(st);
var tb=nav.querySelector("[data-go=tools]");if(tb)tb.innerHTML="<b>☰</b>المزيد";
var hi=document.createElement("i");hb.appendChild(hi);function hbadge(){var n=0;["bg_reg","bg_cmp"].forEach(function(k){var e=document.getElementById(k);n+=e?(+e.textContent||0):0});hi.textContent=n;hi.classList.toggle("on",n>0)}hbadge();setInterval(hbadge,3000);
function upd(){c.querySelectorAll("i[data-c]").forEach(function(i){var id=i.dataset.c;if(!id)return;var n=cnt(id);i.textContent=n;i.style.display=n>0?"inline-block":"none"})}
upd();setInterval(upd,3000);
var saved=null;try{saved=sessionStorage.getItem("asec_home")}catch(e){}
if(!saved){try{sessionStorage.setItem("asec_home","1")}catch(e){}window.go("home")}else{window.go(app.dataset.cur||"res")}}
var n=0,t=setInterval(function(){if(document.getElementById("app")&&document.getElementById("anav")&&typeof go==="function"){clearInterval(t);build()}else if(++n>100)clearInterval(t)},100);
})();
