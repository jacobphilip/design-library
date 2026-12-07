// M67 koshikake-kama-tsugi — INDEX A3-01. 腰掛鎌継 seated gooseneck. No seed.
// JAANUS: "the gooseneck mortise and the bench of the lap are cut so that the
// mortise occupies about half the thickness; the bench … extends like a step
// beyond the mortise; the second timber contains the gooseneck tenon; the
// undercut overlaps the bench when the tenon is dropped into place."
// Same as M35 with a rectangular kama (neck 8×10, head 16×8) not a dovetail.
// Load −Z at the seat (koshikake); ±X stopped by the head shoulders (cannot
// pass the neck). Open +Z: no uplift. No mechigai on the bench (JAANUS variant
// omitted). Defaults: neck 8.00 in 8.40; head 16.00 in 16.40; tip 7.80 in 8.00;
// seat 0.20; rem at head 1.80 (warn). At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, h: 20, s: 20, n: 8, nL: 10, head: 16, hL: 8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, mid = P.h / 2, n2 = P.n / 2, h2 = P.head / 2;
    const tEnd = P.nL + P.hL, tM = Math.max(tEnd - c, P.nL + 0.05);
    const nF = P.n + 2 * c, hF = P.head + 2 * c, nF2 = nF / 2, hF2 = hF / 2;
    const xA0 = -(P.len - tEnd), xB1 = -P.s + P.len;
    const remH = (P.w - hF) / 2, remN = (P.w - nF) / 2;
    const over = mid < 0.05 || tM < P.nL + 0.05 || P.s < 0.05 || -P.s - xA0 < 0.05 ||
      xB1 - tEnd < 0.05 || P.n >= P.head || hF > P.w - 0.05 || nF > P.w || remH < 0.05;
    return {
      mid, tEnd, tM, nF, hF, nF2, hF2, remH, remN, xA0, xB1,
      kamaPts: [[0, -n2], [P.nL, -n2], [P.nL, -h2], [tM, -h2], [tM, h2], [P.nL, h2], [P.nL, n2], [0, n2]],
      glue: P.s * P.w + P.n * P.nL + P.head * (tM - P.nL),
      fit: P.n <= nF - 2 * c + 1e-9 && P.head <= hF - 2 * c + 1e-9,
      thin: remH < 3 || remN < 3 || mid < 3,
      over, assembles: '+z — A drops onto B; seat bears, kama takes tension along x'
    };
  }

  function halfA(P, D) {
    const g = [], w = P.w, h = P.h, zLap = D.mid + P.clr, zh = h - zLap;
    add(g, -P.s - D.xA0, w, h, D.xA0, -w / 2, 0);
    add(g, P.s, w, zh, -P.s, -w / 2, zLap);
    if (zh >= 0.05 && D.tM >= 0.05) g.push(A.extrude(A.poly(D.kamaPts), zh, zLap));
    return g;
  }
  function halfB(P, D) {
    const g = [], w = P.w, h = P.h, zh = h - D.mid;
    add(g, P.len, w, D.mid, -P.s, -w / 2, 0);
    add(g, D.xB1 - D.tEnd, w, zh, D.tEnd, -w / 2, D.mid);
    add(g, P.nL, (w - D.nF) / 2, zh, 0, D.nF2, D.mid);
    add(g, P.nL, (w - D.nF) / 2, zh, 0, -w / 2, D.mid);
    add(g, P.hL, (w - D.hF) / 2, zh, P.nL, D.hF2, D.mid);
    add(g, P.hL, (w - D.hF) / 2, zh, P.nL, -w / 2, D.mid);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'gooseneck half', geos: halfA(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, tag: 'seat half', geos: halfB(P, D), at: [0, 0, 0], explode: [0, 0, -22] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.n.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', P.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head length / socket', (D.tM - P.nL).toFixed(2) + ' / ' + P.hL.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining at head', mm(D.remH), D.remH < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining at neck', mm(D.remN), D.remN < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² seat + kama plan', ''],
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
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => Px(p[0]) + ',' + Py(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const zLap = D.mid + P.clr, w = P.w, h = P.h, nF2 = D.nF2, hF2 = D.hF2;
    svg.innerHTML = `<g>
      ${r(Px(D.xA0), Py(w / 2), (P.len - D.tEnd) * k, w * k, '--p3')}
      ${poly(D.kamaPts, '--p3')}
      ${r(Px(0), Py(w / 2), P.nL * k, (w / 2 - nF2) * k, '--p4')}
      ${r(Px(0), Py(-nF2), P.nL * k, (w / 2 - nF2) * k, '--p4')}
      ${r(Px(P.nL), Py(w / 2), P.hL * k, (w / 2 - hF2) * k, '--p4')}
      ${r(Px(P.nL), Py(-hF2), P.hL * k, (w / 2 - hF2) * k, '--p4')}
      ${r(Px(D.tEnd), Py(w / 2), (D.xB1 - D.tEnd) * k, w * k, '--p4')}
      <path d="M${Px(-8)} ${Py(0)} L${Px(-1)} ${Py(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <path d="M${Px(D.tEnd + 10)} ${Py(0)} L${Px(D.tEnd + 2)} ${Py(0)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · ±X stopped by kama</text>
      ${r(Sx(D.xA0), Sz(h), (-P.s - D.xA0) * k * ks, h * k, '--p3')}
      ${r(Sx(-P.s), Sz(h), (P.s + D.tM) * k * ks, (h - zLap) * k, '--p3')}
      ${r(Sx(-P.s), Sz(D.mid), P.len * k * ks, D.mid * k, '--p4')}
      ${r(Sx(D.tEnd), Sz(h), (D.xB1 - D.tEnd) * k * ks, (h - D.mid) * k, '--p4')}
      <path d="M${Sx(-P.s / 2)} ${Sz(h + 10)} L${Sx(-P.s / 2)} ${Sz(D.mid + 1)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · −Z at seat</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.n.toFixed(1)}/${D.nF.toFixed(2)} · head ${P.head.toFixed(1)}/${D.hF.toFixed(2)} · rem ${D.remH.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / koshikake-kama-tsugi',
    title: 'Koshikake-kama-tsugi',
    blurb: '<b>腰掛鎌継 koshikake-kama-tsugi</b> — seated gooseneck splice. Half A drops onto B: the seat bears, the kama takes <b>tension along the beam</b>. A red, B white.',
    meta: [['Catalogue', 'A3-01'], ['Coupon', '20 × 20 × 70 mm'], ['Seat / kama', '20 mm lap · neck 8×10 · head 16×8'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression and shear at the seat (<i>koshikake</i>). Tension along the member at the gooseneck head (<i>kama</i>) — the 16 mm head cannot pass the 8 mm neck. It does not take uplift: the top is open, which is how it assembles. Not a dovetail (that is 腰掛蟻継).',
      '<b>How it goes together.</b> B is the lower half plus a gooseneck socket in its upper half. Drop A along +z until the lap lands on the seat and the kama drops into the socket. You cannot pull them apart along x. Explode is that drop reversed.',
      '<b>Pine.</b> Saw the seat, then the neck and head; chisels are a GAP. Keep the remaining at the head — it is the wall the undercut bears on. Grain along the beam; the head is short grain at the shoulders.',
      '<b>PETG.</b> 0.20 mm/face on the kama in plan (2·clr) and at the tip and seat (1·clr). Print B on the seat floor, socket up. Print A on the lap underside so the kama flanks are walls, not layers. Remaining at the head under 3 mm is a peel — this coupon warns at 1.8 mm.',
      '<b>Colour.</b> Gooseneck half <code>--p3</code> → Overture red PETG. Seat half <code>--p4</code> → Overture white. Two colours so the seat and the undercut are the seams.',
      '<b>Name.</b> 腰掛鎌継, romanised koshikake-kama-tsugi. JAANUS: half-lap plus gooseneck; the undercut overlaps the bench when dropped in. Also 敷面鎌継 shikimen kamatsugi. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / koshikake-kama-tsugi',
      title: 'Koshikake-kama-tsugi — seated gooseneck splice',
      blurb: 'Two pieces of a beam joined end to end: a step — the seat — takes the weight, and a gooseneck hook takes the pull. Japanese <b>腰掛鎌継</b>, romanised <b>koshikake-kama-tsugi</b>, described by JAANUS as a half-lap and gooseneck tenon combined: the mortise occupies about half the thickness, the bench extends like a step beyond it, and the gooseneck’s undercut overlaps the bench when dropped in. Turn it, then explode — the gooseneck piece lifts straight off the seat piece.',
      meta: [['Joint', '腰掛鎌継 koshikake-kama-tsugi · seated gooseneck splice'], ['Takes', 'bearing at the seat, tension along the beam at the gooseneck head'], ['Does not take', 'uplift — the top is open so it can be dropped together'], ['Coupon', '20 mm square · 20 mm seat · neck 8×10 · head 16×8']],
      how: [
        '<b>What it is for.</b> Lengthening a sill or a hidden purlin when you want a seat to bear and a gooseneck to stop the splice pulling apart. The dovetail cousin (腰掛蟻継) does the same job with a tail instead of a hook.',
        '<b>The name.</b> 腰掛鎌継, koshikake-kama-tsugi. 腰掛 is the seat, 鎌 the sickle-shaped gooseneck, 継 the splice. Described by JAANUS as a half-lap plus gooseneck whose undercut overlaps the bench when dropped into the mortise.',
        '<b>Putting it together.</b> Drop the gooseneck piece onto the seat piece. The lap lands on the bench; the head drops into the socket. You cannot slide them apart along the beam. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine the inside corners of the socket want a chisel. Keep wood outside the head — that is the wall. Printed: seat piece on its bottom, socket up; gooseneck piece on the lap so the head is a wall of plastic.',
        '<b>Colour.</b> Gooseneck piece one colour, seat piece the other, so the bench and the undercut are the seams you can read. The arrows on the drawing are the pull, stopped by the head, and the weight, stopped by the seat.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Block of A is length − seat − neck − head.' },
      { key: 'w', label: 'Stock width', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Through the kama. Remaining at the head is (width − head − 2·clr) / 2.' },
      { key: 'h', label: 'Stock height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Seat is half of this. Lap and kama live in the upper half.' },
      { key: 's', label: 'Seat length', min: 12, max: 30, step: 1, unit: ' mm', affects: 'all', note: 'How far the lap sits on B. This is the bearing.' },
      { key: 'n', label: 'Neck width', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow bar of the gooseneck. Head must stay wider or there is no catch.' },
      { key: 'nL', label: 'Neck length', min: 6, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Along the beam before the head. Longer is more of a hook.' },
      { key: 'head', label: 'Head width', min: 12, max: 20, step: 0.5, unit: ' mm', affects: 'all', note: 'Rectangular kama head. Wider is more tension bearing and a thinner wall in B.' },
      { key: 'hL', label: 'Head length', min: 5, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Along the beam. Male is this minus clearance at the tip.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the kama in plan (2·clr) and at the tip and seat (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts A on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two halves',
    parts: [
      { n: 1, name: 'gooseneck half', dims: 'upper · lap + kama', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'seat half', dims: 'lower · seat + kama socket', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [(D.xA0 + D.xB1) / 2, 0, P.h / 2], span: P.len + 50, theta: -0.75, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
