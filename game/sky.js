// The flight home, seen from behind the sleigh. The arrows fly it. The green sight sits straight ahead of
// him, locks onto whoever is close to it, and the sleigh does the shooting.
// Two colors mean the same thing the whole way: green corners are his aim, and red corners show exactly
// where something is about to hit, so he can leave.
// Things far away are never drawn tiny. A flock flies in, stops at a comfortable size, and stays there until
// he hits it or it flies off.
const HZ = 138,
  REACH = 92,
  LOCK = 32; // HZ: the horizon. REACH: how far ahead of him the sight is. LOCK: how close it has to get.
// How fast everybody is.
const skyV = () =>
  Math.min(1.9, pushy() * (0.88 + (G.game ? (G.round - 1) * 0.07 : G.loop * 0.1) + G.heat * 0.06));
// The toys got loose. hp: how many shots each one takes. act: what it does back. r: how big it is. joke: what
// the bottom line says about it.
const TOYS = {
  orn: { name: 'ORNAMENT', pts: 100, hp: 3, r: 15, joke: 'FELL OFF THE TREE' },
  plane: { name: 'TOY PLANE', pts: 200, hp: 4, r: 19, act: 'snowball', joke: 'FLYING WITH NO LICENSE' },
  globe: { name: 'SNOW GLOBE', pts: 250, hp: 4, r: 18, joke: 'ALL SHOOK UP' },
  ginger: { name: 'GINGERBREAD SHIP', pts: 400, hp: 6, r: 20, act: 'gumdrop', joke: 'HALF BAKED' },
  robot: { name: 'TIN ROBOT', pts: 600, hp: 7, r: 20, act: 'gear', joke: 'BATTERIES NOT INCLUDED' },
  nut: { name: 'NUTCRACKER', pts: 1000, hp: 11, r: 24, act: 'dive', joke: 'HE CRACKED FIRST' },
};
// time: how long the red corners are up before it lands. r: how much room it takes.
const INBOUND = {
  snowball: { time: 86, r: 17, why: 'A SNOWBALL' },
  gumdrop: { time: 78, r: 17, why: 'A GINGERBREAD SHIP' },
  gear: { time: 70, r: 16, why: 'A TIN ROBOT' },
  walnut: { time: 74, r: 17, why: 'THE BIG NUTCRACKER' },
  bauble: { time: 62, r: 17, why: 'THE DARK BAUBLE' },
  dive: { time: 84, r: 25, why: 'A NUTCRACKER' },
  ram: { time: 90, r: 32, why: 'FROSTBITE' },
};
const PLACES = ['OVER THE TOWN', 'ABOVE THE CLOUDS', 'NORTHERN LIGHTS', 'OUT IN THE STARS'];
// How a flock holds itself in the air: where number i of n is at time t.
const FORM = {
  row: (i, n, t) => [
    112 + (i - (n - 1) / 2) * Math.min(40, 156 / n) + Math.sin(t * 0.018) * 16,
    118 + Math.sin(t * 0.03 + i * 0.9) * 9,
  ],
  vee: (i, n, t) => [
    112 + (i - (n - 1) / 2) * Math.min(36, 150 / n) + Math.sin(t * 0.02) * 20,
    94 + Math.abs(i - (n - 1) / 2) * 17 + Math.sin(t * 0.03) * 5,
  ],
  ring: (i, n, t) => [
    112 + Math.cos((i / n) * 6.283 + t * 0.013) * 66,
    122 + Math.sin((i / n) * 6.283 + t * 0.013) * 28,
  ],
  snake: (i, n, t) => {
    const u = t * 0.013 - i * 0.42;
    return [112 + Math.sin(u) * 78, 120 + Math.sin(u * 2) * 26];
  },
  sides: (i, n, t) => {
    const s = i % 2 ? 1 : -1;
    return [112 + s * (62 + Math.sin(t * 0.02 + (i >> 1)) * 15), 94 + (i >> 1) * 28 + (n < 5 ? 14 : 0)];
  },
  cross: (i, n, t) => {
    const u = (((t * 0.75 - i * 40) % 300) + 300) % 300;
    return [u - 38, 108 + (i % 2) * 28 + Math.sin(t * 0.03 + i) * 5];
  },
};
// The Nice list flight: three places, three flocks in each, and
// a boss. Every place has a snow globe with a light gun inside.
const FLIGHT = [
  { zone: 0 },
  { form: 'row', who: 'orn orn orn orn' },
  { trail: 1 },
  { form: 'vee', who: 'orn plane globe plane orn' },
  { form: 'cross', who: 'orn ginger orn ginger orn', gift: 1 },
  { zone: 1 },
  { form: 'ring', who: 'plane orn globe orn plane' },
  { trail: 2, gift: 1 },
  { form: 'row', who: 'orn nut orn' },
  { form: 'snake', who: 'ginger orn ginger orn ginger orn', gift: 1 },
  { zone: 3 },
  { form: 'sides', who: 'robot globe nut orn robot orn' },
  { trail: 3, gift: 1 },
  { form: 'ring', who: 'ginger robot ginger robot ginger robot' },
  { form: 'vee', who: 'nut ginger nut ginger nut', gift: 1 },
  { boss: 3 },
];
// In a run every round is one place: four flocks and a boss. Later rounds bring bigger flocks and tougher
// toys, up to a point.
function flightFor(r) {
  if (!G.game) return FLIGHT;
  const q = rnd(r * 313 + 9),
    forms = Object.keys(FORM),
    crew = [
      ['orn', 'orn', 'plane'],
      ['orn', 'plane', 'ginger'],
      ['orn', 'ginger', 'robot'],
      ['ginger', 'robot', 'nut', 'plane'],
      ['ginger', 'robot', 'nut'],
    ][Math.min(4, r - 1)],
    out = [{ zone: [0, 1, 2, 3][(r - 1) % 4] }];
  for (let w = 0; w < 4; w++) {
    const n = Math.min(6, 3 + Math.ceil((r + w) / 2.5)),
      who = [];
    for (let i = 0; i < n; i++) {
      let k;
      do k = crew[Math.floor(q() * crew.length)];
      while (k === 'nut' && who.filter(o => o === 'nut').length > 1);
      who.push(k);
    }
    if (w % 2) who[Math.floor(n / 2)] = 'globe';
    out.push({ form: forms[(r * 2 + w * (r % 2 ? 1 : 5)) % 6], who: who.join(' '), gift: w === 2 });
    if (w === 1) out.push({ trail: r, gift: 1 });
  }
  out.push({ boss: (r - 1) % 4 });
  return out;
}
function skyStage(r) {
  return {
    name: 'SKY SHOOTER',
    sec: PLACES[(r - 1) % 4],
    win: 'ALL CLEAR!',
    tip: ['PUT THE SIGHT ON A TOY.', 'THE SLEIGH SHOOTS FOR YOU.', 'FLY OUT OF RED CORNERS.'],
    grow: 'FASTER EVERY ROUND',
    song: ['bells', 'wish', 'rest', 'deck'][(r - 1) % 4],
  };
}

function laySky() {
  bw = {
    sky: 1,
    me: { x: 112, y: 236, vx: 0, vy: 0, stun: 0 },
    sight: { x: 112, y: 236 - REACH },
    lock: null,
    foes: [],
    fire: 0,
    shots: [],
    inbound: [],
    drops: [],
    list: flightFor(G.round),
    at: 0,
    gap: 30,
    zone: 0,
    wipe: 0,
    ft: 0,
    gun: 1,
    big: 0,
    booms: [],
    mega: null,
    boss: null,
    cool: 90,
    combo: 0,
    comboT: 0,
    flock: null,
    seen: 0,
    shot: 0,
    clean: true,
    far: 0,
    sec: 0,
    won: 0,
  };
  bw.zone = bw.list[0].zone;
  spawnFrog(0);
  f.inv = 0;
  bits = [];
  flung = [];
  pops = [];
  seatSky();
}
function seatSky() {
  f.x = bw.me.x;
  f.y = bw.me.y - 6;
}
const heart = m => m.y - 18; // heart: the middle of the sleigh
// ---------- one step ----------
function stepSky() {
  const b = bw,
    m = b.me,
    V = skyV(),
    lx = (key.right ? 1 : 0) - (key.left ? 1 : 0),
    ly = (key.down ? 1 : 0) - (key.up ? 1 : 0),
    v = (lx && ly ? 1.8 : 2.35) * (m.stun > 0 ? 0.4 : 1);
  b.sec++;
  b.far += 0.034;
  b.ft += V;
  if (f.inv > 0) f.inv--;
  if (m.stun > 0) m.stun--;
  if (b.comboT > 0 && --b.comboT === 0) b.combo = 0;
  if (b.wipe > 0 && --b.wipe === 30) b.zone = b.next;
  m.vx += (lx * v - m.vx) * 0.22;
  m.vy += (ly * v - m.vy) * 0.22;
  m.x = clamp(m.x + m.vx, 26, 198);
  m.y = clamp(m.y + m.vy, 176, 264);
  b.sight.x = m.x;
  b.sight.y = m.y - REACH;
  nextFlock(b);
  for (const d of b.foes) if (!d.dead) stepFlyer(b, d, V);
  if (b.boss) stepChief(b, V);
  if (G.state !== 'play') return;
  attack(b, V);
  aimSky(b);
  fireSky(b, m);
  bigShot(b, m);
  for (const s of b.shots) {
    s.t++;
    const o = s.at;
    if (o && !o.dead && !o.gone) {
      s.x = o.x;
      s.y = o.y;
    }
    if (s.t >= 10) {
      s.dead = 1;
      if (o && !o.dead && !o.gone) hurtFlyer(b, o, s.n);
    }
  }
  for (const o of b.inbound) {
    o.t += V;
    if (o.t < o.time) continue;
    o.dead = 1;
    if (Math.abs(o.x - m.x) < o.r && Math.abs(o.y - heart(m)) < o.r) {
      if (skyHit(o)) return;
    } else if (!o.quiet) {
      add(50);
      pop(o.x, o.y - 10, 'MISSED! 50', '#c6cbdc');
    }
  }
  for (const o of b.drops) stepDrop(b, o, m);
  for (const o of b.booms) if (++o.t > 16) o.dead = 1;
  for (const k of ['foes', 'shots', 'inbound', 'drops', 'booms']) b[k] = b[k].filter(o => !o.dead);
  seatSky();
  stepBits();
  if (b.won && ++b.won > 130)
    sceneDone(1000 + Math.round((b.shot / Math.max(1, b.seen)) * 100) * 20 + (b.clean ? 3000 : 0));
}
function skyHit(o) {
  const b = bw,
    m = b.me;
  if (f.inv > 0) return false;
  if (o.k === 'snowball') {
    m.stun = 60;
    G.shake = 6;
    Snd.sfx('bonk');
    burst(m.x, heart(m), ['#fcfcfc', '#a9dcff'], 18, 2.4);
    pop(m.x, m.y - 50, 'BRRR! SLOW', '#a9dcff');
    return false;
  }
  b.clean = false;
  b.combo = 0;
  ouch(o.why, o.k === 'dive' || o.k === 'ram' ? 'CRASHED INTO' : 'HIT BY');
  return true;
}
// ---------- who turns up ----------
function nextFlock(b) {
  if (b.boss || b.won || b.foes.length || b.drops.some(o => o.wait) || b.gap-- > 0) return;
  const s = b.list[b.at++];
  b.inbound = b.inbound.filter(o => o.t > 0);
  if (!s) return;
  if (s.zone !== undefined) {
    b.gap = 60;
    if (b.at > 1) {
      b.wipe = 60;
      b.next = s.zone;
      hotter('EVERY PLACE IS FASTER');
      G.banner = null;
    }
    say(PLACES[s.zone], b.at > 1 ? 'EVERYBODY IS FASTER NOW' : 'HERE THEY COME', '#5cf0d0');
    return;
  }
  if (s.trail) {
    for (let i = 0; i < 11; i++)
      b.drops.push({
        k: 'mint',
        x: 112 + Math.sin(i * 0.52 + s.trail) * 66,
        y: 212 + Math.cos(i * 0.4 + s.trail) * 26,
        t: -i * 12,
        wait: 1,
      });
    if (s.gift)
      b.drops.push({
        k: 'present',
        x: 112 + Math.sin(11 * 0.52 + s.trail) * 66,
        y: 212,
        t: -11 * 12,
        wait: 1,
      });
    b.gap = 10;
    return;
  }
  if (s.boss !== undefined) return callChief(b, s.boss);
  const who = s.who.split(' '),
    n = who.length,
    side = b.at % 3;
  b.ft = 0;
  b.gap = 34;
  b.cool = 100;
  b.flock = { n, hit: 0, t: 0 };
  b.seen += n;
  who.forEach((k, i) =>
    b.foes.push({
      k,
      i,
      n,
      form: s.form,
      e: -i * 0.13,
      from: side === 1 ? [112, HZ, 0.4] : [side ? 250 : -26, 210, 2.2],
      x: -99,
      y: -99,
      q: 1,
      hp: TOYS[k].hp,
      does: 'in',
      t: i * 11,
      flash: 0,
      c: i,
    }),
  );
  if (s.gift) b.drops.push({ k: 'present', x: R(60, 164), y: R(196, 230), t: -150 });
}
const easeOut = k => 1 - (1 - k) * (1 - k),
  mix = (a, c, k) => a + (c - a) * k;
