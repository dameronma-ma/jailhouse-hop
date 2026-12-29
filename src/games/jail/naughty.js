const PILE = 64,
  LAMPS = [900, 1300];

function runaway(d, dx, ad, same, m) {
  const v = Math.min(1.24, DUCKS[d.k].spd * 1.5 * m),
    fl = FY.indexOf(d.y);
  if (d.cool > 0) d.cool--;
  if (same && ad < 84 && d.cool <= 0 && fl >= 0)
    for (const [lf, lx] of st.lad)
      if (Math.abs(lx - d.x) < 1.6 && (lf === fl || lf === fl - 1)) {
        d.cool = 150;
        if (Math.random() < 0.5) {
          const up = lf === fl;
          d.climb = { x: lx, y: FY[up ? fl + 1 : fl - 1], v: up ? -1.3 : 1.3 };
          return;
        }
        break;
      }
  if (same && ad < 84) shy(d, dx, v);
  else {
    if (d.t % 70 === 0) d.dir = pick([-1, 1]);
    walk(d, v * 0.7);
  }
}

const enough = () => Math.min(5, 2 + G.keys + (G.game && G.round > 2 ? 1 : 0));
function comboKey(d, c) {
  if (c.paid || G.hasKey || c.hits < enough()) return;
  c.paid = 1;
  countKey(d.x, d.y - 56);
}
function follow(d, m) {
  const v = Math.min(1.1, Math.max(0.75, DUCKS[d.k].spd * 1.8) * m),
    fl = FY.indexOf(d.y),
    g = floorAt(d.x, d.y - 1, d.y + 1, 1);
  if (!g || fl < 0) {
    d.fall = true;
    return;
  }
  if (fl === G.floor && f.x > g.a - 4 && f.x < g.b + 4) {
    const dx = f.x - d.x,
      keep = 18 + (ducks.indexOf(d) % 6) * 8;
    if (Math.abs(dx) > keep) {
      d.dir = dx > 0 ? 1 : -1;
      walk(d, v);
    } else d.dir = dx > 0 ? 1 : -1;
    return;
  }
  const near = up =>
    st.lad
      .filter(([lf, lx]) => lf === (up ? fl : fl - 1) && lx >= g.a && lx <= g.b)
      .sort(
        (a, b) =>
          Math.abs(a[1] - d.x) +
          Math.abs(a[1] - f.x) * 0.5 -
          Math.abs(b[1] - d.x) -
          Math.abs(b[1] - f.x) * 0.5,
      )[0];
  let up = G.floor > fl || (G.floor === fl && fl < 5),
    l = near(up);
  if (!l && G.floor === fl) l = near((up = !up));
  if (!l) {
    walk(d, v);
    return;
  }
  if (Math.abs(l[1] - d.x) < 1.6) d.climb = { x: l[1], y: FY[up ? fl + 1 : fl - 1], v: up ? -1.4 : 1.4 };
  else {
    d.dir = l[1] > d.x ? 1 : -1;
    walk(d, v);
  }
}
const lineUp = () =>
  ducks.filter(d => !d.dead && !d.caught && !d.born && Math.abs(d.y - f.y) < 3 && (d.x - f.x) * f.dir > 0)
    .length;

function nightWatch() {
  if (G.lit > 0 && --G.lit === 0) {
    Snd.sfx('dark');
    pop(f.x, f.y - 26, 'DARK AGAIN. SAFE', '#58a8ff');
  }
  G.dark = G.lit > 0 ? 0 : DARKT;
}
function wake() {
  G.lit = G.hasKey ? 1e9 : (LAMPS[G.keys - 1] || 660) * (1 + Math.min(0.5, speedGain()));
  G.lamp = G.lit;
  plugs.forEach(p => {
    p.out = G.hasKey ? 1 : 0;
  });
  f.inv = Math.max(f.inv, 45);
  Snd.sfx('alarm');
  say(
    G.hasKey ? 'THE LIGHTS STAY ON' : 'THE LIGHTS CAME ON',
    G.hasKey ? 'RUN FOR THE DOOR' : 'PULL A PLUG TO HIDE',
    '#fcd840',
  );
}
function hush(p) {
  if (!(G.lit > 0)) {
    pop(p.x, p.y - 30, 'ALREADY DARK', '#58a8ff');
    return;
  }
  p.out = 1;
  G.lit = 0;
  G.dark = DARKT;
  add(100);
  burst(p.x, p.y - 8, ['#fcd840', '#fcfcfc'], 14, 1.8);
  Snd.sfx('dark');
  pop(f.x, f.y - 26, 'DARK AGAIN. SAFE', '#58a8ff');
}

