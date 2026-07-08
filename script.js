const deck = document.querySelector("#deck");
const slides = Array.from(document.querySelectorAll(".slide"));
const pageNav = document.querySelector(".page-nav");
const progressBar = document.querySelector(".progress span");
const topLinks = Array.from(document.querySelectorAll(".top-nav a"));
const currentPageLabel = document.querySelector("#current-page");
const totalPageLabel = document.querySelector("#total-pages");
const slideRange = document.querySelector("#slide-range");
const zoomControl = document.querySelector(".zoom-control");
const customCursor = document.querySelector(".custom-cursor");
const mobileQuery = window.matchMedia("(max-width: 820px)");

function padPage(number) {
  return String(number).padStart(2, "0");
}

if (totalPageLabel) totalPageLabel.textContent = padPage(slides.length);
if (slideRange) slideRange.max = String(slides.length);

slides.forEach((slide, index) => {
  const link = document.createElement("a");
  link.href = `#${slide.id}`;
  link.setAttribute("aria-label", `Go to page ${index + 1}: ${slide.dataset.title}`);
  pageNav.appendChild(link);

  if (index > 2) {
    const backLink = document.createElement("a");
    backLink.className = "back-to-outline";
    backLink.href = "#page-3";
    backLink.textContent = "返回目录";
    backLink.setAttribute("aria-label", "返回目录页");
    slide.appendChild(backLink);
  }
});

const navDots = Array.from(pageNav.querySelectorAll("a"));

function updatePageControls(index) {
  const boundedIndex = Math.min(slides.length - 1, Math.max(0, index));
  const progress = ((boundedIndex + 1) / slides.length) * 100;

  if (progressBar) progressBar.style.width = `${progress}%`;
  if (currentPageLabel) currentPageLabel.textContent = padPage(boundedIndex + 1);
  if (slideRange) {
    const rangeProgress = slides.length > 1 ? (boundedIndex / (slides.length - 1)) * 100 : 0;
    slideRange.value = String(boundedIndex + 1);
    slideRange.style.setProperty("--range-progress", `${rangeProgress}%`);
  }
}

function getCurrentIndex() {
  if (mobileQuery.matches) {
    const viewportMiddle = window.scrollY + window.innerHeight / 2;
    return slides.reduce((closest, slide, index) => {
      const distance = Math.abs(slide.offsetTop + slide.offsetHeight / 2 - viewportMiddle);
      return distance < closest.distance ? { index, distance } : closest;
    }, { index: 0, distance: Infinity }).index;
  }

  const deckCenter = deck.scrollLeft + deck.clientWidth / 2;
  return slides.reduce((closest, slide, index) => {
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const distance = Math.abs(slideCenter - deckCenter);
    return distance < closest.distance ? { index, distance } : closest;
  }, { index: 0, distance: Infinity }).index;
}

function updateActiveState() {
  const index = Math.min(slides.length - 1, Math.max(0, getCurrentIndex()));
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-visible", slideIndex === index);
  });

  navDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === index);
  });

  updatePageControls(index);

  topLinks.forEach((link) => {
    const target = document.querySelector(link.getAttribute("href"));
    const targetIndex = slides.indexOf(target);
    link.classList.toggle("is-active", Math.abs(index - targetIndex) <= 2);
  });
}

function scrollToSlide(index, behavior = "smooth") {
  const nextIndex = Math.min(slides.length - 1, Math.max(0, index));

  if (mobileQuery.matches) {
    slides[nextIndex].scrollIntoView({ behavior, block: "start" });
    history.replaceState(null, "", `#${slides[nextIndex].id}`);
    updatePageControls(nextIndex);
    return;
  }

  const left = slides[nextIndex].offsetLeft - (deck.clientWidth - slides[nextIndex].offsetWidth) / 2;
  deck.scrollTo({ left, behavior });
  updatePageControls(nextIndex);
}

function scrollToHash(instant = false) {
  const target = document.querySelector(window.location.hash);
  const index = slides.indexOf(target);
  if (index < 0) return;

  if (mobileQuery.matches) {
    target.scrollIntoView({ behavior: instant ? "auto" : "smooth", block: "start" });
    return;
  }

  const left = target.offsetLeft - (deck.clientWidth - target.offsetWidth) / 2;
  deck.scrollTo({ left, behavior: instant ? "auto" : "smooth" });
}

if (slideRange) {
  slideRange.addEventListener("input", (event) => {
    scrollToSlide(Number(event.target.value) - 1, "auto");
  });

  slideRange.addEventListener("change", (event) => {
    scrollToSlide(Number(event.target.value) - 1, "smooth");
  });
}

if (zoomControl) {
  zoomControl.addEventListener("click", () => {
    const currentSlide = slides[getCurrentIndex()];
    if (!document.fullscreenElement) {
      currentSlide.requestFullscreen?.();
      return;
    }
    document.exitFullscreen?.();
  });
}

if (customCursor && window.matchMedia("(pointer: fine)").matches) {
  document.body.classList.add("has-custom-cursor");

  document.addEventListener("pointermove", (event) => {
    customCursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
  });

  document.addEventListener("pointerover", (event) => {
    if (event.target.closest("a, button, input, .outline-card")) {
      document.body.classList.add("is-cursor-active");
    }
  });

  document.addEventListener("pointerout", (event) => {
    if (event.target.closest("a, button, input, .outline-card")) {
      document.body.classList.remove("is-cursor-active");
    }
  });

  document.addEventListener("pointerleave", () => {
    customCursor.classList.add("is-hidden");
  });

  document.addEventListener("pointerenter", () => {
    customCursor.classList.remove("is-hidden");
  });
}

let wheelLock = false;
deck.addEventListener("wheel", (event) => {
  if (mobileQuery.matches) return;
  event.preventDefault();
  if (wheelLock) return;

  const direction = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  if (Math.abs(direction) < 12) return;

  wheelLock = true;
  scrollToSlide(getCurrentIndex() + (direction > 0 ? 1 : -1));
  window.setTimeout(() => {
    wheelLock = false;
  }, 620);
}, { passive: false });

document.addEventListener("keydown", (event) => {
  const current = getCurrentIndex();
  if (["ArrowRight", "PageDown", " "].includes(event.key)) {
    event.preventDefault();
    scrollToSlide(current + 1);
  }
  if (["ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    scrollToSlide(current - 1);
  }
  if (event.key === "Home") scrollToSlide(0);
  if (event.key === "End") scrollToSlide(slides.length - 1);
});

deck.addEventListener("scroll", updateActiveState, { passive: true });
window.addEventListener("scroll", updateActiveState, { passive: true });
window.addEventListener("resize", updateActiveState);
window.addEventListener("hashchange", () => scrollToHash(false));
window.addEventListener("load", () => {
  scrollToHash(true);
  updateActiveState();
});
if (window.location.hash) {
  window.requestAnimationFrame(() => scrollToHash(true));
}
updateActiveState();
