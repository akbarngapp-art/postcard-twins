// scenes.js — the three postcards and every difference hidden in them.
// Coordinates live in the 560x440 panel space both canvases share.
// A difference names where it sits (for hit-testing and markers) and what
// changed, so the game can congratulate the player by name.

export const PANEL_W = 560;
export const PANEL_H = 440;

// Every change the painter can make to postcard B. render.js reads the
// active set and paints each of these differently; postcard A paints none.
export const DIFFERENCES = {
  sunRays:    { x: 78,  y: 72,  r: 52, label: "the sun lost its rays" },
  cloudPuff:  { x: 212, y: 58,  r: 44, label: "a cloud grew an extra puff" },
  birds:      { x: 372, y: 66,  r: 46, label: "one bird flew away" },
  kiteBows:   { x: 322, y: 128, r: 46, label: "the kite tail lost a bow" },
  smoke:      { x: 148, y: 196, r: 40, label: "the chimney smoke thinned out" },
  window:     { x: 92,  y: 284, r: 34, label: "the cottage window went dark" },
  door:       { x: 140, y: 306, r: 34, label: "the cottage door changed colour" },
  sail:       { x: 272, y: 300, r: 48, label: "the sail changed colour" },
  flag:       { x: 472, y: 112, r: 38, label: "the lighthouse flag vanished" },
  stripe:     { x: 468, y: 214, r: 42, label: "a lighthouse stripe turned teal" },
  lamp:       { x: 468, y: 148, r: 36, label: "the lighthouse lamp went out" },
  umbrella:   { x: 128, y: 376, r: 52, label: "the beach umbrella changed colour" },
  bucket:     { x: 212, y: 410, r: 36, label: "the bucket lost its stripe" },
  starfish:   { x: 332, y: 414, r: 34, label: "the starfish turned purple" },
  crab:       { x: 438, y: 406, r: 44, label: "the crab lost a claw" },
  coconuts:   { x: 44,  y: 300, r: 42, label: "a coconut dropped from the palm" },
  flowers:    { x: 512, y: 420, r: 40, label: "the flowers changed colour" },
  foam:       { x: 372, y: 356, r: 44, label: "a foam curl flattened out" },
};

// Palettes repaint the same cove at three times of day, so each postcard
// feels like a new picture while the hunt stays fair.
export const LEVELS = [
  {
    id: "sunny-cove",
    name: "1 · Sunny Cove",
    title: "Sunny Cove, posted at noon",
    seconds: 150,
    palette: {
      skyTop: "#7ec8e3", skyBottom: "#dff3f7", sea: "#2e9db8", seaDeep: "#1f7f99",
      sand: "#f6ddab", sandShade: "#ecc98d", hill: "#8fce7a", hillFar: "#b5e0a0",
      sun: "#ffd94d", sunCore: "#ffb63d", night: false,
    },
    diffs: ["sunRays", "birds", "window", "sail", "flag", "umbrella", "crab"],
  },
  {
    id: "harbor-dusk",
    name: "2 · Harbor Dusk",
    title: "Harbor Dusk, posted at sunset",
    seconds: 150,
    palette: {
      skyTop: "#7a5fa8", skyBottom: "#ffb37a", sea: "#4a6fa5", seaDeep: "#37598c",
      sand: "#eecfa0", sandShade: "#dfba82", hill: "#5f9e6e", hillFar: "#84b98a",
      sun: "#ff9e57", sunCore: "#ff7e47", night: false,
    },
    diffs: ["cloudPuff", "kiteBows", "smoke", "door", "stripe", "bucket", "starfish", "foam"],
  },
  {
    id: "moonlit-bay",
    name: "3 · Moonlit Bay",
    title: "Moonlit Bay, posted at midnight",
    seconds: 180,
    palette: {
      skyTop: "#1d2b53", skyBottom: "#3d5a80", sea: "#274b73", seaDeep: "#1b3a5c",
      sand: "#d9c9a3", sandShade: "#c4b088", hill: "#3c6e57", hillFar: "#527f68",
      sun: "#f4f1de", sunCore: "#e8e3c8", night: true,
    },
    diffs: ["sunRays", "cloudPuff", "birds", "lamp", "window", "sail", "coconuts", "flowers", "crab"],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
