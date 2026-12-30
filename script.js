const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"], #mobile-nav a[href^="#"]'));
const slideDots = Array.from(document.querySelectorAll('.slide-dot[href^="#"]'));
const scrollProgress = document.querySelector(".scroll-progress");
const yearEl = document.querySelector("#current-year");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Enable CSS slide reveal animations only when JS is active
root.classList.add("js-ready");

// Footer year
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Theme persistence & toggle (default dark #000000 matching art template)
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
    themeMeta.setAttribute("content", isLight ? "#f5f7fa" : "#000000");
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

// Mobile burger menu
function closeMobileMenu() {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  mobileNav.classList.remove("is-open");
}

if (menuToggle && mobileNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobileNav.classList.toggle("is-open", !isOpen);
  });

  mobileNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
      closeMobileMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      mobileNav.classList.contains("is-open") &&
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

// Slide-in scroll reveal via IntersectionObserver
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
      threshold: 0.1,
      rootMargin: "0px 0px -36px 0px"
    }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

// Active slide rail & nav section highlighting
const slideIds = ["home", "summary", "education", "experience", "organization", "research", "projects", "skills", "certifications", "contact"];
const slideSections = slideIds
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if (slideSections.length && "IntersectionObserver" in window) {
  const setActiveSlide = (activeId) => {
    navAnchors.forEach((anchor) => {
      const targetId = anchor.getAttribute("href")?.slice(1);
      const isActive = targetId === activeId;
      anchor.classList.toggle("is-active", isActive);
      if (isActive) {
        anchor.setAttribute("aria-current", "location");
      } else {
        anchor.removeAttribute("aria-current");
      }
    });

    slideDots.forEach((dot) => {
      const isActive = dot.dataset.slideTarget === activeId;
      dot.classList.toggle("is-active", isActive);
      if (isActive) {
        dot.setAttribute("aria-current", "location");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  const slideObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActiveSlide(visible[0].target.id);
      }
    },
    {
      rootMargin: "-20% 0px -55% 0px",
      threshold: [0.05, 0.25, 0.5]
    }
  );

  slideSections.forEach((section) => slideObserver.observe(section));
}

slideDots.forEach((dot) => {
  dot.addEventListener("click", () => dot.blur());
});
