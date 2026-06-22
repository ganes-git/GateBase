// Main Application Coordinator for GateBase
const App = {
  subjects: null,
  syllabus: null,
  pyqs: null,
  networksNotes: null,
  deNotes: null,

  async init() {
    try {
      // Fetch datasets in parallel
      const [subjectsRes, syllabusRes, pyqsRes, networksRes, deRes] = await Promise.all([
        fetch("data/subjects.json"),
        fetch("data/syllabus.json"),
        fetch("data/pyqs.json"),
        fetch("data/networks_notes_map.json"),
        fetch("data/de_notes_map.json")
      ]);

      this.subjects = await subjectsRes.json();
      this.syllabus = await syllabusRes.json();
      this.pyqs = await pyqsRes.json();
      this.networksNotes = await networksRes.json();
      this.deNotes = await deRes.json();

      // Setup Router
      this.registerRoutes();
      Router.init();

      // Listen to progress changes to update global progress strip
      window.addEventListener("gateprep_progress_changed", () => {
        UI.updateGlobalProgressBar(this.syllabus);
      });

      // Initial progress update
      UI.updateGlobalProgressBar(this.syllabus);

      // Mobile Menu Toggle
      const menuBtn = document.getElementById("mobile-menu-btn");
      const sidebar = document.querySelector(".sidebar");
      if (menuBtn && sidebar) {
        menuBtn.addEventListener("click", () => {
          sidebar.classList.toggle("open");
        });
      }

      console.log("GateBase successfully initialized!");
    } catch (err) {
      console.error("Failed to load GateBase database:", err);
      document.getElementById("main-content-area").innerHTML = `
        <div class="card" style="margin-top: var(--space-8); border-color: var(--accent-red);">
          <h2 class="text-lg text-primary mb-2">Database Initialization Error</h2>
          <p class="text-secondary text-sm mb-4">
            Could not fetch data files. If you are running locally directly via the <code>file://</code> protocol, 
            browsers block local fetches due to CORS policies.
          </p>
          <p class="text-sm">
            <strong>Solution:</strong> Run a local HTTP server in the project directory using:
            <pre style="background: var(--bg-elevated); padding: 8px; margin-top: 8px; border-radius: 4px;">python -m http.server 8000</pre>
            and visit <a href="http://localhost:8000" style="color: var(--accent-amber);">http://localhost:8000</a>.
          </p>
        </div>
      `;
    }
  },

  registerRoutes() {
    Router.register("home", () => {
      Subjects.render(this.subjects, this.syllabus);
    });

    Router.register("planner", () => {
      Planner.render(this.subjects, this.syllabus, this.networksNotes, this.deNotes);
    });

    Router.register("subject", (subjectId) => {
      Topics.render(subjectId, this.subjects, this.syllabus);
    });

    Router.register("subject_practice", (subjectId) => {
      PYQs.renderSubjectPractice(subjectId, this.subjects, this.syllabus, this.pyqs);
    });

    Router.register("topic", (topicId) => {
      PYQs.render(topicId, this.subjects, this.syllabus, this.pyqs);
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
