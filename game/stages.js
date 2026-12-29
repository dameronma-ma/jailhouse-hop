// Who is in the jail, what the bottles do, and the maps. Floors are numbered 0 (bottom) to 5 (top), and x
// runs from 8 to 216.
const W = 224,
  H = 288,
  FY = [272, 232, 192, 152, 112, 72, 32, -8, -48]; // the last three are only used by the endless climb
const DUCKS = {
  pip: { name: 'PIPSQUEAK', crime: 'JAYWADDLING', pts: 100, spd: 0.42 },
  snow: { name: 'SNOWBILL', crime: 'SNOWBALLED A MALL SANTA', pts: 200, spd: 0.34 },
  cook: { name: 'COOKIE CROOK', crime: "ATE SANTA'S COOKIES", pts: 250, spd: 0.45 },
  nog: { name: 'EGGNOG EDDIE', crime: 'DISORDERLY IN A MANGER', pts: 400, spd: 0.6, bad: 1 },
  book: { name: 'THE BOOKIE', crime: 'RIGGED THE REINDEER GAMES', pts: 500, spd: 0.7, bad: 1 },
  card: { name: 'CARD SHARK', crime: 'COUNTING CHRISTMAS CARDS', pts: 600, spd: 0.45, bad: 1 },
  bill: { name: 'BIG BILL', crime: 'KNEECAPPED A GINGERBREAD MAN', pts: 1000, spd: 0.4, hp: 2, bad: 1 },
  goose: { name: 'THE GUARDS', crime: 'NONE. THEY JUST LOVE RULES.', pts: 1500, spd: 0.55, bad: 1 },
};
// Shown on the wanted posters.
const NOTES = {
  pip: 'SMALL. ONLY BUMPS YOU.',
  snow: 'THROWS SNOWBALLS. ONLY BUMPS YOU.',
  cook: 'RUNS AWAY. ONLY BUMPS YOU.',
  nog: 'COSTS A LIFE. FALLS OFF THINGS.',
  book: 'STEALS POINTS. EAT HIM FOR DOUBLE.',
  card: 'COSTS A LIFE. SO DO HIS CARDS.',
  bill: 'COSTS A LIFE. TAKES TWO LICKS.',
  goose: 'COST A LIFE. A LICK STUNS THEM.',
};
// tag: the word that floats next to the bottle. now: what just happened. on: the bottom line while it lasts.
const TIDES = {
  hgh: {
    name: 'HO-HO-HGH',
    tag: 'BIG',
    now: 'YOU ARE BIG!',
    on: 'BIG! RUN INTO THEM TO EAT',
    bar: '#a83018',
    does: 'BIG. RUN INTO ANYONE TO EAT THEM.',
  },
  tinsel: {
    name: 'TINSELMORELIN',
    tag: 'TONGUE',
    now: 'LONG TONGUE!',
    on: 'LONG TONGUE! LICK FROM AFAR',
    bar: '#48549c',
    does: 'YOUR TONGUE REACHES ACROSS THE FLOOR.',
  },
  mistle: {
    name: 'MISTLETROPIN',
    tag: 'LOVE',
    now: 'ALL IN LOVE!',
    on: 'IN LOVE! YOU ARE SAFE',
    bar: '#a02868',
    does: 'EVERYONE FREEZES. YOU ARE SAFE.',
  },
  reta: {
    name: 'RETA-TREE-TIDE',
    tag: 'TINY',
    now: 'YOU ARE TINY!',
    on: 'TINY! TOO SMALL TO CATCH',
    bar: '#1b7a34',
    does: 'FAST, TOO SMALL TO CATCH, FITS THE BARS.',
  },
  bpc: { name: 'BPC-1225', tag: 'LIFE', now: 'EXTRA LIFE!', does: 'ONE EXTRA LIFE.' },
};
// Shown once each, the first time it happens. Up to 25 letters a line.
const LESSONS = {
  dizzy: ['HE IS DIZZY', ['ONE MORE HIT AND HE IS', 'OUT. OR LICK HIM UP AND', 'THROW HIM AT THE OTHERS.']],
  shield: [
    'HE BLOCKED IT',
    ['GUARDS HIDE BEHIND THEIR', 'PILLOWS. JUMP AND SWING,', 'OR HIT HIM FROM BEHIND.'],
  ],
  jelly: ['JELLY', ['JELLY BOUNCES YOU ALL BY', 'ITSELF. HOLD JUMP TO', 'BOUNCE MUCH HIGHER.']],
  goo: ['CHOCOLATE', ['IT IS STICKY AND SLOWS', 'YOU RIGHT DOWN. JUMP', 'OVER IT.']],
  ice: ['THIN ICE', ['IT CRACKS AS SOON AS YOU', 'ROLL ON IT. KEEP ROLLING', 'AND YOU WILL BE FINE.']],
  ici: ['ICICLES', ['THEY SHAKE, THEN DROP.', 'ROLL PAST FAST, OR HOLD', 'BACK AND LET THEM FALL.']],
  belt: ['A MOVING FLOOR', ['THE ARROWS SHOW WHICH', 'WAY IT PULLS YOU.']],
  press: ['A STAMPER', ['GREEN LIGHT: ROLL UNDER.', 'RED LIGHT: IT IS ABOUT', 'TO DROP. HOLD BACK.']],
  leaf: ['A FLOATING LEAF', ['IT GOES UP AND DOWN AND', 'TAKES YOU WITH IT. JUMP', 'OFF WHEN IT IS HIGH.']],
  red: ['RED CORNERS', ['SOMETHING IS ABOUT TO HIT', 'RIGHT THERE. FLY OUT OF', 'THE RED CORNERS.']],
  big: [
    'YOUR BIG SHOT IS READY',
    ['EVERY TOY YOU SHOOT FILLS', 'THE PINK BAR. PRESS THE', 'PINK BUTTON TO HIT', 'EVERYTHING YOU CAN SEE.'],
  ],
  chief: ['A BIG ONE', ['PUT THE SIGHT ON THE', 'LIGHTS. SHOOT THEM ALL', 'OUT TO BRING IT DOWN.']],
  cocoa: ['HOT COCOA', ['IT GIVES YOU TWO HEARTS.', 'THE COOKIE CROOK ALWAYS', 'HAS SOME. GO GET HIM.']],
  gift: ['A PRESENT!', ['LICK IT OR WALK INTO IT.', 'EVERY 5 PRESENTS GIVE', 'YOU AN EXTRA LIFE.']],
  door: [
    'THE DOOR IS LOCKED',
    ['EVERY DOOR NEEDS KEYS.', 'THE TOP OF THE SCREEN', 'SHOWS HOW MANY. LOOK FOR', 'WHO IS CARRYING THEM.'],
  ],
  bars: [
    'A LOCKED CUPBOARD',
    ['PRESENTS ARE INSIDE. GRAB', 'THE FRUITCAKE ON THIS', 'FLOOR AND THROW IT AT THE', 'BARS.'],
  ],
  combo: [
    'TWO IN A ROW',
    ['EAT DUCKS WITHIN THREE', 'SECONDS OF EACH OTHER', 'AND EACH ONE PAYS MORE.', 'X2, THEN X3, UP TO X8.'],
  ],
  cake: [
    'YOU HAVE A FRUITCAKE',
    [
      'LICK AGAIN TO THROW IT.',
      'IT FLIES STRAIGHT AHEAD',
      'AND KNOCKS OVER EVERYONE',
      'IN ITS WAY, GUARDS TOO.',
    ],
  ],
  pots: ['CLANG!', ['YOU KNOCKED HIS POT OFF.', 'NOW LICK HIM AGAIN TO EAT', 'HIM AND GET THE KEY.']],
  boss: [
    'WARDEN HONK IS BACK',
    [
      'HE THROWS ORNAMENTS. LICK',
      'ONE TO CATCH IT. LICK',
      'AGAIN TO THROW IT AT HIM.',
      'EVERY HIT POPS A BALLOON.',
      'POP THEM ALL TO GET HOME.',
    ],
  ],
  orn: [
    'HERE COMES AN ORNAMENT',
    ['LICK IT TO CATCH IT.', 'LICK AGAIN TO THROW IT.', 'IF IT HITS YOU, YOU LOSE', 'A LIFE.'],
  ],
  lights: [
    'YOU PULLED THE PLUG',
    () => [
      'THE LIGHTS GO OUT FOR 8',
      'SECONDS. NOBODY CAN SEE',
      'YOU, SO YOU ARE SAFE.',
      ...(G.climb ? ['THE EGGNOG STOPS TOO.'] : []),
    ],
  ],
  rope: [
    'A BELL ROPE',
    () =>
      G.climb
        ? ['JUMP UP AND GRAB IT. THE', 'BELL PULLS YOU UP. THE', 'SIGN SAYS HOW MANY', 'FLOORS.']
        : ['JUMP UP AND GRAB IT.', 'THE BELL PULLS YOU UP TO', 'THE NEXT FLOOR.'],
  ],
  gum: ['A GUMDROP', ['ROLL INTO IT TO BOUNCE.', 'PRESS JUMP AS YOU HIT IT', 'TO BOUNCE MUCH HIGHER.']],
  wall: [
    'AN ICE WALL',
    ['ROLL INTO IT FAST AND IT', 'SMASHES. A SLOW HIT ONLY', 'CRACKS IT, SO HIT IT', 'AGAIN.'],
  ],
  aim: ['IN THE CANNON', ['UP AND DOWN TO AIM. THE', 'DOTS SHOW WHERE YOU WILL', 'GO. PRESS JUMP TO FIRE.']],
  hook: [
    'A CANDY CANE HOOK',
    ['PRESS LICK WHEN YOU ARE', 'CLOSE. YOUR TONGUE GRABS', 'IT AND SWINGS YOU OVER.'],
  ],
  hgh: [
    'YOU ARE BIG',
    ['THE RED BOTTLE DID IT.', 'FOR 10 SECONDS, RUN INTO', 'ANYONE TO EAT THEM, EVEN', 'THE GUARDS.'],
  ],
  tinsel: [
    'LONG TONGUE',
    ['THE SILVER BOTTLE DID IT.', 'FOR 10 SECONDS YOUR LICK', 'REACHES ALL THE WAY', 'ACROSS THE FLOOR.'],
  ],
  mistle: [
    'EVERYONE IS IN LOVE',
    ['THE PINK BOTTLE DID IT.', 'FOR 10 SECONDS THEY ALL', 'FREEZE, AND NOTHING THEY', 'THROW CAN HURT YOU.'],
  ],
  reta: [
    'YOU ARE TINY',
    [
      'THE GREEN BOTTLE DID IT.',
      'FOR 10 SECONDS YOU ARE',
      'FAST, TOO SMALL TO CATCH,',
      'AND YOU FIT BETWEEN BARS.',
    ],
  ],
};
// Every door opens with keys. What changes is who has them and how you get them.
// art: which backdrop. need (nice, naughty): how many keys. In a tip, # is the number that matters. grow:
// what makes it harder as you go.
// bad: what changes when the jobs are swapped. flip names the swap (see naughty.js).
const STAGES = [
  {
    name: 'CELL BLOCK',
    art: 0,
    sec: 'DUCKS HAVE THE KEYS',
    win: 'JAIL BROKEN!',
    need: [2, 2],
    tip: ['EAT THE # DUCKS WITH', 'KEYS OVER THEIR HEADS.', 'THEN GET TO THE DOOR.'],
    grow: 'EACH KEY SPEEDS THEM UP',
    song: 'deck',
    vials: ['hgh', 'reta'],
    segs: [
      [0, 8, 216],
      [1, 8, 216],
      [2, 8, 100],
      [2, 120, 216],
      [3, 8, 216],
      [4, 8, 84],
      [4, 104, 216],
      [5, 8, 216],
    ],
    lad: [
      [0, 44],
      [0, 156],
      [1, 24],
      [1, 140],
      [2, 64],
      [2, 196],
      [3, 28],
      [3, 124],
      [4, 160],
    ],
    bells: [
      [2, 164],
      [4, 60],
    ],
    gates: [[1, 184, 1]],
    gifts: [
      [1, 196],
      [1, 208],
      [2, 88],
      [4, 14],
      [3, 210],
    ],
    exit: [5, 24],
    keyFloors: [3, 1, 4],
    nice: ['pip', 'pip', 'pip', 'snow', 'cook'],
    geese: [0, 0],
    bad: {
      flip: 'hunt',
      sec: 'NOW YOU ARE THE MONSTER',
      win: 'ALL CAUGHT!',
      need: [8, 8],
      tip: ['YOU ARE BIG. THEY RUN.', 'CATCH # DUCKS BEFORE', 'MIDNIGHT, THEN GET OUT.'],
      grow: 'EACH CATCH SPEEDS THEM UP',
      naughty: ['pip', 'snow', 'cook', 'nog', 'book'],
      keyFloors: 0,
      time: 70,
    },
  },
  {
    name: 'MESS HALL',
    art: 1,
    sec: 'KEY DUCKS WEAR POTS',
    win: 'LUNCH IS OVER!',
    need: [3, 3],
    tip: ['FIRST LICK: POT COMES OFF', 'NEXT LICK: YOU EAT HIM', 'AND GET HIS KEY. GET #.'],
    grow: 'EACH KEY SPEEDS THEM UP',
    song: 'wish',
    vials: ['hgh', 'tinsel', 'reta'],
    segs: [
      [0, 8, 216],
      [1, 8, 216],
      [2, 8, 84],
      [2, 108, 216],
      [3, 8, 216],
      [4, 8, 120],
      [4, 144, 216],
      [5, 40, 216],
    ],
    lad: [
      [0, 40],
      [0, 148],
      [1, 64],
      [1, 180],
      [2, 24],
      [2, 124],
      [3, 48],
      [3, 196],
      [4, 60],
      [4, 170],
    ],
    conv: { 1: 0.5, 3: -0.5 },
    bells: [
      [1, 150],
      [3, 90],
    ],
    gates: [[2, 194, 1]],
    gifts: [
      [2, 203],
      [2, 211],
      [4, 14],
      [5, 110],
      [0, 200],
    ],
    exit: [5, 200],
    keyFloors: [1, 3, 4, 2],
    potters: ['pip', 'snow', 'cook'],
    nice: ['pip', 'snow', 'nog'],
    geese: [1, 1],
    bad: {
      flip: 'food',
      sec: 'FOOD FIGHT',
      win: 'WHAT A MESS!',
      need: [3, 3],
      tip: ['HOLD A FRUITCAKE AND THEY', 'FOLLOW YOU. LINE THEM UP', 'AND THROW IT FOR A KEY.'],
      grow: 'HIT 2, THEN 3, THEN 4',
      naughty: ['pip', 'snow', 'cook', 'pip', 'snow', 'cook'],
      potters: 0,
      keyFloors: 0,
      time: 100,
    },
  },
  {
    name: 'THE BIG HILL',
    ride: 'roll',
    sec: 'INSIDE AN ORNAMENT',
    win: 'MADE IT TO THE YARD!',
    tip: ['HOLD RIGHT TO ROLL.', 'HOLD JUMP TO GO HIGHER.', 'FIND H, O AND P.'],
    grow: 'EACH FLAG SPEEDS YOU UP',
    song: 'jingle',
    par: 80,
    need: [0, 0],
    bad: {
      flip: 'snow',
      sec: 'NOW YOU ARE THE SNOWBALL',
      tip: ['ROLL OVER DUCKS TO GROW.', 'YOU MELT ALL THE TIME.', 'DO NOT MELT AWAY.'],
    },
  },
  {
    name: 'THE YARD',
    art: 2,
    sec: 'GUARDS HAVE THE KEYS',
    win: 'OUT OF THE YARD!',
    need: [3, 3],
    tip: ['LICK # GUARDS TO STEAL', 'THEIR KEYS. LICK A PLUG', 'TO TURN THE LIGHTS OUT.'],
    grow: 'EACH KEY SPEEDS THEM UP',
    song: 'rest',
    vials: ['hgh', 'tinsel', 'mistle', 'reta'],
    snow: 1,
    pockets: 1,
    plugs: [
      [1, 16],
      [3, 206],
      [4, 112],
    ],
    segs: [
      [0, 8, 216],
      [1, 8, 80],
      [1, 144, 216],
      [2, 8, 56],
      [2, 80, 144],
      [2, 168, 216],
      [3, 8, 72],
      [3, 152, 216],
      [4, 40, 184],
      [5, 8, 88],
      [5, 136, 216],
    ],
    movers: [
      [1, 80, 144, 24, 0.5],
      [3, 72, 152, 24, 0.55],
      [5, 88, 136, 24, 0.4],
    ],
    lad: [
      [0, 32],
      [0, 192],
      [1, 44],
      [1, 180],
      [2, 20],
      [2, 204],
      [3, 60],
      [3, 164],
      [4, 72],
    ],
    bells: [
      [0, 160],
      [4, 150],
    ],
    gates: [],
    gifts: [
      [2, 134],
      [2, 90],
      [4, 178],
      [5, 16],
      [3, 12],
    ],
    exit: [5, 200],
    keyFloors: [2, 3, 4, 1],
    nice: ['pip', 'snow', 'nog'],
    geese: [3, 3],
    bad: {
      flip: 'dark',
      sec: 'NOW THE DARK IS YOURS',
      tip: ['YOU ARE SAFE IN THE DARK.', 'STEAL A KEY: LIGHTS ON.', 'PULL A PLUG: DARK AGAIN.'],
      grow: 'LAST KEY: LIGHTS STAY ON',
      need: [3, 3],
      naughty: ['pip', 'snow', 'nog'],
      time: 100,
    },
  },
  {
    name: 'THE ROOF',
    art: 3,
    sec: 'THE WARDEN HAS THE KEY',
    win: 'SLEIGH STOLEN!',
    need: [1, 1],
    tip: ['THROW HIS ORNAMENTS BACK', 'AT HIM. # HITS AND HE', 'DROPS THE SLEIGH KEY.'],
    grow: 'EACH HIT SPEEDS HIM UP',
    song: 'bells',
    vials: ['hgh', 'tinsel', 'mistle', 'reta'],
    snow: 1,
    warden: [
      [2, 24, 1],
      [3, 200, -1],
      [4, 24, 1],
    ],
    hits: [3, 3],
    segs: [
      [0, 8, 216],
      [1, 32, 216],
      [2, 8, 192],
      [3, 32, 216],
      [4, 8, 192],
      [5, 88, 216],
    ],
    lad: [
      [0, 176],
      [0, 72],
      [1, 48],
      [1, 136],
      [2, 168],
      [2, 84],
      [3, 180],
      [3, 124],
      [4, 100],
    ],
    bells: [[1, 100]],
    gates: [],
    gifts: [
      [2, 14],
      [3, 210],
      [1, 208],
      [4, 186],
      [5, 130],
    ],
    exit: [5, 192],
    nice: ['snow', 'nog', 'nog'],
    geese: [1, 1],
    bad: {
      flip: 'boss',
      sec: 'NOW YOU ARE THE BOSS',
      tip: ['THE WARDEN WANTS HIS', 'SLEIGH BACK. ROLL YOUR', 'ORNAMENTS AT HIM. # HITS.'],
      warden: [[0, 20, 1]],
      bells: [],
      hits: [5, 5],
      naughty: [],
      geese: [0, 0],
      vials: [],
      time: 120,
    },
  },
  {
    name: 'SILENT FLIGHT',
    ride: 'sleigh',
    scene: 'sky',
    sec: 'THE TOYS GOT LOOSE',
    win: 'HOME FREE!',
    tip: ['PUT THE SIGHT ON A TOY.', 'THE SLEIGH SHOOTS FOR YOU.', 'FLY OUT OF RED CORNERS.'],
    grow: 'EVERY PLACE IS FASTER',
    song: 'bells',
    par: 100,
    need: [0, 0],
    hits: [3, 3],
    bad: {
      flip: 'coal',
      scene: undefined,
      grow: 'EACH ONE SPEEDS YOU UP',
      sec: 'NOW YOU BRING THE COAL',
      win: 'ALL DELIVERED!',
      tip: ['DROP COAL DOWN CHIMNEYS.', 'THE DOTS SHOW WHERE IT', 'LANDS. FILL # OF THEM.'],
      hits: [15, 15],
    },
  },
];

