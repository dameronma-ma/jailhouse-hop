// node test/ledges.js   A guard on the next platform must always leave a safe moment to jump over.
// No ledge may have a duck that shakes on the spot, blocks the landing for good, or stands still.
// Waits at every ledge on every level with one enemy on the other side, and measures how often it turns and how long the landing spot is ever clear.
const { load } = require('./_game');
const box = load();
box.inside(() => {
  globalThis.look = k => {
    const out = [];
    STAGES.forEach((S, s) => {
      if (!S.segs) return;
      for (const a of S.segs)
        for (const b of S.segs) {
          if (a[0] !== b[0] || a === b) continue;
          const right = b[1] > a[2],
            gap = right ? b[1] - a[2] : a[1] - b[2],
            mover = (S.movers || []).some(m => m[0] === a[0]);
          if (
            gap <= 0 ||
            gap > 70 ||
            b[2] - b[1] < (k === 'bill' ? 150 : 60) ||
            S.segs.some(
              c =>
                c !== a &&
                c !== b &&
                c[0] === a[0] &&
                (right ? c[1] > a[2] && c[2] < b[1] : c[1] > b[2] && c[2] < a[1]),
            )
          )
            continue;
          newGame(false);
          G.stage = s;
          startStage();
          go('play');
          ducks = [];
          gifts = [];
          vials = [];
          if (typeof plugs !== 'undefined') plugs = [];
          spots = [];
          warden = null;
          G.spawnT = G.vialT = G.cakeT = 1e9;
          movers = [];
          const y = FY[a[0]],
            d = addDuck(k, a[0]);
          d.y = y;
          d.x = (b[1] + b[2]) / 2;
          d.cool = 1e9;
          let turns = 0,
            dir = d.dir,
            clear = 0,
            best = 0,
            open = 0,
            still = 0,
            frozen = 0,
            px = d.x;
          const edge = right ? b[1] + 11 : b[2] - 11;
          for (let i = 0; i < 1500; i++) {
            f.x = right ? a[2] - 4 : a[1] + 4;
            f.y = y;
            f.ground = true;
            f.vx = f.vy = 0;
            f.inv = 0;
            f.fresh = false;
            f.stun = 0;
            G.time = G.total;
            d.cool = Math.max(d.cool, 1e6);
            step();
            shots = [];
            if (G.state !== 'play') break;
            if (i < 200) continue;
            still = d.x === px ? still + 1 : 0;
            px = d.x;
            frozen = Math.max(frozen, still);
            if (d.dir !== dir) {
              turns++;
              dir = d.dir;
            }
            if (Math.abs(d.x - edge) > 26 || d.daze > 40) {
              clear++;
              open++;
              best = Math.max(best, clear);
            } else clear = 0;
          }
          out.push({
            where: S.name + ' floor ' + a[0] + (right ? ' going right' : ' going left'),
            wide: b[2] - b[1],
            turns: +(turns / 21.7).toFixed(1),
            best: +(best / 60).toFixed(1),
            frozen: +(frozen / 60).toFixed(1),
            open: Math.round(open / 13),
          });
        }
    });
    return out;
  };
});
let fail = 0;
for (const k of ['goose', 'bill', 'nog', 'card']) {
  const rs = box.look(k),
    bad = !rs.length
      ? (console.log(`pass  ${k} never stands on a ledge like that`), [])
      : rs.filter(r => r.turns > 1.2 || r.best < 0.9 || r.frozen > 0.8);
  if (bad.length) fail = 1;
  if (rs.length)
    console.log(
      `${bad.length ? 'FAIL ' : 'pass '} ${k}: ${rs.length} ledges, ${bad.length} unfair. Most turns a second ${Math.max(...rs.map(r => r.turns))}, shortest best opening ${Math.min(...rs.map(r => r.best))}s`,
    );
  for (const r of bad) console.log('        ', JSON.stringify(r));
}
process.exit(fail);
