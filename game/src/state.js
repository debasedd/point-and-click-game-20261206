// state.js — one job: the game's mutable state, the inventory model and
// the dialogue setter. No drawing and no input handling live here, so the
// story logic can be tested without a browser.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  LC.ITEMS = {
    key: { id: 'key', name: 'Brass Key', hint: '1' },
    treat: { id: 'treat', name: 'Cat Treat', hint: '2' },
    oil: { id: 'oil', name: 'Oil Can', hint: '2' }
  };

  LC.INTRO_LINE = 'Evening. The lane lamp is dark, and my oil\u2019s run out \u2014 but Miso\u2019s been sniffing at the bench all day.';

  // A fresh game: Pip mid-lane, lamp dark, Miso on the sill, door locked.
  LC.createGameState = function createGameState() {
    return {
      pipX: LC.CFG.pipStartX,
      pipTargetX: LC.CFG.pipStartX,
      facing: -1,               // -1 faces left, 1 faces right.
      walking: false,
      pending: null,            // { hotspotId, itemId } to answer on arrival.
      fedCat: false,
      hasOil: false,
      lampLit: false,
      doorOpen: false,
      selected: null,           // Item id, or null when hands are empty.
      hovered: null,            // Hotspot id under the mouse, or null.
      hoverCycle: -1,           // Tab-cycling index into the hotspot list.
      dialogue: { speaker: 'PIP', text: LC.INTRO_LINE },
      paints: 0                 // Frames painted; main.js raises __shotReady at 2.
    };
  };

  // The strip always holds exactly two objects: the key, plus the treat
  // until Miso is fed — then the oil can she bats out takes its place.
  LC.inventoryItems = function inventoryItems(state) {
    return [LC.ITEMS.key, state.fedCat ? LC.ITEMS.oil : LC.ITEMS.treat];
  };

  LC.setDialogue = function setDialogue(state, speaker, text) {
    state.dialogue = { speaker: speaker, text: text };
  };

  // Toggle an inventory item: click once to hold it up, again to put it away.
  LC.toggleSelected = function toggleSelected(state, itemId) {
    state.selected = state.selected === itemId ? null : itemId;
  };
})();
