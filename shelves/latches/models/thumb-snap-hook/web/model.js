// L4-20 — thumb snap-hook; swivel lanyard exemplar, printed coupon, no life-safety rating.
// Choice: rounded hook profile in X–Z, viewed normal from −Y; open-front gate guide.
// Separate outside thumb pad rotates a connected radial slot; its pin lifts the gate.
// Load: ring escape +X is stopped by the gate foot on the nose; spine carries tension.
// Click: gate meets nose at s=0. Default overlapAt ≈ .70, when the mouth admits the D-ring.
// Real lever pivot, no flexure stand-in; bought torsion coil stays rigid, moving leg follows lever.
// M0 planar halves, parting through the profile; channel and pin holes open to tooling, side action N.
// clr .20 per face; gate foot touches its nose. Force unknown. D-ring rests in the bight.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: .2, t: 8, ro: 20, ri: 14, bendY: -8, noseY: -4,
    shoulderY: 17, shoulderTop: 29, neckY: 35, backT: 2, guideWall: 3,
    gateX: 14, gateW: 4, gateL: 32, gateT: 4, px: -15, py: 22,
    pinR: 1.6, pivotR: 1.6, hubR: 4, thMax: 35, slotThrow: 40,
    padL: 14, padW: 10, padT: 3.2, rail: 2.4, slot0: 5,
    ringWall: 3, ringT: 3.2, springR: 3.4, springInner: 2, springT: 2,
    leg: 10, wire: 2, stopW: 2, eyeR: 8, eyeWall: 3, eyeX: -4, eyeY: 43,
    eyeT: 3.2, rivetY: 30, rivetR: 1.8, lugW: 6, sides: 48 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const arc = (p, r, x, y, a, b) => Array.from({ length: p.sides + 1 }, (_, i) => {
    const t = a + (b - a) * i / p.sides; return [x + r * Math.cos(t), y + r * Math.sin(t)];
  });
  const rect = (x, y, w, h) => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const solid = (q, t, z = 0) => A.extrude(A.poly(q), t, z);
  function bodyPoly(p, d) {
    return [[p.ro,p.noseY], ...arc(p,p.ro,0,p.bendY,0,-PI),
      [-p.ro,p.py],[-p.ro+p.guideWall,p.shoulderTop],[-p.ri,p.neckY],
      [p.eyeX+p.lugW,p.neckY],[p.gateX-d.c,p.shoulderTop],
      [p.gateX-d.c,p.shoulderY],[-p.ri,p.shoulderY],
      ...arc(p,p.ri,0,p.bendY,PI,2*PI),[p.ri,p.noseY]];
  }
  function derive(p) {
    const c = Math.max(.05,p.clr), th = p.thMax*rad*clamp(p.s), pinX = p.gateX+p.gateW/2;
    const L = pinX-p.px, slide = L*Math.tan(th), ringR = p.ri-c, need = ringR+2*c;
    const maxSlide = Math.min(L*Math.tan(p.thMax*rad),p.shoulderY-p.noseY);
    const stuck = maxSlide < need, overlapAt = stuck ? 1 : Math.atan(need/L)/(p.thMax*rad);
    const leverZ = p.t+c, springZ = leverZ+p.padT, slotHalf = p.pinR+c;
    return { c, th, pinX, L, slide, pinY: p.py+slide, ringR, need, maxSlide, stuck,
      overlapAt, clickAt: 0, falseClick: p.gateX<p.ri || p.gateX+p.gateW>p.ro,
      mouth: Math.min(slide,p.shoulderY-p.noseY), gateZ: p.backT+c, leverZ, springZ,
      slotHalf, armHalf: slotHalf+p.rail,
      slotEnd: L/Math.cos(p.slotThrow*rad)+p.pinR+c };
  }
  function leverPoly(p,d) {
    const h=d.armHalf, e=d.slotEnd+p.rail;
    return [[-p.padL,-p.padW/2+p.rail],[-p.padL+p.rail,-p.padW/2],
      [-p.hubR,-p.padW/2],[0,-h],[e-p.rail,-h],[e,-h+p.rail],
      [e,h-p.rail],[e-p.rail,h],[0,h],[-p.hubR,p.padW/2],
      [-p.padL+p.rail,p.padW/2],[-p.padL,p.padW/2-p.rail]];
  }
  function ringPolys(p,d) {
    const ri=d.ringR-p.ringWall, a=Math.asin(p.ringWall/ri);
    return [arc(p,d.ringR,0,p.bendY,0,-PI),arc(p,ri,0,p.bendY,-PI+a,-a)];
  }
  function pieces(p, d) {
    const hole=(q,r,x,y) => { const sh=A.poly(q); sh.holes.push(A.poly(arc(p,r,x,y,0,2*PI))); return sh; };
    const round=(r,t,x,y,z) => solid(arc(p,r,x,y,0,2*PI),t,z);
    const R=g=>g.rotateZ(d.th).translate(p.px,p.py,0);
    const body=[A.extrude(hole(bodyPoly(p,d),p.rivetR+d.c,p.eyeX,p.rivetY),p.t),
      A.cube(p.gateW+2*d.c+p.guideWall,p.shoulderTop-p.shoulderY,p.backT,p.gateX-d.c,p.shoulderY,0),
      A.cube(p.guideWall,p.shoulderTop-p.shoulderY,p.t,p.gateX+p.gateW+d.c,p.shoulderY,0),
      round(p.pivotR,d.springZ+p.springT,p.px,p.py,0),
      A.cube(p.stopW,p.rail,d.springZ+p.springT-p.t,p.px+p.wire/2,p.py+p.leg-p.rail,p.t)];
    const ls=hole(leverPoly(p,d),p.pivotR+d.c,0,0);
    ls.holes.push(A.poly(rect(p.slot0,-d.slotHalf,d.slotEnd-p.slot0,2*d.slotHalf)));
    const lever=[R(A.extrude(ls,p.padT,d.leverZ)),
      R(A.cube(p.rail,p.stopW,p.springT,-p.leg,-p.wire/2-p.stopW,d.springZ))];
    const gate=[A.cube(p.gateW,p.gateL,p.gateT,p.gateX,p.noseY+d.slide,d.gateZ),
      round(p.pinR,d.leverZ+p.padT-d.gateZ,d.pinX,d.pinY,d.gateZ)];
    const [outer,inner]=ringPolys(p,d), rs=A.poly(outer); rs.holes.push(A.poly(inner));
    const ring=[A.extrude(rs,p.ringT,d.gateZ)];
    const coil=hole(arc(p,p.springR,0,0,0,2*PI),p.springInner,0,0);
    const spring=[A.extrude(coil,p.springT,d.springZ).translate(p.px,p.py,0),
      A.cube(p.wire,p.leg-p.springInner,p.springT,p.px-p.wire/2,p.py+p.springInner,d.springZ),
      R(A.cube(p.leg-p.springInner,p.wire,p.springT,-p.leg,-p.wire/2,d.springZ))];
    const eye=hole(arc(p,p.eyeR,p.eyeX,p.eyeY,0,2*PI),p.eyeR-p.eyeWall,p.eyeX,p.eyeY);
    const swivel=[A.extrude(eye,p.eyeT,-p.eyeT-d.c),
      A.cube(p.lugW,p.eyeY-p.eyeR+p.eyeWall-p.rivetY,p.eyeT,p.eyeX-p.lugW/2,p.rivetY,-p.eyeT-d.c),
      round(p.rivetR,p.t+p.eyeT+d.c,p.eyeX,p.rivetY,-p.eyeT-d.c)];
    // Profile coordinates are XY while constructing; turn every solid upright together.
    const piece=(part,tag,geos,explode,extra={})=>({part,tag,geos:geos.map(g=>g.rotateX(PI/2)),at:[0,0,0],explode,...extra});
    return [piece(1,'hook body / curved bight and nose',body,[0,0,0]),
      piece(2,'thumb lever with connected slotted arm',lever,[0,-22,0]),
      piece(3,'sliding gate and drive pin',gate,[0,-14,0],{stage:1}),
      piece(4,'captured D-ring keeper',ring,[42,0,0],{stage:1,jump:true}),
      piece(5,'return torsion spring',spring,[0,-32,0]),
      piece(6,'swivel eye and rivet',swivel,[0,18,0])];
  }
  function elevation(svg,p,d) {
    const k=3.1, X=x=>145+x*k, Y=y=>190-y*k;
    const path=q=>'M'+q.map(([x,y])=>`${X(x)},${Y(y)}`).join(' L')+' Z';
    const draw=(qs,tok)=>`<path d="${qs.map(path).join(' ')}" fill="var(${tok})" fill-rule="evenodd" stroke="var(--ink)" stroke-width=".45"/>`;
    const R=q=>q.map(([x,y])=>[p.px+x*Math.cos(d.th)-y*Math.sin(d.th),p.py+x*Math.sin(d.th)+y*Math.cos(d.th)]);
    const state=d.falseClick?'FALSE CLICK':p.s===0?'CLICK / HELD':d.mouth<d.need?'opening / ring retained':'RELEASED / ring can leave';
    svg.innerHTML=draw([arc(p,p.eyeR,p.eyeX,p.eyeY,0,2*PI),arc(p,p.eyeR-p.eyeWall,p.eyeX,p.eyeY,0,2*PI)],'--p7')+
      draw([bodyPoly(p,d)],'--p3')+
      draw([rect(p.gateX+p.gateW+d.c,p.shoulderY,p.guideWall,p.shoulderTop-p.shoulderY)],'--p3')+
      draw(ringPolys(p,d),'--p6')+
      draw([rect(p.gateX,p.noseY+d.slide,p.gateW,p.gateL)],'--p5')+
      draw([R(leverPoly(p,d)),R(rect(p.slot0,-d.slotHalf,d.slotEnd-p.slot0,2*d.slotHalf))],'--p4')+
      draw([arc(p,p.pinR,d.pinX,d.pinY,0,2*PI)],'--p5')+
      draw([arc(p,p.springR,p.px,p.py,0,2*PI),arc(p,p.springInner,p.px,p.py,0,2*PI)],'--p1')+
      `<path d="M${X(0)},${Y(p.bendY-d.ringR/2)} h${k*p.ri} l-7,-4 m7,4 l-7,4" fill="none" stroke="var(--ink)"/>
      <text x="6" y="14" font-size="10" fill="var(--ink)">PROFILE · +X ring escape stopped by gate on nose</text>
      <text x="6" y="290" font-size="9" fill="var(--ink)">${state} · mouth ${d.mouth.toFixed(1)} / ring ${d.need.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Thumb snap-hook', eyebrow: 'design-library / latches / thumb-snap-hook',
    blurb: 'A swivel lanyard hook whose gate is retracted by a separate thumb lever. Not a carabiner: the load does not push the gate shut, and you do not push the gate inward to open it.',
    meta: [['Row', 'L4-20'], ['Exemplar', 'swivel lanyard snap-hook'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> A C-hook, a sliding gate, a thumb lever with a radial slot driving a pin on the gate, a torsion spring, a captured ring and a swivel eye. Press the pad; the lever turns; the pin is forced up the slot axis and the gate lifts off the nose.',
      '<b>Not L4-07.</b> A carabiner gate is pushed inward on the load path and the nose fork captures it. Here a separate thumb lever retracts the gate; the load is ring escape through the mouth, stopped by the closed gate bearing on the nose.',
      '<b>Stroke.</b> 0 is closed, gate on the nose, ring captured. Opening is quiet. The click is the gate slamming the nose on return (clickAt 0). overlapAt is when the mouth admits the ring. Force unknown. Printed parts have no life-safety rating.',
      '<b>Print.</b> Body and gate on the broad face, lever on its pad; keep the nose and spine in the layer plane. Separate colours expose the drive and load path. Body --p3 Overture red PETG, lever --p4 Overture white PETG, gate --p5 Overture green PETG, D-ring --p6 Overture black PETG, spring --p1 Anycubic grey PETG, swivel --p7 Anycubic clear PETG.',
      '<b>Mould.</b> Planar 2-plate halves, parting line through the profile, side action N. The front half of the gate guide is omitted to expose its channel. Buy the torsion spring; its coil is rigid here and the working leg follows the lever.'],
    public: { title: 'Thumb snap-hook', eyebrow: 'Moraine Works / latches / thumb snap-hook',
      blurb: 'A thumb lever retracts a sprung gate on a swivel lanyard hook.',
      meta: [['Rating', 'no life-safety rating'], ['Mechanism', 'lever-retracted gate'], ['Force', 'unmeasured']],
      how: ['<b>What it does.</b> Press the thumb pad and a slotted lever lifts the gate off the nose. The captured ring can then leave the mouth. A torsion spring returns the gate.',
        '<b>Not a carabiner.</b> The gate is not pushed inward on the load path. A separate lever retracts it. The load is the ring trying to leave the mouth.',
        '<b>The click.</b> The gate hitting the nose on return. It proves capture only if the gate still covers the mouth.',
        '<b>Making.</b> Body and gate mould as planar halves. The spring is a bought part. This printed teaching piece has no life-safety rating.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — press the thumb lever', min: 0, max: 1, step: .01, note: 'The lever lifts the gate off the nose and opens the mouth.', affects: 'all' },
      { key: 'thMax', label: 'Lever throw', min: 20, max: 40, step: 1, unit: '°', note: 'Too little throw and the mouth never admits the ring.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Pin, rivet and gate-to-nose fits.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 320 300',
    readouts: (p, d) => [
      ['Gate on nose', d.falseClick ? 'MISS — gate never reaches the nose' : p.s === 0 ? 'CLICK / seated' : `${d.slide.toFixed(2)} mm off the nose`, d.falseClick ? 'warn' : 'ok'],
      ['Mouth vs ring', d.stuck ? 'JAMMED — throw cannot pass the ring' : d.mouth < d.need ? `${d.mouth.toFixed(2)} mm mouth, need ${d.need.toFixed(2)} mm` : `OPEN · mouth ${d.mouth.toFixed(2)} mm`, d.stuck || (p.s === 1 && d.mouth < d.need) ? 'warn' : 'ok'],
      ['Click vs overlap', `return 1→0: overlap ≈${d.overlapAt.toFixed(2)}, click 0`, d.falseClick || d.stuck ? 'warn' : 'ok'],
      ['Thumb vs carabiner', 'separate lever retracts the gate; load is ring escape, not an inward push', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['sliding gate', 'hook body'], ['hook body', 'captured'], ['thumb lever', 'sliding gate'], ['return torsion', 'thumb lever'], ['return torsion', 'hook body']],
      moves: ['thumb lever', 'sliding gate', 'return torsion'], stays: ['hook body', 'captured', 'swivel eye'] },
    parts: [{ n: 1, name: 'Hook body', tok: '--p3' }, { n: 2, name: 'Thumb lever', tok: '--p4' },
      { n: 3, name: 'Sliding gate', tok: '--p5' }, { n: 4, name: 'Captured D-ring', tok: '--p6' },
      { n: 5, name: 'Torsion spring', tok: '--p1' }, { n: 6, name: 'Swivel eye', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, -5, 12], span: 94, theta: -PI/2, phi: PI/2 }
  });
})();
