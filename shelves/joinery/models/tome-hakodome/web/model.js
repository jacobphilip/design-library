// M99 tome-hakodome — INDEX A3-23. 箱留 hakodome, a 留 tome with a tenon.
// JAANUS: "Hakodome 箱留 (box-like miter). A mitered corner with a rabbeted
// tenon joint." Show half (z ≥ h/2): 45° mitre. Join half: B fills the corner
// square (the rabbet); A’s short tenon into a mortise in that rabbet.
// Load: tenon takes racking / withdrawal along A; mitre is show, not structure.
// Defaults: tenon 8.00×8.00×9.60 in 8.40×8.40×10.00; back 11.80; mitre at clr=0.
// At clr=0 tenon faces touch. Mitre is the show face — clr is on the tenon.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, h: 20, len: 70, tenon_w: 8, tenon_l: 8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, mid = P.h / 2, th = Math.max(mid - 2 * c, 0.05);
    const tw = P.tenon_w, tl = P.tenon_l, mW = tw + 2 * c, mD = tl + c;
    const y0 = (s - tw) / 2, yLo = y0 - c, yHi = y0 + tw + c, xBack = s - mD;
    const zT = (mid - th) / 2, over = th < 0.05 || yLo < 0.05 || s - yHi < 0.05 ||
      xBack < 0.05 || mW >= s || mD >= s || P.len <= s;
    return {
      mid, th, mW, mD, y0, yLo, yHi, xBack, zT,
      glue: tw * th + 2 * tl * th,
      fit: tw <= mW - 2 * c + 1e-9 && th <= mid - 2 * c + 1e-9,
      thin: xBack < 3 || yLo < 3 || s - yHi < 3,
      over, assembles: '+x — A’s tenon into B’s rabbet; mitres already closed'
    };
  }

  function frameA(P, D) {
    const g = [], s = P.s, L = P.len;
    g.push(A.extrude(A.poly([[0, 0], [L, 0], [L, s], [s, s]]), D.mid, D.mid));
    add(g, L - s, s, D.mid, s, 0, 0);
    add(g, P.tenon_l, P.tenon_w, D.th, s - P.tenon_l, D.y0, D.zT);
    return g;
  }
  function frameB(P, D) {
    const g = [], s = P.s, L = P.len, zh = D.mid;
    g.push(A.extrude(A.poly([[0, 0], [0, L], [s, L], [s, s]]), D.mid, D.mid));
    add(g, s, L - s, zh, 0, s, 0);
    add(g, s, D.yLo, zh, 0, 0, 0);
    add(g, s, s - D.yHi, zh, 0, D.yHi, 0);
    add(g, D.xBack, D.mW, zh, 0, D.yLo, 0);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'frame A', geos: frameA(P, D), at: [P.open, 0, 0], explode: [32, 0, 0] },
      { part: 2, tag: 'frame B', geos: frameB(P, D), at: [0, P.open, 0], stage: 1, explode: [0, 32, 0] }   // B waits until A's tenon is out (R1)
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, Y', P.tenon_w.toFixed(2) + ' / ' + D.mW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / join half, Z', D.th.toFixed(2) + ' / ' + D.mid.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Tenon / mortise, depth', P.tenon_l.toFixed(2) + ' / ' + D.mD.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Mortise back wall', mm(D.xBack), D.xBack < 3 || D.over ? 'warn' : 'ok'],
      ['Cheek below tenon', mm(D.yLo), D.yLo < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² tenon faces', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 1.35, X = x => 36 + x * k, Y = y => 140 - y * k;
    const r = (x, y, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${X(x)}" y="${Y(y + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const s = P.s, L = P.len;
    svg.innerHTML = `<g>
      <polygon points="${X(0)},${Y(0)} ${X(L)},${Y(0)} ${X(L)},${Y(s)} ${X(s)},${Y(s)}" fill="var(--p3)" opacity=".5" stroke="var(--ink)" stroke-width=".35"/>
      <polygon points="${X(0)},${Y(0)} ${X(0)},${Y(L)} ${X(s)},${Y(L)} ${X(s)},${Y(s)}" fill="var(--p4)" opacity=".5" stroke="var(--ink)" stroke-width=".35"/>
      ${r(s - P.tenon_l, D.y0, P.tenon_l, P.tenon_w, '--p3')}
      ${r(0, 0, s, D.yLo, '--p4')}${r(0, D.yHi, s, s - D.yHi, '--p4')}${r(0, D.yLo, D.xBack, D.mW, '--p4')}
      <path d="M${X(s + 16)} ${Y(s / 2)} L${X(s + 2)} ${Y(s / 2)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · 箱留 · tenon +X into the rabbet</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${P.tenon_w.toFixed(1)}×${D.th.toFixed(1)}×${P.tenon_l.toFixed(0)} · mitre show · join half ${D.mid.toFixed(0)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / tome-hakodome',
    title: 'Tome — hakodome',
    blurb: '<b>箱留 hakodome</b> — a 45° mitre whose inner half is a rabbeted tenon. JAANUS: a box-like mitre with a rabbeted tenon joint. A red, B white. The mitre is the show; the tenon is the joint.',
    meta: [['Catalogue', 'A3-23'], ['Coupon', '20 × 20 × 70 mm frames'], ['Tenon', '8 × 8 in the join half · 45° show mitre'], ['Fit', '0.20 mm/face on the tenon']],
    how: [
      '<b>What it takes.</b> The tenon takes racking and the pull that would open the corner. The mitre is appearance — a plain 留 does not take tension, which is why the tenon is there. Not a hidden dovetail (隠し留蟻).',
      '<b>How it goes together.</b> Upper half of each piece is a 45° mitre (the show). Lower half: B fills the corner square; A’s stub tenon slides +x into that rabbet. Explode parts A along +x. The mitres close as the tenon seats.',
      '<b>Pine.</b> Saw the mitres; GAP chisels for the mortise in the rabbet. Grain along each frame member. Keep the back wall — that is what the tenon end bears on.',
      '<b>PETG.</b> 0.20 mm/face on the tenon. The mitre is drawn touching at clr = 0; clearance lives on the tenon. Print B rabbet-up. Print A on the join face so the tenon is a wall.',
      '<b>Colour.</b> Frame A <code>--p3</code> → Overture red PETG (tenon). Frame B <code>--p4</code> → Overture white (rabbet + mortise). Two colours so the mitre and the tenon are different seams.',
      '<b>Name.</b> 箱留, romanised hakodome. Parent 留 tome, a simple mitre. JAANUS: a mitred corner with a rabbeted tenon joint, used on interior trim and furniture. At <code>clr = 0</code> tenon faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / hakodome',
      title: 'Hakodome — mitred tenon corner',
      blurb: 'A frame corner that shows a 45° mitre on the outside and hides a short tenon on the inside. Japanese <b>箱留</b>, romanised <b>hakodome</b> (box-like mitre), described by JAANUS as a mitred corner with a rabbeted tenon joint — one of the 留 tome family. The tenon-piece is frame A; the rabbet-and-mortise piece is frame B. Turn it, then explode — A withdraws along the tenon.',
      meta: [['Joint', '箱留 hakodome · mitred corner with a rabbeted tenon'], ['Takes', 'racking and a pull on the tenon; the mitre is the show'], ['Does not take', 'what a plain mitre claims — a mitre alone has no tension'], ['Coupon', '20 mm square · 8 mm tenon in the inner half']],
      how: [
        '<b>What it is for.</b> A show corner on a frame or a box when you want the mitre on the outside and something that actually holds on the inside.',
        '<b>The name.</b> 箱留, hakodome. 留 (tome) is a mitre; 箱 is the box-like rabbet behind it. JAANUS describes it as a mitred corner with a rabbeted tenon joint. The tenoned member is frame A; the receiving member is frame B.',
        '<b>Putting it together.</b> Close the mitres while the tenon slides into the rabbet. Explode on this page is that slide reversed.',
        '<b>Cutting and printing.</b> In pine the mortise in the rabbet wants a chisel. Printed: receiving frame rabbet-up; tenon frame on the join face so the tenon is a wall of plastic.',
        '<b>Colour.</b> Each frame its own colour, so the mitre is one seam and the tenon is the other. The arrow on the drawing is the tenon going into the rabbet.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Square section. Mitre runs from the outer corner to (stock, stock).' },
      { key: 'h', label: 'Thickness', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Z. Show mitre is the upper half; the tenon lives in the lower half.' },
      { key: 'len', label: 'Frame length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each member, from the outer corner out.' },
      { key: 'tenon_w', label: 'Tenon width', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Y in the corner square. Mortise is this plus 2·clr. Cheeks are (stock − this − 2·clr) / 2.' },
      { key: 'tenon_l', label: 'Tenon length', min: 5, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Into B. Remaining back wall is stock minus this minus clr.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the tenon (2·clr on Y and Z, 1·clr at the end). The mitre is the show face. At 0 the tenon faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Parts A along +x on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two frame members',
    parts: [
      { n: 1, name: 'frame A', dims: 'show mitre · stub tenon', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'frame B', dims: 'show mitre · rabbet + mortise', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.s, P.s, P.h / 2], span: P.len + 24, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
