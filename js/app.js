import { RubiksCube3D, invertMove, parseMoves } from './cubeEngine.js';
import { UNITS, getAllLessons } from './curriculum.js';
import { sound, launchConfetti } from './sound.js';

const STORAGE_KEY = 'cubelingo_progress_v1';

const MOVE_SUBLABELS = {
  R: 'Right ↻', "R'": 'Right ↺', R2: 'Right 180°',
  L: 'Left ↻', "L'": 'Left ↺', L2: 'Left 180°',
  U: 'Top ↻', "U'": 'Top ↺', U2: 'Top 180°',
  D: 'Bot ↻', "D'": 'Bot ↺', D2: 'Bot 180°',
  F: 'Front ↻', "F'": 'Front ↺', F2: 'Front 180°',
  B: 'Back ↻', "B'": 'Back ↺', B2: 'Back 180°',
};

// =========================================================
// PROGRESS STATE
// =========================================================
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        xp: parsed.xp || 0,
        streak: parsed.streak || 1,
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      };
    }
  } catch {}
  return { xp: 0, streak: 1, completed: [] };
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {}
}

const progress = loadProgress();
const allLessons = getAllLessons();

// =========================================================
// DOM REFERENCES
// =========================================================
const views = {
  path: document.getElementById('view-path'),
  lesson: document.getElementById('view-lesson'),
  sandbox: document.getElementById('view-sandbox'),
  cheatsheet: document.getElementById('view-cheatsheet'),
};

const navTabs = Array.from(document.querySelectorAll('.nav-tab'));
const statStreak = document.getElementById('stat-streak');
const statXp = document.getElementById('stat-xp');
const statDone = document.getElementById('stat-done');
const soundToggleBtn = document.getElementById('sound-toggle');
const heroContinueBtn = document.getElementById('hero-continue');
const unitsContainer = document.getElementById('units-container');

// Lesson UI
const lessonProgressFill = document.getElementById('lesson-progress-fill');
const lessonStepCount = document.getElementById('lesson-step-count');
const lessonCubeBadge = document.getElementById('lesson-cube-badge');
const lessonDemoControls = document.getElementById('lesson-demo-controls');
const lessonPlayDemoBtn = document.getElementById('lesson-play-demo');
const lessonSpeedToggleBtn = document.getElementById('lesson-speed-toggle');
const lessonMovePad = document.getElementById('lesson-move-pad');
const lessonMoveButtons = document.getElementById('lesson-move-buttons');
const lessonUnitTag = document.getElementById('lesson-unit-tag');
const lessonStepTitle = document.getElementById('lesson-step-title');
const lessonExplanation = document.getElementById('lesson-explanation');
const lessonWhyBox = document.getElementById('lesson-why-box');
const lessonWhyText = document.getElementById('lesson-why-text');
const lessonSequenceBox = document.getElementById('lesson-sequence-box');
const lessonSequenceStatus = document.getElementById('lesson-sequence-status');
const lessonSequencePills = document.getElementById('lesson-sequence-pills');
const lessonQuizOptions = document.getElementById('lesson-quiz-options');
const lessonIdentifyBox = document.getElementById('lesson-identify-box');
const lessonIdentifyPrompt = document.getElementById('lesson-identify-prompt');
const lessonFooter = document.getElementById('lesson-footer');
const feedbackIcon = document.getElementById('feedback-icon');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackDetail = document.getElementById('feedback-detail');
const lessonPrevBtn = document.getElementById('lesson-prev-btn');
const lessonNextBtn = document.getElementById('lesson-next-btn');

// Complete modal
const completeModal = document.getElementById('complete-modal');
const completeTitle = document.getElementById('complete-title');
const completeXp = document.getElementById('complete-xp');
const completeStreak = document.getElementById('complete-streak');

// =========================================================
// 3D CUBES
// =========================================================
const heroCube = new RubiksCube3D(document.getElementById('hero-cube-mount'), {
  mini: true,
  rotX: -24,
  rotY: -36,
});

const lessonCube = new RubiksCube3D(document.getElementById('lesson-cube-mount'), {
  animMs: 420,
  rotX: -26,
  rotY: -34,
});

const sandboxCube = new RubiksCube3D(document.getElementById('sandbox-cube-mount'), {
  animMs: 260,
  rotX: -26,
  rotY: -34,
});

