// node test/rules.js [rules|nice|naughty]   Plays the real game code without a screen and checks the rules a player relies on.
const { load, random, saved } = require('./_game');
const part = process.argv[2] || 'all',
  wants = p => part === 'all' || part === p;
const sandbox = load({ saved: saved() });
sandbox.inside(() => {
  globalThis.api = {
    hitWarden: () => hitWarden(),
    addRow: n => addRow(n),
    unplug: p => unplug(p),
    speed: () => speed(),
    target: () => target(),
    get G() {
      return G;
    },
    get f() {
      return f;
    },
    get ducks() {
      return ducks;
    },
    set ducks(v) {
      ducks = v;
    },
    get gates() {
      return gates;
    },
    set gifts(v) {
      gifts = v;
    },
    get cakes() {
      return cakes;
    },
    get flung() {
      return flung;
    },
    get shots() {
      return shots;
    },
    get balls() {
      return balls;
    },
    get warden() {
      return warden;
    },
    get st() {
      return st;
    },
    get ride() {
      return typeof ride === 'undefined' ? null : ride;
    },
    get plugs() {
      return plugs;
    },
    get spots() {
      return spots;
    },
    get board() {
      return board;
    },
    step,
    press,
    release,
    pause,
    leave,
    quit,
    stepPause,
    status,
    teach,
    get learned() {
      return learned;
    },
    get paused() {
      return paused;
    },
    get vials() {
      return vials;
    },
    bottles,
    LESSONS,
    roll,
    songNow,
    flight,
    get pops() {
      return pops;
    },
    chosen: typeof chosen === 'function' && chosen,
    get gifts() {
      return gifts;
    },
    newGame,
    startStage,
    go,
    ouch,
    power,
    FY,
    DUCKS,
    STAGES,
    hit,
    key,
  };
});
const g = sandbox.api,
  { FY, DUCKS } = g;
const steps = n => {
  for (let i = 0; i < n; i++) g.step();
};
const quiet = (stage, naughty = false) => {
  g.newGame(naughty);
  g.G.stage = stage;
  g.startStage();
  g.go('play');
  g.ducks = [];
  g.gifts = [];
  g.f.inv = 0;
  g.G.spawnT = g.G.vialT = g.G.cakeT = g.G.coalT = 1e9;
  g.gates.forEach(q => {
    q.wait = 1e9;
  });
};
const quietly = (s, naughty) => {
  g.newGame(naughty);
  g.G.stage = s;
  g.startStage();
  g.go('play');
};
const duck = (k, x, y, more) => {
  const d = {
    k,
    x,
    y,
    vy: 0,
    dir: 1,
    t: 1,
    hp: DUCKS[k].hp || 1,
    born: 0,
    wind: 0,
    daze: 0,
    cool: 999,
    v: 0,
    ...more,
  };
  g.ducks.push(d);
  return d;
};
const lick = up => {
  if (up) g.press('up');
  g.press('tongue');
  steps(24);
  g.release('tongue');
  g.release('up');
};
const at = (x, fl) => {
  g.f.x = x;
  g.f.y = FY[fl];
  g.f.ground = true;
};
const YARD = g.STAGES.findIndex(s => s.name === 'THE YARD'),
  ROOF = g.STAGES.findIndex(s => s.name === 'THE ROOF');
const clampX = x => Math.max(14, Math.min(210, x));
const results = [],
  check = (name, fn, p = 'rules') => {
    if (!wants(p)) return;
    let r;
    try {
      r = fn();
    } catch (e) {
      r = 'threw ' + e.message;
    }
    results.push([name, r === true, r]);
  };
const same = (got, want) =>
  JSON.stringify(got) === JSON.stringify(want) ||
  `got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`;

check('a lick eats a rascal for its price', () => {
  quiet(0);
  duck('pip', 45, 272);
  lick();
  return same(g.G.score, 100);
});
check('Big Bill takes two licks', () => {
  quiet(0);
  duck('bill', 45, 272);
  lick();
  const after1 = g.ducks.length;
  steps(20);
  lick();
  return same([after1, g.ducks.length, g.G.score], [1, 0, 1000]);
});
check('a guard can only be stunned without HGH', () => {
  quiet(0);
  duck('goose', 45, 272);
  lick();
  return same([g.ducks.length, g.ducks[0].daze > 0], [1, true]);
});
check('jacked Croak eats a stunned guard', () => {
  quiet(0);
  g.power('hgh');
  duck('goose', 30, 272, { daze: 99 });
  steps(2);
  return same(g.ducks.length, 0);
});
check('a rascal bonks, a degenerate kills', () => {
  quiet(0);
  duck('pip', 24, 272);
  steps(1);
  const a = g.G.state;
  quiet(0);
  duck('nog', 24, 272);
  steps(1);
  return same([a, g.G.state], ['play', 'dying']);
});
check('the Bookie pays back double', () => {
  quiet(0);
  g.G.score = 2000;
  duck('book', 24, 272);
  steps(1);
  const robbed = g.G.score;
  g.ducks[0].x = 45;
  lick();
  return same([robbed, g.G.score], [1500, 3000]);
});
check('candy bars stop Croak but not tiny Croak', () => {
  quiet(0);
  at(170, 1);
  g.press('right');
  steps(60);
  const big = g.f.x < 184;
  g.power('reta');
  steps(40);
  g.release('right');
  return same([big, g.f.x > 200], [true, true]);
});
check('a bell zips up exactly one floor', () => {
  quiet(0);
  at(164, 2);
  lick(true);
  return same(g.f.y, FY[3]);
});
check('Nice List puts you back on the floor where you were caught', () => {
  quiet(0);
  at(30, 4);
  steps(3);
  at(100, 1);
  steps(3);
  g.ouch('test');
  steps(121);
  return same([g.G.state, FY.indexOf(g.f.y), g.G.ready > 0], ['play', 1, true]);
});
check('Naughty List puts you back at the bottom', () => {
  quiet(0, true);
  at(100, 3);
  steps(3);
  g.ouch('test');
  steps(121);
  return same(FY.indexOf(g.f.y), 0);
});
check('the dark never follows you to the next stage', () => {
  quiet(0);
  g.G.dark = 400;
  g.G.hasKey = true;
  at(24, 5);
  steps(2);
  let n = 0;
  while (g.G.state !== 'card' && n++ < 2000) g.step();
  return same([g.G.stage, g.G.dark], [1, 0]);
});
check('losing a life turns the lights back on', () => {
  quiet(0);
  g.G.dark = 400;
  g.ouch('test');
  steps(121);
  return same(g.G.dark, 0);
});
check('a duck dropped when you die lands back on a real floor', () => {
  quiet(1, true);
  at(100, 3);
  duck('pip', 142, FY[3]);
  g.press('tongue');
  let n = 0;
  while (!g.ducks[0].caught && n++ < 20) g.step();
  g.release('tongue');
  const held = !!g.ducks[0].caught;
  g.ouch('test');
  steps(230);
  return same([held, g.ducks[0].y], [true, FY[3]]);
});
check('candy bars stop Eggnog Eddie too', () => {
  let through = 0;
  for (let i = 0; i < 40; i++) {
    quiet(0);
    g.f.inv = 1e9;
    duck('nog', 172, 232, { v: 1.9 });
    for (let k = 0; k < 400; k++) {
      g.step();
      if (g.ducks[0].y === 232 && g.ducks[0].x > 186) {
        through++;
        break;
      }
    }
  }
  return same(through, 0);
});
check('a tied last-place score is told the truth', () => {
  quiet(0);
  const last = g.board[g.board.length - 1][1];
  g.G.score = last;
  const wins = g.G.score > last;
  g.go('over');
  steps(361);
  return same(g.G.state === 'initials', wins);
});

