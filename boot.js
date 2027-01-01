/* без вспышки старого интерфейса: страница скрыта (с кружком загрузки), пока kg-app.js не соберёт новый (снимает kg-boot).
   Запасной вариант — только если kg-app.js так и не сработал: через 1,5 с после загрузки всех скриптов (load) или через 25 с.
   Раньше был таймер 4 с — на медленной сети он открывал старый интерфейс V8.8 до загрузки kg-app.js. */
(function(){var d=document.documentElement,bg='#EEF2F8';d.classList.add('kg-boot');
try{var h=new URLSearchParams(location.hash.slice(1)),tp=h.get('tgWebAppThemeParams');
if(tp&&(tp=JSON.parse(tp)).bg_color)bg=tp.bg_color;
else{var t=(JSON.parse(localStorage.getItem('kgmu-v8-settings-v1')||'{}')||{}).theme||'system';
if(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))bg='#0A0B12';}}catch(e){}
d.style.background=bg;window.kgBootDone=function(){d.classList.remove('kg-boot');d.style.background='';};
setTimeout(window.kgBootDone,25000);addEventListener('load',function(){setTimeout(window.kgBootDone,1500)});})();
