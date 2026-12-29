const { FILES, load, random, read } = require('./helpers/game');
let drawn = null,
  words = null,
  n = 0;
const timers = [],
  frames = [],
  els = {},
  win = {},
  saved = {};
const canvas = id => {
  const c = {
      id: id || 'c' + ++n,
      width: 224,
      height: 288,
      isCanvas: true,
      style: { setProperty() {} },
      dataset: {},
      getContext: () => ctx,
    },
    own = { canvas: c };
  const ctx = new Proxy(own, {
    set: (t, k, v) => {
      if (v === undefined || (typeof v === 'number' && Number.isNaN(v)))
        throw Error(`${String(k)} set to ${v}`);
      t[k] = v;
      return true;
    },
    get: (t, k) =>
      k in t
        ? t[k]
        : k === 'getImageData' || k === 'createImageData'
          ? (a, b, w = a, h = b) => ({
              data: new Uint8ClampedArray(4 * Math.max(1, w * h)),
              width: w,
              height: h,
            })
          : k === 'measureText'
            ? s => ({ width: s.length * 8 })
            : k === 'createLinearGradient' || k === 'createRadialGradient'
              ? () => ({ addColorStop() {} })
              : (...a) => {
                  if (k === 'drawImage' && !(a[0] && a[0].isCanvas))
                    throw Error('drawImage was given ' + a[0]);
                  if (a.some(v => typeof v === 'number' && Number.isNaN(v)))
                    throw Error(`${String(k)} was given NaN`);
                  if (drawn && c.id === 'screen' && k === 'drawImage') drawn.push(a[0].id);
                },
  });
  return c;
};
const el = id =>
  els[id] ||
  (els[id] = Object.assign(canvas(id), {
    on: {},
    textContent: '',
    innerHTML: '',
    disabled: false,
    classList: { toggle() {} },
    setAttribute() {},
    focus() {},
    closest: () => null,
    offsetHeight: 40,
    setPointerCapture() {},
    hasPointerCapture: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 224, height: 288 }),
    addEventListener(k, fn) {
      (this.on[k] = this.on[k] || []).push(fn);
    },
  }));
const window = {
  setTimeout: fn => timers.push(fn),
  setInterval: () => 0,
  innerWidth: 390,
  innerHeight: 844,
  devicePixelRatio: 2,
  matchMedia: () => ({ matches: false }),
  requestAnimationFrame: fn => frames.push(fn),
  ResizeObserver: class {
    observe() {}
  },
  addEventListener: (k, fn) => (win[k] = win[k] || []).push(fn),
  document: {
    hidden: false,
    createElement: () => canvas(),
    getElementById: el,
    querySelectorAll: () => [],
    addEventListener() {},
  },
};
window.hook = (s, x, y, al = 0, sc = 1) =>
  words && words.push([String(s), x - String(s).length * 8 * sc * al, y, String(s).length * 8 * sc]);
window.Path2D = class {};
const patch = (name, code) => {
  if (name !== 'engine/draw.js') return code;
  const was = 'const T8 = (...a) => text(cx, ...a);';
  if (!code.includes(was)) throw Error('draw.js no longer has the line this check listens in on');
  return code.replace(was, 'const T8 = (...a) => { hook(a[0], a[1], a[2], a[4], a[5]); text(cx, ...a); };');
};
const box = load({ screen: true, saved, window, patch });
box.inside(() => {
  globalThis.A = {
    get G() {
      return G;
    },
    get f() {
      return f;
    },
    get st() {
      return st;
    },
    get paused() {
      return paused;
    },
    get bw() {
      return bw;
    },
    GAMES,
    REC,
    LANDS,
    newRun,
    openSetup,
    quit,
    openSpots,
    spotList,
    spotBoxes,
    recBoxes,
    keepBest,
    dropRun,
    get rec() {
      return G.shelf;
    },
    SCENES,
    sendIn,
    get spots() {
      return spots;
    },
    get plugs() {
      return plugs;
    },
    get warden() {
      return warden;
    },
    get board() {
      return board;
    },
    STAGES,
    LESSONS,
    STOPS: typeof STOPS === 'undefined' ? [] : STOPS,
    plat,
    learned,
    key,
    Snd,
    step,
    draw,
    go,
    newGame,
    startStage,
    power,
    pause,
    ouch,
    press,
    release,
    unplug: p => unplug(p),
    stepPause,
  };
});
const A = box.A,
  errs = {},
  off = {};
