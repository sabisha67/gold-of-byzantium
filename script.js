/* «Золото Византии» — викторина и опрос.
 *
 * Все вопросы лежат здесь, в массивах QUIZ и SURVEY.
 *   question — текст вопроса;
 *   options  — варианты ответа;
 *   answer   — номер правильного варианта (счёт с нуля);
 *   note     — пояснение, которое игрок увидит после ответа.
 * Порядок вариантов викторины перемешивается при каждом запуске,
 * варианты опроса всегда идут от меньшего интереса к большему. */
(() => {
  'use strict';

  /* Куда отправлять ответы. Вставьте адрес вашей формы Formspree,
   * например 'https://formspree.io/f/xxxxxxxx'. Если оставить пустым,
   * ответы сохраняются только на устройстве и никуда не отправляются. */
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xoedbneg';

  const QUIZ = [
    {
      question: 'Как называлась столица Византийской империи?',
      options: ['Константинополь', 'Рим', 'Равенна', 'Афины'],
      answer: 0,
      note: 'в 330 году император Константин I перенёс столицу в древний город Византий на Босфоре — с тех пор она звалась Константинополем, «городом Константина», и оставалась сердцем империи более тысячи лет, до 1453 года.',
    },
    {
      question: 'Какой была первая религия в соборе Святой Софии?',
      options: ['Православное христианство', 'Ислам', 'Католичество', 'Древнегреческое язычество'],
      answer: 0,
      note: 'Святая София построена как патриарший собор Константинополя и освящена 27 декабря 537 года. Мечетью она стала лишь спустя девять веков, а католическим храмом была недолго — при крестоносцах, в 1204–1261 годах.',
    },
    {
      question: 'В каком городе сейчас находится Собор Святой Софии?',
      options: ['Стамбул', 'Анкара', 'Константинополь', 'Афины'],
      answer: 0,
      note: 'это тот самый Константинополь: 28 марта 1930 года город официально переименовали. Сегодня Айя-София стоит в историческом центре Стамбула. Кстати, столица Турции — не Стамбул, а Анкара.',
    },
    {
      question: 'В каком веке правил Юстиниан I?',
      options: ['IV век', 'VI век', 'IX век', 'XV век'],
      answer: 1,
      note: 'Юстиниан I правил с 527 по 565 год — это и есть шестой век (годы с 501 по 600). При нём был составлен знаменитый свод римского права, а Святая София построена всего за пять лет.',
    },
    {
      question: 'Что произошло со Святой Софией после завоевания Константинополя османами?',
      options: ['Её превратили в мечеть', 'Её полностью разрушили', 'Её превратили в музей', 'Её забросили, и она постепенно обветшала'],
      answer: 0,
      note: '29 мая 1453 года султан Мехмед II завоевал Константинополь, и собор стал мечетью Айя-София. Здание не разрушили: к нему пристроили минареты, а мозаики закрыли штукатуркой — так они и сохранились. Музеем собор стал только в 1935 году, а с 2020 года снова мечеть.',
    },
  ];

  /* Варианты опроса — шкала заинтересованности от 1 (минимум) до 4 (максимум). */
  const SURVEY = [
    {
      question: 'Как много вы знали о Византии?',
      options: ['Почти ничего — слышу впервые', 'Знал(а) отдельные факты', 'Знал(а) довольно много', 'Хорошо разбираюсь в теме'],
    },
    {
      question: 'Интересна ли вам тема искусства VI века?',
      options: ['Совсем не интересна', 'Скорее нет, чем да', 'Да, интересна', 'Очень интересна — хочу узнать больше'],
    },
    {
      question: 'Как много ещё вы хотели бы знать?',
      options: ['Достаточно того, что уже знаю', 'Пару любопытных фактов', 'Заметно больше, чем сейчас', 'Хочу глубоко изучить эту тему'],
    },
  ];

  /* Итог викторины: берётся первый подходящий по числу правильных ответов. */
  const VERDICTS = [
    { min: 5, title: 'Придворный историк', text: 'Безупречно! Вы отвечали так, будто сами присутствовали на освящении собора в 537 году.' },
    { min: 4, title: 'Византийский вельможа', text: 'Великолепный результат — в вашей мозаике не хватает лишь одной тессеры.' },
    { min: 3, title: 'Паломник в Константинополь', text: 'Половина пути пройдена. Загляните в разбор ответов ниже — и в следующий раз будет пять из пяти.' },
    { min: 1, title: 'Путник у Золотых ворот', text: 'Начало положено: даже Святую Софию строили не за один день. Разбор ответов подскажет, что упущено.' },
    { min: 0, title: 'Новичок на Via Egnatia', text: 'Ничего страшного: с этого места начинали все. В разборе ниже — всего пять фактов, а вы уже знаете больше.' },
  ];

  const FACTS = [
    'Купол Святой Софии — около 31 метра в диаметре. В его основании — 40 окон, из-за которых купол кажется парящим в воздухе.',
    'Строили собор всего пять лет — с 532 по 537 год. Купол обрушивался дважды: после землетрясения 558 года и в 989 году — и оба раза его поднимали заново.',
    'Почти тысячу лет Святая София оставалась самым большим храмом христианского мира.',
    'С 1985 года собор входит в список Всемирного наследия ЮНЕСКО как часть «Исторических районов Стамбула».',
  ];

  const STORAGE_KEY = 'gold-of-byzantium:stats:v1';
  const OUTBOX_KEY = 'gold-of-byzantium:outbox:v1';
  const OUTBOX_LIMIT = 50;
  const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];
  const ICONS = {
    check: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    screens: Array.from(document.querySelectorAll('.screen')),
    start: $('screen-start'),
    quiz: $('screen-quiz'),
    quizStep: $('quiz-step'),
    quizProgress: $('quiz-progress'),
    quizBar: $('quiz-bar'),
    quizBody: $('quiz-body'),
    result: $('screen-result'),
    score: $('score-correct'),
    resultTitle: $('result-title'),
    resultText: $('result-text'),
    review: $('review'),
    survey: $('screen-survey'),
    surveyStep: $('survey-step'),
    surveyProgress: $('survey-progress'),
    surveyBar: $('survey-bar'),
    surveyBody: $('survey-body'),
    final: $('screen-final'),
    finalTitle: $('final-title'),
    finalSend: $('final-send'),
    summary: $('final-summary'),
    facts: $('facts-list'),
    footerNote: $('footer-note'),
    dialog: $('stats-dialog'),
    statsNote: $('stats-note'),
    statsBody: $('stats-body'),
    statsCopy: $('btn-stats-copy'),
    statsClear: $('btn-stats-clear'),
  };

  const state = {
    session: '',      // случайный код: связывает ответы одного прохождения
    order: [],        // перемешанный порядок вариантов текущего вопроса
    answers: [],      // выбранный вариант (исходный номер) для каждого вопроса
    survey: [],       // выбранный уровень (0–3) для каждого вопроса опроса
    quizSent: false,  // ответы викторины уже ушли отдельно
    finalSent: false, // полный ответ уже поставлен в очередь на отправку
  };

  let stats = loadStats();
  let outbox = loadOutbox();

  /* ─── Экраны ─────────────────────────────────────────────────────── */

  function show(screen, focusTarget) {
    el.screens.forEach((section) => {
      section.hidden = section !== screen;
      section.classList.toggle('is-active', section === screen);
    });
    window.scrollTo(0, 0);
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function setProgress(step, bar, progress, label, index, total) {
    step.textContent = `${label} ${index} из ${total}`;
    progress.setAttribute('aria-valuemax', String(total));
    progress.setAttribute('aria-valuenow', String(index));
    bar.style.width = `${(index / total) * 100}%`;
  }

  function countCorrect() {
    return state.answers.reduce((sum, picked, i) => sum + (picked === QUIZ[i].answer ? 1 : 0), 0);
  }

  /* ─── Викторина ──────────────────────────────────────────────────── */

  function startQuiz() {
    // Ответ прошедшего викторину, но не прошедшего опрос, не должен пропасть.
    sendQuizAnswers();
    state.session = newId();
    state.answers = [];
    state.survey = [];
    state.quizSent = false;
    state.finalSent = false;
    show(el.quiz);
    renderQuestion(0);
  }

  function renderQuestion(i) {
    const q = QUIZ[i];
    state.order = shuffled(q.options.map((_, k) => k));

    setProgress(el.quizStep, el.quizBar, el.quizProgress, 'Вопрос', i + 1, QUIZ.length);
    el.quizBody.innerHTML = `
      <h2 class="question" id="quiz-question" tabindex="-1">${q.question}</h2>
      <div class="options" id="quiz-options" role="group" aria-labelledby="quiz-question">
        ${state.order.map((key, pos) => `
          <button class="option" type="button" data-key="${key}" style="--i:${pos}">
            <span class="option__key" aria-hidden="true">${LETTERS[pos]}</span>
            <span class="option__text">${q.options[key]}</span>
            <span class="option__mark" aria-hidden="true"></span>
          </button>`).join('')}
      </div>
      <p class="key-hint">Можно отвечать клавишами 1–4.</p>
      <div id="quiz-feedback"></div>`;

    el.quizBody.querySelectorAll('.option').forEach((btn) => {
      btn.addEventListener('click', () => answer(btn));
    });

    window.scrollTo(0, 0);
    $('quiz-question').focus({ preventScroll: true });
  }

  function answer(btn) {
    const i = state.answers.length;
    const q = QUIZ[i];
    const picked = Number(btn.dataset.key);
    const correct = picked === q.answer;

    state.answers.push(picked);
    stats.quiz[i].options[picked] += 1;
    saveStats();

    el.quizBody.querySelectorAll('.option').forEach((option) => {
      const key = Number(option.dataset.key);
      option.disabled = true;
      if (key === q.answer) {
        option.classList.add('is-correct');
        option.querySelector('.option__mark').innerHTML = ICONS.check;
      } else if (key === picked) {
        option.classList.add('is-wrong');
        option.querySelector('.option__mark').innerHTML = ICONS.cross;
      }
    });
    $('quiz-options').classList.add('is-locked');

    const last = i === QUIZ.length - 1;
    $('quiz-feedback').innerHTML = `
      <div class="feedback${correct ? '' : ' is-wrong'}" role="status">
        <p class="feedback__title">${correct ? 'Верно!' : 'Не совсем так'}</p>
        <p class="feedback__text"><strong>${q.options[q.answer]}</strong> — ${q.note}</p>
        <button class="btn btn--primary" type="button" id="btn-next">${last ? 'К результатам' : 'Следующий вопрос'}</button>
      </div>`;

    const next = $('btn-next');
    next.addEventListener('click', () => (last ? renderResult() : renderQuestion(i + 1)));
    next.focus({ preventScroll: true });
  }

  function renderResult() {
    const correct = countCorrect();
    const verdict = VERDICTS.find((v) => correct >= v.min);

    el.score.textContent = correct;
    el.resultTitle.textContent = verdict.title;
    el.resultText.textContent = verdict.text;
    el.review.innerHTML = QUIZ.map((q, i) => {
      const ok = state.answers[i] === q.answer;
      return `
        <details class="review__item${ok ? ' is-correct' : ' is-wrong'}">
          <summary>
            <span class="review__mark" aria-hidden="true">${ok ? '✓' : '✕'}</span>
            <span>
              <span class="review__q">${q.question}</span>
              <span class="review__a">${ok ? 'Ваш ответ верен' : `Правильный ответ: ${q.options[q.answer]}`}</span>
            </span>
          </summary>
          <p>${q.options[q.answer]} — ${q.note}</p>
        </details>`;
    }).join('');

    show(el.result, el.resultTitle);
  }

  /* ─── Опрос ──────────────────────────────────────────────────────── */

  function startSurvey() {
    state.survey = [];
    show(el.survey);
    renderSurveyQuestion(0);
  }

  function renderSurveyQuestion(i) {
    const s = SURVEY[i];
    const last = i === SURVEY.length - 1;

    setProgress(el.surveyStep, el.surveyBar, el.surveyProgress, 'Опрос · вопрос', i + 1, SURVEY.length);
    el.surveyBody.innerHTML = `
      <h2 class="question" id="survey-question" tabindex="-1">${s.question}</h2>
      <div class="options" id="survey-options" role="radiogroup" aria-labelledby="survey-question">
        ${s.options.map((label, level) => `
          <label class="option" style="--i:${level}">
            <span class="option__key"><span aria-hidden="true">${level + 1}</span><input class="option__input" type="radio" name="survey-${i}" value="${level}"></span>
            <span class="option__text">${label}</span>
          </label>`).join('')}
      </div>
      <p class="scale-hint">1 — минимум заинтересованности, ${s.options.length} — максимум. Здесь нет правильных ответов.</p>
      <div class="next-row">
        <button class="btn btn--primary" type="button" id="btn-survey-next" disabled>${last ? 'Завершить опрос' : 'Следующий вопрос'}</button>
      </div>`;

    const options = $('survey-options');
    const next = $('btn-survey-next');

    options.addEventListener('change', (event) => {
      options.querySelectorAll('.option').forEach((label) => {
        label.classList.toggle('is-picked', event.target.checked && label.contains(event.target));
      });
      next.disabled = false;
    });

    next.addEventListener('click', () => {
      const picked = Number(options.querySelector('input:checked').value);
      state.survey.push(picked);
      if (last) {
        renderFinal();
      } else {
        renderSurveyQuestion(i + 1);
      }
    });

    window.scrollTo(0, 0);
    $('survey-question').focus({ preventScroll: true });
  }

  function renderFinal() {
    state.survey.forEach((level, i) => {
      stats.survey[i][level] += 1;
    });
    stats.finished += 1;
    saveStats();

    el.summary.innerHTML = `
      <div class="summary__row"><dt>Викторина</dt><dd>${countCorrect()} из ${QUIZ.length}</dd></div>
      ${SURVEY.map((s, i) => `
        <div class="summary__row"><dt>${s.question}</dt><dd>${s.options[state.survey[i]]}</dd></div>`).join('')}`;
    show(el.final, el.finalTitle);
    deliverFinal();
  }

  function resultAsText() {
    return [
      '«Золото Византии» — мой результат',
      `Викторина: ${countCorrect()} из ${QUIZ.length}`,
      ...SURVEY.map((s, i) => `${s.question} ${s.options[state.survey[i]]}`),
    ].join('\n');
  }

  /* ─── Отправка ответов в Formspree ───────────────────────────────── */

  const SEND_TEXT = {
    off: 'Ответы сохранены в статистике на этом устройстве.',
    sending: 'Отправляем ответы автору сайта…',
    sent: 'Ответы отправлены автору сайта.',
    retry: 'Нет связи с сервером — ответы уйдут при следующем открытии сайта.',
    rejected: 'Не удалось отправить ответы автору сайта.',
  };

  const KEEPALIVE = typeof Request === 'function' && 'keepalive' in Request.prototype;
  let flushing = null;

  function setSendStatus(status) {
    el.finalSend.textContent = SEND_TEXT[status];
    el.finalSend.className = `final__send is-${status}`;
  }

  // Опрос пройден: ставим полный ответ в очередь и сразу пробуем отправить.
  async function deliverFinal() {
    if (!FORMSPREE_ENDPOINT) {
      setSendStatus('off');
      return;
    }
    state.finalSent = true;
    const item = { id: newId(), at: Date.now(), data: buildPayload('full') };
    outbox.push(item);
    saveOutbox();

    setSendStatus('sending');
    const outcome = await flushOutbox();
    setSendStatus(outcome[item.id] || 'retry');
  }

  // Викторина пройдена, а опрос нет (вкладку закрыли или начали заново) —
  // отправляем хотя бы ответы викторины.
  function sendQuizAnswers() {
    if (!FORMSPREE_ENDPOINT || state.quizSent || state.finalSent) return;
    if (state.answers.length < QUIZ.length) return;

    const item = { id: newId(), at: Date.now(), data: buildPayload('quiz') };
    state.quizSent = true;
    // Запрос переживёт закрытие вкладки.
    let failed = Promise.resolve(false);
    if (KEEPALIVE) {
      failed = fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: new URLSearchParams(item.data),
        headers: { Accept: 'application/json' },
        keepalive: true,
      }).then((response) => !response.ok, () => true);
    } else if (navigator.sendBeacon(FORMSPREE_ENDPOINT, new URLSearchParams(item.data)) === false) {
      failed = Promise.resolve(true);
    }
    // Если страница осталась открыта и отправка сорвалась — ответ останется в очереди.
    failed.then((isFailed) => {
      if (isFailed) {
        outbox.push(item);
        saveOutbox();
      }
    });
  }

  function buildPayload(kind) {
    const score = `${countCorrect()} из ${QUIZ.length}`;
    const interest = (state.survey.reduce((acc, level) => acc + level + 1, 0) / SURVEY.length).toFixed(1).replace('.', ',');
    const data = {
      subject: kind === 'full' ? `Новый ответ: ${score}, интерес ${interest} из 4` : `Новый ответ (только викторина): ${score}`,
      'Тип ответа': kind === 'full' ? 'Викторина и опрос' : 'Только викторина (опрос не завершён)',
      'Код сессии': state.session,
      'Дата и время': new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()),
      'Устройство': window.matchMedia('(pointer: coarse)').matches ? 'телефон или планшет' : 'компьютер',
    };

    // Если ответы викторины уже ушли отдельно, повторно их не шлём.
    if (!state.quizSent) {
      data['Результат викторины'] = score;
      QUIZ.forEach((q, i) => {
        data[`Вопрос ${i + 1}`] = q.question;
        data[`Ответ ${i + 1}`] = describeAnswer(q, state.answers[i]);
      });
    }

    if (kind === 'full') {
      SURVEY.forEach((s, i) => {
        data[`Вопрос опроса ${i + 1}`] = s.question;
        data[`Ответ опроса ${i + 1}`] = `${state.survey[i] + 1}. ${s.options[state.survey[i]]}`;
      });
      data['Средний уровень заинтересованности'] = `${interest} из 4`;
    }
    return data;
  }

  function describeAnswer(q, picked) {
    return picked === q.answer
      ? `${q.options[picked]} — верно`
      : `${q.options[picked]} — неверно (верно: ${q.options[q.answer]})`;
  }

  // Отправляет всё, что ждёт в очереди, и возвращает итог по каждому ответу: { id: 'sent' | 'rejected' }.
  // Ответы, оставшиеся в очереди, не попали в итог — их ждёт следующая попытка.
  function flushOutbox() {
    if (!FORMSPREE_ENDPOINT) return Promise.resolve({});
    if (!flushing) {
      flushing = drainOutbox().finally(() => {
        flushing = null;
      });
    }
    return flushing;
  }

  // Связь вернулась: отправляем очередь и убираем предупреждение, если она опустела.
  function flushAndReport() {
    flushOutbox().then(() => {
      if (!outbox.length && el.finalSend.classList.contains('is-retry')) setSendStatus('sent');
    });
  }

  async function drainOutbox() {
    const outcome = {};
    while (outbox.length) {
      const [item] = outbox;
      const result = await postForm(item.data);
      // Нет сети — остальное ждёт следующего раза.
      if (result === 'retry') break;
      // Успех или отказ сервера: повторение одного и того же ничего не изменит.
      outcome[item.id] = result;
      outbox.shift();
      saveOutbox();
    }
    return outcome;
  }

  async function postForm(payload) {
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: new URLSearchParams(payload),
        headers: { Accept: 'application/json' },
      });
      if (response.ok) return 'sent';
      // 429 и сбои сервера стоит повторить, остальные ошибки — нет.
      return response.status === 429 || response.status >= 500 ? 'retry' : 'rejected';
    } catch (error) {
      return 'retry';
    }
  }

  function loadOutbox() {
    try {
      const list = JSON.parse(localStorage.getItem(OUTBOX_KEY));
      return Array.isArray(list) ? list.slice(-OUTBOX_LIMIT) : [];
    } catch (error) {
      return [];
    }
  }

  function saveOutbox() {
    try {
      localStorage.setItem(OUTBOX_KEY, JSON.stringify(outbox.slice(-OUTBOX_LIMIT)));
    } catch (error) {
      // Хранилище недоступно — ответ останется в памяти до конца сессии.
    }
  }

  function newId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  /* ─── Статистика (хранится только в этом браузере) ───────────────── */

  function emptyStats() {
    return {
      quiz: QUIZ.map((q) => ({ options: q.options.map(() => 0) })),
      survey: SURVEY.map((s) => s.options.map(() => 0)),
      finished: 0,
    };
  }

  function loadStats() {
    const base = emptyStats();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      // Переносим только те данные, что совпадают по форме с текущими вопросами.
      base.quiz.forEach((entry, i) => {
        const options = saved.quiz && saved.quiz[i] && saved.quiz[i].options;
        if (Array.isArray(options)) entry.options = entry.options.map((_, k) => Number(options[k]) || 0);
      });
      base.survey.forEach((entry, i) => {
        const levels = Array.isArray(saved.survey) && saved.survey[i];
        if (Array.isArray(levels)) base.survey[i] = entry.map((_, k) => Number(levels[k]) || 0);
      });
      base.finished = Number(saved.finished) || 0;
    } catch (error) {
      // Повреждённые данные или недоступное хранилище — начинаем с чистого листа.
    }
    return base;
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
      // Хранилище недоступно — викторина продолжит работать без сохранения.
    }
  }

  const sum = (list) => list.reduce((total, n) => total + n, 0);
  const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
  const average = (list) => {
    const total = sum(list);
    return total ? list.reduce((acc, n, k) => acc + n * (k + 1), 0) / total : 0;
  };

  function plural(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function statBlock(title, sub, bars) {
    return `
      <section class="stat">
        <h3 class="stat__title">${title}</h3>
        <p class="stat__sub">${sub}</p>
        ${bars.join('')}
      </section>`;
  }

  function bar(label, count, total, isCorrect) {
    return `
      <div class="bar${isCorrect ? ' is-correct' : ''}">
        <span class="bar__label">${isCorrect ? '✓ ' : ''}${label}</span>
        <span class="bar__value">${count} · ${percent(count, total)}%</span>
        <span class="bar__track"><span class="bar__fill" style="width:${percent(count, total)}%"></span></span>
      </div>`;
  }

  function renderStats() {
    const started = sum(stats.quiz[0].options);

    if (!started) {
      el.statsNote.textContent = 'Пока нет ни одного ответа. Пройдите викторину на этом устройстве — статистика появится здесь.';
      el.statsBody.innerHTML = '';
      el.statsCopy.disabled = true;
      el.statsClear.disabled = true;
      return;
    }

    const remote = FORMSPREE_ENDPOINT ? ' Ответы с других устройств смотрите в Formspree.' : '';
    el.statsNote.textContent = `Викторину начали ${started} ${plural(started, 'раз', 'раза', 'раз')}, опрос завершили ${stats.finished}. Данные хранятся только в этом браузере.${remote}`;
    el.statsCopy.disabled = false;
    el.statsClear.disabled = false;

    el.statsBody.innerHTML = [
      ...QUIZ.map((q, i) => {
        const total = sum(stats.quiz[i].options);
        const right = percent(stats.quiz[i].options[q.answer], total);
        return statBlock(`${i + 1}. ${q.question}`, `Правильных ответов: ${right}%`, q.options.map((label, k) => (
          bar(label, stats.quiz[i].options[k], total, k === q.answer)
        )));
      }),
      ...SURVEY.map((s, i) => {
        const total = sum(stats.survey[i]);
        return statBlock(`${i + 1}. ${s.question}`, `Средний уровень заинтересованности: ${average(stats.survey[i]).toFixed(1).replace('.', ',')} из ${s.options.length}`, s.options.map((label, k) => (
          bar(label, stats.survey[i][k], total, false)
        )));
      }),
    ].join('');
  }

  function statsAsText() {
    const lines = [
      'Статистика «Золото Византии»',
      `Викторину начали: ${sum(stats.quiz[0].options)}, опрос завершили: ${stats.finished}`,
      '',
      'Викторина:',
    ];
    QUIZ.forEach((q, i) => {
      const total = sum(stats.quiz[i].options);
      lines.push(`${i + 1}. ${q.question} — правильно ${percent(stats.quiz[i].options[q.answer], total)}%`);
      q.options.forEach((label, k) => {
        lines.push(`   • ${label}: ${stats.quiz[i].options[k]} (${percent(stats.quiz[i].options[k], total)}%)`);
      });
    });
    lines.push('', 'Опрос:');
    SURVEY.forEach((s, i) => {
      const total = sum(stats.survey[i]);
      lines.push(`${i + 1}. ${s.question} — средний уровень ${average(stats.survey[i]).toFixed(1).replace('.', ',')} из ${s.options.length}`);
      s.options.forEach((label, k) => {
        lines.push(`   • ${label}: ${stats.survey[i][k]} (${percent(stats.survey[i][k], total)}%)`);
      });
    });
    return lines.join('\n');
  }

  async function copyText(text, button) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      // Запасной путь для браузеров без Clipboard API.
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      copied = document.execCommand('copy');
      area.remove();
    }
    flash(button, copied ? 'Скопировано' : 'Не удалось скопировать');
  }

  function flash(button, message) {
    const original = button.textContent;
    button.textContent = message;
    button.disabled = true;
    setTimeout(() => {
      button.textContent = original;
      button.disabled = false;
    }, 1800);
  }

  function shuffled(list) {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /* ─── События ────────────────────────────────────────────────────── */

  $('btn-start').addEventListener('click', startQuiz);
  $('btn-retry').addEventListener('click', startQuiz);
  $('btn-again').addEventListener('click', startQuiz);
  $('btn-to-survey').addEventListener('click', startSurvey);
  $('btn-copy').addEventListener('click', (event) => copyText(resultAsText(), event.currentTarget));

  $('btn-stats').addEventListener('click', () => {
    renderStats();
    el.dialog.showModal();
  });
  $('btn-stats-close').addEventListener('click', () => el.dialog.close());
  el.dialog.addEventListener('click', (event) => {
    if (event.target === el.dialog) el.dialog.close();
  });
  el.statsCopy.addEventListener('click', (event) => copyText(statsAsText(), event.currentTarget));
  el.statsClear.addEventListener('click', () => {
    if (!window.confirm('Удалить всю сохранённую статистику? Это действие нельзя отменить.')) return;
    stats = emptyStats();
    saveStats();
    renderStats();
  });

  // Быстрый ответ клавишами 1–4, пока открыт вопрос викторины.
  document.addEventListener('keydown', (event) => {
    if (el.quiz.hidden || el.dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
    const n = Number(event.key);
    if (!Number.isInteger(n) || n < 1 || n > state.order.length) return;
    const option = el.quizBody.querySelectorAll('.option')[n - 1];
    if (option && !option.disabled) {
      event.preventDefault();
      answer(option);
    }
  });

  window.addEventListener('pagehide', sendQuizAnswers);
  window.addEventListener('online', flushAndReport);

  el.facts.innerHTML = FACTS.map((fact) => `<li>${fact}</li>`).join('');
  el.footerNote.textContent = FORMSPREE_ENDPOINT
    ? 'Ответы сохраняются в этом браузере и отправляются автору сайта через сервис Formspree. Имя, почта и другие личные данные не запрашиваются.'
    : 'Ответы сохраняются только на этом устройстве и никуда не отправляются.';

  // Отправляем ответы, которым в прошлый раз не хватило сети.
  flushOutbox();
})();
