# GateBase — GATE ECE 2028 Prep Hub

**Live site:** [https://ganes-git.github.io/GateBase/](https://ganes-git.github.io/GateBase/)

A free, browser-based study platform for GATE ECE aspirants. Topic roadmaps, previous-year questions (2019–2026), a personalised study planner, and progress tracking — all in one place. No backend, no login, no install.

Built by **Ganesh S** (B.E. ECE, R.M.D. Engineering College) while preparing for **GATE ECE 2028**.

---

## Quick start

| | |
|---|---|
| **Use online** | Open the [live site](https://ganes-git.github.io/GateBase/) — works on phone, tablet, and desktop |
| **Run locally** | Clone this repo, then serve the folder (see below) |

```bash
git clone https://github.com/ganes-git/GateBase.git
cd GateBase
python -m http.server 8000
# Visit http://localhost:8000
```

No build step. No `npm install`. Open `index.html` through any static file server.

---

## What's inside

### Subject roadmap
- **140+ topics** across all GATE ECE subjects
- Visual dependency graph — see which topics unlock which
- Priority labels (High / Medium / Low) from PYQ frequency
- **Start Here** picks the best entry topic with no prerequisites

### PYQ practice
- Questions from **2019–2026**, mapped to topics
- Filter by year, type (MCQ / NAT), and marks
- Instant answer checking with colour-coded feedback
- Practice all questions in a subject with one click

### Study planner
- Week-by-week schedule from your inputs: start date, weekday hours, Saturday review, Sunday intensive, subjects
- **Academy Notes Order** or **PYQ Priority** strategy
- Expand any week for a day-level breakdown
- **Print to PDF** — clean A4 layout with your details in the footer

### Progress tracking
- Completion status saved in `localStorage` (persists across refreshes)
- Global progress bar for syllabus coverage

---

## Tech stack

| Layer | Choice |
|---|---|
| UI | Vanilla HTML, CSS, JavaScript (ES6+) |
| Fonts | Google Fonts — Inter, Space Grotesk |
| Data | Static JSON in `data/` |
| Storage | Browser `localStorage` |
| Hosting | GitHub Pages |

---

## Project layout

```
gate-ece-prep/
├── index.html          # App shell
├── css/                # Styles (main, layout, components, responsive)
├── js/                 # Router, subjects, topics, PYQs, planner, progress
├── data/               # subjects.json, syllabus.json, pyqs.json, note maps
└── assets/             # favicon
```

---

## Syllabus coverage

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

## Print your study plan

1. Go to **Study Planner** (`#/planner`)
2. Set start date, hours, and subjects → **Generate My Plan**
3. **Print Plan** → save as PDF

---

## Author

**Ganesh S** — B.E. Electronics and Communication Engineering  
R.M.D. Engineering College, Chennai, Tamil Nadu

- Email: starklightspeedofficial@gmail.com  
- Phone: +91 7904336473  
- Target: GATE ECE 2028

---

## License

MIT — free to use, fork, and adapt. Attribution appreciated.
