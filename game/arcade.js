// Rounds, bests and saved runs. The Naughty list and every game in the rec room keep going, round after
// round, until the lives run out.
// All of it stays on this device.
// How hard: one rule, how fast everybody is.
const TOUGH = [
  ['EASY', 0.82, 'EVERYTHING IS SLOWER'],
  ['MEDIUM', 1, 'THE USUAL SPEED'],
  ['HARD', 1.2, 'EVERYTHING IS FASTER'],
];
const LANDS = [
    [
      'SNOW HILL',
      'OUTRUN THE SNOWBALL',
      'EASY',
      ['HILLS, HOOKS AND CANNONS.', 'HOLD JUMP TO GO HIGHER.', 'LICK GRABS A HOOK.'],
    ],
    [
      'ICE CAVE',
      'THE ICE CRACKS',
      'TRICKY',
      ['KEEP ROLLING ON THE ICE.', 'ICICLES SHAKE, THEN DROP.', 'FAST HITS SMASH WALLS.'],
    ],
    [
      'CANDY LAND',
      'JELLY BOUNCES YOU',
      'EASY',
      ['JELLY BOUNCES YOU. HOLD', 'JUMP TO BOUNCE HIGHER.', 'CHOCOLATE IS STICKY.'],
    ],
    [
      'TOY FACTORY',
      'THE FLOOR MOVES',
      'TRICKY',
      ['ARROWS SHOW THE WAY THE', 'FLOOR PULLS. STAMPERS GO', 'RED BEFORE THEY DROP.'],
    ],
    [
      'GIANT TREE',
      'SWING HOOK TO HOOK',
      'TOUGH',
      ['LICK GRABS A HOOK. LEAVES', 'GO UP AND DOWN. IT IS A', 'LONG WAY DOWN.'],
    ],
  ],
  TOURS = [0, 2, 1, 3, 4],
  TOUR = 5,
  RANDOM = 6; // TOUR: the five in order, one a round. RANDOM: a surprise every round
