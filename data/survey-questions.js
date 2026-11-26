/* Neural Quest — the satisfaction/completion survey question set.
   Single source of truth: used by survey.html to render the form and by
   research.html / teacher.html to label the aggregated results consistently.
   Every question has a `type`: 'likert' (1-5 agreement, averaged into charts)
   or 'text' (open-ended feedback, collected as quotes, never averaged). */

const NQ_SURVEY_QUESTIONS = [
  {
    id: 'enjoyed',
    type: 'likert',
    text: 'I found this course enjoyable to work through.',
  },
  {
    id: 'sims_helped',
    type: 'likert',
    text: 'The simulations helped me understand neural networks better than a normal lecture would have.',
  },
  {
    id: 'pacing',
    type: 'likert',
    text: 'The pacing of the lessons felt right (not too fast, not too slow).',
  },
  {
    id: 'confidence',
    type: 'likert',
    text: 'I feel confident explaining what a neuron and a neural network are, in my own words.',
  },
  {
    id: 'voice_helped',
    type: 'likert',
    text: 'Talking to the AI voice assistant helped me understand the material better.',
  },
  {
    id: 'voice_personal_teacher',
    type: 'likert',
    text: 'Talking to the AI voice assistant felt like having my own teacher available any time I needed help.',
  },
  {
    id: 'recommend',
    type: 'likert',
    text: 'I would recommend this course to another student.',
  },
  {
    id: 'accessibility_used',
    type: 'likert',
    text: 'I used at least one accessibility feature during this course (read-aloud, dyslexia-friendly font, or large text).',
  },
  {
    id: 'accessibility_helped',
    type: 'likert',
    optional: true,
    text: "If you used one, the accessibility feature(s) made the course easier to follow. (Leave unanswered if you didn't use any.)",
  },
  {
    id: 'tutor_style_helped',
    type: 'likert',
    text: 'The way the AI tutor explained things (whether it answered directly or asked a guiding question first) helped me understand the material.',
  },
  {
    id: 'liked_most',
    type: 'text',
    text: 'What did you like most about this course? (optional)',
  },
  {
    id: 'ideas_feedback',
    type: 'text',
    text: 'Any ideas or feedback to make this course better? (optional)',
  },
];

const NQ_SURVEY_SCALE = [
  { value: 1, label: 'Strongly disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly agree' },
];
