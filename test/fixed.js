// node test/fixed.js [frozen|respawn|rest]   One check for each bug found by playing, so it stays fixed.
const { load, saved } = require('./_game');
const box = load({ saved: saved(), helpers: ['_bot.js'] });
box.inside(() => {
  const steps = n => {
      for (let i = 0; i < n; i++) step();
    },
    ALL = ['left', 'right', 'up', 'down', 'jump', 'tongue'],
    off = () => ALL.forEach(release);
  const quiet = (s, naughty = false) => {
    off();
    newGame(naughty);
    G.stage = s;
    startStage();
    go('play');
    ducks = [];
    gifts = [];
    f.inv = 0;
    G.spawnT = G.vialT = G.cakeT = 1e9;
  };
  const foe = (k, x, y, m) => {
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
      ...m,
    };
    ducks.push(d);
    return d;
  };
  globalThis.T = {
    // Mash at random, then hold one direction at a time and see whether he moves at all.
    frozen() {
      const bad = {};
      let tries = 0;
      for (const mode of ['nice', 'naughty', 'climb'])
        for (let s = 0; s < (mode === 'climb' ? 1 : STAGES.length); s++)
          if (mode === 'climb' || !STAGES[s].ride)
            for (let run = 0; run < 160; run++) {
              off();
              if (mode === 'climb') {
                G.height = Math.floor(R(0, 40));
                newGame(false, true);
              } else {
                newGame(mode === 'naughty');
                G.stage = s;
                startStage();
              }
              go('play');
              G.lives = 99;
              const lean = pick(['left', 'right']);
              for (let i = 0; i < 700; i++) {
                if (i % 9 === 0)
                  for (const k of ALL)
                    Math.random() < (k === lean ? 0.7 : k === 'up' ? 0.4 : 0.2) ? press(k) : release(k);
                if (G.state === 'play') f.inv = 9;
                step();
              }
              off();
              ducks = [];
              balls = [];
              shots = [];
              for (let i = 0; i < 60; i++) {
                f.inv = 9;
                step();
              }
              if (G.state !== 'play' || G.ready > 0) continue;
              tries++;
              const x0 = f.x;
              let far = 0;
              for (const k of ['left', 'right']) {
                press(k);
                for (let i = 0; i < 45; i++) {
                  f.inv = 9;
                  G.nog = 400;
                  step();
                  far = Math.max(far, Math.abs(f.x - x0));
                }
                release(k);
              }
              // The warden took the sleigh while we waited, or midnight struck.
              if (G.state !== 'play') {
                tries--;
                continue;
              }
              if (far < 6) {
                const why =
                  (f.lad
                    ? 'on a ladder'
                    : st.conv && st.conv[FY.indexOf(f.y)]
                      ? 'against the wall on a conveyor belt'
                      : 'elsewhere') +
                  ', ' +
                  (mode === 'climb' ? 'climb' : 'level ' + (s + 1));
                bad[why] = (bad[why] || 0) + 1;
              }
            }
      return [tries, bad];
    },
    // Whole robot games. How often does a new life end because
    // someone was standing on him when the blinking stopped?
    respawn() {
      let lives = 0,
        quick = 0,
        over = 0;
      for (let n = 0; n < 40; n++) {
        const climb = n % 2;
        off();
        newGame(!climb && n % 4 === 0, !!climb);
        if (!climb) {
          G.stage = STAGES.map((_, i) => i).filter(i => i && !STAGES[i].ride)[
            n % (STAGES.filter(q => !q.ride).length - 1)
          ];
          startStage();
        }
        go('play');
        let age = -1,
          was = 0,
          st0 = 'play';
        G.lives = 40;
        for (let i = 0; i < 60 * 200 && G.state !== 'over' && G.state !== 'clear'; i++) {
          step();
          if (st0 === 'dying' && G.state === 'play') {
            age = 0;
            lives++;
          }
          st0 = G.state;
          if (G.state === 'play' && age >= 0 && !(G.ready > 0)) {
            age++;
            if (
              f.inv > 0 &&
              age < 400 &&
              ducks.some(
                d =>
                  DUCKS[d.k].bad &&
                  d.k !== 'book' &&
                  !d.born &&
                  !(d.daze > 0) &&
                  Math.abs(d.x - f.x) < 9 &&
                  Math.abs(d.y - f.y) < 12,
              )
            )
              was = 1;
          }
          if (G.state === 'dying' && age >= 0) {
            if (age < 190 && G.why !== 'THE EGGNOG') {
              quick++;
              if (was) over++;
            }
            age = -1;
            was = 0;
          }
          if (
            G.state === 'play' &&
            !(age >= 0 && age < 400) &&
            i % 400 === 0 &&
            !(f.inv > 0) &&
            !(G.ready > 0)
          )
            ouch('test');
        }
      }
      return [lives, quick, over];
    },
    drift() {
      let hits = 0;
      for (let n = 0; n < 60; n++) {
        quiet(0);
        G.vialT = 1;
        for (let i = 0; i < 520 && !f.pow; i++) {
          f.inv = 9;
          const l = G.lives;
          step();
          if (G.lives > l) {
            hits++;
            break;
          }
        }
        if (f.pow) hits++;
      }
      return hits;
    },
    arc() {
      const out = [];
      for (const how of ['standing', 'stick a little up', 'jumping', 'across a gap']) {
        quiet(1);
        f.y = how === 'across a gap' ? FY[2] : 272;
        f.x = 60;
        f.full = true;
        if (how === 'jumping') {
          press('jump');
          steps(9);
        }
        if (how === 'stick a little up') press('up');
        press('right');
        step();
        press('tongue');
        step();
        off();
        const c = cakes[0],
          y = c.y;
        let dev = 0;
        for (let i = 0; i < 70 && !c.dead; i++) {
          step();
          dev = Math.max(dev, Math.abs(c.y - y));
        }
        if (dev > 1) out.push(how + ' (' + Math.round(dev) + ' off line)');
      }
      return out;
    },
    through() {
      const out = [];
      quiet(0);
      foe('snow', 60, FY[1]);
      f.x = 60;
      f.pow = 'hgh';
      f.powT = 300;
      press('jump');
      steps(40);
      off();
      if (!ducks.length) out.push('big Croak ate through the floor');
      quiet(0);
      foe('snow', 70, FY[1]);
      f.x = 70;
      press('up');
      press('tongue');
      steps(24);
      off();
      if (!ducks.length) out.push('tongue went through the floor');
      return out;
    },
    leave() {
      quiet(0);
      G.score = 9000;
      if (typeof quit !== 'function') return 'no way out';
      pause(true);
      quit();
      return (
        (G.state === 'attract' && !paused && board.some(b => b[1] === 9000)) ||
        JSON.stringify([G.state, paused, board])
      );
    },
    bigcake() {
      quiet(1);
      f.pow = 'hgh';
      f.powT = 300;
      cakes.push({ x: f.x + 4, y: 272, v: 0 });
      steps(2);
      return f.full;
    },
  };
});
const T = box.T,
  part = process.argv[2] || 'all',
  want = p => part === 'all' || part === p;