function stepFlyer(b, d, V) {
  d.t++;
  if (d.flash > 0) d.flash--;
  const [hx, hy] = FORM[d.form](d.i, d.n, b.ft);
  if (d.does === 'in') {
    d.e += V / 74;
    const k = easeOut(clamp(d.e, 0, 1));
    d.x = d.e < 0 ? -99 : mix(d.from[0], hx, k);
    d.y = mix(d.from[1], hy, k);
    d.q = mix(d.from[2], 1, k);
    if (d.e >= 1) d.does = 'hold';
    return;
  }
  if (d.does === 'fall') {
    d.vy += 0.16;
    d.y += d.vy;
    d.x += d.vx;
    d.a += 0.22;
    if (d.y > H + 30) d.dead = 1;
    return;
  }
  if (d.does === 'away') {
    d.y -= 1.8 * V;
    d.q *= 0.988;
    if (d.y < 16) d.dead = 1;
    return;
  }
  if (d.does === 'dive') {
    const o = d.bomb,
      k = clamp(o.t / o.time, 0, 1);
    d.x = mix(o.x0, o.x, k * k * 0.5 + k * 0.5);
    d.y = mix(o.y0, o.y, k * k * 0.5 + k * 0.5);
    d.q = mix(1, 2, k * k);
    if (o.dead) d.dead = 1;
    return;
  }
  d.x += (hx - d.x) * 0.3;
  d.y += (hy - d.y) * 0.3;
  d.q = 1;
  if (d.does === 'wind' && --d.wind <= 0) launch(b, d);
  if (b.ft > 620 + d.i * 12) d.does = 'away';
}
// ---------- what they do back ----------
// Only so many things are ever on their way to him: one at
// first, two later. He always sees where, and always has time.
function throwAt(b, k, x0, y0, x, y, more = {}) {
  const I = INBOUND[k];
  const o = { k, x0, y0, x, y, t: 0, time: I.time, r: I.r, why: I.why, ...more };
  b.inbound.push(o);
  if (!b.warned) {
    b.warned = 1;
    teach('red');
  }
  return o;
}
function launch(b, d) {
  const act = TOYS[d.k].act,
    m = b.me;
  d.does = 'hold';
  if (act === 'dive') {
    d.bomb = throwAt(b, 'dive', d.x, d.y, m.x, heart(m));
    d.does = 'dive';
    Snd.sfx('alarm');
    return;
  }
  throwAt(b, act, d.x, d.y, m.x, heart(m));
  Snd.sfx('throw');
}
function attack(b, V) {
  if (b.boss || (b.cool -= V) > 0) return;
  const most = G.game ? 1 + Math.min(2, Math.floor((G.round - 1) / 2)) : 1 + (G.heat > 1 ? 1 : 0);
  if (b.inbound.length + b.foes.filter(d => d.does === 'wind').length >= most) return;
  const ready = b.foes.filter(d => d.does === 'hold' && TOYS[d.k].act && d.x > 20 && d.x < 204);
  if (!ready.length) return;
  const d = pick(ready);
  d.does = 'wind';
  d.wind = 32;
  b.cool = R(46, 90);
}
// ---------- his side ----------
const aims = b => [
  ...b.foes.filter(d => ['in', 'hold', 'wind', 'dive'].includes(d.does) && d.e > 0.45),
  ...(b.boss && !b.boss.down && b.boss.e >= 1 ? b.boss.balls.filter(o => !o.gone) : []),
];
function aimSky(b) {
  const S = b.sight,
    off = o => Math.hypot(o.x - S.x, o.y - S.y),
    all = aims(b);
  if (b.lock && (!all.includes(b.lock) || off(b.lock) > LOCK + 10)) b.lock = null;
  const best = all.sort((p, q) => off(p) - off(q))[0];
  if (best && off(best) < LOCK && (!b.lock || off(best) < off(b.lock) - 9)) {
    if (!b.lock) Snd.sfx('tick');
    b.lock = best;
  }
}
function fireSky(b, m) {
  if (m.stun > 0 || b.won || b.fire-- > 0) return;
  const o = b.lock;
  if (!o) {
    b.fire = 4;
    return;
  }
  b.fire = 12;
  b.shots.push({ x0: m.x, y0: m.y - 26, x: o.x, y: o.y, at: o, t: 0, n: b.gun, c: b.sec % 5 });
  Snd.sfx('pew');
}
function hurtFlyer(b, o, n) {
  o.flash = 4;
  if (o.ball) {
    o.hp -= n;
    if (o.hp <= 0) popOne(b, o);
    return;
  }
  if (!['in', 'hold', 'wind', 'dive'].includes(o.does)) return;
  o.hp -= n;
  burst(o.x, o.y, ['#fcfcfc', BULB[b.sec % 5]], 3, 1.4);
  if (o.hp <= 0) down(b, o);
}
function down(b, d) {
  if (d.bomb) d.bomb.dead = d.bomb.quiet = 1;
  d.does = 'fall';
  d.vy = -2.2;
  d.vx = R(-0.8, 0.8);
  d.a = 0;
  b.shot++;
  b.combo++;
  b.comboT = 100;
  const x = Math.min(4, 1 + Math.floor((b.combo - 1) / 4)),
    T = TOYS[d.k],
    p = T.pts * x;
  add(p);
  pop(d.x, d.y - 20, p + (x > 1 ? ' X' + x : ''), x > 1 ? '#fcd840' : '#fcfcfc');
  b.booms.push({ x: d.x, y: d.y, t: 0, r: T.r });
  burst(d.x, d.y, ['#fcd840', '#fcfcfc', BULB[d.c % 5]], 14, 2.2);
  Snd.sfx('pop');
  Snd.sfx('bonk');
  tick(T.name + ': ' + T.joke);
  if (b.big < 1) {
    b.big = Math.min(1, b.big + 0.1);
    if (b.big > 0.99) {
      b.big = 1;
      Snd.sfx('power');
      if (!teach('big')) pop(b.me.x, b.me.y - 54, 'BIG SHOT READY', '#ff88e4');
    }
  }
  if (d.k === 'globe') b.drops.push({ k: 'light', x: clamp(d.x, 50, 174), y: 214, x0: d.x, y0: d.y, t: 0 });
  const F = b.flock;
  if (F && ++F.hit === F.n) {
    add(500);
    pop(112, 66, 'WHOLE FLOCK! 500', '#ff88e4');
    Snd.sfx('gift');
  }
}
// The Lick button. It works when the bar is full: one giant ornament that hits everybody he can see.
function bigShot(b, m) {
  if ((hit.tongue || hit.jump) && !b.won) {
    if (b.big >= 1 && !b.mega) {
      b.big = 0;
      b.mega = { t: 0, x: m.x, y0: m.y - 30 };
      Snd.sfx('smash');
      Snd.sfx('throw');
    } else if (!b.mega) {
      Snd.sfx('tick');
      pop(m.x, m.y - 50, 'FILL THE BAR FIRST', '#c6cbdc');
    }
  }
  const M = b.mega;
  if (!M) return;
  if (++M.t < 26) return;
  if (M.t === 26) {
    Snd.sfx('boom');
    G.shake = 14;
    for (const o of b.inbound) {
      o.dead = 1;
      o.quiet = 1;
    }
    for (const d of b.foes)
      if (!d.dead && d.does !== 'fall' && d.does !== 'away') {
        d.bomb = null;
        down(b, d);
      }
    if (b.boss && !b.boss.down) {
      const o = b.boss.balls.find(q => !q.gone);
      if (o) popOne(b, o);
    }
    b.big = 0;
  }
  if (M.t > 44) b.mega = null;
}
// Mints, presents and spare lights come at him from the horizon. Fly through them.
const nearness = o => 1 / (1 + Math.max(0, 1 - o.t / 130) * 6),
  dropAt = o => {
    if (o.x0 !== undefined) {
      const k = clamp(o.t / 100, 0, 1);
      return [mix(o.x0, o.x, k), mix(o.y0, o.y, k) - Math.sin(k * Math.PI) * 18, 1.2 + k];
    }
    const p = nearness(o);
    return [112 + (o.x - 112) * p, HZ + (o.y - HZ) * p, 2.6 * p];
  };
