const slides = Array.from(document.querySelectorAll(".slide"));
const dotsContainer = document.getElementById("slide-dots");
const currentCounter = document.getElementById("slide-counter");
const totalCounter = document.getElementById("slide-total");
const progressBar = document.getElementById("progress-bar");
const chapterLabel = document.getElementById("chapter-label");
const previousButton = document.getElementById("prev-button");
const nextButton = document.getElementById("next-button");
let activeIndex = -1;
let touchStartX = null;

const dots = slides.map((slide, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "slide-dot";
  dot.setAttribute("aria-label", `${index + 1}번 슬라이드로 이동`);
  dot.addEventListener("click", () => showSlide(index));
  dotsContainer.append(dot);
  return dot;
});

totalCounter.textContent = String(slides.length).padStart(2, "0");

function showSlide(index) {
  const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
  if (nextIndex === activeIndex && slides[activeIndex].classList.contains("is-active")) return;
  activeIndex = nextIndex;

  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeIndex;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
    slide.classList.remove("is-entering");
    if (isActive) requestAnimationFrame(() => slide.classList.add("is-entering"));
  });

  dots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeIndex;
    dot.classList.toggle("is-active", isActive);
    if (isActive) dot.setAttribute("aria-current", "step");
    else dot.removeAttribute("aria-current");
  });

  currentCounter.textContent = String(activeIndex + 1).padStart(2, "0");
  chapterLabel.textContent = slides[activeIndex].dataset.chapter ?? "AETHER";
  progressBar.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
  previousButton.disabled = activeIndex === 0;
  nextButton.disabled = activeIndex === slides.length - 1;
  history.replaceState(null, "", `#slide-${activeIndex + 1}`);
}

previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
nextButton.addEventListener("click", () => showSlide(activeIndex + 1));

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => showSlide(activeIndex + 1));
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (["ArrowRight", "PageDown", " "].includes(event.key)) {
    event.preventDefault();
    showSlide(activeIndex + 1);
  } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    showSlide(activeIndex - 1);
  } else if (event.key === "Home") {
    showSlide(0);
  } else if (event.key === "End") {
    showSlide(slides.length - 1);
  }
});

document.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0]?.clientX ?? null;
}, { passive: true });

document.addEventListener("touchend", (event) => {
  if (touchStartX === null) return;
  const distance = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
  if (Math.abs(distance) > 65) showSlide(activeIndex + (distance < 0 ? 1 : -1));
  touchStartX = null;
}, { passive: true });

const appLink = document.getElementById("app-link");
if (location.hostname.endsWith("github.io")) {
  const repositoryBase = `/${location.pathname.split("/").filter(Boolean)[0]}/`;
  appLink.href = `${repositoryBase}app/`;
} else {
  appLink.href = new URL("../", location.href).pathname;
}

const hashIndex = Number(location.hash.match(/slide-(\d+)/)?.[1]) - 1;
showSlide(Number.isFinite(hashIndex) && hashIndex >= 0 ? hashIndex : 0);
