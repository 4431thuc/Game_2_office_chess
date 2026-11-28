/* ---------- render ---------- */
const cv = $('#cv'),
  ctx = cv.getContext('2d');
cv.width = TW * DPR;
cv.height = TH * DPR;
const dec = document.createElement('canvas');
const bg = document.createElement('canvas');
function paintBG(cnv, k, dpr) {
  const T = THEMES[k] || THEMES.go;
  cnv.width = BW * dpr;
  cnv.height = CH * dpr;
  const b = cnv.getContext('2d');
  b.setTransform(dpr, 0, 0, dpr, 0, 0);
  const Rn = seeded(11);
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const e = y < 4,
        alt = (x + y) % 2,
        X = x * CELL,
        Y = y * CELL;
      b.fillStyle = (e ? T.e : T.m)[alt];
      b.fillRect(X, Y, CELL, CELL);
      b.strokeStyle = T.deco === 'grid' ? 'rgba(56,224,255,.22)' : 'rgba(60,40,20,.10)';
      b.lineWidth = 1;
      b.strokeRect(X + 0.5, Y + 0.5, CELL - 1, CELL - 1);
      if (T.deco === 'plank') {
        b.fillStyle = 'rgba(60,40,20,.06)';
        for (let q = 0; q < 4; q++) b.fillRect(X + 8 + q * 16, Y + 6, 1, CELL - 12);
      }
      if (T.deco === 'crack' && Rn() < 0.35) {
        b.strokeStyle = 'rgba(40,40,40,.35)';
        b.lineWidth = 1.5;
        b.beginPath();
        let px = X + 10 + Rn() * 50,
          py = Y + 10 + Rn() * 50;
        b.moveTo(px, py);
        for (let q = 0; q < 4; q++) {
          px += (Rn() - 0.5) * 24;
          py += (Rn() - 0.3) * 18;
          b.lineTo(px, py);
        }
        b.stroke();
      }
      if (T.deco === 'cross' && (x + y) % 3 === 0) {
        b.fillStyle = 'rgba(18,165,165,.22)';
        b.fillRect(X + CELL / 2 - 3, Y + CELL / 2 - 10, 6, 20);
        b.fillRect(X + CELL / 2 - 10, Y + CELL / 2 - 3, 20, 6);
      }
      if (T.deco === 'grid') {
        b.fillStyle = 'rgba(56,224,255,.5)';
        [
          [6, 6],
          [CELL - 6, 6],
          [6, CELL - 6],
          [CELL - 6, CELL - 6],
        ].forEach(([a, c]) => b.fillRect(X + a - 1, Y + c - 1, 2, 2));
        if (Rn() < 0.25) {
          b.fillStyle = 'rgba(123,92,240,.25)';
          b.fillRect(X + 12, Y + CELL / 2 - 2, CELL - 24, 4);
        }
      }
      if (T.deco === 'glass') {
        b.fillStyle = 'rgba(255,255,255,.35)';
        b.beginPath();
        b.moveTo(X + 10, Y + CELL);
        b.lineTo(X + 22, Y + CELL);
        b.lineTo(X + CELL - 8, Y + 10);
        b.lineTo(X + CELL - 20, Y + 10);
        b.closePath();
        b.fill();
      }
      if (T.deco === 'flower' && Rn() < 0.3) {
        b.fillStyle = 'rgba(255,214,77,.35)';
        b.font = '16px sans-serif';
        b.textAlign = 'center';
        b.fillText('✿', X + CELL / 2, Y + CELL / 2 + 6);
      }
    }
  if (T.deco === 'chalk') {
    b.strokeStyle = 'rgba(255,255,255,.45)';
    b.lineWidth = 3;
    b.strokeRect(8, 8, BW - 16, BH - 16);
    b.beginPath();
    b.arc(BW / 2, BH / 2, 54, 0, 7);
    b.stroke();
    b.strokeRect(BW / 2 - 90, 8, 180, 60);
    b.strokeRect(BW / 2 - 90, BH - 68, 180, 60);
  }
  for (let x = 0; x < BW; x += 16) {
    b.fillStyle = T.tape[(x / 16) % 2];
    b.beginPath();
    b.moveTo(x, BH / 2 - 4);
    b.lineTo(x + 16, BH / 2 - 4);
    b.lineTo(x + 8, BH / 2 + 4);
    b.lineTo(x - 8, BH / 2 + 4);
    b.closePath();
    b.fill();
  }
  b.fillStyle = T.bench[0];
  b.fillRect(0, BH, BW, CH - BH);
  b.fillStyle = T.bench[1];
  b.fillRect(0, BENCHY - 4, BW, SLOT + 10);
  for (let i = 0; i < 10; i++) {
    const x = i * SLOT;
    b.fillStyle = '#3b3b44';
    b.beginPath();
    b.roundRect(x + 7, BENCHY + 6, SLOT - 14, 12, 4);
    b.fill();
    b.fillStyle = '#4a4a55';
    b.beginPath();
    b.roundRect(x + 5, BENCHY + SLOT - 22, SLOT - 10, 12, 4);
    b.fill();
    b.fillStyle = '#2a2a30';
    b.fillRect(x + SLOT / 2 - 2, BENCHY + SLOT - 10, 4, 10);
  }
}

