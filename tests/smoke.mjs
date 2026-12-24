import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

// HTML temel kontroller
assert.match(html, /lang="tr"/, "Türkçe lang etiketi eksik");
assert.match(html, /ZihinAtölyesi/, "Başlık eksik");

// app.js içinde referans verilen temel DOM id'leri HTML'de mevcut mu?
const requiredIds = [
  "statTotalPlays",
  "statStreak",
  "gameGrid",
  "skillChart",
  "historyBody",
  "ratingBars",
  "complaintBars",
  "gameModal",
  "modalTitle",
  "modalSkill",
  "modalBody",
  "startDailyBtn",
  "swapRandomBtn",
  "exportDataBtn",
  "importDataInput",
  "resetDataBtn",
];
for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `HTML içinde id="${id}" eksik`);
}

// 5 oyunun tümü tanımlı mı?
for (const gameId of ["stroop", "memory", "math", "schulte", "reflex"]) {
  assert.ok(js.includes(`id: "${gameId}"`), `Oyun tanımı eksik: ${gameId}`);
}

// Veri analizi rakamları tutarlı mı?
assert.ok(js.includes("32595") && js.includes("3765"), "Analiz verileri eksik");
assert.ok(css.includes(".game-grid") && css.includes(".modal"), "Temel CSS eksik");

console.log("Smoke test passed: 16 DOM IDs, 5 games, analysis data, and assets verified.");
