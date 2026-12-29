// node test/runs.js [sky|nicesky|riot|ball] [games] [lags] [rounds]   Robots play whole runs, many times, and say how it went.
const { load } = require('./_game');
const [what = 'riot', games = 4, lags = '14', upto = 4] = process.argv.slice(2);
const box = load({ helpers: ['_bot.js', '_riders.js'] });
const report = box.inside(
  J => {
    for (const k in LESSONS) learned[k] = 1;
    Snd.sfx = Snd.play = () => {};
    const out = [];
    for (const lag of J.lags)
      for (const tough of [0, 1, 2]) {
        const rows = [],
          why = {};
        let bad = 0;
        for (let r = 0; r < J.runs; r++) {
          G.tough = tough;
          Riders.reset();
          for (const k in key) key[k] = 0;
          if (J.what === 'nicesky') newGame(false, false, 5);
          else {
            G.land = TOUR;
            newRun(J.what);
          }
          const times = [];
          let t0 = 0,
            n = 0,
            d = 0,
            was = G.lives,
            end = '';
          for (; n < 60 * 60 * 14; n++) {
            if (G.state === 'play') Riders[J.what === 'nicesky' ? 'sky' : J.what](lag);
            else if (G.state === 'card') {
              Riders.set({});
              if (G.t > CARD + 2 && G.t % 6 === 0) press('jump');
              else release('jump');
            } else Riders.set({});
            const st0 = G.state;
            step();
            if (![f.x, f.y, G.score].every(Number.isFinite)) {
              end = 'NaN';
              break;
            }
            if (st0 !== 'dying' && G.state === 'dying') {
              const w = G.how + ' ' + G.why;
              why[w] = (why[w] || 0) + 1;
              d++;
            }
            if (st0 === 'card' && G.state === 'play') t0 = n;
            if (st0 === 'play' && G.state === 'clear') times.push(Math.round((n - t0) / 60));
            if (G.state === 'escape' || G.state === 'over' || G.round > J.upto) {
              end = G.state === 'over' ? 'over' : 'done';
              break;
            }
          }
          if (!end) {
            end =
              'STUCK in ' +
              G.state +
              ' round ' +
              G.round +
              ' ' +
              st.scene +
              ' ' +
              JSON.stringify(bw, (k, v) =>
                k === 'got' || k === 'waves' || k === 'things'
                  ? 0
                  : typeof v === 'number'
                    ? Math.round(v * 10) / 10
                    : v,
              ).slice(0, 700);
            bad++;
          }
          rows.push([end, G.round, G.score, d, times.join('/')]);
        }
        const avg = i => Math.round((rows.reduce((a, r) => a + r[i], 0) / rows.length) * 10) / 10;
        out.push(
          [
            'lag ' + lag,
            TOUGH[tough][0].padEnd(6),
            'round ' + avg(1),
            'score ' + avg(2),
            'deaths ' + avg(3),
            rows.filter(r => r[0] === 'done').length + '/' + rows.length + ' finished',
            bad
              ? 'BAD ' +
                rows
                  .filter(r => /STUCK|NaN/.test(r[0]))
                  .map(r => r[0])
                  .join(', ')
              : '',
            'secs ' + rows[0][4],
            JSON.stringify(why),
          ].join('  '),
        );
      }
    return out.join('\n');
  },
  { what, runs: +games, lags: lags.split(',').map(Number), upto: +upto },
);
console.log(report);
if (/STUCK|NaN/.test(report)) {
  console.log('FAIL  a run got stuck');
  process.exitCode = 1;
} else console.log('pass  no run of ' + what + ' ever gets stuck');
