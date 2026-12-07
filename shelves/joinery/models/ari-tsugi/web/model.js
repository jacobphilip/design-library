// M58 ari-tsugi — INDEX A3-06. 蟻継 dovetail splice. No seed.
// 20×20, halves 60; plan tail 12, neck 10, 8°. Socket through, open +Z.
// A drops −Z. No seat — that is 腰掛蟻継. A coupon on a table needs the table.
// Load ±X (tension) stopped by the tail flanks (head cannot pass the neck).
// Open +Z: no uplift. Defaults: neck 10.00 in 10.40; head 13.37 in 13.77;
// tip 11.80 in 12.00; rem at head 3.11. At clr=0 flanks, shoulders and tip touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 60, s: 20, tail: 12, neck: 10, ang: 8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, rad = P.ang * Math.PI / 180;
    const head = P.neck + 2 * P.tail * Math.tan(rad);
    const n2 = P.neck / 2, h2 = head / 2, tM = Math.max(P.tail - c, 0.05);
    const nF = P.neck + 2 * c, hF = head + 2 * c;
    const halfTip = n2 + (h2 - n2) * (tM / Math.max(P.tail, 0.05));
    const xA0 = -(P.len - P.tail), remH = (s - hF) / 2, remN = (s - nF) / 2;
    const over = tM < 0.05 || P.len - P.tail < 0.05 || P.neck > s || hF > s - 0.05 ||
      P.neck > head || remH < 0.05 || remN < 0.05;
    return {
      head, tM, nF, hF, xA0, remH, remN,
      tonguePts: [[0, -n2], [tM, -halfTip], [tM, halfTip], [0, n2]],
      cheekL: [[0, -s / 2], [P.tail, -s / 2], [P.tail, -hF / 2], [0, -nF / 2]],
      cheekR: [[0, nF / 2], [P.tail, hF / 2], [P.tail, s / 2], [0, s / 2]],
      glue: (P.neck + head) / 2 * P.tail,
      fit: P.neck <= nF - 2 * c + 1e-9 && head <= hF - 2 * c + 1e-9,
      thin: remH < 3 || remN < 3,
      over, assembles: '+z — tail half drops into the socket; flanks take tension along x'
    };
  }

  function halfA(P, D) {
    const g = [], s = P.s;
    add(g, P.len - P.tail, s, s, D.xA0, -s / 2, 0);
    if (D.tM >= 0.05) g.push(A.extrude(A.poly(D.tonguePts), s, 0));
    return g;
  }
  function halfB(P, D) {
    const g = [], s = P.s;
    add(g, P.len - P.tail, s, s, P.tail, -s / 2, 0);
    if (s >= 0.05) {
      g.push(A.extrude(A.poly(D.cheekL), s, 0));
      g.push(A.extrude(A.poly(D.cheekR), s, 0));
    }
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, stage: 1, tag: 'tail half', geos: halfA(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, stage: 1, tag: 'socket half', geos: halfB(P, D), at: [0, 0, 0], explode: [0, 0, -18] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tail / socket, length', D.tM.toFixed(2) + ' / ' + P.tail.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Remaining at head', mm(D.remH), D.remH < 3 || D.over ? 'ok' : 'ok'].map((v, i) => i !== 2 ? v : (D.thin || D.over ? 'warn' : 'ok')),
      ['Remaining at neck', mm(D.remN), D.remN < 3 || D.over ? 'warn' : 'ok'],
      ['Tail plan area', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const k = 1.35, px = 18 - D.xA0 * k, py = 84;
    const Px = x => px + x * k, Py = y => py - y * k;
    const r = (x, y, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => Px(p[0]) + ',' + Py(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const s = P.s, ax0 = Px(-22), ax1 = Px(P.tail + 22);
    svg.innerHTML = `<g>
      ${r(Px(D.xA0), Py(s / 2), (P.len - P.tail) * k, s * k, '--p3')}
      ${poly(D.tonguePts, '--p3')}
      ${poly(D.cheekL, '--p4')}
      ${poly(D.cheekR, '--p4')}
      ${r(Px(P.tail), Py(s / 2), (P.len - P.tail) * k, s * k, '--p4')}
      <path d="M${ax0} ${Py(0)} L${Px(-4)} ${Py(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <path d="M${ax1} ${Py(0)} L${Px(P.tail + 4)} ${Py(0)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${Px(P.tail / 2)}" y="${Py(s / 2 + 14)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)" text-anchor="middle">tension ±X · flanks stop it</text>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · 蟻継 · socket open +Z (no seat)</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)}/${D.nF.toFixed(2)} · head ${D.head.toFixed(1)}/${D.hF.toFixed(2)} · rem ${D.remH.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / ari-tsugi',
    title: 'Ari-tsugi',
    blurb: '<b>蟻継 ari-tsugi</b> — a dovetail splice, end to end. The tail drops into a matching socket open at the top. The flare takes <b>tension along the member</b>. No seat (that is 腰掛蟻継). Tail half red, socket half white. The name is the traditional trade term as used in the catalogue.',
    meta: [['Catalogue', 'A3-06'], ['Coupon', '20 × 20 × 60 mm'], ['Tail', '12 mm · neck 10 · 8°'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Tension ±X along the beam, stopped by the tail flanks — the head cannot pass the neck. It does not bear: there is no floor. It does not take uplift: the socket is open +Z, which is how it assembles. The seated cousin is 腰掛蟻継 koshikake-ari-tsugi.',
      '<b>How it goes together.</b> Socket through the second half, open at the top. Drop the tail −Z until the shoulders meet. You cannot pull them apart along x. Explode is that drop reversed.',
      '<b>Pine.</b> Saw the tail, chop the socket; chisels are a GAP. 8° on a 12 mm tail keeps ~3 mm outside the head. Grain along the beam; the tail is short grain at the head. Keep the remaining at the head — that is the wall the flare bears on.',
      '<b>PETG.</b> 0.20 mm/face on the flanks (2·clr) and 1·clr at the tip. Print the socket half on z = 0, socket up. Print the tail half on a side so the flanks are walls, not layers. Remaining under 3 mm peels.',
      '<b>Colour.</b> Tail half <code>--p3</code> → Overture red PETG. Socket half <code>--p4</code> → Overture white. Two colours so the flare is the seam.',
      '<b>Name.</b> 蟻継, romanised ari-tsugi (dovetail splice; 蟻 “ant” is the tail). de. Schwalbenschwanzstoß; se. svalstjärtsskarv; no. svalehaleskjøt. Traditional trade term as used in the catalogue; not re-read against a JAANUS page in this file. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / ari-tsugi',
      title: 'Ari-tsugi — dovetail splice',
      blurb: 'Two pieces of a beam joined end to end by a dovetail in plan: one half ends in the tail, the other in a matching socket open at the top so the tail can drop in. The flared end takes a pull along the beam. There is no seat — lift it and it comes out the way it went in. Japanese <b>蟻継</b>, romanised <b>ari-tsugi</b> (dovetail splice), described by JAANUS as a dovetail joint used to attach the ends of two boards — relatively weak and best used where stress is not a factor.',
      meta: [['Joint', '蟻継 ari-tsugi · dovetail splice'], ['Takes', 'tension along the member at the tail flanks'], ['Does not take', 'bearing (no floor); uplift (open top)'], ['Coupon', '20 mm square · 12 mm tail · neck 10 · 8°']],
      how: [
        '<b>What it is for.</b> Lengthening a small timber when the load is a pull along the member. A seated dovetail splice (腰掛蟻継 koshikake-ari-tsugi) adds a step that bears; this coupon is the tail alone.',
        '<b>The name.</b> 蟻継, ari-tsugi — 蟻 the ant-shaped tail, 継 the splice. German Schwalbenschwanzstoß, Swedish svalstjärtsskarv, Norwegian svalehaleskjøt. Traditional trade term as used in the catalogue.',
        '<b>Putting it together.</b> Drop the tail half into the socket. You cannot slide them apart along the beam. You can lift the tail straight out. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine the socket wants a chisel. Keep wood outside the flare — that is the wall. Printed: socket half on its bottom, opening up; tail half on a side so the flanks are walls of plastic.',
        '<b>Colour.</b> Tail half one colour, socket half the other, so the flare is the seam you can read. The arrows on the drawing are the pull, stopped by the flanks.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 48, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Body is this minus the tail.' },
      { key: 's', label: 'Stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square section. Remaining at the head is (stock − female head) / 2.' },
      { key: 'tail', label: 'Tail length', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Along the beam. Male is this minus clearance at the tip.' },
      { key: 'neck', label: 'Neck at the shoulder', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the tail, at x = 0. Head follows from angle × tail length.' },
      { key: 'ang', label: 'Dovetail angle', min: 6, max: 16, step: 0.5, unit: '°', affects: 'all', note: 'Flare per side. Steeper thins the wall outside the head.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the flanks (2·clr) and at the tip (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the tail half on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two halves',
    parts: [
      { n: 1, name: 'tail half', dims: 'dovetail in plan · drops in', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'socket half', dims: 'matching socket · open at the top', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [(D.xA0 + P.len) / 2, 0, P.s / 2], span: P.len + 48, theta: -0.75, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
