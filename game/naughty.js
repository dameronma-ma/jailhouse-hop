// The same levels with the jobs swapped, so that Croak is the one causing trouble. Six of the Rec Room games
// are these, and so is every night after the first.
// Nothing extra is ever thrown at him here. stages.js names the swap for each level, and the rest of the game
// asks swap('hunt') and so on.
// Everything a swap does is below, in level order.
const PILE = 64,
  LAMPS = [900, 1300];

// ---------- hunt: he is big the whole time, and they run ----------
// They run from him along the floor, and up or down a ladder if they reach one. In a corner they are caught.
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

// ---------- food: hold a fruitcake and the small ones follow it ----------
const enough = () => Math.min(5, 2 + G.keys + (G.game && G.round > 2 ? 1 : 0));
// Knock enough of them down with one throw and you get a key.
function mess(d, c) {
  if (c.paid || G.hasKey || c.hits < enough()) return;
  c.paid = 1;
  progress(d.x, d.y - 56);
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
// How many a throw would hit right now.
const lineUp = () =>
  ducks.filter(d => !d.dead && !d.caught && !d.born && Math.abs(d.y - f.y) < 3 && (d.x - f.x) * f.dir > 0)
    .length;

// ---------- dark: the lights are off, so nobody sees him. Every key he steals turns them on ----------
function nightWatch() {
  if (G.lit > 0 && --G.lit === 0) {
    Snd.sfx('dark');
    pop(f.x, f.y - 26, 'DARK AGAIN. SAFE', '#58a8ff');
  }
  G.dark = G.lit > 0 ? 0 : DARKT;
}
function wake() {
  G.lit = G.hasKey ? 1e9 : (LAMPS[G.keys - 1] || 660) * (1 + Math.min(0.5, extra()));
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

// ---------- boss: he has the high ground and the ornaments, and the warden has to climb ----------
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
  // a hit sends him tumbling two floors down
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
    // the more often he is hit, the more often he sees one coming and jumps over it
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

// ---------- snow: he is the snowball. Ducks make it bigger, and it is always melting ----------
const MELT = 60 * 12;
function melt() {
  const r = ride;
  r.big -= ((1 + G.heat * 0.05 + extra() * 0.7) * (0.4 + 0.6 * pushy())) / MELT;
  if (r.big <= 0) {
    r.big = 0;
    ouch('YOU MELTED AWAY', 'NOT ENOUGH DUCKS.');
    return true;
  }
  return false;
}
const grow = d => {
  ride.big = Math.min(1, ride.big + (d.k === 'goose' ? 0.4 : 0.26));
};

// ---------- coal: he makes the deliveries tonight ----------
// Coal keeps the speed of the sleigh, so against the roofs it falls forward. The dots show that path.
const FALL = 4,
  ROUND = 'CdCmcCgCdcCpCF';
const landing = (c, y) => ride.x + ride.s.x + ((ROOF - c.h - y) / FALL) * ride.v,
  target = () =>
    ride.chims.find(
      c => !c.fed && c.x > ride.x && ride.s.y < ROOF - c.h - 4 && Math.abs(landing(c, ride.s.y) - c.x) < 12,
    );
function deliver() {
  const r = ride,
    s = r.s;
  if (r.wait > 0) r.wait--;
  if (hit.tongue && !(r.wait > 0) && !r.won) {
    r.lumps.push({ x: r.x + s.x, y: s.y, v: r.v, t: 0 });
    r.wait = 20;
    Snd.sfx('throw');
  }
  for (const o of r.lumps) {
    o.t++;
    o.x += o.v;
    o.y += FALL;
    const [px] = onScreen(o.x, 0);
    for (const d of r.ducks)
      if (!d.dead && Math.abs(d.x - o.x) < 12 && o.y > d.y - 24 && o.y < d.y + 4) flatten(d, 1);
    const c = r.chims.find(c => Math.abs(c.x - o.x) < 13 && o.y >= ROOF - c.h - 4);
    if (c) {
      o.dead = 1;
      const top = ROOF - c.h;
      if (o.y > top + 10 || c.fed) {
        burst(px, o.y - 4, ['#44447a', '#7c829c'], 7, 1.2);
        Snd.sfx('bonk');
        if (c.fed) pop(px, top - 12, 'ALREADY FULL', '#c6cbdc');
        continue;
      }
      c.fed = 1;
      r.fed++;
      const left = st.hits[1] - r.fed;
      add(400);
      G.shake = 4;
      Snd.sfx('gift');
      Snd.sfx('quack');
      burst(px, top - 6, ['#44447a', '#0b0a14', '#c6cbdc'], 14, 1.8);
      flung.push({ k: 'pip', x: px, y: top - 6, vx: R(-1, 1), vy: -3.8, t: 0 });
      pop(px, top - 26, left > 0 ? left + ' TO GO' : 'THE LAST ONE!', '#fcd840');
      if (left <= 0) {
        r.won = 1;
        say('ALL DELIVERED', 'NEXT STOP, HOME', '#54e868');
      }
    } else if (o.y > ROOF) {
      o.dead = 1;
      burst(px, ROOF - 2, ['#44447a', '#fcfcfc'], 7, 1.2);
      Snd.sfx('pop');
    }
  }
  r.lumps = r.lumps.filter(o => !o.dead);
  if (r.x > r.len - 500) stretch(r, ROUND);
  if (r.won) {
    r.safe = 9;
    if (++r.won > 100) finishRide();
  }
}

// ---------- what the bottom line says ----------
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
