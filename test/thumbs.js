// node test/thumbs.js [adult|child]   Climbs every ladder with unsteady thumbs. A thumb cannot feel glass: it
//   lands off center, drifts, and reacts late.
const { load } = require('./_game');
const box = load();
box.inside(() => {
  for (const k in LESSONS) learned[k] = 1;
  globalThis.A = {
    get f() {
      return f;
    },
    get st() {
      return st;
    },
    G,
    FY,
    STAGES,
    step,
    floor: (x, y) => !!floorAt(x, y - 1, y + 1),
    press,
    release,
    way: typeof wayTo === 'function' ? wayTo : null,
    clean(s, x, fl) {
      newGame(false);
      G.stage = s;
      startStage();
      go('play');
      G.ready = 0;
      st = { ...st, conv: null, bells: [] };
      f.x = x;
      f.y = FY[fl];
      f.ground = true;
    },
    quiet() {
      ducks = [];
      gifts = [];
      vials = [];
      cakes = [];
      balls = [];
      gates = [];
      G.spawnT = G.vialT = 1e9;
      G.time = 1e6;
      f.inv = 1e6;
    },
  };
});
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  bell = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd());
const HANDS = {
    adult: { off: 13, drift: 6, lag: 12, judge: 0.15 },
    child: { off: 24, drift: 11, lag: 21, judge: 0.3 },
  },
  DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const goalOf = (A, n) => A.FY[n];
// One try: walk to a ladder, climb it, and stand still on the next floor. clean = never fell off, never
// walked away from the top, and done in 6 seconds.
function climb(A, kind, hand, s, [fl, lx], from, down) {
  const H = HANDS[hand],
    goal = A.FY[down ? fl : fl + 1],
    start = down ? fl + 1 : fl;
  A.clean(s, lx + from, start);
  A.quiet();
  if (!A.floor(lx + from, goalOf(A, start)) || !A.floor(lx + from / 2, goalOf(A, start))) return null;
  const reach = kind === 'arrows' ? 68 : 45,
    size = kind === 'arrows' ? 205 : 120,
    bias = [bell() * H.off, bell() * H.off];
  let want = null,
    seen = [],
    now = [],
    t = null,
    wob = [0, 0],
    fell = 0,
    had = false,
    plan = 0,
    rest = 0,
    tried = 0,
    done = 0,
    wrong = 0,
    busy = 0;
  for (let n = 0; n < 900; n++) {
    seen.push([A.f.x, A.f.y, !!A.f.lad]);
    const [x, y, lad] = seen[Math.max(0, seen.length - 1 - H.lag)],
      there = Math.abs(y - goal) < 1;
    // Like a person, it judges how long to hold for the distance,
    // lets go, looks, then tries the ladder or taps again.
    const v = down ? 'down' : 'up';
    let next = null;
    if (there) next = null;
    else if (lad || A.f.lad) next = v;
    else if (plan > 0) {
      plan--;
      next = want;
      if (!plan) rest = H.lag;
    } else if (rest > 0) rest--;
    else if (Math.abs(x - lx) < 9 && tried < H.lag * 2) {
      next = v;
      tried++;
    } else {
      tried = 0;
      const d = lx - x;
      plan = Math.max(3, Math.round((Math.abs(d) / 1.2) * (1 + bell() * H.judge)));
      next = d > 0 ? 'right' : 'left';
      if (Math.abs(d) < 2) {
        plan = 0;
        next = v;
      }
    }
    if (next !== want) {
      want = next;
      if (kind === 'slide') bias[0] = bias[1] = 0;
    }
    wob = wob.map(w => w * 0.93 + bell() * H.drift * 0.37);
    const aim = want ? DIR[want].map((d, i) => d * reach + bias[i] + wob[i]) : null;
    if (aim)
      t = t ? t.map((v, i) => v + (aim[i] - v) * 0.3) : kind === 'arrows' ? aim : aim.map(v => v * 0.3);
    else t = null; // a thumb lands on an arrow, but pushes a stick out from the middle
    now = want ? A.arrow(t[0], t[1], size, now) : [];
    for (const k in DIR) now.includes(k) ? A.press(k) : A.release(k);
    if (want) {
      busy++;
      if (now.some(k => k !== want)) wrong++;
    }
    A.step();
    if (A.G.state !== 'play') return { bad: 1, wrong, busy };
    A.quiet();
    if (had && !A.f.lad && !A.f.ground) fell++;
    had = !!A.f.lad;
    const ok = A.f.ground && Math.abs(A.f.y - goal) < 1;
    done = ok ? done + 1 : 0;
    if (done > 40) return { clean: !fell && n < 400, secs: (n - 40) / 60, fell, wrong, busy };
  }
  return { bad: 1, fell, wrong, busy };
}
const now = box.A;
now.arrow = now.way;
const rows = [
  ['arrow pad', now, 'arrows'],
  ['sliding, for comparison', now, 'slide'],
];
let fail = 0;
const REPS = 3,
  only = process.argv[2];
