// L5-16 — wave washer into a notch; the BNC coupling-ring snick, isolated.
// A bought wave washer under the roof pushes a coupling RING down; a TAB on the ring
// drops into a notched flange as the ring turns home. The click is that drop.
// Preload is what makes it audible — force unknown; a shallow notch or a washer
// squeezed flat goes silent. Distinct from L3-02 pin-bayonet-bnc (the full J-slot).
// s=0 seated in the notch; 0→liftEnd lifts the tab out (overlapAt); liftEnd→1 turns
// the tab off the notch. clickAt 0 (the drop is the seated state). No flexure.
// Choice: rear half-shell only (+Y removed), foot on the flange, half-annular roof;
// no outer box, floor or post. Mould: notch on the PL, side action N.
// BUY the washer. clr .20. Tab/floor contact is computed from notchD, not a guessed gap.
(function () {
  const A = Atlas, PI = Math.PI, TAU = 2 * PI, rad = PI / 180;
  const P = { s: 0, clr: .2, W: 42, D: 20, H: 22, wall: 2.4, floor: 2.4, roof: 2.4,
    cy: -10, postR: 4.4, flRi: 5.4, flRo: 11, flT: 3.6, notchD: 2.4, tabW: 4, tabT: 3.2,
    ringH: 5.2, ringRi: 5.0, ringRo: 10.6, knobR: 6, knobH: 12, holeR: 7.4, wT: 2.2, waves: 3, nSec: 24,
    liftEnd: .32, rotMax: 50,
    // ⭐ Which way the notch faces. The housing's open side is +y (the +Y wall is omitted
    // for teaching), so a notch centred on +x — as it was — puts the detent tab, the whole
    // point of this row, behind the ring where nothing can see it. shape.js passed it at 1%
    // of the frame because silhouette is an UPPER BOUND and cannot see occlusion; the
    // rendered frame showed 0.01%. Where those two disagree the part is hidden, not small.
    notchAt: 90 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(.05, p.clr), liftEnd = p.liftEnd;
    // ⚠ The slider runs to 4 mm but the flange is only flT = 3.6 thick, so a notch could be
    // cut DEEPER THAN THE PART IT IS CUT IN: notchFloor = flZ + (flT - notchD) then drops
    // below the housing floor and the flange sinks into it (6 hits at notchD = 4). Clamped,
    // with 0.4 of land left so the un-notched tube never degenerates to zero height.
    const notchD = Math.min(p.notchD, p.flT - .4), clamped = notchD < p.notchD - 1e-9;
    const lift = notchD * clamp(p.s / liftEnd);
    const rot = p.rotMax * rad * clamp((p.s - liftEnd) / (1 - liftEnd));
    const flZ = p.floor, notchFloor = flZ + (p.flT - notchD), ringZ = notchFloor + notchD + c + lift;
    const ringTop = ringZ + p.ringH, roofBot = p.H - p.roof, span = roofBot - ringTop - 2 * c;
    const aN = Math.atan((p.tabW / 2 + c) / p.flRi);
    const noClick = notchD < 2 * c, tight = span < p.wT + .4;
    const boreR = p.flRo + c, holeR = Math.max(p.holeR, p.knobR + c);
    const nA = p.notchAt * rad;
    return { c, lift, rot, liftEnd, flZ, notchFloor, ringZ, ringTop, roofBot, span, aN, nA,
      overlapAt: liftEnd, clickAt: 0, falseClick: noClick, noClick, tight,
      // ⭐⭐ 2026-09-19 — two overlaps, both from a radius or a height written as its own
      // number instead of taken from the part it meets. 26 interpenetrations between them.
      // The washer's bore was postR + c = 4.6, but the KNOB occupies 5.0 to 6.0, so the
      // washer was threaded straight through the knob it sits around. It clears the knob now.
      wIn: p.knobR + c,
      // And the tab was notchD + tabT tall, so tabT of it stood up inside the ring. A tab on
      // a ring is integral in the real part; drawn as its own piece it must MEET the ring,
      // not overlap it. Its top is the ring's underside, so the two can only ever touch.
      notchD, clamped, tabH: notchD,
      tabZ: notchFloor + c + lift, wBot: ringTop + c, knobZ: ringTop, boreR, holeR,
      shellZ: flZ + p.flT, shellRo: boreR + p.wall, footRi: (p.ringRo + p.flRo) / 2 };
  }
  function pieces(p, d) {
    const cy = p.cy;
    // All three annular sections omit the front half, including the roof.
    // The foot bears on the flange's outer rim while clearing the unchanged ring.
    const half = (ri, z, h) => A.extrude(A.arcSector(d.shellRo, ri, PI, TAU), h, z).translate(0, cy, 0);
    const body = [
      half(d.footRi, d.shellZ, p.wall),
      half(d.boreR, d.shellZ + p.wall, d.roofBot - d.shellZ - p.wall),
      half(d.holeR, d.roofBot, p.roof)];
    const spin = g => g.translate(0, -cy, 0).rotateZ(-d.rot).translate(0, cy, 0);
    const atNotch = g => g.translate(0, -cy, 0).rotateZ(d.nA).translate(0, cy, 0);
    const flange = [A.tube(p.flRo, p.flRi, p.flT - d.notchD, 0, cy, d.flZ),
      A.extrude(A.arcSector(p.flRo, p.flRi, d.aN, TAU - d.aN), d.notchD, d.notchFloor).rotateZ(d.nA).translate(0, cy, 0)];
    const knobTop = Math.max(d.knobZ + p.knobH, p.H + 2);
    const ring = [spin(A.tube(p.ringRo, p.ringRi, p.ringH, 0, cy, d.ringZ)),
      spin(A.tube(p.knobR, p.ringRi, knobTop - d.knobZ, 0, cy, d.knobZ)),
      spin(A.cube(3.2, 2.4, 2.4, p.knobR - .2, cy - 1.2, knobTop))];
    const tab = [spin(atNotch(A.cube(p.flRo - p.flRi - .4, p.tabW, d.tabH, p.flRi, cy - p.tabW / 2, d.tabZ)))];
    const washer = [];
    for (let i = 0; i < p.nSec; i++) {
      const u0 = i * TAU / p.nSec, u1 = (i + 1) * TAU / p.nSec, mid = (u0 + u1) / 2;
      const u = .5 + .5 * Math.cos(p.waves * mid), z = d.wBot + u * Math.max(0, d.span - p.wT);
      washer.push(A.extrude(A.arcSector(p.flRo - .2, d.wIn, u0, u1), p.wT, z).translate(0, cy, 0));
    }
    return [
      { part: 1, tag: 'sectioned housing / half-shell and roof', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'coupling ring with pointer', geos: ring, at: [0, 0, 0], explode: [[0, 0, 22], [0, 22, 0]], jump: true },
      { part: 3, tag: 'detent tab hanging into the notch', geos: tab, at: [0, 0, 0], explode: [[0, 0, 22], [18, 0, 0]], jump: true },
      { part: 4, tag: 'notched flange keeper', geos: flange, at: [0, 0, 0], explode: [0, 0, -14], jump: true },
      { part: 5, tag: 'bought wave washer', geos: washer, at: [0, 0, 0], explode: [[0, 0, 22], [0, 22, 0]], jump: true, stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 4.4, X = x => 150 + x * k, Z = z => 210 - z * k;
    const rect = (x, z, w, h, tok) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const state = d.noClick ? 'NO CLICK — notch shallower than 2·clr' : p.s === 0 ? 'CLICK / SEATED · washer relaxed into the notch'
      : p.s < d.liftEnd ? 'lifting the tab out of the notch' : p.s < .99 ? 'turning off the notch' : 'RELEASED · tab clear of the notch';
    svg.innerHTML = `${rect(d.footRi, d.shellZ, d.shellRo - d.footRi, p.wall, '--p3')}${rect(-d.shellRo, d.shellZ, d.shellRo - d.footRi, p.wall, '--p3')}
      ${rect(d.boreR, d.shellZ + p.wall, p.wall, d.roofBot - d.shellZ - p.wall, '--p3')}${rect(-d.shellRo, d.shellZ + p.wall, p.wall, d.roofBot - d.shellZ - p.wall, '--p3')}
      ${rect(d.holeR, d.roofBot, d.shellRo - d.holeR, p.roof, '--p3')}${rect(-d.shellRo, d.roofBot, d.shellRo - d.holeR, p.roof, '--p3')}
      ${rect(p.flRi, d.flZ, p.flRo - p.flRi, p.flT - d.notchD, '--p6')}${rect(p.flRi, d.notchFloor, p.flRo - p.flRi, d.notchD, '--p6')}
      ${rect(p.ringRi, d.ringZ, p.ringRo - p.ringRi, p.ringH, '--p4')}${rect(p.flRi, d.tabZ, p.flRo - p.flRi - .4, d.tabH, '--p5')}
      ${rect(p.postR + d.c, d.wBot, p.flRo - p.postR - d.c - .2, Math.max(.4, d.span), '--p1')}
      <text x="8" y="14" font-size="10" fill="var(--ink)">SECTION y=cy · washer under the roof pushes the ring DOWN into the notch · load is light torsion</text>
      <text x="8" y="248" font-size="9" fill="var(--ink)">${state} · washer span ${d.span.toFixed(2)} mm · preload is what makes the snick audible</text>`;
  }
  Atlas.run({
    title: 'Wave washer into a notch', eyebrow: 'design-library / latches / wave-washer-notch',
    blurb: 'A wave washer under the roof pushes a coupling ring down; a tab drops into a notched flange as the ring turns home. That drop is the BNC snick, and the preload is what makes it audible.',
    meta: [['Row', 'L5-16'], ['Exemplar', 'BNC coupling-ring snick'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> The isolated BNC detent, not the full bayonet. A bought wave washer is always charged when mated; it throws a tab on the coupling ring into a notch. The click is the washer relaxing into that notch.',
      '<b>Preload is the sound.</b> The drop is only a couple of millimetres. What you hear is the washer energy, not the tab hitting a wall by itself. Force is unknown. A shallow notch or a washer squeezed flat goes silent while the ring may still sit in the notch.',
      '<b>Stroke.</b> 0 is seated. First the ring lifts against the washer until the tab clears the notch (overlap lost); then it turns off the notch. clickAt 0 on the seated drop; overlapAt is liftEnd.',
      '<b>Teaching pose.</b> The housing is a rear half-shell standing on the flange, with +Y removed through the roof. Its half-annular roof retains the washer; the open front exposes the ring, tab and notch. The tubular knob projects above the roof so the turn is visible.',
      '<b>Print.</b> Housing on its foot, ring and flange flat. Housing --p3 Overture red PETG, ring --p4 Overture white PETG, tab --p5 Overture green PETG, notched flange --p6 Overture black PETG, washer --p1 Anycubic grey PETG stand-in for a bought wave washer.',
      '<b>Mould.</b> Notch on the parting line, side action N. Buy the washer — a printed stand-in creeps and the snick dies.'],
    public: { title: 'Wave washer notch', eyebrow: 'Moraine Works / latches / wave washer into a notch',
      blurb: 'A preloaded washer drops a ring into a notch. That drop is the snick.',
      meta: [['Mechanism', 'wave washer into a notch'], ['Parts', 'housing, ring, tab, flange, washer'], ['Force', 'unmeasured']],
      how: ['<b>What it does.</b> A wave washer under the roof pushes a coupling ring toward a notched flange. As the ring turns home, a tab drops into the notch.',
        '<b>The click.</b> The sound is the washer relaxing into the notch. Preload is what makes it audible; force is unmeasured.',
        '<b>Timing.</b> Seated is the click. The tab must still overlap the notch when you hear it, or the snick is a false click.',
        '<b>Wear.</b> A shallow notch or a washer that has gone flat goes silent. The ring may still sit in the notch.',
        '<b>Making.</b> The notched flange moulds open-shut. The washer is a bought metal part.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Lift the tab out of the notch, then turn the ring off it.', affects: 'all' },
      { key: 'notchD', label: 'Notch depth', min: .4, max: 4, step: .2, unit: ' mm', note: 'Shallower than two clearances and there is no drop — no click.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .5, step: .05, unit: ' mm', note: 'Tab-in-notch and post fits.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 320 260',
    readouts: (p, d) => [
      // a warn only where a SLIDER makes it incoherent — asking for a notch deeper than the
      // flange is exactly that, and the clamp is worth saying out loud rather than hiding
      ['Notch depth', d.clamped ? `asked ${p.notchD.toFixed(1)}, cut ${d.notchD.toFixed(1)} mm — a notch cannot be deeper than the ${p.flT} mm flange it is cut in` : d.notchD.toFixed(1) + ' mm', d.clamped ? 'warn' : 'ok'],
      ['Snick', d.noClick ? 'NO CLICK — notch too shallow' : p.s === 0 ? 'CLICK — washer relaxed into the notch' : p.s < d.liftEnd ? 'lifting out' : p.s < .99 ? 'turning off the notch' : 'RELEASED', d.noClick ? 'warn' : 'ok'],
      ['Click vs overlap', `click at 0, overlap lost at ${d.overlapAt.toFixed(2)}`, d.falseClick ? 'warn' : 'ok'],
      ['Preload', 'washer energy makes the snick audible; force unknown', 'ok'],
      ['Washer span now', `${d.span.toFixed(2)} mm`, d.tight ? 'warn' : 'ok'],
      ['Tab lift now', `${d.lift.toFixed(2)} mm of ${p.notchD.toFixed(2)} mm notch`, 'ok'],
      ['Turn past liftEnd', `${(d.rot / rad).toFixed(0)}°`, 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['detent tab', 'notched flange'], ['bought wave', 'coupling ring']],
      moves: ['coupling ring', 'detent tab', 'bought wave'], stays: ['sectioned housing', 'notched flange'] },
    parts: [{ n: 1, name: 'Sectioned housing', tok: '--p3' }, { n: 2, name: 'Coupling ring', tok: '--p4' },
      { n: 3, name: 'Detent tab', tok: '--p5' }, { n: 4, name: 'Notched flange keeper', tok: '--p6' },
      { n: 5, name: 'Wave washer', tok: '--p1' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    // ⚠ look INTO the open +y side and nearly level, so the eye goes down the notch rather
    // than over the top of the ring. phi was 0.78 — a 45-degree look-down, which is exactly
    // the angle at which the ring's near wall covers the tab sitting under it.
    view: { center: [0, -10, 14.5], span: 34, theta: 1.44, phi: 1.24 }
  });
})();
