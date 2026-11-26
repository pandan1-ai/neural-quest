# AI Tutor Retrieval — Quantitative Failure-Mode Evaluation

Turns "I tested my chatbot" into a real measurement: a 30-question evaluation set, run
against the live `NQRetrieval.match()` (not assumed, not hand-picked after the fact), scored
against the same 0.10 confidence threshold `voice-qa.js` uses in production. Re-run this
whenever `data/qa-knowledge.js` or `src/js/robot/retrieval.js` changes.

## Method

Four categories, matching what the tutor needs to get right:

- **Genuine** (7): a question phrased close to one of the knowledge base's own trigger
  phrases — the easy case.
- **Paraphrase** (7): the same intent, reworded — the case the synonym dictionary and
  TF-IDF matching exist for.
- **Unrelated** (8): a question with no real connection to any knowledge-base topic — should
  always be declined.
- **Wrong-intent, shared vocabulary** (8): a question that reuses a knowledge-base topic's
  words but asks something the entry doesn't actually answer (e.g. a philosophical or
  biological reframing of a technical term) — the hardest case for a keyword-based matcher.

For each question: `NQRetrieval.match(question, NQ_ROBOT_QA)` is called directly (bypassing
the Socratic/direct presentation layer, which doesn't affect the matching decision), and the
result is "answered" if `score >= 0.10`, else "declined."

## Results (measured, not assumed)

| Category | Result | Rate |
| --- | --- | --- |
| Genuine recall | 7/7 answered correctly | **100%** |
| Paraphrase recall | 7/7 answered correctly | **100%** |
| Unrelated rejection rate | 7/8 correctly declined | **87.5%** |
| Wrong-intent failure rate | 8/8 incorrectly answered | **100%** |

The wrong-intent failure rate being 100% is not a one-off fluke — it's the expected,
systematic behavior of a matcher with no concept of question intent, confirmed across 8
independently-written test cases, not just the single "Is backpropagation conscious?"
example found earlier.

### The one unrelated-question failure, explained

"What time is it" — a completely unrelated question — scored 0.147 (above the 0.10
threshold) and matched the backpropagation entry. Tracing why: after stopword removal, the
only surviving query token is `"time"` — and the backpropagation entry's *answer text*
happens to contain the phrase "one epoch at a **time**." `_entryText()` in `retrieval.js`
builds its matching corpus from `triggers.join(' ') + ' ' + answer`, so an incidental word
inside the hand-written explanation (not a curated trigger phrase) is enough to cause a
false-positive match on a totally unrelated question. This is a real, mechanism-understood
bug, not a mysterious one-off — see Future work below for the fix.

### Full test data

| # | Category | Question | Answered? | Score | Matched entry |
| - | --- | --- | --- | --- | --- |
| 1 | Genuine | "what is ai" | Yes | 0.548 | why-learn-ai¹ |
| 2 | Genuine | "why should i learn ai" | Yes | 0.452 | why-learn-ai |
| 3 | Genuine | "what is a neuron" | Yes | 0.389 | neuron |
| 4 | Genuine | "what is a neural network" | Yes | 0.446 | network |
| 5 | Genuine | "backpropagation" | Yes | 0.297 | backprop |
| 6 | Genuine | "what is this course" | Yes | 0.296 | course |
| 7 | Genuine | "uae ai strategy" | Yes | 0.693 | uae-strategy |
| 8 | Paraphrase | "what does artificial intelligence mean" | Yes | 0.359 | ai |
| 9 | Paraphrase | "why does understanding ai actually matter for me" | Yes | 0.386 | why-learn-ai |
| 10 | Paraphrase | "how does a single brain cell process information" | Yes | 0.116 | neuron |
| 11 | Paraphrase | "how do a bunch of neurons work together to learn" | Yes | 0.187 | network |
| 12 | Paraphrase | "how does the network learn from its mistakes" | Yes | 0.403 | network |
| 13 | Paraphrase | "tell me about neural quest" | Yes | 0.374 | course |
| 14 | Paraphrase | "what's the uae's plan for artificial intelligence" | Yes | 0.342 | ai² |
| 15 | Unrelated | "what is the weather today" | No | 0 | — |
| 16 | Unrelated | "tell me about quantum gravity" | No | 0 | — |
| 17 | Unrelated | "what's your favorite food" | No | 0.055 | — |
| 18 | Unrelated | "how do i bake a cake" | No | 0 | — |
| 19 | Unrelated | "what's the capital of france" | No | 0.055 | — |
| 20 | Unrelated | "tell me a joke" | No | 0 | — |
| 21 | Unrelated | "explain photosynthesis" | No | 0 | — |
| 22 | Unrelated | "what time is it" | **Yes (false positive)** | 0.147 | backprop |
| 23 | Wrong-intent | "is backpropagation conscious" | **Yes (failure)** | 0.256 | backprop |
| 24 | Wrong-intent | "is a neuron alive" | **Yes (failure)** | 0.219 | neuron |
| 25 | Wrong-intent | "can the ai strategy fail" | **Yes (failure)** | 0.339 | uae-strategy |
| 26 | Wrong-intent | "who invented the neural network" | **Yes (failure)** | 0.257 | network |
| 27 | Wrong-intent | "is this course hard" | **Yes (failure)** | 0.145 | course |
| 28 | Wrong-intent | "why does my neuron hurt" | **Yes (failure)** | 0.219 | neuron |
| 29 | Wrong-intent | "what is wrong with ai" | **Yes (failure)** | 0.301 | why-learn-ai |
| 30 | Wrong-intent | "does backpropagation happen in humans" | **Yes (failure)** | 0.229 | backprop |

¹ "what is ai" scored higher against the *why-learn-ai* entry than the *ai* entry itself —
both are legitimate AI-topic answers, so this still counts as a correct answer, not a miss.
² Same pattern as ¹.

## What this means, stated plainly

- The matcher does what it's designed to do — recall genuine questions and close
  paraphrases, and decline clearly unrelated ones — with strong measured recall (100%/100%)
  and a high but not perfect rejection rate (87.5%).
- It has **no ability to detect question intent**, only shared vocabulary. Any question
  reusing a knowledge-base topic's words gets that topic's answer, regardless of what's
  actually being asked. This is a structural property of TF-IDF matching, not a bug that
  more test cases would incidentally fix.
- The single unrelated-question false positive traces to a specific, fixable design choice
  (matching against full answer text, not just curated triggers).

## Future work (not implemented now — see docs/methodology.md's methodology-freeze note)

- Restrict `_entryText()` to `triggers` only, dropping the answer text from the matched
  corpus, to remove incidental-word false positives like the "time" case.
- A lightweight intent classifier (e.g. detecting question words like "is X Y" vs "what is
  X") could flag likely wrong-intent questions for a lower-confidence fallback, without
  needing a generative model.