const DECO = {
  go: {
    gr: ['#7a5a32', '#86653a'],
    pat: 'plank',
    big: ['🛋️', '🗄️', '🖨️'],
    sm: ['🪴', '☕', '📚', '🕰️', '💼', '🗑️', '📎', '🪑', '🖊️'],
  },
  ct: {
    gr: ['#8f7550', '#9b805a'],
    pat: 'gravel',
    big: ['MIX', '🏗️', '🚜'],
    sm: ['🧱', '🚧', 'REBAR', '🪨', '🔩', '🦺', '⛏️', '🏪', '🪣', '🛢️', 'BRICK'],
  },
  bv: {
    gr: ['#bcd9d6', '#c9e2df'],
    pat: 'tile',
    big: ['🚑', '🏥', '🛏️'],
    sm: ['💊', '🩺', '♿', '🩹', '💉', '🧴', '🪴', '🧪', '🌡️'],
  },
  nh: {
    gr: ['#3a2a22', '#4a362b'],
    pat: 'check',
    big: ['🛵', '🍳', '🍲'],
    sm: ['🍜', '🥘', '🍷', '🛎️', '🧺', '🍅', '🧅', '🥢', '🔥', '🍽️'],
  },
  sv: {
    gr: ['#090d1e', '#0e1430'],
    pat: 'cable',
    big: ['🗄️', '🖥️', '📡'],
    sm: ['💾', '🔌', '⌨️', '🖱️', '🤖', '💽', '🔋', '🛰️', '📶'],
  },
  tr: {
    gr: ['#2c6339', '#33703f'],
    pat: 'grass',
    big: ['🏫', '🚌', '🌳'],
    sm: ['⚽', '🏀', '🎒', '📚', '🔔', '🏐', '✏️', '🌼', '🌳'],
  },
  kinh: {
    gr: ['#8399ab', '#91a6b7'],
    pat: 'pave',
    big: ['🏢', '🚕', '🌇'],
    sm: ['🪴', '💼', '📊', '☕', '🖨️', '🛗', '📈', '🚲', '🌳'],
  },
  tet: {
    gr: ['#6e0a17', '#7c0c1b'],
    pat: 'gold',
    big: ['🏮', '🌸', '🐉'],
    sm: ['🧧', '🎆', '🍊', '🎋', '🍬', '🎁', '🪭', '🌼', '🏮'],
  },
};
function mixer(b, x, y, s) {
  b.save();
  b.translate(x, y);
  b.scale(s / 70, s / 70);
  b.lineWidth = 2;
  b.strokeStyle = '#1b1a17';
  b.fillStyle = '#6b6b6b';
  b.fillRect(-34, 10, 68, 7);
  b.strokeRect(-34, 10, 68, 7);
  b.fillStyle = '#e8452c';
  b.beginPath();
  b.roundRect(-36, -10, 22, 22, 4);
  b.fill();
  b.stroke();
  b.fillStyle = '#bfe6ff';
  b.fillRect(-32, -6, 11, 9);
  b.strokeRect(-32, -6, 11, 9);
  b.save();
  b.translate(10, -4);
  b.rotate(-0.22);
  b.fillStyle = '#f2f2ee';
  b.beginPath();
  b.ellipse(0, 0, 24, 15, 0, 0, 7);
  b.fill();
  b.stroke();
  b.save();
  b.beginPath();
  b.ellipse(0, 0, 24, 15, 0, 0, 7);
  b.clip();
  b.strokeStyle = '#ff7a1a';
  b.lineWidth = 5;
  for (let i = -3; i <= 3; i++) {
    b.beginPath();
    b.moveTo(i * 9 - 5, -16);
    b.lineTo(i * 9 + 5, 16);
    b.stroke();
  }
  b.restore();
  b.lineWidth = 2;
  b.strokeStyle = '#1b1a17';
  b.beginPath();
  b.ellipse(0, 0, 24, 15, 0, 0, 7);
  b.stroke();
  b.restore();
  [
    [-25, 20],
    [8, 20],
    [26, 20],
  ].forEach(([a, c]) => {
    b.fillStyle = '#222';
    b.beginPath();
    b.arc(a, c, 7, 0, 7);
    b.fill();
    b.fillStyle = '#aaa';
    b.beginPath();
    b.arc(a, c, 2.5, 0, 7);
    b.fill();
  });
  b.restore();
}
function rebar(b, x, y, s) {
  b.save();
  b.translate(x, y);
  const k = s / 40;
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 4 - r; i++) {
      const cx = (-15 + r * 5 + i * 10) * k,
        cy = (8 - r * 7) * k;
      b.fillStyle = '#6d6f73';
      b.strokeStyle = '#2b2c2e';
      b.lineWidth = 1;
      b.beginPath();
      b.arc(cx, cy, 4 * k, 0, 7);
      b.fill();
      b.stroke();
      b.fillStyle = '#9a9ca0';
      b.beginPath();
      b.arc(cx - 1 * k, cy - 1 * k, 1.6 * k, 0, 7);
      b.fill();
    }
  b.strokeStyle = '#7a4a2a';
  b.lineWidth = 3 * k;
  for (let i = 0; i < 3; i++) {
    b.beginPath();
    b.moveTo(-22 * k, (-12 + i * 4) * k);
    b.lineTo(22 * k, (-16 + i * 4) * k);
    b.stroke();
  }
  b.strokeStyle = '#d7262e';
  b.lineWidth = 2;
  b.beginPath();
  b.moveTo(-8 * k, -18 * k);
  b.lineTo(-8 * k, 13 * k);
  b.moveTo(8 * k, -20 * k);
  b.lineTo(8 * k, 13 * k);
  b.stroke();
  b.restore();
}
function bricks(b, x, y, s) {
  b.save();
  b.translate(x, y);
  const k = s / 40;
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 4 - r; i++) {
      const X = (-20 + r * 5 + i * 10) * k,
        Y = (10 - r * 7) * k;
      b.fillStyle = (i + r) % 2 ? '#c8553d' : '#b5452f';
      b.strokeStyle = '#5a2214';
      b.lineWidth = 1.2;
      b.fillRect(X, Y, 9.5 * k, 6.5 * k);
      b.strokeRect(X, Y, 9.5 * k, 6.5 * k);
    }
  b.restore();
}
function paintDeco(k) {
  const D = DECO[k] || DECO.go,
    T = THEMES[k] || THEMES.go;
  dec.width = TW * DPR;
  dec.height = TH * DPR;
  const b = dec.getContext('2d');
  b.setTransform(DPR, 0, 0, DPR, 0, 0);
  const Rn = seeded(7);
  b.fillStyle = D.gr[0];
  b.fillRect(0, 0, TW, TH);
  const P2 = D.pat;
  if (P2 === 'plank') {
    b.fillStyle = D.gr[1];
    for (let y = 0; y < TH; y += 18) b.fillRect(0, y, TW, 9);
    b.fillStyle = 'rgba(0,0,0,.12)';
    for (let y = 0; y < TH; y += 18) for (let x = ((y / 18) % 2) * 40; x < TW; x += 80) b.fillRect(x, y, 2, 18);
  }
  if (P2 === 'gravel') {
    for (let i = 0; i < 900; i++) {
      b.fillStyle = Rn() < 0.5 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.12)';
      b.beginPath();
      b.arc(Rn() * TW, Rn() * TH, 0.8 + Rn() * 2, 0, 7);
      b.fill();
    }
    b.strokeStyle = 'rgba(60,40,20,.25)';
    b.lineWidth = 6;
    for (let y = 20; y < TH; y += 46) {
      b.beginPath();
      b.moveTo(0, y);
      for (let x = 0; x <= TW; x += 30) b.lineTo(x, y + (Rn() - 0.5) * 6);
      b.stroke();
    }
  }
  if (P2 === 'tile' || P2 === 'check' || P2 === 'pave') {
    const z = P2 === 'pave' ? 26 : 22;
    for (let y = 0; y < TH; y += z)
      for (let x = 0; x < TW; x += z) {
        if (((x + y) / z) % 2) {
          b.fillStyle = D.gr[1];
          b.fillRect(x, y, z, z);
        }
        b.strokeStyle = 'rgba(0,0,0,.08)';
        b.strokeRect(x + 0.5, y + 0.5, z, z);
      }
  }
  if (P2 === 'cable') {
    b.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      b.strokeStyle = ['rgba(56,224,255,.35)', 'rgba(123,92,240,.35)', 'rgba(70,255,122,.25)'][i % 3];
      b.beginPath();
      let x = Rn() * TW,
        y = 0;
      b.moveTo(x, y);
      while (y < TH) {
        y += 20 + Rn() * 40;
        x += (Rn() - 0.5) * 60;
        b.lineTo(x, y);
      }
      b.stroke();
    }
    b.globalAlpha = 0.4;
    for (let i = 0; i < 80; i++) {
      b.fillStyle = Rn() < 0.5 ? '#38e0ff' : '#46ff7a';
      b.fillRect(Rn() * TW, Rn() * TH, 2, 2);
    }
    b.globalAlpha = 1;
  }
  if (P2 === 'grass') {
    for (let x = 0; x < TW; x += 34) {
      b.fillStyle = (x / 34) % 2 ? D.gr[1] : D.gr[0];
      b.fillRect(x, 0, 34, TH);
    }
    b.strokeStyle = 'rgba(255,255,255,.14)';
    b.lineWidth = 1.5;
    for (let i = 0; i < 300; i++) {
      const x = Rn() * TW,
        y = Rn() * TH;
      b.beginPath();
      b.moveTo(x, y);
      b.lineTo(x + 1, y - 5);
      b.stroke();
    }
  }
  if (P2 === 'gold') {
    for (let i = 0; i < 260; i++) {
      b.fillStyle = `rgba(255,214,77,${0.15 + Rn() * 0.3})`;
      b.beginPath();
      b.arc(Rn() * TW, Rn() * TH, 1 + Rn() * 2, 0, 7);
      b.fill();
    }
  }
  b.fillStyle = 'rgba(0,0,0,.3)';
  b.fillRect(PX - 9, PT - 9, BW + 18, CH + 9);
  b.fillStyle = T.bench[1];
  b.fillRect(PX - 5, PT - 5, BW + 10, CH + 5);
  const sz = Math.min(44, PX * 0.72),
    bz = Math.min(60, PT * 0.9);
  const put = (g, x, y, z, rot) => {
    b.save();
    b.translate(x, y);
    b.rotate(rot || 0);
    b.fillStyle = 'rgba(0,0,0,.25)';
    b.beginPath();
    b.ellipse(0, z * 0.42, z * 0.42, z * 0.11, 0, 0, 7);
    b.fill();
    if (g === 'MIX') mixer(b, 0, -z * 0.02, z * 1.2);
    else if (g === 'REBAR') rebar(b, 0, 0, z);
    else if (g === 'BRICK') bricks(b, 0, 0, z);
    else {
      b.fillStyle = '#000';
      b.font = `${Math.round(z)}px ${EMO}`;
      b.textAlign = 'center';
      b.textBaseline = 'middle';
      b.fillText(g, 0, 0);
    }
    b.restore();
  };
  const nTop = Math.max(5, Math.floor(TW / (bz * 1.2))),
    bigAt = new Set([1, Math.floor(nTop / 2), nTop - 2]);
  let bi = 0,
    si = 0;
  for (let i = 0; i < nTop; i++) {
    const x = ((i + 0.5) * TW) / nTop,
      big = bigAt.has(i);
    put(
      big ? D.big[bi++ % D.big.length] : D.sm[si++ % D.sm.length],
      x + (Rn() - 0.5) * 8,
      PT * 0.47 + (Rn() - 0.5) * 4,
      big ? bz : sz * 0.92,
      (Rn() - 0.5) * 0.15,
    );
  }
  const nS = Math.max(3, Math.floor((TH - PT) / (sz * 1.45)));
  for (const side of [0, 1])
    for (let i = 0; i < nS; i++) {
      const y = PT + ((i + 0.5) * (TH - PT)) / nS,
        x = side ? TW - PX / 2 : PX / 2;
      put(
        D.sm[(si++ * 3 + side) % D.sm.length],
        x + (Rn() - 0.5) * 6,
        y,
        sz * (0.85 + Rn() * 0.25),
        (Rn() - 0.5) * 0.25,
      );
    }
}

