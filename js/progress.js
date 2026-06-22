// Local Storage Persistence Manager for GateBase
const ProgressManager = {
  // PROGRESS TRACKING
  getProgress() {
    const progress = localStorage.getItem("gateprep_progress");
    return progress ? JSON.parse(progress) : {};
  },

  saveProgress(topicId, status) {
    const progress = this.getProgress();
    if (status === null || status === "not_started") {
      delete progress[topicId];
    } else {
      progress[topicId] = status;
    }
    localStorage.setItem("gateprep_progress", JSON.stringify(progress));
    // Trigger global progress update event
    window.dispatchEvent(new Event("gateprep_progress_changed"));
  },

  getTopicStatus(topicId) {
    const progress = this.getProgress();
    return progress[topicId] || "not_started";
  },

  // PLAN STORAGE
  getPlan() {
    const plan = localStorage.getItem("gateprep_plan");
    return plan ? JSON.parse(plan) : null;
  },

  savePlan(plan) {
    localStorage.setItem("gateprep_plan", JSON.stringify(plan));
  },

  clearPlan() {
    localStorage.removeItem("gateprep_plan");
  },

  // SETTINGS STORAGE
  getSettings() {
    const settings = localStorage.getItem("gateprep_settings");
    
    // Compute tomorrow's date dynamically in local time
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const defaultSettings = {
      weeks: 40,
      weekdayHrs: 1.5,
      saturdayHrs: 2.5,
      sundayHrs: 7.0,
      subjects: ["network_theory", "digital_circuits"],
      mode: "academy",
      startDate: tomorrowStr
    };

    if (settings) {
      try {
        const parsed = JSON.parse(settings);
        return { ...defaultSettings, ...parsed };
      } catch (e) {
        return defaultSettings;
      }
    }
    return defaultSettings;
  },

  saveSettings(settings) {
    localStorage.setItem("gateprep_settings", JSON.stringify(settings));
  },

  // DATA OVERALL METRICS
  getCompletionMetrics(syllabus) {
    const progress = this.getProgress();
    const total = syllabus.length;
    let completed = 0;
    
    syllabus.forEach(topic => {
      if (progress[topic.id] === "completed") {
        completed++;
      }
    });

    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  },

  getSubjectCompletionMetrics(subjectId, syllabus) {
    const progress = this.getProgress();
    const subjectTopics = syllabus.filter(t => t.subjectId === subjectId);
    const total = subjectTopics.length;
    let completed = 0;

    subjectTopics.forEach(topic => {
      if (progress[topic.id] === "completed") {
        completed++;
      }
    });

    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }
};
window.ProgressManager = ProgressManager;
