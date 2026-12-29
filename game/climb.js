// The endless climb. The game makes up the floors as you go, and the eggnog keeps rising. Only nine floors
// exist at once. When the view has moved up a whole floor, everything slides down 40 and a new floor goes on
// top, so every other rule can keep counting floors from the bottom of the screen.
const ZONES = [
    ['CELL BLOCK', 'deck'],
    ['MESS HALL', 'wish'],
    ['THE YARD', 'rest'],
    ['THE ROOF', 'bells'],
  ],
  NROWS = 9,
  ZONE = 5; // a new kind of floor every five
const zoneOf = n => Math.floor(n / ZONE) % 4,
  chance = p => Math.random() < p;
let climbBoard = [
  ['NOG', 40],
  ['HNK', 30],
  ['QAK', 24],
  ['ELF', 16],
  ['BIL', 10],
  ['PIP', 5],
];
try {
  const s = JSON.parse(localStorage.getItem('croak-climb'));
  if (Array.isArray(s) && s.length)
    climbBoard = s
      .filter(r => Array.isArray(r) && typeof r[0] === 'string' && Number.isFinite(r[1]))
      .slice(0, 6);
} catch {}

function climbStage() {
  return {
    name: 'THE CLIMB',
    sec: 'NO WAY OUT BUT UP',
    tip: ['THE EGGNOG IS RISING.', 'KEEP CLIMBING.', 'EAT DUCKS TO SINK IT.'],
    song: 'deck',
    segs: [],
    lad: [],
    bells: [],
    gates: [],
    gifts: [],
    exit: [0, -99],
    need: [0, 0],
    nice: [],
    naughty: [],
    geese: [0, 0],
  };
}
function fillClimb(from = 0) {
  Object.assign(G, {
    rows: [],
    rope: from,
    cam: 0,
    nog: 340,
    wait: 210,
    sink: 0,
    height: from,
    vialT: 420,
    spawnT: Infinity,
    ballT: 200,
  });
  for (let i = 0; i < NROWS; i++) addRow(from + i);
  syncRows();
}

// New bottles turn up one zone at a time. The regular levels do the same.
const bottles = () =>
  G.climb
    ? [
        ['hgh', 'reta'],
        ['hgh', 'reta', 'tinsel'],
        ['hgh', 'reta', 'tinsel', 'mistle'],
      ][Math.min(2, Math.floor(G.height / ZONE))]
    : st.vials;

// ---------- making floors ----------
const inRow = (r, x, m = 9) => r.segs.some(([a, b]) => x >= a + m && x <= b - m),
  closet = (r, x) => r.gate && (x - r.gate.x) * r.gate.side > -14;
