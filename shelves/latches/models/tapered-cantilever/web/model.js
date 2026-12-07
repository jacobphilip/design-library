// L2-02 — tapered cantilever; RJ45 8P8C plug clip, the one everybody has broken.
// Load: plug pulls −X; the hook’s β-face outside the through-window stops on the sill’s outer face.
// Click: L5-14 striker hitting the shell — the head underside seats on the sill on RETURN.
// The tip is rotated about the root; a real beam curves, and the tip angle here is the chord.
// Do not knife-edge the tip — it short-shots in a mould and it breaks in a print.
// Defaults L=28 t=3.0 taper=0.55 ov=1.2 α=30 β=90 clr=0.20; overlapAt≈0.31, clickAt=0.
// Choice: s=0–0.68 lifts the chord; s=0.68–1 withdraws −X. Open is view-only.
// Choice: low side rails expose the real 3.00→1.65 mm taper; same catch as cantilever-snap.
// Root rotation is about its upper edge; root and tooth have full material connections at rest.
// Mould: side action N with window shutoff; PL follows the XZ profile edge, off the holding land.
// Integral hook/tab and sill/housing stay together in Explode; the coupon is not a connector replica.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, open: 0, L: 28, t: 3.0, taper: 0.55, w: 8, ov: 1.2, alpha: 30, beta: 90,
    clr: 0.20, doorL: 16, doorW: 14, doorH: 5, wall: 3, houseW: 22, travel: 16,
    z0: -6, H: 16, headGap: 1, releaseMargin: 1, roofGap: 2.5 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }
  const pack = xs => xs.filter(Boolean);
  function xz(pts, w, y0) {
    return A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), ar = p.alpha * Math.PI / 180, br = p.beta * Math.PI / 180;
    const t1 = Math.max(0.05, p.t * p.taper);
    const back = br >= 1.56 ? 0 : Math.max(0, p.ov - c) / Math.tan(Math.max(0.7, br));
    const lead = Math.max(0.8, p.ov / Math.tan(Math.max(0.25, ar)), back + 0.8);
    const xWall = p.L + c + p.headGap, xHead = xWall + p.wall + c;
    const thetaMax = Math.min(0.22, (p.ov + p.releaseMargin) / Math.max(12, xHead));
    const theta = thetaMax * clamp(p.s / 0.68);
    const pull = p.travel * clamp((p.s - 0.68) / 0.32);
    const tipX = xHead + back, tipZ = p.ov + p.t;
    const zBot = p.t + tipX * Math.sin(theta) - tipZ * Math.cos(theta);
    const remain = -c - zBot;
    const overlapAt = 0.68 * (Math.atan2(tipZ, tipX) - Math.asin((p.t + c) / Math.hypot(tipX, tipZ))) / thetaMax;
    const clickAt = 0;
    const knife = p.taper < 0.4;
    return { c, t1, back, lead, xWall, xHead, thetaMax, theta, pull, remain, overlapAt, clickAt,
      falseClick: clickAt > overlapAt || p.ov - c < 0.3, winY: p.w / 2 + c,
      winH: p.t + xHead * Math.sin(thetaMax) + p.roofGap, rest: p.ov - c, z0: p.z0, H: p.H, knife };
  }
  function housing(p, d) {
    const w = p.wall, W = p.houseW, y0 = -W / 2, x0 = -p.doorL - w, xW = d.xWall;
    return pack([
      // Rails below the beam expose its tapered side face; withdrawal end remains open.
      box(xW - x0, w, -d.c - d.z0, x0, y0, d.z0),
      box(xW - x0, w, -d.c - d.z0, x0, W / 2 - w, d.z0),
      box(xW, W, w, 0, y0, d.z0),
      box(w, W / 2 - d.winY, d.H, xW, y0, d.z0),
      box(w, W / 2 - d.winY, d.H, xW, d.winY, d.z0),
      box(w, 2 * d.winY, d.z0 + d.H - d.winH, xW, -d.winY, d.winH)
    ]);
  }
  const headProfile = (p, d) => [[p.L, -d.c], [d.xHead, -d.c],
    [d.xHead + d.back, -p.ov], [d.xHead + d.lead, 0], [d.xHead + d.lead, d.t1], [p.L, d.t1]];
  function pieces(p, d) {
    const rot = g => g.translate(0, 0, -p.t).rotateY(-d.theta).translate(0, 0, p.t);
    const withdrawal = [[-(d.xHead + d.lead + p.doorL + p.wall + p.travel - d.pull), 0, 0], [0, p.houseW + p.doorW, 0]];
    return [
      { part: 1, tag: 'housing / through-window', geos: housing(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'plug body and tapered tab', geos: pack([
        box(p.doorL, p.doorW, p.doorH + p.t, -p.doorL, -p.doorW / 2, -p.doorH),
        rot(xz([[0, 0], [p.L, 0], [p.L, d.t1], [0, p.t]], p.w, -p.w / 2))
      ]), at: [-d.pull, p.open, 0], explode: withdrawal, jump: true },
      { part: 3, tag: 'hook head', geos: pack([
        rot(xz(headProfile(p, d), p.w, -p.w / 2))
      ]), at: [-d.pull, p.open, 0], explode: withdrawal, jump: true },
      { part: 4, tag: 'keeper sill', geos: pack([
        box(p.wall, 2 * d.winY, -d.c - (d.z0 + p.wall), d.xWall, -d.winY, d.z0 + p.wall)
      ]), at: [0, -p.open, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3, ox = 112, oz = 148;
    const X = x => ox + x * k, Z = z => oz - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    const rr = (x, z) => {
      const c = Math.cos(d.theta), s = Math.sin(d.theta);
      return [x * c - (z - p.t) * s - d.pull, p.t + x * s + (z - p.t) * c];
    };
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `<g>
      ${poly([[0, d.z0], [d.xWall, d.z0], [d.xWall, d.z0 + p.wall], [0, d.z0 + p.wall]], '--p3')}
      ${poly([[d.xWall, d.z0 + p.wall], [d.xWall + p.wall, d.z0 + p.wall], [d.xWall + p.wall, -d.c], [d.xWall, -d.c]], '--p6')}
      ${poly([[d.xWall, d.winH], [d.xWall + p.wall, d.winH], [d.xWall + p.wall, d.z0 + d.H], [d.xWall, d.z0 + d.H]], '--p3')}
      ${poly([[-p.doorL - d.pull, -p.doorH], [-d.pull, -p.doorH], [-d.pull, p.t], [-p.doorL - d.pull, p.t]], '--p4')}
      ${poly([rr(0, 0), rr(p.L, 0), rr(p.L, d.t1), rr(0, p.t)], '--p4')}
      ${poly(headProfile(p, d).map(([x, z]) => rr(x, z)), '--p5')}
      ${[0, p.L].map((x, i) => {
        const h = i ? d.t1 : p.t, a = rr(x, 0), b = rr(x, h);
        return `<path d="M${X(a[0])},${Z(a[1])} L${X(b[0])},${Z(b[1])} L${X(b[0])},90" fill="none" stroke="var(--ink)" stroke-width=".6"/>
          <text x="${X(b[0])}" y="85" text-anchor="middle" font-size="9" fill="var(--ink)">${i ? 'tip' : 'root'} ${h.toFixed(2)} mm</text>`;
      }).join('')}
      <path d="M${X(-p.doorL / 2 - d.pull)} ${Z(-p.doorH - 1.2)} h-14 m4,-2.5 l-4,2.5 l4,2.5" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="10" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · taper ${p.taper.toFixed(2)} · load −X</text>
      <text x="10" y="192" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">${d.knife ? 'KNIFE-EDGE TIP' : d.remain > 0 ? 'HOLDING' : 'RELEASED'} · remain ${d.remain.toFixed(2)} mm</text>
    </g>`;
  }
  Atlas.run({
    eyebrow: 'design-library / latches / tapered-cantilever',
    title: 'Tapered cantilever',
    blurb: 'The RJ45 clip: a beam that is thick at the root and thinner at the hook, so strain spreads down the arm instead of piling up at the root.',
    meta: [['Row', 'L2-02'], ['Exemplar', 'RJ45 8P8C plug clip'], ['Force', 'unknown'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it holds.</b> Plug withdrawal −X. Same catch as the straight cantilever; the taper is the point. Press the back face clear, then pull.',
      '<b>Stroke.</b> s=0 is engaged, with the head underside seated on the sill. The tab rotates about its root as a chord (a real beam curves). The last of the stroke withdraws the plug. CLICK marks the return seat; sound and preload are not simulated.',
      '<b>The taper.</b> Tip thickness is a fraction of the root. Linear taper is not constant-stress (that would be √). Do not knife-edge the tip — it short-shots in a mould and it breaks in a print.',
      '<b>Print.</b> Body on its broad side so the arm’s length lies in the bed plane. A thin tip is a first-layer knife and a fatigue nick.',
      '<b>Colour.</b> Housing --p3 Overture red PETG; plug/tab --p4 Overture white PETG; hook --p5 Overture green PETG; keeper --p6 Anycubic grey PETG. Hook/tab and sill/housing are integral regions, printed together; colours explain their roles.'
    ],
    public: {
      eyebrow: 'Moraine Works / latches / tapered cantilever',
      title: 'Tapered cantilever',
      blurb: 'The clip on a network plug. Thick at the root, thinner at the hook, so the arm bends along its length instead of snapping at one corner.',
      meta: [['Mechanism', 'tapered cantilever'], ['Exemplar', 'RJ45 8P8C clip'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A long tab that must flex repeatedly. Its thicker root and thinner tip distribute bending differently from a straight beam; life needs testing.',
        '<b>How it works.</b> Press the tab until the hook clears the sill, then pull the plug. The drawing rotates the hook about the root; a real beam curves.',
        '<b>Do not knife-edge the tip.</b> A tip that runs to a sharp edge short-shots in a mould and snaps in a print. Truncate it.',
        '<b>Print the coupon on the broad face</b> so the arm’s length lies in the bed plane. Inspect the tip: if it looks like a blade, thicken it.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Press the tab clear, then withdraw the plug.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 26, step: 1, unit: ' mm', note: 'Separates plug and keeper along Y. Changes nothing about the part.', affects: 'all' },
      { key: 'L', label: 'Beam length', min: 18, max: 40, step: 1, unit: ' mm', note: 'Longer arm, more spread, smaller chord to clear.', affects: 'all' },
      { key: 't', label: 'Root thickness', min: 1.8, max: 4.5, step: 0.1, unit: ' mm', note: 'Thickness at the clamp. Tip follows the taper fraction.', affects: 'all' },
      { key: 'taper', label: 'Taper (tip / root)', min: 0.2, max: 1, step: 0.05, note: '1 is prismatic. Below ~0.4 the tip is a knife-edge.', affects: 'all' },
      { key: 'ov', label: 'Hook overlap', min: 0.4, max: 2.4, step: 0.1, unit: ' mm', note: 'Undercut past the sill. Below ~0.3 mm the catch does not hold.', affects: 'all' },
      { key: 'alpha', label: 'Lead-in α', min: 18, max: 50, step: 1, unit: '°', note: 'Insertion ramp, from the insertion axis.', affects: 'all' },
      { key: 'beta', label: 'Back-face β', min: 55, max: 90, step: 1, unit: '°', note: 'Retention face. 90° is a square stop; shallower can cam out.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Window, sill gap and head running gap.', affects: 'all' }
    ],
    derive,
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', d.c > 0.4 ? 'warn' : 'ok'],
      ['Overlap remaining', d.remain.toFixed(2) + ' mm', d.remain < 0.3 && p.s <= d.overlapAt + 0.02 ? 'warn' : 'ok'],
      ['Taper', d.knife ? 'knife-edge — short-shots in a mould, breaks in a print' : p.taper >= 0.9 ? 'near prismatic — strain still piles up at the root' : 'spreading strain down the arm (linear, not √ constant-stress)', d.knife ? 'warn' : 'ok'],
      ['Tip / root', d.t1.toFixed(2) + ' / ' + p.t.toFixed(2) + ' mm', d.t1 < 0.8 ? 'warn' : 'ok'],
      ['Click vs overlap', 'click at ' + d.clickAt.toFixed(2) + ' on return; overlap lost at ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Seat impact', d.falseClick ? 'FALSE CLICK — insufficient overlap at seat' : p.s <= d.clickAt + 0.01 ? 'CLICK position — return seat (sound unmodelled)' : 'quiet on press', d.falseClick ? 'warn' : 'ok']
    ],
    works: { touch: [['hook head', 'keeper sill'], ['plug body', 'housing']], moves: ['plug body', 'hook head'], stays: ['housing', 'keeper sill'] },
    parts: [
      { n: 1, name: 'Housing with through-window', tok: '--p3' },
      { n: 2, name: 'Plug body and tapered tab', tok: '--p4' },
      { n: 3, name: 'Hook — integral with the tab', tok: '--p5' },
      { n: 4, name: 'Keeper sill', tok: '--p6' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'coupon mm' })),
    pieces, view: { center: [12, 0, 3], span: 84, theta: -1.35, phi: 1.25 },
    elevation, elevationBox: '0 0 320 200'
  });
})();
