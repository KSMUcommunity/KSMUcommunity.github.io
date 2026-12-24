(() => {
  const key = 'kg-rating-guide-v1';
  const modal = document.createElement('dialog');
  modal.id = 'kr-guide';
  modal.setAttribute('data-own-locale', '');
  modal.setAttribute('aria-labelledby', 'kr-topic');
  modal.innerHTML =
    '<div class="tourwrap"><div class="guidehead"><span id="kr-stepcount"></span><span id="kr-steps" aria-hidden="true"></span><button id="kr-skip"></button></div><div id="kr-stage" tabindex="-1" style="outline:none"></div><div class="controls"><button id="kr-back"></button><button id="kr-next"></button></div></div>';
  const $ = (id) => modal.querySelector('#kr-' + id);
  const panel = $('stage');
  let seen = false,
    closing = false;
  try {
    seen = localStorage.getItem(key) === '1';
  } catch {}
  const en = () => document.documentElement.lang === 'en',
    tr = (a, b) => (en() ? b : a),
    fmt = (n) => n.toLocaleString(en() ? 'en' : 'ru', { maximumFractionDigits: 2 });
  const arrow =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
  let step, mode, listed, made, target;
  const buttons = (labels, chosen, kind, label) =>
    '<div class="switcher" role="group" aria-label="' +
    label +
    '">' +
    labels
      .map(
        (v, i) =>
          '<button data-act="' +
          kind +
          '" data-i="' +
          i +
          '" aria-pressed="' +
          (i === chosen) +
          '">' +
          v +
          '</button>'
      )
      .join('') +
    '</div>';
  function grade(label, value, limit, list) {
    return (
      '<div class="g-row"><div class="g-flex"><span class="g-label">' +
      label +
      '</span><strong class="g-val">' +
      fmt(value) +
      ' <small>/ ' +
      limit +
      '</small></strong></div>' +
      (listed
        ? '<div class="g-chips">' +
          list.map((v, i) => '<span style="--delay:' + i * 70 + 'ms">' + v + '</span>').join('') +
          ' → ' +
          fmt(value) +
          '</div>'
        : '<div class="g-track"><i style="width:' + (100 * value) / limit + '%"></i></div>') +
      '</div>'
    );
  }
  function grades() {
    return (
      '<h2 id="kr-topic">' +
      tr('Введите оценки', 'Enter your grades') +
      '</h2><p>' +
      tr(
        'Введите средние баллы за модули и занятия или добавьте оценки по одной. Калькулятор найдёт среднее.',
        'Enter your averages or add individual marks and the calculator will find the mean.'
      ) +
      '</p><div class="stage">' +
      buttons(
        [tr('Средний балл', 'Average'), tr('Все оценки', 'All grades')],
        listed,
        'grade',
        tr('Пример оценок', 'Grade example')
      ) +
      grade(tr('Модули', 'Modules'), 90, 100, [85, 90, 95]) +
      grade(tr('Занятия', 'Classes'), 8.5, 10, [8, 9, 8, 9]) +
      '</div><p class="note">' +
      (listed
        ? tr(
            'Средний балл показан справа от стрелки. Ваши оценки останутся прежними.',
            'The mean is shown after the arrow. Your own grades stay unchanged.'
          )
        : tr(
            'Нажмите «Все оценки», чтобы увидеть расчёт. Пример не изменит ваши данные.',
            'Try All grades to see the calculation. Your own grades stay unchanged.'
          )) +
      '</p>'
    );
  }
  const unit = () => (mode === 1 ? 2 : 1),
    attendance = () => (mode === 2 ? 8.5 : KsmuRating.attendance(20 * unit(), 16 * unit(), made[mode]));
  function tiles() {
    const m = made[mode],
      k = unit();
    return Array.from(
      { length: 20 * k },
      (_, i) =>
        '<i class="' +
        (i < 16 * k ? 'att' : i < 16 * k + m ? 'half' : '') +
        '" style="--delay:' +
        i * 9 +
        'ms">' +
        (i < 16 * k
          ? '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 3 3 7-7"/></svg>'
          : '') +
        '</i>'
    ).join('');
  }
  function visits() {
    const p = mode === 2,
      h = mode === 1,
      m = made[mode];
    const headline = tr('Учтите посещаемость', 'Track attendance');
    const desc = p
      ? tr(
          'Если баллы уже есть в 1С, введите их напрямую. Отработки второй раз не прибавляются.',
          'If you have your points from 1C, enter them directly. Make-ups will not be added again.'
        )
      : h
        ? tr(
            'Если занятия разной длины, считайте в часах. За отработку занятия в 4 академических часа укажите 4.',
            'For classes of different lengths, use hours. Made up a four-hour class in full? Enter 4.'
          )
        : tr(
            'Если все занятия одной длительности, выберите «По занятиям». Отработки укажите отдельно от посещений.',
            'For classes of equal length, count classes. Enter make-ups separately to avoid counting them twice.'
          );
    const sample = p
      ? '<div class="g-row pointsSample"><span class="g-label">' +
        tr('Баллы из 1С', 'Points from 1C') +
        '</span><strong class="g-val">8' +
        tr(',', '.') +
        '5 <small>/ 10</small></strong></div>'
      : '<div class="g-flex"><span class="g-label">' +
        tr('Посещено', 'Attended') +
        '</span><b>' +
        (h ? tr('32 из 40 ч', '32 of 40 h') : tr('16 из 20 занятий', '16 of 20 classes')) +
        '</b></div><div class="tiles" aria-hidden="true">' +
        tiles() +
        '</div><div class="g-flex counter"><span class="g-label">' +
        (h ? tr('Отработано, ч', 'Made up, h') : tr('Отработано', 'Made up')) +
        '</span><div class="stepper"><button data-act="minus" aria-label="' +
        tr('Уменьшить', 'Decrease') +
        '" ' +
        (m === 0 ? 'disabled' : '') +
        '>−</button><strong id="kr-amount">' +
        m +
        '</strong><button data-act="plus" aria-label="' +
        tr('Увеличить', 'Increase') +
        '" ' +
        (m === 4 * unit() ? 'disabled' : '') +
        '>+</button></div></div><div class="g-flex sum" aria-live="polite"><span id="kr-sumlabel" class="g-label">' +
        tr('С отработками', 'Adjusted score') +
        '</span><strong class="g-val" id="kr-samplePoints">' +
        fmt(attendance()) +
        ' <small>/ 10</small></strong></div>';
    return (
      '<h2 id="kr-topic">' +
      headline +
      '</h2><p>' +
      desc +
      '</p><div class="stage">' +
      buttons(
        [tr('По занятиям', 'Classes'), tr('По часам', 'Hours'), tr('Готовые баллы', 'Awarded points')],
        mode,
        'mode',
        headline
      ) +
      sample +
      '</div><p class="note">' +
      (p
        ? tr(
            'Используйте баллы за посещаемость по шкале от 0 до 10.',
            'Use attendance points on a scale from 0 to 10.'
          )
        : tr(
            'Нажмите + или −. В примере отработка засчитана наполовину. В положении КГМУ коэффициент 0,5 не указан.',
            'Tap + or −. This estimate gives half credit for a make-up. The reviewed rules do not confirm this factor.'
          )) +
      '</p>'
    );
  }
  function goal() {
    const t = tr('Выберите цель', 'Choose your target');
    const base = KsmuRating.semester(90, 8.5, attendance());
    return (
      '<h2 id="kr-topic">' +
      t +
      '</h2><p>' +
      tr(
        'Нажмите на желаемый рейтинг. Шкала покажет, сколько баллов нужно набрать на экзамене при оценках из примера.',
        'Tap a target rating to see the exam score you need with these sample grades.'
      ) +
      '</p><div class="stage target">' +
      buttons(['80+', '85+', '90+'], target, 'target', t) +
      '<div class="gauge"><svg viewBox="0 0 200 116" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="12"><path d="M14 99a86 86 0 1 1 172 0" stroke="#ffffff30"/><path id="kr-arc" d="M14 99a86 86 0 1 1 172 0" stroke="#fff1df" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></g></svg><strong id="kr-needed" aria-live="polite"></strong></div><p>' +
      tr('нужно на экзамене', 'required on the exam') +
      '</p><p class="base">' +
      tr('За семестр ', 'Semester ') +
      fmt(base) +
      ' / 55 · ' +
      tr('Цель ', 'Target ') +
      '<span id="kr-goalVal"></span></p></div><p class="note" id="kr-goalNote">' +
      tr(
        'В калькуляторе можно ввести свою цель и подвигать ползунок экзамена, чтобы увидеть итоговый рейтинг.',
        'In the calculator, set a custom target and drag the exam slider to see your predicted final rating.'
      ) +
      '</p>'
    );
  }
  function updateGoal() {
    const wanted = [80, 85, 90][target],
      score = KsmuRating.requiredExam(KsmuRating.semester(90, 8.5, attendance()), wanted);
    $('goalVal').textContent = wanted + '+';
    $('goalNote').textContent =
      score < 70
        ? tr(
            'Это минимум для выбранного рейтинга. Для сдачи экзамена ориентируйтесь на порог 70 баллов.',
            'This is the minimum for your target rating. A passing exam grade requires at least 70 points.'
          )
        : tr(
            'В калькуляторе можно ввести свою цель и подвигать ползунок экзамена, чтобы увидеть итоговый рейтинг.',
            'In the calculator, set a custom target and drag the exam slider to see your predicted final rating.'
          );
    $('needed').innerHTML = score + ' <small>/ 100</small>';
    const arc = $('arc');
    const move = () => {
      arc.style.strokeDashoffset = 100 - score;
    };
    if (arc.isConnected) {
      arc.getBoundingClientRect();
      move();
    } else requestAnimationFrame(move);
    panel
      .querySelectorAll('[data-act=target]')
      .forEach((el, i) => el.setAttribute('aria-pressed', String(i === target)));
  }
  // Measure before replacing the example so a shorter step doesn't snap to its new height.
  let resize;
  function paint(direction = 1, focus = '') {
    const previous = panel.offsetHeight;
    resize?.cancel();
    panel.classList.remove('slide');
    panel.style.setProperty('--dx', direction * 18 + 'px');
    panel.innerHTML = [grades, visits, goal][step]();
    $('stepcount').textContent = tr('Шаг ', 'Step ') + (step + 1) + tr(' из 3', ' of 3');
    if (!$('steps').children.length) $('steps').innerHTML = '<b></b><b></b><b></b>';
    Array.from($('steps').children).forEach((bar, i) => bar.classList.toggle('on', i <= step));
    $('back').hidden = step === 0;
    $('back').textContent = tr('Назад', 'Back');
    $('skip').textContent = step === 2 ? tr('Закрыть', 'Close') : tr('Пропустить', 'Skip');
    $('next').innerHTML = (step === 2 ? tr('К калькулятору', 'Open calculator') : tr('Далее', 'Next')) + arrow;
    if (step === 2) updateGoal();
    if (previous && panel.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const current = panel.offsetHeight;
      if (previous !== current)
        resize = panel.animate(
          [
            { height: previous + 'px', overflow: 'hidden' },
            { height: current + 'px', overflow: 'hidden' }
          ],
          { duration: 270, easing: 'cubic-bezier(.22,.86,.26,1)' }
        );
    }
    if (focus) {
      panel.querySelector(focus)?.focus({ preventScroll: true });
      const visual = panel.querySelector('.stage');
      if (visual.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        visual.animate(
          [
            { opacity: 0.55, transform: 'translateY(5px)' },
            { opacity: 1, transform: 'none' }
          ],
          { duration: 220, easing: 'ease-out' }
        );
    } else {
      modal.scrollTop = 0;
      panel.offsetWidth;
      panel.classList.add('slide');
      if (modal.open) panel.focus({ preventScroll: true });
    }
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.act,
      i = +b.dataset.i;
    if (act === 'target') {
      target = i;
      updateGoal();
      return;
    }
    if (act === 'plus' || act === 'minus') {
      const prev = made[mode];
      made[mode] = Math.min(unit() * 4, Math.max(0, prev + (act === 'plus' ? 1 : -1)));
      const m = made[mode];
      $('amount').textContent = m;
      const cell = panel.querySelectorAll('.tiles i')[16 * unit() + Math.min(m, prev)];
      if (cell) {
        cell.classList.toggle('half', m > prev);
        cell.style.setProperty('--delay', '0ms');
        if (cell.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          cell.animate([{ transform: 'scale(.68)' }, { transform: 'scale(1.13)' }, { transform: 'scale(1)' }], {
            duration: 280
          });
      }
      $('samplePoints').innerHTML = fmt(attendance()) + ' <small>/ 10</small>';
      const minus = panel.querySelector('[data-act=minus]'),
        plus = panel.querySelector('[data-act=plus]');
      minus.disabled = m === 0;
      plus.disabled = m === 4 * unit();
      if (b.disabled) (m ? minus : plus).focus({ preventScroll: true });
      return;
    }
    if (act === 'grade') listed = i;
    else if (act === 'mode') mode = i;
    paint(0, '[data-act="' + act + '"][data-i="' + i + '"]');
  });
  function start() {
    if (modal.open || closing) return;
    if (!modal.isConnected) document.body.append(modal);
    step = 0;
    listed = 0;
    mode = 0;
    made = [2, 4];
    target = 2;
    paint();
    modal.showModal();
    panel.focus({ preventScroll: true });
    seen = true;
    try {
      localStorage.setItem(key, '1');
    } catch {}
  }
  function dismiss() {
    if (!modal.open) return false;
    if (closing) return true;
    const finish = () => {
      modal.close();
      modal.classList.remove('kr-leaving');
      closing = false;
    };
    if (!modal.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else {
      closing = true;
      modal.classList.add('kr-leaving');
      const exit = modal.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(12px) scale(.98)' }
        ],
        { duration: 170, easing: 'ease-in', fill: 'forwards' }
      );
      exit.onfinish = () => {
        finish();
        exit.cancel();
      };
    }
    return true;
  }
  $('back').onclick = () => {
    if (step > 0) {
      step--;
      paint(-1);
    }
  };
  $('next').onclick = () => {
    if (step < 2) {
      step++;
      paint();
    } else dismiss();
  };
  $('skip').onclick = dismiss;
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    dismiss();
  });
  function mount(button) {
    if (typeof modal.showModal !== 'function') {
      button.hidden = true;
      return;
    }
    button.onclick = start;
    if (!seen) start();
  }
  window.KsmuRatingGuide = { mount, dismiss };
})();
