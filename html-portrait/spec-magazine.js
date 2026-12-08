const pages = Array.from(document.querySelectorAll(".book-page"));
const total = pages.length;
let current = 0;

const pageCounter = document.getElementById("pageCounter");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

function render() {
  pages.forEach((el, i) => {
    if (i < current) {
      el.style.transform = "rotateY(-180deg)";
      el.style.zIndex = i + 1;
    } else {
      el.style.transform = "rotateY(0deg)";
      el.style.zIndex = total - i;
    }
  });
  pageCounter.textContent = `${current + 1} / ${total}`;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === total - 1;
}

function next() {
  if (current < total - 1) {
    current++;
    render();
  }
}

function prev() {
  if (current > 0) {
    current--;
    render();
  }
}

document.getElementById("nextBtn").addEventListener("click", next);
document.getElementById("prevBtn").addEventListener("click", prev);
document.getElementById("nextZone").addEventListener("click", next);
document.getElementById("prevZone").addEventListener("click", prev);

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") next();
  if (event.key === "ArrowLeft") prev();
});

render();