function stepDrop(b, o, m) {
  o.t++;
  const last = o.x0 === undefined ? 138 : 230,
    from = o.x0 === undefined ? 122 : 70;
  if (o.t > last) {
    o.dead = 1;
    return;
  }
  if (o.t < from) return;
  const [x, y] = dropAt(o);
  if (Math.abs(x - m.x) > 25 || Math.abs(y - heart(m)) > 27) return;
  o.dead = 1;
  if (o.k === 'mint') {
    add(20);
    Snd.sfx('tick');
    burst(x, y, ['#fcfcfc', '#e8283c'], 4, 1.2);
  } else if (o.k === 'present') takeGift({ x, y });
  else if (b.gun < 3) {
    b.gun++;
    Snd.sfx('power');
    pop(m.x, m.y - 50, 'ONE MORE LIGHT GUN', '#fcd840');
    burst(x, y, BULB, 16, 2);
  } else {
    add(1000);
    Snd.sfx('gift');
    pop(m.x, m.y - 50, '1000', '#fcd840');
  }
}
// ---------- the boss ----------
// Every boss is covered in lights. Shoot them all out and it goes down. trick: how it fights back, and each
// one is different.
// drops: one, then one on each side. nuts: three across, so go over or under. ram: slows you with snow, then
// charges. chase: three quick ones, each aimed at where you are by then.
const CHIEFS = [
  {
    k: 'mother',
    name: 'THE GINGERBREAD SHIP',
    trick: 'drops',
    at: [
      [-36, 16],
      [36, 16],
      [-18, 22],
      [18, 22],
      [0, 24],
      [0, -30],
    ],
  },
  {
    k: 'giant',
    name: 'THE BIG NUTCRACKER',
    trick: 'nuts',
    at: [
      [-22, -28],
      [22, -28],
      [-34, 22],
      [34, 22],
      [0, -40],
      [0, 34],
    ],
  },
  {
    k: 'frost',
    name: 'FROSTBITE',
    trick: 'ram',
    at: [
      [-32, 4],
      [32, 4],
      [-16, -26],
      [16, -26],
      [0, 34],
      [0, -44],
    ],
  },
  {
    k: 'dark',
    name: 'THE DARK BAUBLE',
    trick: 'chase',
    at: [
      [-34, 0],
      [34, 0],
      [-17, 3],
      [17, 3],
      [0, 30],
      [0, -24],
    ],
  },
];
function callChief(b, i) {
  const B = CHIEFS[i],
    n = Math.min(6, G.game ? 3 + Math.ceil(G.round / 3) : 5),
    hp = G.game ? 9 + Math.min(12, G.round * 1.5) : 12;
  b.boss = {
    boss: 1,
    ...B,
    x: 112,
    y: HZ,
    q: 0.3,
    e: 0,
    t: 0,
    rest: 110,
    all: n,
    line: [],
    balls: Array.from({ length: n }, (_, k) => ({
      ball: 1,
      i: k,
      hp,
      c: BULB[k % 5],
      x: -99,
      y: -99,
      flash: 0,
    })),
  };
  b.lock = null;
  if (!teach('chief')) say(B.name, 'SHOOT OUT THE LIGHTS', '#ff4458');
  Snd.sfx('alarm');
}
function stepChief(b, V) {
  const w = b.boss,
    m = b.me,
    left = w.balls.filter(o => !o.gone).length;
  w.t += V;
  for (const o of w.line)
    if ((o.wait -= V) <= 0) {
      o.dead = 1;
      throwAt(b, o.k, w.x, w.y, clamp(m.x, 26, 198), clamp(heart(m), 150, 246), { why: w.name });
      Snd.sfx('throw');
    }
  w.line = w.line.filter(o => !o.dead);
  if (w.flash > 0) w.flash--;
  if (w.down) {
    w.vy += 0.1;
    w.y += w.vy;
    w.a += 0.07;
    if (++w.down === 60 && !b.won) {
      b.won = 1;
    }
    return;
  }
  if (w.e < 1) {
    w.e += V / 90;
    const k = easeOut(clamp(w.e, 0, 1));
    w.q = mix(0.3, 1, k);
    w.x = 112;
    w.y = mix(HZ, 116, k);
  } else if (w.ram) {
    const o = w.ram,
      k = clamp(o.t / o.time, 0, 1);
    w.x = mix(o.x0, o.x, k);
    w.y = mix(o.y0, o.y, k * k);
    w.q = mix(1, 1.7, k * k);
    if (o.dead) {
      w.ram = null;
      w.e = 0;
      w.rest = 60;
    }
  } else {
    w.q = 1;
    const s = w.t * 0.014;
    w.x += (112 + Math.sin(s) * 54 - w.x) * 0.08;
    w.y += (114 + Math.sin(s * 2.1) * 14 - w.y) * 0.08;
    if (w.wind > 0) {
      if (--w.wind <= 0) trickOf(b, w, left);
    } else if ((w.rest -= V) <= 0 && !b.inbound.length && !w.line.length) {
      w.wind = 36;
    }
  }
  for (const o of w.balls) {
    if (o.flash > 0) o.flash--;
    o.x = w.x + w.at[o.i][0] * w.q;
    o.y = w.y + w.at[o.i][1] * w.q;
  }
}
function trickOf(b, w, left) {
  const m = b.me,
    x = m.x,
    y = heart(m),
    at = (k, dx = 0, dy = 0, wait = 0) =>
      throwAt(b, k, w.x, w.y, clamp(x + dx, 26, 198), clamp(y + dy, 150, 246), { t: -wait, why: w.name }),
    late = left <= Math.ceil(w.all / 2);
  w.rest = late ? 56 : 84;
  if (w.trick === 'ram') {
    if (w.slowed) {
      w.slowed = 0;
      w.ram = throwAt(b, 'ram', w.x, w.y, x, y, { why: w.name });
      Snd.sfx('alarm');
    } else {
      w.slowed = 1;
      w.rest = 10;
      at('snowball');
      if (late) at('snowball', x > 112 ? -46 : 46);
      Snd.sfx('throw');
    }
    return;
  }
  if (w.trick === 'nuts') {
    at('walnut', -52);
    at('walnut');
    at('walnut', 52);
  } else if (w.trick === 'chase') {
    w.line = Array.from({ length: late ? 4 : 3 }, (_, i) => ({ k: 'bauble', wait: i * 24 }));
    return;
  } else if (late) {
    at('gumdrop', -34);
    at('gumdrop', 34);
  } else at('gumdrop');
  Snd.sfx('throw');
}
function popOne(b, o) {
  const w = b.boss,
    left = w.balls.filter(q => !q.gone).length - 1;
  o.gone = 1;
  b.lock = b.lock === o ? null : b.lock;
  add(1000);
  G.shake = 8;
  Snd.sfx('smash');
  b.booms.push({ x: o.x, y: o.y, t: 0, r: 20 });
  burst(o.x, o.y, [o.c, '#fcfcfc', '#fcd840'], 20, 2.6);
  w.flash = 14;
  if (left > 0) {
    pop(o.x, o.y - 14, left > 1 ? left + ' LIGHTS LEFT' : 'ONE LIGHT LEFT', '#fcd840');
    return;
  }
  w.down = 1;
  w.vy = -2;
  w.a = 0;
  b.inbound.forEach(q => {
    q.dead = q.quiet = 1;
  });
  add(3000);
  Snd.sfx('smash');
  G.shake = 14;
  for (let i = 0; i < 6; i++) b.booms.push({ x: w.x + R(-34, 34), y: w.y + R(-34, 34), t: -i * 5, r: 26 });
  burst(w.x, w.y, BULB, 50, 3.4);
  w.line = [];
  say('IT IS GOING DOWN', G.game ? '3000 POINTS' : 'NEXT STOP, HOME', '#54e868');
}
SCENES.sky = {
  start: laySky,
  step: stepSky,
  draw: drawSky,
  tense: () => !!bw.boss && !bw.boss.down && bw.boss.balls.filter(o => !o.gone).length < 3,
  spot() {
    const b = bw;
    Object.assign(b.me, { x: 112, y: 236, vx: 0, vy: 0, stun: 0 });
    b.inbound = [];
    b.shots = [];
    b.mega = null;
    b.lock = null;
    b.cool = 120;
    if (b.boss) {
      b.boss.wind = 0;
      b.boss.rest = 120;
      b.boss.ram = null;
      b.boss.line = [];
      b.boss.slowed = 0;
      if (b.boss.e >= 1) b.boss.q = 1;
    }
    for (const d of b.foes) {
      if (d.does === 'dive') d.dead = 1;
      if (d.does === 'wind') d.does = 'hold';
    }
    spawnFrog(0);
    f.inv = 150;
    seatSky();
  },
  verb: () => 'Big shot',
  status() {
    const b = bw,
      m = b.me;
    if (b.won) return null;
    if (b.inbound.some(o => o.t > 0 && Math.abs(o.x - m.x) < o.r && Math.abs(o.y - heart(m)) < o.r))
      return { s: 'RED CORNERS! FLY AWAY', c: '#a83018', left: 1 };
    if (b.big >= 1)
      return { s: keysUsed ? 'BIG SHOT READY! PRESS X' : 'BIG SHOT READY! TAP IT', c: '#a02868', left: 1 };
    if (!b.lock && aims(b).length)
      return { s: b.boss ? 'PUT THE SIGHT ON A LIGHT' : 'PUT THE SIGHT ON A TOY', c: '#1b7a34', left: 1 };
    return null;
  },
  hud() {
    const b = bw,
      on = b.big >= 1;
    T8('BIG', 138, 14, on ? '#ff88e4' : '#c6cbdc');
    cx.fillStyle = '#34376e';
    cx.fillRect(166, 14, 54, 7);
    cx.fillStyle = on && (G.t >> 3) % 2 && !calm ? '#fcfcfc' : '#ff88e4';
    cx.fillRect(166, 14, Math.round(54 * b.big), 7);
  },
  part: () => (bw.boss ? 'THE BOSS' : 'PART ' + Math.min(3, 1 + G.heat)),
};

