// Drawing, input wiring and the frame loop.
const screen = document.getElementById('screen'),
  cx = screen.getContext('2d');
cx.imageSmoothingEnabled = false;
const [darkC, darkX] = mk(W, H);
const put = (k, x, y, left, ctx = cx) => {
  const s = (left ? SPL : SPR)[k] || SPR[k];
  ctx.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height));
};
const rim = art => {
  const [c, x] = mk(12, 7),
    s = paint(art, { y: '#0b0a14', Y: '#0b0a14' });
  for (const [i, j] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ])
    x.drawImage(s, i, j);
  return [c, x];
};
{
  const a = SPR.coal,
    [c, x] = mk(a.width + 2, a.height + 2);
  for (const [i, j] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ])
    x.drawImage(a, i, j);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#fc8c28';
  x.fillRect(0, 0, 99, 99);
  x.globalCompositeOperation = 'source-over';
  x.drawImage(a, 1, 1);
  SPR.coal = SPL.coal = c;
} // hot coal has a glowing edge, so he sees it on a dark night
const [keyRim, kr] = rim(ART.key),
  [keyLit, kl] = rim(ART.key),
  keyOff = paint(ART.key, { Y: '#44447a', y: '#34376e' });
kr.drawImage(SPR.key, 1, 1);
kl.drawImage(paint(ART.key, { Y: '#fcfcfc', y: '#fcd840' }), 1, 1);
const T8 = (...a) => text(cx, ...a);

function candy(ctx, s, px, py, sc, a = '#fcfcfc', b = '#e8283c', edge = '#4c0c24') {
  // candy-cane lettering
  const w = s.length * 8 * sc,
    [c, x] = mk(w, 8 * sc);
  text(x, s, 0, 0, a, 0, sc);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = b;
  for (let j = 0; j < 8 * sc; j++) for (let i = -8 * sc; i < w; i += 4 * sc) x.fillRect(i + j, j, 2 * sc, 1);
  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [1, 1],
    [2, 2],
    [1, 2],
    [2, 1],
    [0, 2],
  ])
    text(ctx, s, px + dx, py + dy, edge, 0, sc);
  ctx.drawImage(c, Math.round(px), py);
}
function bigFrog(x, cx0, cy, blink, look = 0) {
  // hero portrait
  oval(x, cx0, cy + 30, 34, 20, '#fcfcfc');
  for (let j = 0; j < 5; j++) {
    x.fillStyle = '#44447a';
    x.fillRect(cx0 - 33 + (j > 2 ? j : 0), cy + 20 + j * 8, 67 - (j > 2 ? j * 2 : 0), 4);
  }
  oval(x, cx0, cy + 2, 36, 20, '#1b7a34');
  oval(x, cx0, cy, 36, 20, '#44c23c');
  oval(x, cx0 - 8, cy - 7, 18, 6, '#68d850');
  oval(x, cx0, cy + 13, 26, 7, '#b6ee6a');
  for (const s of [-1, 1]) {
    oval(x, cx0 + s * 18, cy - 18, 12, 12, '#1b7a34');
    oval(x, cx0 + s * 18, cy - 19, 12, 12, '#44c23c');
    if (blink) {
      x.fillStyle = '#1b7a34';
      x.fillRect(cx0 + s * 18 - 8, cy - 18, 17, 2);
    } else {
      oval(x, cx0 + s * 18, cy - 19, 8, 8, '#fcfcfc');
      oval(x, cx0 + s * 18 + look, cy - 18, 3, 5, '#0b0a14');
      x.fillStyle = '#fcfcfc';
      x.fillRect(cx0 + s * 18 + look - 2, cy - 22, 2, 2);
      x.fillStyle = '#44c23c';
      x.fillRect(cx0 + s * 18 - 9, cy - 28, 19, 5);
    }
  }
  x.fillStyle = '#0c5020';
  for (let i = -24; i <= 24; i++)
    x.fillRect(cx0 + i, Math.round(cy + 7 - (i * i) / 90 + (i > 12 ? -(i - 12) / 4 : 0)), 1, 2);
  x.fillRect(cx0 - 4, cy - 5, 2, 2);
  x.fillRect(cx0 + 3, cy - 5, 2, 2);
  for (let j = 0; j < 17; j++) {
    const w = 6 + j * 1.35;
    x.fillStyle = j > 12 ? '#981030' : '#e8283c';
    x.fillRect(Math.round(cx0 - w + 3 + (16 - j) * 0.5), cy - 53 + j, Math.round(w * 2), 1);
  }
  oval(x, cx0 + 1, cy - 35, 26, 4, '#c6cbdc');
  oval(x, cx0 + 1, cy - 36, 26, 4, '#fcfcfc');
  oval(x, cx0 + 20, cy - 50, 5, 5, '#fcfcfc');
  x.fillStyle = '#e8283c';
  x.fillRect(cx0 + 8, cy - 54, 9, 5);
}
function bars(x, x0, y0, w, h, gap) {
  for (let i = 0; i <= w; i += gap)
    for (let j = 0; j < h; j++) {
      const on = ((j + i) >> 2) % 2;
      x.fillStyle = on ? '#e8283c' : '#fcfcfc';
      x.fillRect(x0 + i - 2, y0 + j, 4, 1);
      x.fillStyle = on ? '#981030' : '#c6cbdc';
      x.fillRect(x0 + i + 2, y0 + j, 1, 1);
    }
}

// The bulb string is only for looks, until a plug is pulled. Then it goes dark and fills up again, and when it is full the lights are back.
function lights() {
  const dark = G.dark > 0 && ['play', 'dying'].includes(G.state),
    on = dark ? Math.floor((1 - G.dark / DARKT) * 24) : 99;
  cx.fillStyle = '#1c6a40';
  cx.fillRect(3, 46, 1, 220);
  cx.fillRect(220, 46, 1, 220);
  for (let x = 4; x < 220; x++)
    cx.fillRect(x, 26 + Math.round(Math.abs(Math.sin((((x - 4) / 21.8) * Math.PI) / 1)) * 2), 1, 1);
  STRING.forEach(([x, y], i) => {
    const lit = dark ? i < on : calm || (i + (G.t >> 4)) % 3;
    if (lit) {
      cx.globalAlpha = 0.28;
      cx.fillStyle = BULB[i % 5];
      cx.fillRect(x - 3, y - 1, 7, 7);
      cx.fillRect(x - 2, y - 2, 5, 9);
      cx.globalAlpha = 1;
    }
    cx.fillStyle = '#1c6a40';
    cx.fillRect(x - 1, y - 1, 3, 2);
    cx.fillStyle = lit ? BULB[i % 5] : BULBOFF[i % 5];
    cx.fillRect(x - 1, y + 1, 3, 3);
    cx.fillRect(x, y + 4, 1, 1);
    if (lit) {
      cx.fillStyle = '#fff';
      cx.fillRect(x - 1, y + 1, 1, 1);
    }
  });
}
function hud() {
  cx.fillStyle = '#07060f';
  cx.fillRect(0, 0, W, 24);
  T8(String(G.score).padStart(6, '0'), 4, 3);
  T8(
    G.climb && G.state !== 'attract' && G.state !== 'select'
      ? 'BEST ' + Math.max(climbBoard[0] ? climbBoard[0][1] : 0, G.height)
      : G.game
        ? 'BEST ' + String(Math.max((bestOf(G.game) || { s: 0 }).s, G.score)).padStart(6, '0')
        : 'HI ' + String(high()).padStart(6, '0'),
    220,
    3,
    G.game && newBest() ? '#ff88e4' : '#fc8c9c',
    1,
  );
  if (['play', 'dying', 'clear', 'card'].includes(G.state)) {
    if (G.game && !st.scene) T8('R' + G.round, 118, 3, '#5cf0d0', 0.5);
    if (st.scene) {
      const S = SCENES[st.scene];
      T8(G.game ? 'ROUND ' + G.round : G.state !== 'card' && bw && S.part ? S.part() : '', 68, 14, '#5cf0d0');
      if (G.state !== 'card' && bw && S.hud) S.hud();
    } else if (st.ride) trail();
    else {
      const gone = Math.min(60, Math.floor((1 - G.time / G.total) * 60)),
        late = gone >= 50;
      if (!G.climb)
        T8(
          gone >= 60 ? '12:00' : '11:' + String(gone).padStart(2, '0'),
          80,
          3,
          late && (G.t >> 4) % 2 ? '#e8283c' : late ? '#fc8c28' : '#fcd840',
          0.5,
        );
      if (G.climb) T8('FLOOR ' + G.height, 68, 14, '#fcd840');
      else if (G.hasKey) {
        if ((G.t >> 4) % 2 || calm) T8('EXIT OPEN', 68, 14, '#54e868');
      } else if (swap('hunt')) T8('CAUGHT ' + G.keys + '/' + G.need, 68, 14, '#fcd840');
      else if (swap('boss')) T8('GUARD IT!', 68, 14, '#fcd840');
      else {
        T8('KEYS', 68, 14, '#c6cbdc');
        for (let i = 0; i < G.need; i++)
          cx.drawImage(i < G.keys - flykeys.length ? SPR.key : keyOff, 106 + i * 14, 15);
      }
    }
    for (let i = 0; i < Math.min(5, G.lives); i++) cx.drawImage(SPR.tiny, 4 + i * 9, 13);
    if (G.lives > 5) T8('+', 50, 14);
    if (!st.scene) {
      cx.drawImage(SPR.present, 182, 13);
      T8(G.presents + '/5', 195, 14, '#5cf0d0');
    }
  } else
    T8(
      G.state === 'attract' || G.state === 'select'
        ? '1 COIN 1 FROG'
        : G.game || G.state === 'rec'
          ? G.game === 'riot'
            ? 'NAUGHTY LIST'
            : 'THE REC ROOM'
          : G.naughty === undefined
            ? '1 COIN 1 FROG'
            : G.climb
              ? 'ENDLESS CLIMB'
              : 'NICE LIST',
      112,
      14,
      '#7c829c',
      0.5,
    );
}
// How far along a ride is: the flags are the checkpoints.
function trail() {
  if (swap('coal')) {
    T8('COAL ' + ride.fed + '/' + st.hits[1], 68, 14, '#fcd840');
    return;
  }
  cx.fillStyle = '#44447a';
  cx.fillRect(66, 19, 104, 2);
  for (const q of ride.flags) {
    cx.fillStyle = q.up ? '#54e868' : '#7c829c';
    cx.fillRect(Math.round(66 + (104 * (q.x - ride.start)) / (ride.len - ride.start)), 14, 2, 7);
  }
  cx.drawImage(SPR.tiny, Math.round(63 + 104 * rideDone()), 11);
}
function snow() {
  cx.fillStyle = '#fff';
  for (const s of flakes) cx.fillRect(Math.round(s.x), Math.round(s.y), s.s > 0.5 ? 2 : 1, s.s > 0.5 ? 2 : 1);
}
// The bottom line: what is happening to you and how long it lasts. When nothing is, it reads out the last duck's crime.
function ticker() {
  cx.fillStyle = '#07060f';
  cx.fillRect(0, 279, W, 9);
  const now = G.state === 'play' && status();
  if (now) {
    if (!(now.left < 0.2 && !calm && (G.t >> 3) % 2)) {
      cx.fillStyle = now.c;
      cx.fillRect(0, 279, Math.round(W * now.left), 9);
    }
    T8(now.s, 112, 280, '#fcfcfc', 0.5);
    return;
  }
  if (!G.ticker) return;
  const s = G.ticker.s,
    w = s.length * 8,
    over = w - 216,
    x = over > 0 ? 4 - clamp((G.ticker.t - 70) * 0.7, 0, over) : 112 - w / 2;
  T8(s, x, 280, '#fcd840');
}

