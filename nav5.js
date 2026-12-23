
/* nav5.js — شريط موحّد: الرئيسية · البطولة · فانتاسي · اسأل · المزيد */
(function(){
  if(window.__nav5bar) return; window.__nav5bar=1;
  var I_FANT='<circle cx="12" cy="12" r="9"/><path d="M12 7.4l3.3 2.4-1.3 3.9h-4L8.7 9.8 12 7.4z"/>';
  var I_CHAT='<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-3.2-.5L3 21l1.7-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/>';
  var I_MORE='<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>';
  var I_ACC='<circle cx="12" cy="9.4" r="3.3"/><path d="M5.6 18.4c1.3-2.7 3.6-4 6.4-4s5.1 1.3 6.4 4"/><circle cx="12" cy="12" r="9.2"/>';
  var I_HOME='<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.5 10v9.5h13V10"/>';
  var I_TOUR='<rect x="3.2" y="12" width="5.2" height="8" rx="1.3"/><rect x="9.4" y="7.5" width="5.2" height="12.5" rx="1.3"/><rect x="15.6" y="14.5" width="5.2" height="5.5" rx="1.3"/>';
  var CSS='#innerbar{position:sticky;top:0;z-index:55;display:flex;align-items:center;gap:10px;padding:8px 12px;background:#08213f;border-bottom:1px solid #f0c24a33}'+'#innerbar .bk{display:inline-flex;align-items:center;gap:4px;text-decoration:none;color:#f0c24a;border:1px solid #f0c24a66;border-radius:999px;padding:6px 11px;font-size:12px;font-weight:800;background:#0b2e63}'+'#innerbar .ttl{font-size:.95rem;font-weight:800;color:#eaf1ff}'+'body.scrolled #innerbar{padding:4px 12px}body.scrolled #innerbar .ttl{font-size:.82rem}'+'body.scrolled header{padding:6px 12px}body.scrolled header .who span{display:none}body.scrolled header .badge49{width:30px;height:30px;font-size:14px;border-radius:10px}'+'body.scrolled #h49,body.scrolled #h49-cta{display:none!important}'
   +'#nav a[href="49-fantasy.html"],#nav a[href="#standings"],#nav a[href="#fixtures"],#nav a[href="#wall"],#nav a[href="#thebest"],#nav a[href="#guides"],#nav a[href="#mymatches"]{display:none!important}'+'#nav a[href="index.html#account"]{display:flex!important}#nav a[href="#account"],#nav a[href="#home"]:not(:first-child){display:none!important}'+'#nav{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:2px;background:#031636f2;border-top:1px solid #ffffff1c;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px))}'+'#nav a{flex:1 1 0;min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#9db6dd;text-decoration:none;font-size:10px;font-weight:600;border-radius:14px;border:1px solid transparent}'+'#nav a.on{color:#f0c24a;background:rgba(240,194,74,.13);border-color:rgba(240,194,74,.4)}'+'#nav a svg{width:23px;height:23px}'+'#moresheet{position:fixed;inset:0;z-index:80;display:none;background:rgba(2,10,25,.72)}'
    +'#moresheet.on{display:block}'
    +'#moresheet .sh{position:absolute;left:0;right:0;bottom:0;background:#08213f;border-top:1px solid #f0c24a66;border-radius:18px 18px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));max-width:720px;margin:0 auto;box-shadow:0 -12px 30px rgba(0,0,0,.45)}'
    +'#moresheet h4{margin:2px 0 12px;font-size:.95rem;color:#f0c24a;text-align:center}'
    +'#moresheet a{display:flex;justify-content:space-between;align-items:center;padding:13px 12px;border-radius:12px;background:#0b2e63;color:#eaf1ff;text-decoration:none;font-weight:700;font-size:.92rem;margin-bottom:8px;border:1px solid #ffffff14}'
    +'#moresheet .x{position:absolute;top:-40px;left:12px;background:#0b2e63;border:1px solid #f0c24a66;color:#f0c24a;border-radius:10px;padding:7px 12px;font:inherit;font-size:.8rem;font-weight:700}';
  function style(){ if(document.getElementById('nav5css'))return; var s=document.createElement('style'); s.id='nav5css'; s.textContent=CSS; (document.body||document.head).appendChild(s); }
  function link(href,text,icon,on){
    var a=document.createElement('a'); a.setAttribute('href',href); if(on) a.className='on';
    a.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg><span>'+text+'</span>';
    return a;
  }
  function sheet(){
    var d=document.getElementById('moresheet');
    if(d) return d;
    d=document.createElement('div'); d.id='moresheet';
    var items=[['49-tactical.html','🎯','المحرك التكتيكي'],['index.html#standings','🏆','البطولة'],['news.html','📰','الأخبار'],['49-fantasy.html','⚽','الفانتاسي'],['index.html#guides','🛍️','المتجر'],['index.html#thebest','🏅','الأفضل'],['index.html#mymatches','📋','مبارياتي']];
    var h='<div class="sh"><button class="x" id="morex">إغلاق</button><h4>المزيد</h4>';
    items.forEach(function(it){ h+='<a href="'+it[0]+'"><span>'+it[1]+' '+it[2]+'</span><span>‹</span></a>'; });
    h+='</div>'; d.innerHTML=h; document.body.appendChild(d);
    d.addEventListener('click',function(e){ if(e.target===d||e.target.id==='morex') d.classList.remove('on'); });
    [].forEach.call(d.querySelectorAll('.sh a'),function(a){ a.addEventListener('click',function(){ d.classList.remove('on'); }); });
    return d;
  }

  function innerBar(){
    var here=location.pathname.split('/').pop()||'index.html';
    if(/^index\.html$|^$/.test(here)) return;
    if(document.getElementById('innerbar')) return;
    var t=(document.title||'').split('·')[0].trim()||'البطولة 49';
    var d=document.createElement('div'); d.id='innerbar';
    d.innerHTML='<a class="bk" href="index.html#home">‹ الرئيسية</a><span class="ttl">'+t+'</span>';
    document.body.insertBefore(d, document.body.firstChild);
  }
  function onScroll(){ document.body.classList.toggle('scrolled', (window.scrollY||0)>40); }
  function build(){
    style();
    var n=document.getElementById('nav'); if(!n) return;
    var here=location.pathname.split('/').pop()||'index.html';
    var hash=location.hash||'';
    var isHome = /index\.html$|^$/.test(here) && (hash===''||hash==='#home');
    var isTour = /index\.html$|^$/.test(here) && ['#standings','#fixtures','#wall','#thebest'].indexOf(hash)>=0;
    var isFant = /49-fantasy/.test(here);
    var isChat = /49-chat/.test(here);
    var isAcc = /index\.html$|^$/.test(here) && hash==='#account';
    n.innerHTML='';
    n.appendChild(link('index.html#home','الرئيسية',I_HOME,isHome));
    n.appendChild(link('index.html#account','حسابي',I_ACC,isAcc));
    n.appendChild(link('49-chat.html','اسأل',I_CHAT,isChat));
    var m=link('#more','المزيد',I_MORE,false);
    m.onclick=function(e){ if(e){e.preventDefault();e.stopPropagation();} sheet().classList.add('on'); return false; };
    n.appendChild(m);
    innerBar();
  }
  if(document.readyState!=='loading') setTimeout(build,30); else document.addEventListener('DOMContentLoaded',function(){setTimeout(build,30);});
  setTimeout(build,600); setTimeout(build,1600); setTimeout(build,3200); setTimeout(build,5200);
  addEventListener('hashchange',function(){ setTimeout(build,60); });
  addEventListener('scroll',onScroll,{passive:true}); setTimeout(onScroll,400);
})();
