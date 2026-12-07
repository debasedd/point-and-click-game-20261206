// world.js — one job: the hotspots and what each one answers.
// The story chain: feed Miso to find the oil, light the lamp, then go home.
// Every answer is a pure function of state + the item in hand, so the whole
// chain can be driven headlessly in a test.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  // Hotspot hit-boxes on the canvas. The cat's box follows her spot.
  LC.hotspots = function hotspots(state) {
    var list = [
      {
        id: 'lamp', name: 'Street Lamp',
        x: 768, y: 276, w: 104, h: 368,
        walkX: LC.ANCHORS.lamp.walkX
      },
      {
        id: 'cat', name: 'Miso the Cat',
        x: state.fedCat ? 396 : 148, y: state.fedCat ? 556 : 396,
        w: state.fedCat ? 76 : 80, h: state.fedCat ? 64 : 62,
        walkX: state.fedCat ? LC.ANCHORS.catGround.walkX : LC.ANCHORS.catSill.walkX
      },
      {
        id: 'door', name: 'Cottage Door',
        x: 1020, y: 420, w: 130, h: 224,
        walkX: LC.ANCHORS.door.walkX
      }
    ];
    return list;
  };

  LC.hotspotAt = function hotspotAt(state, x, y) {
    var list = LC.hotspots(state);
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  };

  // The lamp answers: dry wick, then light, then a steady promise.
  function answerLamp(state, item) {
    if (item === 'oil' && state.hasOil && !state.lampLit) {
      state.lampLit = true;
      LC.setDialogue(state, 'PIP', 'There. The lane can see again.');
      return;
    }
    if (item === 'key') {
      LC.setDialogue(state, 'PIP', 'The lamp takes oil, not a key \u2014 and the key is for home.');
      return;
    }
    if (item === 'treat') {
      LC.setDialogue(state, 'PIP', 'Miso would eat that before the lamp ever could.');
      return;
    }
    if (state.lampLit) {
      LC.setDialogue(state, 'PIP', 'Burning steady. A good lamp is a promise kept.');
      return;
    }
    LC.setDialogue(state, 'PIP', 'The wick is dry. No oil, no light \u2014 and the lane needs its lamp.');
  }

  // Miso answers: she smells the treat, trades it for the oil can, then purrs.
  function answerCat(state, item) {
    if (item === 'treat' && !state.fedCat) {
      state.fedCat = true;
      state.hasOil = true;
      state.selected = null;
      LC.setDialogue(state, 'PIP', 'Purr\u2026 Miso bats an oil can out from under the bench. Oil! The lamp can burn tonight.');
      return;
    }
    if (item === 'key') {
      LC.setDialogue(state, 'PIP', 'Miso sniffs the key, unimpressed. She wants a treat, not iron.');
      return;
    }
    if (item === 'oil') {
      LC.setDialogue(state, 'PIP', 'Miso bats the oil can away. She already gave you that one.');
      return;
    }
    if (state.fedCat) {
      LC.setDialogue(state, 'MISO', 'Purr. (Miso curls by the warm lamp, pleased with herself.)');
      return;
    }
    LC.setDialogue(state, 'MISO', 'Mrrp? (Miso eyes your pocket. She smells the treat.)');
  }

  // The door answers: the lane comes first, then home.
  function answerDoor(state, item) {
    if (item === 'treat') {
      LC.setDialogue(state, 'PIP', 'The door has no appetite for fish.');
      return;
    }
    if (item === 'oil') {
      LC.setDialogue(state, 'PIP', 'Oil won\u2019t open a door \u2014 and this lock wants its key.');
      return;
    }
    if (item === 'key') {
      if (!state.lampLit) {
        LC.setDialogue(state, 'PIP', 'Locked. The key fits \u2014 but the lane comes first. Light the lamp, then home.');
        return;
      }
      state.doorOpen = true;
      state.selected = null;
      LC.setDialogue(state, 'PIP', 'Home. And the lane is lit.');
      return;
    }
    if (state.doorOpen) {
      LC.setDialogue(state, 'PIP', 'Home. And the lane is lit.');
      return;
    }
    if (state.lampLit) {
      LC.setDialogue(state, 'PIP', 'The door is locked. The key will open it now that the lane is lit.');
      return;
    }
    LC.setDialogue(state, 'PIP', 'Locked. The key fits \u2014 but the lane comes first. Light the lamp, then home.');
  }

  // Pip has arrived: the hotspot answers with whatever is in his hand.
  // Returns the dialogue text it set, for tests and the status line.
  LC.answerHotspot = function answerHotspot(state, hotspotId) {
    var item = state.selected;
    if (hotspotId === 'lamp') answerLamp(state, item);
    else if (hotspotId === 'cat') answerCat(state, item);
    else if (hotspotId === 'door') answerDoor(state, item);
    return state.dialogue.text;
  };
})();
