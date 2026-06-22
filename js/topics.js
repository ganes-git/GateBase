// Topics Roadmap Module for GateBase
const Topics = {
  render(subjectId, subjectsData, syllabusData) {
    const mainContainer = document.getElementById("main-content-area");
    if (!mainContainer) return;

    const subject = subjectsData.find(s => s.id === subjectId);
    if (!subject) {
      window.location.hash = "#/";
      return;
    }

    // Set breadcrumbs
    UI.renderBreadcrumbs([{ name: subject.name }]);

    const subjectTopics = syllabusData.filter(t => t.subjectId === subjectId);

    // Compute "Where to start" topic
    // Rules: zero prerequisites (isStartingPoint === true), sorted by highest PYQ count first, then highest marks
    const startingPoints = subjectTopics.filter(t => t.isStartingPoint || t.prerequisites.length === 0);
    startingPoints.sort((a, b) => b.pyqCount - a.pyqCount || b.marksTotal - a.marksTotal);
    const startTopic = startingPoints[0];

    // Compute subject stats
    const highPriorityCount = subjectTopics.filter(t => t.priority === "High").length;
    const totalPyqs = subjectTopics.reduce((sum, t) => sum + t.pyqCount, 0);
    const totalHours = subjectTopics.reduce((sum, t) => sum + t.estimatedHours, 0);

    let html = `
      <div class="page-view">
        <header class="mb-6">
          <div class="flex justify-between align-center mb-2 flex-wrap gap-4">
            <h1 class="text-2xl" style="margin: 0;">${subject.name}</h1>
            <a href="#/subject/${subject.id}/practice" class="btn btn-primary" style="padding: 6px 14px; font-size: var(--text-xs);">
              ${UI.getIcon("book")} Practice All ${subject.name} PYQs
            </a>
          </div>
          
          <!-- Summary Row -->
          <div class="flex gap-4 align-center flex-wrap text-secondary text-sm font-semibold mb-4">
            <span class="chip">${subjectTopics.length} Topics</span>
            <span class="chip" style="border-color: rgba(255,92,92,0.3); color: var(--accent-red);">${highPriorityCount} High Yield</span>
            <span class="chip" style="border-color: rgba(61,142,255,0.3); color: var(--accent-blue);">${totalPyqs} PYQs</span>
            <span class="chip">${totalHours} Est. Hours</span>
          </div>
        </header>

        <!-- Where to Start Banner -->
        ${startTopic ? `
          <div class="start-banner">
            <span style="font-size: 24px; color: var(--accent-teal)">🎯</span>
            <div class="start-banner-content">
              <span class="text-xs font-bold" style="color: var(--accent-teal)">RECOMMENDED FIRST STEP</span>
              <a href="#/topic/${startTopic.id}" class="font-semibold text-primary" style="font-size: var(--text-md); margin: 2px 0;">${startTopic.name}</a>
              <span class="text-secondary text-sm">
                No prerequisites needed. Highly tested with <strong>${startTopic.pyqCount} PYQs</strong>. ${startTopic.gateInsight}
              </span>
            </div>
          </div>
        ` : ""}

        <!-- Topic List container -->
        <div style="position: relative; padding-bottom: 24px;">
          <!-- SVG Overlay for Circuit Lines -->
          <svg class="circuit-overlay" id="circuit-svg-lines"></svg>
          
          <div class="topic-list" id="topics-list-container"></div>
        </div>
      </div>
    `;

    mainContainer.innerHTML = html;

    // Render topic cards
    this.renderTopicsList(subjectId, subjectTopics, syllabusData);

    // Draw dependency lines
    setTimeout(() => this.drawCircuitLines(subjectId, syllabusData), 100);

    // Redraw lines on window resize
    window.removeEventListener("resize", this.resizeHandler);
    this.resizeHandler = () => this.drawCircuitLines(subjectId, syllabusData);
    window.addEventListener("resize", this.resizeHandler);
  },

  renderTopicsList(subjectId, subjectTopics, syllabusData) {
    const container = document.getElementById("topics-list-container");
    if (!container) return;

    let html = "";
    subjectTopics.forEach(topic => {
      const status = ProgressManager.getTopicStatus(topic.id);
      const isDone = status === "completed";

      // Prerequisite check
      let isReady = true;
      let unresolvedPrereqs = [];
      
      topic.prerequisites.forEach(prereqId => {
        const prereqStatus = ProgressManager.getTopicStatus(prereqId);
        if (prereqStatus !== "completed") {
          isReady = false;
          // Find display name of prereq
          const prereqObj = syllabusData.find(t => t.id === prereqId);
          if (prereqObj) unresolvedPrereqs.push(prereqObj.name);
        }
      });

      // Status class
      let borderClass = "";
      if (isDone) borderClass = "border-color: var(--accent-teal);";
      
      // Determine badge class
      let badgeClass = "badge-low";
      if (topic.priority === "High") badgeClass = "badge-high";
      if (topic.priority === "Medium") badgeClass = "badge-medium";

      // Prereqs display
      let prereqsHtml = "";
      if (topic.prerequisites.length > 0) {
        const names = topic.prerequisites.map(pid => {
          const t = syllabusData.find(x => x.id === pid);
          return t ? t.name : pid;
        });
        prereqsHtml = `
          <div class="topic-io-section">
            <span class="text-secondary font-semibold" style="display:flex; align-items:center; gap:4px;">
              ${UI.getIcon("lock")} Prereqs:
            </span>
            <div class="chip-group">
              ${names.map(name => `<span class="chip">${name}</span>`).join("")}
            </div>
          </div>
        `;
      }

      // Unlocks display
      let unlocksHtml = "";
      if (topic.leadsTo && topic.leadsTo.length > 0) {
        const names = topic.leadsTo.map(pid => {
          const t = syllabusData.find(x => x.id === pid);
          return t ? t.name : pid;
        });
        unlocksHtml = `
          <div class="topic-io-section">
            <span class="text-secondary font-semibold" style="display:flex; align-items:center; gap:4px;">
              ${UI.getIcon("unlock")} Unlocks:
            </span>
            <div class="chip-group">
              ${names.map(name => `<span class="chip" style="color: var(--accent-teal);">${name}</span>`).join("")}
            </div>
          </div>
        `;
      }

      html += `
        <div class="card topic-card" id="card-${topic.id}" style="${borderClass}" data-topic-id="${topic.id}">
          <div class="topic-card-header">
            <div>
              <div class="topic-card-title-container mb-2">
                <a href="#/topic/${topic.id}" class="card-title" style="margin-bottom:0; font-size: var(--text-md);">${topic.name}</a>
                ${topic.isStartingPoint ? `<span class="badge badge-starting">Start Here</span>` : ""}
                ${(!isDone && isReady && topic.prerequisites.length > 0) ? `<span class="ready-badge">Ready to study</span>` : ""}
              </div>
              <div class="topic-meta-row mb-2">
                <span class="badge ${badgeClass}">${topic.priority} Priority</span>
                <span class="text-xs text-secondary font-semibold flex align-center gap-1">
                  ${UI.getIcon("clock")} ${topic.estimatedHours} Hours
                </span>
                <span class="text-xs text-secondary font-semibold flex align-center gap-1">
                  ${UI.getIcon("book")} ${topic.pyqCount} PYQ${topic.pyqCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <!-- Done Checkbox -->
            <div class="flex align-center gap-2 no-print" style="flex-shrink:0;">
              <label class="checkbox-label text-sm font-semibold flex align-center" style="user-select:none;">
                <input type="checkbox" class="topic-done-checkbox" data-topic-id="${topic.id}" ${isDone ? "checked" : ""}>
                Mark Done
              </label>
            </div>
          </div>

          <p class="text-secondary text-sm">${topic.description}</p>
          
          ${prereqsHtml}
          ${unlocksHtml}
        </div>
      `;
    });

    container.innerHTML = html;

    // Hook up checkboxes
    const checkboxes = container.querySelectorAll(".topic-done-checkbox");
    checkboxes.forEach(cb => {
      cb.addEventListener("click", (e) => {
        e.stopPropagation(); // Avoid triggering card navigation
      });
      cb.addEventListener("change", (e) => {
        const id = e.target.getAttribute("data-topic-id");
        const status = e.target.checked ? "completed" : "not_started";
        ProgressManager.saveProgress(id, status);
        
        // Re-render view to refresh states and classes
        this.render(subjectId, syllabusData.filter(t => t.subjectId === subjectId), syllabusData);
      });
    });

    // Hook up card body click (navigates to topic detail)
    const cards = container.querySelectorAll(".topic-card");
    cards.forEach(card => {
      card.addEventListener("click", (e) => {
        // If user clicked link or input, don't navigate twice
        if (e.target.tagName === "INPUT" || e.target.tagName === "A" || e.target.closest("a") || e.target.closest("label")) {
          return;
        }
        const tid = card.getAttribute("data-topic-id");
        window.location.hash = `#/topic/${tid}`;
      });
    });
  },

  // ECE CIRCUIT LINES
  drawCircuitLines(subjectId, syllabusData) {
    const svg = document.getElementById("circuit-svg-lines");
    const container = document.getElementById("topics-list-container");
    if (!svg || !container) return;

    // Reset SVG
    svg.innerHTML = "";
    
    // Set SVG size to match container
    const containerRect = container.getBoundingClientRect();
    svg.style.width = `${containerRect.width}px`;
    svg.style.height = `${containerRect.height}px`;

    const subjectTopics = syllabusData.filter(t => t.subjectId === subjectId);
    let pathsDrawn = false;

    subjectTopics.forEach(topic => {
      if (topic.prerequisites.length === 0) return;

      const destCard = document.getElementById(`card-${topic.id}`);
      if (!destCard) return;
      const destRect = destCard.getBoundingClientRect();

      topic.prerequisites.forEach(prereqId => {
        const srcCard = document.getElementById(`card-${prereqId}`);
        if (!srcCard) return;

        const srcRect = srcCard.getBoundingClientRect();

        // Calculate points relative to the container
        const srcX = (srcRect.left + srcRect.right) / 2 - containerRect.left;
        const srcY = srcRect.bottom - containerRect.top;

        const destX = (destRect.left + destRect.right) / 2 - containerRect.left;
        const destY = destRect.top - containerRect.top;

        // Create circuit path (orthogonal routing)
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        
        // Drawing an orthogonal circuit trace
        const midY = (srcY + destY) / 2;
        const d = `M ${srcX} ${srcY} L ${srcX} ${midY} L ${destX} ${midY} L ${destX} ${destY}`;
        
        path.setAttribute("d", d);
        
        // If prereq is done, color it active
        const srcDone = ProgressManager.getTopicStatus(prereqId) === "completed";
        path.setAttribute("class", srcDone ? "circuit-path active" : "circuit-path");
        
        // Append elements
        svg.appendChild(path);

        // Add small circular joint nodes at the bends
        const circle1 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle1.setAttribute("cx", srcX);
        circle1.setAttribute("cy", midY);
        circle1.setAttribute("r", "3");
        circle1.setAttribute("fill", srcDone ? "var(--accent-active)" : "var(--border-subtle)");
        svg.appendChild(circle1);

        const circle2 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle2.setAttribute("cx", destX);
        circle2.setAttribute("cy", midY);
        circle2.setAttribute("r", "3");
        circle2.setAttribute("fill", srcDone ? "var(--accent-active)" : "var(--border-subtle)");
        svg.appendChild(circle2);

        pathsDrawn = true;
      });
    });
  }
};
window.Topics = Topics;
