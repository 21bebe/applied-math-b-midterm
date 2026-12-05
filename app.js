document.addEventListener("DOMContentLoaded", () => {
  // 0. Theme toggle (Dark / Light mode with localStorage + OS preference)
  const themeBtn = document.getElementById("theme-toggle");
  const getPreferredTheme = () => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeBtn) {
      const isDark = theme === "dark";
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.innerHTML = isDark
        ? '<span aria-hidden="true">☀️</span><span>ライト</span>'
        : '<span aria-hidden="true">🌙</span><span>ダーク</span>';
    }
  };

  applyTheme(getPreferredTheme());

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      applyTheme(next);
    });
  }

  // 1. KaTeX auto-render
  if (typeof renderMathInElement === "function") {
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false,
      strict: false
    });
  }

  // 2. Countdown to exam (2026-12-09 10:30 JST)
  const countdownEl = document.getElementById("exam-countdown");
  if (countdownEl) {
    const examDate = new Date("2026-12-09T10:30:00+09:00");
    const now = new Date();
    const diffMs = examDate - now;
    if (diffMs > 0) {
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      countdownEl.textContent = days > 0 ? `あと ${days}日 ${hours}時間` : `あと ${hours}時間`;
    } else {
      countdownEl.textContent = "試験当日・終了";
    }
  }

  // 3. Solution accordion toggle (ワンタップ開閉)
  const solutionButtons = document.querySelectorAll("[data-toggle-solution]");
  solutionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-solution");
      const panel = document.getElementById(targetId);
      if (!panel) return;
      const isOpen = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      const label = btn.querySelector(".btn-label");
      if (label) {
        label.textContent = isOpen ? "解答・解説を閉じる" : "解答・丁寧な解説を見る";
      }
    });
  });

  // 4. Hint toggle
  const hintButtons = document.querySelectorAll("[data-toggle-hint]");
  hintButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-hint");
      const box = document.getElementById(targetId);
      if (!box) return;
      const isOpen = box.classList.toggle("open");
      btn.textContent = isOpen ? "ヒントを隠す" : "ヒントを見る";
    });
  });

  // 5. Open all / Close all solutions
  const openAllBtn = document.getElementById("open-all-solutions");
  const closeAllBtn = document.getElementById("close-all-solutions");

  const setAllSolutions = (open) => {
    solutionButtons.forEach((btn) => {
      const targetId = btn.getAttribute("data-toggle-solution");
      const panel = document.getElementById(targetId);
      if (!panel) return;
      panel.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      const label = btn.querySelector(".btn-label");
      if (label) {
        label.textContent = open ? "解答・解説を閉じる" : "解答・丁寧な解説を見る";
      }
    });
  };

  if (openAllBtn) openAllBtn.addEventListener("click", () => setAllSolutions(true));
  if (closeAllBtn) closeAllBtn.addEventListener("click", () => setAllSolutions(false));

  // 6. Filter problems by lecture / section
  const filterPills = document.querySelectorAll("[data-filter]");
  const problemCards = document.querySelectorAll(".problem-card");
  if (filterPills.length > 0 && problemCards.length > 0) {
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        filterPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const filter = pill.getAttribute("data-filter");
        problemCards.forEach((card) => {
          const group = card.getAttribute("data-group");
          card.style.display = (filter === "all" || group === filter) ? "" : "none";
        });
      });
    });
  }

  // 7. Highlight active TOC link on scroll
  const tocLinks = document.querySelectorAll(".toc-list a");
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    const sections = Array.from(tocLinks)
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            tocLinks.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
});
