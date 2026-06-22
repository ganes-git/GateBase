// Topic Detail and PYQ Browser Module for GateBase
const PYQs = {
  render(topicId, subjectsData, syllabusData, pyqsData) {
    const mainContainer = document.getElementById("main-content-area");
    if (!mainContainer) return;

    const topic = syllabusData.find(t => t.id === topicId);
    if (!topic) {
      window.location.hash = "#/";
      return;
    }

    const subject = subjectsData.find(s => s.id === topic.subjectId);
    
    // Set breadcrumbs
    UI.renderBreadcrumbs([
      { name: subject.name, link: `#/subject/${subject.id}` },
      { name: topic.name }
    ]);

    // Calculate siblings in subject to support prev/next navigation
    const subjectTopics = syllabusData.filter(t => t.subjectId === topic.subjectId);
    // Find index of current topic
    const currentIndex = subjectTopics.findIndex(t => t.id === topic.id);
    const prevTopic = currentIndex > 0 ? subjectTopics[currentIndex - 1] : null;
    const nextTopic = currentIndex < subjectTopics.length - 1 ? subjectTopics[currentIndex + 1] : null;

    // Filter relevant questions for this topic
    const matchingPyqs = pyqsData.filter(q => q.topicId === topic.id);

    const status = ProgressManager.getTopicStatus(topic.id);
    const isDone = status === "completed";

    // Set priority badge class
    let badgeClass = "badge-low";
    if (topic.priority === "High") badgeClass = "badge-high";
    if (topic.priority === "Medium") badgeClass = "badge-medium";

    // Prereq chips
    let prereqsHtml = "";
    if (topic.prerequisites.length > 0) {
      prereqsHtml = topic.prerequisites.map(pid => {
        const t = syllabusData.find(x => x.id === pid);
        return t ? `<a href="#/topic/${t.id}" class="chip clickable">${t.name}</a>` : "";
      }).join("");
    } else {
      prereqsHtml = `<span class="text-secondary text-sm">You can start here — no prior topics needed for this.</span>`;
    }

    // LeadsTo chips
    let leadsToHtml = "";
    if (topic.leadsTo && topic.leadsTo.length > 0) {
      leadsToHtml = topic.leadsTo.map(pid => {
        const t = syllabusData.find(x => x.id === pid);
        return t ? `<a href="#/topic/${t.id}" class="chip clickable" style="color: var(--accent-teal);">${t.name}</a>` : "";
      }).join("");
    } else {
      leadsToHtml = `<span class="text-secondary text-sm">This is a terminal topic — it does not unlock any further modules in this subject.</span>`;
    }

    const viewHtml = `
      <div class="page-view">
        <header class="mb-6">
          <h1 class="text-2xl mb-1">${topic.name}</h1>
          <p class="text-secondary text-sm font-semibold mb-3" style="color:${subject.color}">${subject.name}</p>

          <div class="topic-meta-row mb-4">
            <span class="badge ${badgeClass}">${topic.priority} Priority</span>
            <span class="badge badge-year">${topic.pyqCount} PYQs</span>
            <span class="badge badge-year">${topic.estimatedHours} Hours Est.</span>
          </div>

          <!-- Description Box -->
          <div class="card mb-6" style="border-left: 4px solid ${subject.color}">
            <h3 class="text-sm font-bold text-primary mb-1">What is this and why does it matter for GATE?</h3>
            <p class="text-secondary text-sm mb-3">${topic.description}</p>
            <h3 class="text-xs font-bold text-primary mb-1">GATE Key Insight</h3>
            <p class="text-sm font-semibold" style="color: var(--accent-amber);">${topic.gateInsight}</p>
          </div>
        </header>

        <!-- Prerequisites & Unlocks Grid -->
        <div class="planner-panel mb-6">
          <div class="card" style="padding: var(--space-4);">
            <h3 class="text-sm font-bold mb-3 flex align-center gap-2">
              ${UI.getIcon("lock")} Study These First
            </h3>
            <div class="chip-group">${prereqsHtml}</div>
          </div>

          <div class="card" style="padding: var(--space-4);">
            <h3 class="text-sm font-bold mb-3 flex align-center gap-2">
              ${UI.getIcon("unlock")} Completing this opens up
            </h3>
            <div class="chip-group">${leadsToHtml}</div>
          </div>
        </div>

        <!-- PYQ SECTION -->
        <section class="mb-8">
          <h2 class="text-lg mb-4">Previous Year Questions (2019–2026)</h2>

          <!-- Filters Bar -->
          <div class="card mb-4 no-print" style="padding: var(--space-4);">
            <div class="flex flex-column gap-3">
              <!-- Years Row -->
              <div class="flex align-center flex-wrap gap-2">
                <span class="text-xs font-semibold text-secondary" style="min-width: 60px;">YEAR:</span>
                <button class="chip clickable filter-year active" data-year="all" style="padding: 2px 8px; font-size: 11px;">All Years</button>
                ${["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"].map(y => `
                  <button class="chip clickable filter-year" data-year="${y}" style="padding: 2px 8px; font-size: 11px;">${y}</button>
                `).join("")}
              </div>
              
              <!-- Type & Marks Row -->
              <div class="flex align-center flex-wrap gap-4">
                <div class="flex align-center gap-2">
                  <span class="text-xs font-semibold text-secondary">TYPE:</span>
                  <button class="chip clickable filter-type active" data-type="all" style="padding: 2px 8px; font-size: 11px;">All Types</button>
                  <button class="chip clickable filter-type" data-type="MCQ" style="padding: 2px 8px; font-size: 11px;">MCQ</button>
                  <button class="chip clickable filter-type" data-type="NAT" style="padding: 2px 8px; font-size: 11px;">NAT</button>
                </div>
                <div class="flex align-center gap-2">
                  <span class="text-xs font-semibold text-secondary">MARKS:</span>
                  <button class="chip clickable filter-marks active" data-marks="all" style="padding: 2px 8px; font-size: 11px;">All Marks</button>
                  <button class="chip clickable filter-marks" data-marks="1" style="padding: 2px 8px; font-size: 11px;">1 Mark</button>
                  <button class="chip clickable filter-marks" data-marks="2" style="padding: 2px 8px; font-size: 11px;">2 Marks</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Questions List -->
          <div id="questions-list-container"></div>
        </section>

        <!-- Bottom Actions -->
        <div class="flex justify-between align-center flex-wrap gap-4 pt-4 no-print" style="border-top: 1px solid var(--border-subtle)">
          <div class="flex gap-2">
            ${prevTopic ? `
              <a href="#/topic/${prevTopic.id}" class="btn btn-secondary">
                ${UI.getIcon("arrow-left")} Prev Topic
              </a>
            ` : ""}
            ${nextTopic ? `
              <a href="#/topic/${nextTopic.id}" class="btn btn-secondary">
                Next Topic ${UI.getIcon("arrow-right")}
              </a>
            ` : ""}
          </div>

          <button id="toggle-done-btn" class="btn ${isDone ? "btn-danger" : "btn-primary"}">
            ${UI.getIcon("check")} ${isDone ? "Mark Incomplete" : "Mark as Completed"}
          </button>
        </div>
      </div>
    `;

    mainContainer.innerHTML = viewHtml;

    // Initial render of questions
    this.renderQuestions(matchingPyqs);

    // Setup filter variables
    let selectedYear = "all";
    let selectedType = "all";
    let selectedMarks = "all";

    // Setup filter listeners
    const setupFilters = () => {
      const yearBtns = document.querySelectorAll(".filter-year");
      yearBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          yearBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          selectedYear = btn.getAttribute("data-year");
          filterAndRender();
        });
      });

      const typeBtns = document.querySelectorAll(".filter-type");
      typeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          typeBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          selectedType = btn.getAttribute("data-type");
          filterAndRender();
        });
      });

      const marksBtns = document.querySelectorAll(".filter-marks");
      marksBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          marksBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          selectedMarks = btn.getAttribute("data-marks");
          filterAndRender();
        });
      });
    };

    const filterAndRender = () => {
      let filtered = [...matchingPyqs];
      if (selectedYear !== "all") {
        filtered = filtered.filter(q => q.year.toString() === selectedYear);
      }
      if (selectedType !== "all") {
        filtered = filtered.filter(q => q.type === selectedType);
      }
      if (selectedMarks !== "all") {
        filtered = filtered.filter(q => q.marks.toString() === selectedMarks);
      }
      this.renderQuestions(filtered);
    };

    setupFilters();

    // Toggle Done Button
    const doneBtn = document.getElementById("toggle-done-btn");
    if (doneBtn) {
      doneBtn.addEventListener("click", () => {
        const nextStatus = isDone ? "not_started" : "completed";
        ProgressManager.saveProgress(topic.id, nextStatus);
        
        // Re-render
        this.render(topicId, subjectsData, syllabusData, pyqsData);
      });
    }
  },

  renderQuestions(questions) {
    const container = document.getElementById("questions-list-container");
    if (!container) return;

    if (questions.length === 0) {
      container.innerHTML = `
        <div class="card text-center" style="padding: var(--space-8);">
          <p class="text-secondary">No PYQs match the selected criteria for this topic.</p>
        </div>
      `;
      return;
    }

    let html = "";
    questions.forEach((q, qIndex) => {
      const isMcq = q.type === "MCQ";
      
      html += `
        <div class="question-card" id="q-card-${qIndex}">
          <div class="question-header">
            <div class="flex gap-2 align-center flex-wrap">
              <span class="badge badge-year">${q.year}</span>
              <span class="badge badge-year">${q.marks} Mark${q.marks !== 1 ? 's' : ''}</span>
              <span class="badge badge-year" style="color:var(--accent-blue);">${q.type}</span>
              <span class="text-xs font-bold text-secondary">${q.questionNumber}</span>
            </div>
          </div>

          <div class="question-text">${this.formatMathText(q.questionText)}</div>

          ${isMcq ? `
            <!-- MCQ Options -->
            <div class="options-grid">
              ${Object.entries(q.options).map(([letter, text]) => `
                <button class="option-btn" data-letter="${letter}" data-q-index="${qIndex}">
                  <span class="option-letter">${letter}</span>
                  <span>${this.formatMathText(text)}</span>
                </button>
              `).join("")}
            </div>
          ` : `
            <!-- NAT Input -->
            <div class="nat-input-wrapper">
              <input type="text" class="nat-input" placeholder="Your numerical answer" id="nat-val-${qIndex}">
            </div>
          `}

          <!-- Actions -->
          <div class="flex justify-between align-center mt-2 no-print">
            <button class="btn btn-secondary check-answer-btn" data-q-index="${qIndex}" style="padding: 6px 14px; font-size: var(--text-xs);">
              Check Answer
            </button>
            <span class="chip" style="font-size: 10px;">${q.topic}</span>
          </div>

          <!-- Answer Reveal Panel (Hidden Initially) -->
          <div class="answer-panel" id="answer-panel-${qIndex}" style="display: none;">
            <div class="answer-header-row">
              <span id="result-status-icon-${qIndex}"></span>
              <span id="result-status-text-${qIndex}"></span>
            </div>
            <div class="explanation-text">
              <strong>Correct Answer:</strong> <span style="color: var(--accent-teal);" id="correct-ans-label-${qIndex}"></span>
              <p style="margin-top: var(--space-2);" class="text-secondary">${this.formatMathText(q.explanation || "No explanation provided. Solve based on formulas.")}</p>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Hook up option selections (MCQ)
    const optionBtns = container.querySelectorAll(".option-btn");
    optionBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const qIndex = btn.getAttribute("data-q-index");
        // Clear previous selections for this question
        const siblings = container.querySelectorAll(`.option-btn[data-q-index="${qIndex}"]`);
        siblings.forEach(s => s.classList.remove("selected"));
        
        // Add selected class to this button
        btn.classList.add("selected");
      });
    });

    // Hook up Check Answer Buttons
    const checkBtns = container.querySelectorAll(".check-answer-btn");
    checkBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const qIndex = btn.getAttribute("data-q-index");
        const q = questions[qIndex];
        const panel = document.getElementById(`answer-panel-${qIndex}`);
        const statusIcon = document.getElementById(`result-status-icon-${qIndex}`);
        const statusText = document.getElementById(`result-status-text-${qIndex}`);
        const correctAnsLabel = document.getElementById(`correct-ans-label-${qIndex}`);

        if (!panel || !q) return;

        let isCorrect = false;

        if (q.type === "MCQ") {
          // Find selected letter
          const selectedBtn = container.querySelector(`.option-btn[data-q-index="${qIndex}"].selected`);
          
          if (!selectedBtn) {
            alert("Please select an option first!");
            return;
          }

          const selectedLetter = selectedBtn.getAttribute("data-letter");
          isCorrect = selectedLetter === q.correctAnswer;

          // Color code options
          const allOptions = container.querySelectorAll(`.option-btn[data-q-index="${qIndex}"]`);
          allOptions.forEach(opt => {
            const letter = opt.getAttribute("data-letter");
            opt.disabled = true; // Disable further selections
            if (letter === q.correctAnswer) {
              opt.classList.add("correct");
            } else if (letter === selectedLetter && !isCorrect) {
              opt.classList.add("wrong");
            }
          });

          statusIcon.innerHTML = isCorrect ? UI.getIcon("check", "text-success") : "❌";
          statusIcon.style.color = isCorrect ? "var(--accent-teal)" : "var(--accent-red)";
          statusText.textContent = isCorrect ? `Correct! Option ${q.correctAnswer} is correct.` : `Incorrect. Your answer: ${selectedLetter} | Correct: ${q.correctAnswer}`;
          statusText.style.color = isCorrect ? "var(--accent-teal)" : "var(--accent-red)";
          correctAnsLabel.textContent = `Option ${q.correctAnswer}`;

        } else {
          // NAT Input
          const inputEl = document.getElementById(`nat-val-${qIndex}`);
          if (!inputEl) return;
          const userVal = parseFloat(inputEl.value.trim());

          if (isNaN(userVal)) {
            alert("Please enter a numerical value!");
            return;
          }

          inputEl.disabled = true; // Disable inputs

          // Handle exact value vs ranges
          // e.g. "48 to 48" or "2.80 to 2.85" or single number "1000"
          const keyRange = q.correctAnswer.split(" to ");
          if (keyRange.length === 2) {
            const min = parseFloat(keyRange[0]);
            const max = parseFloat(keyRange[1]);
            isCorrect = userVal >= min && userVal <= max;
          } else {
            const val = parseFloat(q.correctAnswer);
            isCorrect = Math.abs(userVal - val) < 0.05; // 0.05 tolerance for floating points
          }

          statusIcon.innerHTML = isCorrect ? UI.getIcon("check", "text-success") : "❌";
          statusIcon.style.color = isCorrect ? "var(--accent-teal)" : "var(--accent-red)";
          statusText.textContent = isCorrect ? `Correct! Your answer is in the acceptable range.` : `Incorrect. Your answer: ${userVal} | Correct: ${q.correctAnswer}`;
          statusText.style.color = isCorrect ? "var(--accent-teal)" : "var(--accent-red)";
          correctAnsLabel.textContent = q.correctAnswer;
        }

        // Show panel
        panel.style.display = "flex";
        btn.disabled = true; // Disable check button
      });
    });
  },

  renderSubjectPractice(subjectId, subjectsData, syllabusData, pyqsData) {
    const mainContainer = document.getElementById("main-content-area");
    if (!mainContainer) return;

    const subject = subjectsData.find(s => s.id === subjectId);
    if (!subject) {
      window.location.hash = "#/";
      return;
    }

    // Set breadcrumbs
    UI.renderBreadcrumbs([
      { name: subject.name, link: `#/subject/${subject.id}` },
      { name: "Subject Practice" }
    ]);

    // Find all topic IDs in this subject
    const subjectTopics = syllabusData.filter(t => t.subjectId === subjectId);
    const topicIds = subjectTopics.map(t => t.id);

    // Filter relevant questions for this subject
    const matchingPyqs = pyqsData.filter(q => topicIds.includes(q.topicId));

    const viewHtml = `
      <div class="page-view">
        <header class="mb-6">
          <h1 class="text-2xl mb-1">Practice All ${subject.name} PYQs</h1>
          <p class="text-secondary text-sm font-semibold mb-3" style="color:${subject.color}">
            Solving all ${matchingPyqs.length} available questions across all topics of ${subject.name}
          </p>
        </header>

        <!-- PYQ SECTION -->
        <section class="mb-8">
          <!-- Filters Bar -->
          <div class="card mb-4 no-print" style="padding: var(--space-4);">
            <div class="flex flex-column gap-3">
              <!-- Years Row -->
              <div class="flex align-center flex-wrap gap-2">
                <span class="text-xs font-semibold text-secondary" style="min-width: 60px;">YEAR:</span>
                <button class="chip clickable filter-year active" data-year="all" style="padding: 2px 8px; font-size: 11px;">All Years</button>
                ${["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"].map(y => `
                  <button class="chip clickable filter-year" data-year="${y}" style="padding: 2px 8px; font-size: 11px;">${y}</button>
                `).join("")}
              </div>
              
              <!-- Type & Marks Row -->
              <div class="flex align-center flex-wrap gap-4">
                <div class="flex align-center gap-2">
                  <span class="text-xs font-semibold text-secondary">TYPE:</span>
                  <button class="chip clickable filter-type active" data-type="all" style="padding: 2px 8px; font-size: 11px;">All Types</button>
                  <button class="chip clickable filter-type" data-type="MCQ" style="padding: 2px 8px; font-size: 11px;">MCQ</button>
                  <button class="chip clickable filter-type" data-type="NAT" style="padding: 2px 8px; font-size: 11px;">NAT</button>
                </div>
                <div class="flex align-center gap-2">
                  <span class="text-xs font-semibold text-secondary">MARKS:</span>
                  <button class="chip clickable filter-marks active" data-marks="all" style="padding: 2px 8px; font-size: 11px;">All Marks</button>
                  <button class="chip clickable filter-marks" data-marks="1" style="padding: 2px 8px; font-size: 11px;">1 Mark</button>
                  <button class="chip clickable filter-marks" data-marks="2" style="padding: 2px 8px; font-size: 11px;">2 Marks</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Questions List -->
          <div id="questions-list-container"></div>
        </section>

        <!-- Bottom Actions -->
        <div class="flex justify-between align-center flex-wrap gap-4 pt-4 no-print" style="border-top: 1px solid var(--border-subtle)">
          <a href="#/subject/${subject.id}" class="btn btn-secondary">
            ${UI.getIcon("arrow-left")} Back to Roadmap
          </a>
        </div>
      </div>
    `;

    mainContainer.innerHTML = viewHtml;

    // Initial render of questions
    this.renderQuestions(matchingPyqs);

    // Setup filter variables
    let selectedYear = "all";
    let selectedType = "all";
    let selectedMarks = "all";

    // Setup filter listeners
    const setupFilters = () => {
      const yearBtns = document.querySelectorAll(".filter-year");
      yearBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          yearBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          selectedYear = btn.getAttribute("data-year");
          filterAndRender();
        });
      });

      const typeBtns = document.querySelectorAll(".filter-type");
      typeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          typeBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          selectedType = btn.getAttribute("data-type");
          filterAndRender();
        });
      });

      const marksBtns = document.querySelectorAll(".filter-marks");
      marksBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          marksBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          selectedMarks = btn.getAttribute("data-marks");
          filterAndRender();
        });
      });
    };

    const filterAndRender = () => {
      let filtered = [...matchingPyqs];
      if (selectedYear !== "all") {
        filtered = filtered.filter(q => q.year.toString() === selectedYear);
      }
      if (selectedType !== "all") {
        filtered = filtered.filter(q => q.type === selectedType);
      }
      if (selectedMarks !== "all") {
        filtered = filtered.filter(q => q.marks.toString() === selectedMarks);
      }
      this.renderQuestions(filtered);
    };

    setupFilters();
  },

  formatMathText(text) {
    if (!text) return "";
    let formatted = text;

    // 1. Superscripts / Powers
    // Matches e.g. e^-2t or e^{-2t} or e^(s)
    formatted = formatted.replace(/e\^\{([^}]+)\}/gi, 'e<sup>$1</sup>');
    formatted = formatted.replace(/e\^\(([^)]+)\)/gi, 'e<sup>$1</sup>');
    formatted = formatted.replace(/e\^([-\d\w]+)/gi, 'e<sup>$1</sup>');
    
    // Matches e.g. 10^5 or 10^16 or 10^-19 or 105 or 10-9 or 1016
    formatted = formatted.replace(/\b10\^\{?(-?\d+)\}?\b/g, '10<sup>$1</sup>');
    formatted = formatted.replace(/\b10\^(-?\d+)\b/g, '10<sup>$1</sup>');
    formatted = formatted.replace(/\b10([456789])\b/g, '10<sup>$1</sup>'); // e.g. 105 -> 10^5, 107 -> 10^7
    formatted = formatted.replace(/\b10(\-\d+)\b/g, '10<sup>$1</sup>'); // e.g. 10-9 -> 10^-9
    formatted = formatted.replace(/\b10(1[0123456789])\b/g, '10<sup>$1</sup>'); // e.g. 1016 -> 10^16, 1010 -> 10^10, 1015 -> 10^15
    formatted = formatted.replace(/\b10\^-(\d+)\b/g, '10<sup>-$1</sup>');
    
    // Matches variables with powers like x^2, y^3, s^2, z^-1, x2, y2, s2, z-1
    formatted = formatted.replace(/\b([a-z])\^\{?(-?\d+)\}?\b/gi, '$1<sup>$2</sup>');
    formatted = formatted.replace(/\b([a-z])\^(-?\d+)\b/gi, '$1<sup>$2</sup>');
    formatted = formatted.replace(/\b([a-z])([2345])\b/gi, '$1<sup>$2</sup>'); // e.g. x2 -> x^2, s2 -> s^2

    // 2. Subscripts
    // Match variables with explicit underscore first, e.g. V_CC -> V<sub>CC</sub>
    formatted = formatted.replace(/\b([VIRNCEftQJK])_([a-zA-Z0-9+-]+)\b/g, '$1<sub>$2</sub>');
    
    // Match variables without underscore, e.g. VCC -> V<sub>CC</sub>
    formatted = formatted.replace(/\bV(CC|EE|DD|SS|BE|CE|BC|in|out|o|i|c|d|th|oc|sc|bi)\b/g, 'V<sub>$1</sub>');
    formatted = formatted.replace(/\bI(o|i|c|b|e|n|L|C|sc)\b/g, 'I<sub>$1</sub>');
    formatted = formatted.replace(/\bR(th|L|C|g|s|d|eq|in)\b/g, 'R<sub>$1</sub>');
    formatted = formatted.replace(/\bN(p|z|D|A)\b/g, 'N<sub>$1</sub>');
    formatted = formatted.replace(/\bn(i|0)\b/g, 'n<sub>$1</sub>');
    formatted = formatted.replace(/\bp(0)\b/g, 'p<sub>$1</sub>');
    formatted = formatted.replace(/\bC(j|ox|s)\b/g, 'C<sub>$1</sub>');
    formatted = formatted.replace(/\bE(fn|fp|c|v|g)\b/g, 'E<sub>$1</sub>');
    formatted = formatted.replace(/\bf(c|m|s|T)\b/g, 'f<sub>$1</sub>');
    formatted = formatted.replace(/\bt(ox|pd|setup|hold|r|f)\b/g, 't<sub>$1</sub>');
    
    // Series and variables like SA, SB
    formatted = formatted.replace(/\bS([A-B0-9])\b/g, 'S<sub>$1</sub>');
    formatted = formatted.replace(/\ba(2m(\+1)?)\b/g, 'a<sub>$1</sub>');
    formatted = formatted.replace(/\bTE(10)\b/g, 'TE<sub>$1</sub>');
    
    // Binary registers
    formatted = formatted.replace(/\b(b7b6b5b4b3b2b1b0)\b/g, 'b<sub>7</sub>b<sub>6</sub>b<sub>5</sub>b<sub>4</sub>b<sub>3</sub>b<sub>2</sub>b<sub>1</sub>b<sub>0</sub>');
    
    // Format other common math symbols
    formatted = formatted.replace(/\bpi\b/g, 'π');
    formatted = formatted.replace(/\beta\b/g, 'β');
    formatted = formatted.replace(/\bomega\b/g, 'ω');
    formatted = formatted.replace(/\blambda\b/g, 'λ');
    formatted = formatted.replace(/\bdelta\b/g, 'δ');
    formatted = formatted.replace(/\bepsilon\b/g, 'ε');

    return formatted;
  }
};
window.PYQs = PYQs;
