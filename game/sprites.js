// Pixel art. Each letter is a palette colour, "." is see-through. All sprites face right.
const PAL = {
  K: '#0b0a14',
  W: '#fcfcfc',
  w: '#c6cbdc',
  N: '#7c829c',
  D: '#44447a',
  G: '#44c23c',
  g: '#1b7a34',
  L: '#b6ee6a',
  R: '#e8283c',
  r: '#981030',
  Y: '#fcd840',
  y: '#d89420',
  O: '#fc8c28',
  o: '#b85010',
  P: '#fc9cb4',
  B: '#3c6cf0',
  b: '#20388c',
  H: '#189468',
  h: '#0c5040',
  T: '#b87444',
  t: '#70401f',
  C: '#f6e6c4',
  V: '#a458ec',
  v: '#5c2c98',
  M: '#5cf0d0',
  X: '#ff00ff',
};
const FROG_HEAD = `
....rRRRR
...RRRRRRR
..RRRRRRRRR
.WWRWWWWWWWWW
.WW.GWWGGGWWG
...GWWKGGWWKG
...GGWWGGGWWGG
...GGGGGGGGGGG
...GGKKKKKKKKK
...gGLLLLLLLL`;
const ART = {
  frog:
    FROG_HEAD +
    `
....DDDDDDDD
...GWWWWWWWWG
..GGDDDDDDDDGG
..G.WWWWWWWW.G
...GGG....GGG
..GGGG....GGGG`,
  frogRun1:
    FROG_HEAD +
    `
....DDDDDDDD
...GWWWWWWWWG
..GGDDDDDDDDG
..G.WWWWWWWWGG
..GGG.....GGG
.GGG.......GGG`,
  frogRun2:
    FROG_HEAD +
    `
....DDDDDDDD
....WWWWWWWW
...GGDDDDDDG
....GWWWWWWG
.....GGGGG
....GGG.GGG`,
  frogJump:
    FROG_HEAD +
    `
.G..DDDDDDDD..G
.GG.WWWWWWWW.GG
..GGDDDDDDDDGG
....WWWWWWWW
...GG......GG
..GG........GG`,
  frogClimb: `
.....RRRR
...RRRRRRRR
...RRRRRRRR..G
..WWWWWWWWWW.G
...GGGGGGGG..G
..GGGGGGGGGGGG
..GGGGGGGGGGG
..gGGGGGGGGg
.GGDDDDDDDD
.G.WWWWWWWW
.G.DDDDDDDD
.G.WWWWWWWW
...DDDDDDDD
...GGG..GGG
..GGG....GG
..........GGG`,
  tiny: `
..RRR
.RRRRR
WWWWWWW
.GWKGWK
.GGGGGG
.GKKKKK
.GWWWWG
.GDDDDG
.GG..GG`,
  tiny2: `
..RRR
.RRRRR
WWWWWWW
.GWKGWK
.GGGGGG
.GKKKKK
..WWWW
..DDDD
..GGGG`,
  jacked: `
..........RRRRR
.........RRRRRRR
.......WWRRRRRRRR
.......WWWWWWWWWWW
.........GWWGGWWG
.........GWKGGWKG
.........GGGGGGGGG
.........GKKKKKKKK
....LLGG.GGWKWKWKG.GGLL
..GLGGGGGGGGGGGGGGGGGGLG
.GLGGGGGGGgGGGGgGGGGGGGLG
.GGGGGGGLLLGGGLLLGGGGGGGG
GLGGGgGGGGGgGgGGGGGgGGGGLG
GGGGg.gGGGGGgGGGGGg.gGGGGG
GGGg...gGGGgGgGGGg...gGGGG
GGGG...gGLLGgGLLGg...GGGGG
.GGGG...gGGGgGGGg...GGGGG
..GGGG..gGLLgLLGg..GGGGG
..GGGG..DDDDDDDDD..GGGG
...GG...WWWWWWWWW...GG
........DDDDDDDDD
.......GGGGG.GGGGG
......GGGGG...GGGGG
......GGGGGG..GGGGGG`,
  pip: `
..BBB.RRR
.....K
....RRBB
...RRRBBB
...YYYYYY
...YYYKYY
...YYYYYOOO
....YYYYOO
Y..WWWWWW
YYDDDDDDDD
YYWWWWWWWW
.YDDDDDDDD
..YYYYYY`,
  snow: `
......W
....BBBB
...BBBBBB
...WWWWWW
...YYYKYY
...YYYYYOOO
...RRRRROO
Y.RRRRRRR
YYDRDDDDDD
YYWRWWWWWW
.YDDDDDDDD
..YYYYYY`,
  cook: `
....YYYY
...YYYYYY
..NNNNNNNN
.N.NWKNWKN
...YYYYYOOO
....YYYYOO
Y..WWWWWW.tT
YYDDDDDDDTTTt
YYWWWWWWWTtTT
.YDDDDDDDDTT
..YYYYYY`,
  nog: `
..RRRR
.RRRRRRR
WWRRRRRRR
WWWWWWWWWW
....CCCCCCC
....CTTCTTC
....CWKCWKOOO
....PPCCCOOOOO
.....CCCCCOOO
.....CCCCC
D..WWWWWWWW..CCC
DDDDDDDDDDDD.YYYT
WWWWWWWWWWWWOYYYTT
.DDDDDDDDDDD.YYYT
..WWWWWWWWW..YYY
....DDDDDD`,
  book: `
....TTTTTT
...TTTTTTTT
...GGGGGGGGGGG
...TTTgggggggggg
...TTTWKTWKT
...TTTTTTTOOOO
...TTTTTTOOOOOWWR
....TTTTTTOOO
.....WWWWW
D..DDDDDDDD
DDWWWWWWWWWW.GGGG
WWDDDDDDDDDDOGLLG
.DWWWWWWWWWW.GGGG
..DDDDDDDDD
....WWWWWW`,
  card: `
....VVVVVV
...VVVVVVVV
...RRRRRRRR
.VVVVVVVVVVVV
....wwwwwww
...KKKKKKKKK
....KBKwKBKOOO
....wwwwwwOOOOO
.....wwwwwwOOO
.....wwwww...W.W
D..WWWWWWWW.WWWWW
DDDDDDDDDDDDWRWKW
WWWWWWWWWWWWOWWWW
.DDDDDDDDDDD.WWW
..WWWWWWWWW
....DDDDDD`,
  bill: `
......tttttt
.....tttttttt
.....tTtttttt
.....RRRRRRRR
...tttttttttttt
.....HHHHHHHHH
.....HhhhHhhhH
.....HHWKHHWKH
.....HHHHHHHHOOOO
.....HHHHHHHOOOOOOTTTTR
.....HHHHHHHHOOYO
......HHHHHHHH
......WWWWWWWW
D...DDDDDDDDDDDD
DD.WWWWWWWWWWWWWWH
DDDDDDDDDDDDDDDDDHH
WWWWWWWWWWWWWWWWWHH
.DDDDDDDDDDDDDDDDH
..WWWWWWWWWWWWWWW
...DDDDDDDDDDDDD
.....WWWWWWWWW`,
  goose: `
......BBBBB
.....BBBBBBB
.....BBYYBBBB
.....bbbbbbbbb
.....WWWKWW
.....WWWWWOOOO
.....WWWWWOOO
......WWW
......WWW
......WWW
.....WWWW
N...BBBBBB
NN.BBBBBBBB
.NNBBBYBBBBB
..BBBBBBBBBB
..BBBBBBBBBB
...bbbbbbbb
....bbbbbb`,
  key: `
.YYY
YyyYYYYYYY
Y..Y..Y.Yy
YYYY..Y.Y
.yy`,
  present: `
..RR..RR
...RRRR
MMMMRRMMMM
MMMMRRMMMM
HHHHRRHHHH
MMMMRRMMMM
MMMMRRMMMM
MMMMRRMMMM
HHHHrrHHHH`,
  cake: `
....R...G
..CCCCCCCCC
.CCCCCCCCCCC
.TCTTCTTTCTT
TTRTTGTTRTTTG
TGTTYTTRTTGTT
tTTRTTTGTTTRt
tttttttttttt`,
  bell: `
.....y
....YYY
...YYYYY
..YYWYYYY
..YWYYYYY
..YWYYYYY
..YWYYYYY
.YYWYYYYYY
.YYYYYYYYY
yyyyyyyyyyy
....yKy
.....y`,
  coal: `
...DDD
.DDKKKDD
DKKRKKKKD
DKROKKDRD
DKKRKKROD
DKKKROKRD
.DDKKRDD
...DDD`,
  vial: `
..RWRW
..WRWR
...ww
..wXXw
.wXXXXw
.wXWXXw
.wXWXXw
.wXXXXw
.wXXXXw
..wwww`,
  heart: `
.RR.RR
RPRRRRR
RRRRRRR
.RRRRR
..RRR
...R`,
  playcard: `
WWWWWW
WRWWWW
WWRRWW
WWRRWW
WWWWRW
WWWWWW`,
  snowball: `
.WW
WWWw
WWww
.ww`,
};
const LEGS = {
  // two walking frames per duck, added under the body
  small: ['...O..O\n...OO.OO', '..O....O\n..OO...OO'],
  big: ['....OO...OO\n....OOO..OOO', '...OO.....OO\n...OOO....OOO'],
  huge: ['......OOO...OOO\n......OOOO..OOOO', '.....OOO.....OOO\n.....OOOO....OOOO'],
};
for (const k of ['pip', 'snow', 'cook']) LEGS[k] = LEGS.small;
for (const k of ['nog', 'book', 'card', 'goose']) LEGS[k] = LEGS.big;
LEGS.bill = LEGS.huge;
for (const k of ['pip', 'snow', 'cook', 'nog', 'book', 'card', 'bill', 'goose']) {
  ART[k + '1'] = ART[k] + '\n' + LEGS[k][0];
  ART[k + '2'] = ART[k] + '\n' + LEGS[k][1];
}
const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  return [c, x];
};
function paint(art, swap = {}) {
  const rows = art.replace(/^\n/, '').split('\n'),
    w = Math.max(...rows.map(r => r.length)),
    [c, x] = mk(w, rows.length);
  rows.forEach((r, j) =>
    [...r].forEach((ch, i) => {
      if (ch !== '.' && ch !== ' ') {
        x.fillStyle = swap[ch] || PAL[ch];
        x.fillRect(i, j, 1, 1);
      }
    }),
  );
  return c;
}
const flipped = c => {
  const [f, x] = mk(c.width, c.height);
  x.translate(c.width, 0);
  x.scale(-1, 1);
  x.drawImage(c, 0, 0);
  return f;
};
const SPR = {},
  SPL = {}; // facing right, facing left
