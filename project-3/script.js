document.addEventListener("DOMContentLoaded", () => {
  const memories = [
    {
      text: "I still turn to your side of the bed when something funny happens.",
      category: "The little things",
      signature: "someone, somewhere",
    },
    {
      text: "Not you, exactly. Just the version of me that felt safe enough to fall asleep on your chest.",
      category: "The feeling",
      signature: "a little less alone",
    },
    {
      text: "I never told you that I took the long way home, just to have five more minutes with you.",
      category: "Left unsaid",
      signature: "still taking the long way",
    },
    {
      text: "There are songs I have not learned how to listen to without you.",
      category: "The little things",
      signature: "listening, anyway",
    },
    {
      text: "I miss having a person to tell absolutely nothing to.",
      category: "The feeling",
      signature: "somewhere between then and now",
    },
    {
      text: "I hope you know that being loved by you changed something in me. Even if we could not stay.",
      category: "Left unsaid",
      signature: "with tenderness",
    },
  ];

  const STORAGE_KEY = "after-us-thoughts";

  function loadPersonal() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  let personal = loadPersonal();
  let category = "All feelings";

  // ---------- Distance slider ----------

  const distanceInput = document.getElementById("distance");
  const handLeft = document.getElementById("hand-left");
  const handRight = document.getElementById("hand-right");

  function applyDistance(value) {
    const distance = Number(value);
    handLeft.style.transform = `translateX(${-distance * 0.72}px)`;
    handRight.style.transform = `translateX(${distance * 0.72}px)`;
  }

  if (distanceInput) {
    applyDistance(distanceInput.value);
    distanceInput.addEventListener("input", (e) => applyDistance(e.target.value));
  }

  // ---------- Memory wall ----------

  const memoryGrid = document.getElementById("memory-grid");
  const filterButtons = document.querySelectorAll("#filters .filter-btn");

  function heartIcon(held) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 5.8c-2.2-2.2-5.7-1.6-8.5 1.2C9.2 4.2 5.7 3.6 3.5 5.8c-3 3 .3 7.6 8.5 13.2 8.2-5.6 11.5-10.2 8.5-13.2Z" /></svg>`;
  }

  function renderMemories() {
    const all = [...personal, ...memories];
    const visible = all.filter((m) => category === "All feelings" || m.category === category);

    memoryGrid.innerHTML = visible
      .map((memory, i) => {
        const index = String(i + 1).padStart(2, "0");
        return `
          <article class="memory-card" data-index="${i}">
            <div class="memory-card-head">
              <span>${memory.category}</span>
              <span>${index}</span>
            </div>
            <p class="memory-card-text">${memory.text}</p>
            <div class="memory-card-foot">
              <span>&mdash; ${memory.signature}</span>
              <button type="button" class="heart-btn" aria-label="I feel this too" aria-pressed="false">
                ${heartIcon(false)}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  memoryGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".heart-btn");
    if (!btn) return;
    const held = btn.classList.toggle("held");
    btn.setAttribute("aria-pressed", String(held));
    btn.setAttribute("aria-label", held ? "Release this thought" : "I feel this too");

    const card = btn.closest(".memory-card");
    let note = card.querySelector(".held-note");
    if (held) {
      if (!note) {
        note = document.createElement("p");
        note.className = "held-note";
        note.setAttribute("role", "status");
        note.textContent = "You're not alone in this feeling.";
        card.appendChild(note);
      }
    } else if (note) {
      note.remove();
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      category = btn.dataset.category;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderMemories();
    });
  });

  renderMemories();

  // ---------- Leave-a-thought flow ----------

  const stepPanels = document.querySelectorAll(".step-panel");
  const progressSteps = document.querySelectorAll(".progress-step");
  const categoryOptions = document.querySelectorAll("#category-options .category-option");
  const thoughtInput = document.getElementById("thought");
  const charCount = document.getElementById("char-count");
  const toWriteBtn = document.getElementById("to-write");
  const backToFeelBtn = document.getElementById("back-to-feel");
  const toReviewBtn = document.getElementById("to-review");
  const keepWritingBtn = document.getElementById("keep-writing");
  const submitBtn = document.getElementById("submit-thought");
  const leaveAnotherBtn = document.getElementById("leave-another");
  const reviewCategory = document.getElementById("review-category");
  const reviewText = document.getElementById("review-text");
  const saveNotice = document.getElementById("save-notice");

  let thoughtCategory = "Left unsaid";

  function goToStep(step) {
    stepPanels.forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.stepPanel !== String(step));
    });
    progressSteps.forEach((li, i) => {
      li.classList.toggle("current", i === step);
    });
    if (step === 1 && thoughtInput) {
      thoughtInput.focus();
    }
  }

  categoryOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      thoughtCategory = opt.dataset.category;
      categoryOptions.forEach((o) => {
        const selected = o === opt;
        o.classList.toggle("selected", selected);
        const marker = o.querySelector("span");
        if (marker) {
          marker.innerHTML = selected ? "&#9679;" : `0${Array.from(categoryOptions).indexOf(o) + 1}`;
        }
      });
    });
  });

  if (toWriteBtn) toWriteBtn.addEventListener("click", () => goToStep(1));
  if (backToFeelBtn) backToFeelBtn.addEventListener("click", () => goToStep(0));

  if (thoughtInput) {
    thoughtInput.addEventListener("input", () => {
      charCount.textContent = String(thoughtInput.value.length);
      toReviewBtn.disabled = thoughtInput.value.trim().length === 0;
    });
  }

  if (toReviewBtn) {
    toReviewBtn.addEventListener("click", () => {
      if (!thoughtInput.value.trim()) return;
      reviewCategory.textContent = thoughtCategory;
      reviewText.textContent = thoughtInput.value.trim();
      goToStep(2);
    });
  }

  if (keepWritingBtn) keepWritingBtn.addEventListener("click", () => goToStep(1));

  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      const text = thoughtInput.value.trim();
      if (!text) return;

      const next = [
        { text, category: thoughtCategory, signature: "a thought you left here" },
        ...personal,
      ];
      personal = next;

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        saveNotice.textContent = "Your words have a place here. Saved privately on this device.";
      } catch {
        saveNotice.textContent =
          "Your words have a place here for this visit. Device storage is unavailable.";
      }

      thoughtInput.value = "";
      charCount.textContent = "0";
      toReviewBtn.disabled = true;

      category = "All feelings";
      filterButtons.forEach((b) => {
        const active = b.dataset.category === "All feelings";
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderMemories();

      goToStep(3);
    });
  }

  if (leaveAnotherBtn) {
    leaveAnotherBtn.addEventListener("click", () => {
      saveNotice.textContent = "";
      goToStep(0);
    });
  }
});