function drawBG() {
  paintBG(bg, P.equip.theme, DPR);
  paintDeco(P.equip.theme);
}
function setPad(px, pt) {
  if (px === PX && pt === PT) return;
  PX = px;
  PT = pt;
  TW = BW + PX * 2;
  TH = CH + PT;
  cv.width = TW * DPR;
  cv.height = TH * DPR;
  paintDeco(P.equip.theme);
}
drawBG();
let SHOPH = 250;
function fit() {
  {
    const nw = innerWidth <= 760;
    setPad(nw ? 30 : 56, nw ? 38 : 60);
  }
  const c = $('.center'),
    W = c.clientWidth,
    ban = $('.bhead').offsetHeight + 10,
    full = matchMedia('(min-width:1101px) and (min-height:620px)').matches;
  let cw;
  const sh = $('#shop');
  sh.style.maxHeight = '';
  document.body.classList.add('measuring');
  if (full) {
    const H = c.clientHeight - ban - 30,
      SW = 380 + 14;
    c.classList.add('side');
    const sideH = $('#shop').offsetHeight,
      side = Math.min(W - SW, (H * TW) / TH);
    c.classList.remove('side');
    const stackH = $('#shop').offsetHeight,
      stack = Math.min(W, ((H - stackH - 14) * TW) / TH);
    const useSide = sideH <= H + 16 && side > stack + 24;
    c.classList.toggle('side', useSide);
    cw = useSide ? side : stack;
    sh.style.maxHeight = Math.max(useSide ? H + 16 : H - (Math.max(260, cw) * TH) / TW - 14, stackH) + 'px';
  } else {
    c.classList.remove('side');
    const avail = innerWidth > 760 ? innerHeight - $('.top').offsetHeight - $('#shop').offsetHeight - ban - 40 : 9999;
    cw = Math.min(W, Math.max((avail * TW) / TH, 420));
  }
  document.body.classList.remove('measuring');
  cw = Math.max(260, Math.floor(cw));
  cv.style.width = cw + 'px';
  cv.style.height = (cw * TH) / TW + 'px';
  const gb = $('#goBtn');
  if (gb.classList.contains('spd')) {
    const q = cw / TW;
    gb.style.left = cv.offsetLeft + (PX + BW) * q - gb.offsetWidth - 8 + 'px';
    gb.style.top = cv.offsetTop + PT * q + 8 + 'px';
  } else {
    const q = cw / TW;
    gb.style.left = cv.offsetLeft + (PX + BW / 2) * q + 'px';
    gb.style.top = cv.offsetTop + (PT + BH / 2) * q + 'px';
  }
}
const SC = ['', '#c98a4b', '#cfd8e3', '#ffd21f'];
let NOW = 0,
  hoverD = null,
  hoverT = null,
  PGOLD = null;
