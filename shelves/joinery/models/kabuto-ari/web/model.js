// M100 kabuto-ari — INDEX A3-20. 兜蟻 kabuto-ari, helmet (half-blind) dovetail.
// ⚠ No plate. Catalogue: ari-kake whose girder top lip is left intact; housed,
// half-blind, entering from the side. Gate open at −X (the −X triangle blocked
// the path). After seating: −Z floor, +Z lip, +X stop, plan-dovetail ±Y.
// Geometry from the catalogue's description, not yet checked against a plate.
// Defaults: neck 12.00 in 12.40; head 17.98 in 18.38; floor 0.20; lip 5.00.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { gLen: 80, gW: 20, t: 20, jLen: 70, tail_l: 12, neck: 12, ang: 14, house: 10, lip: 5, clr: 0.20, open: 0 };
  const box = (sx, sy, sz, x, y, z) => (sx < 0.05 || sy < 0.05 || sz < 0.05) ? null : A.cube(sx, sy, sz, x, y, z);
  const pack = xs => xs.filter(Boolean);

  function derive(P) {
    const c = P.clr, tan = Math.tan(P.ang * Math.PI / 180);
    const head = P.neck + 2 * P.tail_l * tan, nF = P.neck + 2 * c, hF = head + 2 * c;
    const rem = P.t - P.lip - P.house, tail_h = P.house - 2 * c;
    const yF = P.gW / 2, yBack = yF - P.tail_l, yBf = yF - P.tail_l - c;
    const back = yBf + P.gW / 2, horn = P.gLen / 2 - hF / 2;
    const over = rem < 0.05 || tail_h < 0.05 || P.lip < 0.05 || back < 0.05 ||
      horn < 0.05 || hF > P.gLen - 0.1 || P.neck > P.t;
    return {
      head, nF, hF, rem, tail_h, yF, yBack, yBf, back, horn,
      glue: (P.neck + head) / 2 * P.tail_l,
      fit: P.neck <= nF - 2 * c + 1e-9 && head <= hF - 2 * c + 1e-9,
      thin: rem < 3 || P.lip < 3 || back < 3,
      over, assembles: '+x — joist slides under the lip through the −X gate; +X stop'
    };
  }

  function joist(P, D) {
    const n = P.neck / 2, h = D.head / 2;
    const tail = A.poly([[-n, D.yF], [-h, D.yBack], [h, D.yBack], [n, D.yF]]);
    return pack([
      box(P.t, P.jLen - P.tail_l, P.t, -P.t / 2, D.yF, 0),
      D.tail_h >= 0.05 ? A.extrude(tail, D.tail_h, D.rem + P.clr) : null
    ]);
  }
  function girder(P, D) {
    const L = P.gLen, W = P.gW, z0 = D.rem, zh = P.house, n = D.nF / 2, h = D.hF / 2;
    const yF = D.yF, yB = D.yBf;
    return pack([
      box(L, W, D.rem, -L / 2, -W / 2, 0),
      box(L, W, P.lip, -L / 2, -W / 2, P.t - P.lip),
      zh >= 0.05 ? A.extrude(A.poly([[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, yB], [-L / 2, yB]]), zh, z0) : null,
      zh >= 0.05 ? A.extrude(A.poly([[h, yB], [L / 2, yB], [L / 2, yF], [n, yF]]), zh, z0) : null
    ]);
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'joist', geos: joist(P, D), at: [-P.open, 0, 0], stage: 1,
        explode: [-(P.gLen / 2 + D.head / 2 + 8), 0, 0] },
      { part: 2, tag: 'girder', geos: girder(P, D), at: [0, 0, 0], stage: 2, explode: [0, 28, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / housing', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / housing', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Remaining floor (seat)', mm(D.rem), D.rem < 3 || D.over ? 'warn' : 'ok'],
      ['Top lip (helmet)', mm(P.lip), P.lip < 3 || D.over ? 'warn' : 'ok'],
      ['Back wall / +X horn', D.back.toFixed(1) + ' / ' + D.horn.toFixed(1) + ' mm', D.back < 3 || D.horn < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² tail plan', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 90 / P.gLen, px = 88, py = 84, sx0 = 210, sz0 = 140;
    const Px = x => px + x * k, Py = y => py - y * k, Sx = y => sx0 + y * k, Sz = z => sz0 - z * k;
    const r = (x, y, w, h, tok) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    const n = P.neck / 2, h = D.head / 2, L = P.gLen, w = P.gW, yF = D.yF;
    svg.innerHTML = `<g>
      ${r(Px(-L / 2), Py(w / 2), L * k, w * k, '--p4')}
      <polygon points="${Px(-n)},${Py(yF)} ${Px(-h)},${Py(D.yBack)} ${Px(h)},${Py(D.yBack)} ${Px(n)},${Py(yF)}" fill="var(--p3)" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>
      ${r(Px(-P.t / 2), Py(yF + P.jLen - P.tail_l), P.t * k, (P.jLen - P.tail_l) * k, '--p3')}
      <path d="M${Px(-L / 2 + 6)} ${Py(0)} L${Px(-h - 2)} ${Py(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="88" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · gate −X · stop +X</text>
      ${r(Sx(-w / 2), Sz(D.rem), w * k, D.rem * k, '--p4')}
      ${r(Sx(-w / 2), Sz(P.t), w * k, P.lip * k, '--p4')}
      ${r(Sx(D.yBack), Sz(D.rem + P.clr + D.tail_h), P.tail_l * k, D.tail_h * k, '--p3')}
      <path d="M${Sx(0)} ${Sz(P.t + 10)} L${Sx(0)} ${Sz(P.t - P.lip)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="210" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">YZ · lip stops +Z</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)}/${D.nF.toFixed(2)} · lip ${P.lip.toFixed(1)} · floor ${D.rem.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / kabuto-ari',
    title: 'Kabuto-ari',
    blurb: '<b>兜蟻 kabuto-ari</b> — helmet (half-blind) dovetail: an ari-kake whose girder top lip is left intact. Geometry from the catalogue’s description, not yet checked against a plate. Joist red, girder white.',
    meta: [['Catalogue', 'A3-20'], ['Coupon', '20 × 20 · girder 80 · joist 70'], ['Tail', '14° · neck 12 · lip 5 · side entry'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> −Z on the floor (bearing). Withdrawal of the joist (+Y) stopped by the tail flanks. +Z stopped by the top lip — that is the helmet. Over-insertion stopped at +X. The −X gate is how it goes together, so it can also leave that way unless something else stops it.',
      '<b>How it goes together.</b> A plan dovetail cannot drop in under a roof. Slide the joist along the girder, tail through the −X gate, under the lip, until it hits the +X stop. The gate is open on purpose — a retaining triangle there blocked the path. Explode slides the joist out first; the girder waits. Geometry from the catalogue’s description, not yet checked against a plate.',
      '<b>Pine.</b> Chopping — wood waits on chisels (INDEX). 14° is the pine angle. Keep the lip and the floor; those are the helmet and the seat. Grain along each member.',
      '<b>PETG.</b> 0.20 mm/face on the tail (2·clr) and at the floor, lip and back (1·clr). Print the girder on its floor, lip up. Print the joist on a long side so the flanks are walls.',
      '<b>Colour.</b> Joist <code>--p3</code> → Overture red PETG. Girder <code>--p4</code> → Overture white. Two colours so the lip and the tail are the seams.',
      '<b>Name.</b> 兜蟻, romanised kabuto-ari (helmet dovetail). Catalogue: ari-kake hidden from the show face. JAANUS mentions 兜蟻掛 kabutoarikake as a housed, half-blind variant — this coupon is not checked against that plate. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / kabuto-ari',
      title: 'Kabuto-ari — helmet dovetail',
      blurb: 'A joist end cut as a dovetail, housed in a girder whose top face is left intact — the “helmet” covers the tail. Japanese <b>兜蟻</b>, romanised <b>kabuto-ari</b>. Geometry from the catalogue’s description, not yet checked against a plate. The joist is the tailed member; the girder carries the housing, the floor and the lip. Turn it, then explode — the joist slides out the side, under the lip.',
      meta: [['Joint', '兜蟻 kabuto-ari · helmet (half-blind) dovetail'], ['Takes', 'bearing on the floor; withdrawal along the joist; uplift at the lip'], ['Does not take', 'a slide back out the gate unless something else stops it'], ['Coupon', '20 mm square · 14° tail · 5 mm lip']],
      how: [
        '<b>What it is for.</b> The same job as a housed dovetail (蟻掛 ari-kake) when you do not want the tail showing on the top face — lintels, fine posts.',
        '<b>The name.</b> 兜蟻, kabuto-ari — 兜 a helmet, 蟻 a dovetail. The tailed piece is the joist; the housed piece is the girder. Geometry from the catalogue’s description, not yet checked against a plate.',
        '<b>Putting it together.</b> Slide the joist in from the side, under the lip, until it hits the stop. You cannot drop it from above — the helmet is in the way. The entry side stays open so that slide is possible. Explode on this page is that slide.',
        '<b>Cutting and printing.</b> In pine this is chopping. Printed: girder on its floor with the lip up; joist on its side so the tail flanks are walls of plastic.',
        '<b>Colour.</b> Joist one colour, girder the other, so the lip is the seam you can read. The arrows on the drawing are the slide in, the weight on the floor, and the helmet stopping a lift.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'gLen', label: 'Girder length', min: 50, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Along X. Gate is open toward −X; +X horn is (length − head) / 2.' },
      { key: 'gW', label: 'Girder width', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'How far the tail can go in. Back wall = width − tail − clearance.' },
      { key: 't', label: 'Stock (square)', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Both members. Floor + house + lip must fit in this.' },
      { key: 'tail_l', label: 'Tail length', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the tail sits into the girder. Longer eats the back wall.' },
      { key: 'neck', label: 'Neck at the face', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the tail, at the girder face. Head = neck + 2 · length · tan(angle).' },
      { key: 'ang', label: 'Dovetail angle', min: 8, max: 20, step: 1, unit: '°', affects: 'all', note: '14° is pine. Steeper flares the head and thins the +X horn.' },
      { key: 'house', label: 'Housing (mid band)', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Z of the tail slot, between floor and lip.' },
      { key: 'lip', label: 'Top lip (helmet)', min: 3, max: 8, step: 0.5, unit: ' mm', affects: 'all', note: 'Show face left intact. This is what stops uplift. Remaining floor is stock − house − lip.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the tail cheeks (2·clr) and at floor, lip and back (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Slides the joist out the gate on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Joist and girder',
    parts: [
      { n: 1, name: 'joist', dims: 'dovetailed end · side entry', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'girder', dims: 'housing · floor + lip (helmet) · gate −X', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: { center: [0, 16, 10], span: 140, theta: -0.9, phi: 0.95 },
    elevation, elevationBox: '0 0 320 168'
  });
})();
