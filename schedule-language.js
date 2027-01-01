/* словарь предметов для английского интерфейса (449 КБ) — только в режиме en; при переключении его догружает kg-language.js */
window.KG_SCHEDULE_EN_SRC='./kg-schedule-en.js?v=149';
(function(){var l=null;try{l=new URLSearchParams(location.search).get('lang');if(l!=='ru'&&l!=='en')l=localStorage.getItem('kg-interface-language');}catch(e){}
if(l==='en')document.write('<script src="'+window.KG_SCHEDULE_EN_SRC+'"><\/script>');})();