const store = (k, v) => {
  try {
    if (v === undefined) {
      const s = JSON.parse(localStorage.getItem(k));
      return s && typeof s === 'object' ? s : null;
    }
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
  return null;
};
let bests = store('croak-bests') || {},
  runs = store('croak-runs') || {};
{
  const s = store('croak-choices') || {};
  G.tough = [0, 1, 2].includes(s.tough) ? s.tough : 1;
  G.land = s.land >= 0 && s.land <= RANDOM ? s.land : TOUR;
  G.hill = s.hill >= 0 && s.hill <= RANDOM && s.hill !== TOUR ? s.hill : 0;
}
const choices = () => store('croak-choices', { tough: G.tough, land: G.land, hill: G.hill });
const pushy = () => TOUGH[G.tough][1]; // the one number that How Hard changes
// How much faster this round, or this night, is than the first.
const extra = () => (G.game ? (G.round - 1) * 0.06 : G.loop * 0.08);

// ---------- the games ----------
// make: what a round of it is, as a stage. Rounds change by getting faster, by asking for more, and by moving
// somewhere else, never by piling things on.
const mirror = s => ({
  ...s,
  back: 1,
  segs: s.segs.map(([k, a, b]) => [k, W - b, W - a]),
  lad: s.lad.map(([k, x]) => [k, W - x]),
  bells: s.bells.map(([k, x]) => [k, W - x]),
  gates: s.gates.map(([k, x, d]) => [k, W - x, -d]),
  gifts: s.gifts.map(([k, x]) => [k, W - x]),
  plugs: s.plugs && s.plugs.map(([k, x]) => [k, W - x]),
  exit: [s.exit[0], W - s.exit[1]],
  movers: s.movers && s.movers.map(([k, a, b, w, v]) => [k, W - b, W - a, w, v]),
  conv: s.conv && Object.fromEntries(Object.entries(s.conv).map(([k, v]) => [k, -v])),
  warden: s.warden && s.warden.map(([k, x, d]) => [k, W - x, -d]),
});
// A tower level with somebody else's job in it. on: which buildings it visits, one a round, and every second
// visit is the other way around.
function tower(job, on, r, more = {}) {
  const n = on[(r - 1) % on.length],
    base = STAGES[n],
    s = {
      ...base,
      plugs: 0,
      potters: 0,
      pockets: 0,
      warden: 0,
      hits: 0,
      ...STAGES[job].bad,
      art: base.art,
      segs: base.segs,
      lad: base.lad,
      bells: base.bells,
      exit: base.exit,
      conv: base.conv,
      movers: base.movers,
      vials: STAGES[job].vials,
      geese: STAGES[job].bad.geese || STAGES[job].geese,
      ...more,
    };
  G.stage = n;
  const t = Math.floor((r - 1) / on.length) % 2 ? mirror(s) : s;
  t.plat = platforms(t, t.art);
  return t;
}
const rideRound = (n, more) => {
  G.stage = n;
  return { ...STAGES[n], ...STAGES[n].bad, ...more };
};
const GAMES = {
  riot: {
    name: 'PILLOW RIOT',
    says: 'FIGHT, BOSS, GETAWAY',
    parts: ['street', 'duel', 'cross'],
    tip: ['CLEAR THE STREET, BEAT', 'THE BOSS, THEN HOP AWAY.', 'IT NEVER ENDS.'],
  },
  duel: {
    name: 'BOSS FIGHTS',
    says: 'ONE ON ONE, WITH PILLOWS',
    scene: 'duel',
    tip: ['A NEW BOSS EVERY ROUND.', 'EACH ONE HAS A TRICK.', 'PUT THEM DOWN FOR A NAP.'],
    cast: ['warden', 'bill1'],
  },
  cross: {
    name: 'HOP THE ROAD',
    says: 'DO NOT GET FLATTENED',
    scene: 'cross',
    tip: ['ONE PRESS IS ONE HOP.', 'JUMP HOPS TWO. BRING THE', 'PRESENTS HOME.'],
    cast: ['frogJump', 'present'],
  },
  sky: {
    name: 'SKY SHOOTER',
    says: 'THE TOYS GOT LOOSE',
    scene: 'sky',
    tip: ['PUT THE SIGHT ON A TOY.', 'THE SLEIGH SHOOTS FOR YOU.', 'FLY OUT OF RED CORNERS.'],
    cast: ['sleigh', 'toy'],
  },
  ball: {
    name: 'BALL RUN',
    says: 'FIVE LANDSCAPES',
    land: 1,
    tip: ['HOLD RIGHT TO ROLL.', 'HOLD JUMP TO GO HIGHER.', 'LICK GRABS HOOKS.'],
    cast: ['frog', 'pip1'],
    make: r => {
      const l = G.land === TOUR ? TOURS[(r - 1) % TOUR] : G.land === RANDOM ? surprise(r) : G.land;
      G.stage = 2;
      return {
        ...STAGES[2],
        name: LANDS[l][0],
        sec: LANDS[l][1],
        tip: LANDS[l][3],
        win: 'MADE IT!',
        grow: r > 1 ? 'FASTER THAN LAST TIME' : 'EVERY FLAG IS FASTER',
        land: l,
        course: course(l, r),
        par: 55,
        song: LANDSONG[l],
      };
    },
  },
  hunt: {
    name: 'MONSTER HUNT',
    says: 'YOU ARE BIG. THEY RUN',
    bad: 1,
    tip: ['YOU ARE BIG. THEY RUN.', 'CATCH THEM ALL BEFORE', 'MIDNIGHT.'],
    cast: ['jacked', 'cook1'],
    make: r => {
      const n = Math.min(16, 7 + r);
      return tower(0, [0, 1, 3, 4], r, { need: [n, n] });
    },
  },
  food: {
    name: 'FOOD FIGHT',
    says: 'LINE THEM UP. THROW',
    bad: 1,
    tip: ['HOLD A FRUITCAKE AND THEY', 'FOLLOW YOU. LINE THEM UP', 'AND THROW IT.'],
    cast: ['cake', 'snow1'],
    make: r =>
      tower(1, [1, 0], r, {
        conv: { 1: 0.5, 3: -0.5 },
        grow: r > 2 ? 'HIT 3, THEN 4, THEN 5' : 'HIT 2, THEN 3, THEN 4',
      }),
  },
  dark: {
    name: 'LIGHTS OUT',
    says: 'THE DARK IS YOURS',
    bad: 1,
    tip: ['YOU ARE SAFE IN THE DARK.', 'STEAL A KEY: LIGHTS ON.', 'PULL A PLUG: DARK AGAIN.'],
    cast: ['frog', 'goose1'],
    make: r =>
      tower(3, [3, 0, 1], r, {
        pockets: 1,
        plugs: STAGES[3].plugs,
        keyFloors: STAGES[3].keyFloors,
        conv: 0,
        naughty: [
          ['pip', 'snow', 'nog'],
          ['pip', 'nog', 'nog'],
          ['snow', 'nog', 'card'],
        ][Math.min(2, Math.floor((r - 1) / 2))],
      }),
  },
  guard: {
    name: 'GUARD DUTY',
    says: 'KEEP THE SLEIGH',
    bad: 1,
    tip: ['THE WARDEN WANTS HIS', 'SLEIGH BACK. ROLL YOUR', 'ORNAMENTS AT HIM.'],
    cast: ['warden', 'sleigh'],
    make: r => {
      const n = Math.min(9, 4 + r);
      return tower(4, [4], r, { warden: STAGES[4].bad.warden, bells: [], hits: [n, n] });
    },
  },
  snow: {
    name: 'SNOWBALL',
    says: 'GROW OR MELT',
    bad: 1,
    tip: ['ROLL OVER DUCKS TO GROW.', 'YOU MELT ALL THE TIME.', 'DO NOT MELT AWAY.'],
    cast: ['snowy', 'pip1'],
    make: () => rideRound(2, { grow: 'YOU MELT FASTER EACH ROUND' }),
  },
  coal: {
    name: 'COAL DROP',
    says: 'DOWN THE CHIMNEYS',
    bad: 1,
    tip: ['DROP COAL DOWN CHIMNEYS.', 'THE DOTS SHOW WHERE IT', 'LANDS.'],
    cast: ['coal', 'sleigh'],
    make: r => {
      const n = Math.min(24, 10 + r * 2);
      return rideRound(5, { hits: [n, n] });
    },
  },
};
const REC = ['sky', 'ball', 'cross', 'duel', 'hunt', 'food', 'dark', 'guard', 'snow', 'coal'];
const SCENEST = {
  street: r => ({
    name: STREETS[(r - 1) % 4][0],
    sec: 'THE PILLOW RIOT',
    verb: 'Swing',
    tip: [
      (keysUsed ? 'X SWINGS.' : 'TAP SWING.') + ' HIT THEM',
      'UNTIL THEY ARE DIZZY, THEN',
      'LICK ONE UP AND THROW HIM.',
    ],
    grow: r > 1 ? 'FASTER THAN LAST TIME' : 'EVERY FIGHT IS FASTER',
    song: STREETS[(r - 1) % 4][1],
    win: 'STREET CLEARED!',
  }),
  duel: r => {
    const b = bossOf(r),
      t = TRICKS[b.trick];
    return {
      name: b.name,
      sec: tricksOf(r).length > 1 ? 'HE LEARNED A NEW TRICK' : 'THE BIG ONE',
      tip: [t[0], t[1], (keysUsed ? 'X SWINGS.' : 'TAP SWING.') + ' DOWN BLOCKS.'],
      says: b.says,
      verb: 'Swing',
      song: 'rest',
      win: 'SOUND ASLEEP!',
    };
  },
  cross: () => ({
    name: 'HOP THE ROAD',
    sec: G.game === 'cross' ? 'BRING THE PRESENTS HOME' : 'THE GETAWAY',
    tip: ['ONE PRESS IS ONE HOP.', 'JUMP HOPS TWO. RIDE THE', 'ICE OVER THE RIVER.'],
    grow: G.game === 'cross' ? 'FASTER AFTER EVERY TRIP' : 'FASTER EVERY ROUND',
    song: 'wish',
    win: G.game === 'cross' ? 'ALL HOME!' : 'CLEAN GETAWAY!',
  }),
  sky: r => skyStage(r),
};
const gameNow = () => GAMES[G.game],
  sceneNow = () => {
    const g = gameNow();
    return g.parts ? g.parts[G.part] : g.scene;
  };
function roundStage() {
  const s = sceneNow();
  G.naughty = !!gameNow().bad;
  G.stage = 0;
  return s ? { need: [0, 0], art: 0, ...SCENEST[s](G.round), scene: s } : gameNow().make(G.round);
}

// ---------- a run ----------
const slot = (id = G.game) => id + (id === 'ball' ? G.land : '') + ':' + G.tough,
  bestOf = id => bests[slot(id)];
// How far the best run of a game got, on any setting. Stars are for finishing round 3, 6 and 10.
const farthest = id =>
    Object.keys(bests)
      .filter(k => k.replace(/\d*:\d$/, '') === id)
      .reduce((n, k) => Math.max(n, bests[k].d || 0), 0),
  starsOf = id => [3, 6, 10].filter(n => farthest(id) >= n).length,
  allStars = () => REC.reduce((n, id) => n + starsOf(id), 0);
function newRun(id, saved) {
  Object.assign(
    G,
    {
      game: id,
      naughty: false,
      climb: false,
      loop: 0,
      stage: 0,
      round: 1,
      part: 0,
      score: 0,
      lives: 3,
      next: 10000,
      eaten: 0,
      spat: 0,
      presents: 0,
      seed: 1 + Math.floor(Math.random() * 1e6),
    },
    saved || {},
  );
  const b = bestOf();
  G.was = b ? { ...b } : null;
  G.beat = 0;
  Snd.sfx('coin');
  startStage();
  // The page he just started from already said what to do. A surprise has to introduce itself.
  if (!gameNow().parts && G.round === 1 && !(gameNow().land && G.land === RANDOM)) {
    go('play');
    G.ready = 50;
    Snd.play(st.song, 1);
  }
}
// Best round and best score are kept apart, because a good run can beat one and not the other.
function keepBest(done = 0) {
  if (!G.game || !(G.score > 0 || G.round > 1)) return false;
  const k = slot(),
    b = bests[k] || { r: 0, s: 0, d: 0 },
    better = G.round > b.r || G.score > b.s;
  bests[k] = {
    r: Math.max(b.r, G.round),
    s: Math.max(b.s, G.score),
    d: Math.max(b.d || 0, done, G.round - 1),
  };
  store('croak-bests', bests);
  return better;
}
const newBest = () => !!G.was && G.score > G.was.s;
function saveRun() {
  if (G.round === 1 && !G.part) return;
  const { round, part, score, lives, next, eaten, spat, presents, seed } = G;
  runs[slot()] = { round, part, score, lives, next, eaten, spat, presents, seed };
  store('croak-runs', runs);
}
function dropRun() {
  delete runs[slot()];
  store('croak-runs', runs);
}
function nextRound() {
  const g = gameNow();
  if (g.parts && G.part < g.parts.length - 1) G.part++;
  else {
    G.part = 0;
    G.round++;
  }
  keepBest();
  startStage();
  saveRun();
}
function sceneDone(bonus) {
  G.bonus = Math.round(bonus / 10) * 10;
  G.paid = 0;
  f.full = false;
  f.pow = null;
  add(G.bonus);
  go('clear');
  Snd.play(null);
  Snd.sfx('clear');
}
function chase2() {
  if (G.game && newBest() && !G.beat) {
    G.beat = 1;
    say('NEW BEST SCORE!', 'KEEP IT GOING', '#ff88e4');
    Snd.sfx('life');
  }
}

// ---------- the pages before a game ----------
const setupRows = () => {
  const s = runs[slot(G.at)];
  return ['tough', ...(GAMES[G.at].land ? ['land'] : []), ...(s ? ['go'] : []), 'new', 'back'];
};
function openSetup(id) {
  G.at = id;
  G.game = id;
  const rows = setupRows();
  G.row = rows.indexOf(runs[slot(id)] ? 'go' : 'new');
  go('setup');
}
function change(row, d) {
  if (row === 'land') return openSpots('setup');
  const was = G.tough;
  G.tough = clamp(G.tough + d, 0, 2);
  if (was === G.tough) return;
  choices();
  Snd.sfx('tick');
}
function pressRow(row) {
  if (row === 'tough' || row === 'land') return change(row, row === 'tough' && G.tough === 2 ? -2 : 1);
  if (row === 'back') {
    Snd.sfx('tick');
    G.game = null;
    go(G.at === 'riot' ? 'select' : 'rec');
    return;
  }
  if (row === 'new') {
    dropRunAt();
    newRun(G.at);
  } else newRun(G.at, runs[slot(G.at)]);
}
function dropRunAt() {
  delete runs[slot(G.at)];
  store('croak-runs', runs);
}
function stepSetup() {
  const rows = setupRows();
  G.row = clamp(G.row, 0, rows.length - 1);
  if (hit.up || hit.down) {
    const n = clamp(G.row + (hit.down ? 1 : -1), 0, rows.length - 1);
    if (n !== G.row) Snd.sfx('tick');
    G.row = n;
  }
  if (hit.left || hit.right) {
    const at = rows[G.row];
    change(at === 'land' ? 'land' : 'tough', hit.right ? 1 : -1);
    if (G.state !== 'setup') return;
    const now = setupRows();
    G.row = clamp(now.indexOf(at) < 0 ? now.indexOf('new') : now.indexOf(at), 0, now.length - 1);
  } else if (G.t > 12 && anyKey()) pressRow(rows[G.row]);
}
function stepRec() {
  const n = REC.length,
    was = (G.shelf = clamp(G.shelf || 0, 0, n));
  if (hit.right && G.shelf % 2 === 0 && G.shelf < n) G.shelf++;
  if (hit.left && G.shelf % 2) G.shelf--;
  if (hit.down) G.shelf = G.shelf >= n - 2 ? n : G.shelf + 2;
  if (hit.up) G.shelf = G.shelf === n ? n - 2 : Math.max(G.shelf % 2, G.shelf - 2);
  if (G.shelf !== was) Snd.sfx('tick');
  if (G.t > 12 && anyKey()) openShelf(G.shelf);
}
function openShelf(i) {
  Snd.sfx('coin');
  if (i >= REC.length) {
    G.game = null;
    go('select');
  } else {
    G.shelf = i;
    openSetup(REC[i]);
  }
}
// On the Nice list and the climb, the card before a level has the same choice on it. In a run of rounds he
// picks once, at the start, so that the bests can be compared.
const cardRows = () => (G.game ? [] : ['tough', ...(st.ride === 'roll' && !st.flip ? ['hill'] : [])]);
function stepCard() {
  const rows = cardRows();
  if (!rows.length) return;
  if (hit.up || hit.down) {
    const n = clamp((G.crow || 0) + (hit.down ? 1 : -1), 0, rows.length - 1);
    if (n !== G.crow) Snd.sfx('tick');
    G.crow = n;
  }
  const at = rows[Math.min(G.crow || 0, rows.length - 1)];
  if (hit.left || hit.right || (at === 'hill' && G.t > CARD && anyKey())) cardChange(at, hit.left ? -1 : 1);
}
function cardChange(row, d) {
  if (row === 'hill') return openSpots('card');
  const t = G.t,
    a = G.tough;
  G.tough = clamp(G.tough + d, 0, 2);
  if (a === G.tough) return;
  choices();
  startStage(true);
  G.t = t;
  Snd.sfx('tick');
}

// ---------- where to roll ----------
// One picture for each landscape, opened from the page before Ball Run and from the card of the Big Hill. A
// run can also go through them in order. Either can be a surprise.
const another = l => (l + 1 + Math.floor(Math.random() * 4)) % 5; // any landscape but this one
// Never the same one twice in a row. A run that is picked up later gets the same ones again.
const surprise = r => {
  const q = rnd(G.seed || 1);
  let l = Math.floor(q() * 5);
  for (let k = 1; k < r; k++) l = (l + 1 + Math.floor(q() * 4)) % 5;
  return l;
};
function hillNow(again) {
  if (G.hill !== RANDOM) return G.hill;
  if (!again || !(G.roll >= 0)) G.roll = G.roll >= 0 ? another(G.roll) : Math.floor(Math.random() * 5);
  return G.roll;
}
const spotList = () => (G.from === 'card' ? [0, 1, 2, 3, 4, RANDOM] : [0, 1, 2, 3, 4, TOUR, RANDOM]),
  spotNow = () => (G.from === 'card' ? G.hill : G.land),
  spotName = l => (l === TOUR ? 'ALL OF THEM' : l === RANDOM ? 'RANDOM' : LANDS[l][0]);
function openSpots(from) {
  G.from = from;
  G.spot = Math.max(0, spotList().indexOf(spotNow()));
  Snd.sfx('tick');
  go('spots');
}
function closeSpots(l) {
  // l is the one picked, or nothing for Back
  if (l !== undefined) {
    if (G.from === 'card') {
      G.hill = l;
      if (l === RANDOM) G.roll = another(st.land || 0);
    } else G.land = l;
    choices();
    Snd.sfx('coin');
  } else Snd.sfx('tick');
  if (G.from === 'card') {
    G.crow = 0;
    startStage(true);
  } else openSetup(G.at);
}
// Where every picture is, and the Back button last: x, y, width, height.
const spotBoxes = () => {
  const n = spotList().length;
  return [
    ...spotList().map((_, i) => [10 + (i % 2) * 104, 49 + (i >> 1) * 55, 100, 53]),
    n % 2 ? [114, 232, 100, 18] : [62, 224, 100, 18],
  ];
};
function stepSpots() {
  const n = spotList().length,
    was = G.spot;
  if (hit.right && G.spot % 2 === 0 && G.spot < n) G.spot++;
  else if (hit.left && G.spot % 2) G.spot--;
  else if (hit.down) G.spot = Math.min(n, G.spot + 2);
  else if (hit.up && G.spot > 1) G.spot -= 2;
  if (G.spot !== was) Snd.sfx('tick');
  else if (G.t > 12 && anyKey()) closeSpots(spotList()[G.spot]);
}
function tapSpots(x, y) {
  const i = spotBoxes().findIndex(
    ([a, b, w, h]) => x >= a - 2 && x < a + w + 2 && y >= b - 1 && y < b + h + 1,
  );
  if (i >= 0) {
    G.spot = i;
    closeSpots(spotList()[i]);
  }
}

// ---------- drawing the pages ----------
const STARART = paint('...Y\n...Y\nYYYYYYY\n.YYYYY\n..YYY\n.YY.YY\n.Y...Y'),
  STAROFF = paint('...D\n...D\nDDDDDDD\n.DDDDD\n..DDD\n.DD.DD\n.D...D');
SPR.snowy = SPL.snowy = (() => {
  const [c, x] = mk(24, 24);
  oval(x, 12, 12, 11, 11, '#8cb8e4');
  oval(x, 12, 11, 9, 9, '#fcfcfc');
  x.drawImage(SPR.frog, 5, 5);
  return c;
})();
function rowStars(id, x, y) {
  for (let i = 0; i < 3; i++) cx.drawImage(i < starsOf(id) ? STARART : STAROFF, x + i * 9, y);
}
function arrows(x, y, w, on) {
  const k = on && !calm ? (G.t >> 4) % 2 : 0;
  cx.fillStyle = on ? '#fcd840' : '#7c829c';
  for (let j = 0; j < 5; j++) {
    cx.fillRect(x - k + j, y + 4 - j, 1, j * 2 + 1);
    cx.fillRect(x + w + k - j, y + 4 - j, 1, j * 2 + 1);
  }
}
// A choice that says what it is and shows it can be changed: < MEDIUM >.
function chooser(y, name, now, on, color = '#fcd840') {
  cx.fillStyle = on ? color : '#34376e';
  cx.fillRect(12, y, 200, 18);
  cx.fillStyle = on ? '#181438' : '#0e0c20';
  cx.fillRect(13, y + 1, 198, 16);
  T8(name, 18, y + 5, on ? '#fcfcfc' : '#7c829c');
  arrows(94, y + 5, 112, on);
  T8(now, 150, y + 5, on ? color : '#c6cbdc', 0.5);
}
const TCOL = ['#54e868', '#fcd840', '#ff4458'];
function drawSetup() {
  const id = G.at,
    g = GAMES[id],
    b = bestOf(id),
    rows = setupRows();
  wall();
  candy(cx, g.name, 112 - g.name.length * 8, 36, 2);
  const spot = g.land && G.land < TOUR ? LANDS[G.land] : null;
  T8(
    spot ? spot[2] + ': ' + spot[1] : g.land && G.land === RANDOM ? 'A SURPRISE EVERY ROUND' : g.says,
    112,
    57,
    '#fc8c28',
    0.5,
  );
  castOf(id, 104);
  (spot ? spot[3] : g.tip).forEach((s, i) => T8(s, 112, 111 + i * 11, '#fcfcfc', 0.5));
  if (b) {
    T8('YOUR BEST: ROUND ' + b.r, 112, 149, '#ff88e4', 0.5);
    T8(b.s + ' POINTS', 112, 160, '#ff88e4', 0.5);
  } else T8('NO BEST YET. SET ONE!', 112, 154, '#7c829c', 0.5);
  const h = 19,
    y0 = 272 - rows.length * h;
  rows.forEach((r, i) => {
    const y = y0 + i * h,
      on = G.row === i;
    if (r === 'tough') return chooser(y, 'HOW HARD', TOUGH[G.tough][0], on, TCOL[G.tough]);
    if (r === 'land') return picker(y, G.land, on);
    const s =
        r === 'go'
          ? 'KEEP GOING: ROUND ' + runs[slot(id)].round
          : r === 'new'
            ? rows.includes('go')
              ? 'START OVER'
              : 'START'
            : 'BACK',
      c = r === 'back' ? '#c6cbdc' : '#54e868';
    cx.fillStyle = on ? c : '#34376e';
    cx.fillRect(12, y, 200, 18);
    cx.fillStyle = on ? '#181438' : '#0e0c20';
    cx.fillRect(13, y + 1, 198, 16);
    T8(s, 112, y + 5, on ? c : '#7c829c', 0.5);
  });
}
// A small scene for each game, standing on a line at y.
function castOf(id, y) {
  const run = 1 + ((G.t >> 3) % 2),
    bob = Math.round(Math.sin(G.t * 0.1) * 2);
  cx.fillStyle = '#5a6398';
  cx.fillRect(30, y, 164, 2);
  if (id === 'riot') {
    fighter(['frogRun1', 'frog', 'frogRun2', 'frog'][(G.t >> 3) % 4], 62, y, 1, 1, (G.t % 40) / 24, true);
    fighter('pip' + run, 96, y, -1, 1, undefined);
    fighter('goose1', 126, y, -1, 1, 'block');
    put('bill' + run, 164, y, true);
  } else if (id === 'duel') {
    fighter('frog', 74, y, 1, 1, (G.t % 50) / 30, true);
    T8('VS', 108, y - 18, '#fcd840', 0.5);
    fighter('warden', 146, y, -1, 1, 'up');
  } else if (id === 'cross') {
    put('frogJump', 60, y - 4 - Math.abs(bob) * 3);
    drawCar({ k: 'truck', w: 54, x: 88 }, y, -1);
    put('present', 172, y);
  } else if (id === 'sky') {
    stamp('ginger', 112, y - 24 + bob, 1.1);
    stamp('orn', 158, y - 22 - bob, 1, 0, 0);
    stamp('robot', 188, y - 22 + bob, 1);
    corners(158, y - 22 - bob, 18, '#4cff7c', 2);
    drawShip(52, y - 4, G.t, 0.8);
  } else if (id === 'ball') {
    spotPic(G.state === 'setup' ? G.land : st.land || 0, 30, y - 38, 164, 42);
    const x = G.state === 'setup' && G.land === RANDOM ? 56 : 62 + (G.t % 120) * 0.8;
    cx.globalAlpha = 0.3;
    oval(cx, x, y - 12, 12, 12, '#a9dcff');
    cx.globalAlpha = 1;
    put('frog', x, y - 2);
    ringOf(x, y - 12, 12, G.t * 0.066);
  } else if (id === 'hunt') {
    put('jacked', 72, y);
    put('nog' + run, 112, y);
    put('cook' + run, 138, y);
    put('pip' + run, 162, y);
  } else if (id === 'food') {
    put('frog', 56, y);
    cx.drawImage(SPR.cake, 62, y - 13);
    ['pip', 'snow', 'cook', 'pip'].forEach((k, i) => put(k + run, 92 + i * 22, y, true));
  } else if (id === 'dark') {
    put('frog', 70, y);
    drawPlug({ x: 104, y });
    put('goose' + run, 146, y);
    cx.drawImage(keyRim, 140, y - 36 + bob);
  } else if (id === 'guard') {
    put('frog', 60, y);
    bauble(104 + (G.t % 30), y - 5, '#44c23c', 5, G.t * 0.1);
    put('warden', 160, y, true);
  } else if (id === 'snow') {
    drawSnow(80, y, 16, G.t * 0.06);
    put('pip' + run, 122, y);
    put('snow' + run, 144, y);
  } else {
    put('sleigh', 78, y - 24);
    put('frog', 77, y - 28);
    drawLump(112, y - 16 + bob, 0);
    cx.fillStyle = '#a84050';
    cx.fillRect(138, y - 20, 18, 20);
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(136, y - 23, 22, 4);
  }
}
function ringOf(x, y, r, a) {
  for (let k = 0; k < 40; k++) {
    const t = (k / 40) * Math.PI * 2;
    cx.fillStyle = k % 10 < 5 ? '#e8283c' : '#fcfcfc';
    cx.fillRect(Math.round(x + Math.cos(t + a) * r) - 1, Math.round(y + Math.sin(t + a) * r) - 1, 2, 2);
  }
}
const recBoxes = () => [
  ...REC.map((_, i) => [10 + (i % 2) * 104, 60 + (i >> 1) * 38, 100, 35]),
  [62, 253, 100, 16],
];
function drawRec() {
  wall();
  T8('THE REC ROOM', 112, 34, '#5cf0d0', 0.5);
  cx.drawImage(STARART, 60, 47);
  T8(allStars() + ' OF ' + REC.length * 3 + ' STARS', 72, 47, '#fcd840');
  const boxes = recBoxes();
  REC.forEach((id, i) => {
    const [x, y] = boxes[i],
      on = G.shelf === i,
      g = GAMES[id];
    cx.fillStyle = on ? '#5cf0d0' : '#34376e';
    cx.fillRect(x, y, 100, 35);
    cx.fillStyle = on ? '#181438' : '#0e0c20';
    cx.fillRect(x + 1, y + 1, 98, 33);
    T8(g.name, x + 50, y + 4, on ? '#5cf0d0' : '#c6cbdc', 0.5);
    rowStars(id, x + 6, y + 22);
    cx.globalAlpha = on ? 1 : 0.6;
    cx.save();
    cx.beginPath();
    cx.rect(x + 34, y + 12, 64, 22);
    cx.clip();
    g.cast.forEach((k, j) => put(k, x + 50 + j * 30, y + 34 + Math.max(0, SPR[k].height - 24), j > 0));
    cx.restore();
    cx.globalAlpha = 1;
  });
  const on = G.shelf === REC.length;
  cx.fillStyle = on ? '#c6cbdc' : '#34376e';
  cx.fillRect(62, 253, 100, 16);
  cx.fillStyle = on ? '#181438' : '#0e0c20';
  cx.fillRect(63, 254, 98, 14);
  T8('BACK', 112, 257, on ? '#fcfcfc' : '#7c829c', 0.5);
}
function tapSetup(x, y) {
  const rows = setupRows(),
    i = Math.floor((y - (272 - rows.length * 19)) / 19);
  if (i < 0 || i >= rows.length) return;
  G.row = i;
  const r = rows[i];
  if (r === 'tough') change(r, x < 150 ? -1 : 1);
  else pressRow(r);
}
// A choice that opens the pictures: a scrap of the landscape, its name, and an arrow.
function picker(y, l, on) {
  cx.fillStyle = on ? '#58a8ff' : '#34376e';
  cx.fillRect(12, y, 200, 18);
  cx.fillStyle = on ? '#181438' : '#0e0c20';
  cx.fillRect(13, y + 1, 198, 16);
  T8('WHERE', 18, y + 5, on ? '#fcfcfc' : '#7c829c');
  spotPic(l, 64, y + 1, 34, 16, 1);
  T8(spotName(l), 150, y + 5, on ? '#58a8ff' : '#c6cbdc', 0.5);
  const k = on && !calm ? (G.t >> 4) % 2 : 0;
  cx.fillStyle = on ? '#fcd840' : '#7c829c';
  for (let j = 0; j < 5; j++) cx.fillRect(206 + k - j, y + 9 - j, 1, j * 2 + 1);
}
function drawSpots() {
  wall();
  T8('WHERE TO ROLL?', 112, 38, '#58a8ff', 0.5);
  const B = spotBoxes(),
    L = spotList();
  L.forEach((l, i) => {
    const [x, y, w, h] = B[i],
      on = G.spot === i,
      [say, c] =
        l === TOUR
          ? ['ONE BY ONE', '#5cf0d0']
          : l === RANDOM
            ? ['A SURPRISE', '#ff88e4']
            : [LANDS[l][2], TCOL[['EASY', 'TRICKY', 'TOUGH'].indexOf(LANDS[l][2])]];
    cx.fillStyle = on ? '#58a8ff' : '#34376e';
    cx.fillRect(x - on, y - on, w + on * 2, h + on * 2);
    cx.fillStyle = on ? '#181438' : '#0e0c20';
    cx.fillRect(x + 1, y + 1, w - 2, h - 2);
    spotPic(l, x + 1, y + 1, 98, 32);
    if (on) {
      const bx = x + 14 + (calm ? 30 : (G.t * 0.6) % 72);
      if (l < TOUR) {
        cx.save();
        cx.translate(bx, y + 28);
        cx.scale(0.7, 0.7);
        put('frog', 0, -2);
        ringOf(0, -12, 12, bx / 9);
        cx.restore();
      }
    }
    T8(spotName(l), x + 50, y + 35, on ? '#fcfcfc' : '#c6cbdc', 0.5);
    T8(say, x + 50, y + 44, c, 0.5);
  });
  const [x, y, w, h] = B[L.length],
    on = G.spot === L.length;
  cx.fillStyle = on ? '#c6cbdc' : '#34376e';
  cx.fillRect(x, y, w, h);
  cx.fillStyle = on ? '#181438' : '#0e0c20';
  cx.fillRect(x + 1, y + 1, w - 2, h - 2);
  T8('BACK', x + w / 2, y + 5, on ? '#fcfcfc' : '#7c829c', 0.5);
}
function tapRec(x, y) {
  if (y >= 250) return openShelf(REC.length);
  const i = Math.floor((y - 60) / 38) * 2 + (x > 112 ? 1 : 0);
  if (y >= 60 && i >= 0 && i < REC.length) openShelf(i);
}
// Before every round after the first, and before each part of the riot.
function drawRoundCard() {
  const g = gameNow(),
    s = sceneNow(),
    b = bestOf(G.game);
  T8(
    'ROUND ' + G.round + (g.parts ? ': ' + (G.part + 1) + ' OF ' + g.parts.length : ''),
    112,
    38,
    '#5cf0d0',
    0.5,
  );
  candy(cx, st.name, 112 - st.name.length * 8, 52, 2);
  T8(st.sec, 112, 74, '#fc8c28', 0.5);
  if (s === 'duel') {
    const B = bossOf(G.round),
      q = SPR[B.k],
      y = 158;
    cx.fillStyle = '#20264e';
    cx.fillRect(30, 86, 164, 72);
    cx.fillStyle = '#981030';
    for (let i = 0; i < 8; i++) cx.fillRect(30 + i * 21, 86, 10, 72);
    cx.fillStyle = 'rgba(8,6,24,.55)';
    cx.fillRect(30, 86, 164, 72);
    cx.save();
    cx.beginPath();
    cx.rect(30, 86, 164, 72);
    cx.clip();
    cx.drawImage(
      SPL[B.k],
      112 - q.width,
      y -
        Math.max(62, q.height * 2) +
        Math.round(Math.sin(G.t * 0.08)) +
        (q.height * 2 < 62 ? 62 - q.height * 2 : 0),
      q.width * 2,
      q.height * 2,
    );
    cx.restore();
    B.says.forEach((t, i) => T8(t, 112, 168 + i * 11, '#f6e6c4', 0.5));
  } else {
    castOf(s === 'street' ? 'riot' : s || G.game, 142);
    T8(TOUGH[G.tough][0] + ' SPEED', 112, 164, TCOL[G.tough], 0.5);
    T8('SCORE ' + G.score, 112, 178, '#fcfcfc', 0.5);
  }
  st.tip.forEach((t, i) =>
    T8(t.replace('#', st.hits ? st.hits[1] : G.num), 112, 196 + i * 12, '#fcfcfc', 0.5),
  );
  if (st.grow) T8(st.grow, 112, 235, '#fc8c28', 0.5);
  if (b) T8('BEST: ROUND ' + b.r + ', ' + b.s, 112, 250, '#ff88e4', 0.5);
  if (G.t > CARD && ((G.t >> 4) % 3 || calm))
    T8(keysUsed ? 'PRESS ENTER TO START' : 'TAP TO START', 112, 266, '#fcd840', 0.5);
}
function drawRunOver() {
  const b = bestOf(G.game);
  wall();
  candy(cx, 'LIGHTS OUT', 32, 46, 2);
  cx.fillStyle = '#101638';
  cx.fillRect(52, 74, 120, 70);
  cx.save();
  cx.beginPath();
  cx.rect(52, 74, 120, 70);
  cx.clip();
  bigFrog(cx, 112, 124, true);
  bars(cx, 62, 74, 100, 70, 25);
  cx.restore();
  T8(gameNow().name, 112, 156, '#5cf0d0', 0.5);
  T8('YOU GOT TO ROUND ' + G.round, 112, 172, '#fcd840', 0.5);
  T8(G.score + ' POINTS', 112, 186, '#fcfcfc', 0.5);
  if (b) T8(G.better ? 'YOUR NEW BEST!' : 'YOUR BEST: ROUND ' + b.r, 112, 206, '#ff88e4', 0.5);
  if (b && !G.better) T8(b.s + ' POINTS', 112, 218, '#ff88e4', 0.5);
  if (G.t > 60 && ((G.t >> 4) % 3 || calm)) T8('PRESS JUMP TO GO AGAIN', 112, 250, '#fcd840', 0.5);
}
