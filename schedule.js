'use strict';
const ALL_GROUPS_EMBEDDED=window.KGMU_EMBEDDED_GROUPS||{};
let ALL_SCHEDULES=ALL_GROUPS_EMBEDDED;
const GROUP_IDS=Object.keys(ALL_GROUPS_EMBEDDED);
const GROUP_STORAGE_KEY='kgmu-v8-selected-group';
let selectedStudyGroup=null;
try{const urlGrp=new URLSearchParams(location.search).get('studyGroup');const grp=urlGrp||localStorage.getItem(GROUP_STORAGE_KEY);if(GROUP_IDS.includes(grp))selectedStudyGroup=grp;}catch(e){}
let EVENT_DATA=ALL_SCHEDULES[selectedStudyGroup||'1307'];
const VENUE_INFO={"ГУК":["КГМУ · главный учебный корпус (ГУК)","Казань, ул. Бутлерова, 49","https://kazangmu.ru/sveden/common/"],"ГАУЗ «Городская поликлиника №21»":["Студенческая поликлиника №21","Казань, Оренбургский тракт, 95","https://kazangmu.ru/otdely-i-podrazdeleniya/otdel-po-vzaimodejstviyu-s-organami-ispolnitelnoj-vlasti-i-rabotodatelyami/dlya-studentov-kgmu"],"УЛК №2":["КГМУ · учебно-лабораторный корпус №2","Казань, ул. Толстого, 6/30","https://kazangmu.ru/microbiology/6934-zasedanie-snk-30-09-2026"],"НУК":["КГМУ · новый учебный корпус (НУК)","Казань, ул. Бутлерова, 49Б","https://kazangmu.ru/department-of-anesthesiology/6743-organizatsionnoe-sobranie-dlya-ordinatorov-zachislennykh-na-1-god-obucheniya-2026-2028-gg"],"ОСЦ":["КГМУ · оздоровительно-спортивный центр","Казань, ул. Маяковского, 11/7","https://kazangmu.ru/sveden/common/"],"УЛК \"Центр клинической анатомии\"":["КГМУ · Центр клинической анатомии (УЛК №5)","Казань, ул. Горького, 35","https://kazangmu.ru/topographic-anatomy/364-odna-novost"],"ГАУЗ \"Городская больница №11\"":["Городская больница №11","Казань, ул. Максимова, 34/24","https://gb11-kazan.ru/contacts.php"],"ГАУЗ \"Городская клиническая больница №16\"":["Городская клиническая больница №16","Казань, ул. Гагарина, 121","https://clinic16.ru/index.php/kontakty"],"ГАУЗ \"Городская клиническая больница №7":["Городская клиническая больница №7 им. М. Н. Садыкова","Казань, ул. Маршала Чуйкова, 54","https://emckzn.ru/contacts"],"ГАУЗ \"Госпиталь для ветеранов войн":["Госпиталь для ветеранов войн","Казань, ул. Исаева, 5","https://kazangmu.ru/sveden/common/"],"ГАУЗ \"Республиканская клиническая больница":["Республиканская клиническая больница МЗ РТ","Казань, Оренбургский тракт, 138","https://kazangmu.ru/sveden/common/"]};
const STAFF_INFO={"Валеева А.Р.":["Старший преподаватель","https://kazangmu.ru/sveden/employees/pps/31.05.01-lechebnoe-delo_019c2c6a-9cc1-76c0-86b4-3c70fff19161.html"],"Галеев А.К.":["Доцент",null],"Гатиятуллина Л.Л.":["Старший преподаватель",null],"Гильманов А.А.":["Профессор · заведующий кафедрой",null],"Доброквашин С.В.":["Профессор · заведующий кафедрой",null],"Зиганшин А.У.":["Профессор · заведующий кафедрой",null],"Измайлов А.Г.":["Доцент",null],"Исаева Г.Ш.":["Профессор · заведующая кафедрой",null],"Камалова Ф.М.":["Доцент",null],"Маркосян В.А.":["Доцент",null],"Мухутдинова Ф.И.":["Профессор",null],"Овчинников П.Д.":["Ассистент",null],"Овчинникова А.Г.":["Доцент",null],"Петров С.В.":["Профессор",null],"Радченко О.Р.":["Профессор",null],"Растатурина Л.Н.":["Старший преподаватель",null],"Садыкова А.Р.":["Доцент",null],"Скиба И.А.":["Доцент",null],"Скороходкина О.В.":["Профессор · заведующая кафедрой",null],"Тафеева Е.А.":["Профессор",null],"Хазова Е.В.":["Доцент",null],"Хасанов Н.Р.":["Профессор · заведующий кафедрой",null],"Цыплаков Д.Э.":["Профессор",null],"Чумарёв Н.С.":["Ассистент",null]};
function placeInfo(it){
 const loc=it.location||'';
 const key=Object.keys(VENUE_INFO).sort((a,b)=>b.length-a.length).find(k=>loc.startsWith(k));
 if(!key)return null;
 const [name,address,source]=VENUE_INFO[key];return {name,address,source};
}
function staffInfo(it){return STAFF_INFO[it.teacher||'']?.[0]||'';}
function mapLink(address){return 'https://yandex.ru/maps/?text='+encodeURIComponent(address);}

