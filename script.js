const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
const scrollProgress = document.querySelector(".scroll-progress");
const yearEl = document.querySelector("#current-year");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Enable CSS reveal animations only when JS is active
root.classList.add("js-ready");

// Footer year
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Theme persistence & toggle
const savedTheme = localStorage.getItem("mukhammad-portfolio-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  root.dataset.theme = savedTheme;
}

function updateThemeUI() {
  const isLight = root.dataset.theme === "light";
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    const icon = themeToggle.querySelector(".theme-icon");
    if (icon) icon.textContent = isLight ? "☾" : "☼";
  }
  if (themeMeta) {
    themeMeta.setAttribute("content", isLight ? "#f6f5f1" : "#0d0d12");
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("mukhammad-portfolio-theme", root.dataset.theme);
    updateThemeUI();
  });
}

updateThemeUI();

// Mobile navigation menu
function closeMobileMenu() {
  if (!menuToggle || !navLinks) return;
  menuToggle.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("is-open");
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
      closeMobileMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      navLinks.classList.contains("is-open") &&
      !event.target.closest(".navigation")
    ) {
      closeMobileMenu();
    }
  });
}

// Scroll progress indicator
if (scrollProgress && !prefersReducedMotion) {
  let ticking = false;
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateProgress();
}

// Scroll reveal via IntersectionObserver
const revealEls = Array.from(document.querySelectorAll(".reveal, .reveal-media"));

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

// Active navigation section highlighting
const sectionMap = navAnchors
  .map((anchor) => {
    const id = anchor.getAttribute("href")?.slice(1);
    const section = id ? document.getElementById(id) : null;
    return section ? { anchor, section } : null;
  })
  .filter(Boolean);

if (sectionMap.length && "IntersectionObserver" in window) {
  const setActiveNav = (activeId) => {
    sectionMap.forEach(({ anchor, section }) => {
      const isActive = section.id === activeId;
      anchor.classList.toggle("is-active", isActive);
      if (isActive) {
        anchor.setAttribute("aria-current", "location");
      } else {
        anchor.removeAttribute("aria-current");
      }
    });
  };

  const navObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActiveNav(visible[0].target.id);
      }
    },
    {
      rootMargin: "-25% 0px -55% 0px",
      threshold: [0.05, 0.25, 0.5]
    }
  );

  sectionMap.forEach(({ section }) => navObserver.observe(section));
}
