// L2-01 — straight cantilever; TV-remote / smoke-alarm battery door. Control of the shelf.
// Load: door pulls −X; the hook's β-face outside the through-window stops on the sill's outer face.
// Click: L5-14 hook rebound on closure; s=0 marks the expected cue, not a simulated impact.
// The tip is rotated about the root; a real beam curves, and the tip angle here is the chord.
// Defaults L=24 t=2.2 ov=1.2 α=30 β=90 clr=0.20; overlapAt≈0.31, clickAt=0 on return.
// Choice: s=0–0.68 lifts the chord; s=0.68–1 withdraws −X with the hook already clear. Open is view-only.
// Choice: withdrawal mouth stays open; continuous floor clears the door underside by clr.
// Colour regions are two mouldings: door/tab/hook and housing/sill; Explode keeps each intact.
// Mould: Mw, window shutoff, side action N; PL follows profile, off the retention land.
// Review returned in the response to honour the single-file edit restriction.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, open: 0, L: 24, t: 2.2, w: 8, ov: 1.2, alpha: 30, beta: 90, clr: 0.20,
    doorL: 16, doorW: 14, doorH: 5, wall: 3, houseW: 22, travel: 14,
    houseTop: 10, releaseMargin: 1, headroom: 2.5, minOverlap: 0.3 };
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
    const back = br >= 1.56 ? 0 : p.ov / Math.tan(Math.max(0.7, br));
    const lead = Math.max(0.8, p.ov / Math.tan(Math.max(0.25, ar)), back + 0.8);
    const xWall = p.L + c + 1, xHead = xWall + p.wall + c;
    const thetaMax = Math.min(0.22, (p.ov + p.releaseMargin) / Math.max(12, xHead));
    const theta = thetaMax * clamp(p.s / 0.68);
    const pull = p.travel * clamp((p.s - 0.68) / 0.32);
    const tipX = xHead + back, zBot = tipX * Math.sin(theta) - p.ov * Math.cos(theta);
    const remain = -c - zBot, radius = Math.hypot(tipX, p.ov);
    const overlapAt = 0.68 * Math.max(0, Math.atan2(p.ov, tipX) - Math.asin(c / radius)) / thetaMax;
    const clickAt = 0, z0 = -p.doorH - c - p.wall;
    return { c, back, lead, xWall, xHead, thetaMax, theta, pull, remain, overlapAt, clickAt,
      falseClick: clickAt > overlapAt || p.ov - c < p.minOverlap, winY: p.w / 2 + c,
      winH: p.t + (xHead + lead) * Math.sin(thetaMax) + p.headroom,
      rest: p.ov - c, z0, H: p.houseTop - z0 };
  }
  function housing(p, d) {
    const w = p.wall, W = p.houseW, y0 = -W / 2, x0 = -p.doorL - w, xW = d.xWall;
    return pack([
      // Open at -X for withdrawal; floor and front corners remain closed.
      box(xW + w - x0, w, d.H, x0, y0, d.z0),
      box(xW + w - x0, w, d.H, x0, W / 2 - w, d.z0),
      box(xW + w - x0, W, w, x0, y0, d.z0),
      box(w, W / 2 - w - d.winY, d.H, xW, y0 + w, d.z0),
      box(w, W / 2 - w - d.winY, d.H, xW, d.winY, d.z0),
      box(w, 2 * d.winY, d.z0 + d.H - d.winH, xW, -d.winY, d.winH)
    ]);
  }
  function pieces(p, d) {
    const rot = g => g.rotateY(-d.theta);
    const removal = [[-p.doorL - p.wall - d.xHead - d.lead - p.ov - d.c, 0, 0], [0, p.houseW + p.doorW, 0]];
    return [
      { part: 1, tag: 'housing / through-window', geos: housing(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'door and cantilever tab', geos: pack([
        box(p.doorL, p.doorW, p.doorH + p.t, -p.doorL, -p.doorW / 2, -p.doorH),
        rot(box(p.L, p.w, p.t, 0, -p.w / 2, 0))
      ]), at: [-d.pull, p.open, 0], explode: removal, jump: true },
      { part: 3, tag: 'hook head', geos: pack([
        rot(box(d.xHead + d.lead - p.L, p.w, p.t, p.L, -p.w / 2, 0)),
        rot(xz([[d.xHead, 0], [d.xHead + d.back, -p.ov], [d.xHead + d.lead, 0]], p.w, -p.w / 2))
      ]), at: [-d.pull, p.open, 0], explode: removal, jump: true },
      { part: 4, tag: 'keeper sill', geos: pack([
        box(p.wall, 2 * d.winY, -d.c - (d.z0 + p.wall), d.xWall, -d.winY, d.z0 + p.wall)
      ]), at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.4, ox = 92, oz = 148;
    const X = x => ox + x * k, Z = z => oz - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    const rr = (x, z) => {
      const c = Math.cos(d.theta), s = Math.sin(d.theta);
      return [x * c - z * s - d.pull, x * s + z * c];
    };
    svg.setAttribute('viewBox', '0 0 320 200');
    const x0 = -p.doorL - p.wall;
    svg.innerHTML = `<g>
      ${poly([[x0, d.z0], [d.xWall + p.wall, d.z0], [d.xWall + p.wall, d.z0 + p.wall], [x0, d.z0 + p.wall]], '--p3')}
      ${poly([[d.xWall, d.z0 + p.wall], [d.xWall + p.wall, d.z0 + p.wall], [d.xWall + p.wall, -d.c], [d.xWall, -d.c]], '--p6')}
      ${poly([[d.xWall, d.winH], [d.xWall + p.wall, d.winH], [d.xWall + p.wall, d.z0 + d.H], [d.xWall, d.z0 + d.H]], '--p3')}
      ${poly([[-p.doorL - d.pull, -p.doorH], [-d.pull, -p.doorH], [-d.pull, p.t], [-p.doorL - d.pull, p.t]], '--p4')}
      ${poly([rr(0, 0), rr(p.L, 0), rr(p.L, p.t), rr(0, p.t)], '--p4')}
      ${poly([rr(p.L, 0), rr(d.xHead + d.lead, 0), rr(d.xHead + d.lead, p.t), rr(p.L, p.t)], '--p5')}
      ${poly([rr(d.xHead, 0), rr(d.xHead + d.back, -p.ov), rr(d.xHead + d.lead, 0)], '--p5')}
      <path d="M${X(-p.doorL / 2 - d.pull)} ${Z(-p.doorH - 1.2)} h-14 m4,-2.5 l-4,2.5 l4,2.5" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="10" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · load −X onto β / sill</text>
      <text x="10" y="192" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">${d.remain > 0 ? 'HOLDING' : 'RELEASED'} · remain ${d.remain.toFixed(2)} mm</text>
    </g>`;
  }
  Atlas.run({
    eyebrow: 'design-library / latches / cantilever-snap',
    title: 'Straight cantilever',
    blurb: 'The shelf control: a door tab with an integral hook that snaps through a window onto a sill. Stroke lifts the hook, then the door comes out.',
    meta: [['Row', 'L2-01'], ['Exemplar', 'TV-remote battery door'], ['Force', 'unknown'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it holds.</b> Door withdrawal −X. The hook’s back face (β) on the outside of the through-window bears on the sill’s outer face. Unload before you lift.',
      '<b>Stroke.</b> s=0 is engaged. The tab is rotated about its root as a chord (a real beam curves). After the hook clears, the last of the stroke withdraws the door. Open is view-only.',
      '<b>Click.</b> L5-14 hook rebound on closure. The s=0 cue marks expected seating after overlap; this rigid chord model does not simulate impact or sound. Too little seated overlap warns of a false click.',
      '<b>Print.</b> Door on its outside face so the beam is a wall of layers along its length. Watch a peel at the root and elephant foot on the hook land.',
      '<b>Colour.</b> Print housing/sill in Overture red PETG and integral door/tab/hook in Overture white PETG. The hook and sill use separate display colours to identify their faces. Explode jumps the intact door out along −X because the snap must first be released.'
    ],
    public: {
      eyebrow: 'Moraine Works / latches / straight cantilever',
      title: 'Straight cantilever',
      blurb: 'The simplest catch: a tab on a door snaps through a window onto a sill. Drag Stroke to lift the hook, then watch the door come free.',
      meta: [['Mechanism', 'straight cantilever'], ['Exemplar', 'battery-door tab'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A cover that must stay shut and come off by lifting a tab. The hook holds withdrawal; it is not a lock.',
        '<b>How it works.</b> The tab is a beam with a hook at the tip. Lift until the hook clears the sill, then pull the door. The drawing rotates the hook about the root; a real beam curves.',
        '<b>The window.</b> The hook shows through a hole in the housing, so the tool needs no side action. The sill at that hole is the keeper.',
        '<b>Print the coupon on the door’s outer face</b> so the beam’s length lies in the bed plane. A thin root peels; a blunt hook land binds.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Lift the tab, then withdraw the door once the hook is clear.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 26, step: 1, unit: ' mm', note: 'Offsets the intact door along Y for inspection. Changes nothing about the part.', affects: 'all' },
      { key: 'L', label: 'Beam length', min: 16, max: 36, step: 1, unit: ' mm', note: 'Longer beam, smaller chord angle to clear the same overlap.', affects: 'all' },
      { key: 't', label: 'Beam thickness', min: 1.4, max: 3.6, step: 0.2, unit: ' mm', note: 'Prismatic thickness. Strain piles up at the root.', affects: 'all' },
      { key: 'ov', label: 'Hook overlap', min: 0.4, max: 2.4, step: 0.1, unit: ' mm', note: 'Undercut past the sill. Below ~0.3 mm the catch does not hold.', affects: 'all' },
      { key: 'alpha', label: 'Lead-in α', min: 18, max: 50, step: 1, unit: '°', note: 'Insertion ramp, from the insertion axis. Shallower is easier to close.', affects: 'all' },
      { key: 'beta', label: 'Back-face β', min: 55, max: 90, step: 1, unit: '°', note: 'Retention face, from the withdrawal axis. 90° is a square stop; shallower can cam out.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Window, sill gap and head running gap. At 0.05 faces almost touch.', affects: 'all' }
    ],
    derive,
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', d.c > 0.4 ? 'warn' : 'ok'],
      ['Door / floor gap', (-p.doorH - d.z0 - p.wall).toFixed(2) + ' mm', 'ok'],
      ['Overlap remaining', d.remain.toFixed(2) + ' mm', d.remain < p.minOverlap && p.s <= d.overlapAt + 0.02 ? 'warn' : 'ok'],
      ['Click vs overlap', 'click at ' + d.clickAt.toFixed(2) + ' on return; overlap lost at ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Closure cue', d.falseClick ? 'FALSE CLICK — inadequate seated overlap' : p.s <= d.clickAt + 0.01 ? 'CLICK — expected on closure; impact not simulated' : 'quiet on lift', d.falseClick ? 'warn' : 'ok'],
      ['α / β', p.alpha.toFixed(0) + '° / ' + p.beta.toFixed(0) + '°', p.beta < 70 ? 'warn' : 'ok'],
      ['Chord at root', (d.theta * 180 / Math.PI).toFixed(1) + '° · not a curved beam', '']
    ],
    // what this mechanism actually DOES — asserted, not assumed (works.js)
    works: {
      touch: [['hook', 'keeper'], ['door', 'housing']],
      moves: ['door', 'hook'],
      stays: ['housing', 'keeper'],
    },
    parts: [
      { n: 1, name: 'Housing with through-window', tok: '--p3' },
      { n: 2, name: 'Door and cantilever tab', tok: '--p4' },
      { n: 3, name: 'Hook — integral with the tab', tok: '--p5' },
      { n: 4, name: 'Keeper sill', tok: '--p6' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'coupon mm' })),
    pieces, view: { center: [10, 0, 3], span: 78, theta: -0.85, phi: 0.95 },
    elevation, elevationBox: '0 0 320 200'
  });
})();
