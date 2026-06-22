// UI Utilities and SVG Icon Library for GateBase
const UI = {
  // BREADCRUMBS
  renderBreadcrumbs(crumbs) {
    const container = document.getElementById("breadcrumb-container");
    if (!container) return;
    
    if (crumbs.length === 0) {
      container.innerHTML = "";
      container.style.display = "none";
      return;
    }

    container.style.display = "flex";
    let html = `<a href="#/">Home</a>`;
    
    crumbs.forEach((crumb, index) => {
      html += `
        <span class="breadcrumb-separator">${this.getIcon("chevron-right")}</span>
      `;
      if (crumb.link) {
        html += `<a href="${crumb.link}">${crumb.name}</a>`;
      } else {
        html += `<span class="text-primary">${crumb.name}</span>`;
      }
    });

    container.innerHTML = html;
  },

  // GLOBAL PROGRESS BAR SYNC
  updateGlobalProgressBar(syllabus) {
    const metrics = ProgressManager.getCompletionMetrics(syllabus);
    const fillEl = document.getElementById("global-progress-fill");
    const percEl = document.getElementById("global-progress-percentage");
    const labelEl = document.getElementById("global-progress-label");

    if (fillEl) fillEl.style.width = `${metrics.percentage}%`;
    if (percEl) percEl.textContent = `${metrics.percentage}%`;
    if (labelEl) labelEl.textContent = `${metrics.completed} of ${metrics.total} Topics`;
  },

  // INLINE SVG ICONS (sleek, single-color vector shapes)
  getIcon(name, customClass = "") {
    const icons = {
      "chevron-right": `<svg class="${customClass}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
      "home": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      "book": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5 14 15.5V2.5L4 6.5Z"/><path d="M20 19.5 10 15.5V2.5L20 6.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H10"/><path d="M20 19.5a2.5 2.5 0 0 0-2.5-2.5H10"/></svg>`,
      "calendar": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
      "clock": `<svg class="${customClass}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
      "award": `<svg class="${customClass}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
      "check": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
      "lock": `<svg class="${customClass}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
      "unlock": `<svg class="${customClass}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`,
      "link": `<svg class="${customClass}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      "arrow-left": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
      "arrow-right": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
      "menu": `<svg class="${customClass}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
      "print": `<svg class="${customClass}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14" rx="1"/><path d="M6 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/></svg>`
    };
    return icons[name] || "";
  }
};
window.UI = UI;
