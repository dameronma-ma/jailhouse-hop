// node tools/tests/arcade.js rules               Checks what a player relies on in the rounds, the menus and the new
//   games.
// node tools/tests/arcade.js street,duel,cross   Mashes random buttons in those games for a long time, which must
//   never break or trap anybody.
const { load } = require('./helpers/game');
const what = process.argv[2] || 'rules',
  saved = {};
const box = load({ saved, helpers: ['pilots.js'], window: { saved, WHAT: what } });
function rules() {
  const out = [],
    check = (n, fn) => {
      let r;
      try {
        r = fn();
      } catch (e) {
        r = 'threw ' + e.stack.split('\n').slice(0, 2).join(' ');
      }
      out.push([n, r]);
    },
    eq = (a, b) =>
      JSON.stringify(a) === JSON.stringify(b) || 'got ' + JSON.stringify(a) + ', wanted ' + JSON.stringify(b);
  const steps = n => {
      for (let i = 0; i < n; i++) step();
    },
    tap = k => {
      press(k);
      step();
      release(k);
      step();
    },
    play = (id, r = 1, part = 0, tough = 1) => {
      for (const k in key) key[k] = 0;
      G.tough = tough;
      newRun(id);
      G.round = r;
      G.part = part;
      startStage();
      go('play');
      G.ready = 0;
      f.inv = 0;
    },
    winRound = () => {
      sceneDone(0);
      for (let i = 0; i < 200 && G.state === 'clear'; i++) step();
    },
    all = ['riot', ...REC];
  check('every game starts, plays and has a name that fits', () => {
    const bad = [];
    for (const id of all)
      for (const r of [1, 2, 3, 5, 9, 14])
        for (const t of [0, 2])
          for (let p = 0; p < (GAMES[id].parts || [0]).length; p++) {
            play(id, r, p, t);
            steps(120);
            if (!['play', 'dying'].includes(G.state)) bad.push(id + r + G.state);
            if (st.name.length * 16 > 216) bad.push(st.name);
            for (const s of [st.sec, ...st.tip, st.grow || '']) if (s.length > 27) bad.push(s);
          }
    return eq(bad, []);
  });
  check('every round of a floor game can be won: enough keys to find, and none of them behind bars', () => {
    const bad = [];
    for (const id of ['hunt', 'food', 'dark', 'guard'])
      for (let r = 1; r <= 14; r++)
        for (let n = 0; n < 6; n++) {
          play(id, r);
          const keys = ducks.filter(d => d.key).length,
            shut = ducks.filter(
              d => d.key && gates.some(g => g.y === d.y && (d.x - g.x) * g.side > 0),
            ).length;
          if (id === 'dark' && (keys < G.need || shut)) bad.push(id + r + ' keys ' + keys + ' shut ' + shut);
          if (
            id === 'dark' &&
            plugs.some(p => !st.segs.some(([k, a, b]) => FY[k] === p.y && p.x >= a && p.x <= b))
          )
            bad.push(id + r + ' plug in the air');
          if (id === 'guard' && !warden) bad.push(id + r + ' no warden');
        }
    return eq([...new Set(bad)], []);
  });
  check('How hard really changes the speed of every game', () => {
    const same = [];
    const v = {
      street: roundSpeed,
      duel: roundSpeed,
      cross: () => Math.abs(bw.lanes[0].v),
      sky: skySpeed,
      ball: () => toughSpeed(),
      snow: () => toughSpeed(),
      coal: speed,
    };
    for (const id of all)
      for (const s of GAMES[id].parts || [GAMES[id].scene || id]) {
        const f1 = v[s] || (() => G.mult),
          at = [0, 1, 2].map(t => {
            play(id, 2, (GAMES[id].parts || []).indexOf(s) < 0 ? 0 : GAMES[id].parts.indexOf(s), t);
            return f1();
          });
        if (!(at[0] < at[1] && at[1] < at[2])) same.push(id + ' ' + s + ' ' + at);
      }
    return eq(same, []);
  });
  check('every round is faster than the last', () => {
    const same = [];
    const v = {
      street: roundSpeed,
      duel: roundSpeed,
      cross: () =>
        Math.abs(bw.lanes[0].v) / { 0: 0.75, 1: 0.55, 2: 1.05, 3: 0.45, 4: 1.2 }[(1 + G.round) % 5],
      sky: skySpeed,
      ball: () => 1 + speedGain(),
      snow: () => 1 + speedGain(),
      coal: speed,
    };
    for (const id of all)
      for (const s of GAMES[id].parts || [GAMES[id].scene || id]) {
        let was = 0;
        for (let r = 1; r < 7; r++) {
          play(id, r, Math.max(0, (GAMES[id].parts || []).indexOf(s)));
          const n = (v[s] || (() => G.mult))();
          if (n <= was) same.push(id + ' ' + s + ' round ' + r);
          was = n;
        }
      }
    return eq(same, []);
  });
  check('a run is saved at each round, can be picked up, and is gone when the lives are', () => {
    play('duel');
    G.score = 4000;
    G.lives = 2;
    winRound();
    winRound();
    const s = runs[slot('duel')];
    G.at = 'duel';
    const rows = setupRows().join();
    newRun('duel', s);
    const got = [G.round, G.score, G.lives];
    go('play');
    G.lives = 1;
    ouch('X');
    for (let i = 0; i < 400 && G.state !== 'over'; i++) step();
    G.at = 'duel';
    return eq(
      [rows, got, G.state, setupRows().join()],
      ['tough,go,new,back', [3, 4000, 2], 'over', 'tough,new,back'],
    );
  });
  check('a round is saved the moment it is won, so leaving during the bonus loses nothing', () => {
    const wins = {
        cross: () => sceneDone(4000),
        snow: () => finishRide(),
        hunt: () => {
          G.hasKey = true;
          Object.assign(f, { x: st.exit[1], y: FY[st.exit[0]], ground: true });
          step();
        },
      },
      bad = [];
    for (const id in wins) {
      const kept = [true, false].map(early => {
        bests = {};
        runs = {};
        play(id, 3);
        G.score = 5000;
        wins[id]();
        if (G.state !== 'clear') bad.push(id + ' was not won');
        if (early) quit();
        else for (let i = 0; i < 4000 && G.state === 'clear'; i++) step();
        const { round, part, score, lives } = JSON.parse(saved['croak-runs'])[id + ':1'];
        return JSON.stringify([round, part, score, lives, JSON.parse(saved['croak-bests'])[id + ':1']]);
      });
      if (kept[0] !== kept[1] || !kept[0].startsWith('[4,0,') || !kept[0].includes('"d":3'))
        bad.push(id + ' ' + kept.join(' or '));
    }
    return eq(bad, []);
  });
  check('bests are kept apart for easy, medium and hard', () => {
    bests = {};
    play('sky', 4, 0, 0);
    G.score = 900;
    keepBest();
    play('sky', 2, 0, 2);
    G.score = 5000;
    keepBest();
    G.game = 'sky';
    const b = [0, 1, 2].map(t => {
      G.tough = t;
      const q = bestOf('sky');
      return q ? [q.r, q.s] : null;
    });
    return eq(
      [b, starsOf('sky'), JSON.parse(saved['croak-bests'])['sky:0'].r],
      [[[4, 900], null, [2, 5000]], 1, 4],
    );
  });
  check('left and right change How hard on the page before a game, and on the card before a level', () => {
    G.tough = 1;
    openSetup('cross');
    steps(14);
    G.row = 0;
    tap('right');
    const a = G.tough;
    tap('left');
    tap('left');
    const b = G.tough;
    newGame(false);
    const state = G.state;
    steps(5);
    tap('right');
    return eq([a, b, state, G.tough], [2, 0, 'card', 1]);
  });
  check('the riot is a street, a boss and a road, and then round two', () => {
    play('riot');
    const seen = [];
    for (let i = 0; i < 4; i++) {
      seen.push(st.scene + G.round);
      nextRound();
    }
    return eq(seen, ['street1', 'duel1', 'cross1', 'street2']);
  });
  const alone = (k, more = {}) => {
    play('riot');
    const b = bw,
      m = b.me;
    b.waves = [];
    b.at = 0;
    b.locked = true;
    b.queue = [];
    b.drops = [];
    b.edge = 0;
    const d = Object.assign(
      sendIn(k, 0),
      { x: m.x + 26, z: m.z, dir: -1, cool: 1e9, turn: 0, stun: 1e9 },
      more,
    );
    return d;
  };
  check('one hit left makes a duck dizzy, and a dizzy one can be licked up and thrown', () => {
    const d = alone('pip');
    tap('tongue');
    steps(12);
    const dizzy = d.dizzy > 0,
      says = SCENES.street.verb();
    steps(12);
    tap('tongue');
    steps(20);
    const held = f.full && f.full.duck,
      now = SCENES.street.verb(),
      o = Object.assign(sendIn('snow', 1), { x: bw.me.x + 70, z: bw.me.z, stun: 1e9 });
    tap('tongue');
    steps(24);
    return eq([dizzy, says, held, now, o.hp <= 0, !!f.full], [true, 'Lick', 'pip', 'Throw', true, false]);
  });
  check('the Cookie Crook drops his cocoa whether he is hit out or licked up', () => {
    const cocoa = () => bw.drops.filter(o => o.k === 'cocoa').length;
    let d = alone('cook', { hp: 1 });
    bw.hearts = 1;
    whack(d, 9, 1, true);
    for (let i = 0; i < 200 && !d.dead; i++) step();
    const hit = cocoa();
    d = alone('cook', { hp: 1, dizzy: 190 });
    bw.hearts = 1;
    tap('tongue');
    steps(30);
    const held = f.full && f.full.duck,
      hearts = bw.hearts;
    tap('tongue');
    steps(60);
    return eq([hit, held, hearts, cocoa()], [1, 'cook', 3, 0]);
  });
  check('he can swing while he is big, and it sends a duck flying', () => {
    const d = alone('goose', { hp: 4 });
    f.pow = 'hgh';
    f.powT = 600;
    d.x = bw.me.x + 38;
    tap('tongue');
    d.x = bw.me.x + 38;
    let flew = 0;
    for (let i = 0; i < 12; i++) {
      step();
      if (d.fly) flew = 1;
    }
    return eq([SCENES.street.verb(), flew], ['Swing', 1]);
  });
  check('a peppermint grabbed in the instant Coal Drop is won still counts', () => {
    play('coal', 2);
    steps(30);
    const r = ride;
    r.won = 100;
    r.ducks = [];
    r.clouds = [];
    r.chims = [];
    r.mints = [{ x: r.x + r.s.x + 6, y: r.s.y - 9 }];
    const was = G.score;
    step();
    return eq(
      [G.state, G.score - G.bonus - was, runs[slot()].score, bestOf().s],
      ['clear', 20, G.score, G.score],
    );
  });
  check('Coal Drop calls the button by its name', () => {
    play('coal');
    keysUsed = false;
    const said = new Set();
    for (let i = 0; i < 1500 && G.state === 'play'; i++) {
      f.inv = 9;
      step();
      said.add(rideStatus().s);
    }
    return eq([...said].sort(), ['LINE UP WITH A CHIMNEY', 'NOW! TAP DROP']);
  });
  check('Warden Honk is safe to touch while he sees stars, and not after', () => {
    newGame(false, false, 4);
    go('play');
    G.ready = 0;
    ducks = [];
    const w = warden;
    Object.assign(f, { x: w.x + 30, y: w.y, dir: -1, ground: true, lad: null, inv: 0 });
    tap('tongue');
    steps(12);
    const stars = w.daze > 0;
    pops = [];
    balls = [];
    f.x = w.x;
    steps(5);
    const during = G.state,
      says = pops.map(p => p.s).join();
    for (let i = 0; i < 200 && G.state === 'play'; i++) {
      balls = [];
      f.x = w.x;
      step();
    }
    return eq([stars, during, says, G.state, G.why], [true, 'play', 'STUNNED', 'dying', 'WARDEN HONK']);
  });
  check('every Ball Run round has an H, an O and a P', () => {
    const bad = [];
    for (const land of [0, 1, 2, 3, 4, TOUR])
      for (let r = 1; r <= 25; r++) {
        G.land = land;
        play('ball', r);
        const got = ride.letters.map(l => l.s).join('');
        if (got !== 'HOP') bad.push(land + ' round ' + r + ': ' + got);
      }
    G.land = TOUR;
    return eq(bad, []);
  });
  check('one plain jump reaches the letters that hang over a small gap on Snow Hill', () => {
    const got = [];
    for (const [r, s] of [
      [2, 'H'],
      [4, 'H'],
      [4, 'P'],
      [5, 'P'],
    ]) {
      G.land = 0;
      play('ball', r);
      const l = ride.letters.find(l => l.s === s),
        x = l.x - 150;
      Object.assign(ride.b, { x, y: land(x) - BALL - 2, vx: 3.4, vy: 0 });
      ride.ducks = [];
      f.inv = 1e9;
      press('right');
      let held = 0;
      for (let i = 0; i < 130 && !ride.got[s]; i++) {
        if (ride.b.x >= l.x - 90 && held++ < 12) press('jump');
        else release('jump');
        step();
      }
      release('right');
      got.push(ride.got[s] || 0);
    }
    G.land = TOUR;
    return eq(got, [1, 1, 1, 1]);
  });
  check('a new life on Snowball can still be won, however late the round', () => {
    const bad = [];
    for (const tough of [0, 1, 2])
      for (let flag = 0; flag <= 5; flag++) {
        play('snow', 60, 0, tough);
        const at = ride.flags.map(q => q.x);
        if (flag) {
          ride.flags.slice(0, flag).forEach(q => (q.up = 1));
          ride.back = at[flag - 1] - 60;
          respawn();
          go('play');
          G.ready = 0;
        }
        const to = at[flag] || 1e9;
        for (let n = 0; n < 60 * 60 && G.state === 'play' && ride.b.x < to; n++) {
          Pilot.roll(6, n);
          step();
        }
        if (G.state !== 'clear' && ride.b.x < to) bad.push(TOUGH[tough][0] + ' flag ' + flag + ' ' + G.why);
      }
    return eq(bad, []);
  });
  check('a hit in the middle of a lick lets the duck go', () => {
    const d = alone('pip');
    d.x = bw.me.x + 150;
    f.pow = 'tinsel';
    f.powT = 60;
    tap('tongue');
    steps(4);
    const held = d.held;
    streetHurt('X', 1);
    steps(100);
    bw.me.x = d.x - 26;
    bw.me.dir = 1;
    tap('tongue');
    steps(8);
    return eq([held, d.held, d.hp < 2], [1, 0, true]);
  });
  check('Guard Duty has no bottles, because none of them work on the warden', () => {
    play('guard');
    f.inv = 1e9;
    let seen = 0;
    for (let i = 0; i < 600; i++) {
      step();
      seen += vials.length;
    }
    return eq([bottles(), seen], [[], 0]);
  });
  check('a hit always knocks the warden down, even after midnight strikes while he is flying', () => {
    play('guard');
    Object.assign(warden, { x: 100, y: FY[4] });
    f.inv = 1e9;
    hitWarden();
    steps(20);
    G.time = 1;
    steps(1);
    const late = G.state;
    steps(200);
    f.inv = 1e9;
    hitWarden();
    steps(HURT);
    return eq([late, warden.hurt, FY.indexOf(warden.y)], ['dying', 0, 0]);
  });
  check('a bottle touched as a card costs him a life does nothing', () => {
    G.game = null;
    G.naughty = G.climb = false;
    G.stage = 0;
    startStage();
    go('play');
    ducks = [];
    f.inv = 0;
    delete learned.hgh;
    shots = [{ x: f.x, y: f.y - 5, vx: 0, t: 0, card: 1 }];
    vials = [{ k: 'hgh', x: f.x, vx: 0, by: f.y - 10, y: 0, t: 0 }];
    step();
    return eq([G.state, G.lesson, f.pow], ['dying', null, null]);
  });
  check('a guard blocks from the front, and a hit from above makes him dizzy', () => {
    const d = alone('goose', { stun: 0, cool: 1e9, side: 1 });
    d.x = bw.me.x + 26;
    tap('tongue');
    steps(8);
    const hp = d.hp;
    play('riot');
    const e = alone('goose', { cool: 1e9 });
    steps(1);
    e.stun = 0;
    press('jump');
    step();
    release('jump');
    steps(6);
    e.x = bw.me.x + 24;
    e.z = bw.me.z;
    tap('tongue');
    steps(10);
    return eq([hp, e.hp < 4, e.dizzy > 0], [4, true, true]);
  });
  check('the hint about guards is true: jump and swing, or swing three times fast', () => {
    const says = LESSONS.shield[1].join(' '),
      d = alone('goose', { stun: 0, side: 1 }),
      hp = [];
    for (let i = 0; i < 3; i++) {
      d.cool = 1e9;
      d.x = bw.me.x + 26;
      tap('tongue');
      steps(11);
      hp.push(d.hp);
    }
    return eq(
      [hp[0], hp[1], hp[2] < 4, says],
      [4, 4, true, 'GUARDS HIDE BEHIND THEIR PILLOWS. JUMP AND SWING, OR SWING 3 TIMES FAST.'],
    );
  });
  check('cocoa gives two hearts back, and losing the last one costs a life', () => {
    play('riot');
    bw.hearts = 2;
    take({ k: 'cocoa', x: bw.me.x, z: bw.me.z });
    const h = bw.hearts;
    bw.hearts = 1;
    f.inv = 0;
    streetHurt('X', 1);
    return eq([h, G.state], [4, 'dying']);
  });
  const versus = r => {
    play('duel', r);
    bw.intro = 0;
    Object.assign(bw.boss, { rest: 1e9, x: 160 });
    return bw;
  };
  check('holding down blocks a card and a swing, but not a mug, which he jumps', () => {
    const out = [];
    for (const [k, press1] of [
      ['cards', 'down'],
      ['mug', 'down'],
      ['mug', 'jump'],
    ]) {
      const b = versus(1);
      b.shots = [{ k, x: 100, vx: -2.5, wait: 0, t: 0, c: '#fff' }];
      if (press1 === 'down') press('down');
      else {
        steps(8);
        press('jump');
      }
      steps(40);
      release('down');
      release('jump');
      out.push(b.hp < 100);
    }
    return eq(out, [false, true, false]);
  });
  check('an ornament swings back at the boss and makes him dizzy', () => {
    const b = versus(4);
    const hp = b.boss.hp;
    b.shots = [{ k: 'bauble', x: 120, vx: -2.7, wait: 0, t: 0, c: '#fff' }];
    steps(5);
    tap('tongue');
    steps(30);
    return eq([b.boss.hp < hp, b.boss.dizzy > 0, b.hp], [true, true, 100]);
  });
  check('a boss with nothing left is put to bed, and that wins', () => {
    const b = versus(1);
    b.boss.hp = 0;
    b.boss.nap = 1;
    b.boss.x = b.me.x + 40;
    tap('tongue');
    for (let i = 0; i < 260 && G.state === 'play'; i++) step();
    return eq(G.state, 'clear');
  });
  check('one press is one hop, jump hops two, and a held arrow keeps hopping', () => {
    play('cross');
    bw.lanes.forEach(L => {
      if (rowKind(L.row) === 'road') L.things = [];
    });
    tap('up');
    steps(20);
    const a = bw.me.row;
    press('up');
    press('jump');
    step();
    release('up');
    release('jump');
    steps(20);
    const b = bw.me.row;
    press('up');
    steps(24);
    release('up');
    steps(14);
    return eq([a, b, bw.me.row > b + 1], [1, 3, true]);
  });
  check('traffic flattens him, water sinks him, and he starts again from the last snowbank', () => {
    play('cross');
    const L = laneOf(1);
    L.v = 0;
    L.things = [{ k: 'cart', w: 26, x: 100 }];
    tap('up');
    steps(14);
    const a = G.state;
    play('cross');
    bw.me.row = bw.me.from = bw.me.safe = ISLE;
    laneOf(ISLE + 1).things = [];
    tap('up');
    steps(14);
    const b = G.state;
    for (let i = 0; i < 400 && G.state !== 'play'; i++) step();
    return eq([a, b, bw.me.row], ['dying', 'dying', ISLE]);
  });
  check('presents have to come home, and that ends the round', () => {
    play('cross');
    const n = bw.need;
    for (let i = 0; i < n; i++) {
      bw.me.row = FARSIDE;
      touchdown();
      bw.me.row = HOME;
      touchdown();
    }
    steps(70);
    return eq([n, G.state], [2, 'clear']);
  });
  const calmSky = r => {
    play('sky', r);
    bw.list = [];
    bw.at = 0;
    bw.gap = 1e9;
    bw.foes = [];
    bw.inbound = [];
    return bw;
  };
  check('let go of everything and the sleigh stays where it is', () => {
    const b = calmSky(1),
      was = [b.me.x, b.me.y];
    steps(300);
    return eq([b.me.x, b.me.y], was);
  });
  check('nothing hits the sleigh without red corners first, with time to get out of them', () => {
    let least = 1e9;
    for (const k in INBOUND) least = Math.min(least, INBOUND[k].time);
    const b = calmSky(12);
    f.inv = 0;
    let first = 0;
    throwAt(b, 'bauble', 112, 90, b.me.x, sleighMid(b.me));
    for (let i = 0; i < 300 && G.state === 'play'; i++) {
      step();
      first++;
    }
    return (
      (least >= 60 && G.state === 'dying' && first >= 30) ||
      'shortest warning ' + least + ', hit after ' + first + ' ' + G.state
    );
  });
  check('the last boss of Silent Flight wins the night', () => {
    G.tough = 1;
    newGame(false, false, 5);
    go('play');
    G.ready = 0;
    const seen = [];
    for (let i = 0; i < 40000 && !(G.loop && G.state === 'card'); i++) {
      if (G.state === 'play') {
        f.inv = 99;
        const b = bw;
        for (const d of b.foes) d.dead = 1;
        if (b.boss && b.boss.e >= 1 && !b.boss.down)
          popOne(
            b,
            b.boss.balls.find(o => !o.gone),
          );
      }
      step();
      if (seen[seen.length - 1] !== G.state) seen.push(G.state);
    }
    return eq([seen, st.name], [['play', 'clear', 'escape', 'card'], 'CELL BLOCK']);
  });
  check('each landscape has something the others do not', () => {
    const kinds = [0, 1, 2, 3, 4].map(l => {
        const s = new Set();
        for (let r = 1; r < 8; r++)
          for (const p of course(l, r)) {
            s.add(p[0]);
            for (const q of p.slice(3)) s.add(q[0]);
          }
        return s;
      }),
      own = { 1: ['ice', 'i'], 2: ['b'], 3: ['press', 'belt'], 4: ['lift'] };
    const miss = [];
    for (const l in own)
      for (const k of own[l]) {
        if (!kinds[l].has(k)) miss.push(LANDS[l][0] + ' has no ' + k);
      }
    return eq(miss, []);
  });
  check('Where opens the pictures, from a press or from left and right, and Back changes nothing', () => {
    G.land = 2;
    const got = [];
    for (const k of ['jump', 'right', 'left']) {
      openSetup('ball');
      steps(14);
      G.row = 1;
      tap(k);
      got.push(G.state, G.spot);
      steps(14);
      G.spot = 7;
      tap('jump');
      got.push(G.state, G.land, G.at);
    }
    return eq(got, [
      'spots',
      2,
      'setup',
      2,
      'ball',
      'spots',
      2,
      'setup',
      2,
      'ball',
      'spots',
      2,
      'setup',
      2,
      'ball',
    ]);
  });
  check('every picture can be reached with the arrows and picks the landscape it shows', () => {
    const got = [];
    for (let i = 0; i < 7; i++) {
      G.land = 0;
      openSetup('ball');
      openSpots('setup');
      steps(14);
      for (let k = 0; k < i >> 1; k++) tap('down');
      if (i % 2) tap('right');
      tap('jump');
      newRun('ball');
      got.push(G.land, G.land < TOUR ? st.land : -1);
    }
    return eq(got, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, -1, 6, -1]);
  });
  check('every tap on a picture picks that one, and the pictures do not overlap', () => {
    const got = [],
      over = [];
    for (const from of ['setup', 'card']) {
      newGame(false, false, 2);
      G.at = 'ball';
      openSpots(from);
      const B = spotBoxes();
      B.forEach(([x, y, w, h], i) => {
        if (y + h > 272 || x + w > 216) over.push('off ' + i);
        B.forEach(([a, b, c, d], j) => {
          if (j > i && x < a + c && a < x + w && y < b + d && b < y + h) over.push(i + ' on ' + j);
        });
      });
      B.slice(0, -1).forEach(([x, y, w, h], i) => {
        newGame(false, false, 2);
        G.at = 'ball';
        openSpots(from);
        const L = spotList();
        tapSpots(x + w / 2, y + h / 2);
        if ((from === 'card' ? G.hill : G.land) !== L[i]) got.push(from + i);
        if (G.state !== from) got.push(from + ' went to ' + G.state);
      });
    }
    G.hill = 0;
    return eq([got, over], [[], []]);
  });
  check(
    'Random goes everywhere, is never the same twice in a row, and a saved run gets the same surprise back',
    () => {
      G.land = RANDOM;
      const saw = new Set(),
        bad = [];
      for (let run = 0; run < 60; run++) {
        newRun('ball');
        let was = -1;
        for (let r = 1; r < 9; r++) {
          G.round = r;
          startStage();
          const l = st.land;
          saw.add(l);
          if (l === was) bad.push('twice');
          startStage();
          if (st.land !== l) bad.push('changed on a restart');
          was = l;
        }
      }
      newRun('ball');
      winRound();
      winRound();
      const l = st.land,
        s = runs[slot('ball')];
      newRun('ball', JSON.parse(JSON.stringify(s)));
      if (st.land !== l) bad.push('changed on coming back');
      newRun('ball');
      if (G.state !== 'card') bad.push('no card');
      G.land = 0;
      newRun('ball');
      if (G.state !== 'play') bad.push('a card nobody needs');
      return eq([[...saw].sort(), bad], [[0, 1, 2, 3, 4], []]);
    },
  );
  check('All of them still goes through the five in order', () => {
    G.land = TOUR;
    newRun('ball');
    const got = [];
    for (let r = 1; r < 7; r++) {
      G.round = r;
      startStage();
      got.push(st.land);
    }
    return eq(got, [0, 2, 1, 3, 4, 0]);
  });
  check('on level 3 of the Nice list a picture changes the level, and Random stays put after a fall', () => {
    newGame(false, false, 2);
    steps(80);
    G.crow = 1;
    tap('jump');
    const a = [G.state, G.from];
    steps(14);
    G.spot = 3;
    tap('jump');
    const b = [G.state, st.name, st.land];
    G.crow = 1;
    steps(30);
    tap('right');
    steps(14);
    G.spot = 5;
    tap('jump');
    const l = st.land || 0;
    startStage(true);
    const same = (st.land || 0) === l;
    const saw = new Set();
    for (let i = 0; i < 80; i++) {
      startStage();
      saw.add(st.land || 0);
    }
    G.hill = 0;
    startStage();
    return eq(
      [a, b, G.state, l !== 3, same, saw.size, st.land || 0],
      [['spots', 'card'], ['card', 'TOY FACTORY', 3], 'card', true, true, 5, 0],
    );
  });
  check('Exit on the pictures goes back one page, not out of the game', () => {
    G.land = 1;
    openSetup('ball');
    openSpots('setup');
    leave();
    return eq([G.state, G.land], ['setup', 1]);
  });
  check('a duck that lands a hair past the end of a floor does not shake there', () => {
    let tried = 0,
      worst = 0;
    for (let r = 0; r < 60; r++) {
      newGame(false, true);
      go('play');
      G.ready = 0;
      for (const [k, a, b] of st.segs)
        for (const [x, s] of [
          [a, -1],
          [b, 1],
        ]) {
          const lo = k > 0 && x > 24 && x < 200 && floorAt(x + s * 4, FY[k] + 2, FY[k] + 90);
          if (!lo || floorAt(x + s * 4, FY[k] - 1, FY[k] + 1, 1)) continue;
          ducks = [];
          const d = addDuck('nog', k);
          Object.assign(d, {
            born: 0,
            climb: null,
            x: x + s * 1.5,
            y: FY[k] - 2,
            vy: 1,
            fall: true,
            v: 1,
            dir: s,
            t: 1,
          });
          if (!full(d, x + s * 4, lo.y)) continue;
          tried++;
          f.x = x > 112 ? 20 : 200;
          f.y = FY[k] - 200;
          let turns = 0,
            was = d.dir;
          for (let n = 0; n < 90; n++) {
            stepDuck(d);
            if (d.dir !== was) {
              turns++;
              was = d.dir;
            }
          }
          worst = Math.max(worst, turns);
        }
    }
    return (tried > 10 && worst < 8) || 'tried ' + tried + ', turned ' + worst + ' times';
  });
  check('the Nice list still starts at the cell block with five lives', () => {
    newGame(false);
    return eq([st.name, G.lives, G.game || null], ['CELL BLOCK', 5, null]);
  });
  let bad = 0;
  for (const [n, r] of out) {
    if (r !== true) bad++;
    console.log((r === true ? 'pass  ' : 'FAIL  ') + n + (r === true ? '' : '\n        ' + r));
  }
  return bad ? 1 : 0;
}
function mash() {
  const ks = ['left', 'right', 'up', 'down', 'jump', 'tongue'],
    bad = {},
    saw = {};
  let frames = 0;
  const note = (k, d) => {
    (bad[k] = bad[k] || [0, d])[0]++;
  };
  for (const s of WHAT.split(','))
    for (let run = 0; run < 14; run++) {
      const id = ['street', 'duel', 'cross'].includes(s) ? 'riot' : s,
        r = 1 + (run % 7);
      G.tough = run % 3;
      G.land = run % 7;
      for (const k in key) key[k] = 0;
      newRun(id);
      G.round = r;
      if (id === 'riot') G.part = ['street', 'duel', 'cross'].indexOf(s);
      startStage();
      G.lives = 1e6;
      for (let i = 0; i < 7000; i++) {
        if (i % 7 === 0)
          for (const k of ks)
            Math.random() < (k === 'right' || k === 'tongue' || k === 'up' ? 0.45 : 0.3)
              ? press(k)
              : release(k);
        if (G.state === 'over') break;
        if (i % 1400 === 700 && s === 'street') power(['hgh', 'mistle', 'tinsel'][((i / 700) % 3) | 0]);
        try {
          step();
        } catch (e) {
          note('it crashed: ' + e.message, s + ' round ' + G.round);
          break;
        }
        frames++;
        saw[G.state] = (saw[G.state] || 0) + 1;
        const tag = s + ' round ' + G.round;
        if (![f.x, f.y, G.score, G.t].every(Number.isFinite)) note('a number broke', tag);
        if (G.score < 0) note('negative score', tag);
        if (G.state === 'play' && st.scene && (f.x < -4 || f.x > 228 || f.y < 20 || f.y > 292))
          note('Croak left the screen', tag + ' ' + Math.round(f.x) + ',' + Math.round(f.y));
        if (
          bits.length > 900 ||
          (st.scene && ['foes', 'shots', 'drops', 'inbound'].some(k => bw[k] && bw[k].length > 60))
        )
          note('something piles up', tag);
      }
    }
  for (const k in bad)
    console.log('FAIL  ' + WHAT + ': ' + k + ' (' + bad[k][0] + ' times, e.g. ' + bad[k][1] + ')');
  if (!Object.keys(bad).length)
    console.log(
      'pass  ' + frames + ' frames of random mashing break nothing in ' + WHAT + ' ' + JSON.stringify(saw),
    );
  return Object.keys(bad).length ? 1 : 0;
}
box.inside(() => {
  for (const k in LESSONS) learned[k] = 1;
  Snd.sfx = Snd.play = () => {};
});
process.exitCode = box.inside(what === 'rules' ? rules : mash);
