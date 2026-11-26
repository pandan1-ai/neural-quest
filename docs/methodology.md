# Neural Quest — Research Methodology

Full formal title: **Neural Quest: Engineering and Experimental Evaluation of an
Interactive AI Learning Environment for High-School Students.**
Submission for the Emirates Young Scientist Competition (EYSC) 2026, NSTI Festival,
Technology category, Senior Level (Grades 9–12).

## Research question

**Primary:** To what extent does a simulation-driven interactive course improve
high-school students' understanding of fundamental neural-network concepts?

**Secondary:** Does Socratic AI tutoring (a guiding question first) produce greater
learning gains than direct-answer tutoring? This is measured with a real pre/post design,
not just a satisfaction question, and is this project's core Methodology contribution.

**A note on the primary question's wording:** an earlier draft asked whether this course
"replaces lecture-based instruction" better than typical STEM teaching. That comparison
isn't actually supportable — there is no lecture-taught control group, so nothing in this
design can establish that Neural Quest outperforms lecture-based instruction, only that
students who take it show some measured change. The question above is the version this
study's actual design can honestly answer; the old framing is kept here, struck through in
spirit, as a record of the methodology review that caught it.

## Hypotheses

- **H1 (primary):** Students will demonstrate an increase in their mean post-course
  concept-quiz score relative to their mean pre-course score.
- **H2 (secondary):** Students assigned the Socratic tutor style will show a larger gain
  from pre-course to post-course concept-quiz score than students assigned the direct-answer
  style.

Both hypotheses use the same operational definition of "gain," fixed here before any real
data is collected rather than chosen after seeing the results: **gain = (post-course score
÷ post-course total) − (pre-course score ÷ pre-course total)**, computed per student. This
exact procedure is implemented once, in `teacher.html`'s `computeTutorExperiment()`, so
every student's gain is calculated identically rather than by hand.

## Analysis plan (specified before data collection)

Fixing these choices now, before the class runs the course, is what keeps them from being
picked to fit whatever the results turn out to be:

- **H1** is evaluated by comparing the class's mean pre-course and post-course concept-quiz
  scores (see the gain definition above). No inferential test is claimed for H1 — with one
  group and no control, this is a descriptive before/after comparison, not a hypothesis test.
- **H2** is evaluated with a Mann-Whitney U test, used as an **exploratory** comparison of
  the Socratic and direct-answer groups' full gain distributions — not a confirmatory test.
  Reported together, not the p-value alone: each group's **median** gain, the U statistic,
  an exact two-sided **p-value** (computed by full permutation enumeration at this class
  size — see `src/js/research/stats.js`), the rank-biserial **effect size**, and a 95%
  **bootstrap confidence interval** on the median-gain difference. Interpretation is fixed
  now, before data exists, specifically to prevent post-hoc spin either direction: a
  non-significant p-value will **not** be reported as "no difference exists" — at roughly
  12–13 students per group, it may simply mean the study lacked the power to detect a real,
  modest difference. A significant p-value will **not** be reported as "Socratic tutoring is
  proven effective" — only as what this specific class's data showed, under this specific
  design.
- **Accessibility-feature usage and student-reported experience** are summarized
  descriptively (usage rate, completion rate, enjoyment score by subgroup) — this is
  explicitly not a statistical impact analysis, and subgroup findings are not treated as
  independently-powered conclusions, since only some students are expected to use or need
  these features.
- **Usage evidence** (time-to-complete, lessons abandoned, tutor-question counts) is
  reported descriptively, to help explain the results above, not as a separate hypothesis
  test.

## Why this question, and why AI

The topic — neural networks — was chosen because it connects directly to the UAE National
AI Strategy 2031: understanding how AI actually works, not just using AI tools, is a
genuine national skills priority. The *method of teaching it* was chosen to be the actual
experiment, because it produces original, first-hand data (this specific class's real
completion and satisfaction numbers) rather than a synthetic demo with no measurable
outcome.

## Participants

25 students in the author's own high-school class, Senior Level (Grades 9–12), UAE.
Participation in the course was part of normal class activity; participation in the
optional satisfaction survey was voluntary. Basic teacher/parent consent for using
anonymized, aggregated survey responses in this research submission should be obtained
before the class run, since this constitutes human-subjects data collection.

