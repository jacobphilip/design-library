// @lib ../one-way-clutch.mesh.js
// T1-20: exported inner, split race, rollers and three bending leaf springs.
// Snap the WHOLE model to the nearest exported frame; rigid parts use that same frame.pose.
// Page and SCAD share the free / take-up / locked sweep; no interpolation of bent meshes.
// ow_inner(), ow_outer(), ow_q(), ow_spin() supply the rigid transforms below.
// Both race halves are held until lock_at, then turn together with the inner.
// Race halves print face-down and clamp at z=0; springs print relaxed with FREE=true.
// Elevation is a motion-window diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['181 poses, no overlap; every roller and spring bearing 0.100 mm', 'ok'];   // solid.sh 2026-09-22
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
  // Motion constants from one-way-clutch.scad: race_r, roller_r, free_sweep.
  const race_r = 20, roller_r = 3, free_sweep = 90;
  function motion(P, D) {
    const pose = frame(P).pose, rho = race_r + roller_r + D.clr;
    const inner = pose <= 0.5 ? -2 * free_sweep * pose : -free_sweep + 2 * free_sweep * (pose - 0.5);
    const outer = Math.max(0, inner + free_sweep - D.engagement_angle_deg) * (pose > 0.5 ? 1 : 0);
    const migration = race_r / (2 * rho);
    const theta = pose <= 0.5 ? Math.max(D.wide_theta, D.lock_theta + migration * inner)
      : Math.min(D.lock_theta, D.wide_theta + migration * (inner + free_sweep));
    const q = [rho * Math.cos(theta * rad), rho * Math.sin(theta * rad)];
    const spin = outer + (rho * (theta - D.lock_theta) - race_r * (inner - outer)) / roller_r;
    return { pose, inner, outer, q, spin };
  }
  function rollerPosition(q, angle) {
    const c = Math.cos(angle * rad), s = Math.sin(angle * rad);
    return [q[0] * c - q[1] * s, q[0] * s + q[1] * c];
  }
  function pieces(P, D) {
    const m = motion(P, D);
    const out = [piece(1, 'inner', part(P, 'inner').clone().rotateZ((m.inner - D.inner_angle) * rad), [0, 0, 18]),
      piece(2, 'outer-a', part(P, 'outer-a').clone().rotateZ((m.outer - D.outer_angle) * rad), [0, 0, 24]),
      piece(3, 'outer-b', part(P, 'outer-b').clone().rotateZ((m.outer - D.outer_angle) * rad), [0, 0, -24])];
    for (let i = 0; i < D.rollers; i++) {
      // one_way_roller = Rz(i*120+outer) T(ow_q) Rz(spin-outer).
      // Undo the exported centre; its initial i*120 phase is already in the mesh.
      const q0 = rollerPosition(D.roller_centre_local, i * 120 + D.outer_angle);
      const q = rollerPosition(m.q, i * 120 + m.outer);
      const geo = part(P, 'roller' + (i + 1)).clone().translate(-q0[0], -q0[1], 0)
        .rotateZ((m.spin - D.roller_spin) * rad).translate(q[0], q[1], 0);
      out.push(piece(i + 4, 'roller' + (i + 1), geo, [0, 0, 12]));
      out.push(piece(i + 7, 'spring' + (i + 1), bent(P, 'spring' + (i + 1)), [0, 0, -12]));
    }
    return out;
  }
  function windowName(P, D) {
    const s = frame(P).pose;
    return s < D.free_window[1] ? 'Free — output held' : s < D.lock_at
      ? 'Take-up — output held' : 'Locked — input and output turn together';
  }
  Atlas.run({
    title: 'One-way clutch', eyebrow: 'Transmission / T1-20',
    blurb: 'Free-wheels one way; reversal takes up the wedge clearance, then locks the output to the input.',
    how: [
      '<b>Follow a roller.</b> The inner race carries it toward the wide end during free-wheeling. On reversal its leaf spring pushes it toward the narrow wedge. Both output halves stay still until lock.',
      '<b>Load path.</b> The inner race loads the rollers against the inclined outer walls. After take-up the locked ratio is one-to-one. Friction and printed fits still require a bench check.',
      '<b>Making.</b> The race is two halves printed face-down and clamped at the centre plane with three M3 screws and nuts. Print the inner and rollers flat, and each leaf spring relaxed with FREE=true. Provide axial covers and shaft support.',
    ],
    public: {
      title: 'One-way clutch', eyebrow: 'Transmission / silent roller clutch',
      blurb: 'Rollers release in one direction and wedge tight in the other, without ratchet teeth.',
      how: [
        '<b>Free, then locked.</b> The output does not move during free-wheeling or reversal take-up. Once the rollers reach the narrow wedges, input and output turn together.',
        '<b>Watch one contact.</b> The detail view follows one roller between its bending leaf spring and the wedge wall.',
        '<b>Making.</b> The race is two halves printed face-down and clamped with three M3 screws and nuts. Print the leaf springs relaxed, then fit the shaft supports and axial covers. Check the friction lock and fits on the bench.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'roller and wedge', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — free, reverse, lock', min: 0, max: 1,
        step: 1 / (MESH.data.variants.default.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported spring frame.' },
    ],
    readouts: (P, D) => [
      ['Now', windowName(P, D), 'ok'],
      ['Free window', 's = ' + D.free_window.join(' to '), 'ok'],
      ['Take-up window', 's = ' + D.takeup_window.join(' to '), 'ok'],
      ['Locked window', 's = ' + D.locked_window.join(' to ') + ' — lock_at = ' + D.lock_at, 'ok'],
      ['Output before lock', D.free_output_travel + ' travel — does not move until lock', 'ok'],
      ['Engagement / locked ratio', D.engagement_angle_deg + '° / ' + D.locked_ratio + ':1', 'ok'],
      ['Leaf / installed preload', D.leaf_width + ' / ' + D.spring_preload + ' mm', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: MESH.data.variants.default.manifest.parts.map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays,
      motion_windows: MESH.data.variants.default.manifest.motion_windows },
    at: [0, 0, 0],
    view: (P, D) => {
      const m = motion(P, D), q = rollerPosition(m.q, m.outer);
      return P.focus === 'detail'
        ? { center: [q[0], q[1] - 2, 0], span: 19, theta: -0.7, phi: 0.18 }
        : { center: [0, 0, 0], span: 90, theta: -0.65, phi: 0.35 };
    },
    elevationBox: '-4 -12 108 38',
    elevation: (svg, P, D) => {
      const s = frame(P).pose;
      svg.innerHTML = `<path d="M 0 0 H 50 M 50 0 H ${D.lock_at * 100} M ${D.lock_at * 100} 0 H 100"
          fill="none" stroke="var(--ink)"/>
        <path d="M 50 -3 V 3 M ${D.lock_at * 100} -3 V 3 M ${s * 100} -5 V 5" stroke="var(--p3)"/>
        <text x="0" y="-7" font-size="3" fill="var(--ink)">Free → take-up → locked</text>
        <text x="0" y="12" font-size="3" fill="var(--ink)">Motion-window diagram, not a section.</text>
        <text x="0" y="19" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
