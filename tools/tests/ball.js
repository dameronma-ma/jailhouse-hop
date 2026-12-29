// node tools/tests/ball.js [games] [roll|high]   Can the hill be finished, how long does it take, and where do
//   people crash?
const { load, saved } = require('./helpers/game');
const games = +(process.argv[2] || 30);
const box = load({ saved: saved(), helpers: ['pilots.js'] });
box.inside(() => {
  globalThis.P = Pilot;
});
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
let fail = 0;
const part = process.argv[3];
for (const kind of ['roll'])
  if (!part || part === kind)
    for (const naughty of [false, true])
      for (const slop of [0, 6, 14]) {
        const rs = Array.from({ length: games }, () => box.P.run(kind, naughty, slop)),
          why = {},
          spots = {};
        rs.forEach(r => {
          for (const k in r.deaths) why[k] = (why[k] || 0) + r.deaths[k];
          r.where.forEach(x => {
            const k = Math.floor(x / 100) * 100;
            spots[k] = (spots[k] || 0) + 1;
          });
        });
        const done = rs.filter(r => r.done).length;
        if (done < games) fail = 1;
        console.log(
          `${done === games ? 'pass ' : 'FAIL '} ${kind} ${naughty ? 'naughty' : 'nice'} off by ${slop}: ${done}/${games} finished, ${med(rs.map(r => r.sec))}s, crashes each ${(rs.reduce((n, r) => n + r.where.length, 0) / games).toFixed(1)}, score ${med(rs.map(r => r.score))}, length ${rs[0].len}`,
          JSON.stringify(why),
          JSON.stringify(spots),
        );
      }
if (!part || part === 'high') {
  const hs = Array.from({ length: games }, () => box.P.run('roll', false, 0, 99, 'high')),
    all = hs.filter(r => r.got.length === 3).length;
  if (!all) fail = 1;
  console.log(
    `${all ? 'pass ' : 'FAIL '} the high road: all three letters in ${all}/${games} games`,
    JSON.stringify(hs.map(r => r.got)),
  );
}
process.exit(fail);
