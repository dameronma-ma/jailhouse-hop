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
const SKINS = [
  { a: '#e83048', b: '#fbe9ee', edge: '#5e1026', top: '#ffffff', rail: '#8fa0d8', rung: '#c9d3f4' },
  { a: '#1f9c62', b: '#f2d35a', edge: '#0c3c2c', top: '#fff3b0', rail: '#d8a03c', rung: '#ffe08a' },
  { a: '#6fb4ec', b: '#a9dcff', edge: '#23467e', top: '#ffffff', rail: '#a06a3c', rung: '#d89c60' },
  { a: '#8c4a78', b: '#a85e8c', edge: '#35173a', top: '#ffffff', rail: '#e0a840', rung: '#ffd977' },
];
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
const back = [0, 1, 2, 3].map(backdrop);
const night = [
  ['#0c1036', '#101644', '#151d54', '#1b2864', '#223474'],
  ['#170c34', '#200f42', '#2b1350', '#38195c', '#4a2168', '#5e2c70'],
  ['#170c34', '#200f42', '#2b1350', '#38195c', '#4a2168', '#5e2c70'],
].map((cols, i) => {
  const [c, x] = mk(W, H),
    r = rnd(31 + i);
  skyBands(x, cols, 0, H);
  for (let k = 0; k < 80; k++) {
    x.fillStyle = k % 5 ? '#6a70a8' : '#c8ccec';
    x.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1);
  }
  if (i === 2) return c;
  oval(x, i ? 60 : 170, 80, 22, 22, '#a4acd0');
  oval(x, i ? 57 : 167, 77, 19, 19, '#bcc2e0');
  oval(x, i ? 66 : 176, 72, 4, 3, '#a4acd0');
  oval(x, i ? 52 : 162, 86, 5, 4, '#a4acd0');
  return c;
});
