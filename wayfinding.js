/* Contextual, dismissible guidance. No account or match writes. */
(function(){
'use strict';var timer;
function value(k){try{return (0,eval)('typeof '+k+'!=="undefined"?'+k+':null')}catch(e){return null}}
function node(t,text){var e=document.createElement(t);e.textContent=text||'';return e}
function hint(key,title,text,target,action){var app=document.getElementById('app');if(!app||document.getElementById('help-'+key))return;try{if(sessionStorage.getItem('help-'+key))return}catch(e){}var box=node('aside');box.id='help-'+key;box.className='way-help';var close=node('button','فهمت ✓');close.className='way-close';close.type='button';close.onclick=function(){try{sessionStorage.setItem('help-'+key,'1')}catch(e){}box.remove()};box.appendChild(close);box.appendChild(node('b',title));box.appendChild(node('p',text));if(action){var a=node('button',action.label);a.type='button';a.className='btn';a.onclick=action.fn;box.appendChild(a)}var anchor=target||app.firstChild;if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(box,anchor);else app.prepend(box)}
function go(hash){location.hash=hash}
function run(){var app=document.getElementById('app');if(!app)return;var h=location.hash||'#home',acc=value('ACC'),pl=value('PL'),pending=value('CMY');
if(h==='#home'||h==='#account'){
if(!acc&&!pl)hint('start','ابدأ من هنا','أول مرة؟ اعمل حساب. لو أنت لاعب مسجل قبل كده، بعد الدخول اربط حسابك باسمك من «ده أنا».',null,{label:'دخول / حساب جديد',fn:function(){if(typeof window.openLogin==='function')window.openLogin()}});
else if(acc&&!pl)hint('link','اربط الحساب بلاعبك',pending&&pending.status==='pending'?'طلب الربط قيد المراجعة. استنى رد المنظم، متعملش طلب جديد.':'لو أنت لاعب في البطولة: اختار اسمك من «ده أنا». لو جديد، التسجيل الجديد له شروطه في صفحة التسجيل.',null,pending&&pending.status==='pending'?null:{label:'ده أنا، ربط اللاعب',fn:function(){go('#claim')}});
if(pl&&h==='#account'){
var upload=app.querySelector('input[type=file][onchange*="fmup"]');var squad=[].slice.call(app.querySelectorAll('h2')).find(function(e){return /التشكيلة/.test(e.textContent)});var target=squad&&squad.closest('.card');
if(upload)hint('lineup','١. ارفع تشكيلتك الأول','من زر «ارفع صورة التشكيلة» اختار صورة واضحة من جهازك، واستنى رسالة نجاح الرفع. دي مطلوبة قبل إرسال نتيجة.',target||null,{label:'ورّيني مكان الرفع',fn:function(){var d=upload.closest('details');if(d)d.open=true;upload.closest('label').scrollIntoView({behavior:'smooth',block:'center'});upload.closest('label').focus()}});
else if(value('FM'))hint('match','٢. دور على ماتشك','تشكيلتك موجودة. افتح مبارياتك وكلّم خصمك على ميعاد. كل جولة من 10 بالليل لـ10 بالليل اليوم التالي بتوقيت القاهرة.',null,{label:'افتح مبارياتي',fn:function(){go('#fixtures')}})
}}
if(h==='#claim')hint('claim','اختار اسمك المسجل','استخدم اسمك ورقمك الصحيح. لو طلبك تحت المراجعة استنى موافقة المنظم. لو الاسم مرتبط بحساب تاني كلّم المنظم بدل إنشاء لاعب مكرر.');
if(h==='#fixtures'&&pl)hint('result','٣. اتفق، العب، ثم ابعت النتيجة','افتح ماتشك، كلّم خصمك، واتفقوا على ميعاد قبل نهاية الجولة. بعد الماتش خد صورة واضحة للنتيجة واستخدم «سجّل النتيجة». راجع الأسماء والأرقام قبل الإرسال.');
}
function soon(){clearTimeout(timer);timer=setTimeout(run,200)}
function boot(){new MutationObserver(soon).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});window.addEventListener('hashchange',soon);soon()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
