// M68 kama-tsugi — INDEX A3-02. 鎌継 gooseneck splice. No seed.
// JAANUS: "a gooseneck tenon and mortise joint … the neck of the tenon is
// roughly square or rectangular … the head was tapered and resembled a
// blunted arrow. … The mortise is cut into one section, and the tenon …
// is cut into the other."
// No seat (that is 腰掛鎌継). Tenon in the upper ¾; B’s pocket open +Z, floor
// at ¼ height. Neck 8×10; head 16→12 over 8. A drops −Z. Load −Z at the floor;
// ±X stopped by the head shoulders. Open +Z: no uplift.
// Defaults: neck 8.00 in 8.40; head 16.00→12.00 in 16.40→12.40; tip 7.80 in
// 8.00; floor 0.20; rem at head 1.80 (warn). At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, h: 20, n: 8, nL: 10, h0: 16, h1: 12, hL: 8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, floorZ = P.h * 0.25, n2 = P.n / 2, h02 = P.h0 / 2, h12 = P.h1 / 2;
    const tEnd = P.nL + P.hL, tM = Math.max(tEnd - c, P.nL + 0.05);
    const nF = P.n + 2 * c, h0F = P.h0 + 2 * c, h1F = P.h1 + 2 * c;
    const halfTip = h02 + (h12 - h02) * ((tM - P.nL) / Math.max(P.hL, 0.05));
    const xA0 = -(P.len - tEnd), remH = (P.w - h0F) / 2, remN = (P.w - nF) / 2, remT = (P.w - h1F) / 2;
    const over = floorZ < 0.05 || tM < P.nL + 0.05 || P.len - tEnd < 0.05 || P.n >= P.h0 ||
      P.h1 > P.h0 || h0F > P.w - 0.05 || nF > P.w || remH < 0.05 || remT < 0.05;
    return {
      floorZ, tEnd, tM, nF, h0F, h1F, halfTip, remH, remN, remT, xA0,
      kamaPts: [[0, -n2], [P.nL, -n2], [P.nL, -h02], [tM, -halfTip], [tM, halfTip], [P.nL, h02], [P.nL, n2], [0, n2]],
      cheekL: [[0, -P.w / 2], [tEnd, -P.w / 2], [tEnd, -h1F / 2], [P.nL, -h0F / 2], [P.nL, -nF / 2], [0, -nF / 2]],
      cheekR: [[0, nF / 2], [P.nL, nF / 2], [P.nL, h0F / 2], [tEnd, h1F / 2], [tEnd, P.w / 2], [0, P.w / 2]],
      glue: P.w * tEnd + (P.n * P.nL + (P.h0 + P.h1) / 2 * (tM - P.nL)),
      fit: P.n <= nF - 2 * c + 1e-9 && P.h0 <= h0F - 2 * c + 1e-9 && P.h1 <= h1F - 2 * c + 1e-9,
      thin: remH < 3 || remN < 3 || floorZ < 3,
      over, assembles: '+z — A drops into B; floor bears, kama takes tension along x'
    };
  }

  function halfA(P, D) {
    const g = [], w = P.w, h = P.h, zT = D.floorZ + P.clr, zh = h - zT;
    add(g, P.len - D.tEnd, w, h, D.xA0, -w / 2, 0);
    if (zh >= 0.05 && D.tM >= 0.05) g.push(A.extrude(A.poly(D.kamaPts), zh, zT));
    return g;
  }
  function halfB(P, D) {
    const g = [], w = P.w, h = P.h, zh = h - D.floorZ;
    add(g, D.tEnd, w, D.floorZ, 0, -w / 2, 0);
    add(g, P.len - D.tEnd, w, h, D.tEnd, -w / 2, 0);
    if (zh >= 0.05) {
      g.push(A.extrude(A.poly(D.cheekL), zh, D.floorZ));
      g.push(A.extrude(A.poly(D.cheekR), zh, D.floorZ));
    }
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'gooseneck half', geos: halfA(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, tag: 'mortise half', geos: halfB(P, D), at: [0, 0, 0], explode: [0, 0, -22] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.n.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket (shoulder)', P.h0.toFixed(2) + ' / ' + D.h0F.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket (tip)', P.h1.toFixed(2) + ' / ' + D.h1F.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Floor gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining at head', mm(D.remH), D.remH < 3 || D.over ? 'warn' : 'ok'],
      ['Floor thickness', mm(D.floorZ), D.floorZ < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² floor + kama plan', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const k = 1.15, px = 16 - D.xA0 * k, py = 78, sx0 = 198, sz0 = 148, ks = 0.85;
    const Px = x => px + x * k, Py = y => py - y * k;
    const Sx = x => sx0 + (x - D.xA0) * k * ks, Sz = z => sz0 - z * k;
    const r = (x, y, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok, X, Y) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const zT = D.floorZ + P.clr, w = P.w, h = P.h;
    svg.innerHTML = `<g>
      ${r(Px(D.xA0), Py(w / 2), (P.len - D.tEnd) * k, w * k, '--p3')}
      ${poly(D.kamaPts, '--p3', Px, Py)}
      ${poly(D.cheekL, '--p4', Px, Py)}
      ${poly(D.cheekR, '--p4', Px, Py)}
      ${r(Px(D.tEnd), Py(w / 2), (P.len - D.tEnd) * k, w * k, '--p4')}
      <path d="M${Px(-8)} ${Py(0)} L${Px(-1)} ${Py(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <path d="M${Px(D.tEnd + 10)} ${Py(0)} L${Px(D.tEnd + 2)} ${Py(0)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · ±X stopped by kama</text>
      ${r(Sx(D.xA0), Sz(h), (P.len - D.tEnd) * k * ks, h * k, '--p3')}
      ${r(Sx(0), Sz(h), D.tM * k * ks, (h - zT) * k, '--p3')}
      ${r(Sx(0), Sz(D.floorZ), D.tEnd * k * ks, D.floorZ * k, '--p4')}
      ${r(Sx(D.tEnd), Sz(h), (P.len - D.tEnd) * k * ks, h * k, '--p4')}
      <path d="M${Sx(D.tEnd / 2)} ${Sz(h + 10)} L${Sx(D.tEnd / 2)} ${Sz(D.floorZ + 1)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · −Z at floor</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.n.toFixed(1)}/${D.nF.toFixed(2)} · head ${P.h0.toFixed(1)}→${P.h1.toFixed(1)} · rem ${D.remH.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / kama-tsugi',
    title: 'Kama-tsugi',
    blurb: '<b>鎌継 kama-tsugi</b> — gooseneck splice, no seat. The tenon drops into a pocket open at the top, floor at ¼ height. The tapered head takes <b>tension along the beam</b>. A red, B white.',
    meta: [['Catalogue', 'A3-02'], ['Coupon', '20 × 20 × 70 mm'], ['Kama', 'neck 8×10 · head 16→12 × 8 · upper ¾'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the floor (¼ of the section). Tension ±X at the gooseneck head — the 16 mm shoulder cannot pass the 8 mm neck. It does not take uplift: the pocket is open +Z. The seated cousin is 腰掛鎌継.',
      '<b>How it goes together.</b> B has a matching pocket, open at the top, floor at ¼ height. Drop A along +z until the tenon lands on the floor. You cannot pull them apart along x. Explode is that drop reversed.',
      '<b>Pine.</b> Saw the neck, then the tapered head; chisels are a GAP. Medieval shape: a blunted arrow. Keep the remaining at the 16 mm shoulder — that is the wall. Grain along the beam; the head is short grain at the undercut.',
      '<b>PETG.</b> 0.20 mm/face on the kama in plan (2·clr) and at the tip and floor (1·clr). Print B on z = 0, pocket up. Print A on the tenon underside so the flanks are walls. Remaining at the head under 3 mm peels — this coupon warns at 1.8 mm.',
      '<b>Colour.</b> Gooseneck half <code>--p3</code> → Overture red PETG. Mortise half <code>--p4</code> → Overture white. Two colours so the undercut is the seam.',
      '<b>Name.</b> 鎌継, romanised kama-tsugi. JAANUS: gooseneck tenon and mortise; neck roughly square; head tapered like a blunted arrow. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / kama-tsugi',
      title: 'Kama-tsugi — gooseneck splice',
      blurb: 'Two pieces of a beam joined end to end by a gooseneck: a rectangular neck and a head shaped like a blunted arrow, dropped into a matching pocket open at the top. Japanese <b>鎌継</b>, romanised <b>kama-tsugi</b>, described by JAANUS as a gooseneck tenon and mortise — the neck roughly square, the head tapered like a blunted arrow, the mortise cut into the other section. There is no seat; lift it and it comes out the way it went in. Turn it, then explode — the gooseneck piece lifts off the mortise piece.',
      meta: [['Joint', '鎌継 kama-tsugi · gooseneck splice'], ['Takes', 'bearing at the floor; tension along the beam at the head shoulders'], ['Does not take', 'uplift — the pocket is open at the top'], ['Coupon', '20 mm square · neck 8×10 · head 16→12 × 8']],
      how: [
        '<b>What it is for.</b> Lengthening a small timber when the load is a pull along the member. A seated gooseneck (腰掛鎌継 koshikake-kama-tsugi) adds a step that bears; this coupon is the hook alone, with a floor at a quarter of the depth.',
        '<b>The name.</b> 鎌継, kama-tsugi — 鎌 the sickle / gooseneck, 継 the splice. Described by JAANUS as a gooseneck tenon and mortise whose head, by the medieval period, tapered like a blunted arrow.',
        '<b>Putting it together.</b> Drop the gooseneck piece into the mortise piece. The floor takes the weight; the head takes the pull. You cannot slide them apart along the beam. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine the pocket wants a chisel. Keep wood outside the 16 mm shoulder — that is the wall. Printed: mortise piece on its bottom, opening up; gooseneck piece on the tenon so the flanks are walls of plastic.',
        '<b>Colour.</b> Gooseneck piece one colour, mortise piece the other, so the undercut is the seam you can read. The arrows on the drawing are the pull, stopped by the head, and the weight, stopped by the floor.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Body is this minus neck minus head.' },
      { key: 'w', label: 'Stock width', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Through the kama. Remaining at the shoulder is (width − head − 2·clr) / 2.' },
      { key: 'h', label: 'Stock height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Floor is ¼ of this. Tenon lives in the upper ¾.' },
      { key: 'n', label: 'Neck width', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow bar of the gooseneck. Head at the shoulder must stay wider or there is no catch.' },
      { key: 'nL', label: 'Neck length', min: 6, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Along the beam before the head. JAANUS: varies according to need.' },
      { key: 'h0', label: 'Head at the shoulder', min: 12, max: 20, step: 0.5, unit: ' mm', affects: 'all', note: 'Wide end of the blunted arrow. This is the catch.' },
      { key: 'h1', label: 'Head at the tip', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the taper. Must stay ≤ the shoulder or it is not an arrow.' },
      { key: 'hL', label: 'Head length', min: 5, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Along the beam. Male is this minus clearance at the tip.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the kama in plan (2·clr) and at the tip and floor (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts A on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two halves',
    parts: [
      { n: 1, name: 'gooseneck half', dims: 'upper ¾ · neck + tapered head', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'mortise half', dims: 'pocket open +Z · floor at ¼', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [(D.xA0 + P.len) / 2, 0, P.h / 2], span: P.len + 50, theta: -0.75, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
