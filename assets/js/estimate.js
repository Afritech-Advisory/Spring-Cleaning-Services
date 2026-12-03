/* Spring Cleaning Services: estimate engine and slide-in estimate panel.
   The pricing numbers come from data/site.json ("pricing"). The fallback below
   is only used if that file cannot be loaded, and must match it. */
(function () {
  "use strict";

  var FALLBACK = {
    base: 95, perBedroom: 30, perBathroom: 25,
    typeMultiplier: { regular: 1, deep: 1.5, move: 1.75 },
    sizes: [{ id: "s1", factor: 1 }, { id: "s2", factor: 1 }, { id: "s3", factor: 1.12 }, { id: "s4", factor: 1.25 }],
    firstCleanMultiplier: 1.2,
    frequencies: [
      { id: "weekly", label: "Weekly", discount: 0.2 },
      { id: "biweekly", label: "Every 2 weeks", discount: 0.15 },
      { id: "monthly", label: "Monthly", discount: 0.1 },
      { id: "once", label: "Just once", discount: 0 }
    ],
    addons: [
      { id: "oven", label: "Inside the oven", price: 35 },
      { id: "fridge", label: "Inside the fridge", price: 35 },
      { id: "windows", label: "Inside windows", price: 45 },
      { id: "pollen", label: "Pollen detail", price: 40 },
      { id: "pets", label: "Pets in the home", price: 15 }
    ],
    roundTo: 5, minBedrooms: 1, maxBedrooms: 6, minBathrooms: 1, maxBathrooms: 5
  };

  function round(x, step) { return Math.floor(x / step + 0.5) * step; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }

  /* s = {type, bedrooms, bathrooms, size, freq, first, addons: [ids]}
     perVisit = (base + beds + baths) x type x size x (1 - frequency discount) + extras
     first    = (base + beds + baths) x type x size x 1.2 + extras   (no frequency discount)
     Each rounded to the nearest $5. */
  function calc(P, s) {
    var core = (P.base + P.perBedroom * s.bedrooms + P.perBathroom * s.bathrooms) *
      (P.typeMultiplier[s.type] || 1) * find(P.sizes, s.size).factor;
    var f = find(P.frequencies, s.freq);
    var extras = 0;
    (s.addons || []).forEach(function (id) { extras += find(P.addons, id).price; });
    var full = round(core + extras, P.roundTo);
    var perVisit = round(core * (1 - f.discount) + extras, P.roundTo);
    var first = s.first ? round(core * P.firstCleanMultiplier + extras, P.roundTo) : null;
    return { perVisit: perVisit, full: full, saving: full - perVisit, first: first, freq: f, extras: extras };
  }

  function fromPrices(P) {
    var base = { bedrooms: P.minBedrooms, bathrooms: P.minBathrooms, size: P.sizes[0].id, first: false, addons: [] };
    var reg = Infinity;
    P.frequencies.forEach(function (f) {
      reg = Math.min(reg, calc(P, Object.assign({}, base, { type: "regular", freq: f.id })).perVisit);
    });
    return {
      regular: reg,
      deep: calc(P, Object.assign({}, base, { type: "deep", freq: "once" })).perVisit,
      move: calc(P, Object.assign({}, base, { type: "move", freq: "once" })).perVisit
    };
  }

  function planPrice(P, freq) {
    return calc(P, { type: "regular", bedrooms: 3, bathrooms: 2, size: P.sizes[0].id, freq: freq, first: false, addons: [] }).perVisit;
  }

  window.SpringEstimate = { calc: calc, fromPrices: fromPrices, planPrice: planPrice, FALLBACK: FALLBACK };
})();
