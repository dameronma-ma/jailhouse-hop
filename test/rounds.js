// node test/rounds.js [games] [last round] [tries]   A robot plays the floor games and rides of the Rec Room
//   round after round, to see that every round can be won.
const { load } = require('./_game');
const [games = 'hunt,food,dark,guard,snow,coal', upto = 8, tries = 4] = process.argv.slice(2);
const box = load({
  helpers: ['_bot.js', '_pilots.js', '_riders.js'],
  window: { WHICH: games.split(','), UPTO: +upto, TRIES: +tries },
});
box.inside(() => {
  for (const k in LESSONS) learned[k] = 1;
  Snd.sfx = Snd.play = () => {};
  for (const id of WHICH)
    for (let r = 1; r <= UPTO; r++) {
      let won = 0,
        sec = 0,
        lost = 0;
      const why = {},
        stuck = [];
      for (let k = 0; k < TRIES; k++) {
        G.tough = 1;
        newRun(id);
        G.round = r;
        startStage();
        go('play');
        G.ready = 0;
        G.lives = 60;
        let n = 0,
          was = '',
          deaths = 0,
          hold = 0;
        for (; n < 60 * 240 && G.state !== 'clear' && G.state !== 'walk' && G.state !== 'over'; n++) {
          // Every life starts the same way, so a robot that never waits can walk into the same guard forever.
          // After a few tries it does what a person does, and waits a different moment each time.
          if (G.state === 'play' && hold > 0) hold--;
          else if (G.state === 'play') {
            st.ride ? Pilot[st.ride](st.ride === 'roll' ? 5 : 22, n) : Bot.think();
          }
          step();
          if (G.state === 'dying' && was !== 'dying') {
            lost++;
            deaths++;
            if (deaths > 2 && !st.ride) hold = (deaths * 37) % 120;
            why[G.why] = (why[G.why] || 0) + 1;
          }
          was = G.state;
        }
        const ok = G.state === 'clear' || G.state === 'walk';
        won += ok;
        sec += n / 60;
        if (!ok) stuck.push(G.state + ' ' + Math.round(f.x) + ',' + Math.round(f.y) + ' ' + (st.sec || ''));
      }
      console.log(
        (id + ' round ' + r).padEnd(15),
        'won ' + won + '/' + TRIES,
        (sec / TRIES).toFixed(0).padStart(4) + 's',
        'lives lost ' + (lost / TRIES).toFixed(1),
        JSON.stringify(why),
        stuck.slice(0, 2).join(' | '),
      );
      if (won < TRIES) window.failed = 1;
    }
});
if (box.failed) {
  console.log('FAIL  a round could not be won');
  process.exitCode = 1;
} else console.log('pass  every round can be won');
