// M102 sage-kama — INDEX A3-24. 下げ鎌 sage-kama, hanging gooseneck.
// ⚠ No plate. Catalogue: a beam hung on the SIDE of a post by a gooseneck
// dropped into a mortise cut in the post’s face; the neck takes the beam’s
// weight. Rectangular kama (neck 8×8, head 14×6) like M67, no seat, no taper.
// Load: −Z at the mortise floor (neck bears). Withdrawal −X (off the post)
// stopped by the head shoulders. Open +Z: no uplift.
// Defaults: neck 8.00 in 8.40; head 14.00 in 14.40; tip 5.80 in 6.00;
// floor 0.20; rem at head 2.80 (warn). At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_h: 80, beam_l: 70, n: 8, nL: 8, head: 14, hL: 6, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, tEnd = P.nL + P.hL, tM = tEnd + c;
    const nF = P.n + 2 * c, hF = P.head + 2 * c, floorZ = P.post_h - s * 0.75;
    const remH = (s - hF) / 2, remN = (s - nF) / 2, back = s - tM, zK = floorZ + c;
    const over = floorZ < 0.05 || tM >= s || hF > s - 0.05 || nF > s ||
      remH < 0.05 || P.n >= P.head || P.post_h - s < 0.05;
    return {
      tEnd, tM, nF, hF, floorZ, remH, remN, back, zK, zh: P.post_h - floorZ,
      glue: P.n * P.nL + P.head * P.hL,
      fit: P.n <= nF - 2 * c + 1e-9 && P.head <= hF - 2 * c + 1e-9,
      thin: remH < 3 || back < 3 || remN < 3,
      over, assembles: '+z — beam drops into the face mortise; neck lands on the floor'
    };
  }

  function beamGeos(P, D) {
    const g = [], s = P.s, z0 = P.post_h - s;
    add(g, P.beam_l, s, s, -P.beam_l, -s / 2, z0);
    add(g, P.nL, P.n, s - (D.zK - z0), 0, -P.n / 2, D.zK);
    add(g, Math.max(P.hL - P.clr, 0.05), P.head, s - (D.zK - z0), P.nL, -P.head / 2, D.zK);
    return g;
  }
  function postGeos(P, D) {
    const g = [], s = P.s, zh = D.zh;
    add(g, s, s, D.floorZ, 0, -s / 2, 0);
    add(g, s - D.tM, s, zh, D.tM, -s / 2, D.floorZ);
    add(g, P.nL, D.remN, zh, 0, D.nF / 2, D.floorZ);
    add(g, P.nL, D.remN, zh, 0, -s / 2, D.floorZ);
    add(g, P.hL, D.remH, zh, P.nL, D.hF / 2, D.floorZ);
    add(g, P.hL, D.remH, zh, P.nL, -s / 2, D.floorZ);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], explode: [0, 0, -18] },
      { part: 2, tag: 'beam', geos: beamGeos(P, D), at: [0, 0, P.open], explode: [0, 0, 36] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.n.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', P.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head length / socket', (P.hL - P.clr).toFixed(2) + ' / ' + P.hL.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Floor gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining at head / back', D.remH.toFixed(1) + ' / ' + D.back.toFixed(1) + ' mm', D.remH < 3 || D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Neck plan (the bearing)', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 1.2, px = 90, py = 78, sx0 = 210, sz0 = 150;
    const Px = x => px + x * k, Py = y => py - y * k, Sx = x => sx0 + x * k, Sz = z => sz0 - (z - D.floorZ + 8) * k;
    const r = (x, y, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const s = P.s, n2 = D.nF / 2, h2 = D.hF / 2;
    svg.innerHTML = `<g>
      ${r(Px(0), Py(s / 2), P.s * k, s * k, '--p3')}
      ${r(Px(-P.beam_l), Py(s / 2), P.beam_l * k, s * k, '--p4')}
      ${r(Px(0), Py(P.n / 2), P.nL * k, P.n * k, '--p4')}
      ${r(Px(P.nL), Py(P.head / 2), P.hL * k, P.head * k, '--p4')}
      ${r(Px(0), Py(s / 2), P.nL * k, (s / 2 - n2) * k, '--p3')}
      ${r(Px(0), Py(-n2), P.nL * k, (s / 2 - n2) * k, '--p3')}
      ${r(Px(P.nL), Py(s / 2), P.hL * k, (s / 2 - h2) * k, '--p3')}
      ${r(Px(P.nL), Py(-h2), P.hL * k, (s / 2 - h2) * k, '--p3')}
      <path d="M${Px(-20)} ${Py(0)} L${Px(-4)} ${Py(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · head stops −X</text>
      ${r(Sx(0), Sz(P.post_h), P.s * k, (P.post_h - D.floorZ) * k, '--p3')}
      ${r(Sx(0), Sz(D.floorZ), P.s * k, 12, '--p3')}
      ${r(Sx(-30), Sz(P.post_h), 30 * k, s * k, '--p4')}
      ${r(Sx(0), Sz(P.post_h), D.tEnd * k, (P.post_h - D.zK) * k, '--p4')}
      <path d="M${Sx(D.tEnd / 2)} ${Sz(P.post_h + 10)} L${Sx(D.tEnd / 2)} ${Sz(D.floorZ + 1)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · −Z at the neck</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.n.toFixed(1)}/${D.nF.toFixed(2)} · head ${P.head.toFixed(1)}/${D.hF.toFixed(2)} · rem ${D.remH.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / sage-kama',
    title: 'Sage-kama',
    blurb: '<b>下げ鎌 sage-kama</b> — a beam hung on the side of a post by a gooseneck dropped into a face mortise. The neck takes the weight. Geometry from the catalogue’s description, not yet checked against a plate. Post red, beam white.',
    meta: [['Catalogue', 'A3-24'], ['Coupon', 'post 20 × 20 × 80 · beam 70'], ['Kama', 'neck 8×8 · head 14×6 · face mortise'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> −Z at the mortise floor: the neck is the bearing, the beam’s weight. Withdrawal off the post (−X) stopped by the head shoulders — the 14 mm head cannot pass the 8 mm neck. No uplift: the pocket is open +Z. Geometry from the catalogue’s description, not yet checked against a plate.',
      '<b>How it goes together.</b> Chop a gooseneck pocket in the post’s face, open at the top, floor at ¼ of the beam. Drop the beam along +z until the neck lands. You cannot pull it off along the beam. Explode is that drop reversed.',
      '<b>Pine.</b> GAP chisels. Grain along the beam; the head is short grain at the shoulders. Keep the remaining at the head — that is the wall the undercut bears on. Neck shear is the failure.',
      '<b>PETG.</b> 0.20 mm/face on the kama in plan (2·clr) and at the tip and floor (1·clr). Print the post on z = 0, pocket up. Print the beam on the kama underside so the flanks are walls. Remaining at the head under 3 mm peels — this coupon warns.',
      '<b>Colour.</b> Post <code>--p3</code> → Overture red PETG (the face mortise). Beam <code>--p4</code> → Overture white (the hanging kama). Two colours so the neck on the floor is the seam.',
      '<b>Name.</b> 下げ鎌, romanised sage-kama — 下げ hanging / lowered, 鎌 the sickle-shaped gooseneck. Not 鎌継 (a splice) and not 腰掛鎌継 (a seated splice). At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / sage-kama',
      title: 'Sage-kama — hanging gooseneck',
      blurb: 'A beam hung on the side of a post: a gooseneck on the beam drops into a matching pocket in the post’s face. The neck takes the weight; the head stops the beam being pulled off. Japanese <b>下げ鎌</b>, romanised <b>sage-kama</b>. Geometry from the catalogue’s description, not yet checked against a plate. The standing piece is the post; the hanging piece is the beam. Turn it, then explode — the beam lifts straight out of the face.',
      meta: [['Joint', '下げ鎌 sage-kama · hanging gooseneck'], ['Takes', 'the beam’s weight on the neck; withdrawal at the head'], ['Does not take', 'uplift — the pocket is open at the top'], ['Coupon', '20 mm square post · neck 8×8 · head 14×6']],
      how: [
        '<b>What it is for.</b> Hanging a beam on the side of a post when you want a hook, not only a housing. The neck is the seat; the head is the catch.',
        '<b>The name.</b> 下げ鎌, sage-kama — 下げ to hang or lower, 鎌 the gooseneck. The standing piece is the post; the hanging piece is the beam. Geometry from the catalogue’s description, not yet checked against a plate.',
        '<b>Putting it together.</b> Drop the beam into the pocket in the post’s face. The neck lands on the floor; the head cannot pass the neck. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine the pocket wants a chisel. Keep wood outside the head — that is the wall. Printed: post on its bottom, pocket up; beam on the gooseneck so the flanks are walls of plastic.',
        '<b>Colour.</b> Post one colour, beam the other, so the neck on the floor is the seam you can read. The arrows on the drawing are the weight, stopped by the floor, and the pull off the post, stopped by the head.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Square post and beam. Remaining at the head is (stock − head − 2·clr) / 2.' },
      { key: 'post_h', label: 'Post height', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Standing. The pocket is in the top of the post, floor at ¼ of the beam from the top.' },
      { key: 'beam_l', label: 'Beam length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'The hanging body, not counting the kama that sits in the post.' },
      { key: 'n', label: 'Neck width', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'The bearing. Head must stay wider or there is no catch. This is what takes the beam’s weight.' },
      { key: 'nL', label: 'Neck length', min: 5, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the post before the head. Longer is more of a hook and less back wall.' },
      { key: 'head', label: 'Head width', min: 10, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'The catch. Wider is more withdrawal bearing and a thinner wall in the post.' },
      { key: 'hL', label: 'Head length', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Along the beam. Male is this minus clearance at the tip.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the kama in plan (2·clr) and at the tip and floor (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the beam on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Post and hanging beam',
    parts: [
      { n: 1, name: 'post', dims: 'face mortise · floor at ¼', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'beam', dims: 'hanging kama · neck + head', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.s / 2, 0, P.post_h - 10], span: P.post_h + 30, theta: -0.8, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
