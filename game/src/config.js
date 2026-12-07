// config.js — one job: every number and colour the game lays out by.
// Canvas, layout bands, palette and hotspot anchors for "The Lamplighter's Cat".
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  LC.CFG = {
    // Canvas.
    W: 1280,
    H: 800,
    // Layout bands.
    sceneH: 660,
    dialog: { x: 24, y: 668, w: 1232, h: 60 },
    inventory: { x: 24, y: 736, w: 1232, h: 56 },
    groundY: 612,          // Pip's feet, and the lane's walking line.
    horizonY: 470,         // Where sky meets the cobbled lane.
    walkSpeed: 150,        // px per second.

    // The street lamp: the scene's focal point, centre-right.
    lamp: { x: 820, headY: 296, glassTop: 300, glassBottom: 356, baseY: 640 },

    // Left cottage.
    cottage: { x0: 0, x1: 340, wallTop: 150, roofApexX: 170, roofApexY: 62 },
    window: { x: 112, y: 326, w: 148, h: 132, sillY: 452 },
    bench: { x: 88, y: 512, w: 200, h: 56 },
    barrel: { x: 340, y: 556, w: 44, h: 86 },

    // Right house.
    house: { x0: 950, x1: 1280, wallTop: 128, roofApexX: 1115, roofApexY: 38 },
    door: { x: 1030, y: 430, w: 110, h: 210 },
    houseWindow: { x: 1058, y: 288, w: 56, h: 96 },

    // The moon.
    moon: { x: 655, y: 96, r: 46 },

    // Pip's starting spot.
    pipStartX: 700,

    // Palette: dusk indigo melting into amber at the horizon.
    palette: {
      skyTop: '#241d4e',
      skyMid: '#5a3560',
      skyLow: '#c96a3f',
      horizon: '#e8935a',
      star: '#f4ead2',
      moon: '#f6ecd4',
      moonHalo: 'rgba(246,236,212,0.20)',
      houseLeft: '#372b4a',
      houseRight: '#2e2440',
      roof: '#241a33',
      wallShadow: '#241a33',
      windowLit: '#ffd98a',
      windowFrame: '#1d1428',
      wood: '#6b4a2f',
      woodDark: '#4a2f1d',
      cobbleA: '#7a6a5e',
      cobbleB: '#5f5248',
      cobbleC: '#8a7666',
      cobbleGap: '#3a2f28',
      laneTint: 'rgba(232,147,90,0.10)',
      brass: '#d9a441',
      brassDark: '#9c742a',
      iron: '#1a1420',
      lampGlow: 'rgba(255,190,90,0.32)',
      lampPool: 'rgba(255,200,110,0.30)',
      glassLit: '#ffe9a8',
      glassDark: '#93a8bd',
      pipCoat: '#1e1626',
      pipSkin: '#e8c39a',
      scarf: '#b03030',
      cat: '#d98a4a',
      catDark: '#a8642f',
      cream: '#f7ead0',
      creamDark: '#e8d5ae',
      ink: '#2a2030',
      gold: '#d9a441',
      goldSoft: '#c9a86a',
      speakerRed: '#a33327',
      barDark: '#241a33',
      barEdge: '#4a3a5e'
    }
  };

  // Hotspot anchors: where the gold ring sits and where Pip walks to.
  // The cat's spot moves when she is fed, so its anchor is a function of state.
  LC.ANCHORS = {
    lamp: { ringX: 820, ringY: 330, ringRX: 62, ringRY: 52, walkX: 776 },
    catSill: { ringX: 186, ringY: 424, ringRX: 56, ringRY: 44, walkX: 300 },
    catGround: { ringX: 430, ringY: 590, ringRX: 58, ringRY: 34, walkX: 492 },
    door: { ringX: 1085, ringY: 530, ringRX: 66, ringRY: 108, walkX: 1002 }
  };
})();