check('lights-out ending does not kill you on the spot', () => {
  quiet(0);
  duck('goose', 20, 272, { daze: 0 });
  g.G.dark = 3;
  steps(12);
  return same(g.G.state, 'play');
});
check('the long tongue still rings bells', () => {
  quiet(0);
  at(164, 2);
  g.power('tinsel');
  lick(true);
  steps(20);
  return same(g.f.y < FY[2], true);
});
check('a card in the air cannot kill you once the ducks are in love', () => {
  quiet(0);
  g.shots.push({ x: 90, y: 262, vx: -1.9, card: true, t: 0 });
  g.power('mistle');
  steps(80);
  return same(g.G.state, 'play');
});
const climb = (x, fl, up) => {
  at(x, fl);
  g.press('up');
  steps(up);
  g.release('up');
};
const cake = (x, fl, more) => g.cakes.push({ x, y: FY[fl], v: 0, ...more });
check('on a ladder you can lick a guard above you', () => {
  quiet(0);
  climb(44, 0, 14);
  const on = !!g.f.lad;
  duck('goose', 44, 232, { cool: 999 });
  g.press('up');
  g.press('tongue');
  steps(8);
  g.release('tongue');
  g.release('up');
  return same([on, g.ducks[0].daze > 0, g.G.state], [true, true, 'play']);
});
check('on a ladder you can lick what is below you', () => {
  quiet(0);
  climb(44, 0, 26);
  duck('nog', 44, 272);
  g.press('down');
  g.press('tongue');
  steps(1);
  g.release('down');
  steps(24);
  g.release('tongue');
  return same([g.ducks.length, g.G.state, g.G.score], [0, 'play', 400]);
});
check('on a ladder with no direction held, the lick finds the guard', () => {
  quiet(0);
  climb(44, 0, 14);
  duck('goose', 44, 232);
  g.press('tongue');
  steps(8);
  g.release('tongue');
  return same(g.ducks[0].daze > 0, true);
});
check('a guard licked off a ladder does not kill you on the way down', () => {
  quiet(0);
  climb(44, 0, 12);
  duck('goose', 44, 240, { climb: { x: 44, y: 272, v: 1 } });
  g.press('up');
  g.press('tongue');
  steps(3);
  g.release('up');
  steps(70);
  g.release('tongue');
  return same([g.G.state, g.ducks[0].y], ['play', 272]);
});
check('walking into a fruitcake picks it up and never hurts', () => {
  quiet(1);
  at(100, 0);
  cake(103, 0);
  steps(2);
  return same([g.f.full, g.cakes.length, g.f.stun], [true, 0, 0]);
});
check('licking a fruitcake picks it up from a distance', () => {
  quiet(1);
  at(60, 0);
  cake(95, 0);
  lick();
  return same([g.f.full, g.cakes.length, g.f.stun], [true, 0, 0]);
});
check('a thrown fruitcake bowls over a whole row, guards too', () => {
  quiet(1);
  at(60, 0);
  g.f.full = true;
  for (const [k, x] of [
    ['pip', 100],
    ['goose', 130],
    ['bill', 160],
  ])
    duck(k, x, 272);
  g.press('tongue');
  steps(2);
  g.release('tongue');
  steps(70);
  return same([g.ducks.length, g.G.score, g.f.full], [0, 100 + 1000 + 3000 + 1000, false]);
});
check('a fruitcake hands you the key of whoever it hits', () => {
  quiet(1);
  at(60, 0);
  g.f.full = true;
  duck('pip', 100, 272, { key: true });
  g.press('tongue');
  steps(40);
  g.release('tongue');
  return same(g.G.keys, 1);
});
check('a fruitcake flies straight over a gap', () => {
  quiet(1);
  at(60, 2);
  g.f.full = true;
  duck('pip', 150, FY[2]);
  duck('snow', 150, FY[1]);
  g.press('tongue');
  steps(2);
  g.release('tongue');
  steps(90);
  return same(
    g.ducks.map(d => d.k),
    ['snow'],
  );
});
check('a fruitcake smashes the candy bars', () => {
  quiet(1);
  at(140, 2);
  g.f.full = true;
  g.press('tongue');
  steps(40);
  g.release('tongue');
  return same(!!g.gates[0].broke, true);
});
check('holding up while throwing on the ground still throws straight ahead', () => {
  quiet(1);
  at(60, 0);
  g.f.full = true;
  duck('pip', 170, 272);
  g.press('up');
  g.press('tongue');
  steps(1);
  g.release('tongue');
  g.release('up');
  steps(60);
  return same(g.ducks.length, 0);
});
check('on a ladder a fruitcake can go straight up at a guard', () => {
  quiet(0);
  climb(44, 0, 14);
  g.f.full = true;
  duck('goose', 44, 238, { climb: { x: 44, y: 272, v: 1 } });
  g.press('up');
  g.press('tongue');
  steps(1);
  g.release('tongue');
  g.release('up');
  steps(12);
  return same([g.ducks.length, g.G.state], [0, 'play']);
});
check('a new life starts with an empty mouth', () => {
  quiet(1);
  g.f.full = true;
  g.ouch('test');
  steps(190);
  return same(g.f.full, false);
});
check('fruitcakes keep coming but never pile up', () => {
  quiet(1);
  g.G.cakeT = 60;
  at(20, 0);
  let most = 0;
  for (let i = 0; i < 3000; i++) {
    g.f.inv = 9;
    g.step();
    most = Math.max(most, g.cakes.length);
  }
  return (most >= 2 && most <= 6) || `most at once ${most}`;
});
check('the bars guard their presents from a lick', () => {
  quiet(0);
  g.gifts = [{ x: 196, y: FY[1] }];
  at(174, 1);
  lick();
  return same(g.G.score, 0);
});
check('Big Bill never jams at a ledge', () => {
  quiet(0);
  g.f.inv = 1e9;
  duck('bill', 213, 272);
  let lo = 999;
  for (let i = 0; i < 200; i++) {
    g.step();
    lo = Math.min(lo, g.ducks[0].x);
  }
  return lo < 190 || `stuck near x=${Math.round(lo)}`;
});
check('a wobbly joystick still picks the list you pushed toward', () => {
  g.go('select');
  g.G.pick = 0;
  g.press('down');
  g.step();
  g.press('right');
  g.step();
  g.release('down');
  g.release('right');
  return same(g.G.pick, 1);
});

