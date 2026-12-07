// M43 half-blind-dovetail — INDEX A2-11. Drawer corner. No seed.
// Front along X, thick Y, show at y=0. Side along Y, thick X. Two tails, 14°.
// Load +Y (side withdrawal / drawer pull). Stopping face: the pin flanks —
// head toward the show (y=wall), wider than the neck at the inside (y=front_t).
// Assembles along +X (onto the end), not along the pull. Show wall stays intact.
// Defaults: neck 6.00 in 6.40; head 12.88 in 13.28; tip 13.80 in 14.00 Y;
// half-pins 3.36; sock X 12.00 in 12.20. clr 0.20/face. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public, nT = 2;
  const P = { w: 60, h: 40, front_t: 20, side_t: 12, side_l: 48, wall: 6, neck: 6, ang: 14, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function yz(pts, x0, x1) {
    const h = x1 - x0;
    if (h < 0.05) return null;
    return A.extrude(A.poly(pts.map(p => [p[1], p[0]])), h, 0).rotateY(-Math.PI / 2).translate(x0 + h, 0, 0);
  }
  const pushYZ = (g, pts, x0, x1) => { const e = yz(pts, x0, x1); if (e) g.push(e); };

  function derive(P) {
    const tan = Math.tan(P.ang * Math.PI / 180), c = P.clr;
    const tM = Math.max(P.front_t - P.wall - c, 0.05), yTip = P.wall + c;
    const head = P.neck + 2 * tM * tan, nF = P.neck + 2 * c, hF = head + 2 * c;
    const pitch = P.h / nT, sockX = P.side_t + c, halfPin = (pitch - hF) / 2;
    const over = tM < 0.05 || P.wall < 0.05 || halfPin < 0.05 || sockX >= P.w - 0.05 ||
      P.neck > head || hF > pitch - 0.05 || yTip >= P.front_t - 0.05;
    return {
      tM, yTip, head, nF, hF, pitch, sockX, halfPin, nT,
      glue: nT * (P.neck + head) / 2 * tM,
      fit: P.neck <= nF - 2 * c + 1e-9 && head <= hF - 2 * c + 1e-9,
      thin: halfPin < 3 || P.wall < 3,
      over, assembles: '+x onto the front’s end; flanks take +Y pull'
    };
  }

  function frontGeos(P, D) {
    const g = [], y0 = P.wall, y1 = P.front_t;
    add(g, P.w, P.wall, P.h, 0, 0, 0);
    add(g, P.w - D.sockX, P.front_t - P.wall, P.h, D.sockX, P.wall, 0);
    for (let i = 0; i <= D.nT; i++) {
      const zB0 = i === 0 ? 0 : (i - 0.5) * D.pitch + D.hF / 2;
      const zB1 = i === 0 ? 0 : (i - 0.5) * D.pitch + D.nF / 2;
      const zT0 = i === D.nT ? P.h : (i + 0.5) * D.pitch - D.hF / 2;
      const zT1 = i === D.nT ? P.h : (i + 0.5) * D.pitch - D.nF / 2;
      if (zT0 - zB0 >= 0.05 && zT1 - zB1 >= 0.05)
        pushYZ(g, [[y0, zB0], [y1, zB1], [y1, zT1], [y0, zT0]], 0, D.sockX);
    }
    return g;
  }
  function sideGeos(P, D) {
    const g = [], n2 = P.neck / 2, h2 = D.head / 2;
    add(g, P.side_t, P.side_l, P.h, 0, P.front_t, 0);
    for (let i = 0; i < D.nT; i++) {
      const cz = (i + 0.5) * D.pitch;
      pushYZ(g, [[P.front_t, cz - n2], [D.yTip, cz - h2], [D.yTip, cz + h2], [P.front_t, cz + n2]], 0, P.side_t);
    }
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'drawer front', geos: frontGeos(P, D), at: [0, 0, 0], explode: [18, 0, 0] },
      { part: 2, tag: 'drawer side', geos: sideGeos(P, D), at: [-P.open, 0, 0], explode: [-36, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tail / socket, depth Y', D.tM.toFixed(2) + ' / ' + (P.front_t - P.wall).toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Show wall', mm(P.wall), P.wall < 3 || D.over ? 'warn' : 'ok'],
      ['Half-pins at head', mm(D.halfPin), D.thin || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² tail plan', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const yMax = P.front_t + P.side_l, k = Math.min(210 / yMax, 112 / P.h);
    const X = y => 18 + y * k, Zt = z => 140 - z * k;
    const r = (y, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(y)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Zt(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    let pins = '', tails = '';
    const y0 = P.wall, y1 = P.front_t;
    for (let i = 0; i <= D.nT; i++) {
      const zB0 = i === 0 ? 0 : (i - 0.5) * D.pitch + D.hF / 2;
      const zB1 = i === 0 ? 0 : (i - 0.5) * D.pitch + D.nF / 2;
      const zT0 = i === D.nT ? P.h : (i + 0.5) * D.pitch - D.hF / 2;
      const zT1 = i === D.nT ? P.h : (i + 0.5) * D.pitch - D.nF / 2;
      if (zT0 - zB0 >= 0.05) pins += poly([[y0, zB0], [y1, zB1], [y1, zT1], [y0, zT0]], '--p3');
    }
    for (let i = 0; i < D.nT; i++) {
      const cz = (i + 0.5) * D.pitch, n2 = P.neck / 2, h2 = D.head / 2;
      tails += poly([[y1, cz - n2], [D.yTip, cz - h2], [D.yTip, cz + h2], [y1, cz + n2]], '--p4');
    }
    const ax = X(P.front_t + 8), az = Zt(P.h / 2);
    svg.innerHTML = `<g>
      ${r(0, 0, P.wall, P.h, '--p3')}
      ${pins}${tails}
      ${r(P.front_t, 0, P.side_l, P.h, '--p4')}
      <path d="M${ax},${az}h20 m-3,-3 l3,3 l-3,3" fill="none" stroke="var(--ink)" stroke-width=".8"/>
      <text x="${ax + 6}" y="${az - 8}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load +Y</text>
      <text x="16" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">YZ · show at y=0 · head toward show stops the pull</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)}/${D.nF.toFixed(2)} · head ${D.head.toFixed(1)}/${D.hF.toFixed(2)} · wall ${P.wall.toFixed(1)} · pins ${D.halfPin.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / half-blind-dovetail',
    title: 'Half-blind dovetail',
    blurb: 'A <b>drawer corner</b>: tails on the side, sockets in the front that <b>stop before the show face</b>. 14° in pine. The flare takes the drawer pull; you assemble along the end, not along the pull. Front red, side white.',
    meta: [['Catalogue', 'A2-11'], ['Coupon', 'front 20 × 40 × 60 · side 12 × 40 × 48'], ['Tails', 'two · 14° · neck 6'], ['Show wall', '6 mm'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Tension along the side — the drawer pull. The pin flanks are the stopping faces: the tail is wider toward the show than at the inside, so the side cannot come out along +Y. It does not take racking by itself, and it is not a through dovetail — the show face stays intact.',
      '<b>How it goes together.</b> Slide the side +x onto the end of the front. The tails enter the sockets from the end grain, not from the inside face, and they bottom on the show wall. Explode is that slide reversed. You cannot assemble along the pull — the undercut blocks it.',
      '<b>Pine.</b> Tails first, sockets from the tails. 14° is pine. Saw and chisels are a GAP. Grain of the front along X, of the side along Y. Blowout of the show wall is the classic miss — keep the remaining wall.',
      '<b>PETG.</b> 0.20 mm/face. Print the front on the show face, sockets up, so the remaining wall is the bed. Print the side on its outer face so the tail flanks are walls, not layers. Half-pins under 3 mm peel.',
      '<b>Colour.</b> Drawer front <code>--p3</code> → Overture red PETG. Drawer side <code>--p4</code> → Overture white. Two colours so the show wall and the flare are the seams.',
      '<b>Watch.</b> Show wall under 3 mm blows out. Half-pins under 3 mm peel. At <code>clr = 0</code> faces touch. The head must stay toward the show — reverse the flare and the pull slides out.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / half-blind dovetail',
      title: 'Half-blind dovetail — drawer corner',
      blurb: 'The side of a drawer is cut into tails; the front is cut into matching sockets that do not break the show face. The tails get wider toward the front, so pulling the drawer cannot yank the side out. Turn it, then explode: the side slides off the end, and the front’s face stays a single plane.',
      meta: [['Joint', 'Half-blind dovetail · drawer corner'], ['Takes', 'tension along the side (the drawer pull), at the pin flanks'], ['Does not take', 'assembly along the pull — that is blocked on purpose; racking alone'], ['Coupon', '20 mm front · 12 mm side · two 14° tails · 6 mm show wall']],
      how: [
        '<b>What it is for.</b> A drawer front you can see, with the joint hidden on that face. The side is locked against being pulled out of the front. Boxes use a through dovetail instead, where both faces show the joint.',
        '<b>Putting it together.</b> Tap the side onto the end of the front. The tails go into sockets that stop before they reach the outside. Explode on this page is that tap run backwards.',
        '<b>Cutting and printing.</b> In pine, 14°. Keep wood behind the sockets — that is the show. Printed: front on its face so the sockets are pockets; side on its face so the tails are walls of plastic.',
        '<b>Colour.</b> Drawer front one colour, drawer side the other — the show wall is the face with no joint in it, and the flare is the seam on the side.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'h', label: 'Height', min: 32, max: 56, step: 1, unit: ' mm', affects: 'all', note: 'Z of both pieces. Two tails share this; half-pins at the head thin as height drops or angle steepens.' },
      { key: 'front_t', label: 'Front thickness', min: 16, max: 26, step: 1, unit: ' mm', affects: 'all', note: 'Y of the front. Socket depth is this minus the show wall.' },
      { key: 'side_t', label: 'Side thickness', min: 8, max: 16, step: 1, unit: ' mm', affects: 'all', note: 'X of the side, and how far the sockets go into the front’s end.' },
      { key: 'wall', label: 'Show wall', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Remaining front at the show face. This is the wall that hides the joint. Under 3 mm blows out.' },
      { key: 'neck', label: 'Neck at the inside', min: 5, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of each tail, at the inside of the front. Head = neck + 2 · tail · tan(angle).' },
      { key: 'ang', label: 'Dovetail angle', min: 8, max: 18, step: 1, unit: '°', affects: 'all', note: '14° is pine. Steeper flares the head and thins the half-pins.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the flanks (2·clr), at the show wall and the inner X (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the side on screen along −x. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Drawer front and side',
    parts: [
      { n: 1, name: 'drawer front', dims: 'half-blind sockets · show face intact', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'drawer side', dims: 'two tails · 14°', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.w / 3, P.front_t / 2, P.h / 2], span: P.w + 24, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
