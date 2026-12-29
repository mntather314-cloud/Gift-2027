const intro = document.getElementById("intro");
const content = document.getElementById("content");
const openBtn = document.getElementById("openBtn");
const openBtnText = document.getElementById("openBtnText");
const petalsEl = document.getElementById("petals");

// إنشاء بتلات متساقطة
if (petalsEl) {
  const count = 18;
  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--dur", `${7 + Math.random() * 7}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 10}s`);
    petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 120}px`);
    petalsEl.appendChild(petal);
  }
}

function revealCards() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => observer.observe(el));
}

function openGift() {
  if (!intro || !content) return;
  intro.classList.add("is-opening");
  window.setTimeout(() => {
    intro.hidden = true;
    content.hidden = false;
    revealCards();
  }, 450);
}

openBtn?.addEventListener("click", openGift);
openBtnText?.addEventListener("click", openGift);

// المشغل الصوتي الموجي
const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const waveform = document.getElementById("waveform");
const waveFill = document.getElementById("waveFill");
const waveBars = document.getElementById("waveBars");
const curTime = document.getElementById("curTime");
const durTime = document.getElementById("durTime");
const audioNote = document.getElementById("audioNote");

if (waveBars) {
  const barsCount = 44;
  for (let i = 0; i < barsCount; i += 1) {
    const bar = document.createElement("span");
    bar.className = "wave-bar";
    const heightPct = 28 + Math.abs(Math.sin(i * 0.45)) * 62;
    bar.style.height = `${heightPct}%`;
    waveBars.appendChild(bar);
  }
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function updateProgress() {
  if (!audio || !audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  if (waveFill) waveFill.style.width = `${pct}%`;
  if (waveform) waveform.setAttribute("aria-valuenow", String(Math.round(pct)));
  if (curTime) curTime.textContent = formatTime(audio.currentTime);
}

audio?.addEventListener("loadedmetadata", () => {
  if (durTime) durTime.textContent = formatTime(audio.duration);
});

audio?.addEventListener("timeupdate", updateProgress);

audio?.addEventListener("ended", () => {
  playBtn?.classList.remove("is-playing");
});

audio?.addEventListener("error", () => {
  if (audioNote) audioNote.hidden = false;
});

playBtn?.addEventListener("click", async () => {
  if (!audio) return;
  if (audio.paused) {
    try {
      await audio.play();
      playBtn.classList.add("is-playing");
    } catch {
      if (audioNote) audioNote.hidden = false;
    }
  } else {
    audio.pause();
    playBtn.classList.remove("is-playing");
  }
});

function seekFromClientX(clientX) {
  if (!audio || !waveform || !audio.duration) return;
  const rect = waveform.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
  updateProgress();
}

let seeking = false;
waveform?.addEventListener("pointerdown", (e) => {
  seeking = true;
  waveform.setPointerCapture(e.pointerId);
  seekFromClientX(e.clientX);
});

waveform?.addEventListener("pointermove", (e) => {
  if (seeking) seekFromClientX(e.clientX);
});

waveform?.addEventListener("pointerup", () => {
  seeking = false;
});

// معرض الصور وعارض التكبير
const figures = Array.from(document.querySelectorAll("#gallery .photo"));
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCaption = document.getElementById("lbCaption");
const lbClose = document.getElementById("lbClose");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

let currentIndex = 0;

function showPhoto(index) {
  if (!figures.length || !lightbox || !lbImg) return;
  currentIndex = (index + figures.length) % figures.length;
  const fig = figures[currentIndex];
  const img = fig.querySelector("img");
  lbImg.src = img?.getAttribute("src") || "";
  lbImg.alt = img?.getAttribute("alt") || "";
  if (lbCaption) lbCaption.textContent = fig.dataset.caption || "";
  lightbox.hidden = false;
}

figures.forEach((fig, idx) => {
  fig.addEventListener("click", () => showPhoto(idx));
});

lbClose?.addEventListener("click", () => {
  if (lightbox) lightbox.hidden = true;
});

lbPrev?.addEventListener("click", () => showPhoto(currentIndex - 1));
lbNext?.addEventListener("click", () => showPhoto(currentIndex + 1));

let touchStartX = 0;
lightbox?.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0]?.clientX || 0;
}, { passive: true });

lightbox?.addEventListener("touchend", (e) => {
  const endX = e.changedTouches[0]?.clientX || 0;
  const diff = endX - touchStartX;
  if (Math.abs(diff) > 45) {
    showPhoto(diff > 0 ? currentIndex - 1 : currentIndex + 1);
  }
});
const envelopeBtn = document.getElementById("envelopeBtn");
const envelopePaper = document.getElementById("envelopePaper");
const letterEnvelope = document.getElementById("letterEnvelope");

if (envelopeBtn && envelopePaper && letterEnvelope) {
  envelopeBtn.addEventListener("click", () => {
    const isOpen = letterEnvelope.classList.toggle("is-open");
    envelopeBtn.setAttribute("aria-expanded", String(isOpen));
    envelopePaper.hidden = !isOpen;
    envelopeBtn.querySelector(".envelope-label").textContent = isOpen
      ? "إغلاق الظرف"
      : "افتح الظرف";
  });
}
(() => {
  const btn = document.getElementById("envelopeBtn");
  const paper = document.getElementById("envelopePaper");
  const box = document.getElementById("letterEnvelope");
  if (!btn || !paper || !box) return;

  const label = btn.querySelector(".envelope-label");
  let isOpen = true;

  const sync = () => {
    box.classList.toggle("is-open", isOpen);
    btn.setAttribute("aria-expanded", String(isOpen));
    paper.hidden = !isOpen;
    paper.style.display = isOpen ? "block" : "none";
    paper.style.opacity = isOpen ? "1" : "0";
    if (label) label.textContent = isOpen ? "إغلاق الظرف" : "افتح الظرف";
  };

  sync();

  btn.addEventListener("click", () => {
    isOpen = !isOpen;
    sync();
  });
})();
/* ===== عدّاد تنازلي 2027 + تفاعل بطاقات الذكريات ===== */
(function () {
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minsEl = document.getElementById("cdMins");
  const secsEl = document.getElementById("cdSecs");
  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();

  function updateCountdown() {
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    daysEl.textContent = String(d).padStart(2, "0");
    hoursEl.textContent = String(h).padStart(2, "0");
    minsEl.textContent = String(m).padStart(2, "0");
    secsEl.textContent = String(s).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  const chips = document.querySelectorAll(".memory-chip");
  const output = document.getElementById("memoryOutput");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      if (output) {
        output.textContent = chip.getAttribute("data-memory") || "";
      }
    });
  });
})();
