// L4-18 — Stroller squeeze-fold · umbrella stroller (Grok R4-02). Written 2026-09-24. Two handle joints laid side by
// side as a coupon; on the stroller they sit a handle-width apart along the hinge axis, one under each grip.
// A spring-loaded lock pin in each joint housing sits in a notch on the handle arm's hinge disc. Load is the fold torque
// on the arm: the notch FLANK bears on the pin's flank, and the pin is backed by the ring port of the housing.
// Squeezing a trigger (Stroke) turns it on its post; its tail pushes the pin's collar outward against the compression
// spring. Both triggers together: one joint alone still holds the frame. Past overlapAt plus a short dwell the arm
// begins to fold — the push that follows the squeeze — so "released" reads instead of being a 2 mm gap.
// Click: the pin slamming home into the notch bottom on the RETURN stroke (INDEX L4-18, "if the pin slams home").
// clickAt 0 (return), overlapAt ≈ 0.60 at defaults (notch 4 mm, throw 30°, 14 mm tail lifts the pin 6.73 mm).
// No flexure: trigger and arm turn on rigid pivots; the spring is a cylinder whose length tracks the stroke.
// Pin position is computed from the trigger tail's corner every frame, so the tail cannot be clear of what it drives.
// On the real stroller the trigger is at the grip and a rod inside the tube carries the pull; here it sits on the joint.
// Housing sectioned: no cover, so the pocket, port, bay and notch read from above. Trunnion and trigger post moulded on.
// Moulding: trigger, arm and pin are 2-plate; the housing's open pocket draws straight up, no side action; PL on the plate.
// Notch 0 mm is a FALSE CLICK (pin bottoms on the rim, holds nothing); a throw too short to clear the notch never
// releases — both warn. Force unknown: spring rate is not modelled.
(function () {
  const A=Atlas,P={s:0,clr:.2,nd:4,throw:30,fold:20,R:10,W:10,L:32,hub:3,t:3,h:6,pw:5,pl:18,collarL:4,collarW:16,
    wall:3,endX:-43,tail:14,bladeL:26,bw:4,boss:4,postR:2,py:17,legL:16.5,pitch:44,sides:40,exLift:24,exSide:22};
  const PI=Math.PI,rad=d=>d*PI/180;
  function derive(p) {
    const c=Math.max(.05,p.clr),T=rad(p.throw),need=p.nd+c;
    const lift=s=>(p.bw/2)*(Math.cos(T*s)-1)+p.tail*Math.sin(T*s);            // the tail's lower corner pushing the collar
    let lo=0,hi=1;for(let i=0;i<32;i++){const m=(lo+hi)/2;if(lift(m)<need)lo=m;else hi=m;}
    const never=lift(1)<need,overlapAt=never?null:(lo+hi)/2,sf=never?1:Math.min(1,overlapAt+.08);
    const fold=sf>=1?0:rad(p.fold)*Math.max(0,Math.min(1,(p.s-sf)/(1-sf)));
    const a=T*p.s,L=lift(p.s),xt=-(p.R-p.nd)-c-L,xo=xt-p.pl,px=-(p.R-p.nd)-p.pl+p.collarL+p.bw/2;
    const endIn=p.endX+p.wall,springLen=xo-c-(endIn+c);
    return {c,a,lift:L,lift1:lift(1),xt,xo,px,endIn,springLen,fold,foldDeg:fold*180/PI,overlapAt,clickAt:0,never,
      falseClick:p.nd<=0,engage:Math.max(0,p.nd-c-L),clear:Math.max(0,L-need)};
  }
  function joint(m,p,d) {                                                        // m=+1 left joint (trigger on -X), m=-1 its mirror
    const c=d.c,R=p.R,ring=R+c+p.wall,zb=p.t,z1=p.t+c,h=p.h,wh=c+h,ox=-m*p.pitch/2,bayHalf=p.collarW/2+c;
    const pg=pts=>A.poly(m>0?pts:pts.map(([x,y])=>[-x,y]).reverse());
    const bx=(w,hh,dd,x0,y0,z0)=>A.cube(w,hh,dd,m>0?x0:-(x0+w),y0,z0);
    const arcPts=(r,a0,a1,n=16)=>Array.from({length:n+1},(_,i)=>{const a=rad(a0+(a1-a0)*i/n);return [r*Math.cos(a),r*Math.sin(a)];});
    const band=(r0,r1,a0,a1)=>[...arcPts(r1,a0,a1,24),...arcPts(r0,a1,a0,24)];
    const circ=(r,cx=0,cy=0)=>Array.from({length:p.sides},(_,i)=>[cx+r*Math.cos(i*2*PI/p.sides),cy+r*Math.sin(i*2*PI/p.sides)]);
    const housing=[bx(14-p.endX,50,p.t,p.endX,-30,0),                            // back plate; no cover — the section
      A.extrude(pg(band(R+c,ring,128,163)),wh,zb),A.extrude(pg(band(R+c,ring,197,392)),wh,zb),   // pocket ring: arm slot + pin port
      A.extrude(pg(circ(p.hub)),wh+1,zb),                                        // trunnion
      bx(d.px-p.bw/2-p.endX,p.wall,wh,p.endX,-bayHalf-p.wall,zb),               // collar bay, -Y wall
      bx(d.px-9-p.endX,p.wall,wh,p.endX,bayHalf,zb),                             // +Y wall stops short of the tail's swing
      bx(p.wall,2*bayHalf,wh,p.endX,-bayHalf,zb),                                // end wall: spring seat
      A.extrude(pg(circ(p.postR,d.px,p.py)),wh+1,zb),                            // trigger post
      bx(p.W,p.legL,wh,-p.W/2,-30,zb)];                                          // leg tube stub
    const al=Math.asin((p.pw/2+c)/R)*180/PI,bl=Math.acos(p.W/2/R)*180/PI,nw=p.pw/2+c,nb=-(R-p.nd);
    const armS=pg([[p.W/2,p.L],[-p.W/2,p.L],...arcPts(R,180-bl,180-al,10),[nb,nw],[nb,-nw],...arcPts(R,180+al,360+bl,30)]);
    armS.holes.push(pg(circ(p.hub+c)));
    const w=p.bw/2,ang=Math.acos(w/p.boss)*180/PI;
    const padS=pg([[w,p.bladeL],[-w,p.bladeL],...arcPts(p.boss,180-ang,180+ang,12),[-w,-p.tail],[w,-p.tail],...arcPts(p.boss,-ang,ang,12)]);
    padS.holes.push(pg(circ(p.postR+c)));
    const cw=(p.collarW-p.pw)/2;
    return [{part:1,tag:'joint housing / disc pocket / pin bay / leg stub',geos:housing,at:[ox,0,0],explode:[0,0,0]},
      {part:2,tag:'squeeze trigger / paddle on its post',geos:[A.extrude(padS,h).rotateZ(-m*d.a)],at:[ox+m*d.px,p.py,z1],
        explode:[[0,0,p.exLift],[0,p.exSide,0]]},
      {part:3,tag:'lock pin / collar',geos:[bx(p.pl,p.pw,h,-p.pl,-p.pw/2,0),bx(p.collarL,cw,h,-p.pl,p.pw/2,0),bx(p.collarL,cw,h,-p.pl,-p.collarW/2,0)],
        at:[ox+m*d.xt,0,z1],jump:true,explode:[[0,0,p.exLift],[-m*p.exSide,0,0]]},
      {part:4,tag:'handle arm / hinge disc / notch keeper',geos:[A.extrude(armS,h).rotateZ(-m*d.fold)],at:[ox,0,z1],
        explode:[[0,0,p.exLift],[0,p.exSide,0]]},
      {part:5,tag:'return spring / compression',geos:[A.tube(2.6,1.6,d.springLen).rotateY(m*PI/2)],at:[ox+m*(d.endIn+c),0,z1+h/2],
        jump:true,explode:[[0,0,p.exLift],[-m*p.exSide*2,0,0]]}];
  }
  const pieces=(p,d)=>[...joint(1,p,d),...joint(-1,p,d)];
  function elevation(svg,p,d) {                                                  // the left joint, plan view
    const k=3.2,X=x=>160+x*k,Y=y=>150-y*k;
    svg.innerHTML=`<circle cx="${X(0)}" cy="${Y(0)}" r="${p.R*k}" fill="var(--p6)"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(p.L*Math.sin(d.fold))}" y2="${Y(p.L*Math.cos(d.fold))}" stroke="var(--p6)" stroke-width="${p.W*k}"/>
      <rect x="${X(d.xo)}" y="${Y(p.pw/2)}" width="${p.pl*k}" height="${p.pw*k}" fill="var(--p5)"/>
      <rect x="${X(d.endIn)}" y="${Y(2.6)}" width="${d.springLen*k}" height="${5.2*k}" fill="var(--p1)"/>
      <line x1="${X(d.px)}" y1="${Y(p.py)}" x2="${X(d.px+p.bladeL*Math.sin(d.a))}" y2="${Y(p.py+p.bladeL*Math.cos(d.a))}" stroke="var(--p4)" stroke-width="${p.bw*k}"/>
      <text x="8" y="16">LOAD ↻ fold torque on the arm · notch flank on pin flank</text>
      <text x="8" y="278">Pin in notch ${d.engage.toFixed(2)} mm · clear of rim ${d.clear.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Stroller squeeze-fold',eyebrow:'design-library / latches / stroller-squeeze-fold',
    blurb:'Two triggers, two pins, two notched hinge discs. The frame folds only when both pins have left their notches.',
    meta:[['Row','L4-18'],['Use','teaching only'],['Force','unknown']],
    how:['Drag Stroke to squeeze both triggers. Each tail pushes its pin out of the notch against the spring; past release the arms start to fold.',
      'The notch flank carries the fold load onto the pin flank; the ring port backs the pin. Notch depth is the engagement — zero is a click that holds nothing.',
      'The click is the pin slamming into the notch bottom when the trigger is let go with the frame open. Trigger throw that cannot clear the notch never releases; the readout says so.',
      'Print each joint flat, open side up; the arm, pin and trigger drop in from above. The spring is a bought compression spring, rate unknown.',
      'Housing --p3, trigger --p4, pin --p5, arm --p6, spring --p1. Two joints so the two-hand release reads; the coupon lays them side by side.'],
    public:{title:'Stroller squeeze-fold',eyebrow:'Moraine Works / latches / stroller squeeze-fold',
      blurb:'A spring pin in a notched hinge disc, lifted by a squeeze trigger — twice, one for each hand.',meta:[['Rating','teaching model'],['Force','unmeasured']],
      how:['Squeeze the triggers and each tail pushes its lock pin out of the hinge notch. Only then can the handle arms fold.',
        'The notch flank takes the fold load. Notch depth is the engagement, and a zero-depth notch clicks without holding.',
        'Let go and the spring drives the pin home against the notch bottom: that impact is the click you hear when the frame locks open.',
        'Each joint prints flat with its pocket open; the pin, arm and trigger drop in and a bought spring returns the pin.']},
    params:P,controls:[{key:'s',label:'Stroke — squeeze both triggers',min:0,max:1,step:.01,note:'Tails push the pins out; past release the arms begin to fold.',affects:'all'},
      {key:'nd',label:'Notch depth',min:0,max:5,step:.5,unit:' mm',note:'Engagement at rest. Zero is a click with no hold.',affects:'all'},
      {key:'throw',label:'Trigger throw',min:10,max:40,step:1,unit:'°',note:'Full squeeze angle; too little never clears the notch.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Per-face clearance on pin, pocket and posts.',affects:'all'}],derive,
    readouts:(p,d)=>[['Pin in notch',d.engage>0?d.engage.toFixed(2)+' mm engaged':'free — '+d.clear.toFixed(2)+' mm past the rim','ok'],
      ['Click vs overlap',d.never?'never clears the notch — no release':`return 1→0: engages from ${d.overlapAt.toFixed(2)}, click at 0`,d.never?'warn':'ok'],
      ['Pin slams home',d.falseClick?'FALSE CLICK — notch 0 mm, pin bottoms on the rim and holds nothing':p.s===0?'CLICK position — pin on the notch bottom':'pin lifted',d.falseClick?'warn':'ok'],
      ['Trigger throw',`${p.throw}° lifts the pin ${d.lift1.toFixed(2)} mm; the notch needs ${(p.nd+d.c).toFixed(2)}`,d.never?'warn':'ok'],
      ['Frame',d.foldDeg>0?`released — arms folding ${d.foldDeg.toFixed(0)}°`:'locked open — both triggers must be squeezed','ok']],
    works:{touch:[['lock pin','handle arm'],['squeeze trigger','lock pin'],['return spring','lock pin'],['return spring','joint housing']],
      moves:['squeeze trigger','lock pin','handle arm'],stays:['joint housing']},
    parts:[{n:1,name:'Joint housing',tok:'--p3'},{n:2,name:'Squeeze trigger',tok:'--p4'},{n:3,name:'Lock pin',tok:'--p5'},
      {n:4,name:'Handle arm',tok:'--p6'},{n:5,name:'Return spring',tok:'--p1'}].map(x=>({...x,qty:2,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[0,2,4],span:120,theta:.2,phi:.3},elevation,elevationBox:'0 0 330 290'
  });
})();
