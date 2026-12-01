document.addEventListener("DOMContentLoaded", () => {
  const memories = [
    {
      text: "I still turn to your side of the bed when something funny happens.",
      category: "The little things",
      signature: "someone, somewhere",
      date: "03.02",
      likes: 14,
    },
    {
      text: "Not you, exactly. Just the version of me that felt safe enough to fall asleep on your chest.",
      category: "The feeling",
      signature: "a little less alone",
      date: "07.18",
      likes: 27,
    },
    {
      text: "I never told you that I took the long way home, just to have five more minutes with you.",
      category: "Left unsaid",
      signature: "still taking the long way",
      date: "11.09",
      likes: 9,
    },
    {
      text: "There are songs I have not learned how to listen to without you.",
      category: "The little things",
      signature: "listening, anyway",
      date: "01.27",
      likes: 18,
    },
    {
      text: "I miss having a person to tell absolutely nothing to.",
      category: "The feeling",
      signature: "somewhere between then and now",
      date: "09.14",
      likes: 33,
    },
    {
      text: "I hope you know that being loved by you changed something in me. Even if we could not stay.",
      category: "Left unsaid",
      signature: "with tenderness",
      date: "05.30",
      likes: 21,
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
              <div class="heart-wrap">
                <span class="like-count">${memory.likes || 0}</span>
                <button type="button" class="heart-btn" aria-label="I feel this too" aria-pressed="false">
                  ${heartIcon(false)}
                </button>
              </div>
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
      const index = Number(card.dataset.index);
      const all = [...personal, ...memories];
      const visible = all.filter((m) => category === "All feelings" || m.category === category);
      const memory = visible[index];
      if (memory) {
        memory.likes = (memory.likes || 0) + (held ? 1 : -1);
        const countEl = card.querySelector(".like-count");
        if (countEl) countEl.textContent = memory.likes;
      }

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
        { text, category: thoughtCategory, signature: "a thought you left here", date: formatDate(new Date()), likes: 0 },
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

      printBtn.classList.remove("printing");
      void printBtn.offsetWidth;
      printBtn.classList.add("printing");
      setTimeout(() => printBtn.classList.remove("printing"), 900);
    });
  }

  // ---------- Music to cope: hover a CD to play it ----------

  const songButtons = document.querySelectorAll(".song-cd");
  const ytPlayersContainer = document.querySelector(".yt-players");

  if (songButtons.length && ytPlayersContainer) {
    const players = {};
    let activePlayerId = null;

    songButtons.forEach((btn, i) => {
      const slot = document.createElement("div");
      slot.id = `yt-player-${i}`;
      ytPlayersContainer.appendChild(slot);
      btn.dataset.playerId = slot.id;
    });

    function createPlayers() {
      songButtons.forEach((btn) => {
        players[btn.dataset.playerId] = new YT.Player(btn.dataset.playerId, {
          videoId: btn.dataset.videoId,
          playerVars: { controls: 0, disablekb: 1, playsinline: 1 },
        });
      });
    }

    if (window.YT && window.YT.Player) {
      createPlayers();
    } else {
      window.onYouTubeIframeAPIReady = createPlayers;
    }

    let lockedPlayerId = null;

    const masterPlayBtn = document.getElementById("playlist-play-btn");
    const playIcon = document.getElementById("play-icon");
    const PLAY_PATH = "M8 5v14l11-7z";
    const PAUSE_PATH = "M7 5h4v14H7zM13 5h4v14h-4z";

    function setMasterIcon(isPlaying) {
      if (playIcon) playIcon.setAttribute("d", isPlaying ? PAUSE_PATH : PLAY_PATH);
      if (masterPlayBtn) masterPlayBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
    }

    function pauseAllExcept(exceptId) {
      songButtons.forEach((other) => {
        if (other.dataset.playerId === exceptId) return;
        const otherPlayer = players[other.dataset.playerId];
        if (otherPlayer && typeof otherPlayer.pauseVideo === "function") otherPlayer.pauseVideo();
        other.classList.remove("spinning", "locked");
      });
      if (lockedPlayerId && lockedPlayerId !== exceptId) lockedPlayerId = null;
    }

    songButtons.forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        const id = btn.dataset.playerId;
        pauseAllExcept(id);
        btn.classList.add("spinning");
        const player = players[id];
        if (player && typeof player.playVideo === "function") player.playVideo();
      });

      btn.addEventListener("mouseleave", () => {
        const id = btn.dataset.playerId;
        if (lockedPlayerId === id) return;
        btn.classList.remove("spinning");
        const player = players[id];
        if (player && typeof player.pauseVideo === "function") player.pauseVideo();
      });

      btn.addEventListener("click", () => {
        const id = btn.dataset.playerId;
        if (lockedPlayerId === id) {
          lockedPlayerId = null;
          btn.classList.remove("locked", "spinning");
          const player = players[id];
          if (player && typeof player.pauseVideo === "function") player.pauseVideo();
          setMasterIcon(false);
          return;
        }

        pauseAllExcept(id);
        lockedPlayerId = id;
        btn.classList.add("locked", "spinning");
        const player = players[id];
        if (player && typeof player.playVideo === "function") player.playVideo();
        setMasterIcon(true);
      });
    });

    if (masterPlayBtn) {
      masterPlayBtn.addEventListener("click", () => {
        if (lockedPlayerId) {
          const lockedBtn = Array.from(songButtons).find((b) => b.dataset.playerId === lockedPlayerId);
          const player = players[lockedPlayerId];
          if (player && typeof player.pauseVideo === "function") player.pauseVideo();
          if (lockedBtn) lockedBtn.classList.remove("locked", "spinning");
          lockedPlayerId = null;
          setMasterIcon(false);
        } else {
          const firstBtn = songButtons[0];
          if (firstBtn) firstBtn.click();
        }
      });
    }
  }

  // ---------- Encourage someone: crayon drawing ----------

  const LETTERS_KEY = "encourage-letters";
  const MAX_LETTERS = 20;

  function drawCrayonSegment(ctx, x0, y0, x1, y1, color) {
    const dist = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.max(1, Math.floor(dist / 3));
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const jx0 = x0 + (x1 - x0) * t0 + (Math.random() - 0.5) * 3.5;
      const jy0 = y0 + (y1 - y0) * t0 + (Math.random() - 0.5) * 3.5;
      const jx1 = x0 + (x1 - x0) * t1 + (Math.random() - 0.5) * 3.5;
      const jy1 = y0 + (y1 - y0) * t1 + (Math.random() - 0.5) * 3.5;
      ctx.globalAlpha = 0.4 + Math.random() * 0.35;
      ctx.lineWidth = 2.5 + Math.random() * 2.5;
      ctx.beginPath();
      ctx.moveTo(jx0, jy0);
      ctx.lineTo(jx1, jy1);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawCrayonDot(ctx, x, y, color) {
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.4 + Math.random() * 0.35;
      ctx.lineWidth = 2.5 + Math.random() * 2.5;
      ctx.beginPath();
      const ox = (Math.random() - 0.5) * 2;
      const oy = (Math.random() - 0.5) * 2;
      ctx.moveTo(x + ox, y + oy);
      ctx.lineTo(x + ox + 0.5, y + oy + 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const SEED_LETTERS = [
    {
      color1: "#AFD9EE",
      color2: "#F6C9DA",
      strokes: [
        { color: "#AFD9EE", pts: [[120, 150], [160, 90], [220, 70], [280, 100], [300, 160], [250, 220], [180, 230], [130, 190]] },
        { color: "#F6C9DA", pts: [[420, 300], [460, 260], [510, 270], [520, 320], [480, 350], [440, 340]] },
        { color: "#FBEDB4", pts: [[80, 320], [140, 300], [170, 340], [120, 370]] },
      ],
    },
    {
      color1: "#CBACE2",
      color2: "#F3AE72",
      strokes: [
        { color: "#CBACE2", pts: [[100, 100], [180, 160], [260, 110], [340, 170], [420, 110], [500, 170]] },
        { color: "#F3AE72", pts: [[150, 280], [200, 240], [260, 280], [220, 330], [160, 320]] },
        { color: "#0a0a0a", pts: [[400, 260], [440, 230], [470, 260], [450, 300], [410, 300]] },
      ],
    },
  ];

  function renderSeedLetterDataURLs() {
    return SEED_LETTERS.map((seed) => {
      const off = document.createElement("canvas");
      off.width = 640;
      off.height = 420;
      const ctx = off.getContext("2d");
      ctx.fillStyle = "#fbfaf6";
      ctx.fillRect(0, 0, off.width, off.height);
      seed.strokes.forEach((stroke) => {
        for (let i = 0; i < stroke.pts.length - 1; i++) {
          drawCrayonSegment(ctx, stroke.pts[i][0], stroke.pts[i][1], stroke.pts[i + 1][0], stroke.pts[i + 1][1], stroke.color);
        }
      });
      return off.toDataURL("image/png");
    });
  }

  function loadLetters() {
    try {
      return JSON.parse(localStorage.getItem(LETTERS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function updateMailboxDot() {
    const dot = document.getElementById("mailbox-dot");
    if (!dot) return;
    const letters = loadLetters();
    dot.hidden = letters.length === 0;
  }

  updateMailboxDot();

  const drawCanvas = document.getElementById("draw-canvas");

  if (drawCanvas) {
    const ctx = drawCanvas.getContext("2d");
    ctx.fillStyle = "#fbfaf6";
    ctx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);

    const pencilButtons = document.querySelectorAll(".pencil-swatch");
    let currentColor = "#AFD9EE";
    let drawing = false;
    let lastX = 0;
    let lastY = 0;

    function canvasPoint(e) {
      const rect = drawCanvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * drawCanvas.width,
        y: ((clientY - rect.top) / rect.height) * drawCanvas.height,
      };
    }

    pencilButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentColor = btn.dataset.color;
        pencilButtons.forEach((b) => b.classList.toggle("selected", b === btn));
      });
    });

    function startDraw(e) {
      drawing = true;
      const p = canvasPoint(e);
      lastX = p.x;
      lastY = p.y;
      drawCrayonDot(ctx, p.x, p.y, currentColor);
    }

    function moveDraw(e) {
      if (!drawing) return;
      e.preventDefault();
      const p = canvasPoint(e);
      drawCrayonSegment(ctx, lastX, lastY, p.x, p.y, currentColor);
      lastX = p.x;
      lastY = p.y;
    }

    function endDraw() {
      drawing = false;
    }

    drawCanvas.addEventListener("mousedown", startDraw);
    drawCanvas.addEventListener("mousemove", moveDraw);
    window.addEventListener("mouseup", endDraw);
    drawCanvas.addEventListener("touchstart", startDraw, { passive: true });
    drawCanvas.addEventListener("touchmove", moveDraw, { passive: false });
    drawCanvas.addEventListener("touchend", endDraw);

    const clearBtn = document.getElementById("clear-canvas");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        ctx.fillStyle = "#fbfaf6";
        ctx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
      });
    }

    const sendBtn = document.getElementById("send-letter-btn");
    const printWrap = document.getElementById("letter-print-wrap");
    const printImg = document.getElementById("letter-print-img");
    const sendNotice = document.getElementById("send-notice");
    const sendStrangerBtn = document.getElementById("send-stranger-btn");
    const sentConfirm = document.getElementById("sent-confirm");

    let printedDataUrl = null;

    if (sendBtn) {
      sendBtn.addEventListener("click", () => {
        printedDataUrl = drawCanvas.toDataURL("image/png");

        if (printImg) printImg.src = printedDataUrl;
        if (sendStrangerBtn) {
          sendStrangerBtn.hidden = false;
          sendStrangerBtn.disabled = false;
        }
        if (sentConfirm) sentConfirm.hidden = true;
        if (sendNotice) sendNotice.textContent = "";

        if (printWrap) {
          printWrap.classList.remove("show");
          void printWrap.offsetWidth;
          printWrap.classList.add("show");
        }
      });
    }

    if (sendStrangerBtn) {
      sendStrangerBtn.addEventListener("click", () => {
        if (!printedDataUrl) return;

        const letters = loadLetters();
        letters.push(printedDataUrl);
        while (letters.length > MAX_LETTERS) letters.shift();
        try {
          localStorage.setItem(LETTERS_KEY, JSON.stringify(letters));
        } catch {
          /* storage full or unavailable; the printed receipt still shows */
        }

        updateMailboxDot();

        sendStrangerBtn.hidden = true;
        if (sentConfirm) sentConfirm.hidden = false;
        if (sendNotice) sendNotice.textContent = "Sent to a stranger, somewhere.";

        setTimeout(() => {
          ctx.fillStyle = "#fbfaf6";
          ctx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
        }, 1200);
      });
    }
  }

  // ---------- Mailbox: open a stranger's letter ----------

  const unwrapBtn = document.getElementById("unwrap-btn");
  const unwrapReceipt = document.getElementById("unwrap-receipt");
  const unwrapImg = document.getElementById("unwrap-img");

  if (unwrapBtn && unwrapReceipt && unwrapImg) {
    const pool = [...loadLetters(), ...renderSeedLetterDataURLs()];
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    unwrapImg.src = chosen;

    unwrapBtn.addEventListener("click", () => {
      unwrapReceipt.classList.add("opened");
      unwrapBtn.disabled = true;
    });
  }
});
