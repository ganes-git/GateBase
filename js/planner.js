// Study Planner Module for GateBase
const Planner = {
  render(subjectsData, syllabusData, networksNotes, deNotes) {
    const mainContainer = document.getElementById("main-content-area");
    if (!mainContainer) return;

    // Set breadcrumbs
    UI.renderBreadcrumbs([{ name: "Study Planner" }]);

    const settings = ProgressManager.getSettings();
    const savedPlan = ProgressManager.getPlan();

    const viewHtml = `
      <div class="page-view">
        <header class="mb-6">
          <h1 class="text-3xl mb-1">Personalised Study Planner</h1>
          <p class="text-secondary text-sm">Design a week-by-week study program tailored to your college schedule and pace.</p>
        </header>

        <div class="planner-panel no-print" id="planner-input-panel">
          <!-- Left side: Inputs -->
          <div class="card">
            <h3 class="text-md mb-4 font-semibold text-primary">Planner Configurations</h3>
            
            <div class="form-group mb-4">
              <label class="form-label">Plan Start Date</label>
              <input type="date" id="planner-start-date" class="form-input" value="${settings.startDate}">
            </div>

            <div class="form-group mb-4">
              <label class="form-label">Total Study Weeks Available</label>
              <input type="number" id="planner-weeks" class="form-input" value="${settings.weeks}" min="1" max="100">
            </div>

            <div class="form-group mb-4">
              <label class="form-label">Weekday Study Hours (Mon-Fri, per day)</label>
              <input type="number" id="planner-weekday-hrs" class="form-input" value="${settings.weekdayHrs}" min="0" max="6" step="0.5">
            </div>

            <div class="form-group mb-4">
              <label class="form-label">Saturday Evening Class Review (hours)</label>
              <input type="number" id="planner-sat-hrs" class="form-input" value="${settings.saturdayHrs}" min="0" max="6" step="0.5">
            </div>

            <div class="form-group mb-4">
              <label class="form-label">Sunday Full study (hours)</label>
              <input type="number" id="planner-sun-hrs" class="form-input" value="${settings.sundayHrs}" min="0" max="12" step="0.5">
            </div>

            <div class="form-group mb-4">
              <label class="form-label">Planning Strategy Mode</label>
              <div class="toggle-group" id="planner-mode-toggle">
                <div class="toggle-option ${settings.mode === "pyq" ? "active" : ""}" data-mode="pyq">PYQ Priority</div>
                <div class="toggle-option ${settings.mode === "academy" ? "active" : ""}" data-mode="academy">Academy Order</div>
              </div>
            </div>

            <button id="generate-plan-btn" class="btn btn-primary" style="width: 100%; margin-top: var(--space-4);">
              ${UI.getIcon("calendar")} Generate My Plan
            </button>
          </div>

          <!-- Right side: Subject Selector -->
          <div class="card">
            <h3 class="text-md mb-4 font-semibold text-primary">Subjects to Include</h3>
            <p class="text-secondary text-xs mb-3">Check the subjects you wish to schedule. Networks and Digital Circuits are pre-selected by default.</p>
            
            <div class="checkbox-group">
              ${subjectsData.map(subject => `
                <label class="checkbox-label">
                  <input type="checkbox" class="subject-checkbox" value="${subject.id}" 
                    ${settings.subjects.includes(subject.id) ? "checked" : ""}>
                  ${subject.name}
                </label>
              `).join("")}
            </div>

            <div style="margin-top: var(--space-6); padding-top: var(--space-4); border-top: 1px solid var(--border-subtle);" class="text-xs text-secondary">
              <p class="font-bold text-primary mb-1">Student Context Rules Enforced:</p>
              <p>• 25% pace buffer added to all topic estimates.</p>
              <p>• Weeks 1-2 prioritize fundamental Network Theory concepts (starting points).</p>
              <p>• Weeks 3+ interleave Sunday Digital Circuits revision slots (since coaching is complete).</p>
            </div>
          </div>
        </div>

        <!-- Output Panel -->
        <div id="planner-output-container" class="planner-results" style="display: ${savedPlan ? "block" : "none"};">
          <div class="flex justify-between align-center mb-4 flex-wrap gap-4 no-print">
            <h2 class="text-xl">Your Personalized Study Schedule</h2>
            <div class="flex gap-2">
              <button id="print-plan-btn" class="btn btn-secondary">
                ${UI.getIcon("print")} Print Plan
              </button>
              <button id="reset-plan-btn" class="btn btn-danger">
                Clear & Reset
              </button>
            </div>
          </div>

          <!-- Print-Only Schedule Title -->
          <h2 class="print-only" style="display:none; font-size:14pt; color:#000; margin-bottom:10px; font-family:'Space Grotesk',sans-serif; text-transform:uppercase; letter-spacing:1px;">Personalised Study Schedule</h2>

          <div class="card" style="padding: var(--space-4);">
            <table class="planner-table">
              <colgroup>
                <col style="width:18%">
                <col style="width:50%">
                <col style="width:32%">
              </colgroup>
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Core Topics to Study</th>
                  <th class="no-print">Session Type</th>
                  <th>PYQ Practice Focus</th>
                </tr>
              </thead>
              <tbody id="planner-table-body"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    mainContainer.innerHTML = viewHtml;

    // Toggle listener
    const toggleOptions = document.querySelectorAll(".toggle-option");
    let activeMode = settings.mode;
    toggleOptions.forEach(opt => {
      opt.addEventListener("click", () => {
        toggleOptions.forEach(o => o.classList.remove("active"));
        opt.classList.add("active");
        activeMode = opt.getAttribute("data-mode");
      });
    });

    // Reset Plan button listener
    const resetBtn = document.getElementById("reset-plan-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ProgressManager.clearPlan();
        document.getElementById("planner-output-container").style.display = "none";
      });
    }

    // Print Plan button listener
    const printBtn = document.getElementById("print-plan-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        window.print();
      });
    }

    // Generate Plan button listener
    const genBtn = document.getElementById("generate-plan-btn");
    if (genBtn) {
      genBtn.addEventListener("click", () => {
        const weeks = parseInt(document.getElementById("planner-weeks").value) || 40;
        const weekdayHrs = parseFloat(document.getElementById("planner-weekday-hrs").value) || 1.5;
        const satHrs = parseFloat(document.getElementById("planner-sat-hrs").value) || 2.5;
        const sunHrs = parseFloat(document.getElementById("planner-sun-hrs").value) || 7.0;
        const startDate = document.getElementById("planner-start-date").value;

        // Get selected subjects
        const selectedSubjects = [];
        document.querySelectorAll(".subject-checkbox:checked").forEach(cb => {
          selectedSubjects.push(cb.value);
        });

        if (selectedSubjects.length === 0) {
          alert("Please select at least one subject to generate a study plan!");
          return;
        }

        const newSettings = {
          weeks,
          weekdayHrs,
          saturdayHrs: satHrs,
          sundayHrs: sunHrs,
          subjects: selectedSubjects,
          mode: activeMode,
          startDate: startDate
        };

        ProgressManager.saveSettings(newSettings);
        
        const plan = this.generatePlanLogic(newSettings, syllabusData, networksNotes, deNotes);
        ProgressManager.savePlan(plan);

        document.getElementById("planner-output-container").style.display = "block";
        this.renderTable(plan);
        this.updatePrintLayout(newSettings);
      });
    }

    // Load saved plan if exists
    if (savedPlan) {
      this.renderTable(savedPlan);
      this.updatePrintLayout(settings);
    }
  },

  generatePlanLogic(settings, syllabusData, networksNotes, deNotes) {
    const { weeks, weekdayHrs, saturdayHrs, sundayHrs, subjects, mode, startDate } = settings;
    
    // 1. Calculate available hours per week
    const weeklyWeekdayHrs = weekdayHrs * 5;
    const weeklyHrs = weeklyWeekdayHrs + saturdayHrs + sundayHrs;
    
    // 2. Filter topics for selected subjects
    let topics = syllabusData.filter(t => subjects.includes(t.subjectId));

    // 3. Sort topics based on mode
    let sortedTopics = [];
    if (mode === "academy") {
      // Academy Order Mode:
      // Networks notes flow first, then DE notes flow, then remaining subjects sorted by PYQ priority
      const networksTopicsSorted = [];
      const deTopicsSorted = [];
      const remainingTopics = [];

      // Extract Networks notes order
      const networksOrder = [];
      networksNotes.forEach(group => {
        group.topics.forEach(t => {
          // Find the corresponding topic id in syllabusData
          const match = syllabusData.find(x => x.name.toLowerCase().includes(t.gateSubtopic.toLowerCase()) || t.gateSubtopic.toLowerCase().includes(x.name.toLowerCase()));
          if (match && match.subjectId === "network_theory") {
            networksOrder.push(match.id);
          }
        });
      });

      // Extract DE notes order
      const deOrder = [];
      deNotes.forEach(session => {
        session.syllabusMappings.forEach(mapping => {
          const match = syllabusData.find(x => x.name.toLowerCase().includes(mapping.toLowerCase()) || mapping.toLowerCase().includes(x.name.toLowerCase()));
          if (match && match.subjectId === "digital_circuits") {
            deOrder.push(match.id);
          }
        });
      });

      // Split topics
      topics.forEach(t => {
        if (t.subjectId === "network_theory") {
          networksTopicsSorted.push(t);
        } else if (t.subjectId === "digital_circuits") {
          deTopicsSorted.push(t);
        } else {
          remainingTopics.push(t);
        }
      });

      // Sort networks topics by notes flow order
      networksTopicsSorted.sort((a, b) => {
        const indexA = networksOrder.indexOf(a.id);
        const indexB = networksOrder.indexOf(b.id);
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });

      // Sort DE topics by notes flow order
      deTopicsSorted.sort((a, b) => {
        const indexA = deOrder.indexOf(a.id);
        const indexB = deOrder.indexOf(b.id);
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });

      // Sort remaining topics by PYQ priority
      remainingTopics.sort((a, b) => b.pyqCount - a.pyqCount || b.marksTotal - a.marksTotal);

      // Combine: Networks first, then DE, then others
      sortedTopics = [...networksTopicsSorted, ...deTopicsSorted, ...remainingTopics];

    } else {
      // PYQ Priority Mode:
      // Weight all topics by priority/pyqCount (most tested first)
      sortedTopics = [...topics].sort((a, b) => b.pyqCount - a.pyqCount || b.marksTotal - a.marksTotal);
    }

    // Rule: First 2 weeks always prioritize Networks starting point topics.
    // If networks is selected, extract networks starting point topics and put them at the very beginning of the study list.
    const hasNetworksSelected = subjects.includes("network_theory");
    if (hasNetworksSelected) {
      const networksStarts = sortedTopics.filter(t => t.subjectId === "network_theory" && (t.isStartingPoint || t.prerequisites.length === 0));
      // Remove them from their original positions
      const idsToMove = networksStarts.map(t => t.id);
      sortedTopics = sortedTopics.filter(t => !idsToMove.includes(t.id));
      // Insert at the front
      sortedTopics = [...networksStarts, ...sortedTopics];
    }

    // 4. Distribute topics to weeks
    const planWeeks = [];
    let currentTopicIndex = 0;

    // Compute baseDate once outside the loop (same every iteration)
    const baseDate = startDate ? new Date(startDate) : new Date();

    // DE revision: 2h from Sunday slot starting week 3, only if DE is selected
    const hasDE = subjects.includes("digital_circuits");
    const deRevisionHrs = 2;
    
    for (let w = 1; w <= weeks; w++) {
      let allocatedHrs = 0;
      const weekTopics = [];
      const isWeekThreePlus = w >= 3;

      // If DE revision is active (week >= 3 and DE selected), reduce available topic hours
      const currentWeekHrs = (isWeekThreePlus && hasDE) ? (weeklyHrs - deRevisionHrs) : weeklyHrs;

      while (currentTopicIndex < sortedTopics.length && allocatedHrs < currentWeekHrs) {
        const nextTopic = sortedTopics[currentTopicIndex];
        
        // Fit topic into this week, or force-start a new one if week is empty
        if (allocatedHrs + nextTopic.estimatedHours <= currentWeekHrs || weekTopics.length === 0) {
          weekTopics.push(nextTopic);
          allocatedHrs += nextTopic.estimatedHours;
          currentTopicIndex++;
        } else {
          // Overflow to next week
          break;
        }
      }

      // Compute week date range
      const weekStartDate = new Date(baseDate);
      weekStartDate.setDate(baseDate.getDate() + (w - 1) * 7);
      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekStartDate.getDate() + 6);
      
      const dateString = `${weekStartDate.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})} - ${weekEndDate.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})}`;

      planWeeks.push({
        weekNum: w,
        dates: dateString,
        topics: weekTopics.map(t => ({ id: t.id, name: t.name, hours: t.estimatedHours, subject: t.subject })),
        hasDeRevision: isWeekThreePlus && hasDE,
        weekdayHrs,
        saturdayHrs,
        sundayHrs
      });
    }

    return planWeeks;
  },

  renderTable(plan) {
    const tableBody = document.getElementById("planner-table-body");
    if (!tableBody) return;

    let html = "";
    plan.forEach(week => {
      const topicNames = week.topics.map(t => `<a href="#/topic/${t.id}" class="text-primary font-semibold">${t.name}</a>`).join(", ");
      
      // Determine session types — use actual user hours if stored with the week
      const wdHrs = week.weekdayHrs || 1.5;
      const satH  = week.saturdayHrs || 2.5;
      const sunH  = week.sundayHrs   || 7.0;
      let sessionType = `Mon-Fri: Theory reading &amp; Formulas (${wdHrs}h/day)<br>Sat: Coaching Class Review (${satH}h)`;
      let pyqFocus = `Sunday: Current Topic PYQs &amp; Problem solving (${sunH}h)`;

      if (week.hasDeRevision) {
        const pyqHrs = Math.max(sunH - 2, 1);
        pyqFocus = `Sunday: Current Topic PYQ Practice (${pyqHrs}h)<br><strong style='color: var(--accent-teal);'>+ Digital Circuits Practice Revision (2h)</strong>`;
      }

      html += `
        <tr class="week-row" data-week-id="${week.weekNum}">
          <td>
            <div class="font-heading font-semibold" style="font-size: var(--text-md);">Week ${week.weekNum}</div>
            <div class="text-secondary text-xs">${week.dates}</div>
          </td>
          <td>
            <div class="flex flex-column gap-1">
              ${week.topics.length > 0 ? topicNames : "<span class='text-secondary'>Buffer Week / Revision</span>"}
            </div>
            <div class="text-xs text-secondary mt-1">
              ${week.topics.map(t => `${t.name} (${t.hours}h)`).join(", ")}
            </div>
            
            <!-- Inline Day Breakdown (no page break splits) -->
            <div class="week-details-inline" id="week-details-${week.weekNum}" style="display: none; margin-top: var(--space-4);">
              <div class="day-breakdown-list">
                <h4 class="text-xs font-bold text-primary mb-2">Weekly Day-Level Schedule Breakdown</h4>
                <div class="day-breakdown-item">
                  <span class="day-name">Monday - Friday</span>
                  <span class="text-secondary">Theory Reading, Concept Clarification & Formula Notebook logging for: ${week.topics.map(t => t.name).join(", ") || "Revision"} (${wdHrs}h/day)</span>
                </div>
                <div class="day-breakdown-item">
                  <span class="day-name">Saturday</span>
                  <span class="text-secondary">Review academy session notes, practice basic examples (${satH}h in evening)</span>
                </div>
                <div class="day-breakdown-item">
                  <span class="day-name">Sunday</span>
                  <span class="text-secondary">
                    ${week.hasDeRevision ? `
                      ${Math.max(sunH - 2, 1)} hours: Solve topic-level GATE PYQs for current modules.<br>
                      <strong>2 hours: Revision & solving Digital Electronics PYQs (Logic Gates, K-Maps, Counters).</strong>
                    ` : `
                      ${sunH} hours: Deep problem solving session and completing 8 years of GATE ECE PYQs (2019-2026).
                    `}
                  </span>
                </div>
              </div>
            </div>
          </td>
          <td class="no-print">
            <div class="text-secondary text-xs">${sessionType}</div>
          </td>
          <td>
            <div class="text-secondary text-xs">${pyqFocus}</div>
          </td>
        </tr>
      `;
    });

    tableBody.innerHTML = html;

    // Expandable functionality
    const rows = tableBody.querySelectorAll(".week-row");
    rows.forEach(row => {
      row.addEventListener("click", (e) => {
        if (e.target.tagName === 'A' || e.target.closest('a')) return;
        const weekId = row.getAttribute("data-week-id");
        const detailsDiv = document.getElementById(`week-details-${weekId}`);
        if (detailsDiv) {
          const isVisible = detailsDiv.style.display === "block";
          detailsDiv.style.display = isVisible ? "none" : "block";
        }
      });
    });
  },
  updatePrintLayout(settings) {
    // Inject a compact plan-summary header above the schedule table.
    // This replaces the old full-page cover; no cover page, no student-details block.
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const baseDate = settings.startDate ? new Date(settings.startDate) : new Date();
    const formattedStartDate = baseDate.toLocaleDateString('en-US', options);
    const subjectList = (settings.subjects || []).join(', ').replace(/_/g, ' ');
    const strategyLabel = settings.mode === 'pyq'
      ? 'PYQ Priority (Weight-based)'
      : 'Academy Notes Order (Networks & Digital first)';

    // Remove any previous summary header
    const existing = document.getElementById('plan-print-summary');
    if (existing) existing.remove();

    // Build the compact summary block and insert it before the table card
    const outputContainer = document.getElementById('planner-output-container');
    if (!outputContainer) return;

    const summaryEl = document.createElement('div');
    summaryEl.id = 'plan-print-summary';
    summaryEl.className = 'print-only';
    summaryEl.style.cssText = 'display:none; margin-bottom:16px;';
    summaryEl.innerHTML = `
      <h1 style="font-family:'Space Grotesk',sans-serif; font-size:18pt; font-weight:700;
                 text-transform:uppercase; letter-spacing:1.5px; color:#000;
                 border-bottom:2px solid #000; padding-bottom:6px; margin-bottom:12px;">
        GATE ECE 2028 — Personalised Study Schedule
      </h1>
      <table style="width:100%; border-collapse:collapse; font-size:9.5pt; margin-bottom:4px;">
        <tbody>
          <tr>
            <td style="padding:3px 0; width:22%; font-weight:600; color:#000;">Plan Duration:</td>
            <td style="padding:3px 0; color:#000;">${settings.weeks} Weeks &nbsp;(from ${formattedStartDate})</td>
            <td style="padding:3px 0; width:22%; font-weight:600; color:#000;">Daily Hours (Mon–Fri):</td>
            <td style="padding:3px 0; color:#000;">${settings.weekdayHrs} h / day</td>
          </tr>
          <tr>
            <td style="padding:3px 0; font-weight:600; color:#000;">Saturday:</td>
            <td style="padding:3px 0; color:#000;">${settings.saturdayHrs} h &nbsp; &nbsp; Sunday: ${settings.sundayHrs} h</td>
            <td style="padding:3px 0; font-weight:600; color:#000;">Strategy:</td>
            <td style="padding:3px 0; color:#000;">${strategyLabel}</td>
          </tr>
        </tbody>
      </table>
      <hr style="border:none; border-top:1px solid #999; margin:8px 0 14px;">
    `;

    // Insert before the first child (the no-print heading row)
    outputContainer.insertBefore(summaryEl, outputContainer.firstChild);
  }
};
window.Planner = Planner;
