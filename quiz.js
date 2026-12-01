import { questions } from './quiz-perguntas.js';

const find = (id) => document.getElementById(`quiz-${id}`);
const ui = {
  app: find('app'), introScore: find('intro-score'), progress: find('progress'),
  question: find('question'), counter: find('counter'), theme: find('theme'),
  scenario: find('scenario'), prompt: find('prompt'), options: find('options'),
  feedback: find('feedback'), feedbackTitle: find('feedback-title'),
  feedbackText: find('feedback-text'), source: find('source'), prev: find('prev'),
  next: find('next'), steps: find('steps'), correct: find('correct'), reset: find('reset'),
  result: find('result'), resultTitle: find('result-title'), resultScore: find('result-score'),
  resultSummary: find('result-summary'), review: find('review'), reviewAll: find('review-all'),
  replay: find('replay'), viewResult: find('view-result'), storageNote: find('storage-note'),
};

const storageKey = 'sustentabilidade-quiz-v1';
const optionLetters = 'ABCD';
const total = questions.length;

function noteStorageUnavailable() {
  if (ui.storageNote) ui.storageNote.textContent = 'O progresso é mantido durante esta visita.';
}

function readProgress() {
  let stored;
  try {
    stored = localStorage.getItem(storageKey);
  } catch {
    noteStorageUnavailable();
    return null;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

function initialState() {
  const saved = readProgress();
  const answers = new Map();
  for (const question of questions) {
    const answer = saved?.answers?.[question.id];
    if (Number.isInteger(answer) && answer >= 0 && answer < question.options.length) {
      answers.set(question.id, answer);
    }
  }
  const savedIndex = questions.findIndex(({ id }) => id === saved?.questionId);
  return {
    answers,
    index: Math.max(0, savedIndex),
    showResult: saved?.showResult === true && answers.size === total,
  };
}

const state = initialState();

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      answers: Object.fromEntries(state.answers),
      questionId: questions[state.index].id,
      showResult: state.showResult,
    }));
  } catch {
    noteStorageUnavailable();
  }
}

function answerState(question) {
  if (!state.answers.has(question.id)) return 'unanswered';
  return state.answers.get(question.id) === question.answer ? 'correct' : 'incorrect';
}

function openQuestion(index) {
  state.index = index;
  state.showResult = false;
  save();
  render();
  ui.prompt.focus();
}

function button(className, label) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = label;
  return element;
}

const statusLabels = {
  correct: 'resposta correta',
  incorrect: 'resposta incorreta',
  unanswered: 'em aberto',
};

const stepGroups = new Map([['Contratações e ODS', []], ['Glossário', []]]);
const steps = questions.map(({ theme }, index) => {
  const step = button('quiz-step', String(index + 1));
  step.addEventListener('click', () => openQuestion(index));
  stepGroups.get(theme === 'Glossário' ? 'Glossário' : 'Contratações e ODS').push(step);
  return step;
});
for (const [label, buttons] of stepGroups) {
  if (!buttons.length) continue;
  const group = document.createElement('div');
  group.className = 'quiz-step-group';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  const title = document.createElement('p');
  title.className = 'quiz-step-group-label';
  title.textContent = label;
  const grid = document.createElement('div');
  grid.className = 'quiz-step-grid';
  grid.append(...buttons);
  group.append(title, grid);
  ui.steps.append(group);
}

function renderProgress(correct) {
  const answered = state.answers.size;
  ui.introScore.textContent = `${answered} de ${total} respondidas`;
  ui.progress.max = total;
  ui.progress.value = answered;
  ui.correct.textContent = `${correct} ${correct === 1 ? 'acerto' : 'acertos'}`;
  ui.reset.disabled = answered === 0 && state.index === 0;
  if (ui.viewResult) ui.viewResult.hidden = state.showResult || answered !== total || state.index === total - 1;
  steps.forEach((step, index) => {
    const status = answerState(questions[index]);
    step.dataset.state = status;
    step.setAttribute('aria-label', `Pergunta ${index + 1}, ${statusLabels[status]}`);
    if (!state.showResult && index === state.index) {
      step.setAttribute('aria-current', 'step');
    } else {
      step.removeAttribute('aria-current');
    }
  });
}

