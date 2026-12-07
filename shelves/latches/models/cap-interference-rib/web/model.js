// L5-15 — interference rib; pen cap. Coupon Ø16, not a measured cap.
// Load +Z on the cap. Hold is hoop strain as the rib rides the bead — no hook,
// no undercut, no window. Click is shell rebound after the crest.
// s=0 rib seated on the far slope (gap = clr, derived); s=1 pulled off, clear.
// Named overlap is the peak radial interference; hoop grow is max(beadR − ribR)
// so a gap at the working pair is unrepresentable. Force unknown.
// Mould: shallow internal rib, usually stripped; side action N if hot-strip
// is qualified. +Y section so the rib and the bead both read.
// Fixed stroke framing: centre the full travel envelope, with headroom for
// the lifted crown at maximum overlap/clearance; retain the cutaway angle.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .20, r: 8, wall: 2.6, overlap: 2.2, crest: 2.0,
    capH: 22, crown: 2.6, barrelH: 20, beadZ: 8, mouth: 2 };
  function half(prof) {
    const cap = sgn => A.extrude(A.poly(prof.map(([r, z]) => [sgn * r, z])), .05, -.05).rotateX(PI / 2);
    return [A.lathe(prof.concat([prof[0]]), 48, 0, PI), cap(1), cap(-1)];
  }
  function Rof(z, k) {
    if (z <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) if (z <= k[i][0]) {
      const t = (z - k[i - 1][0]) / Math.max(1e-9, k[i][0] - k[i - 1][0]);
      return k[i - 1][1] + t * (k[i][1] - k[i - 1][1]);
    }
    return k[k.length - 1][1];
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), ov = Math.max(.2, p.overlap), lead = ov + c;
    const beadH = lead, ribH = lead, beadO = p.r + beadH, ribI = p.r + c, capI = beadO + c;
    const zB0 = p.beadZ, zB1 = zB0 + lead, zB2 = zB1 + p.crest, zB3 = zB2 + lead;
    const zR0 = zB0 - lead - p.crest - p.mouth, travel = 3 * lead + 2 * p.crest + 5;
    const lift = p.s * travel, zW = z => z + p.mouth + lift;
    const kB = [[zB0, p.r], [zB1, beadO], [zB2, beadO], [zB3, p.r]];
    const kR = [[zW(zR0), capI], [zW(zR0 + lead), ribI], [zW(zR0 + lead + p.crest), ribI],
      [zW(zR0 + 2 * lead + p.crest), capI]];
    let inter = -c;
    const zLo = Math.min(zB0, kR[0][0]) - .2, zHi = Math.max(zB3, kR[3][0]) + .2;
    const knots = kB.concat(kR).map(q => q[0]);
    for (let z = zLo; z <= zHi; z += .12) knots.push(z);
    for (const z of knots) inter = Math.max(inter, Rof(z, kB) - Rof(z, kR));
    const grow = Math.max(0, inter), clickAt = (lead + 2 * p.crest) / travel;
    const overlapAt = (3 * lead + 2 * p.crest) / travel;
    return { c, ov, lead, beadH, ribH, beadO, ribI, capI, capO: capI + p.wall, ri: p.r - p.wall,
      zB0, zB1, zB2, zB3, zR0, travel, lift, grow, clickAt, overlapAt,
      strain: grow / (p.r + c), falseClick: ov <= 0 || clickAt >= overlapAt };
  }
  function pieces(p, d) {
    const g = d.grow, ci = d.capI + g, co = d.capO + g, ri = d.ribI + g;
    const barrel = half([[d.ri, 0], [p.r, 0], [p.r, p.barrelH], [d.ri, p.barrelH]]);
    const bead = half([[p.r, d.zB0], [d.beadO, d.zB1], [d.beadO, d.zB2], [p.r, d.zB3]]);
    const cap = half([[ci, 0], [co, 0], [co, p.capH], [0, p.capH], [0, p.capH - p.crown], [ci, p.capH - p.crown]]);
    const rib = half([[ci, d.zR0], [ri, d.zR0 + d.lead], [ri, d.zR0 + d.lead + p.crest], [ci, d.zR0 + 2 * d.lead + p.crest]]);
    const out = [[0, 0, 26], [0, co + 10, 26]];
    return [
      { part: 1, tag: 'sectioned barrel tube', geos: barrel, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'sectioned cap cup', geos: cap, at: [0, 0, p.mouth + d.lift], explode: out, jump: true },
      { part: 3, tag: 'interference rib catch', geos: rib, at: [0, 0, p.mouth + d.lift], explode: out, jump: true },
      { part: 4, tag: 'keeper bead ring', geos: bead, at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 5.2, X = x => 150 + x * k, Z = z => 220 - z * k, L = p.mouth + d.lift;
    const both = (a, b, z0, z1, tok) => `<rect x="${X(a)}" y="${Z(z1)}" width="${(b - a) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>` +
      `<rect x="${X(-b)}" y="${Z(z1)}" width="${(b - a) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>`;
    const trap = (z, r0, r1, r2, r3, h0, h1, h2, tok) => {
      const pts = (s) => `${X(s * r0)},${Z(z)} ${X(s * r1)},${Z(z + h0)} ${X(s * r2)},${Z(z + h0 + h1)} ${X(s * r3)},${Z(z + h0 + h1 + h2)}`;
      return `<polygon points="${pts(1)} ${pts(-1).split(' ').reverse().join(' ')}" fill="var(${tok})"/>`;
    };
    const ci = d.capI + d.grow, co = d.capO + d.grow, ri = d.ribI + d.grow;
    svg.innerHTML = `${both(d.ri, p.r, 0, p.barrelH, '--p3')}
      ${trap(d.zB0, p.r, d.beadO, d.beadO, p.r, d.lead, p.crest, d.lead, '--p6')}
      ${both(ci, co, L, L + p.capH - p.crown, '--p4')}${both(0, co, L + p.capH - p.crown, L + p.capH, '--p4')}
      ${trap(L + d.zR0, ci, ri, ri, ci, d.lead, p.crest, d.lead, '--p5')}
      <text x="8" y="14" font-size="10">XZ · +Y kept · rib rides the bead · overlap ${d.ov.toFixed(2)} mm</text>
      <text x="8" y="248" font-size="9">${p.s === 0 ? 'HELD · rib on the far slope' : d.grow > .02 ? 'riding · hoop Δr ' + d.grow.toFixed(2) : 'CLEAR · pulled off'}</text>`;
  }
  Atlas.run({
    title: 'Cap interference rib', eyebrow: 'design-library / latches / cap-interference-rib',
    blurb: 'A continuous rib inside a pen cap rides over a matching bead on the barrel. The click is hoop strain and rebound — no hook, no undercut, no window.',
    meta: [['Row', 'L5-15'], ['Exemplar', 'pen cap'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Pull the cap +Z. The rib has already passed the bead crest and sits on the far slope. There is no hook face and no window: the hold is the hoop strain it takes to ride back over.',
      '<b>Stroke.</b> s=0 seated, gap = clr by construction. As s rises the rib climbs the bead; hoop Δr is derived as max(beadR − ribR) so the pair kiss rather than gap or cross. Past the crest the hoop snaps back. s=1 the rib is clear above the bead.',
      '<b>Click.</b> Shell rebound after the crest (INDEX L5-15). overlapAt is when the rib is axially clear; clickAt is crest passage. Closing (s↓) gains overlap first, then clicks. Timing is drawn, not measured. Polish kills hold and click together.',
      '<b>Teaching pose.</b> Cap, barrel, rib and bead are all +Y half-lathes so the matching profiles read in the cut. The named overlap is the peak radial interference — it is the whole mechanism.',
      '<b>Mould / print.</b> Shallow internal rib, usually stripped; side action N only if hot-strip is qualified. Parting at the mouth, off the rib land. Coupon overlap is 2.2 mm so it reads; a real pen rib is much finer. Barrel --p3; cap --p4; rib --p5; bead --p6. Force unknown.'
    ],
    public: {
      title: 'Cap interference rib', eyebrow: 'Moraine Works / latches / cap-interference-rib',
      blurb: 'A rib inside a cap rides over a bead on the barrel. The click is the cap hoop stretching and snapping back — no hook.',
      meta: [['Mechanism', 'interference rib'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a pen cap. A continuous rib inside the cap has to stretch over a matching bead on the barrel.',
        '<b>How it releases.</b> Pull. The rib rides over the bead, the cap hoop strains, then snaps down the far side. There is no hook, no undercut, and no window.',
        '<b>The click.</b> The hoop rebounding after the rib passes the crest. Polish the rib and the cap goes quiet, then falls off — hold and click are the same interference.',
        '<b>What you are looking at.</b> A sectioned cap and barrel so the rib and the bead are both visible. The number on the page is the peak radial overlap; that is the whole design.',
        '<b>Making it.</b> A shallow internal rib is usually stripped from the tool. The overlap here is drawn large so it reads; a real pen is much finer.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 capped; 1 pulled off', min: 0, max: 1, step: .01, note: 'Rib rides over the bead; hoop strain is derived from the profiles.', affects: 'all' },
      { key: 'overlap', label: 'Peak rib/bead overlap', min: 1.6, max: 3.0, step: .1, unit: ' mm', note: 'Named interference. The hoop must grow this Δr to pass the crest. Coupon size so it reads.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Seated gap on the far slope, and the running fit of the rib on the barrel.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 260',
    readouts: (p, d) => [
      ['Peak rib/bead overlap', d.ov.toFixed(2) + ' mm — the named interference; hoop Δr to pass', d.ov < 1.5 ? 'warn' : 'ok'],
      ['Current hoop Δr', d.grow.toFixed(2) + ' mm (0 seated/clear; ' + d.ov.toFixed(2) + ' on the crest land)', 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK' : 'rebound clickAt ' + d.clickAt.toFixed(2) + ', clear overlapAt ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Hoop snap', d.falseClick ? 'FALSE CLICK' : (Math.abs(p.s - d.clickAt) < .03 ? 'CLICK — shell rebound at the crest' : (p.s === 0 ? 'HELD — rib on the far slope' : p.s === 1 ? 'CLEAR — pulled off' : (d.grow > .02 ? 'riding' : 'axially clear'))), d.falseClick ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Load / land', '+Z on the cap · far slope of the bead · no hook', 'ok']
    ],
    works: { touch: [['interference rib', 'keeper bead'], ['interference rib', 'sectioned barrel']],
      moves: ['sectioned cap', 'interference rib'], stays: ['sectioned barrel', 'keeper bead'] },
    parts: [
      { n: 1, name: 'Sectioned barrel', tok: '--p3' },
      { n: 2, name: 'Sectioned cap', tok: '--p4' },
      { n: 3, name: 'Interference rib', tok: '--p5' },
      { n: 4, name: 'Keeper bead', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 3, 21.75], span: 56, theta: -1.45, phi: 1.05 }
  });
})();
