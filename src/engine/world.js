const W = 224,
  H = 288,
  FY = [272, 232, 192, 152, 112, 72, 32, -8, -48];

const DOORS = [],
  STAGES = [],
  GAMES = {},
  REC = [],
  SCENES = {},
  PAGES = {},
  ROWS = {},
  ICONS = {},
  KEPT = ['tough'];
const level = (n, words) => (STAGES[n] = { ...STAGES[n], ...words });

const TOUGH = [
  ['EASY', 0.82, 'EVERYTHING IS SLOWER'],
  ['MEDIUM', 1, 'THE USUAL SPEED'],
  ['HARD', 1.2, 'EVERYTHING IS FASTER'],
];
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
const LESSONS = {
  gift: [
    'A PRESENT!',
    ['LICK IT OR WALK INTO IT.', 'EVERY 5 PRESENTS GIVE', 'YOU AN EXTRA LIFE.'],
    '#5cf0d0',
  ],
  door: [
    'THE DOOR IS LOCKED',
    ['EVERY DOOR NEEDS KEYS.', 'THE TOP OF THE SCREEN', 'SHOWS HOW MANY. LOOK FOR', 'WHO IS CARRYING THEM.'],
  ],
  bars: [
    'A LOCKED CUPBOARD',
    ['PRESENTS ARE INSIDE. GRAB', 'THE FRUITCAKE ON THIS', 'FLOOR AND THROW IT AT THE', 'BARS.'],
    '#fc8c9c',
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
    '#fc8c28',
  ],
  pots: [
    'CLANG!',
    ['YOU KNOCKED HIS POT OFF.', 'NOW LICK HIM AGAIN TO EAT', 'HIM AND GET THE KEY.'],
    '#c6cbdc',
  ],
  orn: [
    'HERE COMES AN ORNAMENT',
    ['LICK IT TO CATCH IT.', 'LICK AGAIN TO THROW IT.', 'IF IT HITS YOU, YOU LOSE', 'A LIFE.'],
    '#fc8c28',
  ],
  lights: [
    'YOU PULLED THE PLUG',
    () => [
      'THE LIGHTS GO OUT FOR 8',
      'SECONDS. NOBODY CAN SEE',
      'YOU, SO YOU ARE SAFE.',
      ...(G.climb ? ['THE EGGNOG STOPS TOO.'] : []),
    ],
    '#58a8ff',
  ],
  rope: [
    'A BELL ROPE',
    () =>
      G.climb
        ? ['JUMP UP AND GRAB IT. THE', 'BELL PULLS YOU UP. THE', 'SIGN SAYS HOW MANY', 'FLOORS.']
        : ['JUMP UP AND GRAB IT.', 'THE BELL PULLS YOU UP TO', 'THE NEXT FLOOR.'],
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
