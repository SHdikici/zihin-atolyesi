const STORAGE_KEY = "zihin_atolyesi_v1";

export const GAMES = [
  {
    id: "stroop",
    title: "Renk Tuzağı",
    skill: "Esneklik",
    duration: "30 sn",
    desc: "Kelimeyi değil, yazının rengini seç. Otomatik refleksi bastırıp dikkatini koru.",
  },
  {
    id: "memory",
    title: "Desen Hafızası",
    skill: "Hafıza",
    duration: "~45 sn",
    desc: "Yanan kare sırasını aklında tut ve aynı sırayla geri tıkla.",
  },
  {
    id: "math",
    title: "Hız Aritmetiği",
    skill: "Sayısal",
    duration: "35 sn",
    desc: "Hızlı zihinden toplama, çıkarma ve çarpma sorularını süre dolmadan çöz.",
  },
  {
    id: "schulte",
    title: "Sıralı Sayılar",
    skill: "Dikkat",
    duration: "1–16",
    desc: "1'den 16'ya kadar tüm sayıları olabildiğince hızlı sırayla bul ve tıkla.",
  },
  {
    id: "reflex",
    title: "Tepki Refleksi",
    skill: "İşlem Hızı",
    duration: "5 tur",
    desc: "Kutu yeşile döndüğü anda dokun. Ortalama tepki süreni milisaniye olarak ölç.",
  },
];

// Kaynak: seyyah/challenge1/lumosity-feedbacks.md (49.703 yorum, 8.727 adet 1-3★)
const RATING_DATA = [
  { label: "5★", count: 32595, pct: 65.6 },
  { label: "4★", count: 8381, pct: 16.9 },
  { label: "3★", count: 2938, pct: 5.9 },
  { label: "2★", count: 1640, pct: 3.3 },
  { label: "1★", count: 4149, pct: 8.3 },
];

const COMPLAINT_DATA = [
  { label: "Ücret / paywall / abonelik", count: 3765, pct: 43.1 },
  { label: "Hesap / giriş / ilerleme kaybı", count: 1068, pct: 12.2 },
  { label: "Oyun çeşitliliği / değiştirememe", count: 854, pct: 9.8 },
  { label: "Hata / donma / yavaşlık", count: 737, pct: 8.4 },
  { label: "Arayüz / süre / zorluk", count: 361, pct: 4.1 },
  { label: "Çevrimdışı / internet gereksinimi", count: 309, pct: 3.5 },
];

const emptyState = () => ({ history: [], best: {} });

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      best: parsed.best && typeof parsed.best === "object" ? parsed.best : {},
    };
  } catch {
    return emptyState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Kota aşımında sessiz geç
  }
}

function computeStreak(history) {
  const days = new Set(history.map((h) => h.date.slice(0, 10)));
  if (days.size === 0) return 0;
  let streak = 0;
  const cursor = new Date();
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (streak === 0) {
      cursor.setDate(cursor.getDate() - 1);
      const prev = cursor.toISOString().slice(0, 10);
      if (!days.has(prev)) break;
    } else {
      break;
    }
  }
  return streak;
}

let state = loadState();
let highlightedIds = new Set();
let activeCleanup = null;

function recordScore(gameId, score, detail) {
  const game = GAMES.find((g) => g.id === gameId);
  if (!game) return;
  const prevBest = state.best[gameId] ?? 0;
  if (score > prevBest) state.best[gameId] = score;
  state.history.unshift({
    gameId,
    title: game.title,
    skill: game.skill,
    score,
    detail,
    date: new Date().toISOString(),
  });
  state.history = state.history.slice(0, 100);
  saveState(state);
  renderAll();
}

function renderStats() {
  document.getElementById("statTotalPlays").textContent = String(state.history.length);
  document.getElementById("statStreak").textContent = `${computeStreak(state.history)} gün`;
}

