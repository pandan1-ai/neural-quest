# EYSC 2026 Phase 1 Proposal Draft — Neural Quest

*Draft text, ready to adapt into the official ChallengeON submission form. Replace bracketed
placeholders before submitting.*

**Project title:** Neural Quest: Engineering and Experimental Evaluation of an Interactive
AI Learning Environment for High-School Students

**Category:** Technology

**Level:** Senior (Grades 9–12)

**Student name:** Hamdan Alkindi

**School:** Applied Technology School (ATS)

---

## Project summary (150–200 words)

Neural Quest is a browser-based course that teaches high-school students how neural
networks work through hands-on simulations — dragging weight sliders on a single neuron,
watching a whole network reorganize itself live as it trains on a toy problem, and drawing
shapes for a tiny self-trained classifier to recognize. It's paired with a retrieval-based
AI course tutor: a retrieval-grounded assistant designed to restrict its responses to a
teacher-reviewed knowledge base and return an uncertainty response rather than guess when no
sufficiently similar verified entry is found, taught in one of two randomly assigned styles — Socratic
or direct-answer — so the project can measure which teaching style actually produces better
learning gains, not just which one students say they liked. The project doubles as a
genuine scientific experiment on the author's own class of 25 students: real completion,
satisfaction, descriptive accessibility-usage, and tutor-style-comparison data become its
results. The project's neural-network and retrieval components were implemented from first
principles without external machine-learning or AI libraries; standard browser/graphics
utilities (a 3D graphics library, a web font) are used only for presentation and interface
functionality, not for any learning or language capability. The topic connects directly to
the UAE National AI Strategy 2031 and, through the tutor's accessibility features, to the
National Policy for Empowering People of Determination.

## Research questions

**Primary:** To what extent does a simulation-driven interactive course improve
high-school students' understanding of fundamental neural-network concepts? (A prior draft
asked whether this course beats lecture-based instruction — dropped on methodology review,
since there is no lecture-taught control group to support that comparison.)
**Secondary:** Does Socratic AI tutoring (a guiding question first) produce greater
learning gains than direct-answer tutoring?

## Hypotheses

Students will demonstrate an increase in their mean post-course concept-quiz score relative
to their mean pre-course score. Students assigned the Socratic tutor style will show a
larger pre-to-post concept-quiz gain (gain defined as post-score-fraction minus
pre-score-fraction per student, fixed before data collection) than those assigned the
direct-answer style.

## Methodology (summary)

25 students generate an anonymous participant code on first use (no name/email), take a
10-question concept quiz (Form A), and are assigned one of two AI tutor styles by hashing that code —
stable for the whole study even if a student switches devices. They then complete four
short lessons, each pairing one neural-network concept with one interactive simulation and a
short comprehension check. Lesson start/completion timestamps, tutor-question counts, and
quiz scores are tracked per student; a satisfaction survey (ten Likert questions — covering
the course overall, the AI tutor, accessibility-feature use, and the tutor's explanation
style — plus two open-ended feedback questions) is administered immediately after a parallel
Form B version of the same 10-concept quiz is taken. Results — completion/satisfaction, descriptive (not separately-powered)
accessibility-feature usage, usage evidence (time spent, lessons abandoned, tutor questions
asked), and the Socratic-vs-direct comparison (both group averages and an exploratory
Mann-Whitney U test — U, exact p-value, and effect size — on the full per-student gain
distributions) — are aggregated with teacher oversight and published as the project's
findings. Full detail: see `docs/methodology.md`.

## Why this matters (relevance to UAE priorities)

Understanding how AI systems actually work — not just using AI tools — is a stated goal of
the UAE National AI Strategy 2031. Neural Quest gives high-school students a genuine,
hands-on mental model of neural networks, at an age where that understanding can shape
future study and career choices in a country actively building an AI-driven economy.
Separately, the tutor's accessibility features (read-aloud, a dyslexia-friendly font, large
text) put real technology behind the UAE National Policy for Empowering People of
Determination's Education-pillar commitment to "appropriate supportive technologies"
(Ministerial Resolution No. 647, 2020) — the same real-technology-for-a-real-need pattern
recognized in past EYSC winning entries, applied here to a second, genuine need rather than
replacing the project's original research question.

## Technical approach

A dependency-free, client-side web application (plain HTML/CSS/JavaScript, no backend).
The core technical contributions are two hand-written engines built specifically for this
project, not borrowed from any library: a feedforward neural network engine (forward
propagation and backpropagation via gradient descent) that powers every simulation, and a
TF-IDF/cosine-similarity retrieval matcher that lets the AI tutor find the right verified
answer to a differently-worded question while still being able to say "I don't know"
instead of guessing — the property that makes it safe to use for a course about AI itself.

## Safety & data privacy

The course collects no student names, emails, or other identifying information — each
student generates their own random, anonymous participant code on first use (not tied to a
particular device), and the satisfaction survey never asks for a name. All data (progress,
quiz scores, survey answers) is stored only in the student's own browser (localStorage);
nothing is transmitted to a server, because the project has no backend at all. Results reach
the teacher only when a student chooses to export and hand over their own file — there is
no automatic collection.

