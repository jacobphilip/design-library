// M33 breadboard-end — INDEX A2-24. Atlas display, mm, Z up. No seed.
// Panel tongue into a grooved cap; centre peg glued (round hole), two outer
// pegs in elongated slots so the panel can shrink in Y. Choices: panel
// 50×60×20, tongue 6×12, cap 20 deep, peg Ø5, outer slots 8 long. clr 0.20.
// Self-check defaults: tongue 6.00 in 6.40 Z, 12.00 in 12.20 X; peg Ø5.00 in
// Ø5.40; slots 8.00 × 5.40; cheeks 6.80; Y-play 1.50/side. Pegs A.cyl.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    panel_l: 50, panel_w: 60, t: 20, tongue_t: 6, tongue_l: 12,
    cap_d: 20, peg_d: 5, slot: 8, peg_proud: 3, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function slotHole(cx, cy, sx, sy) {
    const hx = sx / 2, hy = sy / 2;
    return A.poly([[cx - hx, cy - hy], [cx + hx, cy - hy], [cx + hx, cy + hy], [cx - hx, cy + hy]]);
  }

  function derive(P) {
    const c = P.clr, T = P.t, W = P.panel_w;
    const gH = P.tongue_t + 2 * c, gD = P.tongue_l + c;
    const zLo = (T - gH) / 2, zHi = zLo + gH, tZ = (T - P.tongue_t) / 2;
    const holeR = P.peg_d / 2 + c, holeD = 2 * holeR, pegX = P.tongue_l / 2, yPeg = W / 3;
    const play = (P.slot - P.peg_d) / 2, web = P.cap_d - gD;
    const holeInset = pegX - holeR >= 0.05 && pegX + holeR <= P.tongue_l - 0.05 &&
      yPeg + P.slot / 2 <= W / 2 - 0.05;
    const over = zLo < 0.05 || P.tongue_t < 0.05 || gD >= P.cap_d - 0.05 ||
      P.slot + 1e-9 < holeD || !holeInset || web < 0.05;
    return {
      gH, gD, zLo, zHi, tZ, holeR, holeD, pegX, yPeg, play, web,
      holeInset, pegH: T + 2 * P.peg_proud, pegZ: -P.peg_proud,
      pegYs: [-yPeg, 0, yPeg],
      glue: Math.PI * (P.peg_d / 2) * 2 * T,
      fit: P.tongue_t <= gH - 2 * c + 1e-9,
      thin: zLo < 3 || web < 3,
      over, assembles: '+x tongue into the groove, then −z pegs'
    };
  }

  function panelGeos(P, D) {
    const g = [], W = P.panel_w, T = P.t;
    add(g, P.panel_l, W, T, -P.panel_l, -W / 2, 0);
    const s = A.poly([[0, -W / 2], [P.tongue_l, -W / 2], [P.tongue_l, W / 2], [0, W / 2]]);
    s.holes.push(A.circ(D.holeR, D.pegX, 0));
    s.holes.push(slotHole(D.pegX, -D.yPeg, D.holeD, P.slot));
    s.holes.push(slotHole(D.pegX, D.yPeg, D.holeD, P.slot));
    g.push(A.extrude(s, P.tongue_t, D.tZ));
    return g;
  }
  function capGeos(P, D) {
    const g = [], W = P.panel_w, plate = (z, h) => {
      const s = A.poly([[0, -W / 2], [P.cap_d, -W / 2], [P.cap_d, W / 2], [0, W / 2]]);
      for (const y of D.pegYs) s.holes.push(A.circ(D.holeR, D.pegX, y));
      g.push(A.extrude(s, h, z));
    };
    plate(0, D.zLo);
    plate(D.zHi, P.t - D.zHi);
    add(g, P.cap_d - D.gD, W, D.gH, D.gD, -W / 2, D.zLo);
    return g;
  }

  function pieces(P, D) {
    const r = P.peg_d / 2;
    const pegs = D.pegYs.map((y, i) => ({
      part: 3, stage: 0,
      tag: i === 1 ? 'centre peg' : 'outer peg',
      geos: [A.cyl(r, r, D.pegH, D.pegX, y, D.pegZ)],
      at: [0, 0, P.open], explode: [0, 0, 24]
    }));
    return [
      { part: 1, stage: 1, tag: 'panel', geos: panelGeos(P, D), at: [-P.open, 0, 0], explode: [-36, 0, 0] },
      { part: 2, stage: 1, tag: 'cap', geos: capGeos(P, D), at: [0, 0, 0], explode: [22, 0, 0] },
      ...pegs
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Tongue / groove, thickness', P.tongue_t.toFixed(2) + ' / ' + D.gH.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tongue / groove, depth', P.tongue_l.toFixed(2) + ' / ' + D.gD.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Peg in cap hole', 'Ø' + P.peg_d.toFixed(2) + ' in Ø' + D.holeD.toFixed(2), D.holeInset ? 'ok' : 'warn'],
      ['Outer slots (Y × width)', P.slot.toFixed(2) + ' × ' + D.holeD.toFixed(2) + ' mm', P.slot < D.holeD || D.over ? 'warn' : 'ok'],
      ['Shrink play per side', mm(D.play), D.play < 0.5 || D.over ? 'warn' : 'ok'],
      ['Remaining cheeks / cap web', mm(D.zLo) + ' / ' + mm(D.web), D.thin || D.over ? 'warn' : 'ok'],
      ['Glue (centre peg only)', D.glue.toFixed(0) + ' mm² cylinder', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 180;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -P.panel_l - 4, xMax = P.cap_d + 6, zMax = P.t + P.peg_proud + 4;
    const k = Math.min(170 / (xMax - xMin), 110 / (zMax + P.peg_proud + 2));
    const X = x => 12 + (x - xMin) * k, Zt = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const pk = 1.6, px = 210, py = 90;
    const Yp = y => py - y * pk, Xp = x => px + x * pk;
    const rr = (x, y, w, h, tok) =>
      `<rect x="${Xp(x)}" y="${Yp(y + h)}" width="${w * pk}" height="${h * pk}" fill="var(${tok})" opacity=".88" stroke="var(--ink)" stroke-width=".3"/>`;
    svg.innerHTML = `<g>
      ${r(-P.panel_l, 0, P.panel_l, P.t, '--p3')}
      ${r(0, D.tZ, P.tongue_l, P.tongue_t, '--p3')}
      ${r(0, 0, P.cap_d, D.zLo, '--p4')}
      ${r(0, D.zHi, P.cap_d, P.t - D.zHi, '--p4')}
      ${r(D.gD, D.zLo, P.cap_d - D.gD, D.gH, '--p4')}
      ${r(D.pegX - P.peg_d / 2, D.pegZ, P.peg_d, D.pegH, '--p5')}
      ${rr(0, -P.panel_w / 2, P.tongue_l, P.panel_w, '--p3')}
      ${rr(D.pegX - D.holeD / 2, -D.holeR, D.holeD, D.holeD, '--p4')}
      ${rr(D.pegX - D.holeD / 2, -D.yPeg - P.slot / 2, D.holeD, P.slot, '--p4')}
      ${rr(D.pegX - D.holeD / 2, D.yPeg - P.slot / 2, D.holeD, P.slot, '--p4')}
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ AT CENTRE PEG · RIGHT = PLAN OF TONGUE SLOTS</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tongue ${P.tongue_t.toFixed(1)} in ${D.gH.toFixed(1)} · play ${D.play.toFixed(1)}/side · web ${D.web.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / breadboard-end',
    title: 'Breadboard end',
    blurb: 'A panel tongue in a grooved cap. The <b>centre peg is glued</b> (round hole); the two outer pegs sit in <b>elongated slots</b> so the panel can shrink in width without splitting the cap. Not a tension joint across the panel. Explode: panel out, pegs up. Panel red, cap white, pegs green.',
    meta: [['Catalogue', 'A2-24'], ['Coupon', 'panel 50 × 60 × 20 · cap 20'], ['Tongue', '6 × 12'], ['Pegs', 'Ø5 · outer slots 8 long'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> The cap keeps the panel flat (resists cup). The tongue locates. The centre peg pins the middle; the slotted outers let the panel move in Y with moisture. <b>Glue the whole breadboard and it splits the panel</b> — that is the whole lesson. It does not take tension across the width, and it is not a frame rail.',
      '<b>How it goes together.</b> Tongue slides +x into the groove. Pegs then drop −z through the cap and the tongue: centre into a round hole (glue in wood), outers into slots, centred in this coupon. Explode is that sequence reversed. The slots are rectangular here, not stadium — same play.',
      '<b>Pine.</b> Router table for tongue and groove; drill press for the three cap holes and the centre tongue hole; the outer slots are the drill walked in Y. Grain of the panel along X (length); the cap grain along Y so it holds the end grain. Needs a moisture meter (recorded) if you are proving shrink.',
      '<b>PETG.</b> 0.20 mm/face. Print the panel on its face so the tongue is walls, the cap on its face, the pegs on their side so shear at the tongue is across roads — a standing peg shears on a layer. A printed coupon does not shrink; the slots show the allowance, they do not perform it.',
      '<b>Colour.</b> Panel <code>--p3</code> → Overture red PETG. Cap <code>--p4</code> → Overture white. Pegs <code>--p5</code> → Overture green, qty 3, one part. The third spool is the fastener, so the centre (round) versus the outers (slots) reads.',
      '<b>Watch.</b> Cheeks under 3 mm peel. Cap web behind the groove under 3 mm splits. Slot shorter than the peg is incoherent. At <code>clr = 0</code> faces touch. Do not glue the outers.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / breadboard end',
      title: 'Breadboard end',
      blurb: 'A strip of wood — the cap — grooved over the end of a panel, pinned through a tongue. The middle peg is glued so the cap cannot wander; the two outer pegs sit in long holes so the panel can get narrower as it dries without tearing the cap off. Glue the whole joint and the panel splits. Turn it, then explode: pegs up first, then cap and panel apart.',
      meta: [['Joint', 'Breadboard end · tongue into grooved cap, pegged'], ['Takes', 'cupping (keeps the panel flat); locates the end'], ['Does not take', 'tension across the panel; a glued-all-along cap will split it'], ['Coupon', '60 mm panel · Ø5 pegs · 8 mm outer slots']],
      how: [
        '<b>What it is for.</b> A tabletop, a door panel, a lid — any wide board whose end grain you want covered and whose width will change with the weather. The cap is the cover; the slots are the allowance.',
        '<b>Putting it together.</b> Slide the tongue into the groove, then drive the three pegs through the face of the cap. Only the centre peg is glued. Explode on this page is that path run backwards.',
        '<b>Cutting and printing.</b> In pine the outer holes are slots along the width, a little longer than the peg. Printed parts show the fit; they will not shrink, so treat the slots as the picture of the allowance, not a moisture test.',
        '<b>Colour.</b> Panel, cap and pegs each in their own colour. The third colour is the pegs, so you can see which hole is round and which two are slots.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'panel_w', label: 'Panel width', min: 48, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Y, the shrink direction. Outer pegs sit at one-third of this from centre.' },
      { key: 't', label: 'Thickness', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Panel and cap. Groove cheeks are (thickness − tongue − 2·clr) / 2.' },
      { key: 'tongue_t', label: 'Tongue thickness', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Male. Groove is this plus 2·clr. About a third of the stock.' },
      { key: 'tongue_l', label: 'Tongue depth', min: 10, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the tongue enters the cap. Peg sits at half this. Web is cap − depth − clr.' },
      { key: 'peg_d', label: 'Peg diameter', min: 4, max: 7, step: 0.5, unit: ' mm', affects: 'all', note: 'Round peg. Cap holes are this plus 2·clr. Outer slots are this wide plus 2·clr.' },
      { key: 'slot', label: 'Outer slot length', min: 6, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Total Y of each outer hole in the tongue. Play per side is (slot − peg) / 2. Must stay longer than the peg.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Tongue, groove, and the round holes. Slot length is separate (the shrink play). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the panel and pegs on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Panel, cap, pegs',
    parts: [
      { n: 1, name: 'panel', dims: 'tongue · centre hole · two slots', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'cap', dims: 'groove · three round holes', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'pegs', dims: 'centre glued · outers in slots', qty: 3, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [P.tongue_l / 2, 0, P.t / 2], span: P.panel_w + 36, theta: -0.7, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