function stepPile(free) {
  if (G.pile > 0) G.pile--;
  else if (!f.full) f.full = { c: pick(BAUBLE) };
  if (!free || !hit.tongue || !f.full) return;
  const b = roll(f.x + f.dir * 9, f.y, f.dir * 1.5);
  Object.assign(b, { mine: 1, c: f.full.c, hop: 0, v: f.dir * 1.5 });
  if (f.lad) Object.assign(b, { x: f.lad.x, air: 1, vy: 0.4, drop: f.lad.bot, last: undefined });
  else if (!f.ground) Object.assign(b, { air: 1, last: undefined });
  f.full = false;
  G.pile = PILE;
  G.spat++;
  Snd.sfx('throw');
}
function raider() {
  const w = warden,
    v = 0.95 * G.mult;
  w.t++;
  if (w.dead) {
    w.vy += 0.15;
    w.y += w.vy;
    w.x -= 0.6;
    return;
  }
  if (w.hurt > 0) {
    if (!w.to) w.to = [clamp(w.x, 44, 180), FY[Math.max(0, FY.findIndex(y => y <= w.from[1] + 2) - 2)]];
    const k = clamp(1 - --w.hurt / 60, 0, 1);
    w.x = w.from[0] + (w.to[0] - w.from[0]) * k;
    w.y = w.from[1] + (w.to[1] - w.from[1]) * k - Math.sin(k * Math.PI) * 14;
    if (!w.hurt) {
      [w.x, w.y] = w.to;
      w.to = w.goal = null;
      w.up = 0;
    }
    return;
  }
  if (w.hop > 0) w.hop--;
  if (w.up) {
    w.y -= v * 0.85;
    if (w.y <= w.up) {
      w.y = w.up;
      w.up = 0;
      w.goal = null;
    }
  } else {
    const fl = FY.indexOf(w.y);
    if (!w.goal)
      w.goal = fl >= 5 ? { x: st.exit[1] } : { x: pick(st.lad.filter(l => l[0] === fl))[1], up: FY[fl + 1] };
    w.dir = w.goal.x > w.x ? 1 : -1;
    if (Math.abs(w.goal.x - w.x) <= v) {
      w.x = w.goal.x;
      if (w.goal.up !== undefined) w.up = w.goal.up;
      else {
        ouch('WARDEN HONK', 'SLEIGH TAKEN BACK BY');
        return;
      }
    } else w.x += w.dir * v;
    const b = balls.find(
      b =>
        !b.dead &&
        !b.seen &&
        !b.air &&
        Math.abs(b.y - w.y) < 6 &&
        Math.abs(b.x - w.x) < 26 &&
        (w.x - b.x) * b.v > 0,
    );
    if (b) {
      b.seen = 1;
      if (Math.random() < w.hits * 0.16) w.hop = 30;
    }
  }
  for (const b of balls)
    if (!b.dead && !(w.hop > 0) && Math.abs(b.x - w.x) < 12 && b.y > w.y - 32 && b.y - 9 < w.y) {
      b.dead = 1;
      hitWarden();
      return;
    }
  if (touching(w, 7, 29)) die('WARDEN HONK');
}

function swapStatus() {
  const how = (a, b) => (keysUsed ? a : b),
    late = G.time / G.total;
  if (swap('hunt'))
    return G.hasKey
      ? { s: 'NOW GET TO THE DOOR', c: '#1b7a34', left: 1 }
      : { s: G.need - G.keys + ' LEFT TO CATCH', c: '#a83018', left: late };
  if (swap('food') && !G.hasKey) {
    if (!f.full || f.full.c) return { s: 'GRAB A FRUITCAKE', c: '#8c5028', left: 1 };
    const n = lineUp(),
      q = enough();
    return n >= q
      ? { s: n + ' IN LINE. ' + how('PRESS X TO THROW', 'TAP THROW'), c: '#1b7a34', left: 1 }
      : { s: 'IN LINE: ' + n + ' OF ' + q, c: '#8c5028', left: 1 };
  }
  if (swap('dark')) {
    if (f.ground && plugs.some(p => !p.out && G.lit > 0 && p.y === f.y && Math.abs(p.x - f.x) < 34))
      return { s: 'LICK THE PLUG TO HIDE', c: '#24508c', left: 1 };
    return G.hasKey
      ? { s: 'RUN FOR THE DOOR', c: '#a83018', left: 1 }
      : G.lit > 0
        ? { s: 'THEY SEE YOU! FIND A PLUG', c: '#a83018', left: G.lit / G.lamp }
        : { s: 'DARK. NOBODY SEES YOU', c: '#24508c', left: 1 };
  }
  if (swap('boss') && !warden.dead)
    return warden.y <= FY[4] && !(warden.hurt > 0)
      ? { s: 'HE IS NEARLY AT THE SLEIGH', c: '#a83018', left: 1 }
      : {
          s: how('PRESS X TO ROLL ONE', 'TAP THROW TO ROLL ONE'),
          c: '#8c5028',
          left: 1 - G.pile / PILE || 0.01,
        };
  return null;
}

