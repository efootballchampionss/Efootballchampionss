/* Organizer-only: adds a "صورة" button on matches that have an accepted result screenshot. UI only, read-only. */
(function(){
if(window.__orgShots)return;window.__orgShots=1;
var cache={};
function css(){var s=document.createElement("style");s.textContent=".shbtn{background:#1c3f7a;color:#fff;border-radius:10px;padding:8px 12px;font-weight:700}#shov{position:fixed;inset:0;background:#000c;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;gap:10px;overflow:auto}#shov img{max-width:100%;max-height:70vh;border-radius:12px;background:#031636}#shov button{background:#e9b93e;color:#2a1a02;border-radius:12px;padding:10px 22px;font-weight:800}#shov .n{color:#cfe0fa;font-size:.85rem}";document.head.appendChild(s)}
function ok(){return typeof sb!=="undefined"&&typeof matches!=="undefined"&&document.getElementById("matches")&&document.getElementById("roundSel")}
async function subsFor(ids){var need=ids.filter(function(i){return !(i in cache)});
 if(need.length){var r=await sb.from("result_submissions").select("id,match_id,shot_path,status,created_at").in("match_id",need).eq("status","approved").not("shot_path","is",null).order("created_at");
  need.forEach(function(i){cache[i]=[]});if(r.data)r.data.forEach(function(s){cache[s.match_id].push(s)})}
 return ids.map(function(i){return cache[i]||[]})}
async function show(list){var ov=document.createElement("div");ov.id="shov";ov.innerHTML='<div class="n">بيحمّل الصورة...</div>';document.body.appendChild(ov);
 ov.onclick=function(e){if(e.target===ov)ov.remove()};
 var h="";for(var i=0;i<list.length;i++){var u=await sb.storage.from("result-shots").createSignedUrl(list[i].shot_path,3600);
  if(u.data)h+='<img src="'+u.data.signedUrl+'" alt=""><div class="n">اتبعتت '+new Date(list[i].created_at).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"})+'</div>'}
 ov.innerHTML=(h||'<div class="n">الصورة مش متاحة</div>')+'<button id="shx">إغلاق</button>';document.getElementById("shx").onclick=function(){ov.remove()}}
var busy=0;
async function paint(){if(busy||!ok())return;busy=1;try{
 var d=await sb.auth.getSession();if(!(d.data&&d.data.session))return;
 var r=+document.getElementById("roundSel").value;var list=matches.filter(function(m){return m.round===r});
 var rows=document.querySelectorAll("#matches>.mx");if(!rows.length||rows.length!==list.length)return;
 var subs=await subsFor(list.map(function(m){return m.id}));
 rows.forEach(function(row,i){var mb=row.querySelector(".mb");if(!mb||row.querySelector(".shbtn"))return;var s=subs[i];if(!s||!s.length)return;
  var b=document.createElement("button");b.className="shbtn";b.textContent="📷 صورة"+(s.length>1?" ("+s.length+")":"");b.onclick=function(){show(s)};mb.appendChild(b)})
}catch(e){}finally{busy=0}}
function start(){css();var t=null;var box=document.getElementById("matches");
 new MutationObserver(function(){clearTimeout(t);t=setTimeout(paint,250)}).observe(box,{childList:true});
 setInterval(paint,4000);paint()}
var n=0,iv=setInterval(function(){if(ok()){clearInterval(iv);start()}else if(++n>200)clearInterval(iv)},150);
})();
