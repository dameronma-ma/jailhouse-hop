const roundSpeed = () => Math.min(1.9, toughSpeed() * (0.9 + G.round * 0.07));
const HEARTS = 5,
  SWING = 17,
  FLOORTOP = 172,
  FLOORDEPTH = 88;

function feathers(x, y, n, c = '#fcfcfc') {
  for (let i = 0; i < n; i++)
    bits.push({
      x: x + R(-8, 8),
      y: y + R(-8, 8),
      vx: R(-1.1, 1.1),
      vy: R(-1.2, 0.1),
      c: Math.random() < 0.3 ? '#c6cbdc' : c,
      t: Math.round(R(40, 90)),
      float: 1,
      fe: R(0, 6),
    });
}
function drift() {
  for (const b of bits)
    if (b.fe !== undefined) {
      b.vx = b.vx * 0.95 + Math.sin(G.t * 0.08 + b.fe) * 0.05;
      b.vy = Math.min(0.5, b.vy + 0.03);
    }
}
function swinging(m, free) {
  if (hit.tongue) m.buf = 11;
  else if (m.buf > 0) m.buf--;
  if (m.sw > 0) {
    m.sw++;
    if (m.sw > SWING && !(m.air && m.h > 0)) {
      m.sw = 0;
      m.rest = 14;
    }
  } else if (m.rest > 0 && --m.rest === 0) m.chain = 0;
  if (free && m.buf > 0 && (!m.sw || (m.sw > 11 && !m.air))) {
    m.buf = 0;
    m.chain = m.sw || m.rest ? (m.chain + 1) % 3 : 0;
    m.sw = 1;
    m.air = m.h > 0;
    m.rest = 0;
    m.got = [];
    Snd.sfx('swish');
    return true;
  }
  return false;
}
const swingLands = m => m.sw > 3 && (m.air ? m.h > 0 || m.sw < 9 : m.sw < 9);
function hop(m, free, v, g) {
  if (hit.jump) m.jb = 7;
  else if (m.jb > 0) m.jb--;
  if (free && m.jb > 0 && m.h <= 0) {
    m.vh = v;
    m.h = 0.1;
    m.jb = 0;
    if (m.sw) m.sw = 0;
    Snd.sfx('jump');
  }
  if (m.h > 0) {
    m.h += m.vh;
    m.vh -= g;
    if (m.h <= 0) {
      m.h = m.vh = 0;
      if (m.air) {
        m.sw = 0;
        m.rest = 10;
        m.air = false;
      }
    }
  }
}
function combo(x, y) {
  const b = bw;
  b.combo++;
  b.comboT = 110;
  if (b.combo > (b.top || 0)) b.top = b.combo;
  if (b.combo > 2 && b.combo % 5 === 0) {
    add(b.combo * 20);
    pop(x, y, b.combo + ' HITS!', '#ff88e4');
    Snd.sfx('gift');
  }
}

const FOES = {
  pip: { hp: 2, v: 0.8, wind: 40, reach: 28 },
  snow: { hp: 2, v: 0.6, wind: 44, far: 1 },
  cook: { hp: 2, v: 1, runs: 1 },
  nog: { hp: 3, v: 0.72, wind: 36, reach: 34 },
  book: { hp: 3, v: 1, wind: 30, reach: 30 },
  card: { hp: 3, v: 0.65, wind: 42, far: 1 },
  goose: { hp: 4, v: 0.7, wind: 36, reach: 32 },
  bill: { hp: 8, v: 0.55, wind: 52, reach: 110 },
};
const CREW = [
  ['pip', 'pip', 'snow'],
  ['pip', 'snow', 'nog'],
  ['nog', 'card', 'pip', 'book'],
  ['nog', 'goose', 'snow', 'book'],
  ['goose', 'bill', 'card', 'nog', 'book'],
];
const STREETS = [
    ['CELL BLOCK', 'deck'],
    ['MESS HALL', 'wish'],
    ['THE YARD', 'rest'],
    ['THE TOWN', 'jingle'],
  ],
  theme = () => (G.round - 1) % 4;
const FIGHTGAP = 170;
function layStreet() {
  const r = G.round,
    q = rnd(r * 131 + 7),
    crew = CREW[Math.min(4, r - 1)],
    waves = [2, 3, 3, 4].map((n, i) => {
      const list = [];
      for (let k = 0; k < n + (r > 1 ? 1 : 0) + (r > 4 ? 1 : 0); k++) {
        let w;
        do w = crew[Math.floor(q() * crew.length)];
        while (
          (w === 'bill' && list.includes('bill')) ||
          (FOES[w].far && list.filter(o => FOES[o].far).length > 1)
        );
        list.push(w);
      }
      if (i % 2) list[list.length - 1] = 'cook';
      return list;
    });
  bw = {
    cam: 0,
    me: { x: 40, z: 50, h: 0, vh: 0, dir: 1, chain: 0, sw: 0 },
    hearts: HEARTS,
    foes: [],
    shots: [],
    drops: [],
    thrown: [],
    down: [],
    waves,
    at: 0,
    locked: false,
    combo: 0,
    comboT: 0,
    sec: 0,
    len: FIGHTGAP * waves.length + W + 40,
  };
  spawnFrog(0);
  f.inv = 90;
  bw.drops.push(
    { k: 'cake', x: FIGHTGAP + 150, z: 40 },
    { k: ['hgh', 'mistle', 'tinsel'][(r - 1) % 3], bottle: 1, x: FIGHTGAP * 3 + 40, z: 46 },
  );
  if (r > 1) bw.drops.push({ k: 'cake', x: FIGHTGAP * 3 + 160, z: 60 });
  seat();
}
function seat() {
  const b = bw;
  f.x = b.me.x - b.cam;
  f.y = FLOORTOP + b.me.z - b.me.h;
  f.dir = b.me.dir;
}
const spotOn = o => [o.x - bw.cam, FLOORTOP + o.z - (o.h || 0)],
  bigness = k => SPR[k + '1'].height * 2;
