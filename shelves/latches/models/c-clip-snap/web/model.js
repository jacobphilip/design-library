// L2-15 — C-clip snap; LEGO wheel-on-axle / printer paper-path roller. Coupon, not a teardown.
// Load radial in the plane of the C: the shaft cannot pass the mouth. Axial is a different shoulder.
// Release: spread the jaws. Each jaw rotates about its spine junction; a real C ovalises, and this angle is the chord.
// Laid flat (XY), mouth toward +X so the opening faces the viewer. Print in XY; a Z-built C dies on a layer.
// Click: L5-14 jaw snapping around the axle on return; clickAt 0, overlapAt ≈ 0.48 at defaults.
// Defaults: shaft Ø12, mouth 8, t=3.2, thick=4.0, clr=.20. Inner bore is a running fit — the HOLD is the mouth, not hoop squeeze.
// Warn when mouth ≥ shaft Ø: then it holds nothing. s=0–0.62 spreads; then the shaft leaves +X through the mouth.
// Mould: C opening in the PL, lay it flat in the tool, side action N. Force unknown.
(function () {
  const A = Atlas, PUB = A.public, clamp = x => Math.max(0, Math.min(1, x));
  const P = { s: 0, clr: 0.20, shaftR: 6, mouth: 8, t: 3.2, h: 4, n: 16, travel: 20, thMax: 26 };
  function ring(ro, ri, a0, a1, n) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([ro * Math.cos(a), ro * Math.sin(a)]);
    }
    for (let i = n; i >= 0; i--) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([ri * Math.cos(a), ri * Math.sin(a)]);
    }
    return A.poly(pts);
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), Ri = p.shaftR + c, Ro = Ri + p.t;
    const m0 = Math.min(p.mouth, 1.7 * Ri), g = Math.asin(Math.min(0.92, m0 / (2 * Ri)));
    const lip = 0.22, jawEnd = 1.45, thM = p.thMax * Math.PI / 180, flex = 0.62;
    const ym = (Ri + Ro) / 2, th = thM * clamp(p.s / flex);
    const A1 = Ri * Math.cos(g), B = Ri * Math.sin(g), lx = A1, ly = B - ym;
    const mouthNow = 2 * Math.abs(lx * Math.sin(th) + ly * Math.cos(th) + ym);
    const need = 2 * (p.shaftR + c), hold = m0 < 2 * p.shaftR;
    let overlapAt = 1;
    if (hold) {
      const yNeed = need / 2, R = Math.hypot(lx, ly), C = yNeed - ym, phi = Math.atan2(ly, lx);
      if (R > 1e-6 && Math.abs(C) <= R) overlapAt = flex * clamp((Math.asin(C / R) - phi) / thM);
    }
    const out = p.travel * clamp((p.s - flex) / (1 - flex));
    return { c, Ri, Ro, m0, g, lip, jawEnd, thM, flex, ym, th, mouthNow, need, hold, overlapAt,
      clickAt: 0, falseClick: !hold, out, shaftD: 2 * p.shaftR, n: p.n };
  }
  function about(g, x0, y0, a) { return g.translate(-x0, -y0, 0).rotateZ(a).translate(x0, y0, 0); }
  function pieces(p, d) {
    const h = p.h, z = -h / 2, n = d.n;
    const spine = A.extrude(ring(d.Ro, d.Ri, 1.75, Math.PI * 2 - 1.75, n), h, z);
    const jaw = (sgn) => {
      const a0 = sgn > 0 ? d.g + d.lip : -d.jawEnd, a1 = sgn > 0 ? d.jawEnd : -(d.g + d.lip);
      return about(A.extrude(ring(d.Ro, d.Ri, a0, a1, n), h, z), 0, sgn * d.ym, sgn * d.th);
    };
    const lipG = (sgn) => {
      const a0 = sgn > 0 ? d.g : -(d.g + d.lip), a1 = sgn > 0 ? d.g + d.lip : -d.g;
      return about(A.extrude(ring(d.Ro, d.Ri, a0, a1, 6), h, z), 0, sgn * d.ym, sgn * d.th);
    };
    const sh = 28;
    return [
      { part: 1, tag: 'C spine / back arc', geos: [spine], at: [0, 0, 0], explode: [-22, 0, 0] },
      { part: 2, tag: 'jaw arm upper', geos: [jaw(1)], at: [0, 0, 0], explode: [0, 22, 0] },
      { part: 2, tag: 'jaw arm lower', geos: [jaw(-1)], at: [0, 0, 0], explode: [0, -22, 0] },
      { part: 3, tag: 'mouth lip upper / catch', geos: [lipG(1)], at: [0, 0, 0], explode: [18, 16, 0] },
      { part: 3, tag: 'mouth lip lower / catch', geos: [lipG(-1)], at: [0, 0, 0], explode: [18, -16, 0] },
      { part: 4, tag: 'shaft / keeper', geos: [A.cyl(p.shaftR, p.shaftR, sh, 0, 0, -sh / 2)],
        at: [d.out, 0, 0], explode: [0, 0, 26], jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const k = 6.2, X = x => 150 + (x - d.out) * k, Y = y => 118 - y * k;
    const arc = (ro, ri, a0, a1, tok) => {
      const n = 12, pts = [];
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n;
        pts.push([ro * Math.cos(a), ro * Math.sin(a)]);
      }
      for (let i = n; i >= 0; i--) {
        const a = a0 + (a1 - a0) * i / n;
        pts.push([ri * Math.cos(a), ri * Math.sin(a)]);
      }
      return `<polygon points="${pts.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const rot = (x, y, sgn) => {
      const ym = sgn * d.ym, lx = x, ly = y - ym, c = Math.cos(sgn * d.th), s = Math.sin(sgn * d.th);
      return [lx * c - ly * s, lx * s + ly * c + ym];
    };
    const aU0 = d.g + d.lip, aL1 = -(d.g + d.lip);
    svg.setAttribute('viewBox', '0 0 320 220');
    svg.innerHTML = `${arc(d.Ro, d.Ri, 1.75, Math.PI * 2 - 1.75, '--p3')}
      ${arc(d.Ro, d.Ri, aU0, d.jawEnd, '--p4')}
      ${arc(d.Ro, d.Ri, -d.jawEnd, aL1, '--p4')}
      ${arc(d.Ro, d.Ri, d.g, d.g + d.lip, '--p5')}
      ${arc(d.Ro, d.Ri, -(d.g + d.lip), -d.g, '--p5')}
      <circle cx="${X(d.out)}" cy="${Y(0)}" r="${p.shaftR * k}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".4"/>
      <line x1="${X(rot(d.Ri * Math.cos(d.g), d.Ri * Math.sin(d.g), 1)[0])}" y1="${Y(rot(d.Ri * Math.cos(d.g), d.Ri * Math.sin(d.g), 1)[1])}"
        x2="${X(rot(d.Ri * Math.cos(d.g), -d.Ri * Math.sin(d.g), -1)[0])}" y2="${Y(rot(d.Ri * Math.cos(d.g), -d.Ri * Math.sin(d.g), -1)[1])}"
        stroke="var(--ink)" stroke-dasharray="3 2"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">XY · laid flat · mouth +X toward the viewer · load radial</text>
      <text x="8" y="210" font-size="9" fill="var(--ink)">${d.hold ? (p.s < d.overlapAt ? 'HOLDING' : 'MOUTH OPEN') : 'HOLDS NOTHING'} · mouth ${d.mouthNow.toFixed(1)} / Ø${d.shaftD.toFixed(1)}</text>`;
  }
  Atlas.run({
    title: 'C-clip snap', eyebrow: 'design-library / latches / c-clip-snap',
    blurb: 'A C-shaped jaw whose mouth must spread to let a shaft in, then springs back. If the mouth is already wider than the shaft, it holds nothing.',
    meta: [['Row', 'L2-15'], ['Exemplar', 'LEGO wheel / printer roller'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Radial escape in the plane of the C. The shaft sits in a running-fit bore; the mouth is the trap. Axial location is a different shoulder. Force unknown.',
      '<b>Stroke.</b> s=0 is holding. Each jaw rotates about the spine junction (a real C ovalises; this angle is the chord). After the mouth exceeds the shaft, the shaft leaves +X through the opening.',
      '<b>The mouth.</b> Live sliders for mouth width and shaft diameter. When the mouth is already as wide as the shaft, the clip holds nothing — that is the year-creep death of a printer roller.',
      '<b>Click.</b> L5-14 jaws snapping around the axle on return, at s=0, after the mouth is again smaller than the shaft. A mouth that never closes is a false click.',
      '<b>Print and mould.</b> Lay the C flat, opening in the PL, side action N. Print in XY. Housing is not this part. Spine --p3 Overture red PETG; jaws --p4 Overture white PETG; lips --p5 Overture green PETG; shaft --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'C-clip snap', eyebrow: 'Moraine Works / latches / C-clip snap',
      blurb: 'A C whose mouth must spread over a shaft and then close. If the mouth is wider than the shaft, it holds nothing.',
      meta: [['Mechanism', 'spreading C jaw'], ['Failure', 'mouth creep'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A wheel on an axle, or a roller clip: the C traps the shaft against radial escape.',
        '<b>How it holds.</b> The bore is a running fit. The mouth is narrower than the shaft, so the shaft cannot leave without spreading the jaws.',
        '<b>The failure.</b> If the mouth creeps open past the shaft diameter, the clip still sits there and holds nothing. The readout names that.',
        '<b>Making it.</b> Lay the C flat in the tool with the opening on the parting line. Print it in the same plane; building it upright is a layer-break demonstration.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Spreads both jaws, then the shaft leaves through the mouth.', affects: 'all' },
      { key: 'mouth', label: 'Relaxed mouth', min: 4, max: 14, step: 0.2, unit: ' mm', note: 'Opening at rest. When this exceeds the shaft diameter the clip holds nothing.', affects: 'all' },
      { key: 'shaftR', label: 'Shaft radius', min: 4, max: 8, step: 0.2, unit: ' mm', note: 'Keeper diameter is twice this. Inner bore follows with clearance.', affects: 'all' },
      { key: 'clr', label: 'Bore clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Running fit in the bore. The hold is the mouth, not this gap.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 220',
    readouts: (p, d) => [
      ['Mouth vs shaft', d.mouthNow.toFixed(2) + ' mm mouth / Ø' + d.shaftD.toFixed(2) + ' mm shaft', d.mouthNow >= d.shaftD ? 'warn' : 'ok'],
      ['Relaxed mouth', d.m0.toFixed(2) + ' mm', d.falseClick ? 'warn' : 'ok'],
      ['Hold', d.falseClick ? 'HOLDS NOTHING — mouth exceeds shaft' : p.s < d.overlapAt ? 'mouth traps the shaft' : 'mouth open, shaft can leave', d.falseClick ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — no capture' : 'click at ' + d.clickAt.toFixed(2) + ' on return; overlap lost at ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Jaw rebound', d.falseClick ? 'FALSE CLICK — mouth never traps' : p.s === 0 ? 'CLICK — jaws around the axle, return only' : 'quiet on spread', d.falseClick ? 'warn' : 'ok'],
      ['Bore', 'Ø' + (2 * d.Ri).toFixed(2) + ' mm running fit', 'ok']
    ],
    works: { touch: [['mouth lip upper', 'shaft'], ['mouth lip lower', 'shaft']], moves: ['jaw arm upper', 'jaw arm lower', 'mouth lip upper', 'mouth lip lower', 'shaft'], stays: ['C spine'] },
    parts: [
      { n: 1, name: 'C spine — back arc', tok: '--p3' },
      { n: 2, name: 'Jaw arms — actuator', tok: '--p4', qty: 2 },
      { n: 3, name: 'Mouth lips — catch', tok: '--p5', qty: 2 },
      { n: 4, name: 'Shaft — keeper', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [2, 0, 0], span: 42, theta: 0.55, phi: 0.72 }
  });
})();
