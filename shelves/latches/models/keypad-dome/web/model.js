// L5-02 — elastomer keypad dome, TV-remote exemplar. Built 2026-09-24 to FABLE-BRIEF.
// A silicone mat with a conical skirt under a rigid key top; a carbon pill hangs under the key.
// Load: finger −Z on the key; the skirt carries it to the mat and PCB until the pill lands on the pad.
// Click: ELASTOMER SNAP-THROUGH — the sloped skirt buckles (source #1, an instability, not a corner);
// it degrades by compression set, not by going quiet. Force unknown — not stated.
// Flexure: the skirt is drawn DEFORMED as ten short rings whose height and radius follow s — a stack,
// not a bent mesh; the outward bow jumps at the snap point. Pre-snap bow and fold shape are illustrative.
// Stroke: key travel is linear in s; the skirt bow jumps at s = snap; the pill meets the pad at s = 1.
// Defaults: clickAt 0.60, overlapAt N/A (a detent, no catch or keeper); contactAt 1.00; clr .20.
// Everything is sectioned on +Y (half bodies, cut face at y = 0) so the pill and pad are visible.
// Controls: s, snap, bulge are motion; clr, domeH are dimensions (rebuild the geometry).
// Mould: the mat is a single open-and-shut rubber tool, key tops up, no side action; PL at the mat
// edge. The case plate is a separate tool, window draws ±Z. No electrical claim beyond contact.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, bw: 40, bd: 36, pcbT: 2, padR: 5, padT: 3, matT: 2,
    baseR: 10, topR: 7, wall: 2, domeH: 7, keyR: 8, keyT: 9, pillR: 3, pillT: 2,
    caseT: 3, standW: 3, lift: 1, snap: 0.6, bulge: 3, bands: 10, exZ: 20 };
  const seg = 32;
  function halfRing(ro, ri, h, z) {                       // closed half-annulus on +Y, extruded
    const pts = [];
    for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg; pts.push([ro * Math.cos(a), ro * Math.sin(a)]); }
    if (ri > 0) for (let i = seg; i >= 0; i--) { const a = Math.PI * i / seg; pts.push([ri * Math.cos(a), ri * Math.sin(a)]); }
    return A.extrude(A.poly(pts), h, z);
  }
  function halfPlate(w, d, hole, h, z) {                  // y from 0 to d, half-hole of radius `hole` at the origin
    const pts = [[w / 2, 0], [w / 2, d], [-w / 2, d], [-w / 2, 0]];
    if (hole > 0) for (let i = 0; i <= seg; i++) { const a = Math.PI - Math.PI * i / seg; pts.push([hole * Math.cos(a), hole * Math.sin(a)]); }
    return A.extrude(A.poly(pts), h, z);
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), matTop = p.pcbT + p.matT, padTop = p.pcbT + p.padT;
    const restGap = matTop + p.domeH - p.pillT - padTop;    // pill bottom to pad top at rest
    const travel = restGap - 0.05, H = p.domeH - p.s * travel;
    const skirtTop = matTop + H, keyTop = skirtTop + p.keyT, pillZ = skirtTop - p.pillT;
    const caseZ = matTop + p.domeH + p.lift, window = p.keyR + c;
    const snapped = p.s >= p.snap;
    const bow = snapped ? p.bulge * (0.6 + 0.4 * (p.s - p.snap) / (1 - p.snap)) : 0.3 * p.bulge * p.s / p.snap;
    const rc = u => p.baseR - (p.baseR - p.topR) * u + bow * Math.sin(Math.PI * u);
    const rMax = Math.max(...Array.from({ length: 21 }, (_, i) => rc(i / 20))) + p.wall / 2;
    return { c, matTop, padTop, restGap, travel, H, skirtTop, keyTop, pillZ, caseZ, window, snapped, bow, rc, rMax,
      clickAt: p.snap, overlapAt: null, contactAt: 1, pillGap: pillZ - padTop,
      keyIn: keyTop - caseZ, standClr: Math.min(p.bw / 2, p.bd / 2) - p.standW - rMax };
  }
  function bandsOf(p, d) {                                 // [ri, ro, z0, z1] per skirt ring, deformed by s
    return Array.from({ length: p.bands }, (_, i) => {
      const u0 = i / p.bands, u1 = (i + 1) / p.bands, r = d.rc((u0 + u1) / 2);
      return [r - p.wall / 2, r + p.wall / 2, d.matTop + d.H * u0, d.matTop + d.H * u1];
    });
  }
  function pieces(p, d) {
    const hd = p.bd / 2, standH = d.caseZ - d.matTop;   // the case rim stands on the mat edge and clamps it
    return [
      { part: 1, tag: 'sectioned case plate / key window / standoffs', at: [0, 0, 0], explode: [0, 0, 0], geos: [
        halfPlate(p.bw, hd, d.window, p.caseT, d.caseZ),
        A.cube(p.standW, hd, standH, -p.bw / 2, 0, d.matTop),
        A.cube(p.standW, hd, standH, p.bw / 2 - p.standW, 0, d.matTop),
        A.cube(p.bw - 2 * p.standW, p.standW, standH, -p.bw / 2 + p.standW, hd - p.standW, d.matTop)] },
      { part: 2, tag: 'key top / rigid puck', at: [0, 0, 0], explode: [0, 0, p.exZ], geos: [
        halfRing(p.keyR, 0, p.keyT, d.skirtTop)] },
      { part: 3, tag: 'carbon pill', at: [0, 0, 0], explode: [0, 0, -0.4 * p.exZ], geos: [
        halfRing(p.pillR, 0, p.pillT, d.pillZ)] },
      { part: 4, tag: 'pcb contact pad', at: [0, 0, 0], explode: [0, 0, -p.exZ], geos: [
        halfRing(p.padR, 0, p.padT, p.pcbT)] },
      { part: 5, tag: 'silicone mat / collapsing skirt', at: [0, 0, 0], explode: [0, 0, -0.55 * p.exZ], geos: [
        halfPlate(p.bw, hd, p.baseR - p.wall / 2, p.matT, p.pcbT),
        ...bandsOf(p, d).map(([ri, ro, z0, z1]) => halfRing(ro, ri, z1 - z0, z0))] },
      { part: 6, tag: 'pcb', at: [0, 0, 0], explode: [0, 0, -p.exZ], geos: [
        A.cube(p.bw, hd, p.pcbT, -p.bw / 2, 0, 0)] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 6, X = x => 160 + x * k, Z = z => 190 - z * k;
    const rect = (a, b, lo, hi, tok) => `<rect x="${X(a)}" y="${Z(hi)}" width="${(b - a) * k}" height="${(hi - lo) * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    let g = rect(-p.bw / 2, p.bw / 2, 0, p.pcbT, '--p7') + rect(-p.padR, p.padR, p.pcbT, d.padTop, '--p6');
    for (const sgn of [-1, 1]) {
      const r = (a, b, lo, hi, tok) => rect(sgn < 0 ? -b : a, sgn < 0 ? -a : b, lo, hi, tok);
      g += r(p.baseR - p.wall / 2, p.bw / 2, p.pcbT, d.matTop, '--p1');
      for (const [ri, ro, z0, z1] of bandsOf(p, d)) g += r(ri, ro, z0, z1, '--p1');
      g += r(p.bw / 2 - p.standW, p.bw / 2, d.matTop, d.caseZ, '--p3');
      g += r(d.window, p.bw / 2, d.caseZ, d.caseZ + p.caseT, '--p3');
    }
    g += rect(-p.pillR, p.pillR, d.pillZ, d.skirtTop, '--p5') + rect(-p.keyR, p.keyR, d.skirtTop, d.keyTop, '--p4');
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = g + `<path d="M${X(0)} ${Z(d.keyTop) - 16} v12 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">XZ · finger −Z · key → skirt → mat → pcb; pill → pad at s = 1</text>
      <text x="8" y="196" font-size="9" fill="var(--ink)">${d.snapped ? 'SNAPPED · skirt folded outward' : 'REST · skirt bowing'} · pill gap ${d.pillGap.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Elastomer keypad dome', eyebrow: 'design-library / latches / keypad-dome',
    blurb: 'A TV-remote key: a rigid key top on a conical silicone skirt. Press it and the skirt bows, snaps outward, and the carbon pill under the key lands on the PCB pad.',
    meta: [['Row', 'L5-02'], ['Exemplar', 'TV remote keypad'], ['Force', 'unknown — not stated']],
    how: [
      '<b>Purpose.</b> The click that comes from a collapsing rubber skirt. There is no catch and no keeper; the pill closing on the pad is contact, not retention.',
      '<b>Assembly.</b> Pad is on the PCB. The mat drops over it, skirt up; the case rim goes on last, clamping the mat edge, with the key top through its window. All bodies are drawn as +Y halves so the inside reads.',
      '<b>Stroke.</b> The key travels straight down. The skirt is drawn as ten short rings that shorten with the key; their outward bow jumps at the snap point and keeps growing as the skirt folds. At s = 1 the pill sits on the pad.',
      '<b>What degrades.</b> Silicone takes compression set: a key left pressed comes back lower, the snap softens, the pill still touches. This model states no force and no life.',
      '<b>Print.</b> Case plate on its section face, key top down. The mat is a rubber part — buy a keypad or cast one; PETG cannot snap. PCB and pad are stand-ins.',
      '<b>Colour.</b> Case --p3 Overture red PETG; key --p4 Overture white PETG; pill --p5 Overture black PETG; pad --p6 Overture green PETG; mat and skirt --p1 Anycubic grey PETG display only; PCB --p7 Anycubic clear PETG.'
    ],
    public: {
      title: 'Elastomer keypad dome', eyebrow: 'Moraine Works / latches / elastomer keypad dome',
      blurb: 'A remote-control key. The click is the conical rubber skirt buckling; the carbon pill under the key then lands on the PCB pad.',
      meta: [['Detent', 'elastomer snap-through'], ['Degrades by', 'compression set'], ['Force', 'unknown']],
      how: [
        '<b>The click is a buckle.</b> The sloped skirt under the key is a thin cone. Pushed past its limit it folds outward all at once, and that release is what you feel.',
        '<b>Contact is separate from click.</b> The pill meets the pad at the end of the travel, after the snap. A worn skirt can go quiet and still make contact; a fresh one clicks before it connects.',
        '<b>Stroke.</b> The key travels straight down; the skirt is drawn shortening and bowing with it, with a jump at the snap point. The fold shape is illustrative, not a strain solution.',
        '<b>Sectioned.</b> Every body is cut on one plane so the pill, pad and skirt can be seen; a real keypad is a full round.',
        '<b>Making it.</b> The mat is one open-and-shut rubber tool with the key tops up. The case plate and its window are a separate part. The pill and pad are conductive stand-ins.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Press: the skirt bows, snaps outward at the snap point, the pill meets the pad at 1.', affects: 'all' },
      { key: 'snap', label: 'Snap point', min: 0.3, max: 0.9, step: 0.05, note: 'Where in the travel the skirt buckles — moves the click, not the contact.', affects: 'all' },
      { key: 'bulge', label: 'Fold amplitude', min: 0, max: 4, step: 0.5, unit: ' mm', note: 'How far the folded skirt bows outward. Teaching amplitude, not a measured strain.', affects: 'all' },
      { key: 'domeH', label: 'Skirt height', min: 5, max: 9, step: 0.5, unit: ' mm', note: 'Rest height of the skirt; sets the travel to the pad and the case plate height.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Radial gap between the key top and the case window.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Click source', 'ELASTOMER SNAP-THROUGH — the skirt buckles; an instability, not a corner', 'ok'],
      ['Click vs overlap', 'clickAt ' + d.clickAt.toFixed(2) + '; overlapAt N/A — no catch or keeper; contact at ' + d.contactAt.toFixed(2), 'ok'],
      ['Skirt state', Math.abs(p.s - d.clickAt) < 0.005 ? 'CLICK — skirt snaps outward' : d.snapped ? 'folded; bow ' + d.bow.toFixed(1) + ' mm' : 'bowing ' + d.bow.toFixed(1) + ' mm, not yet snapped', 'ok'],
      ['Pill to pad', d.pillGap.toFixed(2) + ' mm' + (d.pillGap <= 0.06 ? ' — CONTACT' : ''), d.pillGap < -0.001 ? 'warn' : 'ok'],
      ['Key in window', d.keyIn.toFixed(2) + ' mm engaged', d.keyIn < 1 ? 'warn' : 'ok'],
      ['Skirt to standoff', d.standClr.toFixed(2) + ' mm', d.standClr <= 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm; window Ø ' + (2 * d.window).toFixed(2), d.c > 0.4 ? 'warn' : 'ok'],
      ['Retention', 'none — a click cannot prove a latch holds, and this row has no latch', 'ok']
    ],
    works: { touch: [['key top', 'silicone mat'], ['carbon pill', 'key top'], ['silicone mat', 'pcb'], ['pcb contact pad', 'pcb'], ['sectioned case', 'silicone mat']],
      moves: ['key top', 'carbon pill', 'silicone mat'], stays: ['sectioned case', 'pcb contact pad', 'pcb'] },
    parts: [
      { n: 1, name: 'Case plate and standoffs, sectioned', tok: '--p3' },
      { n: 2, name: 'Key top — the actuator', tok: '--p4' },
      { n: 3, name: 'Carbon pill — closes the contact', tok: '--p5' },
      { n: 4, name: 'PCB contact pad — what the pill lands on', tok: '--p6' },
      { n: 5, name: 'Spring — silicone mat and collapsing skirt', tok: '--p1' },
      { n: 6, name: 'PCB', tok: '--p7' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'teaching coupon mm' })),
    view: { center: [0, 6, 8], span: 48, theta: -1.15, phi: 1.32 }
  });
})();
