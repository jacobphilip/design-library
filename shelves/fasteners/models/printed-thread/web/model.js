// @lib ../printed-thread.mesh.js
// F1-01 F1-02 F1-03 F1-04 F1-05 F1-06 F1-07 printed-thread — exported solids only (printed-thread.scad owns every dimension; SOLID-SPEC).
// Seven prebuilt solids, one per row; the Thread choice swaps the mesh, never a dimension. Page mesh exported at $fn=48 (BOSL2's
// thread sweep has no separate slice count — $fn sets both the round and the helix steps); the gate ran the same SCAD at 96.
// Tension +Z on the head through the flanks into the nut; the buttress carries it on its square flank. Tool: 8 mm hex key (ISO 2936,
// bought) on +Z into the head's socket — nothing stands above the face, so access is open; first: nothing comes off.
// Service slider — at zero in service, key parked 20 mm up · 0–.3 key drops into the socket · .3–.7 screw and key turn OUT through the gate's
// TURNS (the SCAD's POSE 1→0: rot = 360·turns·u CCW from above, lift = lead·turns·u) · .7–.85 the same helix on to turns_out,
// where the tip clears the face (the quarter-turn plug lifts straight up instead: its drop reversed) · .85–1 both lift 8 mm clear.
// Every move is a rigid transform of the exported mesh: meshes are exported at POSE 0, so the page rotates by (rot − rot0) about Z
// and translates by (lift − lift0). The stretch past TURNS is the page probe's to check, not solid.sh's.
// Clearance: the nut groove is the screw tooth pushed CLR = 0.15 mm out along every edge normal — per flank, not radial $slop.
// The gate's bear figure below is that clearance measured on the mesh at POSE 0. No fit has been printed; the coupon decides.
// Print: symmetric screws head-down (-z: the socket bridges 8 mm), nuts bore-up (+z); the buttress plug tip-down and its housing
// upside down so the square flank is a floor. The elevation is a profile detail drawn from DERIVED, not a cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses × 7 solids, 0 mm³ between screw, nut and key; flanks bearing at 0.13–0.20 mm against 0.15 declared; every nut, housing, screw and coupon passes the print screen (the buttress plug under its shoulder)', 'ok'];   // solid.sh + prints.py 2026-09-25
  const NAMES = { default: 'Metric M16 × 2 — ISO 68-1 (F1-01)', trapezoid: 'Trapezoidal Tr16 × 4 — ISO 2901 (F1-02)',
    acme: 'ACME 5/8-8 — ASME B1.5 (F1-03)', round: 'Round Rd16 — DIN 405 (F1-04)', buttress: 'Buttress plug — DIN 513 analogue (F1-05)',
    'two-start': 'Two-start service plug, Tr16 × 8 P4 (F1-06)', interrupted: 'Quarter-turn plug, interrupted Tr16 × 4 (F1-07)' };
  const PARK = 20;
  const win = (s, a, b) => Math.max(0, Math.min(1, (s - a) / (b - a)));
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function variant(P) { return MESH.data.variants[P.variant] || MESH.data.variants.default; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g))
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    const s = P.s, a = win(s, 0, .3), b = win(s, .3, .7), c = win(s, .7, .85), e = win(s, .85, 1);
    D.rot0 = D.interrupted ? 90 : 360 * D.turns; D.lift0 = D.interrupted ? D.lead / 4 : D.stroke;     // where the SCAD exported the screw (POSE 0)
    if (D.interrupted) { D.rot = 90 * b; D.lift = (D.lead / 4) * b + (D.thread_len + 0.5 - D.lead / 4) * c + 8 * e; }
    else { const t = D.turns * b + (D.turns_out - D.turns) * c; D.rot = 360 * t; D.lift = D.lead * t + 8 * e; }
    D.keyUp = PARK * (1 - a); D.engaged = Math.max(0, Math.min(D.h, D.thread_len - D.lift));
    D.turnsNow = D.rot / 360; D.wallLines = D.wall / 0.4;
    return D;
  }
  function part(P, name) { const key = (P.variant || 'default') + '/' + name; return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name])); }
  const params = { s: 0, variant: 'default', clr: 0.15 };
  function pieces(P, D) {
    const rad = (D.rot - D.rot0) * Math.PI / 180, dz = D.lift - D.lift0;
    return [
      { part: 1, tag: 'nut', geos: [part(P, 'nut').clone()], at: [0, 0, 0], explode: [0, 0, -30], stage: 1 },
      { part: 2, tag: 'screw', geos: [part(P, 'screw').clone().rotateZ(rad).translate(0, 0, dz)], at: [0, 0, 0], explode: [0, 0, 40], stage: 0, jump: true },
      { part: 3, tag: 'key', geos: [part(P, 'key').clone().rotateZ(rad).translate(0, 0, dz + D.keyUp)], at: [0, 0, 0], explode: [0, 0, 75], stage: 0 },
    ];
  }
  const how = [
    '<b>Five thread forms, one body.</b> The same M16-ish screw and nut carry the ISO metric V, the ISO trapezoid, the ASME ACME, the DIN 405 round and a buttress, so the forms can be compared on one page. The screws are BOSL2\'s own threaded rods; the nut is the same profile with every edge pushed 0.15 mm out along its normal — a clearance per flank, which a radial slop is not: a radial gap reaches a 15° trapezoid flank as a quarter of itself.',
    '<b>Service.</b> An 8 mm hex key comes down onto the socket, then the screw turns out with it — the slider is the screw\'s own helix, so what you see is the lead: two millimetres a turn on the metric, four on the trapezoid, eight on the two-start plug, where a turn and a half is out. The quarter-turn plug drops in through two bored gaps and locks with a 90° turn; the slider turns it back and lifts it straight out.',
    '<b>Which form for a print.</b> The V is the fastener thread and the one every slicer meets; the trapezoid and ACME carry load on shallow flanks and back-drive less; the round thread has no sharp root and tolerates a dirty thread and a fat line; the buttress carries a pull on one square flank, which is why its housing prints upside down so that flank is a floor rather than a three-millimetre ceiling.',
    '<b>Unverified, and what decides it.</b> Nothing here has been printed. The gate proves the geometry — zero overlap through the turn, flanks bearing at the declared clearance — not the fit. The coupon is three nuts of the chosen form at 0.10, 0.15 and 0.20 mm clearance, marked with one, two and three dots, and a stub of the screw to try in them.',
  ];
  const publicHow = [
    '<b>Five thread forms, one body.</b> The same M16-size screw and nut carry the ISO metric V, the ISO trapezoid, the ASME ACME, the DIN 405 round and a buttress. The nut is the screw profile pushed 0.15 mm out along every edge — a clearance per flank, not a radial slop.',
    '<b>Service.</b> An 8 mm hex key drops onto the socket and the screw turns out with it along its own helix, so the slider shows the lead: two millimetres a turn on the metric, eight on the two-start plug. The quarter-turn plug drops through two bored gaps and locks with a 90° turn.',
    '<b>Which form for a print.</b> The V is the fastener thread; trapezoid and ACME carry load on shallow flanks; the round form tolerates dirt and a fat line; the buttress holds a pull on one square flank, and its housing prints upside down so that flank is a floor.',
    '<b>Unverified.</b> Nothing here has been printed. The gate proves the geometry, not the fit; a three-clearance coupon decides that.',
  ];
  // the thread profile, as the SCAD writes it (pitch units, crest at 0) — for the detail drawing only
  function profile(pr) {
    if (pr === 'metric') { const d = Math.cos(Math.PI / 6) * 5 / 8, c = 1 / 8; return [[-.5, -d], [-d / Math.sqrt(3) - c / 2, -d], [-c / 2, 0], [c / 2, 0], [d / Math.sqrt(3) + c / 2, -d], [.5, -d]]; }
    if (pr === 'buttress') return [[-.5, -.77], [-7 / 16, -.75], [5 / 16, 0], [7 / 16, 0], [7 / 16, -.75], [.5, -.77]];
    if (pr === 'round') {
      const r = .23851, arc = (cx, cy, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      const rootR = arc(.5, -.5 + r, 195, 270, 5), crest = arc(0, -r, 165, 15, 10);
      return [...rootR.slice().reverse().map(([x, y]) => [-x, y]), ...crest, ...rootR];
    }
    const half = pr === 'acme' ? 14.5 : 15, pd = .5 * .5 * Math.tan(half * Math.PI / 180), z1 = .25 - pd, z2 = .25 + pd;
    return [[-.5, -.5], [-z2, -.5], [-z1, 0], [z1, 0], [z2, -.5], [.5, -.5]];
  }
  function offsetProfile(pr, k) {                           // printed-thread.scad offset_profile(): mitred normal offset, ends held at ±1/2
    const line = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); return [[a[0] - k * dy / n, a[1] + k * dx / n], [dx / n, dy / n]]; };
    const lx = ([p, d], [q, e]) => { const den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) return p; const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den; return [p[0] + d[0] * t, p[1] + d[1] * t]; };
    const L = pr.slice(0, -1).map((a, i) => line(a, pr[i + 1])), n = pr.length;
    return pr.map((_, i) => { const v = i === 0 ? lx(L[0], [[-.5, 0], [0, 1]]) : i === n - 1 ? lx(L[n - 2], [[.5, 0], [0, 1]]) : lx(L[i - 1], L[i]); return [v[0], v[1] - k]; });
  }
  function elevation(svg, P, D) {
    const p = D.pitch, dep = D.depth, clr = D.clr, pr = profile(D.profile), po = offsetProfile(pr, clr / p);
    const k = Math.min(270 / (2 * p), 110 / (dep + clr + 2.4)), X = x => 150 + x * k, Y = y => 100 - y * k;
    const pts = (P2, tok) => `<polygon points="${P2.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    let s = '';
    for (const i of [-1, 0]) {                               // two pitches: the screw tooth below its curve, the nut above the offset curve
      const sx = (i + .5) * p;
      s += pts([[sx - p / 2, -dep - 1.2], ...pr.map(([x, y]) => [sx + x * p, y * p]), [sx + p / 2, -dep - 1.2]], '--p4');
      s += pts([[sx - p / 2, dep + 1.2 - dep], ...po.map(([x, y]) => [sx + x * p, clr + y * p]), [sx + p / 2, dep + 1.2 - dep]], '--p3');
    }
    s += `<text x="8" y="12" font-size="9" fill="var(--ink)">Profile detail, axial across · ${NAMES[P.variant || 'default'].split(' — ')[0]} · pitch ${f(p)} · depth ${f(dep)} · flank ${f(D.flank_deg, 1)}°</text>`;
    s += `<text x="8" y="23" font-size="8" fill="var(--ink)">nut groove (host colour) = screw tooth pushed ${f(clr)} mm out along every edge normal — the gap is ${f(clr)} on both flanks, crest and root</text>`;
    s += `<text x="8" y="166" font-size="8" fill="var(--ink)">Drawn from DERIVED, not a cut from the mesh · ${f(D.lead)} mm lead${D.starts > 1 ? ' (' + D.starts + ' starts)' : ''}</text>`;
    svg.innerHTML = s;
  }
  Atlas.run({
    title: 'Printed thread', eyebrow: 'Fasteners / F1-01 F1-02 F1-03 F1-04 F1-05 F1-06 F1-07',
    blurb: 'A printed screw or plug in a printed nut or housing: five thread forms from BOSL2, a clearance set per flank, a hex key that turns it out along its own helix.',
    meta: [['Rows', 'F1-01 … F1-07'], ['Tool', '8 mm hex key, +Z, nothing above the face'], ['Torque / pull-out', 'unknown — nothing printed']],
    how,
    public: { title: 'Printed threads', eyebrow: 'Fasteners / threads in plastic',
      blurb: 'A printed screw or plug in a printed nut or housing: five thread forms, a clearance set per flank, a hex key that turns it out along its own helix.',
      meta: [['Standards', 'ISO 68-1 · ISO 2901 · ASME B1.5 · DIN 405 · DIN 513 analogue'], ['Strength', 'unmeasured']], how: publicHow },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Thread', affects: 'all', options: [
        { label: 'Metric M16 × 2 (F1-01)', set: { variant: 'default' } },
        { label: 'Trapezoidal Tr16 × 4 (F1-02)', set: { variant: 'trapezoid' } },
        { label: 'ACME 5/8-8 (F1-03)', set: { variant: 'acme' } },
        { label: 'Round Rd16 — DIN 405 (F1-04)', set: { variant: 'round' } },
        { label: 'Buttress plug (F1-05)', set: { variant: 'buttress' } },
        { label: 'Two-start plug (F1-06)', set: { variant: 'two-start' } },
        { label: 'Quarter-turn plug (F1-07)', set: { variant: 'interrupted' } }],
        note: 'Each is a separately exported solid from the one SCAD; clearance and size are the same across all seven.' },
      { key: 's', label: 'Service — key on, turn out, lift clear', min: 0, max: 1, step: .01, affects: 'all',
        note: '0 seated, key parked · to .3 the key drops in · .3–.7 the gate\'s turns · .7–.85 out to the face · .85–1 lifted clear.' },
    ],
    readouts: (P, D) => {
      const rows = [
        ['Thread', NAMES[P.variant || 'default'] + ' — Ø' + f(D.d) + ' × ' + f(D.pitch) + ' mm' + (D.starts > 1 ? ', ' + D.starts + ' starts, lead ' + f(D.lead) : '') + '; depth ' + f(D.depth) + ', flank ' + f(D.flank_deg, 1) + '°', D.profile === 'round' ? 'warn' : 'ok'],
        ['Clearance per flank', f(D.clr) + ' mm along every edge normal (nut groove = screw tooth offset); the gate measured the flanks bearing at 0.13–0.20 mm', 'ok'],
        ['Driver access', 'open — the key comes straight down on +Z and its arm swings over a bare face; ' + f(D.socket_af) + ' mm socket, ' + f(D.socket_depth) + ' deep', 'ok'],
        ['Now', D.keyUp > 0.01 ? 'key ' + f(D.keyUp, 1) + ' mm above the socket; screw seated, head on the face'
          : D.interrupted ? (D.rot < 89.9 ? 'plug turned ' + f(D.rot, 0) + '° of its 90° — ' + f(D.lift, 2) + ' mm up the helix' : D.lift < D.thread_len ? 'unlocked; lifting straight out through the gaps, ' + f(D.lift, 1) + ' mm up' : 'out and clear, ' + f(D.lift, 1) + ' mm up')
          : D.turnsNow < 0.005 ? 'key in the socket, screw seated' : f(D.turnsNow, 2) + ' turns out = ' + f(D.lift, 1) + ' mm up (' + f(D.lead) + ' mm a turn); ' + f(D.engaged, 1) + ' mm of thread still in the nut', 'ok'],
        ['Gate covered', D.interrupted ? 'the quarter turn (12 poses); the straight drop is a page move the probe checks' : f(D.turns) + ' turns of ' + f(D.turns_out, 2) + ' to the face; the rest is the same helix, checked by the page probe', D.interrupted ? 'warn' : 'ok'],
      ];
      if (D.interrupted) rows.push(['Breech', 'two ' + f(D.sector_deg, 0) + '° thread sectors on plug and housing, ' + f(D.gap_deg, 0) + '° gaps bored to r ' + f(D.gap_bore_r) + '; 6° clear each side on the drop', 'ok']);
      if (D.profile === 'buttress') rows.push(['Load flank', 'square, facing +Z on the plug: a pull on the head bears there; the 45° flank only guides. Housing printed upside down so the square flank is a floor', 'ok']);
      rows.push(
        ['Wall', f(D.wall) + ' mm from groove bottom to the ' + (D.shape === 'hex' ? 'hex flat' : 'housing face') + ' = ' + f(D.wallLines, 1) + ' lines on 0.4', D.wallLines < 2 ? 'warn' : 'ok'],
        ['Print', 'screw ' + D.print_screw + (D.print_screw === '-z' ? ' (head down; the socket roof bridges ' + f(D.socket_af) + ' mm)' : ' (tip down)') + ', nut ' + D.print_nut + '; thread flanks under 45° face down on every vertical thread — the screen counts them, a slicer decides', 'ok'],
        ['Fit', 'UNVERIFIED — coupon: three ' + f(D.coupon_h, 1) + ' mm nuts at ' + D.coupon_delta.map(x => f(D.clr + x)).join(' / ') + ' mm (dots 1/2/3) and a 10 mm stub', 'warn'],
        ['Mesh verification', GATE[0], GATE[1]]);
      return rows;
    },
    parts: [
      { n: 1, name: 'nut or housing (printed)', tok: '--p3', status: 'print' },
      { n: 2, name: 'screw or plug (printed)', tok: '--p4', status: 'print' },
      { n: 3, name: '8 mm hex key (bought)', tok: '--p5', status: 'bought' },
    ],
    works: { touch: [['screw', 'nut'], { a: 'key', b: 'screw', s: 0.3 }], moves: ['screw', 'key'], stays: ['nut'] },
    at: [0, 0, 0],
    // low and a little off the key's arm, so the thread is read past the nut's top face and the helix lift shows against it
    view: (P, D) => ({ center: [8, 0, D.h + 16], span: 96, theta: -0.95, phi: 1.12 }),
    elevationBox: '0 0 300 170',
    elevation,
  });
})();