function drawFrog() {
  if (f.inv > 0 && !(f.stun > 0) && !f.zip && (G.t >> 2) % 2 && G.state === 'play') return;
  const L = f.dir < 0;
  let y = f.y;
  if (f.tongue) {
    const T = f.tongue,
      [mx, my] = mouth(),
      n = Math.max(0, T.len);
    cx.fillStyle = '#c02850';
    if (T.up || T.down) {
      const y0 = Math.round(T.up ? my - n : my);
      cx.fillRect(Math.round(mx) - 1, y0, 3, n);
      cx.fillStyle = '#fc7c9c';
      cx.fillRect(Math.round(mx) - 1, y0, 2, n);
      cx.fillRect(Math.round(mx) - 3, T.up ? y0 - 2 : y0 + Math.round(n) - 2, 6, 4);
    } else {
      const x0 = T.dir > 0 ? mx : mx - n;
      cx.fillRect(Math.round(x0), Math.round(my) - 1, n, 3);
      cx.fillStyle = '#fc7c9c';
      cx.fillRect(Math.round(x0), Math.round(my) - 1, n, 2);
      cx.fillRect(Math.round(mx + T.dir * n) - 3, Math.round(my) - 3, 6, 6);
      if (T.wide) {
        cx.fillStyle = '#fcfcfc';
        for (let i = (G.t * 2) % 8; i < n; i += 8) cx.fillRect(Math.round(x0 + i), Math.round(my) - 1, 2, 2);
      }
    }
  }
  const fading = f.powT > 0 && f.powT < 90 && !calm && (f.powT >> 3) % 2;
  if (f.pow === 'hgh' && !fading) {
    const b = f.ground && Math.abs(f.vx) > 0.2 && (f.anim >> 2) % 2 ? 1 : 0;
    put('jacked', f.x, y - b, L);
  } else if (f.pow === 'reta' && !fading)
    put(f.ground && Math.abs(f.vx) > 0.2 && (f.anim >> 1) % 2 ? 'tiny2' : 'tiny', f.x, y, L);
  else if (f.lad) {
    if (f.full)
      f.full.c
        ? bauble(f.x + f.dir * 7, f.y - 9, f.full.c)
        : cx.drawImage(SPR.cake, Math.round(f.x - 6 + f.dir * 7), Math.round(f.y - 13));
    put('frogClimb', f.x, y + 1, (f.anim >> 3) % 2);
  } else
    put(
      !f.ground
        ? 'frogJump'
        : Math.abs(f.vx) > 0.2 && f.stun <= 0
          ? ['frogRun1', 'frog', 'frogRun2', 'frog'][(f.anim >> 2) % 4]
          : 'frog',
      f.x,
      y,
      L,
    );
  if (f.full && !(f.lad && !f.pow)) {
    const [mx, my] = mouth(),
      tiny = f.pow === 'reta',
      w = tiny ? 7 : 11,
      h = tiny ? 5 : 8,
      bob = (G.t >> 4) % 2;
    if (f.full.c) bauble(mx + (L ? -2 : 2), my - bob, f.full.c, tiny ? 3 : 5);
    else cx.drawImage(SPR.cake, Math.round(L ? mx - w + 4 : mx - 4), Math.round(my - h / 2 - bob), w, h);
  }
  if (f.stun > 0)
    for (let i = 0; i < 3; i++) {
      const a = G.t * 0.15 + i * 2.1;
      cx.fillStyle = '#fcd840';
      cx.fillRect(Math.round(f.x + Math.cos(a) * 9), Math.round(f.y - 18 + Math.sin(a) * 3), 2, 2);
    }
}
function bauble(x, y, c, r = 5, a = 0) {
  oval(cx, x, y, r, r, '#0b0a14');
  oval(cx, x, y, r - 1, r - 1, c);
  cx.fillStyle = '#fff';
  cx.fillRect(Math.round(x + Math.cos(a) * 2) - 1, Math.round(y + Math.sin(a) * 2) - 1, 2, 2);
  cx.fillStyle = '#d89420';
  cx.fillRect(Math.round(x - Math.cos(a) * r) - 1, Math.round(y - Math.sin(a) * r) - 1, 3, 2);
}
function drawPlug(p) {
  const { x, y } = p,
    c = '#fcd840';
  cx.fillStyle = '#0b0a14';
  cx.fillRect(x - 6, y - 19, 13, 13);
  cx.fillStyle = '#c6cbdc';
  cx.fillRect(x - 5, y - 18, 11, 11);
  cx.fillStyle = '#0b0a14';
  cx.fillRect(x - 2, y - 15, 1, 4);
  cx.fillRect(x + 2, y - 15, 1, 4);
  if (p.out) {
    cx.fillStyle = '#7c829c';
    cx.fillRect(x - 6, y - 3, 7, 3);
    cx.fillRect(x + 1, y - 2, 6, 1);
    return;
  }
  cx.fillStyle = '#0b0a14';
  cx.fillRect(x - 5, y - 17, 11, 9);
  cx.fillStyle = c;
  cx.fillRect(x - 4, y - 16, 9, 7);
  cx.fillStyle = '#fcfcfc';
  cx.fillRect(x - 3, y - 15, 2, 2);
  cx.fillStyle = c;
  cx.fillRect(x, y - 9, 1, 5);
  cx.fillRect(x, y - 5, 8, 1);
  cx.fillRect(x + 7, y - 5, 1, 5);
  const b = Math.round(Math.sin(G.t * 0.1) * 2);
  for (let k = 0; k < 4; k++) cx.fillRect(x - 3 + k, y - 27 + k + b, 7 - k * 2, 1);
}
// Pale and see-through means stunned: he cannot hurt you until the color comes back.
const D8 = new Set(['goose', 'nog', 'card', 'bill', 'book']);
for (const k of D8)
  for (const n of [1, 2])
    for (const S of [SPR, SPL]) {
      const a = S[k + n],
        [c, x] = mk(a.width, a.height);
      x.globalAlpha = 0.55;
      x.drawImage(a, 0, 0);
      x.globalCompositeOperation = 'source-atop';
      x.globalAlpha = 0.6;
      x.fillStyle = '#c6cbdc';
      x.fillRect(0, 0, a.width, a.height);
      S['out_' + k + n] = c;
    }
