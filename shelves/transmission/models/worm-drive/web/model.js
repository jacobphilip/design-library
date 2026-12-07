// @lib ../worm-drive.mesh.js
// T1-09: single-start worm, 1:30; flank load passes to the wheel bore, frame takes worm thrust.
// Mesh exported and gated at $fn=64; the $fn=128 solid exceeds the page's vertex limit.
// CHOICE: page sweeps 4.25 worm turns (1530 degrees), wheel +51 degrees; SCAD sweeps one turn.
// worm_drive_worm(): Rx(-90)*Rz(theta), hence rotate the exported Y-axis worm by Ry(theta).
// worm_drive_wheel(): T(centres,0,0)*Rz(phase+theta/ratio); its 3-degree phase is already baked in.
// Partial final turn and solid witness cuts distinguish s=0, 0.5 and 1; motion is rigid only.
// CHOICE: focus is an elevated view from +X/+Y onto the worm thread in the wheel's teeth.
// Self-locking is conditional on friction, unmeasured in DERIVED; geometry cannot prove it.
// Print the worm lying, axis horizontal (the owner, 2026-10-12): clean flanks; it rests on its thread crests.
// Harder material for worm, replaceable wheel printed flat. Elevation is a diagram, not verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['121 poses, no overlap; bearing gap 0.041 mm (checked at the resolution shown)', 'ok'];   // solid.sh 2026-09-23, $fn=64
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
  const params = { s: 0, focus: 'all', clr: MESH.data.variants.default.manifest.clr };
  function motion(P, D) { return P.s * 4.25 * D.worm_sweep * rad; }
  function pieces(P, D) {
    const theta = motion(P, D);
    // POSE=0 exports already contain Rx(-90) and the wheel's mating phase.
    // Separate radially for explode so the enveloping teeth disengage.
    return [piece(1, 'worm', part(P, 'worm').clone().rotateY(theta), [-28, 0, 0]),
      piece(2, 'wheel', part(P, 'wheel').clone().translate(-D.centres, 0, 0)
        .rotateZ(theta / D.ratio).translate(D.centres, 0, 0), [28, 0, 0])];
  }
  Atlas.run({
    title: 'Worm drive', eyebrow: 'Transmission / T1-09',
    blurb: 'A large reduction in one step for a lifting mechanism: a single thread drives a slow wheel, with self-locking conditional on friction.',
    how: [
      '<b>One start, thirty teeth.</b> Thirty worm turns produce one wheel turn on a perpendicular shaft. The worm flank carries the load into the wheel teeth and output bore; the frame must react the worm thrust.',
      '<b>Follow the contact.</b> Focus shows the worm thread inside the wheel’s enveloping teeth. Drive sweeps four and a quarter worm turns, giving a visible 51° wheel turn. The small witness holes are features of the exported solids.',
      '<b>Self-locking is conditional.</b> The shallow lead angle permits it, but friction must prevent the wheel from driving the worm backwards. The source records no measured friction and no verified self-locking; this geometry is not a certified lifting brake.',
      '<b>Making.</b> Print the worm lying on its side, axis horizontal, so the thread flanks come out clean. It rests on the bed only along its thread crests, so slice it with a brim or supports. Use the harder material for the worm and make the softer wheel replaceable; print the wheel flat.',
      '<b>Assembly.</b> Provide shafts, thrust bearings and axial retention, and check the printed fit. The two part colours distinguish the input worm from the output wheel; they do not specify material hardness.',
    ],
    public: {
      title: 'Worm drive', eyebrow: 'Transmission / lifting mechanism',
      blurb: 'A single thread turns a thirty-tooth wheel: a large reduction in one step, with resistance to back-driving that depends on friction.',
      how: [
        '<b>Slow output.</b> Thirty worm turns give one wheel turn. The shafts are perpendicular, and the frame carries the worm’s thrust.',
        '<b>Watch the thread.</b> The close view shows the worm thread in the wheel’s teeth. Drive covers four and a quarter worm turns and 51° of wheel movement, so the reduction is visible.',
        '<b>Self-locking.</b> The lead angle permits self-locking, but geometry cannot prove the friction needed to hold a load. Friction and self-locking are unverified; back-driving remains possible. This is not a certified lifting brake.',
        '<b>Printing is part of the design.</b> The worm prints lying on its side, so its thread flanks come out clean. It rests on the bed only along its thread crests and needs a brim or supports. Print the worm in the harder material and let the softer wheel be the replaceable one. Print the wheel flat.',
        '<b>Support the shafts.</b> Add thrust bearings and axial retention, then check the printed running fit.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'worm thread in the teeth', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — 4¼ worm turns', min: 0, max: 1, step: 0.005, affects: 'all',
        note: '1530° about the worm’s Y axis gives +51° about the wheel’s Z axis.' },
    ],
    readouts: (P, D) => [
      ['Ratio / reduction', D.starts + ':' + D.teeth + ' — ' + D.ratio + ':1 reduction', 'ok'],
      ['Lead angle', D.lead_angle_deg.toFixed(2) + '°', 'ok'],
      ['SELF-LOCKING', 'Lead angle permits it; geometry cannot prove friction. Friction unmeasured; self-locking unverified.', 'warn'],
      ['Friction condition', 'Simple model: effective friction coefficient > ' + D.mu_effective_threshold.toFixed(5), 'warn'],
      ['Wheel per worm turn', D.wheel_sweep + '°', 'ok'],
      ['Centre distance', D.centres + ' mm', 'ok'],
      ['Wheel starting phase', D.phase + '° — retained in the exported mesh', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['worm', 'wheel'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [D.worm_pitch_diameter / 2, 0, 3], span: 36, theta: 0.65, phi: 0.65 }
      : { center: [D.centres / 2, 0, 0], span: 115, theta: 0.8, phi: 0.6 },
    elevationBox: '-26 -40 114 101',
    elevation: (svg, P, D) => {
      const r = D.wheel_pitch_diameter / 2, w = D.worm_pitch_diameter;
      const length = variant(P).parts.worm.span[1], a = motion(P, D) / D.ratio;
      svg.innerHTML = `<rect x="${-w / 2}" y="${-length / 2}" width="${w}" height="${length}"
          fill="none" stroke="var(--p3)"/>
        <path d="M 0 -27 V 27 M 0 0 H ${D.centres}" fill="none" stroke="var(--ink)" stroke-dasharray="2 2"/>
        <circle cx="${D.centres}" r="${r}" fill="none" stroke="var(--p4)"/>
        <path d="M ${D.centres} 0 L ${D.centres + r * Math.cos(a)} ${-r * Math.sin(a)}"
          stroke="var(--p4)"/>
        <text x="-20" y="-31" font-size="3" fill="var(--p3)">Worm axis Y</text>
        <text x="${D.centres - 14}" y="-34" font-size="3" fill="var(--p4)">Wheel axis Z</text>
        <text x="-23" y="39" font-size="3" fill="var(--ink)">Single start ${D.starts}:${D.teeth}; wheel ${D.wheel_sweep}° per worm turn.</text>
        <text x="-23" y="46" font-size="3" fill="var(--ink)">Pitch / motion diagram, not a section.</text>
        <text x="-23" y="53" font-size="3" fill="var(--ink)">Not mesh verification or proof of self-locking.</text>`;
    },
  });
})();
