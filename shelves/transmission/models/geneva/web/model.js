// @lib ../geneva.mesh.js
// T1-22: exported driver and cross; page and SCAD use the full cycle sweep.
// geneva_driver_angle() and geneva_cross_angle() define every rigid transform.
// Cross held outside [0.375,0.625], including both dwell windows in the contract.
// Initial page pose is slot entry, chosen to make the focus view immediately useful.
// Print cross flat, driver disc down. Elevation is a motion diagram, not a section.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['96 poses over a full turn, no overlap; cross held in both dwells', 'ok'];   // solid.sh 2026-09-22, cycle sweep with motion_windows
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
  const params = { s: 0.375, focus: 'all', clr: 0.1 };
  function motion(P, D) {
    const driver = 360 * P.s + D.driver_angle;
    const cross = P.s <= D.index_from ? D.cross_angle : P.s >= D.index_to ? D.index_deg :
      Math.atan2(-D.pin_orbit * Math.sin(driver * rad),
        D.centres - D.pin_orbit * Math.cos(driver * rad)) / rad + D.index_deg / 2;
    return { driver, cross, x: D.pin_orbit * Math.cos(driver * rad), y: D.pin_orbit * Math.sin(driver * rad) };
  }
  function pieces(P, D) {
    const q = motion(P, D);
    return [piece(1, 'driver', spin(P, 'driver', 0, 0, q.driver - D.driver_angle), [0, 0, -22]),
      piece(2, 'cross', spin(P, 'cross', D.centres, 0, q.cross - D.cross_angle), [0, 0, 22])];
  }
  Atlas.run({
    title: 'Geneva', eyebrow: 'Transmission / T1-22',
    blurb: 'Seeder singulation: one driver turn indexes the cross, then holds it still.',
    how: [
      '<b>Dwell is the point.</b> The output does not move for three quarters of every turn. The raised locking arc bears against a concave flank during this dwell.',
      '<b>Indexing.</b> The pin enters a radial slot and turns the cross through the short index window. Its angle follows the source atan2 constraint, not a linear ramp.',
      '<b>Making.</b> Print the cross flat and driver disc down. Supply shaft couplings and axial retention. The cross cannot back-drive the driver during dwell.',
    ],
    public: {
      title: 'Geneva', eyebrow: 'Transmission / seeder singulation',
      blurb: 'A rotating pin advances a seed plate in steps, with a long pause between them.',
      how: [
        '<b>Watch the pause.</b> The locking arc holds the cross still between pin engagements. Most of each turn is dwell.',
        '<b>Watch entry.</b> The detail camera frames the pin as it enters the slot. Move Drive through the index window to see the cross advance.',
        '<b>Making.</b> Print cross flat and driver disc down; fit shafts and axial retainers before checking the running fit.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'pin enters slot', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — one full cycle', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Starts at slot entry. The cross is held before and after indexing.' },
    ],
    readouts: (P, D) => [
      ['Dwell', (D.dwell_fraction * 100) + ' % of every turn the output does not move', 'ok'],
      ['Index', D.index_deg + '° per driver turn', 'ok'],
      ['Index window', 's = ' + D.index_from + ' to ' + D.index_to, 'ok'],
      ['Now', P.s > D.index_from && P.s < D.index_to ? 'Pin drives the slot' : 'Held by the locking arc', 'ok'],
      ['Centres / pin orbit', D.centres + ' / ' + D.pin_orbit + ' mm', 'ok'],
      ['Radial clearance', D.clr + ' mm — dwell still has physical lash', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [{ n: 1, name: 'driver', tok: '--p3', status: 'print' },
      { n: 2, name: 'cross', tok: '--p4', status: 'print' }],
    // Preserve both physical claims; a checker must evaluate stays only in its windows.
    works: { touch: [['driver', 'cross']], moves: ['driver', 'cross'], stays: ['cross'],
      motion_windows: MESH.data.variants.default.manifest.motion_windows },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [D.pin_orbit * Math.cos(D.entry_angle * rad), D.pin_orbit * Math.sin(D.entry_angle * rad), 0],
          span: D.pin_orbit, theta: -0.6, phi: 0.25 }
      : { center: [D.centres / 3, 0, 0], span: D.centres * 2.9, theta: -0.55, phi: 0.4 },
    elevationBox: '-36 -36 112 82',
    elevation: (svg, P, D) => {
      const q = motion(P, D);
      svg.innerHTML = `<circle r="${D.pin_orbit}" fill="none" stroke="var(--p3)" stroke-dasharray="2 2"/>
        <path d="M 0 0 L ${q.x} ${-q.y} L ${D.centres} 0" fill="none" stroke="var(--ink)"/>
        <circle cx="${q.x}" cy="${-q.y}" r="${D.pin_r}" fill="var(--p3)"/>
        <circle cx="${D.centres}" cy="0" r="${D.cross_r}" fill="none" stroke="var(--p4)"/>
        <text x="-34" y="37" font-size="3" fill="var(--ink)">Index / dwell diagram, not a section.</text>
        <text x="-34" y="43" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