function makeRow(n) {
  const z = zoneOf(n),
    hard = Math.min(1, n / 60),
    r = { n, z, segs: [[8, 216]], lad: [], from: [], bells: [], gate: null, conv: 0, mover: null, art: null };
  if (n < 2 || n % ZONE === 0) return r;
  const u = Math.random(),
    odd = z === 1 ? 0.35 : z === 2 ? 0.3 : n > 12 ? 0.1 : 0;
  if (u < odd) {
    if (z === 1) r.conv = pick([-1, 1]) * R(0.4, 0.55);
    else {
      const a = Math.round(R(56, 100));
      r.segs = [
        [8, a],
        [a + 58, 216],
      ];
      r.mover = { a, b: a + 58, w: 28, v: 0.45 + 0.2 * hard };
    }
    return r;
  }
  if (u > odd + 0.22 - 0.12 * hard) {
    if (chance(0.3 + 0.3 * hard)) {
      const a = Math.round(R(48, 76)),
        b = Math.round(R(128, 156));
      r.segs = [
        [8, a],
        [a + 22, b],
        [b + 22, 216],
      ];
    } else {
      const a = Math.round(R(62, 136)),
        w = Math.round(R(18, 26));
      r.segs = [
        [8, a],
        [a + w, 216],
      ];
    }
  }
  if (r.segs.length < 3 && chance(0.14)) {
    const side = pick([-1, 1]);
    r.gate = { x: side > 0 ? 184 : 40, side };
  }
  return r;
}
// Ladders and bells between two floors. Every pair of floors gets at least one ladder, and it is never right
// above the one you came up.
function link(lo, hi) {
  const ok = [];
  for (let x = 18; x <= 206; x += 2)
    if (inRow(lo, x) && inRow(hi, x) && !closet(lo, x) && !closet(hi, x)) ok.push(x);
  const gap = (x, list) => list.reduce((m, l) => Math.min(m, Math.abs(l - x)), 999),
    far = ok.filter(x => gap(x, lo.from) >= 44),
    one = far.length ? pick(far) : ok.sort((a, b) => gap(b, lo.from) - gap(a, lo.from))[0];
  lo.lad = [one];
  if (chance(0.85 - 0.3 * Math.min(1, lo.n / 60))) {
    const two = ok.filter(x => Math.abs(x - one) >= 70 && gap(x, lo.from) >= 26);
    if (two.length) lo.lad.push(pick(two));
  }
  if (lo.n - G.rope >= 8 && chance(0.35)) {
    // a bell is a rare treat: never two on the screen, and about one every ten floors
    const b = ok.filter(x => gap(x, lo.lad) >= 20 && gap(x, lo.from) >= 20);
    if (b.length) {
      lo.bells = [pick(b)];
      G.rope = lo.n;
    }
  }
  hi.from = lo.lad;
  lo.art = hi.art = null;
}
function addRow(n) {
  const r = makeRow(n),
    lo = G.rows[G.rows.length - 1],
    i = G.rows.length,
    y = FY[i],
    hard = Math.min(1, n / 60);
  if (lo) link(lo, r);
  G.rows.push(r);
  if (r.mover) movers.push({ ...r.mover, x: r.mover.a, y, dx: 0, z: r.z });
  if (r.gate) {
    gates.push({ x: r.gate.x, y, side: r.gate.side });
    for (const k of [14, 26]) gifts.push({ x: r.gate.x + r.gate.side * k, y });
  }
  const spot = () => {
    let x,
      t = 0;
    do x = R(20, 204);
    while (t++ < 40 && (!inRow(r, x) || closet(r, x)));
    return x;
  };
  if (n > 0 && n % ZONE === 0) for (const x of n % 10 ? [112] : [90, 112, 134]) gifts.push({ x, y });
  else if (n > 1 && chance(0.12)) gifts.push({ x: spot(), y });
  if (n > 2 && !r.conv && chance(0.16)) cakes.push({ x: spot(), y, v: 0 });
  if (n > 3 && n % ZONE && chance(0.11)) plugs.push({ x: Math.round(spot()), y });
  if (n < 2 || n % ZONE === 0) return;
  syncRows();
  if (n > 4 && chance(0.12 + 0.26 * hard)) settle('goose', r, i);
  for (let k = 1 + chance(0.35 + 0.4 * hard) + chance(0.3 * hard); k > 0; k--)
    settle(
      chance(0.1 + 0.5 * hard)
        ? pick(n < 8 ? ['nog', 'book'] : ['nog', 'book', 'card', 'bill'])
        : pick(['pip', 'pip', 'snow', 'cook']),
      r,
      i,
    );
}
// Put a duck on a ledge that has room for it. There is never more than one dangerous one on a ledge unless it
// is the whole floor, and a guard on a short ledge has it to himself, so there is always a way across. Big
// Bill only ever gets a whole floor.
function crowd(k, [a, b], y) {
  const here = ducks.filter(d => !d.dead && d.y === y && d.x >= a && d.x <= b),
    w = b - a,
    bad = here.filter(d => DUCKS[d.k].bad).length;
  return (
    w >= (k === 'bill' ? 151 : DUCKS[k].bad ? 60 : 34) &&
    here.length < (w > 150 ? 3 : w > 90 ? 2 : 1) &&
    !(DUCKS[k].bad && bad >= (w > 150 ? 2 : 1)) &&
    !(w <= 150 && (k === 'goose' ? here.length : here.some(d => d.k === 'goose')))
  );
}
function settle(k, r, i) {
  const y = FY[i],
    ok = r.segs.filter(s => crowd(k, s, y));
  if (!ok.length) return;
  const [a, b] = pick(ok),
    d = addDuck(k, i);
  d.y = y;
  d.x = -99;
  let x,
    t = 0;
  do x = R(a + 10, b - 10);
  while (t++ < 30 && closet(r, x));
  d.x = x;
}
function syncRows() {
  st.segs = G.rows.flatMap((r, i) => r.segs.map(([a, b]) => [i, a, b]));
  st.lad = G.rows.flatMap((r, i) => r.lad.map(x => [i, x]));
  st.bells = G.rows.flatMap((r, i) => r.bells.map(x => [i, x]));
  st.conv = null;
  G.rows.forEach((r, i) => {
    if (r.conv) (st.conv = st.conv || {})[i] = r.conv;
  });
}
function slide() {
  G.cam -= 40;
  G.nog += 40;
  G.floor = Math.max(0, G.floor - 1);
  f.y += 40;
  if (f.lad) {
    f.lad.top += 40;
    f.lad.bot += 40;
  }
  if (f.zip) f.zip.y += 40;
  for (const list of [
    ducks,
    shots,
    vials,
    bits,
    pops,
    gifts,
    cakes,
    flung,
    balls,
    movers,
    gates,
    plugs,
    flykeys,
  ])
    for (const o of list) o.y += 40;
  for (const d of ducks) if (d.climb) d.climb.y += 40;
  for (const v of vials) v.by += 40;
  for (const b of balls) {
    if (b.drop) b.drop += 40;
    if (b.last !== undefined) b.last += 40;
  }
  movers = movers.filter(m => m.y < 300);
  gates = gates.filter(g => g.y < 300);
  plugs = plugs.filter(p => p.y < 300);
  G.rows.shift();
  addRow(G.rows[G.rows.length - 1].n + 1);
  syncRows();
}

