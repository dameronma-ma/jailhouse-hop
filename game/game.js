// The rules of the jail break: walking, climbing, the tongue, guards, keys, ornaments and lives. step() at
// the bottom runs all of it.
// The names that turn up everywhere (G, f, st, bw, FY) are explained in docs/how-it-works.md.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const key = {},
  hit = {}; // key: held down right now. hit: pressed since the last step.
const press = k => {
    if (!key[k]) hit[k] = 1;
    key[k] = 1;
  },
  release = k => {
    key[k] = 0;
  };
// Which arrow a thumb means, from how far it is from the middle of the pad. It is only ever one arrow, and it
// stays that one until the thumb is clearly on another, so a wobbly thumb does not turn him. Flying is the
// one time a corner counts as two.
const flying = () => G.state === 'play' && (st.ride === 'sleigh' || st.scene === 'sky');
function wayTo(dx, dy, size, was = []) {
  const x = Math.abs(dx),
    y = Math.abs(dy),
    h = dx > 0 ? 'right' : 'left',
    v = dy > 0 ? 'down' : 'up';
  if (Math.max(x, y) < size * (was.length ? 0.07 : 0.12)) return [];
  if (flying()) return x > y * 2.4 ? [h] : y > x * 2.4 ? [v] : [h, v];
  return [
    was[0] === h || was[0] === v
      ? was[0] === h
        ? y > x * 1.5
          ? v
          : h
        : x > y * 1.5
          ? h
          : v
      : x > y
        ? h
        : v,
  ];
}
const R = (a, b) => a + Math.random() * (b - a),
  pick = a => a[Math.floor(Math.random() * a.length)],
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BULB = ['#ff4458', '#54e868', '#ffdc48', '#58a8ff', '#ff88e4'],
  BULBOFF = ['#5a1c34', '#1c5034', '#5c4c24', '#24406c', '#5c2c5c'];
const back = [0, 1, 2, 3].map(backdrop),
  plat = STAGES.map(s => s.segs && platforms(s, s.art));

let flykeys = [],
  G = {
    state: 'attract',
    t: 0,
    page: 0,
    pick: 0,
    node: 0,
    score: 0,
    game: null,
    round: 1,
    part: 0,
    shelf: 0,
    row: 0,
  },
  ducks = [],
  shots = [],
  vials = [],
  bits = [],
  pops = [],
  gifts = [],
  cakes = [],
  flung = [],
  balls = [],
  movers = [],
  flakes = [],
  gates = [],
  plugs = [];
let f = null,
  warden = null,
  st = STAGES[0],
  paused = false,
  keysUsed = !matchMedia('(hover:none)').matches;
// The bulb string around the screen. It is only for looks until somebody pulls a plug.
const STRING = [
  ...Array.from({ length: 7 }, (_, i) => [4, 262 - i * 35]),
  ...Array.from({ length: 10 }, (_, i) => [Math.round(14 + i * 21.8), 29 + (i % 2 ? 3 : 0)]),
  ...Array.from({ length: 7 }, (_, i) => [220, 52 + i * 35]),
];
const POWT = 600,
  DARKT = 480,
  HURT = 110,
  BAUBLE = ['#e8283c', '#44c23c', '#fcd840', '#3c6cf0'];
// From the second night on, and in most of the Rec Room, the
// jobs are swapped. The swaps themselves are in naughty.js.
const hard = () => !!(G.naughty || G.loop > 0) && !G.climb,
  swap = k => st.flip === k;
// The first time each thing happens, the game stops and says what it was and why.
let learned = {},
  lastName = 'YOU';
try {
  const s = JSON.parse(localStorage.getItem('croak-learned'));
  if (s && typeof s === 'object') learned = s;
  const n = localStorage.getItem('croak-name');
  if (/^[A-Z]{3}$/.test(n)) lastName = n;
} catch {}
function know(k) {
  if (!learned[k]) {
    learned[k] = 1;
    try {
      localStorage.setItem('croak-learned', JSON.stringify(learned));
    } catch {}
  }
}
function teach(k) {
  if (learned[k] || G.lesson) return false;
  G.lesson = { k, t: 0 };
  G.banner = null;
  return true;
}
// How long a lesson, and a level's opening card, stay up before
// a button can put them away. Neither ever leaves by itself.
const READ = 80,
  CARD = 40;
let board = [
  ['NOG', 60000],
  ['HNK', 45000],
  ['QAK', 32250],
  ['ELF', 20000],
  ['BIL', 10000],
  ['PIP', 5000],
];
try {
  const s = JSON.parse(localStorage.getItem('croak-scores'));
  if (Array.isArray(s) && s.length)
    board = s.filter(r => Array.isArray(r) && typeof r[0] === 'string' && Number.isFinite(r[1])).slice(0, 6);
} catch {}
const ranks = () => {
  const b = G.climb ? climbBoard : board,
    n = G.climb ? G.height : G.score;
  return n > 0 && (b.length < 6 || n > b[b.length - 1][1]);
};
const high = () => Math.max(board[0] ? board[0][1] : 0, G.climb ? 0 : G.score);
for (let i = 0; i < 46; i++) flakes.push({ x: R(0, W), y: R(24, H), s: R(0.2, 0.7), w: R(0, 6) });

// ---------- setup ----------
function go(state) {
  G.sorry = 0;
  G.state = state;
  G.t = 0;
}
function newGame(naughty, climb = false, stage = 0) {
  Object.assign(G, {
    game: null,
    round: 1,
    naughty,
    climb,
    loop: 0,
    stage,
    node: stage,
    score: 0,
    lives: naughty || climb ? 3 : 5,
    next: 10000,
    eaten: 0,
    spat: 0,
    presents: 0,
  });
  Snd.sfx('coin');
  startStage();
}
// How fast everybody is. Each level starts quicker than the one before it, and every key, hit or flag on the
// way adds a little more.
const pace = () => {
  G.mult =
    pushy() *
    (G.climb
      ? 1
      : Math.min(
          2,
          (G.game
            ? 0.98 + (G.round - 1) * 0.07
            : 0.94 + (G.stage + G.loop * 6) * 0.07 + (G.naughty ? 0.12 : 0)) +
            G.heat * 0.1,
        ));
};
// How often a guard takes a ladder to come after him: rarely on level 2, nearly always by the end.
const keen = () =>
  G.climb ? 0.75 : Math.min(0.85, G.game ? 0.3 + G.round * 0.12 : 0.2 + (G.stage + G.loop * 6) * 0.14);
function hotter(why) {
  G.heat++;
  pace();
  if (G.heat === 1 && why) say('FASTER!', why, '#fc8c28');
  else pop(f.x, f.y - 38, 'FASTER!', '#fc8c28');
}
function startStage(again) {
  bw = null;
  if (!again) G.crow = 0;
  if (G.game) st = roundStage();
  const h = hard() ? 1 : 0;
  if (!G.game) {
    st = G.climb ? climbStage() : h ? { ...STAGES[G.stage], ...STAGES[G.stage].bad } : STAGES[G.stage];
    const l = st.ride === 'roll' && !st.flip ? hillNow(again) : 0;
    if (l)
      st = {
        ...st,
        name: LANDS[l][0],
        sec: LANDS[l][1],
        tip: LANDS[l][3],
        land: l,
        course: course(l, 0),
        song: LANDSONG[l],
      };
  }
  G.heat = 0;
  pace();
  G.total = G.time = (st.time || (G.naughty ? 80 : 100)) * 60;
  G.hasKey = false;
  G.keys = 0;
  G.need = st.need[h];
  G.num = st.hits ? st.hits[h] : G.need;
  G.dark = swap('dark') ? DARKT : 0;
  G.lit = G.pile = 0;
  G.hop = '';
  G.combo = 0;
  G.comboT = 0;
  G.freeze = 0;
  G.doneT = 0;
  G.vialT = 120;
  G.spawnT = 300;
  G.cakeT = 60;
  G.lane = 3;
  G.shake = 0;
  G.banner = null;
  G.ticker = null;
  G.lastVial = '';
  G.ready = 0;
  G.lesson = null;
  G.knock = 0;
  flykeys = [];
  ducks = [];
  shots = [];
  vials = [];
  bits = [];
  pops = [];
  cakes = [];
  flung = [];
  balls = [];
  gifts = [];
  gates = [];
  movers = [];
  plugs = [];
  warden = null;
  ride = null;
  f = null;
  if (st.scene) SCENES[st.scene].start();
  else if (st.ride) startRide();
  if (st.scene || st.ride) return showCard(again);
  G.roster = h ? st.naughty : st.nice;
  G.geese = st.geese[h];
  gifts = st.gifts.map(([fl, x]) => ({ x, y: FY[fl] }));
  gates = st.gates.map(([fl, x, side]) => ({ x, y: FY[fl], side }));
  movers = (st.movers || []).map(([fl, a, b, w, v]) => ({ a, b, w, v, x: a, y: FY[fl], dx: 0 }));
  plugs = (st.plugs || []).map(([fl, x]) => ({ x, y: FY[fl] }));
  if (st.warden) {
    const [fl, x, dir] = st.warden[0];
    warden = { x, y: FY[fl], dir, t: 0, daze: 0, wind: 0, hits: 0, hurt: 0, n: 0 };
  }
  G.roster.forEach((k, i) => {
    const fl = 1 + (i % 4);
    addDuck(k, fl);
  });
  // Give the keys to ducks with pots on, to the guards, or to ordinary ducks. The warden keeps his own.
  const carry = (d, i) => {
    placeDuck(d, st.keyFloors[i]);
    d.key = true;
    return d;
  };
  for (let i = 0; i < G.geese; i++) {
    const d = addDuck('goose', 3 + (i % 2));
    if (st.pockets) carry(d, i);
  }
  if (st.potters)
    st.potters.forEach((k, i) => {
      Object.assign(carry(addDuck(k, 1), i), { pot: 1, extra: 1 });
    });
  else if (st.keyFloors && !st.pockets)
    ducks
      .filter(d => !['cook', 'book', 'goose'].includes(d.k))
      .slice(0, G.need)
      .forEach(carry);
  if (G.climb) fillClimb(G.height || 0);
  G.floor = 0;
  spawnFrog(0);
  showCard(again);
}
function showCard(again) {
  go('card');
  if (again) return;
  Snd.play(null);
  setTimeout(() => G.state === 'card' && Snd.sfx('key'), 60);
}
function spawnFrog(fl) {
  let x = 20;
  if (fl) {
    const l = st.lad.find(l => l[0] === fl - 1);
    x = l ? l[1] : 20;
  }
  f = {
    x,
    y: FY[fl],
    vx: 0,
    vy: 0,
    dir: 1,
    ground: true,
    lad: null,
    tongue: null,
    inv: 130,
    stun: 0,
    pow: null,
    powT: 0,
    anim: 0,
    coyote: 0,
    buf: 0,
    zip: null,
    full: false,
    side: 0,
    off: 0,
    went: -1,
    held: 0,
    fresh: true,
  };
  if (swap('boss')) Object.assign(f, st.back ? { x: 64, y: FY[5], dir: 1 } : { x: 160, y: FY[5], dir: -1 });
  if (swap('hunt')) f.pow = 'hgh';
}
const segsOn = fl => st.segs.filter(s => s[0] === fl);
// Nobody dangerous starts on a tiny ledge, and Big Bill, who charges and takes two licks, needs a whole
// floor.
// Somebody dangerous on a short ledge has it to himself, so if this floor has no such ledge free, he goes to
// the nearest floor that does.
function placeDuck(d, fl) {
  const bad = DUCKS[d.k].bad,
    ok = q =>
      (!bad || q[2] - q[1] >= (d.k === 'bill' ? 150 : 60)) &&
      (q[2] - q[1] > 150 ||
        !ducks.some(
          o =>
            o !== d && !o.dead && o.y === FY[q[0]] && o.x >= q[1] && o.x <= q[2] && (bad || DUCKS[o.k].bad),
        ));
  const s =
      [0, 1, -1, 2, -2, 3, -3, 4, -4]
        .map(n => fl + n)
        .filter(n => n >= 1 && n <= 5)
        .map(n => segsOn(n).filter(ok))
        .find(l => l.length) || segsOn(fl),
    g = pick(s);
  d.y = FY[g[0]];
  let x,
    n = 0;
  do {
    x = R(g[1] + 8, g[2] - 8);
  } while (
    n++ < 20 &&
    ((f && Math.abs(f.y - d.y) < 30 && Math.abs(f.x - x) < 70) ||
      gates.some(q => q.y === d.y && (x - q.x) * q.side > -8))
  );
  d.x = x;
}
function addDuck(k, fl, born = 0) {
  const d = {
    k,
    x: 0,
    y: 0,
    vy: 0,
    dir: Math.random() < 0.5 ? -1 : 1,
    t: Math.floor(R(0, 200)),
    hp: DUCKS[k].hp || 1,
    born,
    wind: 0,
    daze: 0,
    cool: R(60, 160),
    v: 1,
  };
  placeDuck(d, fl);
  ducks.push(d);
  return d;
}

