// The two side-scrolling stages.
// "roll": Croak inside a giant glass ornament. Gumdrops, ice walls, cannons you aim, hooks for his tongue, high roads and low roads.
// "sleigh": the flight home. The stick flies it, it stays where you leave it, and one button does the licking and the throwing.
// Bits, pops and flung ducks are kept in screen positions here, so they get nudged along whenever the view moves.
let ride = null;
const BALL = 12,
  SNOW = 40,
  SHOT = 5.6,
  SHOTG = 0.12,
  FAST = 2.6;

// ---------- the hill ----------
// Left to right: [shape, width, how far it drops (minus is up), things...]. A thing is [what, how far along, how high above the ground, more].
// d duck, g guard, m mints (count), p present, b gumdrop, top a ledge (width), i crumbling ice (pieces), w ice wall, c cannon (where it points until you aim it),
// h hook, l letter, snow starts the snowball, stop ends it, f checkpoint, end the way out.
// The shape "thin" is solid ground until the third flag, and after that it is ice that breaks behind him.
// What the other landscapes add is in course.js.
// Every flag he passes makes the whole ride faster, so the end is always harder than the start.
const COURSE = [
  // rolling, jumping, and the first gumdrop: hold jump on it for the high ledge
  ['flat', 150, 0],
  ['hill', 110, 36, ['m', 14, 14, 5]],
  ['flat', 110, 0, ['d', 50, 0]],
  ['hill', 50, -20],
  ['gap', 44, 0, ['m', 2, 42, 3]],
  ['thin', 112, 0],
  ['hill', 150, 60, ['d', 50, 0], ['d', 110, 0]],
  ['hill', 60, -28],
  ['gap', 62, 0, ['m', 4, 48, 4]],
  ['flat', 230, 0, ['p', 60, 0], ['b', 198, 0]],
  ['step', 0, -40],
  ['flat', 250, 0, ['top', 30, 54, 170], ['m', 50, 68, 4], ['l', 170, 76, 'H'], ['d', 120, 0]],
  ['flat', 60, 0, ['f', 30, 0]],
  // ice walls, and a bridge that will not wait
  ['hill', 200, 90, ['d', 70, 0], ['d', 140, 0]],
  ['flat', 90, 0, ['w', 60, 0]],
  ['flat', 300, 0, ['p', 20, 0], ['d', 90, 0]],
  ['hill', 70, -34],
  ['gap', 70, 0, ['m', 6, 46, 4]],
  ['flat', 210, 0, ['w', 170, 0]],
  ['thin', 84, 0],
  ['gap', 196, 0, ['i', 0, 0, 7], ['m', 20, 14, 8]],
  ['flat', 130, 0, ['g', 80, 0]],
  ['flat', 60, 0, ['f', 30, 0]],
  // cannons: straight across, or up to the ledge. Then two in the air.
  ['hill', 80, 30, ['m', 10, 14, 3]],
  ['flat', 90, 0, ['c', 74, 11, 0.5]],
  ['gap', 150, 0],
  ['flat', 280, 0, ['top', -20, 90, 180], ['m', 10, 104, 5], ['p', 120, 90], ['d', 110, 0], ['d', 190, 0]],
  ['flat', 80, 0, ['c', 64, 11, 0.785]],
  [
    'gap',
    420,
    10,
    ['c', 154, 70, 0.785],
    ['c', 324, 129, 0.5],
    ['l', 402, 238, 'O'],
    ['m', 40, 60, 3],
    ['m', 200, 116, 3],
  ],
  ['flat', 330, 0, ['d', 230, 0], ['p', 290, 0]],
  ['flat', 60, 0, ['f', 30, 0]],
  // hooks: lick one and swing
  ['flat', 90, 0, ['m', 20, 14, 4]],
  ['gap', 190, 0, ['h', 80, 88]],
  ['flat', 240, 0, ['d', 100, 0]],
  ['gap', 340, 0, ['h', 84, 88], ['h', 236, 96], ['p', 160, 66]],
  ['flat', 150, 0, ['b', 120, 0]],
  ['gap', 90, -10, ['m', 14, 62, 4]],
  ['flat', 130, 0, ['g', 80, 0]],
  ['flat', 60, 0, ['f', 30, 0]],
  // the snowball
  ['flat', 60, 0, ['snow', 20, 0]],
  ['hill', 220, 96, ['d', 60, 0], ['g', 120, 0], ['d', 180, 0]],
  ['hill', 70, -38],
  ['gap', 84, 0, ['m', 8, 50, 5]],
  ['flat', 210, 0, ['w', 170, 0]],
  ['hill', 110, 26, ['d', 30, 0], ['d', 70, 0]],
  ['gap', 70, 0, ['m', 6, 46, 4]],
  ['thin', 112, 0, ['d', 80, 0]],
  ['hill', 200, 84, ['d', 50, 0], ['d', 100, 0], ['g', 150, 0]],
  ['hill', 90, -44],
  ['gap', 84, 0, ['m', 8, 50, 5]],
  ['hill', 90, 50, ['d', 45, 0]],
  ['hill', 90, -50, ['m', 14, 14, 4]],
  ['flat', 130, 0],
  ['gap', 90, 0, ['m', 8, 50, 5]],
  ['flat', 120, 0, ['d', 70, 0]],
  ['flat', 20, 0, ['stop', 10, 0]],
  ['gap', 90, 0, ['m', 8, 50, 5]],
  ['flat', 100, 0, ['p', 60, 0]],
  ['flat', 60, 0, ['f', 30, 0]],
  // everything at once
  ['flat', 120, 0, ['d', 40, 0], ['b', 96, 0]],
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
  ['flat', 190, 0, ['d', 80, 0]],
  ['gap', 190, 0, ['h', 80, 88]],
  ['flat', 140, 0, ['d', 60, 0], ['c', 124, 11, 0.785]],
  [
    'gap',
    560,
    0,
    ['c', 154, 70, 0.785],
    ['c', 324, 129, 0.785],
    ['c', 494, 188, 0.3],
    ['l', 572, 298, 'P'],
    ['m', 40, 60, 3],
    ['m', 200, 116, 3],
    ['m', 366, 172, 3],
  ],
  ['flat', 420, 0, ['d', 200, 0], ['d', 300, 0], ['p', 380, 0]],
  ['flat', 60, 0, ['f', 30, 0]],
  ['hill', 260, 120, ['d', 60, 0], ['d', 110, 0], ['g', 160, 0], ['d', 210, 0]],
  ['flat', 100, 0, ['w', 60, 0]],
  ['flat', 300, 0, ['end', 110, 0]],
];
function layCourse() {
  const r = {
    segs: [],
    tops: [],
    holes: [],
    ducks: [],
    mints: [],
    gifts: [],
    gums: [],
    cans: [],
    flags: [],
    walls: [],
    hooks: [],
    letters: [],
    snows: [],
    goos: [],
    ici: [],
    presses: [],
    got: {},
    end: 0,
  };
  let x = 0,
    y = 150;
  for (const [kind, w, drop, ...things] of st.course || COURSE) {
    const thin = kind === 'ice' || (kind === 'thin' && r.flags.length > 2),
      shape = thin ? 'gap' : kind === 'thin' ? 'flat' : kind,
      own = n => (things.find(t => t[0] === n) || [])[1];
    if (thin)
      for (let i = 0; i < w / 28; i++)
        r.tops.push({ a: x + i * 28, b: x + i * 28 + 28, y, ice: 1, t: 0, always: kind === 'ice' });
    if (shape === 'flat' || shape === 'hill')
      r.segs.push({
        a: x,
        b: x + w,
        ya: y,
        yb: y + drop,
        jelly: things.some(t => t[0] === 'jelly'),
        belt: own('belt') || 0,
      });
    if (shape === 'gap') r.holes.push({ a: x, b: x + w, y: Math.max(y, y + drop) });
    for (const [what, along, up, more] of things) {
      const px = x + along,
        py = y + drop * clamp(along / (w || 1), 0, 1) - up;
      if (what === 'm')
        for (let i = 0; i < more; i++) {
          const mx = px + i * 16;
          r.mints.push({
            x: mx,
            y:
              shape === 'hill'
                ? y + drop * clamp((mx - x) / w, 0, 1) - up
                : py - (shape === 'gap' ? Math.sin(((i + 0.5) / more) * Math.PI) * 8 : 0),
          });
        }
      if (what === 'd' || what === 'g')
        r.ducks.push({
          k: what === 'g' ? 'goose' : ['pip', 'snow', 'cook'][r.ducks.length % 3],
          x: px,
          y: py,
          dir: -1,
          t: r.ducks.length * 7,
        });
      if (what === 'p') r.gifts.push({ x: px, y: py });
      if (what === 'b') r.gums.push({ x: px, y: py, sq: 0 });
      if (what === 'top') r.tops.push({ a: px, b: px + more, y: py });
      if (what === 'w') r.walls.push({ x: px, y: py, hp: 2 });
      if (what === 'i')
        for (let i = 0; i < more; i++)
          r.tops.push({ a: px + i * 28, b: px + i * 28 + 28, y: py, ice: 1, t: 0 });
      if (what === 'goo') r.goos.push({ a: px, b: px + more, y: py });
      if (what === 'ici') r.ici.push({ x: px, y: py, top: more, h: more, v: 0, t: 0 });
      if (what === 'press') r.presses.push({ x: px, y: py, off: more, t: more });
      if (what === 'lift')
        r.tops.push({
          a: px,
          b: px + more,
          y: py,
          y0: py,
          amp: things.find(t => t[1] === along && t[0] === 'lift')[4],
          per: things.find(t => t[1] === along && t[0] === 'lift')[5],
          lift: 1,
          t: 0,
        });
      if (what === 'c') r.cans.push({ x: px, y: py, aim: more, first: more });
      if (what === 'h') r.hooks.push({ x: px, y: py });
      if (what === 'l') r.letters.push({ x: px, y: py, s: more });
      if (what === 'snow' && !swap('snow')) r.snows.push({ from: px, to: 1e9 });
      if (what === 'stop' && r.snows.length) r.snows[r.snows.length - 1].to = px;
      if (what === 'f') r.flags.push({ x: px, y: py });
      if (what === 'end') r.end = px;
    }
    x += w;
    y += drop;
  }
  r.len = r.end;
  r.all = r.ducks.slice();
  return r;
}
function land(x) {
  for (const s of ride.segs)
    if (x >= s.a && x <= s.b) return s.ya + ((s.yb - s.ya) * (x - s.a)) / (s.b - s.a || 1);
  return null;
}
function slope(x) {
  for (const s of ride.segs) if (x >= s.a && x <= s.b) return (s.yb - s.ya) / (s.b - s.a || 1);
  return 0;
}
// What is under him: the ground, or a ledge he is above. He can jump up through a ledge and land on it.
function footing(x, y) {
  let g = land(x);
  for (const p of ride.tops)
    if (!p.gone && x > p.a - 3 && x < p.b + 3 && p.y >= y - 5 && (g === null || p.y < g)) g = p.y;
  return g;
}

