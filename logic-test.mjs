// logic-test.mjs — headless test of the story chain, run with node.
// Loads the game's own classic scripts (config, random, state, world)
// in a vm sandbox with a fake window and drives the full chain.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('./game/src/', import.meta.url).pathname;
const sandbox = { window: {}, console };
vm.createContext(sandbox);
for (const f of ['config.js', 'random.js', 'state.js', 'world.js']) {
  vm.runInContext(readFileSync(root + f, 'utf8'), sandbox, { filename: f });
}
const LC = sandbox.window.LC;

let failures = 0;
function check(name, cond) {
  console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
  if (!cond) failures++;
}
function inv(s) { return LC.inventoryItems(s).map((i) => i.id).join('+'); }

const s = LC.createGameState();
check('start: inventory is key+treat (2 objects)', inv(s) === 'key+treat');
check('start: intro dialogue', s.dialogue.text === LC.INTRO_LINE);

// Lamp dry, no item.
LC.answerHotspot(s, 'lamp');
check('lamp dry line', s.dialogue.text.includes('wick is dry'));
check('lamp still dark', s.lampLit === false);

// Door locked before the lamp is lit, even with the key in hand.
s.selected = 'key';
LC.answerHotspot(s, 'door');
check('door locked before lamp lit', s.dialogue.text.includes('lane comes first'));
check('door still closed', s.doorOpen === false);
s.selected = null;

// Wrong items, each with its own refusal.
s.selected = 'key'; LC.answerHotspot(s, 'cat');
check('key on cat refused', s.dialogue.text.includes('not iron'));
s.selected = 'treat'; LC.answerHotspot(s, 'lamp');
check('treat on lamp refused', s.dialogue.text.includes('Miso would eat'));
s.selected = 'treat'; LC.answerHotspot(s, 'door');
check('treat on door refused', s.dialogue.text.includes('no appetite'));
s.selected = null;

// Cat, unfed, no item.
LC.answerHotspot(s, 'cat');
check('cat smells the treat', s.dialogue.text.includes('Mrrp?'));
check('cat still on the sill', s.fedCat === false);

// Feed the cat: treat becomes the oil can.
s.selected = 'treat';
LC.answerHotspot(s, 'cat');
check('cat fed', s.fedCat === true);
check('oil gained', s.hasOil === true);
check('inventory now key+oil (still 2)', inv(s) === 'key+oil');
check('selection cleared after feeding', s.selected === null);

// Cat after feeding.
LC.answerHotspot(s, 'cat');
check('fed cat purrs', s.dialogue.text.includes('Purr.'));

// Oil on the door / cat refused.
s.selected = 'oil'; LC.answerHotspot(s, 'door');
check('oil on door refused', s.dialogue.text.includes('lock wants its key'));
LC.answerHotspot(s, 'cat');
check('oil on cat refused', s.dialogue.text.includes('already gave'));
s.selected = null;

// Light the lamp with the oil.
s.selected = 'oil';
LC.answerHotspot(s, 'lamp');
check('lamp lit', s.lampLit === true);
check('lamp lit line', s.dialogue.text.includes('lane can see again'));
s.selected = null;

// Lamp again, now burning.
LC.answerHotspot(s, 'lamp');
check('lamp steady line', s.dialogue.text.includes('promise kept'));

// Door with the key after the lamp is lit: home.
s.selected = 'key';
LC.answerHotspot(s, 'door');
check('door opens after lamp lit', s.doorOpen === true);
check('end line', s.dialogue.text === 'Home. And the lane is lit.');
check('inventory still 2 at the end', LC.inventoryItems(s).length === 2);

console.log(failures === 0 ? '\nALL LOGIC TESTS PASSED' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
