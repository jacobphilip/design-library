// M71 nagare-hozo — INDEX A3-27. 流ほぞ nagarehozo. JAANUS: "a sloped tenon …
// top flush with the beam's top; the indented part cut on a slant about one
// third the width, sloping gradually until the bottom is flush with the under
// surface of the beam." Reading: top flush; bottom from indent h/3 at the
// shoulder down to the underside at the tip (taller at the tip). Slot open +Z
// so it can drop (a closed mortise cannot). Load −Z on the sloped floor;
// withdrawal +X stopped by the slope (must lift). Shoulders take compression.
// Tenon 8 Y, through the post. Defaults: indent 7; 8.00 in 8.40; floor 0.20;
// cheek 5.80. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_h: 80, beam_l: 70, tenon_t: 8, indent: 7, seat: 30, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function xz(pts, y0, y1) {
    const h = y1 - y0;
    if (h < 0.05) return null;
    return A.extrude(A.poly(pts), h, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const c = P.clr, s = P.s, mW = P.tenon_t + 2 * c;
    const floor0 = P.seat, floorS = P.seat + P.indent;
    const zBot0 = floor0 + c, zBotS = floorS + c, zTop = zBot0 + s;
    const cheek = (s - mW) / 2, below = floor0, above = P.post_h - zTop;
    const over = below < 0.05 || cheek < 0.05 || P.indent < 0.05 ||
      P.indent >= s - 0.1 || mW >= s || floorS >= P.post_h - 0.05 || zTop > P.post_h + s;
    return {
      mW, floor0, floorS, zBot0, zBotS, zTop, cheek, below, above,
      tenPts: [[0, zBot0], [s, zBotS], [s, zTop], [0, zTop]],
      lowPts: [[0, 0], [s, 0], [s, floorS], [0, floor0]],
      cheekPts: [[0, floor0], [s, floorS], [s, P.post_h], [0, P.post_h]],
      glue: Math.sqrt(s * s + P.indent * P.indent) * P.tenon_t,
      fit: P.tenon_t <= mW - 2 * c + 1e-9,
      thin: cheek < 3 || below < 8,
      over, assembles: '+z — beam drops onto the sloped floor; slope stops +X'
    };
  }

  function postGeos(P, D) {
    const g = [], s = P.s, y0 = -s / 2, y1 = s / 2, m = D.mW / 2;
    const low = xz(D.lowPts, y0, y1), L = xz(D.cheekPts, y0, -m), R = xz(D.cheekPts, m, y1);
    if (low) g.push(low);
    if (L) g.push(L);
    if (R) g.push(R);
    return g;
  }
  function beamGeos(P, D) {
    const g = [], s = P.s, t2 = P.tenon_t / 2;
    add(g, P.beam_l, s, s, s, -s / 2, D.zBot0);
    const ten = xz(D.tenPts, -t2, t2);
    if (ten) g.push(ten);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'beam', geos: beamGeos(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], explode: [0, 0, -16] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / slot, thickness Y', P.tenon_t.toFixed(2) + ' / ' + D.mW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Indent at the shoulder', mm(P.indent), P.indent >= P.s - 0.1 || D.over ? 'warn' : 'ok'],
      ['Floor gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining cheek (Y)', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Horn below the seat', mm(D.below), D.below < 8 || D.over ? 'warn' : 'ok'],
      ['Sloped floor area', D.glue.toFixed(0) + ' mm² (the bearing)', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const xMax = P.s + P.beam_l + 8;
    const k = Math.min(170 / xMax, 118 / (P.post_h + 8));
    const X = x => 22 + x * k, Z = z => 148 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    svg.innerHTML = `<g>
      ${poly(D.lowPts, '--p4')}${poly(D.cheekPts, '--p4')}
      ${r(P.s, D.zBot0, P.beam_l, P.s, '--p3')}
      ${poly(D.tenPts, '--p3')}
      <path d="M${X(P.s + P.beam_l + 2)} ${Z(D.zTop + 2)} L${X(P.s + P.beam_l + 2)} ${Z(D.zBot0 - 4)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <path d="M${X(P.s + 16)} ${Z(D.zBot0 + 4)} L${X(P.s + 4)} ${Z(D.zBotS + 2)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="90" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · 流ほぞ · −Z onto floor · +X must lift</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">indent ${P.indent.toFixed(1)} · tenon ${P.tenon_t.toFixed(1)}/${D.mW.toFixed(2)} · cheek ${D.cheek.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / nagare-hozo',
    title: 'Nagare-hozo',
    blurb: '<b>流ほぞ nagare-hozo</b> — a sloped tenon, top flush with the beam, bottom flowing down to the underside at the tip. The beam drops into an open slot in the post. Beam red, post white.',
    meta: [['Catalogue', 'A3-27'], ['Coupon', '20 × 20 beam into 20 × 80 post'], ['Tenon', '8 Y · indent 7 at the shoulder · through'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Gravity −Z, stopped by the sloped floor. Withdrawal of the beam (+X, away from the post) is stopped by that slope — it has to lift, like a cleat. Shoulders take compression into the post. It is not a tension tenon; 鞍掛ほぞ kurakake-hozo is the housed cousin, not this coupon.',
      '<b>How it goes together.</b> Slot open +Z through the post, floor sloped to match. Drop the beam −Z until the tenon lands. A closed mortise cannot accept a tenon that is taller at the tip. Explode is that drop reversed.',
      '<b>Pine.</b> Saw the slope; chisels are a GAP. Grain along the beam; the tip is the full section. Brace and corner work (JAANUS). Keep the cheek — that is the wall beside the slot.',
      '<b>PETG.</b> 0.20 mm/face on Y (2·clr) and the floor (1·clr). Print the post on the floor, slot up. Print the beam on the tenon underside so the slope is a wall, not layers.',
      '<b>Colour.</b> Beam <code>--p3</code> → Overture red PETG. Post <code>--p4</code> → Overture white. Two colours so the slope is the seam.',
      '<b>Name.</b> 流ほぞ, romanised nagare-hozo (flowing tenon). At <code>clr = 0</code> floor and Y faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / nagare-hozo',
      title: 'Nagare-hozo — sloped tenon',
      blurb: 'A beam end whose tenon is flush with the top and slopes down until the tip is flush with the underside — taller at the tip, so it has to drop in from above. Japanese <b>流ほぞ</b>, romanised <b>nagare-hozo</b>. JAANUS describes it as a sloped tenon cut into the end of a beam, the top flush, the indented part cut on a slant about one third the width, sloping until the bottom is flush with the under surface. Turn it, then explode — the beam lifts straight off.',
      meta: [['Joint', '流ほぞ nagare-hozo · sloped tenon'], ['Takes', 'bearing on the sloped floor; withdrawal only by lifting'], ['Does not take', 'a pull with the beam still seated'], ['Coupon', '20 mm square · 8 mm tenon · indent 7 at the shoulder']],
      how: [
        '<b>What it is for.</b> A beam or brace into a post where the tenon itself is the slope. Weight seats it; pulling the beam away means lifting it up the slope. The shoulders take a push into the post.',
        '<b>The name.</b> 流ほぞ, nagare-hozo — 流 “flowing”, ほぞ the tenon. JAANUS describes it as a sloped tenon, top flush with the beam, indented on a slant about one third the width, bottom flush with the underside at the end of the slope. The sloped tenon beam drops into the sloped slot in the post.',
        '<b>Putting it together.</b> Drop the beam into the open slot until the slope lands. You cannot slide it out along the beam without lifting. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine the slope is a saw cut. Printed: post on its floor, slot up; beam on the tenon underside so the slope is a wall of plastic.',
        '<b>Colour.</b> Tenon beam one colour, post the other, so the slope is the seam you can read. The arrows on the drawing are gravity onto the floor, and the pull that has to lift.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square section of beam and post. Tenon thickness is independent.' },
      { key: 'post_h', label: 'Post height', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Slot is open to the top so the beam can drop in.' },
      { key: 'beam_l', label: 'Beam length', min: 48, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Body past the post face. Tenon is the post thickness, through.' },
      { key: 'tenon_t', label: 'Tenon thickness', min: 6, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Y. Slot is this plus 2·clr. Remaining cheek is (stock − slot) / 2.' },
      { key: 'indent', label: 'Indent at shoulder', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'How much the floor rises from the far face to the shoulder. ~⅓ of stock is the JAANUS reading.' },
      { key: 'seat', label: 'Seat height', min: 16, max: 48, step: 1, unit: ' mm', affects: 'all', note: 'Far-face floor above the post foot. Horn below this is the post under the joint.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the tenon in Y (2·clr) and the floor (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the beam on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Beam and post',
    parts: [
      { n: 1, name: 'beam', dims: 'sloped tenon · drops in', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'post', dims: 'matching sloped slot · open +Z', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.s + P.beam_l / 3, 0, P.seat + P.s / 2], span: P.post_h + 24, theta: -0.7, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