function renderGames() {
  const grid = document.getElementById("gameGrid");
  grid.innerHTML = GAMES.map((g) => {
    const best = state.best[g.id] ?? 0;
    const hl = highlightedIds.has(g.id) ? " highlighted" : "";
    return `
      <article class="game-card${hl}">
        <span class="skill-pill">${g.skill}</span>
        <h3>${g.title}</h3>
        <p>${g.desc}</p>
        <div class="game-meta">
          <span>Süre: ${g.duration}</span>
          <span>En iyi: <strong>${best}</strong></span>
        </div>
        <button class="btn btn-primary" data-play="${g.id}">Oyna</button>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-play]").forEach((btn) => {
    btn.addEventListener("click", () => openGame(btn.dataset.play));
  });
}

function renderProgress() {
  const chart = document.getElementById("skillChart");
  const maxBest = Math.max(100, ...Object.values(state.best));
  chart.innerHTML = `
    <h3>Alanlara Göre En İyi Skorlar</h3>
    <div class="bar-list">
      ${GAMES.map((g) => {
        const val = state.best[g.id] ?? 0;
        const pct = Math.min(100, Math.round((val / maxBest) * 100));
        return `
          <div class="bar-row">
            <div class="bar-label"><span>${g.skill} — ${g.title}</span><strong>${val}</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join("")}
    </div>
  `;

  const tbody = document.getElementById("historyBody");
  if (state.history.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);text-align:center;padding:24px;">Henüz oyun oynanmadı.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.history
    .map(
      (h) => `
      <tr>
        <td><strong>${h.title}</strong></td>
        <td>${h.skill}</td>
        <td>${h.score}</td>
        <td>${h.detail}</td>
        <td>${new Date(h.date).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })}</td>
      </tr>
    `
    )
    .join("");
}

function renderAnalysis() {
  const rb = document.getElementById("ratingBars");
  rb.innerHTML = RATING_DATA.map(
    (d) => `
    <div class="bar-row">
      <div class="bar-label"><span>${d.label}</span><strong>${d.count.toLocaleString("tr-TR")} (%${d.pct})</strong></div>
      <div class="bar-track"><div class="bar-fill" style="width:${d.pct}%"></div></div>
    </div>`
  ).join("");

  const cb = document.getElementById("complaintBars");
  cb.innerHTML = COMPLAINT_DATA.map(
    (d) => `
    <div class="bar-row">
      <div class="bar-label"><span>${d.label}</span><strong>${d.count.toLocaleString("tr-TR")} (%${d.pct})</strong></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, d.pct * 2)}%"></div></div>
    </div>`
  ).join("");
}

function renderAll() {
  renderStats();
  renderGames();
  renderProgress();
  renderAnalysis();
}

function closeModal() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  document.getElementById("gameModal").hidden = true;
  document.getElementById("modalBody").innerHTML = "";
}

function showResult(container, gameId, score, detail) {
  recordScore(gameId, score, detail);
  container.innerHTML = `
    <div class="result-box">
      <span class="skill-pill">Oturum Tamamlandı</span>
      <strong>${score} puan</strong>
      <p style="color:var(--muted);margin:0 0 18px;">${detail}</p>
      <div class="hero-actions" style="justify-content:center;">
        <button class="btn btn-primary" id="replayBtn">Tekrar oyna</button>
        <button class="btn btn-secondary" id="doneBtn">Kapat</button>
      </div>
    </div>
  `;
  container.querySelector("#replayBtn").addEventListener("click", () => openGame(gameId));
  container.querySelector("#doneBtn").addEventListener("click", closeModal);
}

function runStroop(container) {
  const colors = [
    { name: "KIRMIZI", hex: "#dc2626" },
    { name: "MAVİ", hex: "#2563eb" },
    { name: "YEŞİL", hex: "#16a34a" },
    { name: "TURUNCU", hex: "#ea580c" },
  ];
  let score = 0;
  let correct = 0;
  let total = 0;
  let timeLeft = 30;
  let target = colors[0];

  container.innerHTML = `
    <div class="game-hud"><span>Süre: <b id="sTime">30</b> sn</span><span>Skor: <b id="sScore">0</b></span></div>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:0;">Kelimeyi değil, <strong>yazının rengini</strong> seç:</p>
    <div class="stroop-word" id="sWord"></div>
    <div class="choice-grid" id="sChoices"></div>
  `;

  const nextQ = () => {
    const word = colors[Math.floor(Math.random() * colors.length)];
    target = colors[Math.floor(Math.random() * colors.length)];
    const wEl = container.querySelector("#sWord");
    wEl.textContent = word.name;
    wEl.style.color = target.hex;
    container.querySelector("#sChoices").innerHTML = colors
      .map((c) => `<button class="btn btn-secondary" data-c="${c.name}">${c.name}</button>`)
      .join("");
    container.querySelectorAll("[data-c]").forEach((btn) => {
      btn.addEventListener("click", () => {
        total++;
        if (btn.dataset.c === target.name) {
          correct++;
          score += 10;
        } else {
          score = Math.max(0, score - 5);
        }
        container.querySelector("#sScore").textContent = String(score);
        nextQ();
      });
    });
  };

  nextQ();
  const timer = setInterval(() => {
    timeLeft--;
    const tEl = container.querySelector("#sTime");
    if (tEl) tEl.textContent = String(timeLeft);
    if (timeLeft <= 0) {
      clearInterval(timer);
      showResult(container, "stroop", score, `${correct}/${total} doğru yanıt`);
    }
  }, 1000);
  activeCleanup = () => clearInterval(timer);
}

function runMemory(container) {
  let level = 1;
  let seq = [];
  let user = [];
  let locked = true;
  let timers = [];

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  container.innerHTML = `
    <div class="game-hud"><span>Seviye: <b id="mLevel">1</b></span><span id="mMsg">İzle...</span></div>
    <div class="memory-grid" id="mGrid">${Array.from({ length: 9 }, (_, i) => `<button class="mem-tile" data-i="${i}" aria-label="Kare ${i + 1}"></button>`).join("")}</div>
  `;

  const tiles = () => Array.from(container.querySelectorAll(".mem-tile"));

  const playRound = () => {
    locked = true;
    user = [];
    seq.push(Math.floor(Math.random() * 9));
    container.querySelector("#mLevel").textContent = String(level);
    container.querySelector("#mMsg").textContent = "Sırayı izle...";
    seq.forEach((idx, step) => {
      timers.push(setTimeout(() => tiles()[idx]?.classList.add("lit"), 450 + step * 550));
      timers.push(setTimeout(() => tiles()[idx]?.classList.remove("lit"), 800 + step * 550));
    });
    timers.push(
      setTimeout(() => {
        locked = false;
        const msg = container.querySelector("#mMsg");
        if (msg) msg.textContent = "Sıra sende!";
      }, 500 + seq.length * 550)
    );
  };

  tiles().forEach((tile) => {
    tile.addEventListener("click", () => {
      if (locked) return;
      const idx = Number(tile.dataset.i);
      const expected = seq[user.length];
      if (idx === expected) {
        tile.classList.add("ok");
        timers.push(setTimeout(() => tile.classList.remove("ok"), 180));
        user.push(idx);
        if (user.length === seq.length) {
          level++;
          locked = true;
          timers.push(setTimeout(playRound, 550));
        }
      } else {
        tile.classList.add("bad");
        clearTimers();
        const reached = Math.max(0, level - 1);
        showResult(container, "memory", reached * 20, `${reached} seviye tamamlandı`);
      }
    });
  });

  playRound();
  activeCleanup = clearTimers;
}

function runMath(container) {
  let score = 0;
  let correct = 0;
  let total = 0;
  let timeLeft = 35;

  container.innerHTML = `
    <div class="game-hud"><span>Süre: <b id="mtTime">35</b> sn</span><span>Skor: <b id="mtScore">0</b></span></div>
    <div class="math-q" id="mtQ"></div>
    <div class="choice-grid" id="mtChoices"></div>
  `;

  const nextQ = () => {
    const ops = ["+", "-", "×"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = 2 + Math.floor(Math.random() * 14);
    let b = 2 + Math.floor(Math.random() * 10);
    let ans = op === "+" ? a + b : op === "-" ? (a + b) - b : a * b;
    if (op === "-") a = a + b;
    container.querySelector("#mtQ").textContent = `${a} ${op} ${b} = ?`;
    const opts = new Set([ans]);
    while (opts.size < 4) opts.add(ans + (Math.floor(Math.random() * 11) - 5));
    const shuffled = Array.from(opts).sort(() => Math.random() - 0.5);
    container.querySelector("#mtChoices").innerHTML = shuffled
      .map((v) => `<button class="btn btn-secondary" data-v="${v}">${v}</button>`)
      .join("");
    container.querySelectorAll("[data-v]").forEach((btn) => {
      btn.addEventListener("click", () => {
        total++;
        if (Number(btn.dataset.v) === ans) {
          correct++;
          score += 12;
        }
        container.querySelector("#mtScore").textContent = String(score);
        nextQ();
      });
    });
  };

  nextQ();
  const timer = setInterval(() => {
    timeLeft--;
    const el = container.querySelector("#mtTime");
    if (el) el.textContent = String(timeLeft);
    if (timeLeft <= 0) {
      clearInterval(timer);
      showResult(container, "math", score, `${correct}/${total} doğru işlem`);
    }
  }, 1000);
  activeCleanup = () => clearInterval(timer);
}

function runSchulte(container) {
  const nums = Array.from({ length: 16 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
  let next = 1;
  const startedAt = performance.now();

  container.innerHTML = `
    <div class="game-hud"><span>Sıradaki: <b id="scNext">1</b></span><span>Süre: <b id="scTime">0.0</b> sn</span></div>
    <div class="schulte-grid">${nums.map((n) => `<button class="schulte-btn" data-n="${n}">${n}</button>`).join("")}</div>
  `;

  const timer = setInterval(() => {
    const el = container.querySelector("#scTime");
    if (el) el.textContent = ((performance.now() - startedAt) / 1000).toFixed(1);
  }, 100);

  container.querySelectorAll("[data-n]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.n);
      if (n !== next) return;
      btn.classList.add("done");
      btn.disabled = true;
      next++;
      if (next > 16) {
        clearInterval(timer);
        const sec = (performance.now() - startedAt) / 1000;
        const score = Math.max(10, Math.round(250 - sec * 6));
        showResult(container, "schulte", score, `${sec.toFixed(1)} saniyede tamamlandı`);
      } else {
        container.querySelector("#scNext").textContent = String(next);
      }
    });
  });

  activeCleanup = () => clearInterval(timer);
}

function runReflex(container) {
  let round = 0;
  const times = [];
  let waitTimer = null;
  let phase = "idle";
  let goAt = 0;

  container.innerHTML = `
    <div class="game-hud"><span>Tur: <b id="rxRound">0 / 5</b></span><span id="rxAvg">Ort: -</span></div>
    <div class="reflex-box" id="rxBox">Başlamak için dokun</div>
  `;

  const box = container.querySelector("#rxBox");
  const startRound = () => {
    phase = "wait";
    box.className = "reflex-box wait";
    box.textContent = "Bekle... Yeşil olunca dokun!";
    waitTimer = setTimeout(() => {
      phase = "go";
      goAt = performance.now();
      box.className = "reflex-box go";
      box.textContent = "ŞİMDİ DOKUN!";
    }, 1000 + Math.random() * 1800);
  };

  box.addEventListener("click", () => {
    if (phase === "idle") {
      startRound();
    } else if (phase === "wait") {
      clearTimeout(waitTimer);
      phase = "idle";
      box.className = "reflex-box";
      box.textContent = "Erken bastın! Tekrar denemek için dokun.";
    } else if (phase === "go") {
      const ms = Math.round(performance.now() - goAt);
      times.push(ms);
      round++;
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      container.querySelector("#rxRound").textContent = `${round} / 5`;
      container.querySelector("#rxAvg").textContent = `Ort: ${avg} ms`;
      if (round >= 5) {
        const score = Math.max(10, Math.round(500 - avg));
        showResult(container, "reflex", score, `Ortalama tepki süresi: ${avg} ms`);
      } else {
        phase = "idle";
        box.className = "reflex-box";
        box.textContent = `${ms} ms! Sonraki tur için dokun.`;
      }
    }
  });

  activeCleanup = () => clearTimeout(waitTimer);
}

function openGame(gameId) {
  const game = GAMES.find((g) => g.id === gameId);
  if (!game) return;
  if (activeCleanup) activeCleanup();

  document.getElementById("modalSkill").textContent = game.skill;
  document.getElementById("modalTitle").textContent = game.title;
  const body = document.getElementById("modalBody");
  body.innerHTML = "";
  document.getElementById("gameModal").hidden = false;

  if (gameId === "stroop") runStroop(body);
  else if (gameId === "memory") runMemory(body);
  else if (gameId === "math") runMath(body);
  else if (gameId === "schulte") runSchulte(body);
  else if (gameId === "reflex") runReflex(body);
}

// Event bindings
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("modalBackdrop").addEventListener("click", closeModal);

document.getElementById("swapRandomBtn").addEventListener("click", () => {
  const shuffled = [...GAMES].sort(() => Math.random() - 0.5).slice(0, 3);
  highlightedIds = new Set(shuffled.map((g) => g.id));
  renderGames();
});

document.getElementById("startDailyBtn").addEventListener("click", () => {
  const shuffled = [...GAMES].sort(() => Math.random() - 0.5).slice(0, 3);
  highlightedIds = new Set(shuffled.map((g) => g.id));
  renderGames();
  openGame(shuffled[0].id);
});

document.getElementById("exportDataBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "zihin-atolyesi-yedek.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importDataInput").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    state = {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      best: parsed.best && typeof parsed.best === "object" ? parsed.best : {},
    };
    saveState(state);
    renderAll();
  } catch {
    alert("Geçersiz JSON yedek dosyası.");
  }
  e.target.value = "";
});

document.getElementById("resetDataBtn").addEventListener("click", () => {
  state = emptyState();
  saveState(state);
  renderAll();
});

renderAll();
