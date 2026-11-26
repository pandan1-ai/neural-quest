/* Neural Quest — completion tracking, badge logic, and dashboard rendering.
   Depends on: storage.js, content/lessons-meta.js (loaded before this file). */

const NQProgress = {
  _key: 'progress',

  _read() {
    // Backward-compatible: a browser with progress data saved before the
    // `started` field existed has `{completed}` with no `started` key at
    // all, which NQStorage.get's fallback doesn't fill in (the fallback only
    // applies when the whole key is missing, not when it's present but
    // missing a field) — normalize the shape here instead.
    const state = NQStorage.get(this._key, { completed: {}, started: {} });
    if (!state.completed) state.completed = {};
    if (!state.started) state.started = {};
    return state;
  },

  isComplete(lessonId) {
    return !!this._read().completed[lessonId];
  },

  /** Call once when a lesson page loads — the "abandoned lessons" signal
   *  (started but never completed) and per-lesson time-spent both depend on
   *  this being recorded before markComplete(). Only the first visit's
   *  timestamp is kept, so revisiting a completed lesson doesn't skew time-spent. */
  recordStart(lessonId) {
    const state = this._read();
    if (!state.started[lessonId]) {
      state.started[lessonId] = { at: new Date().toISOString() };
      NQStorage.set(this._key, state);
    }
  },

  markComplete(lessonId) {
    const state = this._read();
    if (!state.completed[lessonId]) {
      state.completed[lessonId] = { at: new Date().toISOString() };
      NQStorage.set(this._key, state);
    }
  },

  /** Seconds between first visiting and completing a lesson, or null if
   *  either timestamp is missing (e.g. data from before this tracking existed). */
  timeSpentSeconds(lessonId) {
    const state = this._read();
    const started = state.started[lessonId];
    const completed = state.completed[lessonId];
    if (!started || !completed) return null;
    return Math.round((new Date(completed.at) - new Date(started.at)) / 1000);
  },

  /** Lesson ids that were opened but never finished — a real "why" signal,
   *  not just a completion count. */
  abandonedLessonIds() {
    const state = this._read();
    return Object.keys(state.started).filter((id) => !state.completed[id]);
  },

  completedCount() {
    return NQ_LESSONS.filter((l) => this.isComplete(l.id)).length;
  },

  isUnlocked(order) {
    const lesson = NQ_LESSONS.find((l) => l.order === order);
    // Optional teacher-set pacing (mirrors the "Content Drip" pattern in real
    // open-source LMS platforms): a lesson with a future unlockDate stays
    // locked regardless of completion order. Omit the field to keep today's
    // instant-unlock-by-order behavior — fully backward-compatible.
    if (lesson && lesson.unlockDate && new Date(lesson.unlockDate) > new Date()) return false;
    if (order <= 1) return true;
    const prev = NQ_LESSONS.find((l) => l.order === order - 1);
    return prev ? this.isComplete(prev.id) : true;
  },

  allComplete() {
    return this.completedCount() === NQ_LESSONS.length;
  },

  earnedBadges() {
    return NQ_LESSONS.filter((l) => this.isComplete(l.id)).map((l) => l.badge);
  },

  /** Renders the dashboard (progress bar, lesson grid, badges) into the given container ids. */
  renderDashboard({ progressBarId, progressLabelId, lessonGridId, badgeRowId }) {
    const total = NQ_LESSONS.length;
    const done = this.completedCount();
    const pct = total ? Math.round((done / total) * 100) : 0;

    const fill = document.getElementById(progressBarId);
    if (fill) fill.style.width = pct + '%';

    const label = document.getElementById(progressLabelId);
    if (label) label.textContent = `${done} / ${total} modules complete`;

    const grid = document.getElementById(lessonGridId);
    if (grid) {
      grid.innerHTML = '';
      NQ_LESSONS.forEach((lesson) => {
        const complete = this.isComplete(lesson.id);
        const unlocked = complete || this.isUnlocked(lesson.order);
        const card = document.createElement(unlocked ? 'a' : 'div');
        card.className = 'lesson-card' + (complete ? ' is-complete' : '') + (unlocked ? '' : ' is-locked');
        if (unlocked) card.href = lesson.file;
        card.innerHTML = `
          <div class="index">${complete ? '✓' : String(lesson.order).padStart(2, '0')}</div>
          <div class="body">
            <h3>${lesson.title}</h3>
            <p>${lesson.description}</p>
          </div>
          ${unlocked ? '' : `<div class="status-check">${typeof NQIcons !== 'undefined' ? NQIcons.lock() : ''}</div>`}
        `;
        grid.appendChild(card);
      });
    }

    const badgeRow = document.getElementById(badgeRowId);
    if (badgeRow) {
      badgeRow.innerHTML = '';
      NQ_LESSONS.forEach((lesson) => {
        const earned = this.isComplete(lesson.id);
        const badge = document.createElement('span');
        badge.className = 'badge' + (earned ? ' is-earned' : '');
        badge.innerHTML = `<span class="icon">${lesson.badge.icon}</span> ${lesson.badge.name}`;
        badgeRow.appendChild(badge);
      });
    }
  },

  /** Renders a short comprehension check. questions: [{text, options, correctIndex}].
   *  Calls onAllCorrect() once every question has been answered correctly.
   *  Optional onScored(correctFirstTry, total) fires at the same time, reporting
   *  how many questions were right on the first attempt — used for the pre/post
   *  tutor-experiment quiz, where a real score (not eventual mastery) is the point. */
  renderCheck(containerId, questions, onAllCorrect, onScored) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const solved = new Array(questions.length).fill(false);
    const firstAttemptCorrect = new Array(questions.length).fill(null);

    questions.forEach((q, qi) => {
      const block = document.createElement('div');
      block.className = 'check-question';
      block.innerHTML = `<p class="q-text">${qi + 1}. ${q.text}</p><div class="check-options"></div><p class="check-status" aria-live="polite"></p>`;
      const optionsEl = block.querySelector('.check-options');
      const statusEl = block.querySelector('.check-status');

      q.options.forEach((optionText, oi) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'check-option';
        btn.textContent = optionText;
        btn.addEventListener('click', () => {
          const correct = oi === q.correctIndex;
          if (typeof NQEngagement !== 'undefined') NQEngagement.recordQuizAnswer(correct);
          if (firstAttemptCorrect[qi] === null) firstAttemptCorrect[qi] = correct;
          btn.classList.add(correct ? 'is-correct' : 'is-wrong');
          // Color alone isn't enough (WCAG 1.4.1) — a visible/announced text
          // equivalent covers screen-reader and color-blind students too.
          statusEl.textContent = correct ? '✓ Correct' : '✗ Not quite — try again';
          if (correct) {
            if (typeof NQSound !== 'undefined') NQSound.play('correct');
            Array.from(optionsEl.children).forEach((b) => (b.disabled = true));
            solved[qi] = true;
            if (solved.every(Boolean)) {
              if (typeof NQSound !== 'undefined') NQSound.play('complete');
              if (typeof onAllCorrect === 'function') onAllCorrect();
              if (typeof onScored === 'function') {
                onScored(firstAttemptCorrect.filter(Boolean).length, questions.length);
              }
            }
          } else {
            setTimeout(() => {
              btn.classList.remove('is-wrong');
              if (!solved[qi]) statusEl.textContent = '';
            }, 600);
          }
        });
        optionsEl.appendChild(btn);
      });

      container.appendChild(block);
    });
  },
};