const note = (o, k, v) => {
  (o[k] = o[k] || new Set()).add(v);
};
const look = tag => {
  drawn = [];
  words = [];
  try {
    A.draw();
  } catch (e) {
    if (process.env.WHERE && !errs[e.message]) console.log(e.stack.split('\n').slice(0, 7).join('\n'));
    note(errs, e.message, tag);
  }
  const out = drawn;
  for (const [s, x, y, w] of words)
    if (
      s.length > 3 &&
      (x < 0 || x + w > 224) &&
      (w > 224 ||
        !/^\+?\d|LOVE|TONGUE|TINY|LIFE|COCOA|GUN|FLOORS|LEFT|MORE|SHIFT|OPEN|POINTS|NO!|X\d/.test(s)) &&
      y < 278
    )
      note(off, s, tag);
  drawn = words = null;
  return out;
};
const steps = (k, tag) => {
  for (let i = 0; i < k; i++) {
    A.step();
    if (i % 5 === 0) look(tag);
  }
};
let fail = 0;
const say = (name, ok, more) => {
  if (!ok) fail = 1;
  console.log((ok ? 'pass  ' : 'FAIL  ') + name + (ok ? '' : '\n        ' + more));
};
for (const k in A.LESSONS) A.learned[k] = 1;
const wrong = [];
A.STAGES.forEach((S, i) => {
  for (const naughty of [false, true]) {
    const tag = S.name + (naughty ? ' naughty' : '');
    A.newGame(naughty);
    A.G.stage = i;
    A.startStage();
    look(tag + ' card');
    A.go('play');
    steps(20, tag);
    if (S.segs) {
      const ids = look(tag),
        mine = A.plat[i].id,
        other = A.plat.filter((p, j) => p && j !== i).map(p => p.id);
      if (!ids.includes(mine) || other.some(o => ids.includes(o))) wrong.push(tag);
    }
    for (const p of ['hgh', 'tinsel', 'mistle', 'reta']) {
      if (S.ride) break;
      A.power(p);
      steps(20, tag + ' ' + p);
    }
    A.f.full = { c: '#fff' };
    steps(5, tag + ' ornament');
    A.f.full = true;
    A.G.dark = 100;
    steps(120, tag + ' dark');
    if (A.plugs && A.plugs.length) (A.unplug(A.plugs[0]), steps(10, tag + ' plug'));
    if (A.G.state === 'play') {
      A.f.inv = 0;
      A.G.time = 30;
      A.ouch('CARD SHARK');
    }
    steps(200, tag + ' dying');
    A.go('clear');
    A.G.bonus = 500;
    steps(30, tag + ' clear');
  }
});
say('every level draws its own floors, and only those', !wrong.length, wrong.join(', '));
for (let h = 0; h < 40; h += 4) {
  A.newGame(false, true);
  A.G.height = h;
  A.startStage();
  look('climb card');
  A.go('play');
  steps(60, 'climb ' + h);
}
for (const s of ['attract', 'select', 'map', 'walk', 'escape', 'over', 'initials']) {
  A.newGame(false);
  A.G.pick = 0;
  A.G.name = [0, 0, 0];
  A.G.slot = 0;
  A.go(s);
  for (let t = 0; t < 700; t += 23) {
    A.G.t = t;
    for (let p = 0; p < (s === 'attract' ? 6 : 1); p++) {
      if (s === 'attract') A.G.page = p;
      look(s);
    }
    if (s === 'map' || s === 'walk') A.G.node = (t / 23) % A.STAGES.length;
  }
}
A.newGame(false);
A.go('play');
for (const k in A.LESSONS) {
  A.G.lesson = { k, t: 200 };
  look('lesson ' + k);
}
A.G.lesson = null;
A.pause(true);
for (const h of [0, 1, 2]) {
  A.G.help = h;
  look('pause ' + h);
}
A.G.help = 0;
A.pause(false);
for (const id of process.env.ONLY ? process.env.ONLY.split(',') : ['riot', ...A.REC]) {
  for (const tough of [0, 1, 2])
    for (let l = 0; l < (A.GAMES[id].land ? 7 : 1); l++) {
      A.G.tough = tough;
      A.G.land = l;
      A.openSetup(id);
      A.G.t = 40;
      look(id + ' setup');
    }
  for (const r of [1, 2, 3, 4, 7])
    for (let p = 0; p < (A.GAMES[id].parts || [0]).length; p++) {
      A.G.land = [5, 6, 2, 3, 4, 1, 6][r - 1];
      A.newRun(id);
      A.G.round = r;
      A.G.part = p;
      A.startStage();
      A.G.t = 40;
      const tag = id + ' round ' + r + ' part ' + p;
      look(tag + ' card');
      A.go('play');
      A.G.ready = 0;
      for (let i = 0; i < 700 && A.G.state === 'play'; i++) {
        if (i % 11 === 0)
          for (const k of ['right', 'jump', 'tongue', 'up']) random() < 0.5 ? A.press(k) : A.release(k);
        A.f.inv = 9;
        A.step();
        if (i % 9 === 0) look(tag);
      }
      for (const k in A.key) A.release(k);
      if (A.st.scene) {
        for (const pw of ['hgh', 'tinsel', 'mistle'])
          if (A.G.part === 0 && id === 'riot') {
            A.power(pw);
            steps(12, tag + ' ' + pw);
          }
        if (A.bw.boss && A.bw.duel) {
          A.bw.boss.nap = 2;
          A.G.state = 'play';
          steps(150, tag + ' bed');
        }
        A.f.inv = 0;
        if (A.G.state === 'play') A.ouch('CARD SHARK');
        steps(120, tag + ' dying');
      }
      A.go('clear');
      A.G.bonus = 500;
      steps(30, tag + ' clear');
      A.G.better = r % 2;
      A.keepBest();
      A.go('over');
      A.G.t = 90;
      look(tag + ' over');
    }
}
for (let i = 0; i <= A.REC.length; i++) {
  A.go('rec');
  A.G.shelf = i;
  A.G.t = 40;
  look('rec room');
}
A.G.game = null;
for (const h of [0, 1, 2, 3, 4, 6]) {
  A.newGame(false, false, 2);
  A.G.hill = h;
  A.startStage();
  A.G.t = 40;
  look('ball card ' + h);
  for (const from of ['setup', 'card']) {
    A.G.at = 'ball';
    A.openSpots(from);
    for (let i = 0; i <= A.spotList().length; i++)
      for (const t of [40, 90, 170]) {
        A.G.spot = i;
        A.G.t = t;
        look('where ' + from + ' ' + i);
      }
  }
}
say(
  'nothing on any screen fails to draw',
  !Object.keys(errs).length,
  Object.entries(errs)
    .map(([k, v]) => k + ': ' + [...v].slice(0, 6).join(', '))
    .join('\n        '),
);
say(
  'no words run off the side of the screen',
  !Object.keys(off).length,
  Object.entries(off)
    .map(([k, v]) => `"${k}" on ${[...v].slice(0, 3).join(', ')}`)
    .join('\n        '),
);
const run = () => {
    while (timers.length) timers.shift()();
  },
  touch = (x, y) => {
    for (const fn of els.screen.on.pointerdown) fn({ clientX: x, clientY: y, preventDefault() {} });
    A.step();
    run();
    A.step();
  },
  wait = k => {
    for (let i = 0; i < k; i++) A.step();
  },
  exit = () => els.exit.on.click.forEach(fn => fn({})),
  type = code => {
    win.keydown.forEach(fn => fn({ code, key: code.slice(-1), target: {}, preventDefault() {} }));
    A.step();
    win.keyup.forEach(fn => fn({ code }));
    A.step();
  };