function sendIn(k, i) {
  const b = bw,
    s = i % 2 || b.cam < 30 ? 1 : -1,
    d = {
      k,
      x: b.cam + (s > 0 ? W + 24 + i * 9 : -24 - i * 9),
      z: 14 + ((i * 31 + 17) % (FLOORDEPTH - 22)),
      h: 0,
      dir: -s,
      side: s,
      hp: FOES[k].hp,
      t: i * 9,
      cool: 40 + i * 34,
      lane: 20 + ((i * 27) % 60),
    };
  b.foes.push(d);
  return d;
}
function streetHurt(why, dir) {
  const b = bw,
    m = b.me;
  if (safe() || m.stun > 0) return false;
  b.hearts--;
  b.combo = 0;
  m.stun = 20;
  m.push = dir * 2.4;
  m.sw = 0;
  if (m.tongue) Object.assign(m.tongue.d, { held: 0, h: 0 });
  m.tongue = null;
  f.inv = 80;
  G.shake = 6;
  feathers(f.x, f.y - 18, 12);
  Snd.sfx('whump');
  Snd.sfx('bonk');
  if (b.hearts <= 0) {
    ouch(why, 'KNOCKED OUT BY');
    return true;
  }
  pop(f.x, f.y - 42, b.hearts + (b.hearts > 1 ? ' HEARTS LEFT' : ' HEART LEFT'), '#ff4458');
  return true;
}
function whack(d, n, dir, big, air) {
  const [x, y] = spotOn(d),
    top = y - bigness(d.k);
  if (
    d.k === 'goose' &&
    !air &&
    !big &&
    !(d.dizzy > 0) &&
    !(d.wind > 0) &&
    !(d.stun > 0) &&
    f.pow !== 'mistle' &&
    d.dir === -dir
  ) {
    d.guard = 16;
    Snd.sfx('tick');
    Snd.sfx('honk');
    pop(x, top - 8, 'BLOCKED!', '#8cb4ff');
    teach('shield');
    return;
  }
  d.hp -= n;
  d.wind = d.strike = d.charge = 0;
  d.flash = 5;
  combo(x, top - 18);
  add(10);
  feathers(x, y - 20, big ? 9 : 4);
  Snd.sfx('whump');
  G.freeze = calm ? 0 : big ? 4 : 2;
  if (d.hp <= 0 || big) {
    Object.assign(d, { fly: 1, vx: dir * (d.k === 'bill' ? 1.5 : 2.6), vh: 3.2, dizzy: 0, turn: 0 });
    G.shake = 4;
    Snd.sfx(d.k === 'goose' ? 'honk' : 'quack');
  } else if (air || d.hp <= 1) {
    d.dizzy = 190;
    d.turn = 0;
    Snd.sfx('bonk');
    pop(x, top - 8, 'DIZZY!', '#fcd840');
    teach('dizzy');
  } else if (d.k !== 'bill') {
    d.stun = 20;
    d.x += dir * 4;
  }
}
function out(d) {
  const b = bw,
    D = DUCKS[d.k],
    [x, y] = spotOn(d),
    x2 = 1 + Math.min(3, Math.floor(b.combo / 6));
  d.dead = 1;
  G.eaten++;
  let p = D.pts * x2;
  if (d.loot) {
    p += d.loot * 2;
    pop(x, y - 44, 'PAID BACK!', '#54e868');
  }
  add(p);
  pop(x, y - 26, p + (x2 > 1 ? ' X' + x2 : ''), x2 > 1 ? '#fcd840' : '#fcfcfc');
  feathers(x, y - 10, 18);
  Snd.sfx('pop');
  tick(D.name + ': ' + D.crime);
  spill(d);
}
function spill(d) {
  const b = bw;
  if (d.k === 'cook') b.drops.push({ k: 'cocoa', x: clamp(d.x, b.cam + 20, b.cam + W - 20), z: d.z });
}
function lickable() {
  const m = bw.me,
    far = f.pow === 'tinsel';
  return bw.foes
    .filter(
      d =>
        !d.dead &&
        !d.fly &&
        (d.dizzy > 0 || far) &&
        (d.x - m.x) * m.dir > 0 &&
        Math.abs(d.x - m.x) < (far ? 200 : 74) &&
        Math.abs(d.z - m.z) < 20,
    )
    .sort((a, c) => Math.abs(a.x - m.x) - Math.abs(c.x - m.x))[0];
}
function stepStreet() {
  const b = bw,
    m = b.me;
  b.sec++;
  if (f.inv > 0) f.inv--;
  if (b.comboT > 0 && --b.comboT === 0) b.combo = 0;
  if (f.powT > 0 && --f.powT === 0) {
    f.pow = null;
    f.inv = 50;
    Snd.sfx('bonk');
    pop(f.x, f.y - 44, 'BACK TO NORMAL', '#c6cbdc');
  }
  if (m.stun > 0) {
    m.stun--;
    m.x += m.push;
    m.push *= 0.88;
  }
  const free = !(m.stun > 0),
    lr = free ? (key.right ? 1 : 0) - (key.left ? 1 : 0) : 0,
    ud = free ? (key.down ? 1 : 0) - (key.up ? 1 : 0) : 0,
    busy = m.sw && !m.air;
  if (lr && !busy && !m.tongue) m.dir = lr;
  const v = m.tongue ? 0 : busy ? 0.35 : lr && ud ? 1.15 : 1.5;
  m.x += lr * v;
  m.z = clamp(m.z + ud * v * 0.72, 4, FLOORDEPTH);
  if ((lr || ud) && !busy) m.walk = (m.walk || 0) + 1;
  else m.walk = 0;
  hop(m, free && !m.tongue, 4.1, 0.22);
  if (hit.tongue && free && !m.sw && !m.tongue && f.full) {
    const o = f.full;
    b.thrown.push({ ...o, x: m.x + m.dir * 14, z: m.z, h: 16 + m.h, v: m.dir * 4.6, t: 0, hits: 0 });
    f.full = false;
    G.spat++;
    Snd.sfx('throw');
    hit.tongue = 0;
  } else if (
    (hit.tongue || m.buf > 0) &&
    free &&
    (!m.sw || (m.sw > 9 && !m.air)) &&
    !m.tongue &&
    !f.full &&
    f.pow !== 'hgh'
  ) {
    const d = lickable();
    if (d) {
      m.sw = m.buf = 0;
      m.tongue = { d, len: 4, out: true };
      d.held = 1;
      d.turn = d.wind = d.strike = d.charge = 0;
      hit.tongue = 0;
      Snd.sfx('lick');
    }
  }
  if (m.tongue) {
    const T = m.tongue,
      d = T.d,
      gap = Math.abs(d.x - m.x) - 16;
    T.len += T.out ? 11 : -11;
    if (T.out && T.len >= gap) {
      T.out = false;
      T.len = gap;
      Snd.sfx('quack');
    }
    if (!T.out) {
      d.x = m.x + m.dir * (16 + Math.max(0, T.len));
      d.z += (m.z - d.z) * 0.4;
      d.h = 10;
    }
    if (T.len <= 0) {
      m.tongue = null;
      d.dead = 1;
      f.full = { duck: d.k, loot: d.loot };
      spill(d);
      Snd.sfx('gulp');
      add(50);
    }
  } else swinging(m, free);
  if (swingLands(m)) {
    for (const d of b.foes) {
      const dx = (d.x - m.x) * m.dir;
      if (
        !d.dead &&
        !d.fly &&
        !(d.lie > 0) &&
        !d.held &&
        !m.got.includes(d) &&
        dx > -8 &&
        dx < 42 &&
        Math.abs(d.z - m.z) < 17 &&
        m.h < 52
      ) {
        m.got.push(d);
        if (f.pow === 'hgh') whack(d, 9, m.dir, true);
        else whack(d, m.chain === 2 && !m.air ? 2 : 1, m.dir, m.chain === 2 && !m.air, m.air);
      }
    }
    for (const s of b.shots)
      if (!s.mine && (s.x - m.x) * m.dir > -6 && (s.x - m.x) * m.dir < 40 && Math.abs(s.z - m.z) < 16) {
        s.mine = 1;
        s.vx = m.dir * 4;
        add(50);
        pop(...spotOn({ ...s, h: 34 }), 'BATTED BACK!', '#54e868');
        Snd.sfx('whump');
      }
  }
  if (f.pow === 'hgh')
    for (const d of b.foes)
      if (!d.dead && !d.fly && Math.abs(d.x - m.x) < 26 && Math.abs(d.z - m.z) < 18)
        whack(d, 9, Math.sign(d.x - m.x) || 1, true);
  for (const o of b.drops)
    if (!o.dead && Math.abs(o.x - m.x) < 18 && Math.abs(o.z - m.z) < 14 && m.h < 20) take(o);
  for (const o of b.thrown) {
    o.t++;
    o.x += o.v;
    if (o.x < b.cam - 20 || o.x > b.cam + W + 20) {
      o.dead = 1;
      if (o.duck) {
        const p = DUCKS[o.duck].pts + (o.loot || 0) * 2;
        add(p);
        G.eaten++;
      }
    }
    for (const d of b.foes)
      if (!d.dead && !d.fly && !d.held && Math.abs(d.x - o.x) < 20 && Math.abs(d.z - o.z) < 19) {
        o.hits++;
        whack(d, 5, Math.sign(o.v), true);
        const [x, y] = spotOn(d);
        add(200 * o.hits);
        pop(x, y - 58, 200 * o.hits + (o.hits > 1 ? ' X' + o.hits : ''), '#ff88e4');
        if (o.hits === 3) {
          add(1000);
          say('STRIKE!', '1000 BONUS', '#ff88e4');
        }
      }
  }
  for (const s of b.shots) {
    s.t++;
    s.x += s.vx;
    if (s.x < b.cam - 12 || s.x > b.cam + W + 12) s.dead = 1;
    if (s.mine) {
      for (const d of b.foes)
        if (!d.dead && !d.fly && Math.abs(d.x - s.x) < 14 && Math.abs(d.z - s.z) < 16) {
          s.dead = 1;
          whack(d, 2, Math.sign(s.vx), true);
          break;
        }
    } else if (!s.dead && Math.abs(s.x - m.x) < 11 && Math.abs(s.z - m.z) < 11 && m.h < 22) {
      if (streetHurt(s.card ? 'CARD SHARK' : 'SNOWBILL', Math.sign(s.vx))) s.dead = 1;
      if (G.state !== 'play') return;
    }
  }
  b.foes.forEach((d, i) => {
    if (G.state === 'play') stepFoe(d, i);
  });
  if (G.state !== 'play') return;
  for (const k of ['foes', 'shots', 'drops', 'thrown']) b[k] = b[k].filter(o => !o.dead);
  const x0 = b.cam;
  if (!b.locked && b.at < b.waves.length && m.x > FIGHTGAP * b.at + 96) {
    b.locked = true;
    b.edge = FIGHTGAP * b.at + 24;
    b.queue = b.waves[b.at].slice();
    b.n = 0;
  }
  if (b.locked) {
    const most = G.round > 2 ? 4 : 3;
    while (b.queue.length && b.foes.length < most) sendIn(b.queue.shift(), b.n++);
    if (!b.queue.length && !b.foes.length) {
      b.locked = false;
      b.at++;
      b.go = 200;
      Snd.sfx('key');
      if (b.at < b.waves.length) hotter(b.at === 1 ? 'EVERY FIGHT SPEEDS THEM UP' : '');
    }
  }
  const goal = b.locked ? b.edge : clamp(m.x - 92, b.cam, b.len - W);
  b.cam += clamp(goal - b.cam, 0, 2.6);
  m.x = clamp(m.x, b.cam + 14, b.cam + W - 14);
  if (b.go > 0) b.go--;
  for (const list of [bits, pops]) for (const o of list) o.x -= b.cam - x0;
  seat();
  drift();
  stepBits();
  if (b.at >= b.waves.length && m.x > b.len - 46)
    sceneDone(Math.max(500, Math.round(120 - b.sec / 60) * 20 + 500) + b.hearts * 100);
}
function take(o) {
  const b = bw,
    [x, y] = spotOn(o);
  if (o.k === 'cocoa') {
    if (b.hearts >= HEARTS) {
      o.dead = 1;
      add(500);
      pop(x, y - 30, '500', '#fcd840');
      Snd.sfx('gift');
      return;
    }
    o.dead = 1;
    b.hearts = Math.min(HEARTS, b.hearts + 2);
    Snd.sfx('life');
    pop(x, y - 30, 'COCOA! 2 HEARTS', '#ff88e4');
    burst(x, y - 10, ['#ff88e4', '#fcfcfc'], 12, 1.8);
    teach('cocoa');
    return;
  }
  if (o.bottle) {
    o.dead = 1;
    power(o.k);
    return;
  }
  if (f.full || f.pow === 'hgh') return;
  o.dead = 1;
  f.full = true;
  Snd.sfx('gulp');
  add(50);
  teach('cake');
}
function stepFoe(d, i) {
  const b = bw,
    m = b.me,
    F = FOES[d.k],
    s = roundSpeed() * (1 + G.heat * 0.05),
    lo = b.cam + 16,
    hi = b.cam + W - 16;
  d.t++;
  if (d.flash > 0) d.flash--;
  if (d.guard > 0) d.guard--;
  if (d.held || d.dead) return;
  if (d.fly) {
    d.x = clamp(d.x + d.vx, lo - 8, hi + 8);
    d.h += d.vh;
    d.vh -= 0.2;
    if (d.h <= 0) {
      d.h = 0;
      d.fly = 0;
      if (d.hp <= 0) return out(d);
      d.lie = 36;
      feathers(...spotOn(d), 5);
      Snd.sfx('bonk');
    }
    return;
  }
  if (d.lie > 0) {
    if (--d.lie === 0) {
      d.cool = 50;
      if (d.hp <= 1) {
        d.dizzy = 150;
        teach('dizzy');
      }
    }
    return;
  }
  if (d.dizzy > 0) {
    d.dizzy--;
    return;
  }
  if (d.stun > 0) {
    d.stun--;
    return;
  }
  if (f.pow === 'mistle') return;
  const dx = m.x - d.x,
    ad = Math.abs(dx),
    dz = m.z - d.z,
    go1 = (tx, tz, v) => {
      const ax = clamp(tx, lo, hi) - d.x,
        az = clamp(tz, 6, FLOORDEPTH) - d.z,
        n = Math.hypot(ax, az);
      d.moving = n > 2;
      if (n > 2) {
        d.x += (ax / n) * Math.min(n, v);
        d.z += (az / n) * Math.min(n, v) * 0.8;
      }
      return n;
    };
  if (f.pow === 'hgh') {
    d.dir = dx > 0 ? -1 : 1;
    go1(d.x + d.dir * 60, d.lane, F.v * 1.5);
    return;
  }
  if (d.charge > 0) {
    d.charge--;
    d.moving = 1;
    d.x += d.dir * 2.1 * s;
    if (ad < 24 && Math.abs(dz) < 15 && m.h < 34) {
      if (streetHurt(DUCKS[d.k].name, d.dir) && G.state !== 'play') return;
    }
    if (!d.charge || d.x < lo || d.x > hi) {
      d.x = clamp(d.x, lo, hi);
      d.charge = 0;
      d.dizzy = 80;
      d.cool = 90;
      d.turn = 0;
    }
    return;
  }
  if (d.strike > 0) {
    d.strike--;
    if (
      d.strike > 3 &&
      d.strike < 9 &&
      dx * d.dir > -8 &&
      dx * d.dir < F.reach + 8 &&
      Math.abs(dz) < 14 &&
      m.h < 26
    ) {
      if (d.k === 'book') robbed(d);
      else if (streetHurt(DUCKS[d.k].name, d.dir) && G.state !== 'play') return;
    }
    if (!d.strike) {
      d.cool = R(50, 100) / s;
      d.turn = 0;
    }
    return;
  }
  if (d.wind > 0) {
    d.moving = 0;
    if (--d.wind) return;
    if (F.far) {
      b.shots.push({
        x: d.x + d.dir * 16,
        z: d.z,
        h: 18,
        vx: d.dir * (d.k === 'card' ? 2.7 : 2.1) * s,
        card: d.k === 'card',
        t: 0,
      });
      Snd.sfx('throw');
      d.cool = R(90, 150) / s;
      d.turn = 0;
    } else if (d.k === 'bill') {
      d.charge = 60;
      Snd.sfx('honk');
    } else {
      d.strike = 12;
      Snd.sfx('swish');
    }
    return;
  }
  if (d.cool > 0) d.cool--;
  if (f.inv > 40 && !m.stun) d.cool = Math.max(d.cool, 20);
  if (F.runs || d.loot) {
    d.dir = dx > 0 ? -1 : 1;
    if (ad < 78) {
      const wall = d.dir > 0 ? hi - d.x < 8 : d.x - lo < 8;
      go1(wall ? d.x : d.x + d.dir * 40, d.z + (wall ? (dz > 0 ? -30 : 30) : 0), F.v * s);
      if (wall && (d.z < 10 || d.z > FLOORDEPTH - 6)) d.moving = 0;
    } else {
      if (d.t % 90 === 0) d.lane = R(12, FLOORDEPTH - 6);
      go1(d.x, d.lane, F.v * 0.6);
    }
    return;
  }
  d.dir = dx > 0 ? 1 : -1;
  const slot = b.foes.filter(o => o.side === d.side && b.foes.indexOf(o) < i).length;
  if (!d.turn && d.cool <= 0 && b.foes.filter(o => o.turn && !(o.dizzy > 0)).length < (G.round > 3 ? 2 : 1)) {
    d.turn = 1;
    d.late = 0;
    d.side = dx > 0 ? -1 : 1;
  }
  if (!d.turn) {
    if (d.t % 100 === 0) d.lane = R(12, FLOORDEPTH - 6);
    go1(m.x + d.side * (62 + slot * 22), d.lane, F.v * s * 0.8);
    return;
  }
  const want = F.far ? 92 : F.reach - 6,
    n = go1(m.x + d.side * want, m.z, F.v * s);
  if (++d.late > 260) {
    d.turn = 0;
    d.cool = 40;
    d.side *= -1;
    return;
  }
  if (
    Math.abs(dz) < 7 &&
    d.x > b.cam + 6 &&
    d.x < b.cam + W - 6 &&
    (F.far ? ad > 44 : ad < F.reach + 4 || n < 3)
  )
    d.wind = Math.round(F.wind / s);
}
function robbed(d) {
  if (safe() || !G.score) return;
  d.loot = Math.min(500, G.score);
  G.score -= d.loot;
  d.strike = 0;
  f.inv = 40;
  Snd.sfx('steal');
  pop(f.x, f.y - 40, '-' + d.loot, '#ff4458');
  tick('THE BOOKIE TOOK YOUR POINTS! GET HIM!');
}
SCENES.street = {
  card: r => ({
    shelf: 'riot',
    name: STREETS[(r - 1) % 4][0],
    sec: 'THE PILLOW RIOT',
    verb: 'Swing',
    tip: [
      (keysUsed ? 'X SWINGS.' : 'TAP SWING.') + ' HIT THEM',
      'UNTIL THEY ARE DIZZY, THEN',
      'LICK ONE UP AND THROW HIM.',
    ],
    grow: r > 1 ? 'FASTER THAN LAST TIME' : 'EVERY FIGHT IS FASTER',
    song: STREETS[(r - 1) % 4][1],
    win: 'STREET CLEARED!',
  }),
  start: layStreet,
  step: stepStreet,
  draw: drawStreet,
  tense: () => bw.hearts < 2,
  spot() {
    const b = bw;
    b.hearts = HEARTS;
    b.shots = [];
    b.thrown = [];
    b.combo = 0;
    Object.assign(b.me, { h: 0, vh: 0, sw: 0, stun: 0, tongue: null, x: b.cam + 60, z: 50 });
    spawnFrog(0);
    f.inv = 150;
    for (const d of b.foes)
      Object.assign(d, {
        x: b.cam + (d.side > 0 ? W - 24 : W - 60),
        side: 1,
        held: 0,
        turn: 0,
        wind: 0,
        strike: 0,
        charge: 0,
        cool: 100,
        h: 0,
        fly: 0,
      });
    seat();
  },
  hud() {
    for (let i = 0; i < HEARTS; i++) {
      cx.globalAlpha = i < bw.hearts ? 1 : 0.22;
      cx.drawImage(SPR.heart, 160 + i * 12, 13, 10, 9);
    }
    cx.globalAlpha = 1;
  },
  verb: () => (f.full ? 'Throw' : f.pow === 'hgh' ? 'Swing' : lickable() ? 'Lick' : 'Swing'),
  status() {
    const b = bw,
      how = (a, c) => (keysUsed ? a : c);
    if (f.pow)
      return {
        s:
          { hgh: 'BIG! RUN INTO THEM', mistle: TIDES.mistle.on, tinsel: 'LONG TONGUE! LICK ANYONE' }[f.pow] ||
          TIDES[f.pow].on,
        c: TIDES[f.pow].bar,
        left: f.powT / POWT,
      };
    if (f.full) return { s: how('PRESS X TO THROW', 'TAP THROW'), c: '#8c5028', left: 1 };
    if (lickable()) return { s: how('DIZZY! PRESS X TO LICK HIM', 'DIZZY! TAP LICK'), c: '#7c5c10', left: 1 };
    if (b.foes.some(d => d.k === 'goose' && !(d.dizzy > 0) && Math.abs(d.x - b.me.x) < 60))
      return { s: 'GUARD: JUMP, THEN SWING', c: '#24508c', left: 1 };
    if (!b.locked && b.go > 0) return { s: 'KEEP GOING RIGHT', c: '#1b7a34', left: 1 };
    return null;
  },
};