// ---------- drawing ----------
// This one game is drawn smooth instead of in big square dots: while it is on, the screen has four times as
// many dots each way (see sharp in draw.js).
// Every toy is painted once, large, and then stamped wherever it is needed at whatever size.
const INK = '#1c1034',
  arts = {},
  FINE = 4;
const blob = (x, a, b, rx, ry, c, edge = INK, w = 1.3) => {
  x.beginPath();
  x.ellipse(a, b, rx, ry, 0, 0, 7);
  x.fillStyle = c;
  x.fill();
  if (edge) {
    x.strokeStyle = edge;
    x.lineWidth = w;
    x.stroke();
  }
};
const shape = (x, d, c, edge = INK, w = 1.3) => {
  const p = new Path2D(d);
  x.fillStyle = c;
  x.fill(p);
  if (edge) {
    x.strokeStyle = edge;
    x.lineWidth = w;
    x.lineJoin = 'round';
    x.stroke(p);
  }
};
const ballOf = (x, a, b, r, lite, mid, dark) => {
  const g = x.createRadialGradient(a - r * 0.35, b - r * 0.4, r * 0.1, a, b, r);
  g.addColorStop(0, lite);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, dark);
  return g;
};
const fade = (x, y0, y1, ...cols) => {
  const g = x.createLinearGradient(0, y0, 0, y1);
  cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
  return g;
};
const eye = (x, a, b, r = 1.6) => {
  blob(x, a, b, r, r * 1.25, INK, null);
  blob(x, a - r * 0.3, b - r * 0.5, r * 0.4, r * 0.4, '#fff', null);
};
const leaf = (x, d) => {
  shape(
    x,
    `M${d * 11} 1 q${d * 4} -9 ${d * 9} -7 q${d * 1} 4 ${d * 5} 4 q${d * -2} 4 ${d * 1} 7 q${d * -6} 0 ${d * -7} 4 q${d * -5} -1 ${d * -8} -8z`,
    '#2fae62',
  );
  x.strokeStyle = '#1b7a44';
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(d * 13, 1);
  x.lineTo(d * 23, -1);
  x.stroke();
};
const bulbOn = (x, a, b, c, r = 2.6) => {
  blob(x, a, b, r, r, c, INK, 0.8);
  blob(x, a - r * 0.3, b - r * 0.35, r * 0.35, r * 0.35, '#fff', null);
};
const ORNC = [
  ['#ff9aa4', '#ee3348', '#8c1030'],
  ['#a4f0b0', '#2fb85c', '#0c5c34'],
  ['#ffe9a0', '#f4bc38', '#a86810'],
  ['#a8ccff', '#3f78ec', '#1c3890'],
  ['#ffc0ec', '#ea5cbc', '#8c2474'],
];
const PAINT = {
  orn(x, n) {
    leaf(x, -1);
    leaf(x, 1);
    const [a, b, c] = ORNC[n];
    x.fillStyle = '#e8b83c';
    blob(x, 0, -14.5, 2.6, 2.6, 'rgba(0,0,0,0)', '#c8942c', 1.4);
    shape(x, 'M-3.6 -13.5h7.2v4h-7.2z', '#f0c850');
    blob(x, 0, 1, 11.5, 11.5, ballOf(x, 0, 1, 11.5, a, b, c));
    x.save();
    x.beginPath();
    x.arc(0, 1, 10.8, 0, 7);
    x.clip();
    x.strokeStyle = 'rgba(255,255,255,.75)';
    x.lineWidth = 1.8;
    x.beginPath();
    x.moveTo(-13, 3);
    for (let i = 0; i < 9; i++) x.lineTo(-11 + i * 3, i % 2 ? 5.5 : 0.5);
    x.stroke();
    x.restore();
    blob(x, -4, -4, 2.6, 1.8, 'rgba(255,255,255,.85)', null);
  },
  plane(x) {
    for (const y of [-9, 5]) {
      shape(x, `M-21 ${y} q0 -2.5 3 -2.5 h36 q3 0 3 2.5 q0 2.5 -3 2.5 h-36 q-3 0 -3 -2.5z`, '#e8384c');
      for (const a of [-15, -9, 9, 15]) shape(x, `M${a - 1.6} ${y - 2} h3.2 v4 h-3.2z`, '#fff', null);
    }
    x.strokeStyle = '#6c4a38';
    x.lineWidth = 1.4;
    for (const a of [-14, 14]) {
      x.beginPath();
      x.moveTo(a, -6.5);
      x.lineTo(a, 2.5);
      x.stroke();
    }
    for (const d of [-1, 1]) {
      x.beginPath();
      x.moveTo(d * 4, 6);
      x.lineTo(d * 7, 12);
      x.stroke();
      blob(x, d * 7, 13, 3, 3, '#3a3450');
    }
    blob(x, 0, -1, 9.5, 9.5, ballOf(x, 0, -1, 9.5, '#fff4c4', '#f4c040', '#b07814'));
    eye(x, -3.6, -3.4, 1.7);
    eye(x, 3.6, -3.4, 1.7);
    blob(x, 0, 2, 2.6, 2.6, '#c8d0e4');
    x.strokeStyle = INK;
    x.lineWidth = 1.2;
    x.beginPath();
    x.arc(0, 3, 5.4, 0.5, 2.6);
    x.stroke();
  },
  globe(x) {
    leaf(x, -1);
    leaf(x, 1);
    shape(x, 'M-9 9 h18 l2.5 6 h-23z', fade(x, 9, 15, '#f8d868', '#b87c1c'));
    blob(x, 0, -1, 12, 12, ballOf(x, 0, -1, 12, '#f4fcff', '#9cd8f8', '#4c90c8'));
    shape(x, 'M-10 5 q10 -5 20 0 q-3 6 -10 6 q-7 0 -10 -6z', '#fff', null);
    shape(x, 'M-2.6 -5 h5.2 v3 h-5.2z', '#2fae62', INK, 0.8);
    blob(x, 0, 1.4, 3.6, 4.4, '#ffd83c', INK, 0.9);
    for (const [a, b] of [
      [-7, -4],
      [6, -6],
      [-4, -9],
      [8, 1],
      [-8, 2],
      [3, -10],
    ])
      blob(x, a, b, 0.9, 0.9, '#fff', null);
    blob(x, -5, -6, 3, 1.8, 'rgba(255,255,255,.8)', null);
  },
  ginger(x) {
    blob(x, 0, -6, 10, 9.5, ballOf(x, 0, -6, 10, '#e4fbff', '#a8e0f4', '#5cacd4'));
    blob(x, 0, -5, 6, 6.4, '#b8713a', INK, 1);
    eye(x, -2.3, -6.4, 1.2);
    eye(x, 2.3, -6.4, 1.2);
    x.strokeStyle = '#fff';
    x.lineWidth = 1.1;
    x.beginPath();
    x.arc(0, -5, 3.2, 0.5, 2.6);
    x.stroke();
    blob(x, -4, -11, 2.6, 1.3, 'rgba(255,255,255,.8)', null);
    blob(x, 0, 4, 20, 7.5, fade(x, -4, 12, '#d89454', '#9c5a28'));
    x.strokeStyle = '#fff';
    x.lineWidth = 1.8;
    x.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * (1 - i / 16),
        q = i % 2 ? 17.4 : 15;
      x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, 4 + Math.sin(a) * q * 0.33);
    }
    x.stroke();
    [-13, -6.5, 0, 6.5, 13].forEach((a, i) => bulbOn(x, a, 4.6 - Math.abs(a) * 0.1, BULB[i], 2));
    shape(x, 'M-6 11 h12 l-3 4 h-6z', '#7c4420');
  },
  robot(x) {
    for (const d of [-1, 1]) {
      shape(x, `M${d * 7} 12 l${d * 3} 8 l${d * 3} -8z`, '#fc9c28', null);
      shape(x, `M${d * 8.4} 12 l${d * 1.6} 5 l${d * 1.6} -5z`, '#fff4a0', null);
      shape(x, `M${d * 9} 1 h${d * 6} v9 h${d * -6}z`, '#e8384c');
    }
    shape(x, 'M-9 0 h18 v13 h-18z', fade(x, 0, 13, '#b8c4dc', '#6c7898'));
    blob(x, 0, 6.5, 3.8, 3.8, '#fff', INK, 1);
    x.strokeStyle = '#e8384c';
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(0, 6.5);
    x.lineTo(2.2, 4.2);
    x.stroke();
    shape(x, 'M-11 -14 h22 v13 h-22z', fade(x, -14, -1, '#dce4f4', '#8894b4'));
    x.strokeStyle = INK;
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(0, -14);
    x.lineTo(0, -19);
    x.stroke();
    blob(x, 0, -19.5, 2.2, 2.2, '#ff4458', INK, 1);
    for (const d of [-1, 1]) {
      blob(x, d * 5, -9, 3, 3, '#5cf0d0', INK, 1);
      blob(x, d * 5, -9, 1.2, 1.2, INK, null);
      blob(x, d * 12, -7.5, 1.8, 2.6, '#f4c040', INK, 1);
    }
    x.strokeStyle = INK;
    x.lineWidth = 1;
    x.beginPath();
    for (let a = -5; a < 6; a += 2.5) {
      x.moveTo(a, -4.6);
      x.lineTo(a, -2.6);
    }
    x.stroke();
  },
  nut(x) {
    shape(x, 'M-5 17 l5 11 l5 -11z', '#fc9c28', null);
    shape(x, 'M-2.6 17 l2.6 7 l2.6 -7z', '#fff4a0', null);
    shape(x, 'M-12 6 q12 -5 24 0 v12 h-24z', fade(x, 4, 18, '#f04458', '#a01c38'));
    shape(x, 'M-1.4 4 h2.8 v14 h-2.8z', '#fff', null);
    for (const d of [-1, 1]) {
      shape(x, `M${d * 9} 4 h${d * 7} q${d * 1} 5 ${d * -1} 6 h${d * -6}z`, '#f4c040');
      for (const y of [8, 13]) blob(x, d * 4.6, y, 1.1, 1.1, '#f4c040', null);
    }
    shape(x, 'M-9 -10 h18 v14 q-9 4 -18 0z', '#fbd0a4');
    shape(x, 'M-10 -26 h20 l-1.4 15 h-17.2z', fade(x, -26, -11, '#4c4468', '#28203c'));
    shape(x, 'M-11 -12.4 h22 v3.4 h-22z', '#f4c040');
    blob(x, 0, -19, 2.8, 2.8, '#f04458', '#f4c040', 1.2);
    eye(x, -4.2, -5.2, 1.6);
    eye(x, 4.2, -5.2, 1.6);
    x.strokeStyle = INK;
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(-7, -8.4);
    x.lineTo(-2, -7);
    x.moveTo(7, -8.4);
    x.lineTo(2, -7);
    x.stroke();
    shape(x, 'M-7 -1.6 q3.5 -3 7 0 q3.5 -3 7 0 q-3 2.4 -7 1.4 q-4 1 -7 -1.4z', '#fff', INK, 0.9);
    shape(x, 'M-5 .6 h10 v4 h-10z', '#fff', INK, 0.9);
    x.beginPath();
    for (let a = -2.5; a < 5; a += 2.5) {
      x.moveTo(a, 0.6);
      x.lineTo(a, 4.6);
    }
    x.lineWidth = 0.8;
    x.stroke();
  },
  snowball(x) {
    blob(x, 0, 0, 8, 8, ballOf(x, 0, 0, 8, '#fff', '#e4f0fc', '#8cb4dc'));
  },
  gumdrop(x) {
    shape(
      x,
      'M-8 6 q0 -14 8 -14 q8 0 8 14 q-8 3 -16 0z',
      ballOf(x, 0, 0, 11, '#c4ffb0', '#4cc85c', '#1c7834'),
    );
    for (const [a, b] of [
      [-3, -2],
      [2, -4],
      [4, 2],
      [-1, 3],
      [-5, 3],
    ])
      blob(x, a, b, 0.8, 0.8, '#fff', null);
  },
  gear(x) {
    x.fillStyle = INK;
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate(i * 0.7854);
      x.fillRect(-2.6, -9.6, 5.2, 5);
      x.fillStyle = '#c8d0e4';
      x.fillRect(-1.6, -8.6, 3.2, 4);
      x.fillStyle = INK;
      x.restore();
    }
    blob(x, 0, 0, 6.4, 6.4, ballOf(x, 0, 0, 6.4, '#f4f8ff', '#b0bcd4', '#68748c'));
    blob(x, 0, 0, 2.4, 2.4, INK, null);
  },
  walnut(x) {
    blob(x, 0, 0, 8, 9, ballOf(x, 0, 0, 9, '#f4cc94', '#b87c3c', '#6c3c14'));
    x.strokeStyle = '#6c3c14';
    x.lineWidth = 1.1;
    x.beginPath();
    x.moveTo(0, -8.6);
    x.lineTo(0, 8.6);
    for (const d of [-1, 1]) {
      x.moveTo(d * 3, -6);
      x.quadraticCurveTo(d * 6, -1, d * 3, 3);
      x.moveTo(d * 2, 1);
      x.quadraticCurveTo(d * 5, 4, d * 3, 7);
    }
    x.stroke();
  },
  bauble(x) {
    shape(x, 'M-2.4 -10.6 h4.8 v3 h-4.8z', '#f0c850', INK, 1);
    blob(x, 0, 0, 8, 8, ballOf(x, 0, 0, 8, '#ffb0b8', '#e02840', '#5c0c24'));
    blob(x, -2.6, -3, 2, 1.4, 'rgba(255,255,255,.85)', null);
  },
  giftbox(x) {
    shape(x, 'M-8 -4 h16 v12 h-16z', '#2cc8b0');
    shape(x, 'M-9.4 -7 h18.8 v4.4 h-18.8z', '#48e4c8');
    shape(x, 'M-1.8 -7 h3.6 v15 h-3.6z', '#f04458', null);
    for (const d of [-1, 1]) blob(x, d * 3.4, -9.4, 3.4, 2.4, '#f04458', INK, 1);
  },
  mint(x) {
    blob(x, 0, 0, 7, 7, '#fff', INK, 1);
    x.save();
    x.beginPath();
    x.arc(0, 0, 6.4, 0, 7);
    x.clip();
    x.fillStyle = '#ee3348';
    for (let i = 0; i < 5; i++) {
      x.rotate(1.2566);
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(5, -1, 8, -6);
      x.lineTo(9, 0);
      x.quadraticCurveTo(5, 2, 0, 0);
      x.fill();
    }
    x.restore();
  },
  lightgun(x) {
    shape(x, 'M-4.4 -11 h8.8 v6 h-8.8z', '#2fae62');
    shape(x, 'M-5.4 -5 q-3 8 5.4 14 q8.4 -6 5.4 -14z', ballOf(x, 0, 0, 10, '#fffbd0', '#ffd83c', '#e08c14'));
    blob(x, -2, -1, 1.4, 2.6, 'rgba(255,255,255,.9)', null);
  },
  // the sleigh from behind, with Croak in it: the same frog, hat and stripes as in the rest of the game
  ship(x) {
    for (const d of [-1, 1]) {
      x.strokeStyle = INK;
      x.lineWidth = 4.4;
      x.lineCap = 'round';
      const run = () => {
        x.beginPath();
        x.moveTo(d * 13, -1);
        x.quadraticCurveTo(d * 21, -4, d * 20, -16);
        x.quadraticCurveTo(d * 19.6, -22, d * 16.6, -21);
        x.stroke();
      };
      run();
      x.strokeStyle = '#f4c040';
      x.lineWidth = 2.4;
      run();
    }
    for (const d of [-1, 1]) {
      blob(x, d * 8.6, -34, 4.6, 4.6, '#54c84c');
    }
    shape(
      x,
      'M-11 -30 q0 -7 11 -7 q11 0 11 7 q1 9 -11 9 q-12 0 -11 -9z',
      fade(x, -37, -21, '#66d85c', '#2f9c3c'),
    );
    shape(x, 'M-9.4 -22 q9.4 4 18.8 0 l2 14 h-22.8z', '#fff');
    for (const y of [-18.4, -13.2])
      shape(x, `M-10.4 ${y} q10.4 4 20.8 0 v2.6 q-10.4 4 -20.8 0z`, '#4c4c84', null);
    shape(
      x,
      'M-10.6 -35.6 q-1 -12 9 -13 q8 -.6 13 5.6 q3 3.4 2.4 6.4 l-4 -1 q1.4 2 .8 3z',
      fade(x, -49, -34, '#ff5c6c', '#cc1c38'),
    );
    blob(x, 13.6, -36, 3.2, 3.2, '#fff');
    shape(x, 'M-12 -37.4 q12 5.4 23.4 0 q2.4 2.4 .6 5 q-12.4 5.4 -24.6 0 q-2 -2.4 .6 -5z', '#fff');
    shape(
      x,
      'M-17 -14 q17 7.4 34 0 q2 10 -3.4 15 q-13.6 4.6 -27.2 0 q-5.4 -5 -3.4 -15z',
      fade(x, -14, 4, '#ff5468', '#a81434'),
    );
    shape(x, 'M-18 -15.6 q18 8 36 0 v3.6 q-18 8 -36 0z', fade(x, -15, -8, '#ffe488', '#d8941c'));
    shape(x, 'M-6 -2.6 h12 v3.4 h-12z', '#f4c040', INK, 1);
    for (const d of [-1, 1]) {
      blob(x, d * 9, 1, 3.2, 3.2, '#3a3450');
      blob(x, d * 9, 1, 1.8, 1.8, '#ffe488', null);
    }
  },
  gunA(x) {
    shape(x, 'M-2.6 -7 h5.2 v11 h-5.2z', '#2fae62');
    blob(x, 0, -8, 3.2, 4, ballOf(x, 0, -8, 4, '#fffbd0', '#ffd83c', '#e08c14'));
  },
  gunB(x) {
    shape(x, 'M-2.6 -7 h5.2 v11 h-5.2z', '#2fae62');
    blob(x, 0, -8, 3.2, 4, ballOf(x, 0, -8, 4, '#ffd8e0', '#ff4c60', '#a81434'));
  },
  // the four bosses. Their lights are drawn on top, because those go out.
  mother(x) {
    shape(x, 'M-30 2 L-30 -20 L0 -44 L30 -20 L30 2z', fade(x, -44, 2, '#d89454', '#a8622c'));
    shape(x, 'M-38 -16 L0 -48 L38 -16 L33 -10 L0 -37 L-33 -10z', '#fff');
    x.strokeStyle = '#fff';
    for (const d of [-1, 1]) {
      shape(x, `M${d * 14 - 6} -16 h12 v12 h-12z`, '#ffe488');
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(d * 14, -16);
      x.lineTo(d * 14, -4);
      x.moveTo(d * 14 - 6, -10);
      x.lineTo(d * 14 + 6, -10);
      x.stroke();
    }
    blob(x, 0, 10, 50, 18, fade(x, -8, 28, '#dc9a58', '#8c4c20'), INK, 1.8);
    x.lineWidth = 3;
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI * (1 - i / 30),
        q = i % 2 ? 46 : 41;
      x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, 10 + Math.sin(a) * q * 0.34);
    }
    x.stroke();
    shape(x, 'M-16 26 h32 l-8 9 h-16z', '#6c3818');
    eye(x, -10, 6, 3.4);
    eye(x, 10, 6, 3.4);
    x.strokeStyle = INK;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-17, 0);
    x.lineTo(-6, 2.6);
    x.moveTo(17, 0);
    x.lineTo(6, 2.6);
    x.stroke();
  },
  giant(x) {
    shape(x, 'M-42 18 q42 -16 84 0 l5 24 q-47 12 -94 0z', fade(x, 10, 46, '#f04458', '#8c1430'));
    shape(x, 'M-3 12 h6 v33 h-6z', '#fff', null);
    for (const d of [-1, 1]) {
      blob(x, d * 36, 21, 13, 7, fade(x, 14, 28, '#ffe488', '#c8881c'));
      blob(x, d * 14, 31, 2.6, 2.6, '#f4c040');
    }
    shape(x, 'M-25 -16 h50 v26 q-25 14 -50 0z', fade(x, -16, 18, '#fcdcb4', '#ecae78'));
    shape(x, 'M-28 -56 h56 l-4 40 h-48z', fade(x, -56, -16, '#544a78', '#241c38'));
    shape(x, 'M-31 -22 h62 v8 h-62z', fade(x, -22, -14, '#ffe488', '#c8881c'));
    eye(x, -11, -5, 4);
    eye(x, 11, -5, 4);
    x.strokeStyle = INK;
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(-19, -13);
    x.lineTo(-5, -9);
    x.moveTo(19, -13);
    x.lineTo(5, -9);
    x.stroke();
    shape(x, 'M-19 4 q9.5 -8 19 0 q9.5 -8 19 0 q-8 7 -19 4 q-11 3 -19 -4z', '#fff');
    shape(x, 'M-13 9 h26 v9 h-26z', '#fff');
    x.lineWidth = 1.4;
    x.beginPath();
    for (let a = -7.8; a < 13; a += 5.2) {
      x.moveTo(a, 9);
      x.lineTo(a, 18);
    }
    x.stroke();
  },
  frost(x) {
    blob(x, 0, 6, 36, 34, ballOf(x, 0, 6, 36, '#ffffff', '#dcecfa', '#7ca4d0'), INK, 1.8);
    for (let i = -3; i < 4; i++)
      shape(
        x,
        `M${i * 9 - 4} 30 l4 ${15 - Math.abs(i) * 2} l4 ${-15 + Math.abs(i) * 2}z`,
        '#bce4fc',
        '#4c84b8',
        1,
      );
    shape(x, 'M-34 -20 q34 -10 68 0 q2 7 -2 8 q-32 -8 -64 0 q-4 -1 -2 -8z', '#2c2444');
    shape(x, 'M-22 -56 h44 l3 35 q-25 -6 -50 0z', fade(x, -56, -20, '#4c4470', '#211a38'));
    shape(x, 'M-24.4 -31 q24.4 -5 48.8 0 l.6 8 q-25 -5 -50 0z', '#e8384c');
    eye(x, -13, -1, 4.4);
    eye(x, 13, -1, 4.4);
    x.strokeStyle = INK;
    x.lineWidth = 3.4;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-22, -11);
    x.lineTo(-7, -6);
    x.moveTo(22, -11);
    x.lineTo(7, -6);
    x.stroke();
    shape(x, 'M-4 6 q12 -2 22 9 q-14 3 -22 -1z', '#fc8c28');
    for (const [a, b] of [
      [-15, 20],
      [-8, 24],
      [0, 25],
      [8, 24],
      [15, 20],
    ])
      blob(x, a, b, 2.2, 2.2, INK, null);
  },
  dark(x) {
    shape(x, 'M-9 -50 h18 v10 h-18z', fade(x, -50, -40, '#ffe488', '#a8701c'));
    blob(x, 0, -54, 6, 5, 'rgba(0,0,0,0)', '#d8a030', 2.6);
    blob(x, 0, 0, 43, 43, ballOf(x, 0, 0, 43, '#8c86b4', '#443c6c', '#14102a'), INK, 2);
    x.save();
    x.beginPath();
    x.arc(0, 0, 42, 0, 7);
    x.clip();
    x.fillStyle = '#120e24';
    x.fillRect(-44, -3, 88, 7);
    x.strokeStyle = 'rgba(180,172,220,.28)';
    x.lineWidth = 1;
    for (const y of [-28, -18, -9, 12, 21, 31]) {
      x.beginPath();
      x.ellipse(0, y, 44, 4, 0, 0, 3.14);
      x.stroke();
    }
    x.fillStyle = 'rgba(255,220,120,.75)';
    const q = rnd(12);
    for (let i = 0; i < 60; i++) {
      const a = q() * 84 - 42,
        b = q() * 84 - 42;
      if (Math.abs(b) > 6) x.fillRect(a, b, 1.4, 1);
    }
    x.restore();
    blob(x, -15, -19, 11, 10, ballOf(x, -12, -16, 12, '#28203c', '#544a80', '#7c74a8'), INK, 1.4);
    blob(x, -15, -19, 3, 3, '#ff4458', null);
    blob(x, 20, -27, 7, 4, 'rgba(255,255,255,.18)', null);
  },
  // along the way
  house(x, n) {
    const [a, b, c] = [
      ['#a8485c', '#7c3048', '#ffd878'],
      ['#3f7c9c', '#2c5878', '#ffe49c'],
      ['#b0783c', '#84542c', '#ffd060'],
      ['#6c54a0', '#4c3a78', '#ffe08c'],
    ][n];
    shape(x, 'M10 0 V-24 L24 -29 V-4z', b, INK, 0.8);
    shape(x, 'M-20 0 V-22 L-5 -36 L10 -22 V0z', a, INK, 0.8);
    shape(x, 'M-23 -20 L-5 -38 L13 -20 L10.4 -18 L-5 -33 L-20.4 -18z', '#f4f8ff', null);
    shape(x, 'M-5 -38 L9 -43 L27 -27 L13 -20z', '#dce6f8', null);
    for (const [i, j, w, h] of [
      [-15, -17, 7, 8],
      [-2, -17, 7, 8],
    ])
      shape(x, `M${i} ${j} h${w} v${h} h${-w}z`, c, INK, 0.7);
    shape(x, 'M-8 0 v-7 h6 v7z', '#3c2030', null);
    shape(x, 'M15 -19 l5 -1.6 v7 l-5 1.6z', c, null);
    for (let i = 0; i < 6; i++) blob(x, -18 + i * 5.4, -18.6 + (i % 2), 1, 1, BULB[i % 5], null);
  },
  pine(x) {
    shape(x, 'M-2.4 0 v-7 h4.8 v7z', '#4c3020', null);
    for (const [y, w] of [
      [-5, 15],
      [-15, 12],
      [-24, 8.6],
    ]) {
      shape(x, `M${-w} ${y} L0 ${y - 17} L${w} ${y} q${-w} 4 ${-2 * w} 0z`, '#1f6c58', INK, 0.8);
      shape(
        x,
        `M${-w * 0.5} ${y - 8.4} L0 ${y - 17} L${w * 0.5} ${y - 8.4} q${-w * 0.25} 3 ${-w * 0.5} 0 q${-w * 0.25} 3 ${-w * 0.5} 0z`,
        '#f4fcff',
        null,
      );
    }
  },
  puff(x) {
    for (const [a, b, r] of [
      [-15, 2, 11],
      [0, -5, 15],
      [16, 1, 12],
      [-4, 5, 13],
      [9, 6, 11],
    ]) {
      const g = x.createRadialGradient(a, b - r * 0.4, r * 0.1, a, b, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.6, '#d8dcfa');
      g.addColorStop(1, 'rgba(168,168,224,0)');
      blob(x, a, b, r, r, g, null);
    }
  },
  spark(x, n) {
    const c = BULB[n],
      g = x.createRadialGradient(0, 0, 0, 0, 0, 10);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, c);
    g.addColorStop(0.55, c + '88');
    g.addColorStop(1, c + '00');
    blob(x, 0, 0, 10, 10, g, null);
  },
};
const ROOMY = {
  mother: [104, 100],
  giant: [100, 116],
  frost: [82, 116],
  dark: [92, 114],
  ship: [48, 62],
  house: [58, 48],
  pine: [36, 48],
  puff: [58, 38],
  plane: [46, 38],
  nut: [40, 62],
};
function artOf(k, n = 0) {
  const id = k + n;
  if (arts[id]) return arts[id];
  const [w, h] = ROOMY[k] || [54, 48],
    z = 8,
    [c, x] = mk(w * z, h * z),
    up = { ship: 26, house: 22, pine: 21 }[k] || 0;
  x.scale(z, z);
  x.translate(w / 2, h / 2 + up);
  PAINT[k](x, n);
  return (arts[id] = { c, w, h, up });
}
// Stamp one at x, y. s: how big. a: turned how far.
function stamp(k, x, y, s = 1, a = 0, n = 0, lean = 1) {
  const A = artOf(k, n);
  cx.save();
  cx.imageSmoothingEnabled = true;
  cx.translate(x, y);
  if (a) cx.rotate(a);
  if (lean !== 1) cx.scale(lean, 1);
  cx.drawImage(A.c, (-A.w * s) / 2, (-A.h / 2 - A.up) * s, A.w * s, A.h * s);
  cx.restore();
}
function glow(x, y, r, n) {
  stamp('spark', x, y, r / 10, 0, n);
}
// Corners around something: green is his aim, red is where something will land.
function corners(x, y, r, c, w = 2) {
  cx.strokeStyle = c;
  cx.lineWidth = w;
  cx.lineJoin = cx.lineCap = 'round';
  const n = r * 0.55;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      cx.beginPath();
      cx.moveTo(x + i * (r - n), y + j * r);
      cx.lineTo(x + i * r, y + j * r);
      cx.lineTo(x + i * r, y + j * (r - n));
      cx.stroke();
    }
}
function drawShip(x, y, t, s = 1, lean = 0, guns = 1) {
  for (const d of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const k = (((t * 0.09 + i * 0.2) % 1) + 1) % 1;
      cx.globalAlpha = 1 - k;
      glow(
        x + d * 9 * s - lean * 40 * k * s,
        y + (3 + k * 30) * s,
        (6 - k * 3) * s,
        (i + (d > 0 ? 2 : 0)) % 5,
      );
    }
  cx.globalAlpha = 1;
  if (guns > 2)
    for (const d of [-1, 1]) stamp('gunB', x + d * 23 * s, y - 9 * s + d * 23 * lean * s, s, lean);
  stamp('ship', x, y, s, lean);
  if (guns > 1)
    for (const d of [-1, 1]) stamp('gunA', x + d * 15.4 * s, y - 15 * s + d * 15 * lean * s, s, lean);
}
function drawToy(d) {
  if (d.x < -60) return;
  const wob = calm ? 0 : Math.sin(G.t * 0.07 + d.i * 2) * 0.1,
    n = d.k === 'orn' ? d.c % 5 : 0;
  if (d.does === 'fall') return stamp(d.k, d.x, d.y, d.q, calm ? 0 : d.a, n);
  const x = d.x + (d.does === 'wind' && !calm ? Math.sin(G.t * 1.6) * 1.6 : 0);
  stamp(d.k, x, d.y, d.q * (d.flash > 0 ? 1.1 : 1), wob, n);
  if (d.k === 'plane') {
    cx.strokeStyle = 'rgba(255,255,255,.75)';
    cx.lineWidth = 1.6 * d.q;
    const a = calm ? 0.6 : G.t * 0.9;
    cx.beginPath();
    for (const e of [0, Math.PI]) {
      cx.moveTo(x, d.y + 2);
      cx.lineTo(x + Math.cos(a + e) * 12 * d.q, d.y + 2 + Math.sin(a + e) * 12 * d.q);
    }
    cx.stroke();
  }
  if (d.flash > 0) {
    cx.globalAlpha = 0.5;
    glow(d.x, d.y, 15 * d.q, 2);
    cx.globalAlpha = 1;
  }
  if (d.does === 'wind') T8('!', d.x + TOYS[d.k].r + 3, d.y - 16, '#ff4458', 0.5, 2);
}
function drawChief(w) {
  if (w.down) {
    if (w.y < H + 80) stamp(w.k, w.x, w.y, w.q, calm ? 0 : w.a);
    return;
  }
  const shake = w.wind > 0 || w.flash > 0 ? (calm ? 0 : Math.sin(G.t * 1.7) * 1.8) : 0;
  stamp(w.k, w.x + shake, w.y, w.q, calm ? 0 : Math.sin(w.t * 0.02) * 0.05);
  for (const o of w.balls) {
    const x = o.x + shake;
    if (x < -50) continue;
    if (o.gone) {
      blob(cx, x, o.y, 4.6 * w.q, 4.6 * w.q, '#241c38', INK, 1);
      if (!calm) {
        cx.globalAlpha = 0.4;
        blob(
          cx,
          x + Math.sin(G.t * 0.1 + o.i) * 2,
          o.y - 6 - ((G.t * 0.3 + o.i * 5) % 12),
          3,
          3,
          '#8c86b4',
          null,
        );
        cx.globalAlpha = 1;
      }
      continue;
    }
    glow(x, o.y, (o.flash ? 19 : 14) * w.q, o.i % 5);
    blob(cx, x, o.y, 6 * w.q, 6 * w.q, o.flash && (G.t >> 1) % 2 ? '#fff' : o.c, INK, 1.2);
    blob(cx, x - 2 * w.q, o.y - 2 * w.q, 1.8 * w.q, 1.8 * w.q, '#fff', null);
  }
  if (w.wind > 0) T8('!', w.x + 52, w.y - 34, '#ff4458', 0.5, 3);
}
function drawInbound(o) {
  if (o.t <= 0 || o.k === 'dive' || o.k === 'ram') return;
  const k = clamp(o.t / o.time, 0, 1),
    p = k * k * 0.6 + k * 0.4;
  stamp(o.k, mix(o.x0, o.x, p), mix(o.y0, o.y, p), mix(0.5, 2, k * k), calm ? 0 : o.t * 0.12);
}
function drawWarning(o) {
  if (o.t <= 0) return;
  const k = clamp(o.t / o.time, 0, 1);
  cx.globalAlpha = calm || k < 0.6 ? 1 : 0.55 + 0.45 * Math.sin(G.t * 0.7);
  corners(o.x, o.y, o.r + (1 - k) * 16, '#ff3c50', 3);
  cx.globalAlpha = 1;
}