check('the bars guard their presents from the floor below too', () => {
  quiet(0);
  g.gifts = [{ x: 196, y: FY[1] }];
  at(196, 0);
  lick(true);
  return same(g.G.score, 0);
});
check('tiny Croak can still lick presents once inside', () => {
  quiet(0);
  g.power('reta');
  g.G.score = 0;
  g.gifts = [{ x: 212, y: FY[1] }];
  at(190, 1);
  g.f.dir = 1;
  lick();
  return same(g.G.score, 300);
});
check('the clock reads midnight when time runs out, then gives some back', () => {
  quiet(0);
  g.G.time = 1;
  g.step();
  const shown = [g.G.state, g.G.time];
  steps(121);
  return same([...shown, g.G.time > g.G.total / 2], ['dying', 0, true]);
});

// Every effect has one cause, and the screen says so.
check('five presents make an extra life, however you take them', () => {
  quiet(0);
  const l = g.G.lives;
  g.gifts = [30, 45, 60, 75].map(x => ({ x, y: 272 }));
  g.press('right');
  steps(60);
  g.release('right');
  const four = [g.G.presents, g.G.lives - l];
  g.gifts = [{ x: g.f.x + 25, y: 272 }];
  lick();
  return same([...four, g.G.presents, g.G.lives - l], [4, 0, 0, 1]);
});
check('only pulling a plug ever puts the lights out', () => {
  quiet(YARD);
  for (let n = 0; n < 20; n++) {
    g.f.x = 20;
    duck('pip', 45, 272);
    g.f.inv = 9;
    lick();
    g.ducks = [];
  }
  const eaten = g.G.eaten,
    before = g.G.dark;
  at(46, 1);
  g.f.dir = -1;
  lick();
  return same([eaten, before, g.G.dark > 0, g.plugs.filter(p => p.out).length], [20, 0, true, 1]);
});
check('in the dark nobody notices him, and nobody speeds up', () => {
  const far = dark => {
    quiet(0);
    g.f.inv = dark ? 0 : 1e9;
    g.f.x = 20;
    const d = duck('goose', 150, 272, { cool: 1e9 });
    d.dir = 1;
    if (dark) g.G.dark = 400;
    else at(20, 3);
    let way = 0,
      x = d.x;
    for (let i = 0; i < 200; i++) {
      g.step();
      way += Math.abs(d.x - x);
      x = d.x;
    }
    return Math.round(way / 10);
  };
  const a = far(true),
    b = far(false);
  return Math.abs(a - b) <= 2 || `dark ${a}, light ${b}`;
});
check('the music does not speed up when the lights go out', () => {
  quiet(YARD);
  g.G.dark = 400;
  return g.songNow()[1] <= 1 || same(g.songNow(), 'no faster');
});
check('the bottom line says what is going on, and stops when it stops', () => {
  quiet(0);
  const a = g.status();
  g.power('hgh');
  const b = g.status().s;
  steps(700);
  const c = g.status();
  g.f.full = true;
  const d = g.status().s;
  return same([a, /BIG/.test(b), c, /THROW/.test(d), g.f.pow], [null, true, null, true, null]);
});
check('only one bottle at a time, and none while one is working', () => {
  quiet(0);
  g.G.vialT = 5;
  g.f.inv = 1e9;
  let most = 0,
    during = 0;
  for (let i = 0; i < 4000; i++) {
    g.step();
    most = Math.max(most, g.vials.length);
  }
  g.vials.length = 0;
  g.power('reta');
  g.G.vialT = 5;
  for (let i = 0; i < 500; i++) {
    g.step();
    during += g.vials.length;
  }
  return same([most, during], [1, 0]);
});
check('the first level only has two kinds of bottle', () => {
  quiet(0);
  const k = new Set();
  g.f.inv = 1e9;
  for (let i = 0; i < 200; i++) {
    g.vials.length = 0;
    g.G.vialT = 1;
    g.step();
    for (const v of g.vials) k.add(v.k);
  }
  k.delete('bpc');
  return same([...k].sort(), ['hgh', 'reta']);
});
check('tiny Croak cannot be caught', () => {
  quiet(0);
  g.power('reta');
  g.f.inv = 0;
  duck('goose', 22, 272);
  duck('nog', 20, 272);
  steps(100);
  return same(g.G.state, 'play');
});
check('each lesson stops the game once, then never again', () => {
  delete g.learned.cake;
  quiet(1);
  at(100, 0);
  cake(103, 0);
  steps(3);
  const t = g.G.lesson && g.G.lesson.k,
    x = g.f.x;
  g.press('right');
  steps(90);
  const still = g.f.x === x;
  g.release('right');
  g.press('jump');
  steps(1);
  g.release('jump');
  const off = !g.G.lesson;
  g.f.full = false;
  cake(g.f.x, 0);
  steps(3);
  return same([t, still, off, g.G.lesson, g.f.full], ['cake', true, true, null, true]);
});
check('Exit asks once, then leaves', () => {
  quiet(0);
  g.leave();
  const asked = [g.paused, g.G.menu, g.G.state];
  g.leave();
  return same([...asked, g.paused, g.G.state], [true, 2, 'play', false, 'attract']);
});
check('the pause menu can carry on, explain, or leave', () => {
  quiet(0);
  const tap = k => {
    g.press(k);
    g.stepPause();
    g.release(k);
  };
  g.pause(true);
  tap('down');
  tap('jump');
  const help = g.G.help;
  tap('jump');
  tap('jump');
  const backAt = g.G.help;
  tap('up');
  tap('jump');
  const on = !g.paused;
  g.pause(true);
  tap('down');
  tap('down');
  tap('jump');
  return same([help, backAt, on, g.G.state], [1, 0, true, 'attract']);
});
check('a guard cannot stand on you until the blinking stops', () => {
  quiet(1);
  g.f.inv = 30;
  g.f.fresh = false;
  duck('goose', g.f.x, 272, { cool: 999 });
  steps(45);
  const early = g.G.state;
  steps(200);
  return same([early, g.G.state], ['play', 'play']);
});
check('near the foot of a ladder, left and right step straight off', () => {
  quiet(0);
  climb(156, 0, 5);
  const on = !!g.f.lad;
  g.press('left');
  steps(20);
  g.release('left');
  return same([on, g.f.lad, g.f.x < 150], [true, null, true]);
});

