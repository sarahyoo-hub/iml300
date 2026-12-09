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

function makeChipDraggable(chip) {
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  chip.addEventListener("pointerdown", (event) => {
    const parentRect = chip.parentElement.getBoundingClientRect();
    const rect = chip.getBoundingClientRect();

    // switch from % to px positioning on first interaction so dragging is smooth
    chip.style.left = `${rect.left - parentRect.left}px`;
    chip.style.top = `${rect.top - parentRect.top}px`;

    dragging = true;
    chip.setPointerCapture(event.pointerId);
    chip.style.zIndex = 10;
    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;
  });

  chip.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const parentRect = chip.parentElement.getBoundingClientRect();
    const x = event.clientX - parentRect.left - offsetX;
    const y = event.clientY - parentRect.top - offsetY;
    chip.style.left = `${x}px`;
    chip.style.top = `${y}px`;
  });

  chip.addEventListener("pointerup", (event) => {
    dragging = false;
    chip.releasePointerCapture(event.pointerId);
  });
}

document.querySelectorAll(".cwp-illustration .chip").forEach(makeChipDraggable);
