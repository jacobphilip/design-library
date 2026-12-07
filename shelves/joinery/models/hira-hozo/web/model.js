// M98 hira-hozo — INDEX A3-12. 平ほぞ hira-hozo, the plain stub tenon.
// JAANUS hozo: "the single rectangular tenon * hirahozo 平ほぞ".
// Rail 20×20×70 into a standing post 20×20×80; tenon ⅓ thickness × 14 deep,
// 12 high, blind mortise. Load: +X of the rail stopped by the mortise end and
// the shoulders; shear at the tenon. No pin — no tension. Gravity not in play.
// Defaults: tenon 7.00×12.00×13.80 in 7.40×12.40×14.00; cheeks 6.30; back 5.80.
// At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_h: 80, rail_l: 70, tenon_y: 7, tenon_z: 12, tenon_l: 14, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, seat = (P.post_h - s) / 2;
    const mY = P.tenon_y + 2 * c, mZ = P.tenon_z + 2 * c, mD = P.tenon_l + c;
    const face = s / 2, xM = face - mD, tX = face - P.tenon_l;
    const z0 = seat + (s - P.tenon_z) / 2, zLo = z0 - c, zHi = z0 + P.tenon_z + c;
    const cheek = (s - mY) / 2, back = s - mD, horn = (s - mZ) / 2, body = P.rail_l - P.tenon_l;
    const over = cheek < 0.05 || back < 0.05 || horn < 0.05 || body < 0.05 ||
      mD >= s || mY >= s || mZ >= s || zLo < 0.05 || zHi > P.post_h - 0.05;
    return {
      seat, mY, mZ, mD, face, xM, tX, z0, zLo, zHi, cheek, back, horn, body,
      glue: P.tenon_y * P.tenon_z + 2 * s * ((s - P.tenon_z) / 2),
      fit: P.tenon_y <= mY - 2 * c + 1e-9 && P.tenon_z <= mZ - 2 * c + 1e-9,
      thin: cheek < 3 || back < 3 || horn < 3,
      over, assembles: '+x — tenon into the blind mortise'
    };
  }

  function railGeos(P, D) {
    const g = [], s = P.s;
    add(g, D.body, s, s, D.face, -s / 2, D.seat);
    add(g, P.tenon_l, P.tenon_y, P.tenon_z, D.tX, -P.tenon_y / 2, D.z0);
    return g;
  }
  function postGeos(P, D) {
    const g = [], s = P.s, y0 = -s / 2;
    add(g, D.back, s, P.post_h, -s / 2, y0, 0);
    add(g, D.mD, s, D.zLo, D.xM, y0, 0);
    add(g, D.mD, s, P.post_h - D.zHi, D.xM, y0, D.zHi);
    add(g, D.mD, D.cheek, D.mZ, D.xM, y0, D.zLo);
    add(g, D.mD, D.cheek, D.mZ, D.xM, s / 2 - D.cheek, D.zLo);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'rail', geos: railGeos(P, D), at: [P.open, 0, 0], explode: [36, 0, 0] },
      { part: 2, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], explode: [-18, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, Y', P.tenon_y.toFixed(2) + ' / ' + D.mY.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, Z', P.tenon_z.toFixed(2) + ' / ' + D.mZ.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, depth', P.tenon_l.toFixed(2) + ' / ' + D.mD.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Cheeks (Y)', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining back wall', mm(D.back), D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Shoulder + tenon end', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 1.15, X = x => 70 + x * k, Z = z => 152 - z * k;
    const r = (x, z, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const s = P.s;
    svg.innerHTML = `<g>
      ${r(-s / 2, 0, D.back, P.post_h, '--p4')}
      ${r(D.xM, 0, D.mD, D.zLo, '--p4')}${r(D.xM, D.zHi, D.mD, P.post_h - D.zHi, '--p4')}
      ${r(D.face, D.seat, D.body, s, '--p3')}${r(D.tX, D.z0, P.tenon_l, P.tenon_z, '--p3')}
      <path d="M${X(D.face + 14)} ${Z(D.seat + s / 2)} L${X(D.face + 2)} ${Z(D.seat + s / 2)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · 平ほぞ · +X into hozoana</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${P.tenon_y.toFixed(1)}×${P.tenon_z.toFixed(0)}×${P.tenon_l.toFixed(0)} · cheek ${D.cheek.toFixed(1)} · back ${D.back.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / hira-hozo',
    title: 'Hira-hozo',
    blurb: '<b>平ほぞ hira-hozo</b> — the plain rectangular stub tenon into a blind mortise. JAANUS names it as the basic tenon. Rail red, post white. ⅓ thickness, 14 mm deep.',
    meta: [['Catalogue', 'A3-12'], ['Coupon', '20 × 20 · rail 70 · post 80'], ['Tenon', '7 × 12 × 14 · ⅓ thickness · blind'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression of the rail into the post, stopped by the mortise end and the shoulders. Shear at the tenon. It does not take tension — there is no pin (that is 長ほぞ込栓打ち). Not a haunch, not a collar.',
      '<b>How it goes together.</b> Slide the rail +x until the shoulders land on the post face and the tenon hits the mortise floor. Explode is that push reversed. The mortise is blind — not through.',
      '<b>Pine.</b> Drill press plus GAP chisels. Grain along the rail and along the post. The ⅓-thickness rule is the cheeks; going thicker splits the post, going thinner shears the tenon.',
      '<b>PETG.</b> 0.20 mm/face on Y and Z (2·clr) and at the mortise end (1·clr). Print the post on the mortised face, pocket up. Print the rail on a cheek so the tenon is walls, not layers.',
      '<b>Colour.</b> Rail <code>--p3</code> → Overture red PETG (the tenon). Post <code>--p4</code> → Overture white (ほぞ穴 hozoana). Two colours so the shoulders are the seam.',
      '<b>Name.</b> 平ほぞ, romanised hira-hozo (old: hoso). JAANUS: the single rectangular tenon. Mortise ほぞ穴 hozoana. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / hira-hozo',
      title: 'Hira-hozo — plain tenon',
      blurb: 'A rail ending in a rectangular stub tenon, pushed into a blind mortise in a post. Japanese <b>平ほぞ</b>, romanised <b>hira-hozo</b>, described by JAANUS as the single rectangular tenon — the basic ほぞ. The mortise does not go through. Turn it, then explode — the rail withdraws along the tenon.',
      meta: [['Joint', '平ほぞ hira-hozo · plain stub tenon'], ['Takes', 'a push into the post; shear at the tenon'], ['Does not take', 'a pull — there is no pin on this coupon'], ['Coupon', '20 mm square · tenon 7 × 12 × 14 · ⅓ thickness']],
      how: [
        '<b>What it is for.</b> The ordinary rail-to-post joint: shoulders bear, the tenon locates and takes shear. Add a pin if you need it to stay under a pull.',
        '<b>The name.</b> 平ほぞ, hira-hozo — a flat, rectangular tenon. JAANUS lists it as the single rectangular tenon among many shapes. The mortise is ほぞ穴 hozoana. The tenoned piece is the rail; the mortised piece is the post.',
        '<b>Putting it together.</b> Push the tenon into the post until the shoulders land. Explode on this page is that push reversed.',
        '<b>Cutting and printing.</b> In pine the ⅓-thickness rule keeps wood on both cheeks. Printed: post with the pocket up; rail on a cheek so the tenon is a wall of plastic.',
        '<b>Colour.</b> Rail one colour, post the other, so the shoulders are the seam you can read. The arrow on the drawing is the push into the mortise.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Square section of both. Cheeks are (stock − tenon Y − 2·clr) / 2. ⅓-thickness is the usual tenon Y.' },
      { key: 'post_h', label: 'Post height', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Standing post. Rail is centred on this.' },
      { key: 'rail_l', label: 'Rail length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Including the tenon. Body is this minus tenon length.' },
      { key: 'tenon_y', label: 'Tenon thickness', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Y, the ⅓-thickness dimension. Mortise is this plus 2·clr.' },
      { key: 'tenon_z', label: 'Tenon height', min: 8, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'Z, centred in the rail. Remaining horns above and below are (stock − this − 2·clr) / 2.' },
      { key: 'tenon_l', label: 'Tenon length', min: 8, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the post. Remaining back wall is stock minus this minus clr. Spec default 14.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On Y and Z (2·clr) and at the mortise end (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Withdraws the rail on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Rail and post',
    parts: [
      { n: 1, name: 'rail', dims: 'stub tenon · ⅓ thickness', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'post', dims: 'blind hozoana', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.s / 2, 0, P.post_h / 2], span: P.post_h + 36, theta: -0.8, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