// ---------- helpers ----------
const half = () => (f.pow === 'hgh' ? 9 : f.pow === 'reta' ? 3 : 5),
  tall = () => (f.pow === 'hgh' ? 22 : f.pow === 'reta' ? 8 : 13);
function floorAt(x, y0, y1, hw = 3) {
  let best = null;
  for (const [fl, a, b] of st.segs) {
    const y = FY[fl];
    if (y0 <= y && y1 >= y && x + hw > a && x - hw < b && (!best || y < best.y)) best = { y, a, b, fl };
  }
  for (const m of movers)
    if (y0 <= m.y && y1 >= m.y && x + hw > m.x && x - hw < m.x + m.w && (!best || m.y < best.y))
      best = { y: m.y, a: m.x, b: m.x + m.w, m };
  return best;
}
// Floors are solid. above: standing on the next floor up, out of reach except from a ladder. touching: the
// one test for anything meeting him.
const above = o => {
  const y = o.last ?? o.y;
  return !f.lad && y < f.y - 8 && FY.includes(y);
};
const touching = (o, w, h, m = 0) =>
  Math.abs(o.x - f.x) <= half() + w + m && f.y - tall() <= o.y && f.y >= o.y - h && !above(o);
// Whatever keeps him safe, it always means the same. Nothing alive can hurt him, and neither can anything
// they throw.
const safe = () => f.inv > 0 || !!f.zip || G.dark > 0 || ['hgh', 'mistle', 'reta'].includes(f.pow);
function roof(x, y) {
  let top = -999;
  for (const [fl, a, b] of st.segs) {
    const q = FY[fl];
    if (
      q < y &&
      q > top &&
      x > a - 3 &&
      x < b + 3 &&
      !st.lad.some(l => l[0] === fl - 1 && Math.abs(l[1] - x) < 8)
    )
      top = q;
  }
  for (const m of movers) if (m.y < y && m.y > top && x > m.x - 3 && x < m.x + m.w + 3) top = m.y;
  return top;
}
// The floor under a point, looking down. Like roof, a ladder hole is open.
function under(x, y) {
  let low = 999;
  for (const [fl, a, b] of st.segs) {
    const q = FY[fl];
    if (
      q >= y &&
      q < low &&
      x > a - 3 &&
      x < b + 3 &&
      !st.lad.some(l => l[0] === fl - 1 && Math.abs(l[1] - x) < 8)
    )
      low = q;
  }
  return low;
}
// Two labels at once stack up, so both can be read.
function pop(x, y, s, c = '#fcfcfc') {
  x = clamp(x, 20, W - 20);
  s = String(s);
  for (
    let n = 0;
    n < 4 &&
    pops.some(p => p.t > 12 && Math.abs(p.y - y) < 9 && Math.abs(p.x - x) < (p.s.length + s.length) * 4);
    n++
  )
    y -= 10;
  pops.push({ x, y, s, c, t: 50 });
}
function burst(x, y, cols, n = 8, v = 1.4) {
  for (let i = 0; i < n; i++)
    bits.push({ x, y, vx: R(-v, v), vy: R(-v * 1.4, 0.2), c: pick(cols), t: R(18, 40) });
}
function add(n) {
  G.score += n;
  if (G.score >= G.next) {
    G.next += 20000;
    G.lives++;
    Snd.sfx('life');
    say('EXTRA LIFE', G.next - 20000 + ' POINTS');
  }
}
// One banner at a time. A second one waits for the first.
function say(a, b, c = '#fcd840') {
  const n = { a, b, c, t: 95 };
  let q = G.banner;
  if (!q) {
    G.banner = n;
    return;
  }
  q.t = Math.min(q.t, 55);
  while (q.then) q = q.then;
  q.then = n;
}
function tick(s) {
  G.ticker = { s, t: 0 };
}
function songNow() {
  const beat = 1 + Math.min(0.24, G.heat * 0.05);
  return st.scene
    ? [st.song, SCENES[st.scene].tense() ? 1.35 : beat]
    : st.ride
      ? [st.song, rideTense() ? 1.35 : beat]
      : f.pow === 'hgh' && !swap('hunt')
        ? ['jingle', 1.45]
        : G.dark > 0
          ? [st.song, 0.8]
          : [st.song, (G.climb ? G.nog - f.y < 34 : G.time < G.total / 6) ? 1.35 : beat];
}

