// L3-11 — twist-collar friction expander; cheap trekking-pole coupon.
// Inner tube carries a SPLIT TAPERED PLUG; twist screws the plug up the taper so it expands
// against the outer-tube bore. Threads suppressed; equivalent lead is reported.
// Load −Z (collapse): hoop friction of the plug on the outer bore. Force unknown.
// ⚠ PETG creeps — a printed expander loosens under parked load. Production is moulded.
// Stroke 0 = expanded and holding; 1 = plug down the taper, released. clickAt null.
// Defaults: clr .20/face, teaching taper 0.18 radial/mm, 7 mm travel, ~1.26 mm expansion.
// Outer tube sectioned on +Y so the plug-vs-bore contact is the cut. No flexure animation:
// the two jaws translate inward as a stand-in for hoop expansion; a real plug's slit widens.
// Mould: split taper, side action N (INDEX). A faint thread tick is not modelled.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .20, ro: 15.2, wall: 3.2, outL: 46, zOut: 2,
    rTip: 4.8, slope: .18, taperL: 22, plugL: 12, zPlug: 8,
    travel: 7, inWall: 2.4, inL: 40, studR: 2.6, lead: 2.5, n: 8 };
  const shell = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, PI), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), ri = p.ro - p.wall, ax = p.travel * p.s, inward = p.slope * ax;
    const z1 = p.zPlug + p.plugL, male = z => p.rTip + p.slope * z;
    const plugT = ri - male(z1) - c, plugRo = ri, gap = inward;
    const expansion = p.slope * p.travel * (1 - p.s);
    const inRo = male(p.taperL), inRi = inRo - p.inWall;
    const overlapAt = 1, clickAt = null;
    return { c, ri, ax, inward, z1, male, plugT, plugRo, gap, expansion, inRo, inRi,
      overlapAt, clickAt, turns: ax / p.lead, wall: p.wall, holding: expansion > 0 && gap >= -1e-9 };
  }
  function jaw(p, d, a0, a1) {
    const g = [], dz = p.plugL / p.n;
    for (let i = 0; i < p.n; i++) {
      const z = p.zPlug + i * dz, top = z + dz, ri = d.male(top) + d.c;
      g.push(A.extrude(A.arcSector(ri + d.plugT, ri, a0, a1), dz, z));
    }
    return g;
  }
  function pieces(p, d) {
    const inner = [shell(p.studR, .4, p.taperL + 4, -4), shell(d.inRo, d.inRi, p.inL, p.taperL)];
    const dz = p.taperL / p.n;
    for (let i = 0; i < p.n; i++) {
      const z = i * dz;
      // Male bands stay inside the cone; jaw bores stay outside it, even as they slide.
      inner.push(shell(d.male(z), p.studR, dz, z));
    }
    const aA0 = .22, aA1 = 1.22, aB0 = 1.92, aB1 = 2.92;
    return [
      { part: 1, tag: 'outer tube / housing / sectioned bore', geos: [shell(p.ro, d.ri, p.outL, p.zOut)],
        at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'inner tube / male taper', geos: inner, at: [0, 0, 0],
        explode: [0, 0, p.inL + 12] },
      { part: 3, tag: 'split tapered plug', geos: jaw(p, d, aA0, aA1),
        at: [-d.inward * Math.cos((aA0 + aA1) / 2), -d.inward * Math.sin((aA0 + aA1) / 2), -d.ax],
        jump: true, explode: [[0, 0, -p.travel - 14], [p.ro + 10, 0, 0]] },
      { part: 3, tag: 'split tapered plug', geos: jaw(p, d, aB0, aB1),
        at: [-d.inward * Math.cos((aB0 + aB1) / 2), -d.inward * Math.sin((aB0 + aB1) / 2), -d.ax],
        jump: true, explode: [[0, 0, -p.travel - 14], [-p.ro - 10, 0, 0]] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.1, X = x => 150 + x * k, Z = z => 200 - z * k;
    const rect = (x0, x1, z0, z1, tok) =>
      `<rect x="${X(Math.min(x0, x1))}" y="${Z(Math.max(z0, z1))}" width="${Math.abs(x1 - x0) * k}" height="${Math.abs(z1 - z0) * k}" fill="var(${tok})"/>`;
    const both = (r0, r1, z0, z1, tok) => rect(r0, r1, z0, z1, tok) + rect(-r1, -r0, z0, z1, tok);
    const zP = p.zPlug - d.ax, z1 = zP + p.plugL, rIn0 = d.male(p.zPlug) + d.c - d.inward;
    const rIn1 = d.male(p.zPlug + p.plugL) + d.c - d.inward;
    svg.setAttribute('viewBox', '0 0 300 230');
    svg.innerHTML = `${both(d.ri, p.ro, p.zOut, p.zOut + p.outL, '--p3')}
      ${both(p.studR, p.rTip, 0, 0, '--p4')}${both(p.studR, d.inRo, 0, p.taperL, '--p4')}
      ${both(d.inRi, d.inRo, p.taperL, p.taperL + p.inL, '--p4')}
      ${both(rIn0, rIn0 + d.plugT, zP, zP, '--p5')}
      <polygon points="${X(rIn0)},${Z(zP)} ${X(rIn0 + d.plugT)},${Z(zP)} ${X(rIn1 + d.plugT)},${Z(z1)} ${X(rIn1)},${Z(z1)}" fill="var(--p5)"/>
      <polygon points="${X(-rIn0)},${Z(zP)} ${X(-rIn0 - d.plugT)},${Z(zP)} ${X(-rIn1 - d.plugT)},${Z(z1)} ${X(-rIn1)},${Z(z1)}" fill="var(--p5)"/>
      <line x1="${X(d.ri)}" y1="${Z(z1)}" x2="${X(p.ro)}" y2="${Z(z1)}" stroke="var(--ink)" stroke-width="1"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">SECTION +Y · plug climbs the taper · outer tube cut away</text>
      <text x="8" y="220" font-size="9" fill="var(--ink)">expansion ${d.expansion.toFixed(2)} mm vs bore · gap ${d.gap.toFixed(2)} mm · PETG creeps</text>`;
  }
  Atlas.run({
    title: 'Twist-collar expander', eyebrow: 'design-library / latches / twist-collar-expander',
    blurb: 'A split tapered plug on the inner tube of a cheap trekking pole. Twist screws it up the taper; it expands against the outer bore. No click. PETG creeps, so a printed one loosens.',
    meta: [['Row', 'L3-11'], ['Exemplar', 'cheap trekking pole'], ['Force', 'unknown'], ['Creep', 'PETG loosens under parked load']],
    how: [
      '<b>Load.</b> Column collapse is −Z. The plug\'s outer cone is a hoop against the outer-tube bore; friction is the hold. Force unknown.',
      '<b>Stroke.</b> s=0 is expanded and holding. Twist (equivalent lead reported; threads suppressed) screws the plug down the taper; the two jaws translate inward as a stand-in for hoop contraction. A real slit widens as it expands.',
      '<b>Click.</b> None — a faint thread tick at most, not modelled. clickAt is null. Zero expansion is the released state. A plug wall below 2 mm warns of incoherent geometry.',
      '<b>Creep.</b> PETG creeps. A printed expander loosens under parked load; the production part is moulded. Do not treat a coupon that holds tonight as a pole that holds next month.',
      '<b>Section.</b> Outer tube cut on +Y so the plug-vs-bore land is the cut. Split taper, side action N. Print the outer on its cut, the plug on its split face, the inner upright.',
      '<b>Colour.</b> Outer tube --p3 Overture red PETG; inner tube --p4 Overture white PETG; split plug --p5 Overture green PETG.'
    ],
    public: {
      title: 'Twist-collar expander', eyebrow: 'Moraine Works / latches / twist expander',
      blurb: 'Twist the inner tube and a split plug climbs a taper until it jams the outer tube. No click. A printed one creeps and loosens.',
      meta: [['Mechanism', 'split taper expander'], ['Exemplar', 'trekking pole'], ['Force', 'unmeasured']],
      how: [
        '<b>Holding.</b> The split plug expands against the outer bore. Hoop friction carries the column load.',
        '<b>Stroke.</b> Twist screws the plug along the taper. Expanded is holding; down the taper is released. Threads are shown as their equivalent lead.',
        '<b>No click.</b> By design. At zero expansion the plug has relaxed away from the bore and remains nested inside it.',
        '<b>Making it.</b> Split taper, no side action. A printed coupon will creep under parked load and loosen; the production expander is moulded. Force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Screws the plug down the taper and contracts the jaws. Zero expansion is no grip.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .35, step: .05, unit: ' mm', note: 'Gap between the male taper and the plug inner face. Round fit floor .05 mm.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 230',
    readouts: (p, d) => [
      ['Expansion vs bore', d.expansion.toFixed(2) + ' mm radial' + (d.expansion <= 0 ? ' — ZERO, released' : ''), 'ok'],
      ['Plug wall', d.plugT.toFixed(2) + ' mm', d.plugT < 2 ? 'warn' : 'ok'],
      ['Plug / bore gap', d.gap.toFixed(2) + ' mm' + (d.gap < 0 ? ' — INTERFERENCE' : ''), d.gap < 0 ? 'warn' : 'ok'],
      ['Equivalent twist', d.turns.toFixed(2) + ' turns · lead ' + p.lead.toFixed(2) + ' mm (threads suppressed)', 'ok'],
      ['Click vs overlap', 'no click — by design; a faint thread tick is not modelled; overlapAt 1', 'ok'],
      ['Creep', 'PETG creeps — a printed expander loosens under load', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['split tapered plug', 'outer tube'], ['split tapered plug', 'inner tube']], moves: ['split tapered plug'], stays: ['outer tube', 'inner tube'] },
    parts: [
      { n: 1, name: 'Outer tube / sectioned bore', tok: '--p3' },
      { n: 2, name: 'Inner tube / male taper', tok: '--p4' },
      { n: 3, name: 'Split tapered plug', tok: '--p5', qty: 2 }
    ].map(x => ({ qty: x.qty || 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 5, 22], span: 78, theta: -1.32, phi: 1.05 }
  });
})();