let fail = 0;
const say = (n, ok, more) => {
  if (!ok) fail = 1;
  console.log((ok ? 'pass  ' : 'FAIL  ') + n + (more ? '\n        ' + more : ''));
};
if (want('frozen')) {
  const [tries, bad] = T.frozen();
  say(
    'he can always walk left or right',
    !Object.keys(bad).length,
    `${tries} tries, frozen: ${JSON.stringify(bad)}`,
  );
}
if (want('respawn')) {
  const [lives, quick, over] = T.respawn();
  say(
    'a new life never starts with someone walking onto you',
    over === 0,
    `${lives} new lives, ${quick} lost within 3 seconds, ${over} of those to someone who had walked over him while he blinked`,
  );
}
if (want('rest')) {
  const drift = T.drift();
  say('standing still never sets off a power-up', drift === 0, `${drift} of 60 floated into him`);
  const arc = T.arc();
  say('a thrown fruitcake always flies straight', !arc.length, arc.join(', '));
  const thr = T.through();
  say('nothing goes through a floor', !thr.length, thr.join(', '));
  const l = T.leave();
  say('there is a way back to the main screen, and the score is kept', l === true, l === true ? '' : l);
  say('big Croak picks up a fruitcake like anyone else', T.bigcake());
}
process.exit(fail);
