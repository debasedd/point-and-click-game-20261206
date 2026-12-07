// shots.js — one job: stage a deterministic scene for screenshots.
// ?shot=start is a fresh evening; ?shot=play is the lamp lit with the cat
// fed; ?shot=end is the door open and the lane lit. No shot means live play.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  LC.applyShot = function applyShot(state) {
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    if (!shot) return null;
    if (shot === 'start') {
      state.pipX = LC.CFG.pipStartX;
      state.pipTargetX = state.pipX;
      return 'start';
    }
    if (shot === 'play') {
      state.fedCat = true;
      state.hasOil = true;
      state.lampLit = true;
      state.pipX = LC.ANCHORS.lamp.walkX + 6;
      state.pipTargetX = state.pipX;
      state.facing = 1;
      LC.setDialogue(state, 'PIP', 'There. The lane can see again.');
      return 'play';
    }
    if (shot === 'end') {
      state.fedCat = true;
      state.hasOil = true;
      state.lampLit = true;
      state.doorOpen = true;
      state.pipX = LC.ANCHORS.door.walkX + 12;
      state.pipTargetX = state.pipX;
      state.facing = 1;
      LC.setDialogue(state, 'PIP', 'Home. And the lane is lit.');
      return 'end';
    }
    return null;
  };
})();
