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
}
const choices = () => store('croak-choices', Object.fromEntries(KEPT.map(k => [k, G[k]])));
const toughSpeed = () => TOUGH[G.tough][1];
const speedGain = () => (G.game ? (G.round - 1) * 0.06 : G.loop * 0.08);

const gameNow = () => GAMES[G.game],
  sceneNow = () => {
    const g = gameNow();
    return g.parts ? g.parts[G.part] : g.scene;
  };
function roundStage() {
  const s = sceneNow();
  G.naughty = !!gameNow().bad;
  G.stage = 0;
  return s ? { need: [0, 0], art: 0, ...SCENES[s].card(G.round), scene: s } : gameNow().make(G.round);
}

const slot = (id = G.game) => id + (GAMES[id].row ? G[GAMES[id].row] : '') + ':' + G.tough,
  bestOf = id => bests[slot(id)];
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
  if (!gameNow().parts && G.round === 1 && !(gameNow().surprise && gameNow().surprise())) {
    go('play');
    G.ready = 50;
    Snd.play(st.song, 1);
  }
}
const withBest = round => {
  const b = bestOf() || { r: 0, s: 0, d: 0 };
  return {
    ...bests,
    [slot()]: { r: Math.max(b.r, round), s: Math.max(b.s, G.score), d: Math.max(b.d || 0, round - 1) },
  };
};
function keepBest(round = G.round) {
  if (!G.game || !(G.score > 0 || round > 1)) return false;
  const b = bestOf() || { r: 0, s: 0 },
    better = round > b.r || G.score > b.s;
  bests = withBest(round);
  store('croak-bests', bests);
  unstash();
  return better;
}
const newBest = () => !!G.was && G.score > G.was.s;
function saveRun(at) {
  const { score, lives, next, eaten, spat, presents, seed } = G;
  runs[slot()] = { ...at, score, lives, next, eaten, spat, presents, seed };
  store('croak-runs', runs);
}
function dropRun() {
  delete runs[slot()];
  store('croak-runs', runs);
}
function upNext() {
  const { parts } = gameNow();
  return parts && G.part < parts.length - 1
    ? { round: G.round, part: G.part + 1 }
    : { round: G.round + 1, part: 0 };
}
function nextRound() {
  Object.assign(G, upNext());
  startStage();
}
function cleared(bonus) {
  G.bonus = bonus;
  G.paid = 0;
  add(bonus);
  if (G.game) {
    const at = upNext(),
      b = bestOf();
    G.further = !!b && at.round > b.r;
    keepBest(at.round);
    saveRun(at);
  }
  go('clear');
  Snd.play(null);
  Snd.sfx('clear');
}
function sceneDone(bonus) {
  f.full = false;
  f.pow = null;
  cleared(Math.round(bonus / 10) * 10);
}
function chase2() {
  if (G.game && newBest() && !G.beat) {
    G.beat = 1;
    say('NEW BEST SCORE!', 'KEEP IT GOING', '#ff88e4');
    Snd.sfx('life');
  }
}