const BOSSES = [
  {
    k: 'nog1',
    name: 'EGGNOG EDDIE',
    says: ['"I SEE THREE OF YOU.', 'I WILL HIT THE MIDDLE ONE"'],
    trick: 'mug',
  },
  {
    k: 'card1',
    name: 'CARD SHARK',
    says: ['"PICK A CARD. ACTUALLY,', 'HERE ARE ALL OF THEM."'],
    trick: 'cards',
  },
  {
    k: 'bill1',
    name: 'BIG BILL',
    says: ['"THE GINGERBREAD MAN RAN.', 'HE DID NOT RUN FAR."'],
    trick: 'charge',
  },
  {
    k: 'warden',
    name: 'WARDEN HONK',
    says: ['"I RUN A TIDY JAIL. YOU', 'OWE ME FORTY PILLOWS."'],
    trick: 'bauble',
  },
];
const TRICKS = {
  mug: ['HE SLIDES MUGS AT YOU.', 'JUMP OVER THEM.', 'JUMP THE MUG!'],
  cards: ['HE THROWS CARDS.', 'HOLD DOWN TO BLOCK.', 'HOLD DOWN TO BLOCK!'],
  charge: ['HE CHARGES. JUMP OVER', 'AND HE HITS THE WALL.', 'JUMP OVER HIM!'],
  bauble: ['HE THROWS ORNAMENTS.', 'SWING TO BAT THEM BACK.', 'SWING AT IT!'],
};
const GROUND = 250,
  bossOf = r => BOSSES[(r - 1) % 4],
  tricksOf = r => {
    const own = bossOf(r).trick,
      all = Object.keys(TRICKS),
      n = Math.floor((r - 1) / 4);
    return n
      ? [
          own,
          all[
            (all.indexOf(own) + n) % 4 === all.indexOf(own)
              ? (all.indexOf(own) + 1) % 4
              : (all.indexOf(own) + n) % 4
          ],
        ]
      : [own];
  };
