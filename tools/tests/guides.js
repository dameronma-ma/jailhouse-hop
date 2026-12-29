// node tools/tests/guides.js   The pages about the game name every game and every file, and their links work.
const fs = require('fs');
const path = require('path');
const { FILES, load } = require('./helpers/game');

const ROOT = path.join(__dirname, '../..');
const SKILLS = '.claude/skills';
const MAP = `${SKILLS}/verify-game/features`;
const text = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const has = name => fs.existsSync(path.join(ROOT, name));
const say = (what, wrong) => {
  console.log(wrong.length ? `FAIL  ${what}` : `pass  ${what}`);
  for (const line of wrong) console.log(`        ${line}`);
};

const skills = fs.readdirSync(path.join(ROOT, SKILLS)).filter(name => has(`${SKILLS}/${name}/SKILL.md`));
const folders = [...new Set(FILES.filter(name => name.startsWith('games/')).map(name => name.split('/')[1]))];
const pages = fs.readdirSync(path.join(ROOT, MAP)).filter(name => name !== 'README.md');
const guides = [
  'README.md',
  'CLAUDE.md',
  '.github/CONTRIBUTING.md',
  ...skills.map(name => `${SKILLS}/${name}/SKILL.md`),
  `${MAP}/README.md`,
  ...pages.map(name => `${MAP}/${name}`),
];

const titles = {};
load({
  after: (name, box) => {
    const folder = name.startsWith('games/') ? name.split('/')[1] : 'rec-room';
    const now = box.inside(() =>
      typeof DOORS === 'undefined'
        ? []
        : [...Object.values(GAMES), ...STAGES, ...DOORS].map(thing => thing && thing.name).filter(Boolean),
    );
    for (const title of now) titles[title] ??= folder;
  },
});
say('every game folder has a page on the map, and every title is on the page of its folder', [
  ...folders.filter(name => !pages.includes(`${name}.md`)).map(name => `${MAP}/${name}.md is missing`),
  ...Object.entries(titles)
    .filter(([, folder]) => has(`${MAP}/${folder}.md`))
    .filter(([title, folder]) => !text(`${MAP}/${folder}.md`).toUpperCase().includes(title))
    .map(([title, folder]) => `${folder}.md does not say ${title}`),
  ...pages
    .filter(name => !text(`${MAP}/README.md`).includes(`(${name})`))
    .map(name => `The map does not list ${name}`),
]);

const PARTS = ['Sub-features', 'How to get to it', 'Driving it', 'Gotchas'];
say(
  'every page on the map has the same four parts',
  pages.filter(name => {
    const parts = [...text(`${MAP}/${name}`).matchAll(/^## (.+)$/gm)].map(found => found[1]);
    return parts.join() !== PARTS.join();
  }),
);

const works = text(`${SKILLS}/how-it-works/SKILL.md`);
const listed = [...works.matchAll(/^\| `((?:engine|games)\/[\w./-]+)`/gm)].map(found => found[1]);
const proof = text(`${SKILLS}/verify-game/SKILL.md`);
const checks = fs.readdirSync(__dirname).filter(name => name.endsWith('.js') && name !== 'run.js');
const jobs = text('tools/tests/run.js');
say(
  'every file of the game and every check is explained, and every check is run',
  [
    listed.join() === FILES.join()
      ? ''
      : 'The table in how-it-works is not the list in index.html, in its order',
    ...checks
      .filter(name => !proof.includes(`| \`${name}\``))
      .map(name => `verify-game does not explain ${name}`),
    ...checks.filter(name => !jobs.includes(`'${name}'`)).map(name => `run.js does not run ${name}`),
  ].filter(Boolean),
);

say(
  'every skill says what it is for, and is in CLAUDE.md',
  skills.flatMap(name => {
    const page = text(`${SKILLS}/${name}/SKILL.md`);
    return [
      page.startsWith(`---\nname: ${name}\ndescription: `)
        ? ''
        : `${name} has no name and description at the top`,
      text('CLAUDE.md').includes(`${SKILLS}/${name}/SKILL.md`) ? '' : `CLAUDE.md does not list ${name}`,
    ].filter(Boolean);
  }),
);

say(
  'every link and picture in the guides is there',
  guides.flatMap(guide =>
    [...text(guide).matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"|^@(\S+)$/gm)]
      .map(found => (found[1] || found[2] || found[3]).split('#')[0])
      .filter(link => link && !/^https?:/.test(link))
      .filter(link => !fs.existsSync(path.resolve(ROOT, path.dirname(guide), link)))
      .map(link => `${guide} points at ${link}`),
  ),
);
