const preview = document.querySelector(".preview");
const previewImage = preview.querySelector("img");

if (typeof preview.showModal === "function") {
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
let activeIndex = 0;

function updateSectionNav() {
  const threshold = Math.min(160, window.innerHeight * 0.25);
  let index = Math.max(0, sections.findLastIndex((section) => section.getBoundingClientRect().top <= threshold));
  const pageBottom = document.documentElement.scrollHeight - window.innerHeight;
  if (pageBottom > 0 && window.scrollY >= pageBottom - 2) index = sections.length - 1;

  if (index === activeIndex) return;

  sectionLinks[activeIndex].removeAttribute("aria-current");
  sectionLinks[index].setAttribute("aria-current", "location");
  activeIndex = index;
}

window.addEventListener("scroll", updateSectionNav, { passive: true });
window.addEventListener("resize", updateSectionNav);
window.addEventListener("pageshow", updateSectionNav);
updateSectionNav();
