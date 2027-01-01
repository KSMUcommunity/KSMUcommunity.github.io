/* расписание только своей группы (data/g/<группа>.js, ~15 КБ) — другие группы догружаются при смене */
(function(){var G=window.KGMU_EMBEDDED_GROUPS||{},L=window.KGMU_LOADED=window.KGMU_LOADED||{},g=null;
try{g=new URLSearchParams(location.search).get('studyGroup')||localStorage.getItem('kgmu-v8-selected-group')}catch(e){}
function notice(missing){
 const box=document.createElement('dialog');
 box.textContent=missing?'Расписание недоступно. Проверьте подключение.':'Сохранённое расписание от '+(window.KGMU_DATA_UPDATED||'неизвестной даты')+'. Обновления недоступны.';
 const retry=document.createElement('button');
 retry.textContent='Повторить загрузку';
 retry.onclick=()=>location.reload();
 box.append(' ',retry);
 if(!missing){
  const close=document.createElement('button');
  close.textContent='Посмотреть копию';
  close.onclick=()=>box.close();
  box.append(' ',close);
 }else box.oncancel=e=>e.preventDefault();
 document.body.append(box);
 box.showModal();
}
let cached=!!window.KGMU_SAVED_INDEX,ready=false,shown=false;
function status(){
 if(!ready||shown)return;
 const missing=!window.KGMU_EMBEDDED_GROUPS||(g&&Object.hasOwn(G,g)&&!L[g]);
 if(missing||cached||!navigator.onLine){shown=true;notice(missing);}
}
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{
 if(e.data==='schedule-cache'){cached=true;status();}
});
window.addEventListener('load',()=>{ready=true;status();});
window.kgGroupSrc=function(id){return './data/g/'+String(id).replace(/[^A-Za-z0-9-]/g,function(c){return 'u'+('000'+c.charCodeAt(0).toString(16)).slice(-4)})+'.js?v='+((window.KGMU_GROUP_V||{})[id]||'')};
window.kgLoadGroup=function(id){return new Promise(function(ok,no){if(L[id])return ok();var s=document.createElement('script');s.integrity=(window.KGMU_INTEGRITY||{})[id]||"";s.src=kgGroupSrc(id);
 s.onload=function(){L[id]?ok():no(Error('нет данных'))};s.onerror=function(){no(Error('не загрузилось'))};document.head.appendChild(s)})};
if(g&&Object.prototype.hasOwnProperty.call(G,g)){document.write('<script integrity="'+((window.KGMU_INTEGRITY||{})[g]||'')+'" src="'+kgGroupSrc(g)+'"><\/script>');
 /* для офлайна: файл своей группы — в кэш kgmu-data (при первом открытии офлайн-кэш ещё не перехватывает запросы) */
 window.addEventListener('load',function(){try{if(!window.caches)return;var u=new URL(kgGroupSrc(g),location.href),k=u.href;
  caches.open('kgmu-data').then(function(c){return c.match(k).then(function(m){if(!m)return fetch(u,{integrity:(window.KGMU_INTEGRITY||{})[g]||""}).then(function(r){if(r.ok)return c.put(k,r)})})}).catch(function(){})}catch(e){}});}
/* файлы групп, которых больше нет в расписании (прошлый семестр), — из офлайн-кэша долой */
window.addEventListener('load',function(){setTimeout(function(){try{if(!window.caches||Object.keys(G).length<50)return;var keep={};
 Object.keys(G).forEach(function(id){keep[new URL(kgGroupSrc(id),location.href).href]=1});
 caches.open('kgmu-data').then(function(c){return c.keys().then(function(ks){ks.forEach(function(r){var p=new URL(r.url).pathname;if(/\/data\/g\//.test(p)&&!keep[r.url])c.delete(r)})})}).catch(function(){})}catch(e){}},5000)});})();
