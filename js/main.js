/* ---------- boot ---------- */
addEventListener('resize', fit);
const drawer = (side, on) => {
  document.body.classList.toggle(side === 'L' ? 'openL' : 'openR', on);
  if (on) document.body.classList.remove(side === 'L' ? 'openR' : 'openL');
  sfx('click');
};
$('#edgeL').onclick = () => drawer('L', true);
$('#edgeR').onclick = () => drawer('R', true);
$('#scrim').onclick = () => {
  document.body.classList.remove('openL', 'openR');
};
document
  .querySelectorAll('[data-close]')
  .forEach(b => (b.onclick = () => document.body.classList.remove('openL', 'openR')));
window.claude?.hot?.snapshot?.(() => ({ G, P }));
function start(data) {
  applyLang();
  $('#dmgBtn').setAttribute('aria-pressed', SET.dmg);
  setAudio();
  if (data && data.P) P = loadP(data.P);
  if (window.R3D) R3D.init();
  drawBG();
  const g = data && data.G && data.G.board ? data.G : loadGame();
  if (g && g.board && !g.over) {
    G = g;
    while (G.bench.length < 10) G.bench.push(null);
    G.stats = G.stats || newStats();
    G.bag = G.bag || [];
    C = null;
    if (!G.foe || !G.foe.length) pickOpp();
  } else {
    newGame();
  }
  renderUI();
  renderStats();
  toLobby();
  requestAnimationFrame(t => {
    last = t;
    frame(t);
  });
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