// Bugs found in review, one check each.
const ball = (x, y, more) => {
  const b = { x, y, v: 0, c: '#fff', r: 0, vy: 0, ...more };
  g.balls.push(b);
  return b;
};
const dangers = {
  duck: () => duck('nog', g.f.x, 272),
  guard: () => duck('goose', g.f.x, 272),
  card: () => g.shots.push({ x: g.f.x - 1, y: 262, vx: 0.1, card: true, t: 0 }),
  ornament: () => ball(g.f.x, 272),
  warden: () => {
    Object.assign(g.warden, { x: g.f.x, y: 272, hurt: 0 });
  },
};
const states = {
  big: () => g.power('hgh'),
  love: () => g.power('mistle'),
  tiny: () => g.power('reta'),
  dark: () => {
    g.G.dark = 400;
  },
  blinking: () => {
    g.f.inv = 100;
  },
};
check('every kind of safe is safe from everything, and nothing else is', () => {
  const out = [];
  for (const d in dangers) {
    quiet(ROOF);
    g.f.x = 60;
    dangers[d]();
    steps(3);
    if (g.G.state !== 'dying') out.push(d + ' is harmless');
    for (const s in states) {
      quiet(ROOF);
      g.f.x = 60;
      states[s]();
      dangers[d]();
      steps(20);
      if (g.G.state !== 'play') out.push(`${d} kills while ${s}`);
    }
  }
  return same(out, []);
});
check('there is no coal rolling around and no spotlight on any level, on either list', () => {
  const out = [];
  for (const naughty of [false, true])
    g.STAGES.forEach((S, s) => {
      if (S.ride) return;
      quiet(s, naughty);
      g.G.lives = 99;
      for (let i = 0; i < 1500; i++) {
        g.f.inv = 1e9;
        g.G.time = 3000;
        g.step();
        if (g.balls.some(b => b.coal || !b.c)) {
          out.push(S.name);
          break;
        }
      }
      if (S.spots || S.coal) out.push(S.name + ' spots');
    });
  return same(out, []);
});
check('a lick down a ladder stops at the floor', () => {
  const out = [];
  g.STAGES.forEach((S, s) => {
    if (S.ride) return;
    for (const [fl, x] of S.lad)
      for (const long of [false, true]) {
        if (fl === 0 || S.lad.some(l => l[0] === fl - 1 && Math.abs(l[1] - x) < 12)) continue;
        quiet(s);
        g.f.x = x;
        g.f.y = FY[fl] - 8;
        g.f.ground = false;
        g.f.lad = { x, top: FY[fl + 1], bot: FY[fl] };
        if (long) ((g.f.pow = 'tinsel'), (g.f.powT = 300));
        duck('pip', x, FY[fl - 1]);
        g.press('down');
        g.press('tongue');
        g.step();
        g.release('down');
        steps(20);
        g.release('tongue');
        if (!g.ducks.length) out.push(`${S.name} ${fl}:${x}${long ? ' long' : ''}`);
      }
  });
  return same(out, []);
});
check('a fruitcake thrown up or down a ladder stops at the floor', () => {
  quiet(0);
  climb(44, 0, 26);
  g.f.full = true;
  duck('goose', 44, FY[2]);
  g.press('up');
  g.press('tongue');
  g.step();
  g.release('tongue');
  g.release('up');
  steps(20);
  const up = g.ducks.length;
  quiet(0);
  g.f.x = 156;
  g.f.y = FY[1] + 6;
  g.f.ground = false;
  g.f.lad = { x: 156, top: FY[1], bot: FY[0] };
  g.f.full = true;
  g.press('down');
  g.press('tongue');
  g.step();
  steps(20);
  g.release('down');
  g.release('tongue');
  return same([up, g.cakes.length], [1, 0]);
});
check('no size of Croak can touch things on the floor above', () => {
  const out = [];
  for (const pow of [null, 'hgh', 'reta']) {
    quiet(ROOF);
    if (pow) g.power(pow);
    g.gifts = [{ x: 60, y: FY[1] }];
    Object.assign(g.warden, { x: 60, y: FY[1], wind: 0, t: 0 });
    g.f.x = 60;
    ball(60, FY[1]);
    g.press('jump');
    steps(45);
    g.release('jump');
    if (!g.gifts.length) out.push(pow + ' present');
    if (g.warden.hits) out.push(pow + ' warden');
    if (!g.balls.length) out.push(pow + ' ornament');
  }
  return same(out, []);
});
check('nobody can hurt him while he rides a bell', () => {
  quiet(0);
  at(164, 2);
  for (const x of [158, 164, 170]) duck('goose', x, FY[3]);
  g.press('up');
  g.press('tongue');
  steps(24);
  g.release('up');
  g.release('tongue');
  steps(20);
  return same([g.G.state, g.f.y], ['play', FY[3]]);
});
check('the blinking always ends, even with someone cornered next to him', () => {
  const out = [];
  for (const k of ['pip', 'goose']) {
    quiet(0);
    g.f.x = 30;
    g.f.inv = 20;
    g.f.fresh = false;
    duck(k, 14, 272, { cool: 999 });
    let n = 0;
    while (g.f.inv > 0 && !(g.f.stun > 0) && g.G.state === 'play' && n++ < 1000) {
      g.f.x = clampX(g.ducks[0] ? g.ducks[0].x + 8 : 30);
      g.step();
    }
    if (n > 160) out.push(k + ' ' + n);
  }
  return same(out, []);
});
check('a lesson stays up long enough to read, and comes back if it was never put away', () => {
  delete g.learned.cake;
  quiet(1);
  at(100, 0);
  cake(103, 0);
  steps(3);
  let n = 0;
  while (g.G.lesson && n++ < 500) {
    if (n % 12 === 0) g.press('tongue');
    else g.release('tongue');
    g.step();
  }
  const long = n;
  g.release('tongue');
  delete g.learned.cake;
  quiet(1);
  at(100, 0);
  cake(103, 0);
  steps(3);
  g.ouch('test');
  const kept = !!g.learned.cake;
  g.learned.cake = 1;
  return same([long >= 80, kept], [true, false]);
});
check('losing a life never moves a key to another floor', () => {
  let moved = 0;
  for (let i = 0; i < 40; i++) {
    quiet(0);
    at(150, 1);
    steps(1);
    duck('pip', 100, FY[1], { key: true });
    g.ouch('test');
    steps(121);
    if (g.ducks[0].y !== FY[1] || Math.abs(g.ducks[0].x - g.f.x) < 60) moved++;
  }
  return same(moved, 0);
});
check('the screen says so when the clock goes back', () => {
  quiet(0);
  g.G.time = 60;
  g.ouch('test');
  steps(121);
  const late = g.G.gave;
  quiet(0);
  g.ouch('test');
  steps(121);
  return same([late, g.G.gave], [true, false]);
});
check('running with the stick a little up still licks straight ahead', () => {
  quiet(0);
  duck('nog', 50, 272);
  g.press('up');
  g.press('right');
  g.press('tongue');
  steps(12);
  for (const k of ['up', 'right', 'tongue']) g.release(k);
  return same([g.ducks.length, g.G.state], [0, 'play']);
});
check('two things at once take turns on the bottom line', () => {
  quiet(1);
  g.power('tinsel');
  g.f.full = true;
  const said = new Set();
  for (let i = 0; i < 200; i++) {
    g.step();
    said.add(g.status().s);
  }
  return same(said.size, 2);
});
check('Exit always asks first, even if the game had paused itself', () => {
  quiet(0);
  g.pause(true);
  g.leave();
  const asked = [g.paused, g.G.menu, g.G.state];
  g.leave();
  return same([...asked, g.G.state], [true, 2, 'play', 'attract']);
});
check('Exit while signing keeps the name you typed', () => {
  quiet(0);
  g.G.score = 77777;
  g.go('initials');
  g.G.name = [12, 14, 11];
  g.G.slot = 2;
  g.leave();
  return same(
    g.board.find(r => r[1] === 77777),
    ['MOL', 77777],
  );
});
check('the time bonus is yours the moment you win', () => {
  quiet(0);
  g.G.hasKey = true;
  at(24, 5);
  steps(1);
  return same([g.G.state, g.G.score, g.G.bonus > 0], ['clear', g.G.bonus, true]);
});
check('every locked cupboard has a fruitcake on its floor, and another if that one is used up', () => {
  const out = [];
  g.STAGES.forEach((S, s) => {
    if (!S.gates || !S.gates.length) return;
    quiet(s);
    g.gates.forEach(q => {
      q.wait = 0;
    });
    at(20, 0);
    g.f.inv = 1e9;
    steps(5);
    const q = g.gates[0],
      here = () => g.cakes.find(c => c.y === q.y && !c.dead);
    if (!here()) {
      out.push(S.name + ' none');
      return;
    }
    g.cakes.length = 0;
    steps(260);
    const c = here();
    if (!c) {
      out.push(S.name + ' no second one');
      return;
    }
    at(c.x, FY.indexOf(q.y));
    steps(2);
    g.f.dir = q.side;
    g.press('tongue');
    steps(60);
    g.release('tongue');
    if (!q.broke) out.push(S.name + ' did not open');
  });
  return same(out, []);
});

