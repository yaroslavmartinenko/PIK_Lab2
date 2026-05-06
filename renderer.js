const QUESTIONS = [
  'Які ігрові жанри вам найбільше подобаються і чому?',
  'Скільки годин на тиждень ви витрачаєте на ігри та на яких платформах?',
  'Яка гра справила на вас найбільше враження і що саме вас захопило?',
  'Як ви ставитесь до монетизації в іграх (DLC, мікротранзакції, battle pass)?',
  'Які тенденції в ігровій індустрії вас найбільше хвилюють або надихають?',
];

const CIRCUMFERENCE = 2 * Math.PI * 18; // r=18

const form       = document.getElementById('surveyForm');
const submitBtn  = document.getElementById('submitBtn');
const clearBtn   = document.getElementById('clearBtn');
const ringFill   = document.getElementById('ringFill');
const progressBar   = document.getElementById('progressBar');
const progressLabel = document.getElementById('progressLabel');
const toast      = document.getElementById('toast');
const toastMsg   = document.getElementById('toastMessage');

const cards    = [...document.querySelectorAll('.question-card')];
const inputs   = [...document.querySelectorAll('.q-input')];
const counters = [...document.querySelectorAll('.char-count')];

// ── Character counters & progress ──────────────────────────────────────────
function updateProgress() {
  const filled = inputs.filter(i => i.value.trim().length > 0).length;
  const pct    = filled / QUESTIONS.length;

  progressLabel.textContent = `${filled}/${QUESTIONS.length}`;
  progressBar.style.width   = `${pct * 100}%`;
  ringFill.style.strokeDashoffset = CIRCUMFERENCE * (1 - pct);
}

inputs.forEach((input, idx) => {
  input.addEventListener('input', () => {
    const len = input.value.length;
    counters[idx].textContent = len;
    counters[idx].parentElement.classList.toggle('warn', len > 300);
    updateProgress();
  });

  input.addEventListener('focus', () => {
    cards[idx].classList.add('focused');
  });
  input.addEventListener('blur', () => {
    cards[idx].classList.remove('focused');
  });
});

updateProgress();

// ── Clear ──────────────────────────────────────────────────────────────────
clearBtn.addEventListener('click', () => {
  if (!inputs.some(i => i.value.trim())) return;
  inputs.forEach((inp, i) => {
    inp.value = '';
    counters[i].textContent = '0';
    counters[i].parentElement.classList.remove('warn');
  });
  updateProgress();
});

// ── Submit ─────────────────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const answers = QUESTIONS.map((q, i) => ({
    question: q,
    answer:   inputs[i].value.trim(),
  }));

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="btn-icon">⏳</span> Збереження…';

  try {
    const result = await window.electronAPI.saveAnswers(answers);

    if (result.success) {
      showToast(`✅ Збережено: ${result.filePath}`);
    } else {
      showToast('Збереження скасовано', false);
    }
  } catch (err) {
    showToast('Помилка збереження', false);
    console.error(err);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span class="btn-icon">💾</span> Зберегти відповіді';
  }
});

// ── Toast helper ───────────────────────────────────────────────────────────
let toastTimer;
function showToast(message, success = true) {
  toastMsg.textContent = message;
  toast.style.borderColor = success
    ? 'rgba(52, 211, 153, 0.35)'
    : 'rgba(248, 113, 113, 0.35)';
  toast.style.color = success ? 'var(--success)' : 'var(--danger)';

  clearTimeout(toastTimer);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}
