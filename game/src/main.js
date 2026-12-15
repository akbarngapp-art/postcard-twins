// main.js — Postcard Twins game state and input. Two panels, one painter:
// panel A is the honest postcard, panel B carries the hidden changes.
// Click either panel (or move the ring with the arrow keys and press
// Enter) where they differ; markers land on both cards at once.

import { DIFFERENCES, LEVELS, PANEL_W, PANEL_H, levelByIndex } from "./scenes.js";
import { paintPanel } from "./render.js";
import {
  playFound, playMiss, playHint, playWin, playLose, toggleSound, soundEnabled,
} from "./audio.js";

const canvasA = document.getElementById("panel-a");
const canvasB = document.getElementById("panel-b");
const ctxA = canvasA.getContext("2d");
const ctxB = canvasB.getContext("2d");
const remainEl = document.getElementById("remain");
const scoreEl = document.getElementById("score");
const clockEl = document.getElementById("clock");
const mistakesEl = document.getElementById("mistakes");
const timebarEl = document.getElementById("timebar");
const levelsEl = document.getElementById("levels");
const progressEl = document.getElementById("progress");
const messageEl = document.getElementById("message");
const overlayEl = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayText = document.getElementById("overlay-text");
const overlayBtn = document.getElementById("overlay-btn");

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  combo: 0,
  secondsLeft: 0,
  playing: false,
  finished: false,
  hintId: null,
  hintUntil: 0,
  missMarks: [],
  popAt: new Map(),
  ring: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  completed: new Set(),
  lastTick: performance.now(),
};

function level() {
  return levelByIndex(state.levelIndex);
}

function remaining() {
  return level().diffs.filter((id) => !state.found.has(id));
}

function say(text, bad = false) {
  messageEl.textContent = text;
  messageEl.classList.toggle("bad", bad);
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function refreshHud() {
  remainEl.textContent = String(remaining().length);
  scoreEl.textContent = String(state.score);
  clockEl.textContent = formatClock(state.secondsLeft);
  mistakesEl.textContent = String(state.mistakes);
  const total = level().seconds;
  const pct = Math.max(0, Math.min(100, (state.secondsLeft / total) * 100));
  timebarEl.style.width = `${pct}%`;
  timebarEl.classList.toggle("low", state.secondsLeft <= 30);
  progressEl.innerHTML = "";
  for (const id of level().diffs) {
    const dot = document.createElement("span");
    dot.className = "dot" + (state.found.has(id) ? " found" : "");
    dot.textContent = "✓";
    progressEl.appendChild(dot);
  }
  for (const btn of levelsEl.children) {
    const idx = Number(btn.dataset.index);
    btn.classList.toggle("active", idx === state.levelIndex);
    btn.classList.toggle("done", state.completed.has(idx));
  }
}

function buildLevelButtons() {
  levelsEl.innerHTML = "";
  LEVELS.forEach((lv, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-btn";
    btn.dataset.index = String(idx);
    btn.textContent = `${lv.name} · ${lv.diffs.length} hidden`;
    btn.addEventListener("click", () => startLevel(idx));
    levelsEl.appendChild(btn);
  });
}

function startLevel(index) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.combo = 0;
  state.secondsLeft = level().seconds;
  state.playing = true;
  state.finished = false;
  state.hintId = null;
  state.missMarks = [];
  state.popAt = new Map();
  overlayEl.hidden = true;
  say(`${level().title} — find ${level().diffs.length} differences!`);
  refreshHud();
}

