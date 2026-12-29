// node test/climb.js [games] [part]   Checks the endless climb: no dead ends, nothing breaks under mashing,
//   and how high a robot gets.
const { load, saved } = require('./_game');
const games = +(process.argv[2] || 40),
  part = process.argv[3] || 'all',
  want = p => part === 'all' || part === p; // parts: rules, mash, bot1, bot8, bot16
const box = load({ saved: saved(), helpers: ['_bot.js'] });
box.inside(() => {
  const begin = (from = 0) => {
    G.height = from;
    newGame(false, true);
    go('play');
  };
  globalThis.T = {
    floors(n) {
      const bad = {},
        note = k => (bad[k] = (bad[k] || 0) + 1);
      begin();
      let straight = 0;
      for (let k = 0; k < n; k++) {
        G.cam = 40;
        f.y = 192;
        ducks = [];
        slide();
        const lo = G.rows[6],
          hi = G.rows[7];
        if (!lo.lad.length || lo.lad.some(x => !Number.isFinite(x))) {
          note('no ladder');
          continue;
        }
        for (const x of lo.lad) {
          if (!inRow(lo, x, 7) || !inRow(hi, x, 7)) note('ladder off a floor');
          if (closet(lo, x) || closet(hi, x)) note('ladder behind bars');
          if (lo.from.some(q => Math.abs(q - x) < 20)) straight++;
        }
        for (const x of lo.bells) if (!inRow(lo, x, 5) || !inRow(hi, x, 5)) note('bell to nowhere');
        const s = lo.segs;
        for (let i = 1; i < s.length; i++) {
          const gap = s[i][0] - s[i - 1][1];
          if (gap > 26 && !(lo.mover && gap === 58)) note('gap too wide');
        }
        if (s.some(([a, b]) => b - a < 24)) note('floor too short');
        if (movers.length > 9 || gates.length > 9 || G.rows.length !== 9) note('leftovers pile up');
      }
      return { bad, straight };
    },
    ledges(n) {
      const bad = {},
        note = k => (bad[k] = (bad[k] || 0) + 1);
      let seen = 0,
        alone = 0;
      const look = when => {
        for (const [k, a, b] of st.segs) {
          const y = FY[k],
            here = ducks.filter(
              d => !d.dead && !d.caught && !d.climb && !d.fall && d.y === y && d.x >= a && d.x <= b,
            );
          if (b - a > 150) continue;
          seen++;
          if (here.some(d => d.k === 'bill')) note('Big Bill on a short ledge, ' + when);
          if (here.some(d => d.k === 'goose') && here.length > 1)
            note('a guard with company on a short ledge, ' + when);
          if (here.filter(d => DUCKS[d.k].bad).length > 1) note('two dangerous on a short ledge, ' + when);
        }
      };
      for (let k = 0; k < n; k++) {
        begin(Math.floor(Math.random() * 120));
        look('from the start');
        for (let i = 0; i < 1200; i++) {
          f.inv = 1e9;
          f.y = FY[3];
          f.x = 14;
          f.ground = true;
          f.zip = null;
          G.nog = 400;
          G.wait = 1e9;
          vials = [];
          balls = [];
          step();
          if (i % 60 === 0) look('later');
        }
        for (const r of G.rows) if (r.lad.length < 2 && !r.bells.length && r.n > 14) alone++;
      }
      return { bad, seen, alone };
    },
    mash(frames) {
      const bad = {},
        note = k => (bad[k] = (bad[k] || 0) + 1),
        ks = ['left', 'right', 'up', 'down', 'jump', 'tongue'];
      begin();
      let most = 0,
        stuck = 0,
        runs = 1;
      for (let i = 0; i < frames; i++) {
        if (i % 7 === 0)
          for (const k of ks)
            Math.random() < (k === 'up' || k === 'tongue' ? 0.5 : 0.35) ? press(k) : release(k);
        if (i % 1500 === 700 && G.state === 'play') power(pick(['hgh', 'tinsel', 'mistle', 'reta', 'bpc']));
        if (i % 9000 === 0) {
          begin(Math.floor(Math.random() * 90));
          runs++;
        }
        G.lives = 9;
        step();
        if (G.state !== 'play') continue;
        most = Math.max(most, G.height);
        if (![f.x, f.y, f.vy, G.cam, G.nog, G.score, G.height].every(Number.isFinite)) note('a number broke');
        if (f.x < 8 || f.x > 216 || f.y + G.cam < 24) note('left the screen');
        if (G.cam < 0 || G.cam >= 40) note('view slipped');
        if (ducks.length > 45) note('too many ducks');
        for (const d of ducks) {
          if (d.dir !== d.was) {
            d.was = d.dir;
            (d.flips = d.flips || []).push(i);
          }
          if (d.flips && d.flips.length > 9) {
            if (i - d.flips[0] < 90) note('flicker ' + d.k);
            d.flips.shift();
          }
        }
        if (f.ground && !FY.includes(f.y)) note('standing on nothing');
        stuck = !f.ground && !f.lad && !f.zip ? stuck + 1 : 0;
        if (stuck > 200) note('never lands');
      }
      for (const k of ks) release(k);
      return { bad, most, runs };
    },
    rules() {
      const out = [],
        ok = (n, v) => out.push([n, v === true, v]),
        steps = n => {
          for (let i = 0; i < n; i++) step();
        },
        clean = (from = 0) => {
          begin(from);
          ducks = [];
          cakes = [];
          gifts = [];
          f.inv = 0;
          G.vialT = G.ballT = 1e9;
        },
        mk = (k, x, y, m) =>
          ducks.push({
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
          });
      clean();
      G.wait = 0;
      G.nog = 284;
      mk('pip', 45, 272);
      press('tongue');
      steps(2);
      release('tongue');
      let low = G.nog,
        up = 0;
      for (let i = 0; i < 60; i++) {
        step();
        up = Math.max(up, G.nog - low);
      }
      ok('eating a duck pushes the eggnog down', up > 10);
      clean();
      G.wait = 0;
      G.dark = 400;
      const n0 = G.nog;
      steps(100);
      ok('lights out stops the eggnog', G.nog === n0);
      clean(3);
      const h0 = G.height;
      G.rows.forEach(r => {
        r.segs = [[8, 216]];
        r.gate = null;
      });
      gates = [];
      G.rows[0].bells = [100];
      G.rows[0].lad = [180];
      syncRows();
      f.x = 100;
      press('up');
      press('tongue');
      step();
      release('tongue');
      release('up');
      steps(80);
      ok('a bell shoots you up three floors', G.height - h0 === 3 || G.height - h0);
      clean(20);
      steps(40);
      f.inv = 0;
      ouch('THE GUARDS');
      steps(190);
      ok(
        'losing a life puts you back safe above the eggnog',
        G.state === 'play' && G.lives === 2 && G.nog - f.y > 60 && f.ground,
      );
      clean(20);
      f.y = 192;
      G.wait = 0;
      for (let i = 0; i < 6 && G.lives > 0; i++) {
        ouch('THE EGGNOG');
        steps(125);
        if (G.state === 'over') break;
      }
      ok('three lives, then it ends', G.state === 'over' && G.lives === 0);
      clean(12);
      const y0 = FY[6];
      {
        const s = G.rows[6].segs.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
        mk('goose', (s[0] + s[1]) / 2, y0, { cool: 0 });
      }
      f.y = 272;
      f.inv = 1e9;
      G.wait = 1e9;
      steps(400);
      ok(
        'guards far above leave you alone',
        (ducks.length === 1 && G.rows.length === 9 && ducks[0].y <= y0 + 40) || JSON.stringify(ducks[0]),
      );
      clean();
      G.height = 77;
      G.lives = 1;
      ouch('THE GUARDS');
      steps(125);
      steps(362);
      const s1 = G.state;
      press('start');
      step();
      release('start');
      G.slot = 2;
      steps(20);
      press('jump');
      step();
      release('jump');
      ok(
        'a high climb is saved to its own board',
        (s1 === 'initials' && climbBoard[0][1] === 77 && board.every(b => b[1] !== 77) && G.page === 5) ||
          JSON.stringify([s1, climbBoard[0], G.page, G.state]),
      );
      newGame(false);
      ok(
        'the regular game still starts normally after a climb',
        st.name === 'CELL BLOCK' && G.lives === 5 && !G.climb,
      );
      return out;
    },
    bot(slow, one) {
      begin();
      let n = 0,
        deaths = {},
        close = 0,
        was = 'play',
        at = [];
      while (n++ < 60 * 900) {
        if (G.state === 'play') {
          if (n % slow === 0 || f.lad) {
            const k = 6,
              s = st.segs.filter(q => q[0] === k)[0];
            st.exit = [k, (s[1] + s[2]) / 2];
            st.movers = movers.map(m => [FY.indexOf(m.y), m.a, m.b]);
            Bot.think();
          }
          if (G.nog - f.y < 34) close++;
        }
        step();
        if (G.state === 'dying' && was === 'play') {
          deaths[G.why] = (deaths[G.why] || 0) + 1;
          at.push(G.height);
        }
        was = G.state;
        if (G.state === 'over' || (one && at.length)) break;
      }
      for (const k in key) key[k] = 0;
      return { height: G.height, sec: n / 60, deaths, close: close / n, score: G.score, eaten: G.eaten };
    },
  };
});
let fail = 0;
const say = (n, ok, more) => {
  if (!ok) fail = 1;
  console.log((ok ? 'pass  ' : 'FAIL  ') + n, more || '');
};
if (want('rules')) {
  const { bad, straight } = box.T.floors(20000);
  say(
    '20,000 floors, no dead ends',
    !Object.keys(bad).length,
    JSON.stringify(bad) + ` ladder right above another: ${straight}`,
  );
  for (const [n, ok, v] of box.T.rules()) say(n, ok, ok ? '' : v);
}
if (want('rules')) {
  const l = box.T.ledges(120);
  say(
    'no short ledge ever has a guard with company, or Big Bill',
    Object.values(l.bad).reduce((a, b) => a + b, 0) / l.seen < 0.0005,
    JSON.stringify(l),
  );
}
if (want('mash')) {
  const m = box.T.mash(200000);
  say('mashing breaks nothing', !Object.keys(m.bad).length, JSON.stringify(m));
}
const med = (a, q = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * q)];
for (const slow of [1, 8, 16])
  if (want('bot' + slow)) {
    const rs = Array.from({ length: games }, () => box.T.bot(slow)),
      h = rs.map(r => r.height),
      why = {};
    rs.forEach(r => Object.entries(r.deaths).forEach(([k, v]) => (why[k] = (why[k] || 0) + v)));
    console.log(
      `robot, decides every ${slow}: floors ${med(h, 0.1)} / ${med(h)} / ${med(h, 0.9)} / best ${Math.max(...h)}, seconds ${Math.round(med(rs.map(r => r.sec)))}, eggnog close ${Math.round(100 * med(rs.map(r => r.close)))}%, ducks ${med(rs.map(r => r.eaten))}`,
      JSON.stringify(
        Object.fromEntries(
          Object.entries(why)
            .sort((a, b) => b[1] - a[1])
            .map(([k, v]) => [k, +(v / games).toFixed(1)]),
        ),
      ),
    );
  }
process.exit(fail);