// ---------- frog ----------
// On the ground you lick ahead, or straight up if up is all you hold. On a ladder you lick the way you are
// climbing. With no direction held, he looks at whoever is on the ladder with him.
function aim() {
  if (!f.lad) return key.up && !key.left && !key.right ? 'up' : '';
  if (key.up) return 'up';
  if (key.down) return 'down';
  if (key.left || key.right) return '';
  const d = ducks
    .filter(
      d => !d.caught && !d.born && !(d.daze > 0) && Math.abs(d.x - f.x) < 10 && Math.abs(d.y - f.y) < 54,
    )
    .sort((a, b) => Math.abs(a.y - f.y) - Math.abs(b.y - f.y))[0];
  return !d ? '' : d.y < f.y ? 'up' : 'down';
}
// He can hold a fruitcake or an ornament. Both are thrown the same way. f.full.c is the ornament's color.
function stuff(c) {
  c.dead = 1;
  f.full = c.c ? { c: c.c } : true;
  Snd.sfx('gulp');
  add(50);
  if (!c.c) teach('cake');
}
// Whatever he throws always flies dead straight the way he
// faces. On a ladder it can also go straight up or down it.
function hurl(way) {
  const c = f.full.c;
  f.full = false;
  G.spat++;
  cakes.push({
    c,
    x: f.x + (way ? 0 : f.dir * 6),
    y: f.y - (way ? 4 : 0),
    v: way ? 0 : f.dir * 3.3,
    vy: way === 'up' ? -3.3 : way === 'down' ? 3.3 : 0,
    spat: 1,
    hits: 0,
    t: 0,
    end: way === 'up' ? roof(f.x, f.y - 9) + 8 : way === 'down' ? under(f.x, f.y) : 0,
  });
  Snd.sfx('throw');
  burst(f.x + f.dir * 8, f.y - 6, [c || '#b87444', '#fcfcfc'], 5, 1);
}
function stepFrog() {
  if (swap('hunt')) {
    f.pow = 'hgh';
    f.powT = POWT;
  }
  const reta = f.pow === 'reta',
    jack = f.pow === 'hgh',
    oldx = f.x;
  if (f.inv > 1) {
    f.inv--;
    f.held = 0;
  } else if (f.inv === 1 && (++f.held > 120 || !crowded())) f.inv = 0;
  // The blinking waits, up to two seconds, for whoever is standing on him to move.
  if (!f.inv) f.fresh = false;
  if (f.powT > 0) {
    f.powT--;
    if (f.powT === 0) {
      f.pow = null;
      f.inv = 50;
      Snd.sfx('bonk');
      pop(f.x, f.y - 26, 'BACK TO NORMAL', '#c6cbdc');
    } else if (f.powT <= 180 && f.powT % 60 === 0) Snd.sfx('tick');
  }
  if (hit.jump) f.buf = 7;
  else if (f.buf > 0) f.buf--;
  if (f.zip) {
    f.y -= 4.5;
    f.x += (f.zip.x - f.x) * 0.4;
    if (f.y <= f.zip.y) {
      f.y = f.zip.y;
      f.zip = null;
      f.ground = true;
      f.vy = 0;
      f.inv = Math.max(f.inv, 60);
    }
    stepTongue();
    return;
  }
  const free = f.stun <= 0;
  if (!free) f.stun--;
  const lr = free ? (key.right ? 1 : 0) - (key.left ? 1 : 0) : 0;
  let ud = free ? (key.down ? 1 : 0) - (key.up ? 1 : 0) : 0;
  if (lr && !(f.tongue && !f.tongue.up && !f.tongue.down)) f.dir = lr;
  if (swap('boss')) stepPile(free);
  else if (free && hit.tongue && !f.tongue) {
    const wide = f.pow === 'tinsel',
      way = aim();
    if (f.full) hurl(f.lad ? way : '');
    else {
      f.tongue = {
        up: way === 'up',
        down: way === 'down',
        dir: f.dir,
        len: 2,
        out: true,
        max: wide ? 230 : jack ? 58 : 44,
        wide,
        got: [],
      };
      if (way && !wide) f.tongue.max = 40;
      Snd.sfx('lick');
    }
  }
  // ladders: up or down next to one walks him onto it. Left or right on one takes him the rest of the way and
  // off that side, so he never drops and never hangs there stuck. Only Jump lets go. A push that has already
  // climbed one does not walk him onto the next.
  if (ud !== f.off) f.off = 0;
  if (!f.lad && ud && !f.off && !lr && free && f.ground && !(ud < 0 && f.tongue)) {
    const l = st.lad.find(
      ([fl, lx]) => Math.abs(lx - f.x) < 15 && Math.abs(FY[ud < 0 ? fl : fl + 1] - f.y) < 2,
    );
    if (l) f.x += clamp(l[1] - f.x, -1.25, 1.25);
  }
  if (!f.lad && ud && free && !(ud < 0 && f.tongue))
    for (const [fl, lx] of st.lad) {
      const top = FY[fl + 1],
        bot = FY[fl];
      if (Math.abs(f.x - lx) > 6) continue;
      if (ud < 0 && f.y > top + 1 && f.y <= bot + 1 && (f.ground || f.vy > -1.2)) {
        f.lad = { x: lx, top, bot };
        f.went = ud;
        break;
      }
      if (ud > 0 && f.ground && Math.abs(f.y - top) < 2) {
        f.lad = { x: lx, top, bot };
        f.went = ud;
        f.y += 1;
        break;
      }
    }
  if (f.lad) {
    f.vx = f.vy = 0;
    f.ground = false;
    f.x += (f.lad.x - f.x) * 0.5;
    if (ud) f.went = ud;
    f.side = lr && !ud && !f.tongue ? f.side + 1 : 0;
    // Near a floor, left and right step straight off.
    if (f.side > 2) {
      if (f.lad.bot - f.y < 10) f.y = f.lad.bot;
      else if (f.y - f.lad.top < 10) f.y = f.lad.top;
    }
    if (f.side > 6) ud = f.went;
    f.y += ud * (reta ? 1.5 : 1.05);
    if (ud) f.anim++;
    if (f.y <= f.lad.top) {
      f.y = f.lad.top;
      f.lad = null;
      f.ground = true;
      f.off = ud;
    } else if (f.y >= f.lad.bot) {
      f.y = f.lad.bot;
      f.lad = null;
      f.ground = true;
      f.off = ud;
    } else if (f.buf > 0 || !free) {
      f.lad = null;
      f.buf = 0;
      if (free) {
        f.vy = lr ? -1.8 : 0;
        f.vx = lr * 1.2;
        Snd.sfx('jump');
      }
    }
    stepTongue();
    return;
  }
  // running and jumping
  const top = reta ? 1.8 : jack ? 1.35 : 1.25,
    acc = f.ground ? 0.3 : 0.14,
    want = lr * top;
  f.vx += clamp(want - f.vx, -acc, acc);
  if (f.ground) f.coyote = 7;
  else if (f.coyote > 0) f.coyote--;
  if (free && f.buf > 0 && f.coyote > 0) {
    f.vy = reta ? -3.25 : -2.95;
    f.ground = false;
    f.coyote = f.buf = 0;
    Snd.sfx('jump');
    burst(f.x, f.y, ['#c6cbdc'], 3, 0.7);
  }
  if (!f.ground && f.vy < -1.2 && !key.jump && free) f.vy += 0.14;
  const from = f.ground ? floorAt(f.x, f.y - 1, f.y + 1) : null;
  if (from && from.m) f.x += from.m.dx;
  if (from && st.conv && st.conv[from.fl]) f.x += st.conv[from.fl];
  f.x += f.vx;
  if (Math.abs(f.vx) > 0.1 && lr) f.anim++;
  for (const g of gates)
    if (!g.broke && f.y > g.y - 32 && f.y <= g.y + 1) {
      const hw = half(),
        was = (oldx - g.x) * g.side,
        now = (f.x - g.x) * g.side;
      if (was <= 0 && now > -hw - 1) {
        if (jack) {
          g.broke = 1;
          G.shake = 8;
          Snd.sfx('smash');
          burst(g.x, g.y - 14, ['#fcfcfc', '#e8283c'], 18, 2);
        } else if (!reta) {
          f.x = g.x - g.side * (hw + 1);
          f.vx = 0;
          knock(g);
        }
      }
    }
  // A wall only stops him walking into it. Zeroing his speed
  // both ways let a conveyor belt pin him there for good.
  if (f.x < 8 + half()) {
    f.x = 8 + half();
    f.vx = Math.max(0, f.vx);
  }
  if (f.x > 216 - half()) {
    f.x = 216 - half();
    f.vx = Math.min(0, f.vx);
  }
  if (f.ground) {
    const g = floorAt(f.x, f.y - 1, f.y + 1);
    if (g) f.y = g.y;
    else {
      f.ground = false;
      f.vy = 0;
    }
  }
  if (!f.ground) {
    f.vy = Math.min(3.6, f.vy + 0.165);
    const y1 = f.y + f.vy,
      g = f.vy >= 0 && floorAt(f.x, f.y, y1);
    if (g) {
      f.y = g.y;
      f.vy = 0;
      f.ground = true;
      if (jack) {
        G.shake = 3;
        burst(f.x, f.y, ['#c6cbdc'], 5);
      }
    } else f.y = y1;
  }
  if (f.ground) G.floor = FY.indexOf(f.y);
  // Every bell has a rope hanging down. Jump into it and it pulls you up.
  for (const [fl, bx] of st.bells) {
    const up = FY[fl] - f.y;
    if (Math.abs(bx - f.x) < 12 && f.ground && !up && !f.pow) teach('rope');
    if (
      !f.ground &&
      !f.tongue &&
      Math.abs(bx - f.x) < half() + 4 &&
      up > 0 &&
      up < 32 &&
      f.y - tall() < FY[fl] - ROPE
    ) {
      ring(fl, bx);
      break;
    }
  }
  stepTongue();
}
function knock(g) {
  if (teach('bars') || G.knock > 0) return;
  G.knock = 80;
  Snd.sfx('tick');
  pop(g.x, g.y - 36, 'LOCKED!', '#fcd840');
}
// A bell goes up one floor. In the climb it goes up to three, and the number is painted next to it.
function bellUp(fl, x) {
  let up = G.climb ? Math.min(3, NROWS - 2 - fl) : 1;
  while (up > 1 && !floorAt(x, FY[fl + up] - 1, FY[fl + up] + 1, 1)) up--;
  return Math.max(1, up);
}
const ROPE = 20; // how high above the floor a rope ends
function ring(fl, x) {
  const up = bellUp(fl, x);
  pop(x, f.y - 26, 'UP ' + up + (up > 1 ? ' FLOORS' : ' FLOOR'), '#fcd840');
  f.zip = { x, y: FY[fl + up] };
  f.lad = null;
  f.ground = false;
  f.vx = f.vy = 0;
  if (f.tongue) f.tongue.out = false;
  Snd.sfx('bell');
  add(50);
}
function mouth() {
  const jack = f.pow === 'hgh',
    r = f.pow === 'reta';
  return f.tongue && f.tongue.up
    ? [f.x, f.y - (jack ? 20 : r ? 8 : 13)]
    : f.tongue && f.tongue.down
      ? [f.x, f.y - (jack ? 12 : r ? 3 : 5)]
      : [f.x + (f.tongue ? f.tongue.dir : f.dir) * (jack ? 6 : r ? 3 : 6), f.y - (jack ? 16 : r ? 4 : 6)];
}
function stepTongue() {
  const T = f.tongue;
  if (!T) return;
  const [mx, my] = mouth();
  T.len += T.out ? (T.wide ? 15 : 6) : -(T.wide ? 15 : 7);
  if (T.out && T.len >= T.max) {
    T.len = T.max;
    T.out = false;
  }
  const vert = T.up || T.down;
  if (!vert && T.out && (mx + T.dir * T.len < 8 || mx + T.dir * T.len > 216)) {
    T.out = false;
    T.len = Math.max(2, T.dir > 0 ? 216 - mx : mx - 8);
  }
  if (T.up) {
    const lim = Math.max(0.01, my - roof(mx, my) - 8);
    if (T.len > lim) {
      T.len = lim;
      T.out = false;
    }
  }
  if (T.down) {
    const lim = Math.max(0.01, under(mx, my) - my);
    if (T.len > lim) {
      T.len = lim;
      T.out = false;
    }
  }
  if (!vert)
    for (const q of gates)
      if (!q.broke && my > q.y - 32 && my <= q.y && (mx - q.x) * T.dir < 0 && T.len > Math.abs(q.x - mx)) {
        T.len = Math.abs(q.x - mx);
        T.out = false;
        if (f.pow !== 'hgh' && (mx - q.x) * q.side < 0) knock(q);
      }
  const x0 = vert ? mx - 5 : Math.min(mx, mx + T.dir * T.len),
    x1 = vert ? mx + 5 : Math.max(mx, mx + T.dir * T.len),
    y0 = T.up ? my - T.len : T.down ? my : my - 5,
    y1 = T.up ? my : T.down ? my + T.len : my + 5;
  const on = (x, y, hw, h) => x + hw > x0 && x - hw < x1 && y > y0 && y - h < y1;
  const stop = () => {
    if (!T.wide) T.out = false;
  };
  if (T.len > 0 && (T.wide || !T.got.length)) {
    for (const d of ducks)
      if (!d.caught && !d.born && !(d.licked > 0) && on(d.x, d.y, 7, 15) && (vert || !above(d))) {
        if (d.pot && f.pow !== 'hgh') {
          d.pot = 0;
          d.daze = 70;
          d.licked = 12;
          d.wind = 0;
          Snd.sfx('bonk');
          Snd.sfx('smash');
          flung.push({ k: 'pot', x: d.x, y: d.y - 20, vx: (d.x > f.x ? 1 : -1) * 1.6, vy: -3.2, t: 0 });
          pop(d.x, d.y - 28, 'CLANG! LICK AGAIN', '#fcd840');
          teach('pots');
          stop();
        } else if (d.k === 'goose' && f.pow !== 'hgh') {
          if (d.key) {
            d.key = false;
            progress(d.x, d.y - 36);
          }
          d.daze = 150;
          d.licked = 30;
          d.climb = null;
          if (!FY.includes(d.y)) d.fall = true;
          Snd.sfx('honk');
          pop(d.x, d.y - 24, 'HONK!', '#8cb4ff');
          stop();
        } else if (d.hp > 1 && f.pow !== 'hgh') {
          d.hp--;
          d.licked = 30;
          d.wind = 0;
          d.charge = 0;
          d.daze = 26;
          {
            const nx = clamp(d.x + (d.x > f.x ? 10 : -10), 16, 208);
            if (!barred(d, nx)) d.x = nx;
          }
          d.mad = 1;
          Snd.sfx('bonk');
          pop(d.x, d.y - 26, 'AGAIN!', '#fc8c28');
          stop();
        } else {
          d.caught = true;
          d.cd = T.up ? my - d.y + 8 : T.down ? Math.max(0, d.y - my - 8) : Math.abs(d.x - mx);
          T.got.push(d);
          Snd.sfx('quack');
          stop();
        }
        if (!T.wide) break;
      }
    for (const s of shots)
      if (!s.dead && on(s.x, s.y + 3, 3, 6)) {
        s.dead = 1;
        add(20);
        pop(s.x, s.y, '20');
        Snd.sfx('pop');
        stop();
      }
    for (const c of [...balls, ...cakes])
      if (!c.dead && !c.spat && !(c.wait > 0) && on(c.x, c.y, 7, 12) && (vert || !above(c))) {
        if (!f.full) {
          stuff(c);
          stop();
        }
      }
    for (const v of vials)
      if (!v.dead && on(v.x, v.y + 5, 5, 10)) {
        v.dead = 1;
        T.vial = v;
        stop();
      }
    for (const g of gifts) if (!g.dead && on(g.x, g.y, 5, 9) && (vert || !above(g))) takeGift(g);
    for (const p of plugs)
      if (!p.out && on(p.x, p.y, 5, 14) && (vert || !above(p))) {
        unplug(p);
        stop();
      }
    if (warden && !warden.dead && !warden.hurt && !warden.licked && on(warden.x, warden.y, 8, 30)) {
      if (f.pow === 'hgh') hitWarden();
      else {
        warden.daze = 130;
        warden.licked = 150;
        warden.wind = 0;
        Snd.sfx('honk');
        pop(warden.x + 6, warden.y - 38, 'HONK!!', '#8cb4ff');
      }
      stop();
    }
    if (T.up && T.out)
      for (const [fl, bx] of st.bells) {
        const by = FY[fl + 1] + 9;
        if (Math.abs(bx - mx) < 9 && my - T.len <= by + 8 && my > by && my - by < 40) {
          ring(fl, bx);
          break;
        }
      }
  }
  for (const d of T.got) {
    d.cd = Math.min(d.cd, Math.max(0, T.len));
    if (T.up) {
      d.x = mx;
      d.y = my - d.cd + 8;
    } else if (T.down) {
      d.x = mx;
      d.y = my + d.cd + 8;
    } else {
      d.x = mx + T.dir * d.cd;
      d.y = my + 7;
    }
  }
  if (T.len <= 0) {
    f.tongue = null;
    for (const d of T.got) if (!d.dead) eat(d);
    if (T.vial) power(T.vial.k);
  }
}
function eat(d) {
  const D = DUCKS[d.k];
  d.dead = true;
  G.combo = G.comboT > 0 ? Math.min(8, G.combo + 1) : 1;
  G.comboT = 180;
  G.eaten++;
  if (G.combo > 1) teach('combo');
  let p = D.pts * G.combo;
  if (d.loot) {
    p += d.loot * 2;
    pop(f.x, f.y - 34, 'PAID BACK!', '#54e868');
  }
  add(p);
  pop(
    f.x,
    f.y - 22,
    p + (G.combo > 1 ? ' X' + G.combo : ''),
    G.combo > 2 ? '#ff88e4' : G.combo > 1 ? '#fcd840' : '#fcfcfc',
  );
  Snd.sfx('gulp');
  G.freeze = calm ? 0 : 4;
  burst(f.x + f.dir * 6, f.y - 8, D.bad ? ['#fcfcfc', '#44447a'] : ['#fcd840', '#fcfcfc'], 9);
  tick(D.name + ': ' + D.crime);
  gone(d);
}
// What losing a duck gives you, however you did it: his key, and in the climb, lower eggnog.
function gone(d, far) {
  if (G.climb) G.sink = Math.min(70, G.sink + 14 + 4 * Math.min(4, G.combo));
  if (d.key || swap('hunt')) progress(d.x, d.y - (far ? 56 : 34));
}
// Another key. It flies from whoever had it to its slot at
// the top of the screen, and the last one opens the exit.
function progress(x, y) {
  if (G.hasKey) return;
  const n = G.need - ++G.keys;
  G.hasKey = n <= 0;
  Snd.sfx('key');
  if (!swap('hunt')) flykeys.push({ x, y: y + 10, i: G.keys - 1, t: 0 });
  if (swap('dark')) wake();
  if (!st.warden)
    hotter(swap('dark') ? '' : swap('hunt') ? 'EVERY CATCH SPEEDS THEM UP' : 'EVERY KEY SPEEDS THEM UP');
  pop(
    x,
    Math.max(32, y),
    swap('hunt')
      ? n > 0
        ? n + ' TO GO'
        : 'DOOR OPEN! GO!'
      : n > 0
        ? 'KEY! ' + n + ' MORE'
        : swap('boss')
          ? 'THE SLEIGH IS YOURS!'
          : st.warden
            ? 'THE SLEIGH KEY!'
            : 'LAST KEY! GO!',
    '#fcd840',
  );
  if (G.hasKey) {
    const [fl, ex] = st.exit;
    burst(ex, FY[fl] - 12, ['#fcd840', '#54e868', '#fcfcfc'], 18, 2);
  }
}
// The only thing that ever turns the lights out. Each plug works once.
function unplug(p) {
  if (swap('dark')) return hush(p);
  p.out = 1;
  G.dark = DARKT;
  add(100);
  burst(p.x, p.y - 8, ['#fcd840', '#fcfcfc'], 14, 1.8);
  Snd.sfx('dark');
  if (!teach('lights')) say('LIGHTS OUT!', 'YOU PULLED THE PLUG', '#58a8ff');
}
// A thrown fruitcake knocks over everyone in its way. Each one it hits is worth more than the last.
function bowl(d, c) {
  const D = DUCKS[d.k];
  d.dead = true;
  c.hits++;
  G.eaten++;
  if (swap('food')) mess(d, c);
  let p = (d.k === 'goose' ? 500 : D.pts) * Math.min(8, c.hits);
  if (d.loot) p += d.loot * 2;
  add(p);
  pop(
    d.x,
    d.y - 16 - Math.min(4, c.hits) * 9,
    p + (c.hits > 1 ? ' X' + c.hits : ''),
    c.hits > 2 ? '#ff88e4' : c.hits > 1 ? '#fcd840' : '#fcfcfc',
  );
  flung.push({
    k: d.k,
    x: d.x,
    y: d.y - 8,
    vx: (Math.sign(c.v) || pick([-1, 1])) * R(1.2, 2.2),
    vy: R(-3.6, -2.6),
    t: 0,
  });
  burst(d.x, d.y - 8, ['#b87444', '#e8283c', '#fcfcfc'], 9, 1.8);
  Snd.sfx(d.k === 'goose' ? 'honk' : 'quack');
  Snd.sfx('smash');
  G.freeze = calm ? 0 : 3;
  G.shake = Math.min(8, 2 + c.hits * 2);
  if (c.hits === 3) {
    add(1000);
    say('STRIKE!', '1000 BONUS', '#ff88e4');
    Snd.sfx('gift');
  }
  gone(d, true);
}
function power(k) {
  const T = TIDES[k];
  Snd.sfx(k === 'bpc' ? 'life' : 'power');
  add(100);
  burst(f.x, f.y - 8, [VIALS[k], '#fcfcfc'], 16, 2);
  if (k === 'bpc') {
    G.lives++;
    say(T.now, T.name, VIALS[k]);
    return;
  }
  f.pow = k;
  f.powT = POWT;
  f.stun = 0;
  G.shake = k === 'hgh' ? 10 : 0;
  if (!teach(k)) say(T.now, T.name, VIALS[k]);
}
function takeGift(g) {
  g.dead = 1;
  add(300);
  G.presents++;
  Snd.sfx('gift');
  if (G.presents >= 5) {
    G.presents = 0;
    G.lives++;
    Snd.sfx('life');
    say('EXTRA LIFE!', 'YOU GOT 5 PRESENTS', '#5cf0d0');
    burst(g.x, g.y - 6, ['#5cf0d0', '#e8283c', '#fcfcfc'], 16, 2);
  } else pop(g.x, g.y - 12, 'PRESENT ' + G.presents + ' OF 5', '#5cf0d0');
  teach('gift');
}
// Whatever he threw keeps going until it meets a wall or the warden, smashing candy bars and bowling over
// everyone on that floor.
function stepCake(c) {
  c.t++;
  c.x += c.v;
  c.y += c.vy;
  for (const g of gates)
    if (!g.broke && c.y > g.y - 32 && c.y <= g.y + 1 && Math.abs(c.x - g.x) < 7) {
      g.broke = 1;
      G.shake = 8;
      add(200);
      pop(g.x, g.y - 34, '200');
      burst(g.x, g.y - 14, ['#fcfcfc', '#e8283c'], 18, 2);
      Snd.sfx('smash');
    }
  for (const d of ducks)
    if (
      !d.dead &&
      !d.caught &&
      !d.born &&
      Math.abs(d.x - c.x) < (d.k === 'bill' ? 14 : 10) &&
      c.y > d.y - 28 &&
      c.y - 9 < d.y
    )
      bowl(d, c);
  for (const b of balls) if (!b.dead && Math.abs(b.x - c.x) < 11 && Math.abs(b.y - c.y) < 12) crush(b);
  if (
    warden &&
    !warden.dead &&
    !warden.hurt &&
    Math.abs(c.x - warden.x) < 14 &&
    c.y > warden.y - 32 &&
    c.y - 9 < warden.y
  ) {
    c.dead = 1;
    hitWarden();
    return;
  }
  if (c.x < 13 || c.x > 211 || (c.vy && (c.t > 14 || (c.vy < 0 ? c.y - 9 < c.end : c.y > c.end)))) {
    c.dead = 1;
    if (swap('food') && !c.paid && !G.hasKey)
      pop(c.x, c.y - 24, c.hits + ' HIT. YOU NEED ' + enough(), '#fc8c28');
    burst(c.x, c.y - 5, c.c ? [c.c, '#fcfcfc'] : ['#b87444', '#e8283c', '#44c23c'], 10, 1.6);
    Snd.sfx('pop');
  }
}
// Break an ornament.
function crush(b) {
  b.dead = 1;
  add(100);
  pop(b.x, b.y - 16, 'SMASH! 100', '#fcd840');
  burst(b.x, b.y - 5, [b.c, '#fcfcfc'], 12, 1.8);
  Snd.sfx('pop');
  G.shake = 3;
}
// Each hit sends the warden up to his next perch. The last one knocks him off the roof, and he drops the key.
function hitWarden() {
  const w = warden;
  w.hits++;
  w.daze = w.wind = w.t = 0;
  G.shake = 14;
  Snd.sfx('smash');
  Snd.sfx('honk');
  for (const b of balls) {
    b.dead = 1;
    burst(b.x, b.y - 5, [b.c, '#fcfcfc'], 6);
  }
  add(w.hits * 1000);
  const more = G.num - w.hits;
  if (more <= 0) {
    w.dead = 1;
    w.vy = -3;
    progress(w.x + 14 * w.dir, w.y - 40);
    say('WARDEN DOWN', swap('boss') ? 'TAKE THE SLEIGH' : 'YOU GOT THE KEY', '#fcd840');
  } else {
    pop(w.x + 14 * w.dir, w.y - 40, more + (more > 1 ? ' MORE HITS' : ' MORE HIT'), '#fcd840');
    w.hurt = HURT;
    w.from = [w.x, w.y];
    hotter('EVERY HIT SPEEDS HIM UP');
  }
}
function bonk(from) {
  if (safe() || f.stun > 0) return;
  f.stun = 24;
  f.inv = 80;
  f.lad = null;
  f.zip = null;
  f.vx = from > f.x ? -1.6 : 1.6;
  f.vy = -1.7;
  f.ground = false;
  Snd.sfx('bonk');
  pop(f.x, f.y - 20, 'BONK!', '#fc8c28');
}
function die(why) {
  if (safe() || G.state !== 'play') return;
  ouch(why);
}
function ouch(why, how = 'BUSTED BY') {
  G.why = why;
  G.how = how;
  G.lesson = null;
  for (const d of ducks)
    if (d.caught) {
      d.caught = false;
      d.y = Math.min(d.y, f.y) - 1;
      d.vy = 0;
      d.fall = true;
    }
  f.tongue = null;
  f.pow = null;
  go('dying');
  Snd.play(null);
  Snd.sfx('die');
  G.shake = 8;
}

