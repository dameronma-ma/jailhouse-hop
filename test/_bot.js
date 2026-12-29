// Plays with the same buttons a person has.
window.Bot = (() => {
  const segI = (x, y) => st.segs.findIndex(([fl, a, b]) => FY[fl] === y && x > a - 4 && x < b + 4);
  function edges() {
    const E = [];
    const S = st.segs;
    for (const [fl, x] of st.lad) {
      const lo = S.findIndex(s => s[0] === fl && x >= s[1] && x <= s[2]),
        hi = S.findIndex(s => s[0] === fl + 1 && x >= s[1] && x <= s[2]);
      if (lo < 0 || hi < 0) throw 'ladder off floor ' + st.name + fl + ':' + x;
      E.push({ a: lo, b: hi, x, t: 'up' }, { a: hi, b: lo, x, t: 'down' });
    }
    S.forEach((s, i) =>
      S.forEach((q, j) => {
        if (s[0] === q[0] && i !== j) {
          const mv = (st.movers || []).some(
            m => m[0] === s[0] && ((s[2] === m[1] && q[1] === m[2]) || (q[2] === m[1] && s[1] === m[2])),
          );
          if (s[2] < q[1] && (q[1] - s[2] < 32 || mv))
            E.push({ a: i, b: j, x: s[2], t: mv ? 'mover' : 'jump', d: 1 });
          if (q[2] < s[1] && (s[1] - q[2] < 32 || mv))
            E.push({ a: i, b: j, x: s[1], t: mv ? 'mover' : 'jump', d: -1 });
        }
      }),
    );
    return E;
  }
  function path(a, b) {
    const E = edges(),
      q = [[a, []]],
      seen = new Set([a]);
    while (q.length) {
      const [n, p] = q.shift();
      if (n === b) return p;
      for (const e of E)
        if (e.a === n && !seen.has(e.b)) {
          seen.add(e.b);
          q.push([e.b, [...p, e]]);
        }
    }
    return null;
  }
  const set = o => {
    for (const k of ['left', 'right', 'up', 'down', 'jump', 'tongue']) o[k] ? press(k) : release(k);
  };
  let hold = 0;
  function think() {
    const o = {};
    if (hold > 0) {
      hold--;
      o.jump = 1;
    }
    const row = o => FY.reduce((b, y) => (Math.abs(y - o.y) < Math.abs(b - o.y) ? y : b), 272),
      near = l =>
        l.sort(
          (a, b) =>
            Math.abs(a.y - f.y) * 3 + Math.abs(a.x - f.x) - Math.abs(b.y - f.y) * 3 - Math.abs(b.x - f.x),
        )[0],
      goal = !G.climb && !G.hasKey && warden && !warden.dead && st.flip !== 'boss' && 'boss',
      kd = near(
        ducks.filter(d => (d.key || (st.flip === 'hunt' && !G.hasKey)) && !d.dead && !d.caught && !d.born),
      ),
      pots = false;
    let tgt = G.hasKey || !kd ? { x: st.exit[1], y: FY[st.exit[0]] } : { x: kd.x, y: row(kd) };
    if (pots) {
      const d = f.full && near(ducks.filter(d => d.key && d.pot && !d.dead && !d.born && FY.includes(d.y))),
        c =
          !f.full &&
          near(
            cakes.filter(
              c => !c.spat && !gates.some(g => !g.broke && g.y === c.y && (c.x - g.x) * g.side > 0),
            ),
          );
      if (d) {
        tgt = d;
        if (d.y === f.y && f.ground && Math.abs(d.x - f.x) < 150) {
          const s = Math.sign(d.x - f.x) || 1;
          if (s === f.dir) {
            if (G.t % 8 === 0) o.tongue = 1;
          } else o[s > 0 ? 'right' : 'left'] = 1;
          set(o);
          return;
        }
      } else tgt = c || { x: 112, y: FY[1] };
    }
    if (goal === 'boss' && warden && !warden.dead) {
      const w = warden,
        there = Math.abs(f.y - w.y) < 2 && !(w.hurt > 0);
      tgt = { x: w.x + 74 * w.dir, y: w.hurt > 0 ? FY[st.warden[w.hits % st.warden.length][0]] : w.y };
      if (there && f.ground && Math.abs(f.x - tgt.x) < 26) {
        const s = Math.sign(w.x - f.x);
        if (f.dir !== s) {
          o[s > 0 ? 'right' : 'left'] = 1;
          set(o);
          return;
        }
        if (
          f.full ||
          balls.some(
            b => !b.coal && Math.abs(b.y - f.y) < 3 && (b.x - f.x) * s > 0 && Math.abs(b.x - f.x) < 44,
          )
        ) {
          if (G.t % 4 === 0) o.tongue = 1;
          set(o);
          return;
        }
      }
    }
    const go = d => {
      o[d > 0 ? 'right' : 'left'] = 1;
    };
    // the swapped levels
    const post = st.back ? 64 : 160;
    if (st.flip === 'boss' && !G.hasKey) {
      const up = f.y === FY[5];
      if (up && f.ground) {
        const w = warden,
          s = w.y <= FY[5] ? Math.sign(w.x - f.x) || 1 : st.back ? 1 : -1;
        if (Math.abs(f.x - post) > 12 && w.y > FY[5]) go(post - f.x);
        else if (f.dir !== s) go(s);
        else if (f.full && G.t % 6 === 0) o.tongue = 1;
        set(o);
        return;
      }
      tgt = { x: post, y: FY[5] };
    }
    if (st.flip === 'food' && !G.hasKey) {
      if (f.full && !f.full.c) {
        if (f.ground && lineUp() >= enough()) {
          if (G.t % 6 === 0) o.tongue = 1;
          set(o);
          return;
        }
        tgt = { x: 22, y: FY[0] };
        if (f.y === FY[0] && f.x < 30 && f.ground) {
          if (f.dir < 0) go(1);
          set(o);
          return;
        }
      } else
        tgt = near(
          cakes.filter(c => !c.spat && !gates.some(g => !g.broke && g.y === c.y && (c.x - g.x) * g.side > 0)),
        ) || { x: 112, y: FY[1] };
    }
    if (st.flip === 'dark' && G.lit > 0 && !G.hasKey) {
      const p = near(plugs.filter(p => !p.out));
      if (p) {
        tgt = { x: p.x + (p.x > 112 ? -16 : 16), y: p.y };
        if (f.y === p.y && f.ground && Math.abs(p.x - f.x) < 36) {
          const s = Math.sign(p.x - f.x) || 1;
          if (f.dir !== s) go(s);
          else if (G.t % 8 === 0) o.tongue = 1;
          set(o);
          return;
        }
      }
    }
    // fight back
    for (const d of ducks)
      if (
        !d.born &&
        !d.caught &&
        !(d.k === 'goose' && d.daze > 20 && f.pow !== 'hgh') &&
        Math.abs(d.y - f.y) < 10 &&
        Math.abs(d.x - f.x) < 48 &&
        !(st.flip === 'food' && !DUCKS[d.k].bad) &&
        !(st.flip === 'dark' && G.dark > 0 && !d.key) &&
        !f.tongue &&
        f.stun <= 0
      ) {
        const s = Math.sign(d.x - f.x);
        if (s === f.dir) {
          if (G.t % 8 === 0) o.tongue = 1;
        } else if (!f.lad) {
          go(s);
          set(o);
          return;
        }
        if (Math.abs(d.x - f.x) < 22 && f.pow !== 'hgh' && !f.lad) (go(-s), (o.tongue = 0));
        if (!f.lad) {
          set(o);
          return;
        }
      }
    const dodge = [
      ...shots.map(s => ({ x: s.x, y: s.y + 9, v: s.vx })),
      ...balls
        .filter(b => !b.mine && !(goal === 'boss' && !f.full && warden && f.y === warden.y))
        .map(b => ({ x: b.x, y: b.y, v: b.v })),
      ...(st.flip === 'food' || f.full ? [] : cakes.map(c => ({ x: c.x, y: c.y, v: c.v }))),
    ].find(s => Math.abs(s.y - f.y) < 8 && Math.abs(s.x - f.x) < 24 && (s.x - f.x) * s.v < 0);
    if (dodge && f.ground && !hold) {
      hold = 14;
      o.jump = 1;
    }
    if (
      f.lad &&
      !f.tongue &&
      G.t % 6 === 0 &&
      ducks.some(
        d =>
          !d.born &&
          !d.caught &&
          !(d.daze > 0) &&
          Math.abs(d.x - f.x) < 10 &&
          Math.abs(d.y - f.y) < 46 &&
          Math.abs(d.y - f.y) > 8,
      )
    ) {
      const d = ducks
        .filter(d => !d.born && !d.caught && Math.abs(d.x - f.x) < 10)
        .sort((a, b) => Math.abs(a.y - f.y) - Math.abs(b.y - f.y))[0];
      o[d.y < f.y ? 'up' : 'down'] = 1;
      o.tongue = 1;
      set(o);
      return;
    }
    if (f.lad) {
      const e = Bot.e;
      o[e && e.t === 'down' ? 'down' : 'up'] = 1;
      set(o);
      return;
    }
    const me = segI(f.x, f.y),
      to = segI(tgt.x, tgt.y);
    const mv = movers.find(m => m.y === f.y && f.x > m.x - 3 && f.x < m.x + m.w + 3);
    if (mv && me < 0) {
      const e = Bot.e,
        d = (e && e.d) || 1;
      const near = d > 0 ? mv.b - (mv.x + mv.w) < 3 : mv.x - mv.a < 3;
      if (near) go(d);
      else if (Math.abs(f.x - (mv.x + 12)) > 5) go(mv.x + 12 - f.x);
      set(o);
      return;
    }
    if (me < 0 || !f.ground) {
      if (Bot.e && Bot.e.d && !f.ground) go(Bot.e.d);
      set(o);
      return;
    }
    if (me === to || to < 0) {
      if (Math.abs(tgt.x - f.x) > 3) go(tgt.x - f.x);
      set(o);
      return;
    }
    const p = path(me, to);
    if (!p || !p.length) {
      set(o);
      return;
    }
    const e = (Bot.e = p[0]);
    if (e.t === 'up' || e.t === 'down') {
      if (Math.abs(f.x - e.x) > 4) go(e.x - f.x);
      else o[e.t] = 1;
    } else if (e.t === 'jump') {
      go(e.d);
      if ((e.x - f.x) * e.d < 5) {
        o.jump = 1;
        hold = 20;
      }
    } else {
      const m = movers.find(m => m.y === f.y && (Math.abs(m.a - e.x) < 2 || Math.abs(m.b - e.x) < 2)),
        edge = e.d > 0 ? m.x - m.a : m.b - m.x - m.w;
      if ((e.x - f.x) * e.d > 7) go(e.d);
      else if (edge < 4) go(e.d);
    }
    set(o);
  }
  function run(stage, naughty, god, max = 30000) {
    newGame(naughty);
    G.stage = stage;
    startStage();
    G.state = 'play';
    G.lives = 99;
    let deaths = [],
      n = 0,
      z = 0,
      was = G.state;
    while (G.state !== 'clear' && n < max) {
      if (G.state === 'play') {
        if (god) {
          f.inv = Math.max(f.inv, 2);
          if (f.pow) {
            f.pow = null;
            f.powT = 0;
          }
        }
        think();
      }
      const b = G.state;
      step();
      if (b === 'play' && G.state === 'dying') deaths.push(G.why);
      n++;
    }
    return {
      ok: G.state === 'clear',
      sec: Math.round(n / 60),
      deaths: deaths.length,
      why: deaths.reduce((o, w) => ((o[w] = (o[w] || 0) + 1), o), {}),
      score: G.score,
      ate: G.eaten,
    };
  }
  return { run, path, edges, think, e: null };
})();