function endLevel(won) {
  state.playing = false;
  state.finished = true;
  if (won) {
    const bonus = Math.ceil(state.secondsLeft) * 5;
    state.score += bonus;
    state.completed.add(state.levelIndex);
    playWin();
    overlayTitle.textContent = "Postcard solved! 🎉";
    overlayText.textContent =
      `Every difference found on ${level().name.split("· ")[1]}. ` +
      `Time bonus +${bonus} · Score ${state.score} · Mistakes ${state.mistakes}`;
    overlayBtn.textContent = state.levelIndex < LEVELS.length - 1
      ? "Next postcard →"
      : "Play again from Sunny Cove";
  } else {
    playLose();
    const left = remaining().length;
    overlayTitle.textContent = "The postman left…";
    overlayText.textContent =
      `Time ran out with ${left} difference${left === 1 ? "" : "s"} still hiding ` +
      `on ${level().name.split("· ")[1]}. Score ${state.score}.`;
    overlayBtn.textContent = "Try this postcard again";
  }
  overlayEl.hidden = false;
  refreshHud();
}

function markFound(id) {
  state.found.add(id);
  state.combo += 1;
  const points = 100 + (state.combo - 1) * 25;
  state.score += points;
  state.popAt.set(id, performance.now());
  if (state.hintId === id) state.hintId = null;
  playFound(state.combo);
  const left = remaining().length;
  const comboNote = state.combo >= 3 ? ` Combo ×${state.combo}!` : "";
  say(`Found it — ${DIFFERENCES[id].label}! +${points}${comboNote}` +
      (left ? ` · ${left} to go` : ""));
  refreshHud();
  if (left === 0) endLevel(true);
}

function markMiss(x, y) {
  state.mistakes += 1;
  state.combo = 0;
  state.score = Math.max(0, state.score - 25);
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.missMarks.push({ x, y, at: performance.now() });
  playMiss();
  say("No difference there — −25 points, −5 seconds.", true);
  refreshHud();
  if (state.secondsLeft <= 0 && remaining().length > 0) endLevel(false);
}

// One guess, from a mouse click or the keyboard ring, in panel coords.
function guess(x, y) {
  if (!state.playing) return;
  let best = null;
  let bestDist = Infinity;
  for (const id of remaining()) {
    const d = DIFFERENCES[id];
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < bestDist) { bestDist = dist; best = id; }
  }
  if (best && bestDist <= DIFFERENCES[best].r) markFound(best);
  else markMiss(x, y);
}

function useHint() {
  if (!state.playing) return;
  const left = remaining();
  if (!left.length) return;
  state.hintId = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2600;
  state.score = Math.max(0, state.score - 50);
  playHint();
  say("Hint: watch the pulsing ring… −50 points.");
  refreshHud();
}

// --- drawing markers over the painted panels -----------------------------

function drawMarker(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.strokeStyle = "#e53935";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.85)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(24, -24, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#43a047";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(17, -24);
  ctx.lineTo(22, -18);
  ctx.lineTo(31, -30);
  ctx.stroke();
  ctx.restore();
}

function drawOverlays(ctx, now) {
  for (const id of state.found) {
    const d = DIFFERENCES[id];
    const age = now - (state.popAt.get(id) ?? 0);
    const pop = age < 320 ? 1 + 0.45 * Math.sin((age / 320) * Math.PI) : 1;
    drawMarker(ctx, d.x, d.y, pop);
  }
  // Fading red X where a guess missed.
  state.missMarks = state.missMarks.filter((m) => now - m.at < 900);
  for (const m of state.missMarks) {
    const fade = 1 - (now - m.at) / 900;
    ctx.strokeStyle = `rgba(229,57,53,${fade})`;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13);
    ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13);
    ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  // Hint: a pulsing amber ring around one unfound difference.
  if (state.hintId && now < state.hintUntil) {
    const d = DIFFERENCES[state.hintId];
    const pulse = 34 + 9 * Math.sin(now / 130);
    ctx.beginPath();
    ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,170,0,.95)";
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Keyboard ring, mirrored on both postcards.
  if (state.ring.visible && state.playing) {
    ctx.beginPath();
    ctx.arc(state.ring.x, state.ring.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = "#1565c0";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(state.ring.x, state.ring.y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = "#1565c0";
    ctx.fill();
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.playing && !state.frozen) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      if (remaining().length > 0) endLevel(false);
    }
    clockEl.textContent = formatClock(state.secondsLeft);
    const pct = Math.max(0, (state.secondsLeft / level().seconds) * 100);
    timebarEl.style.width = `${pct}%`;
    timebarEl.classList.toggle("low", state.secondsLeft <= 30);
  }
  paintPanel(ctxA, level(), new Set());
  paintPanel(ctxB, level(), new Set(level().diffs));
  drawOverlays(ctxA, now);
  drawOverlays(ctxB, now);
  requestAnimationFrame(frame);
}

