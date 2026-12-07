// @lib ../ring-gear.mesh.js
// T1-02 ring-gear: exported solids only; SCAD owns every dimension and cut witness.
// Pinion and ring rotate about fixed axes in the SAME direction; no carrier orbit.
// Page and SCAD sweep one input revolution. Readouts quote the export's DERIVED echo.
// MEASURED: local library echo centres 24 mm with equal profile shifts 0.298133.
// MEASURED 2026-09-22: solid.sh 96 poses, 0.000 mm³ overlap, bearing 0.180 mm; prints.py ✓.
// UNVERIFIED: source-example phase and printed fits — no bench check yet.
// Printing: flange down, axes vertical, no supports — since 2026-09-22 the internal teeth run
// down through the flange to the bed (they used to hang ~7 mm over the flange bore).
// Elevation is a pitch diagram, not a section.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, V = MESH.data.variants.default, cache = {};
  function num(k) {
    const m = new RegExp('(?:^|\\s)' + k + '=([-+\\d.eE]+)').exec(V.derived);
    if (!m || !Number.isFinite(+m[1])) throw new Error('Missing SCAD DERIVED: ' + k);
    return +m[1];
  }
  function part(name) { return cache[name] || (cache[name] = MESH.geo(V.parts[name])); }
  const params = { focus: 'all', s: 0 };
  function derive() {
    return Object.fromEntries(['dist', 'ratio', 'direction', 'backdrives', 'np', 'nr', 'module',
      'pa', 'backlash', 'shift', 'rp', 'rr', 'pinion_r', 'ring_r', 'flange_r', 'backing',
      'hole_d', 'holes', 'bore', 'width', 'sweep', 'ring_sweep', 'phase'].map(k => [k, num(k)]));
  }
  function pieces(P, D) {
    const pinion = part('pinion').clone().translate(0, D.dist, 0)
      .rotateZ(P.s * D.sweep * Math.PI / 180).translate(0, -D.dist, 0);
    const ring = part('ring').clone().rotateZ(P.s * D.ring_sweep * Math.PI / 180);
    return [
      { part: 1, tag: 'pinion', geos: [pinion], at: [0, 0, 0], explode: [0, 0, 24] },
      { part: 2, tag: 'ring', geos: [ring], at: [0, 0, 0], explode: [0, 0, 0] },
    ];
  }
  A.run({
    title: 'Ring gear', eyebrow: 'design-library / transmission / ring-gear',
    blurb: 'An internal mesh reduces speed while keeping the direction. Follow the tooth marks and the rotating flange.',
    meta: [['INDEX', 'T1-02'], ['SOURCE', 'ring-gear.scad'], ['MESH GATE', 'solid.sh ✓ 96 poses — bearing 0.180 mm · prints.py ✓']],
    how: [
      '<b>The defining difference.</b> An internal mesh turns both gears the same way. The pinion turns once while the ring turns one third of a revolution; the fixed axes do not orbit.',
      '<b>Centres.</b> The local library returned the distance below with equal ring and pinion profile shifts. This matches the nominal radius difference because the shifts cancel. Leaving the ring shift at its default would violate the library compatibility rule.',
      '<b>Load and mounting.</b> Tooth flanks carry load into the outer rim. The three clearance holes attach the flange to a rotating output carrier. The project must support that carrier and the pinion shaft on fixed axes; bolting this flange to the frame would stop this motion.',
      '<b>Making.</b> Print with the flange down and gear axes vertical, no supports: the internal teeth run through the flange height to the bed, so the ring is 2.5 mm wider than the pinion it meets. Ream the holes and provide a shaft coupling for the round pinion bore. The mesh gate passed 96 poses with no overlap; source-example phase and physical fits await bench checks.',
    ],
    public: {
      eyebrow: 'Transmission / internal gears', title: 'Ring gear',
      blurb: 'A smaller gear drives the inside of a larger ring. Both turn the same way.',
      meta: [['Motion', 'Same direction'], ['Mounting', 'Rotating output flange']],
      how: [
        '<b>Watch the marks.</b> A groove identifies one tooth on each gear. One pinion turn advances the ring by a third of a turn, so three input turns bring the ring mark home.',
        '<b>Where the force goes.</b> The inner tooth faces push the ring, and its thick outer rim carries the load to the mounting flange.',
        '<b>Assembly.</b> Attach the flange to an output that can rotate. The two gear centres stay fixed while both gears turn.',
        '<b>Making.</b> Print flat with the flange underneath and no supports. The ring\'s teeth run all the way down to the bed, so nothing hangs in the air; the lower part of each tooth is simply wider than the pinion needs. The meshing has been checked through a full revolution; the printed fit has not yet been tested.',
      ],
    },
    params, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } }, { label: 'the mesh', set: { focus: 'detail' } }],
        note: 'Camera only — the detail view frames the pinion and ring teeth from above, where both timing marks show and the same-direction turn is countable.' },{ key: 's', label: 'Drive — one pinion revolution', min: 0, max: 1,
      step: 0.005, affects: 'all', note: 'Both tooth witnesses advance in the same direction.' }],
    derive, pieces,
    readouts: (P, D) => [
      ['Ratio / direction', D.nr + ':' + D.np + ' = ' + D.ratio.toFixed(1) + ':1 — ' +
        (D.direction === 1 ? 'same direction' : 'opposite direction'), 'ok'],
      ['Input / ring sweep', D.sweep + '° / ' + D.ring_sweep + '°', 'ok'],
      ['Library centre distance', D.dist.toFixed(4) + ' mm', 'ok'],
      ['Matched profile shift', D.shift.toFixed(6), 'ok'],
      ['Rim backing', D.backing.toFixed(1) + ' mm', 'ok'],
      ['Flange mounting', D.holes + ' × Ø' + D.hole_d.toFixed(1) + ' mm', 'ok'],
      ['Module / pressure angle', D.module + ' mm / ' + D.pa + '°', 'ok'],
      ['Backlash setting per part', D.backlash.toFixed(2) + ' mm', 'ok'],
      ['Back-drives', D.backdrives ? 'Yes' : 'No', 'ok'],
      ['Print orientation', 'Axes vertical; flange on bed; no supports', 'ok'],
      ['Mesh verification', '96 poses, no overlap; bearing gap 0.180 mm', 'ok'],
      ['Printed fit', 'Not yet bench-tested', 'warn'],
    ],
    parts: [{ n: 1, name: 'pinion', tok: '--p3', status: 'print' },
      { n: 2, name: 'ring', tok: '--p4', status: 'print' }],
    works: { touch: [['pinion', 'ring']], moves: ['pinion', 'ring'], stays: [] },
    at: [0, 0, 0],
    // ⚠ 2026-09-22: the vision gate returned LOOK — it could not see the pinion and ring teeth from above, where both timing marks show and the same-direction turn is countable.
    // `focus` re-homes the camera on it. Camera only; no geometry changes.
    view: (P, D) => P.focus === 'detail'
      // ⚠ the mesh is at the PITCH POINT — on the line of centres at the ring's pitch radius —
      // not at the centre distance. Aimed at `dist` the frame showed ring teeth and no pinion.
      ? { center: [0, -D.rr, 0], span: D.module * 11, theta: -1.3, phi: 0.35 }   // the pinion sits at -dist, so the pitch point is at -rr
      : ({ center: [0, 0, 0], span: D.flange_r * 2.6, theta: -0.25, phi: 0.4 }),
    elevationBox: '-56 -56 112 120',
    elevation: (svg, P, D) => {
      const p = P.s * D.sweep * Math.PI / 180, r = P.s * D.ring_sweep * Math.PI / 180;
      svg.innerHTML = `<circle cx="0" cy="0" r="${D.rr}" fill="none" stroke="var(--p4)"/>
        <circle cx="0" cy="${D.dist}" r="${D.rp}" fill="none" stroke="var(--p3)"/>
        <path d="M 0 0 L ${D.rr * Math.cos(r)} ${-D.rr * Math.sin(r)}" stroke="var(--p4)"/>
        <path d="M 0 ${D.dist} L ${D.rp * Math.cos(p)} ${D.dist - D.rp * Math.sin(p)}" stroke="var(--p3)"/>
        <text x="-54" y="54" font-size="3" fill="var(--ink)">Same direction — pitch diagram only.</text>
        <text x="-54" y="60" font-size="3" fill="var(--ink)">Not a section or mesh verification.</text>`;
    },
  });
})();
