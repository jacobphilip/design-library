// M35 koshikake-ari-tsugi — INDEX A3-07. 腰掛蟻継 seated dovetail splice. No seed.
// Geometry from the batch table: along x, h=w=20, s=20, tongue=12, neck=10, head=16.
// A: block x≤−s; upper lap z∈[h/2+clr,h] on [−s,0]; plan dovetail on [0,tongue−clr].
// B: lower z∈[0,h/2] for x≥−s; full height x≥0 with plan socket on [0,tongue]. A drops +z.
// clr on the tongue (plan 2·clr, tip clr, seat clr). Naming traditional-but-unverified.
// Defaults: neck 10.00 in 10.40; head 16.00 in 16.40; tip 11.80 in 12.00; seat 0.20;
// rem at head 1.80 (warn). At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, h: 20, s: 20, tongue: 12, n: 10, head: 16, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, mid = P.h / 2, n2 = P.n / 2, h2 = P.head / 2, tM = Math.max(P.tongue - c, 0.05);
    const halfTip = n2 + (h2 - n2) * (tM / Math.max(P.tongue, 0.05));
    const nF = P.n + 2 * c, hF = P.head + 2 * c, nF2 = nF / 2, hF2 = hF / 2;
    const xA0 = -(P.len - P.tongue), xB1 = -P.s + P.len, remH = (P.w - hF) / 2, remN = (P.w - nF) / 2;
    const over = mid < 0.05 || tM < 0.05 || P.s < 0.05 || -P.s - xA0 < 0.05 ||
      xB1 - P.tongue < 0.05 || P.n > P.w || hF > P.w - 0.05 || nF > P.w;
    return {
      mid, tM, nF, hF, remH, remN, xA0, xB1,
      tonguePts: [[0, -n2], [tM, -halfTip], [tM, halfTip], [0, n2]],
      cheekL: [[0, -P.w / 2], [P.tongue, -P.w / 2], [P.tongue, -hF2], [0, -nF2]],
      cheekR: [[0, nF2], [P.tongue, hF2], [P.tongue, P.w / 2], [0, P.w / 2]],
      glue: P.s * P.w + (P.n + P.head) / 2 * tM,
      fit: P.n <= nF - 2 * c + 1e-9 && P.head <= hF - 2 * c + 1e-9,
      thin: remH < 3 || remN < 3 || mid < 3,
      over, assembles: '+z — A drops onto B; seat bears, dovetail takes tension along x'
    };
  }

  function halfA(P, D) {
    const g = [], w = P.w, h = P.h, zLap = D.mid + P.clr, zh = h - zLap;
    add(g, -P.s - D.xA0, w, h, D.xA0, -w / 2, 0);
    add(g, P.s, w, zh, -P.s, -w / 2, zLap);
    if (zh >= 0.05 && D.tM >= 0.05) g.push(A.extrude(A.poly(D.tonguePts), zh, zLap));
    return g;
  }
  function halfB(P, D) {
    const g = [], w = P.w, h = P.h, zh = h - D.mid;
    add(g, P.len, w, D.mid, -P.s, -w / 2, 0);
    add(g, D.xB1 - P.tongue, w, zh, P.tongue, -w / 2, D.mid);
    if (zh >= 0.05) {
      g.push(A.extrude(A.poly(D.cheekL), zh, D.mid));
      g.push(A.extrude(A.poly(D.cheekR), zh, D.mid));
    }
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, stage: 1, tag: 'half A', geos: halfA(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, stage: 1, tag: 'half B', geos: halfB(P, D), at: [0, 0, 0], explode: [0, 0, -22] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.n.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', P.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tongue / socket, length', D.tM.toFixed(2) + ' / ' + P.tongue.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining at head', mm(D.remH), D.remH < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining at neck', mm(D.remN), D.remN < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² seat + tongue plan', ''],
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
    const zLap = D.mid + P.clr, w = P.w, h = P.h;
    svg.innerHTML = `<g>
      ${r(Px(D.xA0), Py(w / 2), (P.len - P.tongue) * k, w * k, '--p3')}
      ${poly(D.tonguePts, '--p3', Px, Py)}
      ${poly(D.cheekL, '--p4', Px, Py)}
      ${poly(D.cheekR, '--p4', Px, Py)}
      ${r(Px(P.tongue), Py(w / 2), (D.xB1 - P.tongue) * k, w * k, '--p4')}
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · 腰掛蟻継</text>
      ${r(Sx(D.xA0), Sz(h), (-P.s - D.xA0) * k * ks, h * k, '--p3')}
      ${r(Sx(-P.s), Sz(h), (P.s + D.tM) * k * ks, (h - zLap) * k, '--p3')}
      ${r(Sx(-P.s), Sz(D.mid), P.len * k * ks, D.mid * k, '--p4')}
      ${r(Sx(P.tongue), Sz(h), (D.xB1 - P.tongue) * k * ks, (h - D.mid) * k, '--p4')}
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · seat</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.n.toFixed(1)}/${D.nF.toFixed(2)} · head ${P.head.toFixed(1)}/${D.hF.toFixed(2)} · rem ${D.remH.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / koshikake-ari-tsugi',
    title: 'Koshikake-ari-tsugi',
    blurb: '<b>腰掛蟻継 koshikake-ari-tsugi</b> — a seated dovetail splice. Half A drops onto B from above: the seat bears, the plan dovetail takes <b>tension along the beam</b>. Naming traditional-but-unverified. A red, B white.',
    meta: [['Catalogue', 'A3-07'], ['Coupon', '20 × 20 × 70 mm'], ['Seat / tongue', '20 mm lap · 12 mm tail · neck 10 · head 16'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression and shear at the seat (<i>koshikake</i>). Tension along the member at the dovetail flanks (<i>ari</i>). It does not take uplift — the top is open, which is how it assembles — and it is not a gooseneck (that is 腰掛鎌継).',
      '<b>How it goes together.</b> B is the lower half plus a socket in its upper half. Drop A along +z until the lap lands on the seat and the tail drops into the socket. You cannot pull them apart along x. Explode is that drop reversed.',
      '<b>Pine.</b> Saw the seat, then the tail; chisels are a GAP. 14-ish degrees is what a 10-to-16 in 12 mm gives. Keep the remaining at the head — it is the wall the flare bears on. Grain along the beam; the tail is short grain at the head.',
      '<b>PETG.</b> 0.20 mm/face. Print B on the seat floor (z = 0), socket up. Print A on the lap underside so the tail flanks are walls, not layers. Remaining at the head under 3 mm is a peel — this coupon warns at 1.8 mm by design of the table.',
      '<b>Colour.</b> Half A <code>--p3</code> → Overture red PETG. Half B <code>--p4</code> → Overture white. Two colours so the seat and the flare are the seams.',
      '<b>Name.</b> 腰掛蟻継, romanised koshikake-ari-tsugi (seated dovetail splice). Ordinary term for this splice; traditional-but-unverified against JAANUS in this file. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / koshikake-ari-tsugi',
      title: 'Koshikake-ari-tsugi — seated dovetail splice',
      blurb: 'Two pieces of a beam joined end to end: a step — the seat — takes the weight, and a dovetail in plan takes the pull. The Japanese name is <b>腰掛蟻継</b>, romanised <b>koshikake-ari-tsugi</b> (seated dovetail splice), described by JAANUS as an end joint which combines two joints: a half-lap and a dovetail. Turn it, then explode — the upper half lifts straight off.',
      meta: [['Joint', '腰掛蟻継 koshikake-ari-tsugi · seated dovetail splice'], ['Takes', 'bearing at the seat, tension along the beam at the tail'], ['Does not take', 'uplift — the top is open so it can be dropped together'], ['Coupon', '20 mm square · 20 mm seat · 12 mm tail · neck 10 · head 16']],
      how: [
        '<b>What it is for.</b> Lengthening a sill or a beam when you want a seat to bear and a dovetail to stop the splice pulling apart. The gooseneck cousin (腰掛鎌継) does the same job with a hook instead of a tail.',
        '<b>The name.</b> 腰掛蟻継, koshikake-ari-tsugi. 腰掛 is the seat, 蟻 the dovetail (ant-shaped), 継 the splice. Ordinary Japanese name; not verified here against a particular source page.',
        '<b>Putting it together.</b> Drop the upper half onto the lower. The lap lands on the seat; the tail drops into the socket. You cannot slide them apart along the beam. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine the inside corners of the socket want a chisel. Keep wood outside the flare — that is the wall. Printed: lower half on its bottom, socket up; upper half on the lap so the tail is a wall of plastic.',
        '<b>Colour.</b> Each half in its own colour so the seat and the flare are the seams you can read.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Block of A is length − seat − tongue.' },
      { key: 'w', label: 'Stock width', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Through the tail. Remaining at the head is (width − head − 2·clr) / 2.' },
      { key: 'h', label: 'Stock height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Seat is half of this. Lap and tail live in the upper half.' },
      { key: 's', label: 'Seat length', min: 12, max: 30, step: 1, unit: ' mm', affects: 'all', note: 'How far the lap sits on B. This is the bearing.' },
      { key: 'tongue', label: 'Tongue length', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Tail along the beam. Male is this minus clearance at the tip.' },
      { key: 'n', label: 'Neck at x = 0', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the tail, at the step. Head is independent — this coupon uses a tabled 10 → 16, not an angle.' },
      { key: 'head', label: 'Head at the tip', min: 12, max: 20, step: 0.5, unit: ' mm', affects: 'all', note: 'Wide end of the tail. Wider is more tension bearing and a thinner wall in B.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the tail in plan (2·clr) and at the tip and seat (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts A on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two halves',
    parts: [
      { n: 1, name: 'half A', dims: 'upper · lap + dovetail tongue', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'half B', dims: 'lower · seat + dovetail socket', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [(D.xA0 + D.xB1) / 2, 0, P.h / 2], span: P.len + 50, theta: -0.75, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