// --- input ----------------------------------------------------------------

function panelCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

for (const canvas of [canvasA, canvasB]) {
  canvas.addEventListener("click", (event) => {
    const { x, y } = panelCoords(canvas, event);
    state.ring.visible = false;
    guess(x, y);
  });
}

document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 42 : 16;
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }
  if (key.startsWith("arrow")) {
    state.ring.visible = true;
    if (key === "arrowleft") state.ring.x -= step;
    if (key === "arrowright") state.ring.x += step;
    if (key === "arrowup") state.ring.y -= step;
    if (key === "arrowdown") state.ring.y += step;
    state.ring.x = Math.max(10, Math.min(PANEL_W - 10, state.ring.x));
    state.ring.y = Math.max(10, Math.min(PANEL_H - 10, state.ring.y));
  } else if (key === "enter" || key === " ") {
    if (state.ring.visible) guess(state.ring.x, state.ring.y);
  } else if (key === "h") useHint();
  else if (key === "r") startLevel(state.levelIndex);
  else if (key === "m") flipSound();
  else if (["1", "2", "3"].includes(key)) startLevel(Number(key) - 1);
});

const soundBtn = document.getElementById("sound-btn");
function flipSound() {
  const on = toggleSound();
  soundBtn.innerHTML = `Sound ${on ? "on" : "off"} <span class="key">M</span>`;
}
soundBtn.addEventListener("click", flipSound);
document.getElementById("hint-btn").addEventListener("click", useHint);
document.getElementById("restart-btn").addEventListener("click", () => startLevel(state.levelIndex));
overlayBtn.addEventListener("click", () => {
  if (state.finished && remaining().length === 0) {
    startLevel(state.levelIndex < LEVELS.length - 1 ? state.levelIndex + 1 : 0);
  } else {
    startLevel(state.levelIndex);
  }
});

// --- screenshot presets (?shot=cover|dusk|night|win) ----------------------
// Real game states, arranged so the cover shows markers found, several
// still hiding, and the counter — exactly what a player mid-hunt sees.

function applyShotPreset() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return false;
  state.frozen = true;
  if (shot === "cover") {
    startLevel(0);
    for (const id of ["flag", "sail", "umbrella"]) state.found.add(id);
    state.score = 350;
    state.secondsLeft = 96;
    say("Found it — the beach umbrella changed colour! +150 · 4 to go");
  } else if (shot === "dusk") {
    startLevel(1);
    for (const id of ["stripe", "starfish"]) state.found.add(id);
    state.score = 225;
    state.mistakes = 1;
    state.secondsLeft = 74;
    state.hintId = "kiteBows";
    state.hintUntil = performance.now() + 60000;
    say("Hint: watch the pulsing ring… −50 points.");
  } else if (shot === "night") {
    startLevel(2);
    for (const id of ["lamp", "window", "crab", "flowers"]) state.found.add(id);
    state.score = 575;
    state.secondsLeft = 121;
    say("Found it — the crab lost a claw! +175 · 5 to go");
  } else if (shot === "win") {
    startLevel(0);
    for (const id of level().diffs) state.found.add(id);
    state.score = 1025;
    state.secondsLeft = 58;
    endLevel(true);
  } else {
    return false;
  }
  refreshHud();
  return true;
}

buildLevelButtons();
if (!applyShotPreset()) startLevel(0);
if (!soundEnabled()) flipSound();
requestAnimationFrame(frame);