// Each level has its own way out.
check('every door needs keys, and the keys are on the level from the first second', () => {
  const out = [];
  for (const naughty of [false, true])
    g.STAGES.forEach((S, s) => {
      if (S.ride) return;
      g.newGame(naughty);
      g.G.stage = s;
      g.startStage();
      if (g.st.flip === 'hunt' || g.st.flip === 'food' || g.st.flip === 'boss') return;
      const n = g.warden ? 1 : g.ducks.filter(d => d.key).length;
      if (n !== g.G.need) out.push(`${S.name}: ${n} keys for a door that needs ${g.G.need}`);
    });
  return same(out, []);
});
check('Mess Hall: two licks each, and the last key opens the door', () => {
  g.newGame(false);
  g.G.stage = 1;
  g.startStage();
  g.go('play');
  g.G.spawnT = 1e9;
  const pots = g.ducks.filter(d => d.pot);
  g.gates.forEach(q => {
    q.wait = 1e9;
  });
  g.G.cakeT = 1e9;
  const said = [pots.length];
  for (const d of pots) {
    g.ducks = [d];
    d.y = 272;
    d.x = 60;
    d.cool = 1e9;
    d.climb = null;
    at(30, 0);
    g.f.inv = 1e9;
    g.f.dir = 1;
    lick();
    steps(12);
    d.x = 60;
    at(30, 0);
    lick();
    said.push(g.G.keys);
  }
  return same([said, g.G.hasKey], [[3, 1, 2, 3], true]);
});
check('The Yard: a lick steals the key off a guard, once each', () => {
  g.newGame(false);
  g.G.stage = YARD;
  g.startStage();
  g.go('play');
  g.G.spawnT = 1e9;
  const gs = g.ducks.filter(d => d.key);
  g.ducks = gs;
  const kinds = gs.map(d => d.k);
  for (const d of gs) {
    g.ducks = [d];
    d.y = 272;
    d.x = 60;
    d.cool = 1e9;
    d.climb = null;
    at(30, 0);
    g.f.inv = 1e9;
    g.f.dir = 1;
    lick();
    d.licked = 0;
  }
  return same([kinds, g.G.keys, g.G.hasKey], [['goose', 'goose', 'goose'], 3, true]);
});
check('The Yard is not slippery: he stops as fast there as anywhere', () => {
  const slide = s => {
    quiet(s);
    at(30, 0);
    g.press('right');
    steps(40);
    g.release('right');
    const x = g.f.x;
    steps(40);
    return Math.round(g.f.x - x);
  };
  return same(slide(YARD), slide(0));
});
check(
  'The Roof: throw his ornaments back, and on the last hit he drops the key that opens the sleigh',
  () => {
    const run = naughty => {
      quiet(ROOF, naughty);
      const floors = [];
      let early = false;
      for (let i = 0; i < g.G.num; i++) {
        const w = g.warden;
        floors.push(FY.indexOf(w.y));
        early = early || g.G.hasKey;
        at(w.x + 80 * w.dir, FY.indexOf(w.y));
        g.f.dir = -w.dir;
        g.f.inv = 0;
        ball(w.x + 50 * w.dir, w.y, { v: w.dir });
        lick();
        if (!g.f.full) return 'did not catch it';
        g.press('tongue');
        steps(2);
        g.release('tongue');
        w.wind = w.t = 0;
        steps(140);
        g.balls.length = 0;
      }
      return [floors, early, g.G.hasKey, !!g.warden.dead];
    };
    return same(run(false), [[2, 3, 4], false, true, true]);
  },
);
check('The Roof: the warden cannot be hit twice by one throw, or hurt you while he moves', () => {
  quiet(ROOF);
  const w = g.warden;
  at(w.x + 60, 2);
  g.f.dir = -1;
  g.f.full = { c: '#fff' };
  g.press('tongue');
  steps(25);
  g.release('tongue');
  g.f.x = w.x;
  g.f.y = w.y;
  g.f.inv = 0;
  steps(5);
  return same([w.hits, g.G.state], [1, 'play']);
});