// ---------- everybody else ----------
const barred = (d, nx) =>
  gates.some(q => !q.broke && q.y === d.y && (d.x - q.x) * (nx + Math.sign(nx - d.x) * 6 - q.x) <= 0);
function walk(d, v) {
  // walk along a floor, turning at edges
  const g = floorAt(d.x, d.y - 1, d.y + 1, 1);
  if (!g || g.m) {
    d.fall = true;
    return false;
  }
  const nx = d.x + d.dir * v;
  if ((d.dir < 0 ? nx < g.a + 6 : nx > g.b - 6) || barred(d, nx)) {
    d.dir *= -1;
    return false;
  }
  d.x = nx;
  return true;
}
// Walk away from him. Cornered, it stands and faces him instead of flipping back and forth.
function shy(d, dx, v) {
  d.dir = dx > 0 ? -1 : 1;
  if (walk(d, v)) return true;
  d.dir = dx > 0 ? 1 : -1;
  return false;
}
// Nobody turns around twice in a third of a second. Two rules
// pulling opposite ways used to make a duck shake on the spot.
function stepDuck(d) {
  const { dir, x } = d;
  moveDuck(d);
  d.since = (d.since ?? 99) + 1;
  if (d.dir === dir) return;
  if (d.since < 20 && !(d.wind > 0) && !(d.charge > 0) && !d.fall && !d.climb) {
    d.dir = dir;
    d.x = x;
  } else d.since = 0;
}
function moveDuck(d) {
  const D = DUCKS[d.k];
  d.t++;
  if (d.licked > 0) d.licked--;
  if (d.born > 0) {
    d.born--;
    return;
  }
  if (d.caught) return;
  if (d.life && --d.life <= 0) {
    d.dead = true;
    pop(d.x, d.y - 24, 'SHIFT OVER', '#8cb4ff');
    burst(d.x, d.y - 8, ['#fcfcfc', '#c6cbdc'], 10);
    return;
  }
  const m = G.mult,
    dx = f.x - d.x,
    ad = Math.abs(dx),
    blind = G.dark > 0,
    same = !blind && f.y <= d.y + 4 && f.y > d.y - 30,
    love = f.pow === 'mistle',
    panic = f.pow === 'hgh'; // in the dark nobody notices him
  if (d.fall) {
    d.vy = Math.min(3.4, d.vy + 0.16);
    const g = floorAt(d.x, d.y, d.y + d.vy, 2);
    if (g && !g.m) {
      d.y = g.y;
      d.vy = 0;
      d.fall = false;
      d.x = clamp(d.x, g.a, g.b); /* landing a hair past the end made him fall, land and shake there */
    } else d.y += d.vy;
    if (d.y > 280) {
      if (G.climb) {
        d.dead = true;
        return;
      }
      d.y = FY[0];
      d.fall = false;
    }
    touch(d);
    return;
  }
  if (st.conv && !d.climb) {
    const c = st.conv[FY.indexOf(d.y)];
    if (c) d.x = clamp(d.x + c * 0.5, 14, 210);
  }
  if (d.daze > 0) {
    d.daze--;
    touch(d);
    return;
  }
  if (love) {
    if (d.climb) {
      d.climb = null;
      d.fall = true;
    }
    touch(d);
    return;
  }
  if (d.climb) {
    d.y += d.climb.v * 0.62 * m;
    d.x += (d.climb.x - d.x) * 0.3;
    if ((d.climb.v < 0 && d.y <= d.climb.y) || (d.climb.v > 0 && d.y >= d.climb.y)) {
      d.y = d.climb.y;
      d.climb = null;
    }
    touch(d);
    return;
  }
  if (swap('hunt')) {
    runaway(d, dx, ad, same, m);
    touch(d);
    return;
  }
  if (swap('food') && f.full && !f.full.c && !D.bad) {
    follow(d, m);
    return;
  }
  if (panic) {
    if (same && ad < 80) shy(d, dx, D.spd * 1.7);
    else {
      if (d.t % 50 === 0) d.dir = pick([-1, 1]);
      walk(d, D.spd * 1.7);
    }
    touch(d);
    return;
  }
  if (d.cool > 0) d.cool--;
  // If a gap or some bars are between them, a dangerous one keeps walking, but only on the far part of its
  // ledge. That always leaves room to jump over.
  const g = same && D.bad && ad < 150 && floorAt(d.x, d.y - 1, d.y + 1, 1),
    apart =
      g &&
      (f.x < g.a - 2 ||
        f.x > g.b + 2 ||
        gates.some(q => !q.broke && q.y === d.y && (d.x - q.x) * (f.x - q.x) <= 0));
  if (apart && !(d.wind > 0) && !(d.charge > 0) && !(d.k === 'card' && d.cool <= 0)) {
    const near = gates
        .filter(q => !q.broke && q.y === d.y && (q.x - d.x) * dx > 0)
        .reduce((e, q) => (dx > 0 ? Math.min(e, q.x) : Math.max(e, q.x)), dx > 0 ? g.b : g.a),
      room = Math.min(39, Math.abs(near - (dx > 0 ? g.a : g.b)) - 20),
      was = d.dir;
    if (d.rest > 0) {
      d.rest--;
      touch(d);
      return;
    }
    if (Math.abs(near - d.x) < room) d.dir = dx > 0 ? -1 : 1;
    walk(d, Math.max(0.5, D.spd) * m);
    // a short look around at each end, so he never jitters
    if (d.dir !== was) d.rest = Math.round(30 * m);
    touch(d);
    return;
  }
  if (d.pass > 0) d.pass--;
  // Everyone backs off from a new life, and walks past him if there is a wall behind them.
  if (f.inv > 0 && (f.fresh || f.inv === 1) && same && ad < 48) {
    d.wind = d.charge = 0;
    const v = Math.max(0.6, D.spd) * m;
    if (d.pass) walk(d, v);
    else if (!shy(d, dx, v)) d.pass = 90;
    return;
  }
  switch (d.k) {
    case 'snow':
    case 'card': {
      if (d.wind > 0) {
        if (--d.wind === 0) {
          const card = d.k === 'card';
          shots.push({ x: d.x + d.dir * 9, y: d.y - 10, vx: d.dir * (card ? 1.9 : 1.35) * m, card, t: 0 });
          Snd.sfx('throw');
          d.cool = (card ? 130 : 170) / m;
        }
        break;
      }
      if (same && ad < 130 && ad > 18 && d.cool <= 0) {
        d.dir = dx > 0 ? 1 : -1;
        d.wind = d.k === 'card' ? 34 : 40;
        break;
      }
      walk(d, D.spd * m);
      break;
    }
    case 'cook':
      same && ad < 62 ? shy(d, dx, 0.82 * m) : walk(d, D.spd * m);
      break;
    case 'nog':
      if (d.t % 40 === 0) {
        d.v = R(0.2, 1.9);
        if (Math.random() < 0.4) d.dir *= -1;
        if (Math.random() < 0.25)
          bits.push({ x: d.x + d.dir * 6, y: d.y - 16, vx: 0, vy: -0.4, c: '#f6e6c4', t: 40, float: 1 });
      }
      {
        const nx = clamp(d.x + d.dir * D.spd * d.v * m, 14, 210),
          at = floorAt(nx, d.y - 1, d.y + 1, 1),
          drop = (!at || at.m) && floorAt(nx, d.y + 2, d.y + 90),
          stop = barred(d, nx) || (drop && full(d, nx, drop.y));
        if (!stop) d.x = nx;
        if (stop || nx <= 14 || nx >= 210) d.dir *= -1;
      }
      if (!floorAt(d.x, d.y - 1, d.y + 1, 1)) d.fall = true;
      break;
    case 'book':
      if (d.loot) same && ad < 90 ? shy(d, dx, 1.05 * m) : walk(d, 1.05 * m);
      else {
        if (same && ad < 90 && d.t % 12 === 0) d.dir = dx > 0 ? 1 : -1;
        walk(d, D.spd * m);
      }
      break;
    case 'bill':
      if (d.charge > 0) {
        d.charge--;
        if (!walk(d, 1.75 * m)) {
          d.charge = 0;
          d.daze = 55;
          G.shake = 3;
        }
        if (!d.charge) d.cool = 110;
      } else if (d.wind > 0) {
        if (--d.wind === 0) d.charge = 90;
      } else if (same && !apart && ad < 95 && d.cool <= 0) {
        d.dir = dx > 0 ? 1 : -1;
        d.wind = d.mad ? 24 : 38;
      } else walk(d, D.spd * m);
      break;
    case 'goose': {
      const fl = FY.indexOf(d.y);
      if (fl >= 0 && d.cool <= 0 && !blind && !(G.climb && Math.abs(f.y - d.y) > 90)) {
        const up = f.y < d.y - 20,
          dn = f.y > d.y + 20;
        for (const [lf, lx] of st.lad)
          if (Math.abs(lx - d.x) < 1.2 && ((up && lf === fl) || (dn && lf === fl - 1))) {
            d.cool = 90;
            if (Math.random() < keen() && !full(d, lx, FY[up ? fl + 1 : fl - 1]))
              d.climb = { x: lx, y: FY[up ? fl + 1 : fl - 1], v: up ? -1 : 1 };
            break;
          }
      }
      if (same && ad < 80 && ad > 14 && d.t % 20 === 0) d.dir = dx > 0 ? 1 : -1;
      if (!d.climb) walk(d, D.spd * (same && ad < 80 ? 1.25 : 1) * m);
      break;
    }
    default:
      walk(d, D.spd * m);
  }
  touch(d);
}
// Nobody joins a ledge that somebody dangerous is on or heading for, unless it is the whole floor, and nobody
// dangerous walks onto a tiny one. Either way there would be no way past.
function full(d, x, y) {
  const g = floorAt(x, y - 1, y + 1);
  if (!g || g.b - g.a > 150) return false;
  return (
    (DUCKS[d.k].bad && g.b - g.a < 60) ||
    ducks.some(
      o =>
        o !== d &&
        !o.dead &&
        (DUCKS[o.k].bad || DUCKS[d.k].bad) &&
        (Math.abs(o.y - y) < 40 || (o.climb && o.climb.y === y) || (o.fall && o.y < y && y - o.y < 90)) &&
        o.x >= g.a - 8 &&
        o.x <= g.b + 8,
    )
  );
}
const meets = (d, m = 0) =>
  touching(
    d,
    d.k === 'bill' ? 8 : d.k === 'goose' ? 5 : 4,
    d.k === 'bill' || d.k === 'goose' ? 18 : DUCKS[d.k].bad ? 14 : 10,
    m,
  );