function layDuel() {
  const r = G.round,
    B = bossOf(r),
    hp = Math.min(260, 120 + r * 12);
  bw = {
    duel: 1,
    cam: 0,
    me: { x: 56, h: 0, vh: 0, dir: 1, sw: 0, chain: 0 },
    hp: 100,
    boss: { ...B, x: 168, h: 0, hp, max: hp, dir: -1, does: 'walk', t: 0, rest: 70, tired: 0 },
    tricks: tricksOf(r),
    shots: [],
    intro: 110,
    combo: 0,
    comboT: 0,
    sec: 0,
    clean: true,
    cheer: 0,
  };
  spawnFrog(0);
  f.inv = 0;
  seatDuel();
}
function seatDuel() {
  f.x = bw.me.x;
  f.y = GROUND - bw.me.h;
}
const bossTop = w => GROUND - w.h - SPR[w.k].height * 3;
function duelHurt(n, dir, why, blockable = true) {
  const b = bw,
    m = b.me;
  if (f.inv > 0 || m.stun > 0 || G.state !== 'play') return false;
  if (blockable && m.block && m.h <= 0) {
    m.push = dir * 1.2;
    m.slide = 10;
    Snd.sfx('tick');
    feathers(m.x + m.dir * 24, GROUND - 26, 3);
    pop(m.x, GROUND - 62, 'BLOCKED!', '#8cb4ff');
    return 'block';
  }
  b.hp -= n;
  b.clean = false;
  b.combo = 0;
  m.stun = 22;
  m.push = dir * 2.6;
  m.sw = 0;
  f.inv = 46;
  G.shake = 8;
  b.cheer = 30;
  feathers(m.x, GROUND - 26 - m.h, 14);
  Snd.sfx('whump');
  Snd.sfx('bonk');
  if (b.hp <= 0) {
    b.hp = 0;
    ouch(why, 'KNOCKED OUT BY');
  }
  return true;
}
function bossHurt(n, big) {
  const b = bw,
    w = b.boss;
  if (w.nap || w.hop > 0) return;
  const y = bossTop(w);
  if (w.guard > 0) {
    Snd.sfx('tick');
    pop(w.x, y - 8, 'BLOCKED!', '#8cb4ff');
    return;
  }
  w.hp -= n;
  w.flash = 5;
  w.tired++;
  b.cheer = 24;
  combo(w.x, y - 20);
  add(n * 10);
  feathers(w.x, y + 34, big ? 14 : 6);
  Snd.sfx('whump');
  G.freeze = calm ? 0 : big ? 5 : 2;
  if (big) G.shake = 6;
  if (w.hp <= 0) {
    w.hp = 0;
    b.combo = 0;
    b.shots = [];
    Object.assign(w, { nap: 1, does: 'nap', t: 0, dizzy: 0, wind: 0, h: 0 });
    Snd.sfx('bell');
    G.shake = 10;
    return;
  }
  if (w.does === 'wind' && w.act === 'swipe') {
    w.does = 'walk';
    w.rest = 40;
  }
  if (w.tired >= 3 && !(w.dizzy > 20)) {
    w.tired = 0;
    w.dizzy = 0;
    w.does = 'leap';
    w.t = 0;
    w.from = w.x;
    w.to = w.x > b.me.x ? (w.x > 190 ? 44 : 196) : w.x < 34 ? 180 : 28;
    Snd.sfx('quack');
  }
}
function stepDuel() {
  const b = bw,
    m = b.me,
    w = b.boss;
  b.sec++;
  if (b.cheer > 0) b.cheer--;
  if (f.inv > 0) f.inv--;
  if (b.comboT > 0 && --b.comboT === 0) b.combo = 0;
  if (w.flash > 0) w.flash--;
  if (b.intro > 0) {
    b.intro--;
    if (b.intro === 70) Snd.sfx('tick');
    if (b.intro === 34) Snd.sfx('bell');
    for (const k of ['jump', 'tongue']) hit[k] = 0;
    stepBits();
    return;
  }
  if (m.stun > 0) {
    m.stun--;
    m.x += m.push;
    m.push *= 0.88;
  }
  if (m.slide > 0) {
    m.slide--;
    m.x += m.push;
  }
  const free = !(m.stun > 0) && !(w.nap > 1),
    lr = free ? (key.right ? 1 : 0) - (key.left ? 1 : 0) : 0;
  m.block = free && key.down && m.h <= 0 && !m.sw;
  if (hit.up) hit.jump = 1;
  if (!m.sw) m.dir = w.x > m.x ? 1 : -1;
  if (!m.block) {
    m.x += lr * (m.sw && !m.air ? 0.5 : m.h > 0 ? 1.9 : 1.6);
    m.walk = lr ? (m.walk || 0) + 1 : 0;
  }
  hop(m, free && !m.block, 6.3, 0.25);
  swinging(m, free && !m.block);
  if (
    !w.dizzy &&
    !w.nap &&
    m.h < 40 &&
    w.h < 20 &&
    w.does !== 'charge' &&
    w.does !== 'leap' &&
    Math.abs(m.x - w.x) < 30
  )
    m.x += (m.x < w.x ? -1 : 1) * 1.7;
  m.x = clamp(m.x, 20, 204);
  const reach = (w.x - m.x) * m.dir;
  if (swingLands(m) && !m.got.length && reach > -14 && reach < 62 && m.h < 74 && w.h < 40) {
    m.got.push(w);
    if (w.nap) return goodNight();
    bossHurt(m.air ? 11 : m.chain === 2 ? 11 : 6, m.air || m.chain === 2);
  }
  for (const s of b.shots) {
    s.t++;
    if (s.wait > 0) {
      s.wait--;
      if (!s.wait) Snd.sfx('throw');
      continue;
    }
    s.x += s.vx;
    if (s.x < -10 || s.x > W + 10) s.dead = 1;
    if (s.mine) {
      if (Math.abs(s.x - w.x) < 26 && !w.nap) {
        s.dead = 1;
        w.guard = 0;
        pop(w.x, bossTop(w) - 16, 'RIGHT BACK AT HIM!', '#54e868');
        bossHurt(16, true);
        if (!w.nap && w.does !== 'leap') {
          w.dizzy = 70;
          w.does = 'dizzy';
        }
      }
      continue;
    }
    if (s.k === 'bauble' && swingLands(m) && (s.x - m.x) * m.dir > -8 && (s.x - m.x) * m.dir < 58) {
      s.mine = 1;
      s.vx = m.dir * 5;
      add(200);
      Snd.sfx('whump');
      Snd.sfx('bell');
      continue;
    }
    if (Math.abs(s.x - m.x) < 15 && m.h < (s.k === 'mug' ? 14 : 30) && !s.dead) {
      const got = duelHurt(s.k === 'cards' ? 9 : 13, Math.sign(s.vx), w.name, s.k !== 'mug');
      if (got) s.dead = 1;
      if (G.state !== 'play') return;
    }
  }
  b.shots = b.shots.filter(s => !s.dead);
  stepBossDuel(b, w, m);
  if (G.state !== 'play') return;
  for (const o of b.zs || []) o.t++;
  seatDuel();
  drift();
  stepBits();
}
function stepBossDuel(b, w, m) {
  const s = roundSpeed(),
    dx = m.x - w.x,
    ad = Math.abs(dx);
  w.t++;
  if (w.guard > 0) w.guard--;
  if (w.nap) {
    if (w.nap === 1) {
      if (w.t > 300) goodNight(true);
    } else if (++w.nap === 30) Snd.play('silent');
    else if (w.nap > 26 && w.nap <= 170) {
      m.x += (30 - m.x) * 0.08;
      m.dir = 1;
      m.sw = 0;
    } else if (w.nap > 170) sceneDone(1500 + Math.round(b.hp) * 20 + (b.clean ? 5000 : 0));
    return;
  }
  if (w.dizzy > 0) {
    if (--w.dizzy === 0) {
      w.does = 'walk';
      w.rest = 30;
      w.tired = 0;
    }
    return;
  }
  if (w.does === 'leap') {
    const k = Math.min(1, w.t / 34);
    w.x = w.from + (w.to - w.from) * k;
    w.h = Math.sin(k * Math.PI) * 60;
    if (k >= 1) {
      w.h = 0;
      w.guard = 24;
      w.does = 'walk';
      w.rest = 20;
      w.next = 'trick';
    }
    return;
  }
  if (w.does !== 'charge' && w.does !== 'strike') w.dir = dx > 0 ? 1 : -1;
  if (w.does === 'wind') {
    if (w.t < w.wind) return;
    w.t = 0;
    const a = w.act,
      x = w.x + w.dir * 30;
    if (a === 'swipe') {
      w.does = 'strike';
      Snd.sfx('swish');
    } else if (a === 'charge') {
      w.does = 'charge';
      Snd.sfx('honk');
    } else {
      const n = a === 'cards' ? 3 : a === 'mug' && G.round > 2 ? 2 : 1;
      for (let i = 0; i < n; i++)
        b.shots.push({
          k: a,
          x,
          vx: w.dir * { mug: 2.5, cards: 3, bauble: 2.7 }[a] * s,
          wait: i * (a === 'mug' ? 44 : 11),
          t: 0,
          c: BAUBLE[b.sec % 4],
        });
      Snd.sfx('throw');
      w.does = 'cool';
      w.cool = 46 / s;
    }
    return;
  }
  if (w.does === 'strike') {
    if (w.t > 3 && w.t < 11 && dx * w.dir > -10 && dx * w.dir < 58 && m.h < 34) {
      const got = duelHurt(14, w.dir, w.name);
      if (got) {
        w.t = 11;
        if (got === 'block') w.open = 1;
      }
    }
    if (w.t > 13 && G.state === 'play') {
      w.does = 'cool';
      w.cool = (w.open ? 62 : 40) / s;
      w.open = 0;
      w.t = 0;
    }
    return;
  }
  if (w.does === 'charge') {
    w.x += w.dir * 3.1 * s;
    if (ad < 30 && m.h < 34) {
      duelHurt(20, w.dir, w.name, false);
      if (G.state !== 'play') return;
    }
    if (w.x < 34 || w.x > 190) {
      w.x = clamp(w.x, 34, 190);
      w.does = 'dizzy';
      w.dizzy = 110;
      w.tired = -3;
      G.shake = 10;
      Snd.sfx('smash');
      feathers(w.x, GROUND - 40, 16);
      pop(w.x, bossTop(w) - 8, 'DIZZY! GET HIM!', '#fcd840');
    }
    return;
  }
  if (w.does === 'cool') {
    if (w.t > w.cool) {
      w.does = 'walk';
      w.rest = R(24, 60) / s;
      w.t = 0;
    }
    return;
  }
  if (w.rest > 0) {
    w.rest--;
    const v = 0.85 * s,
      want = w.next === 'trick' ? 120 : 52;
    if (Math.abs(ad - want) > 4) w.x = clamp(w.x + (ad > want ? w.dir : -w.dir) * v, 30, 194);
    w.moving = Math.abs(ad - want) > 4;
    return;
  }
  const near2 = ad < 62;
  w.act = w.next !== 'trick' && near2 ? 'swipe' : ad < 40 && w.next !== 'trick' ? 'swipe' : pick(b.tricks);
  if (near2 && w.act !== 'swipe' && w.act !== 'charge' && w.next !== 'trick') w.act = 'swipe';
  w.next = w.act === 'swipe' && Math.random() < 0.55 ? 'trick' : '';
  w.does = 'wind';
  w.t = 0;
  w.moving = false;
  w.wind = Math.round((w.act === 'swipe' ? 34 : 44) / s);
}
function goodNight(alone) {
  const b = bw,
    w = b.boss;
  w.nap = 2;
  w.t = 0;
  b.cheer = 170;
  b.alone = alone;
  G.shake = 12;
  G.freeze = calm ? 0 : 10;
  Snd.play(null);
  Snd.sfx('smash');
  Snd.sfx('honk');
  feathers(w.x, GROUND - 50, 50);
  if (!alone) add(2000);
  if (b.clean) say('NOT ONE HIT ON YOU', '5000 BONUS', '#ff88e4');
}
SCENES.duel = {
  card(r) {
    const b = bossOf(r),
      t = TRICKS[b.trick];
    return {
      name: b.name,
      sec: tricksOf(r).length > 1 ? 'HE LEARNED A NEW TRICK' : 'THE BIG ONE',
      tip: [t[0], t[1], (keysUsed ? 'X SWINGS.' : 'TAP SWING.') + ' DOWN BLOCKS.'],
      poster: () => drawPoster(b),
      verb: 'Swing',
      song: 'rest',
      win: 'SOUND ASLEEP!',
    };
  },
  start: layDuel,
  step: stepDuel,
  draw: drawDuel,
  tense: () => bw.boss.hp < bw.boss.max / 3,
  hush: () => bw.boss.nap > 1,
  spot() {
    const b = bw;
    b.hp = 100;
    b.shots = [];
    b.combo = 0;
    b.intro = 0;
    Object.assign(b.me, { x: 56, h: 0, vh: 0, sw: 0, stun: 0, slide: 0 });
    Object.assign(b.boss, { x: 172, h: 0, does: 'walk', rest: 80, t: 0, dizzy: 0, tired: 0, guard: 0 });
    spawnFrog(0);
    f.inv = 90;
    seatDuel();
  },
  verb: () => 'Swing',
  status() {
    const b = bw,
      w = b.boss,
      s = b.shots.find(q => !q.mine && !(q.wait > 0));
    if (w.nap === 1)
      return { s: keysUsed ? 'NAP TIME! PRESS X' : 'NAP TIME! TAP SWING', c: '#7c5c10', left: 1 };
    if (w.nap || b.intro) return null;
    if (w.dizzy > 0) return { s: 'HE IS DIZZY! SWING!', c: '#1b7a34', left: w.dizzy / 110 };
    const a = s ? s.k : (w.does === 'wind' || w.does === 'charge') && w.act;
    return a && TRICKS[a]
      ? { s: TRICKS[a][2], c: '#a83018', left: 1 }
      : a === 'swipe'
        ? { s: 'HE IS SWINGING! BLOCK!', c: '#24508c', left: 1 }
        : null;
  },
};

