/* ---------- Three.js: sân chơi (bàn cờ, khung, sàn nhà, ghế chờ, đạo cụ theo theme, ô sáng khi kéo) ---------- */
const B3 = {
  root: null,
  themeRoot: null,
  boardTex: null,
};
/* texture mặt bàn = chính bản vẽ 2D của theme (ô, băng vàng-đen giữa sân), xoá ghế 2D vì đã có ghế 3D */
B3.paintTop = function () {
  const T = THEMES[P.equip.theme] || THEMES.go,
    c = B3.topCanvas || (B3.topCanvas = document.createElement('canvas'));
  paintBG(c, P.equip.theme, 2);
  const b = c.getContext('2d');
  b.setTransform(2, 0, 0, 2, 0, 0);
  b.fillStyle = T.bench[0];
  b.fillRect(0, BH, BW, CH - BH);
  b.fillStyle = T.bench[1];
  b.fillRect(0, BENCHY - 4, BW, SLOT + 10);
  b.fillStyle = 'rgba(0,0,0,.12)';
  for (let i = 0; i < 10; i++) {
    b.beginPath();
    b.ellipse(i * SLOT + SLOT / 2, BENCHY + SLOT / 2 + 4, SLOT * 0.34, SLOT * 0.16, 0, 0, 7);
    b.fill();
  }
  if (!B3.boardTex) {
    B3.boardTex = new THREE.CanvasTexture(c);
    B3.boardTex.colorSpace = THREE.SRGBColorSpace;
    B3.boardTex.anisotropy = 8;
  }
  B3.boardTex.needsUpdate = true;
};
/* họa tiết sàn nhà quanh bàn (lặp lại) theo DECO của theme */
B3.floorTex = function (k) {
  const D = DECO[k] || DECO.go;
  return TX.make('floor:' + k, 256, 256, (b, w, h) => {
    b.fillStyle = D.gr[0];
    b.fillRect(0, 0, w, h);
    const R = seeded(5);
    if (D.pat === 'plank') {
      b.fillStyle = D.gr[1];
      for (let y = 0; y < h; y += 32) b.fillRect(0, y, w, 16);
      b.fillStyle = 'rgba(0,0,0,.14)';
      for (let y = 0; y < h; y += 32) for (let x = ((y / 32) % 2) * 64; x < w; x += 128) b.fillRect(x, y, 3, 32);
    } else if (D.pat === 'grass') {
      for (let x = 0; x < w; x += 64) {
        b.fillStyle = (x / 64) % 2 ? D.gr[1] : D.gr[0];
        b.fillRect(x, 0, 64, h);
      }
    } else if (D.pat === 'gravel' || D.pat === 'gold') {
      for (let i = 0; i < 500; i++) {
        b.fillStyle =
          D.pat === 'gold'
            ? `rgba(255,214,77,${0.15 + R() * 0.3})`
            : R() < 0.5
              ? 'rgba(0,0,0,.14)'
              : 'rgba(255,255,255,.12)';
        b.beginPath();
        b.arc(R() * w, R() * h, 1 + R() * 3, 0, 7);
        b.fill();
      }
    } else if (D.pat === 'cable') {
      b.strokeStyle = 'rgba(56,224,255,.35)';
      b.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        b.beginPath();
        b.moveTo(R() * w, 0);
        b.lineTo(R() * w, h);
        b.stroke();
      }
    } else {
      const z = 64;
      for (let y = 0; y < h; y += z)
        for (let x = 0; x < w; x += z) {
          if (((x + y) / z) % 2) {
            b.fillStyle = D.gr[1];
            b.fillRect(x, y, z, z);
          }
        }
    }
  });
};
B3.build = function () {
  const R = R3D;
  B3.root = R.boardRoot;
  const D = CH / CELL; // chiều sâu bàn (sàn 8 ô + ghế chờ)
  B3.depth = D;
  B3.paintTop();
  const wood = new THREE.MeshStandardMaterial({ color: '#6b4b29', roughness: 0.7 }),
    wood2 = new THREE.MeshStandardMaterial({ color: '#3b2914', roughness: 0.8 }),
    top = new THREE.MeshStandardMaterial({ map: B3.boardTex, roughness: 0.82 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(7, 0.3, D), [wood, wood, top, wood2, wood, wood]);
  slab.position.set(0, -0.15, D / 2 - 4);
  slab.receiveShadow = true;
  B3.root.add(slab);
  // khung gỗ nổi quanh bàn
  const fr = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), wood);
    m.position.set(x, -0.04, z);
    m.castShadow = m.receiveShadow = true;
    B3.root.add(m);
  };
  fr(7.5, 0.25, 0, -4.12);
  fr(7.5, 0.25, 0, D - 4 + 0.12);
  fr(0.25, D + 0.5, -3.62, D / 2 - 4);
  fr(0.25, D + 0.5, 3.62, D / 2 - 4);
  // ghế chờ văn phòng
  const seatM = new THREE.MeshStandardMaterial({ color: '#3b3b44', roughness: 0.6 }),
    metal = new THREE.MeshStandardMaterial({ color: '#9aa0ad', metalness: 0.7, roughness: 0.35 }),
    seatG = new THREE.BoxGeometry(0.42, 0.07, 0.36),
    backG = new THREE.BoxGeometry(0.42, 0.34, 0.06),
    poleG = new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8),
    baseG = new THREE.CylinderGeometry(0.17, 0.2, 0.03, 10);
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group(),
      x = W3.x(i * SLOT + SLOT / 2),
      z = W3.z(BENCHY + SLOT / 2) - 0.22;
    const seat = new THREE.Mesh(seatG, seatM),
      back = new THREE.Mesh(backG, seatM),
      pole = new THREE.Mesh(poleG, metal),
      base = new THREE.Mesh(baseG, metal);
    seat.position.y = 0.2;
    back.position.set(0, 0.4, -0.16);
    pole.position.y = 0.1;
    base.position.y = 0.015;
    [seat, back].forEach(m => (m.castShadow = true));
    g.add(seat, back, pole, base);
    g.position.set(x, 0, z);
    g.scale.setScalar(0.62);
    B3.root.add(g);
  }
  // sàn nhà xung quanh
  B3.floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ roughness: 0.95 }));
  B3.floor.rotation.x = -Math.PI / 2;
  B3.floor.position.set(0, -0.3, 0);
  B3.floor.receiveShadow = true;
  B3.root.add(B3.floor);
  // ô sáng khi kéo thả: nửa sân người chơi + ô đang trỏ
  const cells = [];
  for (let i = 28; i < 56; i++) {
    const g = new THREE.PlaneGeometry(0.92, 0.92);
    g.rotateX(-Math.PI / 2);
    g.translate((i % 7) - 3, 0.012, Math.floor(i / 7) - 3.5);
    cells.push(g);
  }
  B3.half = new THREE.Mesh(mergeGeo(cells), gmat('#1f4fd1', 0.22, false, 1));
  B3.hover = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 0.94),
    new THREE.MeshBasicMaterial({ map: TX.ring(false), transparent: true, depthWrite: false, toneMapped: false }),
  );
  B3.hover.rotation.x = -Math.PI / 2;
  const sq = TX.make('sq', 128, 128, x => {
    x.strokeStyle = '#fff';
    x.lineWidth = 12;
    x.strokeRect(8, 8, 112, 112);
  });
  B3.hover.material.map = sq;
  B3.half.visible = B3.hover.visible = false;
  B3.root.add(B3.half, B3.hover);
  B3.themeChanged();
};
B3.themeChanged = function () {
  B3.paintTop();
  const k = P.equip.theme,
    D = DECO[k] || DECO.go,
    T = THEMES[k] || THEMES.go;
  const ft = B3.floorTex(k);
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  ft.repeat.set(14, 14);
  B3.floor.material.map = ft;
  B3.floor.material.needsUpdate = true;
  const bgc = new THREE.Color(D.gr[0]).multiplyScalar(0.55);
  R3D.scene.background = bgc;
  R3D.scene.fog = new THREE.Fog(bgc, 16, 34);
  const dark = ['sv', 'nh', 'tet'].includes(k);
  R3D.hemi.color.set(dark ? '#c9d4ff' : '#fff1dc');
  // đồ vật 3D theo chủ đề map quanh sân (render3d/props3d.js)
  if (B3.themeRoot) B3.root.remove(B3.themeRoot);
  const tr = (B3.themeRoot = new THREE.Group());
  B3.placeProps(tr, k);
  // cột chắn hai đầu vạch băng giữa sân
  const postM = new THREE.MeshStandardMaterial({ color: T.tape[0], roughness: 0.5 }),
    capM = new THREE.MeshStandardMaterial({ color: T.tape[1], emissive: T.tape[1], emissiveIntensity: 0.3 });
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.5, 10), postM),
      cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), capM);
    post.position.set(sx * 3.82, 0.1, 0);
    cap.position.set(sx * 3.82, 0.38, 0);
    post.castShadow = true;
    tr.add(post, cap);
  }
  B3.root.add(tr);
};
B3.update = function () {
  B3.tickProps();
  const dragging = drag && drag.moved;
  B3.half.visible = !!(dragging && !C);
  let h = null,
    col = '#1f4fd1';
  if (dragging) {
    h = hit(drag.lx, drag.ly);
    if (h && !(h.a === 'bench' || (!C && h.i >= 28))) h = null;
  } else if (itemHover && idrag && idrag.moved) {
    h = itemHover;
    col = '#ffd21f';
  }
  B3.hover.visible = !!h;
  if (h) {
    B3.hover.material.color.copy(c3(col).c).multiplyScalar(2);
    if (h.a === 'bench') {
      B3.hover.position.set(W3.x(h.i * SLOT + SLOT / 2), 0.02, W3.z(BENCHY + SLOT / 2));
      B3.hover.scale.setScalar(SLOT / CELL);
    } else {
      B3.hover.position.set((h.i % 7) - 3, 0.02, Math.floor(h.i / 7) - 3.5);
      B3.hover.scale.setScalar(1);
    }
  }
};
/* gộp nhiều BufferGeometry (cùng thuộc tính) thành một — dùng cho ô sáng và model tướng */
function mergeGeo(list, colors) {
  let n = 0;
  const gs = list.map(g => {
    const q = g.index ? g.toNonIndexed() : g;
    n += q.attributes.position.count;
    return q;
  });
  const pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3),
    col = colors ? new Float32Array(n * 3) : null;
  let o = 0;
  gs.forEach((g, i) => {
    const p = g.attributes.position,
      nn = g.attributes.normal;
    pos.set(p.array, o * 3);
    if (nn) nor.set(nn.array, o * 3);
    if (col) {
      const c = colors[i];
      for (let j = 0; j < p.count; j++) {
        col[(o + j) * 3] = c.r;
        col[(o + j) * 3 + 1] = c.g;
        col[(o + j) * 3 + 2] = c.b;
      }
    }
    o += p.count;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}
