// Robot players for the flight, the riot and the road, using the same buttons a person has.
// lag: how many steps late it sees things, so the numbers mean something for people too. A quick adult is about 14, a child about 26.
var Riders = (() => {
  const set = o => {
    for (const k of ['left', 'right', 'up', 'down', 'jump', 'tongue']) o[k] ? press(k) : release(k);
  };
  let seen = [];
  const sky = (lag = 14) => {
    const b = bw,
      m = b.me,
      o = {},
      snap = {
        hot: b.inbound.filter(i => i.t > 0).map(i => ({ x: i.x, y: i.y, r: i.r, left: i.time - i.t })),
        all: aims(b).map(a => ({ x: a.x, y: a.y })),
        big: b.big,
        n: b.foes.length,
      };
    seen.push(snap);
    const s = seen.length > lag ? seen.splice(0, seen.length - lag)[0] : seen[0],
      hy = m.y - 18;
    const bad = s.hot
      .filter(i => Math.abs(i.x - m.x) < i.r + 9 && Math.abs(i.y - hy) < i.r + 9)
      .sort((p, q) => p.left - q.left)[0];
    if (bad) {
      const d = m.x >= bad.x ? 1 : -1,
        room = d > 0 ? 198 - m.x : m.x - 26,
        way = room < bad.r + 12 - Math.abs(m.x - bad.x) ? -d : d;
      o[way > 0 ? 'right' : 'left'] = 1;
      set(o);
      return;
    }
    const near = s.all.sort(
      (p, q) => Math.hypot(p.x - m.x, p.y - m.y + REACH) - Math.hypot(q.x - m.x, q.y - m.y + REACH),
    )[0];
    const safeAt = (x, y) =>
      !s.hot.some(i => Math.abs(i.x - x) < i.r + 6 && Math.abs(i.y - y + 18) < i.r + 6);
    if (near) {
      const dx = near.x - m.x,
        dy = near.y + REACH - m.y;
      if (Math.abs(dx) > 7 && safeAt(m.x + Math.sign(dx) * 12, m.y)) o[dx > 0 ? 'right' : 'left'] = 1;
      if (Math.abs(dy) > 9 && safeAt(m.x, m.y + Math.sign(dy) * 12)) o[dy > 0 ? 'down' : 'up'] = 1;
    }
    if (s.big >= 1 && (s.n > 2 || b.boss) && G.t % 9 === 0) o.tongue = 1;
    set(o);
  };
  let hold = 0,
    wait = 0,
    lickT = 0,
    held = 0;
  // The ball. It brakes for a red stamper, waits for a leaf, and jumps a bit early or late, like people do.
  const ball = (lag = 14) => {
    const r = ride,
      b = r.b,
      o = { right: 1 },
      slop = lag * 0.45;
    if (lickT > 0) {
      lickT--;
      o.tongue = 1;
    }
    if (hold > 0) {
      hold--;
      o.jump = 1;
    }
    const V = feelV(),
      brake = () => {
        o.right = 0;
        if (b.vx > 0.15) o.left = 1;
        else {
          const s = segAt(b.x);
          if (s && s.belt)
            o[s.belt > 0 ? 'left' : 'right'] =
              Math.abs(b.vx + s.belt) > 0.1 && (b.vx + s.belt) * s.belt > 0 ? 1 : 0;
        }
      };
    if (r.can) {
      const c = r.can;
      o.right = 0;
      if (c.t >= 14 && c.t % 8 < 3) o.jump = 1;
      set(o);
      return;
    }
    if (r.swing || b.shot) {
      set(o);
      return;
    }
    const h = hookNear();
    if (h && !b.on && !lickT && h.x - b.x < 66 - Math.random() * slop) {
      o.tongue = 1;
      lickT = 4;
      set(o);
      return;
    }
    for (const p of r.presses) {
      const d = p.x - b.x;
      if (Math.abs(p.y - b.y) > 60 || d < -34 || d > 170) continue;
      if (Math.abs(d) < 26) continue;
      if (d < 0) continue;
      const s = segAt(b.x),
        belt = s ? s.belt : 0;
      let x = b.x,
        v = b.vx,
        t = 0,
        t0 = 0,
        t1 = 0;
      for (; t < 200 && !t1; t++) {
        v = (v + 0.058 * swift()) * 0.981;
        x += v + belt;
        if (!t0 && x > p.x - 32) t0 = t;
        if (x > p.x + 32) t1 = t;
      }
      let ok = true;
      for (let t = t0; t <= t1 + 2; t += 2) {
        const ph = (p.t + t * V) % BEAT;
        if (ph > DROP - 6 - lag * 0.3 && ph < RISE + 16) ok = false;
      }
      if (!ok && d < 34 + 46 + b.vx * lag * 0.4) {
        brake();
        set(o);
        return;
      }
    }
    for (const i of r.ici) {
      const d = i.x - b.x;
      if (i.dead || Math.abs(i.y - b.y) > 70 || d < -4 || d > 100) continue;
      if (b.vx < 2.2 && d > 16 && b.on) {
        const s = land(b.x);
        if (s !== null) {
          brake();
          if (d > 88) ((o.right = 1), (o.left = 0));
          set(o);
          return;
        }
      }
    }
    const s = segAt(b.x),
      edge = q => {
        const e = r.segs.find(k => k.a > q.a && k.a <= q.b + 2);
        return !e;
      };
    if (s && s.jelly && land(b.x) - b.y < 90) {
      const nx = r.segs.find(k => k.a > s.a + 1 && Math.abs(k.a - s.b) < 3);
      if ((edge(s) || (nx && nx.ya < s.yb - 20)) && s.b - b.x < 150) {
        o.jump = 1;
      }
      set(o);
      return;
    }
    if (!b.on && !hold && r.segs.some(k => k.jelly && k.a < b.x + 60 && k.b > b.x)) {
      set(o);
      return;
    }
    const gum = r.gums.find(g => g.x > b.x - 6 && g.x - b.x < 34 && Math.abs(g.y - b.y) < 60);
    if (gum && r.segs.some(k => k.a > gum.x && k.a - gum.x < 90 && k.ya < gum.y - 20)) {
      o.jump = 1;
      hold = 18;
      set(o);
      return;
    }
    if (wait > 0) {
      if (--wait === 0) {
        hold = 18;
        o.jump = 1;
      }
      set(o);
      return;
    }
    if (!b.on || hold) {
      set(o);
      return;
    }
    if (b.vx < 0.5 && (land(b.x + 6) ?? 1e9) < b.y - 7) {
      hold = 20;
      o.jump = 1;
      set(o);
      return;
    }
    for (const g of r.goos)
      if (g.a > b.x && g.a - b.x < 14 + Math.random() * slop + b.vx * 2 && Math.abs(g.y - b.y) < 8) {
        hold = 12;
        o.jump = 1;
        set(o);
        return;
      }
    const see = 10 + Math.max(0, b.vx) * 5;
    for (let d = 4; d < see + 40; d += 2) {
      if (
        r.gums.some(q => Math.abs(q.x - b.x - d) < 16 && Math.abs(q.y - b.y) < 20) ||
        r.cans.some(q => !q.used && Math.abs(q.x - b.x - d) < 16)
      )
        break;
      const g0 = footing(b.x + d - 2, b.y),
        g = footing(b.x + d, g0 ?? b.y);
      if (g0 !== null && (g === null || g < g0 - 7 || g > g0 + 14)) {
        const X = b.x + d,
          L = r.tops.find(p => p.lift && p.a > X && p.a - X < 90),
          hk = r.hooks.find(k => k.x > X && k.x - X < 120);
        if (
          (L && !hk) ||
          (r.tops.some(p => p.lift && b.x > p.a && b.x < p.b) && r.segs.some(k => k.a > X && k.a - X < 90))
        ) {
          const ty = L
              ? L.y0 - Math.sin(((r.clock + 44 * V) * 6.283) / L.per) * L.amp
              : r.segs.find(k => k.a > X).ya,
            me = b.y;
          if (ty < me - 46) {
            if (++held < 400) {
              if (d < 40 + b.vx * 6) brake();
              set(o);
              return;
            }
          }
        }
        held = 0;
        if (d < see)
          wait = Math.max(1, Math.round(((d - 10) / Math.max(1, b.vx)) * 0.6 + (Math.random() - 0.5) * slop));
        break;
      }
    }
    set(o);
  };
  return {
    sky,
    ball,
    set,
    reset() {
      seen = [];
      hold = wait = lickT = held = 0;
    },
  };
})();
// The riot and the road. They look at what is on the screen, late, and press what a person would.
{
  let late = [],
    tapped = 0,
    stay = 0;
  const again = Riders.reset;
  Riders.reset = () => {
    again();
    late = [];
    tapped = stay = 0;
  };
  let of = null;
  const seeLate = (lag, now) => {
      if (of !== bw) {
        of = bw;
        late = [];
      }
      late.push(now);
      return late.length > lag ? late.splice(0, late.length - lag)[0] : late[0];
    },
    tapEvery = n => (G.t - tapped >= n || G.t < tapped ? ((tapped = G.t), 1) : 0);
  Riders.street = (lag = 14) => {
    const b = bw,
      m = b.me,
      o = {},
      s = seeLate(lag, {
        foes: b.foes
          .filter(d => !d.dead && !d.fly && !(d.lie > 0))
          .map(d => ({
            d,
            x: d.x,
            z: d.z,
            k: d.k,
            wind: d.wind,
            hit: d.strike > 0 || d.charge > 0,
            dizzy: d.dizzy > 0,
          })),
        shots: b.shots.filter(q => !q.mine).map(q => ({ x: q.x, z: q.z, v: q.vx })),
      });
    const danger =
      s.shots.find(q => Math.abs(q.z - m.z) < 14 && (m.x - q.x) * q.v > 0 && Math.abs(q.x - m.x) < 60) ||
      s.foes.find(
        d =>
          ((d.wind > 0 && d.wind < 16 + lag) || d.hit) &&
          d.k !== 'card' &&
          d.k !== 'snow' &&
          Math.abs(d.z - m.z) < 16 &&
          Math.abs(d.x - m.x) < (d.k === 'bill' ? 130 : 44),
      );
    if (danger && !m.sw) {
      o[m.z > 46 ? 'up' : 'down'] = 1;
      if (danger.v && Math.abs(danger.x - m.x) < 40 && (danger.x - m.x) * m.dir > 0 && tapEvery(6)) {
        o.tongue = 1;
        delete o.up;
        delete o.down;
      }
      return Riders.set(o);
    }
    const drop = b.drops.find(
      q =>
        (q.k === 'cocoa' ? b.hearts < 5 : q.k !== 'cake' || !f.full) &&
        Math.abs(q.x - m.x) < 90 &&
        q.x > b.cam + 16,
    );
    const near = s.foes
      .filter(d => !d.d.dead)
      .sort(
        (p, q) => Math.abs(p.x - m.x) + Math.abs(p.z - m.z) - Math.abs(q.x - m.x) - Math.abs(q.z - m.z),
      )[0];
    const goal =
      drop && (!near || Math.abs(near.x - m.x) > 50)
        ? [drop.x, drop.z, 0]
        : near
          ? [near.x - (near.x > m.x ? 1 : -1) * 28, near.z, 1]
          : [m.x + 60, 46, 0];
    if (goal[2]) {
      const dx = near.x - m.x,
        dz = near.z - m.z,
        goose = near.k === 'goose' && !near.dizzy;
      if (Math.abs(dx) > (f.full ? 90 : 34)) o[dx > 0 ? 'right' : 'left'] = 1;
      else if (Math.sign(dx) !== m.dir) o[dx > 0 ? 'right' : 'left'] = 1;
      if (Math.abs(dz) > 9) o[dz > 0 ? 'down' : 'up'] = 1;
      if (Math.abs(dx) < (f.full ? 110 : 40) && Math.abs(dz) < 13 && Math.sign(dx) === m.dir) {
        if (goose && !m.h && tapEvery(20)) o.jump = 1;
        else if ((!goose || m.h > 0) && tapEvery(9)) o.tongue = 1;
      }
    } else {
      if (Math.abs(goal[0] - m.x) > 6) o[goal[0] > m.x ? 'right' : 'left'] = 1;
      if (Math.abs(goal[1] - m.z) > 6) o[goal[1] > m.z ? 'down' : 'up'] = 1;
    }
    Riders.set(o);
  };
  Riders.duel = (lag = 14) => {
    const b = bw,
      m = b.me,
      w = b.boss,
      o = {},
      s = seeLate(lag, {
        does: w.does,
        act: w.act,
        x: w.x,
        dizzy: w.dizzy > 0,
        nap: w.nap,
        guard: w.guard > 0,
        h: w.h,
        shots: b.shots.filter(q => !q.mine && !(q.wait > 0)).map(q => ({ x: q.x, v: q.vx, k: q.k })),
      }),
      dx = w.x - m.x,
      ad = Math.abs(dx);
    const inb = s.shots
      .map(q => ({ ...q, x: q.x + q.v * lag }))
      .filter(q => (m.x - q.x) * q.v > -10)
      .sort((p, q) => Math.abs(p.x - m.x) - Math.abs(q.x - m.x))[0];
    if (inb && Math.abs(inb.x - m.x) < 62 + lag) {
      const d = Math.abs(inb.x - m.x);
      if (inb.k === 'mug') {
        if (d < 46 && !m.h && tapEvery(20)) o.jump = 1;
      } else if (inb.k === 'cards') o.down = 1;
      else if (d < 52 && tapEvery(18)) o.tongue = 1;
      return Riders.set(o);
    }
    if (s.does === 'charge') {
      if (ad < 74 && !m.h && tapEvery(20)) o.jump = 1;
      return Riders.set(o);
    }
    if (((s.does === 'wind' && s.act === 'swipe') || s.does === 'strike') && ad < 84 && !s.dizzy) {
      o.down = 1;
      return Riders.set(o);
    }
    if (s.does === 'wind' && s.act !== 'swipe' && ad > 70) return Riders.set(o);
    if (ad > 50) o[dx > 0 ? 'right' : 'left'] = 1;
    else if (!s.guard && s.h < 30 && tapEvery(9)) o.tongue = 1;
    Riders.set(o);
  };
  // The road: it looks a few seconds ahead for a way through, then hops a bit late, like people do. If it finds no way, neither would a person.
  const STEP = 15,
    posAt = (q, v, t) => {
      let x = q.x + v * t;
      if (v > 0) while (x > W + 12) x -= 292;
      else while (x + q.w < -12) x += 292;
      return x;
    };
  const clear = (row, x, t0, t1, pad) => {
    const L = laneOf(row);
    if (!L || rowKind(row) !== 'road') return true;
    for (const q of L.things)
      for (let t = t0; t <= t1; t += 3) {
        const a = posAt(q, L.v, t);
        if (x > a - 4 - pad && x < a + q.w + 4 + pad) return false;
      }
    return true;
  };
  const floats = (row, x, t) => {
    const L = laneOf(row);
    return (
      rowKind(row) !== 'river' ||
      L.things.some(q => {
        const a = posAt(q, L.v, t);
        return !(q.gone > t) && !(q.thin && q.on > 45) && x > a + 4 && x < a + q.w - 4;
      })
    );
  };
  const plan = (up, pad) => {
    const m = bw.me;
    let edge = [{ row: m.row, x: m.x, t: 0, first: '', far: 0 }],
      best = null;
    const seenAt = new Set();
    for (let k = 0; k < 16; k++) {
      const next = [];
      for (const n of edge) {
        const L = laneOf(n.row),
          v = rowKind(n.row) === 'river' ? L.v : 0,
          prog = up > 0 ? n.row : -n.row;
        if (k && (!best || prog > best.prog)) best = { prog, first: n.first, k };
        if (k && n.row === (up > 0 ? FARSIDE : HOME)) return n.first;
        for (const [a, dr, dx, len] of [
          ['up', 1, 0, 1],
          ['down', -1, 0, 1],
          ['left', 0, -16, 1],
          ['right', 0, 16, 1],
          ['wait', 0, 0, 1],
          ['leap', 2 * up, 0, 1.35],
        ]) {
          const row = n.row + dr,
            T = STEP * len,
            t = n.t + T;
          if (row < 0 || row > FARSIDE) continue;
          let x = n.x + dx,
            okay;
          const land = n.t + (len > 1 ? 14 : 9);
          if (a === 'wait') {
            x = n.x + v * T;
            okay = clear(n.row, x, n.t, t, pad) && x > 8 && x < W - 8 && floats(n.row, x, t);
          } else {
            if (x < 12 || x > W - 12) continue;
            const v2 = rowKind(row) === 'river' ? laneOf(row).v : 0;
            okay =
              clear(n.row, n.x, n.t, n.t + 5, pad) && clear(row, x, n.t + 4, t, pad) && floats(row, x, land);
            x += v2 * (t - land);
            okay = okay && x > 8 && x < W - 8;
          }
          const id = row + ':' + Math.round(x / 6) + ':' + Math.round(t / 8);
          if (!okay || seenAt.has(id)) continue;
          seenAt.add(id);
          next.push({ row, x, t, first: n.first || a });
        }
      }
      if (!next.length) break;
      edge = next;
    }
    return best ? best.first : '';
  };
  let act = '',
    when = 0;
  Riders.lost = 0;
  Riders.cross = (lag = 14) => {
    const b = bw,
      m = b.me,
      o = {},
      up = b.has ? -1 : 1;
    if (m.hop || b.won || m.wait > 1) return Riders.set(o);
    if (act) {
      if (when-- > 0) return Riders.set(o);
      if (act === 'leap') {
        o[up > 0 ? 'up' : 'down'] = 1;
        o.jump = 1;
      } else if (act !== 'wait') o[act] = 1;
      act = '';
      return Riders.set(o);
    }
    act = plan(up, 5) || plan(up, 1);
    if (!act) {
      Riders.lost++;
      act = 'wait';
    }
    when = act === 'wait' ? 5 : Math.round(Math.random() * lag * 0.3);
    Riders.set(o);
  };
  Riders.riot = lag => {
    const s = sceneNow();
    Riders[s](lag);
  };
}