// =========================================================
// NAVIGATION & STATS
// =========================================================
function updateStatsUI() {
  statStreak.textContent = String(progress.streak);
  statXp.textContent = `${progress.xp} XP`;
  statDone.textContent = `${progress.completed.length}/${allLessons.length}`;

  const nextLesson = allLessons.find((l) => !progress.completed.includes(l.id)) || allLessons[0];
  heroContinueBtn.textContent =
    progress.completed.length === 0
      ? 'Start Lesson 1'
      : progress.completed.length >= allLessons.length
      ? 'Replay From Start'
      : `Continue: ${nextLesson.title}`;
  heroContinueBtn.onclick = () => startLesson(nextLesson.id);
}

function showView(viewKey) {
  Object.entries(views).forEach(([k, el]) => {
    el.classList.toggle('active', k === viewKey);
  });
  navTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewKey);
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

navTabs.forEach((btn) => {
  btn.addEventListener('click', () => showView(btn.dataset.view));
});

document.getElementById('nav-home').addEventListener('click', () => showView('path'));
document.getElementById('hero-sandbox').addEventListener('click', () => showView('sandbox'));

soundToggleBtn.addEventListener('click', () => {
  const muted = sound.toggleMute();
  soundToggleBtn.textContent = muted ? '🔇' : '🔊';
});

// =========================================================
// WINDING LEARNING PATH RENDERER
// =========================================================
function renderPath() {
  unitsContainer.innerHTML = '';
  const nextIncompleteId = (allLessons.find((l) => !progress.completed.includes(l.id)) || allLessons[0]).id;
  const offsets = [0, 48, 0, -48];
  let globalIdx = 0;

  UNITS.forEach((unit) => {
    const block = document.createElement('div');
    block.className = 'unit-block';

    const doneInUnit = unit.lessons.filter((l) => progress.completed.includes(l.id)).length;
    block.innerHTML = `
      <div class="unit-banner ${unit.colorClass}">
        <div>
          <div class="unit-banner-label">Unit ${unit.number} • ${doneInUnit}/${unit.lessons.length} complete</div>
          <h2>${unit.title}</h2>
          <p>${unit.subtitle}</p>
        </div>
      </div>
      <div class="unit-nodes"></div>
    `;

    const nodesWrap = block.querySelector('.unit-nodes');

    unit.lessons.forEach((lesson) => {
      const isDone = progress.completed.includes(lesson.id);
      const isCurrent = lesson.id === nextIncompleteId;
      const stateClass = isDone ? 'done' : isCurrent ? 'current' : 'available';
      const shiftX = offsets[globalIdx % offsets.length];
      globalIdx++;

      const row = document.createElement('div');
      row.className = 'lesson-node-wrap';
      row.style.transform = `translateX(${shiftX}px)`;

      row.innerHTML = `
        <button class="lesson-node-btn ${stateClass}" aria-label="Start ${lesson.title}">
          ${isDone ? '⭐' : lesson.icon}
        </button>
        <button class="lesson-node-card">
          <div class="ln-meta">
            <span>${isDone ? 'Completed' : isCurrent ? 'Up Next' : 'Open'}</span>
            <span>+${lesson.xp} XP</span>
          </div>
          <div class="ln-title">${lesson.title}</div>
          <div class="ln-desc">${lesson.desc}</div>
        </button>
      `;

      row.querySelector('.lesson-node-btn').addEventListener('click', () => startLesson(lesson.id));
      row.querySelector('.lesson-node-card').addEventListener('click', () => startLesson(lesson.id));
      nodesWrap.appendChild(row);
    });

    unitsContainer.appendChild(block);
  });
}

// =========================================================
// INTERACTIVE LESSON RUNNER
// =========================================================
let activeLesson = null;
let stepIndex = 0;
let stepCompleted = false;
let practiceCursor = 0;
let demoSpeed = 'slow'; // slow (560ms) | normal (280ms)
let hintActive = false;

function startLesson(lessonId) {
  const found = allLessons.find((l) => l.id === lessonId);
  if (!found) return;
  activeLesson = found;
  stepIndex = 0;
  showView('lesson');
  renderLessonStep();
}

function setFooterFeedback(state, title = '', detail = '') {
  lessonFooter.classList.remove('state-correct', 'state-wrong');
  if (state === 'correct') {
    lessonFooter.classList.add('state-correct');
    feedbackIcon.textContent = '✅';
  } else if (state === 'wrong') {
    lessonFooter.classList.add('state-wrong');
    feedbackIcon.textContent = '💡';
  } else {
    feedbackIcon.textContent = '';
  }
  feedbackTitle.textContent = title;
  feedbackDetail.textContent = detail;
}

