// What is different about each landscape of the ball run: what the ground does, what is in the way, and how tough it is.
// One rule each, and it never changes:
//   Snow Hill    hills, hooks and cannons, and the snowball that chases him
//   Candy Land   jelly bounces him by itself, and hold jump goes higher. Chocolate is sticky, so jump over it.
//   Ice Cave     the ice cracks behind him, so keep rolling. Icicles shake before they drop, so roll past fast or wait. A fast hit smashes a wall.
//   Toy Factory  the arrows show which way a belt pulls. A stamper turns red before it drops, and he waits for green.
//   Giant Tree   swing from hook to hook, and ride leaves that go up and down
// A round is put together out of the pieces below, a different mix every round. Every piece starts and ends on solid ground with room to get going, and a robot plays each one.
// The letters are the same as in ride.js, plus: jelly and belt (what this piece of ground does, and how hard a belt pulls), goo chocolate (width),
// ici an icicle (how high it hangs), press a stamper (how far into its beat it starts), lift a leaf (width, how far it moves, how long that takes). The shape "ice" is always ice.
// A piece is [how tough it is from 1 to 3, what it is made of]. high: pieces with a letter on a hard way round.
const FLAG = ['flat', 60, 0, ['f', 30, 0]],
  LAST = ['flat', 300, 0, ['end', 110, 0]];
