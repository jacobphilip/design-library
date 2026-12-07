// L4-16 — garden-hose quick disconnect, Gilmour / Melnor class. A female body with radial ball
// ports, bought balls, a sprung sliding collar that traps them, and a male plug with a groove.
// Load +Z (pulling the plug out): the groove's nose-side flank → the ball → the port's upper face
// (axial, into the body) and the collar's locking land (radial). Both faces must be there.
// Stroke: 0–0.5 slides the collar back (−Z) against its spring until the relief counterbore is
// over the balls; 0.5–1 withdraws the plug, whose flank lifts the balls out of the groove into
// the relief. overlapAt = balls clear the plug's land (≈0.55). Click: on CONNECT, the collar
// snapping forward as the balls drop into the groove — coincident with capture (clickAt on the
// reverse stroke = overlapAt), so never a false click. Collar travel too short → the plug is
// jammed and stays put; the readout says so instead of drawing balls through the land.
// Body, collar, spring and retaining ring are sectioned at y=0; balls and plug are whole. Three of
// four balls are drawn — the fourth sits in the cut-away wall. Ports are square-cut in the
// sectioned wall; production ports are tapered so a ball cannot fall into the bore.
// Moulding: body and collar are turned or 2-plate about the axis; the radial ports need a side
// action or a drilled second op; buy the balls and the spring; the ring is a circlip.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, plugR: 8, wall: 3.5, bodyH: 40, flangeT: 3, flangeRo: 14.6, zPort: 24, ballR: 2.5, ballIn: 1.7,
    grooveD: 2, nose: 10, plugTravel: 16, flangeR: 11, plugTop: 46, collarBot: 4, skirtTop: 16, landTop: 28, collarTop: 36,
    collarRo: 17, skirtRi: 15, reliefRi: 13.6, collarTravel: 7, ringT: 2, ringRo: 13, ringGap: 1, springRo: 14.6, springRi: 12.2, coils: 3 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const shell = (ro, ri, z0, h, a0 = 0, a1 = PI) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z0);
  const ball = r => A.lathe(Array.from({ length: 25 }, (_, i) => [r * Math.sin(i * PI / 24), -r * Math.cos(i * PI / 24)]), 32);
  function derive(p) {
    const c = Math.max(.05, p.clr), ri = p.plugR + c, ro = ri + p.wall;
    const rb0 = ri - p.ballIn + p.ballR;                                   // ball centre radius, locked: protrudes ballIn into the bore
    const rbMax = p.plugR + p.ballR + c, lift = rbMax - rb0;               // where the ball rides on the plug's land
    // 45° flanks: the nose-side line r+z = plugR+gLo sits (ballR+c) from the ball centre; the free side half a mm looser
    const gLo = p.zPort + (rb0 - p.plugR) - (p.ballR + c) * Math.SQRT2;
    const gHi = p.zPort - (rb0 - p.plugR) + (p.ballR + c) * Math.SQRT2 + .5;
    const collarDisp = p.collarTravel * clamp(p.s / .5);
    const landTopNow = p.landTop - p.collarTravel, freed = landTopNow <= p.zPort - p.ballR - c;   // relief over the balls at full travel?
    const trapped = !freed, plugDisp = trapped ? 0 : p.plugTravel * clamp((p.s - .5) / .5);
    const rb = rb0 + Math.min(lift, Math.max(0, plugDisp));
    const overlapAt = trapped ? Infinity : .5 + .5 * lift / p.plugTravel;
    const reliefSpare = p.reliefRi - (rbMax + p.ballR + c), holdSpare = p.ballIn - c, floorSpare = (rb0 - p.ballR) - (p.plugR - p.grooveD);
    const springLen = p.skirtTop - collarDisp - p.flangeT, ringZ = p.landTop + c;
    return { c, ri, ro, rb0, rbMax, lift, gLo, gHi, collarDisp, plugDisp, rb, trapped, overlapAt, clickAt: overlapAt,
      reliefSpare, holdSpare, floorSpare, springLen, ringZ, landSpare: (p.zPort - p.ballR - c) - landTopNow, aP: Math.asin((p.ballR + c) / rb0) };
  }
  function pieces(p, d) {
    const { c, ri, ro, aP } = d, zp0 = p.zPort - p.ballR - c, zp1 = p.zPort + p.ballR + c, g0 = d.ringZ - c, g1 = d.ringZ + p.ringT + c;
    const body = [shell(p.flangeRo, ri, 0, p.flangeT), shell(ro, ri, p.flangeT, zp0 - p.flangeT),
      shell(ro, ri, zp0, zp1 - zp0, aP, PI / 2 - aP), shell(ro, ri, zp0, zp1 - zp0, PI / 2 + aP, PI - aP),   // port band: three ports cut
      shell(ro, ri, zp1, g0 - zp1), shell(ro - p.ringGap, ri, g0, g1 - g0), shell(ro, ri, g1, p.bodyH - g1)];   // ring groove band
    const collar = [shell(p.collarRo, p.skirtRi, p.collarBot, p.skirtTop - p.collarBot), shell(p.collarRo, ro + c, p.skirtTop, p.landTop - p.skirtTop),
      shell(p.collarRo, p.reliefRi, p.landTop, p.collarTop - p.landTop)];
    const R = p.plugR, plug = A.lathe([[0, p.nose], [R - 1, p.nose], [R, p.nose + 1], [R, d.gLo], [R - p.grooveD, d.gLo + p.grooveD], [R - p.grooveD, d.gHi - p.grooveD],
      [R, d.gHi], [R, p.bodyH + c], [p.flangeR, p.bodyH + c], [p.flangeR, p.plugTop], [0, p.plugTop]], 64);
    const spring = []; const pitch = (d.springLen - 2) / (p.coils - 1);
    for (let i = 0; i < p.coils; i++) spring.push(shell(p.springRo, p.springRi, p.flangeT + i * pitch, 2));
    const balls = [0, PI / 2, PI].map(a => ({ part: 3, tag: 'locking ball, bought', geos: [ball(p.ballR)], at: [d.rb * Math.cos(a), d.rb * Math.sin(a), p.zPort],
      stage: 2, explode: [12 * Math.cos(a), 12 * Math.sin(a), 0] }));
    return [
      { part: 1, tag: 'female body housing — sectioned, ball ports, spring flange, ring groove', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'sliding collar — sectioned: skirt, locking land, relief', geos: collar, at: [0, 0, -d.collarDisp], stage: 1, explode: [0, 0, p.bodyH + 24] },
      ...balls,
      { part: 4, tag: 'male plug with groove, whole', geos: [plug], at: [0, 0, d.plugDisp], stage: 3, explode: [0, 0, p.plugTop + 24] },
      { part: 5, tag: 'collar return spring, coil envelope — sectioned', geos: spring, at: [0, 0, 0], stage: 3, explode: [[0, 0, p.bodyH], [-(p.collarRo + 14), 0, 0]] },
      { part: 6, tag: 'retaining ring — sectioned circlip', geos: [shell(p.ringRo, ro - p.ringGap + c, d.ringZ, p.ringT)], at: [0, 0, 0], jump: true,
        explode: [[0, 0, p.bodyH - d.ringZ + 6], [p.collarRo + p.ringRo + 6, 0, 0]] }];
  }
  function elevation(svg, p, d) {
    const k = 3.6, X = x => 150 + x * k, Z = z => 240 - z * k, { ri, ro } = d;
    const rect = (x0, x1, z0, z1, tok) => `<rect x="${X(x0)}" y="${Z(z1)}" width="${(x1 - x0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>`;
    const both = (r0, r1, z0, z1, tok) => rect(r0, r1, z0, z1, tok) + rect(-r1, -r0, z0, z1, tok);
    const zp0 = p.zPort - p.ballR - d.c, zp1 = p.zPort + p.ballR + d.c, cd = d.collarDisp, R = p.plugR, pd = d.plugDisp;
    const prof = [[0, p.nose], [R - 1, p.nose], [R, p.nose + 1], [R, d.gLo], [R - p.grooveD, d.gLo + p.grooveD], [R - p.grooveD, d.gHi - p.grooveD], [R, d.gHi], [R, p.bodyH + d.c], [p.flangeR, p.bodyH + d.c], [p.flangeR, p.plugTop], [0, p.plugTop]];
    const plug = prof.concat(prof.slice().reverse().map(([r, z]) => [-r, z])).map(([r, z]) => `${X(r).toFixed(1)},${Z(z + pd).toFixed(1)}`).join(' ');
    let coils = ''; const pitch = (d.springLen - 2) / (p.coils - 1); for (let i = 0; i < p.coils; i++) coils += both(p.springRi, p.springRo, p.flangeT + i * pitch, p.flangeT + i * pitch + 2, '--p1');
    svg.innerHTML = `${both(ri, p.flangeRo, 0, p.flangeT, '--p3')}${both(ri, ro, p.flangeT, zp0, '--p3')}${both(ri, ro, zp1, p.bodyH, '--p3')}
      ${both(p.skirtRi, p.collarRo, p.collarBot - cd, p.skirtTop - cd, '--p4')}${both(ro + d.c, p.collarRo, p.skirtTop - cd, p.landTop - cd, '--p4')}${both(p.reliefRi, p.collarRo, p.landTop - cd, p.collarTop - cd, '--p4')}
      ${both(ro - p.ringGap + d.c, p.ringRo, d.ringZ, d.ringZ + p.ringT, '--p7')}${coils}
      <polygon points="${plug}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".4"/>
      <circle cx="${X(d.rb)}" cy="${Z(p.zPort)}" r="${p.ballR * k}" fill="var(--p5)"/><circle cx="${X(-d.rb)}" cy="${Z(p.zPort)}" r="${p.ballR * k}" fill="var(--p5)"/>
      <path d="M${X(0)} ${Z(p.plugTop + pd + 2)} v-16 m-4,5 l4,-5 l4,5" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="6" y="14" font-size="10" fill="var(--ink)">SECTION · pull +Z on the plug · groove flank → ball → port face + collar land</text>
      <text x="6" y="256" font-size="9" fill="var(--ink)">${d.trapped ? 'JAMMED — the collar never uncovers the balls' : p.s < .5 ? 'collar sliding back, balls still trapped' : p.s < d.overlapAt ? 'plug lifting the balls out of the groove' : 'balls in the relief — plug free'} · ball at r ${d.rb.toFixed(1)}</text>`;
  }
  Atlas.run({
    title: 'Hose quick-disconnect collar', eyebrow: 'design-library / latches / hose-qd-collar',
    blurb: 'A female body with radial ball ports, four balls, a sprung collar that traps them, and a grooved plug. Slide the collar back and the balls are free to lift out of the groove.',
    meta: [['Row', 'L4-16'], ['Exemplar', 'Gilmour / Melnor hose QD'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Pulling the plug out drives the groove\'s nose-side flank into the balls. Each ball is trapped axially by the upper face of its port (into the body) and radially by the collar\'s locking land — take either face away and the ball rolls out. Water pressure adds to the same pull.',
      '<b>Stroke.</b> 0–0.5 slides the collar back against its spring until the larger-bore relief is over the balls; 0.5–1 withdraws the plug, whose 45° flank lifts the balls out of the groove into the relief. Shorten the collar travel below what uncovers the balls and the plug stays put — the readout says JAMMED rather than drawing balls through the land.',
      '<b>Click.</b> On connect: the plug\'s nose pushes the balls out, they ride the land, and the moment the groove arrives under them they drop in and the collar snaps forward under its spring — that snap is the click, and it coincides with capture, so it is never false.',
      '<b>Teaching pose.</b> Body, collar, spring and ring are sectioned on the centre plane; plug and balls are whole. Three of four balls are drawn, the fourth is in the cut-away wall. Ports are square-cut here; real ones are tapered so a ball cannot fall into the bore.',
      '<b>Print.</b> Body and collar upright on the flange end; ports drilled or printed with a taper. Body --p3 Overture red PETG, collar --p4 Overture white PETG, balls --p5 bought steel (drawn Overture green PETG), plug --p6 Overture black PETG, spring --p1 Anycubic grey PETG envelope, ring --p7 Anycubic clear PETG stand-in for a circlip.',
      '<b>Mould.</b> Body and collar are turned or 2-plate about the axis; the radial ports need a side action or a drilled second op. Buy the balls, the spring and the circlip.'],
    public: { title: 'Hose quick-disconnect', eyebrow: 'Moraine Works / latches / hose quick disconnect',
      blurb: 'Balls in radial ports, trapped in the plug\'s groove by a sprung collar. Slide the collar back and they lift free.',
      meta: [['Mechanism', 'ball lock, sliding collar'], ['Parts', 'body, collar, 4 balls, plug, spring, ring'], ['Force', 'unmeasured']],
      how: ['<b>Load.</b> Pulling the plug drives its groove flank into the balls; the port face and the collar\'s land hold each ball in place.',
        '<b>Release.</b> Slide the collar back to put its relief over the balls, then the plug\'s flank lifts them out of the groove.',
        '<b>Click.</b> On connecting, the collar snaps forward the instant the balls drop into the groove — the click and the capture are the same event.',
        '<b>Cutaway.</b> Body, collar, spring and ring are sectioned; the plug and three of the four balls are whole.',
        '<b>Making.</b> Turned or two-plate bodies; the radial ports need a side action. Balls, spring and ring are bought. Force is unmeasured.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Collar back to 0.5, then the plug withdraws and the balls lift.', affects: 'all' },
      { key: 'collarTravel', label: 'Collar travel', min: 2, max: 10, step: .5, unit: ' mm', note: 'Must carry the relief over the balls, or the plug is jammed.', affects: 'all' },
      { key: 'ballIn', label: 'Ball into bore', min: 0, max: 3, step: .1, unit: ' mm', note: 'How far the ball protrudes into the bore at lock. Zero holds nothing.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Bore, ports, land, flanks.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 300 264',
    readouts: (p, d) => [
      ['Sequence', 'collar back 0–0.5, then the plug withdraws', 'ok'],
      ['Balls', d.trapped ? 'JAMMED — collar travel never uncovers them' : p.s < .5 ? 'trapped under the land' : p.s < d.overlapAt ? 'lifting on the flank' : 'free in the relief', d.trapped ? 'warn' : 'ok'],
      ['Overlap', d.trapped ? 'never released' : `balls clear the plug land at ${d.overlapAt.toFixed(2)}`, d.trapped ? 'warn' : 'ok'],
      ['Click (on connect)', d.trapped ? 'n/a' : `collar snap at ${d.clickAt.toFixed(2)} — coincident with capture`, 'ok'],
      ['Relief over the balls', `${d.landSpare.toFixed(1)} mm spare at full travel`, d.landSpare < 0 ? 'warn' : 'ok'],
      ['Ball in the groove', d.holdSpare <= 0 ? 'NO HOLD — ball does not reach the groove' : `${p.ballIn.toFixed(1)} mm into the bore, groove ${p.grooveD} mm deep`, d.holdSpare <= 0 ? 'warn' : 'ok'],
      ['Relief vs lifted ball', d.reliefSpare < 0 ? 'ball CANNOT lift into the relief' : `${d.reliefSpare.toFixed(1)} mm spare`, d.reliefSpare < 0 ? 'warn' : 'ok'],
      ['Ball vs groove floor', d.floorSpare < 0 ? 'BALL BOTTOMS IN THE GROOVE — deeper than the groove' : `${d.floorSpare.toFixed(1)} mm above the floor`, d.floorSpare < 0 ? 'warn' : 'ok'],
      ['Spring length', `${d.springLen.toFixed(1)} mm, rate unknown`, d.springLen < 4 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['locking ball', 'male'], ['locking ball', 'female'], ['locking ball', 'sliding']], moves: ['sliding', 'locking ball', 'male', 'collar return'], stays: ['female', 'retaining'] },
    parts: [{ n: 1, name: 'Female body, sectioned', tok: '--p3' }, { n: 2, name: 'Sliding collar, sectioned', tok: '--p4' },
      { n: 3, name: 'Locking balls — bought', tok: '--p5', qty: 4, dims: 'Ø5 mm, 3 drawn' }, { n: 4, name: 'Male plug with groove', tok: '--p6' },
      { n: 5, name: 'Collar return spring', tok: '--p1' }, { n: 6, name: 'Retaining ring (circlip)', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 0, 22], span: 80, theta: -1.15, phi: 1.05 }
  });
})();
