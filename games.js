/* Hidden Bonding games v2: everything in one file, no extra files, no backend changes.
   Open a private chat -> tap 🎮 -> pick a game -> the other person accepts -> play. Uses Three.js (loaded on demand). */
(function () {
  'use strict';
  const GP = '@@G';
  const NAMES = { cr: '3D Stadium Cricket 🏟️', c4: 'Connect 4 (3D) 🔴', rev: 'Reversi (3D) ⚫', ttt: 'Tic-Tac-Toe (3D) ❌' };
  let G = null, T = null, R, cv, scene, cam, mod = null, running = false, loading = false, last = 0, lw = 0, lh = 0, bits = [], grp, ray, mv;
  const GM = {};
  const rand = (a, b) => a + Math.random() * (b - a);
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- UI shell ---------- */
  const css = document.createElement('style');
  css.textContent =
    '#gm{position:fixed;inset:0;z-index:6;background:#0b1424;display:flex;flex-direction:column;color:#fff}' +
    '.gh{display:flex;align-items:center;gap:10px;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top));background:rgba(0,0,0,.4)}' +
    '.gh b{flex:1;font-size:1rem}.gh button{padding:6px 14px}' +
    '#gV{position:relative;flex:1;min-height:0;overflow:hidden}' +
    '#gV canvas{width:100%;height:100%;display:block;touch-action:none}' +
    '.gs{position:absolute;left:0;right:0;top:8px;text-align:center;font-weight:700;text-shadow:0 2px 8px #000;pointer-events:none;padding:0 10px}' +
    '.gs small{display:block;font-weight:600;opacity:.9}' +
    '#gC{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom));background:rgba(0,0,0,.4);min-height:8px}' +
    '#gC button{min-width:92px;height:50px;font-weight:700;box-shadow:0 4px 0 rgba(0,0,0,.3)}#gC button:active{transform:translateY(2px)}' +
    '.gk{position:absolute;inset:0;display:grid;place-items:center;background:rgba(5,10,20,.72);padding:16px;overflow:auto}' +
    '.gk>div{width:100%;max-width:360px;background:var(--card);color:var(--ink);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px}' +
    '.gk h2{font-size:1.25rem}.gk button{width:100%}' +
    '.gb{position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(40px,12vw,96px);font-weight:800;opacity:0;pointer-events:none;text-shadow:0 4px 18px #000}' +
    '.gb.on{animation:gbp 1.5s ease-out}' +
    '@keyframes gbp{0%{transform:scale(.3);opacity:0}15%{transform:scale(1.12);opacity:1}80%{opacity:1}100%{transform:scale(1);opacity:0}}';
  document.head.append(css);
  const gm = document.createElement('div');
  gm.id = 'gm'; gm.hidden = true;
  gm.innerHTML = '<div class="gh"><b id="gT"></b><button id="gX">Leave</button></div><div id="gV"><div class="gs" id="gS"></div><div class="gb" id="gBn"></div><div class="gk" id="gK" hidden></div></div><div id="gC"></div>';
  document.body.append(gm);
  const btn = document.createElement('button');
  btn.className = 'tool'; btn.textContent = '🎮'; btn.title = 'Play a game'; btn.setAttribute('aria-label', 'Play a game');
  $('clip').after(btn);

  const txr = (id, o) => call('send', S.code, S.id, id, GP + JSON.stringify(o), null).catch(e => { $('err').textContent = clean(e); });
  const tx = o => txr(G.peerId, o);
  const who = i => i === G.me ? 'You' : G.peerName;
  const stat = (a, b) => { $('gS').innerHTML = ''; $('gS').append(a); if (b) { const s = document.createElement('small'); s.textContent = b; $('gS').append(s); } };
  const res = s => s.w === 'd' ? "It's a draw!" : s.w === G.me ? 'You win! 🎉' : G.peerName + ' wins';
  function card(title, text, btns) {
    const k = $('gK'); k.hidden = false; k.textContent = '';
    const d = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
    h.textContent = title; p.textContent = text || ''; d.append(h, p);
    btns.forEach(([l, f, m]) => { const b = document.createElement('button'); b.textContent = l; if (m) b.className = 'main'; b.onclick = f; d.append(b); });
    k.append(d);
  }
  function shut() { G = null; mod = null; gm.hidden = true; $('gK').hidden = true; $('gC').textContent = ''; }
  function menu() {
    $('gT').textContent = 'Play with ' + G.peerName;
    card('Choose a game', 'Pick a game. ' + G.peerName + ' gets an invite and plays on their phone.',
      Object.keys(NAMES).map(k => [NAMES[k], () => { G.type = k; G.phase = 'wait'; G.seed = Math.floor(Math.random() * 2147483647); tx({ a: 'inv', t: k, sd: G.seed }); $('gT').textContent = NAMES[k]; card('Waiting…', 'Waiting for ' + G.peerName + ' to accept.', [['Cancel', () => { tx({ a: 'quit' }); shut(); }]]); }, 1]).concat([['Close', shut]]));
  }
  function over(msg) {
    card(msg, '', [['Play again', () => { G.seed = Math.floor(Math.random() * 2147483647); tx({ a: 'rs', sd: G.seed }); restart(); }, 1], ['Close', () => { tx({ a: 'quit' }); shut(); }]]);
  }
  btn.onclick = () => {
    if (G) { gm.hidden = false; return; }
    const u = S && S.sel && !isGroupKey(S.sel) && userOf(S.sel);
    if (!u) { $('err').textContent = 'Open a private chat with someone who is in the room to play a game.'; return; }
    G = { peerId: u.id, peerName: u.name, me: 0, phase: 'menu' };
    gm.hidden = false; menu();
  };
  $('gX').onclick = () => { if (G && (G.phase === 'wait' || G.phase === 'play')) tx({ a: 'quit' }); shut(); };

  window.gameRecv = function (m) {
    let d; try { d = JSON.parse(m.text.slice(GP.length)); } catch (e) { return; }
    const peer = users.find(u => u.name === m.fromName);
    if (d.a === 'inv') {
      if (!peer || !NAMES[d.t]) return;
      if (G && G.phase === 'play' && G.peerName !== m.fromName) { txr(peer.id, { a: 'dec' }); return; }
      G = { peerId: peer.id, peerName: m.fromName, me: 1, type: d.t, phase: 'invited', seed: d.sd };
      gm.hidden = false; $('gT').textContent = NAMES[d.t]; toast(m.fromName + ' invited you to ' + NAMES[d.t]);
      card(m.fromName + ' invites you', NAMES[d.t], [['Accept', () => { tx({ a: 'acc' }); go(); }, 1], ['Decline', () => { tx({ a: 'dec' }); shut(); }]]);
      return;
    }
    if (!G || G.peerName !== m.fromName) return;
    if (d.a === 'acc' && G.phase === 'wait') go();
    else if (d.a === 'dec') { G.phase = 'end'; card('Declined', G.peerName + ' declined.', [['Close', shut]]); }
    else if (d.a === 'quit') { G.phase = 'end'; card('Game ended', G.peerName + ' left the game.', [['Close', shut]]); }
    else if (d.a === 'rs' && G.phase === 'play' && G.ready) { G.seed = d.sd; restart(); }
    else if (G.phase === 'play') { if (G.ready) mod.recv(d); else (G.q = G.q || []).push(d); }
  };

  /* ---------- 3D engine ---------- */
  function ensure(cb) {
    if (window.THREE) { T = THREE; return cb(); }
    if (loading) return; loading = true;
    card('Loading 3D…', 'Building the arena.', []);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = () => { loading = false; T = THREE; cb(); };
    s.onerror = () => { loading = false; card('3D failed to load', 'Check your internet and try again.', [['Close', shut]]); };
    document.head.append(s);
  }
  function go() {
    G.phase = 'play'; G.ready = false; $('gK').hidden = true; $('gT').textContent = NAMES[G.type];
    ensure(() => {
      if (!G || G.phase !== 'play') return;
      if (!R) {
        cv = document.createElement('canvas');
        R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        ray = new T.Raycaster(); mv = new T.Vector2();
        cv.addEventListener('pointerdown', e => {
          if (!G || !G.ready || !mod.pick) return;
          const r = cv.getBoundingClientRect();
          mv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(mv, cam);
          const h = ray.intersectObjects(mod.pick(), false)[0];
          if (h) mod.click(h);
        });
      }
      $('gV').prepend(cv);
      mod = GM[G.type]; mod.build(); G.st = mod.reset(); G.ready = true;
      mod.sync && mod.sync(); mod.ctl ? mod.ctl() : $('gC').textContent = ''; mod.status();
      (G.q || []).forEach(d => mod.recv(d)); G.q = [];
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    });
  }
  function restart() { $('gK').hidden = true; G.st = mod.reset(); mod.clear && mod.clear(); mod.sync && mod.sync(); mod.ctl ? mod.ctl() : 0; mod.status(); }
  function loop(now) {
    if (!G || gm.hidden || !G.ready) { running = false; return; }
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .05); last = now;
    const v = $('gV'), w = v.clientWidth, h = v.clientHeight;
    if (w && h && (w !== lw || h !== lh)) { lw = w; lh = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (mod.fit) mod.fit(w / h); }
    mod.tick && mod.tick(dt, now / 1000);
    if (grp) grp.children.forEach(m => {
      const u = m.userData;
      if (u.ty !== undefined) m.position.y += (u.ty - m.position.y) * Math.min(1, dt * 8);
      if (u.ts !== undefined) m.scale.setScalar(m.scale.x + (u.ts - m.scale.x) * Math.min(1, dt * 10));
      if (u.rx !== undefined) m.rotation.x += (u.rx - m.rotation.x) * Math.min(1, dt * 7);
    });
    bits.forEach(m => { const u = m.userData; if (u.l > 0) { u.l -= dt; u.v.y -= 14 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += dt * 6; if (u.l <= 0) m.position.y = -50; } });
    R.render(scene, cam);
  }
  function base(bg) {
    scene = new T.Scene(); scene.background = new T.Color(bg);
    scene.add(new T.HemisphereLight(0xffffff, 0x445566, .95));
    const d = new T.DirectionalLight(0xffffff, .75); d.position.set(5, 12, 8); scene.add(d);
    cam = new T.PerspectiveCamera(45, 1.5, .1, 300); lw = 0;
    grp = new T.Group(); scene.add(grp);
    bits = [];
    const cols = [0xf2b84b, 0xe0452f, 0x2f6fdb, 0xfbf6e8, 0x2fa86a];
    for (let i = 0; i < 70; i++) {
      const m = new T.Mesh(new T.BoxGeometry(.2, .2, .02), new T.MeshBasicMaterial({ color: cols[i % 5], side: T.DoubleSide }));
      m.position.y = -50; m.userData = { v: new T.Vector3(), l: 0 }; scene.add(m); bits.push(m);
    }
  }
  const burst = (x, y, z) => bits.forEach(m => { m.position.set((x || 0) + rand(-3, 3), y || 4, (z || 0) + rand(-2, 2)); m.userData.v.set(rand(-5, 5), rand(6, 12), rand(-5, 5)); m.userData.l = rand(1.5, 2.5); });
  const clearGrp = () => { while (grp.children.length) grp.remove(grp.children[0]); };
  const mat = c => new T.MeshLambertMaterial({ color: c });
  const mesh = (geo, m, x, y, z, p) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); (p || scene).add(o); return o; };
  const ghost = geo => new T.Mesh(geo, new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  let AC;
  function snd(f, d, type, v, f2) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2 || f, t + d);
      g.gain.setValueAtTime(v || .15, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
  const cheer = () => [0, 90, 180].forEach((d, i) => setTimeout(() => snd(500 + i * 200, .3, 'triangle', .12, 900 + i * 200), d));
  function settle() {
    mod.sync(); mod.status();
    const s = G.st;
    if (s.w !== null && !s.shown) {
      s.shown = 1;
      if (s.w === G.me) { burst(0, 5, 0); cheer(); }
      setTimeout(() => { if (G && G.st === s) over(res(s)); }, 1200);
    }
  }
  const turnText = s => s.w !== null ? res(s) : s.t === G.me ? 'Your turn' : G.peerName + "'s turn";

  /* ---------- Connect 4 ---------- */
  const CP = [0xe0382f, 0xf2c230], C4X = c => (c - 3) * 1.1, C4Y = r => .7 + r * 1.1;
  GM.c4 = {
    build() {
      base(0x101c33); cam.position.set(0, 3.6, 12); cam.lookAt(0, 3, 0);
      mesh(new T.BoxGeometry(8, 7.1, .5), mat(0x1b4fb8), 0, 3.1, -.45);
      mesh(new T.BoxGeometry(9.5, .5, 3), mat(0x0a1120), 0, -.3, 0);
      const rm = mat(0x2f6df0); this.cols = [];
      for (let c = 0; c < 7; c++) {
        for (let r = 0; r < 6; r++) mesh(new T.TorusGeometry(.47, .09, 8, 24), rm, C4X(c), C4Y(r), .05);
        const p = ghost(new T.BoxGeometry(1.1, 7, 1)); p.position.set(C4X(c), 3.1, .2); p.userData.c = c; scene.add(p); this.cols.push(p);
      }
      this.pm = {};
    },
    clear() { clearGrp(); this.pm = {}; },
    reset: () => ({ b: Array(42).fill(-1), t: 0, w: null }),
    pick() { return this.cols; },
    move(c) {
      const s = G.st; if (s.w !== null) return;
      let r = 0; while (r < 6 && s.b[r * 7 + c] !== -1) r++;
      if (r > 5) return false;
      s.b[r * 7 + c] = s.t;
      const line = [[0, 1], [1, 0], [1, 1], [1, -1]].map(([dr, dc]) => {
        const cells = [r * 7 + c];
        [1, -1].forEach(sg => { let rr = r + dr * sg, cc = c + dc * sg; while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && s.b[rr * 7 + cc] === s.t) { cells.push(rr * 7 + cc); rr += dr * sg; cc += dc * sg; } });
        return cells;
      }).find(l => l.length >= 4);
      if (line) { s.w = s.t; s.line = line; } else if (s.b.every(x => x !== -1)) s.w = 'd'; else s.t = 1 - s.t;
      snd(320, .15, 'sine', .2, 140);
      settle();
    },
    click(h) { const s = G.st; if (s.t === G.me && s.w === null) { const c = h.object.userData.c; if (this.move(c) !== false) tx({ a: 'm', c }); } },
    recv(d) { if (d.a === 'm') this.move(d.c); },
    sync() {
      const s = G.st;
      for (let i = 0; i < 42; i++) {
        const v = s.b[i]; let m = this.pm[i];
        if (v === -1) { if (m) { grp.remove(m); delete this.pm[i]; } continue; }
        if (!m) {
          m = new T.Mesh(new T.CylinderGeometry(.42, .42, .25, 28), mat(CP[v])); m.rotation.x = Math.PI / 2;
          m.position.set(C4X(i % 7), 9, .08); m.userData.ty = C4Y(Math.floor(i / 7)); grp.add(m); this.pm[i] = m;
        }
        m.userData.ts = s.line && s.line.includes(i) ? 1.2 : 1;
      }
    },
    status() { const s = G.st; stat(turnText(s), 'You are ' + (G.me ? 'yellow 🟡' : 'red 🔴')); }
  };

  /* ---------- Tic-Tac-Toe ---------- */
  const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const TX = i => (i % 3 - 1) * 2.4, TZ = i => (Math.floor(i / 3) - 1) * 2.4;
  GM.ttt = {
    build() {
      base(0x14213d); cam.position.set(0, 10.5, 6.5); cam.lookAt(0, 0, .3);
      mesh(new T.BoxGeometry(9, .3, 9), mat(0x23324d), 0, -.2, 0);
      const lm = new T.MeshBasicMaterial({ color: 0x7aa2ff });
      [-1.2, 1.2].forEach(p => { mesh(new T.BoxGeometry(.14, .1, 7.4), lm, p, .02, 0); mesh(new T.BoxGeometry(7.4, .1, .14), lm, 0, .02, p); });
      this.cells = [];
      for (let i = 0; i < 9; i++) { const p = ghost(new T.PlaneGeometry(2.3, 2.3)); p.rotation.x = -Math.PI / 2; p.position.set(TX(i), .1, TZ(i)); p.userData.i = i; scene.add(p); this.cells.push(p); }
      this.pm = {};
    },
    clear() { clearGrp(); this.pm = {}; },
    reset: () => ({ b: Array(9).fill(-1), t: 0, w: null }),
    pick() { return this.cells; },
    move(i) {
      const s = G.st; if (s.w !== null || s.b[i] !== -1) return false;
      s.b[i] = s.t;
      const l = L3.find(l => l.every(k => s.b[k] === s.t));
      if (l) { s.w = s.t; s.line = l; } else if (s.b.every(x => x !== -1)) s.w = 'd'; else s.t = 1 - s.t;
      snd(420, .12, 'triangle', .2, 220);
      settle();
    },
    click(h) { const s = G.st, i = h.object.userData.i; if (s.t === G.me && s.w === null && s.b[i] === -1) { this.move(i); tx({ a: 'm', i }); } },
    recv(d) { if (d.a === 'm') this.move(d.i); },
    sync() {
      const s = G.st;
      s.b.forEach((v, i) => {
        let m = this.pm[i];
        if (v === -1) { if (m) { grp.remove(m); delete this.pm[i]; } return; }
        if (!m) {
          m = new T.Group();
          if (v === 0) { const xm = mat(0xff5a3c); [Math.PI / 4, -Math.PI / 4].forEach(r => { const b = mesh(new T.BoxGeometry(.4, .4, 1.9), xm, 0, 0, 0, m); b.rotation.y = r; }); }
          else mesh(new T.TorusGeometry(.7, .2, 12, 32), mat(0x2fd0b8), 0, 0, 0, m).rotation.x = Math.PI / 2;
          m.position.set(TX(i), .3, TZ(i)); m.scale.setScalar(.01); grp.add(m); this.pm[i] = m;
        }
        m.userData.ts = s.line && s.line.includes(i) ? 1.25 : 1;
      });
    },
    status() { stat(turnText(G.st), 'You are ' + (G.me ? 'O (teal)' : 'X (orange)')); }
  };

  /* ---------- Reversi ---------- */
  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const flips = (b, i, p) => {
    if (b[i] !== -1) return [];
    const r = Math.floor(i / 8), c = i % 8, out = [];
    DIRS.forEach(([dr, dc]) => {
      const line = []; let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === 1 - p) { line.push(rr * 8 + cc); rr += dr; cc += dc; }
      if (line.length && rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === p) out.push(...line);
    });
    return out;
  };
  const movesOf = (b, p) => b.map((_, i) => i).filter(i => flips(b, i, p).length);
  GM.rev = {
    build() {
      base(0x10261c); cam.position.set(0, 10.5, 7.5); cam.lookAt(0, 0, .3);
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
      x.fillStyle = '#1f7a45'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#0e4a28'; x.lineWidth = 3;
      for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); }
      mesh(new T.BoxGeometry(8.8, .4, 8.8), mat(0x5a3a1f), 0, -.25, 0);
      this.board = mesh(new T.PlaneGeometry(8, 8), new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) }), 0, -.04, 0);
      this.board.rotation.x = -Math.PI / 2; this.pm = {}; this.hints = [];
    },
    clear() { clearGrp(); this.pm = {}; },
    reset() {
      const b = Array(64).fill(-1); b[27] = 1; b[36] = 1; b[28] = 0; b[35] = 0;
      return { b, t: 0, w: null, note: '' };
    },
    pick() { return [this.board]; },
    move(i) {
      const s = G.st, f = flips(s.b, i, s.t);
      if (s.w !== null || !f.length) return false;
      s.b[i] = s.t; f.forEach(x => { s.b[x] = s.t; });
      const o = 1 - s.t; s.note = '';
      if (movesOf(s.b, o).length) s.t = o;
      else if (movesOf(s.b, s.t).length) s.note = who(o) + ' has no move and passes.';
      else { const c0 = s.b.filter(x => x === 0).length, c1 = s.b.filter(x => x === 1).length; s.w = c0 === c1 ? 'd' : c0 > c1 ? 0 : 1; }
      snd(260, .14, 'square', .12, 120);
      settle();
    },
    click(h) {
      const s = G.st, c = Math.floor(h.point.x + 4), r = Math.floor(h.point.z + 4), i = r * 8 + c;
      if (c < 0 || c > 7 || r < 0 || r > 7) return;
      if (s.t === G.me && s.w === null && flips(s.b, i, s.t).length) { this.move(i); tx({ a: 'm', i }); }
    },
    recv(d) { if (d.a === 'm') this.move(d.i); },
    sync() {
      const s = G.st;
      s.b.forEach((v, i) => {
        let m = this.pm[i];
        if (v === -1) { if (m) { grp.remove(m); delete this.pm[i]; } return; }
        if (!m) {
          m = new T.Mesh(new T.CylinderGeometry(.42, .42, .14, 32), [mat(0x888888), mat(0x15151a), mat(0xf4f4f4)]);
          m.position.set(i % 8 - 3.5, .12, Math.floor(i / 8) - 3.5); m.scale.setScalar(.01); m.userData.ts = 1; m.rotation.x = v ? Math.PI : 0;
          grp.add(m); this.pm[i] = m;
        }
        m.userData.rx = v ? Math.PI : 0;
      });
      this.hints.forEach(h => scene.remove(h)); this.hints = [];
      if (s.t === G.me && s.w === null) movesOf(s.b, s.t).forEach(i => {
        const h = mesh(new T.CircleGeometry(.14, 16), new T.MeshBasicMaterial({ color: 0xffe36a }), i % 8 - 3.5, .03, Math.floor(i / 8) - 3.5);
        h.rotation.x = -Math.PI / 2; this.hints.push(h);
      });
    },
    status() {
      const s = G.st, n0 = s.b.filter(x => x === 0).length, n1 = s.b.filter(x => x === 1).length;
      stat(turnText(s), '⚫ ' + n0 + '   ⚪ ' + n1 + '   (you are ' + (G.me ? '⚪' : '⚫') + ')' + (s.note ? ' · ' + s.note : ''));
    }
  };

  /* ---------- 3D Stadium Cricket: both players bat AND bowl, swap each innings ---------- */
  const TEAM = [0x19b8a6, 0xf2a93b], MAXB = 18, MAXW = 3;
  const SN = ['Defend', 'Single', 'Four', 'Six'], DN = ['Yorker', 'Bouncer', 'Spin'], RUNS = [0, 1, 4, 6];
  const SB = ['🛡 Defend', '1️⃣ Single', '4️⃣ Four', '6️⃣ Six'], DB = ['🎯 Yorker', '⚡ Bouncer', '🌀 Spin'];
  const TAB = [[[.03, 0], [.03, 0], [.02, 0]], [[.04, .95], [.08, .85], [.06, .90]], [[.25, .35], [.20, .50], [.20, .55]], [[.35, .20], [.30, .50], [.28, .45]]];
  const DL = [{ pb: .9, hb: .1, ye: .1 }, { pb: .55, hb: .5, ye: 1.5 }, { pb: .65, hb: .45, ye: .5 }];
  const BANNER = { w: 'WICKET! 💥', 6: 'SIX! 🔥', 4: 'FOUR! 🏏', 1: '1 RUN', 0: 'DOT BALL' };
  const ov = b => Math.floor(b / 6) + '.' + b % 6, ease = u => 1 - (1 - u) * (1 - u);
  GM.cr = {
    build() {
      base(0x1f2a5a);
      const sc = document.createElement('canvas'); sc.width = 4; sc.height = 256; const x = sc.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
      [[0, '#1f2a5a'], [.45, '#7a4a8a'], [.8, '#f08a6a'], [1, '#f6c27a']].forEach(a => gr.addColorStop(a[0], a[1]));
      x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
      scene.background = new T.CanvasTexture(sc); scene.fog = new T.Fog(0xe8a37a, 60, 150);
      cam.fov = 52; cam.position.set(5, 6.5, 19); this.look = new T.Vector3(0, 1, -2); this.want = new T.Vector3(0, 1, -2);
      // striped outfield, rope, pitch
      const c = document.createElement('canvas'); c.width = 8; c.height = 2; const cx = c.getContext('2d');
      cx.fillStyle = '#46923a'; cx.fillRect(0, 0, 8, 1); cx.fillStyle = '#5db04d'; cx.fillRect(0, 1, 8, 1);
      const tex = new T.CanvasTexture(c); tex.magFilter = T.NearestFilter; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 12);
      mesh(new T.CircleGeometry(90, 64), new T.MeshLambertMaterial({ map: tex }), 0, 0, 0).rotation.x = -Math.PI / 2;
      mesh(new T.RingGeometry(29.9, 30.2, 96), new T.MeshBasicMaterial({ color: 0xffffff }), 0, .03, 0).rotation.x = -Math.PI / 2;
      mesh(new T.BoxGeometry(3.05, .03, 21.4), mat(0xd9b77a), 0, .015, 0);
      [-9, 9].forEach(z => mesh(new T.BoxGeometry(3.05, .035, .08), mat(0xffffff), 0, .03, z));
      // ad boards
      const a = document.createElement('canvas'); a.width = 1024; a.height = 64; const ax = a.getContext('2d');
      [['#c8242b', 'HIDDEN BONDING'], ['#2f6fdb', 'SIX!'], ['#f2b84b', 'FLOODLIGHTS'], ['#2fa86a', 'HOWZAT']].forEach((v, i) => {
        ax.fillStyle = v[0]; ax.fillRect(i * 256, 0, 256, 64); ax.fillStyle = '#fff'; ax.font = '700 32px Arial'; ax.textAlign = 'center'; ax.fillText(v[1], i * 256 + 128, 43);
      });
      const adT = new T.CanvasTexture(a); adT.wrapS = T.RepeatWrapping; adT.repeat.x = -8;
      mesh(new T.CylinderGeometry(33, 33, 1.2, 96, 1, true), new T.MeshBasicMaterial({ map: adT, side: T.BackSide }), 0, .6, 0);
      // stands, roof, crowd, floodlights
      mesh(new T.CylinderGeometry(50, 34, 12, 64, 1, true), new T.MeshLambertMaterial({ color: 0x2b3550, side: T.DoubleSide }), 0, 6, 0);
      mesh(new T.RingGeometry(44, 56, 64), new T.MeshLambertMaterial({ color: 0x1d2540, side: T.DoubleSide }), 0, 14, 0).rotation.x = -Math.PI / 2;
      const N = 800, cm = new T.InstancedMesh(new T.BoxGeometry(.62, 1.1, .45), new T.MeshLambertMaterial(), N), cc = new T.Color(), sh = [0xe0452f, 0xf2b84b, 0x2f6fdb, 0xfbf6e8, 0x2fa86a, 0xb455d6, 0xff8fa3];
      this.cp = []; this.dm = new T.Object3D(); this.cm = cm;
      for (let i = 0; i < N; i++) { const an = Math.random() * 6.283, r = rand(35, 49); this.cp.push([Math.sin(an) * r, (r - 34) / 16 * 12 + .6, -Math.cos(an) * r, Math.random() * 6]); cm.setColorAt(i, cc.setHex(sh[i % 7])); }
      scene.add(cm); this.crowd(0, 0);
      [[-37, -37], [37, -37], [-37, 37], [37, 37]].forEach(([px, pz]) => {
        mesh(new T.CylinderGeometry(.4, .6, 28, 6), mat(0x555a66), px, 14, pz);
        mesh(new T.BoxGeometry(7, 3.2, .6), new T.MeshBasicMaterial({ color: 0xfff4c8 }), px, 29, pz).lookAt(0, 12, 0);
        mesh(new T.PlaneGeometry(14, 8), new T.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: .18, depthWrite: false }), px, 29, pz).lookAt(0, 29, 0);
      });
      // stumps and people
      this.stumps = [];
      [-10, 10].forEach(z => [-.11, 0, .11].forEach(sx => { const s = mesh(new T.CylinderGeometry(.03, .03, .72, 8), mat(0xf3e6c4), sx, .36, z); if (z > 0) { s.home = s.position.clone(); this.stumps.push(s); } }));
      this.mBat = mat(TEAM[0]); this.mFld = mat(TEAM[1]);
      const skin = mat(0xe0b48a), white = mat(0xf4f4f4);
      const person = (px, pz, m, ry) => {
        const g = new T.Group(); g.position.set(px, 0, pz); g.rotation.y = ry || 0; scene.add(g);
        mesh(new T.CylinderGeometry(.2, .24, .75, 10), m, 0, 1.05, 0, g); mesh(new T.SphereGeometry(.16, 12, 10), skin, 0, 1.62, 0, g);
        mesh(new T.CylinderGeometry(.09, .09, .7, 8), white, -.12, .35, 0, g); mesh(new T.CylinderGeometry(.09, .09, .7, 8), white, .12, .35, 0, g);
        g.arm = new T.Group(); g.arm.position.set(.26, 1.38, 0); mesh(new T.CylinderGeometry(.06, .06, .6, 8), m, 0, -.3, 0, g.arm); g.add(g.arm);
        return g;
      };
      this.batter = person(-.35, 9.2, this.mBat, Math.PI);
      this.bat = new T.Group(); this.bat.position.set(.2, 1.0, .3); mesh(new T.BoxGeometry(.13, .85, .05), mat(0xd8b46a), 0, -.35, 0, this.bat); this.batter.add(this.bat);
      this.bowler = person(0, -12, this.mFld);
      const k = person(-.1, 12.6, this.mFld, Math.PI); k.scale.y = .75;
      this.fl = [];
      for (let i = 0; i < 8; i++) { const an = i * .8 - 2.8, r = 14 + (i % 3) * 7, f = person(Math.sin(an) * r, -Math.cos(an) * r * .8, this.mFld); f.lookAt(0, 0, 0); this.fl.push(f); }
      this.ball = mesh(new T.SphereGeometry(.13, 12, 10), new T.MeshBasicMaterial({ color: 0xe02430 }), 0, 2, 0);
      this.blob = mesh(new T.CircleGeometry(.15, 12), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4 }), 0, .03, 0); this.blob.rotation.x = -Math.PI / 2;
      this.ball.visible = this.blob.visible = false; this.anim = null; this.cheerT = 0; this.shake = 0;
    },
    crowd(t, amp) {
      this.cp.forEach((c, i) => { const y = c[1] + Math.abs(Math.sin(t * 9 + c[3])) * amp; this.dm.position.set(c[0], y, c[2]); this.dm.lookAt(0, y, 0); this.dm.updateMatrix(); this.cm.setMatrixAt(i, this.dm.matrix); });
      this.cm.instanceMatrix.needsUpdate = true;
    },
    fit(a) { cam.fov = a < 1 ? 78 : 52; cam.updateProjectionMatrix(); },
    reset() {
      const f = (G.seed || 0) % 2;
      const s = { inn: 1, bat: f, runs: [0, 0], wk: [0, 0], balls: [0, 0], p: [null, null], target: 0, w: null, log: 'Toss: ' + who(f) + (f === G.me ? ' bat' : ' bats') + ' first. Mix up your shots and deliveries!' };
      s.d = { runs: [0, 0], wk: [0, 0], balls: [0, 0], bat: f, inn: 1, target: 0, log: s.log };
      if (this.anim) { this.anim = null; this.pose(); }
      return s;
    },
    pose() {
      this.bowler.position.z = -12; this.bowler.arm.rotation.x = 1.2; this.bat.rotation.y = -.3;
      this.stumps.forEach(s => { s.position.copy(s.home); s.rotation.set(0, 0, 0); });
      this.ball.visible = this.blob.visible = false; this.want.set(0, 1, -2);
    },
    dsync() { const s = G.st; s.d = { runs: s.runs.slice(), wk: s.wk.slice(), balls: s.balls.slice(), bat: s.bat, inn: s.inn, target: s.target, log: s.log }; },
    status() {
      const d = G.st.d, me = G.me, sc = i => (d.bat === i ? '🏏 ' : '⚾ ') + who(i) + ' ' + d.runs[i] + '/' + d.wk[i] + ' (' + ov(d.balls[i]) + ')';
      stat(sc(me) + '  ·  ' + sc(1 - me), d.log + (d.inn === 2 && G.st.w === null ? ' · Need ' + (d.target - d.runs[d.bat]) + ' from ' + (MAXB - d.balls[d.bat]) + ' balls' : ''));
    },
    ctl() {
      const s = G.st, c = $('gC'); c.textContent = '';
      (s.d.bat === G.me ? SB : DB).forEach((l, n) => {
        const b = document.createElement('button'); b.textContent = l;
        b.disabled = !!this.anim || s.w !== null || s.p[G.me] !== null;
        b.onclick = () => { this.pick(G.me, n); tx({ a: 'p', n }); this.ctl(); };
        c.append(b);
      });
      if (!this.anim && s.w === null) { const t = document.createElement('div'); t.style.cssText = 'width:100%;text-align:center;font-size:.85rem'; t.textContent = (s.d.bat === G.me ? '🏏 You are batting: pick a shot' : '⚾ You are bowling: pick a delivery') + (s.p[G.me] !== null ? ' (waiting for ' + G.peerName + '…)' : ''); c.prepend(t); }
    },
    recv(d) { if (d.a === 'p') this.pick(1 - G.me, d.n); },
    pick(who2, n) {
      const s = G.st; s.p[who2] = n;
      if (s.p[0] === null || s.p[1] === null) return;
      const bt = s.bat, sh = s.p[bt], dl = s.p[1 - bt], pre = s.balls[0] + s.balls[1];
      s.p = [null, null];
      const u = rng((G.seed || 1) * 31 + pre * 977 + 13)(), [po, ps] = TAB[sh][dl];
      let t;
      if (u < po) { s.wk[bt]++; t = 'WICKET!'; } else if (u < po + ps) { s.runs[bt] += RUNS[sh]; t = RUNS[sh] === 6 ? 'SIX!' : RUNS[sh] === 4 ? 'FOUR!' : RUNS[sh] + ' run'; } else t = 'Dot ball';
      s.balls[bt]++; s.log = SN[sh] + ' vs ' + DN[dl] + ' → ' + t;
      const end = s.balls[bt] >= MAXB || s.wk[bt] >= MAXW;
      if (s.inn === 1) { if (end) { s.inn = 2; s.bat = 1 - bt; s.target = s.runs[bt] + 1; s.log += ' · Innings over ' + s.runs[bt] + '/' + s.wk[bt] + '. Target ' + s.target; } }
      else if (s.runs[bt] >= s.target) s.w = bt;
      else if (end) s.w = s.runs[bt] === s.target - 1 ? 'd' : 1 - bt;
      const o = t === 'WICKET!' ? 'w' : t === 'SIX!' ? 6 : t === 'FOUR!' ? 4 : t === '1 run' ? 1 : 0;
      this.start({ k: pre + 1 + s.inn * 100, sh, dl, o });
      this.ctl();
    },
    start(ev) {
      this.pose();
      const u = (ev.k * 0.7548776662) % 1, a = (u * 2 - 1) * 1.3, rad = ev.o === 6 ? 46 : 30.5;
      this.anim = Object.assign({ t0: performance.now(), D: { w: 1.2, 0: .7, 1: 1.1, 4: 1.6, 6: 2 }[ev.o], shown: false,
        tx: ev.o === 1 ? a * 6 : Math.sin(a) * rad, tz: ev.o === 1 ? 0 : -Math.cos(a) * rad }, ev);
      snd(150, .25, 'sine', .06, 120);
    },
    play(now) {
      const A = this.anim, t = (now - A.t0) / 1000, o = A.o, P = DL[A.dl], B = this.ball;
      const k = (p, q) => Math.min(1, Math.max(0, (t - p) / (q - p)));
      this.bowler.position.z = -14 + 3.6 * k(0, .55); this.bowler.arm.rotation.x = 1.2 - 4 * k(.3, .62);
      this.bat.rotation.y = -.3 + (A.sh === 0 ? .6 : 2.2) * k(1.1, 1.35);
      let x = 0, y = 0, z = 0, vis = false;
      if (t >= .5 && t < 1.25) {
        const p = (t - .5) / .75; vis = true; z = -9.2 + 18.4 * p;
        if (p < P.pb) y = .11 + 2 * (1 - p / P.pb); else { const q = (p - P.pb) / (1 - P.pb); y = .11 + P.ye * q + 4 * P.hb * q * (1 - q); }
        x = A.dl === 2 ? .7 * Math.sin(p * Math.PI) : 0;
      } else if (t >= 1.25) {
        vis = true;
        if (!A.shown) {
          A.shown = true; const bn = $('gBn'); bn.textContent = BANNER[o]; bn.classList.remove('on'); void bn.offsetWidth; bn.classList.add('on');
          if (o === 'w') { this.shake = .5; snd(220, .5, 'sawtooth', .18, 80); } else if (o >= 4) { this.shake = .3; this.cheerT = 2.2; burst(0, 6, -10); snd(200, .12, 'square', .25, 60); cheer(); } else snd(180, .1, 'square', .15, 70);
        }
        const u = k(1.25, 1.25 + A.D), e = ease(u), sy = P.ye + .11;
        if (o === 0) { z = 9.2 + 3.8 * e; y = sy * (1 - e) + .8 * e; }
        else if (o === 'w') {
          z = 9.2 + 2.3 * e; y = .3;
          this.stumps.forEach((s, i) => { s.position.set(s.home.x + (i - 1) * .7 * e, s.home.y + 6 * u * (1 - u), s.home.z + 2.2 * e); s.rotation.set(2.5 * e * (i + 1), 0, 3 * e * (i - 1)); });
        } else {
          x = A.tx * e; z = 9.2 + (A.tz - 9.2) * e;
          y = o === 6 ? sy * (1 - u) + .11 * u + 64 * u * (1 - u) : .11 + .25 * Math.abs(Math.sin(u * 14)) * (1 - u);
          if (o >= 4) this.want.set(x * .5, 1 + y * .3, z * .4 - 1);
        }
      }
      B.visible = this.blob.visible = vis; B.position.set(x, y, z); this.blob.position.set(x, .03, z); this.blob.scale.setScalar(Math.max(.3, 1.2 - y * .1));
      if (t > 1.25 + A.D + .5) {
        this.anim = null; $('gBn').classList.remove('on'); this.pose(); this.dsync(); this.status(); this.ctl();
        const s = G.st;
        if (s.w !== null && !s.shown) { s.shown = 1; if (s.w === G.me) { burst(0, 5, 0); cheer(); } setTimeout(() => { if (G && G.st === s) over(res(s) + ' ' + s.runs[0] + '/' + s.wk[0] + ' vs ' + s.runs[1] + '/' + s.wk[1]); }, 900); }
      }
    },
    tick(dt, t) {
      const s = G.st, bt = s.d.bat;
      this.mBat.color.setHex(TEAM[bt]); this.mFld.color.setHex(TEAM[1 - bt]);
      cam.position.x = 5 + Math.sin(t / 3) * .9; cam.position.y = 6.5 + (this.shake > 0 ? rand(-1, 1) * this.shake * .4 : 0); this.shake = Math.max(0, this.shake - dt * 1.5);
      this.fl.forEach((f, i) => { f.position.y = Math.abs(Math.sin(t * 2 + i)) * .04; });
      if (this.anim) this.play(performance.now());
      if (this.cheerT > 0) { this.cheerT -= dt; this.crowd(t, Math.min(this.cheerT, 1) * .8); }
      this.look.lerp(this.want, .06); cam.lookAt(this.look);
    }
  };
})();