// Getting around: the map, the walk between levels, and the two rides.
check('the map starts you where you point', () => {
  g.go('select');
  g.G.pick = 0;
  g.chosen();
  const a = g.G.state;
  g.G.node = 0;
  steps(14);
  for (let i = 0; i < 3; i++) {
    g.press('right');
    g.step();
    g.release('right');
  }
  g.press('jump');
  g.step();
  g.release('jump');
  return same([a, g.G.state, g.st.name], ['map', 'card', g.STAGES[3].name]);
});
const ride = kind => {
  if (kind === 'sleigh') {
    g.newGame(true);
    g.G.stage = g.STAGES.findIndex(s => s.ride === kind);
    g.startStage();
  } else
    g.newGame(
      false,
      false,
      g.STAGES.findIndex(s => s.ride === kind),
    );
  g.go('play');
  return g.ride;
}; // the sleigh is the coal run now. The flight has its own checks in arcade.js
check('a crash puts you back at the last flag, with the cannon ready again', () => {
  const r = ride('roll'),
    q = r.flags[1];
  r.b.x = q.x + 1;
  r.b.y = 0;
  g.step();
  r.cans.forEach(c => {
    c.used = 1;
  });
  g.ouch('test');
  steps(121);
  return same([g.G.state, r.b.x, r.b.on, r.cans.some(c => c.used), g.G.lives], ['play', q.x, true, false, 4]);
});
check('let go of everything and the sleigh stays where it is', () => {
  const r = ride('sleigh');
  r.chims = [];
  r.clouds = [];
  r.ducks = [];
  r.orns = [];
  const y = r.s.y,
    x = r.s.x;
  steps(400);
  return same([r.s.x, r.s.y], [x, y]);
});
check('the sleigh can drop coal and steer at the same time', () => {
  const r = ride('sleigh');
  r.chims = [];
  r.clouds = [];
  r.orns = [];
  r.ducks = [];
  const y = r.s.y;
  g.press('up');
  g.press('tongue');
  steps(14);
  g.release('tongue');
  g.release('up');
  return same([r.lumps.length, r.s.y < y - 10], [1, true]);
});
check('a cannon goes where its dots say, and up and down change that', () => {
  const land = turn => {
    const r = ride('roll'),
      c = r.cans[0];
    r.b.x = c.x;
    r.b.y = c.y + 12;
    r.b.on = false;
    g.step();
    if (!r.can) return 'not in the cannon';
    g.press(turn);
    steps(30);
    g.release(turn);
    const p = g.flight(c),
      end = p[p.length - 1];
    g.press('jump');
    g.step();
    g.release('jump');
    let far = 0;
    for (let i = 0; i < p.length - 2; i++) {
      g.step();
      far = Math.max(
        far,
        Math.hypot(
          r.b.x - p[Math.min(p.length - 1, i + 1)][0],
          r.b.y - 12 - p[Math.min(p.length - 1, i + 1)][1],
        ),
      );
    }
    return [Math.round(c.y - Math.min(...p.map(q => q[1]))), far < 8];
  };
  const up = land('up'),
    down = land('down');
  return (up[1] && down[1] && Math.abs(up[0] - down[0]) > 25) || JSON.stringify([up, down]);
});
check('a cannon never fires by itself, and the snowball waits for it', () => {
  const r = ride('roll'),
    c = r.cans[0];
  r.b.x = c.x;
  r.b.y = c.y + 12;
  r.b.on = false;
  g.step();
  r.ball = c.x - 120;
  const was = r.ball;
  steps(900);
  return same([!!r.can, r.ball, g.G.state], [true, was, 'play']);
});
check('ornaments can be caught and thrown on every level, and in the climb', () => {
  const out = [];
  g.STAGES.forEach((S, s) => {
    if (S.ride) return;
    quiet(s);
    at(60, 0);
    g.f.dir = 1;
    ball(95, 272);
    lick();
    const a = !!g.f.full;
    g.press('tongue');
    steps(2);
    g.release('tongue');
    if (!a || g.f.full || !g.cakes.some(c => c.spat)) out.push(S.name);
  });
  return same(out, []);
});
check('ornaments do not all take the same way down', () => {
  const ends = {},
    down = [0, 0];
  for (let i = 0; i < 200; i++) {
    quiet(ROOF);
    g.warden.t = -1e9;
    g.f.inv = 1e9;
    at(14, 5);
    const b = g.roll(40, FY[4], 1, false);
    let falls = '',
      y = b.last;
    for (let k = 0; k < 900 && !b.dead; k++) {
      g.step();
      if (b.last !== undefined && b.last !== y) {
        falls += Math.round(b.x / 30) + ' ';
        y = b.last;
      }
    }
    ends[falls] = (ends[falls] || 0) + 1;
  }
  const most = Math.max(...Object.values(ends));
  return (
    (Object.keys(ends).length >= 12 && most < 60) ||
    `${Object.keys(ends).length} different ways, the commonest ${most} of 200`
  );
});
check('a big Croak smashing an ornament says so', () => {
  quiet(ROOF);
  g.power('hgh');
  g.f.x = 60;
  ball(62, 272);
  g.step();
  return same([g.balls.length, g.pops.some(p => /SMASH/.test(p.s))], [0, true]);
});
check('jumping up under a bell takes hold of its rope, walking under it does not', () => {
  quiet(0);
  at(150, 2);
  g.press('right');
  steps(24);
  g.release('right');
  const walked = g.f.y === FY[2];
  at(164, 2);
  g.f.vx = 0;
  g.press('jump');
  steps(40);
  g.release('jump');
  return same([walked, g.f.y], [true, FY[3]]);
});
check('one lick knocks the pot off, the second one eats him and gets the key', () => {
  quiet(1);
  at(30, 0);
  duck('pip', 60, 272, { pot: 1, key: true });
  g.f.dir = 1;
  lick();
  const one = [g.ducks.length, g.ducks[0] && g.ducks[0].pot, g.G.keys];
  steps(12);
  lick();
  return same([one, g.ducks.length, g.G.keys], [[1, 0, 0], 0, 1]);
});
check(
  'on every level, somebody dangerous on a short ledge is there alone, and Big Bill gets a whole floor',
  () => {
    const out = {};
    let seen = 0;
    for (let run = 0; run < 30; run++)
      for (const naughty of [false, true])
        g.STAGES.forEach((S, s) => {
          if (S.ride) return;
          g.newGame(naughty);
          g.G.stage = s;
          g.startStage();
          g.go('play');
          g.G.lives = 99;
          for (let i = 0; i < 900; i++) {
            if (i % 60 === 0)
              for (const [fl, a, b] of S.segs) {
                if (b - a > 150) continue;
                const here = g.ducks.filter(
                    d =>
                      !d.dead && !d.caught && !d.climb && !d.fall && d.y === FY[fl] && d.x >= a && d.x <= b,
                  ),
                  bad = here.filter(d => DUCKS[d.k].bad);
                seen++;
                if (bad.length && (here.length > 1 || bad[0].k === 'bill' || b - a < 60)) {
                  const k = `${S.name} floor ${fl}: ${here.map(d => d.k)}`;
                  out[k] = (out[k] || 0) + 1;
                }
              }
            g.f.inv = 1e9;
            g.f.x = 14;
            g.f.y = 272;
            g.f.ground = true;
            g.f.zip = null;
            g.balls.length = 0;
            g.step();
          }
        });
    const n = Object.values(out).reduce((a, b) => a + b, 0);
    return n / seen < 0.0005 || `${n} of ${seen}: ` + JSON.stringify(out).slice(0, 600);
  },
);
check('Naughty is a different job on every level, and never puts more on the screen than Nice', () => {
  const out = [],
    flips = new Set();
  const most = (s, naughty) => {
    const S = g.STAGES[s];
    quietly(s, naughty);
    let m = 0;
    for (let i = 0; i < 2400 && g.G.stage === s; i++) {
      g.f.inv = 1e9;
      g.G.time = 3000;
      g.G.lives = 99;
      if (g.ride) {
        const r = g.ride;
        r.safe = 9;
        if (r.kind === 'roll') m = Math.max(m, r.ducks.length + r.snows.length + r.tops.length);
        else
          m = Math.max(
            m,
            [...r.ducks, ...r.chims, ...r.clouds, ...r.orns].filter(o => o.x > r.x && o.x < r.x + 224).length,
          );
      } else {
        at(14, 0);
        m = Math.max(m, g.ducks.filter(d => !d.dead).length + g.balls.length + g.shots.length);
      }
      g.step();
    }
    return m;
  };
  g.STAGES.forEach((S, s) => {
    if (!S.bad || !S.bad.flip || flips.has(S.bad.flip)) return out.push(S.name + ' has no swap of its own');
    flips.add(S.bad.flip);
    if (S.bad.sec === S.sec) out.push(S.name + ' does not say so');
    const nice = S.scene ? 99 : most(s, false),
      bad = most(s, true);
    if (bad > nice + (S.ride ? 0 : 1)) out.push(`${S.name}: nice ${nice}, naughty ${bad}`);
  });
  return same(out, []);
});

