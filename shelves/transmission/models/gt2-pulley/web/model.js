// @lib ../gt2-pulley.mesh.js
// T1-12 GT2 pulley. ⚠ shape.js warns the belt is 1.4 mm, below its 2 mm floor: that IS a GT2
// belt's real thickness, so the flag is argued and not chased — the part is right, the floor is a
// rule for printed features.
// T1-12 GT2 pulley. CHOICE: default 20T; t16 export uses teeth=16; quarter-turn pose.
// SCAD owns GT2 geometry; page only clones and rigidly moves exported meshes.
// 2026-09-25 (H-04): the belt WRAPS the pulley (120°) and leaves on two tangent spans. It BENDS
// with POSE, so it is a keyframed part: the whole model snaps to the nearest of 36 exported
// frames and the pulley is turned to that same pose — every picture is a solid the gate checked.
// BOSL2 API has no GT2 profile; SCAD uses the cited droftarts/isc coordinate table.
// UNVERIFIED: D-flat and physical belt fit. Gate 2026-09-25: 0 mm³ at 36 and 71 poses (20T), 36 (16T).
// Printing: axis vertical; tap the radial pilots. Belt is a window onto purchased rubber.
// Diagram is explanatory, not a section or verification of the teeth.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, DATA = MESH.data, cache = {}, rad = Math.PI / 180;
  const GATE = ['gate ✓ — 0 mm³ at 36 and 71 poses (20T), 36 poses (16T); belt bearing 0.049 mm', 'ok'];
  function variant(name) {
    if (!DATA.variants[name]) throw new Error('Export missing: ' + name + ' (t16:teeth=16)');
    return DATA.variants[name];
  }
  function num(v, k) {
    const m = new RegExp('(?:^|\\s)' + k + '=([-+\\d.eE]+)').exec(v.derived);
    if (!m || !Number.isFinite(+m[1])) throw new Error('Missing SCAD DERIVED: ' + k);
    return +m[1];
  }
  function part(v, name) {
    const k = v + '/' + name;
    return cache[k] || (cache[k] = MESH.geo(variant(v).parts[name]));
  }
  function frame(P) {
    const frames = variant(P.variant).frames, k = Math.round(P.s * (frames.length - 1));
    return { k, pose: frames[k].pose, parts: frames[k].parts };
  }
  function bent(P, name) {
    // exported IN PLACE at its pose — already wrapped and advanced by the SCAD; never move it again
    const f = frame(P), k = P.variant + '/frame/' + f.k + '/' + name;
    return (cache[k] || (cache[k] = MESH.geo(f.parts[name]))).clone();
  }
  const params = { focus: 'all', variant: 'default', s: 0 };
  function derive(P) {
    const v = variant(P.variant);
    return Object.fromEntries(['pd', 'pitch', 'travel_rev', 'teeth', 'sweep', 'stroke', 'belt_l',
      'flange_r', 'groove_r', 'bore', 'flat', 'set_pilot', 'set_angle', 'belt_width', 'total_h',
      'wrap', 'belt_span', 'pitch_r', 'belt_in_r', 'belt_back', 'draw_clr', 'half_arc'].map(k => [k, num(v, k)]));
  }
  // the belt's outline in the xy plane: tangent points at ±wrap/2 from the bottom, spans leaving
  // along the tangent. Used for the camera and the diagram; the geometry itself is the SCAD's.
  function outline(D) {
    const h = D.wrap / 2 * rad, r = D.belt_in_r + D.belt_back;
    const tx = r * Math.sin(h), ty = -r * Math.cos(h);
    return { tx, ty, ex: tx + D.belt_span * Math.cos(h), ey: ty + D.belt_span * Math.sin(h), ymin: -r };
  }
  function pieces(P, D) {
    const f = frame(P);
    return [
      // the pulley is the datum and does not explode: lifting it while the belt stays wrapped drags
      // its teeth THROUGH the belt, which is what the probe caught at 30 %.
      { part: 1, tag: 'pulley', at: [0, 0, 0], explode: [0, 0, 0],
        geos: [part(P.variant, 'pulley').clone().rotateZ(f.pose * D.sweep * rad)] },
      // ⚠ the belt WRAPS the teeth — it cannot leave in a straight line, so it stays seated until
      // the end of its explode window (MODEL-SPEC rule 8, `jump`). Without it the probe finds the
      // pulley inside the belt at 10 % explode, and it is right to.
      { part: 2, tag: 'belt', at: [0, 0, 0], explode: [0, -14, 0], jump: true,
        geos: [bent(P, 'belt')] },
    ];
  }
  A.run({
    title: 'GT2 pulley', eyebrow: 'design-library / transmission / gt2-pulley',
    blurb: 'A toothed pulley with the belt wrapped a third of the way round it: rotary motion becoming belt travel.',
    meta: [['INDEX', 'T1-12'], ['PROJECT', 'drawing robot'], ['GATE', '0 mm³ / 36 poses, 2026-09-25']],
    how: [
      '<b>Purpose.</b> Drives the drawing robot’s rail carriage. Tooth pitch sets travel per revolution; the wrapped belt shows the teeth seated in their grooves and leaving square on the spans.',
      '<b>Assembly.</b> The D-bore fits the recorded stepper shaft diameter. Measure the actual flat before printing. Tap the two radial pilots for set screws; the flanges retain the belt across its width.',
      '<b>Profile.</b> BOSL2 has no GT2 profile in its published API. The SCAD records the published groove coordinates and the clearance added to them. A wrapped tooth is the groove’s own construction turned with the pulley; the belt is a bought part, so its land face is drawn 0.05 mm off the pulley. Physical belt fit still needs checking.',
      '<b>Making.</b> Print with the pulley axis vertical. The belt is a window onto purchased rubber, not a rigid printable replacement. Measure a salvaged pulley&rsquo;s tooth count and bore rather than assuming them.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / GT2 pulley', title: 'GT2 pulley',
      blurb: 'A toothed pulley for 2 mm-pitch belt, with the belt shown wrapped round it and leaving on two spans.',
      meta: [['Pitch', '2 mm'], ['Teeth', '20'], ['Bore', '5 mm with a flat']],
      how: [
        '<b>What it is for.</b> Driving a belt without slip — the arrangement inside most printers and plotters, where position has to survive being pushed by hand.',
        '<b>Why the belt is drawn wrapped.</b> A pulley alone cannot be checked, and a straight length of belt cannot be checked honestly either: these teeth are not a rolling profile, so a straight rack of them crosses the pulley’s lands halfway between grooves. A real belt bends round the pulley with each tooth seated, and that is what is drawn — the wrap and the two spans leaving it — so the engagement is something a machine can measure at every step of the turn.',
        '<b>What to watch.</b> A witness notch on the belt’s back and one on the flange: a quarter turn of the pulley carries the notch five teeth along the belt. The bore has a flat for the motor shaft and two set screws at right angles; the flat carries the torque, the screws only stop the pulley walking along the shaft.',
        '<b>Making it.</b> Printed flanges keep the belt on. This one is meant to be printed, and it prints with a known limit: the lands between the belt grooves are finer than two passes of a 0.4 mm nozzle, so the teeth come out soft. The tooth root is also the weak direction in a printed pulley, which is why a metal pulley is worth buying for anything that runs all day.',
      ],
    },
    params, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } }, { label: 'the teeth', set: { focus: 'detail' } }],
        note: 'Camera only — the detail view looks along the leaving span from its toothed side, where the teeth entering the flange gap and the pitch are countable.' },
      { type: 'choice', key: 'variant', label: 'Pulley teeth', affects: 'all', options: [
        { label: '20T', set: { variant: 'default' } }, { label: '16T', set: { variant: 't16' } },
      ], note: 'Each choice requires its own SCAD export; dimensions are never scaled.' },
      { key: 's', label: 'Drive', min: 0, max: 1, step: 1 / (DATA.variants.default.frames.length - 1), affects: 'all',
        note: 'A quarter revolution. The belt bends, so the whole model snaps to one of 36 exported frames — each one a solid the gate checked.' },
    ],
    derive, pieces,
    readouts: (P, D) => [
      ['Pitch diameter', D.pd.toFixed(3) + ' mm', 'ok'],
      ['Belt pitch', D.pitch.toFixed(2) + ' mm', 'ok'],
      ['Travel per revolution', D.travel_rev.toFixed(2) + ' mm', 'ok'],
      ['Wrap / teeth in mesh', D.wrap.toFixed(0) + '° / ' + (D.teeth * D.wrap / 360).toFixed(1), 'ok'],
      ['Belt width', D.belt_width.toFixed(1) + ' mm', 'ok'],
      ['D-bore / chosen flat depth', D.bore.toFixed(1) + ' / ' + D.flat.toFixed(2) + ' mm', 'warn'],
      ['Tap pilot / separation', D.set_pilot.toFixed(1) + ' mm / ' + D.set_angle + '°', 'ok'],
      ['Frame', (frame(P).k + 1) + ' of ' + variant(P.variant).frames.length + ' — pose ' + frame(P).pose.toFixed(3), 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [{ n: 1, name: 'pulley', tok: '--p3', status: 'print' },
      { n: 2, name: 'belt', tok: '--p4', status: 'buy' }],
    works: { touch: [['pulley', 'belt']], moves: ['pulley', 'belt'], stays: [] },
    at: [0, 0, 0],
    // ⚠ 2026-09-22: the vision gate returned LOOK — it could not see the belt in the teeth from above.
    // ⚠ 2026-09-25: the wrapped belt sits INSIDE the flange radius, so from anywhere near the axis a
    // flange hides it (the first render of the wrap showed one span and a flange). The whole view now
    // sits low in front of the rim, where the wrap and both spans read as a V under the pulley; the
    // detail view looks along the exit span from its inner side, where the span teeth march into the
    // flange gap and the pitch is countable. Camera only; no geometry changes.
    view: (P, D) => {
      const o = outline(D);
      return P.focus === 'detail'
        ? { center: [0.6 * o.tx + 0.4 * o.ex, 0.6 * o.ty + 0.4 * o.ey, 0], span: D.belt_span * 1.4, theta: 1.75, phi: 1.2 }
        : { center: [0, (o.ey + o.ymin) / 2, D.total_h / 6], span: Math.max(2 * o.ex, D.total_h) + 6, theta: -1.25, phi: 1.05 };
    },
    elevationBox: '-24 -20 52 42',
    elevation: (svg, P, D) => {
      const o = outline(D), h = D.wrap / 2 * rad, r = D.pitch_r;
      // pitch circle, the wrapped arc of pitch line and the two tangent spans; y up in the model is
      // y down here, so the wrap sits under the circle as it does in the model
      const ax = r * Math.sin(h), ay = r * Math.cos(h);
      const sx = D.belt_span * Math.cos(h), sy = D.belt_span * Math.sin(h);
      svg.innerHTML = `<circle cx="0" cy="0" r="${r}" fill="none" stroke="var(--p3)"/>
        <path d="M ${-ax - sx} ${ay - sy} L ${-ax} ${ay} A ${r} ${r} 0 0 0 ${ax} ${ay} L ${ax + sx} ${ay - sy}" fill="none" stroke="var(--p4)"/>
        <text x="-23" y="-16" font-size="1.7" fill="var(--ink)">Pitch diagram only — wrap ${D.wrap.toFixed(0)}°, pose ${frame(P).pose.toFixed(2)}. Not a section or tooth verification.</text>`;
    },
  });
})();