const crowded = () =>
  !(G.dark > 0) &&
  ducks.some(
    d => DUCKS[d.k].bad && d.k !== 'book' && !d.dead && !d.caught && !d.born && !(d.daze > 0) && meets(d, 8),
  );
// Bumping into somebody dangerous costs a life. The few times it does not, the screen says why.
function excuse(d) {
  if (!DUCKS[d.k].bad || d.k === 'book' || f.zip || G.t < (G.sorry || 0) || G.state !== 'play') return;
  G.sorry = G.t + 100;
  pop(
    d.x,
    d.y - 34,
    d.daze > 0
      ? 'STUNNED'
      : G.dark > 0
        ? 'CANNOT SEE YOU'
        : f.pow === 'mistle'
          ? 'IN LOVE'
          : f.pow === 'reta'
            ? 'TOO TINY TO CATCH'
            : 'SAFE WHILE BLINKING',
    '#8cb4ff',
  );
}
function touch(d) {
  if (d.dead || d.caught || !meets(d)) return;
  if (d.daze > 0 && f.pow !== 'hgh') return excuse(d);
  if (f.pow === 'hgh') {
    eat(d);
    G.shake = d.k === 'goose' ? 8 : 2;
    return;
  }
  if (safe()) return excuse(d);
  if (swap('food') && f.full && !DUCKS[d.k].bad) return;
  if (d.k === 'book') {
    if (!d.loot && G.score > 0) {
      d.loot = Math.min(500, G.score);
      G.score -= d.loot;
      d.dir = d.x > f.x ? 1 : -1;
      f.inv = 40;
      Snd.sfx('steal');
      pop(f.x, f.y - 20, '-' + d.loot, '#ff4458');
      tick('THE BOOKIE TOOK YOUR POINTS! EAT HIM!');
    }
    return;
  }
  DUCKS[d.k].bad ? die(DUCKS[d.k].name) : bonk(d.x);
}
// At each ladder an ornament might go down it, at each edge they fall, and after a drop they can go either
// way, so you never know the whole path.
// Some of them hop.
function roll(x, y, v) {
  const b = {
    x,
    y,
    last: y,
    v: v * R(0.85, 1.2),
    c: pick(BAUBLE),
    hop: Math.random() < 0.35,
    r: 0,
    vy: 0,
    run: 0,
  };
  balls.push(b);
  return b;
}
const rolling = far =>
  f &&
  !f.full &&
  !safe() &&
  balls.find(
    b =>
      !b.dead &&
      !b.mine &&
      !(b.wait > 0) &&
      Math.abs((b.last ?? b.y) - f.y) < 14 &&
      Math.abs(b.x - f.x) < far &&
      (f.x - b.x) * b.v > 0,
  );