// Cards wait for a button, it gets harder, and the Naughty list swaps the jobs.
check('a level card waits for you, for as long as you like, and only a press starts it', () => {
  const out = [];
  for (const naughty of [false, true])
    g.STAGES.forEach((S, s) => {
      g.newGame(naughty);
      g.G.stage = s;
      g.startStage();
      g.go('card');
      steps(4000);
      if (g.G.state !== 'card') out.push(S.name + ' left by itself');
      g.press('start');
      steps(2);
      g.release('start');
      if (g.G.state !== 'play') out.push(S.name + ' did not start: ' + g.G.state);
    });
  g.newGame(false, true);
  g.go('card');
  steps(4000);
  if (g.G.state !== 'card') out.push('the climb');
  return same(out, []);
});
check('every level starts faster than the one before, and every key speeds it up again', () => {
  const out = [];
  for (const naughty of [false, true]) {
    let last = 0;
    g.STAGES.forEach((S, s) => {
      quietly(s, naughty);
      if (g.G.mult <= last) out.push(S.name + ' starts no faster');
      last = g.G.mult;
    });
  }
  quiet(0);
  const a = g.G.mult;
  at(30, 0);
  duck('pip', 60, 272, { key: true });
  lick();
  const b = g.G.mult;
  quiet(ROOF);
  const c = g.G.mult;
  g.hitWarden();
  const d = g.G.mult;
  return same([out, b > a, d > c], [[], true, true]);
});
check('every flag makes the hill faster, and every chimney the sleigh', () => {
  const r = ride('sleigh'),
    v = [g.speed()];
  for (let k = 0; k < 4; k++) {
    r.fed++;
    v.push(g.speed());
  }
  const h = ride('roll'),
    m = [g.G.heat];
  for (const q of h.flags.slice(0, 3)) {
    h.b.x = q.x + 1;
    g.step();
    m.push(g.G.heat);
  }
  return same([v.every((x, i) => !i || x > v[i - 1]), m], [true, [0, 1, 2, 3]]);
});
check('Naughty, Cell Block: he stays big, ducks run from him, and catching 8 opens the door', () => {
  quiet(0, true);
  at(60, 0);
  const d = duck('pip', 100, 272, { cool: 0 });
  steps(30);
  const ran = d.x > 105;
  for (let i = 0; i < 8; i++) {
    g.ducks = [];
    g.f.x = 60;
    duck('pip', 62, 272);
    steps(14);
  }
  const big = g.f.pow;
  steps(1500);
  return same([ran, big, g.f.pow, g.G.keys, g.G.hasKey], [true, 'hgh', 'hgh', 8, true]);
});
check(
  'Naughty, Mess Hall: ducks follow a fruitcake and do not bump you, and two in one throw is a key',
  () => {
    quiet(1, true);
    at(30, 0);
    g.f.dir = 1;
    g.f.full = true;
    const a = duck('pip', 150, 272),
      b = duck('snow', 190, 272);
    steps(200);
    const near = [a, b].every(d => Math.abs(d.x - g.f.x) < 70) && !(g.f.stun > 0);
    g.press('tongue');
    steps(2);
    g.release('tongue');
    steps(90);
    const two = g.G.keys;
    g.f.full = true;
    at(30, 0);
    duck('pip', 90, 272);
    g.press('tongue');
    steps(2);
    g.release('tongue');
    steps(90);
    return same([near, two, g.G.keys], [true, 1, 1]);
  },
);
check('Naughty, Big Hill: he melts, ducks make him grow, and there is no snowball behind him', () => {
  g.newGame(true, false, 2);
  g.go('play');
  const r = g.ride;
  const a = r.big;
  steps(60);
  const b = r.big;
  r.ducks.push({ k: 'pip', x: r.b.x + 6, y: r.b.y, dir: -1, t: 0 });
  steps(1);
  const c = r.big;
  r.ducks = [];
  let n = 0;
  r.b.vx = 0;
  while (g.G.state === 'play' && n++ < 2000) g.step();
  return same([b < a, c > b, r.snows.length, g.G.why], [true, true, 0, 'YOU MELTED AWAY']);
});
check('Naughty, Yard: safe in the dark, a key turns the lights on, a plug turns them off again', () => {
  quiet(YARD, true);
  steps(2);
  duck('goose', g.f.x, 272);
  steps(20);
  const dark = g.G.state;
  g.ducks = [];
  at(30, 0);
  g.f.dir = 1;
  g.G.need = 3;
  duck('goose', 60, 272, { key: true });
  lick();
  g.ducks = [];
  const lit = g.G.dark;
  g.unplug(g.plugs[0]);
  steps(2);
  return same([dark, g.G.keys, lit, g.G.dark > 0], ['play', 1, 0, true]);
});
check(
  'Naughty, Roof: his own ornaments never hurt him, five hits win, and the warden can take the sleigh',
  () => {
    quiet(ROOF, true);
    steps(60);
    const start = FY.indexOf(g.f.y);
    g.press('tongue');
    steps(1);
    g.release('tongue');
    const b = g.balls[0];
    b.v = 0;
    b.x = g.f.x;
    steps(20);
    const safe = g.G.state;
    g.balls.length = 0;
    for (let i = 0; i < 5; i++) {
      const w = g.warden;
      Object.assign(w, { x: 60, y: 272, hurt: 0, hop: 0, up: 0, goal: null });
      g.balls.push({ x: 60, y: 272, v: 0, c: '#fff', r: 0, vy: 0, mine: 1 });
      steps(2);
      steps(70);
    }
    const won = [!!g.warden.dead, g.G.hasKey];
    quiet(ROOF, true);
    let n = 0;
    at(100, 5);
    while (g.G.state === 'play' && n++ < 6000) {
      g.f.inv = 9;
      g.G.time = 3000;
      g.step();
    }
    return same([start, safe, won, g.G.why], [5, 'play', [true, true], 'WARDEN HONK']);
  },
);
check('Naughty, Silent Flight: the dots tell the truth, and the last chimney ends the night', () => {
  g.newGame(true, false, 5);
  g.go('play');
  const r = g.ride;
  let n = 0,
    shots = 0,
    was = 0;
  while (g.G.state === 'play' && n++ < 12000) {
    r.safe = 9;
    g.release('tongue');
    if (g.target() && !r.won && !r.lumps.length && !(r.wait > 0)) {
      shots++;
      g.press('tongue');
    }
    g.step();
  }
  g.release('tongue');
  return same([r.fed, shots, g.G.state], [15, 15, 'clear']);
});
check('the picture on a card never covers the words, and every line fits', () => {
  const out = [];
  g.STAGES.forEach(S => {
    for (const c of [S, { ...S, ...S.bad }]) {
      if (c.tip.length !== 3) out.push(c.sec);
      for (const t of [c.sec, c.grow, ...c.tip])
        if (!t || t.length > 28) out.push(t || c.name + ' has no grow line');
    }
  });
  return same(out, []);
});