const DAYS=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const SEM=window.KGMU_SEM=Object.assign({title:'Осень 2026/27',week1:'2026-08-31',weeks:18},window.KGMU_SEMESTER||{});function semDate(){const p=SEM.week1.split('-').map(Number);return new Date(p[0],p[1]-1,p[2],12);}let INITIAL=semDate();const now=new Date();
const params=new URLSearchParams(location.search);
const SETTINGS_KEY='kgmu-v8-settings-v1';
let userPreferences={theme:'system',group:'all',subgroups:{}};
try{const p=JSON.parse(localStorage.getItem(SETTINGS_KEY)||localStorage.getItem('kgmu1307-settings-v1')||'{}');if(p&&typeof p==='object'){
  if(p.subgroups&&typeof p.subgroups==='object')userPreferences.subgroups=p.subgroups;
  if(['system','light','dark'].includes(p.theme))userPreferences.theme=p.theme;
  if(/^(all|[1-9]\d*)$/.test(p.group))userPreferences.group=p.group;
}}catch(e){}
function savePreferences(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(userPreferences));}catch(e){}}
function resolvedTheme(){return userPreferences.theme==='system'?(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):userPreferences.theme;}
function applyTheme(){const dark=resolvedTheme()==='dark';document.documentElement.dataset.theme=dark?'dark':'light';
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#0e1b2b':'#102642';
}
applyTheme();
try{if(window.matchMedia){const mq=matchMedia('(prefers-color-scheme: dark)');mq.addEventListener?.('change',()=>{if(userPreferences.theme==='system')applyTheme();});}}catch(e){}
function kazanTodayKey(){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const get=k=>parts.find(p=>p.type===k).value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
function kazanClockMinutes(){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
 const get=k=>Number(parts.find(p=>p.type===k).value);
 return get('hour')*60+get('minute');
}
function weekFromToday(){return Math.max(1,Math.min(SEM.weeks,dateWeek(kazanTodayKey())));}
let week=Number(params.get('week'))||weekFromToday();week=Math.max(1,Math.min(SEM.weeks,week));
function subgroupIds(){
 const ids=(EVENT_DATA||[]).map(e=>e.subgroup).filter(v=>/^[1-9]\d*$/.test(v));
 return ['all',...new Set(ids.sort((a,b)=>a-b))];
}
let group=params.get('group')||(selectedStudyGroup&&userPreferences.subgroups[selectedStudyGroup])||userPreferences.group||'all';if(!subgroupIds().includes(group))group='all';
if(selectedStudyGroup&&params.has('group')) userPreferences.subgroups[selectedStudyGroup]=group;
const $=id=>document.getElementById(id);
const shortDate=d=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).format(d);
const ddmm=d=>new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit'}).format(d);
function dayDate(w,di){const dt=new Date(INITIAL);dt.setDate(dt.getDate()+(w-1)*7+di);return dt;}
function filtered(w,di){const date=dateISO(dayDate(w,di));return EVENT_DATA.filter(e=>e.day===di&&e.weeks.includes(w)&&(!e.dateStart||(date>=e.dateStart&&date<=e.dateEnd))&&(e.subgroup===null||group==='all'||e.subgroup===group))}
function baseSlots(w,di){const out=new Map();for(const e of filtered(w,di)){const key=e.row+'_'+e.start+'_'+e.end;if(!out.has(key))out.set(key,[]);out.get(key).push(e);}return [...out.values()].sort((a,b)=>a[0].start.localeCompare(b[0].start)||a[0].row-b[0].row)}
function eventId(e){return [e.day,e.row,e.start,e.fullSubject,e.subgroup||'all',e.weekSpec,e.teacher].join('~');}
function amendmentSource(a){
 const w=dateWeek(a.date), day=(parseISO(a.date).getDay()+6)%7;
 const matches=EVENT_DATA.filter(e=>eventId(e)===a.eventId && e.day===day && e.weeks.includes(w)
   && (!e.dateStart || (a.date>=e.dateStart && a.date<=e.dateEnd)));
 return matches.length===1 ? matches[0] : null;
}
function getDateChange(e,key){return (typeof amendments!=='undefined'?amendments:[]).find(x=>x.date===key&&x.eventId===eventId(e)&&amendmentSource(x)===e);}
function slots(w,di){
 const key=dateISO(dayDate(w,di)),list=[];
 for(const raw of baseSlots(w,di).flat()){
  const e={...raw};const a=getDateChange(raw,key);
  if(a){e.amendment=a;
   if(a.kind==='cancel'){e.changeFlag='cancel';}
   else if(a.kind==='move'&&a.targetDate&&a.targetDate!==key){e.changeFlag='moved-away';}
   else {e.changeFlag=a.kind==='move'?'move':'change';
    if(a.newStart)e.start=a.newStart;if(a.newEnd)e.end=a.newEnd;
    if(a.newLocation){e.location=a.newLocation;e.shortLocation=a.newLocation;}
    if(a.newTeacher)e.teacher=a.newTeacher;
   }
  }
  list.push(e);
 }
 for(const a of (typeof amendments!=='undefined'?amendments:[])){
  if(a.kind!=='move'||a.targetDate!==key||a.date===key)continue;
  const raw=amendmentSource(a);
  if(!raw||!(raw.subgroup===null||group==='all'||raw.subgroup===group))continue;
  list.push({...raw,start:a.newStart||raw.start,end:a.newEnd||raw.end,teacher:a.newTeacher||raw.teacher,
   location:a.newLocation||raw.location,shortLocation:a.newLocation||raw.shortLocation,
   changeFlag:'moved-in',amendment:a,row:raw.row+1000});
 }
 const out=new Map();for(const e of list){const k=[e.start,e.end,e.row,e.changeFlag||'normal',e.amendment?.id||''].join('|');if(!out.has(k))out.set(k,[]);out.get(k).push(e);}
 return [...out.values()].sort((a,b)=>a[0].start.localeCompare(b[0].start)||a[0].row-b[0].row);
}
function kgConfirm(text){return window.confirm(window.kgTranslateLabel ? window.kgTranslateLabel(text) : text);}
function esc(t){return String(t||'').replace(/[&<>\"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[k]));}
function subjTitle(s){return s.replace(/ [0-9] подгр\.$/,'').replace(/ \{гр\.[^}]+\}/,'');}
function renderResources(raw){
 if(!raw||!String(raw).trim())return '';
 let html='<div class="resource-intro">Материалы и ссылки для подготовки</div><ul class="resource-list" translate="no">';
 for(const item of String(raw).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,20)){
  const parts=item.split(/\s+\|\s+/),possible=parts.length>1?parts.slice(1).join(' | ').trim():item;
  let validURL='';try{const url=new URL(possible);if(['https:','http:'].includes(url.protocol))validURL=url.href;}catch(e){}
  const label=parts.length>1?parts[0].trim():possible;
  html+='<li>'+(validURL?'<a target="_blank" rel="noopener noreferrer" href="'+esc(validURL)+'">↗ '+esc(label||validURL)+'</a>':'<span class="resource-text">'+esc(item)+'</span>')+'</li>';
 }
 return html+'</ul>';
}
function render(){
 if(activeView==='calendar'){renderCalendar();renderDayDetail();}
 try{const u=new URL(location.href);u.searchParams.set('week',week);u.searchParams.set('group',group);history.replaceState(null,'',u)}catch(err){}
}

/* Calendar & assignments store — all records are local and user-created. */
let STORE_KEY='kgmu-v8-notes-'+(selectedStudyGroup||'1307');
let NOTES_OLD_KEY='kgmu1307-notes-v1';
let notes=[];
let amendments=[];
function storageNotesKey(){return 'kgmu-v8-notes-'+selectedStudyGroup;}
function storageChangeKey(){return 'kgmu-v8-changes-'+selectedStudyGroup;}
function loadGroupData(gr){
 notes=[];amendments=[];STORE_KEY=storageNotesKey();
 try{let raw=localStorage.getItem(STORE_KEY);
   if(raw===null&&gr==='1307')raw=localStorage.getItem(NOTES_OLD_KEY);
   const v=JSON.parse(raw||'[]');if(Array.isArray(v))notes=v.filter(validNote).map(sanitizeNote);
 }catch(err){console.warn('Ошибка данных заметок',err);}
 try{const v=JSON.parse(localStorage.getItem(storageChangeKey())||'[]');if(Array.isArray(v))amendments=v.filter(validAmendment).map(sanitizeAmendment);}catch(e){}
}
function persistAmendments(){try{localStorage.setItem(storageChangeKey(),JSON.stringify(amendments.filter(a=>!a._remote)));return true;}catch(e){toast('Не удалось сохранить изменение');return false;}}
function validAmendment(o){return o&&typeof o.id==='string'&&typeof o.eventId==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(o.date||'')&&['cancel','move','change'].includes(o.kind);}
function sanitizeAmendment(a){return {id:String(a.id).slice(0,100),eventId:String(a.eventId).slice(0,600),date:a.date,kind:a.kind,targetDate:String(a.targetDate||''),newStart:String(a.newStart||''),newEnd:String(a.newEnd||''),newLocation:String(a.newLocation||'').slice(0,200),newTeacher:String(a.newTeacher||'').slice(0,140),comment:String(a.comment||'').slice(0,700),source:String(a.source||'Не указан').slice(0,150),verified:!!a.verified};}

let activeView='today';
let todayOffset=0;
let searchFilter='all';
let selectedDate=kazanTodayKey();
let visibleMonth=new Date(parseISO(selectedDate).getFullYear(),parseISO(selectedDate).getMonth(),1,12);
let editId=null;
let toastTimeout=null;
const MONTHS=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const LONG_MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
function dateISO(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function parseISO(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12);}
function prettyDate(key){const d=parseISO(key);return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+' г.';}
function dateWeek(key){const d=parseISO(key);const start=Date.UTC(INITIAL.getFullYear(),INITIAL.getMonth(),INITIAL.getDate()),val=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());return Math.floor((val-start)/604800000)+1;}
function noteRelevant(note){return note.subgroup==='all'||group==='all'||note.subgroup===group;}
function visibleNotes(key){return notes.filter(n=>n.date===key&&noteRelevant(n));}
function validNote(n){return Boolean(n&&typeof n==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(n.date||'')&&['module','homework'].includes(n.type)&&typeof n.title==='string'&&typeof n.subject==='string'&&/^(all|[1-9]\d*)$/.test(n.subgroup)&&typeof n.id==='string');}
function sanitizeNote(n){return {id:String(n.id).slice(0,100),date:String(n.date),type:n.type,subject:String(n.subject).slice(0,100),subgroup:n.subgroup,title:String(n.title).slice(0,180),details:String(n.details||'').slice(0,2500),resources:n.type==='module'?String(n.resources||'').slice(0,2200):''};}
function persistNotes(){try{localStorage.setItem(STORE_KEY,JSON.stringify(notes.filter(n=>!n._remote)));return true;}catch(err){toast('Не удалось сохранить в памяти браузера. Экспортируйте данные.',true);return false;}}
function toast(message){const el=$('toast');el.textContent=message;el.hidden=false;if(toastTimeout)clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.hidden=true,3500);}
function setView(view){
 activeView=view==='calendar'?'calendar':'today';
 if(applyConstructionMode())activeView='today';
 if(activeView==='calendar'){renderCalendar();renderDayDetail();}
 try{const u=new URL(location.href);u.searchParams.set('view',activeView);history.replaceState(null,'',u);}catch(err){}
}

