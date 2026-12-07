// @lib ../torque-limiter.mesh.js
// T1-23: JAMMED=true; held ring and a bending hub through two slip/reseat events.
// Snap the WHOLE model to the nearest exported frame; rigid parts use that same frame.pose.
// Hub frames already contain tl_hub_angle() rotation and tl_beam() bending; draw untransformed.
// tl_ring_angle() is zero in this mode. Normal coupled drive is described, not animated.
// Page and SCAD sweep two scallop pitches; this is displacement control, not dynamic snapping.
// Print hub relaxed with FREE=true and ring flat. A printed coupon sets slip torque.
// Elevation is a slip-window diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['121 poses slipping and 121 driving, no overlap; pads bearing 0.100 mm', 'ok'];   // solid.sh 2026-09-22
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
  function frame(P) {
    const frames = variant(P).frames, k = Math.round(P.s * (frames.length - 1));
    return { k, pose: frames[k].pose, parts: frames[k].parts };
  }
  function bent(P, name) {
    const f = frame(P), key = (P.variant || 'default') + '/frame/' + f.k + '/' + name;
    // Frame meshes are already bent AND placed by the SCAD: never rotate them again.
    return (cache[key] || (cache[key] = MESH.geo(f.parts[name]))).clone();
  }
  const params = { s: 0, focus: 'all', clr: 0.1 };
  function pieces(P, D) {
    // tl_ring_angle(pose) = JAMMED ? 0 : 360*pose. The exported ring is already at zero.
    return [piece(1, 'hub', bent(P, 'hub'), [0, 0, 18]),
      piece(2, 'ring', part(P, 'ring').clone(), [0, 0, -18])];
  }
  function slip(P, D) {
    const s = frame(P).pose, i = s <= D.reseat_at[0] ? 0 : 1;
    const stage = s === 0 ? 'seated; first climb ahead' : s === D.reseat_at[i] ? 'reseated'
      : s < D.slip_at[i] ? 'fingers bending toward crest' : s === D.slip_at[i]
        ? 'at crest; maximum deflection' : 'past crest; returning to seat';
    return 'Slip ' + (i + 1) + ' of 2 — ' + stage;
  }
  Atlas.run({
    title: 'Torque limiter', eyebrow: 'Transmission / T1-23',
    blurb: 'A jam holds the output ring while printed fingers bend over the scallops and reseat.',
    how: [
      '<b>Jammed output.</b> The ring stays fixed. Drive carries the hub through two slip-and-reseat events; each advances it thirty degrees relative to the ring.',
      '<b>Watch the pad.</b> The fingers bend inward over each scallop crest, then return toward the next seat. These are exported shapes under displacement control, not a dynamic snap simulation.',
      '<b>Normal drive.</b> With JAMMED=false, the fingers remain seated against their loaded flanks and hub and ring turn together one-to-one. That mode is described here, not animated.',
      '<b>Making and setting.</b> Print hub and ring flat, using FREE=true for the relaxed hub. A printed coupon sets slip torque; geometry alone does not establish it.',
    ],
    public: {
      title: 'Torque limiter', eyebrow: 'Transmission / seeder protection',
      blurb: 'When the output jams, flexible fingers let the input slip to the next seat.',
      how: [
        '<b>Watch two slips.</b> The ring is held throughout. Each finger bends over a scallop crest and the hub advances thirty degrees to its next seat.',
        '<b>Normal running.</b> With no jam, the fingers stay seated and hub and ring turn together. The animation shows the jammed case.',
        '<b>Set it with a coupon.</b> Print the hub relaxed and both parts flat. A printed coupon sets the slip torque; no torque rating is claimed here.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'pad and scallops', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — two slips, output jammed', min: 0, max: 1,
        step: 1 / (MESH.data.variants.default.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported bending-hub frame.' },
    ],
    readouts: (P, D) => [
      ['Now', slip(P, D), 'ok'],
      ['Output ring', 'Held throughout both slips', 'ok'],
      ['Slip step', D.slip_step + '° to the next seat', 'ok'],
      ['Crest deflection', D.slip_deflection + ' mm from the free finger shape', 'ok'],
      ['Crest / reseat poses', D.slip_at.join(' / ') + ' — reseat at ' + D.reseat_at.join(' / '), 'ok'],
      ['Seated preload', D.preload + ' mm', 'ok'],
      ['Slip torque', 'Set by a printed coupon; no torque rating asserted', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [{ n: 1, name: 'hub', tok: '--p3', status: 'print' },
      { n: 2, name: 'ring', tok: '--p4', status: 'print' }],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => {
      // tl_hub_angle in JAMMED mode; frame the first pad's radial envelope without rebuilding it.
      const a = frame(P).pose * 2 * D.slip_step * rad;
      return P.focus === 'detail'
        ? { center: [D.inner_r * Math.cos(a), D.inner_r * Math.sin(a), 0],
            span: 20, theta: -0.7, phi: 0.18 }
        : { center: [0, 0, 0], span: D.ring_r * 2.6, theta: -0.65, phi: 0.35 };
    },
    elevationBox: '-4 -12 108 38',
    elevation: (svg, P, D) => {
      const s = frame(P).pose;
      svg.innerHTML = `<path d="M 0 0 H 100" stroke="var(--ink)"/>
        <path d="M ${D.slip_at[0] * 100} -3 V 3 M ${D.slip_at[1] * 100} -3 V 3 M ${s * 100} -5 V 5"
          stroke="var(--p3)"/>
        <text x="0" y="-7" font-size="3" fill="var(--ink)">Seat → crest → seat → crest → seat</text>
        <text x="0" y="12" font-size="3" fill="var(--ink)">Slip-window diagram, not a section.</text>
        <text x="0" y="19" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
