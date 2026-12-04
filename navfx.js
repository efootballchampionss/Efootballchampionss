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