// ---------- starting, and starting again after a crash ----------
function startRide() {
  ride = st.ride === 'roll' ? layCourse() : layNight();
  Object.assign(ride, {
    kind: st.ride,
    back: st.ride === 'roll' ? 60 : 0,
    start: st.ride === 'roll' ? 60 : 0,
    chain: 0,
    chainT: 0,
    cx: 0,
    cy: 0,
    sec: 0,
  });
  rideSpot();
}
function rideSpot() {
  const r = ride,
    x = r.back;
  spawnFrog(0);
  f.inv = 0;
  bits = [];
  flung = [];
  pops = [];
  r.chain = r.chainT = 0;
  r.tongue = null;
  r.safe = 110;
  if (r.kind === 'roll') {
    Object.assign(r, {
      b: { x, y: land(x), vx: 0, vy: 0, on: true, buf: 0, lick: 0, air: 0, roll: 0, up: 0 },
      ball: null,
      ballY: undefined,
      wait: 0,
      can: null,
      swing: null,
      lastHook: null,
      last: land(x),
    });
    r.cans.forEach(c => {
      c.used = 0;
      c.aim = c.first;
    });
    r.tops.forEach(p => {
      p.gone = 0;
      p.t = 0;
    });
    r.ici.forEach(o => {
      Object.assign(o, { h: o.top, v: 0, t: 0, dead: 0 });
    });
    r.snows.forEach(s => {
      if (s.to > x) s.done = 0;
    });
    if (swap('snow')) {
      r.big = 0.7;
      r.ducks = r.all.filter(d => d.x > x).map(d => ({ ...d, dead: 0 }));
    }
  } else {
    Object.assign(r, {
      x,
      s: { x: 52, y: 130, vx: 0, vy: 0 },
      thrown: [],
      orns: r.plan.filter(o => o.x > x + W).map(o => ({ ...o })),
    });
    r.v = speed();
    if (r.boss) Object.assign(r.boss, { wind: 0, t: 0 });
    r.lumps = [];
  }
  view(true);
  stand();
}
// Pop-ups and banners look for the frog on the screen, so tell them where he is.
function stand() {
  const r = ride;
  [f.x, f.y] = r.kind === 'roll' ? onScreen(r.b.x, r.b.y) : [r.s.x, r.s.y];
}
const rideDone = () =>
  ride.kind === 'roll'
    ? clamp((ride.b.x - ride.start) / (ride.len - ride.start), 0, 1)
    : ride.boss
      ? 0.94 + (0.06 * ride.boss.hits) / st.hits[hard() ? 1 : 0]
      : clamp(ride.x / ride.len, 0, 1) * 0.94;
const near = () => (ride.ball === null ? 999 : ride.b.x - ride.ball - SNOW - BALL);
function rideTense() {
  return ride.kind === 'roll' && (near() < 60 || (swap('snow') && ride.big < 0.25));
}
function rideStatus() {
  const r = ride;
  if (r.kind === 'roll')
    return r.can
      ? { s: 'UP, DOWN: AIM. JUMP: FIRE', c: '#8c5028', left: 1 }
      : near() < 60
        ? { s: 'SNOWBALL! KEEP ROLLING', c: '#a83018', left: clamp(1 - near() / 60, 0.1, 1) }
        : !r.swing && hookNear()
          ? { s: keysUsed ? 'PRESS X TO GRAB THE HOOK' : 'LICK TO GRAB THE HOOK', c: '#7c5c10', left: 1 }
          : swap('snow')
            ? { s: 'ROLL OVER DUCKS TO GROW', c: '#24508c', left: Math.max(0.02, r.big) }
            : null;
  if (swap('coal'))
    return {
      s: target() ? (keysUsed ? 'NOW! PRESS X TO DROP' : 'NOW! TAP TO DROP') : 'LINE UP WITH A CHIMNEY',
      c: target() ? '#1b7a34' : '#44447a',
      left: 1,
    };
  const o = coming(120),
    w = r.boss;
  if (w && !w.dead)
    return f.full
      ? lined()
        ? { s: keysUsed ? 'NOW! PRESS X TO THROW' : 'NOW! TAP THROW', c: '#1b7a34', left: 1 }
        : { s: 'LINE UP WITH THE WARDEN', c: '#8c5028', left: 1 }
      : {
          s: r.orns.some(q => !q.dead && q.x - r.x > r.s.x)
            ? 'LINE UP AND LICK THAT'
            : 'WAIT FOR HIM TO THROW',
          c: '#8c5028',
          left: 1,
        };
  if (f.full) return { s: keysUsed ? 'PRESS X TO THROW IT' : 'TAP THROW', c: '#8c5028', left: 1 };
  return o ? { s: 'ORNAMENT! LICK TO CATCH IT', c: '#8c5028', left: 1 } : null;
}
// Everything already on screen slides along with the view.
function view(jump) {
  const r = ride,
    x0 = r.cx,
    y0 = r.cy;
  if (r.kind === 'roll') {
    const b = r.b,
      wx = Math.max(0, r.can ? b.x - 46 : b.x - 82 + b.vx * 10),
      wy = r.can || b.shot || r.swing ? b.y - 196 : Math.min(r.last, b.y) * 0.5 + b.y * 0.5 - 172;
    r.cx += (wx - r.cx) * (jump ? 1 : 0.12);
    r.cy += (wy - r.cy) * (jump ? 1 : b.shot ? 0.14 : 0.1);
  } else r.cx = r.x;
  if (!jump)
    for (const list of [bits, flung, pops])
      for (const o of list) {
        o.x -= r.cx - x0;
        o.y -= r.cy - y0;
      }
}
const onScreen = (x, y) => [x - ride.cx, y - ride.cy];
function flatten(d, dir) {
  // every one in a row is worth more, like a fruitcake
  const r = ride,
    [x, y] = onScreen(d.x, d.y);
  d.dead = 1;
  r.chain = r.chainT > 0 ? Math.min(2, r.chain + 1) : 1;
  r.chainT = 150;
  G.eaten++;
  if (swap('snow')) grow(d);
  const p = (d.k === 'goose' ? 300 : DUCKS[d.k].pts) * r.chain;
  add(p);
  pop(x, y - 22, p + (r.chain > 1 ? ' X' + r.chain : ''), r.chain > 1 ? '#fcd840' : '#fcfcfc');
  flung.push({ k: d.k, x, y: y - 8, vx: dir * R(1.5, 3), vy: R(-4, -2.8), t: 0 });
  burst(x, y - 8, ['#fcfcfc', '#fcd840'], 9, 1.8);
  Snd.sfx(d.k === 'goose' ? 'honk' : 'quack');
  G.shake = 3;
}
function grab(list, x, y, reach, get) {
  for (const o of list)
    if (!o.dead && Math.abs(o.x - x) < reach && Math.abs(o.y - y) < reach + 4) {
      o.dead = 1;
      get(o);
    }
}
function mint(o) {
  add(20);
  Snd.sfx('tick');
  const [x, y] = onScreen(o.x, o.y);
  burst(x, y, ['#fcfcfc', '#e8283c'], 4, 0.9);
}
function ridePresent(o) {
  const [x, y] = onScreen(o.x, o.y);
  takeGift({ x, y });
}
// H, O and P, one on each high road. All three make an extra life.
function letter(o) {
  const r = ride,
    [x, y] = onScreen(o.x, o.y);
  r.got[o.s] = 1;
  add(500);
  Snd.sfx('key');
  burst(x, y, ['#fcd840', '#fcfcfc'], 14, 2);
  const n = 3 - Object.keys(r.got).length;
  if (n) pop(x, y - 14, n + (n > 1 ? ' MORE LETTERS' : ' MORE LETTER'), '#fcd840');
  else {
    G.lives++;
    Snd.sfx('life');
    say('EXTRA LIFE!', 'YOU FOUND H, O AND P', '#fcd840');
  }
}
function finishRide() {
  G.bonus = Math.max(500, Math.round(st.par - ride.sec / 60) * 50 + 500);
  G.paid = 0;
  f.full = false;
  add(G.bonus);
  go('clear');
  Snd.play(null);
  Snd.sfx('clear');
}
function crash(why, how) {
  if (ride.safe > 0) return false;
  ouch(why, how);
  return true;
}
function stepRide() {
  const r = ride;
  r.sec++;
  if (r.chainT > 0) r.chainT--;
  if (r.safe > 0) r.safe--;
  r.kind === 'roll' ? stepRoll() : stepSleigh();
  if (G.state !== 'play') return;
  view();
  stand();
  for (const q of flung) {
    q.t++;
    q.x += q.vx;
    q.vy += 0.17;
    q.y += q.vy;
  }
  flung = flung.filter(q => q.y < 330);
  for (const k of ['ducks', 'mints', 'gifts', 'letters']) if (r[k]) r[k] = r[k].filter(o => !o.dead);
  stepBits();
}

