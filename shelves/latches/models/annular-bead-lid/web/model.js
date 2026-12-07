// L2-05 — annular bead / hoop snap; deli-soup / Rubbermaid food-tub lid.
// Coupon Ø36 tub, 0.8 mm bead; teaching size, not a measured tub.
// Load: lid pull +Z; bead LOWER ramp bears on the integral lip's UPPER face.
// Choice: +Y half-section of both continuous parts; capped cut lies through axis.
// Camera faces the cut: bead, lip and empty groove remain exposed during stroke.
// Uniform radial profile growth illustrates hoop strain, not local peel or
// an elastic solution; no pivot. Released hoop stays expanded for comparison.
// Click: shell rebound (L5-15), shown at completion of closing contraction.
// Closing runs s DOWN: overlap starts .30, modelled clickAt 0; not measured.
// Defaults: .20 clearance (floor .05), .60 radial capture, .80 full growth.
// Mould L7-05: side action N ONLY with qualified hot stripping of both parts;
// otherwise split tooling. PL at tub mouth and lid skirt opening, off snap lands.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, r: 18, wall: 2.4, h: 20,
    bead: 0.8, beadH: 2.4, lipH: 2.2, crown: 2.6, base: 2.4,
    travel: 12, explodeLift: 24 };
  const sExp = 0.40;
  function derive(p) {
    const c = Math.max(0.05, p.clr), lead = Math.min(p.bead, p.beadH * 0.4);
    const need = Math.max(0, p.bead - c), full = Math.max(1e-6, p.bead);
    const overlapAt = sExp * need / full, clickAt = 0;
    const grow = full * Math.min(1, p.s / sExp);
    const lift = p.travel * Math.max(0, (p.s - sExp) / (1 - sExp));
    const rLip0 = p.r + c, interf = p.bead - c - grow, strain = grow / rLip0;
    const rOut = p.r + p.bead + c + grow + p.wall, z0 = p.h - p.beadH;
    return { c, lead, grow, lift, overlapAt, clickAt, interf, strain, rOut, z0,
      capture: p.bead - c, axialClear: lift - p.beadH - c - p.lipH,
      zTop: p.h + c + p.crown + lift,
      falseClick: need <= 0 || clickAt >= overlapAt,
      hold: interf > 0 && lift === 0 };
  }
  function profiles(p, d) {
    const g = d.grow, L = d.lift, r = p.r, c = d.c, w = p.wall, rB = r + p.bead;
    const rLip = r + c + g, rCav = rB + c + g, rOut = rCav + w;
    const z0 = d.z0, zLip = z0 - c + L, zBot = zLip - p.lipH, zTop = d.zTop;
    return {
      cup: [[0, 0], [r, 0], [r, z0], [rB, z0 + d.lead], [rB, p.h - d.lead],
        [r, p.h], [r - w, p.h], [r - w, p.base], [0, p.base], [0, 0]],
      lid: [[rLip, zBot], [rOut, zBot], [rOut, zTop], [0, zTop], [0, zTop - p.crown],
        [rCav, zTop - p.crown], [rCav, zLip], [rLip, zLip], [rLip, zBot]]
    };
  }
  function pieces(p, d) {
    const s = profiles(p, d);
    return [
      { part: 1, tag: 'tub with integral bead', geos: [section(s.cup)], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'lid with integral retaining lip', geos: [section(s.lid)],
        at: [0, 0, 0], explode: [0, 0, p.explodeLift], jump: true }
    ];
  }
  function section(profile) {
    // Retain y >= 0; close both radial ends with the actual material profile.
    // Join caps to the curved surface so the probe sees one closed solid.
    const surfaces = [A.lathe(profile, 32, 0, Math.PI).toNonIndexed(),
      ...[-1, 1].map(sign => new THREE.ShapeGeometry(
        A.poly(profile.map(([r, z]) => [sign * r, z]))
      ).rotateX(Math.PI / 2).toNonIndexed())];
    const geo = new THREE.BufferGeometry();
    for (const key of ['position', 'normal']) {
      const values = [];
      for (const surface of surfaces) values.push(...surface.getAttribute(key).array);
      geo.setAttribute(key, new THREE.Float32BufferAttribute(values, 3));
    }
    surfaces.forEach(surface => surface.dispose());
    return geo;
  }
  function elevation(svg, p, d) {
    const s = profiles(p, d), top = d.zTop;
    svg.setAttribute('viewBox', `${-d.rOut - 6} ${-top - 12} ${2 * d.rOut + 22} ${top + 20}`);
    const bits = [];
    const poly = (pts, tok, dx) => bits.push(`<polygon points="${pts.map(([x, z]) => `${x + dx},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    for (const sg of [-1, 1]) {
      poly(s.cup.map(([r, z]) => [sg * r, z]), '--p3', 0);
      poly(s.lid.map(([r, z]) => [sg * r, z]), '--p4', 0);
    }
    bits.push(`<path d="M${d.rOut + 3},${-top + 2}v-11 m-2,3 l2,-3 l2,3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    bits.push(`<text x="${-d.rOut}" y="${-top - 4}" font-size="2" font-family="var(--f-mono)" fill="var(--ink)">+Z load · bead underside bears on lip · Δr ${d.grow.toFixed(2)}</text>`);
    svg.innerHTML = bits.join('');
  }
  Atlas.run({
    title: 'Annular bead lid',
    eyebrow: 'design-library / latches / annular-bead-lid',
    blurb: 'A round tub rim with an external bead and a lid with a matching internal lip. Stroke illustrates release: the skirt grows in radius (hoop strain), then lifts clear.',
    meta: [['Row', 'L2-05'], ['Exemplar', 'deli-soup / Rubbermaid food-tub lid'], ['Force', 'unknown']],
    how: [
      '<b>What it holds.</b> Axial pull on the lid (+Z). The lip sits under the bead; the bead\'s lower face is the land. It does not seal, and it does not stop rotation.',
      '<b>Stroke.</b> The front half is sectioned away to expose the bead, lip and groove; the real parts are complete hoops. Uniform hoop expansion stands in for local peeling: the radius grows, then the lid lifts. The released hoop stays expanded to show the required travel. Reverse Stroke to close; CLICK marks completion of hoop rebound at s=0, after capture. Timing and force are unmeasured.',
      '<b>Mould.</b> The bead is an annular undercut. Side action N only if hot stripping is qualified; otherwise split tooling is needed. Parting lines at the tub mouth and lid skirt opening keep flash off the snap lands. Print the lid crown-down and the tub on its floor.',
      '<b>Watch.</b> Elephant foot on the bead land changes the snap. A printed hoop is a geometry coupon — the production part is moulded, usually PE or PP, not PETG. Force unmeasured.',
      '<b>Colour.</b> Tub and integral bead <code>--p3</code> → Overture red PETG; lid and integral lip <code>--p4</code> → Overture white PETG. Two colours distinguish the two printable parts.'
    ],
    public: {
      title: 'Annular bead lid',
      eyebrow: 'Moraine Works / latches / annular bead lid',
      blurb: 'A lid that peels off a round tub. The skirt is a hoop: it grows in radius over the bead, then lifts clear.',
      meta: [['Catch', 'Annular bead / hoop snap'], ['Release', 'Peel'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A round lid that holds by a lip under an external bead. The load is an axial pull on the lid; the lower face of the bead is what stops it.',
        '<b>How it releases.</b> The front half is sectioned away to expose the bead, lip and groove; the real parts are complete hoops. Stroke illustrates peeling with uniform radial expansion, followed by lift. The hoop stays expanded after release to show travel; local flexing and rebound dynamics are not simulated. Explode separates the two integral parts.',
        '<b>The click.</b> Shell rebound after passing the bead. Close by decreasing Stroke: overlap returns first, then CLICK marks the fully contracted seat at zero. This is an illustrative event, not measured acoustic timing.',
        '<b>Mould.</b> The bead is an annular undercut. A tool can hot-strip it only if that is qualified; otherwise split tooling is needed. Parting lines lie at the tub mouth and lid skirt opening, away from snap lands.',
        '<b>Print.</b> Lid crown-down, tub on its floor. A printed hoop proves the geometry; the moulded part is a different material and a different tool.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Release: expand the hoop, then lift. Decrease Stroke to close; overlap returns before the modelled seated click.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.6, step: 0.05, unit: ' mm', note: 'Floored at 0.05 mm on this round-in-round pair. Added to the lip, cavity and axial seat.', affects: 'all' },
      { key: 'bead', label: 'Bead radial height', min: 0.4, max: 1.4, step: 0.1, unit: ' mm', note: 'Radial overlap at rest is bead minus clearance. That overlap is the hold, and it is the Δr the hoop must grow.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '-28 -42 90 62',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', d.c > 0.45 ? 'warn' : 'ok'],
      ['Seated radial capture', d.capture.toFixed(2) + ' mm', d.capture > 0 ? 'ok' : 'warn'],
      ['Current radial overlap', d.interf.toFixed(2) + ' mm (negative = clear)', d.capture > 0 ? 'ok' : 'warn'],
      ['Lip bottom above bead', d.axialClear.toFixed(2) + ' mm', p.s === 1 && d.axialClear <= 0 ? 'warn' : 'ok'],
      ['Hoop strain Δr/r', d.strain.toFixed(3) + '  (Δr ' + d.grow.toFixed(2) + ' mm)', d.strain > 0.08 ? 'warn' : 'ok'],
      ['Click vs overlap', 'closing s↓: overlap below ' + d.overlapAt.toFixed(2) + ', seated click at ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Hoop snap', d.falseClick ? 'FALSE CLICK — no seated capture' : (Math.abs(p.s - d.clickAt) < 1e-9 ? 'CLICK on closing — seated / holding' : (d.hold ? 'holding' : 'released')), d.falseClick ? 'warn' : 'ok'],
      ['Load / land', '+Z on the lid · bead lower face', 'ok']
    ],
    works: { touch: [['tub', 'lid']], moves: ['lid'], stays: ['tub'] },
    parts: [
      { n: 1, name: 'tub with keeper bead', dims: 'hollow cup, integral external bead', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'lid with retaining lip', dims: 'continuous skirt, crown and internal groove', qty: 1, status: 'design', tok: '--p4' },
    ],
    view: (p, d) => ({ center: [0, 0, p.h / 2], span: Math.max(2 * d.rOut, d.zTop) * 1.35, theta: -Math.PI / 2, phi: 1.15 })
  });
})();
