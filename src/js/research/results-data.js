/* Neural Quest — results-data.js
   Placeholder until the real class of 25 runs the course and the teacher
   aggregates their exported survey results on teacher.html. That page has a
   "Generate results-data.js" button that outputs the exact object below,
   pre-filled with real numbers, ready to paste in here. Never fabricate
   numbers here — an honest "data collection in progress" placeholder is
   part of the scientific-methodology framing, not a gap to hide. */

const NQ_RESULTS = {
  hasRealData: false,
  collectedAt: null,
  totalStudents: 25,
  completedCount: null,
  completionRate: null,
  // Average Likert score (1-5) per NQ_SURVEY_QUESTIONS id, filled in after the run.
  perQuestionAverages: {
    enjoyed: null,
    sims_helped: null,
    pacing: null,
    confidence: null,
    voice_helped: null,
    voice_personal_teacher: null,
    recommend: null,
    accessibility_used: null,
    accessibility_helped: null,
    tutor_style_helped: null,
  },
  // Raw open-ended quotes per text-type question id, filled in after the run.
  feedbackHighlights: {
    liked_most: [],
    ideas_feedback: [],
  },
  // Descriptive comparison between students who did/didn't report using an
  // accessibility feature (accessibility_used >= 4). Small subgroup, not a
  // separately-powered sample — see research.html's stated caveat.
  accessibilitySubgroup: {
    usedCount: null, usedCompletionRate: null, usedAvgEnjoyed: null,
    notUsedCount: null, notUsedCompletionRate: null, notUsedAvgEnjoyed: null,
  },
  // The core experiment: Socratic vs. direct-answer tutoring, measured by the
  // pre/post concept quiz (data/tutor-quiz-questions.js) each student takes
  // before Lesson 1 and again on the survey page. gains/mannWhitney compare
  // the two groups' full distributions, not just their mean gain — see
  // src/js/research/stats.js.
  tutorExperiment: {
    socratic: { count: null, avgPreScore: null, avgPostScore: null, avgGain: null, gains: [] },
    direct: { count: null, avgPreScore: null, avgPostScore: null, avgGain: null, gains: [] },
    mannWhitney: null, // once real: includes medianA/medianB alongside u/pValue/rankBiserial
    medianDiffCI: null, // bootstrap CI on the median-gain difference — see src/js/research/stats.js
  },
  // Evidence of real usage (not just completion): per-lesson started/completed/
  // abandoned counts and average time-to-complete, plus tutor-question volume.
  usageEvidence: {
    lessonSummaries: [],
    totalTutorQuestions: null,
    avgTutorQuestionsPerStudent: null,
  },
};
