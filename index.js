(function () {
  "use strict";

  const THEME_STORAGE_KEY = "portfolio-theme";
  const LEGACY_STORAGE_KEY = "darkMode";

  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeToggleLabel = document.getElementById("theme-toggle-label");
  const metaThemeColor = document.getElementById("meta-theme-color");

  const menuTrigger = document.getElementById("menu-trigger");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const drawerLinks = document.querySelectorAll(".mobile-drawer__link");
  const navLinks = document.querySelectorAll(".site-nav__link");
  const copyButtons = document.querySelectorAll("[data-copy]");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  /* --------------------------------------------------------------------------
     Theme Management (Light = White / Dark = Black)
     -------------------------------------------------------------------------- */
  function getInitialTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy === "enabled") return "dark";
    if (legacy === "disabled") return "light";

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }

    return "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", theme);
    document.body.classList.toggle("dark-mode", isDark);

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    }

    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? "Dark" : "Light";
    }

    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", isDark ? "#070709" : "#fafaf8");
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      localStorage.setItem(LEGACY_STORAGE_KEY, isDark ? "enabled" : "disabled");
    } catch (e) {
      // Ignore storage errors in restricted contexts
    }
  }

  function toggleTheme() {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  /* --------------------------------------------------------------------------
     Mobile Drawer
     -------------------------------------------------------------------------- */
  function setDrawerOpen(open) {
    if (!menuTrigger || !mobileDrawer) return;
    menuTrigger.classList.toggle("is-open", open);
    menuTrigger.setAttribute("aria-expanded", String(open));
    menuTrigger.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );

    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("drawer-open", open);
  }

  /* --------------------------------------------------------------------------
     Header Scroll State & Active Section Spy
     -------------------------------------------------------------------------- */
  function updateHeaderOnScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  function initScrollSpy() {
    const sections = document.querySelectorAll("main section[id]");
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const linkMap = new Map();
    navLinks.forEach((link) => {
      const target = link.getAttribute("data-nav-target");
      if (target) linkMap.set(target, link);
    });

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          if (!linkMap.has(id)) return;

          navLinks.forEach((l) => l.classList.remove("is-active"));
          linkMap.get(id).classList.add("is-active");
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* --------------------------------------------------------------------------
     Scroll Reveal Animations
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.body.classList.add("motion-ready");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     Clipboard Copy & Toast Feedback
     -------------------------------------------------------------------------- */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  async function handleCopy(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(`Copied "${text}" to clipboard`);
    } catch (err) {
      showToast("Could not copy automatically");
    }
  }

  /* --------------------------------------------------------------------------
     Initialization
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(getInitialTheme());
    updateHeaderOnScroll();
    initScrollReveal();
    initScrollSpy();

    themeToggleBtn?.addEventListener("click", toggleTheme);

    menuTrigger?.addEventListener("click", () => {
      const isOpen = mobileDrawer?.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });

    drawerLinks.forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileDrawer?.classList.contains("is-open")) {
        setDrawerOpen(false);
      }
    });

    window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

    copyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.getAttribute("data-copy");
        if (value) handleCopy(value);
      });
    });
  });
})();
