// L3-07 — cabinet / server-rack quarter-turn cam latch; L3-18 plain tongue, no detent.
// Choice: separate keyed cam and retaining screw; threads suppressed, not a force model.
// Door load +Z: boss pushes head, shaft pulls screw, screw lifts cam TOP into frame BACK.
// Stroke rotates the rigid spindle and cam 90°; no flexure or axial release motion.
// Defaults: bore/key clearance .20 per face, axial play .20, trapped frame 4.5 mm.
// clickAt null; overlapAt ≈ .733 includes the tongue's width; released grip is zero.
// Head slot is parallel-sided; cam has a square through-hole, spindle a blind screw bore.
// Explode: unscrew retainer, slide cam down, withdraw spindle up; frame slides outward.
// Mould: side action N for separate parts with axial cores; PL around head underside
// and cam perimeter, keeping bearing/load lands wholly in one half (L7-02/03).
// Optional Open removed: lifting an engaged cam through its keeper is not a release.
// View: underside isometric exposes the cam sweep and keeper overlap beneath the panel.
(function () {
  const A = Atlas, PUB = A.public, TAU = Math.PI * 2;
  const P = { s: 0, clr: .20, shaftR: 3.5, headR: 9, headH: 5.5, slotW: 1.8, slotD: 2.6,
    tPanel: 4, bossH: 2.2, bossR: 7, cam: 18, tongueW: 8, tongueT: 2.6, hubR: 5.2,
    offset: 4.5, frameT: 4.5, frameY: 11, frameW: 8, frameL: 60, ret: 3.2, returnH: 10,
    pw: 48, pd: 36, keyW: 4.4, screwR: 1.2, screwDepth: 3, screwHeadR: 4.8,
    screwHeadH: 2, explodeCam: 18, explodeScrew: 30, explodeHead: 30, explodeFrame: 25 };
  const rect = (w, h, x = -w / 2, y = -h / 2) => A.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
  const arc = (r, a, b, n = 64) => Array.from({ length: n + 1 }, (_, i) => {
    const t = a + (b - a) * i / n; return [r * Math.cos(t), r * Math.sin(t)];
  });
  const disc = r => A.poly(arc(r, 0, TAU));
  function round(r, h, z, bore = 0) {
    const shape = disc(r); if (bore) shape.holes.push(A.circ(bore));
    return A.extrude(shape, h, z);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), th = p.s * Math.PI / 2, half = p.tongueW / 2;
    const reach = Math.max(p.hubR, p.cam * Math.cos(th) + half * Math.sin(th));
    const remain = reach - p.frameY, radius = Math.hypot(p.cam, half);
    const overlapAt = radius <= p.frameY ? null :
      (Math.atan2(half, p.cam) + Math.acos(p.frameY / radius)) / (Math.PI / 2);
    const throat = p.offset + c, behind = throat - p.frameT;
    const grip = remain > 1e-9 && behind >= -1e-9 ? p.frameT : 0;
    return { c, th, remain, overlapAt, clickAt: null, falseClick: false, throat, behind, grip,
      zHead: p.tPanel + p.bossH, zTongue: -throat - p.tongueT, hole: p.shaftR + c,
      tight: behind < 0, loose: behind > c + 1e-9, radial: p.cam - p.frameY,
      returnY: Math.max(p.frameY + p.frameW, p.pd / 2 + c) };
  }
  function panel(p, d) {
    const shape = rect(p.pw, p.pd); shape.holes.push(A.circ(d.hole));
    return [A.extrude(shape, p.tPanel), round(p.bossR, p.bossH, p.tPanel, d.hole)];
  }
  function head(p, d) {
    const a = Math.asin(p.slotW / (2 * p.headR)), z = d.zHead, h = p.headH - p.slotD;
    return [round(p.headR, h, z),
      A.extrude(A.poly(arc(p.headR, a, Math.PI - a)), p.slotD, z + h),
      A.extrude(A.poly(arc(p.headR, Math.PI + a, TAU - a)), p.slotD, z + h)];
  }
  function camShape(p, d) {
    const w = p.tongueW / 2, a = Math.acos(w / p.hubR);
    const shape = A.poly([[-w,p.cam], [w,p.cam], ...arc(p.hubR, a, -Math.PI - a)]);
    shape.holes.push(rect(p.keyW + 2 * d.c, p.keyW + 2 * d.c));
    return shape;
  }
  function pieces(p, d) {
    const spin = g => g.rotateZ(-d.th), bore = p.screwR + d.c;
    const key = rect(p.keyW, p.keyW); key.holes.push(A.circ(bore));
    const boreTop = d.zTongue + p.screwDepth;
    const actuator = head(p, d).concat([
      A.extrude(key, p.tongueT, d.zTongue),
      round(p.shaftR, p.screwDepth - p.tongueT, -d.throat, bore),
      round(p.shaftR, d.zHead - boreTop, boreTop)
    ]).map(spin);
    const frame = [
      A.cube(p.frameL, d.returnY - p.frameY, p.frameT, -p.frameL / 2, p.frameY, -p.frameT),
      A.cube(p.frameL, p.ret, p.frameT + p.returnH, -p.frameL / 2, d.returnY, -p.frameT)
    ];
    const screw = [A.extrude(A.poly(arc(p.screwHeadR, 0, TAU, 6)), p.screwHeadH, d.zTongue - p.screwHeadH),
      round(p.screwR, p.screwDepth, d.zTongue)].map(spin);
    return [
      { part: 1, tag: 'door panel / bore', geos: panel(p,d), at: [0,0,0], explode: [0,0,0] },
      { part: 2, tag: 'slotted head / keyed spindle', geos: actuator, at: [0,0,0], stage: 2, explode: [0,0,p.explodeHead] },
      { part: 3, tag: 'cam / square socket', geos: [A.extrude(camShape(p,d), p.tongueT, d.zTongue).rotateZ(-d.th)],
        at: [0,0,0], stage: 1, explode: [0,0,-p.explodeCam] },
      { part: 4, tag: 'frame keeper', geos: frame, at: [0,0,0], stage: 2, explode: [0,p.explodeFrame,0] },
      { part: 5, tag: 'retaining screw / threads suppressed', geos: screw, at: [0,0,0], jump: true, explode: [0,0,-p.explodeScrew] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.4, X = x => 88 + x * k, Y = y => 105 - y * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x,y]) => X(x)+','+Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const turn = ([x,y]) => [x*Math.cos(d.th)+y*Math.sin(d.th), y*Math.cos(d.th)-x*Math.sin(d.th)];
    const w = p.tongueW / 2, a = Math.acos(w / p.hubR);
    const cam = [[-w,p.cam],[w,p.cam],...arc(p.hubR,a,-Math.PI-a)].map(turn);
    const section = (y,z,w,h,tok) => `<rect x="${200+y*2.5}" y="${115-(z+h)*2.5}" width="${w*2.5}" height="${h*2.5}" fill="var(${tok})"/>`;
    svg.setAttribute('viewBox', '0 0 340 220');
    svg.innerHTML = `<g>
      ${poly([[-p.pw/2,-p.pd/2],[p.pw/2,-p.pd/2],[p.pw/2,p.pd/2],[-p.pw/2,p.pd/2]],'--p3')}
      <circle cx="88" cy="105" r="${d.hole*k}" fill="var(--stage)"/>
      ${poly([[-p.frameL/2,p.frameY],[p.frameL/2,p.frameY],[p.frameL/2,d.returnY+p.ret],[-p.frameL/2,d.returnY+p.ret]],'--p6')}
      ${poly(cam,'--p5')}
      <circle cx="88" cy="105" r="${p.headR*k}" fill="none" stroke="var(--p4)" stroke-width="2"/>
      ${section(p.frameY,-p.frameT,d.returnY-p.frameY,p.frameT,'--p6')}
      ${section(-p.pd/2,0,p.pd,p.tPanel,'--p3')}
      ${section(-p.bossR,p.tPanel,p.bossR*2,p.bossH,'--p3')}
      ${section(-p.headR,d.zHead,p.headR*2,p.headH,'--p4')}
      ${section(-p.shaftR,-d.throat,p.shaftR*2,d.zHead+d.throat,'--p4')}
      ${section(-p.hubR,d.zTongue,p.hubR+Math.max(p.hubR,d.remain+p.frameY),p.tongueT,'--p5')}
      ${section(-p.screwHeadR,d.zTongue-p.screwHeadH,p.screwHeadR*2,p.screwHeadH,'--p7')}
      <path d="M310 120 v-28 m-3,5 l3,-5 l3,5" fill="none" stroke="var(--ink)"/>
      <text x="12" y="16" font-size="9" fill="var(--muted)">BACK PLAN · SECTION / projected cam · load +Z</text>
      <text x="12" y="190" font-size="9" fill="var(--ink)">GRIP ${d.grip.toFixed(2)} mm · ${d.tight ? 'FRAME INTERFERENCE' : d.grip > 0 ? 'HOLDING' : 'NO CAPTURE'}</text>
      <text x="12" y="207" font-size="9" fill="var(--ink)">Axial gap ${d.behind.toFixed(2)} mm · tongue overlap ${d.remain.toFixed(2)} mm</text>
    </g>`;
  }
  Atlas.run({
    title: 'Quarter-turn cam latch', eyebrow: 'design-library / latches / quarter-turn-cam-latch',
    blurb: 'A slotted head turns a keyed cam behind the frame. A quarter turn releases the door; GRIP reports the frame thickness actually captured.',
    meta: [['Row','L3-07 / L3-18'],['Exemplar','cabinet / server-rack'],['Force','unknown'],['Fit','0.20 mm/face']],
    how: [
      '<b>Load.</b> Door opening is +Z. The panel boss pushes the head; the shaft and retaining screw pull the tongue top against the frame back after the axial play is taken up.',
      '<b>Assembly.</b> Insert the spindle through the panel, fit the cam over its square end, then secure the retaining screw. Explode reverses that order; screw threads are suppressed.',
      '<b>Stroke and grip.</b> A rigid 90° turn clears the frame. GRIP is captured frame thickness, zero after release or with an impossible fit. Axial gap reports play or negative interference separately.',
      '<b>Click.</b> None by design (L3-18). Tongue width counts in the overlap threshold. There is no spring, detent or modelled force.',
      '<b>Print and colour.</b> Panel --p3 Overture red PETG; spindle --p4 Overture white PETG; cam --p5 Overture green PETG; frame --p6 Anycubic grey PETG; screw --p7 Overture black PETG for display. Panel and cam lie flat; spindle crown up with supported head overhang. Watch shaft layer adhesion and elephant foot in the square socket; use a bought screw for a working coupon.'
    ],
    public: {
      title: 'Quarter-turn cam latch', eyebrow: 'Moraine Works / latches / quarter-turn cam',
      blurb: 'A screwdriver slot, a keyed shaft through the door, and a cam tongue that turns behind the frame.',
      meta: [['Mechanism','cam tongue, 90°'],['Exemplar','cabinet quarter-turn'],['Force','unmeasured']],
      how: [
        '<b>Holding.</b> The cam top stops against the back of the frame. The head, shaft and retaining screw complete the load path to the door.',
        '<b>Assembly.</b> The spindle enters from the front, the keyed cam from the back, then the screw secures it. Explode shows removal in that order reversed; screw threads are omitted.',
        '<b>Stroke.</b> Turn 90° to clear the frame. GRIP reports captured frame thickness; zero means no capture. A negative axial gap means interference, while a positive gap is play.',
        '<b>No click.</b> This plain cam has no detent. Print the panel and cam flat, support the spindle head overhang, and check the square socket for first-layer swelling. A working coupon needs a bought retaining screw.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key:'s', label:'Stroke', min:0, max:1, step:.01, note:'Rotates the head and keyed cam 90°, from held to clear.', affects:'all' },
      { key:'cam', label:'Tongue length', min:8, max:26, step:.5, unit:' mm', note:'Short tongues cannot reach behind the frame.', affects:'all' },
      { key:'frameT', label:'Frame thickness', min:1, max:10, step:.5, unit:' mm', note:'Thickness actually captured; exceeding the throat causes interference.', affects:'all' },
      { key:'clr', label:'Clearance per face', min:.05, max:.5, step:.05, unit:' mm', note:'Bore, square socket and nominal axial play; round fit floor .05 mm.', affects:'all' }
    ],
    derive, pieces, elevation, elevationBox:'0 0 340 220',
    readouts: (p,d) => [
      ['GRIP', d.grip.toFixed(2)+' mm of frame trapped', d.grip <= 0 || d.tight ? 'warn':'ok'],
      ['Throat / axial gap', d.throat.toFixed(2)+' / '+d.behind.toFixed(2)+' mm'+(d.tight?' — INTERFERENCE':d.loose?' — loose fit':''), d.tight || d.loose?'warn':'ok'],
      ['Tongue overlap', d.remain.toFixed(2)+' mm · '+(d.remain>1e-9?'behind frame':'clear'), d.radial<=0?'warn':'ok'],
      ['Click vs overlap', 'no click — by design; '+(d.overlapAt === null?'no overlap at any stroke':'overlap lost at '+d.overlapAt.toFixed(3)), d.overlapAt===null?'warn':'ok'],
      ['Fit per face', d.c.toFixed(2)+' mm','ok']
    ],
    works: { touch: [['cam', 'frame keeper']], moves: ['cam'], stays: ['door panel', 'frame keeper'] },
    parts: [
      { n:1, name:'Door panel / housing', tok:'--p3', opacity:.7 },
      { n:2, name:'Slotted head and keyed spindle', tok:'--p4' },
      { n:3, name:'Cam tongue / square socket', tok:'--p5' },
      { n:4, name:'Frame keeper', tok:'--p6' },
      { n:5, name:'Retaining screw / threads suppressed', tok:'--p7' }
    ].map(x => ({ qty:1, status:'design', dims:'coupon mm', ...x })),
    view: { center:[0,4,2], span:85, theta:-Math.PI / 4, phi:Math.acos(-1 / Math.sqrt(3)) }
  });
})();
