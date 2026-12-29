const ROWH = 16,
  HOME = 0,
  ISLE = 6,
  FARSIDE = 12,
  rowY = r => 268 - r * ROWH,
  rowKind = r => (r === HOME || r === ISLE || r === FARSIDE ? 'bank' : r < ISLE ? 'road' : 'river');
const CARWIDTHS = { plow: 46, truck: 54, sled: 40, goosecar: 30, cart: 26 },
  HOPTIME = 9;
function layRoad() {
  const r = G.round,
    q = rnd(r * 977 + 3),
    s = Math.min(1.9, toughSpeed() * (0.82 + r * 0.1)),
    lanes = [],
    flip = r % 2 ? 1 : -1;
  for (let i = 1; i <= 11; i++) {
    if (i === ISLE) continue;
    const road = i < ISLE,
      dir = (i % 2 ? 1 : -1) * flip,
      L = { row: i, dir, things: [] };
    if (road) {
      const k = ['cart', 'truck', 'goosecar', 'plow', 'sled'][(i + r) % 5];
      L.v = dir * s * { cart: 0.75, truck: 0.55, goosecar: 1.05, plow: 0.45, sled: 1.2 }[k];
      const n = k === 'sled' || k === 'plow' ? 2 : 3,
        gap = 292 / n;
      for (let j = 0; j < n; j++)
        L.things.push({ k, w: CARWIDTHS[k], x: j * gap + q() * (gap - CARWIDTHS[k] - 46) });
    } else {
      const w = [70, 54, 84, 60, 74][(i + r) % 5] - Math.min(14, r * 2),
        n = 3;
      L.v = dir * s * [0.5, 0.72, 0.42, 0.62, 0.55][(i + r) % 5];
      for (let j = 0; j < n; j++)
        L.things.push({
          k: (i + r) % 3 === 0 ? 'cane' : 'floe',
          w,
          x: (j * 292) / n + q() * 12,
          thin: r > 1 && j === 1 && (i + r) % 3 !== 0,
        });
    }
    lanes.push(L);
  }
  bw = {
    road: 1,
    lanes,
    me: { x: 112, row: 0, from: 0, hop: 0, span: 1, dir: 'up', safe: 0 },
    far: 0,
    trips: 0,
    need: G.game === 'cross' ? Math.min(4, 1 + Math.ceil(r / 2)) : 1,
    home: G.game === 'cross',
    has: false,
    sec: 0,
    walkers: [],
    sweets: [],
  };
  for (const row of [ISLE, ISLE])
    bw.walkers.push({
      k: ['pip', 'cook'][bw.walkers.length],
      row,
      x: 40 + bw.walkers.length * 110,
      dir: 1,
      t: 0,
    });
  for (let i = 0; i < 4; i++) bw.sweets.push({ row: [2, 4, ISLE, 5][i], x: 24 + Math.floor(q() * 11) * 16 });
  spawnFrog(0);
  f.inv = 0;
  seatRoad();
}
const hopK = m => (m.hop > 0 ? 1 - m.hop / (HOPTIME + (m.span > 1 ? 5 : 0)) : 1);
function roadXY(m) {
  const k = hopK(m),
    y = rowY(m.from) + (rowY(m.row) - rowY(m.from)) * k;
  return [m.x, y - Math.sin(k * Math.PI) * (m.span > 1 ? 14 : 6) * (m.hop > 0 ? 1 : 0)];
}
function seatRoad() {
  [f.x, f.y] = roadXY(bw.me);
}
const laneOf = row => bw.lanes.find(l => l.row === row),
  thingAt = (row, x) => {
    const L = laneOf(row);
    return L && L.things.find(t => !(t.gone > 0) && x > t.x - 4 && x < t.x + t.w + 4);
  };
