// Chiptune player. Carols are all public domain. Notes are "NAME:length" in eighth notes; "-" is a rest.
const SONGS = {
  jingle: {
    bpm: 200,
    beats: 4,
    lead: `B4:2 B4:2 B4:4 B4:2 B4:2 B4:4 B4:2 D5:2 G4:3 A4:1 B4:8 C5:2 C5:2 C5:3 C5:1 C5:2 B4:2 B4:2 B4:1 B4:1 B4:2 A4:2 A4:2 B4:2 A4:4 D5:4
    B4:2 B4:2 B4:4 B4:2 B4:2 B4:4 B4:2 D5:2 G4:3 A4:1 B4:8 C5:2 C5:2 C5:3 C5:1 C5:2 B4:2 B4:2 B4:1 B4:1 D5:2 D5:2 C5:2 A4:2 G4:8`,
    chords: 'G G G G C G A D G G G G C G D G',
  },
  deck: {
    bpm: 168,
    beats: 4,
    lead: `G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5:1 E5:1 F5:1 D5:1 E5:3 D5:1 C5:2 B4:2 C5:4
    G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5:1 E5:1 F5:1 D5:1 E5:3 D5:1 C5:2 B4:2 C5:4
    D5:3 E5:1 F5:2 D5:2 E5:3 F5:1 G5:2 D5:2 E5:1 F#5:1 G5:2 A5:1 B5:1 C6:2 B5:2 A5:2 G5:4
    G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 A5:1 A5:1 A5:1 A5:1 G5:3 F5:1 E5:2 D5:2 C5:4`,
    chords: 'C C G C C C G C G C G G C C F C',
  },
  wish: {
    bpm: 176,
    beats: 3,
    lead: `D4:2 G4:2 G4:1 A4:1 G4:1 F#4:1 E4:2 E4:2 E4:2 A4:2 A4:1 B4:1 A4:1 G4:1 F#4:2 D4:2 D4:2 B4:2 B4:1 C5:1 B4:1 A4:1 G4:2 E4:2 D4:1 D4:1 E4:2 A4:2 F#4:2 G4:4
    D4:2 G4:2 G4:2 G4:2 F#4:4 F#4:2 G4:2 F#4:2 E4:2 D4:4 A4:2 B4:2 A4:2 G4:2 D5:2 D4:2 D4:1 D4:1 E4:2 A4:2 F#4:2 G4:4`,
    pickup: 2,
    chords: 'G C A D B Em D G G D A D G D D G',
  },
  rest: {
    bpm: 160,
    beats: 4,
    lead: `E4:2 E4:2 B4:2 B4:2 A4:2 G4:2 F#4:2 E4:2 D4:2 E4:2 F#4:2 G4:2 A4:2 B4:6
    E4:2 E4:2 B4:2 B4:2 A4:2 G4:2 F#4:2 E4:2 D4:2 E4:2 F#4:2 G4:2 A4:2 B4:6
    B4:2 C5:2 A4:2 B4:2 C5:2 D5:2 E5:2 B4:2 A4:2 G4:2 E4:2 F#4:2 G4:2 A4:4
    G4:2 A4:2 B4:4 C5:2 B4:2 B4:2 A4:2 G4:2 F#4:2 E4:4 G4:1 F#4:1 E4:2 A4:4 G4:2 A4:2 B4:2 C5:2 D5:2 E5:2 B4:2 A4:2 G4:2 F#4:2 E4:6`,
    pickup: 2,
    chords: 'Em Em C B Em Em C B Am G Em D G B Em Am G B Em',
  },
  bells: {
    bpm: 236,
    beats: 3,
    lead: (() => {
      const a = 'A#4:2 A4:1 A#4:1 G4:2 ',
        b = 'D5:2 C5:1 D5:1 A#4:2 ',
        c =
          'G5:2 G5:1 G5:1 F5:1 D#5:1 D5:2 D5:1 D5:1 C5:1 A#4:1 C5:2 C5:1 C5:1 D5:1 C5:1 G4:2 G4:1 G4:1 G4:2 ',
        d = 'D4:1 E4:1 F#4:1 G4:1 A4:1 A#4:1 C5:1 D5:1 C5:2 A#4:2 ';
      return a.repeat(8) + b.repeat(4) + a.repeat(4) + c + d.repeat(2) + a.repeat(4);
    })(),
    chords: 'Gm Gm Gm Gm Gm F D# D Gm F D# D Gm F D# D D# Gm Cm Gm D Gm D Gm Gm Gm Gm Gm',
  },
  silent: {
    bpm: 100,
    beats: 3,
    once: true,
    lead: 'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6',
    chords: 'C C C C G G C C',
  },
};
const Snd = (() => {
  let ac,
    master,
    musicBus,
    noiseBuf,
    pulse,
    muted = false,
    held = false,
    late = null,
    song = null,
    timer = 0,
    rate = 1;
  try {
    muted = localStorage.getItem('croak-muted') === '1';
  } catch {}
  const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const hz = (n, o) => 440 * 2 ** ((n + (o - 4) * 12 - 9) / 12);
  const parse = s =>
    s
      .trim()
      .split(/\s+/)
      .map(t => {
        const [p, l] = t.split(':'),
          m = p.match(/^([A-G]#?)(\d)$/);
        return { f: m ? hz(N[m[1]], +m[2]) : 0, l: +l };
      });
  // iPads and iPhones in Silent Mode mute game sound unless the page asks to be treated like a music or video player. Older ones only listen if something is playing, so they get a silent loop.
  const nav = window.navigator || {};
  let loop = null;
  function speaker() {
    if (nav.audioSession) {
      try {
        nav.audioSession.type = muted ? 'ambient' : 'playback';
      } catch {}
      return;
    }
    if (!(nav.maxTouchPoints > 1 && /Apple/.test(nav.vendor))) return;
    if (!loop) {
      const n = 4000,
        b = new Uint8Array(44 + n).fill(128),
        v = new DataView(b.buffer),
        put = (at, s) => {
          for (let i = 0; i < 4; i++) b[at + i] = s.charCodeAt(i);
        };
      put(0, 'RIFF');
      v.setUint32(4, 36 + n, true);
      put(8, 'WAVE');
      put(12, 'fmt ');
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true);
      v.setUint32(28, 8000, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      put(36, 'data');
      v.setUint32(40, n, true);
      loop = new Audio('data:audio/wav;base64,' + btoa(String.fromCharCode(...b)));
      loop.loop = true;
      loop.setAttribute('playsinline', '');
    }
    if (muted || held) loop.pause();
    else if (loop.paused) loop.play().catch(() => {});
  }
  function init() {
    if (window.AudioContext || window.webkitAudioContext) speaker();
    if (ac) {
      if (ac.state !== 'running' && !held) ac.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    ac.onstatechange = () => {
      if (ac.state !== 'running') return;
      if (late) fx[late]();
      late = null;
    };
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ac.destination);
    musicBus = ac.createGain();
    musicBus.gain.value = 0.42;
    musicBus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const re = new Float32Array(24),
      im = new Float32Array(24);
    for (let n = 1; n < 24; n++) im[n] = (2 * Math.sin(n * Math.PI * 0.25)) / (n * Math.PI);
    pulse = ac.createPeriodicWave(im, re);
    timer = setInterval(tick, 40);
  }
  function tone(f0, f1, t, len, type = 'square', vol = 0.2, bus = master) {
    if (!ac) return;
    const o = ac.createOscillator(),
      g = ac.createGain();
    if (type === 'pulse') o.setPeriodicWave(pulse);
    else o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + len * 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  function hiss(t, len, vol = 0.15, freq = 4000, bus = master) {
    if (!ac) return;
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      f = ac.createBiquadFilter();
    s.buffer = noiseBuf;
    f.type = 'highpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f).connect(g).connect(bus);
    s.start(t, Math.random() * 0.5, len + 0.02);
  }
  function play(name, r = 1) {
    rate = r;
    if (song && song.name === name) return;
    if (!name) {
      song = null;
      return;
    }
    const s = SONGS[name];
    song = { name, s, lead: parse(s.lead), i: 0, t: 0, bar: 0, bt: 0 };
  }
  function tick() {
    if (!ac || !song || ac.state !== 'running') return;
    const S = song,
      e = 30 / (S.s.bpm * rate),
      now = ac.currentTime,
      chords = S.s.chords.split(' ');
    if (!S.t || S.t < now - 0.3) {
      S.t = now + 0.06;
      S.bt = S.t + (S.i ? 0 : (S.s.pickup || 0) * e);
      if (S.i) ((S.i = 0), (S.bar = 0));
    }
    while (song && S.t < now + 0.16) {
      if (S.i >= S.lead.length) {
        if (S.s.once) {
          song = null;
          return;
        }
        S.i = 0;
        S.bar = 0;
        S.bt = S.t + (S.s.pickup || 0) * e;
      }
      const n = S.lead[S.i++];
      if (n.f) tone(n.f, n.f, S.t, n.l * e * 0.88, 'pulse', 0.3, musicBus);
      S.t += n.l * e;
    }
    while (S.bt < now + 0.16 && S.bar < chords.length) {
      const c = chords[S.bar++],
        m = c.match(/^([A-G]#?)(m?)$/),
        r = N[m[1]],
        th = m[2] ? 3 : 4,
        b = S.s.beats;
      for (let k = 0; k < b; k++) {
        const t = S.bt + k * 2 * e,
          root = k % 2 ? r + 7 : r;
        tone(
          hz(root, root > 11 ? 1 : 2),
          hz(root, root > 11 ? 1 : 2),
          t,
          e * 1.5,
          'triangle',
          0.55,
          musicBus,
        );
        if (k) {
          tone(hz(r + th, 3), hz(r + th, 3), t, e * 0.5, 'square', 0.06, musicBus);
          tone(hz(r + 7, 3), hz(r + 7, 3), t + e, e * 0.5, 'square', 0.05, musicBus);
        }
        hiss(t, 0.04, k ? 0.1 : 0.18, k ? 7000 : 3000, musicBus);
      }
      S.bt += b * 2 * e;
    }
  }
  const T = () => (ac ? ac.currentTime : 0),
    run = (fs, d, type, v) => fs.forEach((f, i) => tone(f, f, T() + i * d, d * 1.1, type, v));
  const fx = {
    jump: () => tone(210, 560, T(), 0.13, 'square', 0.13),
    lick: () => {
      tone(900, 300, T(), 0.07, 'square', 0.1);
      hiss(T(), 0.05, 0.08);
    },
    gulp: () => {
      tone(500, 110, T(), 0.12, 'square', 0.2);
      tone(180, 340, T() + 0.11, 0.07, 'square', 0.18);
    },
    quack: () => {
      tone(420, 300, T(), 0.09, 'sawtooth', 0.16);
      tone(380, 260, T() + 0.1, 0.1, 'sawtooth', 0.14);
    },
    honk: () => {
      tone(240, 200, T(), 0.2, 'sawtooth', 0.22);
      tone(303, 252, T(), 0.2, 'square', 0.1);
    },
    bonk: () => {
      tone(300, 90, T(), 0.16, 'square', 0.2);
    },
    yuck: () => run([220, 185, 165, 130], 0.09, 'sawtooth', 0.16),
    steal: () => run([880, 740, 620, 520, 440], 0.05, 'square', 0.13),
    gift: () => run([988, 1319], 0.07, 'square', 0.14),
    key: () => run([784, 988, 1175, 1568], 0.08, 'square', 0.16),
    power: () => run([392, 494, 587, 784, 988, 1175], 0.055, 'square', 0.17),
    life: () => run([659, 784, 1319, 1047, 1175, 1568], 0.09, 'square', 0.17),
    bell: () => {
      tone(1568, 1568, T(), 0.4, 'triangle', 0.35);
      tone(2093, 2093, T() + 0.02, 0.3, 'sine', 0.15);
    },
    die: () => run([523, 494, 466, 440, 392, 330, 262, 196], 0.1, 'square', 0.18),
    dark: () => tone(700, 40, T(), 0.7, 'sawtooth', 0.2),
    pop: () => {
      hiss(T(), 0.12, 0.25, 2000);
      tone(1200, 500, T(), 0.08, 'triangle', 0.2);
    },
    coin: () => {
      tone(988, 988, T(), 0.08, 'square', 0.16);
      tone(1319, 1319, T() + 0.08, 0.3, 'square', 0.16);
    },
    hop: () => tone(330, 620, T(), 0.07, 'square', 0.12),
    swish: () => hiss(T(), 0.1, 0.14, 2600),
    whump: () => {
      hiss(T(), 0.13, 0.3, 500);
      tone(190, 70, T(), 0.14, 'triangle', 0.4);
    },
    pew: () => tone(1100, 420, T(), 0.07, 'square', 0.05),
    boom: () => {
      hiss(T(), 0.5, 0.4, 300);
      tone(120, 36, T(), 0.45, 'square', 0.28);
    },
    tick: () => tone(1200, 1200, T(), 0.03, 'square', 0.1),
    throw: () => tone(500, 900, T(), 0.08, 'triangle', 0.22),
    clear: () => run([523, 659, 784, 1047, 784, 1047, 1319], 0.1, 'square', 0.17),
    alarm: () => {
      for (let i = 0; i < 4; i++) tone(500, 900, T() + i * 0.18, 0.17, 'square', 0.12);
    },
    smash: () => {
      hiss(T(), 0.3, 0.35, 600);
      tone(150, 50, T(), 0.25, 'square', 0.25);
    },
  };
  return {
    init,
    play,
    sfx(n) {
      if (!ac) return;
      if (ac.state === 'running') fx[n]();
      else late = n;
    },
    hold(p) {
      held = p;
      if (loop && p) loop.pause();
      if (ac) p ? ac.suspend() : ac.resume();
    },
    get muted() {
      return muted;
    },
    get song() {
      return song && song.name;
    },
    toggle() {
      muted = !muted;
      if (master) {
        master.gain.value = muted ? 0 : 0.5;
        speaker();
      }
      try {
        localStorage.setItem('croak-muted', muted ? '1' : '0');
      } catch {}
      return muted;
    },
  };
})();