function mark(shape, x, y, s, c, t, k) {
  const mi = medalI(k, t),
    path = () => {
      ctx.beginPath();
      if (shape === 'sq') ctx.rect(x - s / 2, y - s / 2, s, s);
      else {
        ctx.moveTo(x, y - s * 0.62);
        ctx.lineTo(x + s * 0.62, y + s * 0.45);
        ctx.lineTo(x - s * 0.62, y + s * 0.45);
        ctx.closePath();
      }
    };
  ctx.save();
  if (mi < 0) {
    ctx.globalAlpha *= 0.75;
    path();
    ctx.fillStyle = '#9a9488';
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    return;
  }
  const m = MEDAL[mi],
    p = 0.5 + 0.5 * Math.sin(NOW * 5 + x * 0.05);
  ctx.shadowColor = m;
  ctx.shadowBlur = (6 + mi * 4) * (0.6 + p * 0.8);
  path();
  ctx.strokeStyle = m;
  ctx.lineWidth = 4 + mi;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.shadowBlur = 0;
  path();
  ctx.fillStyle = c;
  ctx.fill();
  ctx.strokeStyle = '#1b1a17';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.save();
  path();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  const sx = x - s + ((NOW * (1 + mi) * 0.9 + x * 0.01) % 1.6) * s * 1.6;
  ctx.beginPath();
  ctx.moveTo(sx, y - s);
  ctx.lineTo(sx + 3, y - s);
  ctx.lineTo(sx - s * 0.6 + 3, y + s);
  ctx.lineTo(sx - s * 0.6, y + s);
  ctx.fill();
  ctx.restore();
  if (mi === 2) {
    ctx.fillStyle = '#fff6b8';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 2; i++) {
      const a = NOW * 4 + i * Math.PI;
      ctx.fillText('✦', x + Math.cos(a) * s * 0.95, y + Math.sin(a) * s * 0.7);
    }
  }
  ctx.restore();
}
function drawUnit(d, star, px, py, o) {
  const boss = d.r === 'sep',
    sz = CELL * (boss ? 1.08 : 0.98) * (o.s || 1) * ([1, 0.9, 0.95, 1][star] || 1),
    fy = py + sz * 0.27;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  if (star > 1) {
    ctx.fillStyle = star === 3 ? 'rgba(255,210,31,.55)' : 'rgba(230,236,244,.55)';
    ctx.beginPath();
    ctx.ellipse(px, fy, sz * 0.4, sz * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (d.g) {
    if ((o.tg ?? -1) >= 0) {
      ctx.shadowColor = TR[d.g].c;
      ctx.shadowBlur = 10;
    }
    ctx.strokeStyle = TR[d.g].c;
    ctx.lineWidth = (o.tg ?? -1) >= 0 ? 4.5 : 3;
    ctx.beginPath();
    ctx.ellipse(px, fy, sz * 0.36, sz * 0.115, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.strokeStyle = TR[d.r].c;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(px, fy, sz * 0.27, sz * 0.08, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (o.sel) {
    ctx.strokeStyle = '#1f4fd1';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(px, fy, sz * 0.44, sz * 0.15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (o.taunt > 0) {
    const k = (NOW * 3) % 1;
    ctx.strokeStyle = `rgba(255,59,48,${1 - k})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, fy, sz * (0.35 + k * 0.3), sz * (0.11 + k * 0.1), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  let ox = 0,
    oy = 0;
  if (o.lunge) {
    const L = Math.hypot(o.ldx, o.ldy) || 1;
    ox = (o.ldx / L) * 12 * o.lunge;
    oy = (o.ldy / L) * 12 * o.lunge;
  }
  const bob = o.cast ? -4 - Math.sin(NOW * 20) * 1.5 : o.hp != null && !o.stun ? Math.sin(NOW * 6 + px * 0.1) * 1.2 : 0;
  const SPRI = sprite(d, o.side === 1 ? '' : skinOf(d));
  ctx.drawImage(SPRI, px - sz * 0.575 + ox, py - sz * 0.66 + oy + bob, sz * 1.15, sz * 1.15);
  if (o.items && o.items.length) {
    const s1 = o.s || 1;
    o.items.forEach((id, i) => {
      const ix = px - sz * 0.44,
        iy = py - sz * 0.42 + i * 13 * s1;
      ctx.fillStyle = 'rgba(27,23,18,.85)';
      ctx.beginPath();
      ctx.arc(ix, iy, 7 * s1, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#ffd84d';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.font = `${Math.round(9 * s1)}px ${EMO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ITEMS[id] ? ITEMS[id].i : '', ix, iy + 0.5);
    });
  }
  if (o.flash) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.4;
    ctx.drawImage(SPRI, px - sz * 0.575 + ox, py - sz * 0.66 + oy, sz * 1.15, sz * 1.15);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
  if (o.sh > 0) {
    ctx.fillStyle = 'rgba(168,212,255,.16)';
    ctx.strokeStyle = 'rgba(168,212,255,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + NOW * 0.6,
        r = sz * 0.48;
      ctx.lineTo(px + Math.cos(a) * r, py - sz * 0.18 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (o.buff) {
    ctx.fillStyle = '#ffb020';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 2; i++) {
      const k = (NOW * 1.4 + i * 0.5) % 1;
      ctx.globalAlpha = 1 - k;
      ctx.fillText('▲', px + (i ? 18 : -18), py + 4 - k * 26);
    }
    ctx.globalAlpha = 1;
  }
  const ty = py + sz * 0.36;
  ctx.font = 'bold 12px "Be Vietnam Pro",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1b1a17';
  const st = '★'.repeat(star);
  ctx.strokeText(st, px, ty);
  ctx.fillStyle = SC[star];
  ctx.fillText(st, px, ty);
  const off = (star * 6 + 15) * (o.s || 1),
    ps = 1 + 0.75 * (0.5 + 0.5 * Math.sin(NOW * 9)),
    hg = o.hv && d.g && ((hoverD && d.g === hoverD.g) || hoverT === d.g),
    hr = o.hv && ((hoverD && d.r === hoverD.r) || hoverT === d.r);
  if (hoverD && o.hv && d.id === hoverD.id) {
    ctx.strokeStyle = '#ffd21f';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -NOW * 30;
    ctx.beginPath();
    ctx.ellipse(px, fy, sz * (0.46 + 0.04 * Math.sin(NOW * 9)), sz * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (hg) {
    ctx.fillStyle = TR[d.g].c;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(px - off, ty, 9 * ps, 0, 7);
    ctx.fill();
    ctx.globalAlpha = o.alpha ?? 1;
  }
  if (hr) {
    ctx.fillStyle = TR[d.r].c;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(px + off, ty, 9 * ps, 0, 7);
    ctx.fill();
    ctx.globalAlpha = o.alpha ?? 1;
  }
  const tg = o.tg ?? -1,
    tr = o.tr ?? -1;
  if (o.hp == null) {
    if (d.g) mark('sq', px - off, ty, (tg >= 0 ? 11 : 8) * (o.s || 1) * (hg ? ps : 1), TR[d.g].c, tg, d.g);
    mark('tri', px + off, ty, (tr >= 0 ? 12.5 : 9.5) * (o.s || 1) * (hr ? ps : 1), TR[d.r].c, tr, d.r);
  }
  if (o.hp != null) {
    const w = 46,
      x = px - w / 2,
      y = py - sz * 0.6;
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(x - 1, y - 1, w + 2, o.mana != null ? 11 : 8);
    ctx.fillStyle = o.side ? '#e03131' : '#2f6bff';
    ctx.fillRect(x, y, (w * o.hp) / o.max, 6);
    if (o.sh > 0) {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillRect(x + w * Math.min(1, o.hp / o.max), y, Math.min(w * (1 - o.hp / o.max) + 2, (w * o.sh) / o.max), 6);
    }
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    for (let k = 1; k < o.max / 250; k++) ctx.fillRect(x + (w * k * 250) / o.max, y, 1, 6);
    if (o.mana != null) {
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.fillRect(x, y + 7, w, 3.5);
      const full = o.mana >= 1;
      ctx.fillStyle = full ? (Math.floor(NOW * 8) % 2 ? '#ffffff' : '#7fe8ff') : '#2bb6f0';
      ctx.fillRect(x, y + 7, w * Math.min(1, o.mana), 3.5);
      for (let k = 1; k < 4; k++) {
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(x + (w * k) / 4, y + 7, 1, 3.5);
      }
    }
    if (o.cast) {
      const cw = 56,
        cx0 = px - cw / 2,
        cy0 = y - 12;
      ctx.fillStyle = 'rgba(0,0,0,.65)';
      ctx.beginPath();
      ctx.roundRect(cx0 - 2, cy0 - 2, cw + 4, 9, 4);
      ctx.fill();
      const g = ctx.createLinearGradient(cx0, 0, cx0 + cw, 0);
      g.addColorStop(0, '#ffd84d');
      g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(cx0, cy0, cw * Math.min(1, o.cast.p), 5, 2);
      ctx.fill();
      ctx.strokeStyle = o.cast.c;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -NOW * 80;
      ctx.beginPath();
      ctx.ellipse(px, fy, sz * 0.46, sz * 0.15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (o.stun > 0) {
      for (let i = 0; i < 3; i++) {
        const a = NOW * 5 + i * 2.1;
        ctx.fillStyle = '#ffd84d';
        ctx.strokeText('✦', px + Math.cos(a) * 16, y - 6 + Math.sin(a) * 4);
        ctx.fillText('✦', px + Math.cos(a) * 16, y - 6 + Math.sin(a) * 4);
      }
    }
  }
  ctx.restore();
}
function seeded(s) {
  return () => {
    s = (s * 16807 + 7) % 2147483647;
    return s / 2147483647;
  };
}
function glyphAt(g, x, y, sz, rot) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (g === 'sack') {
    ctx.fillStyle = '#bdbdbd';
    ctx.strokeStyle = '#6d6d6d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-sz * 0.5, -sz * 0.38, sz, sz * 0.76, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6d6d6d';
    ctx.font = `900 ${sz * 0.36}px "Be Vietnam Pro",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('XM', 0, 1);
  } else {
    ctx.font = `${Math.round(sz)}px ${EMO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(g, 0, 0);
  }
  ctx.restore();
}
function drawFx(e, k) {
  ctx.save();
  const fade = k > 0.75 ? (1 - k) / 0.25 : 1;
  switch (e.k) {
    case 'txt': {
      ctx.globalAlpha = 1 - k * k;
      const sc = e.huge ? (k < 0.12 ? 1.6 - 5 * k : 1) : 1;
      ctx.font = `${e.big || e.huge ? 900 : 700} ${Math.round((e.huge ? 22 : e.big ? 15 : 13) * sc)}px "Be Vietnam Pro",sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#1b1a17';
      const y = e.y - k * 28;
      ctx.strokeText(e.s, e.x, y);
      ctx.fillStyle = e.c;
      ctx.fillText(e.s, e.x, y);
      break;
    }
    case 'castname': {
      if (!e.f.alive) break;
      const y = e.f.py - CELL * 0.6 - 26 - (k > 0.75 ? (k - 0.75) * 40 : 0);
      ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : Math.min(1, k * 8);
      ctx.font = '900 13px "Be Vietnam Pro",sans-serif';
      const w = ctx.measureText(e.s).width + 16;
      ctx.fillStyle = 'rgba(27,23,18,.88)';
      ctx.beginPath();
      ctx.roundRect(e.f.px - w / 2, y - 10, w, 20, 10);
      ctx.fill();
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffd84d';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.s, e.f.px, y + 1);
      break;
    }
    case 'ring':
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * (0.4 + k * 0.6), 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'charge': {
      if (!e.f.alive) break;
      ctx.globalAlpha = (1 - k) * 0.8;
      const g = ctx.createRadialGradient(e.f.px, e.f.py - 20, 4, e.f.px, e.f.py - 20, 46);
      g.addColorStop(0, 'rgba(255,255,255,.9)');
      g.addColorStop(0.4, e.c);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.f.px, e.f.py - 20, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          r = 50 * (1 - k);
        ctx.beginPath();
        ctx.moveTo(e.f.px + Math.cos(a) * r, e.f.py - 20 + Math.sin(a) * r);
        ctx.lineTo(e.f.px + Math.cos(a) * (r + 10), e.f.py - 20 + Math.sin(a) * (r + 10));
        ctx.stroke();
      }
      break;
    }
    case 'dash':
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = e.c || '#fff';
      ctx.lineWidth = 6;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x1, e.y1);
      ctx.lineTo(e.x2, e.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (e.ghost) {
        for (let i = 1; i <= 3; i++) {
          ctx.globalAlpha = ((1 - k) * 0.3 * i) / 3;
          const q = i / 4;
          ctx.drawImage(
            sprite(e.ghost, ''),
            e.x1 + (e.x2 - e.x1) * q - CELL * 0.56,
            e.y1 + (e.y2 - e.y1) * q - CELL * 0.64,
            CELL * 1.12,
            CELL * 1.12,
          );
        }
      }
      break;
    case 'slash': {
      const r = 26,
        a0 = e.a - 1.5 + k * 0.6,
        a1 = e.a + 0.3 + k * 1.2,
        ox = e.x - Math.cos(e.a) * 8,
        oy = e.y - Math.sin(e.a) * 8;
      ctx.globalAlpha = 1 - k;
      ctx.lineCap = 'round';
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 11 * (1 - k) + 2;
      ctx.beginPath();
      ctx.arc(ox, oy, r, a0, a1);
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(ox, oy, r, a0, a1);
      ctx.stroke();
      break;
    }
    case 'xslash': {
      const s = (e.big ? 20 : 15) + (e.big || 0) * 6,
        g = Math.min(1, k * 3);
      ctx.globalAlpha = 1 - k;
      ctx.lineCap = 'round';
      [
        [1, 1],
        [1, -1],
      ].forEach(([a, b], i) => {
        const q = Math.min(1, Math.max(0, g * 2 - i));
        ctx.strokeStyle = e.c;
        ctx.lineWidth = 8 * (1 - k) + 2;
        ctx.beginPath();
        ctx.moveTo(e.x - s * a, e.y - s * b);
        ctx.lineTo(e.x - s * a + 2 * s * a * q, e.y - s * b + 2 * s * b * q);
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      break;
    }
    case 'punch': {
      const r0 = 6,
        r1 = (e.big ? 32 : 24) * (0.5 + k);
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(e.x, e.y, (e.big ? 15 : 11) * (1 - k), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.3;
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(a) * (r0 + k * 10), e.y + Math.sin(a) * (r0 + k * 10));
        ctx.lineTo(e.x + Math.cos(a) * r1, e.y + Math.sin(a) * r1);
        ctx.stroke();
      }
      break;
    }
    case 'beam':
      ctx.globalAlpha = 1 - k;
      ctx.lineCap = 'round';
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 14 * (1 - k) + 2;
      ctx.beginPath();
      ctx.moveTo(e.x1, e.y1);
      ctx.lineTo(e.x2, e.y2);
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.stroke();
      break;
    case 'wave': {
      const r = e.r * (0.25 + 0.75 * Math.min(1, k * 1.6)),
        gr = ctx.createRadialGradient(e.x, e.y, r * 0.2, e.x, e.y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(1, e.c);
      ctx.globalAlpha = (1 - k) * 0.6;
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, r, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }
    case 'icon': {
      const s = e.sz * (k < 0.18 ? (k / 0.18) * 1.35 : 1.35 - 0.35 * Math.min(1, (k - 0.18) * 4));
      ctx.globalAlpha = fade;
      glyphAt(e.s, e.x, e.y - k * 10, s);
      break;
    }
    case 'flash':
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = e.c;
      ctx.fillRect(0, 0, BW, BH);
      break;
    case 'dim':
      ctx.globalAlpha = (k < 0.15 ? k / 0.15 : 1) * fade;
      ctx.fillStyle = 'rgba(10,10,30,.38)';
      ctx.fillRect(0, 0, BW, BH);
      break;
    case 'siren':
      ctx.globalAlpha = 0.2 * fade;
      ctx.fillStyle = Math.floor(NOW * 8) % 2 ? '#ff2d2d' : '#2d6bff';
      ctx.fillRect(0, 0, BW, BH);
      break;
    case 'glitch': {
      ctx.globalAlpha = fade;
      const r = seeded(Math.floor(NOW * 20));
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = r() < 0.5 ? 'rgba(70,255,122,.35)' : 'rgba(255,50,120,.3)';
        ctx.fillRect(r() * BW, r() * BH, 40 + r() * 120, 3 + r() * 8);
      }
      break;
    }
    case 'bubble': {
      if (!e.f.alive) break;
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(e.f.px, e.f.py - 16, 24 + k * 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + k * 3;
        ctx.fillText('✦', e.f.px + Math.cos(a) * (26 + k * 12), e.f.py - 16 + Math.sin(a) * (26 + k * 12));
      }
      break;
    }
    case 'shout':
      ctx.strokeStyle = e.c;
      for (let i = 0; i < 3; i++) {
        const q = (k + i * 0.25) % 1;
        ctx.globalAlpha = (1 - q) * (1 - k * 0.5);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 10 + q * 50, -Math.PI * 0.9, -Math.PI * 0.1);
        ctx.stroke();
      }
      break;
    case 'part':
      ctx.globalAlpha = 1 - k;
      if (e.glyph === 'coin') {
        ctx.fillStyle = '#ffd21f';
        ctx.strokeStyle = '#8a5f00';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, e.sz, e.sz * Math.abs(Math.cos(NOW * 10 + e.vx)), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (e.emo) {
        ctx.globalAlpha = 1;
        glyphAt(e.glyph, e.x, e.y, e.sz);
      } else if (e.glyph) {
        ctx.font = `900 ${e.sz + 4}px "Be Vietnam Pro",sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#1b1a17';
        ctx.strokeText(e.glyph, e.x, e.y);
        ctx.fillStyle = e.c;
        ctx.fillText(e.glyph, e.x, e.y);
      } else {
        ctx.fillStyle = e.c;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz * (1 - k * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'arc': {
      const p = Math.min(1, k),
        x = e.x1 + (e.x2 - e.x1) * p,
        y = e.y1 + (e.y2 - e.y1) * p - e.h * 4 * p * (1 - p);
      for (let i = 1; i <= 3; i++) {
        const q = Math.max(0, p - i * 0.07);
        ctx.globalAlpha = 0.18 * (4 - i);
        glyphAt(
          e.glyph,
          e.x1 + (e.x2 - e.x1) * q,
          e.y1 + (e.y2 - e.y1) * q - e.h * 4 * q * (1 - q),
          e.sz * 0.8,
          e.spin * q,
        );
      }
      ctx.globalAlpha = 1;
      glyphAt(e.glyph, x, y, e.sz, e.spin * p);
      break;
    }
    case 'arcText': {
      const p = k,
        x = e.x1 + (e.x2 - e.x1) * p,
        y = e.y1 + (e.y2 - e.y1) * p - 40 * 4 * p * (1 - p);
      ctx.font = '900 15px "Be Vietnam Pro",sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1b1a17';
      ctx.strokeText(e.s, x, y);
      ctx.fillStyle = e.c;
      ctx.fillText(e.s, x, y);
      break;
    }
    case 'fall': {
      const q = Math.min(1, k / 0.55),
        y = e.y - e.from * (1 - q * q),
        sq = k > 0.55 ? 1 + 0.3 * Math.sin((k - 0.55) * 20) * (1 - k) : 1;
      ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + e.sz * 0.4, e.sz * 0.45 * q, e.sz * 0.12 * q, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(e.x, y);
      ctx.scale(sq, 2 - sq);
      glyphAt(e.glyph, 0, 0, e.sz);
      ctx.restore();
      break;
    }
    case 'stamp': {
      const s = k < 0.15 ? 2.4 - 1.4 * (k / 0.15) : 1;
      ctx.globalAlpha = fade;
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      ctx.scale(s, s);
      ctx.font = `900 ${e.sz}px "Be Vietnam Pro",sans-serif`;
      const w = ctx.measureText(e.s).width + 20,
        h = e.sz + 12;
      ctx.fillStyle = 'rgba(255,253,245,.92)';
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = e.c;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.s, 0, 1);
      break;
    }
    case 'wall': {
      if (!e.f.alive) break;
      const up = e.f.side ? 1 : -1,
        bx = e.f.px,
        by = e.f.py + (up < 0 ? -34 : 22),
        g = Math.min(1, k / 0.2);
      ctx.globalAlpha = fade;
      for (let r = 0; r < 3; r++) {
        if (g < (r + 1) / 3 - 0.2) continue;
        for (let c = 0; c < 4; c++) {
          const x = bx - 30 + c * 15 + (r % 2 ? 7 : 0) - 3,
            y = by - r * 9 * -up * 0;
          const yy = by + (up < 0 ? -r * 9 : r * 9);
          ctx.fillStyle = e.c;
          ctx.fillRect(x, yy, 14, 8);
          ctx.strokeStyle = '#e8d7c0';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x, yy, 14, 8);
        }
      }
      break;
    }
    case 'ibeam': {
      if (!e.f.alive) break;
      const x = e.f.px,
        y = e.f.py,
        c = e.c || '#7f8c99';
      ctx.globalAlpha = fade * (k < 0.15 ? k / 0.15 : 1);
      ctx.fillStyle = c;
      ctx.strokeStyle = '#2b2f33';
      ctx.lineWidth = 1.2;
      [
        [-30, -52, 6, 62],
        [24, -52, 6, 62],
        [-34, -56, 68, 7],
      ].forEach(([a, b, w, h]) => {
        ctx.fillRect(x + a, y + b, w, h);
        ctx.strokeRect(x + a, y + b, w, h);
      });
      ctx.fillStyle = '#ffd21f';
      [-27, 27].forEach(a => {
        ctx.beginPath();
        ctx.arc(x + a, y - 52, 2, 0, 7);
        ctx.fill();
      });
      break;
    }
    case 'hoops': {
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#b5651d';
      ctx.lineWidth = 5;
      ctx.setLineDash([6, 3]);
      for (let i = 0; i < 3; i++) {
        const r = e.r * (1 - Math.min(1, k * 1.6) * 0.75) + i * 8;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, r, r * 0.55, NOW * 2 + i, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      break;
    }
    case 'grid': {
      ctx.globalAlpha = fade * (k < 0.1 ? k / 0.1 : 1);
      const r = e.r;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, r, r * 0.75, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(56,224,255,.12)';
      ctx.fillRect(e.x - r, e.y - r, 2 * r, 2 * r);
      ctx.strokeStyle = 'rgba(56,224,255,.85)';
      ctx.lineWidth = 1.3;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(e.x + i * 14 - r, e.y - r * 0.5);
        ctx.lineTo(e.x + i * 14 + r, e.y + r * 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(e.x + i * 14 + r, e.y - r * 0.5);
        ctx.lineTo(e.x + i * 14 - r, e.y + r * 0.5);
        ctx.stroke();
      }
      const sy = e.y - r + 2 * r * ((k * 2) % 1);
      ctx.fillStyle = 'rgba(56,224,255,.5)';
      ctx.fillRect(e.x - r, sy, 2 * r, 3);
      ctx.restore();
      const R = seeded(Math.floor(e.seed * 1000) + 1);
      for (let i = 0; i < 5; i++) {
        const x = e.x + (R() - 0.5) * r * 1.4,
          y = e.y + (R() - 0.5) * r;
        if (Math.floor(NOW * 6 + i) % 2) {
          ctx.fillStyle = '#ff3b30';
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, 7);
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      break;
    }
    case 'splat': {
      ctx.globalAlpha = fade * 0.95;
      const R = seeded(Math.floor(e.seed * 1000) + 3),
        g = Math.min(1, k / 0.12);
      ctx.fillStyle = e.c;
      ctx.beginPath();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2,
          rr = e.r * g * (0.7 + R() * 0.45);
        ctx.lineTo(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr * 0.6);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,40,40,.6)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = R() * 7;
        let x = e.x,
          y = e.y;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let j = 0; j < 3; j++) {
          x += Math.cos(a + R() - 0.5) * e.r * 0.3 * g;
          y += Math.sin(a + R() - 0.5) * e.r * 0.18 * g;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case 'cross': {
      const s = e.sz * (k < 0.2 ? k / 0.2 : 1) * (1 + 0.08 * Math.sin(NOW * 12)),
        w = s * 0.36;
      ctx.globalAlpha = fade;
      ctx.fillStyle = e.c;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.rect(e.x - w / 2, e.y - s / 2, w, s);
      ctx.rect(e.x - s / 2, e.y - w / 2, s, w);
      ctx.stroke();
      ctx.fill();
      break;
    }
    case 'pillar': {
      ctx.globalAlpha = fade * (k < 0.15 ? k / 0.15 : 1);
      const g = ctx.createLinearGradient(0, 0, 0, e.y);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, e.c);
      ctx.fillStyle = g;
      ctx.fillRect(e.x - e.w / 2, Math.max(0, e.y - 260), e.w, Math.min(260, e.y));
      break;
    }
    case 'bubbles': {
      const n = e.n || 8,
        R = seeded(n * 7 + Math.floor(e.x));
      for (let i = 0; i < n; i++) {
        const ph = (k * 1.2 + R()) % 1;
        ctx.globalAlpha = (1 - ph) * fade;
        ctx.strokeStyle = e.c;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x + (R() - 0.5) * 50, e.y - ph * 50, 3 + R() * 7, 0, 7);
        ctx.stroke();
      }
      break;
    }
    case 'ecg': {
      const n = Math.floor(60 * Math.min(1, k * 1.5));
      ctx.globalAlpha = fade;
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.shadowColor = e.c;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const x = e.x - e.w / 2 + (e.w * i) / 60,
          ph = i % 15;
        const y = e.y + (ph === 6 ? -28 : ph === 7 ? 22 : ph === 8 ? -10 : 0);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      break;
    }
    case 'surg': {
      ctx.globalAlpha = fade;
      ctx.lineCap = 'round';
      const g = Math.min(1, k * 4);
      [
        [-1, -1, 1, 1],
        [1, -1, -1, 1],
        [-1.3, 0, 1.3, 0],
      ].forEach(([a, b, c, d], i) => {
        const q = Math.min(1, Math.max(0, g * 3 - i));
        if (!q) return;
        ctx.strokeStyle = '#ff3b30';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(e.x + a * 26, e.y + b * 26);
        ctx.lineTo(e.x + a * 26 + (c - a) * 26 * q, e.y + b * 26 + (d - b) * 26 * q);
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });
      break;
    }
    case 'orbit': {
      if (!e.f.alive) break;
      ctx.globalAlpha = fade;
      for (let i = 0; i < e.n; i++) {
        const a = NOW * 5 + (i * Math.PI * 2) / e.n;
        glyphAt(e.glyph, e.f.px + Math.cos(a) * e.r, e.f.py - 18 + Math.sin(a) * e.r * 0.45, e.sz);
      }
      break;
    }
    case 'swirl': {
      if (!e.f.alive) break;
      ctx.globalAlpha = fade * 0.8;
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = NOW * 9 + i * 2.1;
        ctx.beginPath();
        ctx.ellipse(e.f.px, e.f.py - 10, 34, 14, 0, a, a + 1.2);
        ctx.stroke();
      }
      break;
    }
    case 'cone': {
      ctx.globalAlpha = fade;
      ctx.strokeStyle = e.c;
      ctx.lineCap = 'round';
      const sp = e.wide ? 0.6 : 0.35;
      if (e.fill) {
        ctx.globalAlpha = fade * 0.35;
        ctx.fillStyle = e.c;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.arc(e.x, e.y, e.len, e.a - sp, e.a + sp);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = fade;
      }
      for (let i = 0; i < 4; i++) {
        const q = (k * 2 + i / 4) % 1,
          r = 12 + q * e.len;
        ctx.globalAlpha = fade * (1 - q);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r, e.a - sp, e.a + sp);
        ctx.stroke();
      }
      break;
    }
    case 'chart': {
      const g = Math.min(1, k * 2.5),
        pts = [
          [-30, 18],
          [-14, 4],
          [-4, 12],
          [14, -12],
          [30, -30],
        ];
      ctx.globalAlpha = fade;
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      const n = Math.max(1, Math.ceil(g * 4));
      for (let i = 0; i <= n; i++) ctx.lineTo(e.x + pts[i][0], e.y + pts[i][1]);
      ctx.stroke();
      if (g >= 1) {
        ctx.fillStyle = e.c;
        ctx.beginPath();
        ctx.moveTo(e.x + 38, e.y - 38);
        ctx.lineTo(e.x + 22, e.y - 34);
        ctx.lineTo(e.x + 34, e.y - 22);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'matrix': {
      ctx.globalAlpha = fade;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r, e.r * 0.8, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(0,30,10,.45)';
      ctx.fillRect(e.x - e.r, e.y - e.r, 2 * e.r, 2 * e.r);
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      const ch = '01{}<>/;アイウ#$';
      for (let c = 0; c < Math.ceil(e.r / 7); c++) {
        for (let j = 0; j < 6; j++) {
          const x = e.x - e.r + c * 14,
            y = e.y - e.r + ((NOW * 160 + c * 53 + j * 26) % (2 * e.r));
          ctx.fillStyle = j === 0 ? '#d8ffe0' : '#46ff7a';
          ctx.fillText(ch[(c * 7 + j * 3 + Math.floor(NOW * 10)) % ch.length], x, y);
        }
      }
      ctx.restore();
      break;
    }
    case 'track': {
      if (!e.f.alive) break;
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#c8553d';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(e.f.px, e.f.py + 6, 62, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -NOW * 60;
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'ruler': {
      const a = k < 0.3 ? -1.3 + 1.3 * (k / 0.3) * (k / 0.3) : 0,
        len = CELL * 2.6,
        px = e.x - len / 2,
        py = e.y - 10;
      ctx.globalAlpha = fade;
      ctx.translate(e.x, py);
      ctx.rotate(a);
      ctx.fillStyle = '#ffd77a';
      ctx.strokeStyle = '#7a5a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-len / 2, -9, len, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7a5a1e';
      for (let i = 0; i <= 20; i++) ctx.fillRect(-len / 2 + 4 + (i * (len - 8)) / 20, -9, 1.5, i % 5 ? 5 : 9);
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('30 cm', -12, 6);
      break;
    }
    case 'bolt': {
      ctx.globalAlpha = fade;
      const R = seeded(Math.floor(NOW * 30) + Math.floor(e.x2));
      const pts = [[e.x1, e.y1]];
      for (let i = 1; i < 8; i++) {
        const q = i / 8;
        pts.push([e.x1 + (e.x2 - e.x1) * q + (R() - 0.5) * 26, e.y1 + (e.y2 - e.y1) * q]);
      }
      pts.push([e.x2, e.y2]);
      [
        [10, e.c, 0.5],
        [3, '#fff', 1],
      ].forEach(([w, c, a]) => {
        ctx.globalAlpha = fade * a;
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
      });
      break;
    }
  }
  ctx.restore();
}
function drawCut(c, dt) {
  c.t += dt;
  const k = c.t / c.d2;
  if (k >= 1) {
    C.cut = null;
    return;
  }
  if (c.combo) {
    const sl = Math.min(1, k / 0.15),
      h = 70,
      y = (c.side ? BH * 0.25 : BH * 0.75) - h / 2,
      w = BW;
    ctx.save();
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.fillStyle = 'rgba(10,10,20,.75)';
    ctx.fillRect(0, y - 6, w, h + 12);
    ctx.fillStyle = c.c;
    ctx.fillRect(0, y, w * sl, h);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < 8; i++) ctx.fillRect((NOW * 400 + i * 70) % w, y + 6 + i * 8, 50, 2);
    const s = h * 1.25;
    ctx.drawImage(sprite(c.a, c.sa), -s * 0.1 + (1 - sl) * -120, y - 22, s, s);
    ctx.drawImage(sprite(c.b, c.sb), w - s * 0.9 + (1 - sl) * 120, y - 22, s, s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(0,0,0,.55)';
    ctx.lineWidth = 4;
    ctx.font = '800 12px "Be Vietnam Pro",sans-serif';
    const cbt =
      (c.side ? L('ĐỐI THỦ · ', 'ENEMY · ') : L('BÊN TA · ', 'ALLY · ')) +
      L('CHIÊU KẾT HỢP · ', 'COMBO · ') +
      TR[c.k].n.toUpperCase();
    ctx.fillStyle = c.side ? '#d7262e' : '#1f4fd1';
    ctx.fillRect(0, y, 8, h);
    ctx.fillRect(w - 8, y, 8, h);
    ctx.fillStyle = '#fff';
    ctx.strokeText(cbt, w / 2, y + 16);
    ctx.fillText(cbt, w / 2, y + 16);
    ctx.font = '900 26px "Be Vietnam Pro",sans-serif';
    ctx.strokeText(c.s, w / 2, y + 44);
    ctx.fillStyle = '#ffd84d';
    ctx.fillText(c.s, w / 2, y + 44);
    ctx.restore();
    return;
  }
  const sl = Math.min(1, k / 0.15),
    big = c.d.cost >= 4,
    h = big ? 52 : 40,
    y = c.side ? BH * 0.27 - h / 2 : BH * 0.73 - h / 2,
    w = BW * 0.86,
    x = c.side ? BW - w * sl : -w + w * sl;
  ctx.save();
  ctx.globalAlpha = (k > 0.8 ? (1 - k) / 0.2 : 1) * 0.86;
  ctx.fillStyle = c.c;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 16, y + h);
  ctx.lineTo(x - 16, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + ((NOW * 300 + i * 90) % w), y + 4, 40, 2);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.fillRect(x, y + h - 5, w, 5);
  const sx = c.side ? x + 8 : x + w - h * 1.3;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y - 14, w, h + 14);
  ctx.clip();
  ctx.drawImage(sprite(c.d, c.skin || ''), sx, y - 14, h * 1.3, h * 1.3);
  ctx.restore();
  ctx.font = `800 ${big ? 18 : 15}px "Be Vietnam Pro",sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(0,0,0,.5)';
  ctx.lineWidth = 3.5;
  const tx = c.side ? x + h * 1.4 + 6 : x + 18,
    txt = `${c.s}`;
  ctx.strokeText(txt, tx, y + h / 2 - 7);
  ctx.fillText(txt, tx, y + h / 2 - 7);
  ctx.font = '700 12px "Be Vietnam Pro",sans-serif';
  const sub = `${c.d.n} ${'★'.repeat(c.star)}`;
  ctx.strokeText(sub, tx, y + h / 2 + 11);
  ctx.fillText(sub, tx, y + h / 2 + 11);
  ctx.restore();
}
const isSel = (a, i) => sel && sel.a === a && sel.i === i;
let last = performance.now(),
  lastStat = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  NOW = now / 1000;
  if (inLobby()) {
    drawLobby(dt);
    requestAnimationFrame(frame);
    return;
  }
  if (C && !C.over) {
    for (let k = 0; k < speed; k++) update(dt);
  }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, TW, TH);
  ctx.drawImage(dec, 0, 0, TW, TH);
  ctx.translate(PX, PT);
  if (C && C.shake > 0) {
    C.shake = Math.max(0, C.shake - dt * 30);
    ctx.translate((Math.random() - 0.5) * C.shake, (Math.random() - 0.5) * C.shake);
  }
  ctx.drawImage(bg, 0, 0, BW, CH);
  if (drag && drag.moved) {
    ctx.fillStyle = 'rgba(31,79,209,.12)';
    if (!C)
      for (let i = 28; i < 56; i++) ctx.fillRect((i % 7) * CELL + 2, Math.floor(i / 7) * CELL + 2, CELL - 4, CELL - 4);
    const h = hit(drag.lx, drag.ly);
    if (h && (h.a === 'bench' || (!C && h.i >= 28))) {
      ctx.strokeStyle = '#1f4fd1';
      ctx.lineWidth = 3;
      if (h.a === 'bench') ctx.strokeRect(h.i * SLOT + 3, BENCHY + 1, SLOT - 6, SLOT - 2);
      else ctx.strokeRect((h.i % 7) * CELL + 3, Math.floor(h.i / 7) * CELL + 3, CELL - 6, CELL - 6);
    }
  }
  if (C) {
    const UO = f => ({
      hp: f.hp,
      max: f.maxHp,
      sh: f.shield,
      mana: f.skill ? f.mana / f.maxMana : null,
      cast: f.casting ? { p: f.casting.t / f.casting.ct, c: gcol(f.d) } : null,
      side: f.side,
      stun: f.stun,
      taunt: f.taunt,
      flash: f.flash,
      lunge: f.lunge,
      ldx: f.ldx,
      ldy: f.ldy,
      buff: f.buffs.length > 0,
      sel: sel && sel.f === f,
      items: f.items,
      hv: f.side === 0,
      tg: f.d.g ? tierOf(f.d.g, C.ct[f.side][f.d.g] || 0) : -1,
      tr: tierOf(f.d.r, C.ct[f.side][f.d.r] || 0),
    });
    C.f
      .filter(f => f.alive)
      .sort((a, b) => a.py - b.py)
      .forEach(f => drawUnit(f.d, f.star, f.px, f.py, UO(f)));
    {
      const SP = C.spot;
      C.dimA = (C.dimA || 0) + ((SP ? (SP.hard ? 0.66 : 0.52) : 0) - (C.dimA || 0)) * Math.min(1, dt * 18);
      if (C.dimA > 0.01) {
        ctx.fillStyle = `rgba(8,8,22,${C.dimA})`;
        ctx.fillRect(0, 0, BW, BH);
        if (SP) {
          const foc = [...SP.set].filter(f => f.alive).sort((a, b) => a.py - b.py);
          foc.forEach(f => {
            const me = f === SP.f || (SP.pair && SP.pair.includes(f)),
              ally = f.side === SP.f.side;
            ctx.save();
            ctx.strokeStyle = me ? '#ffd21f' : ally ? '#46d17a' : '#ff3b30';
            ctx.lineWidth = me ? 4 : 3;
            ctx.shadowColor = ctx.strokeStyle;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.ellipse(f.px, f.py + CELL * 0.27, CELL * 0.42, CELL * 0.14, 0, 0, 7);
            ctx.stroke();
            ctx.restore();
            drawUnit(f.d, f.star, f.px, f.py, UO(f));
          });
          if (SP.tel) {
            const p = SP.f.casting ? SP.f.casting.t / SP.f.casting.ct : 1;
            SP.tel.forEach(tl => {
              ctx.save();
              if (tl.k === 'area') {
                ctx.fillStyle = 'rgba(255,59,48,.16)';
                ctx.strokeStyle = tl.c;
                ctx.lineWidth = 3;
                ctx.setLineDash([10, 6]);
                ctx.lineDashOffset = -NOW * 40;
                ctx.beginPath();
                ctx.ellipse(tl.x, tl.y, tl.r, tl.r * 0.75, 0, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.globalAlpha = 0.55;
                ctx.fillStyle = 'rgba(255,59,48,.35)';
                ctx.beginPath();
                ctx.ellipse(tl.x, tl.y, tl.r * p, tl.r * 0.75 * p, 0, 0, 7);
                ctx.fill();
              } else if (tl.u && tl.u.alive) {
                const u = tl.u,
                  r = (tl.sm ? 18 : 26) * (1.15 - 0.15 * p),
                  a = NOW * 3;
                ctx.strokeStyle = tl.c;
                ctx.lineWidth = tl.k === 'ally' ? 3 : 2.5;
                ctx.translate(u.px, u.py - 18);
                if (tl.k === 'ally') {
                  ctx.setLineDash([6, 5]);
                  ctx.lineDashOffset = -NOW * 30;
                  ctx.beginPath();
                  ctx.arc(0, 0, 30, 0, 7);
                  ctx.stroke();
                } else {
                  ctx.rotate(a);
                  ctx.beginPath();
                  ctx.arc(0, 0, r, 0, 7);
                  ctx.stroke();
                  for (let q = 0; q < 4; q++) {
                    ctx.rotate(Math.PI / 2);
                    ctx.beginPath();
                    ctx.moveTo(r - 6, 0);
                    ctx.lineTo(r + 8, 0);
                    ctx.stroke();
                  }
                }
              }
              ctx.restore();
            });
          }
        }
      }
    }
    C.proj.forEach(p => {
      if (p.delay > 0) return;
      ctx.save();
      if (p.ox != null) {
        ctx.strokeStyle = p.c;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = p.gs / 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - (p.x - p.ox) * 4, p.y - (p.y - p.oy) * 4);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.font = `${p.gs}px ${EMO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.glyph, 0, 0);
      ctx.restore();
    });
    const sdt = dt * speed;
    C.fx = C.fx.filter(e => {
      e.t += sdt;
      if (e.t < 0) return true;
      const k = e.t / e.d;
      if (k >= 1) return false;
      if (e.k === 'part') {
        e.x += e.vx * sdt;
        e.y += e.vy * sdt;
        e.vy += e.g * sdt;
      }
      drawFx(e, k);
      return true;
    });
    if (C.cut) drawCut(C.cut, sdt);
  } else {
    const PC = counts(boardDefs());
    G.board.forEach((u, i) => {
      if (!u || (drag && drag.moved && drag.from.a === 'board' && drag.from.i === i)) return;
      {
        const d = UD[u.id];
        drawUnit(d, u.star, cx(i % 7), cy(Math.floor(i / 7)), {
          items: u.items,
          sel: isSel('board', i),
          hv: 1,
          tg: tierOf(d.g, PC[d.g] || 0),
          tr: tierOf(d.r, PC[d.r] || 0),
        });
      }
    });
    (G.foe || []).forEach(o => {
      const d = UD[o.id];
      if (d)
        drawUnit(d, o.star, cx(o.x), cy(o.y), {
          alpha: sel && sel.foe === o ? 0.95 : 0.5,
          side: 1,
          items: o.items,
          sel: sel && sel.foe === o,
        });
    });
    ctx.fillStyle = (THEMES[P.equip.theme] || THEMES.go).ink;
    ctx.font = '700 13px "Be Vietnam Pro",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      G.round <= 3
        ? L('Khách hàng sắp tới (xem trước)', 'Incoming clients (preview)')
        : L('Đội hình đối thủ (xem trước)', 'Opponent lineup (preview)'),
      BW / 2,
      20,
    );
  }
  G.bench.forEach((u, i) => {
    if (!u || (drag && drag.moved && drag.from.a === 'bench' && drag.from.i === i)) return;
    drawUnit(UD[u.id], u.star, i * SLOT + SLOT / 2, BENCHY + SLOT / 2 - 2, {
      s: 0.66,
      sel: isSel('bench', i),
      hv: 1,
      items: u.items,
    });
  });
  drawChat(dt);
  if (itemHover && idrag && idrag.moved) {
    const h = itemHover;
    ctx.strokeStyle = '#ffd21f';
    ctx.lineWidth = 4;
    if (h.a === 'bench') ctx.strokeRect(h.i * SLOT + 3, BENCHY + 1, SLOT - 6, SLOT - 2);
    else ctx.strokeRect((h.i % 7) * CELL + 3, Math.floor(h.i / 7) * CELL + 3, CELL - 6, CELL - 6);
  }
  if (drag && drag.moved)
    drawUnit(UD[drag.u.id], drag.u.star, drag.lx, drag.ly, { alpha: 0.85, s: 1, items: drag.u.items });
  if (C && !C.over) {
    $('#banner').classList.toggle('dl', !!C.dl);
    $('#banner').textContent =
      `${C.dl ? L('DEADLINE! Sát thương +50%', 'DEADLINE! Damage +50%') : C.t >= 38 ? L(`Deadline sau ${Math.ceil(45 - C.t)}s`, `Deadline in ${Math.ceil(45 - C.t)}s`) : L('Đang làm việc', 'Working')} · ${Math.max(0, Math.ceil(60 - C.t))}s · ${C.f.filter(f => f.alive && !f.side).length} vs ${C.f.filter(f => f.alive && f.side).length}`;
    if (now - lastStat > 300) {
      lastStat = now;
      renderStats();
      renderPower();
    }
  }
  requestAnimationFrame(frame);
}
