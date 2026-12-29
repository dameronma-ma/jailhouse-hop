// node test/sounds.js   Plays every sound and every carol on a pretend synthesizer and looks at the notes.
const { load, read, FILES } = require('./_game');

// Writes down every note instead of playing it, and stops at one that is not a number.
const notes = [];
let ac = null;
const sound = v => {
  if (!Number.isFinite(v)) throw Error('a note was given ' + v);
  return v;
};
const knob = () => ({
  value: 0,
  setValueAtTime: (v, t) => void (sound(v), sound(t)),
  linearRampToValueAtTime: (v, t) => void (sound(v), sound(t)),
  exponentialRampToValueAtTime: (v, t) => {
    if (!(v > 0)) throw Error('a sound cannot fade to ' + v);
    sound(t);
  },
});
const part = more => ({ gain: knob(), connect: next => next, ...more });
class AudioContext {
  constructor() {
    ac = this;
    this.currentTime = 0;
    this.sampleRate = 8000;
    this.state = 'suspended';
    this.destination = part();
    this.gains = [];
  }
  resume() {}
  suspend() {}
  wake() {
    this.state = 'running';
    this.onstatechange();
  }
  createGain() {
    const g = part();
    this.gains.push(g);
    return g;
  }
  createBiquadFilter() {
    return part({ frequency: knob() });
  }
  createBuffer(channels, length) {
    return { getChannelData: () => new Float32Array(length) };
  }
  createPeriodicWave() {
    return {};
  }
  createBufferSource() {
    return part({ start: t => notes.push({ kind: 'hiss', t: sound(t) }) });
  }
  createOscillator() {
    const o = part({
      kind: 'square',
      frequency: knob(),
      setPeriodicWave: () => (o.kind = 'melody'),
      start: t => (o.t = sound(t)),
      stop: t => notes.push({ kind: o.kind, t: o.t, end: sound(t) }),
    });
    return o;
  }
}

const ticks = [];
const saved = {};
const box = load({ saved, window: { AudioContext, setInterval: fn => ticks.push(fn), navigator: {} } });
const { Snd, SONGS } = box.inside(() => ({ Snd, SONGS }));

let failed = false;
const check = (name, fn) => {
  let wrong;
  try {
    wrong = fn();
  } catch (e) {
    wrong = 'threw ' + e.message;
  }
  if (wrong) failed = true;
  console.log((wrong ? 'FAIL  ' : 'pass  ') + name + (wrong ? '\n        ' + wrong : ''));
};

check('a sound made before the browser allows any is played as soon as it does', () => {
  Snd.init();
  Snd.sfx('coin');
  if (notes.length) return 'it played too early';
  ac.wake();
  return notes.length ? '' : 'it never played';
});

const code = FILES.map(read).join('\n');
const asked = new Set(
  [...code.matchAll(/\bsfx\(([^;]*?)\)/g)].flatMap(m =>
    [...m[1].matchAll(/[?:(]? ?'(\w+)'/g)].map(q => q[1]),
  ),
);
const made = [...read('audio.js').matchAll(/^ {4}(\w+): \(\) =>/gm)].map(m => m[1]);
check('every sound the game asks for can be heard', () => {
  const silent = made.filter(name => {
    notes.length = 0;
    Snd.sfx(name);
    return !notes.length;
  });
  const missing = [...asked].filter(name => !made.includes(name) && !['goose', 'bpc'].includes(name));
  return [...silent, ...missing].join(', ');
});
check('no sound is left over', () => made.filter(name => !asked.has(name)).join(', '));

const TICK = 0.04;
for (const [name, song] of Object.entries(SONGS))
  check(`the carol "${name}" plays through ${song.once ? 'once' : 'twice'} without a hole in it`, () => {
    notes.length = 0;
    Snd.play(null);
    Snd.play(name);
    const beat = 60 / song.bpm;
    const length = song.chords.split(' ').length * song.beats * beat;
    const end = ac.currentTime + length * (song.once ? 1 : 2);
    while (ac.currentTime < end) {
      ac.currentTime += TICK;
      ticks.forEach(fn => fn());
    }
    const melody = notes.filter(n => n.kind === 'melody');
    const holes = melody.slice(1).filter((n, i) => n.t - melody[i].end > beat * 2);
    if (melody.length < 10) return 'only ' + melody.length + ' notes';
    return holes.length ? holes.length + ' long silences' : '';
  });

check('Sound off is silent, and is remembered', () => {
  const master = ac.gains[0];
  const loud = master.gain.value;
  Snd.toggle();
  const off = master.gain.value;
  const kept = saved['croak-muted'];
  Snd.toggle();
  if (!(loud > 0) || off !== 0 || master.gain.value !== loud)
    return [loud, off, master.gain.value].join(', ');
  return kept === '1' && saved['croak-muted'] === '0' ? '' : 'it was not remembered';
});
process.exit(failed ? 1 : 0);