## Procedure

1. On first visit, each student receives a randomly-generated, anonymous participant code
   (`Math.random()`-seeded, no name or email — `src/js/core/participant.js`); they're asked
   to write it down and re-enter it in Settings if they ever switch devices, so their
   identity (and thus their tutor-group assignment) stays linked across the whole study
   rather than resetting per device. A deterministic hash of that code (not a fresh coin-flip
   each time) then maps the student to one of the two tutor conditions — Socratic (a guiding
   question first) or direct-answer — stable for the rest of the course regardless of device.
   Because the code itself is randomly generated and the hash spreads codes roughly evenly
   across the two outputs, this is effectively random assignment without needing to store
   any identity; `NQTutorModes._verifyAssignmentBalance()` is a self-test (see Testing &
   quality assurance) that checks the hash doesn't skew the split for a large sample of
   random codes, rather than just asserting it's balanced. Before starting, each student also
   took a 10-question concept quiz — Form A (`data/tutor-quiz-questions.js`), covering 2-3
   concepts from each of the four lessons. 10 questions (up from an earlier 4-question draft)
   give the score meaningfully finer resolution, since with only 4 questions a single answer
   changing looks like a 25-percentage-point swing.
2. Each student then worked through four self-paced lessons in the Neural Quest web
   application (a static site, no login, no backend):
   - Lesson 1 — What is a Neuron?
   - Lesson 2 — How a Network Learns
   - Lesson 3 — Backpropagation Intuition
   - Lesson 4 — Train Your Own Classifier (capstone)
3. Each lesson paired one concept with one interactive canvas-based simulation and ended in
   a short 2-question comprehension check; a lesson is marked "complete" for that student's
   browser only once both questions are answered correctly.
4. Throughout the course, students could use the AI tutor (a retrieval-grounded assistant,
   `src/js/robot/retrieval.js`) — never a generative model. It is designed to restrict its
   responses to the curated, teacher-reviewable knowledge base in `data/qa-knowledge.js`,
   and to return an explicit uncertainty response when no sufficiently similar verified
   entry is found, rather than guessing; see Testing for how that's checked, not just
   claimed. Students could also use accessibility features (read-aloud, a dyslexia-friendly
   font, large text) from the Settings page.
5. Lesson start/completion timestamps, tutor-bucket assignment, tutor-question counts, and
   quiz scores are stored locally in each student's browser (`localStorage`) — there is no
   server, and no student's raw data leaves their device until they choose to export it.
   Recording a start timestamp separately from completion is what lets the results later
   distinguish a lesson a student never opened from one they opened but abandoned.
6. Immediately after completing Lesson 4, students took Form B — a parallel 10-question quiz
   covering the same concepts, at matched difficulty, with different wording, option order,
   and worked examples than Form A, so a score change reflects understanding rather than
   remembering Form A's exact question text — then filled in a satisfaction survey (see
   `data/survey-questions.js` for the exact wording):
   ten questions on a 1–5 agreement scale — general course questions, two on the AI tutor
   specifically, two on accessibility-feature use, and one on the tutor's explanation
   style — plus two optional open-ended questions collected as raw quotes rather than
   scored.
7. Each student then used the "Export My Results" button to download a JSON file
   containing their completion record, quiz scores, and survey answers, and sent it to the
   teacher (the author).
8. The teacher pasted every student's export into the `teacher.html` aggregation page (a
   plain client-side tool, still no server), which computed the class-wide completion rate,
   per-question satisfaction averages, the accessibility-feature subgroup comparison, the
   Socratic-vs-direct per-student gain distributions and a Mann-Whitney U test between them
   (`src/js/research/stats.js`), and the usage-evidence summary (per-lesson start/completion/
   abandonment counts, average time-to-complete, and tutor-question volume), then generated
   the exact code to publish those real numbers on `research.html`.

## Instruments

- The Neural Quest web application itself (lesson content, simulations, and completion
  tracking).
