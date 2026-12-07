// M13 — Bayonet quarter-turn; INDEX A5-09; no seed. Dimensions in mm, 2026-09-16.
// Choice: complete round shells, two straight approach ramps and flat home lands.
// Home is locked; Open first turns the rigid cap back 90 degrees, then lifts it.
// Explode holds the cap fixed; Open supplies the prerequisite quarter-turn and lift.
// Detent flex is not animated. Round shells use the Batch 2 tube exception.
// Defaults: lug 4 wide × 2 high; 0.20 side/roof gap, 0.20 radial envelope gap.
// Spigot-to-track 0.20; lid-to-rim 0.20; bottom gap 0.20; shell wall 3.
(function () {
  const A = Atlas, TAU = 2 * Math.PI;
  const P = { radius: 12, wall: 3, height: 16, base: 3, lid: 3,
    lug: 3, lug_w: 4, lug_h: 2, lug_z: 8, root: 1,
    ramp_len: 8, rise: 2, bump: 0.5, bump_w: 2, clr: 0.20, open: 0 };
  const circle = r => Array.from({ length: 64 }, (_, i) => [r * Math.cos(i * TAU / 64), r * Math.sin(i * TAU / 64)]);
  function derive(P) {
    const ri = Math.hypot(P.radius + P.lug, P.lug_w / 2) + P.clr;
    const ro = Math.hypot(ri, P.ramp_len) + P.wall;
    const x = P.radius + P.clr, end = P.lug_w / 2 + P.clr;
    const roof = P.lug_z + P.lug_h + P.clr, top = P.height + P.clr;
    const wall = Math.min(P.wall, P.lid, P.base, P.height - roof - P.rise);
    return { ri, ro, x, end, roof, top, wall, capture: P.lug - P.clr,
      radial: ri - Math.hypot(P.radius + P.lug, P.lug_w / 2),
      good: wall >= 2 && P.lug > P.clr && P.ramp_len > end + P.bump_w,
      angle: P.open > 0 ? -Math.PI / 2 : 0 };
  }
  function pieces(P, D) {
    const cap = [A.extrude(A.poly(circle(D.ro)), P.lid, D.top),
      A.tube(P.radius, P.radius - P.wall, D.top - P.base - P.clr, 0, 0, P.base + P.clr)];
    const body = [A.extrude(A.poly(circle(D.ro)), P.base),
      A.tube(D.ro, D.ri, P.height - P.base, 0, 0, P.base)];
    for (const angle of [0, Math.PI]) {
      cap.push(A.cube(P.lug + P.root, P.lug_w, P.lug_h,
        P.radius - P.root, -P.lug_w / 2, P.lug_z).rotateZ(angle));
      const ramp = [[-P.ramp_len, D.roof + P.rise], [-D.end, D.roof],
        [D.end, D.roof], [D.end, P.height], [-P.ramp_len, P.height]];
      body.push(A.extrude(A.poly(ramp), D.ri - D.x + P.wall / 2)
        .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(D.x, 0, 0).rotateZ(angle));
      body.push(A.cube(D.ri - D.x + P.wall / 2, P.wall, P.height - P.lug_z,
        D.x, D.end, P.lug_z).rotateZ(angle));
      const bump = [[-D.end - P.bump_w, D.roof + P.rise], [-D.end, D.roof],
        [-D.end - P.bump_w / 2, D.roof - P.bump]];
      body.push(A.extrude(A.poly(bump), D.ri - D.x + P.wall / 2)
        .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(D.x, 0, 0).rotateZ(angle));
    }
    return [
      { part: 1, stage: 0, tag: 'cap and two lugs', geos: cap.map(g => g.rotateZ(D.angle)), at: [0, 0, P.open], explode: [0, 0, 0] },
      { part: 2, stage: 0, tag: 'body, ramps and detents', geos: body, at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, P, D) {
    const bits = [], lift = P.open;
    const rect = (x, z, w, h, tok) => bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    svg.setAttribute('viewBox', `${-D.ro-4} ${-D.top-P.lid-lift-8} ${2*D.ro+8} ${D.top+P.lid+lift+18}`);
    rect(-D.ro, 0, 2 * D.ro, P.base, '--p4');
    for (const s of [-1, 1]) {
      rect(s < 0 ? -D.ro : D.ri, P.base, D.ro-D.ri, P.height-P.base, '--p4');
      rect(s < 0 ? -D.ri : D.x, D.roof, D.ri-D.x, P.height-D.roof, '--p4');
      rect(s < 0 ? -P.radius : P.radius-P.wall, P.base+P.clr+lift, P.wall, D.top-P.base-P.clr, '--p3');
      if (!lift) rect(s < 0 ? -P.radius-P.lug : P.radius-P.root, P.lug_z, P.lug+P.root, P.lug_h, '--p3');
    }
    rect(-D.ro, D.top+lift, 2*D.ro, P.lid, '--p3');
    bits.push(`<text x="${-D.ro}" y="6" font-size="2.4" fill="var(--ink)">XZ · ${lift ? 'unlocked, lifted' : 'turned home'} · roof gap ${P.clr.toFixed(2)}</text>`);
    svg.innerHTML = bits.join('');
  }
  const how = [
    '<b>Release.</b> Explode holds the cap still because release needs a quarter turn. Open shows the unlocked rotation and lift.',
    '<b>For removable covers.</b> Two lugs under the roof lands resist withdrawal. The stops take turning load; the detents discourage backing off. This is not a pressure seal.',
    '<b>Assembly.</b> Put the lugs in the two clear quadrants, lower along −z, then turn 90° counterclockwise viewed from above. The ramps guide the lugs under the lands; the cap flexes past the bumps. Default is turned home.',
    '<b>Pulling apart.</b> Open first places the cap in its unlocked orientation and lifts it. Explode keeps the cap stationary: reverse the quarter-turn before pulling a real cap. Flex and rotation during release are not animated.',
    '<b>PETG.</b> Print the cap crown on the bed, skirt upward; print the body base down and support the internal ramp roofs. Remove support scars at the detents. Lug roots and thin roofs can split across layers. Pine is unsuitable for these small flexing bumps.',
    '<b>Colour.</b> Cap is Overture red PETG (<code>--p3</code>); body is Overture white PETG (<code>--p4</code>). The red lugs remain visibly part of the cap when separated.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Cap and body each in their own colour, so the lugs read as part of the cap when the two are apart.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title: 'Bayonet quarter-turn', eyebrow: 'projects / shop / joinery-catalogue / bayonet-quarter-turn',
    blurb: 'Two lugs, two ramps, one quarter-turn. The red cap starts <b>turned home</b> inside the white body.',
    meta: [['Index', 'A5-09'], ['Fit', '0.20 mm at home'], ['State', 'design · display geometry']], how,
    public: { title: 'Bayonet quarter-turn', eyebrow: 'Moraine Works / joinery / bayonet quarter-turn',
      blurb: 'A cover that locks with a short turn. Two tabs slide under ledges; small bumps help keep the cover closed.',
      meta: [['Joint', 'Two-lug bayonet'], ['Material', 'PETG coupon'], ['Pose', 'Locked']], how: howPub },
    params: P,
    controls: [
      { key: 'radius', label: 'Spigot radius', min: 10, max: 16, step: 1, unit: ' mm', affects: 'all', note: 'Sets the cap skirt; the body follows the lug envelope.' },
      { key: 'wall', label: 'Shell wall', min: 1.5, max: 4, step: 0.5, unit: ' mm', affects: 'all', note: 'Thicker walls resist flex; below 2 mm warns.' },
      { key: 'lug', label: 'Lug projection', min: 2, max: 5, step: 0.5, unit: ' mm', affects: 'all', note: 'Overlap under each roof land is projection minus clearance.' },
      { key: 'rise', label: 'Ramp rise', min: 1, max: 4, step: 0.5, unit: ' mm', affects: 'all', note: 'Approach relief before the flat home land; too much thins the roof.' },
      { key: 'bump', label: 'Detent depth', min: 0.25, max: 0.8, step: 0.05, unit: ' mm', affects: 'all', note: 'Extra flex needed to cross the bump when turning.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Gap at roof, stop, rim, base and the radial lug envelope.' },
      { key: 'open', label: 'Unlock and lift — view only', min: 0, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Any positive value turns back 90° before lifting; dimensions stay fixed.' }
    ],
    derive, pieces,
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Lug envelope / bore Ø', (2*(D.ri-P.clr)).toFixed(2)+' / '+(2*D.ri).toFixed(2)+' mm', 'ok'],
      ['Remaining wall / roof', D.wall.toFixed(2)+' mm', D.good ? 'ok' : 'warn'],
      ['Retaining overlap', D.capture.toFixed(2)+' mm', D.capture >= 1.5 ? 'ok' : 'warn'],
      ['Detent flex beyond gap', Math.max(0, P.bump-P.clr).toFixed(2)+' mm', P.bump > P.clr ? 'ok' : 'warn'],
      ['Assembles along', '−z, then 90° CCW; flex past detent', D.good ? 'ok' : 'warn'],
      ['Pose', P.open ? 'unlocked and lifted' : 'turned home']
    ],
    parts: [
      { n: 1, name: 'cap', dims: 'crown, skirt and two lugs', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'body', dims: 'two ramps, stops and detent bumps', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [0, 0, P.height/2], span: D.ro*3, theta: -0.9, phi: 0.95 }),
    elevation, elevationBox: '-26 -30 52 40'
  });
})();
