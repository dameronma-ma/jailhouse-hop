const { execFile } = require('child_process');
const os = require('os');
const path = require('path');
const { load } = require('./helpers/game');

const { mashed, won } = load().inside(() => ({
  mashed: [...new Set([...GAMES.riot.parts, ...REC])],
  won: REC.filter(id => GAMES[id].bad),
}));
const groups = Array.from({ length: Math.ceil(mashed.length / 4) }, (_, i) => mashed.slice(i * 4, i * 4 + 4));

const QUICK = [
  ['rules.js', 'rules'],
  ['rules.js', 'nice'],
  ['rules.js', 'naughty'],
  ['screens.js'],
  ['sounds.js'],
  ['folders.js'],
  ['guides.js'],
  ['bumps.js'],
  ['ledges.js'],
  ['thumbs.js', 'adult'],
  ['thumbs.js', 'child'],
  ['arcade.js', 'rules'],
  ...groups.map(games => ['arcade.js', games.join()]),
  ['rounds.js', won.join(), '4', '2'],
];
const SLOW = [
  ['climb.js', '40', 'rules'],
  ['climb.js', '40', 'mash'],
  ['climb.js', '40', 'bot1'],
  ['climb.js', '40', 'bot8'],
  ['climb.js', '40', 'bot16'],
  ['fixed.js'],
  ['ball.js', '20'],
  ['runs.js', 'riot', '4', '14', '4'],
  ['runs.js', 'ball', '4', '14', '3'],
  ...[0, 1, 2, 3, 4].map(land => ['hills.js', '3', String(land)]),
  ['hills.js', '61', '0', '57'],
];

const args = process.argv.slice(2);
const only = args.find(a => a !== '--all');
let jobs = args.includes('--all') || only ? [...SLOW, ...QUICK] : QUICK;
if (only) jobs = jobs.filter(job => job.join(' ').includes(only));
if (!jobs.length) {
  console.error(`No check is called "${only}".`);
  process.exit(1);
}

const run = job =>
  new Promise(done => {
    const from = Date.now();
    const file = path.join(__dirname, job[0]);
    const limits = { timeout: 5 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 };
    execFile(process.execPath, [file, ...job.slice(1)], limits, (error, stdout, stderr) =>
      done({
        name: job.join(' '),
        output: stdout + stderr,
        passed: (stdout.match(/^pass/gm) || []).length,
        ok: !error && !/^FAIL/m.test(stdout),
        seconds: (Date.now() - from) / 1000,
      }),
    );
  });

(async () => {
  const from = Date.now();
  const results = [];
  const queue = [...jobs];
  const worker = async () => {
    while (queue.length) {
      const result = await run(queue.shift());
      results.push(result);
      console.log(`${result.ok ? 'ok  ' : 'FAIL'}  ${result.name}  ${result.seconds.toFixed(1)}s`);
      if (only || !result.ok) console.log(result.output.replace(/^/gm, '      '));
    }
  };
  await Promise.all(Array.from({ length: Math.min(os.cpus().length, jobs.length) }, worker));
  const failed = results.filter(r => !r.ok);
  const passed = results.reduce((n, r) => n + r.passed, 0);
  const seconds = Math.round((Date.now() - from) / 1000);
  console.log(`\n${passed} checks passed, ${failed.length} of ${results.length} groups failed, ${seconds}s`);
  if (failed.length) process.exitCode = 1;
})();
