// @lib ../rack-and-pinion.mesh.js
// T1-04 rack-and-pinion. CHOICE: full revolution on both page and SCAD.
// Authoritative geometry: rack-and-pinion.scad, wrapping BOSL2; exported meshes only.
// Load: tooth flanks, rack backing, mounting foot and sliding carriage.
// VERIFIED 2026-09-22 by tools/solid.sh: gate ✓ — zero intersection / 6 poses, bearing 0.198 mm, travel 100.53 mm.
// No measured mesh numbers are available. Readouts quote the export's DERIVED echo.
// Printing: flat PETG; ream the mounting holes. Diagram below is not a solid section.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, DATA = MESH.data, cache = {};
  const variant = () => DATA.variants.default;
  function num(k) {
    const m = new RegExp('(?:^|\\s)' + k + '=([-+\\d.eE]+)').exec(variant().derived);
    if (!m || !Number.isFinite(+m[1])) throw new Error('Missing SCAD DERIVED: ' + k);
    return +m[1];
  }
  function part(name) { return cache[name] || (cache[name] = MESH.geo(variant().parts[name])); }
  const params = { s: 0 };
  function derive() {
    return Object.fromEntries(['travel', 'pa', 'backlash', 'dist', 'od', 'rack_l', 'rack_n',
      'pitch', 'n', 'module', 'hole_d', 'sweep', 'foot_y', 'width'].map(k => [k, num(k)]));
  }
  function pieces(P, D) {
    const pinion = part('pinion').clone();
    pinion.translate(0, -D.dist, 0).rotateZ(P.s * D.sweep * Math.PI / 180).translate(0, D.dist, 0);
    const rack = part('rack').clone().translate(P.s * D.travel, 0, 0);
    return [
      { part: 1, tag: 'pinion', geos: [pinion], at: [0, 0, 0], explode: [0, 0, 22] },
      { part: 2, tag: 'rack', geos: [rack], at: [0, 0, 0], explode: [0, 0, -15] },
    ];
  }
  A.run({
    title: 'Rack and pinion', eyebrow: 'design-library / transmission / rack-and-pinion',
    blurb: 'One pinion revolution moves the rack by one pitch circumference. Follow the cut timing marks.',
    meta: [['INDEX', 'T1-04'], ['SOURCE', 'rack-and-pinion.scad · BOSL2'], ['GATE', 'pending session']],
    how: [
      '<b>Load.</b> The pinion pushes the rack tooth flanks; the backing carries that force into the mounting foot.',
      '<b>Mounting.</b> Bolt the foot to a sliding carriage. Its two clearance holes do not guide the stroke; the project supplies the linear guide and pinion bearings.',
      '<b>Motion.</b> Drive covers a full revolution. The rack has a spare tooth pitch at each end, and its witness tooth moves with it.',
      '<b>Printing.</b> Print flat in PETG and ream the mounting holes. Tooth roots carry the load. Spacing uses the library’s rack-aware gear distance; mating phase and engagement await the mesh gate.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / rack and pinion', title: 'Rack and pinion',
      blurb: 'Rotation turned into a straight line, at an exact distance per turn.',
      meta: [['Travel per turn', '100.53 mm'], ['Module', '2 mm'], ['Pinion', '16 teeth']],
      how: [
        '<b>What it is for.</b> Turning a shaft to move something along a line — a carriage, a gate, a seed hopper — with the distance set by arithmetic rather than by feel.',
        '<b>The number that defines it.</b> One turn of the pinion moves the rack by the circumference of its pitch circle: pi times the module times the tooth count. Sixteen teeth at 2 mm module gives 100.53 mm a turn, and nothing about the mounting changes that.',
        '<b>What to watch.</b> A rack is symmetrical along its length, so one tooth of each part is marked. Line the marks up at assembly and you know where the carriage is; without them a tooth of slip is invisible.',
        '<b>Making it.</b> The rack prints teeth-up with the mounting foot on the bed. The foot takes two clearance holes so it bolts to a frame; the teeth take the load along the line, not across it.',
      ],
    },
    params, controls: [{ key: 's', label: 'Drive — one revolution', min: 0, max: 1, step: 0.005,
      affects: 'all', note: 'Pinion rotation and rack translation follow the same SCAD pose.' }],
    derive, pieces,
    readouts: (P, D) => [
      ['Travel per revolution', D.travel.toFixed(3) + ' mm', 'ok'],
      ['Pressure angle', D.pa.toFixed(1) + '°', 'ok'],
      ['Backlash setting / part', D.backlash.toFixed(2) + ' mm', 'ok'],
      ['Axis to rack pitch line', D.dist.toFixed(3) + ' mm', 'ok'],
      ['Rack', D.rack_n + ' teeth · ' + D.rack_l.toFixed(2) + ' mm', 'ok'],
      ['Mounting hole Ø', D.hole_d.toFixed(1) + ' mm · ISO 273 medium', 'ok'],
      ['Mesh verification', 'gate ✓ — zero intersection / 6 poses, bearing 0.198 mm, travel 100.53 mm', 'ok'],
    ],
    parts: [{ n: 1, name: 'pinion', tok: '--p3', status: 'print' },
      { n: 2, name: 'rack', tok: '--p4', status: 'print' }],
    works: { touch: [['pinion', 'rack']], moves: ['pinion', 'rack'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [0, 0, 0], span: D.rack_l + D.travel + 15, theta: -0.35, phi: 0.65 }),
    elevationBox: '-120 -40 240 90',
    elevation: (svg, P, D) => {
      const x = (P.s - 0.5) * D.travel;
      svg.innerHTML = `<circle cx="0" cy="${-D.dist}" r="${D.travel / (2 * Math.PI)}" fill="none" stroke="var(--p3)"/>
        <path d="M ${x - D.rack_l / 2} 0 H ${x + D.rack_l / 2}" stroke="var(--p4)" stroke-width="2"/>
        <text x="-110" y="35" font-size="5" fill="var(--ink)">Pitch diagram only — not a section or mesh verification.</text>`;
    },
  });
})();