function stepBall(b) {
  if (b.wait > 0) {
    b.wait--;
    return;
  }
  b.r += Math.abs(b.v) * 0.15;
  const down = () => {
    for (const [lf, lx] of st.lad)
      if (FY[lf + 1] === b.y && Math.abs(b.x - lx) < (b.hop ? 5 : 0.6) && b.run > 40 && Math.random() < 0.4) {
        Object.assign(b, { air: 1, vy: 0.4, drop: FY[lf], x: lx, y: b.y + 1, last: undefined });
        return true;
      }
    return false;
  };
  if (b.air) {
    b.vy = Math.min(3.2, b.vy + 0.16);
    if (b.hop && !b.drop) {
      b.x += b.v;
      b.run += Math.abs(b.v);
    }
    const y1 = b.y + b.vy,
      g = b.vy < 0 ? null : b.drop ? (y1 >= b.drop ? { y: b.drop } : null) : floorAt(b.x, b.y, y1, 1);
    if (g && !g.m) {
      const fell = b.last !== g.y;
      b.y = b.last = g.y;
      b.vy = b.air = b.drop = 0;
      if (fell) {
        b.run = 0;
        b.over = 0;
        b.v = Math.abs(b.v) * (b.x < 48 ? 1 : b.x > 176 ? -1 : pick([-1, 1]));
      }
      if (b.hop && !down()) {
        b.air = 1;
        b.vy = -2.1;
      }
    } else {
      b.y = y1;
      if (b.last !== undefined && b.y > b.last + 4) b.last = undefined;
    }
  } else if (b.hop) {
    b.air = 1;
    b.vy = -2.1;
  } else {
    b.x += b.v;
    b.run += Math.abs(b.v);
    if (!down() && !floorAt(b.x, b.y - 1, b.y + 1, 0)) {
      b.air = 1;
      b.last = undefined;
    }
  }
  if (b.x < 13 || b.x > 211) {
    if (b.last === FY[0]) {
      b.dead = 1;
      burst(b.x, b.y - 5, [b.c, '#fcfcfc'], 8);
    } else b.v *= -1;
    b.x = clamp(b.x, 13, 211);
  }
  if (b.mine) return;
  if (!b.dead && touching(b, 2, 8)) {
    if (f.pow === 'hgh') crush(b);
    else die('A RUNAWAY ORNAMENT');
  }
  if (
    !b.over &&
    !b.dead &&
    !f.ground &&
    !f.lad &&
    Math.abs(b.x - f.x) < 4 &&
    f.y < b.y - 9 &&
    f.y > b.y - 34
  ) {
    b.over = 1;
    add(100);
    pop(b.x, b.y - 30, '100');
    Snd.sfx('gift');
  }
}
function stepWorld() {
  for (const m of movers) {
    const o = m.x;
    m.x += m.v;
    if (m.x < m.a || m.x + m.w > m.b) {
      m.v *= -1;
      m.x = clamp(m.x, m.a, m.b - m.w);
    }
    m.dx = m.x - o;
  }
  for (const d of ducks) {
    stepDuck(d);
    if (G.state !== 'play') return;
  }
  ducks = ducks.filter(d => !d.dead);
  for (const s of shots) {
    s.x += s.vx;
    s.t++;
    if (s.x < 8 || s.x > 216) s.dead = 1;
    if (!s.dead && Math.abs(s.x - f.x) < half() + 2 && s.y > f.y - tall() && s.y - 4 < f.y) {
      if (f.pow === 'hgh') {
        s.dead = 1;
        add(20);
      } else if (!safe()) {
        s.dead = 1;
        s.card ? die('CARD SHARK') : bonk(s.x);
      }
    }
  }
  shots = shots.filter(s => !s.dead);
  // Bottles float by just over his head, so he only gets one by jumping or licking up. Never two at once, and
  // none while one is working.
  if (!f.pow && !vials.length && bottles().length && --G.vialT <= 0) {
    G.vialT = R(430, 620);
    let k;
    do k = pick(bottles());
    while (k === G.lastVial);
    if (G.lives < 5 && Math.random() < 0.12) k = 'bpc';
    else G.lastVial = k;
    const s = pick([-1, 1]);
    vials.push({ k, x: s > 0 ? 2 : 222, vx: s * 0.5, by: FY[Math.max(0, G.floor)] - 26, y: 0, t: 0 });
  }
  for (const v of vials) {
    v.t++;
    v.x += v.vx;
    v.y = v.by + Math.sin(v.t * 0.05) * 2.5;
    if (v.x < -8 || v.x > 232) v.dead = 1;
    if (!v.dead && Math.abs(v.x - f.x) < half() + 5 && v.y + 5 > f.y - tall() && v.y - 5 < f.y) {
      v.dead = 1;
      power(v.k);
    }
  }
  vials = vials.filter(v => !v.dead);
  for (const g of gifts) if (!g.dead && touching(g, 4, 10)) takeGift(g);
  gifts = gifts.filter(g => !g.dead);
  // Every locked cupboard has a fruitcake on its floor to
  // open it with. If that one gets used up, another turns up.
  for (const g of gates)
    if (!g.broke && !f.full && !cakes.some(c => c.y === g.y) && (g.wait = (g.wait ?? 0) - 1) < 0) {
      g.wait = 240;
      const s = floorAt(g.x - g.side * 12, g.y - 1, g.y + 1, 1);
      if (s) {
        const x = clamp(g.x - g.side * 66, s.a + 10, s.b - 10);
        cakes.push({ x, y: g.y, v: 0 });
        burst(x, g.y - 5, ['#fcfcfc', '#b87444'], 6, 1);
      }
    }
  // conveyors carry fruitcake
  if (st.conv && --G.cakeT <= 0) {
    const on = Object.keys(st.conv).map(Number);
    G.cakeT = 150;
    const fl = (G.lane = on[(on.indexOf(G.lane) + 1) % on.length]),
      v = st.conv[fl];
    if (cakes.filter(c => !c.spat && c.y === FY[fl]).length < 3)
      cakes.push({ x: v < 0 ? 210 : 14, y: FY[fl], v: v * 1.4 });
  }
  for (const c of cakes)
    if (!c.spat) {
      c.x += c.v;
      if (c.x < 12 || c.x > 212) c.dead = 1;
      if (!c.dead && !f.full && f.stun <= 0 && touching(c, 4, 8)) stuff(c);
    }
  for (const c of cakes) if (c.spat && !c.dead) stepCake(c);
  cakes = cakes.filter(c => !c.dead);
  for (const q of flung) {
    q.t++;
    q.x += q.vx;
    q.vy += 0.17;
    q.y += q.vy;
  }
  flung = flung.filter(q => q.y < 310);
  // the warden and his ornaments
  if (swap('boss')) raider();
  else if (warden) {
    const w = warden;
    w.t++;
    if (w.licked > 0) w.licked--;
    if (w.dead) {
      w.vy += 0.15;
      w.y += w.vy;
      w.x -= 0.6;
    } else if (w.hurt > 0) {
      const [fl, x, dir] = st.warden[w.hits % st.warden.length],
        k = clamp(1 - --w.hurt / 60, 0, 1);
      w.x = w.from[0] + (x - w.from[0]) * k;
      w.y = w.from[1] + (FY[fl] - w.from[1]) * k - Math.sin(k * Math.PI) * 14;
      if (!w.hurt) {
        w.x = x;
        w.y = FY[fl];
        w.dir = dir;
        w.t = 60;
      }
    } else if (w.daze > 0) w.daze--;
    else if (f.pow !== 'mistle' && !(G.dark > 0)) {
      if (w.wind > 0) {
        if (--w.wind === 0) {
          roll(w.x + 14 * w.dir, w.y, w.dir * (1 + w.hits * 0.12) * G.mult);
          Snd.sfx('throw');
          w.t = 0;
        }
      } else if (w.t > (G.naughty ? 125 : 150) / G.mult) w.wind = 30;
    }
    if (!w.dead && !w.hurt && touching(w, 7, 29)) f.pow === 'hgh' ? hitWarden() : die('WARDEN HONK');
  }
  for (const b of balls) stepBall(b);
  balls = balls.filter(b => !b.dead);
  // reinforcements
  if (--G.spawnT <= 0) {
    G.spawnT = (st.flip ? 140 : 280) / G.mult;
    const need = [...G.roster],
      gn = ducks.filter(d => d.k === 'goose').length;
    ducks
      .filter(d => !d.extra)
      .forEach(d => {
        const i = need.indexOf(d.k);
        if (i >= 0) need.splice(i, 1);
      });
    if (need.length) addDuck(pick(need), Math.floor(R(1, 5.99)), 55);
    else if (gn < G.geese) addDuck('goose', Math.floor(R(2, 5.99)), 55);
  }
}
function stepBits() {
  if (G.knock > 0) G.knock--;
  for (const q of flykeys) q.t++;
  flykeys = flykeys.filter(q => q.t < 34);
  for (const b of bits) {
    b.x += b.vx;
    b.y += b.vy;
    if (!b.float) b.vy += 0.1;
    b.t--;
  }
  bits = bits.filter(b => b.t > 0);
  for (const p of pops) {
    p.y -= 0.45;
    p.t--;
  }
  pops = pops.filter(p => p.t > 0);
  if (G.banner && --G.banner.t <= 0) G.banner = G.banner.then || null;
  if (G.ticker && ++G.ticker.t > 420) G.ticker = null;
  if (G.shake > 0) G.shake--;
}

