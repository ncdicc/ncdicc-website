(() => {
  const quiz = document.getElementById('quiz');
  const data = document.getElementById('quiz-data');
  if (!quiz || !data) return;

  const number = new Intl.NumberFormat('bn-BD');
  const labels = { a: 'ক', b: 'খ', c: 'গ', d: 'ঘ' };
  const element = (tag, className, text = '') => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  const button = (className, text, onClick) => {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  };

  let questions;
  try {
    const entries = JSON.parse(data.textContent);
    questions = Array.isArray(entries) ? entries.filter((entry) =>
      entry?.question && entry.a && entry.b && Object.hasOwn(labels, entry.answer) && entry[entry.answer]) : [];
  } catch {
    quiz.replaceChildren(element('p', 'empty', 'কুইজ লোড করা যায়নি।'));
    return;
  }
  if (!questions.length) {
    quiz.replaceChildren(element('p', 'empty', 'এখনো কোনো প্রশ্ন যোগ করা হয়নি।'));
    return;
  }

  let index = 0;
  let score = 0;
  const total = number.format(questions.length);
  function start() {
    index = 0;
    score = 0;
    showQuestion();
  }

  function showResults() {
    const card = element('section', 'q-end');
    const title = element('h2', '', 'কুইজ শেষ!');
    title.tabIndex = -1;
    const actions = element('div', 'q-count');
    actions.append(button('btn primary', 'আবার খেলুন', start));
    card.append(title, element('p', '', `${total}টি প্রশ্নের মধ্যে ${number.format(score)}টি সঠিক উত্তর।`), actions);
    quiz.replaceChildren(card);
    title.focus();
  }

  function showQuestion() {
    const question = questions[index];
    const card = element('section', 'q-card');
    const top = element('div', 'q-top', `প্রশ্ন ${number.format(index + 1)} / ${total}`);
    const progress = element('div', 'q-bar');
    progress.setAttribute('aria-hidden', 'true');
    const fill = element('i', '');
    fill.style.width = `${(index + 1) / questions.length * 100}%`;
    progress.append(fill);

    const title = element('h2', 'q-text', question.question);
    title.tabIndex = -1;
    const options = element('div', 'q-opts');
    const feedback = element('div', 'q-fb');
    const choices = new Map();
    for (const [key, label] of Object.entries(labels)) {
      if (!question[key]) continue;
      const choice = button('q-opt', '', () => selectAnswer(key));
      const badge = element('span', 'q-l', label);
      badge.setAttribute('aria-hidden', 'true');
      choice.append(badge, element('span', '', question[key]));
      choices.set(key, choice);
      options.append(choice);
    }

    function selectAnswer(selected) {
      for (const choice of choices.values()) choice.disabled = true;
      const correct = selected === question.answer;
      if (correct) score++;
      else choices.get(selected).classList.add('wrong');
      choices.get(question.answer).classList.add('right');

      const result = correct ? 'সঠিক উত্তর!' : `সঠিক উত্তর: ${question[question.answer]}।`;
      const message = element('p', correct ? 'ok' : 'no', [result, question.explanation].filter(Boolean).join(' '));
      message.id = 'quiz-feedback';
      const last = index + 1 === questions.length;
      const next = button('btn primary', last ? 'ফলাফল দেখুন' : 'পরের প্রশ্ন', () => {
        if (last) showResults();
        else {
          index++;
          showQuestion();
        }
      });
      next.setAttribute('aria-describedby', message.id);
      feedback.append(message, next);
      next.focus();
    }

    card.append(top, progress, title, options, feedback);
    quiz.replaceChildren(card);
    title.focus();
  }

  const intro = element('section', 'q-start');
  const actions = element('div', 'q-count');
  actions.append(button('btn primary', 'কুইজ শুরু করুন', start));
  intro.append(element('h2', '', 'আপনি কি প্রস্তুত?'), element('p', '', `মোট ${total}টি প্রশ্ন`), actions);
  quiz.replaceChildren(intro);
})();
