# Neural Quest — Live Judging Demo Script

Total run time: ~5.5 minutes. Every beat below maps to a real, working feature — nothing
here is aspirational. Rehearse it end-to-end at least twice before judging, once on the
actual device/browser you'll present with.

## 0:00–0:30 — Problem (30 sec)

"Most students who use AI every day have never seen how it actually learns. I built Neural
Quest to fix that — and to test *how* it should be taught, not just build another demo."

Show the homepage for a few seconds only — don't linger.

## 0:30–1:30 — Student interacts with a neuron (60 sec)

Open Lesson 1. Drag the w1/w2/bias sliders live — point out the readout updating in real
time (`sum = ... → sigmoid = ...`). Toggle an input off and show the output changing.

Say: "This is a real sigmoid neuron — the same math a production network uses, just small
enough to see."

## 1:30–2:30 — Network trains live (60 sec)

Open Lesson 2. Click Train. Let the visualization run for ~10 seconds while narrating: cyan
lines are positive weights, violet is negative, thickness is strength. Point at the epoch/
loss counter changing.

Say: "This isn't an animation — it's a real feedforward network doing actual gradient
descent, written from scratch, no library." If there's time, jump to Lesson 3 and click
**Run gradient check** — it live-compares this network's backpropagation gradient against a
numerically-estimated one for several weights, on screen, in front of the judges. Point at
the analytic/numeric pair matching to six decimal places: "That's the proof this isn't just
a convincing animation — the math is actually right."

## 2:30–3:15 — Draw a shape → classifier predicts it (45 sec)

Open Lesson 4. Draw an X on the grid. Point at the live confidence readout ("X: 95% · O:
7%"). Draw a rough O too if time allows.

Say: "Ten hand-drawn examples, trained live in the browser, and it generalizes to a drawing
it's never seen."

## 3:15–4:00 — Ask the tutor a question (45 sec)

Go to the homepage. Narrate the pipeline as you go: "Question → tokenize → TF-IDF vector →
cosine similarity against the knowledge base → a confidence threshold decides whether to
answer or decline." Then actually run it:
1. Ask a paraphrased question (e.g. "what is a brain cell?" instead of "what is a neuron?")
   — show it correctly matching the verified neuron entry via the synonym dictionary.
2. Ask something genuinely unrelated ("tell me about quantum gravity") — show the honest "I
   don't have a verified answer for that yet" decline.

Say: "It's designed to restrict its answers to a knowledge base I wrote and reviewed, and
to decline rather than guess when nothing verified matches closely enough."

**If a judge asks to see a failure case**, show it honestly rather than avoiding it: ask
"Is backpropagation conscious?" — the tutor answers with the real backpropagation
explanation instead of declining, because the matcher works on shared vocabulary
("backpropagation"), not question intent. Say: "That's a real limitation I found by testing
this exact case, documented in the methodology, not hidden — the matcher can't yet tell a
philosophical question about a topic from a request to explain that topic."

## 4:00–4:30 — Socratic/direct experiment (30 sec)

Show the participant-code card on first load (or the Settings page's code field). Explain:
"Every student gets one of two tutor styles — Socratic or direct-answer — assigned by
hashing an anonymous code, not their device, so the assignment survives a device switch."

## 4:30–5:30 — Actual research results (60 sec)

Open `research.html`. Walk through, in order: the (corrected) research questions, the
Results section, the Socratic-vs-direct statistical comparison (per-student gains +
Mann-Whitney U), and the usage-evidence panel (time spent, lessons abandoned, tutor
questions asked).

**If real class data exists by judging day:** report the actual numbers, whichever
direction they point. A clean null or reversed result is still a genuine finding — say so
plainly rather than downplaying it.

**If real data doesn't exist yet:** be direct about it: "This section is still the honest
'data collection in progress' placeholder — no numbers here are fabricated. The pilot is
scheduled for [date]." Then show the synthetic-data dry run instead, explicitly labeled as
synthetic, to prove the pipeline works end-to-end.

## Anticipated judge questions (rehearse these answers too)

- **"Why didn't you just use TensorFlow?"** — "One of the goals was making the learning
  system itself transparent. I implemented forward propagation, backpropagation, and
  gradient descent from scratch so I could understand and control exactly what the
  simulations demonstrate — and I can show you the gradient check right now on Lesson 3
  proving the math is correct, not just visually convincing." (Then actually click it.)
- **"How do you know the tutor can't make things up?"** — "It's designed to restrict
  responses to a knowledge base I wrote and reviewed, and to return an uncertainty response
  when nothing matches closely enough — I don't claim it's impossible for it to be wrong,
  but I tested that design against real paraphrase and off-topic cases." (Never say
  "cannot" unqualified — see docs/methodology.md.)
- **"Isn't 25 students too small to conclude anything?"** — "Yes, for the primary question I
  only claim this course's own pre/post effect, not a comparison to another method. For the
  tutor-style comparison, I report the Mann-Whitney U statistic, an exact p-value, and an
  effect size — but treat it as exploratory evidence, not a confirmatory significance test,
  given roughly 12–13 students per group."
- **"What if a student switches devices mid-study?"** — "Their tutor assignment is hashed
  from an anonymous participant code they save and re-enter, not from the device, so it
  stays stable. It still depends on them re-entering it correctly — that's a stated
  limitation, not a hidden one."
- **"Is the tutor assignment actually random?"** — "The participant code is randomly
  generated, and a deterministic hash maps it to one of the two conditions — I verified the
  hash itself doesn't skew the split by running it against 10,000 synthetic codes and
  checking the result stays close to 50/50 (`NQTutorModes._verifyAssignmentBalance()`), not
  just assuming it does."
- **"If your tutor isn't actually generative AI, why do you call it an AI tutor?"** —
  "It's not a large language model — it's an AI-assisted retrieval and instructional system.
  Its matching engine uses TF-IDF and cosine similarity to identify the most relevant
  teacher-verified explanation, while a separate instructional layer decides whether to give
  that explanation directly or lead with a Socratic prompt first. It's about building an
  interpretable AI system, not attaching the word 'AI' to a website."
- **"Why only 4 questions on the quiz?"** *(if asked about an earlier draft)* — "It's 10
  questions now, covering 2–3 concepts per lesson — a 4-question quiz meant one answer
  changing looked like a 25-percentage-point swing. The pre-course and post-course quizzes
  are also different, matched-difficulty forms (A and B), not the identical questions asked
  twice, so a score change isn't just remembering the first quiz."