// ---------- flow ----------
// A new life: your floor is emptied, everything holds still for a second, then people keep their distance
// until the blinking stops.
function respawn() {
  G.gave = false;
  if (st.scene) {
    SCENES[st.scene].spot();
    G.ready = 60;
    return;
  }
  if (st.ride) {
    rideSpot();
    G.ready = 60;
    return;
  }
  if (G.climb) climbSpot();
  else {
    const t = Math.max(G.time, Math.round(G.total * (G.time > 0 ? 0.4 : 0.6)));
    G.gave = t > G.time;
    G.time = t;
    spawnFrog(G.naughty ? 0 : Math.max(0, G.floor));
  }
  shots = [];
  balls = [];
  vials = [];
  cakes = cakes.filter(c => !c.spat);
  G.dark = G.combo = 0;
  G.ready = 60;
  if (swap('dark')) {
    G.lit = G.hasKey ? 1e9 : 0;
    G.dark = G.lit ? 0 : DARKT;
  }
  if (swap('boss'))
    Object.assign(warden, { x: st.warden[0][1], y: FY[0], up: 0, goal: null, hurt: 0, hop: 0 });
  const fl = FY.indexOf(f.y),
    close = d =>
      Math.abs(d.y - f.y) < 26 || (d.climb && Math.abs(d.y - f.y) < 50 && Math.abs(d.x - f.x) < 60),
    far = [1, 2, 3, 4, 5].filter(n => Math.abs(n - fl) > 1);
  if (G.climb) ducks = ducks.filter(d => !close(d));
  else
    for (const d of ducks)
      if (close(d)) {
        Object.assign(d, { climb: null, fall: false, vy: 0, wind: 0, charge: 0 });
        // a key stays on its floor, at the far end
        if (d.key && segsOn(fl).some(([, a, b]) => Math.max(b - f.x, f.x - a) > 90)) {
          const [, a, b] = segsOn(fl).sort(
            (p, q) => Math.max(q[2] - f.x, f.x - q[1]) - Math.max(p[2] - f.x, f.x - p[1]),
          )[0];
          d.y = f.y;
          d.x = b - f.x > f.x - a ? b - 10 : a + 10;
        } else placeDuck(d, pick(far));
      }
  for (const d of ducks) if (d.k === 'goose') d.cool = Math.max(d.cool, 240);
}
// What the bottom line of the screen says about what is happening right now, and how long is left of it. If
// two things are going on, it shows them in turn.
function status() {
  if (st.scene) return SCENES[st.scene].status();
  if (st.ride) return rideStatus();
  if (st.flip) {
    const s = swapStatus();
    if (s) return s;
  }
  const now = [];
  if (f.pow) now.push({ s: TIDES[f.pow].on, c: TIDES[f.pow].bar, left: f.powT / POWT });
  if (G.dark > 0) now.push({ s: 'LIGHTS OUT! YOU ARE SAFE', c: '#24508c', left: G.dark / DARKT });
  if (f.full) now.push({ s: keysUsed ? 'PRESS X TO THROW IT' : 'TAP THROW', c: '#8c5028', left: 1 });
  if (now.length) return now[Math.floor(G.t / 80) % now.length];
  if (ducks.some(d => d.pot && !d.dead && d.y === f.y && Math.abs(d.x - f.x) < 80))
    return { s: 'LICK THE POT, THEN LICK HIM', c: '#44447a', left: 1 };
  const b = rolling(100);
  if (b) return { s: 'ORNAMENT! LICK TO CATCH IT', c: '#8c5028', left: 1 };
  if (f.ground && gates.some(g => !g.broke && g.y === f.y && Math.abs(g.x - f.x) < 60))
    return { s: 'CUPBOARD: THROW A FRUITCAKE', c: '#8c5028', left: 1 };
  if (f.ground && plugs.some(p => !p.out && p.y === f.y && Math.abs(p.x - f.x) < 34))
    return { s: 'PLUG: LICK FOR LIGHTS OUT', c: '#24508c', left: 1 };
  if (f.ground && st.bells.some(([fl, x]) => FY[fl] === f.y && Math.abs(x - f.x) < 14))
    return { s: 'BELL ROPE: JUMP TO GRAB IT', c: '#7c5c10', left: 1 };
  if (G.climb) {
    const d = G.nog - f.y,
      n = Math.floor(d / 40);
    return {
      s: n < 1 ? 'EGGNOG! CLIMB!' : 'EGGNOG ' + n + (n > 1 ? ' FLOORS' : ' FLOOR') + ' DOWN',
      c: n < 1 ? '#a83018' : '#6c5a34',
      left: clamp(1 - d / 200, 0.03, 1),
    };
  }
  return null;
}
function chosen() {
  if (G.pick === 2) {
    G.height = 0;
    newGame(false, true);
    return;
  }
  Snd.sfx('coin');
  if (G.pick === 1) openSetup('riot');
  else go(G.pick ? 'rec' : 'map');
}
function anyKey() {
  return hit.jump || hit.tongue || hit.start;
}
function step() {
  G.t++;
  for (const s of flakes) {
    s.y += s.s;
    s.x += Math.sin(s.y * 0.04 + s.w) * 0.25;
    if (s.y > H) {
      s.y = 22;
      s.x = R(0, W);
    }
  }
  switch (G.state) {
    case 'attract':
      // No iPad lets a page make a sound before it is touched, so the first touch wakes him and starts the
      // music, and the next one plays.
      if (!G.woke) {
        if (Object.keys(hit).length) {
          G.woke = 1;
          G.t = G.page = 0;
          Snd.sfx('coin');
        }
        break;
      }
      Snd.play('jingle');
      if (G.t > 30 && anyKey()) {
        Snd.sfx('coin');
        Snd.play('jingle');
        go('select');
        break;
      }
      if (G.t > [420, 1280, 540, 540, 360, 360][G.page]) {
        G.page = (G.page + 1) % 6;
        G.t = 0;
      }
      if (hit.right) {
        G.page = (G.page + 1) % 6;
        G.t = 0;
      }
      if (hit.left) {
        G.page = (G.page + 5) % 6;
        G.t = 0;
      }
      break;
    case 'select':
      if (G.wob > 0) G.wob--;
      if (hit.up || hit.down) {
        const d = hit.down ? 1 : -1,
          p = clamp(G.pick + (G.wob > 0 && d === G.way ? 0 : d), 0, 3);
        G.wob = 4;
        G.way = d;
        if (p !== G.pick) Snd.sfx('tick');
        G.pick = p;
      }
      if (G.t > 12 && anyKey()) chosen();
      break;
    case 'map':
      if (hit.right || hit.up) G.node = Math.min(STAGES.length - 1, G.node + 1);
      if (hit.left || hit.down) G.node = Math.max(0, G.node - 1);
      if (hit.right || hit.up || hit.left || hit.down) Snd.sfx('tick');
      if (G.t > 12 && anyKey()) newGame(false, false, G.node);
      break;
    case 'rec':
      stepRec();
      break;
    case 'setup':
      stepSetup();
      break;
    case 'spots':
      stepSpots();
      break;
    case 'walk':
      if (G.t > 110 || (G.t > 25 && anyKey())) startStage();
      break;
    case 'card':
      stepCard();
      if (G.t > CARD && anyKey()) {
        go('play');
        Snd.play(st.song, 1);
      }
      break;
    case 'play': {
      if (G.lesson) {
        if (++G.lesson.t > READ && anyKey()) {
          know(G.lesson.k);
          G.lesson = null;
        }
        break;
      }
      if (hit.start) {
        pause(true);
        break;
      }
      if (G.ready > 0) {
        if (--G.ready === 0) pop(f.x, f.y - 26, 'GO!', '#54e868');
        stepBits();
        break;
      }
      if (G.freeze > 0) {
        G.freeze--;
        return;
      }
      chase2();
      if (st.scene) {
        const S = SCENES[st.scene];
        S.step();
        if (G.state === 'play' && !(S.hush && S.hush())) Snd.play(...songNow());
        break;
      }
      if (st.ride) {
        stepRide();
        if (G.state === 'play') Snd.play(...songNow());
        break;
      }
      stepFrog();
      stepWorld();
      if (G.climb && G.state === 'play') stepClimb();
      stepBits();
      if (G.state !== 'play') break;
      if (G.comboT > 0) G.comboT--;
      if (swap('dark')) nightWatch();
      else if (G.dark > 0 && --G.dark === 0) {
        f.inv = Math.max(f.inv, 50);
        Snd.sfx('bell');
        pop(f.x, f.y - 26, 'LIGHTS BACK ON', '#58a8ff');
      }
      if (rolling(84)) teach('orn');
      if (G.climb) {
        Snd.play(...songNow());
        break;
      }
      G.time--;
      const left = Math.ceil((G.time / G.total) * 60);
      if (left <= 10 && left !== G.lastLeft) {
        G.lastLeft = left;
        Snd.sfx('tick');
      }
      if (G.time <= 0) {
        ouch("IT'S MIDNIGHT", 'TOO LATE.');
        break;
      }
      Snd.play(...songNow());
      if (
        !G.hasKey &&
        f.ground &&
        f.y === FY[st.exit[0]] &&
        Math.abs(f.x - st.exit[1]) < 11 &&
        G.knock <= 0 &&
        (st.flip || !teach('door'))
      ) {
        const n = G.need - G.keys;
        G.knock = 110;
        Snd.sfx('tick');
        pop(
          f.x,
          f.y - 42,
          n + (swap('hunt') ? ' MORE TO CATCH' : n > 1 ? ' MORE KEYS' : ' MORE KEY'),
          '#fcd840',
        );
      }
      if (G.hasKey && f.ground && Math.abs(f.x - st.exit[1]) < 11 && Math.abs(f.y - FY[st.exit[0]]) < 2) {
        G.bonus = left * 50;
        G.paid = 0;
        add(G.bonus);
        f.tongue = null;
        f.pow = null;
        go('clear');
        Snd.play(null);
        Snd.sfx('clear');
      }
      break;
    }
    case 'dying':
      stepBits();
      if (G.t === 120) {
        G.lives--;
        if (G.lives <= 0) {
          if (G.game) {
            G.better = keepBest();
            dropRun();
          }
          go('over');
          Snd.play('silent');
          break;
        }
        respawn();
        go('play');
      }
      break;
    case 'clear':
      stepBits();
      if (G.t > 50 && G.paid < G.bonus) {
        const n = Math.min(50, G.bonus - G.paid);
        if (G.t % 2 === 0) {
          G.paid += n;
          Snd.sfx('tick');
        }
      }
      if (G.paid >= G.bonus && !G.doneT) G.doneT = G.t;
      if (G.doneT && G.t > G.doneT + 70) {
        G.doneT = 0;
        if (G.game) {
          nextRound();
          break;
        }
        if (++G.stage >= STAGES.length) {
          G.stage = 0;
          add(5000);
          go('escape');
          Snd.play('jingle', 1.1);
        } else go('walk');
        G.node = G.stage;
      }
      break;
    case 'escape':
      if (G.t > 780 || (G.t > 600 && anyKey())) {
        G.loop++;
        startStage();
      } else if (G.t > 90 && G.t < 470 && anyKey()) G.t = 470;
      break; // a button skips to the punch line, not past it
    case 'over':
      if (G.game) {
        if (G.t > 60 && anyKey()) openSetup(G.game);
        break;
      }
      if (G.t > 360 || (G.t > 60 && anyKey())) {
        if (ranks()) {
          G.name = [0, 0, 0];
          G.slot = 0;
          go('initials');
        } else if (G.climb && anyKey()) go('select');
        else {
          go('attract');
          G.page = G.climb ? 5 : 4;
          Snd.play(null);
        }
      }
      break;
    case 'initials': {
      if (hit.up) {
        G.name[G.slot] = (G.name[G.slot] + 25) % 26;
        Snd.sfx('tick');
      }
      if (hit.down) {
        G.name[G.slot] = (G.name[G.slot] + 1) % 26;
        Snd.sfx('tick');
      }
      if (hit.left && G.slot) G.slot--;
      if (hit.right && G.slot < 2) G.slot++;
      if (G.t > 12 && anyKey()) {
        if (G.slot < 2 && !hit.start) {
          G.slot++;
          Snd.sfx('gift');
        } else saveScore();
      }
      break;
    }
  }
  for (const k in hit) delete hit[k];
}
function record(name) {
  const b = G.climb ? climbBoard : board;
  b.push([name, G.climb ? G.height : G.score]);
  b.sort((a, b) => b[1] - a[1]);
  b.length = Math.min(6, b.length);
  try {
    localStorage.setItem(G.climb ? 'croak-climb' : 'croak-scores', JSON.stringify(b));
  } catch {}
}
function saveScore() {
  lastName = G.name.map(n => String.fromCharCode(65 + n)).join('');
  try {
    localStorage.setItem('croak-name', lastName);
  } catch {}
  record(lastName);
  Snd.sfx('life');
  Snd.play(null);
  go('attract');
  G.page = G.climb ? 5 : 4;
}