// Painted backdrops, one per stage, drawn once.
const SKINS = [
  { a: '#e83048', b: '#fbe9ee', edge: '#5e1026', top: '#ffffff', rail: '#8fa0d8', rung: '#c9d3f4' },
  { a: '#1f9c62', b: '#f2d35a', edge: '#0c3c2c', top: '#fff3b0', rail: '#d8a03c', rung: '#ffe08a' },
  { a: '#6fb4ec', b: '#a9dcff', edge: '#23467e', top: '#ffffff', rail: '#a06a3c', rung: '#d89c60' },
  { a: '#8c4a78', b: '#a85e8c', edge: '#35173a', top: '#ffffff', rail: '#e0a840', rung: '#ffd977' },
];
function rnd(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function skyBands(x, cols, y0, y1) {
  const n = cols.length,
    h = (y1 - y0) / n;
  cols.forEach((c, i) => {
    x.fillStyle = c;
    x.fillRect(0, Math.round(y0 + i * h), W, Math.ceil(h) + 1);
    if (i) for (let k = 0; k < W; k += 2) x.fillRect(k, Math.round(y0 + i * h) - 1 - (k % 4 ? 0 : 1), 1, 1);
  });
}
function pine(x, cx, base, h, dark, mid, dots) {
  for (let t = 0; t < 4; t++) {
    const top = base - h + t * h * 0.2,
      bh = h * 0.38,
      bw = h * (0.14 + t * 0.075);
    for (let j = 0; j < bh; j++) {
      const w = Math.round((bw * j) / bh);
      x.fillStyle = dark;
      x.fillRect(cx - w, Math.round(top + j), w * 2 + 1, 1);
      x.fillStyle = mid;
      x.fillRect(cx - w, Math.round(top + j), Math.max(1, Math.round(w * 0.7)), 1);
    }
  }
  x.fillStyle = '#3c2438';
  x.fillRect(cx - 3, base - 8, 7, 8);
  if (dots) {
    const r = rnd(7);
    for (let i = 0; i < 26; i++) {
      const j = 0.15 + r() * 0.75,
        w = h * 0.3 * j;
      x.fillStyle = ['#a83850', '#b89030', '#3c78b0', '#a05898'][i % 4];
      x.fillRect(Math.round(cx + (r() * 2 - 1) * w), Math.round(base - h + j * h), 2, 2);
    }
  }
}
function backdrop(i) {
  const [c, x] = mk(W, H),
    r = rnd(i * 99 + 5);
  if (i === 0) {
    x.fillStyle = '#1e1f4a';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#17183c';
    for (let y = 24; y < H; y += 6) {
      x.fillRect(0, y, W, 1);
      for (let k = ((y / 6) % 2) * 6; k < W; k += 12) x.fillRect(k, y, 1, 6);
    }
    for (let f = 0; f < 6; f++)
      for (let k = 0; k < 4; k++) {
        const cx = 16 + k * 50 + (f % 2) * 8,
          y = FY[f] - 28;
        if (f === 5 && k === 0) continue;
        x.fillStyle = '#34376e';
        x.fillRect(cx - 2, y - 2, 38, 30);
        x.fillStyle = '#0c0c20';
        x.fillRect(cx, y, 34, 28);
        const who = r();
        if (who > 0.45) {
          x.fillStyle = '#8c8cb0';
          const ex = cx + 8 + Math.floor(r() * 12),
            ey = y + 8 + Math.floor(r() * 6);
          x.fillRect(ex, ey, 2, 2);
          x.fillRect(ex + 5, ey, 2, 2);
        } else {
          x.fillStyle = '#26284e';
          x.fillRect(cx + 4, y + 17, 26, 3);
          x.fillStyle = '#3c4070';
          x.fillRect(cx + 5, y + 14, 8, 3);
        }
        for (let b = 0; b < 34; b += 6)
          for (let j = 0; j < 28; j++) {
            x.fillStyle = ((j + b) >> 2) % 2 ? '#6e2440' : '#7d7d9e';
            x.fillRect(cx + b + 1, y + j, 2, 1);
          }
        if (k < 3) {
          const wx = cx + 42 - (f % 2 ? 0 : 0),
            wy = y + 9;
          x.fillStyle = '#1c5a40';
          for (let a = 0; a < 16; a++)
            x.fillRect(
              Math.round(wx + Math.cos(a * 0.393) * 4),
              Math.round(wy + Math.sin(a * 0.393) * 4),
              2,
              2,
            );
          x.fillStyle = '#9c2c44';
          x.fillRect(wx - 1, wy + 4, 4, 2);
        }
      }
  } else if (i === 1) {
    x.fillStyle = '#143844';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#102e3a';
    for (let y = 24; y < H; y += 10) x.fillRect(0, y, W, 1);
    for (let k = 0; k < W; k += 10) x.fillRect(k, 24, 1, H);
    for (let f = 0; f < 6; f++)
      for (let k = 0; k < W; k += 8) {
        x.fillStyle = (k / 8 + f) % 2 ? '#1e5450' : '#0e2834';
        x.fillRect(k, FY[f] - 8, 8, 4);
        x.fillStyle = (k / 8 + f) % 2 ? '#0e2834' : '#1e5450';
        x.fillRect(k, FY[f] - 4, 8, 4);
      }
    x.fillStyle = '#5c3c30';
    x.fillRect(74, 78, 82, 25);
    x.fillStyle = '#12201e';
    x.fillRect(76, 80, 78, 21);
    text(x, 'TODAY', 115, 82, '#8fb09c', 0.5);
    text(x, 'FRUITCAKE', 115, 91, '#b08c5c', 0.5);
    const win = (wx, wy) => {
      x.fillStyle = '#30586a';
      x.fillRect(wx - 1, wy - 1, 24, 20);
      x.fillStyle = '#0c1438';
      x.fillRect(wx, wy, 22, 18);
      x.fillStyle = '#7c90b8';
      for (let q = 0; q < 9; q++) x.fillRect(wx + Math.floor(r() * 21), wy + Math.floor(r() * 16), 1, 1);
      x.fillRect(wx, wy + 16, 22, 2);
      x.fillStyle = '#30586a';
      x.fillRect(wx + 10, wy, 2, 18);
    };
    win(20, 40);
    win(60, 40);
    win(150, 40);
    win(16, 122);
    win(180, 162);
    win(140, 200);
    win(50, 204);
    const vat = (vx, vy) => {
      x.fillStyle = '#4c6670';
      x.fillRect(vx, vy - 20, 26, 20);
      x.fillStyle = '#66848c';
      x.fillRect(vx + 2, vy - 20, 4, 20);
      x.fillStyle = '#b0a070';
      x.fillRect(vx + 1, vy - 23, 24, 4);
      x.fillStyle = '#94845c';
      x.fillRect(vx + 6, vy - 19, 3, 6);
      text(x, 'NOG', vx + 1, vy - 11, '#2c424c');
    };
    vat(120, 272);
    vat(148, 272);
    vat(30, 272);
    vat(112, 192);
    for (let k = 0; k < 5; k++) {
      const hx = 100 + k * 22;
      x.fillStyle = '#28444c';
      x.fillRect(hx, 120, 1, 6);
      x.fillStyle = '#7c4050';
      x.fillRect(hx - 3, 126, 7, 7);
      x.fillStyle = '#a08c80';
      x.fillRect(hx - 1, 133, 3, 3);
    }
  } else if (i === 2) {
    skyBands(x, ['#0c1036', '#101644', '#151d54', '#1b2864', '#223474'], 0, 250);
    for (let k = 0; k < 60; k++) {
      x.fillStyle = k % 5 ? '#56649c' : '#a8b4e0';
      x.fillRect(Math.floor(r() * W), 24 + Math.floor(r() * 150), 1, 1);
    }
    oval(x, 178, 52, 14, 14, '#8c94bc');
    oval(x, 174, 49, 12, 12, '#a4acd0');
    oval(x, 180, 56, 2, 2, '#7c84b0');
    oval(x, 171, 46, 3, 2, '#949cc4');
    x.fillStyle = '#121840';
    x.fillRect(0, 150, 40, 122);
    x.fillRect(186, 130, 38, 142);
    x.fillRect(4, 142, 6, 8);
    x.fillRect(16, 142, 6, 8);
    x.fillRect(28, 142, 6, 8);
    for (let k = 0; k < 14; k++) {
      x.fillStyle = k % 3 ? '#0c1030' : '#7c6430';
      x.fillRect((k % 2 ? 192 : 8) + (k % 3) * 10, 156 + (k >> 1) * 15, 4, 6);
    }
    pine(x, 112, 272, 170, '#0f3040', '#154048', true);
    x.fillStyle = '#c09838';
    x.fillRect(110, 97, 5, 5);
    x.fillRect(112, 94, 1, 11);
    x.fillRect(107, 99, 11, 1);
    pine(x, 60, 272, 70, '#0d2838', '#123440');
    pine(x, 170, 272, 62, '#0d2838', '#123440');
    x.fillStyle = '#3a4878';
    for (let k = 0; k < W; k += 16) x.fillRect(k, 240, 2, 32);
    for (let k = 0; k < W; k++) {
      x.fillRect(k, 242 + Math.round(Math.sin(k * 0.8) * 2), 1, 1);
      x.fillRect(k, 252 + (k % 8 < 4 ? k % 4 : 4 - (k % 4)), 1, 1);
    }
    oval(x, 40, 278, 60, 12, '#4c62a0');
    oval(x, 170, 280, 80, 14, '#40548e');
  } else {
    skyBands(x, ['#170c34', '#200f42', '#2b1350', '#38195c', '#4a2168', '#5e2c70'], 0, 260);
    for (let k = 0; k < 70; k++) {
      x.fillStyle = k % 6 ? '#7a5c9c' : '#d0b8e8';
      x.fillRect(Math.floor(r() * W), 24 + Math.floor(r() * 160), 1, 1);
    }
    if (i === 3) {
      oval(x, 64, 96, 40, 40, '#b0a0b8');
      oval(x, 60, 92, 36, 36, '#c4b4c4');
      oval(x, 78, 82, 7, 5, '#ac9cb4');
      oval(x, 50, 108, 9, 7, '#ac9cb4');
      oval(x, 72, 116, 4, 3, '#ac9cb4');
    }
    for (let k = 0; k < 18; k++) {
      const bx = k * 13 - 4,
        bh = 14 + Math.floor(r() * 26);
      x.fillStyle = '#241038';
      x.fillRect(bx, 262 - bh, 13, bh + 26);
      for (let j = 0; j < bh / 2; j++)
        x.fillRect(bx + 6 - Math.min(6, j), 256 - bh + j, Math.min(13, j * 2 + 1), 1);
      x.fillStyle = '#b08838';
      if (r() > 0.3) x.fillRect(bx + 3, 268 - bh, 3, 3);
      if (r() > 0.4) x.fillRect(bx + 8, 274 - bh, 3, 3);
    }
    const chim = (cx, y) => {
      x.fillStyle = '#54284c';
      x.fillRect(cx, y - 24, 18, 24);
      x.fillStyle = '#3e1c3c';
      for (let j = 0; j < 24; j += 4) {
        x.fillRect(cx, y - 24 + j, 18, 1);
        x.fillRect(cx + (j % 8 ? 5 : 11), y - 24 + j, 1, 4);
      }
      x.fillStyle = '#9c94b8';
      x.fillRect(cx - 2, y - 27, 22, 4);
    };
    if (i === 3) {
      chim(148, 232);
      chim(56, 192);
      chim(190, 152);
      chim(150, 72);
      chim(20, 272);
    }
  }
  return c;
}
function platforms(st, i) {
  const [c, x] = mk(W, H),
    s = SKINS[i];
  for (const [f, l] of st.lad) {
    const y0 = FY[f + 1],
      y1 = FY[f];
    x.fillStyle = s.rung;
    for (let y = y0 + 2; y < y1; y += 5) x.fillRect(l - 5, y, 11, 2);
    x.fillStyle = s.rail;
    x.fillRect(l - 6, y0, 2, y1 - y0);
    x.fillRect(l + 5, y0, 2, y1 - y0);
  }
  for (const [f, a, b] of st.segs) beam(x, a, FY[f], b - a, s, i);
  for (const [f, l] of st.lad) {
    x.fillStyle = s.rung;
    x.fillRect(l - 4, FY[f + 1] + 2, 9, 1);
    x.fillRect(l - 4, FY[f + 1] + 5, 9, 1);
  }
  return c;
}
function beam(x, px, y, w, s, i) {
  for (let k = 0; k < w; k++)
    for (let j = 1; j < 7; j++) {
      x.fillStyle =
        i === 0 || i === 1
          ? ((px + k + j) >> 2) % 2
            ? s.a
            : s.b
          : i === 2
            ? (k * 3 + j * 5) % 11 < 3
              ? s.b
              : s.a
            : j % 3 === 0 || (px + k + (j > 3 ? 4 : 0)) % 8 === 0
              ? s.edge
              : s.a;
      x.fillRect(px + k, y + j, 1, 1);
    }
  x.fillStyle = s.edge;
  x.fillRect(px, y + 7, w, 1);
  x.fillRect(px, y, 1, 8);
  x.fillRect(px + w - 1, y, 1, 8);
  x.fillStyle = s.top;
  x.fillRect(px, y, w, i > 1 ? 2 : 1);
  if (i > 1)
    for (let k = 2; k < w - 3; k += 5) {
      x.fillStyle = s.top;
      x.fillRect(px + k, y + 2, 3, 1);
      if (i === 2 && k % 3 === 0) {
        x.fillStyle = '#d8f0ff';
        x.fillRect(px + k, y + 8, 2, 2);
        x.fillRect(px + k, y + 10, 1, 2);
      }
    }
}