const PILLOW = art => {
  const c = paint(art);
  return c;
};
const PILLOWS = {
  me: PILLOW(`
.WWWWWWWWWWW
WWWGWWWGWWWWW
WWWGWWWGWWWWW
WWWGWWWGWWWWW
WWWGWWWGWWWww
WWWGWWWGWWwww
.wwwwwwwwwww`),
  foe: PILLOW(`
.WWWWWWWWWWW
WWWRWWWRWWWWW
WWWRWWWRWWWWW
WWWRWWWRWWWWW
WWWRWWWRWWWww
WWWRWWWRWWwww
.wwwwwwwwwww`),
};
SPR.cocoa = SPL.cocoa = paint(`
...w..w
..w..w
...w..w
RRRRRRRRR
RttttttRRR
RRRRRRRR.R
RRWWWRRR.R
RRRRRRRRRR
.RRRRRR`);
SPR.mug = SPL.mug = paint(`
.CCWCCC
CWCCCWCC
YYYYYYYYYY
YYYYYYYY.Y
YyYYyYYY.Y
YyYYyYYYYY
YYYYYYYY
yyyyyyyy`);
function large(k, x, y, left, s) {
  const c = (left ? SPL : SPR)[k] || SPR[k];
  cx.drawImage(c, Math.round(x - (c.width * s) / 2), Math.round(y - c.height * s), c.width * s, c.height * s);
}
function lay(c, x, y, a, s) {
  cx.save();
  cx.translate(Math.round(x), Math.round(y));
  if (a) cx.rotate(a);
  cx.drawImage(c, Math.round((-c.width * s) / 2), Math.round((-c.height * s) / 2), c.width * s, c.height * s);
  cx.restore();
}
function fighter(k, x, y, dir, s, pose, mine) {
  const c = PILLOWS[mine ? 'me' : 'foe'],
    h = SPR[k].height,
    mid = Math.min(9, h * 0.5),
    L = dir < 0;
  if (pose === undefined || pose === 'none') {
    if (!pose) lay(c, x - dir * 7 * s, y - mid * s, -dir * 0.9, s * 0.8);
    large(k, x, y, L, s);
    return;
  }
  if (pose === 'up') {
    large(k, x, y, L, s);
    lay(c, x - dir * 3 * s, y - (h + 2) * s, -dir * 0.3, s * 0.9);
    return;
  }
  large(k, x, y, L, s);
  if (pose === 'block') {
    lay(c, x + dir * 9 * s, y - mid * s, Math.PI / 2, s);
    return;
  }
  const t = 2.1 - 2.5 * Math.min(1, pose * 1.6),
    r = 13 * s,
    sx = x + dir * 2 * s,
    sy = y - mid * s;
  if (pose < 0.55 && !calm) {
    cx.fillStyle = 'rgba(252,252,252,.55)';
    for (let q = 0; q < 9; q++) {
      const a = t + q * 0.13;
      if (a < 2.2)
        cx.fillRect(
          Math.round(sx + dir * Math.cos(a) * r) - s,
          Math.round(sy - Math.sin(a) * r) - s,
          2 * s,
          2 * s,
        );
    }
  }
  lay(c, sx + dir * Math.cos(t) * r, sy - Math.sin(t) * r, -dir * (t - 0.1), s);
}
function shade(x, y, w) {
  cx.fillStyle = 'rgba(6,5,20,.4)';
  for (const [i, j] of [
    [-2, 0.7],
    [-1, 0.92],
    [0, 1],
    [1, 0.92],
    [2, 0.7],
  ])
    cx.fillRect(Math.round(x - w * j), Math.round(y + i), Math.round(w * 2 * j), 1);
}
function plume() {
  for (const b of bits) {
    cx.fillStyle = b.c;
    if (b.fe !== undefined) {
      cx.fillRect(Math.round(b.x), Math.round(b.y), 4, 2);
      cx.fillRect(Math.round(b.x) + (Math.sin(G.t * 0.08 + b.fe) > 0 ? 1 : 2), Math.round(b.y) - 1, 2, 1);
    } else cx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
  }
}
const SETS = [];
const WIDE = 336;
function setFor(i) {
  if (SETS[i]) return SETS[i];
  const [c, x] = mk(WIDE, H),
    r = rnd(i * 57 + 11),
    Y = FLOORTOP,
    bulbs = y => {
      x.fillStyle = '#1c6a40';
      for (let k = 0; k < WIDE; k++)
        x.fillRect(k, y + Math.round(Math.abs(Math.sin((k / 42) * Math.PI)) * 5), 1, 1);
      for (let k = 7; k < WIDE; k += 14) {
        x.fillStyle = BULB[((k / 14) | 0) % 5];
        x.fillRect(k - 1, y + 2 + Math.round(Math.abs(Math.sin((k / 42) * Math.PI)) * 5), 3, 4);
      }
    };
  const F = [
    ['#8c2440', '#a83450', '#5e1026'],
    ['#1c6450', '#28806a', '#0c3c2c'],
    ['#8cb4dc', '#a8cdee', '#6c94c4'],
    ['#5c6488', '#6c7498', '#40486c'],
  ][i];
  for (let y = Y; y < H; y++)
    for (let k = 0; k < WIDE; k++) {
      const d = y - Y,
        lean = Math.floor(k + d * 0.5),
        row = d < 14 ? 0 : d < 34 ? 1 : d < 62 ? 2 : 3,
        w = 42;
      x.fillStyle =
        i === 2
          ? (k * 7 + y * 13) % 61 === 0
            ? '#fcfcfc'
            : (k * 5 + y * 3) % 97 < 2
              ? F[2]
              : F[row % 2]
          : lean % w === 0 || d === 14 || d === 34 || d === 62
            ? F[2]
            : F[(Math.floor(lean / w) + row) % 2];
      x.fillRect(k, y, 1, 1);
    }
  if (i === 0) {
    x.fillStyle = '#23245a';
    x.fillRect(0, 0, WIDE, Y);
    x.fillStyle = '#1b1c48';
    for (let y = 24; y < Y; y += 9) {
      x.fillRect(0, y, WIDE, 1);
      for (let k = (((y / 9) | 0) % 2) * 9; k < WIDE; k += 18) x.fillRect(k, y, 1, 9);
    }
    for (let n = 0; n < 4; n++) {
      const a = 10 + n * 84;
      x.fillStyle = '#41458a';
      x.fillRect(a - 4, 62, 66, Y - 62);
      x.fillStyle = '#0c0c20';
      x.fillRect(a, 66, 58, Y - 66);
      const who = ['pip1', 'cook1', 'snow1', 'nog1'][n],
        s = SPR[who];
      x.globalAlpha = 0.8;
      x.drawImage(s, a + 29 - s.width, Y - 6 - s.height * 2, s.width * 2, s.height * 2);
      x.globalAlpha = 1;
      for (let b = 2; b < 58; b += 11)
        for (let j = 66; j < Y; j++) {
          const on = ((j + b) >> 3) % 2;
          x.fillStyle = on ? '#c42840' : '#d8dcf0';
          x.fillRect(a + b, j, 4, 1);
          x.fillStyle = on ? '#7c1030' : '#9498b8';
          x.fillRect(a + b + 3, j, 1, 1);
        }
      x.fillStyle = '#0b0a14';
      x.fillRect(a + 14, 48, 30, 12);
      text(x, String(101 + n), a + 17, 50, '#fcd840');
    }
  } else if (i === 1) {
    x.fillStyle = '#17505a';
    x.fillRect(0, 0, WIDE, Y);
    x.fillStyle = '#124049';
    for (let y = 24; y < Y; y += 12) x.fillRect(0, y, WIDE, 1);
    for (let k = 0; k < WIDE; k += 12) x.fillRect(k, 24, 1, Y);
    for (let k = 0; k < WIDE; k += 12) {
      x.fillStyle = (k / 12) % 2 ? '#d8b048' : '#b03048';
      x.fillRect(k, 96, 12, 6);
    }
    x.fillStyle = '#6c4030';
    x.fillRect(14, 44, 104, 44);
    x.fillStyle = '#16302a';
    x.fillRect(17, 47, 98, 38);
    text(x, 'TODAY', 66, 52, '#c8e8d0', 0.5);
    text(x, 'FRUITCAKE', 66, 63, '#fcd840', 0.5);
    text(x, 'TOO', 66, 74, '#c8e8d0', 0.5);
    for (const wx of [146, 206, 270]) {
      x.fillStyle = '#7ca8b8';
      x.fillRect(wx, 46, 44, 42);
      x.fillStyle = '#0c1438';
      x.fillRect(wx + 3, 49, 38, 36);
      x.fillStyle = '#c8d4f0';
      for (let q = 0; q < 14; q++) x.fillRect(wx + 3 + Math.floor(r() * 36), 49 + Math.floor(r() * 32), 2, 2);
      x.fillStyle = '#fcfcfc';
      x.fillRect(wx + 3, 80, 38, 5);
      x.fillStyle = '#7ca8b8';
      x.fillRect(wx + 21, 49, 3, 36);
      x.fillRect(wx + 3, 65, 38, 3);
    }
    x.fillStyle = '#8fa4ac';
    x.fillRect(0, 124, WIDE, 8);
    x.fillStyle = '#c6d4d8';
    x.fillRect(0, 124, WIDE, 2);
    x.fillStyle = '#5c747c';
    x.fillRect(0, 132, WIDE, Y - 132);
    x.fillStyle = '#4a6068';
    for (let k = 0; k < WIDE; k += 28) x.fillRect(k, 132, 2, Y - 132);
    for (let k = 0; k < 7; k++) {
      const px = 22 + k * 48,
        s = [SPR.cake, SPR.mug, SPR.cake, SPR.pot1][k % 4];
      x.drawImage(s, px, 124 - s.height * 2, s.width * 2, s.height * 2);
    }
  } else if (i === 2) {
    skyBands(x, ['#0c1036', '#121a4c', '#19245e', '#223474', '#2c4488'], 0, Y);
    x.drawImage(c, 0, 0, W, Y, W, 0, W, Y);
    for (let k = 0; k < 90; k++) {
      x.fillStyle = k % 5 ? '#6a78b4' : '#dce4fc';
      x.fillRect(Math.floor(r() * WIDE), 24 + Math.floor(r() * 100), 1, 1);
    }
    oval(x, 250, 72, 22, 22, '#c4cce8');
    oval(x, 246, 68, 19, 19, '#e0e6f8');
    for (const [px, h] of [
      [40, 120],
      [128, 90],
      [206, 104],
      [300, 84],
    ])
      pine(x, px, Y, h, '#0f3040', '#1a5a50', h > 100);
    x.fillStyle = '#1a2250';
    x.fillRect(150, 62, 34, 24);
    x.fillStyle = '#fcd840';
    x.fillRect(156, 68, 22, 12);
    x.fillStyle = '#1a2250';
    for (const k of [154, 178]) x.fillRect(k, 86, 4, Y - 86);
    x.fillRect(146, 56, 42, 6);
    x.fillStyle = '#fcfcfc';
    x.fillRect(146, 53, 42, 4);
    x.fillStyle = '#7484b8';
    for (let k = 0; k < WIDE; k += 28) {
      x.fillRect(k, 116, 4, Y - 116);
      x.fillStyle = '#fcfcfc';
      x.fillRect(k - 1, 113, 6, 4);
      x.fillStyle = '#7484b8';
    }
    for (let y = 120; y < Y; y += 1)
      for (let k = y % 8; k < WIDE; k += 8) {
        x.fillStyle = 'rgba(140,156,208,.55)';
        x.fillRect(k, y, 1, 1);
        x.fillRect(WIDE - k, y, 1, 1);
      }
    x.fillStyle = '#fcfcfc';
    for (let k = 0; k < WIDE; k++) x.fillRect(k, Y - 5 - Math.round(Math.sin(k * 0.075) * 2 + 2), 1, 9);
  } else {
    skyBands(x, ['#170c34', '#241248', '#38195c', '#4a2168'], 0, Y);
    x.drawImage(c, 0, 0, W, Y, W, 0, W, Y);
    for (let k = 0; k < 40; k++) {
      x.fillStyle = '#c8b0e4';
      x.fillRect(Math.floor(r() * WIDE), 24 + Math.floor(r() * 40), 1, 1);
    }
    [
      ['TOYS', '#b03048', '#fcd840'],
      ['COCOA', '#8c5a34', '#fcfcfc'],
      ['CANDY', '#287858', '#ff88e4'],
      ['BAKERY', '#3c5cb0', '#fcd840'],
    ].forEach(([s, a, b], n) => {
      const px = n * 84;
      x.fillStyle = a;
      x.fillRect(px, 58, 82, Y - 58);
      x.fillStyle = 'rgba(0,0,0,.18)';
      for (let y = 58; y < Y; y += 8) x.fillRect(px, y, 82, 1);
      x.fillStyle = '#fcfcfc';
      x.fillRect(px - 2, 54, 86, 5);
      for (let k = 0; k < 84; k += 9) x.fillRect(px + k, 58, 5, 3 + ((k * 7) % 5));
      x.fillStyle = '#1a1030';
      x.fillRect(px + 8, 68, 66, 14);
      text(x, s, px + 41, 71, b, 0.5);
      x.fillStyle = '#4c3020';
      x.fillRect(px + 6, 98, 44, 44);
      x.fillStyle = '#fce49c';
      x.fillRect(px + 9, 101, 38, 38);
      x.drawImage([SPR.present, SPR.cocoa, SPR.vial_mistle, SPR.cake][n], px + 16, 116, 24, 22);
      x.fillStyle = '#2a1830';
      x.fillRect(px + 56, 104, 20, Y - 104);
      x.fillStyle = '#d8b048';
      x.fillRect(px + 71, 138, 3, 3);
      for (let k = 0; k < 82; k += 1) {
        x.fillStyle = (k >> 3) % 2 ? '#fcfcfc' : b;
        x.fillRect(px + k, 88, 1, 9);
      }
    });
  }
  bulbs(i === 2 ? 108 : i === 3 ? 42 : 34);
  x.fillStyle = 'rgba(8,6,24,.35)';
  x.fillRect(0, Y, WIDE, 3);
  return (SETS[i] = c);
}
function drawSet(i, cam) {
  const c = setFor(i),
    o = ((Math.round(cam) % WIDE) + WIDE) % WIDE;
  cx.drawImage(c, -o, 0);
  if (o > WIDE - W) cx.drawImage(c, WIDE - o, 0);
}
function hitTag(n, y) {
  const s = String(n),
    w = s.length * 16 + 44;
  cx.fillStyle = '#0b0a14';
  cx.fillRect(10, y, w, 20);
  cx.fillStyle = '#fcd840';
  cx.fillRect(10, y, 2, 20);
  T8(s, 16, y + 2, '#fcd840', 0, 2);
  T8('HITS', 18 + s.length * 16, y + 10, '#fcfcfc');
}
function drawStreet() {
  const b = bw,
    m = b.me,
    cam = Math.round(b.cam),
    sx = !calm && G.shake ? Math.round(R(-2, 2)) : 0;
  cx.save();
  cx.translate(sx, 0);
  drawSet(theme(), cam);
  if (theme() > 1) snow();
  {
    const x = b.len - 46 - cam;
    if (x < W + 40) {
      cx.fillStyle = '#0b0a14';
      cx.fillRect(x - 18, FLOORTOP - 74, 44, 74);
      cx.fillStyle = b.at >= b.waves.length ? '#1b7a34' : '#7c829c';
      cx.fillRect(x - 16, FLOORTOP - 72, 40, 72);
      cx.fillStyle = b.at >= b.waves.length ? '#b6ee6a' : '#44447a';
      cx.fillRect(x - 12, FLOORTOP - 66, 32, 66);
      T8('OUT', x + 4, FLOORTOP - 84, '#54e868', 0.5);
    }
  }
  const all = [
    ...b.foes.map(o => [o.z, () => drawFoe(o)]),
    ...b.drops.map(o => [o.z, () => drawDrop(o)]),
    ...b.thrown.map(o => [
      o.z,
      () => {
        const [x, y] = spotOn(o);
        shade(x, y + o.h, 12);
        lay(o.duck ? SPR[o.duck + '1'] : SPR.cake, x, y - 8, calm ? 0 : o.t * 0.3 * Math.sign(o.v), 2);
      },
    ]),
    ...b.shots.map(o => [
      o.z,
      () => {
        const [x, y] = spotOn(o);
        shade(x, y + o.h, 6);
        lay(
          SPR[o.card ? 'playcard' : 'snowball'],
          x,
          y,
          calm ? 0 : Math.floor(o.t / 3) * 1.57,
          o.card ? 2 : 3,
        );
      },
    ]),
    [m.z + 0.1, drawHero],
  ].sort((p, q) => p[0] - q[0]);
  for (const [, go1] of all) go1();
  plume();
  if (!b.locked && b.go > 0 && G.state === 'play' && ((G.t >> 4) % 2 || calm)) {
    T8('GO!', 184, 120, '#0b0a14', 0.5, 2);
    T8('GO!', 183, 119, '#54e868', 0.5, 2);
    cx.fillStyle = '#54e868';
    for (let k = 0; k < 8; k++) cx.fillRect(202 + k, 119 + k, 2, 16 - k * 2);
  }
  if (b.combo > 2 && b.comboT > 0) {
    hitTag(b.combo, 40);
  }
  cx.restore();
}
function drawHero() {
  const b = bw,
    m = b.me,
    [x, y0] = spotOn(m),
    y = y0,
    ground = y0 + m.h;
  shade(x, ground, 13);
  if (G.state === 'dying') {
    const t = G.t;
    lay(
      SPR.frog,
      x,
      y - 16 - Math.max(0, Math.sin(Math.min(1, t / 34) * Math.PI) * 26),
      calm ? 0 : -m.dir * Math.min(1, t / 26) * 1.57,
      2,
    );
    if (t > 34) stars(x, ground - 24, 12);
    return;
  }
  if (f.inv > 0 && !(m.stun > 0) && (G.t >> 2) % 2) return;
  const run = m.walk ? ['frogRun1', 'frog', 'frogRun2', 'frog'][(m.walk >> 2) % 4] : 'frog',
    body = m.h > 0 ? 'frogJump' : run;
  if (f.pow === 'hgh') {
    fighter(
      'jacked',
      x,
      y - (m.walk && (m.walk >> 2) % 2 ? 2 : 0),
      m.dir,
      2,
      m.sw ? m.sw / SWING : 'none',
      true,
    );
    return;
  }
  if (m.tongue) {
    const T = m.tongue,
      n = Math.max(0, T.len),
      x0 = m.dir > 0 ? x + 12 : x - 12 - n;
    cx.fillStyle = '#c02850';
    cx.fillRect(Math.round(x0), y - 15, n, 5);
    cx.fillStyle = '#fc7c9c';
    cx.fillRect(Math.round(x0), y - 15, n, 3);
    cx.fillRect(Math.round(x + m.dir * (12 + n)) - 5, y - 18, 10, 10);
  }
  if (f.full) {
    large(body, x, y, m.dir < 0, 2);
    const s = f.full.duck ? SPR[f.full.duck + '1'] : SPR.cake;
    lay(
      s,
      x + m.dir * 4,
      y - 34 - s.height,
      calm ? 0 : Math.sin(G.t * 0.2) * 0.12 + (f.full.duck ? Math.PI : 0),
      2,
    );
  } else fighter(body, x, y, m.dir, 2, m.sw ? m.sw / SWING : undefined, true);
  if (m.stun > 0) stars(x, y - 36, 13);
}
function drawFoe(d) {
  const [x, y] = spotOn(d),
    top = y - bigness(d.k),
    love = f.pow === 'mistle' && !d.fly,
    still = !d.moving || love,
    n = still ? 1 : 1 + ((d.t >> (d.charge ? 2 : 3)) % 2),
    k = d.k + n,
    F = FOES[d.k];
  shade(x, y + d.h, d.k === 'bill' ? 20 : 12);
  if (d.fly || d.lie > 0) {
    lay(
      SPR[d.k + '1'],
      x,
      y - (d.lie ? 10 : 16),
      d.lie || calm ? d.dir * -1.57 : d.t * 0.28 * Math.sign(d.vx),
      2,
    );
    return;
  }
  const shake = d.wind > 0 && !calm ? ((d.t >> 1) % 2) * 2 : 0,
    armed = !F.far && !F.runs && !d.loot && d.k !== 'bill';
  fighter(
    d.dizzy > 0 && STUNNABLE.has(d.k) ? 'out_' + k : k,
    x + shake,
    y,
    d.dir,
    2,
    d.strike > 0
      ? 1 - d.strike / 12
      : d.wind > 0 && armed
        ? 'up'
        : d.guard > 0 || (d.k === 'goose' && !(d.dizzy > 0) && !(d.stun > 0))
          ? 'block'
          : armed && !(d.dizzy > 0)
            ? undefined
            : 'none',
  );
  if (d.flash > 0) {
    cx.globalAlpha = 0.6;
    feathersOn(x, y, top);
    cx.globalAlpha = 1;
  }
  if (love) cx.drawImage(SPR.heart, Math.round(x - 7), Math.round(top - 16 - ((d.t >> 3) % 4)), 14, 12);
  else if (d.dizzy > 0 || d.held) stars(x, top - 5, 13);
  else if (d.wind > 0) T8('!', x + 1, top - 20, '#ff4458', 0.5, 2);
  if (d.k === 'cook' && !love) {
    cx.drawImage(SPR.cocoa, Math.round(x - 5), Math.round(top - 13 + Math.sin(G.t * 0.1) * 2));
  }
  if (d.k === 'book' && d.loot) T8('$', x, top - 18, '#54e868', 0.5, 2);
}
function feathersOn(x, y, top) {
  cx.fillStyle = '#fcfcfc';
  const c = Math.round((y + top) / 2);
  for (const [i, j] of [
    [-14, -8],
    [12, -10],
    [-12, 8],
    [14, 6],
    [0, -16],
  ])
    cx.fillRect(Math.round(x + i), c + j, 5, 5);
}
function drawDrop(o) {
  const [x, y] = spotOn(o),
    bob = Math.round(Math.sin(G.t * 0.08 + o.x) * 2);
  shade(x, y, 10);
  if (o.bottle) {
    const s = SPR['vial_' + o.k];
    cx.drawImage(s, Math.round(x - s.width), y - 26 + bob, s.width * 2, s.height * 2);
    T8(TIDES[o.k].tag, x, y - 38 + bob, VIALS[o.k], 0.5);
    return;
  }
  large(o.k, x, y - (o.k === 'cocoa' ? 2 - bob : 0), false, 2);
  if (o.k === 'cocoa') T8('COCOA', x, y - 32 + bob, '#ff88e4', 0.5);
}
function meter(x, y, w, k, left, name) {
  cx.fillStyle = '#0b0a14';
  cx.fillRect(x - 2, y - 2, w + 4, 11);
  cx.fillStyle = '#5e1026';
  cx.fillRect(x, y, w, 7);
  const n = Math.round(w * clamp(k, 0, 1));
  cx.fillStyle = k > 0.5 ? '#54e868' : k > 0.25 ? '#fcd840' : '#ff4458';
  cx.fillRect(left ? x : x + w - n, y, n, 7);
  cx.fillStyle = 'rgba(255,255,255,.45)';
  cx.fillRect(left ? x : x + w - n, y + 1, n, 2);
  T8(name, left ? x + 1 : x + w + 1, y + 13, '#0b0a14', left ? 0 : 1);
  T8(name, left ? x : x + w, y + 12, '#fcfcfc', left ? 0 : 1);
}
function drawDuel() {
  const b = bw,
    m = b.me,
    w = b.boss,
    sx = !calm && G.shake ? Math.round(R(-3, 3)) : 0,
    big = (s, y, c, z = 3) => {
      for (const [i, j] of [
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2],
        [2, 3],
      ])
        T8(s, 112 + i, y + j, '#0b0a14', 0.5, z);
      T8(s, 112, y, c, 0.5, z);
    };
  cx.save();
  cx.translate(sx, 0);
  drawSet(theme(), 40);
  cx.fillStyle = 'rgba(8,6,30,.42)';
  cx.fillRect(0, 24, W, FLOORTOP - 24);
  for (let i = 0; i < 11; i++) {
    const k = ['pip', 'snow', 'cook', 'pip', 'goose', 'cook', 'snow', 'pip', 'nog', 'snow', 'pip'][i],
      j =
        b.cheer > 0 && !calm
          ? Math.abs(Math.sin(G.t * 0.22 + i * 1.7)) * 9
          : Math.sin(G.t * 0.05 + i) > 0.6
            ? 1
            : 0;
    put(k + '1', 12 + i * 20, FLOORTOP + 7 - j, i > 5);
  }
  bars2(FLOORTOP + 2);
  if (theme() > 1) snow();
  shade(w.x, GROUND, 30);
  shade(m.x, GROUND, 20);
  {
    const y = GROUND - w.h,
      top = bossTop(w),
      shake = w.does === 'wind' && !calm ? ((G.t >> 1) % 2) * 3 : 0,
      walk = (w.moving && w.does === 'walk') || w.does === 'charge',
      k =
        w.k === 'warden'
          ? 'warden'
          : walk && (G.t >> (w.does === 'charge' ? 2 : 3)) % 2
            ? w.k.replace('1', '2')
            : w.k;
    if (w.nap > 1) tuckedIn(w);
    else {
      const wob = w.nap ? Math.round(Math.sin(G.t * 0.16) * 7) : 0;
      fighter(
        k,
        w.x + shake + wob,
        y,
        w.dir,
        3,
        w.does === 'strike'
          ? Math.min(1, w.t / 13)
          : w.does === 'wind' && w.act === 'swipe'
            ? 'up'
            : w.guard > 0
              ? 'block'
              : w.nap || w.dizzy > 0 || w.does === 'charge'
                ? 'none'
                : undefined,
      );
      if (w.dizzy > 0 || w.nap) stars(w.x + wob, top - 6, 22);
      if (w.does === 'wind') T8('!', w.x + 2, top - 28, '#ff4458', 0.5, 3);
      if (w.flash > 0) feathersOn(w.x, y, top);
    }
  }
  if (G.state === 'dying') {
    const t = G.t;
    lay(
      SPR.frog,
      m.x,
      GROUND - 22 - Math.sin(Math.min(1, t / 34) * Math.PI) * 40,
      calm ? 0 : -m.dir * Math.min(1, t / 26) * 1.57,
      3,
    );
    if (t > 34) stars(m.x, GROUND - 36, 18);
  } else if (!(f.inv > 0 && !(m.stun > 0) && (G.t >> 2) % 2)) {
    const run = m.walk ? ['frogRun1', 'frog', 'frogRun2', 'frog'][(m.walk >> 2) % 4] : 'frog';
    fighter(
      m.h > 0 ? 'frogJump' : run,
      m.x,
      GROUND - m.h,
      m.dir,
      3,
      m.sw ? m.sw / SWING : m.block ? 'block' : undefined,
      true,
    );
    if (m.stun > 0) stars(m.x, GROUND - m.h - 54, 18);
  }
  for (const s of b.shots)
    if (!(s.wait > 0)) {
      if (s.k === 'mug') large('mug', s.x, GROUND + 1, s.vx < 0, 2);
      else if (s.k === 'cards') lay(SPR.playcard, s.x, GROUND - 26, calm ? 0 : Math.floor(s.t / 3) * 1.57, 3);
      else bauble(s.x, GROUND - 28, s.c, 9, s.t * 0.2);
    }
  plume();
  meter(12, 40, 88, b.hp / 100, true, 'CROAK');
  meter(124, 40, 88, w.hp / w.max, false, w.name);
  T8('VS', 112, 40, '#fcd840', 0.5);
  if (b.combo > 2 && b.comboT > 0) {
    hitTag(b.combo, 64);
  }
  if (b.intro > 34) big('PILLOWS UP', 100, '#fcfcfc', 2);
  else if (b.intro > 0) big('FIGHT!', 94, '#ff4458', 4);
  if (w.nap === 1 && ((G.t >> 3) % 3 || calm)) big('NAP TIME!', 92, '#fcd840');
  if (w.nap > 30) big('GOOD NIGHT!', 114, '#58a8ff', 2);
  cx.restore();
}
function tuckedIn(w) {
  const t = Math.min(1, w.nap / 26),
    k = clamp((w.nap - 26) / 24, 0, 1),
    up = clamp((w.nap - 44) / 22, 0, 1),
    art = SPR[w.k],
    bx = w.x + (112 - w.x) * k * k,
    long = art.height * 3,
    len = Math.max(104, long + 26),
    x0 = Math.round(bx - len / 2),
    top = GROUND - 26;
  if (w.nap < 26) {
    lay(art, w.x, GROUND - 24 - Math.sin(t * Math.PI) * 46, calm ? 1.57 : t * 1.57, 3);
    return;
  }
  const R1 = (x, y, a, b, c) => {
    cx.fillStyle = c;
    cx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  };
  shade(bx, GROUND + 2, len / 2 + 4);
  for (const q of [x0 + 2, x0 + len - 8]) R1(q, top + 14, 6, 14, '#4c2a1c');
  R1(x0 - 4, top - 14, 6, 38, '#6c4030');
  R1(x0 + len - 2, top - 34, 7, 58, '#6c4030');
  R1(x0 + len - 2, top - 38, 7, 5, '#d8b048');
  R1(x0, top, len, 14, '#8c5a3c');
  R1(x0, top - 6, len, 8, '#fcfcfc');
  lay(PILLOWS.foe, x0 + len - 20, top - 16, -1.2, 2.2);
  const wide = art.width * 3,
    mid = top - 6 - Math.min(26, wide / 2) + 4;
  cx.save();
  cx.beginPath();
  cx.rect(0, 0, W, top - 3);
  cx.clip();
  lay(art, x0 + len - 14 - long / 2, mid, 1.57, 3);
  cx.restore();
  const n = Math.round((len - 14 - art.height * 3 * 0.46) * up),
    hump = Math.min(36, wide * 0.72);
  if (n > 4) {
    for (let q = 0; q < n; q++) {
      const e = Math.min(1, q / 12, 1),
        h =
          Math.round(hump * (0.55 + 0.45 * Math.sin(Math.min(1.57, (q / n) * 1.9)))) * e +
          Math.sin(w.nap * 0.06) * 1.2;
      R1(x0 + q, top - 4 - h, 1, h + 14, (q >> 3) % 4 === 1 ? '#2c4cb4' : '#20388c');
      if (q % 16 === 7) {
        R1(x0 + q, top + 2 - h * 0.7, 3, 3, '#fcd840');
        R1(x0 + q + 5, top + 4 - h * 0.25, 3, 3, '#fcfcfc');
      }
    }
    R1(x0 + n - 6, top - 6 - hump, 8, hump + 16, '#fcfcfc');
  }
  if (w.nap > 60)
    for (let i = 0; i < 3; i++) {
      const q = (w.nap / 90 + i / 3) % 1;
      T8('Z', x0 + len - 22 - q * 26, top - 46 - q * 46, '#fcfcfc', 0.5, q > 0.55 ? 2 : 1);
    }
}
function bars2(y) {
  for (let k = 0; k < W; k++) {
    cx.fillStyle = (k >> 3) % 2 ? '#e8283c' : '#fcfcfc';
    cx.fillRect(k, y - 6, 1, 3);
  }
  cx.fillStyle = '#d8b048';
  for (let k = 4; k < W; k += 54) cx.fillRect(k, y - 12, 5, 16);
}