// ---------- every step ----------
const nogSpeed = () => pushy() * (0.065 + 0.235 * (1 - Math.exp(-G.height / 50)));
function stepClimb() {
  const want = 164 - f.y;
  if (want > G.cam) G.cam += Math.min(6, (want - G.cam) * 0.09);
  while (G.cam >= 40) slide();
  const r = f.ground && G.rows[G.floor];
  if (r) {
    st.song = ZONES[r.z][1];
    G.mult = pushy() * (1 + Math.min(0.6, r.n * 0.006));
    if (r.n > G.height) {
      add((r.n - G.height) * 100);
      if (Math.floor(r.n / ZONE) > Math.floor(G.height / ZONE)) {
        add(500);
        say(
          r.n >= 4 * ZONE ? 'ANOTHER ' + ZONES[r.z][0].replace('THE ', '') : ZONES[r.z][0],
          'FLOOR ' + Math.floor(r.n / ZONE) * ZONE,
          '#54e868',
        );
        Snd.sfx('gift');
      }
      G.height = r.n;
    }
  }
  // ornaments roll down everywhere once you are past the first zone, and most of all on the roof
  if (r && G.height >= ZONE && !(G.dark > 0) && f.pow !== 'mistle' && --G.ballT <= 0) {
    G.ballT = (r.z === 3 ? R(170, 230) : R(380, 540)) / G.mult;
    const i = FY.findIndex(y => y + G.cam < 60),
      s = pick([-1, 1]);
    if (i > 0) roll(s > 0 ? 14 : 210, FY[i], s * 1.05 * G.mult);
  }
  // the eggnog: never far below the screen, and pulling a plug stops it
  const edge = 292 - G.cam;
  if (G.wait > 0) G.wait--;
  else if (!(G.dark > 0)) G.nog -= nogSpeed() + Math.max(0, G.nog - edge) * 0.015;
  if (G.sink > 0) {
    G.sink--;
    G.nog++;
  }
  for (const list of [ducks, balls, cakes, gifts])
    for (const o of list)
      if (!o.dead && !o.caught && o.y > G.nog + 5) {
        o.dead = 1;
        if (o.y + G.cam < 296) burst(o.x, G.nog, ['#fcfcfc', '#f6e6c4'], 7, 1.4);
      }
  if (f.y - 4 > G.nog || f.y + G.cam > 302) ouch('THE EGGNOG');
}
// A new life goes on the floor he was on, or the lowest one
// still on the screen, with the eggnog pushed well below it.
function climbSpot() {
  spawnFrog(
    clamp(
      Math.max(
        G.floor,
        FY.findIndex(y => y + G.cam <= 274),
      ),
      0,
      6,
    ),
  );
  G.floor = FY.indexOf(f.y);
  G.sink = 0;
  G.wait = 100;
  G.nog = Math.max(G.nog, f.y + 76);
}
