// M36 nuki-wedged-tie — INDEX A3-14. 貫 nuki + 楔 kusabi.
// JAANUS: wedges pounded into the pillars on their upper surfaces.
// Post 20×20×80; nuki 8×20×80 on edge. Two kusabi on the nuki's top, from
// opposite faces, taper in XZ (working plane). Driving them takes up the
// vertical gap; soffit matches (opposed bearing). Racking stopped by the nuki.
// Defaults: nuki 8.00 in 8.40 Y; take-up 1.00; thick 3.20 in 3.60 at the face.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    post: 20, post_h: 80, nuki_t: 8, nuki_h: 20, nuki_l: 80,
    w_thin: 2.2, w_thick: 3.2, w_proud: 4, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function xz(pts, y0, y1) {
    const h = y1 - y0;
    if (h < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), h, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const c = P.clr, s = P.post, nZ0 = (P.post_h - P.nuki_h) / 2, nZ1 = nZ0 + P.nuki_h;
    const mY0 = -P.nuki_t / 2 - c, mY1 = P.nuki_t / 2 + c, mZ0 = nZ0 - c;
    const take = P.w_thick - P.w_thin;
    const zFace = nZ1 + P.w_thick + 2 * c, zMid = nZ1 + P.w_thin + 2 * c;
    const cheek = s / 2 - mY1, horn = mZ0, upper = P.post_h - zFace;
    const wY = P.nuki_t, slotFace = P.w_thick + 2 * c;
    const over = cheek < 0.05 || horn < 0.05 || upper < 0.05 || take < 0.05 ||
      P.w_thick <= P.w_thin || P.nuki_t + 2 * c >= s || zFace >= P.post_h - 0.05;
    return {
      nZ0, nZ1, mY0, mY1, mZ0, zFace, zMid, cheek, horn, upper, take, wY, slotFace,
      glue: 2 * s * P.nuki_h + 2 * s * P.w_thick,
      fit: P.nuki_t <= (P.nuki_t + 2 * c) - 2 * c + 1e-9 && P.w_thick <= slotFace - 2 * c + 1e-9,
      thin: cheek < 3 || horn < 3, over,
      assembles: 'nuki along x through the post, then kusabi from opposite faces on the upper surface'
    };
  }

  function postGeos(P, D) {
    const g = [], s = P.post, h = P.post_h, x = -s / 2, y = -s / 2;
    add(g, s, s, D.mZ0, x, y, 0);
    add(g, s, D.mY0 - y, D.zFace - D.mZ0, x, y, D.mZ0);
    add(g, s, s / 2 - D.mY1, D.zFace - D.mZ0, x, D.mY1, D.mZ0);
    const cap = xz([[-s / 2, h], [-s / 2, D.zFace], [0, D.zMid], [s / 2, D.zFace], [s / 2, h]], -s / 2, s / 2);
    if (cap) g.push(cap);
    return g;
  }
  function nukiGeos(P, D) {
    const g = [];
    add(g, P.nuki_l, P.nuki_t, P.nuki_h, -P.nuki_l / 2, -P.nuki_t / 2, D.nZ0);
    return g;
  }
  function wedgeGeos(P, D, plus) {
    const px = P.post / 2, pr = P.w_proud, z0 = D.nZ1 + P.clr;
    const pts = plus
      ? [[0, z0], [px, z0], [px + pr, z0], [px + pr, z0 + P.w_thick], [px, z0 + P.w_thick], [0, z0 + P.w_thin]]
      : [[-px - pr, z0], [-px, z0], [0, z0], [0, z0 + P.w_thin], [-px, z0 + P.w_thick], [-px - pr, z0 + P.w_thick]];
    const geo = xz(pts, -P.nuki_t / 2, P.nuki_t / 2);
    return geo ? [geo] : [];
  }

  function pieces(P, D) {
    const ex = Math.max(P.nuki_l * 0.45, 36);
    return [
      { part: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], stage: 2, explode: [0, 0, 0] },
      { part: 2, tag: 'nuki', geos: nukiGeos(P, D), at: [P.open, 0, 0], stage: 1, explode: [ex, 0, 0] },
      { part: 3, tag: 'wedge +x', geos: wedgeGeos(P, D, true), at: [0, 0, 0], stage: 0, explode: [28, 0, 0] },
      { part: 3, tag: 'wedge −x', geos: wedgeGeos(P, D, false), at: [0, 0, 0], stage: 0, explode: [-28, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Nuki / mortise, thickness Y', P.nuki_t.toFixed(2) + ' / ' + (P.nuki_t + 2 * P.clr).toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Wedge Y (generated)', mm(D.wY), D.over ? 'warn' : 'ok'],
      ['Wedge thick / slot at face', P.w_thick.toFixed(2) + ' / ' + D.slotFace.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Gap the wedges take up', mm(D.take), D.take < 0.05 || D.over ? 'warn' : 'ok'],
      ['Remaining cheek (Y)', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Horn below / above mortise', D.horn.toFixed(1) + ' / ' + D.upper.toFixed(1) + ' mm', D.horn < 8 || D.over ? 'warn' : 'ok'],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 180');
    const xMin = -P.nuki_l / 2 - 4, xMax = P.nuki_l / 2 + 4;
    const k = Math.min(290 / (xMax - xMin), 140 / (P.post_h + 8));
    const X = x => 16 + (x - xMin) * k, Z = z => 168 - z * k;
    const r = (x, z, sx, sz, tok) => {
      if (sx < 0.05 || sz < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + sz)}" width="${sx * k}" height="${sz * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const px = P.post / 2, pr = P.w_proud, z0 = D.nZ1 + P.clr;
    svg.innerHTML = `<g>
      ${r(-px, 0, P.post, D.mZ0, '--p3')}
      ${poly([[-px, P.post_h], [px, P.post_h], [px, D.zFace], [0, D.zMid], [-px, D.zFace]], '--p3')}
      ${r(-P.nuki_l / 2, D.nZ0, P.nuki_l, P.nuki_h, '--p4')}
      ${poly([[0, z0], [px, z0], [px + pr, z0], [px + pr, z0 + P.w_thick], [px, z0 + P.w_thick], [0, z0 + P.w_thin]], '--p5')}
      ${poly([[-px - pr, z0], [-px, z0], [0, z0], [0, z0 + P.w_thin], [-px, z0 + P.w_thick], [-px - pr, z0 + P.w_thick]], '--p5')}
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · 貫 NUKI · 楔 KUSABI ON THE UPPER SURFACE</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">nuki ${P.nuki_t.toFixed(1)} in ${(P.nuki_t + 2 * P.clr).toFixed(2)} · take-up ${D.take.toFixed(2)} · cheek ${D.cheek.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / nuki-wedged-tie',
    title: 'Nuki, wedged',
    blurb: '<b>貫 nuki</b> through a post, locked with two <b>楔 kusabi</b> on the upper surface, driven from opposite faces — the racking joint of a Japanese frame. Post red, nuki white, wedges green. Described by JAANUS as a penetrating tie beam held by wedges on the upper surfaces.',
    meta: [['Catalogue', 'A3-14'], ['Coupon', 'post 20 × 20 × 80 · nuki 8 × 20 × 80'], ['Wedges', '2.2 → 3.2 mm Z · qty 2 · upper surface'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Racking of a frame — the nuki is the beam that stops the posts parallelogramming. The wedges take the vertical slack so the nuki cannot rattle. It does not take tension along the nuki the way a dovetail housing does, and it is not a moment joint.',
      '<b>How it goes together.</b> Nuki through the post along x. Then both wedges on the nuki\'s top, one from each face, taper in the vertical plane: driving them closes the gap. Explode withdraws the wedges first. JAANUS puts the kusabi on the upper surfaces — this coupon follows that, not one-above-one-below.',
      '<b>Pine.</b> Mortise the post (drill + GAP chisels, or print the post). Nuki can be pine; wedges PETG. Keep the cheeks — a 20-wide nuki in a 20 post splits it in two, which is why this coupon puts the 8 mm through the post and the 20 mm tall.',
      '<b>PETG.</b> 0.20 mm/face. Print the post on a cheek so the mortise walls are walls. Nuki on a face, grain along its length. Wedges on the large face, taper in the XZ roads.',
      '<b>Colour.</b> Post <code>--p3</code> → Overture red PETG. Nuki <code>--p4</code> → Overture white. Wedges <code>--p5</code> → Overture green × 2 — the third spool because they are the fasteners.',
      '<b>Name.</b> 貫 nuki (penetrating tie), 楔 kusabi (wedge). Described by JAANUS as a penetrating tie beam that extends from one pillar to another; held in place by wedges pounded into the pillars on their upper surfaces. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / nuki',
      title: 'Nuki — wedged penetrating tie',
      blurb: 'A post with a hole through it, a tie through the hole, and two wedges on the upper surface driven from opposite faces so the tie cannot rattle. That is what turns a row of posts into a frame. The Japanese names are <b>貫</b> (nuki, the tie) and <b>楔</b> (kusabi, the wedges), described by JAANUS as a penetrating tie beam that extends from one pillar to another; held in place by wedges pounded into the pillars on their upper surfaces. Turn it, then explode: the wedges withdraw first, then the tie slides out.',
      meta: [['Joint', '貫 nuki + 楔 kusabi · wedged penetrating tie'], ['Takes', 'racking of the frame; the wedges take the vertical slack'], ['Does not take', 'tension along the tie like a dovetailed housing'], ['Coupon', '20 mm post · 8 × 20 mm nuki · two wedges on top']],
      how: [
        '<b>What it is for.</b> The horizontal that stops a Japanese wall racking. Posts stand; nuki run through them; wedges tighten the fit. Without the nuki the posts are a line of sticks.',
        '<b>The name.</b> 貫, nuki — a member that penetrates. 楔, kusabi — the wedge. Described by JAANUS as a penetrating tie beam that extends from one pillar to another; the tie is held in place by wedges pounded into the pillars on their upper surfaces.',
        '<b>Putting it together.</b> Slide the nuki through the post, then drive one wedge from each face, both above the nuki. The taper is vertical: driving them closes the gap. Explode on this page is that path run backwards.',
        '<b>Cutting and printing.</b> Keep cheeks on the post so it stays one piece. Printed wedges are a fit coupon; in wood they are driven to take up slack, which this page shows as a take-up number, not as crushing.',
        '<b>Colour.</b> Post, nuki and wedges each in their own colour. The third colour is the fastener.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'post', label: 'Post section', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square post. Cheeks are (section − nuki − 2·clr) / 2 in Y.' },
      { key: 'post_h', label: 'Post height', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Standing. The upper horn shares leftover with the wedge slot on top.' },
      { key: 'nuki_t', label: 'Nuki thickness', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Through the post (Y). The 8 of the 8 × 20 section. Wider eats the cheeks.' },
      { key: 'nuki_h', label: 'Nuki height', min: 12, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Z of the nuki, the 20 of the 8 × 20 section. Taller eats the horns.' },
      { key: 'nuki_l', label: 'Nuki length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'How far the tie runs. The post sits in the middle.' },
      { key: 'w_thick', label: 'Wedge thick end', min: 2, max: 5, step: 0.2, unit: ' mm', affects: 'all', note: 'Z at each post face. The soffit matches. Deeper eats the upper horn.' },
      { key: 'w_thin', label: 'Wedge thin end', min: 1.2, max: 4, step: 0.2, unit: ' mm', affects: 'all', note: 'Z at the post centre. Take-up is thick minus this. Must stay below the thick end.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Nuki in Y, each wedge in Z against nuki and soffit. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the nuki on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Post, nuki, wedges',
    parts: [
      { n: 1, name: 'post', dims: 'standing · through mortise · V soffit', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'nuki', dims: 'tie · 8 × 20 on edge', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'wedges', dims: 'kusabi · upper surface · opposite faces', qty: 2, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [0, 0, P.post_h / 2], span: Math.max(P.nuki_l, P.post_h) + 36, theta: -0.85, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
