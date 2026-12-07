// @lib ../helical-pair.mesh.js
// T1-10: two exported solids, opposite helices; axial/tangential coefficient, not force.
// Page and SCAD sweep pinion 30 degrees, wheel -12 degrees: SCAD POSE=s.
// helical_pair_pinion/wheel supply rotations; POSE=0 mating phases stay baked in.
// Solid top witnesses distinguish s=0, 0.5 and 1 even after a complete tooth pitch.
// Print gears flat and provide thrust bearings. Elevation is a pitch diagram.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['48 poses, no overlap; bearing gap 0.171 mm', 'ok'];   // solid.sh 2026-09-23
  function variant(P) { return MESH.data.variants[P.variant || 'default']; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g)) {
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    }
    return D;
  }
  function part(P, name) {
    const key = (P.variant || 'default') + '/' + name;
    return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name]));
  }
  function piece(n, tag, geo, explode) {
    return { part: n, tag, geos: [geo], at: [0, 0, 0], explode };
  }
  function spin(P, name, x, angle) {
    return part(P, name).clone().translate(-x, 0, 0).rotateZ(angle * rad).translate(x, 0, 0);
  }
  const params = { s: 0, focus: 'all', clr: 0.2 };
  function pieces(P, D) {
    // Separate along the centre line: axial separation alone wedges the slanted flanks.
    return [piece(1, 'pinion', spin(P, 'pinion', 0, P.s * D.step1), [-22, 0, 0]),
      piece(2, 'wheel', spin(P, 'wheel', D.dist, P.s * D.wheel_sweep), [22, 0, 0])];
  }
  Atlas.run({
    title: 'Helical pair', eyebrow: 'Transmission / T1-10',
    blurb: 'Slanted teeth transmit rotation and require an axial reaction at the bearings.',
    how: [
      '<b>A coefficient, not a force.</b> The axial-to-tangential load coefficient is the tangent of the helix angle. No applied load or measured thrust is specified.',
      '<b>The contrast.</b> A herringbone pairs opposing helices to balance axial reactions; this single-helical pair needs a thrust bearing.',
      '<b>Follow the contact.</b> Opposite-hand helices mesh on parallel shafts, with the wheel rotating opposite to the pinion.',
      '<b>Making.</b> Print gears flat. Supply shaft couplings, thrust bearings and axial retainers, then check the running fit.',
    ],
    public: {
      title: 'Helical pair', eyebrow: 'Transmission / axial reaction',
      blurb: 'A pair of slanted-tooth gears needs bearings that can react axial loading.',
      how: [
        '<b>Read the coefficient.</b> The number below is axial load per unit tangential load, with no force units or load rating.',
        '<b>Compare the herringbone.</b> Its opposing helices balance axial reactions; this pair needs a thrust bearing.',
        '<b>Making.</b> Print both gears flat and provide shaft couplings, thrust bearings and retainers.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'slanted tooth contact', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — one pinion tooth pitch', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'The solid top grooves reveal the rotation.' },
    ],
    readouts: (P, D) => [
      ['Axial thrust coefficient', 'tan(' + D.helix_deg + '°) = ' + D.axial_thrust_coefficient.toFixed(3) +
        ' per unit tangential load — dimensionless, not a force', 'ok'],
      ['Bearing requirement', 'This pair needs a thrust bearing; opposing herringbone helices balance axial reactions', 'ok'],
      ['Reduction / direction', D.ratio + ':1 — wheel turns opposite to pinion', 'ok'],
      ['Pinion / wheel sweep', D.step1 + '° / ' + D.wheel_sweep + '°', 'ok'],
      ['Centre distance', D.dist + ' mm', 'ok'],
      ['Pitch diameters', D.pitch_diameters.join(' / ') + ' mm', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['pinion', 'wheel'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [D.pitch_diameters[0] / 2, 0, 0], span: D.pitch_diameters[0] * 1.5, theta: -0.8, phi: 0.55 }
      : { center: [D.dist / 2, 0, 0], span: D.dist * 2.8, theta: -0.65, phi: 0.5 },
    elevationBox: '-20 -38 104 90',
    elevation: (svg, P, D) => {
      svg.innerHTML = `<circle r="${D.pitch_diameters[0] / 2}" fill="none" stroke="var(--p3)"/>
        <circle cx="${D.dist}" r="${D.pitch_diameters[1] / 2}" fill="none" stroke="var(--p4)"/>
        <path d="M 0 0 H ${D.dist}" stroke="var(--ink)" stroke-dasharray="2 2"/>
        <text x="-18" y="39" font-size="3" fill="var(--ink)">Pitch diagram, not a section.</text>
        <text x="-18" y="46" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