- The 10-question pre/post concept quiz (`data/tutor-quiz-questions.js`) — two parallel
  forms (A before the course, B after), covering the same concepts at matched difficulty
  with different wording, so a score change isn't just memorization of Form A's questions.
  Same concept, not same question — each pair below tests one identical concept through a
  different scenario, wording, and option order:

  | # | Concept | Lesson | Form A asks | Form B asks |
  | - | --- | --- | --- | --- |
  | 1 | What a neuron does to its inputs (weight/bias/activation) | 1 | "What does a neuron do with its inputs before producing an output?" | "Before a neuron produces its output, what three things does it do to its inputs?" |
  | 2 | The bias term's role | 1 | "What is the role of the bias term in a neuron?" | "If you increased a neuron's bias to a large positive number, what would happen to its output?" |
  | 3 | Why one neuron can't solve XOR (linear separability) | 2 | "Why can't a single neuron solve a problem like XOR on its own?" | "A single neuron can only separate points on either side of one line — what does that mean for XOR?" |
  | 4 | What a hidden layer enables | 2 | "What can a network with a hidden layer do that a single neuron cannot?" | "What does Lesson 2's hidden layer make possible that a single neuron couldn't do?" |
  | 5 | What changes during training | 2 | "During training, what is actually changing inside the network from one epoch to the next?" | "As the network trains epoch after epoch, which part of it is being updated?" |
  | 6 | What backpropagation bases its blame on | 3 | "What does backpropagation use to decide how much to adjust each weight?" | "Backpropagation assigns blame per weight — what is that blame based on?" |
  | 7 | Gradient descent's direction | 3 | "In gradient descent, which direction does a weight move?" | "Gradient descent updates each weight by a small step — which way does that step point?" |
  | 8 | What an epoch is | 3 | "What is one 'epoch' of training?" | "If a dataset is used repeatedly for training, what best describes one training 'epoch'?" |
  | 9 | Why the classifier generalizes slightly beyond its training examples | 4 | "Why can the classifier recognize an X drawn slightly off-center, having only seen 10 examples?" | "Why can the classifier recognize an O drawn a bit larger than the training examples?" |
  | 10 | Overall definition of a neural network | — | "In one sentence, what is a neural network?" | "How would you describe a neural network to someone who's never heard of one?" |

  **Before the real pilot**, the supervising teacher should review both forms side-by-side
  and confirm they read as comparable difficulty — this is a planned pre-experiment step,
  not yet done as of this writing (see Planned timeline).
- The in-app satisfaction survey (`data/survey-questions.js`): ten Likert questions plus two
  open-ended feedback questions.

## Testing & quality assurance

Checks run before real students used the course, to back up the design claims above with
evidence rather than assertion:

- **Gradient check** on the hand-written neural network engine (`NQNetwork.gradientCheck()`
  in `src/js/sim/nn-engine.js`) — its backpropagation output is compared against a
  numerically-estimated (finite-difference) gradient for several weights, matching to six
  decimal places. This isn't just a developer-console check: Lesson 3's "Verify the math"
  button runs it live, in the browser, on the network currently being trained — a judge can
  click it themselves.
