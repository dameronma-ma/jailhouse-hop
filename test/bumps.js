// node test/bumps.js   Runs into every dangerous duck from every direction with nothing protecting the frog.
// Overlapping bodies must always cost a life. Then checks that each protection says why it worked.
const { load } = require('./_game');
const box = load();
box.inside(() => {
  for (const k in LESSONS) learned[k] = 1;
  const clean = () => {
    newGame(false);
    G.stage = 0;
    startStage();
    go('play');
    ducks = [];
    gifts = [];
    vials = [];
    cakes = [];
    balls = [];
    gates = [];
    G.spawnT = G.vialT = 1e9;
    for (const k in key) key[k] = 0;
    f.inv = 0;
    f.fresh = false;
  };
  const WAYS = {
    'walks right into him': [-26, 0, 1, 0],
    'walks left into him': [26, 0, -1, 0],
    'jumps onto him from the left': [-20, 0, 1, 1],
    'jumps onto him from the right': [20, 0, -1, 1],
    'lands on his head': [0, -30, 0, 0],
    'stands still': [-24, 0, 0, 0],
    'comes up a ladder': 'up',
    'comes down a ladder': 'down',
    'hangs on the ladder he climbs': 'hang',
  };
  globalThis.crashes = k => {
    const bad = [];
    for (const w in WAYS)
      for (const face of [1, -1])
        for (let i = 0; i < 12; i++) {
          clean();
          const v = WAYS[w],
            fl = 3,
            d = addDuck(k, fl);
          d.y = FY[fl];
          d.dir = face;
          d.t = i * 7;
          d.cool = 1e6;
          if (Array.isArray(v)) {
            d.x = 100 + i;
            f.x = d.x + v[0];
            f.y = FY[fl] + v[1];
            f.ground = !v[1];
          } else {
            const lx = 124;
            d.x = lx + (i - 6);
            if (v === 'up') {
              f.x = lx;
              f.y = FY[fl] + 24;
              f.lad = { x: lx, top: FY[fl + 1], bot: FY[fl] };
              f.lad = { x: 64, top: FY[3], bot: FY[2] };
              f.x = 64;
              d.x = 64 + (i - 6);
            } else {
              f.x = lx;
              f.y = FY[fl] - 26;
              f.lad = { x: lx, top: FY[fl + 1], bot: FY[fl] };
              if (v === 'hang') {
                d.climb = { x: lx, y: FY[fl + 1], v: -1 };
                d.x = lx;
              }
            }
          }
          let on = 0,
            worst = 0;
          for (let n = 0; n < 150 && G.state === 'play'; n++) {
            if (Array.isArray(v)) {
              key.right = v[2] > 0;
              key.left = v[2] < 0;
              if (v[3] && n === 0) press('jump');
            } else {
              key.up = v === 'up';
              key.down = v === 'down';
            }
            step();
            shots = [];
            if (G.state !== 'play') break;
            const sx = Math.abs(d.x - f.x),
              sy = f.y - 13 < d.y && f.y > d.y - (k === 'goose' || k === 'bill' ? 17 : 13);
            if (sx < 9 && sy && !(d.wind > 0)) on++;
            else on = 0;
            worst = Math.max(worst, on);
          }
          if (G.state === 'play' && worst > 1)
            bad.push(w + ' for ' + worst + ' steps, facing ' + face + ', try ' + i);
        }
    return bad;
  };
  globalThis.why = () => {
    const out = {};
    const run = (name, set) => {
      clean();
      const d = addDuck('goose', 3);
      d.y = FY[3];
      d.x = 100;
      d.cool = 1e6;
      f.x = 98;
      f.y = FY[3];
      f.ground = true;
      G.sorry = 0;
      set(d);
      let said = '';
      for (let n = 0; n < 6; n++) {
        step();
        if (pops.length) said = said || pops[pops.length - 1].s;
      }
      out[name] = [G.state, said];
    };
    run('stunned', d => {
      d.daze = 100;
    });
    run('blinking', () => {
      f.inv = 40;
    });
    run('dark', () => {
      G.dark = 100;
    });
    run('love', () => {
      f.pow = 'mistle';
      f.powT = 100;
    });
    run('tiny', () => {
      f.pow = 'reta';
      f.powT = 100;
    });
    return out;
  };
});
let fail = 0;
for (const k of ['goose', 'nog', 'card', 'bill']) {
  const bad = box.crashes(k);
  if (bad.length) fail = 1;
  console.log(
    `${bad.length ? 'FAIL ' : 'pass '} running into ${k} always costs a life` +
      (bad.length ? `: ${bad.length} times it did not\n        ` + bad.slice(0, 8).join('\n        ') : ''),
  );
}
{
  const w = box.why();
  for (const k in w) {
    const ok = w[k][0] === 'play' && w[k][1];
    if (!ok) fail = 1;
    console.log(`${ok ? 'pass ' : 'FAIL '} ${k}: ${w[k].join(', ')}`);
  }
}
process.exit(fail);