function stepRoad() {
  const b = bw,
    m = b.me;
  b.sec++;
  if (f.inv > 0) f.inv--;
  if (m.wait > 0) m.wait--;
  for (const L of b.lanes)
    for (const t of L.things) {
      t.x += L.v;
      const all = 292;
      if (L.v > 0 && t.x > W + 12) t.x -= all;
      if (L.v < 0 && t.x + t.w < -12) t.x += all;
      if (t.gone > 0) t.gone--;
      if (t.thin && t.on > 0 && !(t.gone > 0)) {
        const riding = m.row === L.row && !m.hop && thingAt(L.row, m.x) === t;
        t.on = riding ? t.on + 1 : Math.max(0, t.on - 1);
        if (t.on === 40) Snd.sfx('tick');
        if (t.on > 95) {
          t.gone = 200;
          t.on = 0;
          Snd.sfx('smash');
          burst(t.x + t.w / 2, rowY(L.row) - 6, ['#fcfcfc', '#a9dcff'], 12, 1.6);
        }
      }
    }
  for (const w of b.walkers) {
    w.t++;
    w.x += w.dir * 0.35;
    if (w.x < 14 || w.x > 210) w.dir *= -1;
  }
  if (m.hop > 0) {
    m.hop--;
    m.x += (m.goal - m.x) / (m.hop + 1);
    if (!m.hop) {
      m.from = m.row;
      touchdown();
      if (G.state !== 'play') return;
    }
  } else if (laneOf(m.row) && rowKind(m.row) === 'river') {
    m.x += laneOf(m.row).v;
    if (m.x < 6 || m.x > W - 6) {
      if (sink('THE RIVER')) return;
    } else if (!thingAt(m.row, m.x)) {
      if (sink('THE COLD RIVER')) return;
    } else {
      const t = thingAt(m.row, m.x);
      if (t.thin && !t.on) t.on = 1;
    }
  }
  const ways = ['up', 'down', 'left', 'right'],
    now = ways.find(k => hit[k]) || (!(m.wait > 0) && !m.hop && ways.find(k => key[k]));
  if (now) m.next = now;
  if (hit.jump) m.leap = 10;
  else if (m.leap > 0) m.leap--;
  if (!m.hop && !m.tongue && (m.next || m.leap > 0)) {
    const long = m.leap > 0,
      k = m.next || (long ? m.dir : '');
    m.next = null;
    m.leap = 0;
    if (k) hopTo(k, long ? 2 : 1);
  }
  if (hit.tongue && !m.tongue && !m.hop) {
    m.tongue = { t: 0 };
    Snd.sfx('lick');
  }
  if (m.tongue && ++m.tongue.t > 14) m.tongue = null;
  if (m.tongue && m.tongue.t < 10) {
    const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[m.dir],
      n = Math.min(m.tongue.t * 5, 30);
    for (const o of [...b.walkers, ...b.sweets])
      if (!o.dead && Math.abs(o.x - m.x - dx * n) < 14 && Math.abs(rowY(o.row) - rowY(m.row) - dy * n) < 12)
        nab(o);
  }
  for (const o of b.sweets) if (!o.dead && o.row === m.row && Math.abs(o.x - m.x) < 11 && m.hop < 3) nab(o);
  b.sweets = b.sweets.filter(o => !o.dead);
  b.walkers = b.walkers.filter(o => !o.dead);
  const kk = hopK(m),
    at =
      m.hop > 0
        ? m.span > 1
          ? kk > 0.72
            ? m.row
            : kk < 0.2
              ? m.from
              : -1
          : kk > 0.5
            ? m.row
            : m.from
        : m.row,
    L = laneOf(at);
  if (L && rowKind(at) === 'road' && !(f.inv > 0)) {
    const c = L.things.find(t => m.x + 4 > t.x && m.x - 4 < t.x + t.w);
    if (c) {
      m.flat = 1;
      m.hop = 0;
      ouch(
        {
          plow: 'A SNOWPLOW',
          truck: 'THE EGGNOG TRUCK',
          sled: 'A RACING SLED',
          goosecar: 'A PATROL CAR',
          cart: 'A SOUP CART',
        }[c.k],
        'FLATTENED BY',
      );
      return;
    }
  }
  if (b.won && ++b.won > 60) {
    sceneDone(Math.max(500, Math.round((b.need * (b.home ? 40 : 30) - b.sec / 60) * 40) + 500));
    return;
  }
  seatRoad();
  stepBits();
}
function hopTo(k, n) {
  const m = bw.me;
  if (bw.won) return;
  m.dir = k;
  const dy = k === 'up' ? n : k === 'down' ? -n : 0,
    dx = k === 'left' ? -ROWH * n : k === 'right' ? ROWH * n : 0,
    row = clamp(m.row + dy, HOME, FARSIDE);
  if (row === m.row && !dx) {
    m.wait = 8;
    return;
  }
  m.from = m.row;
  m.row = row;
  m.goal = clamp(m.x + dx, 10, W - 10);
  m.span = dx ? 1 : Math.abs(row - m.from);
  if (dx && n > 1) m.span = 2;
  m.hop = HOPTIME + (m.span > 1 ? 5 : 0);
  m.wait = m.hop + 5;
  Snd.sfx(n > 1 ? 'jump' : 'hop');
}
function touchdown() {
  const b = bw,
    m = b.me;
  if (rowKind(m.row) === 'river' && !thingAt(m.row, m.x)) {
    sink('THE COLD RIVER');
    return;
  }
  if (m.row > b.far) {
    add((m.row - b.far) * 20);
    b.far = m.row;
  }
  if (rowKind(m.row) === 'bank') m.safe = m.row;
  if (m.row === FARSIDE && !b.has) {
    if (b.home) {
      b.has = true;
      Snd.sfx('gulp');
      add(300);
      pop(m.x, rowY(m.row) - 22, 'NOW HOP IT HOME', '#5cf0d0');
    } else won();
  }
  if (m.row === HOME && b.has) {
    b.has = false;
    b.trips++;
    b.far = 0;
    add(700);
    burst(m.x, rowY(0) - 8, ['#5cf0d0', '#e8283c', '#fcfcfc'], 16, 2);
    Snd.sfx('gift');
    if (b.trips >= b.need) won();
    else {
      pop(m.x, rowY(0) - 24, b.need - b.trips + ' MORE TO GO', '#fcd840');
      for (const L of b.lanes) L.v *= 1.08;
    }
  }
}
function won() {
  bw.won = 1;
  f.inv = 999;
  Snd.sfx('key');
  burst(bw.me.x, rowY(bw.me.row) - 8, ['#fcd840', '#54e868', '#fcfcfc'], 20, 2.2);
}
function sink(why) {
  const m = bw.me;
  if (f.inv > 0 && bw.won) return false;
  m.wet = 1;
  m.hop = 0;
  burst(m.x, rowY(m.row) - 4, ['#a9dcff', '#fcfcfc', '#58a8ff'], 16, 1.8);
  ouch(why, 'SPLASH! YOU FELL IN');
  return true;
}
function nab(o) {
  o.dead = 1;
  const y = rowY(o.row);
  if (o.k) {
    const p = DUCKS[o.k].pts;
    add(p);
    G.eaten++;
    pop(o.x, y - 18, p);
    Snd.sfx('gulp');
    burst(o.x, y - 8, ['#fcd840', '#fcfcfc'], 9);
    tick(DUCKS[o.k].name + ': ' + DUCKS[o.k].crime);
  } else {
    add(50);
    pop(o.x, y - 14, '50');
    Snd.sfx('gift');
  }
}
SCENES.cross = {
  card: () => ({
    shelf: 'cross',
    name: 'HOP THE ROAD',
    sec: G.game === 'cross' ? 'BRING THE PRESENTS HOME' : 'THE GETAWAY',
    tip: ['ONE PRESS IS ONE HOP.', 'JUMP HOPS TWO. RIDE THE', 'ICE OVER THE RIVER.'],
    grow: G.game === 'cross' ? 'FASTER AFTER EVERY TRIP' : 'FASTER EVERY ROUND',
    song: 'wish',
    win: G.game === 'cross' ? 'ALL HOME!' : 'CLEAN GETAWAY!',
  }),
  start: layRoad,
  step: stepRoad,
  draw: drawRoad,
  tense: () => false,
  spot() {
    const b = bw,
      m = b.me;
    Object.assign(m, {
      row: m.safe,
      from: m.safe,
      x: 112,
      hop: 0,
      flat: 0,
      wet: 0,
      tongue: null,
      next: null,
      leap: 0,
      dir: b.has ? 'down' : 'up',
    });
    spawnFrog(0);
    f.inv = 70;
    seatRoad();
  },
  verb: () => 'Lick',
  status() {
    const b = bw,
      m = b.me,
      t = laneOf(m.row) && thingAt(m.row, m.x);
    if (t && t.thin && t.on > 0)
      return { s: 'THIN ICE! HOP OFF', c: '#a83018', left: clamp(1 - t.on / 95, 0.05, 1) };
    return b.won
      ? null
      : b.home
        ? b.has
          ? { s: 'HOP IT HOME', c: '#1b7a34', left: 1 }
          : { s: 'GET A PRESENT: ' + b.trips + ' OF ' + b.need, c: '#24508c', left: 1 }
        : { s: 'GET TO THE SLEIGH', c: '#1b7a34', left: 1 };
  },
};