// The four places. Each has a sky that sits still, and a ground, clouds or stars that rush past.
const skyArt = [];
function skyPic(z) {
  if (skyArt[z]) return skyArt[z];
  const ww = W + 40,
    [c, x] = mk(ww * 3, H * 3),
    q = rnd(z * 71 + 5);
  x.scale(3, 3);
  const dots = (n, y1, big = 1) => {
      for (let k = 0; k < n; k++) {
        x.globalAlpha = 0.35 + q() * 0.65;
        blob(
          x,
          q() * ww,
          24 + q() * (y1 - 24),
          (0.4 + q() * 0.7) * big,
          (0.4 + q() * 0.7) * big,
          '#fff',
          null,
        );
      }
      x.globalAlpha = 1;
    },
    moon = (a, b, r, lite, mid, edge) => {
      const g = x.createRadialGradient(a, b, r * 0.9, a, b, r * 2.4);
      g.addColorStop(0, edge + '66');
      g.addColorStop(1, edge + '00');
      blob(x, a, b, r * 2.4, r * 2.4, g, null);
      blob(x, a, b, r, r, ballOf(x, a, b, r, lite, mid, edge), null);
    };
  if (z === 0) {
    x.fillStyle = fade(x, 24, HZ, '#0e0a30', '#23175a', '#5c3484');
    x.fillRect(0, 0, ww, H);
    dots(80, HZ - 14);
    moon(166, 74, 22, '#fffaf0', '#e8dcf0', '#b4a0d4');
    for (const [a, b, r] of [
      [160, 68, 4],
      [174, 80, 5],
      [168, 88, 3],
    ])
      blob(x, a, b, r, r * 0.8, 'rgba(150,130,190,.35)', null);
    x.fillStyle = '#2c1c58';
    x.beginPath();
    x.moveTo(0, HZ + 2);
    for (let k = 0; k <= ww; k += 6) x.lineTo(k, HZ - 9 - Math.sin(k * 0.045) * 7 - Math.sin(k * 0.11) * 3);
    x.lineTo(ww, HZ + 2);
    x.fill();
  }
  if (z === 1) {
    x.fillStyle = fade(x, 24, HZ + 20, '#141c5c', '#3c3c94', '#a868b8', '#ffb09c');
    x.fillRect(0, 0, ww, H);
    dots(50, 90);
    moon(66, 78, 17, '#ffffff', '#fff0dc', '#ffc4a4');
    x.fillStyle = fade(x, HZ, H, '#d8b4dc', '#8c8cdc', '#5c64c0');
    x.fillRect(0, HZ, ww, H);
  }
  if (z === 2) {
    x.fillStyle = fade(x, 24, HZ, '#030c24', '#08283c', '#145c64');
    x.fillRect(0, 0, ww, H);
    dots(90, HZ - 20);
    for (const [y0, h, col] of [
      [84, 52, '70,240,160'],
      [66, 40, '110,250,210'],
      [100, 34, '170,120,250'],
    ])
      for (let k = 0; k < ww; k++) {
        const y = y0 + Math.sin(k * 0.032 + y0) * 13 + Math.sin(k * 0.09) * 3,
          g = x.createLinearGradient(0, y - h, 0, y);
        g.addColorStop(0, `rgba(${col},0)`);
        g.addColorStop(1, `rgba(${col},${0.16 + 0.1 * Math.sin(k * 0.21 + y0)})`);
        x.fillStyle = g;
        x.fillRect(k, y - h, 1.4, h);
      }
    for (const [a, w, h] of [
      [20, 60, 36],
      [86, 74, 48],
      [160, 66, 40],
      [236, 80, 50],
    ]) {
      shape(
        x,
        `M${a - w / 2} ${HZ + 2} L${a} ${HZ - h} L${a + w / 2} ${HZ + 2}z`,
        fade(x, HZ - h, HZ, '#3c7c94', '#143c54'),
        null,
      );
      shape(
        x,
        `M${a - w * 0.16} ${HZ - h * 0.68} L${a} ${HZ - h} L${a + w * 0.16} ${HZ - h * 0.68} l${-w * 0.08} 4 l${-w * 0.08} -4 l${-w * 0.08} 4z`,
        '#e4f8ff',
        null,
      );
    }
  }
  if (z === 3) {
    x.fillStyle = fade(x, 0, H, '#050314', '#120a34', '#0a0620');
    x.fillRect(0, 0, ww, H);
    for (const [a, b, r, col] of [
      [60, 90, 90, '120,50,190'],
      [210, 200, 110, '40,70,190'],
      [130, 250, 80, '180,50,130'],
    ]) {
      const g = x.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, `rgba(${col},.34)`);
      g.addColorStop(1, `rgba(${col},0)`);
      blob(x, a, b, r, r, g, null);
    }
    dots(170, H, 1.1);
    blob(x, 212, 78, 25, 25, ballOf(x, 212, 78, 25, '#ffd8e4', '#ec5474', '#7c1840'), null);
    x.save();
    x.beginPath();
    x.arc(212, 78, 25, 0, 7);
    x.clip();
    x.strokeStyle = 'rgba(255,255,255,.6)';
    x.lineWidth = 5;
    for (let k = -50; k < 60; k += 15) {
      x.beginPath();
      x.moveTo(190 + k, 48);
      x.quadraticCurveTo(222 + k, 74, 226 + k, 108);
      x.stroke();
    }
    x.restore();
    blob(x, 50, 190, 12, 12, ballOf(x, 50, 190, 12, '#c4ffd8', '#48b880', '#14583c'), null);
    x.strokeStyle = '#ffe08c';
    x.lineWidth = 2;
    x.beginPath();
    x.ellipse(50, 190, 21, 5, 0.25, 0, 7);
    x.stroke();
  }
  return (skyArt[z] = c);
}
// The ground: stripes that come at him, wider as they get close.
function drawGround(z, vx) {
  const [a, c, edge] = z === 0 ? ['#d4dcf4', '#c0c8e8', '#3c3464'] : ['#8cd4e4', '#74c0d8', '#4c98bc'],
    at = d => HZ + 55 / (d + 0.33);
  cx.fillStyle = a;
  cx.fillRect(-4, HZ, W + 8, H - HZ);
  cx.fillStyle = c;
  for (let n = 14; n > -1; n--) {
    const d = n - (bw.far % 1),
      y0 = at(Math.max(0, d + 0.5)),
      y1 = at(Math.max(0, d));
    cx.fillRect(-4, y0, W + 8, y1 - y0);
  }
  cx.fillStyle = fade(cx, HZ, HZ + 26, z ? 'rgba(20,92,100,.9)' : 'rgba(92,52,132,.9)', 'rgba(92,52,132,0)');
  cx.fillRect(-4, HZ, W + 8, 26);
  const road = (w, col) => {
    cx.fillStyle = col;
    cx.beginPath();
    cx.moveTo(vx - 1, HZ);
    cx.lineTo(vx + 1, HZ);
    cx.lineTo(vx + w, H + 4);
    cx.lineTo(vx - w, H + 4);
    cx.fill();
  };
  if (z === 0) {
    road(100, '#ffffff');
    road(92, edge);
    cx.fillStyle = '#ffe08c';
    for (let n = 12; n > -1; n--) {
      const d = n - (bw.far % 1);
      if (d < 0) continue;
      const y0 = at(d + 0.4),
        y1 = at(d),
        w0 = (y0 - HZ) * 0.018,
        w1 = (y1 - HZ) * 0.018;
      cx.beginPath();
      cx.moveTo(vx - w0, y0);
      cx.lineTo(vx + w0, y0);
      cx.lineTo(vx + w1, y1);
      cx.lineTo(vx - w1, y1);
      cx.fill();
    }
  } else {
    road(78, 'rgba(255,255,255,.22)');
    road(40, 'rgba(255,255,255,.2)');
  }
}
function roadside(z, vx) {
  for (let n = 9; n >= 0; n--) {
    const d = n - (bw.far % 1);
    if (d < -0.12) continue;
    const id = Math.floor(bw.far) + n,
      s = 1.5 / (d + 0.33),
      y = HZ + 36.6 * s;
    for (const e of [-1, 1]) {
      const v = (((id * 7 + (e > 0 ? 2 : 0)) % 4) + 4) % 4,
        x = vx + e * s * (z === 1 ? 78 + v * 14 : z === 2 ? 76 + v * 10 : 90);
      cx.globalAlpha = clamp((9 - d) * 0.5, 0, 1);
      if (z === 1) stamp('puff', x, y - 6 * s, s * (1.1 + v * 0.16));
      else if (z === 2) stamp('pine', x, y, s * (0.9 + v * 0.14));
      else stamp('house', x, y, s * 1.12, 0, v, -e);
    }
  }
  cx.globalAlpha = 1;
}
function cloudFloor(vx) {
  for (let n = 9; n >= 0; n--) {
    const d = n - (bw.far % 1);
    if (d < -0.05) continue;
    const id = Math.floor(bw.far) + n,
      s = 1.5 / (d + 0.33);
    cx.globalAlpha = clamp((9 - d) * 0.4, 0, 0.8);
    for (let k = -3; k < 4; k++)
      stamp('puff', vx + (k * 52 + ((id * 37) % 5) * 9) * s, HZ + 42 * s, s * 1.15);
  }
  cx.globalAlpha = 1;
}
function rushing() {
  cx.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const a = i * 2.399,
      k = (((i * 0.37 + bw.far * (0.4 + (i % 3) * 0.15)) % 1) + 1) % 1,
      q = k * k * 200,
      n = calm ? 0.1 : k * 9;
    cx.strokeStyle = i % 5 ? '#ffffff' : BULB[i % 4];
    cx.globalAlpha = Math.min(1, k * 1.6);
    cx.lineWidth = 0.4 + k * 1.3;
    cx.beginPath();
    cx.moveTo(112 + Math.cos(a) * q, HZ + Math.sin(a) * q);
    cx.lineTo(112 + Math.cos(a) * (q + n), HZ + Math.sin(a) * (q + n));
    cx.stroke();
  }
  cx.globalAlpha = 1;
}
function softSnow() {
  cx.fillStyle = '#fff';
  for (const s of flakes) {
    cx.globalAlpha = 0.85;
    cx.beginPath();
    cx.arc(s.x, s.y, s.s > 0.5 ? 1.1 : 0.7, 0, 7);
    cx.fill();
  }
  cx.globalAlpha = 1;
}
function drawSky() {
  const b = bw,
    m = b.me,
    S = b.sight,
    sx = !calm && G.shake ? R(-2, 2) : 0,
    pan = (m.x - 112) * 0.16,
    vx = 112 - pan;
  const z = b.zone;
  cx.save();
  cx.beginPath();
  cx.rect(0, 24, W, 255);
  cx.clip();
  cx.translate(sx, 0);
  cx.save();
  cx.imageSmoothingEnabled = true;
  cx.drawImage(skyPic(z), -20 - pan * 0.5, 0, W + 40, H);
  cx.restore();
  if (z === 0 || z === 2) {
    drawGround(z, vx);
    roadside(z, vx);
    softSnow();
  } else if (z === 1) {
    cloudFloor(vx);
    roadside(z, vx);
  } else rushing();
  if (z !== 3 && G.state !== 'dying') {
    cx.globalAlpha = 0.28;
    blob(cx, m.x, 273, 26, 4, '#140c30', null);
    cx.globalAlpha = 1;
  }
  for (const o of b.drops.slice().sort((p, q) => p.t - q.t))
    if (o.t > 0) {
      const [x, y, s] = dropAt(o),
        near = o.x0 === undefined;
      if (near) cx.globalAlpha = clamp((139 - o.t) / 8, 0, 1);
      if (o.k === 'mint') stamp('mint', x, y, s * 0.55, calm ? 0 : o.t * 0.06);
      else if (o.k === 'present') stamp('giftbox', x, y, s * 0.62);
      else {
        glow(x, y, 15 * s * 0.7, 2);
        stamp('lightgun', x, y + Math.sin(G.t * 0.1) * 2, s * 0.8);
      }
      cx.globalAlpha = 1;
    }
  for (const d of b.foes.slice().sort((p, q) => p.q - q.q)) drawToy(d);
  if (b.boss) drawChief(b.boss);
  for (const o of b.inbound) drawInbound(o);
  for (const o of b.drops)
    if (o.t > 0 && o.k !== 'mint' && o.k !== 'present') {
      const [x, y, q] = dropAt(o);
      T8('LIGHT GUN', x, y - 24 * q * 0.7, '#fcd840', 0.5);
    }
  for (const s of b.shots)
    for (const e of s.n > 2 ? [-1, 0, 1] : s.n > 1 ? [-1, 1] : [0])
      for (let q = 0; q < 4; q++) {
        const k = clamp(s.t / 10 - q * 0.09, 0, 1),
          x = mix(s.x0 + e * 22, s.x, k),
          y = mix(s.y0, s.y, k);
        cx.globalAlpha = 1 - q * 0.22;
        glow(x, y, 8 - k * 4 - q, (s.c + e + 5) % 5);
      }
  cx.globalAlpha = 1;
  for (const o of b.booms)
    if (o.t > 0) {
      const k = o.t / 16;
      cx.globalAlpha = 1 - k;
      glow(o.x, o.y, o.r * (0.9 + k * 1.1), 2);
      cx.strokeStyle = '#fff';
      cx.lineWidth = 2.4 * (1 - k) + 0.2;
      cx.lineCap = 'round';
      cx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698 + o.r;
        cx.moveTo(o.x + Math.cos(a) * o.r * (0.4 + k), o.y + Math.sin(a) * o.r * (0.4 + k));
        cx.lineTo(o.x + Math.cos(a) * o.r * (0.8 + k * 1.2), o.y + Math.sin(a) * o.r * (0.8 + k * 1.2));
      }
      cx.stroke();
      cx.globalAlpha = 1;
    }
  if (G.state !== 'dying') {
    const L = b.lock,
      g = L ? '#4cff7c' : '#ffffff';
    if (L) corners(L.x, L.y, L.ball ? 13 : TOYS[L.k].r * L.q + 3, '#4cff7c', 2.2);
    cx.strokeStyle = g;
    cx.lineWidth = 1.7;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.arc(S.x, S.y, 7, 0, 7);
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      cx.moveTo(S.x + i * 5, S.y + j * 5);
      cx.lineTo(S.x + i * 11, S.y + j * 11);
    }
    cx.stroke();
    if (!L) {
      cx.globalAlpha = 0.5;
      cx.fillStyle = '#fff';
      for (let k = 0; k < 4; k++) {
        cx.beginPath();
        cx.arc(S.x, S.y + 20 + k * 7, 0.9, 0, 7);
        cx.fill();
      }
      cx.globalAlpha = 1;
    }
  }
  for (const o of b.inbound) drawWarning(o);
  if (G.state === 'dying') {
    const t = G.t;
    stamp('ship', m.x - t * 0.3, m.y + t * t * 0.03 - t * 0.8, 1, calm ? 0 : t * 0.07);
  } else if (!(f.inv > 0 && !b.won && G.state === 'play' && (G.t >> 2) % 2)) {
    drawShip(m.x, m.y, G.t, 1, clamp(m.vx * 0.07, -0.2, 0.2), b.gun);
    if (m.stun > 0) {
      cx.globalAlpha = 0.55;
      blob(cx, m.x, m.y - 22, 26, 30, '#bfe8ff', '#fff', 1.4);
      cx.globalAlpha = 1;
    }
  }
  if (b.mega) {
    const M = b.mega;
    if (M.t < 26) {
      const k = M.t / 26;
      stamp('orn', mix(M.x, 112, k), mix(M.y0, 118, k), 2.6 - k * 0.8, calm ? 0 : M.t * 0.2, 0);
    } else {
      const k = (M.t - 26) / 18;
      if (k < 0.4 && !calm) {
        cx.fillStyle = `rgba(255,255,255,${0.75 - k * 1.8})`;
        cx.fillRect(-4, 0, W + 8, H);
      }
      cx.globalAlpha = 1 - k * 0.8;
      for (let i = 0; i < 34; i++) {
        const a = i * 0.1848,
          q = 16 + k * 140;
        glow(112 + Math.cos(a) * q, 118 + Math.sin(a) * q * 0.8, 11, i % 5);
      }
      cx.globalAlpha = 1;
    }
  }
  for (const p of bits) {
    cx.globalAlpha = Math.min(1, p.t / 14);
    blob(cx, p.x, p.y, 1.5, 1.5, p.c, null);
  }
  cx.globalAlpha = 1;
  if (b.wipe > 0) {
    const k = 1 - Math.abs(b.wipe - 30) / 30;
    cx.globalAlpha = Math.min(1, k * 1.6);
    for (let i = 0; i < 26; i++) stamp('puff', ((i * 47) % 250) - 12, 40 + ((i * 83) % 250), 0.6 + k * 3.4);
    if (k > 0.8) {
      cx.globalAlpha = (k - 0.8) * 5;
      cx.fillStyle = '#eceefc';
      cx.fillRect(-4, 0, W + 8, H);
    }
    cx.globalAlpha = 1;
  }
  cx.restore();
}
SPR.toy = SPL.toy = paint(`
.....CCCC
....CBBBBC
...CB.BB.BC
...CBBBBBBC
.BBBBBBBBBBBB
BRBBGBBYBBPBBB
BBWBWBWBWBWBBB
.BBBBBBBBBBBB
....bbbbbb`);
