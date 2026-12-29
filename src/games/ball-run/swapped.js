level(2, {
  bad: {
    flip: 'snow',
    shelf: 0,
    row: 0,
    remake: 0,
    pic: (y, run) => snowPic(y, run, 19),
    sec: 'NOW YOU ARE THE SNOWBALL',
    tip: ['ROLL OVER DUCKS TO GROW.', 'YOU MELT ALL THE TIME.', 'DO NOT MELT AWAY.'],
  },
});

const MELT = 60 * 12,
  MELTMAX = 1.4,
  meltSpeed = () => Math.min(MELTMAX, (1 + G.heat * 0.05 + speedGain() * 0.7) * (0.4 + 0.6 * toughSpeed()));
function melt() {
  const r = ride;
  r.big -= meltSpeed() / MELT;
  if (r.big <= 0) {
    r.big = 0;
    ouch('YOU MELTED AWAY', 'NOT ENOUGH DUCKS.');
    return true;
  }
  return false;
}
const grow = d => {
  ride.big = Math.min(1, ride.big + (d.k === 'goose' ? 0.4 : 0.26));
};
const snowPic = (y, run, size) => {
  drawSnow(80, y, size, G.t * 0.06);
  put('pip' + run, 122, y);
  put('snow' + run, 144, y);
};
SPR.snowy = SPL.snowy = (() => {
  const [c, x] = mk(24, 24);
  oval(x, 12, 12, 11, 11, '#8cb8e4');
  oval(x, 12, 11, 9, 9, '#fcfcfc');
  x.drawImage(SPR.frog, 5, 5);
  return c;
})();
REC[8] = 'snow';
GAMES.snow = {
  name: 'SNOWBALL',
  says: 'GROW OR MELT',
  bad: 1,
  tip: ['ROLL OVER DUCKS TO GROW.', 'YOU MELT ALL THE TIME.', 'DO NOT MELT AWAY.'],
  cast: ['snowy', 'pip1'],
  make: () => rideRound(2, { grow: 'YOU MELT FASTER EACH ROUND' }),
  pic: (y, run) => snowPic(y, run, 16),
};

level(5, {
  bad: {
    flip: 'coal',
    scene: undefined,
    ride: 'sleigh',
    par: 100,
    pic: (...at) => GAMES.coal.pic(...at),
    grow: 'EACH ONE SPEEDS YOU UP',
    sec: 'NOW YOU BRING THE COAL',
    win: 'ALL DELIVERED!',
    tip: ['DROP COAL DOWN CHIMNEYS.', 'THE DOTS SHOW WHERE IT', 'LANDS. FILL # OF THEM.'],
    hits: [15, 15],
  },
});

const rideRound = (n, more) => {
  G.stage = n;
  return { ...STAGES[n], ...STAGES[n].bad, ...more };
};

const FALL = 4,
  ROUND = 'CdCmcCgCdcCpCF';
const landing = (c, y) => ride.x + ride.s.x + ((ROOF - c.h - y) / FALL) * ride.v,
  target = () =>
    ride.chims.find(
      c => !c.fed && c.x > ride.x && ride.s.y < ROOF - c.h - 4 && Math.abs(landing(c, ride.s.y) - c.x) < 12,
    );
function deliver() {
  const r = ride,
    s = r.s;
  if (r.wait > 0) r.wait--;
  if (hit.tongue && !(r.wait > 0) && !r.won) {
    r.lumps.push({ x: r.x + s.x, y: s.y, v: r.v, t: 0 });
    r.wait = 20;
    Snd.sfx('throw');
  }
  for (const o of r.lumps) {
    o.t++;
    o.x += o.v;
    o.y += FALL;
    const [px] = onScreen(o.x, 0);
    for (const d of r.ducks)
      if (!d.dead && Math.abs(d.x - o.x) < 12 && o.y > d.y - 24 && o.y < d.y + 4) flatten(d, 1);
    const c = r.chims.find(c => Math.abs(c.x - o.x) < 13 && o.y >= ROOF - c.h - 4);
    if (c) {
      o.dead = 1;
      const top = ROOF - c.h;
      if (o.y > top + 10 || c.fed) {
        burst(px, o.y - 4, ['#44447a', '#7c829c'], 7, 1.2);
        Snd.sfx('bonk');
        if (c.fed) pop(px, top - 12, 'ALREADY FULL', '#c6cbdc');
        continue;
      }
      c.fed = 1;
      r.fed++;
      const left = G.num - r.fed;
      add(400);
      G.shake = 4;
      Snd.sfx('gift');
      Snd.sfx('quack');
      burst(px, top - 6, ['#44447a', '#0b0a14', '#c6cbdc'], 14, 1.8);
      flung.push({ k: 'pip', x: px, y: top - 6, vx: R(-1, 1), vy: -3.8, t: 0 });
      pop(px, top - 26, left > 0 ? left + ' TO GO' : 'THE LAST ONE!', '#fcd840');
      if (left <= 0) {
        r.won = 1;
        say('ALL DELIVERED', 'NEXT STOP, HOME', '#54e868');
      }
    } else if (o.y > ROOF) {
      o.dead = 1;
      burst(px, ROOF - 2, ['#44447a', '#fcfcfc'], 7, 1.2);
      Snd.sfx('pop');
    }
  }
  r.lumps = r.lumps.filter(o => !o.dead);
  if (r.x > r.len - 500) stretch(r, ROUND);
  if (r.won) {
    r.safe = 9;
    r.won++;
  }
}
ICONS.drop = L => {
  put('frog', 8, 21, false, L);
  L.drawImage(SPR.coal, 15, 12);
};
REC[9] = 'coal';
GAMES.coal = {
  name: 'COAL DROP',
  says: 'DOWN THE CHIMNEYS',
  bad: 1,
  tip: ['DROP COAL DOWN CHIMNEYS.', 'THE DOTS SHOW WHERE IT', 'LANDS.'],
  cast: ['coal', 'sleigh'],
  make: r => {
    const n = Math.min(24, 10 + r * 2);
    return rideRound(5, { hits: [n, n] });
  },
  pic(y, run, bob) {
    put('sleigh', 78, y - 24);
    put('frog', 77, y - 28);
    drawLump(112, y - 16 + bob, 0);
    cx.fillStyle = '#a84050';
    cx.fillRect(138, y - 20, 18, 20);
    cx.fillStyle = '#fcfcfc';
    cx.fillRect(136, y - 23, 22, 4);
  },
};
