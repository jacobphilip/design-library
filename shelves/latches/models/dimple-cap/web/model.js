// L2-17 — dimple interference; Bic Cristal / Sharpie cap. Coupon, not a measured cap.
// ⚠ A real wart is ~0.3 mm. Coupon warts are 2.6 mm so they read on a thumbnail.
// Load +Z on the cap: wart TOP faces bear on the bead LOWER face. Hoop of the cap wall
// is the spring (model H); no separate spring part, no pivot added.
// Uniform hoop growth stands in for local ovalising at each wart; a real wall bows locally
// and this Δr is the chord. Released hoop stays expanded so the required travel stays visible.
// clickAt 0 on closing (shell rebound, L5-15); overlapAt ≈ .33 at defaults.
// Defaults: clr .20; 4 curved warts × 2.6 mm INSIDE the cap tube; hollow barrel, all on +Y.
// Mould: shallow internal warts, usually stripped (INDEX L7-05); side action N only if
// hot stripping is qualified. Force unknown.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .20, r: 8, wall: 2.6, capH: 28, crown: 2.6,
    bead: 2.4, beadH: 3.2, beadZ: 14, wart: 2.6, wartW: 3.2, wartL: 3.2,
    growEnd: .40, travel: 16, growMax: 2.4 };
  const WARTS = [.2, .9, 1.55, 2.4];
  const clamp = x => Math.max(0, Math.min(1, x));
  const sector = (ro, ri, a0, a1, h, z) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z);
  const half = r => A.poly(Array.from({ length: 33 }, (_, i) => [r * Math.cos(i * PI / 32), r * Math.sin(i * PI / 32)]));
  function derive(p) {
    const c = Math.max(.05, p.clr), wartInner0 = Math.max(p.r + c, p.r + p.bead + c + .6 - p.wart);
    const rIn0 = wartInner0 + p.wart, beadO = p.r + p.bead, need = Math.max(0, beadO + c - wartInner0);
    const growTravel = Math.max(p.growMax, need + c), grow = growTravel * Math.min(1, p.s / p.growEnd);
    const lift = p.travel * clamp((p.s - p.growEnd) / (1 - p.growEnd));
    const overlapAt = p.growEnd * need / growTravel, clickAt = 0;
    const rIn = rIn0 + grow, capture = beadO - wartInner0;
    return { c, rIn0, rIn, rOut: rIn + p.wall, grow, lift, overlapAt, clickAt,
      falseClick: capture <= 0, capture, need, wartZ: p.beadZ - p.wartL,
      interf: beadO - (wartInner0 + grow), strain: grow / rIn0,
      axial: lift - p.wartL - c };
  }
  function pieces(p, d) {
    const cap = [
      sector(d.rOut, d.rIn, 0, PI, p.capH - p.crown, 0),
      A.extrude(half(d.rOut), p.crown, p.capH - p.crown)];
    const warts = WARTS.map(a => sector(d.rIn, d.rIn - p.wart,
      a - p.wartW / (2 * d.rIn), a + p.wartW / (2 * d.rIn), p.wartL, d.wartZ));
    const shaft = [sector(p.r, p.r - p.wall, 0, PI, 32, -8)];
    const bead = [sector(p.r + p.bead, p.r, 0, PI, p.beadH, p.beadZ)];
    const out = [[0, 0, p.capH + 8], [0, d.rOut + 8, 0]];
    return [
      { part: 1, tag: 'sectioned barrel tube', geos: shaft, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'sectioned cap shell / bore', geos: cap, at: [0, 0, d.lift],
        explode: out, jump: true },
      { part: 3, tag: 'internal warts / dimple catch', geos: warts, at: [0, 0, d.lift],
        explode: out, jump: true },
      { part: 4, tag: 'keeper bead on the shaft', geos: bead, at: [0, 0, 0], explode: [0, 0, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 4.4, X = x => 150 + x * k, Z = z => 200 - (z + d.lift) * k;
    const Zs = z => 200 - z * k;
    const box = (x, z, w, h, tok, lift) => `<rect x="${X(x)}" y="${(lift ? Z : Zs)(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const both = (ri, ro, z0, z1, tok, lift) => box(ri, z0, ro - ri, z1 - z0, tok, lift) + box(-ro, z0, ro - ri, z1 - z0, tok, lift);
    svg.setAttribute('viewBox', '0 0 320 250');
    svg.innerHTML = `${both(p.r - p.wall, p.r, -8, 24, '--p3', false)}${both(p.r, p.r + p.bead, p.beadZ, p.beadZ + p.beadH, '--p6', false)}
      ${both(d.rIn, d.rOut, 0, p.capH - p.crown, '--p4', true)}${box(-d.rOut, p.capH - p.crown, 2 * d.rOut, p.crown, '--p4', true)}
      ${box(d.rIn - p.wart, d.wartZ, p.wart, p.wartL, '--p5', true)}${box(-d.rIn, d.wartZ, p.wart, p.wartL, '--p5', true)}
      <path d="M${X(d.rOut + 3)} ${Z(p.capH + 4)} v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">XZ · +Y cap kept · load +Z · wart top → bead underside</text>
      <text x="8" y="32" font-size="9" fill="var(--ink)">coupon warts ${p.wart.toFixed(1)} mm · a real Bic / Sharpie wart is much finer</text>
      <text x="8" y="238" font-size="9" fill="var(--ink)">${p.s === 0 ? 'HELD / warts under the bead' : d.interf > 0 ? 'warts expanding' : d.lift > 0 ? 'CLEAR · lifting' : 'radially clear'} · Δr ${d.grow.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Dimple cap', eyebrow: 'design-library / latches / dimple-cap',
    blurb: 'Internal warts inside a sectioned cap ride over a bead on the barrel. The warts are the catch; they are drawn at 2.6 mm so they read — a real Bic or Sharpie wart is much finer.',
    meta: [['Row', 'L2-17'], ['Exemplar', 'Bic Cristal / Sharpie cap'], ['Force', 'unknown']],
    how: [
      '<b>Hold.</b> Pulling the cap +Z loads each wart’s top face on the bead’s lower face. The cap wall is the hoop spring (model H). Force unknown.',
      '<b>Stroke.</b> Uniform hoop growth stands in for local ovalising at each wart; then the cap lifts. The released hoop stays expanded so the required Δr stays visible. Reverse Stroke to close; the warts snap in under the bead.',
      '<b>Click.</b> Shell rebound after the warts pass the bead (L5-15). Closing: overlap returns first, seated click at s=0. Timing is illustrative, not measured. A polished real wart goes quiet; hold and click die together because they are the same interference.',
      '<b>Mould.</b> Shallow internal warts, usually stripped. Side action N only if hot stripping is qualified; otherwise split. Parting at the mouth, off the wart lands. Print the cap on its section face; the warts here are 2.6 mm teaching lumps, not production size.',
      '<b>Colour.</b> Shaft --p3 Overture red PETG; cap --p4 Overture white PETG; warts --p5 Overture green PETG (integral with the cap, coloured to name them); bead --p6 Overture black PETG, integral with the shaft.'],
    public: {
      title: 'Dimple cap', eyebrow: 'Moraine Works / latches / dimple cap',
      blurb: 'Tiny internal warts in a cap ride over a bead on the barrel. They are drawn large here so you can see them; a real pen cap is much finer.',
      meta: [['Catch', 'internal dimple / wart'], ['Release', 'pull past the bead'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Hold a cap against a pull. Each wart sits under a bead on the barrel; the cap wall is the spring.',
        '<b>Stroke.</b> The cap grows in radius so the warts clear the bead, then lifts. A real wall bows locally at each wart; the uniform growth is the teaching stand-in.',
        '<b>Click.</b> The wall snapping back after the warts pass the bead. Polish the warts and the cap goes silent, then falls off — hold and click are the same interference.',
        '<b>Size.</b> Coupon warts are 2.6 mm so they read. A real Bic or Sharpie wart is much finer. Shallow internal warts are usually stripped from the tool.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 pulled off', min: 0, max: 1, step: .01, note: 'Expand the hoop so the warts clear the bead, then lift. Reverse to close.', affects: 'all' },
      { key: 'wart', label: 'Wart radial height', min: 2.0, max: 3.6, step: .1, unit: ' mm', note: 'Teaching size. A real wart is much finer; this floor is 2 mm so it reads.', affects: 'all' },
      { key: 'bead', label: 'Bead radial height', min: 1.0, max: 3.2, step: .1, unit: ' mm', note: 'Radial capture at rest is bead versus the wart inner face.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Floored at 0.05 mm on this round-in-round stack.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 320 250',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Seated radial capture', d.capture.toFixed(2) + ' mm', d.capture > 0 ? 'ok' : 'warn'],
      ['Current radial overlap', d.interf.toFixed(2) + ' mm (negative = clear)', d.capture > 0 ? 'ok' : 'warn'],
      ['Wart top above bead', d.axial.toFixed(2) + ' mm', p.s === 1 && d.axial <= 0 ? 'warn' : 'ok'],
      ['Hoop strain Δr/r', d.strain.toFixed(3) + '  (Δr ' + d.grow.toFixed(2) + ' mm) · coupon warts, not production size', 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — no seated capture' : 'closing s↓: overlap below ' + d.overlapAt.toFixed(2) + ', seated click at ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Wart snap', d.falseClick ? 'FALSE CLICK' : (Math.abs(p.s - d.clickAt) < 1e-9 ? 'CLICK on closing — seated / holding' : (d.interf > 0 && d.lift === 0 ? 'holding' : 'released')), d.falseClick ? 'warn' : 'ok'],
      ['Load / land', '+Z on the cap · wart top → bead underside · real wart << 2.6 mm', 'ok']],
    works: { touch: [['internal warts', 'keeper bead']], moves: ['sectioned cap', 'internal warts'], stays: ['sectioned barrel', 'keeper bead'] },
    parts: [
      { n: 1, name: 'Hollow pen barrel', tok: '--p3' },
      { n: 2, name: 'Sectioned cap', tok: '--p4' },
      { n: 3, name: 'Internal warts (teaching size)', tok: '--p5' },
      { n: 4, name: 'Keeper bead', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 6, 14], span: 56, theta: -1.25, phi: .95 }
  });
})();