function setupCubeForStep(step) {
  lessonCube.resetCamera();
  lessonCube.resetSolved();
  if (step.setup) {
    lessonCube.applyInstant(step.setup);
  }
  lessonCube.setVisualFilters({
    maskFn: step.mask || null,
    highlightFn: step.highlight || null,
    interactiveStickers: step.type === 'identify',
  });
}

function renderLessonStep() {
  const step = activeLesson.steps[stepIndex];
  const total = activeLesson.steps.length;

  stepCompleted = step.type === 'explain';
  practiceCursor = 0;
  hintActive = false;

  // Progress bar
  const pct = Math.round(((stepIndex + (stepCompleted ? 0.5 : 0.15)) / total) * 100);
  lessonProgressFill.style.width = `${pct}%`;
  lessonStepCount.textContent = `${stepIndex + 1} / ${total}`;
  lessonUnitTag.textContent = `UNIT ${activeLesson.unit.number} • ${activeLesson.title}`;
  lessonStepTitle.textContent = step.title;
  lessonCubeBadge.textContent = step.cubeBadge || 'INTERACTIVE 3D CUBE';

  // Explanation & Why box
  lessonExplanation.innerHTML = step.body || '';
  if (step.why) {
    lessonWhyBox.classList.remove('hidden');
    lessonWhyText.textContent = step.why;
  } else {
    lessonWhyBox.classList.add('hidden');
  }

  // Demo controls
  if (step.demo) {
    lessonDemoControls.classList.remove('hidden');
  } else {
    lessonDemoControls.classList.add('hidden');
  }

  // Hide interactive blocks by default
  lessonMovePad.classList.add('hidden');
  lessonSequenceBox.classList.add('hidden');
  lessonQuizOptions.classList.add('hidden');
  lessonIdentifyBox.classList.add('hidden');

  setFooterFeedback('neutral');
  lessonPrevBtn.classList.toggle('hidden', stepIndex === 0);
  lessonNextBtn.textContent = stepIndex === total - 1 ? 'Finish Lesson 🎉' : 'Continue';
  lessonNextBtn.disabled = !stepCompleted;

  // Configure 3D cube
  setupCubeForStep(step);

  // Step-specific UI
  if (step.type === 'identify') {
    lessonIdentifyBox.classList.remove('hidden');
    lessonIdentifyPrompt.textContent = step.prompt;
    lessonCube.onStickerClick = (info) => {
      if (stepCompleted) return;
      if (step.validate(info)) {
        stepCompleted = true;
        sound.playCorrect();
        setFooterFeedback('correct', 'Awesome!', step.successMsg);
        lessonNextBtn.disabled = false;
        lessonProgressFill.style.width = `${Math.round(((stepIndex + 1) / total) * 100)}%`;
      } else {
        sound.playWrong();
        setFooterFeedback('wrong', 'Try again!', step.failMsg);
      }
    };
  } else {
    lessonCube.onStickerClick = null;
  }

  if (step.type === 'quiz') {
    lessonQuizOptions.classList.remove('hidden');
    lessonQuizOptions.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    step.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${optText}</span>`;
      btn.addEventListener('click', () => {
        if (stepCompleted) return;
        if (idx === step.correctIndex) {
          btn.classList.add('correct');
          stepCompleted = true;
          sound.playCorrect();
          setFooterFeedback('correct', 'Spot on!', step.correctFeedback);
          lessonNextBtn.disabled = false;
          lessonProgressFill.style.width = `${Math.round(((stepIndex + 1) / total) * 100)}%`;
          lessonQuizOptions.querySelectorAll('.quiz-opt').forEach((b) => (b.disabled = true));
        } else {
          btn.classList.add('wrong');
          sound.playWrong();
          setFooterFeedback('wrong', 'Not quite—give it another shot!', step.wrongFeedback);
        }
      });
      lessonQuizOptions.appendChild(btn);
    });
  }

  if (step.type === 'practice') {
    lessonMovePad.classList.remove('hidden');
    lessonSequenceBox.classList.remove('hidden');
    renderPracticeSequence(step);
    renderPracticeMoveButtons(step);
  }
}

function renderPracticeSequence(step) {
  lessonSequencePills.innerHTML = '';
  step.targetMoves.forEach((m, idx) => {
    const pill = document.createElement('span');
    pill.className = 'seq-pill';
    if (idx < practiceCursor) pill.classList.add('done');
    else if (idx === practiceCursor) pill.classList.add('current');
    pill.textContent = m;
    lessonSequencePills.appendChild(pill);
  });

  if (practiceCursor >= step.targetMoves.length) {
    lessonSequenceStatus.textContent = 'Complete!';
  } else {
    lessonSequenceStatus.textContent = `Next move: ${step.targetMoves[practiceCursor]}`;
  }
}

function renderPracticeMoveButtons(step) {
  lessonMoveButtons.innerHTML = '';
  const nextExpected = step.targetMoves[practiceCursor];

  step.allowedMoves.forEach((m) => {
    const btn = document.createElement('button');
    btn.className = `move-btn${hintActive && m === nextExpected ? ' hint-glow' : ''}`;
    btn.innerHTML = `<span>${m}</span><small>${MOVE_SUBLABELS[m] || ''}</small>`;
    btn.addEventListener('click', async () => {
      if (stepCompleted || lessonCube.animating) return;
      const expected = step.targetMoves[practiceCursor];
      if (m === expected) {
        hintActive = false;
        setFooterFeedback('neutral');
        practiceCursor++;
        renderPracticeSequence(step);
        renderPracticeMoveButtons(step);
        await lessonCube.animateMoves(m, { speedMs: demoSpeed === 'slow' ? 420 : 240 });

        if (practiceCursor >= step.targetMoves.length) {
          stepCompleted = true;
          sound.playCorrect();
          setFooterFeedback('correct', 'Nailed it!', 'Watch how cleanly that moved the pieces into place.');
          lessonNextBtn.disabled = false;
          const total = activeLesson.steps.length;
          lessonProgressFill.style.width = `${Math.round(((stepIndex + 1) / total) * 100)}%`;
        }
      } else {
        sound.playWrong();
        setFooterFeedback('wrong', `Look for ${expected}`, `Tap ${expected} (${MOVE_SUBLABELS[expected] || expected}) next—or click Hint to highlight it!`);
      }
    });
    lessonMoveButtons.appendChild(btn);
  });
}

// Lesson helper buttons
document.getElementById('lesson-exit').addEventListener('click', () => {
  showView('path');
});

document.getElementById('lesson-view-reset').addEventListener('click', () => lessonCube.resetCamera());
document.getElementById('lesson-view-bottom').addEventListener('click', () => lessonCube.setCamera(55, -34));

lessonSpeedToggleBtn.addEventListener('click', () => {
  demoSpeed = demoSpeed === 'slow' ? 'normal' : 'slow';
  lessonSpeedToggleBtn.textContent = `Speed: ${demoSpeed === 'slow' ? 'Slow' : 'Normal'}`;
});

lessonPlayDemoBtn.addEventListener('click', async () => {
  if (!activeLesson || lessonCube.animating) return;
  const step = activeLesson.steps[stepIndex];
  if (!step.demo) return;
  lessonPlayDemoBtn.disabled = true;
  setupCubeForStep(step);
  await new Promise((r) => setTimeout(r, 180));
  await lessonCube.animateMoves(step.demo, { speedMs: demoSpeed === 'slow' ? 620 : 300 });
  lessonPlayDemoBtn.disabled = false;
});

document.getElementById('lesson-hint-btn').addEventListener('click', () => {
  if (!activeLesson) return;
  const step = activeLesson.steps[stepIndex];
  if (step.type !== 'practice' || stepCompleted) return;
  hintActive = true;
  renderPracticeMoveButtons(step);
  const nextM = step.targetMoves[practiceCursor];
  setFooterFeedback('neutral', `Hint: tap ${nextM}`, `It's highlighted in green below (${MOVE_SUBLABELS[nextM] || nextM}).`);
});