/* V8.5 — transitions only on user-triggered navigation; no extra layout or data changes. */
function motionEnabled(){return !window.matchMedia||!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
function animateSurface(node, direction=0, stagger=false){
 if(!node||node.hidden||!motionEnabled()||typeof node.animate!=='function')return;
 const dx=direction===0?0:(direction>0?11:-11);
 const options={duration:300,easing:'cubic-bezier(0.22, 1, 0.36, 1)',fill:'none'};
 const frames=[{opacity:.67,transform:`translate3d(${dx}px,5px,0)`},{opacity:1,transform:'translate3d(0,0,0)'}];
 try{
  node.getAnimations().filter(a=>a.effect&&a.effect.getComputedTiming().endTime!==Infinity).forEach(a=>a.cancel());
  node.animate(frames,options);
  if(stagger){
   const children=[...node.children].slice(0,10);
   children.forEach((child,i)=>{if(child.animate)child.animate([
    {opacity:.45,transform:`translate3d(${dx*.5}px,7px,0)`},
    {opacity:1,transform:'translate3d(0,0,0)'}
   ],{duration:270,delay:Math.min(18*i,126),easing:'cubic-bezier(0.22, 1, 0.36, 1)',fill:'none'});});
  }
 }catch(e){}
}

function selectDate(key,scroll=true){selectedDate=key;const d=parseISO(key);visibleMonth=new Date(d.getFullYear(),d.getMonth(),1,12);$('recordEditor').hidden=true;editId=null;renderCalendar();renderDayDetail();if(scroll){const target=$('calendarDayPanel');animateSurface(target,0);target.scrollIntoView({behavior:motionEnabled()?'smooth':'auto',block:'start'});}else{animateSurface($('detailLessons'));}}
function renderCalendar(){} /* месячную сетку рисует kg-app.js (renderCal) */
function dayLessons(key){const d=parseISO(key),w=dateWeek(key),dow=(d.getDay()+6)%7;return w>=1&&w<=SEM.weeks?slots(w,dow):[];}
function renderDayDetail(){
 const dt=parseISO(selectedDate),w=dateWeek(selectedDate),dayName=['Воскресенье',...DAYS][dt.getDay()===0?0:dt.getDay()];
 $('detailDate').textContent=dayName+', '+prettyDate(selectedDate);
 $('detailSubtitle').textContent=(w>=1&&w<=SEM.weeks?'Учебная неделя '+w+' · ':'')+(group==='all'?'Все подгруппы':group+'-я подгруппа');
 const sessions=dayLessons(selectedDate),daynotes=visibleNotes(selectedDate);
 let lessons='';
 for(const s of sessions){const e=s[0],subjects=[...new Set(s.map(v=>subjTitle(v.subject)))];const subnotes=daynotes.filter(n=>subjects.includes(n.subject));
  lessons+='<div class="day-lesson"><div><div class="lesson-title">'+esc(e.start+'–'+e.end+' · '+subjects.join(', '))+'</div>';
  if(e.changeFlag)lessons+='<div class="lesson-notes changed">'+esc(({cancel:'Отменено','moved-away':'Перенесено на другую дату','moved-in':'Перенесено сюда',change:'Изменено',move:'Перенос'}[e.changeFlag]||'Изменено'))+'</div>';
  lessons+='<div class="lesson-meta">'+(e.lessonType==='cycle'?'Цикл · период (точные дни уточняются)':e.lecture?'Лекция':'Практика')+' · '+s.map(x=>esc((x.subgroup?x.subgroup+' п/гр · ':'')+(x.shortLocation||x.location))).join(' / ')+'</div>';
  if(e.lessonType==='cycle')lessons+='<div class="cycle-calendar-note">Период: '+esc(e.cycleRange||'')+' · точные дни занятий не указаны в исходном файле.</div>';
  for(const it of s){const p=placeInfo(it);lessons+='<div class="day-lesson-person">'+(it.subgroup?esc(it.subgroup)+'-я подгруппа · ':'')+(it.teacher?esc(it.teacher)+(staffInfo(it)?' · '+esc(staffInfo(it)):''):'Преподаватель не указан')+'</div>';
   if(p)lessons+='<div class="day-lesson-place">📍 '+esc(p.address)+' · <a href="'+esc(mapLink(p.address))+'" target="_blank" rel="noopener noreferrer">На карте</a></div>';}

  if(subnotes.some(n=>n.type==='module'))lessons+='<div class="lesson-notes">🚩 Модуль / зачёт</div>';
  if(subnotes.some(n=>n.type==='homework'))lessons+='<div class="lesson-meta">📘 Есть домашнее задание</div>';
  lessons+='</div><button class="small-btn" type="button" data-add-subject="'+esc(subjects[0])+'" aria-label="Добавить запись для предмета">＋</button></div>';
 }
 $('detailLessons').innerHTML=lessons||'<div class="inline-empty">По исходному расписанию занятий на этот день нет. Записи о ДЗ и зачётах всё равно можно добавить.</div>';
 const sorted=daynotes.sort((a,b)=>(a.type==='module'?-1:1)-(b.type==='module'?-1:1)||a.subject.localeCompare(b.subject));
 let cards='';for(const n of sorted){
  const isModule=n.type==='module';
  cards+='<div class="entry '+n.type+'"><div class="entry-top"><div><div class="entry-title">'+(isModule?'🚩 МОДУЛЬ / ЗАЧЁТ: ':'📘 ДЗ: ')+'<span translate="no">'+esc(n.title)+'</span></div><div class="entry-sub"><span translate="no">'+esc(n.subject)+'</span>'+(n.subgroup!=='all'?' · '+n.subgroup+'-я подгруппа':' · вся группа')+(typeof cloudShowRecordSource==='function'?cloudShowRecordSource(n):'')+'</div></div>'+noteControls(n)+'</div>';
  if(n.details)cards+='<div class="entry-desc" translate="no">'+esc(n.details)+'</div>';
  if(isModule&&n.resources)cards+=renderResources(n.resources);
  if(isModule)cards+='<button type="button" class="ics-button" data-ics="'+esc(n.id)+'">＋ В календарь телефона (.ics)</button>';
  cards+='</div>';
 }
 $('detailEntries').innerHTML=cards||'<div class="inline-empty">Пока нет записей о модулях или домашних заданиях. Добавьте первую запись для этой даты.</div>';
 renderDayChanges();
}
/* «Изменить» — правка напрямую или заявка старосте; «×» — только староста/админ (или своя неподтверждённая) */
function noteControls(n){
 const mode=typeof cloudNoteEditMode==='function'?cloudNoteEditMode(n):'direct';
 const del=typeof cloudCanDeleteNote!=='function'||cloudCanDeleteNote(n);
 if(!mode&&!del)return '';
 return '<div class="entry-controls">'+(mode?'<button class="small-btn" type="button" data-edit="'+esc(n.id)+'">'+(mode==='request'?'Предложить правку':'Изменить')+'</button>':'')+(del?'<button class="small-btn" type="button" data-delete="'+esc(n.id)+'" aria-label="Удалить">×</button>':'')+'</div>';
}
function editorSubjects(){
 const subjs=new Set(dayLessons(selectedDate).flat().map(e=>subjTitle(e.subject)));
 // Existing notes can reference a course that is not on the day's schedule.
 visibleNotes(selectedDate).forEach(n=>subjs.add(n.subject));
 const el=$('editSubject');el.innerHTML=[...subjs].sort((a,b)=>a.localeCompare(b,'ru')).map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('')+'<option value="__other__">Другой предмет…</option>';
}
function updateCustomSubject(){ $('customSubjectWrap').hidden=$('editSubject').value!=='__other__'; }
function toggleResourcesField(){ $('resourcesField').hidden=$('editType').value!=='module'; }
function openEditor(type='homework',subject=null,id=null){
 editId=id;
 editorSubjects();
 const record=id?notes.find(n=>n.id===id):null;
 $('editType').value=record?record.type:type;
 const selected=record?record.subject:subject;
 if(selected&&[...$('editSubject').options].some(o=>o.value===selected))$('editSubject').value=selected;else $('editSubject').value='__other__';
 $('editCustomSubject').value=selected||'';
 updateCustomSubject();
 $('editGroup').replaceChildren(...subgroupIds().map(v=>new Option(v==='all'?'Вся группа':v+'-я подгруппа',v)));
 $('editGroup').value=record?record.subgroup:(group==='all'?'all':group);
 $('editTitle').value=record?record.title:'';
 $('editDetails').value=record?record.details:'';
 $('editResources').value=record?record.resources||'':'';
 toggleResourcesField();
 $('editorHeading').textContent=record?(record._remote&&typeof cloudNoteEditMode==='function'&&cloudNoteEditMode(record)==='request'?'Предложить правку':'Редактировать запись'):'Новая запись · '+(type==='module'?'модуль / зачёт':'домашнее задание');
 if(record?._remote && typeof cloudNoteEditMode==='function' && !cloudNoteEditMode(record)){toast('Нет прав для изменения этой записи');return;}
 /* если уже есть своя заявка на правку — открываем её значения */
 const myEdit=record?._remote&&typeof cloudMyEdit==='function'?cloudMyEdit(record):null;
 if(myEdit){$('editType').value=myEdit.type;$('editGroup').value=myEdit.subgroup;$('editTitle').value=myEdit.title;$('editDetails').value=myEdit.details;$('editResources').value=myEdit.resources||'';toggleResourcesField();}
 if(typeof cloudPrepareNoteEditor==='function')cloudPrepareNoteEditor(record);
 $('recordEditor').hidden=false;
 $('recordEditor').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function saveEditor(event){
 event.preventDefault();
 const subject=($('editSubject').value==='__other__'?$('editCustomSubject').value:$('editSubject').value).trim();
 const title=$('editTitle').value.trim();
 if(!subject){toast('Укажите предмет');$('editCustomSubject').focus();return;}
 if(!title){toast('Укажите тему или название');$('editTitle').focus();return;}
 let prev=editId?notes.find(n=>n.id===editId):null;
 const record={id:prev?prev.id:'n-'+Date.now()+'-'+Math.random().toString(36).slice(2,9),date:selectedDate,type:$('editType').value,subject,subgroup:$('editGroup').value,title,details:$('editDetails').value.trim(),resources:$('editType').value==='module'?$('editResources').value.trim():''};
 if(typeof cloudShouldSaveNote==='function' && cloudShouldSaveNote(prev)){return cloudSaveNote(record,prev);}
 if(prev?._remote){toast('Нет прав для изменения общей записи');return;}
 if(prev)notes=notes.map(n=>n.id===editId?record:n);else notes.push(record);
 persistNotes();$('recordEditor').hidden=true;editId=null;
 renderDayDetail();renderCalendar();render();toast('Запись сохранена');
}
function deleteEntry(id){const n=notes.find(x=>x.id===id);if(!n)return;if(n._remote && typeof cloudDeleteNote==='function')return cloudDeleteNote(n);if(!kgConfirm('Удалить запись «'+n.title+'»?'))return;notes=notes.filter(x=>x.id!==id);persistNotes();renderDayDetail();renderCalendar();render();toast('Запись удалена');}
function exportRecords(){const payload={format:'kgmu-v8-group-records',version:2,group:selectedStudyGroup,exportedAt:new Date().toISOString(),records:notes,amendments};
 downloadText('kgmu_'+selectedStudyGroup+'_zapisi_'+kazanTodayKey()+'.json',JSON.stringify(payload,null,2),'application/json;charset=utf-8');toast('Файл группы '+selectedStudyGroup+' создан');}
async function importRecords(file){if(!file)return;try{
 const txt=await file.text();if(txt.length>2500000)throw Error('Слишком большой файл');const data=JSON.parse(txt);
 const legacy=data?.format==='kgmu1307-schedule-notes'&&selectedStudyGroup==='1307';
 const modern=data?.format==='kgmu-v8-group-records'&&data.group===selectedStudyGroup;
 if(!legacy&&!modern)throw Error('Файл относится к другой группе или версии');
 if(!Array.isArray(data.records)||data.records.length>4000||!data.records.every(validNote))throw Error('Ошибка формата записей');
 const incomingChanges=modern&&Array.isArray(data.amendments)?data.amendments:[];
 if(incomingChanges.length>2000||!incomingChanges.every(validAmendment))throw Error('Ошибка формата изменений');
 if(!kgConfirm('Загрузить '+data.records.length+' записей для '+selectedStudyGroup+'? Совпадающие записи обновятся.'))return;
 const merged=new Map(notes.map(n=>[n.id,n]));for(const n of data.records.map(sanitizeNote))merged.set(n.id,n);
 notes=[...merged.values()];const mergedAm=new Map(amendments.map(x=>[x.id,x]));for(const a of incomingChanges.map(sanitizeAmendment))mergedAm.set(a.id,a);amendments=[...mergedAm.values()];
 persistNotes();persistAmendments();renderCalendar();renderDayDetail();render();toast('Записи для группы '+selectedStudyGroup+' загружены');
 }catch(err){toast('Ошибка загрузки: '+err.message);}finally{$('importFile').value='';}}
function downloadText(name,text,type){const blob=new Blob([text],{type});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}

/* Homepage — reads the same notes and timetable data as calendar/week views. */
function minutesFromTime(s){const a=s.split(':').map(Number);return a[0]*60+a[1];}
function formatNoteGroup(n){return n.subgroup==='all'?'Вся группа':n.subgroup+'-я подгруппа';}

function renderToday(){}

function setGroup(nextGroup){
 if(!subgroupIds().includes(nextGroup))return;
 group=nextGroup;userPreferences.group=nextGroup;userPreferences.subgroups[selectedStudyGroup]=nextGroup;savePreferences();render();renderSettings();
 if(activeView==='search')renderSearch();
}
function renderSettings(){applyTheme();}
window.kgSetTheme=function(t){if(!['system','light','dark'].includes(t))return;userPreferences.theme=t;savePreferences();applyTheme();};
function renderSearch(){}
function initializeCalendar(){
 $('addChange').addEventListener('click',()=>openChangeEditor());
 $('cancelChange').addEventListener('click',()=>{$('changeEditor').hidden=true;});
 $('changeEditor').addEventListener('submit',saveChangeEditor);
 $('changeKind').addEventListener('change',toggleChangeFields);
 $('detailOverrides').addEventListener('click',e=>{const b=e.target.closest('[data-delete-change]');if(b)deleteChange(b.dataset.deleteChange);});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ics]');if(b){e.preventDefault();e.stopPropagation();exportICS(b.dataset.ics);}});
 $('detailLessons').addEventListener('click',e=>{const b=e.target.closest('[data-add-subject]');if(b)openEditor('homework',b.dataset.addSubject);});
 $('addModule').addEventListener('click',()=>openEditor('module'));
 $('addHomework').addEventListener('click',()=>openEditor('homework'));
 $('editSubject').addEventListener('change',updateCustomSubject);
 $('editType').addEventListener('change',toggleResourcesField);
 $('cancelEdit').addEventListener('click',()=>{$('recordEditor').hidden=true;editId=null;});
 $('recordEditor').addEventListener('submit',saveEditor);
 $('detailEntries').addEventListener('click',e=>{const d=e.target.closest('[data-delete]'),ed=e.target.closest('[data-edit]');if(d)deleteEntry(d.dataset.delete);else if(ed)openEditor('homework',null,ed.dataset.edit);});
 $('exportData').addEventListener('click',exportRecords);
 $('importData').addEventListener('click',()=>$('importFile').click());
 $('importFile').addEventListener('change',e=>importRecords(e.target.files[0]));
 // Open calendar if explicitly requested via URL, while preserving week navigation.
 if(params.get('view')==='calendar')setView('calendar');
 renderSettings();
}

/* V8: multi-group shell, calendar exports, per-day corrections. */
const PROGRAM_CONFIG=window.KGMU_PROGRAMS||{"lechebnoe":{"label":"Лечебное дело","courses":{"1":{"1":["1101","1102","1103","1104","1105","1106"],"2":["1107","1108","1109","1110и"]},"2":{"1":["1201","1202","1203","1204","1205","1206"],"2":["1207","1208","1209","1210","1211и","1212и"]},"3":{"1":["1301","1302","1303","1304","1305","1306"],"2":["1307","1308","1309","1310и","1311и"]}}},"pediatriya":{"label":"Педиатрия","courses":{"1":{"1":["2101","2102","2103","2104"],"2":["2105","2106","2107"]},"2":{"1":["2201","2202","2203","2204","2205"],"2":["2206","2207","2208и","2209и"]},"3":{"1":["2301","2302","2303","2304"],"2":["2305","2306","2307","2308и"]}}},"stomatologiya":{"label":"Стоматология","courses":{"1":{"1":["4101","4102","4103","4104"],"2":["4105","4106","4107и"]},"2":{"1":["4201","4202","4203","4204"],"2":["4205","4206","4207и","4208и"]},"3":{"1":["4301","4302","4303","4304","4305","4306"],"2":["4307","4308","4309","4310","4311","4312и"]}}}};
const GROUP_INFO=Object.assign({"1101":{"program":"lechebnoe","course":"1","stream":"1","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1102":{"program":"lechebnoe","course":"1","stream":"1","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1104":{"program":"lechebnoe","course":"1","stream":"1","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1105":{"program":"lechebnoe","course":"1","stream":"1","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1106":{"program":"lechebnoe","course":"1","stream":"1","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1107":{"program":"lechebnoe","course":"1","stream":"2","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1108":{"program":"lechebnoe","course":"1","stream":"2","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1109":{"program":"lechebnoe","course":"1","stream":"2","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1110и":{"program":"lechebnoe","course":"1","stream":"2","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false},"1201":{"program":"lechebnoe","course":"2","stream":"1","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1202":{"program":"lechebnoe","course":"2","stream":"1","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1204":{"program":"lechebnoe","course":"2","stream":"1","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1205":{"program":"lechebnoe","course":"2","stream":"1","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1206":{"program":"lechebnoe","course":"2","stream":"1","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1207":{"program":"lechebnoe","course":"2","stream":"2","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1208":{"program":"lechebnoe","course":"2","stream":"2","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1209":{"program":"lechebnoe","course":"2","stream":"2","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1210":{"program":"lechebnoe","course":"2","stream":"2","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1211и":{"program":"lechebnoe","course":"2","stream":"2","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1212и":{"program":"lechebnoe","course":"2","stream":"2","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false},"1301":{"program":"lechebnoe","course":"3","stream":"1","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1302":{"program":"lechebnoe","course":"3","stream":"1","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1303":{"program":"lechebnoe","course":"3","stream":"1","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false,"development":true},"1304":{"program":"lechebnoe","course":"3","stream":"1","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1305":{"program":"lechebnoe","course":"3","stream":"1","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1306":{"program":"lechebnoe","course":"3","stream":"1","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1307":{"program":"lechebnoe","course":"3","stream":"2","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1308":{"program":"lechebnoe","course":"3","stream":"2","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1309":{"program":"lechebnoe","course":"3","stream":"2","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1310и":{"program":"lechebnoe","course":"3","stream":"2","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"1311и":{"program":"lechebnoe","course":"3","stream":"2","source":"o_26-27_lech_3.xlsx","signed":"2026-08-20","hasCycles":false},"2101":{"program":"pediatriya","course":"1","stream":"1","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2102":{"program":"pediatriya","course":"1","stream":"1","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2103":{"program":"pediatriya","course":"1","stream":"1","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2104":{"program":"pediatriya","course":"1","stream":"1","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2105":{"program":"pediatriya","course":"1","stream":"2","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2106":{"program":"pediatriya","course":"1","stream":"2","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2107":{"program":"pediatriya","course":"1","stream":"2","source":"o_26-27_ped_1.xlsx","signed":"2026-08-20","hasCycles":false},"2201":{"program":"pediatriya","course":"2","stream":"1","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2202":{"program":"pediatriya","course":"2","stream":"1","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2203":{"program":"pediatriya","course":"2","stream":"1","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2204":{"program":"pediatriya","course":"2","stream":"1","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2205":{"program":"pediatriya","course":"2","stream":"1","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2206":{"program":"pediatriya","course":"2","stream":"2","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2207":{"program":"pediatriya","course":"2","stream":"2","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2208и":{"program":"pediatriya","course":"2","stream":"2","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2209и":{"program":"pediatriya","course":"2","stream":"2","source":"o_26-27_ped_2.xlsx","signed":"2026-08-20","hasCycles":false},"2301":{"program":"pediatriya","course":"3","stream":"1","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2302":{"program":"pediatriya","course":"3","stream":"1","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2303":{"program":"pediatriya","course":"3","stream":"1","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2304":{"program":"pediatriya","course":"3","stream":"1","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2305":{"program":"pediatriya","course":"3","stream":"2","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2306":{"program":"pediatriya","course":"3","stream":"2","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2307":{"program":"pediatriya","course":"3","stream":"2","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"2308и":{"program":"pediatriya","course":"3","stream":"2","source":"o_26-27_ped_3.xlsx","signed":"2026-08-20","hasCycles":false},"4101":{"program":"stomatologiya","course":"1","stream":"1","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4102":{"program":"stomatologiya","course":"1","stream":"1","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4103":{"program":"stomatologiya","course":"1","stream":"1","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4104":{"program":"stomatologiya","course":"1","stream":"1","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4105":{"program":"stomatologiya","course":"1","stream":"2","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4106":{"program":"stomatologiya","course":"1","stream":"2","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4107и":{"program":"stomatologiya","course":"1","stream":"2","source":"o_26-27_stom_1.xlsx","signed":"2026-08-20","hasCycles":false},"4201":{"program":"stomatologiya","course":"2","stream":"1","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4202":{"program":"stomatologiya","course":"2","stream":"1","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4203":{"program":"stomatologiya","course":"2","stream":"1","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4204":{"program":"stomatologiya","course":"2","stream":"1","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4205":{"program":"stomatologiya","course":"2","stream":"2","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4206":{"program":"stomatologiya","course":"2","stream":"2","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4207и":{"program":"stomatologiya","course":"2","stream":"2","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4208и":{"program":"stomatologiya","course":"2","stream":"2","source":"o_26-27_stom_2.xlsx","signed":"2026-08-20","hasCycles":false},"4301":{"program":"stomatologiya","course":"3","stream":"1","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4302":{"program":"stomatologiya","course":"3","stream":"1","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4303":{"program":"stomatologiya","course":"3","stream":"1","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4304":{"program":"stomatologiya","course":"3","stream":"1","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4305":{"program":"stomatologiya","course":"3","stream":"1","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4306":{"program":"stomatologiya","course":"3","stream":"1","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4307":{"program":"stomatologiya","course":"3","stream":"2","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4308":{"program":"stomatologiya","course":"3","stream":"2","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4309":{"program":"stomatologiya","course":"3","stream":"2","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4310":{"program":"stomatologiya","course":"3","stream":"2","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4311":{"program":"stomatologiya","course":"3","stream":"2","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"4312и":{"program":"stomatologiya","course":"3","stream":"2","source":"o_26-27_stom_3-5_lekc.xlsx","signed":"2026-08-20","hasCycles":true},"1103":{"program":"lechebnoe","course":"1","stream":"1","source":"o_26-27_lech_1.xlsx","signed":"2026-08-20","hasCycles":false,"development":true},"1203":{"program":"lechebnoe","course":"2","stream":"1","source":"o_26-27_lech_2.xlsx","signed":"2026-08-20","hasCycles":false,"development":true}},window.KGMU_GROUP_INFO||{});
const DEV_GROUPS=new Set(window.KGMU_DEV_GROUPS||[]); /* группы без занятий — из schedule-data.js (раньше список был вписан вручную) */
function isDevGroup(id){return DEV_GROUPS.has(String(id||''));}
function studyProgram(g){return GROUP_INFO[String(g)]?.program||'lechebnoe';}
function studyCourse(g){return GROUP_INFO[String(g)]?.course||'3';}
function studyStream(g){return GROUP_INFO[String(g)]?.stream||'1';}
function applyConstructionMode(){
 const dev=isDevGroup(selectedStudyGroup);
 document.body.dataset.devGroup=dev?'1':'0';
 return dev;
}
/* экран выбора группы — в kg-app.js (showGroupPage подменяет эту функцию) */
function showGroupChooser(){document.title='KSMU Community — выбор группы';}
function hideGroupChooser(){if(selectedStudyGroup)document.title='Расписание '+selectedStudyGroup+' — КГМУ';}
function activateStudyGroup(id){
 if(!GROUP_IDS.includes(id))return;
 /* расписание группы ещё не загружено — загрузить и повторить */
 if(window.kgLoadGroup&&!(window.KGMU_LOADED||{})[id]){window.kgPendingGroup=id;kgLoadGroup(id).then(()=>{if(window.kgPendingGroup===id)activateStudyGroup(id);},()=>{if(window.kgPendingGroup===id)toast('Не удалось загрузить расписание группы '+id+' — проверьте интернет');});return;}
 window.kgPendingGroup=id;selectedStudyGroup=id;EVENT_DATA=ALL_SCHEDULES[id];
 try{localStorage.setItem(GROUP_STORAGE_KEY,id);}catch(e){}
 loadGroupData(id);
 group=userPreferences.subgroups[id]||'all';if(!subgroupIds().includes(group))group='all';userPreferences.group=group;savePreferences();

 applyConstructionMode();
 selectedDate=kazanTodayKey();visibleMonth=new Date(parseISO(selectedDate).getFullYear(),parseISO(selectedDate).getMonth(),1,12);
 week=weekFromToday();todayOffset=0;
 hideGroupChooser();setView('today');render();renderSettings();
 if(typeof cloudGroupChanged==='function')cloudGroupChanged();
}
function selectStudyGroup(id){activateStudyGroup(id);window.scrollTo(0,0);}
function renderDayChanges(){
 const all=amendments.filter(a=>a.date===selectedDate||a.targetDate===selectedDate);
 $('detailOverrides').innerHTML=all.length?all.map(a=>{
  const e=amendmentSource(a);
  const caption=e?subjTitle(e.subject)+' · '+e.start:'Занятие из предыдущей версии';
  const type={cancel:'ОТМЕНА',move:'ПЕРЕНОС',change:'ИЗМЕНЕНИЕ'}[a.kind]||'ИЗМЕНЕНИЕ';
  return '<div class="change-entry"><div class="change-entry-head"><span class="change-badge '+esc(a.kind)+'">'+esc(type)+'</span><b>'+esc(caption)+'</b><button type="button" class="small-btn" data-delete-change="'+esc(a.id)+'" aria-label="Удалить изменение">×</button></div>'+
   '<div class="change-copy">'+(a.targetDate&&a.targetDate!==a.date?'С '+esc(prettyDate(a.date))+' → '+esc(prettyDate(a.targetDate))+' · ':'')+
   (a.newStart?esc(a.newStart)+(a.newEnd?'–'+esc(a.newEnd):'')+' · ':'')+
   (a.newLocation?'Место: '+esc(a.newLocation)+' · ':'')+'<span translate="no">'+esc(a.comment||'')+'</span></div>'+
   '<div class="change-source">Источник: '+esc(a.source)+(typeof cloudShowAmendmentSource==='function'?cloudShowAmendmentSource(a):'')+' · '+(a.verified?'Подтверждено (по данным редактора)':'Предварительно')+'</div></div>';
 }).join(''):'<div class="inline-empty">Изменений занятий на эту дату пока нет.</div>';
}
function openChangeEditor(){
 const d=parseISO(selectedDate),w=dateWeek(selectedDate),dow=(d.getDay()+6)%7;
 if(w<1||w>SEM.weeks){toast('Выберите учебный день внутри семестра');return;}
 const available=baseSlots(w,dow).flat();
 if(!available.length){toast('На выбранную дату в исходном расписании нет занятий');return;}
 $('changeLesson').innerHTML=available.map(e=>'<option value="'+esc(eventId(e))+'">'+esc(e.start+' — '+subjTitle(e.subject)+(e.subgroup?' · '+e.subgroup+'-я подгруппа':''))+'</option>').join('');
 $('changeKind').value='cancel';$('changeNewDate').value=selectedDate;$('changeNewStart').value='';$('changeNewEnd').value='';
 $('changeNewPlace').value='';$('changeNewTeacher').value='';$('changeComment').value='';$('changeSource').value='Не указан';$('changeVerified').checked=false;
 toggleChangeFields();if(typeof cloudPrepareChangeEditor==='function')cloudPrepareChangeEditor();$('changeEditor').hidden=false;$('changeEditor').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function toggleChangeFields(){const kind=$('changeKind').value;$('changeFields').hidden=kind==='cancel';$('changeTargetWrap').hidden=kind!=='move';}
function saveChangeEditor(e){
 e.preventDefault();
 const raw=EVENT_DATA.find(x=>eventId(x)===$('changeLesson').value);
 if(!raw){toast('Не удалось определить занятие');return;}
 const type=$('changeKind').value,target=type==='move'?$('changeNewDate').value:selectedDate;
 if(type==='move'&&(!target||target.length!==10)){toast('Укажите дату переноса');return;}
 if(type==='move'&&(dateWeek(target)<1||dateWeek(target)>SEM.weeks)){toast('В этой версии перенос возможен в пределах '+SEM.weeks+' учебных недель');return;}
 const start=$('changeNewStart').value,end=$('changeNewEnd').value;
 if(type!=='cancel'&&minutesFromTime(end||raw.end)<=minutesFromTime(start||raw.start)){toast('Время окончания должно быть позже начала');return;}
 const prev=amendments.find(a=>a.date===selectedDate&&a.eventId===eventId(raw)&&(!a._remote||(typeof cloudCanEdit==='function'&&cloudCanEdit())));
 const entry=sanitizeAmendment({id:prev?.id||'c-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),eventId:eventId(raw),date:selectedDate,kind:type,targetDate:target,newStart:start,newEnd:end,
  newLocation:$('changeNewPlace').value.trim(),newTeacher:$('changeNewTeacher').value.trim(),comment:$('changeComment').value.trim(),source:$('changeSource').value,verified:$('changeVerified').checked});
 if(typeof cloudShouldSaveAmendment==='function' && cloudShouldSaveAmendment(prev)){return cloudSaveAmendment(entry,prev);}
 if(prev?._remote){toast('Нет прав для изменения общей записи');return;}
 if(prev)amendments=amendments.map(a=>a.id===prev.id?entry:a);else amendments.push(entry);
 persistAmendments();$('changeEditor').hidden=true;renderCalendar();renderDayDetail();render();toast('Изменение занятия сохранено');
}
function deleteChange(id){const a=amendments.find(a=>a.id===id);if(!a)return;if(a._remote && typeof cloudDeleteAmendment==='function')return cloudDeleteAmendment(a);if(!kgConfirm('Удалить это изменение занятия?'))return;amendments=amendments.filter(x=>x.id!==id);persistAmendments();renderCalendar();renderDayDetail();render();toast('Изменение удалено');}
function icsSafe(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[\u0000-\u001f\u007f]/g,'').replace(/,/g,'\\,').replace(/;/g,'\\;');}
function exportICS(id){
 const n=notes.find(n=>n.id===id&&n.type==='module');if(!n)return;
 const day=parseISO(n.date);day.setDate(day.getDate()+1);const start=n.date.replace(/-/g,''),end=dateISO(day).replace(/-/g,'');
 const desc='Группа '+selectedStudyGroup+' · '+formatNoteGroup(n)+'\n'+(n.details||'')+'\n'+(n.resources||'');
 const uid=String(id).replace(/[^a-z0-9-]/gi,'')+'-'+selectedStudyGroup+'@kgmu-group-schedule';
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KGMU Student Schedule//RU','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+icsSafe('Модуль: '+n.subject+' — '+n.title),'DESCRIPTION:'+icsSafe(desc),'END:VEVENT','END:VCALENDAR'];
 /* В Telegram скачать файл нельзя (WebView показывает текст .ics и выгружает сайт) — открываем страницу-помощник во внешнем браузере */
 if(document.documentElement.classList.contains('kg-in-tg')){
  const ev={t:'Модуль: '+n.subject+' — '+n.title,s:start,e:end,d:desc,u:uid};
  const link=new URL('ics.html',location.href);
  link.searchParams.set('lang',document.documentElement.lang);
  link.hash=encodeURIComponent(JSON.stringify(ev));
  const url=link.href;
  try{if(window.TelegramWebviewProxy)window.TelegramWebviewProxy.postEvent('web_app_open_link',JSON.stringify({url}));else if(window.parent!==window)window.parent.postMessage(JSON.stringify({eventType:'web_app_open_link',eventData:{url}}),'*');else window.open(url,'_blank');}catch(_){window.open(url,'_blank');}
  toast('Открываю браузер, чтобы добавить в календарь');return;
 }
 downloadText('modul_'+selectedStudyGroup+'_'+n.date+'.ics',lines.join('\r\n')+'\r\n','text/calendar;charset=utf-8');
 toast('Файл для календаря создан');
}
function renderModules(){}

/* V8.1: неделя жестом, ссылки на предметы, офлайн-индикация, сообщения об ошибках */
function renderNetworkStatus(e){if(e&&e.type==='offline')toast('Нет интернета — показано сохранённое расписание');}
function webUrlForShare(key,subject){
 if(!/^https?:$/.test(location.protocol))return '';
 const u=new URL(location.origin+location.pathname);
 u.searchParams.set('studyGroup',selectedStudyGroup);
 u.searchParams.set('view','calendar');
 u.searchParams.set('date',key);
 if(subject)u.searchParams.set('subject',subject);
 return u.href;
}
async function shareText(text,url){
 if(navigator.share){try{await navigator.share({title:'Расписание КГМУ',text,url:url||undefined});return;}catch(e){if(e.name==='AbortError')return;}}
 const joined=text+(url?'\n'+url:'');
 try{await navigator.clipboard.writeText(joined);toast('Информация скопирована — можно отправить в чат');}
 catch(e){window.prompt('Скопируйте информацию:',joined);}
}
function reportProblem(){
 const selected=selectedStudyGroup||'не выбрана';
 const day=activeView==='calendar'?selectedDate:dateISO((()=>{const d=parseISO(kazanTodayKey());d.setDate(d.getDate()+todayOffset);return d;})());
 $('reportMessage').value='Ошибка в расписании КГМУ\nГруппа: '+selected+'\nДата: '+day+'\nРаздел: '+(activeView==='calendar'?'Календарь':'Главная')+'\nЧто произошло: ';
 if(typeof $('reportDialog').showModal==='function')$('reportDialog').showModal();else $('reportDialog').setAttribute('open','');
}
async function copyReport(){
 const value=$('reportMessage').value;
 try{await navigator.clipboard.writeText(value);toast('Текст обращения скопирован');return true;}
 catch(e){$('reportMessage').focus();$('reportMessage').select();toast('Выделен текст — скопируйте его вручную');return false;}
}
function initV81(){
 window.addEventListener('online',renderNetworkStatus);
 window.addEventListener('offline',renderNetworkStatus);
 document.addEventListener('click',e=>{
  const lesson=e.target.closest('[data-share-date]');
  if(lesson){e.preventDefault();e.stopPropagation();const date=lesson.dataset.shareDate;const subject=lesson.dataset.shareSubject;
   const text='КГМУ · группа '+selectedStudyGroup+'\n'+prettyDate(date)+' · '+lesson.dataset.shareTime+'\n'+subject;
   shareText(text,webUrlForShare(date,subject));return;
  }
  const moduleBtn=e.target.closest('[data-share-module]');
  if(moduleBtn){e.preventDefault();const n=notes.find(x=>x.id===moduleBtn.dataset.shareModule);if(!n)return;
   const text='🚩 МОДУЛЬ / ЗАЧЁТ · КГМУ '+selectedStudyGroup+'\n'+prettyDate(n.date)+'\n'+n.subject+' — '+n.title+'\n'+(n.details||'')+(n.resources?'\nМатериалы: '+n.resources:'');
   shareText(text,webUrlForShare(n.date,n.subject));return;
  }
  if(e.target.closest('[data-report]'))reportProblem();
 });
 $('reportClose').addEventListener('click',()=>$('reportDialog').close());
 $('reportCopy').addEventListener('click',copyReport);
 $('reportTelegram').addEventListener('click',()=>{
  // Открываем синхронно по клику, затем копируем: большинство браузеров блокируют новые вкладки после await.
  window.open('https://t.me/brainfucker01','_blank','noopener');
  copyReport();
 });
 const urlDate=params.get('date');
 if(selectedStudyGroup&&!isDevGroup(selectedStudyGroup)&&/^\d{4}-\d{2}-\d{2}$/.test(urlDate||'')&&dateISO(parseISO(urlDate))===urlDate){
  setView('calendar');selectDate(urlDate,false);
 }
}

initializeCalendar();
if(selectedStudyGroup){activateStudyGroup(selectedStudyGroup);}else{showGroupChooser(true);}
initV81();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&selectedStudyGroup){renderToday();renderCalendar();}});

/* После публикации расписание можно менять только в schedule.json.
   Офлайн HTML без этого файла продолжает работать по встроенным данным. */
/* С 9.8 расписание приходит по группам (data/g/<группа>.js, версия в KGMU_GROUP_V) — полный schedule.json (8 МБ)
   сайт больше не скачивает; его читают бот и экспорт. */

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function (err) { console.warn('Офлайн-кэш не активирован:', err); });
  });
}
