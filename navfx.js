;(function(){
if(window.__nfx)return;window.__nfx=1;
var A='#f7ce58';
var IC={
home:'<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.5 10v9.5h13V10" fill="currentColor" fill-opacity=".14"/><path d="M10 19.5v-5.2a2 2 0 0 1 4 0v5.2"/><circle cx="12" cy="9.6" r="1.1" fill="'+A+'" stroke="none"/>',
standings:'<rect x="3.2" y="12" width="5.2" height="8" rx="1.3" fill="currentColor" fill-opacity=".14"/><rect x="9.4" y="7.5" width="5.2" height="12.5" rx="1.3" fill="currentColor" fill-opacity=".26"/><rect x="15.6" y="14.5" width="5.2" height="5.5" rx="1.3" fill="currentColor" fill-opacity=".14"/><path d="m12 2.6.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="'+A+'" stroke="none"/>',
wall:'<path d="M3.5 18.5 2.6 7.6l5.1 4.4L12 4.6l4.3 7.4 5.1-4.4-.9 10.9z" fill="currentColor" fill-opacity=".16"/><path d="M5 21h14"/><circle cx="12" cy="13.6" r="1.5" fill="'+A+'" stroke="none"/><circle cx="2.6" cy="7.4" r="1" fill="'+A+'" stroke="none"/><circle cx="21.4" cy="7.4" r="1" fill="'+A+'" stroke="none"/>',
thebest:'<path d="M7.5 3.5h9v6.2a4.5 4.5 0 0 1-9 0z" fill="currentColor" fill-opacity=".16"/><path d="M7.5 5.5H4.4c0 3 1.4 4.6 3.4 4.9M16.5 5.5h3.1c0 3-1.4 4.6-3.4 4.9"/><path d="M12 14.2v3.3M8.2 20.5h7.6M9.4 17.5h5.2"/><path d="m12 5.6.8 1.7 1.8.2-1.3 1.2.4 1.8-1.7-.9-1.7.9.4-1.8-1.3-1.2 1.8-.2z" fill="'+A+'" stroke="none"/>',
guides:'<rect x="3" y="5.5" width="18" height="14" rx="3.2" fill="currentColor" fill-opacity=".14"/><path d="M3.4 9.2h17.2M7 5.5 5.2 9.2M12 5.5l-1.8 3.7M17 5.5l-1.8 3.7"/><path d="m10.3 12.2 4 2.3-4 2.3z" fill="'+A+'" stroke="none"/>',
acc:'<circle cx="12" cy="12" r="9.2" fill="currentColor" fill-opacity=".1"/><circle cx="12" cy="9.4" r="3.3" fill="currentColor" fill-opacity=".2"/><path d="M5.6 18.4c1.3-2.7 3.6-4 6.4-4s5.1 1.3 6.4 4"/><circle cx="18.6" cy="5.4" r="1.2" fill="'+A+'" stroke="none"/>'
};
var MAP={"#home":"home","#standings":"standings","#wall":"wall","#thebest":"thebest","#guides":"guides","#account":"acc"};
function svg(k){return '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>'}
var css=document.createElement("style");css.textContent='#avc{display:none!important}#nav a svg{transition:transform .28s cubic-bezier(.34,1.56,.64,1),filter .25s}#nav a.on svg{transform:translateY(-3px) scale(1.14);filter:drop-shadow(0 3px 7px rgba(233,185,62,.45))}#nav a:active svg{transform:scale(.88)}@keyframes nfxIn{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}#app.nfx{animation:nfxIn .32s cubic-bezier(.22,.8,.3,1) both}@media (prefers-reduced-motion:reduce){#app.nfx{animation:none}#nav a svg{transition:none}}';
document.head.appendChild(css);
function apply(){var n=document.getElementById("nav");if(!n)return false;var ch=0;
n.querySelectorAll("a").forEach(function(a){var k=MAP[a.getAttribute("href")];if(!k||a.dataset.nfx)return;var s=a.querySelector("svg");if(s){s.outerHTML=svg(k)}a.dataset.nfx="1";ch=1});
if(!n.querySelector('a[href="#account"]')){var a=document.createElement("a");a.href="#account";a.dataset.nfx="1";a.innerHTML=svg("acc")+"<span>حسابي</span>";n.appendChild(a);ch=1}
if(ch)setTimeout(function(){window.dispatchEvent(new Event("resize"))},60);return true}
function tr(){var m=document.getElementById("app");if(!m)return;m.classList.remove("nfx");void m.offsetWidth;m.classList.add("nfx");setTimeout(function(){m.classList.remove("nfx")},420)}
var t=0,iv=setInterval(function(){apply();if(++t>40)clearInterval(iv)},250);apply();
try{new MutationObserver(function(){apply()}).observe(document.getElementById("nav")||document.body,{childList:true})}catch(e){}
window.addEventListener("hashchange",tr);
})();

