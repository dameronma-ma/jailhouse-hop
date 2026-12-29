// Plays the two rides with the buttons a person has, with some slop in the timing. high: go for the letters.
window.Pilot = (() => {
  let hold = 0,
    wait = 0,
    lickT = 0,
    think = 0;
  const off = () => ['left', 'right', 'up', 'down', 'jump', 'tongue'].forEach(release);
  const want = (k, on) => (on ? press(k) : release(k));
  function roll(slop, n, high) {
    const r = ride,
      b = r.b;
    release('left');
    press('right');
    if (lickT > 0 && --lickT === 0) release('tongue');
    if (hold > 0 && --hold === 0) release('jump');
    if (r.can) {
      const c = r.can;
      if (c.t < 12) return;
      const l =
        high && r.letters.find(l => l.x > c.x && l.x - c.x < 160 && c.y - l.y < 140 && c.y - l.y > 60);
      let to = c.first + (slop ? (c.slip ?? (c.slip = R(-slop, slop) * 0.006)) : 0);
      if (l) {
        let best = 99;
        for (let a = 0.2; a < 1.4; a += 0.02) {
          const m = Math.min(...flight({ ...c, aim: a }).map(([x, y]) => Math.hypot(x - l.x, y - l.y)));
          if (m < best) {
            best = m;
            to = a;
          }
        }
      }
      want('up', c.aim < to - 0.02);
      want('down', c.aim > to + 0.02);
      if (Math.abs(c.aim - to) <= 0.03 && !hold) {
        release('up');
        release('down');
        press('jump');
        hold = 4;
      }
      return;
    }
    release('up');
    release('down');
    if (r.swing || b.shot) return;
    const h = hookNear();
    if (h && !b.on && !lickT && h.x - b.x < 70 - slop) {
      press('tongue');
      lickT = 5;
      return;
    }
    const gum = r.gums.find(g => g.x > b.x - 6 && g.x - b.x < 34 && Math.abs(g.y - b.y) < 60);
    if (gum && high && r.letters.some(l => l.x > b.x && l.x - b.x < 260)) {
      press('jump');
      hold = 20;
      return;
    }
    if (wait > 0) {
      if (--wait === 0) {
        press('jump');
        hold = 18;
      }
      return;
    }
    if (!b.on || hold) return;
    if (b.vx < 0.5 && (land(b.x + 6) ?? 1e9) < b.y - 7) {
      press('jump');
      hold = 20;
      return;
    }
    if (
      st.flip === 'snow' &&
      !lickT &&
      r.ducks.some(d => d.x > b.x + 20 && d.x - b.x < 52 && Math.abs(d.y - b.y) < 16)
    ) {
      press('tongue');
      lickT = 5;
    }
    const see = 10 + Math.max(0, b.vx) * 5;
    for (let d = 4; d < see + 26; d += 2) {
      if (
        r.gums.some(q => Math.abs(q.x - b.x - d) < 16 && Math.abs(q.y - b.y) < 20) ||
        r.cans.some(q => !q.used && Math.abs(q.x - b.x - d) < 16)
      )
        return;
      const g0 = footing(b.x + d - 2, b.y),
        g = footing(b.x + d, g0 ?? b.y);
      if (g0 !== null && (g === null || g < g0 - 7)) {
        if (d < see)
          wait = Math.max(1, Math.round(((d - 10) / Math.max(1, b.vx)) * 0.6 + R(-slop, slop) * 0.8));
        return;
      }
    }
  }
  let aimY = 130;
  function fly(slop, n) {
    const r = ride,
      s = r.s;
    if (lickT > 0 && --lickT === 0) release('tongue');
    if (n % 5) return;
    const X = r.x + s.x;
    let lo = ROOF - 10,
      hi = 66,
      y = s.y;
    for (const c of r.chims) if (c.x > X - 24 && c.x - X < 150) lo = Math.min(lo, ROOF - c.h - 12);
    for (const c of r.clouds) if (c.x > X - 30 && c.x - X < 150) hi = Math.max(hi, c.y + 32);
    const orn = r.orns.find(o => o.x > X && o.x - X < 200),
      bad = r.orns.filter(() => f.full).filter(o => o.x > X - 16 && o.x - X < 110),
      g = r.ducks.find(d => d.k === 'goose' && d.x > X && d.x - X < 170),
      boss = r.boss && !r.boss.dead ? r.boss : null;
    if (st.flip === 'coal') {
      y = (lo + hi) / 2;
      if (g && Math.abs(g.y - y) < 44) y = g.y > (lo + hi) / 2 ? g.y - 44 : g.y + 44;
      y = clamp(y, hi, Math.max(hi, lo));
      if (n % 30 === 0) aimY = R(-slop, slop) * 0.3;
      y += aimY;
      want('up', y < s.y - 4);
      want('down', y > s.y + 4);
      want('left', s.x > 56);
      want('right', s.x < 40);
      if (target() && !lickT) {
        press('tongue');
        lickT = 4;
      }
      return;
    }
    y = f.full ? (boss ? boss.y - 8 : g ? g.y : y) : orn ? orn.y + 9 : g ? g.y : (lo + hi) / 2;
    for (const o of bad) if (Math.abs(o.y - s.y + 9) < 32) y = o.y > (lo + hi) / 2 ? o.y - 40 : o.y + 48;
    if (!orn && !boss && !f.full && !bad.length && !g) y = clamp(y, hi, lo);
    y = clamp(y, hi, Math.max(hi, lo));
    if (n % 30 === 0) aimY = R(-slop, slop) * 0.3;
    y += aimY;
    want('up', y < s.y - 4);
    want('down', y > s.y + 4);
    want('left', s.x > 56);
    want('right', s.x < 40);
    if (lickT) return;
    const m = s.y - 9;
    const near = o => o && o.x > X && o.x - X < 84 && Math.abs(o.y - m) < 16;
    if (
      f.full
        ? (boss && !boss.hurt && Math.abs(boss.y - 16 - m) < 16) ||
          (g && Math.abs(g.y - 9 - m) < 14) ||
          (!boss && !g && Math.random() < 0.02)
        : near(orn) || (g && near({ x: g.x, y: g.y - 8 })) || r.ducks.some(d => near({ x: d.x, y: d.y - 8 }))
    ) {
      press('tongue');
      lickT = 4;
    }
  }
  function run(kind, naughty, slop = 0, lives = 99, how) {
    const i = STAGES.findIndex(s => s.ride === kind);
    off();
    hold = wait = lickT = 0;
    newGame(naughty, false, i);
    go('play');
    G.lives = lives;
    const deaths = {},
      where = [],
      seen = new Set();
    let n = 0,
      was = 'play',
      flips = 0;
    while (G.state !== 'clear' && G.state !== 'over' && where.length < 25 && n++ < 60 * 200) {
      if (G.state === 'play' && how !== 'idle')
        kind === 'roll' ? roll(slop, n, how === 'high') : fly(slop, n);
      step();
      if (G.lesson) seen.add(G.lesson.k);
      if (G.state === 'dying' && was !== 'dying') {
        deaths[G.why] = (deaths[G.why] || 0) + 1;
        where.push(Math.round(kind === 'roll' ? ride.b.x : ride.x));
      }
      was = G.state;
    }
    off();
    return {
      done: G.state === 'clear',
      sec: Math.round(n / 60),
      deaths,
      where,
      score: G.score,
      eaten: G.eaten,
      presents: G.presents,
      len: ride.len,
      got: Object.keys(ride.got || {}).join(''),
    };
  }
  return { run, roll, sleigh: fly };
})();
