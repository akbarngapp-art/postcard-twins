// render.js — paints one postcard panel. The same painter draws both
// panels; postcard B simply activates a set of differences, and each
// element below checks its own flag before painting. Everything is
// procedural canvas art: no images, no network, original to this game.

import { PANEL_W, PANEL_H } from "./scenes.js";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

// --- sky ---------------------------------------------------------------

function paintSky(ctx, pal) {
  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  if (pal.night) {
    // A fixed scatter of stars so both panels twinkle identically.
    const stars = [[150,40],[196,86],[262,34],[318,70],[398,30],[452,84],[520,44],
      [120,120],[356,112],[500,132],[240,140],[30,160],[540,190],[410,160]];
    for (const [x, y] of stars) circle(ctx, x, y, 2.2, "rgba(255,255,240,.9)");
  }
}

function paintSun(ctx, pal, changed) {
  const x = 78, y = 72;
  if (!changed && !pal.night) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(255,190,60,.55)";
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      poly(ctx, [[40, -6], [58, 0], [40, 6]], "rgba(255,190,60,.55)");
    }
    ctx.restore();
  }
  circle(ctx, x, y, 34, pal.sun);
  circle(ctx, x, y, 27, pal.sunCore);
  if (pal.night) {
    // Moon craters; the "sunRays" difference adds one crater instead.
    circle(ctx, x - 10, y - 6, 6, "rgba(180,175,150,.7)");
    circle(ctx, x + 9, y + 11, 4.5, "rgba(180,175,150,.7)");
    if (changed) circle(ctx, x + 13, y - 13, 5.5, "rgba(180,175,150,.85)");
  } else {
    circle(ctx, x - 9, y - 4, 3.4, "#8a5a1d");
    circle(ctx, x + 10, y - 4, 3.4, "#8a5a1d");
    ctx.beginPath();
    ctx.arc(x, y + 4, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = "#8a5a1d";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();
    circle(ctx, x - 17, y + 7, 5, "rgba(255,140,110,.65)");
    circle(ctx, x + 18, y + 7, 5, "rgba(255,140,110,.65)");
  }
}

function paintCloud(ctx, x, y, scale, tint) {
  ellipse(ctx, x, y, 42 * scale, 17 * scale, tint);
  circle(ctx, x - 24 * scale, y + 2 * scale, 17 * scale, tint);
  circle(ctx, x + 2 * scale, y - 11 * scale, 21 * scale, tint);
  circle(ctx, x + 27 * scale, y + 1 * scale, 16 * scale, tint);
}

function paintBirds(ctx, pal, changed) {
  const birds = changed ? [[338, 58], [404, 76]] : [[338, 58], [372, 44], [404, 76]];
  ctx.strokeStyle = pal.night ? "#dfe8ff" : "#33566b";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const [x, y] of birds) {
    ctx.beginPath();
    ctx.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 9, y, 9, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  }
}

function paintKite(ctx, changed) {
  const x = 322, y = 118;
  poly(ctx, [[x, y - 34], [x + 26, y], [x, y + 40], [x - 26, y]], "#e94f64");
  poly(ctx, [[x, y - 34], [x + 26, y], [x, y]], "#f6c453");
  poly(ctx, [[x, y + 40], [x - 26, y], [x, y]], "#2e9db8");
  strokeLine(ctx, x, y - 34, x, y + 40, "rgba(90,40,30,.45)", 2);
  // Tail curving down-left with bows; one bow is the difference.
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.quadraticCurveTo(x - 26, y + 78, x - 8, y + 118);
  ctx.strokeStyle = "rgba(70,50,40,.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const bows = changed
    ? [[x - 17, y + 66], [x - 10, y + 104]]
    : [[x - 17, y + 66], [x - 20, y + 86], [x - 10, y + 104]];
  for (const [bx, by] of bows) {
    poly(ctx, [[bx, by], [bx - 11, by - 6], [bx - 11, by + 6]], "#7c5cbf");
    poly(ctx, [[bx, by], [bx + 11, by - 6], [bx + 11, by + 6]], "#7c5cbf");
    circle(ctx, bx, by, 3, "#5a3fa0");
  }
}

// --- land, sea, sand ----------------------------------------------------