const mirror = s => ({
  ...s,
  back: 1,
  segs: s.segs.map(([k, a, b]) => [k, W - b, W - a]),
  lad: s.lad.map(([k, x]) => [k, W - x]),
  bells: s.bells.map(([k, x]) => [k, W - x]),
  gates: s.gates.map(([k, x, d]) => [k, W - x, -d]),
  gifts: s.gifts.map(([k, x]) => [k, W - x]),
  plugs: s.plugs && s.plugs.map(([k, x]) => [k, W - x]),
  exit: [s.exit[0], W - s.exit[1]],
  movers: s.movers && s.movers.map(([k, a, b, w, v]) => [k, W - b, W - a, w, v]),
  conv: s.conv && Object.fromEntries(Object.entries(s.conv).map(([k, v]) => [k, -v])),
  warden: s.warden && s.warden.map(([k, x, d]) => [k, W - x, -d]),
});
function tower(job, on, r, more = {}) {
  const n = on[(r - 1) % on.length],
    base = STAGES[n],
    s = {
      ...base,
      plugs: 0,
      potters: 0,
      pockets: 0,
      warden: 0,
      hits: 0,
      ...STAGES[job].bad,
      art: base.art,
      segs: base.segs,
      lad: base.lad,
      bells: base.bells,
      exit: base.exit,
      conv: base.conv,
      movers: base.movers,
      vials: STAGES[job].bad.vials || STAGES[job].vials,
      geese: STAGES[job].bad.geese || STAGES[job].geese,
      ...more,
    };
  G.stage = n;
  const t = Math.floor((r - 1) / on.length) % 2 ? mirror(s) : s;
  t.plat = platforms(t, t.art);
  return t;
}
REC[4] = 'hunt';
GAMES.hunt = {
  name: 'MONSTER HUNT',
  says: 'YOU ARE BIG. THEY RUN',
  bad: 1,
  tip: ['YOU ARE BIG. THEY RUN.', 'CATCH THEM ALL BEFORE', 'MIDNIGHT.'],
  cast: ['jacked', 'cook1'],
  make: r => {
    const n = Math.min(16, 7 + r);
    return tower(0, [0, 1, 3, 4], r, { need: [n, n] });
  },
  pic(y, run) {
    put('jacked', 72, y);
    put('nog' + run, 112, y);
    put('cook' + run, 138, y);
    put('pip' + run, 162, y);
  },
};

REC[5] = 'food';
GAMES.food = {
  name: 'FOOD FIGHT',
  says: 'LINE THEM UP. THROW',
  bad: 1,
  tip: ['HOLD A FRUITCAKE AND THEY', 'FOLLOW YOU. LINE THEM UP', 'AND THROW IT.'],
  cast: ['cake', 'snow1'],
  make: r =>
    tower(1, [1, 0], r, {
      conv: { 1: 0.5, 3: -0.5 },
      grow: r > 2 ? 'HIT 3, THEN 4, THEN 5' : 'HIT 2, THEN 3, THEN 4',
    }),
  pic(y, run) {
    put('frog', 56, y);
    cx.drawImage(SPR.cake, 62, y - 13);
    ['pip', 'snow', 'cook', 'pip'].forEach((k, i) => put(k + run, 92 + i * 22, y, true));
  },
};

REC[6] = 'dark';
GAMES.dark = {
  name: 'LIGHTS OUT',
  says: 'THE DARK IS YOURS',
  bad: 1,
  tip: ['YOU ARE SAFE IN THE DARK.', 'STEAL A KEY: LIGHTS ON.', 'PULL A PLUG: DARK AGAIN.'],
  cast: ['frog', 'goose1'],
  make: r =>
    tower(3, [3, 0, 1], r, {
      pockets: 1,
      plugs: STAGES[3].plugs,
      keyFloors: STAGES[3].keyFloors,
      conv: 0,
      naughty: [
        ['pip', 'snow', 'nog'],
        ['pip', 'nog', 'nog'],
        ['snow', 'nog', 'card'],
      ][Math.min(2, Math.floor((r - 1) / 2))],
    }),
  pic(y, run, bob) {
    put('frog', 70, y);
    drawPlug({ x: 104, y });
    put('goose' + run, 146, y);
    cx.drawImage(keyRim, 140, y - 36 + bob);
  },
};

REC[7] = 'guard';
GAMES.guard = {
  name: 'GUARD DUTY',
  says: 'KEEP THE SLEIGH',
  bad: 1,
  tip: ['THE WARDEN WANTS HIS', 'SLEIGH BACK. ROLL YOUR', 'ORNAMENTS AT HIM.'],
  cast: ['warden', 'sleigh'],
  make: r => {
    const n = Math.min(9, 4 + r);
    return tower(4, [4], r, { warden: STAGES[4].bad.warden, bells: [], hits: [n, n] });
  },
  pic(y) {
    put('frog', 60, y);
    bauble(104 + (G.t % 30), y - 5, '#44c23c', 5, G.t * 0.1);
    put('warden', 160, y, true);
  },
};
