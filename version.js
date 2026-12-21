/* Site version label + changelog data. Additive: remove the script tag from index.html to roll back. */
(function(){
var VER="v1.2";
var LOG=[
 {v:"v1.2", date:"21 ديسمبر 2026", st:"live", items:[
  "شريط تنقل سفلي بـ٤ خانات، هيدر بيصغر وانت بتنزل، وزرار رجوع، والبانر في الرئيسية بس.",
  "«شوف زي لاعب» بقى للمنظمين بس.",
  "كارت «اللي يهمك دلوقتي» في الرئيسية، و«حسابي» بيجمع كل حاجتك في مكان واحد.",
  "معالج إنشاء بطولة خطوة بخطوة، ومحرك سويسري كامل بدون تكرار مواجهات أو جولات ناقصة.",
  "شات اللاعبين: أزرار رد سريعة، حالة صادقة، وذاكرة للاعب."
 ]},
 {v:"v1.1",date:"3 ديسمبر 2026",st:"test",items:[
  "رقم إصدار ظاهر في فوتر الموقع، والضغط عليه بيفتح صفحة سجل التغييرات.",
  "تنبيه في صفحة بوشكاش: لازم تكون رفعت تشكيلتك الأول عشان تصوّت.",
  "شريط تنقل سفلي جديد بسبع وجهات: الرئيسية، الترتيب، الأبطال، الأفضل، المتجر، تطويرات، حسابي.",
  "قسم «تطويرات» جديد: كل لاعب وتطويراته الجاهزة وإحصائياتها والمدرب اللي بيستخدمها.",
  "خطوط جديدة للموقع: Alexandria للعناوين و Cairo للنصوص.",
  "صفحات الدوريات الستة: الإنجليزي، الإسباني، الإيطالي، الألماني، الفرنسي، البرتغالي.",
  "صفحة «حسابي» ببيانات اللاعب وإحصائياته.",
  "المتجر: لينك متجر تليجرام من الشريط السفلي.",
  "صور مشاركة جاهزة لمشاركة الترتيب."
 ]},
 {v:"v1.0",date:"3 ديسمبر 2026",st:"live",items:[
  "جايزة بوشكاش: صفحة جديدة وكارت في الرئيسية، وكل لاعب يرفع هدف واحد بفيديو.",
  "3 أصوات لكل حساب في التصويت بدل صوت واحد، وصوت واحد لكل هدف.",
  "قسم «🎬 بوشكاش» في لوحة المنظمين: مراجعة الأهداف المرفوعة، إخفاء/إظهار، وحذف نهائي.",
  "شرط التشكيلة قبل التصويت.",
  "أول 20 مرشح للكرة الذهبية ظاهرين للجميع في صفحة The Best."
 ]}
];
window.EFC_V={cur:VER,log:LOG};
function paint(){
 var f=document.querySelector("footer");if(!f)return;
 if(document.getElementById("verTag"))return;
 var d=document.createElement("div");d.id="verTag";
 d.style.cssText="text-align:center;margin:2px 0 14px";
 var a=document.createElement("a");a.href="changelog.html";a.textContent="الإصدار "+VER+" · سجل التغييرات";
 a.style.cssText="display:inline-block;color:#ffd86b;text-decoration:none;font-size:12.5px;font-weight:700;border:1px solid #e9b93e66;border-radius:999px;padding:6px 14px;background:#ffffff14";
 d.appendChild(a);f.appendChild(d);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",paint);else paint();
var n=0,t=setInterval(function(){paint();if(++n>20||document.getElementById("verTag"))clearInterval(t)},1500);
})();
