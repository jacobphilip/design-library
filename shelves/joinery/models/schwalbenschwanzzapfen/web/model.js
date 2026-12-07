// M55 schwalbenschwanzzapfen — INDEX A4-15. de. Schwalbenschwanzzapfen; se. svalestjärt.
// No seed. Post 20×20×80; beam 20×20×70; house 10; neck 8; 14°; seat 40.
// Spec asked an elevation taper wider at the bottom AND a −Z drop: the head
// cannot pass a neck (French-cleat lesson). Coupon is a vertical sliding
// dovetail — flare in XY, neck at the post face, head at the back.
// Load −Z stopped by the seat. Withdrawal +X stopped by the tail head.
// Defaults: neck 8.00 in 8.40; head 12.99 in 13.39; seat 0.20; rem back 10.00.
// At clr=0 flanks and seat touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_h: 80, beam_l: 70, house: 10, neck: 8, ang: 14, seat: 40, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, rad = P.ang * Math.PI / 180;
    const head = P.neck + 2 * P.house * Math.tan(rad);
    const nF = P.neck + 2 * c, hF = head + 2 * c, dM = P.house - c, th = s - c;
    const rem = s - P.house, horn = (s - hF) / 2, xF = s / 2, xH = xF - P.house;
    const below = P.seat, above = P.post_h - P.seat - s;
    const over = rem < 0.05 || dM < 0.05 || th < 0.05 || below < 0.05 ||
      P.neck > s || hF > s - 0.1 || P.neck > head || P.seat + s > P.post_h + 1e-9;
    return {
      head, nF, hF, dM, th, rem, horn, xF, xH, below, above,
      tailPts: [[xH + c, -head / 2], [xF, -P.neck / 2], [xF, P.neck / 2], [xH + c, head / 2]],
      cheekL: [[xH, -s / 2], [xF, -s / 2], [xF, -nF / 2], [xH, -hF / 2]],
      cheekR: [[xH, hF / 2], [xF, nF / 2], [xF, s / 2], [xH, s / 2]],
      glue: (P.neck + head) / 2 * P.house,
      fit: P.neck <= nF - 2 * c + 1e-9 && head <= hF - 2 * c + 1e-9,
      thin: rem < 3 || horn < 3 || below < 8,
      over, assembles: '+z — beam drops onto the seat; flare takes +X'
    };
  }

  function postGeos(P, D) {
    const g = [], s = P.s, zh = P.post_h - P.seat;
    add(g, D.rem, s, P.post_h, -s / 2, -s / 2, 0);
    add(g, P.house, s, D.below, D.xH, -s / 2, 0);
    if (zh >= 0.05) {
      g.push(A.extrude(A.poly(D.cheekL), zh, P.seat));
      g.push(A.extrude(A.poly(D.cheekR), zh, P.seat));
    }
    return g;
  }
  function beamGeos(P, D) {
    const g = [], s = P.s;
    add(g, P.beam_l, s, D.th, D.xF, -s / 2, P.seat + P.clr);
    if (D.dM >= 0.05 && D.th >= 0.05) g.push(A.extrude(A.poly(D.tailPts), D.th, P.seat + P.clr));
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], explode: [0, 0, -16] },
      { part: 2, tag: 'beam', geos: beamGeos(P, D), at: [0, 0, P.open], explode: [0, 0, 36] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / housing', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / housing', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / housing, depth', D.dM.toFixed(2) + ' / ' + P.house.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining back wall', mm(D.rem), D.rem < 3 || D.over ? 'warn' : 'ok'],
      ['Horn at the head (Y)', mm(D.horn), D.horn < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² seat of the tail', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -P.s / 2 - 4, xMax = P.s / 2 + P.beam_l + 8;
    const k = Math.min(170 / (xMax - xMin), 118 / (P.post_h + 8));
    const X = x => 22 + (x - xMin) * k, Zt = z => 148 - z * k;
    const px = 232, py = 92, kp = 3.2;
    const Px = x => px + x * kp, Py = y => py - y * kp;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => Px(p[0]) + ',' + Py(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const ax = X(D.xH + P.house / 2), a0 = Zt(P.seat + P.s + 10), a1 = Zt(P.seat);
    svg.innerHTML = `<g>
      ${r(-P.s / 2, 0, D.rem, P.post_h, '--p3')}
      ${r(D.xH, 0, P.house, D.below, '--p3')}
      ${r(D.xH, P.seat, (P.s - D.nF) / 2, P.post_h - P.seat, '--p3')}
      ${r(D.xH + P.house - (P.s - D.nF) / 2, P.seat, (P.s - D.nF) / 2, P.post_h - P.seat, '--p3')}
      ${r(D.xF, P.seat + P.clr, P.beam_l, D.th, '--p4')}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 8}" y="${(a0 + a1) / 2}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="14" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · seat is the floor · top open</text>
      ${poly(D.cheekL, '--p3')}
      ${poly(D.cheekR, '--p3')}
      ${poly(D.tailPts, '--p4')}
      <path d="M${Px(D.xF + 6)} ${Py(0)} L${Px(D.xF + 22)} ${Py(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${Px(D.xF + 8)}" y="${Py(8)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">+X out</text>
      <text x="232" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · flare</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)}/${D.nF.toFixed(2)} · head ${D.head.toFixed(1)}/${D.hF.toFixed(2)} · rem ${D.rem.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / schwalbenschwanzzapfen',
    title: 'Schwalbenschwanzzapfen',
    blurb: '<b>Schwalbenschwanzzapfen</b> (de.; se. <b>svalestjärt</b>) — a beam end dovetailed into a post, dropped from above. The seat bears. The flare stops withdrawal along the beam. Post red, beam white. The name is the traditional trade term as used in the catalogue.',
    meta: [['Catalogue', 'A4-15'], ['Coupon', 'post 20 × 20 × 80 · beam 70'], ['Tail', '14° · neck 8 · house 10 · seat at 40'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z on the housing floor — that is the stopping face. Tension along the beam: +X withdrawal is stopped by the tail head at the back of the housing — the flare cannot pass the neck. It does not take uplift: the top is open, which is how it assembles.',
      '<b>How it goes together.</b> Housing open from the seat to the top of the post, dovetail in plan, neck at the face. Drop the beam −Z until it lands on the seat. Explode is that drop reversed. A Z-taper wider at the bottom cannot drop through its own neck; this coupon is the plan flare.',
      '<b>Pine.</b> Saw the housing, then the flare; chisels are a GAP. 14° is the pine angle. Keep the back wall and the horns at the head. Grain of the post along Z, of the beam along X; the tail is short grain at the head.',
      '<b>PETG.</b> 0.20 mm/face on the flanks (2·clr) and at the back and seat (1·clr). Print the post on its back wall, socket up. Print the beam on the tail underside so the flanks are walls. Horn under 3 mm peels.',
      '<b>Colour.</b> Post <code>--p3</code> → Overture red PETG. Beam <code>--p4</code> → Overture white. Two colours so the seat and the flare are the seams.',
      '<b>Name.</b> de. Schwalbenschwanzzapfen (swallowtail tenon); se. svalestjärt (swallow-tail). Traditional trade term as used in the catalogue; not read off a Fachwerk glossary page in this file. At <code>clr = 0</code> flanks and seat touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / schwalbenschwanzzapfen',
      title: 'Schwalbenschwanzzapfen — dovetail tenon',
      blurb: 'A beam dropped into a post. The end of the beam is a dovetail: narrow at the post face, wide at the back of the housing. The floor of the housing takes the weight; the flare stops the beam being pulled out. German <b>Schwalbenschwanzzapfen</b> (swallowtail tenon), Swedish <b>svalestjärt</b>. The name is the traditional trade term as used in the catalogue. Turn it, then explode — the beam lifts straight out.',
      meta: [['Joint', 'Schwalbenschwanzzapfen / svalestjärt · dovetail tenon'], ['Takes', 'bearing on the seat; tension against withdrawal along the beam'], ['Does not take', 'uplift — the top is open so it can be dropped together'], ['Coupon', '20 mm square post · 14° tail · seat at 40 mm']],
      how: [
        '<b>What it is for.</b> A tie beam into a post or plate when the wall is trying to spit the beam. The seat takes the weight; the swallowtail takes the pull. Ari-kake is the Japanese cousin, on a girder rather than a standing post.',
        '<b>The name.</b> German Schwalbenschwanzzapfen (swallowtail tenon), Swedish svalestjärt. Traditional trade term as used in the catalogue; not verified here against a particular glossary page.',
        '<b>Putting it together.</b> Drop the beam onto the seat. You cannot pull it out along the beam; you can lift it. Explode on this page is that lift.',
        '<b>Cutting and printing.</b> In pine the flare is a saw-and-chisel cut. Keep wood behind the housing and beside the head. Printed: post on its back, housing up; beam on the tail so the flanks are walls of plastic.',
        '<b>Colour.</b> Post one colour, beam the other — the seat and the flare are the seams you can read. The arrows on the drawing are the load onto the floor, and the pull the tail refuses.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square post and beam. Remaining back is stock − housing. Horns at the head share the leftover in Y.' },
      { key: 'house', label: 'Housing depth', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the post from the face. Head = neck + 2 · depth · tan(angle). Deeper eats the back wall.' },
      { key: 'neck', label: 'Neck at the face', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the tail, at the post face. Head follows from angle × housing depth.' },
      { key: 'ang', label: 'Dovetail angle', min: 8, max: 18, step: 0.5, unit: '°', affects: 'all', note: '14° is pine. Steeper flares the head and thins the horns.' },
      { key: 'seat', label: 'Seat height', min: 24, max: 56, step: 1, unit: ' mm', affects: 'all', note: 'Floor of the housing. The beam drops onto this. Horn below is this value.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the flanks (2·clr) and at the back and the seat (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the beam on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Post and beam',
    parts: [
      { n: 1, name: 'post', dims: 'dovetail housing · seat · open top', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'beam', dims: 'dovetail tenon · drops onto the seat', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.s / 2 + P.beam_l / 4, 0, P.seat + P.s / 2], span: P.post_h + 24, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