document.getElementById('lesson-reset-step').addEventListener('click', () => {
  if (!activeLesson) return;
  renderLessonStep();
});

lessonPrevBtn.addEventListener('click', () => {
  if (stepIndex > 0) {
    stepIndex--;
    renderLessonStep();
  }
});

lessonNextBtn.addEventListener('click', () => {
  if (!activeLesson || !stepCompleted) return;
  if (stepIndex < activeLesson.steps.length - 1) {
    stepIndex++;
    renderLessonStep();
  } else {
    finishLesson();
  }
});

function finishLesson() {
  const alreadyDone = progress.completed.includes(activeLesson.id);
  const earnedXp = alreadyDone ? Math.round(activeLesson.xp * 0.5) : activeLesson.xp;
  progress.xp += earnedXp;
  if (!alreadyDone) {
    progress.completed.push(activeLesson.id);
  }
  saveProgress();
  updateStatsUI();
  renderPath();

  completeTitle.textContent = `${activeLesson.title} Complete!`;
  completeXp.textContent = `+${earnedXp} XP`;
  completeStreak.textContent = `🔥 ${progress.streak}`;
  completeModal.classList.remove('hidden');

  sound.playFanfare();
  launchConfetti();
}

document.getElementById('complete-continue').addEventListener('click', () => {
  completeModal.classList.add('hidden');
  showView('path');
});