const PIECES = [
  null,
  {
    // ice cave
    in: [['flat', 190, 0, ['d', 120, 0]]],
    main: [
      [
        1,
        [
          ['ice', 168, 0, ['m', 20, 14, 8]],
          ['flat', 150, 0, ['d', 90, 0]],
        ],
      ],
      [1, [['flat', 330, 0, ['ici', 130, 0, 104], ['ici', 236, 0, 104], ['m', 60, 14, 3], ['d', 290, 0]]]],
      [
        1,
        [
          ['hill', 170, 76, ['d', 60, 0], ['d', 120, 0]],
          ['flat', 170, 0, ['w', 90, 0]],
        ],
      ],
      [
        1,
        [
          ['hill', 60, -28],
          ['gap', 60, 0, ['m', 4, 48, 4]],
          ['ice', 140, 0],
          ['flat', 140, 0, ['p', 60, 0]],
        ],
      ],
      [
        2,
        [
          ['flat', 60, 0],
          ['gap', 448, 0, ['i', 0, 0, 6], ['i', 224, 0, 6], ['m', 174, 44, 3], ['m', 398, 44, 3]],
          ['flat', 150, 0, ['d', 100, 0]],
        ],
      ],
      [
        2,
        [
          ['hill', 130, 60],
          ['ice', 196, 0, ['ici', 110, 0, 96]],
          ['flat', 230, 0, ['g', 90, 0], ['w', 170, 0]],
        ],
      ],
      [2, [['flat', 400, 0, ['ici', 110, 0, 104], ['w', 200, 0], ['ici', 310, 0, 104]]]],
      [
        3,
        [
          ['hill', 150, 70, ['d', 70, 0]],
          ['gap', 70, 0, ['m', 6, 46, 4]],
          ['ice', 252, 0, ['ici', 80, 0, 96], ['ici', 190, 0, 96]],
          ['flat', 140, 0, ['d', 70, 0]],
        ],
      ],
    ],
    high: [
      [
        ['flat', 190, 0, ['b', 150, 0]],
        ['step', 0, -40],
        ['flat', 230, 0, ['top', 20, 54, 170], ['m', 40, 68, 4], ['l', 150, 76], ['d', 190, 0]],
        ['hill', 90, 40],
        ['flat', 150, 0],
      ],
      [
        ['flat', 90, 0, ['c', 74, 11, 0.5]],
        ['gap', 150, 0],
        [
          'flat',
          280,
          0,
          ['top', -20, 90, 180],
          ['l', 120, 112],
          ['m', 10, 104, 4],
          ['d', 110, 0],
          ['w', 220, 0],
        ],
      ],
    ],
  },
  {
    // candy land
    in: [['flat', 190, 0, ['d', 130, 0]]],
    main: [
      [
        1,
        [
          ['flat', 330, 0, ['jelly'], ['m', 40, 40, 4], ['m', 180, 40, 4], ['d', 230, 0]],
          ['flat', 110, 0, ['d', 60, 0]],
        ],
      ],
      [
        1,
        [
          [
            'flat',
            330,
            0,
            ['goo', 100, 0, 44],
            ['goo', 220, 0, 50],
            ['m', 90, 48, 4],
            ['m', 214, 48, 4],
            ['d', 300, 0],
          ],
        ],
      ],
      [
        1,
        [
          ['hill', 220, 90, ['jelly'], ['d', 90, 0], ['d', 170, 0]],
          ['flat', 120, 0],
        ],
      ],
      [
        1,
        [
          ['flat', 330, 0, ['b', 70, 0], ['b', 180, 0], ['b', 290, 0], ['p', 128, 60], ['p', 236, 60]],
          ['flat', 130, 0, ['d', 90, 0]],
        ],
      ],
      [
        2,
        [
          ['flat', 200, 0, ['jelly'], ['m', 90, 70, 5]],
          ['step', 0, -58],
          ['flat', 240, 0, ['goo', 120, 0, 46], ['p', 190, 0]],
          ['hill', 90, 50],
        ],
      ],
      [
        2,
        [
          ['flat', 60, 0, ['b', 40, 0]],
          [
            'gap',
            366,
            0,
            ['top', 84, 0, 66],
            ['b', 122, 0],
            ['top', 226, 0, 84],
            ['b', 264, 0],
            ['m', 40, 62, 3],
            ['m', 176, 62, 3],
          ],
          ['flat', 150, 0, ['d', 80, 0]],
        ],
      ],
      [
        2,
        [
          ['hill', 80, -40],
          ['gap', 80, 0, ['m', 8, 50, 5]],
          ['flat', 240, 0, ['jelly'], ['g', 150, 0]],
          ['flat', 120, 0],
        ],
      ],
      [
        3,
        [
          ['flat', 170, 0, ['jelly']],
          ['step', 0, -58],
          ['flat', 170, 0, ['jelly'], ['m', 50, 60, 4]],
          ['step', 0, -58],
          ['flat', 200, 0, ['g', 120, 0], ['p', 160, 0]],
          ['hill', 200, 100, ['d', 100, 0]],
        ],
      ],
    ],
    high: [
      [
        ['flat', 230, 0, ['b', 198, 0]],
        ['step', 0, -40],
        ['flat', 250, 0, ['top', 30, 54, 170], ['m', 50, 68, 4], ['l', 170, 76], ['goo', 110, 0, 50]],
        ['hill', 90, 40],
        ['flat', 150, 0],
      ],
      [
        ['flat', 300, 0, ['jelly'], ['l', 170, 96], ['m', 60, 60, 3]],
        ['flat', 110, 0],
      ],
    ],
  },
  {
    // toy factory
    in: [['flat', 190, 0, ['d', 130, 0]]],
    main: [
      [
        1,
        [
          ['flat', 280, 0, ['belt', 1.2], ['d', 100, 0], ['d', 200, 0], ['m', 40, 14, 5]],
          ['flat', 100, 0],
        ],
      ],
      [1, [['flat', 330, 0, ['press', 190, 0, 0], ['m', 40, 14, 4], ['d', 290, 0]]]],
      [
        1,
        [
          ['flat', 230, 0, ['belt', -1.1], ['d', 110, 0]],
          ['flat', 80, 0],
          ['gap', 60, 0, ['m', 2, 48, 4]],
          ['flat', 130, 0, ['p', 80, 0]],
        ],
      ],
      [
        1,
        [
          ['flat', 90, 0, ['c', 74, 11, 0.5]],
          ['gap', 150, 0, ['m', 40, 60, 4]],
          ['flat', 280, 0, ['d', 130, 0], ['d', 200, 0]],
        ],
      ],
      [2, [['flat', 400, 0, ['press', 150, 0, 0], ['press', 290, 0, 80], ['g', 360, 0]]]],
      [
        2,
        [
          ['flat', 120, 0],
          ['flat', 300, 0, ['belt', 0.6], ['press', 190, 0, 40]],
          ['flat', 130, 0, ['d', 80, 0]],
        ],
      ],
      [
        2,
        [
          ['flat', 210, 0, ['belt', 1.2], ['m', 60, 14, 5]],
          ['gap', 96, 0, ['m', 6, 52, 5]],
          ['flat', 210, 0, ['belt', -1], ['d', 90, 0]],
          ['flat', 90, 0],
        ],
      ],
      [
        3,
        [
          ['flat', 110, 0],
          ['flat', 260, 0, ['belt', -0.8], ['press', 150, 0, 60]],
          ['flat', 90, 0, ['c', 74, 11, 0.785]],
          ['gap', 250, 10, ['c', 164, 70, 0.5], ['m', 40, 60, 3]],
          ['flat', 330, 0, ['d', 200, 0], ['d', 270, 0]],
        ],
      ],
    ],
    high: [
      [
        ['flat', 80, 0, ['c', 64, 11, 0.785]],
        [
          'gap',
          420,
          10,
          ['c', 154, 70, 0.785],
          ['c', 324, 129, 0.5],
          ['l', 402, 238],
          ['m', 40, 60, 3],
          ['m', 200, 116, 3],
        ],
        ['flat', 330, 0, ['d', 230, 0], ['p', 290, 0]],
      ],
      [
        ['flat', 190, 0, ['b', 150, 0]],
        ['step', 0, -40],
        ['flat', 270, 0, ['belt', 0.7], ['top', 20, 54, 170], ['l', 150, 76], ['m', 40, 68, 4]],
        ['hill', 90, 40],
        ['flat', 150, 0],
      ],
    ],
  },
  {
    // giant tree
    in: [['flat', 190, 0, ['d', 130, 0]]],
    main: [
      [
        1,
        [
          ['flat', 130, 0],
          ['gap', 190, 0, ['h', 80, 88]],
          ['flat', 170, 0, ['d', 110, 0]],
        ],
      ],
      [
        1,
        [
          ['flat', 130, 0],
          ['gap', 260, 0, ['lift', 50, 0, 156, 20, 210], ['m', 100, 44, 3]],
          ['flat', 160, 0, ['d', 100, 0]],
        ],
      ],
      [
        1,
        [
          ['flat', 90, 0],
          ['gap', 60, 0],
          ['flat', 130, 0, ['d', 80, 0]],
          ['step', 0, -34],
          ['flat', 150, 0, ['m', 30, 14, 5]],
          ['hill', 80, 34],
        ],
      ],
      [
        2,
        [
          ['flat', 130, 0],
          ['gap', 340, 0, ['h', 84, 88], ['h', 236, 96], ['p', 160, 66]],
          ['flat', 170, 0, ['g', 120, 0]],
        ],
      ],
      [
        2,
        [
          ['flat', 130, 0],
          [
            'gap',
            460,
            0,
            ['lift', 50, 0, 150, 20, 210],
            ['lift', 256, 0, 156, 12, 260],
            ['m', 100, 44, 3],
            ['m', 306, 44, 3],
          ],
          ['flat', 160, 0, ['d', 100, 0]],
        ],
      ],
      [
        2,
        [
          ['flat', 130, 0],
          ['gap', 390, 0, ['lift', 50, 0, 150, 18, 200], ['h', 284, 92]],
          ['flat', 180, 0, ['d', 120, 0]],
        ],
      ],
      [
        3,
        [
          ['flat', 130, 0],
          ['gap', 500, 0, ['h', 84, 88], ['h', 240, 92], ['h', 396, 96]],
          ['flat', 180, 0, ['d', 120, 0]],
        ],
      ],
      [
        3,
        [
          ['flat', 130, 0],
          ['gap', 580, 0, ['h', 84, 88], ['lift', 200, 0, 170, 20, 200], ['h', 470, 92]],
          ['flat', 180, 0, ['p', 100, 0]],
        ],
      ],
    ],
    high: [
      [
        ['flat', 130, 0],
        ['gap', 260, 0, ['lift', 50, 12, 156, 34, 260], ['l', 128, 104], ['m', 80, 74, 4]],
        ['flat', 190, 0, ['d', 120, 0]],
      ],
      [
        ['flat', 190, 0, ['b', 150, 0]],
        ['step', 0, -40],
        ['flat', 250, 0, ['top', 20, 54, 170], ['m', 40, 68, 4], ['l', 150, 76], ['g', 170, 0]],
        ['hill', 90, 40],
        ['flat', 150, 0],
      ],
    ],
  },
];
// Snow Hill in a run is the hill from the Nice list, a few stretches at a time. A stretch is everything between two flags.
const STRETCH = (() => {
  const out = [[]];
  for (const p of COURSE) {
    if (p.length > 3 && p[3][0] === 'f' && p[1] === 60) out.push([]);
    else out[out.length - 1].push(p);
  }
  return out;
})();
const letterless = p => p.map(q => (q[0] === 'l' && Array.isArray(q) ? null : q)).filter(Boolean);
// round 0 is the one on the Nice list: the same every time, so it can be learned.
function course(land, round) {
  const q = rnd(land * 97 + round * 31 + 5),
    out = [],
    n = 3 + (round === 0 || round > 4 ? 1 : 0);
  let L = 0;
  const put1 = piece => {
    let one = false;
    for (const p of piece)
      out.push(
        p
          .map(t => {
            if (!Array.isArray(t) || t[0] !== 'l') return t;
            one = true;
            return L < 3 ? ['l', t[1], t[2], 'HOP'[L]] : null;
          })
          .filter(t => t !== null),
      );
    if (one) L++;
  };
  if (!land) {
    for (const i of [
      [0, 2, 3],
      [0, 1, 2],
      [1, 3, 5],
      [0, 2, 5],
      [1, 2, 3],
    ][round % 5]) {
      put1(STRETCH[i]);
      out.push(FLAG);
    }
    put1(STRETCH[4]);
    out.push(FLAG, ['hill', 200, 80, ['d', 60, 0], ['d', 130, 0]], ['flat', 100, 0], LAST);
    return out;
  }
  const P = PIECES[land],
    most = round === 0 ? 2 : Math.min(3, 1 + Math.ceil(round / 3));
  let used = [];
  put1(P.in);
  for (let s = 0; s < n; s++) {
    const cap = Math.min(3, Math.max(1, s === 0 ? most - 1 : most)),
      bag = P.main.map((p, i) => i).filter(i => P.main[i][0] <= cap),
      list = [];
    for (let k = 0; k < 3; k++) {
      let c = bag.filter(i => !used.includes(i));
      if (!c.length) {
        used = list.slice();
        c = bag.filter(i => !used.includes(i));
      }
      if (!c.length) c = bag;
      const i = c[Math.floor(q() * c.length)];
      used.push(i);
      list.push(i);
    }
    list.forEach((i, k) => {
      put1(P.main[i][1]);
      if (k === 1 && s < 3) put1(P.high[(s + round) % P.high.length]);
    });
    out.push(FLAG);
  }
  out.push(LAST);
  return out;
}
const segAt = x => ride.segs.find(s => x >= s.a && x <= s.b),
  feelV = () => pushy() * (1 + G.heat * 0.05 + extra() * 0.5);