function chooseAnswer(question, index) {
  if (state.answers.has(question.id) || questions[state.index] !== question) return;
  state.answers.set(question.id, index);
  save();
  render();
  ui.feedback.focus();
}

function renderOptions(question, selected) {
  const answered = selected !== undefined;
  ui.options.replaceChildren(...question.options.map((option, index) => {
    const element = button('quiz-option', '');
    const letter = document.createElement('span');
    letter.className = 'quiz-option-letter';
    letter.textContent = optionLetters[index];
    letter.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'quiz-option-text';
    label.textContent = option;
    element.append(letter, label);
    if (answered) {
      element.disabled = true;
      if (index === question.answer) {
        element.dataset.state = 'correct';
        element.setAttribute('aria-label', `${option} (${selected === index ? 'sua resposta, correta' : 'resposta correta'})`);
        letter.textContent = '✓';
      } else if (index === selected) {
        element.dataset.state = 'incorrect';
        element.setAttribute('aria-label', `${option} (sua resposta, incorreta)`);
        letter.textContent = '×';
      }
    } else {
      element.addEventListener('click', () => chooseAnswer(question, index));
    }
    return element;
  }));
}

function renderQuestion() {
  const question = questions[state.index];
  const selected = state.answers.get(question.id);
  const answered = selected !== undefined;
  const last = state.index === total - 1;

  ui.counter.textContent = `Pergunta ${state.index + 1} de ${total}`;
  ui.theme.textContent = question.theme;
  ui.scenario.textContent = question.scenario;
  ui.prompt.textContent = question.prompt;
  renderOptions(question, selected);
  ui.feedback.hidden = !answered;
  if (answered) {
    const status = answerState(question);
    ui.feedback.dataset.state = status;
    ui.feedbackTitle.textContent = status === 'correct' ? 'Você acertou' : 'Resposta incorreta';
    ui.feedbackText.textContent = question.feedback;
    ui.source.href = question.source.href;
    ui.source.textContent = question.source.label;
  }

  ui.prev.disabled = state.index === 0;
  ui.next.disabled = !answered;
  ui.next.textContent = 'Próxima pergunta';
  if (last && answered) {
    ui.next.textContent = state.answers.size === total ? 'Ver resultado' : 'Ir para pergunta em aberto';
  }
}

function renderResult(correct) {
  ui.resultScore.textContent = `${correct} de ${total} acertos`;
  ui.resultSummary.textContent = correct === total
    ? 'Você acertou todas as perguntas. Revise as respostas para consultar as referências.'
    : 'Revise as respostas para ver as explicações e consultar os materiais do portal.';
  ui.review.replaceChildren(...questions.map((question, index) => {
    const status = answerState(question);
    const item = document.createElement('li');
    const review = button('quiz-review-button', `${index + 1}. ${question.theme} · ${statusLabels[status]}`);
    review.dataset.state = status;
    review.addEventListener('click', () => openQuestion(index));
    item.append(review);
    return item;
  }));
}

function render() {
  const correct = questions.filter((question) => answerState(question) === 'correct').length;
  renderProgress(correct);
  ui.question.hidden = state.showResult;
  ui.result.hidden = !state.showResult;
  if (state.showResult) renderResult(correct);
  else renderQuestion();
}

function nextQuestion() {
  if (!state.answers.has(questions[state.index].id)) return;
  if (state.index < total - 1) {
    openQuestion(state.index + 1);
    return;
  }
  const pending = questions.findIndex(({ id }) => !state.answers.has(id));
  if (pending >= 0) {
    openQuestion(pending);
    return;
  }
  openResult();
}

function openResult() {
  if (state.answers.size !== total || state.showResult) return;
  state.showResult = true;
  save();
  render();
  ui.resultTitle.focus();
}

function reset() {
  if (state.answers.size && !window.confirm('Reiniciar o quiz? Suas respostas salvas serão apagadas.')) return;
  state.answers.clear();
  openQuestion(0);
}

ui.feedback.tabIndex = -1;
ui.prev.addEventListener('click', () => openQuestion(state.index - 1));
ui.next.addEventListener('click', nextQuestion);
ui.viewResult?.addEventListener('click', openResult);
ui.reset.addEventListener('click', reset);
ui.replay.addEventListener('click', reset);
ui.reviewAll.addEventListener('click', () => openQuestion(0));
render();
ui.app.hidden = false;