A.G.woke = 0;
A.go('attract');
wait(30);
look('asleep');
touch(112, 150);
touch(112, 150);
say(
  'the first touch only wakes him, even if it is a double tap',
  A.G.woke && A.G.state === 'attract',
  A.G.state,
);
wait(40);
touch(112, 150);
const first = A.G.state;
touch(112, 160);
say(
  'a double tap on the title does not pick a mode for you',
  first === 'select' && A.G.state === 'select',
  first + ' then ' + A.G.state,
);
wait(40);
touch(112, 90);
const m1 = A.G.state,
  p = A.STOPS[3] || [0, 0];
wait(20);
touch(p[0], p[1] - 10);
const n1 = A.G.node;
touch(p[0], p[1] - 10);
say(
  'tap a mode, tap a stop on the map, tap again to start there',
  m1 === 'map' && n1 === 3 && A.G.state === 'card' && A.G.stage === 3,
  [m1, n1, A.G.state, A.G.stage].join(' '),
);
A.go('play');
wait(5);
exit();
const asked = A.paused && A.G.menu === 2;
exit();
say(
  'Exit asks once, then leaves',
  asked && A.G.state === 'attract' && !A.paused,
  [asked, A.G.state].join(' '),
);
{
  A.G.land = 0;
  A.openSetup('ball');
  wait(20);
  const row = 272 - 4 * 19 + 19 + 9;
  touch(150, row);
  const a = A.G.state;
  wait(20);
  const got = [];
  for (let k = 0; k < A.spotBoxes().length; k++) {
    A.G.land = 0;
    A.openSpots('setup');
    wait(20);
    const [x, y, , h] = A.spotBoxes()[k];
    touch(x + 8, y + h - 6);
    got.push(A.G.state + A.G.land);
  }
  A.openSpots('setup');
  exit();
  const back = A.G.state;
  A.G.game = null;
  A.newGame(false, false, 2);
  wait(80);
  touch(150, 222 + 20 + 9);
  const c = A.G.state;
  wait(20);
  const [x, y] = A.spotBoxes()[4];
  touch(x + 20, y + 20);
  const d = [A.G.state, A.st.name];
  wait(80);
  touch(112, 150);
  const e = A.G.state;
  A.G.hill = 0;
  say(
    'a finger opens the pictures, picks any of them, and starts the level',
    a === 'spots' &&
      got.join() === 'setup0,setup1,setup2,setup3,setup4,setup5,setup6,setup0' &&
      back === 'setup' &&
      c === 'spots' &&
      d.join() === 'card,GIANT TREE' &&
      e === 'play',
    [a, got, back, c, d, e].join(' '),
  );
}
A.newGame(false);
A.go('play');
wait(5);
win.blur.forEach(fn => fn());
exit();
say(
  'switching apps and pressing Exit does not throw the game away',
  A.paused && A.G.state === 'play',
  A.G.state,
);
A.pause(false);
A.newGame(false);
A.G.score = 88888;
A.G.name = [0, 0, 0];
A.G.slot = 0;
A.go('initials');
for (const c of ['KeyC', 'KeyA', 'KeyT']) type(c);
exit();
say(
  'a typed name survives Exit',
  A.board.some(b => b[0] === 'CAT' && b[1] === 88888),
  JSON.stringify(A.board.slice(0, 2)),
);
{
  const opened = A.recBoxes().map(([x, y, w, h]) => {
      A.go('rec');
      wait(20);
      touch(x + w / 2, y + h / 2);
      return A.G.state === 'setup' ? A.G.at : A.G.state;
    }),
    seen = new Set([0]);
  for (const shelf of seen)
    for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      A.go('rec');
      A.G.shelf = shelf;
      type(k);
      seen.add(A.G.shelf);
    }
  say(
    'a finger opens every game in the Rec Room, and the arrows reach them all',
    opened.join() === [...A.REC, 'select'].join() && seen.size === A.REC.length + 1,
    [opened, [...seen]].join(' '),
  );
}
{
  const place = (id, left, top, width, height) =>
      (els[id].getBoundingClientRect = () => ({ left, top, width, height })),
    finger = (id, what, pointerId, clientX, clientY) =>
      els[id].on['pointer' + what].forEach(fn => fn({ pointerId, clientX, clientY, preventDefault() {} })),
    down = () =>
      Object.keys(A.key)
        .filter(k => A.key[k])
        .join();
  place('pad', 0, 600, 200, 200);
  place('tongue', 220, 700, 70, 70);
  place('jump', 300, 640, 70, 70);
  A.newGame(false);
  A.go('play');
  const pad = [];
  for (const [what, x, y] of [
    ['down', 180, 700],
    ['move', 100, 620],
    ['move', 20, 700],
    ['move', 100, 780],
    ['up', 100, 780],
  ]) {
    finger('pad', what, 1, x, y);
    pad.push(down());
  }
  say(
    'one thumb on the arrow pad holds one arrow at a time',
    pad.join('|') === 'right|up|left|down|',
    pad.join('|'),
  );
  const two = [];
  for (const [what, id, x] of [
    ['down', 1, 180],
    ['down', 5, 20],
    ['move', 5, 22],
    ['up', 5, 22],
    ['down', 6, 20],
    ['up', 1, 180],
    ['up', 6, 20],
  ]) {
    finger('pad', what, id, x, 700);
    two.push(down());
  }
  say(
    'a second finger on the arrow pad waits its turn, and takes over when the first one lifts',
    two.join('|') === 'right|right|right|right|right|left|',
    two.join('|'),
  );
  const both = [];
  finger('pad', 'down', 1, 180, 700);
  finger('btns', 'down', 2, 296, 690);
  both.push(down());
  finger('btns', 'down', 3, 226, 780);
  both.push(down());
  finger('btns', 'up', 2, 0, 0);
  both.push(down());
  finger('pad', 'up', 1, 0, 0);
  finger('btns', 'up', 3, 0, 0);
  both.push(down());
  say(
    'he can run, jump and lick at once, and a near miss presses the nearer button',
    both.join('|') === 'right,jump|right,jump,tongue|right,tongue|',
    both.join('|'),
  );
  finger('start', 'down', 4, 0, 0);
  A.step();
  finger('start', 'up', 4, 0, 0);
  const stopped = A.paused;
  A.pause(false);
  type('KeyM');
  const quiet = A.Snd.muted && els.sound.textContent;
  els.sound.on.click.forEach(fn => fn({}));
  say(
    'Start pauses, and the M key and the Sound button do the same thing',
    stopped && quiet === 'Sound off' && !A.Snd.muted && els.sound.textContent === 'Sound on',
    [stopped, quiet, els.sound.textContent].join(' '),
  );
}
{
  const tick = t => frames.splice(0).forEach(fn => fn(t));
  A.newGame(false);
  A.go('play');
  A.G.ready = 0;
  A.f.full = null;
  tick(1000);
  const from = A.G.t,
    empty = els.lickword.textContent;
  for (let t = 1050; t <= 2000; t += 50) tick(t);
  const ran = A.G.t - from;
  A.f.full = { c: '#fff' };
  tick(2010);
  say(
    'a second on the clock is sixty steps, and the button says what it will do',
    Math.abs(ran - 60) <= 1 && empty === 'Lick' && els.lickword.textContent === 'Throw',
    [ran, empty, els.lickword.textContent].join(' '),
  );
  A.newRun('coal');
  const coal = ['card', 'play'].map(state => {
    A.go(state);
    tick(2020);
    return els.lickword.textContent;
  });
  say('in Coal Drop the button says Drop', coal.join() === 'Drop,Drop', coal.join());
}
{
  const top = () => {
    words = [];
    A.draw();
    const said = words.filter(w => w[2] === 3).map(w => w[0]);
    words = null;
    return said.join(' ');
  };
  A.newRun('sky');
  A.go('play');
  A.G.score = 246810;
  A.quit();
  const tops = [top()];
  A.go('rec');
  tops.push(top());
  A.openSetup('cross');
  tops.push(top());
  say(
    'a score in one game is never shown as the best in another',
    !tops.join().includes('246810'),
    tops.join(' | '),
  );
}
{
  const reopen = kept => load({ saved: kept }).inside(() => ({ board: board.map(r => r[1]), bests })),
    close = () => ['blur', 'pagehide'].forEach(k => (win[k] || []).forEach(fn => fn())),
    times = (list, n) => list.filter(s => s === n).length;
  A.newGame(false);
  A.go('play');
  A.G.score = 52345;
  close();
  A.pause(false);
  const resumed = times(reopen({ ...saved }).board, 52345);
  close();
  const once = times(reopen(saved).board, 52345),
    again = times(reopen(saved).board, 52345);
  A.newRun('sky');
  A.go('play');
  A.G.score = 777770;
  close();
  const sky = reopen(saved).bests['sky:' + A.G.tough].s;
  say(
    'closing the app keeps the score, once, and not if he carries on playing',
    [resumed, once, again, sky].join() === '0,1,1,777770',
    [resumed, once, again, sky].join(),
  );
}
{
  const at = {},
    twice = [];
  for (const name of FILES)
    for (const [, fn] of read(name).matchAll(/^(?:async )?function\*? (\w+)/gm)) {
      if (at[fn]) twice.push(fn + ' in ' + at[fn] + ' and ' + name);
      at[fn] = name;
    }
  say('no two files use the same name', !twice.length, twice.join(', '));
}
process.exit(fail);
