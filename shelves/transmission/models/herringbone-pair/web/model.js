// @lib ../herringbone-pair.mesh.js
// T1-11: exported herringbone gears; the fine mesh is kept intact.
// Page sweeps THREE source tooth pitches: input 90 degrees, output -36 degrees.
// SCAD herringbone_pinion/wheel sweep one pitch; only the rigid pose is extended.
// Axial/tangential coefficients are dimensionless, not measured forces.
// Top timing cuts are already in both solids. Print axes vertical without support.
// Elevation is a chevron diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['61 poses, no overlap; bearing gap 0.159 mm', 'ok'];   // solid.sh 2026-09-22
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
  function spin(P, name, x, y, angle) {
    return part(P, name).clone().translate(-x, -y, 0).rotateZ(angle * rad).translate(x, y, 0);
  }
  const params = { s: 0, focus: 'all', clr: 0.2 }, pitches = 3;
  function pieces(P, D) {
    // Disengage radially: the mirrored teeth cannot slide apart axially.
    return [piece(1, 'pinion', spin(P, 'pinion', 0, 0, P.s * pitches * D.input_sweep), [-22, 0, 0]),
      piece(2, 'wheel', spin(P, 'wheel', D.centres, 0, P.s * pitches * D.output_sweep), [22, 0, 0])];
  }
  Atlas.run({
    title: 'Herringbone pair', eyebrow: 'Transmission / T1-11',
    blurb: 'Mirrored helical halves oppose axial thrust and build without support.',
    how: [
      '<b>The mirrored waist.</b> Opposite helical halves share the tooth load. Their axial reactions cancel only when the halves share load equally; alignment determines residual thrust.',
      '<b>A coefficient, not a force.</b> The numbers below are axial-to-tangential coefficients. There is no measured force or load rating here.',
      '<b>Follow the cuts.</b> Both top faces have real timing grooves. The page turns through three tooth pitches so their motion is readable.',
      '<b>Making.</b> Print flat with axes vertical and no support. The continuous chevrons build layer by layer. Check shaft fits and provide axial retention.',
    ],
    public: {
      title: 'Herringbone pair', eyebrow: 'Transmission / mirrored helices',
      blurb: 'Two mirrored tooth slopes oppose each other’s axial reaction.',
      how: [
        '<b>Why mirror the teeth.</b> With equal load on each half, their opposite axial reactions cancel. Unequal contact can leave residual thrust.',
        '<b>Read the waist.</b> The detail view frames where both helices reverse. Grooves cut into the top faces show rotation.',
        '<b>Making.</b> Print flat, axes vertical, without support. Check alignment and shaft fit before use.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'mirrored waist', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — quarter input turn', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Three source tooth pitches; the solid gate sweeps one.' },
    ],
    readouts: (P, D) => [
      ['Ratio', D.teeth.join(':') + ' — ' + D.ratio + ':1', 'ok'],
      ['Centres', D.centres + ' mm', 'ok'],
      ['Helix angle', D.helix_deg + '° — mirrored at the waist', 'ok'],
      ['Half axial / tangential coefficients', D.half_axial_thrust_coefficient + ' / ' +
        D.other_half_coefficient + ' — dimensionless, not forces', 'ok'],
      ['Equal half-load net coefficient', D.equal_half_loads_net_coefficient + ' — assumes equal load sharing', 'ok'],
      ['Printing', D.support_required === 0 ? 'Axes vertical, no support required' : 'Support required', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [{ n: 1, name: 'pinion', tok: '--p3', status: 'print' },
      { n: 2, name: 'wheel', tok: '--p4', status: 'print' }],
    works: { touch: [['pinion', 'wheel']], moves: ['pinion', 'wheel'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [D.pitch_radii[0], 0, 0], span: D.width * 3, theta: -1.3, phi: 1.05 }
      : { center: [D.centres / 2, 0, 0], span: D.centres + D.pitch_radii[1] * 2.4, theta: -0.85, phi: 0.7 },
    elevationBox: '-24 -12 98 32',
    elevation: (svg, P, D) => {
      const h = D.width / 2, dx = h * D.half_axial_thrust_coefficient;
      svg.innerHTML = `<path d="M ${-dx} ${-h} L 0 0 L ${-dx} ${h}
          M ${20 + dx} ${-h} L 20 0 L ${20 + dx} ${h}" fill="none" stroke="var(--p3)"/>
        <path d="M -5 0 H 25" stroke="var(--ink)" stroke-dasharray="2 2"/>
        <text x="30" y="0" font-size="3" fill="var(--ink)">Mirrored ${D.helix_deg}° halves</text>
        <text x="-22" y="13" font-size="3" fill="var(--ink)">Chevron diagram, not a section.</text>
        <text x="-22" y="18" font-size="3" fill="var(--ink)">Not mesh verification or a force measurement.</text>`;
    },
  });
})();
