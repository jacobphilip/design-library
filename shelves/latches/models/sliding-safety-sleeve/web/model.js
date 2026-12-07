// L4-26 — Sliding safety sleeve · locking carabiner (Codex R4-16). Written 2026-09-24. Flat coupon; a printed one carries
// no life-safety rating — rated hardware is metal. Two-stage release: slide the sleeve back, THEN press the gate.
// Load runs around the C spine. Closed, an outward pull on the gate is stopped by the nose's stop tab in the gate-tip notch;
// LOCKED, the sleeve surrounds the nose lug, so the gate cannot swing either way: its side walls bear on the lug's flanks.
// Stroke 0→0.45 slides the sleeve toward the pivot (the spring shortens in the gate's slot); 0.55→1 swings the gate inward
// about the hinge pin. Sleeve travel is cover + stop tab + 2.5 mm, so the lowered sleeve clears the tab before the swing.
// Click: the sleeve's key hitting the top of the gate slot when the spring drives it home on RETURN — INDEX "sleeve stop".
// clickAt 0 (return); overlapAt ≈ 0.22 at defaults (6 mm cover over a 12.5 mm travel): the lock leaves the nose there.
// Cover 0 mm is a FALSE CLICK: the sleeve stops with a click and never reaches the nose. Warned.
// Rigid pivot; the spring is a cylinder whose length tracks the sleeve. No flexure anywhere, nothing rotated as a stand-in.
// Sleeve sectioned: +Z wall cut away so the nose reads inside the bore. Slot stays below the tip notch (2026-09-24 fix).
// Moulding: the sleeve is split along its axis, two halves closed around the gate (INDEX "M0 split sleeve"), no captive
// one-shot; spine and gate are 2-plate on their broad faces; the nose is a separate lug, so its tab needs no side action.
// The gate's own return spring is omitted: this row is the sleeve, and carabiner-gate (L4-07) already models that spring.
// Force unknown: spring rate is not modelled.
(function () {
  const A=Atlas,P={s:0,clr:.2,cover:6,swing:25,L:40,g:.5,gateW:8.5,gateT:6,heel:5,lipT:2.5,stopL:4,margin:2.5,lugL:10,armW:6,
    inner:-28,outer:-34,t:3,spineT:11.4,pinR:2,wallT:2,sleeveL:22,sw:3.5,ribW:3,springMin:5,springR:1.4,sides:40,exLift:24,exSide:24};
  const PI=Math.PI,rad=d=>d*PI/180,clamp=x=>Math.max(0,Math.min(1,x));
  const circ=(r,p,cx=0,cy=0)=>A.poly(Array.from({length:p.sides},(_,i)=>[cx+r*Math.cos(i*2*PI/p.sides),cy+r*Math.sin(i*2*PI/p.sides)]));
  function derive(p) {
    const c=Math.max(.05,p.clr),st1=clamp(p.s/.45),st2=clamp((p.s-.55)/.45);
    const yb=p.L+p.g,topLock=yb+p.cover,travel=p.cover+p.stopL+p.margin,sleeveTop=topLock-travel*st1;
    const coverNow=sleeveTop-yb,theta=rad(p.swing)*st2;
    const slotL=p.ribW+travel+p.springMin+3*c,slotTop=yb-p.stopL-2.5,ys=slotTop-slotL;
    const ribY=slotTop-c-p.ribW-travel*st1,springLen=ribY-c-(ys+c);
    return {c,st1,st2,yb,travel,sleeveTop,coverNow,theta,slotL,slotTop,ys,ribY,springLen,overlapAt:.45*p.cover/travel,clickAt:0,
      falseClick:p.cover<=0,zg:p.t+c+p.wallT+c,bw:p.gateW+2*c,gateDeg:theta*180/PI};
  }
  function pieces(p,d) {
    const c=d.c,zg=d.zg,gT=p.gateT,hw=p.gateW/2,bw=d.bw,wT=p.wallT,zs=p.t+c,th=d.theta,yb=d.yb,top=yb+p.lugL+p.armW;
    const C=A.poly([[-hw-c,-10],[-hw-c,-4.5],[p.inner,-4.5],[p.inner,yb+p.lugL],[-hw-c,yb+p.lugL],[-hw-c,top],[p.outer,top],[p.outer,-10]]);
    const foot=A.poly([[-hw-c,-6],[6,-6],[6,6],[-hw-c,6]]);foot.holes.push(circ(p.pinR+c,p));
    const xa=hw-p.lipT;
    const nose=A.poly([[-hw,yb],[xa,yb],[xa,yb-p.stopL],[hw,yb-p.stopL],[hw,top],[-hw,top]]);
    const gate=A.poly([[-hw,-p.heel],[hw,-p.heel],[hw,yb-p.stopL-1],[xa-c,yb-p.stopL-1],[xa-c,p.L],[-hw,p.L]]);   // notch for the stop tab
    gate.holes.push(circ(p.pinR+c,p));gate.holes.push(A.poly([[-p.sw/2,d.ys],[p.sw/2,d.ys],[p.sw/2,d.slotTop],[-p.sw/2,d.slotTop]]));
    const y0=d.sleeveTop-p.sleeveL,wh=wT+2*c+gT;                                 // sleeve in the gate frame: no +Z wall (section)
    const sleeve=[A.cube(bw+2*wT,p.sleeveL,wT,-bw/2-wT,y0,zs),A.cube(wT,p.sleeveL,wh,-bw/2-wT,y0,zs),A.cube(wT,p.sleeveL,wh,bw/2,y0,zs),
      A.cube(p.sw-2*c,p.ribW,zg+gT-zs-wT,-(p.sw/2-c),d.ribY,zs+wT)].map(g=>g.rotateZ(th));   // key on the floor rides the slot
    const spring=A.cyl(p.springR,p.springR,d.springLen).rotateX(-PI/2).translate(0,d.ys+c,zg+gT/2).rotateZ(th);
    return [{part:1,tag:'C spine / hinge foot',geos:[A.extrude(C,p.spineT),A.extrude(foot,p.t)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'sliding sleeve / split, keyed, sectioned',geos:sleeve,at:[0,0,0],explode:[0,0,-p.exLift]},
      {part:3,tag:'gate / slotted bar with tip notch',geos:[A.extrude(gate,gT,zg).rotateZ(th)],at:[0,0,0],stage:1,
        explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:4,tag:'nose keeper / lug and stop tab',geos:[A.extrude(nose,gT,zg)],at:[0,0,0],stage:1,explode:[p.exSide,0,0]},
      {part:5,tag:'return spring, compression',geos:[spring],at:[0,0,0],explode:[0,0,1.5*p.exLift]},
      {part:6,tag:'hinge pin',geos:[A.cyl(p.pinR,p.pinR,zg+gT+1)],at:[0,0,0],stage:1,jump:true,explode:[0,0,2.5*p.exLift]}];
  }
  function elevation(svg,p,d) {
    const k=3.6,X=x=>190+x*k,Y=y=>245-y*k,s=Math.sin(d.theta),co=Math.cos(d.theta),hw=p.gateW/2;
    svg.innerHTML=`<path d="M ${X(0)} ${Y(-7)} H ${X(p.inner-3)} V ${Y(d.yb+p.lugL+3)} H ${X(-hw)}" fill="none" stroke="var(--p3)" stroke-width="${6*k}"/>
      <rect x="${X(-hw)}" y="${Y(d.yb+p.lugL)}" width="${p.gateW*k}" height="${p.lugL*k}" fill="var(--p6)"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(-p.L*s)}" y2="${Y(p.L*co)}" stroke="var(--p5)" stroke-width="${p.gateW*k}"/>
      <line x1="${X(-(d.sleeveTop-p.sleeveL)*s)}" y1="${Y((d.sleeveTop-p.sleeveL)*co)}" x2="${X(-d.sleeveTop*s)}" y2="${Y(d.sleeveTop*co)}" stroke="var(--p4)" stroke-width="${(d.bw+2*p.wallT)*k}" stroke-opacity=".75"/>
      <text x="8" y="16">LOAD ↕ around the C · sleeve walls on the nose flanks</text>
      <text x="8" y="278">Nose inside sleeve ${Math.max(0,d.coverNow).toFixed(1)} mm · gate ${d.gateDeg.toFixed(0)}°</text>`;
  }
  Atlas.run({title:'Sliding safety sleeve',eyebrow:'design-library / latches / sliding-safety-sleeve',
    blurb:'A keyed sleeve slides up the gate and over the nose. While it is there the gate cannot swing; the release is two motions.',
    meta:[['Row','L4-26'],['Use','teaching only'],['Force','unknown']],
    how:['Drag Stroke. The first half slides the sleeve back toward the pivot against its spring; the second half swings the gate inward.',
      'Locked, the sleeve\'s two side walls sit either side of the nose lug, so any gate swing drives a wall into the lug. Closed but unlocked, an outward pull is stopped by the stop tab in the gate-tip notch.',
      'The click is the sleeve key hitting the top of the gate slot on return. Cover of zero still clicks and locks nothing — the readout calls it a false click.',
      'Print the spine, gate and nose flat. The sleeve prints as two halves split along its length and is glued around the gate with the key in the slot; the spring is a bought compression spring, rate unknown.',
      'Spine --p3, sleeve --p4, gate --p5, nose --p6, spring --p1, pin --p7. No life-safety rating.'],
    public:{title:'Sliding safety sleeve',eyebrow:'Moraine Works / latches / sliding safety sleeve',
      blurb:'A sleeve over the nose turns a gate into a lock. Two motions to open, one spring to close.',meta:[['Rating','no life-safety rating'],['Force','unmeasured']],
      how:['Slide the sleeve back, then press the gate. With the sleeve over the nose its walls block the gate in both directions.',
        'Cover is how far the sleeve reaches over the nose; the readout shows it, and zero cover is a click that locks nothing.',
        'A key on the sleeve rides a slot in the gate. The spring drives the sleeve home and the key hits the slot end: that is the click.',
        'Print flat and glue the split sleeve around the gate. A printed carabiner is a teaching piece and carries no rating.']},
    params:P,controls:[{key:'s',label:'Stroke — slide sleeve, then press gate',min:0,max:1,step:.01,note:'0→0.45 sleeve back; 0.55→1 gate swings inward.',affects:'all'},
      {key:'cover',label:'Sleeve cover over nose',min:0,max:8,step:.5,unit:' mm',note:'How far the locked sleeve reaches past the gate tip.',affects:'all'},
      {key:'swing',label:'Gate swing',min:10,max:30,step:1,unit:'°',note:'Inward opening angle at full stroke.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Per-face bore, slot and pin clearance.',affects:'all'}],derive,
    readouts:(p,d)=>[['Nose inside sleeve',d.coverNow>0?d.coverNow.toFixed(2)+' mm — gate locked':(-d.coverNow).toFixed(2)+' mm clear — gate free',d.falseClick?'warn':'ok'],
      ['Click vs overlap',`return 1→0: lock regained from ${d.overlapAt.toFixed(2)}, click at 0`,d.falseClick?'warn':'ok'],
      ['Sleeve stop',d.falseClick?'FALSE CLICK — key hits the slot end, sleeve never reaches the nose':p.s===0?'CLICK position — key on the slot end':'key lifted off the stop',d.falseClick?'warn':'ok'],
      ['Gate',d.gateDeg>0?`open ${d.gateDeg.toFixed(0)}° — stop tab out of the notch`:'closed — stop tab in the tip notch','ok'],
      ['Spring',d.springLen.toFixed(1)+' mm long, rate unknown','ok']],
    works:{touch:[['sliding sleeve','nose keeper'],['sliding sleeve','gate'],['gate','nose keeper'],['return spring','sliding sleeve'],
        ['return spring','gate'],['hinge pin','gate'],['nose keeper','C spine']],
      moves:['sliding sleeve','gate','return spring'],stays:['C spine','nose keeper','hinge pin']},
    parts:[{n:1,name:'C spine',tok:'--p3'},{n:2,name:'Sliding sleeve',tok:'--p4'},{n:3,name:'Gate',tok:'--p5'},{n:4,name:'Nose keeper',tok:'--p6'},
      {n:5,name:'Return spring',tok:'--p1'},{n:6,name:'Hinge pin',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[-14,23,5],span:85,theta:.2,phi:.5},elevation,elevationBox:'0 0 330 290'
  });
})();
