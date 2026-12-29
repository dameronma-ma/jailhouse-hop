// The five landscapes of the ball run. Each looks different and rolls differently (see course.js). The look
// is three pictures that slide at different speeds (sky, far, near) and a way to paint one column of ground.
const LANDSONG = ['jingle', 'rest', 'wish', 'deck', 'bells'],
  TILE = 448;
const landPics = [];
const wide = (h = H) => mk(TILE, h);
function lolly(x, px, y, r, a, b) {
  x.fillStyle = '#fcfcfc';
  x.fillRect(px - 2, y, 5, 200);
  x.fillStyle = '#e0b4d0';
  x.fillRect(px + 1, y, 2, 200);
  oval(x, px, y, r + 1, r + 1, '#5a1848');
  oval(x, px, y, r, r, a);
  for (let k = 0; k < r * 5; k++) {
    const t = k / (r * 5),
      an = t * 13,
      q = t * (r - 2);
    x.fillStyle = b;
    x.fillRect(Math.round(px + Math.cos(an) * q) - 1, Math.round(y + Math.sin(an) * q) - 1, 4, 4);
  }
  x.fillStyle = '#fff';
  x.fillRect(px - r / 2 - 1, y - r / 2 - 2, 4, 3);
}
function crystal(x, px, y, h, w, a, b, c, up = 1) {
  for (let j = 0; j < h; j++) {
    const k = j / h,
      q = Math.max(1, Math.round(w * (k < 0.25 ? k * 4 : 1))),
      yy = up > 0 ? y - h + j : y + h - j;
    x.fillStyle = a;
    x.fillRect(px - q, yy, q * 2, 1);
    x.fillStyle = b;
    x.fillRect(px - q, yy, q, 1);
    x.fillStyle = c;
    x.fillRect(px - q, yy, 1, 1);
  }
}
function gear(x, cx0, cy, r, c, d) {
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    for (let q = -3; q < 4; q++) {
      x.fillStyle = c;
      x.fillRect(
        Math.round(cx0 + Math.cos(a) * (r + 3) + Math.cos(a + 1.57) * q) - 2,
        Math.round(cy + Math.sin(a) * (r + 3) + Math.sin(a + 1.57) * q) - 2,
        5,
        5,
      );
    }
  }
  oval(x, cx0, cy, r, r, c);
  oval(x, cx0, cy, Math.round(r * 0.62), Math.round(r * 0.62), d);
  oval(x, cx0, cy, Math.round(r * 0.3), Math.round(r * 0.3), c);
}
const LOOK = [
  null,
  {
    // the ice cave
    sky(x) {
      skyBands(x, ['#041c34', '#06294a', '#083a60', '#0c4c74', '#125e84'], 0, H);
      const r = rnd(4);
      for (let k = 0; k < 50; k++) {
        x.fillStyle = k % 3 ? '#1c6c94' : '#7ce0f4';
        x.fillRect(Math.floor(r() * W), 24 + Math.floor(r() * 220), k % 7 ? 1 : 2, 1);
      }
    },
    far(x) {
      const r = rnd(8);
      for (let k = 0; k < 24; k++) {
        const px = Math.round(k * 18.7),
          h = 40 + r() * 90;
        for (let j = 0; j < h; j++) {
          const w = Math.round(9 * (1 - j / h));
          x.fillStyle = '#0a4468';
          x.fillRect(px + 9 - w, 24 + j, w * 2 + 1, 1);
          x.fillStyle = '#0e5880';
          x.fillRect(px + 9 - w, 24 + j, Math.max(1, w >> 1), 1);
        }
      }
      for (let k = 0; k < 9; k++)
        crystal(x, 24 + k * 50, 288, 70 + r() * 70, 8 + r() * 6, '#0e5880', '#1a7098', '#3c9cc0');
    },
    near(x) {
      const r = rnd(21);
      for (let k = 0; k < 11; k++) {
        const px = 20 + k * 41,
          h = 26 + r() * 54;
        for (let j = 0; j < h; j++) {
          const w = Math.round(8 * (1 - j / h));
          x.fillStyle = '#2c88b0';
          x.fillRect(px - w, 24 + j, w * 2 + 1, 1);
          x.fillStyle = '#a4ecfc';
          x.fillRect(px - w, 24 + j, 1 + (w >> 2), 1);
        }
      }
      for (const [px, c] of [
        [52, ['#7c4cd0', '#a884f4', '#e4d4fc']],
        [190, ['#1c94b8', '#58d4ec', '#d4fcfc']],
        [300, ['#c03c94', '#f078c4', '#fcd4ec']],
        [404, ['#1c94b8', '#58d4ec', '#d4fcfc']],
      ])
        for (const [dx, h, w] of [
          [-13, 34, 6],
          [13, 42, 6],
          [0, 62, 8],
        ])
          crystal(x, px + dx, 288, h + 34, w, ...c);
    },
    top: '#f4fcfc',
    crust: ['#a4ecfc', '#84dcf4'],
    body: '#2880b4',
    dot: '#64c0e0',
    deep: '#1c6090',
    ledge: ['#1c6090', '#84dcf4', '#f4fcfc'],
  },
  {
    // candy land
    sky(x) {
      skyBands(x, ['#5c2c84', '#8c3c94', '#c0549c', '#e87ca4', '#fca8b0'], 0, H);
      const r = rnd(14);
      for (let k = 0; k < 34; k++) {
        x.fillStyle = '#fcd4ec';
        x.fillRect(Math.floor(r() * W), 24 + Math.floor(r() * 90), 1, 1);
      }
      for (const [a, b] of [
        [40, 70],
        [150, 54],
        [196, 104],
      ])
        for (const [i, j, q] of [
          [-14, 3, 9],
          [0, -3, 13],
          [14, 3, 9],
        ])
          oval(x, a + i, b + j, q, Math.round(q * 0.7), '#fcc4dc');
    },
    far(x) {
      const c = [
        ['#e464a4', '#f088bc'],
        ['#7ccca4', '#9ce4bc'],
        ['#e8a850', '#f8c474'],
        ['#a478d4', '#c09cec'],
      ];
      for (let k = 0; k < 8; k++) {
        const [a, b] = c[k % 4],
          px = 28 + k * 56,
          q = 34 + ((k * 13) % 14);
        oval(x, px, 262, q, q + 26, a);
        oval(x, px - q / 3, 262 - q * 0.7, q >> 2, q >> 1, b);
        for (let i = 0; i < 16; i++) {
          x.fillStyle = '#fff';
          x.fillRect(px - q + 6 + ((i * 29) % (q * 2 - 12)), 222 + ((i * 17) % 60), 1, 1);
        }
      }
    },
    near(x) {
      lolly(x, 46, 128, 22, '#fc5c8c', '#fcfcfc');
      lolly(x, 176, 156, 16, '#58c8f4', '#fcfcfc');
      lolly(x, 256, 112, 25, '#fcb838', '#e8483c');
      lolly(x, 398, 148, 18, '#84d85c', '#fcfcfc');
      for (const [px, y] of [
        [112, 170],
        [330, 150],
      ])
        for (let k = 0; k < 130; k++) {
          x.fillStyle = (k >> 3) % 2 ? '#e8283c' : '#fcfcfc';
          x.fillRect(px, y + k, 7, 1);
          if (k < 28) {
            const a = (Math.PI * k) / 28;
            x.fillRect(Math.round(px + 12 - Math.cos(a) * 12), Math.round(y - Math.sin(a) * 13), 7, 7);
          }
        }
    },
    top: '#fcd4ec',
    crust: ['#fc7cb4', '#f468a4'],
    body: '#7c4428',
    dot: '#a4643c',
    deep: '#64341c',
    ledge: ['#7c4428', '#fc7cb4', '#fcfcfc'],
    drip: 1,
  },
  {
    // the toy factory
    sky(x) {
      x.fillStyle = '#33203c';
      x.fillRect(0, 0, W, H);
      x.fillStyle = '#2a1a34';
      for (let y = 24; y < H; y += 8) {
        x.fillRect(0, y, W, 1);
        for (let k = ((y / 8) % 2) * 9; k < W; k += 18) x.fillRect(k, y, 1, 8);
      }
      for (const px of [24, 134]) {
        x.fillStyle = '#5c4468';
        x.fillRect(px - 3, 47, 70, 66);
        x.fillStyle = '#101638';
        x.fillRect(px, 50, 64, 60);
        const r = rnd(px);
        x.fillStyle = '#c8d4f0';
        for (let q = 0; q < 26; q++) x.fillRect(px + Math.floor(r() * 62), 50 + Math.floor(r() * 58), 2, 2);
        x.fillStyle = '#5c4468';
        x.fillRect(px + 30, 50, 4, 60);
        x.fillRect(px, 78, 64, 4);
      }
    },
    far(x) {
      gear(x, 60, 190, 30, '#6c4c64', '#3c2844');
      gear(x, 112, 216, 20, '#7c5868', '#3c2844');
      gear(x, 270, 176, 36, '#6c4c64', '#3c2844');
      gear(x, 334, 214, 24, '#7c5868', '#3c2844');
      for (const y of [36, 132]) {
        x.fillStyle = '#8c5c4c';
        x.fillRect(0, y, TILE, 8);
        x.fillStyle = '#b07c5c';
        x.fillRect(0, y + 1, TILE, 2);
        x.fillStyle = '#6c4438';
        for (let k = 20; k < TILE; k += 74) x.fillRect(k, y - 2, 8, 12);
      }
    },
    near(x) {
      const cube = (px, y, c, d, s) => {
        x.fillStyle = '#1c1024';
        x.fillRect(px - 1, y - 1, 34, 34);
        x.fillStyle = c;
        x.fillRect(px, y, 32, 32);
        x.fillStyle = d;
        x.fillRect(px + 3, y + 3, 26, 26);
        text(x, s, px + 17, y + 9, '#fcfcfc', 0.5, 2);
      };
      cube(20, 238, '#c83c4c', '#8c2438', 'H');
      cube(54, 238, '#3c84c8', '#28548c', 'O');
      cube(37, 205, '#48a454', '#2c6c38', 'P');
      cube(250, 232, '#d89c34', '#98681c', 'J');
      for (const px of [158, 360]) {
        x.fillStyle = '#1c1024';
        x.fillRect(px - 1, 160, 38, 128);
        x.fillStyle = '#c03048';
        x.fillRect(px + 2, 206, 32, 40);
        x.fillStyle = '#20388c';
        x.fillRect(px + 4, 246, 28, 42);
        x.fillStyle = '#f4c4a0';
        x.fillRect(px + 6, 184, 24, 22);
        x.fillStyle = '#28283c';
        x.fillRect(px + 4, 162, 28, 20);
        x.fillStyle = '#fcd840';
        x.fillRect(px + 4, 180, 28, 3);
        x.fillRect(px + 16, 210, 4, 32);
        x.fillStyle = '#0b0a14';
        x.fillRect(px + 11, 190, 3, 4);
        x.fillRect(px + 22, 190, 3, 4);
        x.fillStyle = '#fcfcfc';
        x.fillRect(px + 10, 198, 16, 5);
        x.fillStyle = '#0b0a14';
        for (let k = 13; k < 26; k += 4) x.fillRect(px + k, 198, 1, 5);
      }
    },
    top: '#fcd840',
    crust: ['#4c5068', '#3c4058'],
    body: '#5c4468',
    dot: '#7c6088',
    deep: '#48345c',
    ledge: ['#48345c', '#c83c4c', '#fcfcfc'],
    belt: 1,
  },
  {
    // the giant tree
    sky(x) {
      skyBands(x, ['#04201c', '#062c24', '#08382c', '#0a4434', '#0c503c'], 0, H);
      const r = rnd(44);
      for (let k = 0; k < 420; k++) {
        x.fillStyle = ['#0e5c40', '#0a4030', '#126c48'][k % 3];
        const a = Math.floor(r() * W),
          b = 24 + Math.floor(r() * 262);
        x.fillRect(a, b, 5, 1);
        x.fillRect(a + 2, b - 2, 1, 5);
      }
    },
    far(x) {
      x.fillStyle = '#4c2c20';
      x.fillRect(150, 0, 62, H);
      x.fillStyle = '#5c3828';
      x.fillRect(156, 0, 20, H);
      x.fillStyle = '#3c2018';
      const r = rnd(9);
      for (let k = 0; k < 60; k++)
        x.fillRect(152 + Math.floor(r() * 56), Math.floor(r() * H), 2, 8 + Math.floor(r() * 12));
      for (const [a, b, w] of [
        [0, 96, 170],
        [200, 150, 200],
        [60, 214, 210],
        [280, 70, 168],
      ]) {
        for (let k = 0; k < w; k++) {
          const d = Math.sin((k / w) * Math.PI) * 9;
          x.fillStyle = '#106040';
          x.fillRect(a + k, Math.round(b - d), 1, 9 + ((k * 7) % 9));
          x.fillStyle = '#187c50';
          x.fillRect(a + k, Math.round(b - d), 1, 3 + ((k * 5) % 4));
        }
      }
    },
    near(x) {
      for (const [px, y, r, c, d] of [
        [54, 128, 20, '#c82840', '#f07080'],
        [168, 92, 15, '#d8a028', '#f8dc78'],
        [262, 146, 23, '#2c58c0', '#7ca4f0'],
        [380, 104, 18, '#8c3cb0', '#c890e4'],
      ]) {
        x.fillStyle = '#d8b048';
        x.fillRect(px, 24, 1, y - r - 24);
        x.fillRect(px - 3, y - r - 5, 7, 6);
        oval(x, px, y, r + 1, r + 1, '#04140c');
        oval(x, px, y, r, r, c);
        oval(x, px - r / 3, y - r / 3, r >> 2, r >> 2, d);
        x.fillStyle = d;
        for (let k = -r + 4; k < r - 3; k++)
          x.fillRect(px + k, y + 3 + Math.round(Math.sin(k * 0.7) * 2), 1, 2);
      }
      for (let k = 0; k < TILE; k++) {
        x.fillStyle = '#083020';
        x.fillRect(k, 56 + Math.round(Math.abs(Math.sin((k / 56) * Math.PI)) * 20), 1, 1);
      }
      for (let k = 14; k < TILE; k += 28) {
        const y = 58 + Math.round(Math.abs(Math.sin((k / 56) * Math.PI)) * 20);
        x.fillStyle = BULB[((k / 28) | 0) % 5];
        x.fillRect(k - 2, y, 5, 6);
        x.fillStyle = '#fff';
        x.fillRect(k - 1, y + 1, 1, 2);
      }
    },
    top: '#fcfcfc',
    crust: ['#24a05c', '#1c8a4c'],
    body: '#7c4c30',
    dot: '#986444',
    deep: '#64381f',
    ledge: ['#64381f', '#24a05c', '#fcfcfc'],
    needles: 1,
  },
];
function landPic(l) {
  if (landPics[l]) return landPics[l];
  const L = LOOK[l],
    [a, x] = mk(W, H),
    [b, y] = wide(),
    [c, z] = wide();
  L.sky(x);
  L.far(y);
  L.near(z);
  return (landPics[l] = [a, b, c]);
}
function slidePic(c, at, dy = 0) {
  const o = ((Math.round(at) % TILE) + TILE) % TILE;
  cx.drawImage(c, -o, dy);
  if (o > TILE - W) cx.drawImage(c, TILE - o, dy);
}
function landBack(l, cam) {
  const [a, b, c] = landPic(l);
  cx.drawImage(a, 0, 0);
  slidePic(b, cam * 0.22);
  slidePic(c, cam * 0.45);
  cx.fillStyle = 'rgba(6,8,30,.22)';
  cx.fillRect(0, 24, W, H);
}
// One column of ground: wx is where it is along the course, seg the piece it belongs to. Jelly wobbles where
// he hit it, and the arrows on a belt go the way it pulls.
function groundCol(l, x, wx, y, seg) {
  const L = LOOK[l];
  if (seg.hit > 0 && !calm) {
    const d = Math.abs(wx - seg.at);
    if (d < 46) y += Math.round(Math.cos(d * 0.09) * Math.sin(seg.hit * 0.8) * seg.hit * 0.35);
  }
  cx.fillStyle = L.body;
  cx.fillRect(x, y, 1, H - y);
  cx.fillStyle = L.deep;
  cx.fillRect(x, y + 34 + ((wx * 7) % 5), 1, H);
  if (wx % 23 < 3) {
    cx.fillStyle = L.dot;
    cx.fillRect(x, y + 18 + (wx % 31), 1, 2);
  }
  if (seg.jelly) {
    const e = wx - seg.a < 2 || seg.b - wx < 2;
    cx.fillStyle = '#1c7c4c';
    cx.fillRect(x, y, 1, 22);
    cx.fillStyle = e ? '#34b46c' : '#54e868';
    cx.fillRect(x, y, 1, 20);
    cx.fillStyle = '#a4fcb0';
    cx.fillRect(x, y, 1, 3);
    if (wx % 26 < 5) cx.fillRect(x, y + 6 + (wx % 26), 1, 2);
    if (wx % 41 < 4) {
      cx.fillStyle = '#34b46c';
      cx.fillRect(x, y + 11, 1, 3);
    }
    return;
  }
  if (L.belt) {
    if (!seg.belt) {
      cx.fillStyle = '#4c5068';
      cx.fillRect(x, y, 1, 11);
      cx.fillStyle = '#c6cbdc';
      cx.fillRect(x, y, 1, 3);
      if (wx % 24 < 2) {
        cx.fillStyle = '#1c1024';
        cx.fillRect(x, y + 5, 1, 2);
      }
      cx.fillStyle = '#1c1024';
      cx.fillRect(x, y + 11, 1, 2);
      return;
    }
    const k = Math.floor(wx - ride.clock * seg.belt * 1.4),
      m = ((k % 28) + 28) % 28,
      d = seg.belt > 0 ? m : 27 - m,
      end = wx - seg.a < 3 || seg.b - wx < 3;
    cx.fillStyle = end ? '#8c94b4' : '#2c2c40';
    cx.fillRect(x, y, 1, 14);
    cx.fillStyle = m % 7 < 3 ? '#8c94b4' : '#6c7494';
    cx.fillRect(x, y, 1, 2);
    if (!end && d < 12) {
      const h = d < 5 ? 1 : Math.max(0, 5 - (d - 5) * 0.8);
      cx.fillStyle = '#fcd840';
      cx.fillRect(x, y + 8 - Math.round(h), 1, Math.round(h) * 2 + 1);
    }
    cx.fillStyle = '#1c1024';
    cx.fillRect(x, y + 14, 1, 2);
    return;
  }
  cx.fillStyle = L.crust[wx % 9 < 5 ? 0 : 1];
  cx.fillRect(
    x,
    y,
    1,
    L.drip ? 9 + Math.round(Math.abs(Math.sin(wx * 0.19)) * 8) : L.needles ? 8 + ((wx * 5) % 6) : 12,
  );
  cx.fillStyle = L.top;
  cx.fillRect(x, y, 1, L.needles ? 2 + (wx % 11 < 4 ? 1 : 0) : 3 + (wx % 7 < 3 ? 1 : 0));
  if (L.drip && wx % 13 < 2) {
    cx.fillStyle = BULB[((wx / 13) | 0) % 5];
    cx.fillRect(x, y + 5 + (wx % 3), 1, 2);
  }
}

