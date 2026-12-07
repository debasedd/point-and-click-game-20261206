// input.js — one job: mouse and keyboard.
// Clicking a hotspot sends Pip walking there; the hotspot answers when he
// arrives. Clicking the lane just walks. Clicking an inventory slot picks
// the item up or puts it away. Keys: 1/2 select, Tab cycles, Enter uses
// the hovered hotspot, arrows walk, Esc puts the item away.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  function canvasPos(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (LC.CFG.W / rect.width),
      y: (event.clientY - rect.top) * (LC.CFG.H / rect.height)
    };
  }

  // Where the two inventory slots sit, so clicks on them select items.
  function slotAt(state, x, y) {
    var I = LC.CFG.inventory;
    if (y < I.y + 7 || y > I.y + 49) return null;
    var items = LC.inventoryItems(state);
    for (var i = 0; i < items.length; i++) {
      var sx = I.x + 150 + i * 190;
      if (x >= sx && x <= sx + 52) return items[i].id;
    }
    return null;
  }

  LC.walkTo = function walkTo(state, x) {
    state.pipTargetX = Math.max(40, Math.min(LC.CFG.W - 40, x));
    state.pending = null;
    state.walking = true;
  };

  LC.useHotspot = function useHotspot(state, hotspot) {
    state.pipTargetX = hotspot.walkX;
    state.pending = { hotspotId: hotspot.id };
    state.walking = true;
  };

  LC.attachInput = function attachInput(canvas, state) {
    canvas.addEventListener('mousemove', function (event) {
      var p = canvasPos(canvas, event);
      var hit = LC.hotspotAt(state, p.x, p.y);
      state.hovered = hit ? hit.id : null;
      canvas.style.cursor = hit || slotAt(state, p.x, p.y) ? 'pointer' : 'default';
    });

    canvas.addEventListener('mouseleave', function () {
      state.hovered = null;
    });

    canvas.addEventListener('click', function (event) {
      var p = canvasPos(canvas, event);
      var item = slotAt(state, p.x, p.y);
      if (item) {
        LC.toggleSelected(state, item);
        return;
      }
      if (p.y > LC.CFG.sceneH) return; // Clicks on the bars walk nowhere.
      var hit = LC.hotspotAt(state, p.x, p.y);
      if (hit) LC.useHotspot(state, hit);
      else LC.walkTo(state, p.x);
    });

    window.addEventListener('keydown', function (event) {
      var items = LC.inventoryItems(state);
      if (event.key === '1' && items[0]) LC.toggleSelected(state, items[0].id);
      else if (event.key === '2' && items[1]) LC.toggleSelected(state, items[1].id);
      else if (event.key === 'Escape') state.selected = null;
      else if (event.key === 'Tab') {
        event.preventDefault();
        var list = LC.hotspots(state);
        state.hoverCycle = (state.hoverCycle + 1) % list.length;
        state.hovered = list[state.hoverCycle].id;
      } else if (event.key === 'Enter' && state.hovered) {
        var list2 = LC.hotspots(state);
        for (var i = 0; i < list2.length; i++) {
          if (list2[i].id === state.hovered) LC.useHotspot(state, list2[i]);
        }
      } else if (event.key === 'ArrowLeft') {
        state.facing = -1;
        LC.walkTo(state, state.pipX - 60);
      } else if (event.key === 'ArrowRight') {
        state.facing = 1;
        LC.walkTo(state, state.pipX + 60);
      }
    });
  };
})();
