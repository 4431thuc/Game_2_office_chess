// Smoke test: mở game bằng Chrome/Edge headless, tự chơi N vòng, báo mọi lỗi JS.
// Dùng:  node tools/smoke-test.js [index.html] [--rounds 10] [--shot out.png]
// Yêu cầu: Node 22+ (có fetch + WebSocket sẵn), Chrome hoặc Edge đã cài.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : d;
};
const file = path.resolve(args.find(a => a.endsWith('.html')) || path.join(__dirname, '..', 'index.html'));
const ROUNDS = +opt('--rounds', 10);
const shot = opt('--shot');
const BROWSERS = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const exe = BROWSERS.find(p => fs.existsSync(p));
if (!exe) {
  console.error('Không tìm thấy Chrome/Edge. Đặt biến môi trường CHROME=<đường dẫn>.');
  process.exit(2);
}

const port = 9300 + Math.floor(Math.random() * 600);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ccs-smoke-'));
const ch = spawn(
  exe,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${prof}`,
    '--window-size=1400,900',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = code => {
  try {
    ch.kill();
  } catch {}
  process.exit(code);
};

(async () => {
  let tabs;
  for (let i = 0; i < 60 && !tabs; i++) {
    try {
      tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    } catch {
      await sleep(200);
    }
  }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0;
  const pend = {};
  const errors = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pend[m.id]) {
      pend[m.id](m);
      delete pend[m.id];
    }
    if (m.method === 'Runtime.exceptionThrown')
      errors.push('EXC: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type))
      errors.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' '));
  });
  const send = (method, params = {}) =>
    new Promise(r => {
      const i = ++id;
      pend[i] = r;
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const ev = async x => {
    const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true });
    return r.result.exceptionDetails
      ? 'ERR ' + r.result.exceptionDetails.exception?.description
      : r.result.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
  await sleep(1500);
  // chờ game khởi động xong (bản gốc không có biến global → dừng chờ khi hết 15s)
  for (
    let i = 0;
    i < 60 &&
    (await ev(`typeof G === "object" || typeof U === "undefined" && !!document.querySelector("#lstats .dt")`)) !== true;
    i++
  )
    await sleep(250);

  const o = {};
  if ((await ev('typeof U')) === 'undefined') {
    // Bản gốc (legacy) bọc code trong block nên không có biến global: chỉ kiểm tra qua DOM.
    const st = () =>
      ev(
        `({phase:document.querySelector('#phase').textContent, hp:document.querySelector('#hpv').textContent, gold:document.querySelector('#goldv').textContent, log:[...document.querySelectorAll('#log li')].slice(0,3).map(l=>l.textContent)})`,
      );
    await ev(`document.querySelector('#playRow button').click()`);
    await sleep(500);
    await ev(`document.querySelector('#cards .cv[data-i]')?.click()`);
    for (let r = 0; r < Math.min(ROUNDS, 4); r++) {
      await ev(`(()=>{const g=document.querySelector('#goBtn');if(!g.disabled)g.click()})()`);
      await sleep(300);
      await ev(`(()=>{const g=document.querySelector('#goBtn');for(let i=0;i<2;i++)if(!g.disabled)g.click()})()`);
      await sleep(9000);
    }
    o.domOnly = await st();
    if (shot) {
      const s = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(shot, Buffer.from(s.result.data, 'base64'));
    }
    console.log(JSON.stringify(o, null, 1));
    const errs = [...new Set(errors)];
    console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'OK — không có lỗi JS (chế độ DOM)');
    ws.close();
    return done(errs.length ? 1 : 0);
  }
  o.data = await ev(
    `({r3d: !!(window.R3D && R3D.on), portraits: Object.keys(PR3.cache).length, units:U.length, perTrait:Object.fromEntries(Object.keys(TR).filter(k=>TR[k].k==='g').map(k=>[k,U.filter(u=>u.g===k).map(u=>u.cost).join('')])), missingVIS:U.filter(u=>!VIS[u.id]).map(u=>u.id)})`,
  );
  o.lobby = await ev(
    `(()=>{const r={};document.querySelector('#ltabs [data-t=shop]').click();r.themes=document.querySelectorAll('#shopBody .tcard').length;document.querySelector('#stabs [data-s=skin]').click();r.skinRows=document.querySelectorAll('#shopBody .sk').length;document.querySelector('#ltabs [data-t=ach]').click();r.ach=document.querySelectorAll('#achList .ach').length;document.querySelector('#ltabs [data-t=home]').click();return r})()`,
  );
  o.lang = await ev(
    `(()=>{document.querySelector('#langBtn').click();const r=document.title+' / '+UD[U[0].id].n;document.querySelector('#langBtn').click();return r})()`,
  );
  await ev(`enterGame(true)`);
  await ev(`document.querySelector('#helpBtn').click()`);
  await ev(`closeModal()`);

  const auto = `(()=>{ if(C) return 'combat'; if(G.over) return 'over';
    if(!document.querySelector('#modal').hidden){const c=document.querySelector('#modal .icard'); if(c) c.click(); else closeModal();}
    while(G.bag&&G.bag.length){const i=G.board.findIndex(u=>u&&(u.items||[]).length<3); if(i<0)break; equipAt(0,{a:'board',i});}
    for(let k=0;k<5;k++){ if(G.gold>=6){ const j=G.shop.findIndex(x=>x&&UD[x].cost<=G.gold-2); if(j>=0) buy(j);} }
    if(G.gold>=8&&G.lvl<8) buyXP();
    const free=[...Array(56).keys()].filter(i=>i>=28&&!G.board[i]);
    G.bench.forEach((u,b)=>{ if(u && G.board.filter(Boolean).length<G.lvl && free.length){ G.board[free.shift()]=u; G.bench[b]=null; } });
    renderUI(); startCombat(); speed=3; return 'r'+G.round; })()`;
  const trace = [];
  for (let t = 0; t < ROUNDS * 60; t++) {
    const s = await ev(auto);
    if (s !== 'combat') trace.push(s);
    if (s === 'over' || String(s).startsWith('ERR')) break;
    if (+String(s).slice(1) >= ROUNDS) break;
    await sleep(500);
  }
  o.trace = trace.join(' ');
  o.state = await ev(
    `({round:G.round, hp:G.hp, lvl:G.lvl, board:G.board.filter(Boolean).map(u=>u.id+'★'+u.star+(u.items&&u.items.length?'+'+u.items.join('/'):'')).join(', '), equips:G.stats.equips, combos:G.stats.combos, kills:G.stats.kills})`,
  );
  if (shot) {
    const s = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(shot, Buffer.from(s.result.data, 'base64'));
  }
  console.log(JSON.stringify(o, null, 1));
  const errs = [...new Set(errors)];
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'OK — không có lỗi JS');
  ws.close();
  done(errs.length || trace.some(s => String(s).startsWith('ERR')) ? 1 : 0);
})().catch(e => {
  console.error(e);
  done(1);
});
