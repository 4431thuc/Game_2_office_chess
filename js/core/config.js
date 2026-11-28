/* ---------- core: board geometry, helpers, language, settings ---------- */
const CELL = 72,
  COLS = 7,
  ROWS = 8,
  BW = COLS * CELL,
  BH = ROWS * CELL,
  GAP = 14,
  SLOT = BW / 10,
  BENCHY = BH + GAP,
  CH = BENCHY + SLOT + 6;
let PX = 56,
  PT = 60,
  TW = BW + PX * 2,
  TH = CH + PT;
const $ = s => document.querySelector(s);
let LANG = 'vi';
try {
  LANG = localStorage.getItem('ccs-lang') === 'en' ? 'en' : 'vi';
} catch (e) {}
const L = (vi, en) => (LANG === 'en' ? en : vi);
const SET = { dmg: true };
try {
  Object.assign(SET, JSON.parse(localStorage.getItem('ccs-set') || '{}'));
} catch (e) {}
const LOC = () => (LANG === 'en' ? 'en-US' : 'vi-VN');
const rnd = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
