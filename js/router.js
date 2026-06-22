// Client-side Router for GateBase
const Router = {
  routes: {},

  init() {
    window.addEventListener("hashchange", () => this.handleRoute());
    window.addEventListener("load", () => this.handleRoute());
  },

  register(path, handler) {
    this.routes[path] = handler;
  },

  handleRoute() {
    const hash = window.location.hash || "#/";
    
    // Update active nav links in sidebar
    this.updateActiveNav(hash);

    // Close mobile menu if open
    const sidebar = document.querySelector(".sidebar");
    if (sidebar) sidebar.classList.remove("open");

    // Route: #/
    if (hash === "#/") {
      if (this.routes["home"]) {
        this.routes["home"]();
      }
      return;
    }

    // Route: #/planner
    if (hash === "#/planner") {
      if (this.routes["planner"]) {
        this.routes["planner"]();
      }
      return;
    }

    // Route: #/subject/:id and #/subject/:id/practice
    if (hash.startsWith("#/subject/")) {
      const remaining = hash.substring(10);
      if (remaining.endsWith("/practice")) {
        const subjectId = remaining.substring(0, remaining.length - 9);
        if (this.routes["subject_practice"]) {
          this.routes["subject_practice"](subjectId);
        }
      } else {
        const subjectId = remaining;
        if (this.routes["subject"]) {
          this.routes["subject"](subjectId);
        }
      }
      return;
    }

    // Route: #/topic/:id
    if (hash.startsWith("#/topic/")) {
      const topicId = hash.substring(8);
      if (this.routes["topic"]) {
        this.routes["topic"](topicId);
      }
      return;
    }

    // Default route to home if unrecognized
    window.location.hash = "#/";
  },

  updateActiveNav(hash) {
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach(link => {
      const href = link.getAttribute("href");
      if (href === hash) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }
};
window.Router = Router;
