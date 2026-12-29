// node tools/tests/folders.js   Everything about a game stays in that game's own folder.
const fs = require('fs');
const { FILES, GAME, load, read } = require('./helpers/game');

const folderOf = name => (name.startsWith('games/') ? name.split('/')[1] : 'engine');
const code = Object.fromEntries(FILES.map(name => [name, read(name)]));
const plain = Object.fromEntries(
  FILES.map(name => [name, code[name].replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''")]),
);
const say = (what, wrong) => {
  console.log(wrong.length ? `FAIL  ${what}` : `pass  ${what}`);
  for (const line of new Set(wrong)) console.log(`        ${line}`);
};

const scripts = fs
  .readdirSync(GAME, { recursive: true })
  .map(name => name.replaceAll('\\', '/'))
  .filter(name => name.endsWith('.js'));
say(
  'the page loads every script in src/',
  scripts.filter(name => !FILES.includes(name)).map(name => `index.html does not load ${name}`),
);

const wordsIn = text => text.match(/[A-Za-z_$][\w$]*/g) || [];
const all = (text, pattern) => [...text.matchAll(pattern)].flatMap(found => wordsIn(found[1]));
const listed = (text, indent) =>
  text
    .split('\n')
    .flatMap((line, i, lines) => (i && lines[i - 1].endsWith(',') ? line.match(indent)?.[1] || [] : []));
const sharedNames = text => [
  ...all(text, /^(?:const|let|function) (\w+)/gm),
  ...all(text, /^const \[([^\]]+)\] = /gm),
  ...listed(text, /^  (\w+) = /),
];
const localNames = text =>
  new Set([
    ...all(text, /(?:const|let) (\w+)/g),
    ...all(text, /(?:const|let) [[{]([^=]+)[\]}] (?:=|of)/g),
    ...listed(text, /^ +(\w+)(?: = |[,;]$)/),
    ...all(text, /function \w*\(([^)]*)\)/g),
    ...all(text, /\(([^()]*)\) =>/g),
    ...all(text, /(\w+) =>/g),
    ...all(text, /^ +(\w+\([^()]*\)) \{$/gm),
  ]);

const home = {};
const twice = [];
for (const name of FILES)
  for (const word of sharedNames(plain[name])) {
    if (home[word]) twice.push(`${word} is in ${home[word]} and in ${name}`);
    home[word] = name;
  }
say('no two files use the same name', twice);

const reaches = [];
for (const name of FILES) {
  const here = folderOf(name);
  const local = localNames(plain[name]);
  for (const [word] of plain[name].matchAll(/(?<![\w$.])[A-Za-z_$][\w$]*(?![\w$:])/g)) {
    const there = Object.hasOwn(home, word) ? folderOf(home[word]) : here;
    const allowed = there === here || there === 'engine' || (here === 'engine' && there === 'jail');
    if (!allowed && !local.has(word)) reaches.push(`${name} uses ${word} from ${home[word]}`);
  }
}
say('no game uses anything from the folder of another, and the engine only uses the jail', reaches);

const from = {};
const shelves = () => {
  const out = [];
  for (const [shelf, things] of Object.entries({ GAMES, SCENES, STAGES, REC, DOORS, PAGES, ICONS, LESSONS }))
    for (const id in things)
      for (const part of typeof things[id] === 'object' ? Object.keys(things[id]) : ['']) {
        out.push([shelf, id, part]);
      }
  return out;
};
const box = load({
  after: (name, now) => {
    if (FILES.indexOf(name) < FILES.indexOf('engine/arcade.js')) return;
    for (const [shelf, id, part] of now.inside(shelves))
      ((from[shelf] ??= {})[id] ??= {})[part] ??= folderOf(name);
  },
});
const strays = FILES.filter(name => folderOf(name) === 'engine').flatMap(name =>
  [...plain[name].matchAll(/\b(?:GAMES|SCENES|STAGES|REC|PAGES|ICONS)(?:\.\w+|\[\d+\]) = /g)].map(
    found => `${name} has ${found[0].slice(0, -3)}`,
  ),
);
for (const shelf of ['GAMES', 'SCENES', 'STAGES', 'REC', 'PAGES', 'ICONS'])
  for (const id in from[shelf]) {
    const folders = [...new Set(Object.values(from[shelf][id]))];
    if (folders.includes('engine')) strays.push(`${shelf} ${id} comes from the engine`);
    if (folders.length > 1 && shelf !== 'STAGES')
      strays.push(`${shelf} ${id} is spread over ${folders.join(' and ')}`);
  }
const taught = (name, id) => code[name].includes(`teach('${id}')`);
for (const id in from.LESSONS) {
  const owner = Object.values(from.LESSONS[id])[0];
  const users = [...new Set(FILES.filter(name => taught(name, id)).map(folderOf))];
  if (users.length === 1 && users[0] !== owner)
    strays.push(`the lesson ${id} is in ${owner}, but only ${users[0]} teaches it`);
}
say('titles, levels, rounds, pictures and lessons are in the folder of their game', strays);

say(
  'every game brings its title, its instructions, its picture and a way to play it',
  box.inside(() => {
    const out = [];
    for (const [id, g] of Object.entries(GAMES)) {
      for (const part of ['name', 'says', 'tip', 'pic']) if (!g[part]) out.push(id + ' has no ' + part);
      const scenes = g.parts || (g.scene ? [g.scene] : []);
      if (!scenes.length && !g.make) out.push(id + ' has no parts, scene or make');
      for (const s of scenes) if (!SCENES[s] || !SCENES[s].card) out.push(id + ' needs a card for ' + s);
      if (!g.cast && REC.includes(id)) out.push(id + ' has no cast for its shelf');
    }
    for (let i = 0; i < REC.length; i++) if (!GAMES[REC[i]]) out.push('nothing is on shelf ' + i);
    for (let i = 0; i < DOORS.length; i++) if (!DOORS[i]) out.push('nothing is behind door ' + i);
    for (let i = 0; i < STAGES.length; i++)
      if (!STAGES[i] || !STAGES[i].name || !STAGES[i].bad) out.push('level ' + (i + 1) + ' is not finished');
    return out;
  }),
);

const asks = [];
for (const name of FILES)
  for (const [, id] of code[name].matchAll(/(?:[!=]==|case) '(\w+)'/g))
    for (const shelf of ['GAMES', 'SCENES']) {
      const owner = from[shelf][id] && Object.values(from[shelf][id])[0];
      const line = code[name]
        .split('\n')
        .find(text => new RegExp(`(game|at|scene|ride) [!=]== '${id}'`).test(text));
      if (owner && owner !== folderOf(name) && line) asks.push(`${name} asks for ${id}: ${line.trim()}`);
    }
const titles = box.inside(() =>
  Object.entries({ GAMES, STAGES, DOORS }).flatMap(([shelf, things]) =>
    Object.entries(things).map(([id, { name }]) => [shelf, id, name]),
  ),
);
for (const [shelf, id, title] of titles)
  for (const name of FILES) {
    const owner = from[shelf][id].name;
    if (![owner, 'jail'].includes(folderOf(name)) && owner !== 'jail' && code[name].includes(`'${title}'`))
      asks.push(`${name} says ${title}, which is the title of a game in ${owner}`);
  }
say('nobody asks for a game by its name, or writes its title for it', asks);
