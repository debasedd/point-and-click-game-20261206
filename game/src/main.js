// main.js — one job: boot the game and run the fixed-timestep loop.
// Pip walks at a steady 150 px/s; when he reaches his target the pending
// hotspot answers. After two paints the page reports itself ready, so a
// screenshot tool can tell the scene is settled.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  LC.boot = function boot() {
    var canvas = document.getElementById('game');
    var status = document.getElementById('status');
    var ctx = canvas.getContext('2d');
    var state = LC.createGameState();
    LC.applyShot(state);
    LC.attachInput(canvas, state);
    window.__gameState = state;

    var STEP = 1 / 60;
    var last = performance.now();

    function tick(now) {
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      var remaining = dt;
      while (remaining > 0) {
        var step = Math.min(STEP, remaining);
        remaining -= step;
        if (state.walking) {
          var dx = state.pipTargetX - state.pipX;
          var move = LC.CFG.walkSpeed * step;
          if (Math.abs(dx) <= move) {
            state.pipX = state.pipTargetX;
            state.walking = false;
            if (state.pending) {
              var job = state.pending;
              state.pending = null;
              LC.answerHotspot(state, job.hotspotId);
              if (status) status.textContent = state.dialogue.text;
            }
          } else {
            state.facing = dx > 0 ? 1 : -1;
            state.pipX += Math.sign(dx) * move;
          }
        }
      }
      LC.render(ctx, state);
      if (state.paints >= 2) window.__shotReady = true;
      requestAnimationFrame(tick);
    }

    LC.render(ctx, state);
    if (status) status.textContent = state.dialogue.text;
    requestAnimationFrame(tick);
  };

  document.addEventListener('DOMContentLoaded', LC.boot);
})();