const BEAT = 170,
  RED = 86,
  DROP = 120,
  DOWN = 127,
  RISE = 146; // a stamper: green until RED, then red, then down it comes
const pressUp = p =>
  p.t < DROP
    ? 66
    : p.t < DOWN
      ? 66 * (1 - ((p.t - DROP) / (DOWN - DROP)) ** 2)
      : p.t < RISE
        ? 0
        : (66 * (p.t - RISE)) / (BEAT - RISE); // how high its foot is
// Everything that moves by itself, before the ball does.
function stepGround(r, b) {
  const V = feelV();
  r.clock = (r.clock || 0) + V;
  for (const p of r.tops)
    if (p.lift) {
      const was = p.y;
      p.y = p.y0 - Math.sin((r.clock * 6.283) / p.per) * p.amp;
      if (b.on && !r.can && b.x > p.a - 3 && b.x < p.b + 3 && Math.abs(b.y - was) < 3) {
        b.y = p.y;
        if (b.x < p.b - 40 && b.x > p.a) teach('leaf');
      }
    }
  for (const p of r.presses) {
    const was = p.t;
    p.t = (r.clock + p.off) % BEAT;
    const [x, y] = onScreen(p.x, p.y),
      here = x > -20 && x < W + 20;
    if (here && was < RED && p.t >= RED) Snd.sfx('tick');
    if (was < DOWN && p.t >= DOWN && here) {
      Snd.sfx('smash');
      G.shake = 5;
      burst(x, y, ['#fcd840', '#c6cbdc'], 10, 1.8);
    }
    if (p.x > b.x && p.x - b.x < 130 && Math.abs(p.y - b.y) < 30) teach('press');
  }
  for (const o of r.ici) {
    if (o.dead) continue;
    if (!o.t) {
      if (o.x - b.x < 96 && o.x > b.x - 10 && Math.abs(o.y - b.y) < 60 && r.safe <= 0) {
        o.t = 1;
        Snd.sfx('tick');
        teach('ici');
      }
      continue;
    }
    o.t++;
    if (o.t > 26) {
      o.v += 0.24;
      o.h -= o.v;
      if (o.h <= 0) {
        o.dead = 1;
        const [x, y] = onScreen(o.x, o.y);
        burst(x, y - 4, ['#fcfcfc', '#a4ecfc', '#84dcf4'], 14, 2);
        Snd.sfx('pop');
      }
    }
  }
}
// What the ground and the things on it do to the ball, after it has moved. True if that was the end of him.
function underfoot(r, b) {
  if (b.on && !r.swing) {
    const s = segAt(b.x);
    if (s && s.jelly && Math.abs(land(b.x) - b.y) < 4) {
      const big = key.jump || b.buf > 0;
      b.vy = big ? -5.7 : -3.5;
      b.on = false;
      b.air = 99;
      b.up = b.buf = 0;
      s.hit = 16;
      s.at = b.x;
      r.lastHook = null;
      Snd.sfx(big ? 'jump' : 'hop');
      if (big && !s.said) {
        s.said = 1;
        pop(...onScreen(b.x, b.y - 32), 'HOLD: HIGHER', '#fcd840');
      }
    }
    for (const g of r.goos)
      if (b.on && b.x > g.a - 4 && b.x < g.b + 4 && Math.abs(g.y - b.y) < 4) {
        if (b.vx > 0.75) b.vx = Math.max(0.75, b.vx - 0.5);
        if (!g.in) {
          g.in = 1;
          Snd.sfx('bonk');
          pop(...onScreen(b.x, b.y - 32), 'STICKY!', '#e0a070');
        }
      } else g.in = 0;
  }
  for (const s of r.segs) if (s.hit > 0) s.hit--;
  for (const g of r.goos) if (g.a > b.x && g.a - b.x < 110 && Math.abs(g.y - b.y) < 30) teach('goo');
  {
    const s = segAt(b.x + 60);
    if (s && b.on) {
      if (s.jelly) teach('jelly');
      if (s.belt) teach('belt');
    }
  }
  for (const p of r.tops) if (p.always && p.a > b.x && p.a - b.x < 70 && b.on) teach('ice');
  for (const p of r.presses) {
    const up = pressUp(p),
      d = b.x - p.x;
    if (Math.abs(p.y - b.y) > 70 || b.y - BALL * 2 > p.y - up) continue;
    if (p.t >= DROP && p.t <= DOWN + 2 && Math.abs(d) < 18 && b.y > p.y - up - 2 - 20)
      return crash('A STAMPER', 'FLATTENED BY');
    if (up < BALL * 2 - 2 && Math.abs(d) < 16 + BALL && b.y > p.y - 40) {
      b.x = p.x + (d < 0 ? -1 : 1) * (16 + BALL);
      if (d < 0 ? b.vx > 0 : b.vx < 0) b.vx = 0;
    }
  }
  for (const o of r.ici)
    if (
      !o.dead &&
      o.t > 26 &&
      Math.abs(o.x - b.x) < BALL + 3 &&
      o.y - o.h > b.y - BALL * 2 &&
      o.y - o.h - 26 < b.y
    )
      return crash('AN ICICLE', 'HIT BY');
  return false;
}
// ---------- drawing ----------
function drawFeel(cam, cy) {
  const r = ride,
    seen = (x, w = 40) => x > cam - w && x < cam + W + w,
    L = st.land || 0;
  for (const g of r.goos)
    if (seen(g.a, 80)) {
      const x = Math.round(g.a - cam),
        y = Math.round(g.y - cy),
        w = g.b - g.a;
      cx.fillStyle = '#3c1c0c';
      cx.fillRect(x, y - 2, w, 8);
      cx.fillStyle = '#7c4420';
      cx.fillRect(x + 1, y - 2, w - 2, 5);
      cx.fillStyle = '#c88850';
      for (let i = 5; i < w - 4; i += 11) cx.fillRect(x + i, y - 2, 5, 1);
      for (let i = 0; i < 3; i++) {
        const k = (G.t * 0.02 + i * 0.37) % 1;
        if (k < 0.8) oval(cx, x + 8 + (i * (w - 16)) / 2, y - 2 - k * 3, 2, 2, '#94582c');
      }
    }
  for (const o of r.ici)
    if (!o.dead && seen(o.x)) {
      const x = Math.round(o.x - cam) + (o.t && o.t <= 26 && !calm ? ((G.t >> 1) % 2 ? 1 : -1) : 0),
        y = Math.round(o.y - o.h - cy),
        top = Math.round(o.y - o.top - cy) - 26;
      if (!o.t || o.t <= 26) {
        cx.fillStyle = '#1c6090';
        cx.fillRect(x - 13, top - 8, 27, 9);
        cx.fillStyle = '#f4fcfc';
        cx.fillRect(x - 13, top - 9, 27, 3);
      }
      for (let j = 0; j < 26; j++) {
        const q = Math.round(6 * (1 - j / 26));
        cx.fillStyle = o.t ? '#fc9cac' : '#84dcf4';
        cx.fillRect(x - q, y - 26 + j, q * 2 + 1, 1);
        cx.fillStyle = '#fcfcfc';
        cx.fillRect(x - q, y - 26 + j, Math.max(1, q >> 1), 1);
      }
      if (o.t && o.t <= 26) T8('!', x, y + 4, '#ff4458', 0.5);
    }
  for (const p of r.presses)
    if (seen(p.x)) {
      const x = Math.round(p.x - cam),
        y = Math.round(p.y - cy),
        foot = Math.round(y - pressUp(p)),
        red = p.t >= RED && p.t < RISE,
        top = y - 112;
      cx.fillStyle = '#8c94b4';
      cx.fillRect(x - 3, top, 7, Math.max(0, foot - top - 14));
      cx.fillStyle = '#c6cbdc';
      cx.fillRect(x - 3, top, 2, Math.max(0, foot - top - 14));
      cx.fillStyle = '#1c1024';
      cx.fillRect(x - 17, foot - 16, 35, 16);
      cx.fillStyle = '#c83c4c';
      cx.fillRect(x - 16, foot - 15, 33, 14);
      cx.fillStyle = '#fcd840';
      for (let i = -16; i < 17; i += 8) cx.fillRect(x + i, foot - 5, 4, 4);
      cx.fillStyle = '#1c1024';
      cx.fillRect(x - 15, top - 14, 31, 18);
      cx.fillStyle = '#5c4468';
      cx.fillRect(x - 14, top - 13, 29, 16);
      oval(cx, x, top - 5, 5, 5, '#1c1024');
      oval(
        cx,
        x,
        top - 5,
        4,
        4,
        red ? (p.t < DROP && (G.t >> 2) % 2 && !calm ? '#7c1c28' : '#ff4458') : '#54e868',
      );
      cx.fillStyle = 'rgba(0,0,0,.25)';
      cx.fillRect(x - 15, y, 31, 3);
    }
}