SPR.pot1 = (() => {
  const [c, x] = mk(26, 9);
  for (const [k, a, b, w, h] of [
    ['#0b0a14', 5, 0, 16, 9],
    ['#7c829c', 6, 1, 14, 7],
    ['#c6cbdc', 6, 1, 14, 2],
    ['#c6cbdc', 8, 3, 2, 4],
    ['#44447a', 4, 7, 18, 2],
    ['#44447a', 0, 3, 5, 2],
  ]) {
    x.fillStyle = k;
    x.fillRect(a, b, w, h);
  }
  return c;
})();
function drawDuck(d) {
  if (d.born > 0) {
    const n = d.born >> 2;
    oval(cx, d.x, d.y - 8, 3 + (n % 4), 3 + (n % 3), '#fcfcfc');
    oval(cx, d.x + 5, d.y - 5, 2 + (n % 3), 2, '#c6cbdc');
    return;
  }
  const love = f && f.pow === 'mistle',
    still = d.daze > 0 || d.wind > 0 || d.caught || love,
    fr = still ? 1 : 1 + ((d.t >> (d.charge ? 2 : 3)) % 2),
    wob = d.k === 'nog' ? Math.round(Math.sin(d.t * 0.12) * 1.5) : 0,
    sh = d.wind > 0 ? (d.t >> 1) % 2 : 0;
  const out = d.daze > 0 && D8.has(d.k) && !d.pot;
  put(
    (out ? 'out_' : '') + d.k + fr,
    d.x + wob + sh + (out && d.daze < 45 && !calm ? (G.t >> 1) % 2 : 0),
    d.y - (love && (d.t >> 4) % 2 ? 1 : 0),
    d.dir < 0,
  );
  const top = d.y - SPR[d.k + '1'].height;
  if (love) cx.drawImage(SPR.heart, Math.round(d.x - 3), Math.round(top - 8 - ((d.t >> 3) % 3)));
  else if (d.wind > 0) T8('!', d.x, top - 10, '#e8283c', 0.5);
  else if (d.daze > 0)
    for (let i = 0; i < 2; i++) {
      const a = d.t * 0.15 + d.daze * 0.1 + i * 3.1;
      cx.fillStyle = '#fcd840';
      cx.fillRect(Math.round(d.x + Math.cos(a) * 7), Math.round(top + Math.sin(a) * 2), 2, 2);
    }
  if (d.pot) cx.drawImage(SPR.pot1, Math.round(d.x) - 13, top - 4);
  if (d.key)
    cx.drawImage(
      (G.t >> 3) % 5 ? keyRim : keyLit,
      Math.round(d.x - 6),
      Math.round(top - (d.pot ? 14 : 9) + Math.sin(G.t * 0.1) * 2),
    );
  if (d.k === 'book' && !love && !(d.daze > 0))
    T8('$', d.x, top - 9, d.loot && (G.t >> 3) % 2 ? '#fcfcfc' : '#54e868', 0.5);
}
function lock(x, y) {
  cx.fillStyle = '#fcd840';
  cx.fillRect(x - 3, y - 6, 7, 6);
  cx.fillRect(x - 2, y - 9, 1, 3);
  cx.fillRect(x + 2, y - 9, 1, 3);
  cx.fillRect(x - 2, y - 10, 5, 1);
  cx.fillStyle = '#0b0a14';
  cx.fillRect(x, y - 4, 1, 2);
}
function drawExit() {
  const [fl, x] = st.exit,
    y = FY[fl];
  if (st.warden) {
    put('sleigh', x, y, true);
    if (!G.hasKey) {
      if (!swap('boss')) lock(x, y - 14);
    } else if ((G.t >> 4) % 2) T8('GO!', x, y - 24, '#54e868', 0.5);
    return;
  }
  cx.fillStyle = '#0b0a14';
  cx.fillRect(x - 11, y - 28, 22, 28);
  cx.fillStyle = G.hasKey ? '#1b7a34' : '#7c829c';
  cx.fillRect(x - 10, y - 27, 20, 27);
  cx.fillStyle = G.hasKey ? '#b6ee6a' : '#44447a';
  cx.fillRect(x - 7, y - 24, 14, 24);
  if (G.hasKey) {
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(x - 4, y - 24, 8, 24);
  } else {
    cx.fillStyle = '#7c829c';
    for (let i = -5; i < 7; i += 4) cx.fillRect(x + i, y - 24, 1, 24);
    lock(x, y - 7);
  }
  cx.fillStyle = G.hasKey ? '#1b7a34' : '#5e1026';
  cx.fillRect(x - 17, y - 37, 34, 9);
  T8('EXIT', x, y - 36, G.hasKey ? '#fcfcfc' : '#fc8c9c', 0.5);
}
// The climb: each floor brings its own piece of wall, and the night sky stays still behind it.
const night = [
  ['#0c1036', '#101644', '#151d54', '#1b2864', '#223474'],
  ['#170c34', '#200f42', '#2b1350', '#38195c', '#4a2168', '#5e2c70'],
  ['#170c34', '#200f42', '#2b1350', '#38195c', '#4a2168', '#5e2c70'],
].map((cols, i) => {
  const [c, x] = mk(W, H),
    r = rnd(31 + i);
  skyBands(x, cols, 0, H);
  for (let k = 0; k < 80; k++) {
    x.fillStyle = k % 5 ? '#6a70a8' : '#c8ccec';
    x.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1);
  }
  if (i === 2) return c;
  /* the flight draws its own moon, which grows as home gets near */ oval(
    x,
    i ? 60 : 170,
    80,
    22,
    22,
    '#a4acd0',
  );
  oval(x, i ? 57 : 167, 77, 19, 19, '#bcc2e0');
  oval(x, i ? 66 : 176, 72, 4, 3, '#a4acd0');
  oval(x, i ? 52 : 162, 86, 5, 4, '#a4acd0');
  return c;
});
function drawWalls(cam) {
  G.rows.forEach((r, i) => {
    const y = FY[i] - 40 + cam;
    if (y < -40 || y >= H) return;
    if (r.z < 2) cx.drawImage(back[r.z], 0, FY[r.n % 6] - 40, W, 40, 0, y, W, 40);
    else {
      const top = Math.max(0, y),
        h = Math.min(H, y + 40) - top;
      if (h > 0) cx.drawImage(night[r.z - 2], 0, top, W, h, 0, top, W, h);
    }
  });
}
function rowArt(r) {
  if (r.art) return r.art;
  const [c, x] = mk(W, 48),
    s = SKINS[r.z];
  for (const l of r.lad) {
    x.fillStyle = s.rung;
    for (let y = 2; y < 40; y += 5) x.fillRect(l - 5, y, 11, 2);
    x.fillStyle = s.rail;
    x.fillRect(l - 6, 0, 2, 40);
    x.fillRect(l + 5, 0, 2, 40);
  }
  for (const [a, b] of r.segs) beam(x, a, 40, b - a, s, r.z);
  x.fillStyle = s.rung;
  for (const l of r.from) {
    x.fillRect(l - 4, 42, 9, 1);
    x.fillRect(l - 4, 45, 9, 1);
  }
  if (r.n % 5 === 0 && r.n) {
    const t = 'FLOOR ' + r.n,
      w = t.length * 8 + 3;
    x.fillStyle = '#0b0a14';
    x.fillRect(9, 25, w + 2, 12);
    x.fillStyle = '#fcd840';
    x.fillRect(10, 26, w, 10);
    text(x, t, 12, 27, '#0b0a14');
  }
  return (r.art = c);
}
function drawNog(cam) {
  const y0 = Math.round(G.nog),
    end = H - cam;
  if (y0 > end + 4) return;
  const t = calm ? 0 : G.t;
  for (let x = 0; x < W; x += 2) {
    const y = y0 + Math.round(Math.sin(x * 0.09 + t * 0.05) * 1.6 + Math.sin(x * 0.21 - t * 0.03));
    cx.fillStyle = '#f6e6c4';
    cx.fillRect(x, y, 2, Math.max(0, end - y));
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(x, y, 2, 3);
    cx.fillStyle = '#e4c890';
    cx.fillRect(x, y + 3, 2, 1);
  }
  for (let k = 0; k < 16; k++) {
    const y = y0 + 8 + ((k * 13) % 44);
    if (y < end) {
      cx.fillStyle = k % 3 ? '#b87444' : '#fcfcfc';
      cx.fillRect((k * 53 + (t >> 3)) % W, y, k % 3 ? 1 : 2, k % 3 ? 1 : 2);
    }
  }
}
// The naughty list is the same jail on a worse night.
function redden() {
  if (!hard()) return;
  cx.fillStyle = 'rgba(150,0,24,.3)';
  cx.fillRect(0, 0, W, H);
}
function drawPlay() {
  st.scene ? SCENES[st.scene].draw() : st.ride ? drawRide() : drawTower();
  drawWords();
}
function drawTower() {
  const i = st.art || 0,
    s = SKINS[i],
    sx = !calm && G.shake ? Math.round(R(-1.5, 1.5)) : 0,
    cam = G.climb ? Math.round(G.cam) : 0;
  cx.save();
  cx.translate(sx, 0);
  if (G.climb) {
    drawWalls(cam);
    cx.translate(0, cam);
  } else {
    cx.drawImage(back[i], 0, 0);
    redden();
  }
  if (G.climb) G.rows.forEach((r, k) => cx.drawImage(rowArt(r), 0, FY[k] - 40));
  else cx.drawImage(st.plat || plat[G.stage], 0, 0);
  if (st.conv)
    for (const fl in st.conv) {
      const y = FY[fl],
        o = Math.floor(G.t * st.conv[fl]);
      cx.fillStyle = '#34343c';
      cx.fillRect(8, y, 208, 4);
      cx.fillStyle = '#9ca4b8';
      for (let k = 8; k < 216; k++) if ((((k - o) % 8) + 8) % 8 < 2) cx.fillRect(k, y, 1, 3);
      const a = st.conv[fl] > 0 ? 1 : -1;
      cx.fillStyle = '#fcd840';
      for (let k = 28; k < 210; k += 45)
        for (let j = 0; j < 3; j++) {
          cx.fillRect(k + j * a, y + 5 - 2 + j, 1, 1);
          cx.fillRect(k + j * a, y + 9 - 2 - j, 1, 1);
        }
    }
  for (const m of movers) {
    beam(cx, Math.round(m.x), m.y, m.w, G.climb ? SKINS[m.z] : s, G.climb ? m.z : i);
    cx.fillStyle = '#fcd840';
    cx.fillRect(Math.round(m.x) + 2, m.y + 3, 3, 3);
    cx.fillRect(Math.round(m.x) + m.w - 5, m.y + 3, 3, 3);
  }
  for (const [fl, x] of st.bells) {
    const y = FY[fl + 1] + 7,
      up = bellUp(fl, x),
      s = 'UP ' + up,
      w = s.length * 8 + 3,
      sx = x > 150 ? x - 10 - w : x + 9,
      near = f && f.ground && f.y === FY[fl] && Math.abs(x - f.x) < 14;
    for (let k = 11; k < 17; k += 1) {
      cx.fillStyle = (k >> 1) % 2 ? '#b87444' : '#f6e6c4';
      cx.fillRect(x - 1, y + k, 2, 1);
    }
    oval(cx, x, y + 18, 3, 2, '#e8283c');
    cx.drawImage(SPR.bell, x - 5, y + 1 + (near && !calm ? (G.t >> 3) % 2 : 0));
    cx.fillStyle = '#0b0a14';
    cx.fillRect(sx, y + 3, w, 10);
    T8(s, sx + 2, y + 4, '#fcd840');
  }
  if (!G.climb) drawExit();
  plugs.forEach(drawPlug);
  for (const g of gifts) put('present', g.x, g.y);
  for (const g of gates)
    if (!g.broke) {
      const w = Math.floor((g.side > 0 ? 213 - g.x : g.x - 11) / 9) * 9;
      bars(cx, g.side > 0 ? g.x : g.x - w, g.y - 32, w, 32, 9);
      {
        const x = g.x + g.side * Math.round(w / 2);
        cx.fillStyle = '#0b0a14';
        cx.fillRect(x - 9, g.y - 23, 18, 13);
        cx.fillStyle = '#fcd840';
        cx.fillRect(x - 8, g.y - 22, 16, 11);
        cx.drawImage(SPR.cake, x - 6, g.y - 21);
      }
    } // the whole cupboard is barred, not just its edge
  if (warden) {
    const w = warden;
    if (!w.dead || w.y < 330)
      if (!(w.hurt && !calm && (G.t >> 2) % 2))
        put(
          'warden',
          w.x + (w.wind ? (G.t >> 1) % 2 : 0),
          w.y - (w.wind > 15 ? 2 : 0) - (w.hop > 0 ? Math.round(Math.sin((w.hop / 30) * Math.PI) * 18) : 0),
          w.dir < 0,
        );
    if (w.wind) T8('!', w.x + 14, w.y - 44, '#e8283c', 0.5);
    if (!w.dead) {
      if (!swap('boss'))
        cx.drawImage(
          (G.t >> 3) % 5 ? keyRim : keyLit,
          Math.round(w.x - 6),
          Math.round(w.y - 42 + Math.sin(G.t * 0.1) * 2),
        );
      const n = G.num - w.hits;
      for (let k = 0; k < n; k++) bauble(w.x - (n - 1) * 4 + k * 8, w.y - 48, '#e8283c', 3);
    }
    if (w.daze > 0 || w.hurt > 60)
      for (let k = 0; k < 3; k++) {
        cx.fillStyle = '#fcd840';
        cx.fillRect(
          Math.round(w.x + Math.cos(G.t * 0.12 + k * 2) * 12),
          Math.round(w.y - 33 + Math.sin(G.t * 0.12 + k * 2) * 3),
          2,
          2,
        );
      }
    if (f.pow === 'mistle') cx.drawImage(SPR.heart, w.x - 3, w.y - 42);
  }
  if (st.conv)
    for (const fl in st.conv)
      for (const x of [8, 206]) {
        const y = FY[fl];
        cx.fillStyle = '#5c6a78';
        cx.fillRect(x, y - 16, 10, 16);
        cx.fillStyle = '#0b0a14';
        cx.fillRect(x + 1, y - 14, 8, 14);
        cx.fillStyle = x < 99 === st.conv[fl] > 0 ? '#fc8c28' : '#34343c';
        cx.fillRect(x + 2, y - 13, 6, 2);
      }
  for (const c of cakes)
    if (c.c) bauble(c.x, c.y - 5, c.c, 5, c.t * 0.4);
    else if (c.spat && !calm) {
      cx.save();
      cx.translate(Math.round(c.x), Math.round(c.y - 5));
      cx.rotate((Math.PI / 2) * (Math.floor(c.t / 4) % 4) * Math.sign(c.v));
      cx.drawImage(SPR.cake, -Math.round(SPR.cake.width / 2), -4);
      cx.restore();
    } else put('cake', c.x, c.y);
  for (const d of ducks) if (!d.caught) drawDuck(d);
  for (const b of balls) {
    if (b.wait > 0 && (G.t >> 2) % 2 && !calm) continue;
    bauble(b.x, b.y - 5, b.c, 5, b.r);
  }
  for (const s of shots) {
    const k = s.card ? 'playcard' : 'snowball';
    if (s.card && (s.t >> 2) % 2) {
      cx.fillStyle = '#fcfcfc';
      cx.fillRect(Math.round(s.x) - 3, Math.round(s.y) - 1, 6, 3);
    } else cx.drawImage(SPR[k], Math.round(s.x - 3), Math.round(s.y - 3));
  }
  for (const v of vials) {
    const s = TIDES[v.k].tag,
      w = s.length * 8,
      x = Math.round(v.vx > 0 ? v.x + 7 : v.x - 7 - w),
      y = Math.round(v.y - 3);
    cx.fillStyle = '#0b0a14';
    cx.fillRect(x - 1, y - 1, w + 1, 9);
    T8(s, x, y, VIALS[v.k]);
    cx.drawImage(SPR['vial_' + v.k], Math.round(v.x - 4), Math.round(v.y - 5));
  }
  if (G.state !== 'dying') {
    drawFrog();
    if (f.tongue) f.tongue.got.forEach(drawDuck);
  } else {
    const t = G.t,
      y = f.y - (t < 20 ? 0 : (t - 20) * 2.4 - (t - 20) ** 2 * 0.045),
      c = SPR.frog;
    cx.save();
    cx.translate(Math.round(f.x), Math.round(y - 8));
    if (t > 20) cx.rotate((Math.PI * Math.floor((t - 20) / 8)) / 2);
    cx.drawImage(c, -8, -8);
    cx.restore();
  }
  if (G.climb) drawNog(cam);
  for (const q of flung) {
    const s = SPR[q.k + '1'];
    cx.save();
    cx.translate(Math.round(q.x), Math.round(q.y));
    if (!calm) cx.rotate((Math.PI / 2) * (Math.floor(q.t / 6) % 4));
    cx.drawImage(s, -Math.round(s.width / 2), -Math.round(s.height / 2));
    cx.restore();
  }
  if (st.snow || (G.climb && G.rows[3].z > 1)) {
    cx.translate(0, -cam);
    snow();
    cx.translate(0, cam);
  }
  for (const b of bits) {
    cx.fillStyle = b.c;
    b.float
      ? cx.fillRect(Math.round(b.x), Math.round(b.y), 3, 3)
      : cx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
  }
  if (G.dark > 0) {
    darkX.globalCompositeOperation = 'source-over';
    darkX.clearRect(0, 0, W, H);
    darkX.fillStyle = 'rgba(4,3,16,.74)';
    darkX.fillRect(0, 0, W, H);
    darkX.globalCompositeOperation = 'destination-out';
    darkX.globalAlpha = 0.5;
    oval(darkX, f.x, f.y + cam - 8, 52, 52, '#000');
    darkX.globalAlpha = 1;
    oval(darkX, f.x, f.y + cam - 8, 38, 38, '#000');
    cx.drawImage(darkC, 0, -cam);
    for (const d of ducks)
      if (!d.born && !d.caught && d.t % 90 > 6) {
        const y = Math.round(d.y - (DUCKS[d.k].bad ? 13 : 9));
        cx.fillStyle = '#fcfcfc';
        cx.fillRect(Math.round(d.x) - 3, y, 3, 3);
        cx.fillRect(Math.round(d.x) + 2, y, 3, 3);
        cx.fillStyle = '#0b0a14';
        cx.fillRect(Math.round(d.x) - 2 + (d.dir > 0 ? 1 : 0), y + 1, 1, 1);
        cx.fillRect(Math.round(d.x) + 3 + (d.dir > 0 ? 1 : 0), y + 1, 1, 1);
      }
  }
  for (const q of flykeys) {
    const k = q.t / 34,
      e = k * k;
    cx.drawImage(
      keyLit,
      Math.round(q.x - 6 + (105 + q.i * 14 - q.x + 6) * e),
      Math.round(q.y - 6 + (14 - cam - q.y + 6) * e),
    );
  }
  cx.restore();
}
// Words on top of the game, the same for the tower, the climb and the rides.
function drawWords() {
  const cam = G.climb ? Math.round(G.cam) : 0;
  for (const p of pops) {
    const x = clamp(p.x, p.s.length * 4 + 8, 216 - p.s.length * 4),
      y = clamp(p.y + cam, 28, 268);
    T8(p.s, x + 1, y + 1, '#0b0a14', 0.5);
    T8(p.s, x, y, p.c, 0.5);
  }
  if (G.state === 'dying' && G.t > 24) {
    cx.fillStyle = 'rgba(7,6,15,.85)';
    cx.fillRect(8, 118, 208, 38);
    T8(G.how, 112, 126, '#fcfcfc', 0.5);
    T8(G.why, 112, 140, '#ff4458', 0.5);
  }
  if (G.banner && ['play', 'clear'].includes(G.state)) {
    const b = G.banner,
      y = f.y + cam > 150 || G.state === 'clear' ? 78 : 206,
      w = Math.max(b.a.length, b.b.length) * 8 + 12;
    cx.fillStyle = '#07060f';
    cx.fillRect(112 - w / 2, y - 6, w, 32);
    cx.fillStyle = b.c;
    cx.fillRect(112 - w / 2, y - 6, w, 1);
    cx.fillRect(112 - w / 2, y + 25, w, 1);
    T8(b.a, 112, y, b.c, 0.5);
    T8(b.b, 112, y + 13, '#fcfcfc', 0.5);
  }
  if (G.state === 'play' && G.ready > 0) {
    const y = clamp(f.y + cam - 44, 40, 240);
    cx.fillStyle = '#07060f';
    cx.fillRect(G.gave ? 22 : 82, y - 4, G.gave ? 180 : 60, G.gave ? 27 : 15);
    T8('READY?', 112, y, '#54e868', 0.5);
    if (G.gave) T8('THE CLOCK WENT BACK', 112, y + 12, '#fcd840', 0.5);
  }
  if (G.lesson && G.state === 'play') drawLesson(f.y + cam > 160 ? 48 : 158);
  if (G.state === 'clear') {
    cx.fillStyle = 'rgba(7,6,15,.85)';
    cx.fillRect(22, 116, 180, G.game ? 74 : 58);
    T8(st.win, 112, 124, '#54e868', 0.5);
    T8(st.scene ? 'BONUS' : 'TIME BONUS', 112, 142, '#fcfcfc', 0.5);
    T8(G.paid, 112, 156, '#fcd840', 0.5);
    if (G.game) {
      const b = bestOf(G.game),
        last = !gameNow().parts || G.part === gameNow().parts.length - 1;
      T8(
        !last
          ? 'ROUND ' + G.round + ': ' + (G.part + 1) + ' OF ' + gameNow().parts.length + ' DONE'
          : b && G.round + 1 > b.r
            ? 'YOUR BEST ROUND YET!'
            : 'ROUND ' + G.round + ' DONE',
        112,
        174,
        '#ff88e4',
        0.5,
      );
    }
  }
}
function box(x, y, w, h, c) {
  cx.fillStyle = c;
  cx.fillRect(x, y, w, h);
  cx.fillStyle = '#0e0c24';
  cx.fillRect(x + 2, y + 2, w - 4, h - 4);
}
function drawLesson(y) {
  const [title, text] = LESSONS[G.lesson.k],
    lines = typeof text === 'function' ? text() : text,
    c =
      VIALS[G.lesson.k] ||
      {
        gift: '#5cf0d0',
        bars: '#fc8c9c',
        cake: '#fc8c28',
        orn: '#fc8c28',
        lights: '#58a8ff',
        pots: '#c6cbdc',
        boss: '#ff4458',
        wall: '#a9dcff',
        aim: '#fc8c28',
      }[G.lesson.k] ||
      '#fcd840',
    h = 38 + lines.length * 11;
  cx.fillStyle = 'rgba(7,6,15,.45)';
  cx.fillRect(0, 24, W, 264);
  box(6, y, 212, h, c);
  T8(title, 112, y + 8, c, 0.5);
  lines.forEach((s, i) => T8(s, 112, y + 21 + i * 11, '#fcfcfc', 0.5));
  if (G.lesson.t > READ && ((G.t >> 4) % 2 || calm))
    T8('PRESS JUMP TO GO ON', 112, y + h - 13, '#fcd840', 0.5);
}
function wall() {
  cx.drawImage(back[0], 0, 0);
  cx.fillStyle = 'rgba(8,6,24,.72)';
  cx.fillRect(0, 24, W, H);
}
function drawTitle() {
  wall();
  candy(cx, 'JAILHOUSE', 4, 42, 3);
  candy(cx, 'HOP', 52, 72, 5);
  cx.fillStyle = '#5a6398';
  cx.fillRect(46, 124, 132, 104);
  cx.fillStyle = '#34376e';
  cx.fillRect(49, 127, 126, 98);
  cx.fillStyle = '#101638';
  cx.fillRect(52, 130, 120, 92);
  oval(cx, 150, 146, 9, 9, '#f6e6c4');
  oval(cx, 154, 143, 8, 8, '#101638');
  cx.save();
  cx.beginPath();
  cx.rect(52, 130, 120, 92);
  cx.clip();
  cx.fillStyle = '#fff';
  for (const s of flakes) cx.fillRect(Math.round(52 + s.x * 0.54), Math.round(130 + (s.y - 24) * 0.36), 1, 1);
  bigFrog(cx, 112, 188, !G.woke || G.t % 170 < 8, [0, 3, -3, 0][(G.t >> 6) % 4]);
  bars(cx, 62, 130, 100, 92, 25);
  for (const s of [-1, 1]) {
    const hx = 112 + s * 38;
    for (let k = 0; k < 4; k++) oval(cx, hx, 199 + k * 5, 6, 2, k % 2 ? '#44c23c' : '#68d850');
  }
  cx.restore();
  put('pip' + (1 + ((G.t >> 3) % 2)), 26, 268, false);
  put('nog' + (1 + ((G.t >> 4) % 2)), 60, 268, false);
  put('book1', 96, 268, false);
  put('card1', 132, 268, true);
  put('bill1', 166, 268, true);
  put('goose' + (1 + ((G.t >> 3) % 2)), 200, 268, true);
  cx.fillStyle = '#5a6398';
  cx.fillRect(0, 268, W, 2);
  if (!G.woke) {
    for (let i = 0; i < 3; i++) {
      const k = (G.t / 150 + i / 3) % 1;
      cx.globalAlpha = Math.min(1, 3 - k * 3);
      T8('Z', 86 - k * 26 + Math.sin(k * 9) * 3, 164 - k * 32, '#fcfcfc', 0.5, k > 0.5 ? 2 : 1);
    }
    cx.globalAlpha = 1;
    if ((G.t >> 5) % 3 || calm)
      T8(
        matchMedia('(hover:none)').matches ? 'TAP TO WAKE HIM UP' : 'PRESS A KEY TO WAKE HIM',
        112,
        234,
        '#fcd840',
        0.5,
      );
    T8('SHH. HE IS ASLEEP.', 112, 274, '#c6cbdc', 0.5);
    return;
  }
  if ((G.t >> 5) % 2 || calm) T8('INSERT COIN', 112, 234, '#fcd840', 0.5);
  T8('PRESS ANY BUTTON', 112, 274, '#c6cbdc', 0.5);
}
function drawWanted() {
  const ks = Object.keys(DUCKS),
    i = Math.min(7, Math.floor(G.t / 160)),
    k = ks[i],
    D = DUCKS[k],
    sp = SPR[k + (1 + ((G.t >> 4) % 2))];
  wall();
  T8("ST. NICK'S MOST WANTED", 112, 44, '#fcd840', 0.5);
  cx.fillStyle = '#d8c090';
  cx.fillRect(24, 58, 176, 204);
  cx.fillStyle = '#f6e6c4';
  cx.fillRect(27, 61, 170, 198);
  T8(k === 'goose' ? 'THE GUARDS' : 'WANTED', 112, 68, '#981030', 0.5, k === 'goose' ? 2 : 3);
  cx.fillStyle = '#8c94bc';
  cx.fillRect(62, 98, 100, 84);
  cx.fillStyle = '#a4acd0';
  for (let j = 0; j < 84; j += 12) cx.fillRect(62, 98 + j, 100, 1);
  const z = k === 'bill' ? 3 : 3;
  cx.drawImage(sp, 112 - (sp.width * z) / 2, 182 - sp.height * z, sp.width * z, sp.height * z);
  T8(k === 'goose' ? 'NOT INMATES' : D.name, 112, 188, '#0b0a14', 0.5);
  wrap(D.crime, 112, 201, 19, '#981030');
  wrap(NOTES[k], 112, 223, 20, '#44447a');
  T8(D.pts + ' POINTS', 112, 247, '#1b7a34', 0.5);
  for (let j = 0; j < 8; j++) {
    cx.fillStyle = j === i ? '#fcd840' : '#44447a';
    cx.fillRect(82 + j * 8, 268, 4, 4);
  }
}
function wrap(s, x, y, n, c) {
  const out = [''];
  for (const w of s.split(' ')) {
    if ((out[out.length - 1] + ' ' + w).trim().length > n) out.push(w);
    else out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim();
  }
  out.forEach((l, i) => T8(l, x, y + i * 10, c, 0.5));
}
function drawWorks() {
  wall();
  T8('HOW IT WORKS', 112, 42, '#fcd840', 0.5);
  [
    ['key', 'EVERY DOOR NEEDS KEYS.', 'SEE WHO HAS THEM.'],
    ['goose1', 'SMALL DUCKS BUMP YOU.', 'BIG ONES COST A LIFE.'],
    ['cake', 'CAKES AND ORNAMENTS:', 'LICK TO GRAB AND THROW'],
    ['sleigh', 'THE CLOSER YOU GET,', 'THE FASTER IT GOES.'],
    ['bell', 'JUMP AND GRAB A ROPE', 'TO RIDE THE BELL UP.'],
    [0, 'LICK A PLUG: LIGHTS', 'OUT, AND YOU ARE SAFE.'],
    ['present', '5 PRESENTS MAKE', 'AN EXTRA LIFE.'],
  ].forEach(([k, a, b], i) => {
    const y = 58 + i * 30;
    if (k) put(k, 24, y + 9 + SPR[k].height / 2);
    else drawPlug({ x: 24, y: y + 21 });
    T8(a, 42, y, '#fcfcfc');
    T8(b, 42, y + 10, '#c6cbdc');
  });
}
function drawTides() {
  wall();
  T8('THE FLOATING BOTTLES', 112, 42, '#fcd840', 0.5);
  T8('JUMP OR LICK UP TO DRINK', 112, 55, '#c6cbdc', 0.5);
  T8('ONE. EACH LASTS 10 SECS.', 112, 65, '#c6cbdc', 0.5);
  Object.keys(TIDES).forEach((k, i) => {
    const y = 84 + i * 34,
      s = SPR['vial_' + k];
    cx.drawImage(s, 14, y - 1 + Math.round(Math.sin(G.t * 0.07 + i) * 2), s.width * 2, s.height * 2);
    T8(TIDES[k].name, 36, y, VIALS[k]);
    wrapL(TIDES[k].does, 36, y + 11);
  });
}
function wrapL(s, x, y) {
  const cut = s.length > 22 ? s.lastIndexOf(' ', 22) : s.length;
  T8(s.slice(0, cut), x, y, '#fcfcfc');
  T8(s.slice(cut).trim(), x, y + 9, '#fcfcfc');
}
function drawHeights() {
  drawBoard(climbBoard, 'HIGHEST CLIMBERS', n => 'FLOOR ' + n);
}
function drawBoard(rows = board, name = 'REPEAT OFFENDERS', say = n => String(n).padStart(6, '0')) {
  wall();
  T8(name, 112, 50, '#fcd840', 0.5);
  rows.forEach((r, i) => {
    const y = 82 + i * 22;
    T8(i + 1, 34, y, '#7c829c');
    T8(r[0], 62, y, BULB[i % 5]);
    T8(say(r[1]), 190, y, '#fcfcfc', 1);
  });
  if ((G.t >> 5) % 2 || calm) T8('INSERT COIN', 112, 236, '#fcd840', 0.5);
  put('goose1', 60, 274);
  put('frog', 112, 274);
  put('goose1', 164, 274, true);
}
function drawSelect() {
  wall();
  T8('PICK YOUR ESCAPE', 112, 46, '#fcfcfc', 0.5);
  [
    ['NICE LIST', '5 LIVES', 'BREAK OUT OF JAIL.', '#54e868', ['pip1', 'snow1', 'cook1']],
    ['NAUGHTY LIST', '3 LIVES', 'START A PILLOW RIOT.', '#ff4458', ['pip1', 'goose1', 'bill1']],
    ['ENDLESS CLIMB', '3 LIVES', 'OUTRUN THE EGGNOG.', '#fcd840', ['frogRun1', 'goose1', 'nog1']],
    [
      'THE REC ROOM',
      allStars() + ' STARS',
      REC.length + ' LITTLE GAMES.',
      '#5cf0d0',
      ['frogJump', 'snowy', 'sleigh'],
    ],
  ].forEach((o, i) => {
    const y = 60 + i * 50,
      on = G.pick === i;
    cx.fillStyle = on ? o[3] : '#34376e';
    cx.fillRect(16, y, 192, 47);
    cx.fillStyle = on ? '#181438' : '#0e0c20';
    cx.fillRect(18, y + 2, 188, 43);
    T8(o[0], 24, y + 6, on ? o[3] : '#7c829c');
    T8(o[2], 24, y + 17, on ? '#fcfcfc' : '#7c829c');
    T8(o[1], 24, y + 32, on ? '#fcd840' : '#7c829c');
    cx.globalAlpha = on ? 1 : 0.45;
    cx.save();
    cx.beginPath();
    cx.rect(100, y + 25, 106, 20);
    cx.clip();
    o[4].forEach((k, j) => {
      const q = on && (G.t >> 3) % 2 && SPR[k.replace('1', '2')] ? k.replace('1', '2') : k;
      put(q, 128 + j * 30, y + 45 + Math.max(0, SPR[k].height - 19), false);
    });
    cx.restore();
    cx.globalAlpha = 1;
  });
  T8('PICK ONE, THEN JUMP', 112, 264, '#c6cbdc', 0.5);
}
// A level's opening card. It waits for you. The picture shows the job, the orange line says what makes it harder as you go, and the bars say how this level compares with the others.
function drawCast() {
  const y = 158,
    bob = Math.round(Math.sin(G.t * 0.1) * 2),
    run = 1 + ((G.t >> 3) % 2),
    num = (s, x) => T8(s, x, y - 38, '#fcd840', 0.5);
  if (swap('hunt')) {
    put('jacked', 66, y);
    put('nog' + run, 108, y);
    put('cook' + run, 134, y);
    put('pip' + run, 158, y);
  } else if (swap('food')) {
    put('frog', 56, y);
    cx.drawImage(SPR.cake, 62, y - 13);
    ['pip', 'snow', 'cook', 'pip'].forEach((k, i) => put(k + run, 92 + i * 22, y, true));
  } else if (swap('snow')) {
    drawSnow(80, y, 19, G.t * 0.06);
    put('pip' + run, 122, y);
    put('snow' + run, 144, y);
  } else if (swap('dark')) {
    put('frog', 70, y);
    drawPlug({ x: 104, y });
    put('goose' + run, 146, y);
    cx.drawImage(keyRim, 140, y - 36 + bob);
  } else if (swap('boss')) {
    put('frog', 60, y);
    bauble(70, y - 7, '#e8283c');
    bauble(104 + (G.t % 30), y - 5, '#44c23c', 5, G.t * 0.1);
    put('warden', 160, y, true);
  } else if (swap('coal')) {
    put('sleigh', 78, y - 24);
    put('frog', 77, y - 28);
    drawLump(112, y - 16 + bob, 0);
    cx.fillStyle = '#a84050';
    cx.fillRect(138, y - 20, 18, 20);
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(136, y - 23, 22, 4);
  } else if (st.potters) {
    put('frog', 46, y);
    num('LICK 1', 94);
    put('pip' + run, 94, y, true);
    cx.drawImage(SPR.pot1, 81, y - 34 + Math.min(16, 0 + (G.t % 90 < 45 ? 16 : 6)));
    num('LICK 2', 164);
    put('pip' + run, 164, y, true);
    cx.drawImage(keyRim, 178, y - 18 + bob);
  } else if (st.scene === 'sky') castOf('sky', y, bob);
  else if (st.ride === 'sleigh') {
    put('sleigh', 62, y - 6);
    put('frog', 61, y - 10);
    bauble(100, y - 16, '#e8283c', 6, G.t * 0.1);
    balloon(178, y - 48, '#58a8ff');
    balloon(190, y - 52, '#fcd840');
    put('warden', 184, y, true);
  } else if (st.ride === 'roll') return castOf('ball', y);
  else {
    const x = Math.min(112, G.t * 2);
    put(G.t % 16 < 8 && x < 112 ? 'frogRun1' : 'frog', x, y);
    if (!st.ride && !G.climb) cx.drawImage(SPR.key, 146, y - 14 + bob);
  }
  cx.fillStyle = '#5a6398';
  cx.fillRect(30, y, 164, 2);
}
function drawCard() {
  wall();
  if (G.game) return drawRoundCard();
  if (G.loop) T8('NIGHT ' + (G.loop + 1), 112, 44, '#ff88e4', 0.5);
  T8(G.climb ? 'ENDLESS' : 'LEVEL ' + (G.stage + 1) + ' OF ' + STAGES.length, 112, 58, '#c6cbdc', 0.5);
  candy(cx, st.name, 112 - st.name.length * 8, 74, 2);
  if (st.flip) {
    cx.fillStyle = '#981030';
    cx.fillRect(8, 95, 208, 13);
  }
  T8(st.sec, 112, 98, st.flip ? '#fcfcfc' : '#fc8c28', 0.5);
  drawCast();
  st.tip.forEach((s, i) =>
    T8(s.replace('#', st.hits ? st.hits[hard() ? 1 : 0] : G.num), 112, 170 + i * 12, '#fcfcfc', 0.5),
  );
  if (st.grow) T8(st.grow, 112, 210, '#fc8c28', 0.5);
  cardRows().forEach((r, i) => {
    const on = (G.crow || 0) === i,
      y = 222 + i * 20;
    r === 'tough' ? chooser(y, 'HOW HARD', TOUGH[G.tough][0], on, TCOL[G.tough]) : picker(y, G.hill, on);
  });
  if (G.t > CARD && ((G.t >> 4) % 3 || calm))
    T8(
      cardRows()[G.crow || 0] === 'hill'
        ? 'PRESS JUMP TO PICK A PLACE'
        : keysUsed
          ? 'PRESS ENTER TO START'
          : 'TAP TO START',
      112,
      264,
      '#fcd840',
      0.5,
    );
}
const openSky = backdrop(4);
// The map: the way out, one stop per level. Used to pick where to start, and for the walk between levels.
const STOPS = [
  [38, 222],
  [92, 206],
  [150, 222],
  [190, 170],
  [116, 140],
  [52, 92],
];
const mapArt = (() => {
  const [c, x] = mk(W, H);
  x.drawImage(night[1], 0, 0);
  oval(x, 150, 270, 150, 46, '#4c78b8');
  oval(x, 150, 268, 150, 44, '#a9dcff');
  oval(x, 150, 272, 150, 44, '#e8f4ff');
  oval(x, 30, 280, 110, 40, '#c8def4');
  const block = (px, y, w, h, a, b) => {
    for (let j = 0; j < h; j++)
      for (let k = 0; k < w; k++) {
        x.fillStyle = ((k + j) >> 2) % 2 ? a : b;
        if (k < 3 || k > w - 4 || j < 3) x.fillRect(px + k, y + j, 1, 1);
        else {
          x.fillStyle = '#1e1f4a';
          x.fillRect(px + k, y + j, 1, 1);
        }
      }
  };
  block(18, 178, 40, 40, '#e83048', '#fbe9ee');
  for (let k = 24; k < 54; k += 6) {
    x.fillStyle = '#8c8cb0';
    x.fillRect(k, 184, 2, 34);
  }
  block(70, 170, 46, 32, '#1f9c62', '#f2d35a');
  x.drawImage(SPR.cake, 87, 182);
  oval(x, 156, 214, 28, 22, '#fcfcfc');
  oval(x, 150, 222, 34, 16, '#e8f4ff');
  pine(x, 190, 168, 48, '#0f3040', '#1b6a44', true);
  x.fillStyle = '#8c4a78';
  x.fillRect(92, 108, 50, 30);
  x.fillStyle = '#35173a';
  for (let j = 0; j < 30; j += 5) x.fillRect(92, 108 + j, 50, 1);
  x.fillStyle = '#fcfcfc';
  x.fillRect(89, 104, 56, 5);
  x.fillStyle = '#54284c';
  x.fillRect(126, 90, 10, 14);
  x.drawImage(SPR.warden, 100, 104 - SPR.warden.height);
  x.drawImage(SPR.sleigh, 41, 72);
  STOPS.forEach(([a, b], i) => {
    if (i) {
      const [p, q] = STOPS[i - 1];
      for (let k = 1; k < 9; k++) {
        x.fillStyle = '#0b0a14';
        x.fillRect(Math.round(p + ((a - p) * k) / 9) - 1, Math.round(q + ((b - q) * k) / 9), 4, 4);
        x.fillStyle = '#fcd840';
        x.fillRect(Math.round(p + ((a - p) * k) / 9), Math.round(q + ((b - q) * k) / 9) + 1, 2, 2);
      }
    }
  });
  STOPS.forEach(([a, b]) => {
    oval(x, a, b, 8, 4, '#0b0a14');
    oval(x, a, b, 7, 3, '#e8283c');
  });
  return c;
})();
function drawMap() {
  const n = G.node,
    [x1, y1] = STOPS[n],
    [x0, y0] = G.state === 'walk' ? STOPS[Math.max(0, n - 1)] : [x1, y1],
    k = clamp((G.t - 15) / 60, 0, 1),
    S = { ...STAGES[n], ...((G.state === 'walk' ? hard() : G.pick === 1) ? STAGES[n].bad : 0) },
    go1 = G.state === 'walk' && k > 0 && k < 1;
  cx.drawImage(mapArt, 0, 0);
  snow();
  put(
    go1 ? 'frogJump' : 'frog',
    x0 + (x1 - x0) * k,
    y0 + (y1 - y0) * k - (go1 ? Math.abs(Math.sin(k * 9.4)) * 9 : 0),
    x1 < x0,
  );
  cx.fillStyle = 'rgba(7,6,15,.88)';
  cx.fillRect(8, 240, 208, 38);
  T8(n + 1 + ' ' + S.name, 112, 246, '#fcd840', 0.5);
  T8(S.sec, 112, 257, '#fcfcfc', 0.5);
  if (G.state === 'map') {
    T8('START HERE? PRESS JUMP', 112, 268, '#54e868', 0.5);
    T8(G.pick === 1 ? 'NAUGHTY LIST' : 'NICE LIST', 112, 40, G.pick === 1 ? '#ff4458' : '#54e868', 0.5);
    T8('WHERE DO YOU START?', 112, 52, '#fcfcfc', 0.5);
  }
}
function drawEscape() {
  const t = G.t;
  cx.drawImage(openSky, 0, 0);
  oval(cx, 140, 124, 46, 46, '#e8dcc8');
  oval(cx, 135, 119, 41, 41, '#f6ecd8');
  oval(cx, 152, 108, 7, 5, '#e0d0bc');
  oval(cx, 120, 136, 9, 6, '#e0d0bc');
  cx.fillStyle = '#120a24';
  cx.fillRect(20, 220, 184, 68);
  for (let k = 0; k < 9; k++) cx.fillRect(20 + k * 22, 212, 12, 8);
  for (let k = 0; k < 24; k++) {
    cx.fillStyle = (k * 7 + (t >> 4)) % 5 ? '#fcd840' : '#3c2c1c';
    cx.fillRect(28 + (k % 12) * 14.5, 232 + (k > 11 ? 18 : 0), 4, 6);
  }
  const x = -40 + t * 0.78,
    y = 178 - Math.sin(Math.min(1, t / 420) * 1.5) * 90 + Math.sin(t * 0.06) * 4;
  for (let i = 0; i < 2; i++) {
    cx.fillStyle = '#c6cbdc';
    cx.fillRect(Math.round(x + 12), Math.round(y - 8 + i), 40 + i * 20, 1);
    put('goose' + (1 + ((t >> 3) % 2)), x + 38 + i * 22, y + 2 + Math.round(Math.sin(t * 0.1 + i) * 2));
  }
  put('frog', x - 1, y - 5);
  put('sleigh', x, y);
  for (let i = 0; i < 6; i++) {
    cx.fillStyle = BULB[i % 5];
    cx.fillRect(Math.round(x - 14 - i * 6 - (t % 6)), Math.round(y - 4 + Math.sin(t * 0.2 + i) * 4), 2, 2);
  }
  snow();
  if (t > 90) candy(cx, 'CROAK IS FREE', 8, 40, 2);
  if (t > 180 && t < 470) T8('MERRY CHRISTMAS, CROOK.', 112, 62, '#fcfcfc', 0.5);
  if (t > 180 && t < 470) T8('+5000', 112, 200, '#fcd840', 0.5);
  if (t > 470) {
    cx.fillStyle = 'rgba(7,6,15,.85)';
    cx.fillRect(8, 178, 208, 52);
    T8('SO HE TRIED', 112, 186, '#fcfcfc', 0.5);
    T8('ONE MORE CHIMNEY...', 112, 199, '#fcfcfc', 0.5);
    if (t > 600) T8('RECAPTURED.', 112, 215, '#ff4458', 0.5);
  }
}
function drawOver() {
  if (G.game) return drawRunOver();
  wall();
  candy(cx, 'BACK TO', 28, 58, 3);
  candy(cx, 'JAIL', 48, 88, 4);
  cx.fillStyle = '#101638';
  cx.fillRect(52, 134, 120, 70);
  cx.save();
  cx.beginPath();
  cx.rect(52, 134, 120, 70);
  cx.clip();
  bigFrog(cx, 112, 184, true);
  bars(cx, 62, 134, 100, 70, 25);
  cx.restore();
  T8(G.climb ? 'YOU GOT TO FLOOR ' + G.height : 'SCORE ' + G.score, 112, 218, '#fcd840', 0.5);
  T8('DUCKS EATEN ' + G.eaten, 112, 233, '#fcfcfc', 0.5);
  T8(
    ranks() ? (G.climb ? 'A NEW HIGH CLIMBER!' : 'A NEW REPEAT OFFENDER!') : 'BETTER LUCK NEXT EVE',
    112,
    252,
    '#54e868',
    0.5,
  );
}
function drawInitials() {
  wall();
  T8('SIGN YOUR RAP SHEET', 112, 56, '#fcd840', 0.5);
  T8(G.climb ? 'FLOOR ' + G.height : G.score, 112, 76, '#fcfcfc', 0.5, 2);
  G.name.forEach((n, i) => {
    const x = 62 + i * 50,
      on = i === G.slot;
    T8(String.fromCharCode(65 + n), x, 132, on ? '#fcd840' : '#fcfcfc', 0.5, 4);
    cx.fillStyle = on ? '#fcd840' : '#44447a';
    cx.fillRect(x - 16, 168, 30, 3);
    if (on)
      for (let j = 0; j < 5; j++) {
        cx.fillRect(x - 1 - j, 116 + j, j * 2 + 1, 1);
        cx.fillRect(x - 1 - j, 184 - j, j * 2 + 1, 1);
      }
  });
  T8('UP AND DOWN TO CHANGE', 112, 212, '#c6cbdc', 0.5);
  T8('JUMP FOR THE NEXT ONE', 112, 226, '#c6cbdc', 0.5);
}

