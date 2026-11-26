/* Neural Quest — architecture-diagram.js
   A clickable Student -> ... -> Local Data/Export flowchart. Each node's
   explanation names the real file(s) that implement it, so clicking through
   is a map of the actual codebase, not a marketing diagram. */

const NQ_ARCHITECTURE_NODES = [
  {
    label: 'Student',
    text: 'The person using the site in a browser — no account or login. Identified only by a short, self-generated anonymous code (src/js/core/participant.js), so no name or email is ever collected.',
  },
  {
    label: 'Neural Quest Interface',
    text: 'The plain HTML/CSS/JS pages themselves — lessons, dashboard, tutor, research pages. No framework, no build step; every page is a real file you can open directly.',
  },
  {
    label: 'Lesson Engine',
    text: 'src/js/core/progress.js and src/js/content/lessons-meta.js: tracks which lessons are started or completed, renders each comprehension check, and gates lesson-unlock order.',
  },
  {
    label: 'Neural Network Engine',
    text: 'src/js/sim/nn-engine.js: the real feedforward network every simulation actually runs — forward propagation, backpropagation, and gradient descent, hand-written with no ML library.',
  },
  {
    label: 'Tutor Retrieval System',
    text: 'src/js/robot/retrieval.js and tutor-modes.js: TF-IDF + cosine-similarity matching against a fixed, teacher-reviewed knowledge base, with a confidence threshold and an honest "I don\'t know" fallback below it.',
  },
  {
    label: 'Assessment',
    text: 'data/tutor-quiz-questions.js and survey.html: the parallel-form pre/post concept quiz and the satisfaction survey — the actual instruments this project\'s research data comes from.',
  },
  {
    label: 'Local Data / Export',
    text: 'src/js/core/storage.js: everything lives in this browser\'s localStorage only. The student controls export via a JSON download — nothing is sent to a server, ever.',
  },
];

const NQArchitectureDiagram = {
  init(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const flow = document.createElement('div');
    flow.className = 'pipeline-row';
    flow.setAttribute('role', 'group');
    flow.setAttribute('aria-label', 'System architecture — click a step to see what it does');

    const panel = document.createElement('p');
    panel.className = 'explain-text';
    panel.id = 'architecture-detail';
    panel.textContent = 'Click a step above to see what it actually does, and which file implements it.';

    NQ_ARCHITECTURE_NODES.forEach((node, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill pill-cyan';
      btn.style.cursor = 'pointer';
      btn.style.border = 'none';
      btn.style.font = 'inherit';
      btn.style.letterSpacing = 'inherit';
      btn.textContent = node.label;
      btn.setAttribute('aria-describedby', 'architecture-detail');
      btn.addEventListener('click', () => {
        flow.querySelectorAll('button').forEach((b) => b.classList.remove('pill-amber'));
        btn.classList.add('pill-amber');
        panel.textContent = node.text;
      });
      flow.appendChild(btn);
      if (i < NQ_ARCHITECTURE_NODES.length - 1) {
        const arrow = document.createElement('span');
        arrow.className = 'pipeline-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        flow.appendChild(arrow);
      }
    });

    container.appendChild(flow);
    container.appendChild(panel);
  },
};