function paintHillsAndSea(ctx, pal, changedFoam) {
  ellipse(ctx, 70, 322, 190, 58, pal.hillFar);
  ellipse(ctx, 520, 330, 170, 62, pal.hillFar);
  ellipse(ctx, 130, 338, 200, 52, pal.hill);
  // Sea band with a wavy top edge.
  ctx.beginPath();
  ctx.moveTo(150, 318);
  for (let x = 150; x <= PANEL_W; x += 28) {
    ctx.quadraticCurveTo(x + 14, 308, x + 28, 318);
  }
  ctx.lineTo(PANEL_W, 392);
  ctx.lineTo(150, 392);
  ctx.closePath();
  const sea = ctx.createLinearGradient(0, 310, 0, 392);
  sea.addColorStop(0, pal.sea);
  sea.addColorStop(1, pal.seaDeep);
  ctx.fillStyle = sea;
  ctx.fill();
  // Foam curls on the water.
  const curls = [[196, 344], [262, 366], [372, 356], [452, 374], [520, 340]];
  ctx.strokeStyle = "rgba(255,255,255,.75)";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  for (const [x, y] of curls) {
    if (changedFoam && x === 372) continue;
    ctx.beginPath();
    ctx.arc(x, y, 13, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 22, y + 3, 9, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  // Sand foreground.
  ctx.beginPath();
  ctx.moveTo(0, 384);
  ctx.quadraticCurveTo(180, 366, 340, 382);
  ctx.quadraticCurveTo(470, 394, PANEL_W, 384);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.lineTo(0, PANEL_H);
  ctx.closePath();
  ctx.fillStyle = pal.sand;
  ctx.fill();
  ellipse(ctx, 120, 428, 150, 20, pal.sandShade);
  ellipse(ctx, 470, 434, 130, 16, pal.sandShade);
}

// --- buildings ----------------------------------------------------------

function paintCottage(ctx, diffs) {
  // Chimney smoke first so it drifts behind the roof line.
  const puffs = diffs.has("smoke")
    ? [[150, 206, 9], [160, 190, 12]]
    : [[150, 206, 9], [162, 188, 13], [178, 168, 17]];
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, "rgba(255,255,255,.82)");
  roundRect(ctx, 140, 214, 18, 34, 3, "#9c6b52");            // chimney
  roundRect(ctx, 56, 262, 116, 76, 5, "#fff3dc");            // walls
  poly(ctx, [[44, 266], [114, 216], [184, 266]], "#c9502e"); // roof
  poly(ctx, [[44, 266], [114, 216], [128, 266]], "#b54426");
  // Window: warm light, or dark when changed.
  roundRect(ctx, 74, 282, 36, 36, 4, "#7c4a2d");
  roundRect(ctx, 78, 286, 28, 28, 3, diffs.has("window") ? "#33475e" : "#ffd94d");
  strokeLine(ctx, 92, 286, 92, 314, "#7c4a2d", 3);
  strokeLine(ctx, 78, 300, 106, 300, "#7c4a2d", 3);
  // Door, teal normally, plum when changed.
  roundRect(ctx, 126, 288, 30, 50, 12, diffs.has("door") ? "#8e44ad" : "#2e7d6b");
  circle(ctx, 149, 314, 3.4, "#ffd94d");
  // Path stones and a flower bed.
  ellipse(ctx, 141, 348, 20, 6, "#d8c49c");
  ellipse(ctx, 141, 362, 26, 7, "#d8c49c");
  for (const x of [64, 84, 104]) {
    circle(ctx, x, 334, 5, "#e94f64");
    circle(ctx, x, 334, 2, "#ffd94d");
  }
}

function paintLighthouse(ctx, pal, diffs) {
  const x = 468;
  // Rocky point.
  poly(ctx, [[414, 392], [446, 338], [496, 338], [528, 392]], "#8d99a6");
  poly(ctx, [[446, 338], [496, 338], [510, 392], [470, 392]], "#7a8794");
  // Tapered tower with stripes; one stripe is a difference.
  const stripes = ["#e94f64", "#ffffff", "#e94f64", "#ffffff", "#e94f64"];
  for (let i = 0; i < stripes.length; i++) {
    const yTop = 168 + i * 34;
    const wTop = 30 - i * 1.6;
    const wBot = 30 - (i + 1) * 1.6;
    const color = i === 2 && diffs.has("stripe") ? "#2e9db8" : stripes[i];
    poly(ctx, [
      [x - wTop, yTop], [x + wTop, yTop],
      [x + wBot, yTop + 34], [x - wBot, yTop + 34],
    ], color);
  }
  roundRect(ctx, x - 10, 306, 20, 32, 9, "#5d3a22");        // tower door
  circle(ctx, x, 196, 7, "#33475e");                        // portholes
  circle(ctx, x, 264, 7, "#33475e");
  // Lamp room: lit beam at night, dark glass when changed.
  if (pal.night && !diffs.has("lamp")) {
    poly(ctx, [[x, 148], [x - 190, 108], [x - 190, 178]], "rgba(255,240,170,.30)");
  }
  roundRect(ctx, x - 17, 136, 34, 26, 4, "#33475e");
  roundRect(ctx, x - 12, 140, 24, 18, 3, diffs.has("lamp") ? "#22303f" : "#ffe082");
  poly(ctx, [[x - 22, 138], [x, 116], [x + 22, 138]], "#c9502e");
  if (!diffs.has("flag")) {
    strokeLine(ctx, x, 116, x, 94, "#5d3a22", 3);
    poly(ctx, [[x, 94], [x + 26, 101], [x, 108]], "#f6c453");
  }
}

function paintBoat(ctx, diffs) {
  const x = 272, y = 330;
  strokeLine(ctx, x, y - 62, x, y + 8, "#7c4a2d", 4);       // mast
  poly(ctx, [[x + 4, y - 60], [x + 4, y - 4], [x + 46, y - 4]],
    diffs.has("sail") ? "#7c5cbf" : "#ffffff");             // mainsail
  poly(ctx, [[x - 4, y - 52], [x - 4, y - 4], [x - 36, y - 4]], "#ffd9c9");
  poly(ctx, [[x + 4, y - 60], [x + 22, y - 54], [x + 4, y - 48]], "#e94f64");
  poly(ctx, [[x - 52, y + 6], [x + 56, y + 6], [x + 38, y + 28], [x - 34, y + 28]], "#a85b32");
  roundRect(ctx, x - 52, y + 2, 108, 8, 4, "#c9502e");
  ellipse(ctx, x, y + 36, 52, 6, "rgba(255,255,255,.45)");
}

// --- beach foreground ---------------------------------------------------

function paintPalm(ctx, diffs) {
  ctx.beginPath();
  ctx.moveTo(30, 402);
  ctx.quadraticCurveTo(34, 340, 52, 306);
  ctx.strokeStyle = "#9c6b52";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.stroke();
  const fronds = [[-52, -26], [-30, -44], [4, -50], [38, -40], [56, -16], [48, 8]];
  ctx.strokeStyle = "#3e9e5f";
  ctx.lineWidth = 7;
  for (const [dx, dy] of fronds) {
    ctx.beginPath();
    ctx.moveTo(52, 304);
    ctx.quadraticCurveTo(52 + dx * 0.6, 304 + dy, 52 + dx, 304 + dy + 26);
    ctx.stroke();
  }
  const nuts = diffs.has("coconuts") ? [[44, 312], [60, 314]] : [[44, 312], [60, 314], [52, 322]];
  for (const [x, y] of nuts) circle(ctx, x, y, 7, "#7c4a2d");
}

function paintUmbrella(ctx, diffs) {
  const x = 128, y = 378;
  strokeLine(ctx, x, y, x + 12, y + 44, "#8a6248", 5);
  const main = diffs.has("umbrella") ? "#2e9db8" : "#e94f64";
  ctx.beginPath();
  ctx.arc(x, y + 6, 58, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = main;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y + 6, 58, Math.PI * 1.28, Math.PI * 1.72);
  ctx.lineTo(x, y + 6);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  circle(ctx, x, y - 54, 5, "#f6c453");
  // Towel under the umbrella.
  poly(ctx, [[x - 34, y + 50], [x + 40, y + 44], [x + 48, y + 58], [x - 26, y + 62]], "#f6c453");
  poly(ctx, [[x - 34, y + 50], [x + 40, y + 44], [x + 43, y + 51], [x - 30, y + 56]], "#2e9db8");
}

function paintBucket(ctx, diffs) {
  const x = 212, y = 410;
  poly(ctx, [[x - 20, y - 16], [x + 20, y - 16], [x + 15, y + 18], [x - 15, y + 18]], "#f2b04a");
  if (!diffs.has("bucket")) {
    poly(ctx, [[x - 18, y - 2], [x + 18, y - 2], [x + 16, y + 8], [x - 16, y + 8]], "#e94f64");
  }
  ellipse(ctx, x, y - 16, 20, 6, "#ffd98a");
  ctx.beginPath();
  ctx.arc(x, y - 14, 19, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = "#c9502e";
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // Little spade beside it.
  strokeLine(ctx, x + 30, y + 12, x + 44, y - 8, "#2e7d6b", 5);
  poly(ctx, [[x + 44, y - 8], [x + 54, y - 2], [x + 42, y + 4]], "#43a047");
}

function paintStarfish(ctx, diffs) {
  const x = 332, y = 414;
  const fill = diffs.has("starfish") ? "#8e44ad" : "#ff8c42";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 21 : 9;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  for (const [dx, dy] of [[0, 0], [-8, 5], [8, 5], [0, -10]]) {
    circle(ctx, x + dx, y + dy, 2.4, "rgba(255,255,255,.8)");
  }
}

function paintCrab(ctx, diffs) {
  const x = 438, y = 408;
  ctx.strokeStyle = "#d3542e";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + side * 20, y + 4 + i * 3);
      ctx.quadraticCurveTo(x + side * 36, y + 2 + i * 5, x + side * 42, y + 14 + i * 4);
      ctx.stroke();
    }
  }
  ellipse(ctx, x, y, 27, 18, "#e94f3d");
  ellipse(ctx, x, y - 4, 20, 12, "#f27059");
  // Claws; the right one is the difference.
  circle(ctx, x - 34, y - 16, 12, "#e94f3d");
  poly(ctx, [[x - 34, y - 16], [x - 48, y - 28], [x - 24, y - 27]], "#f27059");
  if (!diffs.has("crab")) {
    circle(ctx, x + 34, y - 16, 12, "#e94f3d");
    poly(ctx, [[x + 34, y - 16], [x + 48, y - 28], [x + 24, y - 27]], "#f27059");
  }
  strokeLine(ctx, x - 8, y - 14, x - 10, y - 26, "#d3542e", 3.4);
  strokeLine(ctx, x + 8, y - 14, x + 10, y - 26, "#d3542e", 3.4);
  circle(ctx, x - 10, y - 28, 5.5, "#ffffff");
  circle(ctx, x + 10, y - 28, 5.5, "#ffffff");
  circle(ctx, x - 10, y - 28, 2.6, "#263238");
  circle(ctx, x + 10, y - 28, 2.6, "#263238");
}