// The flying game is drawn smooth, so while it is on, or on the page before it, the screen has FINE times as many dots each way.
let fine = 1;
const smooth = () =>
  G.state === 'setup'
    ? G.at === 'sky'
    : ['card', 'play', 'dying', 'clear'].includes(G.state) && st.scene === 'sky';
function sharp(n) {
  if (n === fine) return;
  fine = n;
  screen.width = W * n;
  screen.height = H * n;
  screen.style.imageRendering = n > 1 ? 'auto' : '';
  cx.imageSmoothingEnabled = false;
}
function draw() {
  sharp(smooth() ? FINE : 1);
  cx.setTransform(fine, 0, 0, fine, 0, 0);
  cx.fillStyle = '#07060f';
  cx.fillRect(0, 0, W, H);
  ({
    attract: [drawTitle, drawWanted, drawWorks, drawTides, drawBoard, drawHeights][G.page],
    select: drawSelect,
    map: drawMap,
    rec: drawRec,
    setup: drawSetup,
    spots: drawSpots,
    walk: drawMap,
    card: drawCard,
    play: drawPlay,
    dying: drawPlay,
    clear: drawPlay,
    escape: drawEscape,
    over: drawOver,
    initials: drawInitials,
  })[G.state]();
  if (['play', 'dying', 'clear'].includes(G.state)) ticker();
  hud();
  lights();
  if (paused) drawPause();
}