// ---------- the ornament ----------
const swift = () =>
  Math.min(st.course ? 1.18 : 1.3, Math.max(1, 0.5 + 0.5 * pushy()) * (1 + G.heat * 0.05 + extra() * 0.15)); // how hard he can push the ball. Easy slows down everything around him, not him, or the long jumps would come up short.
const hookNear = () => {
  const b = ride.b,
    y = b.y - BALL;
  return ride.hooks.find(
    h => h !== ride.lastHook && h.x > b.x - 14 && h.x - b.x < 86 && y - h.y > 6 && y - h.y < 112,
  );
};
// The dots in front of a cannon come from the same sums as the shot, so they never lie.
function flight(c, n = 110) {
  const p = [];
  let x = c.x,
    y = c.y,
    vx = Math.cos(c.aim) * SHOT,
    vy = -Math.sin(c.aim) * SHOT;
  for (let i = 0; i < n; i++) {
    x += vx;
    vy += SHOTG;
    y += vy;
    const g = vy > 0 ? footing(x, y + BALL - vy) : null;
    p.push([x, y]);
    if (g !== null && y + BALL >= g) break;
    if (i > 8 && ride.cans.some(o => o !== c && !o.used && Math.abs(o.x - x) < 18 && Math.abs(o.y - y) < 20))
      break;
  }
  return p;
}
function stepRoll() {
  const r = ride,
    b = r.b,
    lr = (key.right ? 1 : 0) - (key.left ? 1 : 0);
  if (hit.jump) b.buf = 8;
  else if (b.buf > 0) b.buf--;
  if (hit.tongue) b.lick = 16;
  else if (b.lick > 0) b.lick--;
  for (const g of r.gums) if (g.sq > 0) g.sq--;
  for (const d of r.ducks) d.t++;
  for (const p of r.tops)
    if (p.t > 0 && !p.gone && ++p.t > 34) {
      p.gone = 1;
      Snd.sfx('pop');
      burst(...onScreen((p.a + p.b) / 2, p.y + 4), ['#fcfcfc', '#8cc4f0'], 7, 1.2);
    }
  stepGround(r, b);
  // in a cannon: up and down aim it, jump fires it, and the snowball waits
  if (r.can) {
    const c = r.can;
    b.x = c.x;
    b.y = c.y + BALL;
    c.t++;
    const turn = (key.up ? 1 : 0) - (key.down ? 1 : 0);
    if (turn) {
      c.aim = clamp(c.aim + turn * 0.02, 0.15, 1.4);
      if (c.t % 8 === 0) Snd.sfx('tick');
    }
    if (c.t > 10 && (b.buf > 0 || b.lick > 0)) {
      Object.assign(b, {
        vx: Math.cos(c.aim) * SHOT,
        vy: -Math.sin(c.aim) * SHOT,
        on: false,
        buf: 0,
        lick: 0,
        air: 99,
        shot: 1,
        up: 0,
      });
      c.used = 1;
      r.can = null;
      Snd.sfx('smash');
      Snd.sfx('power');
      G.shake = 8;
      burst(...onScreen(b.x + 12, b.y - 24), ['#fcd840', '#fc8c28', '#fcfcfc'], 16, 2.4);
    }
    return;
  }
  const from = b.y;
  if (r.swing) {
    // his tongue has a hook: over he goes, and off the far side
    const s = r.swing;
    s.t++;
    s.len += (62 - s.len) * 0.12;
    const k = s.t / 46,
      a = s.a + (1.15 - s.a) * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, k)));
    b.x = s.h.x + Math.sin(a) * s.len;
    b.y = s.h.y + Math.cos(a) * s.len + BALL;
    b.roll += 0.04;
    if (k >= 0.8 || (s.t > 8 && b.buf > 0)) {
      Object.assign(b, { vx: 3.4, vy: -2.7, on: false, buf: 0, air: 99, up: 0 });
      r.lastHook = s.h;
      r.swing = null;
      Snd.sfx('jump');
    }
  } else if (b.on) {
    const main = land(b.x),
      sl = main !== null && Math.abs(main - b.y) < 6 ? slope(b.x) : 0;
    b.vx = clamp(
      (b.vx + sl * 0.15 * (sl * lr < 0 ? 0.25 : 1) + lr * 0.058 * swift()) * 0.981,
      -2,
      4.4 + G.heat * 0.1,
    );
    /* holding the stick always gets him up a hill */ const under1 =
        main !== null && Math.abs(main - b.y) < 6 && segAt(b.x),
      nx = b.x + b.vx + (under1 ? under1.belt : 0),
      g = footing(nx, b.y);
    if (g !== null && g < b.y - 7) {
      b.vx = Math.min(0, b.vx);
      b.vy = 0;
    } // a wall
    else if (g === null || g > b.y + Math.abs(b.vx) * 0.7 + 1.5) {
      b.on = false;
      b.x = nx;
      b.y += b.vy;
      b.air = 0;
    } // off an edge. Over the top of a hill he stays on the snow, so he can always jump.
    else {
      b.vy = g - b.y;
      b.x = nx;
      b.y = g;
      r.last = g;
    }
  } else {
    b.air++;
    if (b.up > 0) b.up = key.jump ? b.up - 1 : 0;
    b.vy = Math.min(5.4, b.vy + (b.shot ? SHOTG : b.up > 0 ? 0.09 : 0.19));
    if (!b.shot && lr * b.vx < 3) b.vx = clamp(b.vx + lr * 0.06, -2, 4.6);
    const nx = b.x + b.vx,
      ny = b.y + b.vy,
      g = footing(nx, b.y);
    if (g !== null && ny >= g && (b.vy >= 0 || b.y > g + 7)) {
      if (b.y > g + 7) {
        b.vx = 0;
        b.shot = 0;
        b.y = ny;
      } else {
        b.x = nx;
        b.y = g;
        b.on = true;
        b.shot = 0;
        r.lastHook = null;
        b.vx = clamp(b.vx + slope(nx) * b.vy * 0.3, -2, 4.6);
        if (b.vy > 3) {
          burst(...onScreen(nx, g), ['#fcfcfc', '#a9dcff'], 7, 1.3);
          Snd.sfx('bonk');
        }
        b.vy = 0;
        r.last = g;
      }
    } else {
      b.x = nx;
      b.y = ny;
    }
  }
  if (underfoot(r, b)) return;
  if (b.on)
    for (const p of r.tops)
      if (p.ice && !p.t && b.x > p.a && b.x < p.b && Math.abs(p.y - b.y) < 3) {
        p.t = 1;
        Snd.sfx('tick');
      }
  const soon = b.on && b.vx > 0.8 && r.gums.some(g => g.x > b.x && g.x - b.x < 40 && Math.abs(g.y - b.y) < 8);
  if (soon && b.buf > 0) b.buf = 9; // jump pressed just before a gumdrop is meant for the gumdrop
  if (b.buf > 0 && !soon && !r.swing && !b.shot && (b.on || b.air < 7)) {
    b.vy = Math.max(-4.8, Math.min(b.vy, 0) - 3.5);
    /* a fast ramp helps a jump, but never enough to fly over the next landing */ b.on = false;
    b.air = 99;
    b.up = 17;
    b.buf = 0;
    Snd.sfx('jump');
  }
  if (b.x < 14) {
    b.x = 14;
    b.vx = Math.max(0, b.vx);
  }
  b.roll += b.vx / BALL;
  // the tongue: a hook if there is one close, or whoever is just ahead
  const h = !r.swing && hookNear();
  if (h && !b.on && h.x - b.x < 70) teach('hook');
  if (b.lick > 0 && h) {
    b.lick = 0;
    const y = b.y - BALL;
    r.swing = {
      h,
      t: 0,
      a: Math.min(0.3, Math.atan2(b.x - h.x, y - h.y)),
      len: Math.hypot(b.x - h.x, y - h.y),
    };
    b.shot = 0;
    b.on = false;
    Snd.sfx('lick');
  } else if (hit.tongue && !r.tongue && !r.swing && !h) {
    r.tongue = { len: 4, out: true };
    Snd.sfx('lick');
  }
  if (r.tongue) {
    const T = r.tongue,
      y = b.y - BALL;
    T.len += T.out ? 8 : -8;
    if (T.len > 52) T.out = false;
    for (const d of r.ducks)
      if (T.out && !d.dead && d.x > b.x && d.x < b.x + T.len + 8 && Math.abs(d.y - 8 - y) < 18) {
        flatten(d, 1);
        T.out = false;
      }
    for (const p of r.gifts)
      if (!p.dead && p.x > b.x && p.x < b.x + T.len + 6 && Math.abs(p.y - 4 - y) < 18) {
        p.dead = 1;
        ridePresent(p);
      }
    if (T.len <= 0) r.tongue = null;
  }
  // a gumdrop always bounces him. Jump, held or pressed right around the bounce, makes it a big one.
  if (b.gum > 0) {
    b.gum--;
    if (b.buf > 0 && b.vy < 0) {
      b.vy = Math.min(b.vy, -6.2);
      b.gum = b.buf = 0;
      pop(...onScreen(b.x, b.y - 30), 'BIG BOUNCE', '#fcd840');
      Snd.sfx('jump');
    }
  }
  for (const g of r.gums) {
    if (!b.shot && b.on && g.x > b.x && g.x - b.x < 70 && Math.abs(g.y - b.y) < 8) teach('gum');
    if (Math.abs(g.x - b.x) < 18 && b.y > g.y - 11 && from < g.y + 8 && b.vy >= 0) {
      const big = key.jump || b.buf > 0;
      b.gum = big ? 0 : 12;
      b.vy = big ? -6.5 : -4.6;
      b.on = false;
      b.shot = 0;
      b.air = 99;
      b.up = 0;
      b.buf = 0;
      b.vx = clamp(b.vx, 1.8, 3.2);
      /* a gumdrop always sends him the same way, however fast he came */ r.lastHook = null;
      g.sq = 14;
      Snd.sfx('bell');
      if (big) {
        const [x, y] = onScreen(g.x, g.y);
        pop(x, y - 30, 'BIG BOUNCE', '#fcd840');
        burst(x, y - 8, ['#ff4458', '#fcfcfc'], 10, 1.8);
      }
    }
  }
  for (const c of r.cans)
    if (!c.used && Math.abs(c.x - b.x) < 18 && Math.abs(c.y - (b.y - BALL)) < 20) {
      r.can = c;
      c.t = 0;
      b.vx = b.vy = b.buf = b.lick = b.shot = 0;
      r.swing = null;
      Snd.sfx('gulp');
      teach('aim');
    }
  // an ice wall: fast smashes it, slow cracks it
  for (const w of r.walls) {
    if (!w.broke && w.x > b.x && w.x - b.x < 80 && Math.abs(w.y - b.y) < 30) teach('wall');
    if (!w.broke && b.vx > 0 && b.x < w.x && b.x + BALL + 5 > w.x && b.y > w.y - 44 && b.y < w.y + 20) {
      const quick = b.vx > FAST || b.shot || (swap('snow') && r.big > 0.5),
        [x, y] = onScreen(w.x, w.y);
      if (quick || --w.hp <= 0) {
        w.broke = 1;
        b.vx *= 0.85;
        add(quick ? 200 : 50);
        pop(x, y - 50, quick ? 'SMASH! 200' : '50', '#5cf0d0');
        burst(x, y - 20, ['#fcfcfc', '#a9dcff', '#8cc4f0'], 22, 2.6);
        Snd.sfx('smash');
        G.shake = 8;
      } else {
        b.vx = -1.7;
        b.shot = 0;
        pop(x, y - 50, 'CRACK! AGAIN', '#fcfcfc');
        burst(x, y - 20, ['#fcfcfc', '#a9dcff'], 6, 1.4);
        Snd.sfx('bonk');
      }
    }
  }
  const wide = swap('snow') ? r.big * 9 : 0;
  for (const d of r.ducks)
    if (!d.dead && Math.abs(d.x - b.x) < 17 + wide && Math.abs(d.y - 8 - (b.y - BALL)) < 18 + wide)
      flatten(d, Math.sign(b.vx) || 1);
  grab(r.mints, b.x, b.y - BALL, 17, mint);
  grab(r.gifts, b.x, b.y - 8, 16, ridePresent);
  grab(r.letters, b.x, b.y - BALL, 20, letter);
  for (const q of r.flags)
    if (!q.up && b.x > q.x) {
      q.up = 1;
      r.back = q.x;
      const [x, y] = onScreen(q.x, q.y);
      pop(x, y - 62, 'CHECKPOINT', '#54e868');
      Snd.sfx('key');
      hotter('EVERY FLAG SPEEDS YOU UP');
    }
  if (b.x > r.end) {
    finishRide();
    return;
  }
  if (swap('snow') && melt()) return;
  const pit = r.holes.find(o => b.x >= o.a - 14 && b.x <= o.b + 14);
  if ((pit && b.y > pit.y + 110) || b.y > r.last + 700) {
    // the second one is only a safety net: nobody falls forever
    ouch('A LONG WAY DOWN', 'OUCH! THAT WAS');
    return;
  }
  chase();
}
// The snowball has one stretch of hill to itself. It never gives up, but it never starts from too far back either.
function chase() {
  const r = ride,
    b = r.b;
  for (const s of r.snows)
    if (!s.done && b.x > s.from && b.x < s.to) {
      s.done = 1;
      r.ball = b.x - 200;
      r.to = s.to;
      r.ballY = undefined;
      r.wait = 30;
      Snd.sfx('alarm');
      say('SNOWBALL!', 'KEEP AHEAD OF IT', '#fcfcfc');
    }
  if (r.ball === null) return;
  if (r.wait > 0) {
    r.wait--;
    return;
  }
  r.ball = Math.max(
    r.ball + 1.4 * (0.4 + 0.6 * pushy()) * (1 + extra() + G.heat * 0.05),
    Math.min(b.x, r.to) - 205,
  );
  const y = land(r.ball + 20);
  if (y !== null) r.ballY = r.ballY === undefined ? y : r.ballY + clamp(y - r.ballY, -4, 4);
  if (r.ball > r.to) {
    r.ballY += 6;
    r.ball += 0.5;
    if (r.ballY > r.cy + 420) r.ball = null;
    return;
  }
  if (r.ball + SNOW + BALL - 8 > b.x) crash('A GIANT SNOWBALL', 'FLATTENED BY');
}

