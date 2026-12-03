# Neural Quest

An interactive course, built on simulations, that teaches high-school students how neural networks work. I built it for a real class of 25 students. It was also my entry to the **Emirates Young Scientist Competition 2026** (NSTI Festival, Technology category).

**Live demo:** https://pandan1-ai.github.io/neural-quest/

## What it does
- **Short lessons on one concept each.** Every lesson has a hands-on simulation, a comprehension check and badges for finishing.
- **AI tutor robot.** A question-and-answer helper that searches a built-in knowledge base, with no outside AI service.
- **Teacher dashboard.** Shows class progress, gathers survey results and generates the research results file.
- **Research mode.** The course itself is the experiment. It tests whether simulation-based learning raises completion and satisfaction compared with traditional teaching.
- **Accessibility.** Settings for a dyslexia-friendly font and text size, plus a dedicated safety and privacy page.

## National initiative: «بأسمائنا يعلو العلم»
[`uae-flag.html`](uae-flag.html) is an interactive bilingual (Arabic / English) page for UAE National Day. Each name a visitor writes, in Arabic or English, raises the UAE flag one step up the pole (1,000 names reach the top), adds the name to a searchable wall, counts entries per emirate and offers a downloadable participation certificate in either language.

## Tech
Plain HTML, CSS and JavaScript, with no build step and no backend. The 3D visuals use `model-viewer`. Progress is stored in the browser, so no student data leaves the device.

## Run locally
```bash
python -m http.server 8000
# open http://localhost:8000
```

## Research
- [Methodology](docs/methodology.md)
- [Retrieval evaluation](docs/retrieval-evaluation.md)

Real class results will be published after data collection. The placeholder file `src/js/research/results-data.js` contains no made-up numbers.

---
Built by **Hamdan Alkindi** · Applied Technology School, Abu Dhabi
