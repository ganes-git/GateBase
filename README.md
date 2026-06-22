# GateBase — GATE ECE 2028 Preparation Hub

> **A fully offline, browser-based GATE ECE study platform** — topic roadmap, previous year questions (PYQs), and a personalised AI-style study planner. No backend, no login, no cost.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0A66C2?style=for-the-badge&logo=github)](https://ganes-git.github.io/gatebase/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![GATE 2028](https://img.shields.io/badge/Target-GATE%20ECE%202028-F5A623?style=for-the-badge)]()

---

## What is GateBase?

GateBase is a self-contained study companion built for GATE ECE aspirants. Everything runs in the browser — zero server, zero database, zero internet dependency after first load.

Built by **Ganesh S** (B.E. ECE, R.M.D. Engineering College) while preparing for **GATE ECE 2028**.

---

## Features

### 📚 Subject Roadmap
- **140+ topics** across all GATE ECE subjects (Networks, Digital Circuits, Signals, Electromagnetics, Control, VLSI, Communication, and more)
- Visual **circuit-trace dependency graph** — see which topics unlock which
- Priority labels (High / Medium / Low yield) based on GATE PYQ frequency
- "Start Here" recommendation — automatically finds the best entry topic with no prerequisites

### 🧩 PYQ Practice Engine
- **Previous Year Questions (2019–2026)** mapped to specific topics
- Filter by year, type (MCQ / NAT), and marks
- Instant answer checking with colour-coded feedback
- Practice **all questions in a subject at once** with a single click

### 📅 Personalised Study Planner
- Generate a week-by-week GATE study schedule based on **your** inputs:
  - Start date
  - Weekday hours (Mon–Fri)
  - Saturday review hours
  - Sunday intensive hours
  - Subjects to include
- Two strategies: **Academy Notes Order** (follows classroom progression) or **PYQ Priority** (most-tested topics first)
- Click any week row to expand a day-level breakdown
- **Print to PDF** — clean A4 layout with plan summary header and your contact details as a footer on every page

### 📊 Progress Tracking
- Topic completion status stored in `localStorage` — survives page refresh
- Global progress bar shows % of syllabus completed
- Mark topics complete / incomplete at any time

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI | Vanilla HTML5 + CSS3 + JavaScript (ES6+) |
| Fonts | Google Fonts — Inter, Space Grotesk |
| Data | Static JSON files (`data/`) — no server needed |
| Storage | Browser `localStorage` |
| Hosting | GitHub Pages |

No frameworks. No build step. No `npm install`. Just open `index.html`.

---

## Project Structure

```
gate-ece-prep/
├── index.html              # Single-page app shell
├── css/
│   ├── main.css            # Design tokens, global reset, print styles
│   ├── layout.css          # Sidebar, topbar, content layout
│   ├── components.css      # Cards, badges, planner, question cards
│   └── responsive.css      # Mobile breakpoints
├── js/
│   ├── app.js              # Data loader + route bootstrapper
│   ├── router.js           # Hash-based client-side router
│   ├── ui.js               # Shared UI helpers, icons, breadcrumbs
│   ├── subjects.js         # Dashboard — subject grid view
│   ├── topics.js           # Topic roadmap + circuit-line renderer
│   ├── pyqs.js             # PYQ browser + formatter + answer checker
│   ├── planner.js          # Study planner — generate, render, print
│   └── progress.js         # localStorage progress store
├── data/
│   ├── subjects.json       # All GATE ECE subjects metadata
│   ├── syllabus.json       # 140+ topics with prereqs, PYQ counts, hours
│   ├── pyqs.json           # Previous Year Questions (2019–2026)
│   ├── networks_notes_map.json   # Classroom note → topic mapping (Networks)
│   └── de_notes_map.json         # Classroom note → topic mapping (Digital)
└── assets/
    └── favicon.svg
```

---

## Getting Started

### Run locally (zero setup)

```bash
# Clone the repo
git clone https://github.com/ganes-git/gatebase.git
cd gatebase

# Option 1: Python simple server
python -m http.server 8000

# Option 2: Node
npx serve .

# Option 3: VS Code Live Server extension — just open index.html
```

Then visit **`http://localhost:8000`**.

### Or just open the live site

👉 **[https://ganes-git.github.io/gatebase/](https://ganes-git.github.io/gatebase/)**

---

## Syllabus Coverage

| Subject | Topics | PYQs |
|---|---|---|
| Network Theory | 22 | 80+ |
| Digital Circuits | 19 | 70+ |
| Signals & Systems | 18 | 65+ |
| Electronic Devices | 14 | 50+ |
| Analog Circuits | 13 | 45+ |
| Control Systems | 12 | 45+ |
| Electromagnetics | 14 | 40+ |
| Communications | 14 | 45+ |
| Engineering Maths | 8 | 55+ |
| General Aptitude | 6 | 40+ |

---

## Print Your Study Plan

1. Navigate to **Study Planner** (`#/planner`)
2. Set your start date, hours per day, and subjects
3. Click **Generate My Plan**
4. Click **Print Plan** — opens browser print dialog
5. Save as PDF — clean A4 layout, plan summary on page 1, your name + contact as footer on every page

---

## Author

**Ganesh S**
B.E. Electronics and Communication Engineering
R.M.D. Engineering College, Padianallur, Chennai, Tamil Nadu

📧 starklightspeedofficial@gmail.com
📞 +91 7904336473
🎯 Target: GATE ECE 2028

---

## License

MIT License — free to use, fork, and adapt. Attribution appreciated.
