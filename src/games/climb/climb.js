const ZONES = [
    ['CELL BLOCK', 'deck'],
    ['MESS HALL', 'wish'],
    ['THE YARD', 'rest'],
    ['THE ROOF', 'bells'],
  ],
  NROWS = 9,
  ZONEROWS = 5;
const zoneOf = n => Math.floor(n / ZONEROWS) % 4,
  chance = p => Math.random() < p;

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
    ropeRow: from,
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

const inRow = (r, x, m = 9) => r.segs.some(([a, b]) => x >= a + m && x <= b - m),
  closet = (r, x) => r.gate && (x - r.gate.x) * r.gate.side > -14;
function makeRow(n) {
  const z = zoneOf(n),
    hard = Math.min(1, n / 60),
    r = { n, z, segs: [[8, 216]], lad: [], from: [], bells: [], gate: null, conv: 0, mover: null, art: null };
  if (n < 2 || n % ZONEROWS === 0) return r;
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
  if (lo.n - G.ropeRow >= 8 && chance(0.35)) {
    const b = ok.filter(x => gap(x, lo.lad) >= 20 && gap(x, lo.from) >= 20);
    if (b.length) {
      lo.bells = [pick(b)];
      G.ropeRow = lo.n;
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
  if (n > 0 && n % ZONEROWS === 0) for (const x of n % 10 ? [112] : [90, 112, 134]) gifts.push({ x, y });
  else if (n > 1 && chance(0.12)) gifts.push({ x: spot(), y });
  if (n > 2 && !r.conv && chance(0.16)) cakes.push({ x: spot(), y, v: 0 });
  if (n > 3 && n % ZONEROWS && chance(0.11)) plugs.push({ x: Math.round(spot()), y });
  if (n < 2 || n % ZONEROWS === 0) return;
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

const nogSpeed = () => toughSpeed() * (0.065 + 0.235 * (1 - Math.exp(-G.height / 50)));
function stepClimb() {
  const want = 164 - f.y;
  if (want > G.cam) G.cam += Math.min(6, (want - G.cam) * 0.09);
  while (G.cam >= 40) slide();
  const r = f.ground && G.rows[G.floor];
  if (r) {
    st.song = ZONES[r.z][1];
    G.mult = toughSpeed() * (1 + Math.min(0.6, r.n * 0.006));
    if (r.n > G.height) {
      add((r.n - G.height) * 100);
      if (Math.floor(r.n / ZONEROWS) > Math.floor(G.height / ZONEROWS)) {
        add(500);
        say(
          r.n >= 4 * ZONEROWS ? 'ANOTHER ' + ZONES[r.z][0].replace('THE ', '') : ZONES[r.z][0],
          'FLOOR ' + Math.floor(r.n / ZONEROWS) * ZONEROWS,
          '#54e868',
        );
        Snd.sfx('gift');
      }
      G.height = r.n;
    }
  }
  if (r && G.height >= ZONEROWS && !(G.dark > 0) && f.pow !== 'mistle' && --G.ballT <= 0) {
    G.ballT = (r.z === 3 ? R(170, 230) : R(380, 540)) / G.mult;
    const i = FY.findIndex(y => y + G.cam < 60),
      s = pick([-1, 1]);
    if (i > 0) roll(s > 0 ? 14 : 210, FY[i], s * 1.05 * G.mult);
  }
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
function climbStatus() {
  const d = G.nog - f.y,
    n = Math.floor(d / 40);
  return {
    s: n < 1 ? 'EGGNOG! CLIMB!' : 'EGGNOG ' + n + (n > 1 ? ' FLOORS' : ' FLOOR') + ' DOWN',
    c: n < 1 ? '#a83018' : '#6c5a34',
    left: clamp(1 - d / 200, 0.03, 1),
  };
}
SCENES.climb = {
  stage: climbStage,
  fill: fillClimb,
  step: stepClimb,
  spot: climbSpot,
  status: climbStatus,
  walls: drawWalls,
  row: rowArt,
  nog: drawNog,
  bottles: () =>
    [
      ['hgh', 'reta'],
      ['hgh', 'reta', 'tinsel'],
      ['hgh', 'reta', 'tinsel', 'mistle'],
    ][Math.min(2, Math.floor(G.height / ZONEROWS))],
};
DOORS[2] = {
  name: 'ENDLESS CLIMB',
  extra: '3 LIVES',
  says: 'OUTRUN THE EGGNOG.',
  color: '#fcd840',
  cast: ['frogRun1', 'goose1', 'nog1'],
  open() {
    G.height = 0;
    newGame(false, true);
  },
};
