// M69 mechigai-tsugi — INDEX A3-08. 目違継 stub-tenon splice. No seed.
// JAANUS: "a simple blind or half-blind stub tenon joint. A blind tenon,
// mechigaihozo, is formed by cutting away the sides of a timber to produce
// a projecting vertical rectangle which fits into a blind or stub mortise
// (mechigaiire). … a pin *sen may be inserted."
// Locator, not a strength joint. Stub 6×12×10 into a blind mortise; Ø4 pin
// through both along Y. The stub locates; the pin keeps it from walking out
// along X — it is not a tenon you would hang a beam on.
// Defaults: stub 6.00×12.00×9.80 in 6.40×12.40×10.00; pin Ø4.00 in Ø4.40;
// cheeks 6.80; floor 3.80; back 60.00. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, h: 20, stubW: 6, stubH: 12, stubL: 10, pin: 4, proud: 3, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function slabXZ(pts, y0, y1, hole) {
    const dy = y1 - y0;
    if (dy < 0.05) return null;
    const s = A.poly(pts);
    if (hole) s.holes.push(hole);
    return A.extrude(s, dy, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const c = P.clr, mW = P.stubW + 2 * c, mH = P.stubH + 2 * c, depth = P.stubL;
    const tM = Math.max(P.stubL - c, 0.05);
    const y0 = (P.w - mW) / 2, z0 = (P.h - mH) / 2, tY = P.stubW / 2, tZ = (P.h - P.stubH) / 2;
    const holeR = P.pin / 2 + c, pinX = P.stubL / 2, pinZ = P.h / 2;
    const inset = pinX - holeR >= 0.05 && pinX + holeR <= tM - 0.05 &&
      pinZ - holeR >= tZ + 0.05 && pinZ + holeR <= tZ + P.stubH - 0.05 &&
      pinZ - holeR >= z0 + 0.05 && pinZ + holeR <= z0 + mH - 0.05;
    const back = P.len - depth, over = y0 < 0.05 || z0 < 0.05 || back < 0.05 || tM < 0.05 ||
      P.stubW > P.w || P.stubH > P.h || !inset || holeR * 2 >= Math.min(tM, P.stubH) - 0.1;
    return {
      mW, mH, depth, tM, y0, z0, tY, tZ, holeR, pinX, pinZ, back,
      pinH: P.w + 2 * P.proud, pinY0: -P.w / 2 - P.proud,
      glue: 2 * tM * P.stubW + 2 * tM * P.stubH + P.stubW * P.stubH,
      fit: P.stubW <= mW - 2 * c + 1e-9 && P.stubH <= mH - 2 * c + 1e-9,
      thin: y0 < 3 || z0 < 3,
      over, assembles: '+x stub into the mortise, then +y pin'
    };
  }

  function halfA(P, D) {
    const g = [], w = P.w, h = P.h;
    add(g, P.len - P.stubL, w, h, -(P.len - P.stubL), -w / 2, 0);
    const hole = A.circ(D.holeR, D.pinX, D.pinZ);
    const sl = slabXZ([[0, D.tZ], [D.tM, D.tZ], [D.tM, D.tZ + P.stubH], [0, D.tZ + P.stubH]], -D.tY, D.tY, hole);
    if (sl) g.push(sl);
    return g;
  }
  function halfB(P, D) {
    const g = [], w = P.w, h = P.h, d = D.depth;
    add(g, P.len - d, w, h, d, -w / 2, 0);
    add(g, d, w, D.z0, 0, -w / 2, 0);
    add(g, d, w, h - (D.z0 + D.mH), 0, -w / 2, D.z0 + D.mH);
    const hole = A.circ(D.holeR, D.pinX, D.pinZ);
    const pts = [[0, D.z0], [d, D.z0], [d, D.z0 + D.mH], [0, D.z0 + D.mH]];
    const L = slabXZ(pts, -w / 2, -D.mW / 2, hole);
    const R = slabXZ(pts, D.mW / 2, w / 2, hole);
    if (L) g.push(L);
    if (R) g.push(R);
    return g;
  }

  function pieces(P, D) {
    const r = P.pin / 2;
    return [
      { part: 1, stage: 1, tag: 'stub half', geos: halfA(P, D), at: [-P.open, 0, 0], explode: [-36, 0, 0] },
      { part: 2, stage: 1, tag: 'mortise half', geos: halfB(P, D), at: [0, 0, 0], explode: [22, 0, 0] },
      { part: 3, stage: 0, tag: 'pin', geos: [A.cyl(r, r, D.pinH, 0, 0, 0).rotateX(-Math.PI / 2).translate(D.pinX, D.pinY0, D.pinZ)], at: [0, P.open, 0], explode: [0, 28, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Stub / mortise, Y', P.stubW.toFixed(2) + ' / ' + D.mW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Stub / mortise, Z', P.stubH.toFixed(2) + ' / ' + D.mH.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Stub / mortise, depth', D.tM.toFixed(2) + ' / ' + D.depth.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Pin in hole', 'Ø' + P.pin.toFixed(2) + ' in Ø' + (2 * D.holeR).toFixed(2), D.over ? 'warn' : 'ok'],
      ['Remaining cheek (Y)', mm(D.y0), D.y0 < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining floor (Z)', mm(D.z0), D.z0 < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² stub faces + floor', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -(P.len - P.stubL) - 4, k = Math.min(170 / (P.len + P.stubL + 8), 110 / (P.h + 8));
    const X = x => 12 + (x - xMin) * k, Z = z => 140 - z * k;
    const r = (x, z, sx, sz, tok) => {
      if (sx < 0.05 || sz < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + sz)}" width="${sx * k}" height="${sz * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const pk = 2.2, px = 230, py = 84;
    const Yp = y => py - y * pk, Xp = x => px + x * pk;
    const rr = (x, y, sx, sy, tok) =>
      `<rect x="${Xp(x)}" y="${Yp(y + sy)}" width="${sx * pk}" height="${sy * pk}" fill="var(${tok})" opacity=".88" stroke="var(--ink)" stroke-width=".3"/>`;
    svg.innerHTML = `<g>
      ${r(-(P.len - P.stubL), 0, P.len - P.stubL, P.h, '--p3')}
      ${r(0, D.tZ, D.tM, P.stubH, '--p3')}
      ${r(0, 0, D.depth, D.z0, '--p4')}
      ${r(0, D.z0 + D.mH, D.depth, P.h - D.z0 - D.mH, '--p4')}
      ${r(D.depth, 0, P.len - D.depth, P.h, '--p4')}
      <circle cx="${X(D.pinX)}" cy="${Z(D.pinZ)}" r="${(P.pin / 2) * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".35"/>
      <path d="M${X(-12)} ${Z(P.h / 2)} L${X(-1)} ${Z(P.h / 2)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · stub in · pin along Y</text>
      ${rr(0, -P.w / 2, D.depth, P.w, '--p4')}
      ${rr(0, -D.mW / 2, D.depth, D.mW, '--p3')}
      ${rr(D.pinX - D.holeR, -P.w / 2 - P.proud, 2 * D.holeR, D.pinH, '--p5')}
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">END · pin +Y</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">stub ${P.stubW.toFixed(1)}×${P.stubH.toFixed(1)}×${D.tM.toFixed(1)} in ${D.mW.toFixed(1)}×${D.mH.toFixed(1)}×${D.depth.toFixed(1)} · pin Ø${P.pin.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / mechigai-tsugi',
    title: 'Mechigai-tsugi',
    blurb: '<b>目違継 mechigai-tsugi</b> — a blind stub tenon. It <b>locates</b>; it does not take the load. A pin (栓 sen) through both along Y keeps it from walking. A red, B white, pin green.',
    meta: [['Catalogue', 'A3-08'], ['Coupon', '20 × 20 × 70 mm'], ['Stub / pin', '6 × 12 × 10 · Ø4 along Y'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Almost nothing. The stub locates the two ends; the pin stops them walking apart along x. It is not a strength tenon — INDEX and JAANUS both treat it as a locator, used in combination with other joints. Do not hang a beam on it.',
      '<b>How it goes together.</b> Slide A’s stub +x into B’s blind mortise until the shoulders meet. Drive the pin along +y through B’s cheeks and the stub. Explode is that sequence reversed: pin out +y, then A −x.',
      '<b>Pine.</b> Saw the shoulders, chop the stub and the blind mortise; chisels are a GAP. Drill the pin after assembly, or the holes will not line up. Grain along the beam.',
      '<b>PETG.</b> 0.20 mm/face on the stub (2·clr in Y and Z, 1·clr at the floor) and on the pin (2·clr in the hole). Print A on the far end so the stub is a boss. Print B on the far end so the mortise is a pocket. Pin standing. Hole ≥ 0.05 mm inside the stub contour.',
      '<b>Colour.</b> Stub half <code>--p3</code> → Overture red. Mortise half <code>--p4</code> → Overture white. Pin <code>--p5</code> → Overture green. Third colour because the pin is the only thing that actually holds.',
      '<b>Name.</b> 目違継, romanised mechigai-tsugi; also 印籠継 inrou-tsugi. JAANUS: a projecting vertical rectangle (目違ほぞ mechigaihozo) into a blind mortise (目違入 mechigaiire); a pin 栓 sen may be added. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / mechigai-tsugi',
      title: 'Mechigai-tsugi — stub-tenon splice',
      blurb: 'Two pieces of a beam joined end to end by a short rectangular stub that disappears into a blind mortise, with a pin through both. It lines the two ends up; it is not what carries the beam. Japanese <b>目違継</b>, romanised <b>mechigai-tsugi</b>, described by JAANUS as a simple blind stub tenon: a projecting vertical rectangle (mechigaihozo) fits a blind mortise (mechigaiire); a pin may be added. Turn it, then explode — the pin comes out the side, then the stub piece slides free.',
      meta: [['Joint', '目違継 mechigai-tsugi · blind stub tenon'], ['Takes', 'location; the pin keeps it from walking apart'], ['Does not take', 'bending or tension as a structural tenon — it is a locator'], ['Coupon', '20 mm square · stub 6 × 12 × 10 · pin Ø4']],
      how: [
        '<b>What it is for.</b> Keeping two ends from rotating or sliding while some other joint — a lap, a gooseneck, a scarf — takes the load. JAANUS notes it is used widely in combination with other joints. On its own it is a teaching stub.',
        '<b>The name.</b> 目違継, mechigai-tsugi. 目違ほぞ mechigaihozo is the stub, 目違入 mechigaiire the mortise, 栓 sen the pin. Also called 印籠継 inrou-tsugi. Described by JAANUS as a simple blind or half-blind stub tenon: a projecting vertical rectangle fitting a blind mortise, with a pin added when it needs to stay put.',
        '<b>Putting it together.</b> Slide the stub piece into the mortise piece until the shoulders meet, then drive the pin through. Explode on this page is that sequence run backwards.',
        '<b>Cutting and printing.</b> In pine the mortise is chopped blind — you cannot see through it. Drill the pin with the joint closed. Printed: stub piece on its far end so the stub is a boss; mortise piece on its far end so the pocket is open toward the bed; pin standing.',
        '<b>Colour.</b> Stub piece one colour, mortise piece another, pin a third, so the locator and the thing that actually holds it are the seams you can read.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Back wall of the mortise is this minus stub length.' },
      { key: 'w', label: 'Stock width', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Through Y. Cheeks are (width − stub − 2·clr) / 2. Pin goes through this.' },
      { key: 'h', label: 'Stock height', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Through Z. Floor and ceiling are (height − stub − 2·clr) / 2.' },
      { key: 'stubW', label: 'Stub width (Y)', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'The vertical rectangle’s thickness. JAANUS: sides cut away to leave this.' },
      { key: 'stubH', label: 'Stub height (Z)', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'The vertical rectangle’s height. Taller than it is thick.' },
      { key: 'stubL', label: 'Stub length (X)', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the mortise. Male is this minus clearance at the floor.' },
      { key: 'pin', label: 'Pin diameter', min: 3, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Through both along Y. Hole is this plus 2·clr. Must stay inside the stub.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the stub (2·clr in Y,Z; 1·clr at the floor) and the pin hole. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Slides A and the pin on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two halves and a pin',
    parts: [
      { n: 1, name: 'stub half', dims: 'mechigaihozo 6 × 12 × 10', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'mortise half', dims: 'mechigaiire · blind', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'pin', dims: 'sen Ø4 through Y', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [P.stubL / 2, 0, P.h / 2], span: P.len + 40, theta: -0.7, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
