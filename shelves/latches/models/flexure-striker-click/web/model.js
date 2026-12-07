// L5-14 — flexure striker, snap-lid container: separate catch and shell-striking tongue.
// Choice: lift-off lid; exposed hook and broad, offset striker on the front wall.
// Load +Z: hook's upper shoulder bears against the keeper's lower face.
// A lid-mounted cocking finger holds the striker outward until vertical overlap ends.
// Then the independent tongue slaps the front shell; the catch releases silently first.
// Flexure tips rotate about their roots; real beams curve, these angles are chords.
// Defaults: clr .20 mm, holding overlap 1.60 mm; overlapAt ~.15, clickAt .61.
// Mould route: separate profile inserts drawn along Y (hook/keeper) and Z (striker).
// Side action N for that assembled route; PL around profiles, off holding/impact lands.
// Shell/lid draw Z at their open rims; integral blind rim would need a different tool.
// Force and sound level unknown; root attachment detail/draft await manufacturing CAD.
// Review stays in the response: the brief permits edits to this model file only.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, L: 32, W: 48, H: 24, wall: 2.5, floor: 2.4,
    lidT: 2.6, skirt: 3.2, skT: 1.6, ov: 1.6, hookW: 10, hookY: -12,
    drop: 10, ht: 1.5, beamT: 1.6, lipW: 3.2, lipH: 2.4,
    strL: 20, strT: 1.6, strH: 8, strDrop: 6.4, rootY: 20,
    strOffset: 2.8, neckL: 4, headL: 5, rootPad: 2.5,
    ribW: 5, ribY: 2.4, contactFrac: 0.85, strike: 2.8,
    phiMax: 28, flexEnd: 0.4, liftMax: 8 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
  const rotate = ([x, z], a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  function xz(pts, w, y) {
    return A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y + w, 0);
  }
  function hookProfile(p, d) {
    return [[-p.beamT, 0], [0, 0], [0, -p.drop],
      [d.tipX, -p.drop], [d.tipX, -p.drop + p.ht], [-p.beamT, -p.drop + p.ht]];
  }
  function strikerProfile(p) {
    // Broad vertical leaf, offset from the shell; only its root and hammer toe touch.
    const t = p.strT, o = p.strOffset, l = p.strL;
    return [[0, 0], [t, 0], [o + t, -p.neckL], [o + t, -l],
      [0, -l], [0, -l + p.headL], [o, -l + p.headL], [o, -p.neckL]];
  }
  function derive(p) {
    const c = p.clr, maxPhi = p.phiMax * Math.PI / 180;
    const tipX = -p.beamT - c - p.ov, tipZ = -p.drop + p.ht;
    const rootX = p.L + p.lipW + c + p.beamT;
    // Exact intersection of the rotating shoulder's innermost corner with the rim edge.
    const releasePhi = Math.asin(-(c + p.beamT) / Math.hypot(tipX, tipZ)) - Math.atan2(tipX, -tipZ);
    const overlapAt = p.flexEnd * releasePhi / maxPhi;
    const phi = maxPhi * clamp(p.s / p.flexEnd);
    const lift = p.liftMax * clamp((p.s - p.flexEnd) / (1 - p.flexEnd));
    const clickAt = p.flexEnd + (1 - p.flexEnd) * p.strike / p.liftMax;
    const fired = p.s >= clickAt - 1e-9;
    const cock = Math.atan2(p.ribW, p.strL * p.contactFrac);
    const angle = fired ? 0 : cock;
    const strTop = p.H - p.strDrop;
    const camY = p.rootY - p.strL * p.contactFrac;
    const shoulder = rotate([tipX, tipZ], phi);
    const gap = rootX + shoulder[0] - (p.L + p.lipW);
    return { c, rootX, tipX, phi, lift, clickAt, overlapAt, fired, angle, strTop, camY, gap,
      lipZ: p.H + tipZ + c, falseClick: clickAt < overlapAt,
      hear: fired && p.s - clickAt < 0.01,
      fullMargin: rootX + rotate([tipX, tipZ], maxPhi)[0] - p.L - p.lipW };
  }
  function event(p, d) {
    if (d.falseClick) return 'FALSE CLICK — striker precedes catch release';
    if (d.hear) return 'CLICK — independent striker hits shell';
    return p.s < d.overlapAt ? 'HOLDING · silent' : !d.fired ? 'catch clear · still silent' : 'released · striker already fired';
  }
  function pieces(p, d) {
    const t = p.wall, y = -p.W / 2, cube = A.cube;
    const shell = [cube(p.L, p.W, p.floor, 0, y, 0),
      cube(t, p.W, p.H - p.floor, 0, y, p.floor),
      cube(t, p.W, p.H - p.floor, p.L - t, y, p.floor),
      cube(p.L - 2 * t, t, p.H - p.floor, t, y, p.floor),
      cube(p.L - 2 * t, t, p.H - p.floor, t, p.W / 2 - t, p.floor)];
    const lid = [cube(p.L + 2 * (d.c + p.skT), p.W + 2 * (d.c + p.skT), p.lidT,
      -d.c - p.skT, y - d.c - p.skT, p.H),
      // Local catch attachment: the rest of the front edge exposes the striker below.
      cube(d.rootX - p.L, p.hookW, p.lidT, p.L, p.hookY - p.hookW / 2, p.H),
      cube(p.L + d.c + p.skT, p.skT, p.skirt, -d.c - p.skT, p.W / 2 + d.c, p.H - p.skirt),
      cube(p.L + d.c + p.skT, p.skT, p.skirt, -d.c - p.skT, y - d.c - p.skT, p.H - p.skirt),
      cube(p.skT, p.W + 2 * d.c, p.skirt, -d.c - p.skT, y - d.c, p.H - p.skirt),
      // Finger ends at the cocked tongue's inner edge; its bottom lifts above the tongue at clickAt.
      cube(p.ribW, p.ribY, p.strDrop + p.strike, p.L, d.camY - p.ribY, d.strTop - p.strike)];
    const hook = xz(hookProfile(p, d), p.hookW, p.hookY - p.hookW / 2)
      .rotateY(-d.phi).translate(d.rootX, 0, p.H);
    const striker = A.extrude(A.poly(strikerProfile(p)), p.strH)
      .rotateZ(d.angle).translate(p.L, p.rootY, d.strTop - p.strH);
    return [
      { part: 1, tag: 'container with open cavity', geos: shell, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'lift-off lid and cocking finger', geos: lid, at: [0, 0, d.lift], explode: [0, 0, p.H + p.skirt] },
      { part: 3, tag: 'external retaining hook', geos: [hook], at: [0, 0, d.lift], explode: [0, -p.W, 0], jump: true },
      { part: 4, tag: 'keeper shoulder', geos: [cube(p.lipW, p.hookW, p.lipH,
        p.L, p.hookY - p.hookW / 2, d.lipZ)], at: [0, 0, 0], explode: [0, -p.W / 2, 0], jump: true },
      { part: 5, tag: 'independent shell striker', geos: [striker,
        cube(p.strT, p.rootPad, p.strH, p.L, p.rootY, d.strTop - p.strH)],
        at: [0, 0, 0], explode: [0, 0, p.H * 2], jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const X = x => 14 + x * 2.5, Z = z => 126 - z * 2.5;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => `${X(x)},${Z(z)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const hk = hookProfile(p, d).map(pt => { const q = rotate(pt, d.phi); return [q[0] + d.rootX, q[1] + p.H + d.lift]; });
    // Separate plan inset shows the sideways striker slap; the main section is through the hook.
    const plan = pts => pts.map(([x, y]) => `${207 + (x - p.L) * 4},${40 + (p.rootY - y) * 4}`).join(' ');
    const tongue = strikerProfile(p).map(pt => { const q = rotate(pt, d.angle); return [p.L + q[0], p.rootY + q[1]]; });
    svg.setAttribute('viewBox', '0 0 300 170');
    svg.innerHTML = `<g>
      ${poly(rect(0, 0, p.L, p.floor), '--p3')}
      ${poly(rect(0, p.floor, p.wall, p.H - p.floor), '--p3')}
      ${poly(rect(p.L - p.wall, p.floor, p.wall, p.H - p.floor), '--p3')}
      ${poly(rect(p.L, d.lipZ, p.lipW, p.lipH), '--p6')}
      ${poly(rect(-d.c - p.skT, p.H + d.lift, d.rootX + d.c + p.skT, p.lidT), '--p4')}
      ${poly(hk, '--p5')}
      <path d="M162 55 v-20 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <polygon points="${plan(rect(p.L - p.wall, 0, p.wall, p.W / 2))}" fill="var(--p3)"/>
      <polygon points="${plan(rect(p.L, p.rootY, p.strT, p.rootPad))}" fill="var(--p1)"/>
      <polygon points="${plan(rect(p.L, d.camY - p.ribY, p.ribW, p.ribY))}" fill="var(--p4)" opacity="${d.fired ? '.2' : '1'}"/>
      <polygon points="${plan(tongue)}" fill="var(--p1)" stroke="var(--ink)" stroke-width=".4"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · lid load +Z</text>
      <text x="186" y="26" font-size="9" fill="var(--ink)">PLAN · striker → shell</text>
      <text x="8" y="145" font-size="9" fill="var(--ink)">Catch ${d.overlapAt.toFixed(2)} · audible slap ${d.clickAt.toFixed(2)}</text>
      <text x="8" y="162" font-size="9" fill="var(--ink)">${event(p, d)}</text></g>`;
  }
  Atlas.run({
    title: 'Flexure striker click', eyebrow: 'design-library / latches / flexure-striker-click',
    blurb: 'A hook holds the lid. A separate tongue beside it hits the shell: release the hook, lift the lid, then hear the striker.',
    meta: [['Row', 'L5-14'], ['Exemplar', 'snap-lid container'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift +Z seats the hook’s upper shoulder against the keeper underside. The independent striker carries no lid load.',
      '<b>Stroke.</b> Pull the hook outward first, then lift the lid vertically. Its cocking finger clears the broad tongue beside the catch: the hammer toe snaps sideways into the shell. Root rotations stand in for curved flexures; the instantaneous snap is shown as a jump.',
      '<b>Assembly.</b> Profile inserts attach to the lid and shell at their roots; the keeper mounts on the front wall. Explode separates these coupon pieces. Attachment details belong in manufacturing CAD.',
      '<b>Print.</b> Put the shell floor and lid outer face on the bed. Print the hook and keeper on a Y end face, the striker on its broad Z face; keep flexure length in the layer plane. Watch root fatigue and finger-edge wear.',
      '<b>Colour.</b> Shell --p3 Overture red PETG; lid --p4 Overture white PETG; hook --p5 Overture green PETG; keeper --p6 Overture black PETG; striker --p1 Anycubic grey PETG. Separate pieces let you tune sound without changing the catch.'
    ],
    public: {
      title: 'Flexure striker', eyebrow: 'Moraine Works / latches / flexure striker',
      blurb: 'The catch holds the lid. An independent tongue hits the shell a moment after release. That second event is the click you hear.',
      meta: [['Mechanism', 'separate striker tongue'], ['Hold', 'hook under keeper'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Tune the sound separately from the holding shoulder; wear in the striker need not disable the catch.',
        '<b>Operation.</b> Flex the external hook outward and lift the lid. A finger on the lid clears the separate tongue, allowing its hammer toe to slap the shell. The offset leaf stays visible beside the catch even after impact.',
        '<b>Two events.</b> Catch clearance is silent. The later shell impact is the audible click. Both times follow the displayed contact geometry.',
        '<b>Making it.</b> Print the shell floor and lid outer face down, profile inserts on their end faces, and the striker flat. Keep flexure length in the layer plane and inspect roots for fatigue.',
        '<b>Scope.</b> This coupon uses separate inserts and root rotations to explain flexure motion. Attachment details, sound level, force and life still need physical development.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Flex the hook, lift the lid, then release the independent striker.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Skirt clearance and hook-to-keeper running clearance.', affects: 'all' },
      { key: 'ov', label: 'Hook overlap', min: 0.6, max: 2.8, step: 0.1, unit: ' mm', note: 'Actual shoulder overlap under the keeper; changes the silent release time.', affects: 'all' },
      { key: 'strike', label: 'Cocking finger engagement', min: 1, max: 5, step: 0.1, unit: ' mm', note: 'Vertical travel before the finger clears the striker; changes only the audible event.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 170',
    readouts: (p, d) => [
      ['Catch release', 'overlap lost at ' + d.overlapAt.toFixed(2) + ' · silent', d.overlapAt >= p.flexEnd ? 'warn' : 'ok'],
      ['Striker slap (what you hear)', 'CLICK at ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK' : 'catch first · striker later', d.falseClick ? 'warn' : 'ok'],
      ['Event', event(p, d), d.falseClick ? 'warn' : 'ok'],
      ['Hook / keeper', d.gap < 0 ? (-d.gap).toFixed(2) + ' mm overlap' : d.gap.toFixed(2) + ' mm clear', 'ok'],
      ['Full-release margin', d.fullMargin.toFixed(2) + ' mm', d.fullMargin <= d.c ? 'warn' : 'ok'],
      ['Striker impact gap', ((p.strL - p.headL) * Math.sin(d.angle)).toFixed(2) + ' mm · ' + (d.fired ? 'toe on shell' : 'cocked away from shell'), 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Load / land', '+Z · upper hook shoulder on keeper underside', 'ok']
    ],
    works: { touch: [['external', 'keeper'], ['lift-off', 'container']], moves: ['lift-off', 'external', 'independent'], stays: ['container', 'keeper'] },
    parts: [
      { n: 1, name: 'Container with cavity', tok: '--p3' },
      { n: 2, name: 'Lid and cocking finger', tok: '--p4' },
      { n: 3, name: 'Hook — the catch', tok: '--p5' },
      { n: 4, name: 'Keeper shoulder', tok: '--p6' },
      { n: 5, name: 'Independent striker tongue', tok: '--p1' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'coupon mm' })),
    view: { center: [24, 0, 16], span: 68, theta: 0.18, phi: 1.22 }
  });
})();