// ---------- little pictures of the landscapes ----------
// Drawn once at twice the size, 328 by 84, then shrunk. The middle is what a small one shows.
const spotArt = [],
  SPOTW = 164,
  SPOTH = 42;
function spotScene(l) {
  const [c, x] = mk(SPOTW * 2, SPOTH * 2),
    g = 70,
    back = (ox, oy) => {
      const [a, b, d] = landPic(l);
      for (const q of [0, W]) x.drawImage(a, q, -oy);
      x.drawImage(b, -ox, -oy);
      x.drawImage(d, -ox, -oy);
    },
    floor = (a, b, y = g) => {
      const L = LOOK[l];
      x.fillStyle = L.body;
      x.fillRect(a, y, b - a, 90);
      x.fillStyle = L.crust[0];
      x.fillRect(a, y, b - a, 9);
      x.fillStyle = L.crust[1];
      for (let k = a; k < b; k += 12) x.fillRect(k, y + 6, 6, 6);
      x.fillStyle = L.top;
      x.fillRect(a, y, b - a, 4);
    };
  if (l === 0) {
    // the hill, the snowball, the moon
    x.drawImage(night[0], 0, -40);
    x.drawImage(night[0], W, -40);
    oval(x, 236, 22, 15, 15, '#c6cbdc');
    oval(x, 232, 19, 12, 12, '#f4f0e0');
    for (const [a, b] of [
      [30, 50],
      [84, 40],
      [288, 46],
      [206, 36],
    ])
      pine(x, a, 78, b, '#0f3040', '#1b5a54', true);
    for (let k = 0; k < SPOTW * 2; k++) {
      const y = Math.round(38 + 34 / (1 + Math.exp(-(k - 150) / 34)));
      x.fillStyle = '#4c78b8';
      x.fillRect(k, y, 1, 90);
      x.fillStyle = '#8cc4f0';
      x.fillRect(k, y, 1, 10);
      x.fillStyle = '#fcfcfc';
      x.fillRect(k, y, 1, 5);
    }
    oval(x, 106, 26, 20, 20, '#8cb8e4');
    oval(x, 107, 24, 17, 17, '#fcfcfc');
    oval(x, 100, 18, 4, 3, '#d8e8fc');
    oval(x, 113, 30, 5, 3, '#d8e8fc');
    return c;
  }
  if (l === 1) {
    back(30, 24);
    floor(0, 136);
    floor(176, 400);
    for (const [a, h, w, q] of [
      [100, 36, 8, 0],
      [116, 24, 6, 1],
      [222, 44, 9, 1],
      [240, 28, 7, 0],
      [204, 22, 5, 0],
    ])
      crystal(x, a, g, h, w, ...(q ? ['#1c94b8', '#58d4ec', '#d4fcfc'] : ['#7c4cd0', '#a884f4', '#e4d4fc']));
    for (const [a, h] of [
      [146, 40],
      [164, 28],
      [84, 24],
      [192, 20],
      [258, 34],
    ])
      for (let j = 0; j < h; j++) {
        const w = Math.round(7 * (1 - j / h));
        x.fillStyle = '#58c4e4';
        x.fillRect(a - w, j, w * 2 + 1, 1);
        x.fillStyle = '#e4fcfc';
        x.fillRect(a - w, j, 2, 1);
      }
    return c;
  }
  if (l === 2) {
    back(150, 66);
    lolly(x, 92, 32, 19, '#fc5c8c', '#fcfcfc');
    lolly(x, 236, 28, 20, '#84d85c', '#fcfcfc');
    floor(0, 400);
    x.fillStyle = '#1c7c4c';
    x.fillRect(136, g - 2, 74, 90);
    x.fillStyle = '#54e868';
    x.fillRect(138, g - 2, 70, 20);
    x.fillStyle = '#a4fcb0';
    x.fillRect(138, g - 2, 70, 5);
    oval(x, 186, g - 12, 15, 13, '#8c1c30');
    oval(x, 186, g - 12, 13, 11, '#fc4c5c');
    x.fillStyle = '#fcb4bc';
    x.fillRect(178, g - 20, 5, 4);
    return c;
  }
  if (l === 3) {
    back(210, 128);
    x.fillStyle = '#4c5068';
    x.fillRect(0, g, 400, 14);
    x.fillStyle = '#c6cbdc';
    x.fillRect(0, g, 400, 4);
    for (let k = 78; k < 300; k += 26) {
      x.fillStyle = '#fcd840';
      for (let j = 0; j < 7; j++) x.fillRect(k + j, g + 4 + j * 0.5, 2, 10 - j);
    }
    x.fillStyle = '#1c1024';
    x.fillRect(196, 0, 16, 28);
    x.fillStyle = '#c6cbdc';
    x.fillRect(199, 0, 10, 28);
    x.fillStyle = '#1c1024';
    x.fillRect(172, 24, 64, 24);
    x.fillStyle = '#c03048';
    x.fillRect(174, 26, 60, 20);
    for (let k = 0; k < 6; k++) {
      x.fillStyle = k % 2 ? '#1c1024' : '#fcd840';
      x.fillRect(174 + k * 10, 40, 10, 6);
    }
    return c;
  }
  back(26, 70);
  floor(0, 112, 58);
  floor(238, 400, 58);
  x.fillStyle = '#c6cbdc';
  x.fillRect(178, 0, 2, 12);
  for (let j = 0; j < 26; j++) {
    x.fillStyle = (j >> 2) % 2 ? '#e8283c' : '#fcfcfc';
    x.fillRect(176, 8 + j, 6, 1);
  }
  for (let k = 0; k < 16; k++) {
    const a = (Math.PI * k) / 15;
    x.fillStyle = (k >> 2) % 2 ? '#e8283c' : '#fcfcfc';
    x.fillRect(Math.round(170 + Math.cos(a) * 9), Math.round(34 + Math.sin(a) * 8), 6, 5);
  }
  return c;
}
function spotOf(l) {
  if (!spotArt[l]) {
    const [c, x] = mk(SPOTW, SPOTH);
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(spotScene(l), 0, 0, SPOTW, SPOTH);
    spotArt[l] = c;
  }
  return spotArt[l];
}
// The picture for a choice. The one for all five is five strips, and the one for Random keeps changing. plain
// leaves out the question mark where there is no room for it.
function spotPic(l, x, y, w, h, plain) {
  const sx = (SPOTW - w) >> 1,
    sy = SPOTH - h;
  if (l === TOUR) {
    for (let k = 0; k < 5; k++) {
      const a = Math.round((w * k) / 5),
        b = Math.round((w * (k + 1)) / 5);
      cx.drawImage(
        spotOf(TOURS[k]),
        clamp(((SPOTW - (b - a)) >> 1) + [-14, 4, -34, 24, 0][k], 0, SPOTW - (b - a)),
        sy,
        b - a,
        h,
        x + a,
        y,
        b - a,
        h,
      );
      if (k) {
        cx.fillStyle = '#0b0a14';
        cx.fillRect(x + a, y, 1, h);
      }
    }
    return;
  }
  cx.drawImage(spotOf(l === RANDOM ? (calm ? 2 : TOURS[(G.t >> 5) % 5]) : l), sx, sy, w, h, x, y, w, h);
  if (l !== RANDOM) return;
  cx.fillStyle = 'rgba(11,10,20,.45)';
  cx.fillRect(x, y, w, h);
  const z = plain ? 1 : 3;
  for (const [a, b] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    T8('?', x + w / 2 + a * z * 0.7, y + h / 2 - z * 4 + b * z * 0.7, '#0b0a14', 0.5, z);
  T8('?', x + w / 2, y + h / 2 - z * 4, '#fcd840', 0.5, z);
}
