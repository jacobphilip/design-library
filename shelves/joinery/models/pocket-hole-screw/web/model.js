// M97 pocket-hole-screw — INDEX A2-20. No JAANUS. Fastener + butt.
// Rail 20×40×70 butted to a 20×20×70 stile (T in plan). Two Ø4 screws
// at 15° from stepped pockets on the rail underside (z = 0).
// Load: screws take +X tension that would open the butt; the butt takes
// compression. Stopping face: shanks in the stile. Not gravity.
// Channel is a 15° XZ slot (not a Kreg cylinder). Floor under the slot 4.3.
// Defaults: Ø4.00 in 4.40; pocket open through the rail end; stile back 5.80. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, stile_l: 70, rail_l: 70, rail_w: 40, ang: 15, pkX: 16, pkL: 80, pkD: 12, screw_d: 4, embed: 14, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function xz(pts, y0, y1) {
    const dy = y1 - y0;
    if (dy < 0.05) return null;
    return A.extrude(A.poly(pts), dy, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }
  const pushXZ = (g, pts, y0, y1) => { const e = xz(pts, y0, y1); if (e) g.push(e); };

  function derive(P) {
    const c = P.clr, th = P.ang * Math.PI / 180, tn = Math.tan(th), cs = Math.cos(th);
    const rh = (P.screw_d / 2 + c) / cs, xH = P.pkX + 2, zH = P.pkD * 0.5, pk1 = Math.min(P.rail_l, P.pkX + P.pkL);   // rh is the slot's VERTICAL half-height: a cylinder tilted th needs r/cos(th) (session fix 2026-09-17)
    const zAt = x => zH + (xH - x) * tn;
    const xHole = -P.embed - c - rh * Math.sin(th), back = P.s + xHole, floor = zAt(P.pkX) - rh;   // pocket end deep enough for the tilted screw tip (session fix)
    const roof = P.s - zAt(0) - rh, yS = P.rail_w / 4, pkW = 8;
    const over = floor < 0.05 || roof < 0.05 || back < 0.05 || pk1 > P.rail_l ||
      P.pkD >= P.s - 0.05 || xH + 4 >= pk1 || zAt(-P.embed) + rh >= P.s - 0.05;
    return {
      th, tn, cs, rh, xH, zH, pk1, xHole, back, floor, roof, yS, pkW,
      zAt, screwL: (xH + P.embed) / Math.max(cs, 0.2),
      glue: P.s * P.rail_w,
      fit: P.screw_d <= 2 * rh - 2 * c + 1e-9,
      thin: floor < 3 || back < 3 || roof < 3,
      over, assembles: 'screws at '+P.ang+'° XZ toward −x/+z; rail already butted'
    };
  }

  function railGeos(P, D) {
    const g = [], h = P.s, L = P.rail_l, w2 = P.rail_w / 2, yS = D.yS, hw = D.pkW / 2;
    add(g, L, w2 - yS - hw, h, 0, -w2, 0);
    add(g, L, 2 * (yS - hw), h, 0, -yS + hw, 0);
    add(g, L, w2 - yS - hw, h, 0, yS + hw, 0);
    const zT = x => D.zAt(x) + D.rh, zB = x => D.zAt(x) - D.rh;
    const roof = [[0, zT(0)], [0, h], [L, h], [L, 0], [D.pk1, 0], [D.pk1, P.pkD], [P.pkX, P.pkD], [P.pkX, zT(P.pkX)]];
    const under = [[0, 0], [P.pkX, 0], [P.pkX, zB(P.pkX)], [0, zB(0)]];
    [-yS, yS].forEach(y => { pushXZ(g, roof, y - hw, y + hw); pushXZ(g, under, y - hw, y + hw); });
    return g;
  }
  function stileGeos(P, D) {
    const g = [], h = P.s, t = P.s, L = P.stile_l, yS = D.yS, hw = D.pkW / 2, y0 = -L / 2, y1 = L / 2;
    add(g, t, (-yS - hw) - y0, h, -t, y0, 0);   // −y band up to the −Y screw's pocket (session fix 2026-09-17: was +yS, spanning across the pocket)
    add(g, t, 2 * (yS - hw), h, -t, -yS + hw, 0);
    add(g, t, y1 - (yS + hw), h, -t, yS + hw, 0);
    const zT = x => D.zAt(x) + D.rh, zB = x => D.zAt(x) - D.rh, xb = D.xHole;
    const back = [[-t, 0], [xb, 0], [xb, h], [-t, h]];
    const lo = [[xb, 0], [0, 0], [0, zB(0)], [xb, zB(xb)]];
    const hi = [[xb, zT(xb)], [0, zT(0)], [0, h], [xb, h]];
    [-yS, yS].forEach(y => { pushXZ(g, back, y - hw, y + hw); pushXZ(g, lo, y - hw, y + hw); pushXZ(g, hi, y - hw, y + hw); });
    return g;
  }
  function screwGeos(P, D, y) {
    const r = P.screw_d / 2, rot = -Math.PI / 2 + D.th;
    return [
      A.cyl(r, r, D.screwL, 0, 0, 0).rotateY(rot).translate(D.xH, y, D.zH),
      A.cyl(r + 1.4, r + 1.4, 3, 0, 0, 0).rotateY(rot + Math.PI).translate(D.xH, y, D.zH)
    ];
  }

  function pieces(P, D) {
    const wx = Math.cos(D.th) * P.open, wz = -Math.sin(D.th) * P.open;
    const travel=(P.s+D.rh+P.clr)/Math.sin(D.th);
    const ex = Math.cos(D.th) * travel, ez = -Math.sin(D.th) * travel;
    return [
      { part: 1, stage: 1, tag: 'rail', geos: railGeos(P, D), at: [0, 0, 0], explode: [36, 0, 0] },   // open withdraws the screws only (session fix: moving the rail too put the shank off its slot line)
      { part: 2, stage: 1, tag: 'stile', geos: stileGeos(P, D), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 3, stage: 0, tag: 'screw −Y', geos: screwGeos(P, D, -D.yS), at: [wx, 0, wz], explode: [ex, 0, ez] },
      { part: 3, stage: 0, tag: 'screw +Y', geos: screwGeos(P, D, D.yS), at: [wx, 0, wz], explode: [ex, 0, ez] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Screw Ø / vertical slot', P.screw_d.toFixed(2) + ' / ' + (2 * D.rh).toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Angle / embed', P.ang.toFixed(0) + '° / ' + P.embed.toFixed(1) + ' mm', D.over ? 'warn' : 'ok'],
      ['Floor under channel', mm(D.floor), D.floor < 3 || D.over ? 'warn' : 'ok'],
      ['Stile back wall', mm(D.back), D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Roof above exit', mm(D.roof), D.roof < 3 || D.over ? 'warn' : 'ok'],
      ['Butt area', D.glue.toFixed(0) + ' mm² (compression only)', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 1.35, X = x => 70 + x * k, Z = z => 140 - z * k;
    const r = (x, z, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const zT0 = D.zAt(0) + D.rh, zB0 = D.zAt(0) - D.rh, zTp = D.zAt(P.pkX) + D.rh;
    svg.innerHTML = `<g>
      ${r(-P.s, 0, P.s, P.s, '--p4')}${r(0, P.pkD, P.rail_l, P.s - P.pkD, '--p3')}
      ${r(D.pk1, 0, P.rail_l - D.pk1, P.pkD, '--p3')}
      ${r(0, 0, P.pkX, D.zAt(P.pkX) - D.rh, '--p3')}
      <polygon points="${X(0)},${Z(zT0)} ${X(P.pkX)},${Z(zTp)} ${X(P.pkX)},${Z(P.pkD)} ${X(0)},${Z(P.s)}" fill="var(--p3)" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>
      <line x1="${X(D.xH)}" y1="${Z(D.zH)}" x2="${X(-P.embed)}" y2="${Z(D.zAt(-P.embed))}" stroke="var(--p5)" stroke-width="2.2"/>
      <path d="M${X(-P.embed + 4)} ${Z(D.zAt(-P.embed) + 6)} L${X(-P.embed)} ${Z(D.zAt(-P.embed))} m3,-6 l-3,6 l6,2" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · ${P.ang}° screw into the stile</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">Ø ${P.screw_d.toFixed(1)}/${(2 * D.rh).toFixed(2)} · floor ${D.floor.toFixed(1)} · back ${D.back.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / pocket-hole-screw',
    title: 'Pocket-hole screw',
    blurb: 'A rail butted to a stile and held by two pocket screws at 15° from stepped pockets on the rail’s back. Honest name: <b>fastener + butt</b>. Rail red, stile white, screws green.',
    meta: [['Catalogue', 'A2-20'], ['Coupon', 'rail 20 × 40 × 70 · stile 20 × 20 × 70'], ['Screws', 'Ø4 · 15° · 14 mm into the stile'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> The screws take the tension that would open the butt. The butt faces take compression. It does not take a moment the way a tenon does — the rail can pivot on the shanks if the pockets crush.',
      '<b>How it goes together.</b> Butt the rail to the stile, then drive both screws from the pockets at 15° into the stile. The extended access pockets give each head a straight withdrawal path. Explode withdraws both screws fully below the rail in stage 0, then parts the rail in stage 1. Geometry from the catalogue’s description, not yet checked against a plate.',
      '<b>Pine.</b> Drill; a pocket jig is a GAP (none recorded). Grain along each member. Driving into the stile’s face grain, not its end. Two screws because one lets the rail spin.',
      '<b>PETG.</b> 0.20 mm/face on the shanks. Print the rail pocket-up so the 15° floor is a wall of plastic, not a staircase of layers. Print the stile on a long face. Screws on their side.',
      '<b>Colour.</b> Rail <code>--p3</code> → Overture red PETG. Stile <code>--p4</code> → Overture white. Screws <code>--p5</code> → Overture green — the third spool because they are the joint.',
      '<b>Watch.</b> The channel is a rectangular 15° slot, not a Kreg cylindrical counterbore. Floor under 3 mm peels. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / pocket-hole screw',
      title: 'Pocket-hole screw',
      blurb: 'A rail butted to a stile and held by two screws driven at 15° from stepped pockets on the rail’s back. The wood joint is a butt; the screws are what stop it opening. Geometry from the catalogue’s description, not yet checked against a plate. Turn it, then explode — the screws withdraw along the 15° drive, then the rail parts.',
      meta: [['Joint', 'Pocket-hole screw · fastener + butt'], ['Takes', 'tension in the screws; compression at the butt'], ['Does not take', 'a moment the way a tenon does'], ['Coupon', 'rail 20 × 40 · two Ø4 screws at 15°']],
      how: [
        '<b>What it is for.</b> Face frames, cabinets, anything you would rather screw than chop a mortise. The honest name is fastener plus butt.',
        '<b>The parts.</b> The rail carries two pockets on its back. The stile is the standing member the screws bite. The two screws are the joint.',
        '<b>Putting it together.</b> Butt the rail to the stile and drive both screws from the pockets. The access pockets extend to the rail end for straight head withdrawal. Explode withdraws screws in stage 0 until they clear below the rail; the rail separates in stage 1.',
        '<b>Cutting and printing.</b> In pine a pocket jig sets the 15°. Printed: rail with the pockets up so the slope is a wall; stile on a long face.',
        '<b>Colour.</b> Rail one colour, stile the other, screws a third — the fasteners are the piece you are meant to see. The arrow on the drawing is the drive into the stile.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock (stile / rail H)', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Stile thickness and both heights. Roof above the exit is this minus the 15° rise.' },
      { key: 'rail_w', label: 'Rail width', min: 28, max: 50, step: 1, unit: ' mm', affects: 'all', note: 'Y. Two screws sit at ± width/4. Narrower pinches the pockets together.' },
      { key: 'rail_l', label: 'Rail length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Along X from the butt. The access pocket runs through the far end for straight head withdrawal.' },
      { key: 'stile_l', label: 'Stile length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Along Y. Rail is centred on it.' },
      { key: 'ang', label: 'Drive angle', min: 10, max: 20, step: 1, unit: '°', affects: 'all', note: 'From the rail axis. 15° is the usual pocket-screw angle. Steeper eats the roof.' },
      { key: 'pkX', label: 'Pocket setback', min: 12, max: 24, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the pocket’s near wall sits from the butt. Longer run, more rise.' },
      { key: 'pkD', label: 'Pocket depth', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'From the underside. The screw head sits at half this. Deeper thins the roof.' },
      { key: 'screw_d', label: 'Screw Ø', min: 3, max: 5, step: 0.5, unit: ' mm', affects: 'all', note: 'Shank. Hole is this plus 2·clr. Head is this plus 2.8 mm.' },
      { key: 'embed', label: 'Embed in stile', min: 8, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the tip sits into the stile. Remaining back wall is stock minus this minus clr.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the shank (2·clr) and at the stile hole end (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 6, step: 1, unit: ' mm', affects: 'all', note: 'Withdraws only the screws on their selected axis. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Rail, stile and two screws',
    parts: [
      { n: 1, name: 'rail', dims: 'pockets on the back', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'stile', dims: 'blind holes · face grain', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'screws', dims: 'Ø4 · 15° stand-ins', qty: 2, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [P.rail_l / 3, 0, P.s / 2], span: P.rail_l + 50, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