- **Quantitative retrieval evaluation** — a 30-question test set (7 genuine, 7 paraphrases,
  8 unrelated, 8 wrong-intent-but-shared-vocabulary), run directly against
  `NQRetrieval.match()` at the same 0.10 confidence threshold production uses. Measured
  (not assumed): **100% genuine recall, 100% paraphrase recall, 87.5% unrelated-question
  rejection, 0% wrong-intent decline rate** (every wrong-intent test case incorrectly got an
  answer instead of a decline). Full test data, and a traced root cause for the one
  unrelated-question false positive ("what time is it" incidentally shares the word "time"
  with the backpropagation entry's answer text), in `docs/retrieval-evaluation.md`. The
  wrong-intent failure rate being 0% across 8 independently-written cases (not just the
  original "Is backpropagation conscious?" example) confirms this is systematic behavior —
  a structural property of matching on shared vocabulary with no model of question intent —
  not a one-off fluke.
- **End-to-end manual run** of the full student flow (pre-quiz → all four lessons →
  post-quiz → survey → export) and the teacher aggregation flow (paste export → compute →
  generate `results-data.js`), including a malformed-JSON paste, confirmed to fail
  gracefully rather than crash the aggregation page.
- **Mann-Whitney fixture check** (`NQStats._verifyFixture()` in the browser console) — the U
  statistic, exact p-value, and rank-biserial effect size were confirmed against a
  hand-worked textbook reference case (n1=n2=3, minimum possible two-sided p=0.1) before
  being trusted on any real class data.
- **Random-assignment balance check** (`NQTutorModes._verifyAssignmentBalance()`) — generated
  10,000 synthetic participant codes and confirmed the hash that assigns tutor conditions
  splits them close to 50/50 (50.17% Socratic in one run), not skewed toward one bucket by a
  hashing bug.

## What kind of "AI" this is

Worth stating precisely, since "AI tutor" invites the assumption of a large language model:
the tutor is not generative AI. It is an AI-assisted retrieval and instructional system. Its
matching engine (`src/js/robot/retrieval.js`) uses TF-IDF and cosine similarity to identify
the most relevant teacher-verified explanation for a question; a separate instructional
layer (`src/js/robot/tutor-modes.js`) controls whether that explanation is given directly or
preceded by a Socratic prompt. Calling this "interpretable" is accurate in a specific sense:
every possible output is a specific, pre-written, human-reviewed string — there is no
generation step where new text could be produced, which is also exactly why it can't
paraphrase novel wording it wasn't given (see the Testing section's measured recall/rejection
rates) and can't be jailbroken into saying something ungrounded — there's nothing generative
to jailbreak.

## Pedagogical basis

The tutor's design is grounded in established frameworks, not ad hoc feature choices:
**Universal Design for Learning** (CAST) — multiple means of representation (read-aloud,
dyslexia-friendly font) and engagement (the tutor itself) are directly addressed; multiple
means of *action and expression* is a stated gap, since every student still demonstrates
learning the same way (the `renderCheck` quizzes). **Differentiated instruction**'s four
levers (content, process, pace, learning environment) motivate the teacher-facing additions:
teacher-editable tutor content, optional lesson pacing, and class-wide accessibility
defaults. The tutor's on-request analogy option is grounded in the **Feynman Technique**
(plain language, concrete comparisons), offered in either teaching mode rather than as a
third randomized group, to keep the core Socratic-vs-direct comparison statistically clean
at this class size.

## For teachers

Beyond running the study, three small tools support actually teaching with this: an
optional `unlockDate` per lesson (`src/js/content/lessons-meta.js`) paces the course over
several days instead of all-at-once; `data/class-defaults.js` lets a teacher pre-enable an
accessibility default for the whole class while students can still override it; and
`data/qa-knowledge.js` / `data/topic-library.js` are plain, teacher-editable arrays — no
rebuild or tooling needed to add a class-specific question or topic. `teacher-tools.html`
adds a page for generating a new question or exploring any topic (even outside the 4
lessons) by assembling a ready-to-paste prompt for any AI chat tool the teacher already
uses, then validating and previewing whatever gets pasted back — no new backend or API key.

## A note on language

An Arabic system voice is selectable in Settings, and the tutor can re-explain its four core
concept entries in Arabic when it detects repeated confusion — a small, honest step toward
bilingual accessibility, not a claim of full bilingual support across every lesson.

## Data handling

No backend or database exists in this project. All data is client-side (`localStorage`)
until a student explicitly exports it and hands it to the teacher; aggregation happens
locally in the teacher's own browser tab. This keeps the project honest about what a static
site can and cannot do, and avoids implying infrastructure that was never built.

## Limitations

- Single class of 25 students — not statistically generalizable beyond this setting.
- H1 has no untreated control group; it measures this course's own pre/post effect rather
  than a comparison against lecture-based teaching. This is why the primary research
  question was narrowed to that claim instead of a broader "better than lecture" claim (see
  Research question above) — a scope fix, not just an acknowledged gap.
- The Lesson 4 capstone classifier is a deliberately small, two-class (X vs. O) toy model
  trained on ten hand-authored, shifted example grids — a pedagogical device to make
  backpropagation tangible, not a production classifier. This is stated openly on the
  lesson page itself.
