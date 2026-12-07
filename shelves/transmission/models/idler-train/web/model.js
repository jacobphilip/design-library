// @lib ../idler-train.mesh.js
// T1-03: three exported solids; the idler is absent from the end-to-end ratio.
// Page sweeps input 90 degrees (SCAD POSE=s/4), versus the source's 360 degrees.
// idler_train_input/idler/output supply rotations about their fixed shaft centres.
// Exported POSE=0 phases stay baked in; apply only the DERIVED sweep deltas.
// Top witnesses already in the solids distinguish s=0, 0.5 and 1.
// Print all gears flat. Elevation is a motion diagram, not mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['48 poses, no overlap; both meshes bearing 0.191–0.192 mm', 'ok'];   // solid.sh 2026-09-23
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
    const pose = P.s / 4;
    return [piece(1, 'input', spin(P, 'input', 0, pose * D.input_sweep), [0, 0, 22]),
      piece(2, 'idler', spin(P, 'idler', D.d1, pose * D.idler_sweep), [0, 0, -22]),
      piece(3, 'output', spin(P, 'output', D.output_x, pose * D.output_sweep), [0, 0, 22])];
  }
  Atlas.run({
    title: 'Idler train', eyebrow: 'Transmission / T1-03',
    blurb: 'The middle gear reverses direction, but its tooth count does not change the final ratio.',
    how: [
      '<b>The negative example.</b> Adding the idler does not add a reduction stage. Its tooth count cancels from the end-to-end ratio.',
      '<b>Watch direction.</b> The input drives the idler backwards; the idler reverses the output again. Input and output turn the same way.',
      '<b>Load path.</b> Two tooth contacts carry the drive through the middle gear. The detail view keeps both contacts in sight.',
      '<b>Making.</b> Print all gears flat. Supply shafts, bearings and axial retainers; the grooves on top are solid timing witnesses.',
    ],
    public: {
      title: 'Idler train', eyebrow: 'Transmission / direction and ratio',
      blurb: 'An extra gear changes the route and direction of the drive without adding reduction.',
      how: [
        '<b>Count the ends.</b> Only the input and output tooth counts set the overall ratio. The middle gear is absent from that ratio.',
        '<b>Follow the marks.</b> The idler turns opposite to its neighbours. Two reversals make input and output turn the same way.',
        '<b>Making.</b> Print the gears flat and add shafts, bearings and retainers. Check both tooth contacts.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'idler between the two', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — quarter input turn', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['End-to-end ratio', D.teeth[2] + ' output teeth / ' + D.teeth[0] + ' input teeth = ' + D.ratio + ':1 reduction', 'ok'],
      ['Idler contribution', 'idler_teeth_in_ratio = ' + D.idler_teeth_in_ratio + ' — the idler tooth count cancels; no extra reduction', 'ok'],
      ['Direction', 'The idler reverses; the output reverses again and turns the same way as the input', 'ok'],
      ['Output speed', D.speed_output_per_input + ' input speed — set by the two end gears', 'ok'],
      ['Tooth counts', D.teeth.join(' / ') + ' — input / idler / output', 'ok'],
      ['Shaft separations', D.d1 + ' / ' + D.d2 + ' mm', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['input', 'idler', 'output'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [D.d1, 0, 0], span: D.d2 * 1.6, theta: -0.6, phi: 0.3 }
      : { center: [D.output_x / 2, 0, 0], span: D.output_x * 2, theta: -0.65, phi: 0.4 },
    elevationBox: '-16 -26 114 66',
    elevation: (svg, P, D) => {
      const xs = [0, D.d1, D.output_x], sweeps = [D.input_sweep, D.idler_sweep, D.output_sweep];
      let out = `<path d="M 0 0 H ${D.output_x}" stroke="var(--ink)" stroke-dasharray="2 2"/>`;
      xs.forEach((x, i) => {
        const a = (D.phases[i] + sweeps[i] * P.s / 4 + 90) * rad;
        out += `<circle cx="${x}" r="10" fill="none" stroke="var(--p${i + 3})"/>
          <path d="M ${x} 0 l ${10 * Math.cos(a)} ${-10 * Math.sin(a)}" stroke="var(--p${i + 3})"/>`;
      });
      svg.innerHTML = out + `<text x="-14" y="20" font-size="3" fill="var(--ink)">Input / reversing idler / same-way output</text>
        <text x="-14" y="28" font-size="3" fill="var(--ink)">Rotation diagram, not a section; circles are symbols.</text>
        <text x="-14" y="35" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
