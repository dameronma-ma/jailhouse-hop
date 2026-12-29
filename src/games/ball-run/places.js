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
  RANDOM = 6;
KEPT.push('land', 'hill');
{
  const s = store('croak-choices') || {};
  G.land = s.land >= 0 && s.land <= RANDOM ? s.land : TOUR;
  G.hill = s.hill >= 0 && s.hill <= RANDOM && s.hill !== TOUR ? s.hill : 0;
}
const landscape = (l, r) => ({
  name: LANDS[l][0],
  sec: LANDS[l][1],
  tip: LANDS[l][3],
  land: l,
  course: course(l, r),
  song: LANDSONG[l],
});
level(2, {
  name: 'THE BIG HILL',
  ride: 'roll',
  shelf: 'ball',
  row: 'hill',
  remake(again) {
    const l = hillNow(again);
    return l ? { ...this, ...landscape(l, 0) } : this;
  },
  sec: 'INSIDE AN ORNAMENT',
  win: 'MADE IT TO THE YARD!',
  tip: ['HOLD RIGHT TO ROLL.', 'HOLD JUMP TO GO HIGHER.', 'FIND H, O AND P.'],
  grow: 'EACH FLAG SPEEDS YOU UP',
  song: 'jingle',
  par: 80,
  need: [0, 0],
});

const otherLand = l => (l + 1 + Math.floor(Math.random() * 4)) % 5;
const surprise = r => {
  const q = rnd(G.seed || 1);
  let l = Math.floor(q() * 5);
  for (let k = 1; k < r; k++) l = (l + 1 + Math.floor(q() * 4)) % 5;
  return l;
};
function hillNow(again) {
  if (G.hill !== RANDOM) return G.hill;
  if (!again || !(G.roll >= 0)) G.roll = G.roll >= 0 ? otherLand(G.roll) : Math.floor(Math.random() * 5);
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
  if (l !== undefined) {
    if (G.from === 'card') {
      G.hill = l;
      if (l === RANDOM) G.roll = otherLand(st.land || 0);
    } else G.land = l;
    choices();
    Snd.sfx('coin');
  } else Snd.sfx('tick');
  if (G.from === 'card') {
    G.crow = 0;
    startStage(true);
  } else openSetup(G.at);
}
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

function ringOf(x, y, r, a) {
  for (let k = 0; k < 40; k++) {
    const t = (k / 40) * Math.PI * 2;
    cx.fillStyle = k % 10 < 5 ? '#e8283c' : '#fcfcfc';
    cx.fillRect(Math.round(x + Math.cos(t + a) * r) - 1, Math.round(y + Math.sin(t + a) * r) - 1, 2, 2);
  }
}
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
PAGES.spots = { step: stepSpots, draw: drawSpots, tap: tapSpots, leave: closeSpots };
ROWS.land = { open: () => openSpots('setup'), draw: (y, on) => picker(y, G.land, on) };
ROWS.hill = {
  open: () => openSpots('card'),
  draw: (y, on) => picker(y, G.hill, on),
  hint: 'PRESS JUMP TO PICK A PLACE',
};

REC[1] = 'ball';
GAMES.ball = {
  name: 'BALL RUN',
  row: 'land',
  surprise: () => G.land === RANDOM,
  says: () =>
    G.land === TOUR
      ? 'FIVE LANDSCAPES'
      : G.land === RANDOM
        ? 'A SURPRISE EVERY ROUND'
        : LANDS[G.land][2] + ': ' + LANDS[G.land][1],
  tip: () =>
    G.land < TOUR
      ? LANDS[G.land][3]
      : ['HOLD RIGHT TO ROLL.', 'HOLD JUMP TO GO HIGHER.', 'LICK GRABS HOOKS.'],
  cast: ['frog', 'pip1'],
  make: r => {
    const l = G.land === TOUR ? TOURS[(r - 1) % TOUR] : G.land === RANDOM ? surprise(r) : G.land;
    G.stage = 2;
    return {
      ...STAGES[2],
      ...landscape(l, r),
      win: 'MADE IT!',
      grow: r > 1 ? 'FASTER THAN LAST TIME' : 'EVERY FLAG IS FASTER',
      par: 55,
    };
  },
  pic(y) {
    spotPic(G.state === 'setup' ? G.land : st.land || 0, 30, y - 38, 164, 42);
    const x = G.state === 'setup' && G.land === RANDOM ? 56 : 62 + (G.t % 120) * 0.8;
    cx.globalAlpha = 0.3;
    oval(cx, x, y - 12, 12, 12, '#a9dcff');
    cx.globalAlpha = 1;
    put('frog', x, y - 2);
    ringOf(x, y - 12, 12, G.t * 0.066);
  },
};

Object.assign(LESSONS, {
  gum: ['A GUMDROP', ['ROLL INTO IT TO BOUNCE.', 'PRESS JUMP AS YOU HIT IT', 'TO BOUNCE MUCH HIGHER.']],
  wall: [
    'AN ICE WALL',
    ['ROLL INTO IT FAST AND IT', 'SMASHES. A SLOW HIT ONLY', 'CRACKS IT, SO HIT IT', 'AGAIN.'],
    '#a9dcff',
  ],
  aim: [
    'IN THE CANNON',
    ['UP AND DOWN TO AIM. THE', 'DOTS SHOW WHERE YOU WILL', 'GO. PRESS JUMP TO FIRE.'],
    '#fc8c28',
  ],
  hook: [
    'A CANDY CANE HOOK',
    ['PRESS LICK WHEN YOU ARE', 'CLOSE. YOUR TONGUE GRABS', 'IT AND SWINGS YOU OVER.'],
  ],
  jelly: ['JELLY', ['JELLY BOUNCES YOU ALL BY', 'ITSELF. HOLD JUMP TO', 'BOUNCE MUCH HIGHER.']],
  goo: ['CHOCOLATE', ['IT IS STICKY AND SLOWS', 'YOU RIGHT DOWN. JUMP', 'OVER IT.']],
  ice: ['THIN ICE', ['IT CRACKS AS SOON AS YOU', 'ROLL ON IT. KEEP ROLLING', 'AND YOU WILL BE FINE.']],
  ici: ['ICICLES', ['THEY SHAKE, THEN DROP.', 'ROLL PAST FAST, OR HOLD', 'BACK AND LET THEM FALL.']],
  belt: ['A MOVING FLOOR', ['THE ARROWS SHOW WHICH', 'WAY IT PULLS YOU.']],
  press: ['A STAMPER', ['GREEN LIGHT: ROLL UNDER.', 'RED LIGHT: IT IS ABOUT', 'TO DROP. HOLD BACK.']],
  leaf: ['A FLOATING LEAF', ['IT GOES UP AND DOWN AND', 'TAKES YOU WITH IT. JUMP', 'OFF WHEN IT IS HIGH.']],
});
