// M46 shiplap — INDEX A2-02. Weather lap. No seed.
// 20×40×70 boards, lap 8, rabbet 10. +X weather, Z up the wall, Y along the board.
// A upper: inner rabbet on the bottom edge; outer lip hangs below the seat.
// B lower: outer rabbet on the top edge. A drops −Z onto B. Identical mill, one flipped.
// Load / weather −Z on the +X face. Stopping face: A's outer lip (covers the joint below the seat).
// Seat: A's inner shoulder on B's inner top. No tension across the seam.
// Defaults: step 0.20 (1·clr; weather face flush); seat 0.20; drip 0.20; lip 9.80 in 10.00.
// At clr=0 the step, seat and drip touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { t: 20, w: 40, len: 70, lap: 8, rab: 10, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, lip = P.t - P.rab - c, zA = P.w - P.lap + c, body = P.w - P.lap;
    const over = lip < 0.05 || body < 0.05 || P.lap < 0.05 || P.rab < 0.05 ||
      P.rab + c >= P.t || zA < 0.05;
    return {
      lip, zA, body, total: zA + P.w,
      glue: P.lap * P.len + P.rab * P.len,
      fit: lip <= (P.t - P.rab) - c + 1e-9,
      thin: lip < 3 || body < 3,
      over, assembles: '+z — upper board drops onto the lower; outer lip covers the joint'
    };
  }

  function upper(P, D) {
    const g = [], y = -P.len / 2;
    add(g, D.lip, P.len, P.lap, P.rab + P.clr, y, D.zA);
    add(g, P.t, P.len, D.body, 0, y, D.zA + P.lap);
    return g;
  }
  function lower(P, D) {
    const g = [], y = -P.len / 2;
    add(g, P.t, P.len, D.body, 0, y, 0);
    add(g, P.rab, P.len, P.lap, 0, y, D.body);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'upper board', geos: upper(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, tag: 'lower board', geos: lower(P, D), at: [0, 0, 0], explode: [0, 0, -18] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Step gap (X)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Seat / drip gap (Z)', mm(P.clr) + ' / ' + mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Outer lip / rabbet void', D.lip.toFixed(2) + ' / ' + (P.t - P.rab).toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Overlap / remaining width', P.lap.toFixed(1) + ' / ' + D.body.toFixed(1) + ' mm', D.thin || D.over ? 'warn' : 'ok'],
      ['Glue / bearing area', D.glue.toFixed(0) + ' mm² step + seat', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const k = Math.min(90 / P.t, 130 / Math.max(D.total, 1));
    const X = x => 36 + x * k, Zt = z => 148 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const ax = X(P.t + 4), a0 = Zt(D.zA + P.lap + 12), a1 = Zt(D.body);
    svg.innerHTML = `<g>
      ${r(0, 0, P.t, D.body, '--p4')}
      ${r(0, D.body, P.rab, P.lap, '--p4')}
      ${r(P.rab + P.clr, D.zA, D.lip, P.lap, '--p3')}
      ${r(0, D.zA + P.lap, P.t, D.body, '--p3')}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 8}" y="${(a0 + a1) / 2}" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">weather −Z</text>
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · +X = weather · outer lip covers the joint</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">lip ${D.lip.toFixed(1)} in ${(P.t - P.rab).toFixed(1)} · lap ${P.lap.toFixed(1)} · seat ${P.clr.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / shiplap',
    title: 'Shiplap',
    blurb: 'Two boards, each rabbeted on <b>opposite edges and opposite faces</b>, overlap 8 mm. The upper board’s <b>outer lip hangs below the seat</b> so water running down the weather face never sees the joint. A drops onto B. A red, B white.',
    meta: [['Catalogue', 'A2-02'], ['Coupon', '20 × 40 × 70 mm'], ['Overlap / rabbet', '8 mm · 10 mm'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Locates the two boards in thickness and sheds weather: water runs −Z on the +X face and drips off the upper lip, below the seat. It does not take tension across the seam — a nail or glue is a separate fastener. Invert it (lip on the inside) and it is a leak.',
      '<b>How it goes together.</b> Lower board first. Drop the upper along −Z: the inner shoulder lands on the lower inner top (the seat); the outer lip fills the lower board’s outer rabbet. Explode is that drop reversed. Same mill on both — flip face and end for the mate.',
      '<b>Pine.</b> Table saw or router table, one rabbet setup. Grain along Y. Weather shiplap is usually nailed, not glued, so the boards can move. A glued seam fights that. The lip is short grain if you cut it across a board — run the board long.',
      '<b>PETG.</b> 0.20 mm at the step, seat and drip; weather faces stay flush (1·clr, the outer face is open). Print the upper on its weather face so the lip is on the bed, the lower on its inner face. A lip under 3 mm peels.',
      '<b>Colour.</b> Upper <code>--p3</code> → Overture red PETG. Lower <code>--p4</code> → Overture white. Two colours so the weather overlap is the seam you can read.',
      '<b>Watch.</b> Outer lip on the <i>weather</i> side of the <i>upper</i> board, hanging down. At <code>clr = 0</code> the step, seat and drip touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / shiplap',
      title: 'Shiplap — weather lap',
      blurb: 'Two boards, each stepped on opposite edges and opposite faces, so they overlap. The upper board’s outer lip hangs down over the joint: rain running down the face drips off that lip and never enters the seam. Turn it, then explode — the upper board lifts straight off.',
      meta: [['Joint', 'Shiplap · rabbeted weather lap'], ['Takes', 'alignment in thickness; sheds water running down the face'], ['Does not take', 'tension across the seam; a lip on the inside is a leak'], ['Coupon', '20 × 40 mm · 8 mm overlap · 10 mm rabbet']],
      how: [
        '<b>What it is for.</b> Cladding, lids, boxes — anywhere two boards should sit in one plane and keep weather out of the seam. The overlap is the joint; a nail holds it there.',
        '<b>Putting it together.</b> Lower board first, then drop the upper onto it. The inner halves bear; the outer lip of the upper covers the joint. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> One rabbet, then flip the second board face-for-face. Printed: upper on its outer face so the lip is on the bed. Keep the lip thick enough to survive a layer peel.',
        '<b>Colour.</b> Each board in its own colour so the weather overlap is the seam you can read.',
        '<b>The direction that matters.</b> Water runs down the outer face. The stopping face is the upper board’s outer lip, below the seat. Flip that lip to the inside and the joint collects water.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 't', label: 'Thickness', min: 12, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Out from the wall (+X). Weather face at this value. Lip is thickness − rabbet − clr.' },
      { key: 'w', label: 'Board width', min: 28, max: 56, step: 1, unit: ' mm', affects: 'all', note: 'Up the wall (Z). Remaining width is this minus the overlap.' },
      { key: 'lap', label: 'Overlap', min: 5, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the outer lip hangs below the seat. This is the weather cover.' },
      { key: 'rab', label: 'Rabbet depth', min: 6, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the thickness. Half the stock is typical. Deeper is a thinner outer lip.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'At the step, seat and drip (1·clr; weather faces stay flush). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the upper board on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two boards',
    parts: [
      { n: 1, name: 'upper board', dims: 'weather lip down · inner rabbet', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'lower board', dims: 'outer rabbet on the top edge', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.t / 2, 0, D.total / 2], span: D.total + 36, theta: -0.55, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