check('bells are a rare treat in the climb: never two on the screen, and about one every ten floors', () => {
  let bells = 0,
    floors = 0,
    two = 0;
  for (let run = 0; run < 12; run++) {
    g.newGame(false, true);
    g.go('play');
    for (let n = g.G.rows.length; n < 300; n++) {
      g.addRow(n);
      const r = g.G.rows[7];
      g.G.rows.shift();
      g.ducks = [];
      g.gifts = [];
      floors++;
      bells += r.bells.length;
      if (g.G.rows.filter(q => q.bells.length).length > 1) two++;
    }
  }
  const every = floors / bells;
  return (
    (two === 0 && every > 8 && every < 14) || `one every ${every.toFixed(1)} floors, two at once ${two} times`
  );
});

// Random mashing: whatever the player does, the stage must stay winnable.
const ks = ['left', 'right', 'up', 'down', 'jump', 'tongue'],
  bad = {},
  seen = {};
let frames = 0;
const note = (k, d) => {
  bad[k] = bad[k] || [0, d];
  bad[k][0]++;
};
for (const naughty of [false, true])
  if (wants(naughty ? 'naughty' : 'nice'))
    for (let s = 0; s < g.STAGES.length; s++)
      for (let run = 0; run < 8; run++) {
        g.newGame(naughty);
        g.G.stage = s;
        g.startStage();
        g.G.lives = 1e6;
        g.go('play');
        let stuck = 0,
          lost = 0;
        for (let i = 0; i < 6000 && g.G.stage === s; i++) {
          if (i % 7 === 0)
            for (const k of ks)
              random() < (k === 'up' || k === 'right' || k === 'tongue' ? 0.45 : 0.3)
                ? g.press(k)
                : g.release(k);
          if (i % 1500 === 700) g.power(['hgh', 'tinsel', 'mistle', 'reta'][Math.floor(random() * 4)]);
          g.step();
          frames++;
          seen[g.G.state] = (seen[g.G.state] || 0) + 1;
          if (g.G.state !== 'play') continue;
          const f = g.f,
            tag = `${naughty ? 'naughty' : 'nice'} stage ${s + 1}`;
          if (g.ride) {
            const r = g.ride,
              n =
                r.kind === 'roll' ? [r.b.x, r.b.y, r.b.vx, r.b.vy, r.ball ?? 0] : [r.x, r.s.x, r.s.y, r.s.vy];
            if (![...n, r.cx, r.cy, g.G.score].every(Number.isFinite)) note('a number broke', tag);
            continue;
          }
          if (![f.x, f.y, f.vx, f.vy, g.G.score].every(Number.isFinite)) note('a number broke', tag);
          if (f.x < 8 || f.x > 216 || f.y < 40 || f.y > 272)
            note('Croak left the screen', `${tag} at ${f.x},${f.y}`);
          if (g.G.score < 0) note('negative score', tag);
          if (
            !g.st.warden &&
            g.st.flip !== 'hunt' &&
            g.st.flip !== 'food' &&
            g.ducks.filter(d => d.key && !d.dead).length + g.G.keys !== g.G.need
          )
            note('a key vanished', tag);
          stuck = !f.ground && !f.lad && !f.zip ? stuck + 1 : 0;
          if (stuck > 200) note('Croak never lands', tag);
          for (const d of g.ducks) {
            // When Croak is big, the small ones panic and dart about, so only a calm duck counts as flickering.
            if (f.pow === 'hgh') d.flips = [];
            if (d.dir !== d.was) {
              d.was = d.dir;
              (d.flips = d.flips || []).push(i);
            }
            if (d.flips && d.flips.length > 9) {
              if (i - d.flips[0] < 90) note('a duck flickers back and forth', `${tag} ${d.k}`);
              d.flips.shift();
            }
            if (!d.caught && (d.x < 6 || d.x > 218 || d.y > 274))
              note('a duck left the screen', `${tag} ${d.k}`);
            if (!d.fall && !d.climb && !d.caught && !d.born && !FY.includes(d.y)) d.off = (d.off || 0) + 1;
            else d.off = 0;
            if (d.off > 60) note('a duck stands off the floor line', `${tag} ${d.k} y=${d.y}`);
          }
          const caged = g.ducks.some(
            d => d.key && g.gates.some(q => !q.broke && q.y === d.y && (d.x - q.x) * q.side > 0),
          );
          lost = caged ? lost + 1 : 0;
          if (lost === 600) note('a key duck sat behind the candy bars for 10 seconds', tag);
        }
      }
for (const k of ks) g.release(k);
check(
  `${frames} frames of random mashing break nothing`,
  () =>
    Object.keys(bad).length
      ? Object.entries(bad)
          .map(([k, [n, d]]) => `${k} (${n} frames, e.g. ${d})`)
          .join('; ')
      : true,
  part === 'rules' ? 'none' : part,
);
for (const [n, ok, r] of results) console.log((ok ? 'pass  ' : 'FAIL  ') + n + (ok ? '' : '\n        ' + r));
console.log(
  `${results.filter(r => r[1]).length}/${results.length} passed.${part === 'rules' ? '' : ' Mashing reached: '}${Object.entries(
    seen,
  )
    .map(([k, v]) => k + ' ' + v)
    .join(', ')}`,
);
process.exitCode = results.every(r => r[1]) ? 0 : 1;