for (const k in ART) {
  SPR[k] = paint(ART[k]);
  SPL[k] = flipped(SPR[k]);
}
const VIALS = { hgh: '#ff5030', tinsel: '#c8d4ff', mistle: '#ff7ac0', reta: '#5cf060', bpc: '#ffe040' };
for (const k in VIALS) SPR['vial_' + k] = paint(ART.vial, { X: VIALS[k] });

// Text
const glyphs = {};
function glyphSheet(color) {
  if (glyphs[color]) return glyphs[color];
  const [c, x] = mk(58 * 8, 8);
  x.fillStyle = color;
  for (let i = 0; i < 58; i++)
    for (let r = 0; r < 8; r++) {
      const b = parseInt(FONT.substr(i * 16 + r * 2, 2), 16);
      for (let k = 0; k < 8; k++) if (b & (128 >> k)) x.fillRect(i * 8 + k, r, 1, 1);
    }
  return (glyphs[color] = c);
}
function text(x, s, px, py, color = '#fcfcfc', align = 0, scale = 1) {
  s = String(s).toUpperCase();
  const sheet = glyphSheet(color),
    w = s.length * 8 * scale;
  px = Math.round(px - w * align);
  py = Math.round(py);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i) - 33;
    if (c >= 0 && c < 58) x.drawImage(sheet, c * 8, 0, 8, 8, px + i * 8 * scale, py, 8 * scale, 8 * scale);
  }
}
// Hard-edged ellipse, for the big drawings
function oval(x, cx, cy, rx, ry, color) {
  x.fillStyle = color;
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(1 - (j * j) / ((ry + 0.5) * (ry + 0.5))));
    x.fillRect(Math.round(cx) - w, Math.round(cy) + j, w * 2 + 1, 1);
  }
}
const EXTRA = {
  sleigh: `
..................RR
RR...............RRRR
RRR.............RRRR
.RRRR........RRRRRR
.RYRRRRRRRRRRRRRRRR
..RRYYYYYYYYYYYYRRR
..RRRRRRRRRRRRRRRR
...RRRRRRRRRRRRRR
....yy........yy.....yy
yyyyyyyyyyyyyyyyyyyyyy`,
  warden: `
.......rrrrrrrr
......RRRRRRRRRR
.....RRRRYYRRRRRR
.....rrrrrrrrrrrrr
......WWWWWWWW
......WWWWYKKYW
......WWWWYKWYOOO
......WWWWWYYWOOOOO
......WWWWWWWOOOOOOO
......WWWWNNNNNOOO
.......WWWWNNN
.......WWWWW
.......WWWWW
.......WWWWW
.......WWWWW
......WWWWWW
....YYRRRRRRYY
..YYYYRRRYRRYYYY
..YYYRRRRRRRRYYY
.RRRRRRRRYRRRRRR
NRRRRRRRRRRRRRRRR
.RRRRRRRRYRRRRRRR
.RRWRRRRRRRRRRWRR
.WWWRRRRRYRRRRWWW
..WWrRRRRRRRRrWW
....RRRRRYRRRR
....KKKKYYKKKK
....RRRRRRRRRR
.....RRRR.RRRR
......OO...OO
......OO...OO
.....OOOO.OOOO`,
};
for (const k in EXTRA) {
  SPR[k] = paint(EXTRA[k]);
  SPL[k] = flipped(SPR[k]);
}
