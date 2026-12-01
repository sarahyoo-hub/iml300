document.addEventListener("DOMContentLoaded", () => {
  const memories = [
    {
      text: "I still turn to your side of the bed when something funny happens.",
      category: "The little things",
      signature: "someone, somewhere",
      date: "03.02",
    },
    {
      text: "Not you, exactly. Just the version of me that felt safe enough to fall asleep on your chest.",
      category: "The feeling",
      signature: "a little less alone",
      date: "07.18",
    },
    {
      text: "I never told you that I took the long way home, just to have five more minutes with you.",
      category: "Left unsaid",
      signature: "still taking the long way",
      date: "11.09",
    },
    {
      text: "There are songs I have not learned how to listen to without you.",
      category: "The little things",
      signature: "listening, anyway",
      date: "01.27",
    },
    {
      text: "I miss having a person to tell absolutely nothing to.",
      category: "The feeling",
      signature: "somewhere between then and now",
      date: "09.14",
    },
    {
      text: "I hope you know that being loved by you changed something in me. Even if we could not stay.",
      category: "Left unsaid",
      signature: "with tenderness",
      date: "05.30",
    },
  ];

  const CATEGORY_TITLES = {
    "The little things": "lost a partner",
    "The feeling": "touch deprived",
    "Left unsaid": "broke up with someone",
  };

  function formatDate(d) {
    return `${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  }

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

  // ---------- Distance driven by scroll ----------
  // Hands are almost touching at the very top of the page, and drift
  // apart as the visitor scrolls down.

  const handLeft = document.getElementById("hand-left");
  const handRight = document.getElementById("hand-right");

  function applyDistance(value) {
    const distance = Number(value);
    handLeft.style.transform = `translateX(${-distance * 0.72}px)`;
    handRight.style.transform = `translateX(${distance * 0.72}px)`;
  }

  const MIN_DISTANCE = 0;
  const MAX_DISTANCE = 260;
  const SCROLL_RANGE = 500;

  function applyDistanceFromScroll() {
    const t = Math.min(Math.max(window.scrollY / SCROLL_RANGE, 0), 1);
    applyDistance(MIN_DISTANCE + t * (MAX_DISTANCE - MIN_DISTANCE));
  }

  if (handLeft && handRight) {
    applyDistanceFromScroll();
    window.addEventListener("scroll", applyDistanceFromScroll, { passive: true });
  }

  // ---------- Memory wall ----------

  const memoryGrid = document.getElementById("memory-grid");
  const filterButtons = document.querySelectorAll("#filters .filter-btn");

  function heartIcon(held) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 5.8c-2.2-2.2-5.7-1.6-8.5 1.2C9.2 4.2 5.7 3.6 3.5 5.8c-3 3 .3 7.6 8.5 13.2 8.2-5.6 11.5-10.2 8.5-13.2Z" /></svg>`;
  }

  function renderMemories() {
    if (!memoryGrid) return;
    const all = [...personal, ...memories];
    const visible = all.filter((m) => category === "All feelings" || m.category === category);

    memoryGrid.innerHTML = visible
      .map((memory, i) => {
        const index = String(i + 1).padStart(2, "0");
        const title = CATEGORY_TITLES[memory.category] || "a quiet ache";
        return `
          <article class="memory-card" data-index="${i}">
            <div class="memory-card-title-row">
              <span class="memory-card-title">${title}</span>
              <span class="memory-card-date">${memory.date || ""}</span>
            </div>
            <div class="memory-card-head">
              <span>${memory.category}</span>
              <span class="leader" aria-hidden="true"></span>
              <span>NO. ${index}</span>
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

  if (memoryGrid) {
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
  }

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

  // ---------- Write your note: a plain page, pick a feeling, post it ----------

  const categoryOptions = document.querySelectorAll("#category-options .category-option");
  const thoughtInput = document.getElementById("thought");
  const deleteThoughtBtn = document.getElementById("delete-thought");
  const postThoughtBtn = document.getElementById("post-thought");
  const saveNotice = document.getElementById("save-notice");

  let thoughtCategory = "Left unsaid";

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

  if (thoughtInput && postThoughtBtn) {
    thoughtInput.addEventListener("input", () => {
      postThoughtBtn.disabled = thoughtInput.value.trim().length === 0;
    });
  }

  // ---------- Thick typewriter-style block caret ----------

  const noteWrap = document.querySelector(".note-page-wrap");

  if (noteWrap && thoughtInput) {
    const fakeCaret = document.createElement("div");
    fakeCaret.className = "fake-caret";
    noteWrap.appendChild(fakeCaret);

    const mirror = document.createElement("div");
    mirror.setAttribute("aria-hidden", "true");
    mirror.style.position = "absolute";
    mirror.style.top = "0";
    mirror.style.left = "0";
    mirror.style.visibility = "hidden";
    mirror.style.whiteSpace = "pre-wrap";
    mirror.style.wordWrap = "break-word";
    mirror.style.pointerEvents = "none";
    noteWrap.appendChild(mirror);

    const MIRROR_PROPS = [
      "boxSizing",
      "width",
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      "borderTopWidth",
      "borderRightWidth",
      "borderBottomWidth",
      "borderLeftWidth",
      "fontFamily",
      "fontSize",
      "fontStyle",
      "fontWeight",
      "lineHeight",
      "letterSpacing",
    ];

    function syncMirrorStyle() {
      const cs = getComputedStyle(thoughtInput);
      MIRROR_PROPS.forEach((prop) => {
        mirror.style[prop] = cs[prop];
      });
      mirror.style.width = thoughtInput.clientWidth + "px";
    }

    function updateCaret() {
      syncMirrorStyle();
      const pos = thoughtInput.selectionStart;
      const value = thoughtInput.value;
      const before = value.slice(0, pos);
      const after = value.slice(pos);

      mirror.textContent = "";
      mirror.appendChild(document.createTextNode(before));
      const marker = document.createElement("span");
      marker.textContent = after[0] || ".";
      mirror.appendChild(marker);

      const top = marker.offsetTop - thoughtInput.scrollTop;
      const left = marker.offsetLeft - thoughtInput.scrollLeft;

      fakeCaret.style.top = top + "px";
      fakeCaret.style.left = left + "px";
    }

    ["input", "click", "keyup", "focus", "scroll"].forEach((evt) => {
      thoughtInput.addEventListener(evt, updateCaret);
    });
    window.addEventListener("resize", updateCaret);
    updateCaret();
  }

  if (deleteThoughtBtn && thoughtInput) {
    deleteThoughtBtn.addEventListener("click", () => {
      thoughtInput.value = "";
      if (postThoughtBtn) postThoughtBtn.disabled = true;
      if (saveNotice) saveNotice.textContent = "";
      thoughtInput.focus();
    });
  }

  if (postThoughtBtn && thoughtInput) {
    postThoughtBtn.addEventListener("click", () => {
      const text = thoughtInput.value.trim();
      if (!text) return;

      const next = [
        { text, category: thoughtCategory, signature: "a thought you left here", date: formatDate(new Date()) },
        ...personal,
      ];
      personal = next;

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (saveNotice) {
          saveNotice.textContent = "anonymous";
        }
      } catch {
        if (saveNotice) {
          saveNotice.textContent =
            "Your words have a place here for this visit. Device storage is unavailable.";
        }
      }

      thoughtInput.value = "";
      postThoughtBtn.disabled = true;

      category = "All feelings";
      filterButtons.forEach((b) => {
        const active = b.dataset.category === "All feelings";
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderMemories();
    });
  }

  // ---------- Print button: rolls out the ink-box statement ----------

  const printBtn = document.getElementById("print-btn");
  const inkBox = document.getElementById("ink-box");

  if (printBtn && inkBox) {
    printBtn.addEventListener("click", () => {
      const printed = inkBox.classList.toggle("show");
      printBtn.setAttribute("aria-expanded", String(printed));
    });
  }
});