function drawPause() {
  if (G.help) {
    [0, drawWorks, drawTides][G.help]();
    T8(G.help > 1 ? 'PRESS JUMP TO GO BACK' : 'PRESS JUMP FOR MORE', 112, 270, '#fcd840', 0.5);
    return;
  }
  cx.fillStyle = 'rgba(7,6,15,.86)';
  cx.fillRect(0, 24, W, H);
  candy(cx, 'PAUSED', 40, 66, 3);
  MENU.forEach((s, i) => {
    const y = 112 + i * 38,
      on = G.menu === i;
    box(30, y, 164, 30, on ? '#fcd840' : '#34376e');
    T8(s, 112, y + 11, on ? '#fcd840' : '#c6cbdc', 0.5);
  });
  T8('UP AND DOWN, THEN JUMP', 112, 238, '#c6cbdc', 0.5);
}

// ---------- input ----------
const KEYS = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'jump',
  KeyX: 'tongue',
  KeyK: 'tongue',
  KeyJ: 'jump',
  Enter: 'start',
  KeyP: 'start',
  Escape: 'start',
};
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (G.state === 'initials' && /^Key[A-Z]$/.test(e.code) && !e.repeat) {
    G.name[G.slot] = e.key.toUpperCase().charCodeAt(0) - 65;
    if (!(G.name[G.slot] >= 0 && G.name[G.slot] < 26)) G.name[G.slot] = 0;
    if (G.slot < 2) G.slot++;
    e.preventDefault();
    return;
  }
  if (e.code === 'KeyM' && !e.repeat) {
    mute();
    return;
  }
  const k = KEYS[e.code];
  if (!k) return;
  if (e.target.closest && e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter')) return;
  e.preventDefault();
  keysUsed = true;
  if (!e.repeat) press(k);
  show();
});
addEventListener('keyup', e => {
  const k = KEYS[e.code];
  if (k) {
    release(k);
    show();
  }
});
addEventListener('blur', () => {
  for (const k in key) key[k] = 0;
  pause(true);
  show();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true);
  Snd.hold(document.hidden || paused);
});
// Phones only let sound start as a finger lifts, so the press alone is not enough.
for (const ev of ['keydown', 'pointerdown', 'pointerup', 'touchend', 'click'])
  addEventListener(ev, Snd.init, true);
