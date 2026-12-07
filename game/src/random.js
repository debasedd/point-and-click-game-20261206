// random.js — one job: a tiny seeded RNG so the sky and cobbles are
// painted the same way on every run. mulberry32, seed fixed by the caller.
(function () {
  'use strict';
  var LC = window.LC = window.LC || {};

  // Returns a function that yields deterministic pseudo-random numbers in [0, 1).
  LC.mulberry32 = function mulberry32(seed) {
    var a = seed >>> 0;
    return function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Picks one of the given values with the RNG.
  LC.pick = function pick(rng, values) {
    return values[Math.floor(rng() * values.length)];
  };
})();
