// L3-14 — Luer-lock, ISO 80369-7; 6% taper coupon, not a measured hub.
// Teaching: the TAPER seals by friction and has NO click; the collar is anti-rotation only.
// Load +Z (push-off on the male): female taper face holds; lug/collar only stop backing-off.
// Stroke 0–0.4: collar unscrews one 2-start lead, male stays seated. 0.4–1: male withdraws +Z.
// clickAt null; overlapAt ≈ 0.88 when remaining taper engagement hits 0. No flexure.
// Defaults: 6% Δd/L, clr .20/face (round floor .05), tip Ø12, taper 24 mm.
// Both halves sectioned on +Y; bands stand in for the cone. Collar lip has a lug exit window.
// Mould: both open-shut (INDEX); production threads need an unscrewing or collapsible core.
// Force and leak pressure unknown. A printed coupon is geometry, not a fluid fitting.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .20, rTip: 6, taperL: 24, pct: 6, bore: 3.4, hubRo: 11,
    lugW: 4.4, lugH: 3.2, lugOut: 4, collarRo: 18.5, collarH: 12,
    unscrewAt: .4, lead: 6, withdraw: 30, n: 8 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const band = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, PI), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), k = (p.pct / 100) / 2, rBase = p.rTip + k * p.taperL;
    const unscrew = p.lead * clamp(p.s / p.unscrewAt);
    const lift = p.withdraw * clamp((p.s - p.unscrewAt) / (1 - p.unscrewAt));
    const remain = p.taperL - lift;
    const overlapAt = p.unscrewAt + (1 - p.unscrewAt) * p.taperL / p.withdraw;
    const lugZ = p.taperL - p.lugH - .4, lipT = 2.4, lipZ = lugZ - lipT - c;
    const wall = p.hubRo - (rBase + c);
    return { c, k, rBase, unscrew, lift, remain, overlapAt, clickAt: null, lugZ, lipT, lipZ,
      wall, lugClear: unscrew - (p.lugH + lipT + c), seated: remain > 0 };
  }
  function pieces(p, d) {
    const dz = p.taperL / p.n, zM = p.taperL, female = [], male = [];
    for (let i = 0; i < p.n; i++) {
      const z = i * dz, top = z + dz;
      female.push(band(p.hubRo, p.rTip + d.c + d.k * top, dz, z));
      male.push(band(p.rTip + d.k * top, p.bore, dz, z));
    }
    male.push(band(d.rBase, p.bore, p.taperL * .85, zM));
    const lug = A.cube(p.lugW, p.lugOut, p.lugH, -p.lugW / 2, p.hubRo, d.lugZ);
    const nutRi = Math.hypot(p.lugW / 2, p.hubRo + p.lugOut) + d.c;
    const slot = Math.asin((p.lugW / 2 + d.c) / (p.hubRo + d.c));
    const collar = [
      ...[[0, PI / 2 - slot], [PI / 2 + slot, PI]].map(([a, b]) =>
        A.extrude(A.arcSector(p.collarRo, p.hubRo + d.c, a, b), d.lipT, d.lipZ)),
      band(p.collarRo, nutRi, zM - .3 - (d.lipZ + d.lipT), d.lipZ + d.lipT),
      band(p.collarRo, d.rBase + d.c, p.collarH, zM + d.c)
    ];
    return [
      { part: 1, tag: 'female hub body / tapered bore', geos: female, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'threaded lock collar / anti-rotation', geos: collar, at: [0, 0, d.unscrew],
        jump: true, explode: [[0, 0, p.collarH + 18], [p.collarRo + 10, 0, 0]] },
      { part: 3, tag: 'male 6% taper / the seal', geos: male, at: [0, 0, d.lift], stage: 1,
        explode: [0, 0, p.withdraw + 16] },
      { part: 4, tag: 'female lug keeper', geos: [lug], at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 150 + x * k, Z = z => 210 - (z + d.lift) * k;
    const Zf = z => 210 - z * k, Zc = z => 210 - (z + d.unscrew) * k;
    const rect = (x0, x1, z0, z1, tok, zfn) =>
      `<rect x="${X(Math.min(x0, x1))}" y="${zfn(Math.max(z0, z1))}" width="${Math.abs(x1 - x0) * k}" height="${Math.abs(z1 - z0) * k}" fill="var(${tok})"/>`;
    const both = (r0, r1, z0, z1, tok, zfn) => rect(r0, r1, z0, z1, tok, zfn) + rect(-r1, -r0, z0, z1, tok, zfn);
    const zM = p.taperL, rM = d.rBase, rF = rM + d.c;
    svg.setAttribute('viewBox', '0 0 300 230');
    svg.innerHTML = `${both(p.rTip + d.c, p.hubRo, 0, zM, '--p3', Zf)}
      ${both(p.hubRo, p.hubRo + p.lugOut, d.lugZ, d.lugZ + p.lugH, '--p6', Zf)}
      ${both(p.hubRo + d.c, p.collarRo, d.lipZ, d.lipZ + d.lipT, '--p4', Zc)}
      ${both(Math.hypot(p.lugW / 2, p.hubRo + p.lugOut) + d.c, p.collarRo, d.lipZ + d.lipT, zM - .3, '--p4', Zc)}
      ${both(rM + d.c, p.collarRo, zM + d.c, zM + p.collarH, '--p4', Zc)}
      ${both(p.bore, p.rTip, 0, 0, '--p5', Z)}${both(p.bore, rM, 0, zM, '--p5', Z)}
      ${both(p.bore, rM, zM, zM + zM * .85, '--p5', Z)}
      <line x1="${X(p.rTip)}" y1="${Z(0)}" x2="${X(rM)}" y2="${Z(zM)}" stroke="var(--ink)" stroke-width="1.2"/>
      <line x1="${X(-p.rTip)}" y1="${Z(0)}" x2="${X(-rM)}" y2="${Z(zM)}" stroke="var(--ink)" stroke-width="1.2"/>
      <path d="M${X(0)} ${Zf(zM + 28)} v12 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">SECTION +Y · 6% TAPER does the holding · collar is anti-rotation</text>
      <text x="8" y="220" font-size="9" fill="var(--ink)">${d.seated ? 'TAPER SEATED ' + d.remain.toFixed(1) + ' mm' : 'TAPER CLEAR ' + (-d.remain).toFixed(1) + ' mm'} · no click</text>`;
  }
  Atlas.run({
    title: 'Luer-lock', eyebrow: 'design-library / latches / luer-lock',
    blurb: 'A 6% taper that seals by friction, plus a threaded collar that only stops it backing off. There is no click — the taper does the work.',
    meta: [['Row', 'L3-14'], ['Exemplar', 'ISO 80369-7 syringe fitting'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Injection push-off is +Z on the male. The female taper face holds it by friction. The collar and lug do not seal; they only stop the taper walking back.',
      '<b>Stroke.</b> 0–0.4 unscrews the collar one 2-start lead while the male stays seated — that is the teaching beat. 0.4–1 withdraws the male until the tapers clear. Reverse to assemble.',
      '<b>Click.</b> None. A 6% taper holds without one (INDEX L3-14 / L5-18). clickAt is null. The collar is anti-rotation, not a detent.',
      '<b>Section.</b> Both halves are cut on +Y so the taper contact line is the cut. Axial bands stand in for the cone; the elevation draws the true 6% generators.',
      '<b>Print and mould.</b> Stand each half on its cut face. Both parts are open-shut; production threads need an unscrewing or collapsible core. Parting around the flange, off the taper land (L7-02). Force and leak pressure unknown.',
      '<b>Colour.</b> Female hub --p3 Overture red PETG; collar --p4 Overture white PETG; male taper --p5 Overture green PETG; lug --p6 Anycubic grey PETG (integral on a real hub, coloured to name the keeper).'
    ],
    public: {
      title: 'Luer-lock', eyebrow: 'Moraine Works / latches / Luer-lock',
      blurb: 'A 6% taper that seals by friction, and a collar that only stops it backing off. No click.',
      meta: [['Mechanism', '6% friction taper + lock collar'], ['Standard', 'ISO 80369-7'], ['Force', 'unmeasured']],
      how: [
        '<b>The taper does the work.</b> A 6% cone seats by friction and seals without a click. The threaded collar is only anti-rotation: it stops the taper walking off, it does not hold the pressure.',
        '<b>Stroke.</b> First the collar unscrews; the tapers stay seated. Then the male withdraws and the contact line opens. Reverse to assemble.',
        '<b>No click.</b> By design. If you need a haptic, it is a different part, not this taper.',
        '<b>Making it.</b> Both halves open-shut; threads need an unscrewing core. This coupon is geometry, not a fluid fitting, and force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Unscrews the collar first, then withdraws the male. The taper stays seated until the second half of the stroke.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Radial gap on the taper, lug and collar. Round fit floor .05 mm.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 230',
    readouts: (p, d) => [
      ['6% taper', 'Δd/L = ' + p.pct + '% · ISO 80369-7', 'ok'],
      ['Taper engagement', d.seated ? d.remain.toFixed(2) + ' mm seated' : (-d.remain).toFixed(2) + ' mm clear', 'ok'],
      ['Collar vs lug', d.lugClear < 0 ? 'thread land under lug — anti-rotation only' : 'lug clear of collar', 'ok'],
      ['Click vs overlap', 'no click — by design; the taper holds without one; overlapAt ' + d.overlapAt.toFixed(2), 'ok'],
      ['Female wall', d.wall.toFixed(2) + ' mm', d.wall < 2 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['male', 'female hub'], ['threaded', 'female lug']], moves: ['threaded', 'male'], stays: ['female hub', 'female lug'] },
    parts: [
      { n: 1, name: 'Female hub / tapered bore', tok: '--p3' },
      { n: 2, name: 'Lock collar (anti-rotation only)', tok: '--p4' },
      { n: 3, name: 'Male 6% taper', tok: '--p5' },
      { n: 4, name: 'Female lug keeper', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 5, 16], span: 72, theta: -1.35, phi: 1.02 }
  });
})();