function drawPoster(b) {
  const q = SPR[b.k],
    y = 158;
  cx.fillStyle = '#20264e';
  cx.fillRect(30, 86, 164, 72);
  cx.fillStyle = '#981030';
  for (let i = 0; i < 8; i++) cx.fillRect(30 + i * 21, 86, 10, 72);
  cx.fillStyle = 'rgba(8,6,24,.55)';
  cx.fillRect(30, 86, 164, 72);
  cx.save();
  cx.beginPath();
  cx.rect(30, 86, 164, 72);
  cx.clip();
  cx.drawImage(
    SPL[b.k],
    112 - q.width,
    y -
      Math.max(62, q.height * 2) +
      Math.round(Math.sin(G.t * 0.08)) +
      (q.height * 2 < 62 ? 62 - q.height * 2 : 0),
    q.width * 2,
    q.height * 2,
  );
  cx.restore();
  b.says.forEach((t, i) => T8(t, 112, 168 + i * 11, '#f6e6c4', 0.5));
}
ICONS.swing = L => {
  put('frog', 8, 21, false, L);
  L.drawImage(PILLOWS.me, 14, 6);
};
Object.assign(LESSONS, {
  dizzy: ['HE IS DIZZY', ['ONE MORE HIT AND HE IS', 'OUT. OR LICK HIM UP AND', 'THROW HIM AT THE OTHERS.']],
  shield: [
    'HE BLOCKED IT',
    ['GUARDS HIDE BEHIND THEIR', 'PILLOWS. JUMP AND SWING,', 'OR SWING 3 TIMES FAST.'],
  ],
  cocoa: ['HOT COCOA', ['IT GIVES YOU TWO HEARTS.', 'THE COOKIE CROOK ALWAYS', 'HAS SOME. GO GET HIM.']],
});