const $ = id => document.getElementById(id),
  pad = $('pad'),
  btns = $('btns'),
  WAYS = ['left', 'right', 'up', 'down'];
function show() {
  for (const k of WAYS) $('go-' + k).classList.toggle('on', !!key[k]);
  for (const k of ['jump', 'tongue', 'start']) $(k).classList.toggle('on', !!key[k]);
}
// The arrow pad follows one thumb, the newest. It lights the arrow it is on.
let thumb = null,
  ways = [];
function steer(w) {
  ways = w;
  for (const k of WAYS) w.includes(k) ? press(k) : release(k);
  show();
}
function feel(e) {
  const r = pad.getBoundingClientRect();
  steer(wayTo(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, r.width, ways));
}
pad.addEventListener('pointerdown', e => {
  e.preventDefault();
  keysUsed = false;
  thumb = e.pointerId;
  ways = [];
  pad.setPointerCapture(thumb);
  feel(e);
});
pad.addEventListener('pointermove', e => {
  if (e.pointerId === thumb) feel(e);
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
  pad.addEventListener(ev, e => {
    if (e.pointerId === thumb) {
      thumb = null;
      steer([]);
    }
  });
// A thumb that misses Jump or Lick by a little presses the nearer one.
const fingers = {},
  nearer = e =>
    ['jump', 'tongue']
      .map(k => {
        const r = $(k).getBoundingClientRect();
        return [Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2), k];
      })
      .sort((a, b) => a[0] - b[0])[0][1];
btns.addEventListener('pointerdown', e => {
  e.preventDefault();
  keysUsed = false;
  const k = (fingers[e.pointerId] = nearer(e));
  btns.setPointerCapture(e.pointerId);
  press(k);
  show();
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
  btns.addEventListener(ev, e => {
    const k = fingers[e.pointerId];
    delete fingers[e.pointerId];
    if (k && !Object.values(fingers).includes(k)) {
      release(k);
      show();
    }
  });
{
  const b = $('start');
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    keysUsed = false;
    b.setPointerCapture(e.pointerId);
    press('start');
    show();
  });
  for (const ev of ['pointerup', 'pointercancel'])
    b.addEventListener(ev, () => {
      release('start');
      show();
    });
}
for (const k of ['jump', 'tongue', 'start'])
  $(k).addEventListener('click', e => {
    if (e.detail === 0) {
      press(k);
      setTimeout(() => {
        release(k);
        show();
      }, 80);
    }
  }); // a keyboard or a screen reader pressing the button
const tap = k => {
  press(k);
  setTimeout(() => release(k), 60);
};
screen.addEventListener('pointerdown', e => {
  screen.focus({ preventScroll: true });
  const r = screen.getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * W,
    y = ((e.clientY - r.top) / r.height) * H;
  if (paused) {
    if (G.help) return tap('jump');
    const i = Math.floor((y - 108) / 38);
    if (i >= 0 && i < 3) {
      G.menu = i;
      choose(i);
    }
    return;
  }
  if (G.lesson && G.state === 'play') return tap('jump');
  if (G.state === 'initials') {
    const i = clamp(Math.round((x - 62) / 50), 0, 2);
    if (y > 200) tap('jump');
    else if (i !== G.slot) {
      G.slot = i;
      Snd.sfx('tick');
    } else tap(y < 148 ? 'up' : 'down');
    return;
  }
  if (G.state === 'select') {
    if (G.t < 25) return;
    if (y > 60 && y < 258) {
      G.pick = clamp(Math.floor((y - 60) / 50), 0, 3);
      chosen();
    }
    return;
  }
  if (G.state === 'setup') {
    if (G.t > 12) tapSetup(x, y);
    return;
  }
  if (G.state === 'rec') {
    if (G.t > 12) tapRec(x, y);
    return;
  }
  if (G.state === 'spots') {
    if (G.t > 12) tapSpots(x, y);
    return;
  }
  if (G.state === 'card') {
    const i = cardRows().findIndex((r, k) => y > 222 + k * 20 - 3 && y < 222 + k * 20 + 19);
    if (i >= 0) {
      G.crow = i;
      cardChange(cardRows()[i], x < 150 ? -1 : 1);
      return;
    }
    G.crow = 0;
  }
  if (G.state === 'map') {
    const i = STOPS.findIndex(([a, b]) => Math.hypot(a - x, b - 10 - y) < 24);
    if (i >= 0 && i !== G.node) {
      G.node = i;
      Snd.sfx('tick');
    } else if (i >= 0 || y > 238) tap('jump');
    return;
  }
  if (G.state !== 'play') tap('jump');
});
// touch-action alone is not enough: a busy iPad can zoom on a double tap before the page has answered, and then nothing zooms it back.
document.addEventListener(
  'touchstart',
  e => {
    if (matchMedia('(hover:none)').matches && !e.target.closest('button')) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener('contextmenu', e => {
  if (e.target.closest('#cab')) e.preventDefault();
});
function mute() {
  const m = Snd.toggle();
  $('sound').textContent = m ? 'Sound off' : 'Sound on';
  $('sound').setAttribute('aria-pressed', String(!m));
}
$('exit').addEventListener('click', () => {
  leave();
  screen.focus({ preventScroll: true });
});
$('sound').addEventListener('click', () => {
  mute();
  screen.focus({ preventScroll: true });
});
$('sound').textContent = Snd.muted ? 'Sound off' : 'Sound on';
$('sound').setAttribute('aria-pressed', String(!Snd.muted));

// ---------- page ----------
function marquee() {
  const c = $('marquee'),
    x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  const w = c.width,
    h = c.height;
  x.fillStyle = '#8c1230';
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    x.fillStyle = '#a81a3a';
    for (let j = 0; j < h; j++)
      x.fillRect(Math.round(w / 2 + (i - 13) * 5 + (i - 13) * j * 0.55), j, 3 + (j >> 4), 1);
  }
  x.fillStyle = '#fcd840';
  x.fillRect(0, 0, w, 2);
  x.fillRect(0, h - 2, w, 2);
  candy(x, 'JAILHOUSE HOP', (w - 208) / 2, 12, 2, '#fcfcfc', '#54e868', '#30061a');
  put('frog', 14, h - 3, false, x);
  put('nog1', w - 15, h - 3, true, x);
}
let fitFor = '',
  fitAt = 0;
// Opened from an iPad's Home Screen, the height first includes the bar with the clock and settles a moment after loading, so labels() keeps checking it.
function fit() {
  const cab = $('cab'),
    wide = innerWidth,
    tall = innerHeight,
    touch = matchMedia('(hover:none)').matches,
    land = wide > tall && (touch || tall <= 520),
    phone = !land && (touch || wide <= 500),
    dpr = devicePixelRatio || 1;
  cab.style.minHeight = touch ? tall + 'px' : ''; // Safari keeps the old height if this is left to the stylesheet's 100%.
  const other = land
      ? 14
      : phone
        ? $('marquee').offsetHeight + 12 + (tall < 700 ? 190 : wide > 500 ? 252 : 236)
        : $('marquee').offsetHeight + $('panel').offsetHeight + 34,
    room = land ? wide - 330 : phone ? wide - 16 : Math.min(wide, 620) - 44;
  let s = Math.min(room / W, (tall - other) / H);
  const snap = Math.floor(s * dpr) / dpr;
  if (snap / s > (phone || land ? 0.96 : 0.86)) s = snap;
  s = Math.max(0.9, s);
  // The marquee grows with the screen, so at one window size only ever shrink, or the two can chase each other forever.
  const now = wide + 'x' + tall;
  if (now === fitFor) s = Math.min(s, fitAt);
  fitFor = now;
  fitAt = s;
  screen.style.width = W * s + 'px';
  screen.style.height = H * s + 'px';
  cab.style.setProperty('--w', W * s + 'px');
}
function posters() {
  $('gang').innerHTML = Object.keys(DUCKS)
    .map(
      k =>
        `<li><canvas width="26" height="26" data-k="${k}" aria-hidden="true"></canvas><div><b>${DUCKS[k].name.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase())}</b><span>${cap(NOTES[k])}</span></div><i>${DUCKS[k].pts}</i></li>`,
    )
    .join('');
  $('vials').innerHTML = Object.keys(TIDES)
    .map(
      k =>
        `<li><canvas width="14" height="14" data-v="${k}" aria-hidden="true"></canvas><div><b>${k === 'bpc' ? 'BPC-1225' : k === 'hgh' ? 'Ho-Ho-HGH' : k === 'reta' ? 'Reta-tree-tide' : cap(TIDES[k].name)}</b><span>${cap(TIDES[k].does)}</span></div></li>`,
    )
    .join('');
  document
    .querySelectorAll('[data-k]')
    .forEach(c => put(c.dataset.k + '1', 13, 26, false, c.getContext('2d')));
  document
    .querySelectorAll('[data-v]')
    .forEach(c => c.getContext('2d').drawImage(SPR['vial_' + c.dataset.v], 3, 2));
}
const cap = s => {
  s = s.toLowerCase();
  return s.replace(/(^|[.!?] +)([a-z])/g, (m, a, b) => a + b.toUpperCase());
};
marquee();
posters();
fit();
screen.focus({ preventScroll: true });
addEventListener('resize', fit);
new ResizeObserver(fit).observe($('panel'));

let last = 0,
  acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(100, now - last);
  last = now;
  acc += dt;
  while (acc >= 1000 / 60) {
    acc -= 1000 / 60;
    paused ? stepPause() : step();
  }
  draw();
  labels();
}
// The picture on the button shows what it does right now: his tongue, his pillow, the big shot, or the thing he is about to throw.
let pic = null;
function pictures(now, held) {
  const L = $('lickpic').getContext('2d'),
    J = $('jumppic').getContext('2d');
  for (const x of [L, J]) {
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, 28, 22);
  }
  put('frogJump', 14, 17, false, J);
  J.fillStyle = '#17662a';
  J.fillRect(8, 20, 12, 2);
  if (now === 'big shot') {
    for (let k = 0; k < 8; k++) {
      L.fillStyle = k % 2 ? '#fcd840' : '#ff88e4';
      for (let q = 4; q < 11; q++)
        L.fillRect(
          Math.round(13 + Math.cos(k * 0.785) * q * 1.2),
          Math.round(10 + Math.sin(k * 0.785) * q * 0.95),
          2,
          2,
        );
    }
    oval(L, 14, 11, 4, 4, '#fcfcfc');
    return;
  }
  put('frog', now === 'lick' ? 9 : 8, 21, false, L);
  if (now === 'swing') L.drawImage(PILLOWS.me, 14, 6);
  else if (now === 'lick') {
    L.fillStyle = '#c02850';
    L.fillRect(15, 14, 10, 3);
    L.fillStyle = '#fc7c9c';
    L.fillRect(15, 14, 10, 1);
    L.fillStyle = '#c02850';
    L.fillRect(24, 12, 4, 6);
  } else if (held.c) {
    oval(L, 21, 14, 6, 6, '#0b0a14');
    oval(L, 21, 14, 5, 5, held.c);
  } else if (held.duck) L.drawImage(SPR[held.duck + '1'], 13, 21 - SPR[held.duck + '1'].height);
  else L.drawImage(SPR.cake, 14, 8);
}
function labels() {
  if (innerWidth + 'x' + innerHeight !== fitFor) fit();
  const on = G.state === 'play' && f,
    held = on && f.full,
    s =
      G.state === 'card' && st.scene
        ? st.verb || 'Lick'
        : on && st.scene
          ? SCENES[st.scene].verb()
          : held
            ? 'Throw'
            : 'Lick',
    now = s === 'Throw' ? held.c || held.duck || 'cake' : s.toLowerCase(),
    b = $('lickword'),
    out = G.state === 'attract';
  if (pic !== now) {
    pic = now;
    pictures(now, held);
  }
  if (b.textContent !== s) b.textContent = s;
  if ($('exit').disabled !== out) $('exit').disabled = out;
}
// Starts the game. Inside a Claude artifact, a page that is updated mid-game hands over the run it was in.
function boot(d) {
  if (d && d.run) {
    Object.assign(G, { presents: 0, spat: 0, woke: 1 }, d.run);
    G.node = G.stage = clamp(G.stage, 0, STAGES.length - 1);
    startStage();
  }
  requestAnimationFrame(t => {
    last = t;
    frame(t);
  });
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot)
  hot.snapshot(() =>
    running()
      ? {
          run: {
            naughty: G.naughty,
            loop: G.loop,
            stage: G.stage,
            score: G.score,
            lives: Math.max(1, G.lives),
            next: G.next,
            eaten: G.eaten,
            spat: G.spat,
            presents: G.presents,
            climb: G.climb,
            height: G.height,
            game: G.game,
            round: G.round,
            part: G.part,
            tough: G.tough,
            land: G.land,
            seed: G.seed,
          },
        }
      : {},
  );
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