// ---------- the sleigh ----------
// The same night every time, so it can be learned. One letter is one stretch of sky:
// m mints, d ducks on balloons, o an ornament with a duck behind it to throw it at, c a chimney, C a chimney and a cloud, k a cloud, g a guard on balloons, p a present, F a checkpoint. After the last one the warden comes back.
// Each stretch is faster than the last, with tighter gaps and guards that swing wider.
const ROOF = 262,
  CELL = 150,
  NIGHTS = 'mdmocdogFcpdoCgkFdCogcpCgkFCmogCdkCpgmoCF';
function layNight() {
  const coal = swap('coal'),
    r = {
      q: rnd(coal ? 771 : 1225),
      n: 0,
      fed: 0,
      chims: [],
      clouds: [],
      ducks: [],
      mints: [],
      gifts: [],
      flags: [],
      plan: [],
      lumps: [],
      thrown: [],
      boss: null,
      len: 250,
    };
  stretch(r, coal ? 'mccdcFcgcCcpcFccCdcgcF' + ROUND : NIGHTS);
  return r;
}
function stretch(r, letters) {
  const q = r.q,
    small = ['pip', 'snow', 'cook'];
  let x = r.len,
    n = r.n;
  const duck = (k, dx, y) =>
    r.ducks.push({ k, x: x + dx, y, y0: y, dir: -1, t: r.ducks.length * 9, float: 1 });
  for (const c of letters) {
    const y = 90 + q() * 110,
      h = 50 + q() * 46,
      part = Math.min(4, r.flags.length);
    n++;
    if (c === 'm') for (let k = 0; k < 7; k++) r.mints.push({ x: x + k * 18, y: y + Math.sin(k * 0.8) * 22 });
    if (c === 'd') {
      duck(small[n % 3], 40, y);
      duck(small[(n + 1) % 3], 100, clamp(y + 34, 80, 210));
    }
    if (c === 'o') {
      r.plan.push({ x: x + 60, y0: y, y, v: -0.7, wave: 12 + part * 4, c: BAUBLE[n % 4], t: 0 });
      duck(small[n % 3], 120, y + 6);
    }
    if (c === 'c' || c === 'C') {
      r.chims.push({ x: x + 70, h: Math.round(h), t: 0 });
      for (let k = 0; k < 4; k++) r.mints.push({ x: x + 44 + k * 17, y: ROOF - h - 44 });
    }
    if (c === 'C' || c === 'k')
      r.clouds.push({
        x: x + 70,
        y: Math.round(c === 'C' ? Math.min(ROOF - h - 126 + part * 13, 84 + part * 11) : 88 + part * 12),
      });
    if (c === 'g') {
      duck('goose', 90, y + 10);
      r.ducks[r.ducks.length - 1].sway = 14 + part * 9;
    }
    if (c === 'p') r.gifts.push({ x: x + 70, y: y + 10 });
    if (c === 'F') r.flags.push({ x: x + 40 });
    x += CELL;
  }
  r.len = x;
  r.n = n;
}
const speed = () => Math.min(3, (1.35 + G.heat * 0.38 + ride.fed * 0.08) * (1 + extra()) * pushy()),
  SCROLL = () => ride.v,
  coming = far =>
    ride.orns.find(
      o =>
        !o.dead &&
        o.x - ride.x > ride.s.x &&
        o.x - ride.x - ride.s.x < far &&
        Math.abs(o.y - ride.s.y + 6) < 44,
    );