let roadArt = null;
function roadBack() {
  if (roadArt) return roadArt;
  const [c, x] = mk(W, H),
    r = rnd(5);
  x.fillStyle = '#101638';
  x.fillRect(0, 0, W, H);
  const band = (a, b, col) => {
    x.fillStyle = col;
    x.fillRect(0, rowY(b) - ROWH + 4, W, (b - a + 1) * ROWH);
  };
  band(1, 5, '#3a3f5c');
  band(7, 11, '#1c4a94');
  for (const row of [HOME, ISLE, FARSIDE]) {
    const y = rowY(row) - ROWH + 4,
      h = row === HOME ? 40 : ROWH;
    x.fillStyle = '#dce8fa';
    x.fillRect(0, y, W, h);
    x.fillStyle = '#fcfcfc';
    for (let k = 0; k < W; k++) x.fillRect(k, y - ((k * 7) % 5 < 2 ? 1 : 0), 1, 3);
    x.fillStyle = '#b4cbe8';
    for (let k = 0; k < 30; k++) x.fillRect(Math.floor(r() * W), y + 4 + Math.floor(r() * (h - 6)), 3, 1);
  }
  {
    const y = rowY(FARSIDE) - ROWH + 4;
    x.fillStyle = '#dce8fa';
    x.fillRect(0, 24, W, y - 24);
    for (let k = 0; k < 8; k++)
      pine(x, 14 + k * 29, y + 1 - (k % 2) * 5, 34 + ((k * 13) % 14), '#0f4038', '#1f7a50', k % 3 === 0);
  }
  x.fillStyle = '#f2d35a';
  for (let i = 1; i < 5; i++) for (let k = 4; k < W; k += 26) x.fillRect(k, rowY(i) - ROWH + 3, 14, 2);
  x.fillStyle = '#4a5070';
  for (let k = 0; k < 60; k++) x.fillRect(Math.floor(r() * W), rowY(5) - 10 + Math.floor(r() * 76), 2, 1);
  x.fillStyle = '#2c62b4';
  for (let k = 0; k < 70; k++) x.fillRect(Math.floor(r() * W), rowY(11) - 10 + Math.floor(r() * 76), 6, 1);
  return (roadArt = c);
}
function drawCar(t, y, dir) {
  const x = Math.round(t.x),
    w = t.w,
    R1 = (a, b, c, d, col) => {
      cx.fillStyle = col;
      cx.fillRect(dir > 0 ? x + a : x + w - a - c, y + b, c, d);
    };
  cx.fillStyle = 'rgba(6,5,20,.35)';
  cx.fillRect(x + 1, y, w, 3);
  for (const a of [5, w - 11]) R1(a, -3, 6, 4, '#0b0a14');
  if (t.k === 'plow') {
    R1(0, -13, w - 8, 11, '#0b0a14');
    R1(1, -12, w - 10, 9, '#fc8c28');
    R1(w - 22, -12, 10, 9, '#20388c');
    R1(w - 20, -10, 6, 5, '#a9dcff');
    R1(w - 7, -15, 5, 16, '#0b0a14');
    R1(w - 6, -14, 3, 14, '#fcd840');
    R1(w - 3, -7, 4, 7, '#fcfcfc');
    if ((G.t >> 3) % 2) R1(12, -15, 4, 3, '#ff4458');
  } else if (t.k === 'truck') {
    R1(0, -14, w - 15, 12, '#0b0a14');
    R1(1, -13, w - 17, 10, '#f6e6c4');
    R1(4, -10, w - 24, 4, '#b87444');
    if (w > 50) text(cx, 'NOG', x + (dir > 0 ? 7 : w - 31), y - 12, '#70401f');
    R1(w - 15, -11, 14, 9, '#0b0a14');
    R1(w - 14, -10, 12, 7, '#e8283c');
    R1(w - 8, -9, 5, 4, '#a9dcff');
  } else if (t.k === 'sled') {
    R1(0, -2, w - 14, 2, '#d89420');
    R1(2, -8, 17, 6, '#981030');
    R1(3, -7, 15, 4, '#e8283c');
    R1(19, -4, w - 30, 1, '#b87444');
    put('cook1', x + (dir > 0 ? 10 : w - 10), y - 3, dir < 0);
    put('pip' + (1 + ((G.t >> 2) % 2)), x + (dir > 0 ? w - 8 : 8), y + 1, dir < 0);
  } else if (t.k === 'goosecar') {
    R1(0, -9, w, 7, '#0b0a14');
    R1(1, -8, w - 2, 5, '#3c6cf0');
    R1(6, -13, w - 13, 6, '#0b0a14');
    R1(7, -12, w - 15, 5, '#a9dcff');
    R1(w - 3, -7, 2, 2, '#fcd840');
    R1(12, -15, 3, 2, (G.t >> 3) % 2 ? '#ff4458' : '#58a8ff');
  } else {
    R1(0, -10, w, 8, '#0b0a14');
    R1(1, -9, w - 2, 6, '#1f9c62');
    R1(3, -14, w - 6, 5, '#7c829c');
    R1(5, -14, w - 10, 2, '#fc8c28');
    if (!calm) {
      cx.fillStyle = 'rgba(252,252,252,.6)';
      cx.fillRect(x + w / 2 + Math.sin(G.t * 0.1) * 2, y - 19 - ((G.t >> 3) % 3), 2, 3);
    }
  }
}
function drawFloe(t, y) {
  const x = Math.round(t.x),
    w = t.w;
  if (t.gone > 0) {
    cx.fillStyle = '#a9dcff';
    for (let k = 4; k < w; k += 13) cx.fillRect(x + k, y - 5 + (k % 3), 4, 2);
    return;
  }
  if (t.k === 'cane') {
    cx.fillStyle = '#0c2858';
    cx.fillRect(x + 1, y, w - 2, 3);
    for (let k = 0; k < w; k++) {
      const e = k < 2 || k > w - 3 ? 2 : 0;
      cx.fillStyle = (k >> 3) % 2 ? '#e8283c' : '#fcfcfc';
      cx.fillRect(x + k, y - 11 + e, 1, 11 - e * 2);
      cx.fillStyle = 'rgba(80,0,40,.25)';
      cx.fillRect(x + k, y - 3 - e, 1, 3);
    }
    return;
  }
  const shake = t.thin && t.on > 40 && !calm ? (G.t >> 1) % 2 : 0;
  cx.fillStyle = '#0c2858';
  cx.fillRect(x + 3, y, w - 6, 3);
  cx.fillStyle = t.thin ? '#8cc4f0' : '#c8def4';
  cx.fillRect(x + shake, y - 9, w, 8);
  cx.fillRect(x + 3 + shake, y - 11, w - 6, 12);
  cx.fillStyle = t.thin ? '#b4dcfc' : '#fcfcfc';
  cx.fillRect(x + 3 + shake, y - 11, w - 6, 5);
  if (t.thin) {
    cx.fillStyle = '#3c6cb4';
    const n = 2 + Math.floor((t.on || 0) / 20);
    for (let k = 0; k < n; k++)
      for (let j = 0; j < 5; j++)
        cx.fillRect(x + 9 + ((k * 17) % (w - 18)) + (j % 2 ? 2 : 0) + j, y - 10 + j * 2, 2, 1);
  }
}
function drawRoad() {
  const b = bw,
    m = b.me,
    sx = !calm && G.shake ? Math.round(R(-2, 2)) : 0;
  cx.save();
  cx.translate(sx, 0);
  cx.drawImage(roadBack(), 0, 0);
  if (!calm) {
    cx.fillStyle = '#4c84d4';
    for (let k = 0; k < 14; k++)
      cx.fillRect(
        (k * 53 + (G.t >> 2) * (k % 2 ? 1 : -1) + 9999 * W) % W,
        rowY(7 + (k % 5)) - 6 + (k % 3) * 3,
        7,
        1,
      );
  }
  if (b.home) {
    const y = rowY(FARSIDE) - ROWH + 4;
    for (let i = 0; i < 7; i++) put('present', 24 + i * 30, y + 8);
    for (let i = 0; i < b.need; i++) {
      if (i < b.trips) put('present', 24 + i * 15, 278);
      else {
        cx.fillStyle = '#b4cbe8';
        cx.fillRect(19 + i * 15, 269, 10, 9);
      }
    }
  } else {
    put('sleigh', 112, rowY(FARSIDE) - 6);
    for (let i = 0; i < 5; i++) {
      cx.fillStyle = BULB[i];
      cx.fillRect(101 + i * 5, rowY(FARSIDE) - 14 - (i % 2), 2, 2);
    }
  }
  const riding = rowKind(m.row) === 'river' || rowKind(m.from) === 'river';
  for (const L of b.lanes.slice().reverse())
    if (rowKind(L.row) !== 'road')
      for (const t of L.things) if (t.x < W + 60 && t.x + t.w > -60) drawFloe(t, rowY(L.row));
  for (const o of b.sweets) drawMint(o.x, rowY(o.row) - 5);
  for (const w of b.walkers) put(w.k + (1 + ((w.t >> 3) % 2)), w.x, rowY(w.row), w.dir < 0);
  if (riding || m.row >= ISLE) drawHopper();
  for (const L of b.lanes.slice().reverse())
    if (rowKind(L.row) === 'road') {
      if (!riding && m.row === L.row + 1 && m.row < ISLE) drawHopper();
      for (const t of L.things) drawCar(t, rowY(L.row), L.dir);
    }
  if (!riding && m.row < ISLE) drawHopper();
  snow();
  for (const p of bits) {
    cx.fillStyle = p.c;
    cx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
  }
  cx.restore();
}
function drawHopper() {
  const b = bw,
    m = b.me,
    [x, y] = roadXY(m),
    dying = G.state === 'dying';
  if (dying) {
    if (m.wet) {
      for (let k = 0; k < 3; k++) {
        const n = (G.t * 0.6 + k * 9) % 27;
        cx.fillStyle = '#a9dcff';
        cx.fillRect(Math.round(x - n), Math.round(y - 4), Math.round(n * 2), 1);
      }
      if (G.t < 40)
        cx.drawImage(SPR.frog, 0, 0, 14, 10, Math.round(x - 7), Math.round(y - 12 + G.t * 0.2), 14, 10);
      return;
    }
    if (m.flat) {
      cx.drawImage(SPR.frog, Math.round(x - 11), Math.round(y - 5), 22, 6);
      stars(x, y - 10, 9);
      return;
    }
  }
  if (f.inv > 0 && !b.won && (G.t >> 2) % 2) return;
  const T = m.tongue,
    up = m.dir === 'up',
    dn = m.dir === 'down',
    n = T ? (T.t < 8 ? T.t : 14 - T.t) * 4 : 0;
  const lick2 = () => {
    if (!T) return;
    cx.fillStyle = '#c02850';
    if (up || dn) {
      cx.fillRect(Math.round(x) - 1, Math.round(up ? y - 14 - n : y - 6), 3, n);
      cx.fillStyle = '#fc7c9c';
      cx.fillRect(Math.round(x) - 3, Math.round(up ? y - 16 - n : y - 8 + n), 6, 5);
    } else {
      cx.fillRect(Math.round(m.dir === 'right' ? x + 5 : x - 5 - n), Math.round(y - 7), n, 3);
      cx.fillStyle = '#fc7c9c';
      cx.fillRect(Math.round(x + (m.dir === 'right' ? 4 + n : -8 - n)), Math.round(y - 9), 6, 6);
    }
  };
  cx.fillStyle = 'rgba(6,5,20,.35)';
  cx.fillRect(
    Math.round(x) - 6,
    Math.round(m.hop ? rowY(m.from) + (rowY(m.row) - rowY(m.from)) * hopK(m) : y) - 1,
    12,
    3,
  );
  if (up) lick2();
  put(
    m.hop ? (up ? 'frogClimb' : 'frogJump') : up ? 'frogClimb' : 'frog',
    x,
    y,
    m.dir === 'left' || (up && (m.row + (m.hop ? 1 : 0)) % 2),
  );
  if (!up) lick2();
  if (b.has) cx.drawImage(SPR.present, Math.round(x - 5), Math.round(y - 25));
}

REC[2] = 'cross';
GAMES.cross = {
  name: 'HOP THE ROAD',
  says: 'DO NOT GET FLATTENED',
  scene: 'cross',
  tip: ['ONE PRESS IS ONE HOP.', 'JUMP HOPS TWO. BRING THE', 'PRESENTS HOME.'],
  cast: ['frogJump', 'present'],
  pic(y, run, bob) {
    put('frogJump', 60, y - 4 - Math.abs(bob) * 3);
    drawCar({ k: 'truck', w: 54, x: 88 }, y, -1);
    put('present', 172, y);
  },
};
