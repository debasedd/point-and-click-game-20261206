// render.js — one job: paint the whole dusk scene on the canvas.
// Pure function of state: no clock, no shimmer, so the same state always
// paints the same frame and re-renders are byte-identical.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }

  // The dusk sky: indigo at the top melting to amber at the horizon,
  // a low moon and a field of fixed stars.
  function drawSky(ctx, P) {
    var g = ctx.createLinearGradient(0, 0, 0, LC.CFG.horizonY);
    g.addColorStop(0, P.skyTop);
    g.addColorStop(0.55, P.skyMid);
    g.addColorStop(0.85, P.skyLow);
    g.addColorStop(1, P.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LC.CFG.W, LC.CFG.horizonY);

    var rng = LC.mulberry32(20261206);
    for (var i = 0; i < 110; i++) {
      var sx = 20 + rng() * 1240;
      var sy = 8 + rng() * 400;
      var sr = 0.7 + rng() * 1.6;
      // Keep the stars clear of the moon's halo.
      if (Math.abs(sx - LC.CFG.moon.x) < 90 && Math.abs(sy - LC.CFG.moon.y) < 90) continue;
      ctx.globalAlpha = 0.35 + rng() * 0.6;
      ctx.fillStyle = P.star;
      circle(ctx, sx, sy, sr);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var halo = ctx.createRadialGradient(LC.CFG.moon.x, LC.CFG.moon.y, 10,
      LC.CFG.moon.x, LC.CFG.moon.y, 110);
    halo.addColorStop(0, P.moonHalo);
    halo.addColorStop(1, 'rgba(246,236,212,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(LC.CFG.moon.x - 115, LC.CFG.moon.y - 115, 230, 230);
    ctx.fillStyle = P.moon;
    circle(ctx, LC.CFG.moon.x, LC.CFG.moon.y, LC.CFG.moon.r);
    ctx.fill();
    ctx.fillStyle = 'rgba(210,196,160,0.55)';
    circle(ctx, LC.CFG.moon.x - 16, LC.CFG.moon.y - 10, 9);
    ctx.fill();
    circle(ctx, LC.CFG.moon.x + 14, LC.CFG.moon.y + 14, 6);
    ctx.fill();
  }

  // The cobbled lane: seeded rows of rounded stones over a dark bed.
  function drawLane(ctx, P) {
    ctx.fillStyle = P.cobbleGap;
    ctx.fillRect(0, LC.CFG.horizonY, LC.CFG.W, LC.CFG.sceneH - LC.CFG.horizonY);
    var rng = LC.mulberry32(77);
    var tones = [P.cobbleA, P.cobbleB, P.cobbleC];
    var rowH = 24;
    for (var row = 0; row < 8; row++) {
      var y = LC.CFG.horizonY + 4 + row * rowH;
      var x = row % 2 === 0 ? -14 : -52;
      while (x < LC.CFG.W) {
        var w = 58 + rng() * 34;
        ctx.fillStyle = LC.pick(rng, tones);
        rr(ctx, x + 2, y, w, rowH - 5, 9);
        ctx.fill();
        x += w + 5;
      }
    }
    // Warm dusk light washing the top of the lane.
    ctx.fillStyle = P.laneTint;
    ctx.fillRect(0, LC.CFG.horizonY, LC.CFG.W, 60);
    // The lane's far edge, a low stone kerb.
    ctx.fillStyle = '#4a3d33';
    ctx.fillRect(0, LC.CFG.horizonY - 4, LC.CFG.W, 8);
  }

  function drawLitWindow(ctx, P, x, y, w, h) {
    ctx.fillStyle = P.windowFrame;
    ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    ctx.fillStyle = P.windowLit;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = P.windowFrame;
    ctx.fillRect(x + w / 2 - 3, y, 6, h);
    ctx.fillRect(x, y + h / 2 - 3, w, 6);
    // A soft glow spilling from the glass.
    ctx.fillStyle = 'rgba(255,217,138,0.12)';
    ctx.fillRect(x - 18, y - 18, w + 36, h + 36);
  }

  // Left cottage: steep roof, chimney with still smoke, lit window, bench.
  function drawCottage(ctx, P) {
    var C = LC.CFG.cottage;
    ctx.fillStyle = P.houseLeft;
    ctx.fillRect(C.x0, C.wallTop, C.x1 - C.x0, LC.CFG.sceneH - C.wallTop);
    ctx.fillStyle = P.roof;
    ctx.beginPath();
    ctx.moveTo(C.x0 - 8, C.wallTop + 28);
    ctx.lineTo(C.roofApexX, C.roofApexY);
    ctx.lineTo(C.x1 + 8, C.wallTop + 28);
    ctx.closePath();
    ctx.fill();
    // Chimney and its three still puffs of smoke.
    ctx.fillStyle = P.wallShadow;
    ctx.fillRect(232, 96, 34, 84);
    ctx.fillStyle = 'rgba(200,190,205,0.55)';
    circle(ctx, 250, 74, 15); ctx.fill();
    ctx.globalAlpha = 0.4;
    circle(ctx, 240, 48, 18); ctx.fill();
    ctx.globalAlpha = 0.28;
    circle(ctx, 256, 22, 20); ctx.fill();
    ctx.globalAlpha = 1;

    var W = LC.CFG.window;
    drawLitWindow(ctx, P, W.x, W.y, W.w, W.h);
    // The sill the cat sits on.
    ctx.fillStyle = '#5a4a72';
    ctx.fillRect(W.x - 12, W.sillY, W.w + 24, 10);

    // The bench under the window.
    var B = LC.CFG.bench;
    ctx.fillStyle = P.wood;
    ctx.fillRect(B.x, B.y, B.w, 12);
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(B.x + 10, B.y + 12, 12, B.h - 12);
    ctx.fillRect(B.x + B.w - 22, B.y + 12, 12, B.h - 12);

    // The barrel by the cottage corner.
    var R = LC.CFG.barrel;
    ctx.fillStyle = P.woodDark;
    rr(ctx, R.x, R.y, R.w, R.h, 12);
    ctx.fill();
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(R.x, R.y + 18, R.w, 5);
    ctx.fillRect(R.x, R.y + R.h - 26, R.w, 5);
  }

  // Right house: taller, darker, arched wooden door, narrow window above.
  function drawHouse(ctx, P, state) {
    var H = LC.CFG.house;
    ctx.fillStyle = P.houseRight;
    ctx.fillRect(H.x0, H.wallTop, H.x1 - H.x0, LC.CFG.sceneH - H.wallTop);
    ctx.fillStyle = P.roof;
    ctx.beginPath();
    ctx.moveTo(H.x0 - 8, H.wallTop + 30);
    ctx.lineTo(H.roofApexX, H.roofApexY);
    ctx.lineTo(H.x1 + 8, H.wallTop + 30);
    ctx.closePath();
    ctx.fill();

    var W = LC.CFG.houseWindow;
    drawLitWindow(ctx, P, W.x, W.y, W.w, W.h);

    var D = LC.CFG.door;
    if (state.doorOpen) {
      // Warm hall light spills out of the open door.
      var glow = ctx.createLinearGradient(D.x, D.y, D.x, D.y + D.h);
      glow.addColorStop(0, '#ffe9a8');
      glow.addColorStop(1, '#c97b2e');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(D.x, D.y + D.h);
      ctx.lineTo(D.x, D.y + 55);
      ctx.arc(D.x + D.w / 2, D.y + 55, D.w / 2, Math.PI, 0);
      ctx.lineTo(D.x + D.w, D.y + D.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,214,140,0.35)';
      ellipse(ctx, D.x + D.w / 2, D.y + D.h + 4, 120, 18);
      ctx.fill();
      // The door stands open against the wall.
      ctx.fillStyle = P.woodDark;
      ctx.fillRect(D.x - 26, D.y + 20, 22, D.h - 20);
    } else {
      ctx.fillStyle = P.windowFrame;
      ctx.beginPath();
      ctx.moveTo(D.x - 8, D.y + D.h);
      ctx.lineTo(D.x - 8, D.y + 55);
      ctx.arc(D.x + D.w / 2, D.y + 55, D.w / 2 + 8, Math.PI, 0);
      ctx.lineTo(D.x + D.w + 8, D.y + D.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.wood;
      ctx.beginPath();
      ctx.moveTo(D.x, D.y + D.h);
      ctx.lineTo(D.x, D.y + 55);
      ctx.arc(D.x + D.w / 2, D.y + 55, D.w / 2, Math.PI, 0);
      ctx.lineTo(D.x + D.w, D.y + D.h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = P.woodDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(D.x + D.w / 3, D.y + 30);
      ctx.lineTo(D.x + D.w / 3, D.y + D.h);
      ctx.moveTo(D.x + 2 * D.w / 3, D.y + 30);
      ctx.lineTo(D.x + 2 * D.w / 3, D.y + D.h);
      ctx.stroke();
      // Ring handle and keyhole.
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 4;
      circle(ctx, D.x + D.w / 2, D.y + 130, 13);
      ctx.stroke();
      ctx.fillStyle = P.brass;
      circle(ctx, D.x + D.w / 2 + 26, D.y + 168, 5);
      ctx.fill();
      ctx.fillRect(D.x + D.w / 2 - 2, D.y + 176, 4, 12);
    }
    // The doorstep.
    ctx.fillStyle = '#4a3d33';
    ctx.fillRect(D.x - 14, D.y + D.h, D.w + 28, 10);
  }

  // The tall brass lamp, centre-right. Lit, it warms the whole lane.
  function drawLamp(ctx, P, state) {
    var L = LC.CFG.lamp;
    if (state.lampLit) {
      var glow = ctx.createRadialGradient(L.x, 330, 20, L.x, 330, 260);
      glow.addColorStop(0, P.lampGlow);
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(L.x - 260, 70, 520, 560);
      ctx.fillStyle = P.lampPool;
      ellipse(ctx, L.x, L.baseY + 6, 160, 26);
      ctx.fill();
    }
    // Post, crossbar and base.
    ctx.fillStyle = P.iron;
    ctx.fillRect(L.x - 5, 356, 10, L.baseY - 356);
    ctx.fillRect(L.x - 34, 372, 68, 8);
    ellipse(ctx, L.x, L.baseY, 26, 8);
    ctx.fill();
    // Brass lantern head.
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.moveTo(L.x - 30, 356);
    ctx.lineTo(L.x - 22, 318);
    ctx.lineTo(L.x + 22, 318);
    ctx.lineTo(L.x + 30, 356);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(L.x - 22, 318);
    ctx.lineTo(L.x, L.headY - 8);
    ctx.lineTo(L.x + 22, 318);
    ctx.closePath();
    ctx.fill();
    circle(ctx, L.x, L.headY - 12, 5);
    ctx.fill();
    // The glass: cold blue-grey when dark, warm gold when lit.
    ctx.fillStyle = state.lampLit ? P.glassLit : P.glassDark;
    ctx.fillRect(L.x - 19, 322, 38, 30);
    if (state.lampLit) {
      ctx.fillStyle = '#fff6d8';
      ellipse(ctx, L.x, 337, 8, 11);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(L.x - 13, 326, 5, 22);
    }
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(L.x - 19, 322, 38, 30);
  }

  // Miso the ginger cat: on the sill at first, curled by the bench once fed.
  function drawCat(ctx, P, state) {
    ctx.fillStyle = P.cat;
    if (!state.fedCat) {
      var x = 186, y = 438;
      // Tail curling up the window frame.
      ctx.strokeStyle = P.cat;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x + 22, y + 6);
      ctx.quadraticCurveTo(x + 44, y - 6, x + 40, y - 30);
      ctx.stroke();
      // Sitting body and head.
      ellipse(ctx, x, y + 4, 24, 17);
      ctx.fill();
      circle(ctx, x - 2, y - 16, 13);
      ctx.fill();
      // Ears.
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 24);
      ctx.lineTo(x - 8, y - 36);
      ctx.lineTo(x - 2, y - 25);
      ctx.closePath();
      ctx.moveTo(x + 6, y - 25);
      ctx.lineTo(x + 10, y - 37);
      ctx.lineTo(x + 14, y - 24);
      ctx.closePath();
      ctx.fill();
      // Eyes and nose.
      ctx.fillStyle = P.ink;
      circle(ctx, x - 7, y - 18, 2); ctx.fill();
      circle(ctx, x + 3, y - 18, 2); ctx.fill();
      ctx.fillStyle = P.catDark;
      circle(ctx, x - 2, y - 12, 2.5); ctx.fill();
    } else {
      var gx = 430, gy = 592;
      // Curled on the open cobbles, clear of the barrel, tail wrapped round.
      ellipse(ctx, gx, gy, 30, 15);
      ctx.fill();
      circle(ctx, gx - 24, gy - 8, 12);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(gx - 32, gy - 16);
      ctx.lineTo(gx - 28, gy - 27);
      ctx.lineTo(gx - 19, gy - 17);
      ctx.closePath();
      ctx.moveTo(gx - 14, gy - 17);
      ctx.lineTo(gx - 10, gy - 28);
      ctx.lineTo(gx - 5, gy - 17);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = P.catDark;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(gx + 26, gy + 4);
      ctx.quadraticCurveTo(gx + 44, gy + 10, gx + 30, gy + 14);
      ctx.stroke();
      ctx.fillStyle = P.ink;
      circle(ctx, gx - 28, gy - 10, 2); ctx.fill();
      circle(ctx, gx - 19, gy - 10, 2); ctx.fill();
    }
  }

  // Pip the lamplighter: tall thin silhouette, wide-brim hat, long dark
  // coat, red scarf, taper in hand — a flame on it once the lamp is lit.
  function drawPip(ctx, P, state) {
    var x = state.pipX;
    var feet = LC.CFG.groundY;
    var dir = state.facing;
    ctx.fillStyle = 'rgba(20,12,28,0.45)';
    ellipse(ctx, x, feet + 4, 30, 7);
    ctx.fill();

    // Legs and long coat.
    ctx.fillStyle = '#14101c';
    ctx.fillRect(x - 11, feet - 14, 9, 14);
    ctx.fillRect(x + 2, feet - 14, 9, 14);
    ctx.fillStyle = P.pipCoat;
    ctx.beginPath();
    ctx.moveTo(x - 15, feet - 92);
    ctx.lineTo(x + 15, feet - 92);
    ctx.lineTo(x + 21, feet - 12);
    ctx.lineTo(x - 21, feet - 12);
    ctx.closePath();
    ctx.fill();
    // Coat buttons.
    ctx.fillStyle = P.brass;
    for (var b = 0; b < 3; b++) {
      circle(ctx, x, feet - 78 + b * 18, 1.8);
      ctx.fill();
    }
    // Red scarf: band at the neck, tail fluttering behind.
    ctx.fillStyle = P.scarf;
    ctx.fillRect(x - 16, feet - 98, 32, 9);
    ctx.beginPath();
    ctx.moveTo(x - 14 * dir, feet - 94);
    ctx.lineTo(x - 34 * dir, feet - 86);
    ctx.lineTo(x - 30 * dir, feet - 78);
    ctx.lineTo(x - 12 * dir, feet - 88);
    ctx.closePath();
    ctx.fill();
    // Head.
    ctx.fillStyle = P.pipSkin;
    circle(ctx, x, feet - 106, 11);
    ctx.fill();
    // Wide-brim hat.
    ctx.fillStyle = P.pipCoat;
    ellipse(ctx, x, feet - 114, 27, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 13, feet - 114);
    ctx.quadraticCurveTo(x - 12, feet - 132, x, feet - 132);
    ctx.quadraticCurveTo(x + 12, feet - 132, x + 13, feet - 114);
    ctx.closePath();
    ctx.fill();
    // Arm reaching out with the taper.
    ctx.strokeStyle = P.pipCoat;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 10 * dir, feet - 86);
    ctx.lineTo(x + 30 * dir, feet - 72);
    ctx.stroke();
    ctx.strokeStyle = '#e8d5ae';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30 * dir, feet - 72);
    ctx.lineTo(x + 44 * dir, feet - 82);
    ctx.stroke();
    if (state.lampLit) {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.moveTo(x + 44 * dir, feet - 92);
      ctx.quadraticCurveTo(x + 38 * dir, feet - 82, x + 44 * dir, feet - 80);
      ctx.quadraticCurveTo(x + 50 * dir, feet - 82, x + 44 * dir, feet - 92);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Gold ring + name tag over the hovered hotspot.
  function drawHover(ctx, P, state) {
    if (!state.hovered) return;
    var a = state.hovered === 'lamp' ? LC.ANCHORS.lamp
      : state.hovered === 'door' ? LC.ANCHORS.door
      : state.fedCat ? LC.ANCHORS.catGround : LC.ANCHORS.catSill;
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(a.ringX, a.ringY, a.ringRX, a.ringRY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    var list = LC.hotspots(state);
    var name = '';
    for (var i = 0; i < list.length; i++) if (list[i].id === state.hovered) name = list[i].name;
    ctx.font = 'bold 17px Georgia, serif';
    var w = ctx.measureText(name).width + 24;
    var tx = Math.max(8, Math.min(LC.CFG.W - w - 8, a.ringX - w / 2));
    var ty = a.ringY - a.ringRY - 34;
    ctx.fillStyle = 'rgba(24,16,40,0.92)';
    rr(ctx, tx, ty, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 1.5;
    rr(ctx, tx, ty, w, 26, 13);
    ctx.stroke();
    ctx.fillStyle = P.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, tx + w / 2, ty + 14);
  }

  // Title plaque, top-left.
  function drawTitle(ctx, P) {
    ctx.fillStyle = 'rgba(24,16,40,0.88)';
    rr(ctx, 20, 14, 336, 46, 10);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    rr(ctx, 20, 14, 336, 46, 10);
    ctx.stroke();
    ctx.fillStyle = P.cream;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('THE LAMPLIGHTER\u2019S CAT', 36, 38);
  }

  // Dialogue bar under the scene.
  function drawDialogue(ctx, P, state) {
    var D = LC.CFG.dialog;
    ctx.fillStyle = P.cream;
    rr(ctx, D.x, D.y, D.w, D.h, 12);
    ctx.fill();
    ctx.strokeStyle = P.goldSoft;
    ctx.lineWidth = 2;
    rr(ctx, D.x, D.y, D.w, D.h, 12);
    ctx.stroke();
    ctx.fillStyle = P.speakerRed;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.dialogue.speaker, D.x + 20, D.y + D.h / 2);
    ctx.fillStyle = P.ink;
    ctx.font = '26px Georgia, serif';
    ctx.fillText(state.dialogue.text, D.x + 108, D.y + D.h / 2 + 1, D.w - 140);
  }

  // Inventory strip: the two objects, drawn as small icons with names.
  function drawItemIcon(ctx, P, itemId, cx, cy) {
    if (itemId === 'key') {
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 4;
      circle(ctx, cx - 8, cy, 9);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 1, cy);
      ctx.lineTo(cx + 16, cy);
      ctx.moveTo(cx + 11, cy);
      ctx.lineTo(cx + 11, cy + 7);
      ctx.moveTo(cx + 16, cy);
      ctx.lineTo(cx + 16, cy + 7);
      ctx.stroke();
    } else if (itemId === 'treat') {
      ctx.fillStyle = '#e8a34c';
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy);
      ctx.quadraticCurveTo(cx - 2, cy - 10, cx + 10, cy);
      ctx.quadraticCurveTo(cx - 2, cy + 10, cx - 14, cy);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy);
      ctx.lineTo(cx + 18, cy - 7);
      ctx.lineTo(cx + 18, cy + 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.ink;
      circle(ctx, cx - 8, cy - 2, 1.6);
      ctx.fill();
    } else {
      // Oil can.
      ctx.fillStyle = '#8a97a8';
      rr(ctx, cx - 12, cy - 6, 24, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#6a7788';
      ctx.fillRect(cx + 10, cy - 12, 4, 8);
      ctx.beginPath();
      ctx.moveTo(cx + 12, cy - 12);
      ctx.lineTo(cx + 20, cy - 16);
      ctx.lineTo(cx + 20, cy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.brass;
      circle(ctx, cx - 4, cy + 3, 3);
      ctx.fill();
    }
  }

  function drawInventory(ctx, P, state) {
    var I = LC.CFG.inventory;
    ctx.fillStyle = P.barDark;
    rr(ctx, I.x, I.y, I.w, I.h, 12);
    ctx.fill();
    ctx.strokeStyle = P.barEdge;
    ctx.lineWidth = 1.5;
    rr(ctx, I.x, I.y, I.w, I.h, 12);
    ctx.stroke();
    ctx.fillStyle = '#8a7aa8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', I.x + 20, I.y + I.h / 2);

    var items = LC.inventoryItems(state);
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var sx = I.x + 150 + i * 190;
      var selected = state.selected === item.id;
      ctx.fillStyle = selected ? 'rgba(217,164,65,0.25)' : 'rgba(255,255,255,0.06)';
      rr(ctx, sx, I.y + 7, 52, 42, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? P.gold : '#5a4a72';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      rr(ctx, sx, I.y + 7, 52, 42, 8);
      ctx.stroke();
      drawItemIcon(ctx, P, item.id, sx + 26, I.y + 28);
      ctx.fillStyle = P.cream;
      ctx.font = '20px Georgia, serif';
      ctx.fillText(item.name, sx + 62, I.y + I.h / 2 + 1);
      ctx.fillStyle = '#8a7aa8';
      ctx.font = '13px Georgia, serif';
      ctx.fillText(item.hint, sx + 4, I.y + 16);
    }
    ctx.fillStyle = '#8a7aa8';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item, then a hotspot \u2014 or just click a hotspot.  1 / 2 select, Tab cycles.',
      I.x + I.w - 20, I.y + I.h / 2);
    ctx.textAlign = 'left';
  }

  // One full frame, in back-to-front order.
  LC.render = function render(ctx, state) {
    var P = LC.CFG.palette;
    ctx.clearRect(0, 0, LC.CFG.W, LC.CFG.H);
    ctx.fillStyle = P.barDark;
    ctx.fillRect(0, 0, LC.CFG.W, LC.CFG.H);
    drawSky(ctx, P);
    drawLane(ctx, P);
    drawCottage(ctx, P);
    drawHouse(ctx, P, state);
    drawLamp(ctx, P, state);
    drawCat(ctx, P, state);
    drawPip(ctx, P, state);
    drawHover(ctx, P, state);
    drawTitle(ctx, P);
    drawDialogue(ctx, P, state);
    drawInventory(ctx, P, state);
    state.paints++;
  };
})();