The AI tutor cannot browse the internet or call an external AI API — there is no network
call in its answer path at all. It is designed to restrict its responses to a small,
teacher-reviewable, hand-written knowledge base, and to return an explicit uncertainty
response rather than guess when a question doesn't match anything verified closely enough;
this is checked with the paraphrase/false-positive tests described below, not just claimed.
The only external network requests the app makes anywhere are two standard public-CDN
library loads (a 3D graphics library and a web font), the same kind of request almost every
website makes; neither receives any student data.

## Testing & quality assurance

Beyond the class pilot itself, the following checks are planned or already run before real
students use the course:

- **Gradient check** on the hand-written neural network engine — comparing its
  backpropagation output against numerically-estimated gradients, to mathematically confirm
  the training math is correct, not just visually plausible. This runs live in the app
  itself (Lesson 3's "Verify the math" button), so it can be demonstrated to judges directly
  rather than only described.
- **Quantitative retrieval evaluation** — a 30-question test set (genuine, paraphrase,
  unrelated, and wrong-intent-shared-vocabulary questions) run directly against the live
  matcher. Measured: 100% genuine recall, 100% paraphrase recall, 87.5% unrelated-question
  rejection, and a 0% decline rate on wrong-intent questions (e.g. "Is backpropagation
  conscious?" gets a factually-correct but unresponsive answer) — a systematic limitation of
  matching on shared vocabulary rather than question intent, confirmed across 8 independent
  test cases, not a single anecdote. Full data: `docs/retrieval-evaluation.md`.
- **Random-assignment balance check** — 10,000 synthetic participant codes confirmed the
  hash used to assign tutor conditions splits close to 50/50, not skewed by a hashing bug
  (`NQTutorModes._verifyAssignmentBalance()`).
- **Cross-browser/device smoke test** — the full lesson flow, including read-aloud, run on
  the actual mix of devices/browsers the class uses (a known engineering risk area, since
  speech-synthesis behavior differs by browser).
- **Accessibility pass** — an automated accessibility audit plus a manual screen-reader
  check, run before any student with an accessibility need relies on those features.
- **Small dry run (2–3 students)** before the full 25-student pilot, to catch timing or
  usability issues without spending the one real data-collection opportunity.
- **Aggregation stress test** — feeding the teacher's results tool synthetic, deliberately
  messy exports (duplicates, missing answers) to confirm it never crashes or silently drops
  a real student's data.
- **Statistical fixture check** — the hand-written Mann-Whitney U test used to compare the
  two tutor groups' quiz-score gains (`src/js/research/stats.js`) was verified against a
  hand-worked example before being trusted on any real class data.

## Expected results

**Built and tested, ahead of the class run:** the gradient check on the neural network
engine (analytic vs. numerical gradients match to six decimal places, runnable live in
Lesson 3), the 30-question AI tutor retrieval evaluation (100% genuine/paraphrase recall,
87.5% unrelated-question rejection, a documented 0% wrong-intent decline rate — see
`docs/retrieval-evaluation.md`), the random-assignment balance check (10,000 synthetic
codes split close to 50/50), and the Mann-Whitney statistical fixture check (matches a
hand-worked textbook reference case). These are pre-pilot engineering checks, already run
and already measured, not projections.

**Pending the class pilot:** completion rate, satisfaction scores, descriptive
accessibility-feature usage, and the tutor-experiment (H1/H2) statistical result. To be
completed after the class runs the course in November 2026 (see `docs/methodology.md` for
the planned timeline). This proposal is submitted with the course built and ready to run;
real numbers will be added to the project's Research Findings page and to the Phase 2
progress submission — no numbers are fabricated here in the meantime.

The tutor is designed to limit its responses to teacher-reviewed material and to decline
questions that fall below its retrieval-confidence threshold. Pre-deployment testing has
identified a known limitation in which questions sharing vocabulary with a verified entry
but having a different intent may occasionally retrieve an irrelevant factual response (see
`docs/retrieval-evaluation.md` for the measured rate); this limitation is documented and
will be monitored during the pilot, not treated as impossible. The course is expected to
remain fully usable for students who rely on its accessibility features (read-aloud,
dyslexia-friendly font, large text).

## Limitations (stated upfront)

Single-class study with no untreated control group (the primary research question above was
narrowed to match what this design can actually support), a deliberately small two-class
toy classifier in the capstone lesson, a small, descriptive (not separately-powered)
accessibility-feature subgroup, an exploratory (not confirmatory) Mann-Whitney comparison at
this sample size, and a retrieval matcher measured (not assumed) to answer, rather than
decline, 100% of a 30-question set's wrong-intent, shared-vocabulary questions — a
systematic limitation, documented in `docs/retrieval-evaluation.md`. This design can
investigate whether quiz performance changes after the course and
whether the two tutor conditions show different gain patterns; it cannot establish that
Neural Quest is better than traditional teaching, that Socratic tutoring works for
high-schoolers generally, or that the accessibility features improve outcomes for students
with disabilities. See `docs/methodology.md` for full detail — these are stated as honest
scope limits, not hidden.