document.getElementById('complete-replay').addEventListener('click', () => {
  completeModal.classList.add('hidden');
  if (activeLesson) startLesson(activeLesson.id);
});

// =========================================================
// 3D SANDBOX CONTROLLER
// =========================================================
const sandboxHistory = [];
const sandboxHistoryEl = document.getElementById('sandbox-history-list');
const sandboxMoveBtnsWrap = document.getElementById('sandbox-move-buttons');
const sbSpeedBtn = document.getElementById('sb-speed-btn');
let sbSlow = false;

function updateSandboxHistory() {
  if (sandboxHistory.length === 0) {
    sandboxHistoryEl.textContent = 'Solved! Try a move or scramble.';
  } else {
    sandboxHistoryEl.textContent = sandboxHistory.slice(-24).join(' ');
  }
}

const ALL_BASIC_MOVES = ['R', "R'", 'U', "U'", 'F', "F'", 'L', "L'", 'D', "D'", 'B', "B'"];
ALL_BASIC_MOVES.forEach((m) => {
  const btn = document.createElement('button');
  btn.className = 'move-btn';
  btn.innerHTML = `<span>${m}</span><small>${MOVE_SUBLABELS[m]}</small>`;
  btn.addEventListener('click', () => {
    sandboxHistory.push(m);
    updateSandboxHistory();
    sandboxCube.animateMoves(m, { speedMs: sbSlow ? 520 : 230 });
  });
  sandboxMoveBtnsWrap.appendChild(btn);
});

document.getElementById('sb-view-reset').addEventListener('click', () => sandboxCube.resetCamera());
sbSpeedBtn.addEventListener('click', () => {
  sbSlow = !sbSlow;
  sbSpeedBtn.textContent = `Speed: ${sbSlow ? 'Slow' : 'Normal'}`;
});

document.getElementById('sb-solve').addEventListener('click', () => {
  sandboxHistory.length = 0;
  sandboxCube.resetSolved();
  updateSandboxHistory();
  sound.playCorrect();
});

document.getElementById('sb-undo').addEventListener('click', () => {
  if (sandboxHistory.length === 0 || sandboxCube.animating) return;
  const last = sandboxHistory.pop();
  updateSandboxHistory();
  sandboxCube.animateMoves(invertMove(last), { speedMs: sbSlow ? 420 : 210 });
});

document.getElementById('sb-scramble').addEventListener('click', () => {
  if (sandboxCube.animating) return;
  const faces = ['R', 'L', 'U', 'D', 'F', 'B'];
  const mods = ['', "'", '2'];
  const seq = [];
  let prev = '';
  for (let i = 0; i < 14; i++) {
    let f = faces[Math.floor(Math.random() * faces.length)];
    while (f === prev) f = faces[Math.floor(Math.random() * faces.length)];
    prev = f;
    const move = f + mods[Math.floor(Math.random() * mods.length)];
    seq.push(move);
    sandboxHistory.push(move);
  }
  updateSandboxHistory();
  sandboxCube.animateMoves(seq, { speedMs: 110 });
});

document.querySelectorAll('#sandbox-triggers .trigger-card').forEach((card) => {
  card.addEventListener('click', () => {
    if (sandboxCube.animating) return;
    const moves = parseMoves(card.dataset.alg);
    sandboxHistory.push(...moves);
    updateSandboxHistory();
    sandboxCube.animateMoves(moves, { speedMs: sbSlow ? 560 : 280 });
  });
});

// =========================================================
// INITIALIZE APP
// =========================================================
updateStatsUI();
renderPath();