/* ===== شريط ٥ خانات: الرئيسية · البطولة · الفانتاسي · اسأل · المزيد ===== */
;(function(){
  if(window.__nav5) return; window.__nav5=1;
  var I_FANT='<circle cx="12" cy="12" r="9"/><path d="M12 7.4l3.3 2.4-1.3 3.9h-4L8.7 9.8 12 7.4z"/>';
  var I_CHAT='<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-3.2-.5L3 21l1.7-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/>';
  var I_MORE='<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>';
  function mk(href,text,icon){
    var a=document.createElement('a'); a.setAttribute('href',href);
    a.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg><span>'+text+'</span>';
    return a;
  }
  function sheet(){
    if(document.getElementById('moresheet')) return document.getElementById('moresheet');
    var d=document.createElement('div'); d.id='moresheet';
    var items=[['news.html','📰','الأخبار'],['#guides','🛍️','المتجر'],['#account','👤','حسابي'],['#thebest','🏅','الأفضل']];
    if(document.querySelector('#nav a[href="#mymatches"]')) items.push(['#mymatches','📋','مبارياتي']);
    var h='<div class="sh"><button class="x" id="morex">إغلاق</button><h4>المزيد</h4>';
    items.forEach(function(it){ h+='<a href="'+it[0]+'"><span>'+it[1]+' '+it[2]+'</span><span>‹</span></a>'; });
    h+='</div>'; d.innerHTML=h;
    document.body.appendChild(d);
    d.addEventListener('click',function(e){ if(e.target===d||e.target.id==='morex') d.classList.remove('on'); });
    [].forEach.call(d.querySelectorAll('.sh a'),function(a){ a.addEventListener('click',function(){ d.classList.remove('on'); }); });
    return d;
  }

  var CSS='#nav a[href="#guides"],#nav a[href="#account"],#nav a[href="#mymatches"],#nav a[href="#wall"],#nav a[href="#fixtures"],#nav a[href="#thebest"]{display:none!important}'
   +'#nav a[href="49-fantasy.html"],#nav a[href="49-chat.html"],#nav a[href="#more"]{display:flex!important}'
   +'#moresheet{position:fixed;inset:0;z-index:60;display:none;background:rgba(2,10,25,.72)}'
   +'#moresheet.on{display:block}'
   +'#moresheet .sh{position:absolute;left:0;right:0;bottom:0;background:#08213f;border-top:1px solid #f0c24a66;border-radius:18px 18px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));max-width:720px;margin:0 auto;box-shadow:0 -12px 30px rgba(0,0,0,.45)}'
   +'#moresheet h4{margin:2px 0 12px;font-size:.95rem;color:#f0c24a;text-align:center}'
   +'#moresheet a{display:flex;justify-content:space-between;align-items:center;padding:13px 12px;border-radius:12px;background:#0b2e63;color:#eaf1ff;text-decoration:none;font-weight:700;font-size:.92rem;margin-bottom:8px;border:1px solid #ffffff14}'
   +'#moresheet a:active{background:#123a78}'
   +'#moresheet .x{position:absolute;top:-40px;left:12px;background:#0b2e63;border:1px solid #f0c24a66;color:#f0c24a;border-radius:10px;padding:7px 12px;font:inherit;font-size:.8rem;font-weight:700}';
  function style(){ if(document.getElementById('nav5css')) return; var st=document.createElement('style'); st.id='nav5css'; st.textContent=CSS; document.head.appendChild(st); }

  function run(){
    style();
    var n=document.getElementById('nav'); if(!n) return;
    var home=n.querySelector('a[href="#home"]');
    var st=n.querySelector('a[href="#standings"]');
    if(st){ var sp=st.querySelector('span'); if(sp&&sp.textContent.trim()!=='البطولة') sp.textContent='البطولة'; }
    var fant=n.querySelector('a[href="49-fantasy.html"]'); if(!fant){ fant=mk('49-fantasy.html','فانتاسي',I_FANT); }
    var chat=n.querySelector('a[href="49-chat.html"]'); if(!chat){ chat=mk('49-chat.html','اسأل',I_CHAT); }
    var more=n.querySelector('a[href="#more"]'); if(!more){ more=mk('#more','المزيد',I_MORE); }
    if(home) n.appendChild(home);
    if(st) n.appendChild(st);
    n.appendChild(fant); n.appendChild(chat); n.appendChild(more);
    if(!more.__b){ more.__b=1; more.addEventListener('click',function(e){ e.preventDefault(); sheet().classList.add('on'); }); }
    var h=location.hash||'#home';
    if(h==='#fixtures'||h==='#wall'||h==='#thebest'){
      [].forEach.call(n.querySelectorAll('a'),function(a){ a.classList.toggle('on', a.getAttribute('href')==='#standings'); });
    }
  }
  if(document.readyState!=='loading'){ setTimeout(run,50); } else { document.addEventListener('DOMContentLoaded',function(){setTimeout(run,50);}); }
  setTimeout(run,1200); setTimeout(run,2600);
  addEventListener('hashchange',function(){ setTimeout(run,120); });
})();