- Self-reported satisfaction is subject to social-desirability bias, since students knew
  the course was built by their own classmate.
- The Socratic-vs-direct tutor assignment is now tied to an anonymous participant code
  rather than the device (see Procedure step 1), which fixes the earlier per-device
  weakness — but it still depends on a student actually writing down and correctly
  re-entering their code if they switch devices; this pilot has no way to verify that
  happened. If a second class or teacher can be recruited to run one condition entirely,
  that would remove the same-room contamination risk of splitting a single class and is the
  strongest planned upgrade if time and access allow (see Future work).
- The accessibility-feature subgroup comparison is descriptive, not a separately-powered
  study — only some students are expected to use or need these features, so the subgroup
  is small by design, not by attrition.
- The Mann-Whitney U test used for H2 (`src/js/research/stats.js`) reports the U statistic,
  an exact two-sided p-value (computed by full permutation enumeration at this class size,
  not a normal approximation), and a rank-biserial effect size — the exact-enumeration
  method sidesteps the "unverified from-scratch p-value" concern an earlier draft of this
  document raised, since it is checked against a hand-worked textbook reference case (see
  Testing & quality assurance) rather than relying on an approximation formula. Still, at
  roughly 12–13 students per group this is an exploratory, not confirmatory, comparison.
- The tutor's retrieval matching (`src/js/robot/retrieval.js`) is a hand-rolled TF-IDF /
  cosine-similarity matcher over shared vocabulary, not a model of question intent.
  Quantitatively measured (`docs/retrieval-evaluation.md`, 30-question set): 100% genuine
  and paraphrase recall, 87.5% unrelated-question rejection, and a **0% decline rate on
  wrong-intent, shared-vocabulary questions** — every one of 8 independently-written cases
  (e.g. "Is backpropagation conscious?") got a factually-accurate but unresponsive answer
  instead of an honest decline. This is systematic, not anecdotal: a structural limit of
  matching on vocabulary rather than intent.

**What this design can and cannot establish, stated plainly:** it can reasonably investigate
whether students' concept-quiz performance changes after the intervention, and whether the
two tutor conditions show different patterns of quiz-score gains. It cannot establish that
Neural Quest is better than traditional teaching, that Socratic tutoring works for
high-school students generally, or that the accessibility features improve outcomes for
students with disabilities — only that this specific class showed a measured result under
this specific design.

## Future work

- Recruit a second class or cooperating teacher to run one tutor style as an independent
  group, turning H2's within-class split into a true independent-groups comparison.
- Extend the Arabic bilingual glossary from the 4 core tutor entries to the full knowledge
  base and topic library.
- Add word-highlighting to read-aloud for a stronger accessibility story.
- If the retrieval matcher's paraphrase coverage proves too narrow in real use, expand the
  synonym dictionary against real logged student questions rather than guessed cases.

## Planned timeline

- Course built and QA'd: by late October 2026.
- **Teacher reviews Form A and Form B side-by-side for comparable difficulty**: before the
  pilot, after Phase 1 submission — a planned step, not yet done as of this writing.
- EYSC Phase 1 written proposal submitted: early November 2026 (confirm exact date with
  nsti@moe.gov.ae).
- Class actually runs the course and completes the survey: November 2026, immediately
  after Phase 1 submission.
- Real results published to `research.html` and `results-data.js`: as soon as the class
  run completes, well ahead of the ~December Phase 2 progress-video deadline.

## Methodology freeze

Once the teacher approves this document, the following are locked for the real pilot and
will not be changed based on what the first results look like: quiz scoring, the gain
calculation, tutor-group assignment, group definitions, exclusion rules, the statistical
test (Mann-Whitney U + bootstrap CI), and the primary/secondary outcomes. Genuine bugs can
still be fixed, but any change after the freeze date is logged below, with what changed and
why — never silently. This is what lets an honest "no, the analysis wasn't decided after
seeing the results" answer hold up.

**Changelog** (empty until the freeze — any post-freeze change is recorded here, not just
made):

- *(none yet)*
