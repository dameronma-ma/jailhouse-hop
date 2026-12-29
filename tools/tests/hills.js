// node tools/tests/hills.js [last round] [landscape] [first round]   Rolls through every landscape, every round,
//   and says which stretch the robot falls on more than twice.
const { load } = require('./helpers/game');
const [rounds = 12, one, from = 0] = process.argv.slice(2);
const box = load({ helpers: ['riders.js'] });
process.exitCode = box.inside(
  J => {
    for (const k in LESSONS) learned[k] = 1;
    Snd.sfx = Snd.play = () => {};
    let bad = 0;
    for (let land = 0; land < 5; land++)
      for (let r = J.from; r <= J.rounds; r++) {
        if (J.one && +J.one !== land) continue;
        let secs = 0,
          dead = 0,
          stuck = 0;
        const where = {};
        for (const tough of [0, 1, 2])
          for (const lag of [12, 24]) {
            G.tough = tough;
            for (const k in key) key[k] = 0;
            if (r === 0) {
              G.hill = land;
              newGame(false, false, 2);
            } else {
              G.land = land;
              newRun('ball');
              G.round = r;
              startStage();
            }
            go('play');
            G.ready = 0;
            G.lives = 40;
            Riders.reset();
            let n = 0,
              d = 0;
            const log = [];
            for (; n < 60 * 130; n++) {
              const was = G.state;
              if (G.state === 'play') Riders.ball(lag);
              else Riders.set({});
              step();
              if (J.tr)
                log.push(
                  [
                    n,
                    Math.round(ride.b.x),
                    ride.b.y.toFixed(0),
                    ride.b.vx.toFixed(1),
                    ride.b.vy.toFixed(1),
                    ride.b.on ? 'on' : '',
                    Object.keys(key)
                      .filter(k => key[k])
                      .join('+'),
                  ].join(' '),
                );
              if (was === 'play' && G.state === 'dying') {
                d++;
                let x = 0;
                const p = (st.course || COURSE).find(q => {
                    x += q[1];
                    return ride.b.x < x + 14;
                  }),
                  k = JSON.stringify(p).slice(0, 90) + ' ' + G.why;
                where[k] = (where[k] || 0) + 1;
                if (J.tr && d === 1) {
                  console.log(log.slice(-130).join('\n'));
                  const X = ride.b.x;
                  console.log(
                    'GROUND',
                    ride.segs
                      .filter(q => q.b > X - 500 && q.a < X + 200)
                      .map(q => q.a + '-' + q.b + '@' + q.ya)
                      .join(' '),
                    'TOPS',
                    ride.tops
                      .filter(q => q.b > X - 500 && q.a < X + 200)
                      .map(q => q.a + '-' + q.b + '@' + q.y.toFixed(0) + (q.lift ? 'L' : ''))
                      .join(' '),
                  );
                  return 0;
                }
                if (d > 5) break;
              }
              if (G.state === 'clear') break;
            }
            if (G.state !== 'clear') {
              stuck++;
              if (J.tr) {
                console.log(
                  log.slice(-60).join('\n'),
                  JSON.stringify(ride.presses.filter(q => Math.abs(q.x - ride.b.x) < 200)),
                  G.state,
                  d,
                );
                return 0;
              }
            }
            secs += n / 60;
            dead += d;
          }
        if (stuck || dead > 7) bad++;
        console.log(
          LANDS[land][0].padEnd(12),
          'round',
          String(r).padEnd(3),
          (secs / 6).toFixed(0) + 's',
          'falls ' + (dead / 6).toFixed(1),
          stuck ? 'NOT FINISHED x' + stuck : '',
          Object.entries(where)
            .filter(w => w[1] > 2)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(w => w[1] + 'x ' + w[0])
            .join(' | '),
        );
      }
    return bad ? 1 : 0;
  },
  { rounds: +rounds, one, tr: process.env.TRACE, from: +from },
);
if (!process.exitCode) console.log('pass  every round can be finished' + (one ? ', landscape ' + one : ''));
