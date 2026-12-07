// M96 coped-moulding — INDEX A2-19. Catalogue description; not yet a plate.
// Inside corner, 20×20, quarter-round cove r=12. A through along Y, unchanged.
// B along X; coped nose = quarter-disk of r−clr, extruded only along B's back
// (t−r) so it stays inside B's own cove profile — not a full-width cylinder.
// Insertion −X. No structural load. Defaults: r 12.00, nose 11.80; back 8.00.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { t: 20, h: 20, r: 12, len_a: 70, len_b: 70, clr: 0.20, open: 0 };
  const alongY = (pts, y0, len) => {
    if (len < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), len, 0).rotateX(Math.PI / 2).translate(0, y0 + len, 0);
  };
  const alongX = (pts, x0, len) => {
    if (len < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), len, 0).rotateY(Math.PI / 2).rotateX(Math.PI / 2).translate(x0, 0, 0);
  };
  const push = (g, geo) => { if (geo) g.push(geo); };

  function derive(P) {
    const c = P.clr, r = Math.min(P.r, P.t - 2, P.h - 2), nose = r - c, back = P.t - r;
    const over = r < 4 || nose < 0.05 || back < 0.05 || P.len_a < P.t || P.len_b < P.t;
    return {
      r, nose, back, c, glue: P.h * P.t, thin: back < 3, over,
      assembles: '−x — coped piece seats its nose in the through piece\'s cove'
    };
  }

  function cove(t, h, r, n) {
    const pts = [[0, 0], [t, 0], [t, h - r]];
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 - (i / n) * (Math.PI / 2);
      pts.push([t + r * Math.cos(a), h + r * Math.sin(a)]);
    }
    pts.push([0, h]);
    return pts;
  }
  function disk(t, h, r, n) {
    const pts = [[t, h]];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * (Math.PI / 2);
      pts.push([t + r * Math.cos(a), h + r * Math.sin(a)]);
    }
    return pts;
  }

  function geosA(P, D) {
    const g = [];
    push(g, alongY(cove(P.t, P.h, D.r, 8), 0, P.len_a));
    return g;
  }
  function geosB(P, D) {
    const g = [];
    push(g, alongX(cove(P.t, P.h, D.r, 8), P.t, P.len_b - P.t));
    push(g, alongY(disk(P.t, P.h, D.nose, 8), 0, D.back));
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'through moulding', geos: geosA(P, D), at: [0, 0, 0], stage: 2, explode: [0, 22, 0] },
      { part: 2, tag: 'coped moulding', geos: geosB(P, D), at: [P.open, 0, 0], stage: 1, explode: [36, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Cove / nose radius', D.r.toFixed(2) + ' / ' + D.nose.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Back (wall side)', mm(D.back), D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Section', P.t.toFixed(1) + ' × ' + P.h.toFixed(1) + ' mm', D.over ? 'warn' : 'ok'],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 176');
    const kP = Math.min(130 / (P.len_b + 8), 90 / (P.len_a + 8));
    const Xp = x => 16 + x * kP, Yp = y => 150 - y * kP;
    const kS = Math.min(90 / (P.t + 8), 90 / (P.h + 8));
    const Xs = x => 200 + x * kS, Zt = z => 140 - z * kS;
    const r = (x, y, w, d, tok, X, Y, k) => {
      if (w < 0.05 || d < 0.05) return '';
      return '<rect x="' + X(x) + '" y="' + Y(y + d) + '" width="' + (w * k) + '" height="' + (d * k) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>';
    };
    let arc = '';
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 - (i / 6) * (Math.PI / 2);
      const x = P.t + D.r * Math.cos(a), z = P.h + D.r * Math.sin(a);
      arc += (i ? ' L' : 'M') + Xs(x) + ' ' + Zt(z);
    }
    svg.innerHTML = '<g>' +
      r(0, 0, P.t, P.len_a, '--p3', Xp, Yp, kP) +
      r(P.t, 0, P.len_b - P.t, P.t, '--p4', Xp, Yp, kP) +
      r(0, 0, D.back, P.h, '--p3', Xs, Zt, kS) +
      r(D.back, 0, D.r, P.h - D.r, '--p3', Xs, Zt, kS) +
      '<path d="' + arc + '" fill="none" stroke="var(--ink)" stroke-width="1"/>' +
      '<text x="16" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">PLAN OF THE CORNER · RIGHT = PROFILE OF THE THROUGH PIECE</text>' +
      '<text x="10" y="170" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">cove r ' + D.r.toFixed(1) + ' · nose ' + D.nose.toFixed(2) + ' in back ' + D.back.toFixed(1) + ' · a mitre would open</text>' +
      '</g>';
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / coped-moulding',
    title: 'Coped moulding',
    blurb: 'An inside corner of a cove: the <b>through moulding</b> runs past the corner; the other is <b>coped</b> to that profile. A cope stays closed as the through piece shrinks; a mitre opens. Geometry from the catalogue\'s description, not yet checked against a plate. Through red, coped white.',
    meta: [['Catalogue', 'A2-19'], ['Coupon', '20 × 20 · cove r 12'], ['Fit', '0.20 mm on the cove'], ['Source', 'catalogue description, not a plate']],
    how: [
      '<b>What it takes.</b> Appearance. The coped nose sits in the through piece\'s cove; as the through piece shrinks along its length the nose still fits the profile. A mitre opens at the inner corner when the wood moves. <b>No structural load</b> — this is trim.',
      '<b>How it goes together.</b> Cut A square into the corner (it runs through). Cope B to A\'s profile and slide it −X until the nose seats. Explode pulls B +X first, then A along Y. The nose is a quarter-disk of radius r−clr, only along B\'s back (t−r) so B\'s own cove stays empty.',
      '<b>Pine.</b> GAP: coping saw not recorded (jigsaw is). Scribe the profile off A, cut from the face. Back of the moulding is 8 mm on this coupon — do not thin it to a horn that snaps.',
      '<b>PETG.</b> Print both on the wall face so the cove is a valley from above, not a bridge. A printed coupon does not shrink; it shows why the cope is shaped that way. At <code>clr = 0</code> the nose touches the cove.',
      '<b>Colour.</b> Through moulding <code>--p3</code> → Overture red. Coped moulding <code>--p4</code> → Overture white. Two colours so the through piece is the one that owns the corner.',
      '<b>Watch.</b> Geometry from the catalogue, not yet checked against a plate. Slider the cove past the section and the back vanishes.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / coped moulding',
      title: 'Coped moulding',
      blurb: 'Two pieces of cove moulding meeting in an inside corner. One piece runs through; the other is cut to fit that profile — coped, not mitred. When the wood shrinks, a cope stays closed and a mitre opens a gap. Geometry from the catalogue\'s description, not yet checked against a plate. Turn it, then explode: the coped piece slides out.',
      meta: [
        ['Joint', 'Coped inside corner · quarter-round cove'],
        ['Takes', 'the look of a closed corner as the wood moves'],
        ['Does not take', 'a structural load; a mitre that stays shut'],
        ['Coupon', '20 × 20 mm · cove radius 12 mm']
      ],
      how: [
        '<b>What it is for.</b> Baseboard, chair rail, any trim that turns an inside corner and will move with the seasons. The through moulding owns the corner; the coped moulding is cut to hug it.',
        '<b>Putting it together.</b> The through piece goes in first, square-cut. The coped piece slides in until its shaped end sits in the cove. The nose stays inside the coped piece\'s own profile — it does not fill that piece\'s cove. Explode on this page is that slide run backwards.',
        '<b>Cutting and printing.</b> In pine the cope is sawn to the other piece\'s profile. Printed parts show the nest; they will not shrink, so treat this as the picture of why a cope is shaped that way.',
        '<b>Colour.</b> Through piece one colour, coped piece the other, so you can see which one runs past the corner.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 't', label: 'Moulding width', min: 16, max: 28, step: 0.5, unit: ' mm', affects: 'all', note: 'Off the wall. Back remaining is this minus the cove radius; the nose lives only in that back.' },
      { key: 'h', label: 'Moulding height', min: 16, max: 28, step: 0.5, unit: ' mm', affects: 'all', note: 'Off the floor. Cove sits in the inner top corner.' },
      { key: 'r', label: 'Cove radius', min: 8, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Quarter-round. Nose is this minus clr. Past the section the back vanishes.' },
      { key: 'len_a', label: 'Through-piece length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Along Y, including the corner.' },
      { key: 'clr', label: 'Clearance on the cove', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Nose radius = cove − this. At 0 the nose touches the cove.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the coped piece out. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'through moulding', dims: 'runs past the corner · cove', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'coped moulding', dims: 'nose in the cove, inside its own back', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.len_b / 2, P.len_a / 2, P.h / 2], span: Math.max(P.len_a, P.len_b) + 24, theta: -0.7, phi: 1.1 }),
    elevation, elevationBox: '0 0 320 176'
  });
})();