const setupRows = () => {
  const s = runs[slot(G.at)];
  return ['tough', ...(GAMES[G.at].row ? [GAMES[G.at].row] : []), ...(s ? ['go'] : []), 'new', 'back'];
};
function openSetup(id) {
  G.at = id;
  G.game = id;
  const rows = setupRows();
  G.row = rows.indexOf(runs[slot(id)] ? 'go' : 'new');
  go('setup');
}
function change(row, d) {
  if (ROWS[row].open) return ROWS[row].open();
  const was = G.tough;
  G.tough = clamp(G.tough + d, 0, 2);
  if (was === G.tough) return;
  choices();
  Snd.sfx('tick');
}
function pressRow(row) {
  if (ROWS[row]) return change(row, row === 'tough' && G.tough === 2 ? -2 : 1);
  if (row === 'back') {
    Snd.sfx('tick');
    G.game = null;
    go(REC.includes(G.at) ? 'rec' : 'select');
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
    change(ROWS[at] ? at : 'tough', hit.right ? 1 : -1);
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
DOORS[3] = {
  name: 'THE REC ROOM',
  extra: () => allStars() + ' STARS',
  says: () => REC.length + ' LITTLE GAMES.',
  color: '#5cf0d0',
  cast: ['frogJump', 'snowy', 'sleigh'],
  open() {
    Snd.sfx('coin');
    go('rec');
  },
};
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
const cardRows = () => (G.game ? [] : ['tough', ...(st.row ? [st.row] : [])]);
function stepCard() {
  const rows = cardRows();
  if (!rows.length) return;
  if (hit.up || hit.down) {
    const n = clamp((G.crow || 0) + (hit.down ? 1 : -1), 0, rows.length - 1);
    if (n !== G.crow) Snd.sfx('tick');
    G.crow = n;
  }
  const at = rows[Math.min(G.crow || 0, rows.length - 1)];
  if (hit.left || hit.right || (ROWS[at].open && G.t > CARDWAIT && anyKey()))
    cardChange(at, hit.left ? -1 : 1);
}
function cardChange(row, d) {
  if (ROWS[row].open) return ROWS[row].open();
  const t = G.t,
    a = G.tough;
  G.tough = clamp(G.tough + d, 0, 2);
  if (a === G.tough) return;
  choices();
  startStage(true);
  G.t = t;
  Snd.sfx('tick');
}

const STARART = paint('...Y\n...Y\nYYYYYYY\n.YYYYY\n..YYY\n.YY.YY\n.Y...Y'),
  STAROFF = paint('...D\n...D\nDDDDDDD\n.DDDDD\n..DDD\n.DD.DD\n.D...D');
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
ROWS.tough = {
  draw: (y, on) => chooser(y, 'HOW HARD', TOUGH[G.tough][0], on, TCOL[G.tough]),
};
const told = x => (typeof x === 'function' ? x() : x);
function drawSetup() {
  const id = G.at,
    g = GAMES[id],
    b = bestOf(id),
    rows = setupRows();
  wall();
  candy(cx, g.name, 112 - g.name.length * 8, 36, 2);
  T8(told(g.says), 112, 57, '#fc8c28', 0.5);
  castOf(id, 104);
  told(g.tip).forEach((s, i) => T8(s, 112, 111 + i * 11, '#fcfcfc', 0.5));
  if (b) {
    T8('YOUR BEST: ROUND ' + b.r, 112, 149, '#ff88e4', 0.5);
    T8(b.s + ' POINTS', 112, 160, '#ff88e4', 0.5);
  } else T8('NO BEST YET. SET ONE!', 112, 154, '#7c829c', 0.5);
  const h = 19,
    y0 = 272 - rows.length * h;
  rows.forEach((r, i) => {
    const y = y0 + i * h,
      on = G.row === i;
    if (ROWS[r]) return ROWS[r].draw(y, on);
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
function castOf(id, y) {
  cx.fillStyle = '#5a6398';
  cx.fillRect(30, y, 164, 2);
  GAMES[id].pic(y, 1 + ((G.t >> 3) % 2), Math.round(Math.sin(G.t * 0.1) * 2));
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
function tapRec(x, y) {
  if (y >= 250) return openShelf(REC.length);
  const i = Math.floor((y - 60) / 38) * 2 + (x > 112 ? 1 : 0);
  if (y >= 60 && i >= 0 && i < REC.length) openShelf(i);
}
function drawRoundCard() {
  const g = gameNow(),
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
  if (st.poster) st.poster();
  else {
    castOf(st.shelf || G.game, 142);
    T8(TOUGH[G.tough][0] + ' SPEED', 112, 164, TCOL[G.tough], 0.5);
    T8('SCORE ' + G.score, 112, 178, '#fcfcfc', 0.5);
  }
  st.tip.forEach((t, i) => T8(t.replace('#', G.num), 112, 196 + i * 12, '#fcfcfc', 0.5));
  if (st.grow) T8(st.grow, 112, 235, '#fc8c28', 0.5);
  if (b) T8('BEST: ROUND ' + b.r + ', ' + b.s, 112, 250, '#ff88e4', 0.5);
  if (G.t > CARDWAIT && ((G.t >> 4) % 3 || calm))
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