// ---------- pausing and leaving ----------
const MENU = ['KEEP PLAYING', 'HOW IT WORKS', 'MAIN SCREEN'],
  running = () => ['card', 'play', 'dying', 'clear', 'walk', 'escape'].includes(G.state);
function pause(p, at = 0) {
  if (p && !running()) return;
  if (p && !paused) {
    G.menu = at;
    G.help = 0;
  }
  paused = p;
  Snd.hold(p);
}
function choose(i) {
  if (i === 0) pause(false);
  else if (i === 1) G.help = 1;
  else quit();
}
function stepPause() {
  G.t2 = (G.t2 || 0) + 1;
  if (G.help) {
    if (anyKey() || hit.right) G.help = (G.help + 1) % 3;
    else if (hit.left) G.help--;
  } else if (hit.start) pause(false);
  else if (hit.up || hit.down) G.menu = clamp(G.menu + (hit.down ? 1 : -1), 0, 2);
  else if (hit.jump || hit.tongue) choose(G.menu);
  for (const k in hit) delete hit[k];
}
// The Exit button: once asks, twice leaves. A score good enough for the list is still written down.
function leave() {
  if (G.state === 'attract') return;
  if (G.state === 'spots') return closeSpots();
  if (running() && !(paused && G.menu === 2 && !G.help)) {
    pause(true);
    G.menu = 2;
    G.help = 0;
  } else quit();
}
function quit() {
  if (G.game) {
    if (running()) keepBest();
    G.game = null;
  } else if (G.state === 'initials') saveScore();
  else if ((running() || G.state === 'over') && ranks()) record(lastName);
  paused = false;
  G.help = 0;
  Snd.hold(false);
  Snd.play(null);
  G.page = 0;
  go('attract');
}
