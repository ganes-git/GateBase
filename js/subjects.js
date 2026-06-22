// Subjects Selector Module for GateBase
const Subjects = {
  render(subjectsData, syllabusData) {
    const mainContainer = document.getElementById("main-content-area");
    if (!mainContainer) return;

    // Reset breadcrumbs
    UI.renderBreadcrumbs([]);

    // Sort states
    let currentSort = localStorage.getItem("gateprep_subject_sort") || "default";

    const subjectsHtml = `
      <div class="page-view">
        <header class="mb-6">
          <h1 class="text-3xl mb-1">GateBase</h1>
          <p class="text-secondary text-md">10 subjects. 8 years of PYQs. Your plan, your pace.</p>
        </header>

        <!-- Controls Row -->
        <div class="flex justify-between align-center mb-6 flex-wrap gap-4 no-print">
          <div>
            <span class="text-secondary text-sm font-semibold mr-2">Sort Subjects By:</span>
            <select id="subject-sort-select" class="form-input" style="padding: 6px 12px; font-size: var(--text-sm);">
              <option value="default" ${currentSort === "default" ? "selected" : ""}>Academy Priority</option>
              <option value="pyq" ${currentSort === "pyq" ? "selected" : ""}>Total PYQ Count</option>
              <option value="hours" ${currentSort === "hours" ? "selected" : ""}>Estimated Study Hours</option>
              <option value="alphabetical" ${currentSort === "alphabetical" ? "selected" : ""}>A-Z</option>
            </select>
          </div>
          <a href="#/planner" class="btn btn-primary">
            ${UI.getIcon("calendar")} Study Planner
          </a>
        </div>

        <!-- Subjects Grid -->
        <div class="subject-grid" id="subjects-grid-container"></div>
      </div>
    `;

    mainContainer.innerHTML = subjectsHtml;

    // Render grid contents
    this.renderGrid(subjectsData, syllabusData, currentSort);

    // Setup listener
    const selectEl = document.getElementById("subject-sort-select");
    if (selectEl) {
      selectEl.addEventListener("change", (e) => {
        const sortVal = e.target.value;
        localStorage.setItem("gateprep_subject_sort", sortVal);
        this.renderGrid(subjectsData, syllabusData, sortVal);
      });
    }
  },

  renderGrid(subjectsData, syllabusData, sortType) {
    const container = document.getElementById("subjects-grid-container");
    if (!container) return;

    // Clone to sort
    let subjects = [...subjectsData];

    // Sort logic
    if (sortType === "pyq") {
      subjects.sort((a, b) => b.totalPyqCount - a.totalPyqCount);
    } else if (sortType === "hours") {
      subjects.sort((a, b) => b.totalEstimatedHours - a.totalEstimatedHours);
    } else if (sortType === "alphabetical") {
      subjects.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Default chronological ordering defined in subjectsData
      // Already pre-sorted in generate_data.js!
    }

    let gridHtml = "";
    subjects.forEach(subject => {
      // Calculate progress percentage
      const progress = ProgressManager.getSubjectCompletionMetrics(subject.id, syllabusData);
      
      // Calculate high priority percentage
      // For high yield badge, check if > 50% of topics in this subject are High priority
      const subjectTopics = syllabusData.filter(t => t.subjectId === subject.id);
      const highPriorityTopics = subjectTopics.filter(t => t.priority === "High");
      const highYield = (highPriorityTopics.length / subjectTopics.length) > 0.5;

      // Calculate priority segments
      const highCount = highPriorityTopics.length;
      const medCount = subjectTopics.filter(t => t.priority === "Medium").length;
      const lowCount = subjectTopics.filter(t => t.priority === "Low").length;
      const totalCount = subjectTopics.length;

      const highPct = totalCount > 0 ? (highCount / totalCount) * 100 : 0;
      const medPct = totalCount > 0 ? (medCount / totalCount) * 100 : 0;
      const lowPct = totalCount > 0 ? (lowCount / totalCount) * 100 : 0;

      gridHtml += `
        <a href="#/subject/${subject.id}" class="card subject-card">
          <div class="subject-accent-bar" style="background-color: ${subject.color}"></div>
          
          <div class="flex justify-between align-center mb-2">
            <h2 class="card-title" style="margin-bottom: 0;">${subject.name}</h2>
            ${highYield ? `<span class="badge badge-yield">High Yield</span>` : ""}
          </div>

          <div class="subject-meta-grid">
            <div class="subject-meta-item">
              <span class="text-secondary text-xs font-semibold">TOPICS</span>
              <span class="subject-meta-val">${subject.totalTopics}</span>
            </div>
            <div class="subject-meta-item">
              <span class="text-secondary text-xs font-semibold">EST. HOURS</span>
              <span class="subject-meta-val">${subject.totalEstimatedHours}h</span>
            </div>
            <div class="subject-meta-item">
              <span class="text-secondary text-xs font-semibold">TOTAL PYQs</span>
              <span class="subject-meta-val">${subject.totalPyqCount}</span>
            </div>
            <div class="subject-meta-item">
              <span class="text-secondary text-xs font-semibold">COMPLETED</span>
              <span class="subject-meta-val">${progress.percentage}%</span>
            </div>
          </div>

          <!-- Priority distribution bar -->
          <div class="priority-distribution" title="High: ${highCount}, Med: ${medCount}, Low: ${lowCount}">
            <div class="priority-seg high" style="width: ${highPct}%"></div>
            <div class="priority-seg medium" style="width: ${medPct}%"></div>
            <div class="priority-seg low" style="width: ${lowPct}%"></div>
          </div>

          <!-- Mini progress bar -->
          <div class="flex justify-between align-center mb-1">
            <span class="text-secondary text-xs font-semibold">SUBJECT PROGRESS</span>
            <span class="text-xs font-bold" style="color: var(--accent-teal)">${progress.completed}/${progress.total} Done</span>
          </div>
          <div class="progress-track" style="height: 4px;">
            <div class="progress-fill" style="width: ${progress.percentage}%; background-color: var(--accent-teal);"></div>
          </div>
        </a>
      `;
    });

    container.innerHTML = gridHtml;
  }
};
window.Subjects = Subjects;