function stepSleigh() {
  const r = ride,
    s = r.s;
  r.v += (speed() - r.v) * 0.02;
  const go1 = SCROLL(),
    lx = (key.right ? 1 : 0) - (key.left ? 1 : 0),
    ly = (key.down ? 1 : 0) - (key.up ? 1 : 0),
    slow = lx && ly ? 0.76 : 1;
  r.x += go1;
  // It goes where the stick points and stops when he lets go. Nothing ever pulls it down.
  s.vx += (lx * 1.9 * slow - s.vx) * 0.22;
  s.vy += (ly * 2 * slow - s.vy) * 0.22;
  s.x = clamp(s.x + s.vx, 20, r.boss ? 112 : 140);
  s.y = clamp(s.y + s.vy, 62, ROOF - 4);
  if (hit.jump) hit.tongue = 1;
  const x = r.x + s.x,
    y = s.y - 9;
  for (const d of r.ducks) {
    d.t++;
    d.y = d.y0 + Math.sin(d.t * 0.05) * (d.sway || (d.k === 'goose' ? 14 : 5));
  }
  // one button: lick, or throw what he is holding
  if (swap('coal')) deliver();
  else if (hit.tongue && !r.tongue) {
    if (f.full) {
      r.thrown.push({ x: x + 12, y: y, c: f.full.c, t: 0 });
      f.full = false;
      Snd.sfx('throw');
    } else {
      r.tongue = { len: 4, out: true };
      Snd.sfx('lick');
    }
  }
  if (r.tongue) {
    const T = r.tongue;
    T.len += T.out ? 9 : -10;
    if (T.len >= 82) T.out = false;
    const on = (o, hh, oy = 0) =>
      !o.dead && T.out && o.x > x && o.x < x + T.len + 10 && Math.abs(o.y - oy - y) < hh;
    for (const o of r.orns)
      if (on(o, 18)) {
        T.out = false;
        o.dead = 1;
        f.full = { c: o.c };
        add(50);
        Snd.sfx('gulp');
      }
    for (const d of r.ducks)
      if (on(d, 18, 8)) {
        T.out = false;
        if (d.k === 'goose') pop(...onScreen(d.x, d.y - 30), 'HONK!', '#8cb4ff');
        flatten(d, 1);
      }
    for (const p of r.gifts)
      if (on(p, 18, 4)) {
        p.dead = 1;
        ridePresent(p);
      }
    if (T.len <= 0) r.tongue = null;
  }
  for (const o of r.thrown) {
    o.t++;
    o.x += go1 + 4.4;
    if (o.x > r.x + W + 10) o.dead = 1;
    for (const d of r.ducks)
      if (!d.dead && Math.abs(d.x - o.x) < 13 && Math.abs(d.y - 9 - o.y) < 18) flatten(d, 1);
    for (const q of r.orns)
      if (!q.dead && Math.abs(q.x - o.x) < 13 && Math.abs(q.y - o.y) < 14) {
        q.dead = 1;
        const [px, py] = onScreen(q.x, q.y);
        crush(Object.assign({}, q, { x: px, y: py }));
      }
    for (const c of r.clouds)
      if (!c.dead && Math.abs(c.x - o.x) < 24 && o.y < c.y + 10) {
        c.dead = o.dead = 1;
        add(200);
        const [px] = onScreen(c.x, 0);
        pop(px, c.y + 14, 'POOF! 200', '#5cf0d0');
        burst(px, c.y - 6, ['#6a72a4', '#fcfcfc', '#fcd840'], 18, 2.2);
        Snd.sfx('pop');
      }
    const w = r.boss;
    if (w && !w.dead && !w.hurt && Math.abs(r.x + w.x - o.x) < 15 && o.y > w.y - 36 && o.y < w.y + 4) {
      o.dead = 1;
      popBalloon(w);
    }
  }
  // guards and small ducks: the small ones just bounce off, a guard does not
  for (const d of r.ducks)
    if (!d.dead && d.x - x < 24 && d.x - x > -16 && Math.abs(d.y - 9 - y) < (d.k === 'goose' ? 17 : 15)) {
      if (d.k !== 'goose') flatten(d, 1);
      else if (crash('A FLYING GUARD', 'CRASHED INTO')) return;
    }
  grab(r.mints, x + 6, y, 18, mint);
  grab(r.gifts, x + 6, y + 4, 20, ridePresent);
  for (const o of r.orns)
    if (o.x < r.x + W + 20) {
      o.t++;
      o.x += o.v;
      o.y = o.y0 + Math.sin(o.t * 0.05) * (o.wave || 0);
      if (hits(o, x, y)) {
        if (crash('A RUNAWAY ORNAMENT', 'CRASHED INTO')) return;
      }
    }
  {
    const o = coming(110);
    if (o && !f.full && !(r.safe > 0)) teach('orn');
  }
  for (const q of r.flags)
    if (!q.up && x > q.x) {
      q.up = 1;
      r.back = q.x - 60;
      pop(112, 100, 'CHECKPOINT', '#54e868');
      Snd.sfx('key');
      hotter('EVERY FLAG SPEEDS YOU UP');
    }
  if (r.chims.some(c => c.x - x < 34 && c.x - x > -20 && s.y > ROOF - c.h + 4)) {
    if (crash('A CHIMNEY', 'CRASHED INTO')) return;
  }
  if (r.clouds.some(c => !c.dead && c.x - x < 40 && c.x - x > -28 && y - 7 < c.y + 4)) {
    if (crash('A STORM CLOUD', 'CRASHED INTO')) return;
  }
  for (const k of ['orns', 'thrown', 'clouds']) r[k] = r[k].filter(o => !o.dead && o.x > r.x - 60);
  if (!swap('coal') && r.x > r.len - 120) stepBoss();
}
const hits = (o, x, y) => !o.dead && o.x - x < 18 && o.x - x > -14 && Math.abs(o.y - y) < 14;
// Warden Honk again, hanging from balloons. Every ornament thrown back pops one. When the last one goes, so does he.
function stepBoss() {
  const r = ride;
  if (!r.boss) {
    r.boss = { x: 252, y: 140, t: 0, wind: 0, hits: 0, hurt: 0, n: 0 };
    r.back = r.x - 40;
    G.banner = null;
    if (!teach('boss')) say('WARDEN HONK IS BACK', 'THROW HIS ORNAMENTS BACK', '#ff4458');
    Snd.sfx('honk');
  }
  const w = r.boss,
    all = st.hits[hard() ? 1 : 0];
  w.x += (188 - w.x) * 0.04;
  if (w.dead) {
    w.vy += 0.1;
    w.y += w.vy;
    if (++w.gone > 100) finishRide();
    return;
  }
  if (w.hurt > 0) w.hurt--;
  if (w.wind > 0) {
    if (--w.wind === 0) {
      r.orns.push({
        x: r.x + w.x - 14,
        y0: w.y - 14,
        y: w.y - 14,
        v: SCROLL() - 1.75 - w.hits * 0.3,
        wave: 0,
        c: BAUBLE[w.n++ % 4],
        t: 0,
      });
      Snd.sfx('throw');
      w.t = 0;
    }
    return;
  } // he holds still to throw, so there is time to line up
  w.t++;
  w.a = (w.a || 0) + 0.018 + w.hits * 0.005;
  w.y = 150 + Math.sin(w.a) * 66;
  if (w.t > 92 - w.hits * 14 && w.x < 200) w.wind = 34;
}
// Would a throw from here hit him?
const lined = () => {
  const w = ride.boss;
  return !!w && !w.dead && !w.hurt && Math.abs(w.y - 16 - ride.s.y + 9) < 18;
};
function popBalloon(w) {
  const all = st.hits[hard() ? 1 : 0],
    n = all - ++w.hits;
  w.hurt = 60;
  w.wind = 0;
  w.t = 0;
  add(w.hits * 1000);
  G.shake = 12;
  Snd.sfx('smash');
  Snd.sfx('honk');
  burst(w.x, w.y - 52, ['#ff4458', '#fcd840', '#fcfcfc'], 16, 2.2);
  if (n > 0) pop(w.x, w.y - 40, n + (n > 1 ? ' MORE BALLOONS' : ' MORE BALLOON'), '#fcd840');
  else {
    w.dead = 1;
    w.vy = -2.4;
    w.gone = 0;
    ride.orns = [];
    say('WARDEN DOWN', 'NEXT STOP, HOME', '#54e868');
  }
}

