// @lib ../belt-tensioner.mesh.js
// T1-13 belt-tensioner: exported solids only, no regenerated or scaled belt geometry.
// Page/SCAD show loose-clamp adjustment; M4 is fixed while bracket and idler translate.
// Belt is an open moving contact coupon, not material tracking or a closed-loop simulation.
// Parallel legs measured from a fixed datum lengthen equally: take-up is 2 mm/mm.
// MEASURED 2026-09-22: solid.sh 48 poses, 0.000 mm³; idler–belt 0.200, bracket–M4 0.100 mm.
// UNVERIFIED: bearing fit, clamp friction and belt stiffness.
// Printing: bracket base down, idler axis vertical; elevation is a path diagram only.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, V = MESH.data.variants.default, cache = {};
  function num(k) {
    const m = new RegExp('(?:^|\\s)' + k + '=([-+\\d.eE]+)').exec(V.derived);
    if (!m || !Number.isFinite(+m[1])) throw new Error('Missing SCAD DERIVED: ' + k);
    return +m[1];
  }
  function part(name) { return cache[name] || (cache[name] = MESH.geo(V.parts[name])); }
  const params = { s: 0 };
  function derive() {
    return Object.fromEntries(['travel', 'takeup_per_mm', 'takeup', 'path_rest', 'path_end',
      'path_r', 'wrap', 'idler_r', 'idler_z', 'flange_r', 'tail', 'reference_length',
      'bearing_od', 'bearing_id', 'bearing_w', 'seat_d', 'axle_d', 'bolt_x', 'slot_w',
      'belt_t', 'belt_w', 'clr', 'head_gap', 'bolt_l', 'plate_l', 'backdrives_loose'].map(k => [k, num(k)]));
  }
  function pieces(P, D) {
    const shifted = name => part(name).clone().translate(P.s * D.travel, 0, 0);
    return [
      { part: 1, tag: 'bracket', geos: [shifted('bracket')], at: [0, 0, 0], explode: [0, 0, -22] },
      { part: 2, tag: 'idler', geos: [shifted('idler')], at: [0, 0, 0], explode: [0, 0, 0] },
      // Wrapped belt must jump clear of the flanges; idler is the explode datum.
      { part: 3, tag: 'belt', geos: [shifted('belt')], at: [0, 0, 0], explode: [0, 45, 0], jump: true },
      { part: 4, tag: 'M4', geos: [part('M4').clone()], at: [0, 0, 0], explode: [0, 0, 26] },
    ];
  }
  A.run({
    title: 'Belt tensioner', eyebrow: 'design-library / transmission / belt-tensioner',
    blurb: 'Move the return idler along its slot: each millimetre of adjustment takes up two millimetres of belt.',
    meta: [['INDEX', 'T1-13'], ['SOURCE', 'belt-tensioner.scad'], ['MESH GATE', 'solid.sh ✓ 48 poses — idler–belt 0.200 mm']],
    how: [
      '<b>The number.</b> This is a return-loop tensioner with parallel legs and a half-circle wrap. Moving the idler away from the fixed reference lengthens both straight legs equally; the wrapped arc keeps its length. The take-up below belongs to this layout, not every idler placement.',
      '<b>Adjustment and holding.</b> Drive shows the M4 loosened, with its axis fixed to a threaded frame mount. The slotted bracket slides under it. The frame must guide the bracket straight; a single bolt in a slot cannot prevent yaw. Tightening the M4 clamps the setting by friction, at which point the bracket stays still.',
      '<b>Tension path.</b> Adjustment consumes slack in the rest of the loop. Once slack is gone, further path length requires belt stretch and raises tension according to the actual belt stiffness. The belt pulls the idler back toward the two legs; the bearing and bracket carry that load to the clamp and frame. No force or torque rating is inferred.',
      '<b>Belt representation.</b> The smooth open coupon shows contact with the belt backside. Its ends are cut boundaries, not anchors. It translates as a contact envelope while the diagram measures length from a fixed reference plane. Rubber circulation, stretch and idler spin are not simulated.',
      '<b>Purchase and fit.</b> The bearing is a bought part, not a printed one: 22 mm outside, 8 mm bore, 7 mm wide. Its smooth seat has a retaining shoulder. The bearing, axle retainer and guided frame are omitted from these four parts and must be supplied; trial-fit the seat and axle.',
      '<b>Making.</b> Print the bracket with its underside down and the idler axis vertical. Drill/tap the axle pilot for a retaining screw and washer bearing on the inner race. The M4 is purchased hardware. The belt recovered from the printer remains unmeasured until pulled.',
    ],
    public: {
      eyebrow: 'Transmission / belt adjustment', title: 'Belt tensioner',
      blurb: 'A sliding return pulley removes slack, then a clamp holds its position.',
      meta: [['Take-up', 'Two millimetres per millimetre'], ['Adjustment', 'Loosen, slide, tighten']],
      how: [
        '<b>Watch both legs.</b> Moving the pulley lengthens the outgoing and returning belt paths together. Each millimetre of slot travel takes up two millimetres of slack in this parallel-leg layout.',
        '<b>Hold the setting.</b> Loosen the clamp to adjust, then tighten it. The frame supplies a straight guide and a threaded mounting point. A clamped bracket does not keep moving.',
        '<b>What carries the load.</b> The belt presses against the pulley, its bearing transfers force to the bracket, and the clamp holds the bracket against the frame. Removing slack is measurable; the resulting force needs the actual belt stiffness.',
        '<b>Parts to source.</b> The bearing is bought; everything around it is printed. Supply the bearing retainer and clamp screw too. Print the bracket base down and the pulley axis vertical, then check the fit.',
        '<b>The picture.</b> The short open belt represents the wrapped contact path. Its ends are not fixed anchors, and the animation does not model stretching rubber. The parts have been checked for clearance through the full adjustment; the printed fit has not yet been tested.',
      ],
    },
    params, controls: [{ key: 's', label: 'Adjust — clamp loosened', min: 0, max: 1,
      step: 0.005, affects: 'all', note: 'The bracket slides around a stationary M4. Tightening holds the chosen position.' }],
    derive, pieces,
    readouts: (P, D) => [
      ['Belt take-up per slot travel', D.takeup_per_mm.toFixed(1) + ' mm per mm', 'ok'],
      ['Adjustment / total take-up', D.travel.toFixed(1) + ' mm / ' + D.takeup.toFixed(1) + ' mm', 'ok'],
      ['Path at fixed reference: start / end', D.path_rest.toFixed(3) + ' / ' + D.path_end.toFixed(3) + ' mm', 'ok'],
      ['Wrap', D.wrap + '° — both parallel legs lengthen', 'ok'],
      ['Bearing OD / ID / width', D.bearing_od + ' / ' + D.bearing_id + ' / ' + D.bearing_w + ' mm — purchase', 'warn'],
      ['Seat / axle diameter', D.seat_d.toFixed(2) + ' / ' + D.axle_d.toFixed(2) + ' mm — trial fit', 'warn'],
      ['M4 slot / screw length', D.slot_w.toFixed(1) + ' / ' + D.bolt_l + ' mm', 'ok'],
      ['Contact gap / backlash', D.clr.toFixed(2) + ' mm / not a geared backlash rating', 'ok'],
      ['Holding behavior', D.backdrives_loose ? 'Slides when loose; stays when clamped' : 'Held', 'ok'],
      ['Print orientation', 'Bracket underside down; idler axis vertical', 'ok'],
      ['Tension force', 'Unspecified — requires belt stiffness and preload', 'warn'],
      ['Mesh verification', '48 poses, no overlap; belt and clamp bearing', 'ok'],
      ['Printed fit', 'Not yet bench-tested', 'warn'],
    ],
    parts: [{ n: 1, name: 'bracket', tok: '--p3', status: 'print' },
      { n: 2, name: 'idler', tok: '--p4', status: 'print' },
      { n: 3, name: 'belt', tok: '--p5', status: 'buy' },
      { n: 4, name: 'M4', tok: '--p6', status: 'buy' }],
    works: { touch: [['idler', 'belt'], ['bracket', 'M4']],
      moves: ['bracket', 'idler', 'belt'], stays: ['M4'] },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [-10, 0, D.idler_z / 2],
      span: D.plate_l + D.travel + D.flange_r + 15, theta: -0.6, phi: 0.6 }),
    elevationBox: '-46 -27 84 69',
    elevation: (svg, P, D) => {
      const x = P.s * D.travel, r = D.path_r, ref = -D.reference_length;
      svg.innerHTML = `<circle cx="${x}" cy="0" r="${D.idler_r}" fill="none" stroke="var(--p4)"/>
        <path d="M ${ref} ${-r} H ${x} A ${r} ${r} 0 0 1 ${x} ${r} H ${ref}"
          fill="none" stroke="var(--p5)" stroke-width="1.2"/>
        <path d="M ${ref} -24 V 24" stroke="var(--ink)" stroke-dasharray="1 1"/>
        <text x="-44" y="29" font-size="2.5" fill="var(--ink)">Dashed: fixed reference; both legs gain travel.</text>
        <text x="-44" y="35" font-size="2.5" fill="var(--ink)">Path diagram only; not a section or mesh check.</text>
        <text x="-44" y="40" font-size="2.5" fill="var(--ink)">Belt material and elasticity are not simulated.</text>`;
    },
  });
})();
