# ☕ Java + Spring Interview Prep — 2026

An interactive React study app built from a 9-part Java interview-prep pack. It turns **1,980
real interview questions** into a searchable, filterable, flashcard-driven study tool — with the
2026 hiring intel and my own added study strategy layered on top.

![stack](https://img.shields.io/badge/React-18-61dafb) ![stack](https://img.shields.io/badge/Vite-5-646cff)

## What's inside

| Library | Count | What it is |
| --- | --- | --- |
| 🔥 Top 50 | 50 | The week-of-interview headline questions (~70–80% of what's asked) |
| 🎯 Top 200 | 200 | Frequency-tiered coverage (Tier S / A / B) |
| 📚 Core Library | 770 | 13 chapters, fundamentals → Java 21 |
| 🌱 Spring + Hibernate + REST | 160 | Spring Boot 3.x / Spring 6 / Jakarta EE 9+ |
| 🧩 Scenario Library | 800 | Round-2/3 code scenarios: debug, design, output, refactor |

Every Q&A carries the full interview template: the question as an interviewer says it, a
30-second answer, the step-by-step thought process to say out loud, edge cases, the lines that
get you downgraded ("what NOT to say"), and the likely follow-up. Scenario items add the code,
the interviewer's prompt, the actual bug, and the fix.

## Features

- **Browse** — switch libraries, filter by section/tier/chapter/category and difficulty, full-text
  search, and a detail drawer with keyboard nav (← → to move, Esc to close).
- **Practice** — shuffled flashcards. Answer out loud, reveal, then self-grade
  (Got it / Almost / Review). Scope a deck to a section, to "not yet got it", or to bookmarks only.
- **2026 Insights** — the five big shifts, a topic-frequency heatmap by company type, company-segment
  patterns, the new Java 17/21 questions, what's fading — plus **Editor's Insights**: a
  dependency-ordered concept map, a 5-session study plan, and the six answers that quietly downgrade you.
- **Cheatsheet** — the printable day-of reference: collections/concurrency/Spring tables and code
  you should be able to write cold.
- **Bookmarks & progress** — star questions into a personal syllabus; self-grades and stars persist
  in `localStorage` (nothing leaves your machine). Light/dark theme.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173. Build a static bundle with `npm run build` (output in `dist/`).

## How it was built

The source PDFs were text-extracted and parsed into structured JSON (`src/data/*.json`) — one
object per question with each template field split out. The app lazy-loads each library as a
separate chunk, so the initial load stays small even though the full corpus is ~3.6 MB.

## Provenance

Question content is distilled from the interview-prep pack. Anything labelled **✦ Editor's Insight**
in the app (and the concept map, study plan, pitfalls, and app tips) is added analysis, not from
the source pack — kept visually distinct so you always know which is which.

## Static site (GitHub Pages)

`docs/` is a self-contained version of this app: plain HTML, CSS and JavaScript with no build step.

1. Push this project to a GitHub repository.
2. Open **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/docs`.
3. The site appears at `https://<username>.github.io/<repository>/`.

Preview it locally with `npx serve docs` (opening `index.html` directly from disk will not load the
questions). After changing anything in `src/data`, run `node scripts/build-docs.mjs` to refresh it.