// ---------- drawing ----------
function drawRide() {
  const r = ride,
    c = Math.round(r.cx),
    sx = !calm && G.shake ? Math.round(R(-1.5, 1.5)) : 0;
  cx.save();
  cx.translate(sx, 0);
  r.kind === 'roll' ? drawRoll(c, Math.round(r.cy)) : drawNight(c);
  for (const q of flung) {
    const s = SPR[q.k + '1'];
    cx.save();
    cx.translate(Math.round(q.x), Math.round(q.y));
    if (!calm) cx.rotate((Math.PI / 2) * (Math.floor(q.t / 6) % 4));
    cx.drawImage(s, -Math.round(s.width / 2), -Math.round(s.height / 2));
    cx.restore();
  }
  snow();
  for (const b of bits) {
    cx.fillStyle = b.c;
    cx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
  }
  cx.restore();
}
function drawMint(x, y) {
  oval(cx, x, y, 3, 3, '#fcfcfc');
  cx.fillStyle = '#e8283c';
  cx.fillRect(Math.round(x) - 3, Math.round(y) - 1, 3, 2);
  cx.fillRect(Math.round(x) + 1, Math.round(y) - 3, 2, 2);
  cx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 2, 2);
}
function drawCannon(x, y, c, full) {
  if (!c.used && c.y < (land(c.x) ?? 1e9) - 14) {
    const k = Math.round(Math.sin(G.t * 0.06 + c.x));
    for (const s of [-1, 1]) {
      oval(cx, x + s * 11, y - 24 + k, 6, 7, s > 0 ? '#58a8ff' : '#ff4458');
      cx.fillStyle = '#c6cbdc';
      cx.fillRect(x + s * 10, y - 17 + k, 1, 9);
    }
  } // the ones in the air hang from balloons
  cx.save();
  cx.translate(x, y);
  cx.rotate(-c.aim);
  if (full) cx.drawImage(SPR.frog, 8, -8);
  cx.fillStyle = '#0b0a14';
  cx.fillRect(-13, -11, 28, 22);
  cx.fillStyle = c.used ? '#34376e' : '#44447a';
  cx.fillRect(-12, -10, 26, 20);
  cx.fillStyle = '#7c829c';
  cx.fillRect(-12, -8, 26, 4);
  for (const k of [-6, 4]) {
    cx.fillStyle = '#e8283c';
    cx.fillRect(k, -10, 4, 20);
  }
  cx.fillStyle = '#fcd840';
  cx.fillRect(12, -12, 4, 24);
  cx.restore();
  oval(cx, x - 4, y + 5, 7, 7, '#0b0a14');
  oval(cx, x - 4, y + 5, 6, 6, '#b87444');
  oval(cx, x - 4, y + 5, 2, 2, '#fcd840');
}
function drawFlag(x, y, up) {
  bars(cx, x, y - 30, 0, 30, 9);
  cx.fillStyle = up ? '#54e868' : '#7c829c';
  for (let j = 0; j < 10; j++) cx.fillRect(x + 3, y - 30 + j, 13 - Math.abs(j - 5), 1);
}
function drawLump(x, y, a) {
  cx.save();
  cx.translate(Math.round(x), Math.round(y));
  cx.rotate((Math.PI / 2) * Math.round(a));
  cx.drawImage(SPR.coal, -6, -5);
  cx.restore();
}
function drawRoll(cam, cy) {
  const r = ride,
    b = r.b,
    L = st.land || 0;
  if (L) landBack(L, cam);
  else {
    cx.drawImage(night[0], 0, 0);
    for (let x = 0; x < W; x += 2) {
      const w = x + cam * 0.25,
        y = 190 + Math.sin(w * 0.021) * 22 + Math.sin(w * 0.008) * 14;
      cx.fillStyle = '#1d2a62';
      cx.fillRect(x, Math.round(y), 2, H);
    }
    for (let k = -1; k < 6; k++) {
      const x = Math.round(k * 62 - ((cam * 0.5) % 62)),
        n = Math.floor((cam * 0.5) / 62) + k,
        h = 46 + ((((n * 37) % 5) + 5) % 5) * 9;
      for (let t = 0; t < 4; t++)
        for (let j = 0; j < h * 0.4; j += 2) {
          const w = Math.round((h * (0.12 + t * 0.07) * j) / (h * 0.4));
          cx.fillStyle = '#122650';
          cx.fillRect(x + 30 - w, Math.round(250 - h + t * h * 0.2 + j), w * 2 + 1, 2);
        }
    }
    redden();
  }
  const at = o => [Math.round(o.x - cam), Math.round(o.y - cy)],
    seen = o => o.x > cam - 40 && o.x < cam + W + 40;
  for (let x = 0; x < W; x++) {
    const g = land(x + cam);
    if (g === null) continue;
    const y = Math.round(g - cy);
    if (L) {
      groundCol(L, x, x + cam, y, segAt(x + cam));
      continue;
    }
    cx.fillStyle = '#4c78b8';
    cx.fillRect(x, y, 1, H - y);
    cx.fillStyle = (x + cam) % 9 < 5 ? '#8cc4f0' : '#7cb4e6';
    cx.fillRect(x, y, 1, 12);
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(x, y, 1, 4 + ((x + cam) % 7 < 3 ? 1 : 0));
    if ((x + cam) % 23 < 2) {
      cx.fillStyle = '#6494cc';
      cx.fillRect(x, y + 18 + ((x + cam) % 31), 2, 2);
    }
  }
  for (const p of r.tops)
    if (!p.gone && p.b > cam - 10 && p.a < cam + W + 10) {
      const x = Math.round(p.a - cam),
        w = p.b - p.a,
        y = Math.round(p.y - cy) + (p.t && !calm ? (p.t >> 1) % 2 : 0);
      const K = L && !p.ice ? LOOK[L].ledge : ['#2c4a8c', '#8cc4f0'];
      cx.fillStyle = p.ice ? '#4c78b8' : K[0];
      cx.fillRect(x, y, w - (p.ice ? 1 : 0), 10);
      cx.fillStyle = p.ice ? '#a9dcff' : K[1];
      cx.fillRect(x + 1, y + 1, w - (p.ice ? 3 : 2), p.ice ? 8 : 5);
      cx.fillStyle = '#fcfcfc';
      cx.fillRect(x, y, w - (p.ice ? 1 : 0), p.ice ? 2 : 4);
      if (p.ice) {
        cx.fillStyle = '#4c78b8';
        for (const [i, j] of [
          [8, 2],
          [9, 3],
          [10, 4],
          [9, 5],
          [10, 6],
          [11, 7],
          [18, 2],
          [17, 3],
          [18, 4],
        ])
          cx.fillRect(x + i, y + j, 1, 1);
        if (p.t > 12)
          for (const [i, j] of [
            [13, 3],
            [14, 4],
            [15, 5],
            [14, 6],
            [22, 4],
            [21, 5],
            [5, 5],
            [4, 6],
          ])
            cx.fillRect(x + i, y + j, 2, 1);
      }
    }
  drawFeel(cam, cy);
  for (const q of r.flags) if (seen(q)) drawFlag(...at(q), q.up);
  {
    const [x, y] = at({ x: r.end, y: land(r.end) });
    if (x < W + 30) {
      bars(cx, x - 14, y - 44, 36, 44, 36);
      cx.fillStyle = '#1b7a34';
      cx.fillRect(x - 18, y - 52, 46, 11);
      T8(G.game ? 'DONE' : 'YARD', x + 5, y - 50, '#fcfcfc', 0.5);
    }
  }
  for (const w of r.walls)
    if (!w.broke && seen(w)) {
      const [x, y] = at(w);
      cx.fillStyle = '#4c78b8';
      cx.fillRect(x - 7, y - 45, 15, 45);
      cx.fillStyle = '#a9dcff';
      cx.fillRect(x - 6, y - 44, 13, 44);
      cx.fillStyle = '#fcfcfc';
      cx.fillRect(x - 8, y - 48, 17, 5);
      cx.fillRect(x - 4, y - 38, 2, 14);
      cx.fillRect(x, y - 30, 2, 8);
      cx.fillStyle = '#6494cc';
      cx.fillRect(x - 6, y - 23, 13, 1);
      if (w.hp < 2) {
        cx.fillStyle = '#20388c';
        for (const [i, j] of [
          [-6, -34],
          [-4, -32],
          [-2, -30],
          [0, -28],
          [2, -30],
          [4, -33],
          [0, -26],
          [-1, -24],
          [1, -22],
          [3, -18],
          [-3, -20],
          [-5, -16],
        ])
          cx.fillRect(x + i, y + j, 2, 2);
      }
    }
  for (const g of r.gums)
    if (seen(g)) {
      const [x, y] = at(g),
        s = g.sq > 7 ? 5 : 0;
      oval(cx, x, y - 5 + s / 2, 13, 9 - s, '#981030');
      oval(cx, x, y - 6 + s / 2, 12, 8 - s, '#ff4458');
      cx.fillStyle = '#fcfcfc';
      for (const [i, j] of [
        [-6, -8],
        [0, -11],
        [6, -7],
        [-2, -5],
        [4, -3],
      ])
        cx.fillRect(x + i, y + j + s, 1, 1);
      cx.fillStyle = '#4c78b8';
      cx.fillRect(x - 13, y + 3, 27, 4);
      cx.fillStyle = '#fcfcfc';
      cx.fillRect(x - 13, y, 27, 4);
    }
  {
    const hot = !r.swing && !r.can && hookNear();
    for (const h of r.hooks)
      if (seen(h)) {
        const [x, y] = at(h);
        cx.fillStyle = '#c6cbdc';
        cx.fillRect(x, 0, 1, Math.max(0, y - 14));
        for (let j = -14; j < 6; j++) {
          cx.fillStyle = ((j + 20) >> 2) % 2 ? '#e8283c' : '#fcfcfc';
          cx.fillRect(x - 1, y + j, 4, 1);
        }
        for (let k = 0; k < 9; k++) {
          const a = (k / 8) * Math.PI;
          cx.fillStyle = (k >> 1) % 2 ? '#e8283c' : '#fcfcfc';
          cx.fillRect(Math.round(x - 5 + Math.cos(a) * 6), Math.round(y + 5 + Math.sin(a) * 6), 4, 4);
        }
        if (h === hot && ((G.t >> 3) % 2 || calm)) T8('LICK!', x, y + 18, '#fcd840', 0.5);
      }
  }
  for (const m of r.mints) if (seen(m)) drawMint(...at(m));
  for (const p of r.gifts) if (seen(p)) put('present', ...at(p));
  for (const l of r.letters)
    if (seen(l)) {
      const [x, y] = at(l),
        k = Math.round(Math.sin(G.t * 0.08) * 2);
      cx.fillStyle = '#0b0a14';
      cx.fillRect(x - 11, y - 11 + k, 22, 22);
      cx.fillStyle = '#1b7a34';
      cx.fillRect(x - 10, y - 10 + k, 20, 20);
      T8(l.s, x + 1, y - 7 + k, '#fcd840', 0.5, 2);
    }
  for (const d of r.ducks) if (seen(d)) put(d.k + (1 + ((d.t >> 3) % 2)), ...at(d), d.dir < 0);
  if (r.can) {
    const p = flight(r.can);
    p.forEach(([x, y], i) => {
      if (i % 5 === 4) {
        cx.fillStyle = i === p.length - 1 ? '#54e868' : '#fcfcfc';
        cx.fillRect(Math.round(x - cam) - 1, Math.round(y - cy) - 1, 3, 3);
      }
    });
    const [x, y] = p[p.length - 1];
    cx.fillStyle = '#54e868';
    for (let k = 0; k < 8; k++)
      cx.fillRect(
        Math.round(x - cam + Math.cos(k * 0.785) * 8) - 1,
        Math.round(y - cy + Math.sin(k * 0.785) * 8) - 1,
        2,
        2,
      );
  }
  for (const c of r.cans)
    if (seen(c)) {
      const [x, y] = at(c);
      drawCannon(x, y, c, r.can === c);
    }
  if (r.swing) {
    const [x, y] = at(b),
      [hx, hy] = at(r.swing.h),
      n = 24;
    for (let k = 0; k <= n; k++) {
      cx.fillStyle = k % 2 ? '#fc7c9c' : '#f0688c';
      cx.fillRect(
        Math.round(x + 4 + ((hx - x - 4) * k) / n) - 1,
        Math.round(y - BALL - 2 + ((hy + 8 - y + BALL + 2) * k) / n) - 1,
        3,
        3,
      );
    }
  }
  if (G.state === 'dying') {
    const [x, y] = at(b);
    if (G.t < 20) glass(x, y);
    else {
      cx.save();
      cx.translate(x, y - 10 - ((G.t - 20) * 2.4 - (G.t - 20) ** 2 * 0.045));
      cx.rotate((Math.PI * Math.floor((G.t - 20) / 8)) / 2);
      cx.drawImage(SPR.frog, -8, -8);
      cx.restore();
    }
  } else if (!r.can) glass(...at(b));
  if (r.tongue) {
    const [x, y] = at(b),
      n = Math.max(0, r.tongue.len);
    cx.fillStyle = '#c02850';
    cx.fillRect(x + 4, y - BALL - 1, n, 3);
    cx.fillStyle = '#fc7c9c';
    cx.fillRect(x + 4, y - BALL - 1, n, 2);
    cx.fillRect(x + 1 + n, y - BALL - 3, 6, 6);
  }
  if (r.ball !== null && r.ball > cam - 60) {
    const x = Math.round(r.ball - cam),
      y = Math.round((r.ballY ?? 150) - cy) - SNOW + 6;
    oval(cx, x, y, SNOW, SNOW, '#8cb8e4');
    oval(cx, x + 3, y - 3, SNOW - 4, SNOW - 4, '#fcfcfc');
    for (let k = 0; k < 6; k++) {
      const a = r.ball / SNOW + k * 1.05,
        d = k % 2 ? 26 : 15;
      oval(cx, x + Math.cos(a) * d, y + Math.sin(a) * d, 4, 3, '#c8def4');
    }
    for (const k of [0, 2.4]) {
      const a = r.ball / SNOW + k;
      cx.fillStyle = '#fc8c28';
      cx.fillRect(Math.round(x + Math.cos(a) * 33) - 2, Math.round(y + Math.sin(a) * 33) - 2, 5, 5);
    }
  }
  ['H', 'O', 'P'].forEach((s, i) => T8(s, 10 + i * 10, 40, r.got[s] ? '#fcd840' : '#44447a'));
  function glass(x, y) {
    if (r.safe > 0 && G.state === 'play' && (G.t >> 2) % 2) return;
    if (swap('snow')) return drawSnow(x, y, 9 + r.big * 14, b.roll, b.vx < -0.1);
    const q = y - BALL;
    cx.globalAlpha = 0.3;
    oval(cx, x, q, BALL, BALL, '#a9dcff');
    cx.globalAlpha = 1;
    put('frog', x, y - 2, b.vx < -0.1);
    const a = b.roll;
    for (let k = 0; k < 40; k++) {
      const t = (k / 40) * Math.PI * 2;
      cx.fillStyle = k % 10 < 5 ? '#e8283c' : '#fcfcfc';
      cx.fillRect(
        Math.round(x + Math.cos(t + a) * BALL) - 1,
        Math.round(q + Math.sin(t + a) * BALL) - 1,
        2,
        2,
      );
    }
    cx.fillStyle = '#fcd840';
    cx.fillRect(
      Math.round(x + Math.cos(a - 1.57) * (BALL + 2)) - 2,
      Math.round(q + Math.sin(a - 1.57) * (BALL + 2)) - 2,
      4,
      4,
    );
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(x - 7, q - 6, 2, 4);
    cx.fillRect(x - 5, q - 8, 3, 2);
  }
}
function drawSnow(x, y, q, a, left) {
  oval(cx, x, y - q, q, q, '#8cb8e4');
  oval(cx, x + 1, y - q - 1, q - 2, q - 2, '#fcfcfc');
  for (let k = 0; k < 6; k++) {
    const t = a + k * 1.05;
    oval(
      cx,
      x + Math.cos(t) * q * 0.72,
      y - q + Math.sin(t) * q * 0.72,
      Math.max(1, q / 9),
      Math.max(1, q / 11),
      '#b4d0ee',
    );
  }
  put('frog', x, y - q + 8, left);
}
function balloon(x, y, c) {
  cx.fillStyle = '#c6cbdc';
  cx.fillRect(x, y + 7, 1, 9);
  oval(cx, x, y, 6, 8, c);
  cx.fillStyle = '#fff';
  cx.fillRect(x - 3, y - 4, 2, 3);
}
function drawNight(cam) {
  const r = ride,
    s = r.s;
  cx.drawImage(night[2], 0, 0);
  {
    const k = clamp(r.x / r.len, 0, 1),
      m = Math.round(16 + k * 26),
      mx = Math.round(196 - k * 30);
    oval(cx, mx, 74, m, m, '#e8dcc8');
    oval(cx, mx - 3, 71, m - 4, m - 4, '#f6ecd8');
  }
  for (let k = -1; k < 12; k++) {
    const n = Math.floor((cam * 0.3) / 24) + k,
      x = Math.round(k * 24 - ((cam * 0.3) % 24)),
      h = 26 + ((((n * 53) % 7) + 7) % 7) * 8;
    cx.fillStyle = '#231038';
    cx.fillRect(x, ROOF - h, 24, h);
    cx.fillStyle = '#a07c30';
    if (n % 2) cx.fillRect(x + 6, ROOF - h + 8, 3, 4);
    if (n % 3) cx.fillRect(x + 14, ROOF - h + 16, 3, 4);
  }
  redden();
  cx.fillStyle = '#4a2342';
  cx.fillRect(0, ROOF, W, H);
  for (let x = -(cam % 12); x < W; x += 12) {
    cx.fillStyle = '#381832';
    cx.fillRect(Math.round(x), ROOF + 6, 1, 6);
    cx.fillRect(Math.round(x) + 6, ROOF + 12, 1, 6);
  }
  cx.fillStyle = '#fcfcfc';
  cx.fillRect(0, ROOF, W, 4);
  const seen = o => o.x > cam - 50 && o.x < cam + W + 50;
  for (const c of r.chims)
    if (seen(c)) {
      const x = Math.round(c.x - cam),
        y = ROOF - c.h;
      cx.fillStyle = '#a84050';
      cx.fillRect(x - 9, y, 18, c.h);
      cx.fillStyle = '#742838';
      for (let j = 4; j < c.h; j += 6) {
        cx.fillRect(x - 9, y + j, 18, 1);
        cx.fillRect(x - 9 + (j % 12 ? 5 : 12), y + j - 5, 1, 5);
      }
      cx.fillStyle = '#742838';
      cx.fillRect(x - 11, y, 22, 5);
      cx.fillStyle = c.fed ? '#0b0a14' : '#fcfcfc';
      cx.fillRect(x - 11, y - 3, 22, 4);
      if (c.fed)
        for (let k = 0; k < 3; k++) {
          const p = (G.t * 0.5 + k * 9) % 27;
          oval(cx, x + Math.sin(p * 0.3 + k) * 3, y - 6 - p, 2 + p / 9, 2 + p / 9, '#44447a');
        }
    }
  for (const c of r.clouds)
    if (seen(c)) {
      const x = Math.round(c.x - cam);
      for (let q = c.y; q > 14; q -= 14) {
        oval(cx, x - 12, q - 2, 13, 8, '#4c5280');
        oval(cx, x + 12, q - 2, 13, 8, '#4c5280');
        oval(cx, x, q - 3, 15, 10, '#6a72a4');
      }
      if ((G.t >> 4) % 3 === 0 || calm) {
        cx.fillStyle = '#fcd840';
        cx.fillRect(x - 1, c.y + 4, 3, 4);
        cx.fillRect(x - 3, c.y + 7, 3, 3);
      }
    }
  for (const m of r.mints) if (seen(m)) drawMint(m.x - cam, m.y);
  for (const p of r.gifts) if (seen(p)) put('present', p.x - cam, p.y);
  for (const d of r.ducks)
    if (seen(d)) {
      const x = Math.round(d.x - cam),
        y = Math.round(d.y),
        top = y - SPR[d.k + '1'].height;
      if (d.k === 'goose') {
        balloon(x - 6, top - 13, '#3c6cf0');
        balloon(x + 6, top - 15, '#fcd840');
      } else balloon(x, top - 15, BULB[Math.floor(d.x) % 5]);
      put(d.k + '1', x, y, true);
    }
  for (const q of r.flags) if (seen(q)) drawFlag(Math.round(q.x - cam), ROOF, q.up);
  const w = r.boss,
    all = st.hits[hard() ? 1 : 0];
  if (w) {
    const x = Math.round(w.x + (w.wind ? (G.t >> 1) % 2 : 0)),
      y = Math.round(w.y);
    for (let i = 0; i < all - w.hits; i++)
      balloon(x - (all - 1) * 6 + i * 12, y - 52 - (i % 2) * 5, BULB[i % 5]);
    if (!(w.hurt && !calm && (G.t >> 2) % 2)) {
      if (w.dead) {
        cx.save();
        cx.translate(x, y - 16);
        cx.rotate(w.gone * 0.06);
        cx.drawImage(SPR.warden, -10, -16);
        cx.restore();
      } else put('warden', x, y, true);
    }
    if (w.wind) T8('!', x - 16, y - 26, '#e8283c', 0.5);
  }
  for (const o of r.lumps) drawLump(o.x - cam, o.y, o.t / 6);
  if (swap('coal') && G.state === 'play' && !r.won) {
    const c = target(),
      top = c ? ROOF - c.h : ROOF;
    cx.fillStyle = c ? '#54e868' : '#fcfcfc';
    for (let q = s.y + 8 + (calm ? 0 : G.t % 10); q < top - 2; q += 10)
      cx.fillRect(Math.round(s.x + ((q - s.y) / FALL) * r.v) - 1, Math.round(q), 3, 3);
    if (c) {
      const x = Math.round(c.x - cam);
      for (const k of [-16, 13]) cx.fillRect(x + k, top - 10, 3, 14);
    }
  }
  for (const o of r.orns) if (seen(o)) bauble(o.x - cam, o.y, o.c, 6, o.t * 0.1);
  for (const o of r.thrown) bauble(o.x - cam, o.y, o.c, 5, o.t * 0.4);
  // The warden's ornaments say what to do with them, and a line of dots shows where a throw will go. It turns green when it will hit him.
  if (w && !w.dead && G.state === 'play') {
    if (f.full) {
      const on = lined();
      cx.fillStyle = on ? '#54e868' : '#fcfcfc';
      for (let q = s.x + 20 + (calm ? 0 : G.t % 8); q < w.x - 12; q += 8)
        cx.fillRect(Math.round(q), Math.round(s.y) - 10, 3, 2);
      if (on && ((G.t >> 2) % 2 || calm)) T8('THROW!', 112, Math.round(s.y) - 26, '#54e868', 0.5);
    } else {
      const o = r.orns.find(q => !q.dead && q.x - r.x > s.x + 6);
      if (o && ((G.t >> 3) % 2 || calm)) T8('LICK!', clamp(o.x - cam, 24, 200), o.y + 11, '#fcd840', 0.5);
    }
  }
  const x = Math.round(s.x),
    y = Math.round(s.y),
    T = r.tongue;
  if (G.state === 'dying' && G.t >= 20) {
    const t = G.t - 20;
    cx.save();
    cx.translate(x, y - 8 - t * 2.4 + t * t * 0.045);
    cx.rotate((Math.PI * Math.floor(t / 8)) / 2);
    cx.drawImage(SPR.frog, -8, -8);
    cx.restore();
    cx.save();
    cx.translate(x - 6, y + t * 2);
    cx.rotate(t * 0.06);
    cx.drawImage(SPR.sleigh, -11, -5);
    cx.restore();
    return;
  }
  if (r.safe > 0 && G.state === 'play' && (G.t >> 2) % 2) return;
  // two Pipsqueaks with propeller hats pull it, so it is plain why it flies
  cx.fillStyle = '#b87444';
  for (let k = 0; k < 24; k++)
    cx.fillRect(x + 10 + k, y - 5 - Math.round(Math.sin((k / 24) * 3.1) * -1.5), 1, 1);
  [
    [24, 0],
    [37, -3],
  ].forEach(([dx, dy], i) => {
    const by = y + 1 + dy + Math.round(Math.sin(G.t * 0.15 + i * 2) * 1.5),
      spin = [7, 4, 1, 4][(G.t >> 1) % 4];
    put('pip1', x + dx, by);
    cx.fillStyle = '#fcd840';
    cx.fillRect(x + dx - 1 - spin, by - 16, spin * 2 + 1, 1);
  });
  if (T) {
    const n = Math.max(0, T.len);
    cx.fillStyle = '#c02850';
    cx.fillRect(x + 5, y - 11, n, 3);
    cx.fillStyle = '#fc7c9c';
    cx.fillRect(x + 5, y - 11, n, 2);
    cx.fillRect(x + 2 + n, y - 13, 6, 6);
  }
  put('frog', x - 1, y - 4);
  if (f.full) bauble(x + 7, y - 10, f.full.c, 5);
  put('sleigh', x, y);
  for (let i = 0; i < 5; i++) {
    cx.fillStyle = BULB[i];
    cx.fillRect(x - 14 - i * 6 - (G.t % 6), Math.round(y - 3 + Math.sin(G.t * 0.2 + i) * 3), 2, 2);
  }
}
