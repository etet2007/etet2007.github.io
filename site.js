const preview = document.querySelector(".preview");

if (typeof preview?.showModal === "function") {
  const previewImage = preview.querySelector("img");
  document.querySelectorAll("[data-preview]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();
      previewImage.src = link.href;
      previewImage.alt = link.dataset.alt ?? link.querySelector("img").alt;
      preview.showModal();
    });
  });

  preview.addEventListener("click", (event) => {
    if (event.target === preview) preview.close();
  });
}

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;

      target.classList.add("revealed");
      reveal.unobserve(target);
    });
  });

  document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));
}

const sectionLinks = [...document.querySelectorAll('.section-nav a[href^="#"]')];
const sections = sectionLinks.map((link) => document.getElementById(link.hash.slice(1)));
const portfolioBar = document.querySelector(".portfolio-bar");
let activeIndex = -1;

function updateSectionNav() {
  portfolioBar.classList.toggle("is-scrolled", window.scrollY > 60);
  if (!sections.length) return;
  const threshold = Math.min(160, window.innerHeight * 0.25);
  let index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= threshold);
  const pageBottom = document.documentElement.scrollHeight - window.innerHeight;
  if (pageBottom > 0 && window.scrollY >= pageBottom - 2) index = sections.length - 1;

  if (index === activeIndex) return;

  sectionLinks[activeIndex]?.removeAttribute("aria-current");
  sectionLinks[index]?.setAttribute("aria-current", "location");
  activeIndex = index;
}

window.addEventListener("scroll", updateSectionNav, { passive: true });
window.addEventListener("resize", updateSectionNav);
window.addEventListener("pageshow", updateSectionNav);
updateSectionNav();

const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = themeToggle.querySelector(".theme-label");
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeStorageKey = "stephen-home-theme";

function setTheme(theme) {
  const light = theme === "light";
  document.body.dataset.theme = light ? "light" : "dark";
  themeLabel.textContent = light ? "深色" : "浅色";
  themeToggle.setAttribute("aria-label", light ? "切换到深色主题" : "切换到浅色主题");
  themeColor.content = light ? "#efede7" : "#080909";
}

try {
  setTheme(localStorage.getItem(themeStorageKey));
} catch {
  setTheme("dark");
}

themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
  const theme = document.body.dataset.theme === "light" ? "dark" : "light";
  setTheme(theme);
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // The toggle still works when the browser blocks access to storage.
  }
});
