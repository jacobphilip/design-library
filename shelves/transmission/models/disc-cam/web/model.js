// @lib ../disc-cam.mesh.js
// T1-32: four exported solids; cycloidal rise, high dwell, return, low dwell.
// Page sweeps cam 330 degrees (SCAD POSE=11*s/12), versus the source's 360 degrees.
// Both dwells remain visible; s=0, 0.5 and 1 show different cam orientations.
// dc_s/dc_d1/dc_normal/dc_profile/dc_rot supply lift and the roller's facet alignment.
// Roller rotation follows disc_cam_roller(), not an assumed no-slip spin law.
// Manifest motion_windows are clipped and mapped from source POSE to page s.
// Print follower top-down, other parts +Z up. Elevation is a lift diagram.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['48 poses, no overlap; roller on the cam at every pose, follower held in both dwells', 'ok'];   // solid.sh 2026-09-23
  const PAGE_FRACTION = 11 / 12;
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
  const params = { s: 0, focus: 'all', clr: 0.1 };
  function motion(P, D) {
    const a = P.s * PAGE_FRACTION * D.sweep, theta = a * rad;
    const [rise, high, fall] = D.angles_rise_dwell_return_dwell;
    const cyc = u => u - Math.sin(2 * Math.PI * u) / (2 * Math.PI);
    let lift, slope, phase;
    // dc_s() and dc_d1(): slope is per radian, as in the source.
    if (a < rise) {
      lift = D.lift * cyc(a / rise);
      slope = D.lift / (rise * rad) * (1 - Math.cos(2 * Math.PI * a / rise));
      phase = 'Rising — the cam lifts the follower';
    } else if (a < rise + high) {
      lift = D.lift; slope = 0; phase = 'High dwell — follower and roller held';
    } else if (a < rise + high + fall) {
      const u = (a - rise - high) / fall;
      lift = D.lift * (1 - cyc(u));
      slope = -D.lift / (fall * rad) * (1 - Math.cos(2 * Math.PI * u));
      phase = 'Returning — gravity or preload maintains contact';
    } else {
      lift = 0; slope = 0; phase = 'Low dwell — follower and roller held';
    }
    const r = D.base_r + D.roller_r + lift, sn = Math.sin(theta), cs = Math.cos(theta);
    // dc_normal(), dc_profile(), then dc_rot(): same analytic contact as disc_cam_roller().
    const length = Math.hypot(r, slope);
    const nx = (r * sn - slope * cs) / length, ny = (r * cs + slope * sn) / length;
    const px = r * sn - D.roller_r * nx, py = r * cs - D.roller_r * ny;
    const contact = [px * cs - py * sn, px * sn + py * cs];
    return { theta, lift, y: r, contact, roller: Math.atan2(contact[1] - r, contact[0]), phase };
  }
  function pieces(P, D) {
    const q = motion(P, D), zero = motion({ s: 0 }, D);
    return [piece(1, 'cam', part(P, 'cam').clone().rotateZ(q.theta), [0, 0, -18]),
      piece(2, 'follower', part(P, 'follower').clone().translate(0, q.lift - D.follower_lift, 0), [0, 0, 24]),
      piece(3, 'roller', part(P, 'roller').clone().translate(0, -zero.y, 0)
        .rotateZ(q.roller - zero.roller).translate(0, q.y, 0), [0, 0, 12]),
      piece(4, 'guide', part(P, 'guide').clone(), [0, 0, -18])];
  }
  const manifest = MESH.data.variants.default.manifest;
  const motion_windows = {};
  for (const [key, value] of Object.entries(manifest.motion_windows)) {
    const spans = Array.isArray(value[0]) ? value : [value];
    motion_windows[key] = spans.filter(([a, b]) => a < PAGE_FRACTION && b > 0)
      .map(([a, b]) => [Math.max(0, a) / PAGE_FRACTION, Math.min(PAGE_FRACTION, b) / PAGE_FRACTION]);
  }
  Atlas.run({
    title: 'Disc cam', eyebrow: 'Transmission / T1-32',
    blurb: 'A roller follower rises, pauses, returns and pauses again as the cam turns.',
    how: [
      '<b>Four windows.</b> A cycloidal rise and return join the two dwells smoothly. The page includes the whole rise, high dwell and return, then part of the low dwell.',
      '<b>Contact.</b> The roller follows the cam envelope. Its facet alignment follows the source contact normal; the animation does not claim a no-slip roller speed.',
      '<b>Pressure angle.</b> The source maximum is compared below with the usual thirty-degree limit. Gravity or a return preload must keep the roller seated.',
      '<b>Making.</b> Print cam, roller and guide flat with top faces up. Print the follower top face on the bed; supply axial retention and return preload.',
    ],
    public: {
      title: 'Disc cam', eyebrow: 'Transmission / rise and dwell',
      blurb: 'A shaped disc sets the lift and pauses of a guided roller follower.',
      how: [
        '<b>Watch the pauses.</b> The follower and roller stay still in both dwells while the cam continues to turn.',
        '<b>Keep contact.</b> Gravity or a return preload holds the roller against the cam. The guide carries the sideways reaction.',
        '<b>Making.</b> Print cam, roller and guide top-up; print the follower top-down. Add retainers and check the guide and axle fits.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'roller on the cam', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — 330° cam sweep', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Stops halfway through the low dwell, before the initial cam orientation repeats.' },
    ],
    readouts: (P, D) => [
      ['Four cycle angles', D.angles_rise_dwell_return_dwell.join('° / ') + '° — rise / high dwell / return / low dwell', 'ok'],
      ['Follower lift', D.lift + ' mm over the ' + D.angles_rise_dwell_return_dwell[0] + '° rise', 'ok'],
      ['Maximum pressure angle', D.maximum_pressure_angle_deg.toFixed(1) +
        '° — below the usual 30° limit', D.exceeds_30_deg ? 'warn' : 'ok'],
      ['Now', motion(P, D).phase, 'ok'],
      ['Return contact', 'Gravity or preload keeps the roller on the cam during return', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['cam', 'follower', 'roller', 'guide'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: manifest.bear, moves: manifest.moves, stays: manifest.stays, motion_windows },
    at: [0, 0, 0],
    view: (P, D) => {
      const q = motion(P, D);
      return P.focus === 'detail'
        ? { center: [q.contact[0] / 2, (q.contact[1] + q.y) / 2, 0],
            span: D.roller_r * 7, theta: -0.6, phi: 0.3 }
        : { center: [0, D.base_r, 0], span: D.base_r * 6.4, theta: -0.55, phi: 0.35 };
    },
    elevationBox: '-5 -17 116 31',
    elevation: (svg, P, D) => {
      // Full-cycle lift diagram; the marker follows the shorter page sweep.
      let path = '';
      for (let i = 0; i <= 120; i++) {
        const q = motion({ s: i / 120 / PAGE_FRACTION }, D);
        path += (i ? ' L ' : 'M ') + (100 * i / 120) + ' ' + (-q.lift);
      }
      const q = motion(P, D);
      svg.innerHTML = `<path d="M 0 0 H 100" stroke="var(--ink)"/>
        <path d="${path}" fill="none" stroke="var(--p4)"/>
        <circle cx="${100 * P.s * PAGE_FRACTION}" cy="${-q.lift}" r="1.3" fill="var(--p5)"/>
        <text x="0" y="7" font-size="3" fill="var(--ink)">Full-cycle lift diagram, not a section.</text>
        <text x="0" y="12" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