DOORS[1] = {
  name: 'NAUGHTY LIST',
  extra: '3 LIVES',
  says: 'START A PILLOW RIOT.',
  color: '#ff4458',
  cast: ['pip1', 'goose1', 'bill1'],
  game: 'riot',
  open() {
    Snd.sfx('coin');
    openSetup('riot');
  },
};
GAMES.riot = {
  name: 'PILLOW RIOT',
  says: 'FIGHT, BOSS, GETAWAY',
  parts: ['street', 'duel', 'cross'],
  tip: ['CLEAR THE STREET, BEAT', 'THE BOSS, THEN HOP AWAY.', 'IT NEVER ENDS.'],
  pic(y, run) {
    fighter(['frogRun1', 'frog', 'frogRun2', 'frog'][(G.t >> 3) % 4], 62, y, 1, 1, (G.t % 40) / 24, true);
    fighter('pip' + run, 96, y, -1, 1, undefined);
    fighter('goose1', 126, y, -1, 1, 'block');
    put('bill' + run, 164, y, true);
  },
};

REC[3] = 'duel';
GAMES.duel = {
  name: 'BOSS FIGHTS',
  says: 'ONE ON ONE, WITH PILLOWS',
  scene: 'duel',
  tip: ['A NEW BOSS EVERY ROUND.', 'EACH ONE HAS A TRICK.', 'PUT THEM DOWN FOR A NAP.'],
  cast: ['warden', 'bill1'],
  pic(y) {
    fighter('frog', 74, y, 1, 1, (G.t % 50) / 30, true);
    T8('VS', 108, y - 18, '#fcd840', 0.5);
    fighter('warden', 146, y, -1, 1, 'up');
  },
};
