(() => {
  const r = window.KsmuRating;
  const source = 'https://kazangmu.ru/sveden/files/air/O_tekuschem_kontrole_uspevaemosti_i_promeghutochnoi_attestacii_obuchayuschixsya.pdf';
  const state = { modulesMode:'mean', classesMode:'mean', attendanceMode:'visits',
    modules:'', classes:'', modulesList:[''], classesList:[''], total:'', attended:'', made:'', hours:'', present:'', worked:'', points:'', target:'90', forecast:'85' };
  const english = () => document.documentElement.lang === 'en';
  const l = (ru,en) => english() ? en : ru;
  const fmt = (n, rating = false) => new Intl.NumberFormat(english() ? 'en-GB' : 'ru-RU', rating
    ? {minimumFractionDigits:r.config.displayDecimals,maximumFractionDigits:r.config.displayDecimals}
    : {maximumFractionDigits:3}).format(rating ? r.display(n) : n);
  const attrs = s => s.replace(/[&"<>]/g, ch => ({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[ch]));
  const labelAverage = () => l('Средний балл','Average score');
  const field = (key,label,placeholder,mode = 'decimal',visible = true) =>
    '<label class="kr-field"><span class="' + (visible ? '' : 'kg-sr') + '">' + label +
    '</span><input class="cx-in" data-score="' + key + '" inputmode="' + mode + '" value="' + attrs(state[key]) +
    '" placeholder="' + placeholder + '"></label>';
  function group(key,label,options) {
    return '<div class="kr-switch cx-sg" role="group" aria-label="' + label + '">' + options.map(([value,text]) =>
      '<button type="button" data-mode="' + key + '" data-choice="' + value + '" aria-pressed="' +
      (state[key] === value) + '">' + text + '</button>').join('') + '</div>';
  }
  function listFields(key) {
    const item = key === 'modules' ? l('Модуль','Module') : l('Оценка','Grade');
    return state[key+'List'].map((value,i) => '<div class="kr-entry"><label><span class="kg-sr">' + item + ' ' + (i+1) +
      '</span><input class="cx-in" inputmode="decimal" data-list="' + key + '" data-row="' + i + '" value="' + attrs(value) +
      '" placeholder="' + item + ' ' + (i+1) + '"></label><button type="button" data-remove="' + key +
      '" data-row="' + i + '" aria-label="' + l('Удалить: ','Remove: ') + item + ' ' + (i+1) + '">×</button></div>').join('');
  }
  function gradeBlock(key,n,title,max,listLabel,addLabel,example) {
    return '<section class="kr-block gl" aria-labelledby="kr-' + key + '"><div class="kr-heading"><h2 id="kr-' + key + '">' +
      n + '. ' + title + '</h2><span>' + l('из ','out of ') + max + '</span></div>' +
      group(key+'Mode',title,[['mean',labelAverage()],['list',listLabel]]) +
      '<div data-panel="' + key + ':mean">' + field(key,title,example,'decimal',false) + '</div>' +
      '<div data-panel="' + key + ':list"><div class="kr-entries" data-entries="' + key + '">' + listFields(key) +
      '</div><div class="kr-inline"><button class="kr-add cx-btn g" type="button" data-add="' + key + '">+ ' + addLabel +
      '</button><span>' + labelAverage() + ' <strong data-average="' + key + '">—</strong></span></div>' +
      (key === 'modules' ? '<p class="kr-hint">' + l('Простое среднее — прогноз. Кафедра может учитывать итоговый тест или применять другие веса.',
        'The arithmetic mean is an estimate. Your department may include a final test or use different weights.') + '</p>' : '') + '</div></section>';
  }
  let expanded = true;
  function shell() {
    return '<div class="kr" id="kgRating" data-own-locale><button type="button" class="kr-help" aria-haspopup="dialog"><svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>' + l('Как считать?', 'How it works') + '</button>' +
      '<section class="gl kr-grades"><button type="button" class="kr-toggle" aria-controls="kr-fields" aria-expanded="' + expanded + '"><span>'+l('1–2. Оценки','1–2. Grades')+'</span><span id="kr-avgs"></span></button><div id="kr-fields"' + (expanded?'':' inert') + '><div>' +
      gradeBlock('modules',1,l('Оценки за модули','Module scores'),100,l('По модулям','By module'),l('Добавить модуль','Add module'),'85') +
      gradeBlock('classes',2,l('Оценки за занятия','Class grades'),10,l('Все оценки','All grades'),l('Добавить оценку','Add grade'),l('7,5','7.5')) +
      '</div></div></section><section id="kr-attendance-card" class="kr-block gl" aria-labelledby="kr-attendance"><div class="kr-heading"><h2 id="kr-attendance">3. ' +
      l('Посещаемость','Attendance') + '</h2><span>' + l('до 10 баллов','up to 10 points') + '</span></div>' +

      group('attendanceMode',l('Посещаемость','Attendance'),[['visits',l('По занятиям','Classes')],['hours',l('По часам','Hours')],['points',l('Готовые баллы','Awarded points')]]) +
      '<div data-panel="attendance:visits"><p class="kr-tip">'+l('Для занятий одинаковой длительности.','Use for classes of equal length.')+'</p><div class="kr-triplet">'+
      field('total',l('Всего','Total'),'20','numeric') + field('attended',l('Посещено','Attended'),'16','numeric') + field('made',l('Отработано','Made up'),'0','numeric')+'</div></div>'+
      '<div data-panel="attendance:hours"><p class="kr-tip">'+l('Один академический час длится 45 минут. Если отработали все 4 часа занятия, укажите 4.','Use 45-minute academic hours. For a missed four-hour class made up in full, enter 4.')+'</p><div class="kr-triplet">'+
      field('hours',l('Всего, ч','Total, h'),'40','numeric') + field('present',l('Посещено, ч','Attended, h'),'32','numeric') + field('worked',l('Отработано, ч','Made up, h'),'0','numeric')+'</div></div>'+
      '<div data-panel="attendance:points"><p class="kr-tip">'+l('Введите баллы из 1С. Отработки повторно не учитываются.','Enter the points from 1C. No extra credit is applied.')+'</p>'+
      field('points',l('Баллы за посещаемость, от 0 до 10','Attendance points, 0 to 10'),'8,5')+'</div>'+
      '<div id="kr-issue" role="alert" hidden></div><div class="kr-summary" aria-live="polite"><div class="kr-line"><strong id="kr-percent"></strong><strong id="kr-score"></strong></div>'+
      '<div class="kr-bar" aria-hidden="true"><i></i><b></b></div><div id="kr-effect"></div></div>'+
      '<div id="kr-notice"><p class="kr-tip">'+l('Отработанные пропуски укажите отдельно от посещённых занятий.','Exclude make-up classes from the attended count.')+'</p>'+
      '<p class="kr-assume">'+l('В прогнозе отработка учитывается наполовину. В положении КГМУ коэффициент 0,5 не указан.','This estimate counts each make-up at half credit. The reviewed regulations do not specify this factor.')+'</p></div></section>'+
      '<section class="kr-block gl" aria-labelledby="kr-target"><div class="kr-heading"><h2 id="kr-target">4. ' +
      l('Желаемый рейтинг','Target rating') + '</h2></div><div class="kr-target">' +
      [70,80,90].map(n => '<button type="button" data-target="' + n + '">' + n + '+</button>').join('') +
      field('target',l('Желаемый рейтинг, от 0 до 100','Target rating, 0 to 100'),'90','decimal',false) + '</div></section>' +
      '<section class="kr-result gl" aria-live="polite" aria-atomic="true" id="krResult"></section>' +
      '<section class="kr-block kr-forecast gl" aria-labelledby="kr-forecast"><div class="kr-heading"><label id="kr-forecast" for="krRange">' +
      l('А если я получу на экзамене…','What if I score…') + '</label><strong id="krExam"></strong></div>' +
      '<input id="krRange" data-score="forecast" type="range" min="0" max="100" step="1" value="' + state.forecast + '">' +
      '<div class="kr-inline"><span>' + l('Итоговый рейтинг','Final rating') + '</span><strong id="krForecast"></strong></div></section>' +
      '<p class="kr-source">' + l('Расчёт основан на балльно-рейтинговой системе КГМУ и носит информационный характер. Фактические результаты могут отличаться в зависимости от методики кафедры.',
      'This estimate uses the KSMU points and rating system. Actual results may differ depending on your department’s method.') +
      ' <a data-ext href="' + source + '" target="_blank" rel="noopener">' + l('Положение КГМУ','KSMU regulations') + '</a></p></div>';
  }
  let last = null;
  /* картинка «Поделиться» с результатом — общий рисовальщик из kg-app.js */
  function shareResult() {
    if (!last || !window.kgShareCard) return;
    const no = last.required === Infinity;
    const items = [{ t:'big', value: no ? fmt(last.max,true) : String(last.required), unit:'/ 100', c: no ? '#9A7A3E' : '#8C2B33',
      caption: no ? l('Максимальный итоговый рейтинг при экзамене на 100','Maximum final rating with an exam score of 100')
        : l('баллов на экзамене, чтобы получить итоговый рейтинг ','exam points to reach a final rating of ') + fmt(last.target) }];
    items.push({ t:'text', c:'#6E7C9A', text: l('Баллы за семестр: ','Semester points: ') + fmt(last.base,true) +
      (no ? '' : '\n' + l('Максимальный итоговый рейтинг: ','Maximum final rating: ') + fmt(last.max,true)) });
    if (last.makeup) items.push({ t:'note', text: last.hoursMode
      ? l('В прогнозе каждый отработанный час учтён как 0,5 часа. Уточните порядок зачёта на кафедре.',
          'Each made-up hour counts as half an hour in this estimate. Check with your department.')
      : l('В прогнозе каждое отработанное занятие учтено как 0,5 занятия. Уточните порядок зачёта на кафедре.',
          'Each make-up class counts as half a class in this estimate. Check with your department.') });
    items.push({ t:'note', text: l('Расчёт по балльно-рейтинговой системе КГМУ, носит информационный характер.','Based on the KSMU points and rating system; for information only.') });
    window.kgShareCard({ file:'reyting', alt: l('Результат калькулятора рейтинга','Rating calculator result'),
      kicker: l('Калькулятор рейтинга','Rating calculator'), title: no ? l('Цель недостижима','Target unreachable') : l('Сколько нужно на экзамене','Required exam score'),
      sub: l('Цель — итоговый рейтинг ','Target final rating: ') + fmt(last.target), items });
  }
  function calculate(root) {
    const q = s => root.querySelector(s);
    root.querySelectorAll('[data-panel]').forEach(panel => {
      const [key, mode] = panel.dataset.panel.split(':');
      panel.hidden = state[key+'Mode'] !== mode;
    });
    root.querySelectorAll('[data-mode]').forEach(button => {
      button.setAttribute('aria-pressed', String(state[button.dataset.mode] === button.dataset.choice));
    });
    root.querySelectorAll('.kr-switch').forEach(group => {
      group.style.setProperty('--choice', Array.from(group.children).findIndex(b => b.getAttribute('aria-pressed') === 'true'));
    });
    const target = r.parse(state.target);
    root.querySelectorAll('[data-target]').forEach(button => button.setAttribute('aria-pressed',String(+button.dataset.target === target)));
    root.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
    let error = '';
    const check = (input, value, valid, message) => {
      if (value !== null && !valid) {
        input.setAttribute('aria-invalid','true');
        error ||= message;
      }
      return valid ? value : null;
    };
    function grade(key,max,message) {
      const scores = state[key+'List'].map(r.parse);
      const mean = r.average(scores,max);
      q('[data-average="' + key + '"]').textContent = mean === null ? '—' : fmt(mean);
      if (state[key+'Mode'] === 'list') {
        scores.forEach((score,i) => check(q('[data-list="' + key + '"][data-row="' + i + '"]'),score,r.valid(score,max),message));
        return mean;
      }
      const score = r.parse(state[key]);
      return check(q('[data-score="' + key + '"]'),score,r.valid(score,max),message);
    }
    const modules = grade('modules',100,l('Оценки за модули должны быть от 0 до 100.','Module scores must be between 0 and 100.'));
    const classes = grade('classes',10,l('Оценки за занятия должны быть от 0 до 10.','Class grades must be between 0 and 10.'));

    q('#kr-avgs').textContent=l('Модули ','Modules ')+ (modules===null?'—':fmt(modules))+l(' · Занятия ',' · Classes ')+(classes===null?'—':fmt(classes));
    const direct=state.attendanceMode==='points', hoursMode=state.attendanceMode==='hours';
    const keys=hoursMode?['hours','present','worked']:['total','attended','made'];
    const [total,attended,made]=keys.map((key,i)=>r.parse(state[key])??(i===2?0:null));
    let points=null, warning='';
    const fail=(k,msg)=>{warning=msg; q('[data-score="'+k+'"]').setAttribute('aria-invalid','true')};
    if(direct){
      points=r.parse(state.points);
      if(points!==null&&!r.valid(points,10)){points=null; fail('points',l('Введите от 0 до 10 баллов.','Enter 0 to 10 points.'))}
    }else if(total!==null&&(!Number.isSafeInteger(total)||total<=0))fail(keys[0],l('Введите целое число больше нуля.','Enter a positive whole number.'));
    else if(attended!==null&&(!Number.isSafeInteger(attended)||attended<0||(total!==null&&attended>total)))fail(keys[1],l('Введите целое число от 0 до общего количества.','Enter a whole number between 0 and the total.'));
    else if(!Number.isSafeInteger(made)||made<0)fail(keys[2],l('Введите целое число от 0.','Enter a non-negative whole number.'));
    else if(total!==null&&attended!==null){
      if(made>total-attended)fail(keys[2],l('Отработано больше, чем пропущено. Максимум — ','Make-ups exceed absences. Maximum is ')+(total-attended)+'.');
      else points=r.attendance(total,attended,made);
    }
    error ||= warning;
    q('#kr-issue').hidden=!warning; q('#kr-issue').textContent=warning;
    q('.kr-summary').hidden=points===null;
    q('#kr-notice').hidden=direct;
    q('#kr-notice .kr-tip').textContent=hoursMode?l('Не включайте отработки в число посещённых часов.','Exclude made-up hours from attended hours.'):l('Не включайте отработки в число посещённых занятий.','Exclude make-up classes from the attended count.');
    if(points!==null){
      const nice=n=>new Intl.NumberFormat(english()?'en':'ru',{maximumFractionDigits:2}).format(n);
      const bonus=direct?0:r.attendance(total,0,made);
      q('#kr-percent').textContent=direct?l('Баллы из 1С','Points from 1C'):l('С учётом отработок  ','Adjusted attendance  ')+nice(points*10)+'%';
      q('#kr-score').textContent=nice(points)+' / 10';
      q('.kr-bar i').style.width=(points-bonus)*10+'%';q('.kr-bar b').style.width=bonus*10+'%';
      q('#kr-effect').hidden=direct;
      q('#kr-effect').textContent=l('За посещения ','Attended ')+nice(points-bonus)+l('  ·  За отработки +','  ·  Make-ups +')+nice(bonus);
    }
    check(q('[data-score="target"]'),target,r.valid(target,100),
      l('Желаемый рейтинг должен быть от 0 до 100.','The target rating must be between 0 and 100.'));
    const base = r.semester(modules,classes,points);
    const required = r.requiredExam(base,target);
    const max = r.final(base,100);
    const forecast = r.final(base,+state.forecast);
    q('#krExam').textContent = state.forecast + ' / 100';
    q('#krForecast').textContent = (forecast === null ? '—' : fmt(forecast,true)) + ' / 100';
    const mainLabel = l('Необходимо набрать на экзамене','Required exam score');
    let body = '<h2>' + mainLabel + '</h2>';
    last = null;
    if (error || required === null) {
      body += '<p>' + (error || l('Заполните оценки, посещаемость и желаемый рейтинг.',
        'Enter your grades, attendance and target rating.')) + '</p>';
    } else {
      if (required === Infinity) {
        body = '<h2 class="kr-impossible">' + l('Цель недостижима','Target unreachable') + '</h2><p>' +
          l('Максимальный итоговый рейтинг при экзамене на 100 — ','The maximum final rating with an exam score of 100 is ') + fmt(max,true) + '.</p>';
      } else {
        body += '<div class="kr-score">' + required + ' <span>/ 100</span></div><p>' +
          l('Чтобы получить итоговый рейтинг ','To reach a final rating of ') + fmt(target) + '.</p>';
      }
      body += '<dl class="kr-stats"><div><dt>' + l('Баллы за семестр','Semester points') + '</dt><dd>' + fmt(base,true) +
        '</dd></div><div><dt>' + l('Максимальный итоговый рейтинг','Maximum final rating') + '</dt><dd>' + fmt(max,true) + '</dd></div></dl>';
      if (required < r.config.examPass) body += '<p class="kr-hint">' +
        l('Это математический минимум. Для сдачи экзамена ориентируйтесь на отдельный порог ',
          'This is the mathematical minimum. For passing the exam, use the separate threshold of ') + r.config.examPass +
        l(' баллов и уточните его на кафедре.',' points and confirm it with your department.') + '</p>';
      last = { required, target, base, max, makeup: !direct && made > 0, hoursMode };
      if (window.kgShareCard) body += '<button type="button" class="cx-mbtn cx-shb kr-share" data-krshare="1">' + l('Поделиться результатом','Share result') + '</button>';
    }
    const result = q('#krResult');
    if (result.innerHTML !== body) result.innerHTML = body;
  }
  function mount() {
    const old = document.getElementById('kgRating');
    if (!old) return;
    old.outerHTML = shell();
    const root = document.getElementById('kgRating');
    const toggle = root.querySelector('.kr-toggle');
    toggle.onclick = () => {
      expanded = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
      root.querySelector('#kr-fields').toggleAttribute('inert', !expanded);
    };
    const help = root.querySelector('.kr-help');
    if (window.KsmuRatingGuide) window.KsmuRatingGuide.mount(help);
    else help.hidden = true;
    root.addEventListener('input', e => {
      const input = e.target;
      if (input.dataset.score) state[input.dataset.score] = input.value;
      else if (input.dataset.list) state[input.dataset.list+'List'][+input.dataset.row] = input.value;
      else return;
      calculate(root);
    });
    root.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      const {mode,choice,target,add,remove,row,krshare} = button.dataset;
      if (krshare) { shareResult(); return; }
      if (!mode && !target && !add && !remove) return;
      if (mode) {
        if (state[mode] === choice) return;
        const oldPanel = root.querySelector('[data-panel="' + mode.slice(0,-4) + ':' + state[mode] + '"]');
        const newPanel = root.querySelector('[data-panel="' + mode.slice(0,-4) + ':' + choice + '"]');
        const height = oldPanel.offsetHeight;
        state[mode] = choice;
        calculate(root);
        if (newPanel.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const direction = oldPanel.compareDocumentPosition(newPanel) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1;
          newPanel.animate([
            { opacity: .25, transform: 'translateX('+ direction*10 +'px)', height: height+'px', overflow:'hidden' },
            { opacity: 1, transform:'none', height: newPanel.scrollHeight+'px', overflow:'hidden' }
          ], { duration: 260, easing:'cubic-bezier(.22,.86,.26,1)' });
        }
        return;
      }
      else if (target) {
        state.target = target;
        root.querySelector('[data-score="target"]').value = target;
      } else if (add || remove) {
        const key = add || remove;
        const list = state[key+'List'];
        if (add) list.push('');
        else list.splice(+row,1);
        root.querySelector('[data-entries="' + key + '"]').innerHTML = listFields(key);
        const next = add ? list.length - 1 : Math.min(+row,list.length-1);
        (root.querySelector('[data-list="' + key + '"][data-row="' + next + '"]') ||
          root.querySelector('[data-add="' + key + '"]')).focus();
      }
      calculate(root);
      if (add) {
        const row = root.querySelector('[data-entries="'+add+'"] .kr-entry:last-child');
        if (row.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          row.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
      }
    });
    calculate(root);
  }
  window.KsmuRatingPage = { shell, mount };
  document.addEventListener('kg-language', () => { if (document.body.classList.contains('kg-mode-page')) mount(); });
})();
