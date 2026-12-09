const shadow = document.getElementById("cwpShadow");
const hero = document.querySelector(".cwp-hero");

function updateShadow() {
  const heroHeight = hero.offsetHeight || 1;
  const progress = Math.min(Math.max(window.scrollY / (heroHeight * 0.8), 0), 1);
  const maxWidth = Math.min(window.innerWidth * 0.5, 480);
  shadow.style.width = `${40 + progress * maxWidth}px`;
}

window.addEventListener("scroll", updateShadow, { passive: true });
window.addEventListener("resize", updateShadow);
updateShadow();

const title = document.querySelector(".cwp-title");
const dapple = document.querySelector(".cwp-dapple");
const glow = document.getElementById("cwpGlow");

title.addEventListener("mouseenter", () => {
  dapple.classList.add("is-active");
});

title.addEventListener("mouseleave", () => {
  dapple.classList.remove("is-active");
});

title.addEventListener("mousemove", (event) => {
  const rect = title.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  glow.style.transform = `translate(${x}px, ${y}px)`;
});

document.addEventListener("mousemove", (event) => {
  const nx = event.clientX / window.innerWidth - 0.5;
  const ny = event.clientY / window.innerHeight - 0.5;
  dapple.style.transform = `translate(${nx * 70}px, ${ny * 55}px)`;
});

function makeDraggable(el) {
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  el.addEventListener("pointerdown", (event) => {
    dragging = true;
    el.classList.remove("in-bag");
    el.setPointerCapture(event.pointerId);
    const rect = el.getBoundingClientRect();
    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;
  });

  el.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const parentRect = el.parentElement.getBoundingClientRect();
    const x = event.clientX - parentRect.left - offsetX;
    const y = event.clientY - parentRect.top - offsetY;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  });

  el.addEventListener("pointerup", (event) => {
    dragging = false;
    el.releasePointerCapture(event.pointerId);
    checkDropzone(el);
  });
}

function checkDropzone(chip) {
  const dropzone = document.getElementById("cwpDropzone");
  const dropRect = dropzone.getBoundingClientRect();
  const chipRect = chip.getBoundingClientRect();
  const chipCenterX = chipRect.left + chipRect.width / 2;
  const chipCenterY = chipRect.top + chipRect.height / 2;

  const isInside =
    chipCenterX > dropRect.left &&
    chipCenterX < dropRect.right &&
    chipCenterY > dropRect.top &&
    chipCenterY < dropRect.bottom;

  if (isInside) {
    const parentRect = chip.parentElement.getBoundingClientRect();
    const targetX = dropRect.left - parentRect.left + dropRect.width / 2 - chipRect.width / 2 + (Math.random() * 30 - 15);
    const targetY = dropRect.top - parentRect.top + dropRect.height / 2 - chipRect.height / 2 + (Math.random() * 20 - 10);
    chip.style.left = `${targetX}px`;
    chip.style.top = `${targetY}px`;
    chip.classList.add("in-bag");
  }
}

document.querySelectorAll(".chip").forEach(makeDraggable);

const pkSlides = Array.from(document.querySelectorAll(".pk-slide"));
const pkTotal = pkSlides.length;
let pkCurrent = 0;

const pkCounter = document.getElementById("pkCounter");
const pkPrevBtn = document.getElementById("pkPrevBtn");
const pkNextBtn = document.getElementById("pkNextBtn");

function pkRender() {
  pkSlides.forEach((slide, i) => {
    slide.classList.toggle("is-active", i === pkCurrent);
  });
  pkCounter.textContent = `${pkCurrent + 1} / ${pkTotal}`;
  pkPrevBtn.disabled = pkCurrent === 0;
  pkNextBtn.disabled = pkCurrent === pkTotal - 1;
}

function pkNext() {
  if (pkCurrent < pkTotal - 1) {
    pkCurrent++;
    pkRender();
  }
}

function pkPrev() {
  if (pkCurrent > 0) {
    pkCurrent--;
    pkRender();
  }
}

document.getElementById("pkNextBtn").addEventListener("click", pkNext);
document.getElementById("pkPrevBtn").addEventListener("click", pkPrev);
document.getElementById("pkNextZone").addEventListener("click", pkNext);
document.getElementById("pkPrevZone").addEventListener("click", pkPrev);

pkRender();