for (const hand in HANDS)
  for (const [name, A, kind] of rows) {
    if (only && only !== hand) continue;
    seed = 7;
    const r = [];
    for (let rep = 0; rep < REPS; rep++)
      for (const s of [0, 1, 3, 4])
        if (A.STAGES[s].lad)
          for (const l of A.STAGES[s].lad)
            for (const down of [false, true])
              for (const from of [-22, 22]) {
                const q = climb(A, kind, hand, s, l, from, down);
                if (q)
                  r.push(
                    Object.assign(q, {
                      tag: A.STAGES[s].name + ' ladder ' + l + (down ? ' down' : ' up') + ' from ' + from,
                    }),
                  );
              }
    const pc = v => Math.round(v * 100) + '%',
      sum = k => r.reduce((a, q) => a + (q[k] || 0), 0),
      good = r.filter(q => q.clean).length / r.length,
      secs = r
        .filter(q => q.secs)
        .map(q => q.secs)
        .sort((a, b) => a - b);
    console.log(
      `${hand.padEnd(6)} ${name.padEnd(28)} clean climbs ${pc(good).padStart(4)} | wrong way ${pc(sum('wrong') / sum('busy')).padStart(4)} of the time | fell off ${String(sum('fell')).padStart(3)} | gave up ${r.filter(q => q.bad).length} | ${secs[secs.length >> 1].toFixed(1)}s | ${r.length} tries`,
    );
    if (A === now && process.argv[3]) {
      const c = {};
      r.filter(q => q.bad).forEach(q => {
        c[q.tag] = (c[q.tag] || 0) + 1;
      });
      console.log(
        Object.entries(c)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 12),
      );
    }
    if (A === now && kind === 'arrows' && good < (hand === 'adult' ? 0.97 : 0.9)) fail = 1;
  }
const say = (n, ok, more) => {
    if (!ok) fail = 1;
    console.log((ok ? 'pass  ' : 'FAIL  ') + n + (ok ? '' : ': ' + JSON.stringify(more)));
  },
  N = now,
  go1 = (k, n) => {
    N.press(k);
    for (let i = 0; i < n; i++) {
      N.step();
      N.quiet();
    }
    N.release(k);
  };
if (!only || only === 'adult') {
  N.clean(0, 44, 0);
  const corner = N.way(60, -60, 200, []),
    kept = N.way(60, -75, 200, ['right']);
  say('a corner is one arrow, and a wobble does not change it', corner.length === 1 && kept[0] === 'right', [
    corner,
    kept,
  ]);
  N.clean(5, 44, 0);
  const fly = [...N.way(60, -60, 200, [])];
  say('flying the sleigh, a corner is both', fly.join() === 'right,up', fly);
  N.clean(0, 56, 0);
  N.quiet();
  go1('up', 60);
  say('up next to a ladder walks him onto it and up one floor, no further', N.f.y === N.FY[1] && !N.f.lad, [
    N.f.x,
    N.f.y,
  ]);
  for (const side of ['left', 'right']) {
    N.clean(0, 44, 0);
    N.quiet();
    go1('up', 18);
    const half = N.f.y;
    go1(side, 60);
    say(
      side + ' halfway up a ladder finishes the climb and steps off that way',
      half < N.FY[0] &&
        half > N.FY[1] &&
        !N.f.lad &&
        N.f.y === N.FY[1] &&
        (side === 'left' ? N.f.x < 44 : N.f.x > 44),
      [half, N.f.x, N.f.y],
    );
  }
}
console.log(fail ? 'FAIL  the arrows climb ladders cleanly' : 'pass  the arrows climb ladders cleanly');
process.exit(fail);
