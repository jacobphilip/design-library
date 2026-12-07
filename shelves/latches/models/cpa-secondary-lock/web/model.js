// M06 / L2-20 — TE/Yazaki/Molex CPA vocabulary; chosen connector coupon.
// Load -X on housing: primary hook's square left face bears on keeper's right face.
// Choice: s=0–.4 retracts CPA along -X; .4–1 lifts primary, with no primary click.
// The tip is rotated about the root; a real beam curves, and the tip angle here is the chord.
// Choice: gravity-seated secondary rides an exposed rear ramp, then drops (L5-11).
// Defaults: clr .20; primary overlapAt .614; secondary click .36 is NOT primary release.
// Withdrawal click is a secondary cam-drop, not a closing assurance or a false click.
// Mould: side action N via windows below guide lips; PL on profile edges, off bearing lands.
// Thin beam retained; connected rails, root foot and square-face keeper restore the load path.
// Review is returned in the response: the one-file restriction excludes a separate report.
(function () {
  const A=Atlas,P={s:0,open:0,clr:.2,len:28,w:6,t:2,root:10,hookX:24,hookH:4,
    keeperW:8,keeperZ:7,keeperH:2,angle:20,lockX:14,lockL:12,lockW:10,lockT:2,
    lockTravel:34,rail:3,detentX:-16,detentRun:4,detentH:1,nub:1};
  const clamp=x=>Math.max(0,Math.min(1,x));
  function derive(p) {
    const phase=clamp((p.s-.4)/.6),theta=p.angle*Math.PI/180*phase,slide=p.lockTravel*clamp(p.s/.4);
    const overlapAngle=Math.asin((p.keeperZ+p.keeperH-p.root)/Math.hypot(p.hookX,p.hookH))+Math.atan2(p.hookH,p.hookX);
    const overlapAt=.4+.6*overlapAngle/(p.angle*Math.PI/180);
    const nx=p.lockX-slide, left=p.detentX, right=left+p.detentRun;
    const lift=nx>=right?0:nx+p.nub<=left?0:Math.max(0,Math.min(p.detentH,(right-nx)*p.detentH/p.detentRun)-p.clr);
    return {theta,slide,lift,overlapAt,clickAt:.4*(p.lockX+p.nub-p.detentX)/p.lockTravel,
      clearance:p.root+p.hookX*Math.sin(theta)-p.hookH*Math.cos(theta)-p.keeperZ-p.keeperH,
      lockClear:p.lockX+p.lockL-slide, gap:p.clr,
      guideY:p.lockW/2+p.clr, innerY:p.w/2+p.clr, lipY:p.lockW/2-p.nub,
      capZ:p.root+p.t+p.lockT+2*p.clr, keeperX:p.hookX-p.clr-p.keeperW};
  }
  function section(pts,w,y) {return A.extrude(A.poly(pts),w).rotateX(Math.PI/2).translate(0,y+w,0);}
  function pieces(p,d) {
    const frame=[],railLen=p.len+p.lockTravel;
    // Separate lower runners and upper lips leave real draw-through windows.
    for(const side of [-1,1]) {
      frame.push(A.cube(railLen,p.rail,d.capZ-p.root+2*p.t,-p.lockTravel,
        side>0?d.guideY:-d.guideY-p.rail,p.root-p.t));
      frame.push(A.cube(railLen,d.lipY-d.innerY,2*p.t,-p.lockTravel,
        side>0?d.innerY:-d.lipY,p.root-p.t));
      frame.push(A.cube(p.len,d.guideY-d.lipY,p.t,0,
        side>0?d.lipY:-d.guideY,d.capZ));
    }
    frame.push(A.cube(p.rail,2*(d.guideY+p.rail),p.t,-p.rail,
      -d.guideY-p.rail,p.root-p.t));
    const ledgeZ=p.root+p.t-p.detentH-p.clr;
    frame.push(A.cube(p.detentRun,d.guideY-d.lipY,ledgeZ-p.root+p.t,
      p.detentX,d.lipY,p.root-p.t));
    frame.push(section([[p.detentX,ledgeZ],[p.detentX+p.detentRun,ledgeZ],
      [p.detentX,ledgeZ+p.detentH]],d.guideY-d.lipY,d.lipY));
    const lock=[A.cube(p.lockL,p.lockW,p.lockT,p.lockX,-p.lockW/2,p.root+p.t+p.clr),
      A.cube(p.nub,p.nub,p.detentH+p.clr,p.lockX,p.lockW/2-p.nub,p.root+p.t-p.detentH)];
    const rot=g=>g.rotateY(-d.theta).translate(0,0,p.root);
    const primary=[rot(A.cube(p.rail,p.w,p.t,0,-p.w/2,-p.t)),
      rot(A.cube(p.len,p.w,p.t,0,-p.w/2,0)),
      rot(section([[p.hookX,0],[p.len,0],[p.len-p.hookH/2,-p.hookH],[p.hookX,-p.hookH]],p.w,-p.w/2))];
    return [{part:1,tag:'housing and detent ramp',geos:frame,at:[0,0,0], explode: [0, 0, 0] },
      {part:2,tag:'secondary lock and bump',geos:lock,at:[-d.slide,p.open,d.lift], explode: [[-(p.lockX+p.lockL+p.lockTravel-d.slide+p.rail), 0, 0], [0, p.lockW+2*p.rail, 0]], jump:true },
      {part:3,tag:'primary cantilever hook',geos:primary,at:[0,-p.open,0], explode: [[p.len+p.t+p.rail, 0, 0], [0, -(p.lockW+2*p.rail), 0]], stage:2 },
      {part:4,tag:'keeper',geos:[A.cube(p.keeperW,p.w,p.keeperH,d.keeperX,-p.w/2,p.keeperZ)],at:[0,2*p.open,0], explode: [0, 0, -p.root*2], stage:1 }];
  }
  function elevation(svg,p,d) {
    const poly=(pts,tok)=>`<polygon points="${pts.map(([x,z])=>`${140+x*3},${150-z*4}`).join(' ')}" fill="var(${tok})"/>`;
    const ledge=p=>p.root+p.t-p.detentH-p.clr;
    const rr=pts=>pts.map(([x,z])=>[x*Math.cos(d.theta)-z*Math.sin(d.theta),p.root+x*Math.sin(d.theta)+z*Math.cos(d.theta)]);
    svg.innerHTML=poly([[-p.rail,p.root-p.t],[0,p.root-p.t],[0,p.root],[-p.rail,p.root]],'--p3')+
      poly([[0,d.capZ],[p.len,d.capZ],[p.len,d.capZ+p.t],[0,d.capZ+p.t]],'--p3')+
      poly([[p.detentX,ledge(p)],[p.detentX+p.detentRun,ledge(p)],[p.detentX,ledge(p)+p.detentH]],'--p3')+
      poly(rr([[0,-p.t],[p.rail,-p.t],[p.rail,0],[0,0]]),'--p5')+
      poly(rr([[0,0],[p.len,0],[p.len,p.t],[0,p.t]]),'--p5')+
      poly(rr([[p.hookX,0],[p.len,0],[p.len-p.hookH/2,-p.hookH],[p.hookX,-p.hookH]]),'--p5')+
      poly([[p.lockX-d.slide,p.root+p.t+p.clr+d.lift],[p.lockX+p.lockL-d.slide,p.root+p.t+p.clr+d.lift],
        [p.lockX+p.lockL-d.slide,p.root+p.t+p.clr+p.lockT+d.lift],[p.lockX-d.slide,p.root+p.t+p.clr+p.lockT+d.lift]],'--p4')+
      poly([[p.lockX-d.slide,p.root+p.t-p.detentH+d.lift],[p.lockX+p.nub-d.slide,p.root+p.t-p.detentH+d.lift],
        [p.lockX+p.nub-d.slide,p.root+p.t+p.clr+d.lift],[p.lockX-d.slide,p.root+p.t+p.clr+d.lift]],'--p4')+
      poly([[d.keeperX,p.keeperZ],[d.keeperX+p.keeperW,p.keeperZ],[d.keeperX+p.keeperW,p.keeperZ+p.keeperH],[d.keeperX,p.keeperZ+p.keeperH]],'--p6')+
      `<text x="8" y="18">1 ← SLIDE CPA · 2 ↑ LIFT PRIMARY</text><text x="120" y="165">housing load ← −X</text><text x="8" y="193">${p.s<=.4?'Secondary withdraws; primary stationary':'Secondary clear; primary lifts'}</text>`;
  }
  Atlas.run({title:'CPA secondary lock',eyebrow:'design-library / latches / cpa-secondary-lock',
    blurb:'A sliding secondary lock blocks primary hook lift until it has been withdrawn. Its detent sound does not certify the primary hook.',
    meta:[['Row','L2-20 / M06'],['Sequence','slide, then lift'],['Force','unknown']],
    how:['A connector housing pulls against the keeper through the primary retention face.',
      'Slide the secondary back first. Its plate is held by windowed guide lips above the primary beam; stage two starts at stroke .4.',
      'The secondary rides an exposed rear ramp and drops under gravity. This coupon shows the cam-drop timing, not a calibrated spring detent; primary lift is silent.',
      'Print housing with its guide profile on the bed, primary broad side down and slider on its plate. Watch layer cracks at the cantilever root and flash in the slider track.',
      'Housing --p3 Overture red PETG; CPA --p4 Overture white PETG; primary --p5 Overture green PETG; keeper --p6 Anycubic clear PETG. Separate colours distinguish assurance from retention.'],
    public:{title:'Connector position assurance',eyebrow:'Moraine Works / latches / CPA secondary lock',
      blurb:'Two deliberate operations: clear the secondary, then lift the primary.',meta:[['Sequence','0–.4 slide; .4–1 lift'],['Force','unmeasured']],
      how:['The primary hook carries the housing load. The secondary blocks its release travel.',
        'Move the secondary first; the primary remains stationary throughout that stage.',
        'The secondary rises on the exposed rear ramp and drops under gravity. This illustrates cam-drop timing; production detent spring forces are unmodelled.',
        'Print the broad faces on the bed and keep the track free of flash. The primary rotation approximates a bending cantilever.']},
    params:P,controls:[{key:'s',label:'Stroke',min:0,max:1,step:.01,note:'0–.4 withdraws CPA; .4–1 lifts primary.',affects:'all'},
      {key:'open',label:'Open — view only',min:0,max:14,step:1,note:'Separate components along Y.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Track and retention face clearance.',affects:'all'},
      {key:'angle',label:'Primary lift angle',min:18,max:24,step:1,unit:'°',note:'Chord rotation after secondary is clear.',affects:'all'}],derive,
    readouts:(p,d)=>[['Stage',p.s<=.4?'1 — secondary withdrawal':'2 — primary lift','ok'],
      ['Click vs overlap',`secondary ${d.clickAt.toFixed(2)}; primary overlap ends ${d.overlapAt.toFixed(2)}`,''],
      ['Primary assurance','withdrawal click does not certify seating',''],
      ['Primary retention',d.clearance<0?'holding overlap remains':'hook clear of keeper',''],
      ['Secondary detent',Math.abs(p.s-d.clickAt)<=.015?'CLICK — secondary bump':'secondary cam-drop; primary lift is silent',''],
      ['Hook tip clearance',d.clearance.toFixed(2)+' mm',p.s===1&&d.clearance<=0?'warn':'ok'],
      ['Guide clearance per face',d.gap.toFixed(2)+' mm','ok'],
      ['Secondary trailing edge',d.lockClear.toFixed(2)+' mm from primary root',p.s>.4&&d.lockClear>0?'warn':'ok']],
    works: { touch: [['primary cantilever', 'keeper']], moves: ['secondary lock', 'primary cantilever'], stays: ['housing', 'keeper'] },
    parts:[{n:1,name:'Housing / secondary guide',tok:'--p3'},{n:2,name:'Sliding secondary lock',tok:'--p4'},
      {n:3,name:'Primary cantilever hook',tok:'--p5'},{n:4,name:'Keeper shoulder',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[2,0,11],span:86,theta:-.8,phi:.9},elevation,elevationBox:'0 0 330 210'
  });
})();