function paintFlowers(ctx, diffs) {
  const petal = diffs.has("flowers") ? "#f6c453" : "#e94f9e";
  const spots = [[492, 420], [514, 428], [534, 418], [504, 406], [528, 404]];
  for (const [x, y] of spots) {
    strokeLine(ctx, x, y + 12, x, y + 2, "#3e9e5f", 3);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, petal);
    }
    circle(ctx, x, y, 3.6, "#fff3dc");
  }
  // Scattered shells along the sand.
  for (const [x, y] of [[268, 428], [384, 424], [96, 420]]) {
    ellipse(ctx, x, y, 9, 6, "#fff3dc");
    ctx.beginPath();
    ctx.arc(x, y, 6, Math.PI, 0);
    ctx.strokeStyle = "#e0b48a";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// --- the panel ----------------------------------------------------------

export function paintPanel(ctx, level, activeDiffs) {
  const pal = level.palette;
  const diffs = activeDiffs;
  paintSky(ctx, pal);
  paintSun(ctx, pal, diffs.has("sunRays"));
  paintCloud(ctx, 212, 58, 1, pal.night ? "rgba(220,228,245,.85)" : "rgba(255,255,255,.95)");
  if (diffs.has("cloudPuff")) {
    circle(ctx, 212, 30, 17, pal.night ? "rgba(220,228,245,.85)" : "rgba(255,255,255,.95)");
  }
  paintCloud(ctx, 452, 40, 0.72, pal.night ? "rgba(200,212,238,.7)" : "rgba(255,255,255,.85)");
  paintBirds(ctx, pal, diffs.has("birds"));
  paintKite(ctx, diffs.has("kiteBows"));
  paintHillsAndSea(ctx, pal, diffs.has("foam"));
  paintBoat(ctx, diffs);
  paintCottage(ctx, diffs);
  paintLighthouse(ctx, pal, diffs);
  paintPalm(ctx, diffs);
  paintUmbrella(ctx, diffs);
  paintBucket(ctx, diffs);
  paintStarfish(ctx, diffs);
  paintCrab(ctx, diffs);
  paintFlowers(ctx, diffs);
  // Postcard edge: a soft inner border like a printed card.
  ctx.strokeStyle = "rgba(255,253,246,.9)";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, PANEL_W - 6, PANEL_H - 6);
}
