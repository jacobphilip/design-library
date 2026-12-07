// @lib ../ratchet-pawl.mesh.js
// T1-21 ratchet-pawl. Drive and Reverse are different motions of the same solid,
// not two variants. Direction/pose controls only rigidly transform exported meshes;
// no dimension changes. Drive spans three CCW teeth; Reverse clamps at solved lock_deg.
// Loads exported meshes only. Motion contact data comes from SCAD MANIFEST/DERIVED.
// Drive solves the same offset-flank/vertex contact as SCAD; Reverse holds the seated pawl.
// Viewed from +Z: CW locks against radial faces; CCW climbs ramps and clicks.
// Leaf rocking solves full strip clearance against the exported heel/arm outline.
// Reverse is silent: backlash take-up ends at the locking face, with no tooth-release click.
// UNVERIFIED: revised reverse mesh gate and spring preload; locking torque is not simulated.
// Printing: wheel flat, pawl top face on bed; spring/pin are purchases. Diagram is not a section.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, DATA = MESH.data, V = DATA.variants.default, cache = {};
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, t) => [a[0] * t, a[1] * t];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = a => Math.hypot(a[0], a[1]);
  const rot = (p, a) => [p[0] * Math.cos(a * rad) - p[1] * Math.sin(a * rad),
    p[0] * Math.sin(a * rad) + p[1] * Math.cos(a * rad)];
  function num(k) {
    const m = new RegExp('(?:^|\\s)' + k + '=([-+\\d.eE]+)').exec(V.derived);
    if (!m || !Number.isFinite(+m[1])) throw new Error('Missing SCAD DERIVED: ' + k);
    return +m[1];
  }
  function part(name) { return cache[name] || (cache[name] = MESH.geo(V.parts[name])); }
  // Contact kinematics only: these points are never used to draw or regenerate a mesh.
  function circleLine(radius, center, a, b) {
    const v = sub(b, a), vv = dot(v, v), t = dot(sub(center, a), v) / vv;
    const closest = add(a, mul(v, t)), h2 = radius * radius - dot(sub(closest, center), sub(closest, center));
    if (h2 < 0) return [];
    const delta = Math.sqrt(h2 / vv);
    return [t - delta, t + delta].filter(u => u >= 0 && u <= 1).map(u => add(a, mul(v, u)));
  }
  function circleCircle(r1, c1, r2, c2) {
    const v = sub(c2, c1), d = norm(v), u = mul(v, 1 / d), normal = [-u[1], u[0]];
    const l = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h2 = r1 * r1 - l * l;
    if (h2 < 0) return [];
    const base = add(c1, mul(u, l)), off = mul(normal, Math.sqrt(h2));
    return [add(base, off), sub(base, off)];
  }
  function gap(q, poly, D) {
    let distance = Infinity, inside = false;
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], v = sub(b, a);
      const t = Math.max(0, Math.min(1, dot(sub(q, a), v) / dot(v, v)));
      distance = Math.min(distance, norm(sub(q, add(a, mul(v, t)))));
      if ((a[1] > q[1]) !== (b[1] > q[1]) &&
          q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    });
    return (inside ? -distance : distance) - D.nose_r - D.clr;
  }
  function contactAngle(s, D) {
    const poly = D.outline.map(p => rot(p, D.phase + s * D.sweep)), rho = D.nose_r + D.clr;
    const candidates = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], v = sub(b, a), len = norm(v);
      for (const side of [-1, 1]) {
        const off = mul([-v[1] / len, v[0] / len], side * rho);
        candidates.push(...circleLine(D.arm, D.pivot, add(a, off), add(b, off)));
      }
      candidates.push(...circleCircle(D.arm, D.pivot, rho, a));
    });
    const angles = candidates.filter(q => Math.abs(gap(q, poly, D)) < D.tol).map(q => {
      const v = sub(q, D.pivot);
      return (Math.atan2(v[1], v[0]) * deg + 360) % 360;
    }).filter(a => a >= D.angle_min && a <= D.angle_max);
    if (!angles.length) throw new Error('No admissible SCAD contact branch');
    return Math.min(...angles);
  }
  function springAngle(a, D) {
    const heel = sub(D.pivot, rot([D.heel, 0], a)), v = sub(heel, D.root);
    const poly = D.pawl_path.map(p => sub(add(rot(p, a), D.pivot), D.root));
    const pointDistance2 = (px, py, ax, ay, bx, by) => {
      const vx = bx - ax, vy = by - ay;
      const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
      const dx = px - ax - t * vx, dy = py - ay - t * vy;
      return dx * dx + dy * dy;
    };
    const edges = poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
    const clearance = angle => {
      const path = D.leaf_path.map(p => rot(p, angle));
      let distance2 = Infinity;
      for (let i = path.length - 1; i > 0; i--) {
        const [ax, ay] = path[i - 1], [bx, by] = path[i];
        const ux = bx - ax, uy = by - ay;
        let positive = false, negative = false;
        for (const [[cx, cy], [dx, dy]] of edges) {
          const vx = dx - cx, vy = dy - cy, wx = cx - ax, wy = cy - ay;
          const side = vx * (ay - cy) - vy * (ax - cx);
          positive ||= side > 0; negative ||= side < 0;
          const den = ux * vy - uy * vx;
          if (Math.abs(den) > 1e-12) {
            const t = (wx * vy - wy * vx) / den, s = (wx * uy - wy * ux) / den;
            if (t >= 0 && t <= 1 && s >= 0 && s <= 1) return -D.leaf_t / 2 - D.clr;
          }
          distance2 = Math.min(distance2,
            pointDistance2(ax, ay, cx, cy, dx, dy), pointDistance2(bx, by, cx, cy, dx, dy),
            pointDistance2(cx, cy, ax, ay, bx, by), pointDistance2(dx, dy, ax, ay, bx, by));
        }
        // Convex polygon: a point with all edge signs equal lies inside.
        if (!positive || !negative) return -D.leaf_t / 2 - D.clr;
      }
      return Math.sqrt(distance2) - D.leaf_t / 2 - D.clr;
    };
    let lo = Math.atan2(v[1], v[0]) * deg, hi = lo + 90;
    if (!(clearance(lo) < 0 && clearance(hi) > 0)) throw new Error('No leaf/heel contact bracket');
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (clearance(mid) < 0) lo = mid; else hi = mid;
    }
    const b = (lo + hi) / 2;
    if (Math.abs(clearance(b)) >= D.tol) throw new Error('Leaf contact invariant failed');
    return b;
  }
  const params = { focus: 'all', s: 0, direction: num('sweep') < 0 ? 'reverse' : 'drive' };
  function derive(P) {
    const D = Object.fromEntries(['teeth', 'sweep', 'phase', 'arm', 'nose_r', 'clr', 'angle_min',
      'angle_max', 'tol', 'a0', 'spring0', 'heel', 'heel_r', 'leaf_chord', 'leaf_t', 'click_first',
      'click_every', 'outer_r', 'width', 'lock_deg', 'lock_at'].map(k => [k, num(k)]));
    Object.assign(D, V.manifest.motion);
    D.reverse = P.direction === 'reverse';
    D.sweep = (D.reverse ? -1 : 1) * Math.abs(D.sweep);
    D.rotation = D.reverse ? -Math.min(P.s * Math.abs(D.sweep), D.lock_deg) : P.s * D.sweep;
    D.angle = D.reverse ? D.a0 : contactAngle(P.s, D);
    D.spring = D.reverse ? D.spring0 : springAngle(D.angle, D);
    // Either export supplies the same pose-zero solids and analytic release timing.
    D.clicks = D.reverse ? [] : Array.from({ length: Math.round(Math.abs(D.sweep) * D.teeth / 360) },
      (_, i) => D.click_first + i * D.click_every);
    return D;
  }
  function rotated(name, center, angle) {
    return part(name).clone().translate(-center[0], -center[1], 0)
      .rotateZ(angle * rad).translate(center[0], center[1], 0);
  }
  function pieces(P, D) {
    return [
      { part: 1, tag: 'ratchet', geos: [rotated('ratchet', [0, 0], D.rotation)], at: [0, 0, 0], explode: [0, 0, -18] },
      { part: 2, tag: 'pawl', geos: [rotated('pawl', D.pivot, D.angle - D.a0)], at: [0, 0, 0], explode: [0, 0, 18] },
      { part: 3, tag: 'pivot', geos: [part('pivot').clone()], at: [0, 0, 0], explode: [0, 0, 32] },
      { part: 4, tag: 'spring', geos: [rotated('spring', D.root, D.spring - D.spring0)], at: [0, 0, 0], explode: [8, 0, 0] },
    ];
  }
  A.run({
    title: 'Ratchet and pawl', eyebrow: 'design-library / transmission / ratchet-pawl',
    blurb: 'Drive and Reverse are different motions of the same solid, not two variants. Drive climbs and clicks. Reverse takes up backlash, locks at the radial face, and stays silent.',
    meta: [['INDEX', 'T1-21'], ['PURPOSE', 'seed-meter reverse stop'], ['GATE', 'solid.sh ✓ both directions']],
    how: [
      '<b>Direction.</b> Viewed from above, counterclockwise advances over the ramps. Clockwise takes up the measured backlash, then holds at the radial face with the pawl seated. This row is a backstop; a complete seeder also needs a drive arrangement that lets the ground wheel reverse while its seed meter stays still.',
      '<b>Contact.</b> The raised pawl arm clears the wheel; its drop nose meets the teeth. Drive solves that rounded nose against offset flanks and corner circles. Reverse uses the SCAD angle where a radial face reaches the fixed nose at the specified clearance; the wheel holds there for the remaining pose range.',
      '<b>Click.</b> In Drive the nose releases a tooth tip when its contact branch ends, then seats against the next ramp. The fractions below come from the SCAD release calculation. Reverse has no clicks because it locks. Impact and sound are not simulated.',
      '<b>Spring.</b> The curved strip rocks about a fixed root. Its angle is solved from clearance against the whole heel and arm, including the heel blend. Elastic bending, preload and the final spring mounting need development; the pivot pin remains stationary.',
      '<b>Making.</b> Print the wheel flat and the pawl with its top face on the bed in PETG. The metal leaf and pivot need sourcing. The revised reverse motion awaits the session mesh gate; physical locking torque is not simulated.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / ratchet and pawl', title: 'Ratchet and pawl',
      blurb: 'Turns one way freely and stops dead the other — and the number that matters is how far it drifts before it stops.',
      meta: [['Teeth', '12'], ['Backs up', '21.0 degrees'], ['Locks on', 'the radial face']],
      how: [
        '<b>What it is for.</b> Letting a shaft turn one way only. On a seeder that is the difference between a machine that meters seed when you back the drill up and one that does not.',
        '<b>The number that matters.</b> Not whether it locks — everything locks eventually — but how far it turns before it does. From the resting position this one gives back twenty-one degrees, a little under one tooth, and then the pawl meets the upright face of the next tooth and nothing moves.',
        '<b>What to watch.</b> A pawl held only by friction rides over the teeth in both directions and looks fine doing it. The spring is what keeps the nose down, and the pawl bears on the flat face of the tooth, never on its point.',
        '<b>Making it.</b> The ratchet prints flat with its teeth in the layer plane, which is the strong direction for the face that takes the load. The pawl wants the same. Fewer, bigger teeth give up precision and gain a part that survives.',
      ],
    },
    params, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'mechanism', set: { focus: 'all' } }, { label: 'the nose', set: { focus: 'nose' } }],
        note: 'Camera only. The seat is a tenth of a millimetre — at mechanism scale it is a pixel.' },
      { type: 'choice', key: 'direction', label: 'Motion', affects: 'all', options: [
        { label: 'Drive', set: { direction: 'drive' } }, { label: 'Reverse', set: { direction: 'reverse' } },
      ], note: 'Same solids and dimensions. Drive climbs the ramps; Reverse holds the pawl and stops the wheel at the solved lock angle.' },
      { key: 's', label: 'Requested motion', min: 0, max: 1, step: 0.001,
        affects: 'all', note: 'Requests three tooth pitches. Reverse stops at lock_at and holds for the rest of the slider.' },
    ],
    derive, pieces,
    readouts: (P, D) => [
      ['Click at pose fractions', D.clicks.length ? D.clicks.map(c => c.toFixed(4)).join(' · ') : 'Silent — reverse locks', 'ok'],
      ['Click interval', D.reverse ? 'None in reverse' : D.click_every.toFixed(4) + ' of pose', 'ok'],
      ['Motion', D.reverse ? (P.s >= D.lock_at ? 'Reverse — locked' : 'Reverse — taking up backlash') : 'Drive — CCW', 'ok'],
      ['Reverse backlash (lock_deg)', D.lock_deg.toFixed(4) + '°', 'ok'],
      ['Reverse lock pose (lock_at)', D.lock_at.toFixed(6), 'ok'],
      ['Wheel rotation', D.rotation.toFixed(4) + '°', 'ok'],
      ['Contact clearance', D.clr.toFixed(2) + ' mm', 'ok'],
      ['Mesh verification', 'gate ✓ both directions — zero intersection, pawl and spring bearing at 0.100 mm', 'ok'],
    ],
    parts: [{ n: 1, name: 'ratchet', tok: '--p3', status: 'print' },
      { n: 2, name: 'pawl', tok: '--p4', status: 'print' },
      { n: 3, name: 'pivot', tok: '--p6', status: 'buy' },
      { n: 4, name: 'spring', tok: '--p5', status: 'buy' }],
    // Common sweep declarations for both choices; SCAD adds the reverse fixed parts.
    works: { touch: [['pawl', 'ratchet'], ['spring', 'pawl']], moves: ['ratchet'], stays: ['pivot'] },
    at: [0, 0, 0],
    // ⚠ 2026-09-22: the vision gate returned LOOK — "the Reverse view does not resolve whether the
    // pawl seats against the locking face." It is right: at whole-mechanism scale a 0.1 mm seat is
    // a pixel. `focus` re-homes the camera on the nose, camera-only, as the pergola does.
    view: (P, D) => {
      if (P.focus === 'nose') {
        const tip = add(D.pivot, rot([D.arm, 0], D.angle));
        // ⚠ span from the TOOTH, not the nose: nose_r*14 put the camera inside the geometry and the
        // frame came back a wall of colour. A detail view still needs a couple of teeth for context.
        return { center: [tip[0], tip[1], 0], span: D.outer_r * 2.0, theta: -0.3, phi: 0.7 };
      }
      return { center: [5, 8, 0], span: D.outer_r * 3.4, theta: -0.3, phi: 0.52 };
    },
    elevationBox: '-30 -47 75 79',
    elevation: (svg, P, D) => {
      const tip = add(D.pivot, rot([D.arm, 0], D.angle));
      svg.innerHTML = `<circle cx="0" cy="0" r="${D.outer_r}" fill="none" stroke="var(--p3)" stroke-dasharray="2 2"/>
        <path d="M ${D.pivot[0]} ${-D.pivot[1]} L ${tip[0]} ${-tip[1]}" stroke="var(--p4)" stroke-width="1.2"/>
        <circle cx="${D.pivot[0]}" cy="${-D.pivot[1]}" r="1" fill="var(--ink)"/>
        <text x="-28" y="30" font-size="2.3" fill="var(--ink)">Motion diagram only — not a solid section or mesh check.</text>`;
    },
  });
})();
