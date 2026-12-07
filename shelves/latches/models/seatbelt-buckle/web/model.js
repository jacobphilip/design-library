// M02 / L1-04 — Autoliv / ZF type-2 vocabulary; window at clr around the latch; roof, cover and near steel cheek sectioned.
// The load path is STEEL: tongue window → steel latch → steel frame, under -Y pull.
// Moulded parts are covers and the button only. This coupon is not restraint hardware.
// Press button -Y; ramps lift latch +Z; ejector moves tongue -Y only after clearance.
// Click is the steel latch snapping into the window on INSERTION, never on release.
// Default overlapAt .75 on release; clickAt 0 on reverse insertion after overlap returns.
// Rigid slider/ramp schematic, no simulated flexure; omitted latch preload is not gravity reliance.
// .20 mm per-face guides; 3 mm tongue; roof and near cover removed as a teaching section.
// Covers split on broad plane; button ramps draw across X; no side action in separate mouldings.
(function () {
  const A=Atlas,P={s:0,clr:.2,w:36,len:50,front:-21,base:2,wall:3,height:24,back:26,
    tongueW:18,tongueL:47,tongueFront:-32,tongueZ:5,t:3,windowY:1,
    latchW:7,latchY:4,latchL:4,latchZ:5,earW:28,earZ:14,earT:3,rampX:10,rampW:2.5,
    rampL:24,rampZ:10,slope:.5,buttonY:18,buttonT:3,travel:8,eject:28,
    springR:1.5,springZ:6.5,sides:24,exLift:32,exSide:48};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const circle=(r,p)=>A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));
  function derive(p) {
    const lift=p.travel*p.s*p.slope,overlapAt=(p.tongueZ+p.t-p.latchZ)/(p.travel*p.slope),
      clearAt=(p.tongueZ+p.t+p.clr-p.latchZ)/(p.travel*p.slope),drop=p.eject*clamp((p.s-clearAt)/(1-clearAt));
    return {lift,overlapAt,clickAt:0,clearAt,drop,overlap:Math.min(p.t,p.tongueZ+p.t-p.latchZ-lift),
      falseClick:overlapAt<=0,spring:p.back-(p.tongueFront+p.tongueL-drop),
      winW:p.latchW+2*p.clr,winL:p.latchY+p.latchL+p.clr-p.windowY};
  }
  function pieces(p,d) {
    const inner=p.w/2-p.wall,frame=[A.cube(p.w,p.len,p.base,-p.w/2,p.front,0),
      A.cube(p.wall,p.len,p.height,-p.w/2,p.front,p.base),A.cube(p.wall,p.len,p.tongueZ,inner,p.front,p.base),
      A.cube(2*inner,p.wall,p.height,-inner,p.back,p.base)];
    for(const sign of [-1,1])frame.push(A.cube(inner-p.tongueW/2-p.clr,p.len,p.tongueZ-p.base,
      sign>0?p.tongueW/2+p.clr:-inner,p.front,p.base));
    // Steel guide lands capture the latch ears in Y while leaving their lift bore open.
    const guideX=p.rampX+p.rampW+p.clr;
    for(const sign of [-1,1])for(const y of [p.latchY-p.latchL,p.latchY+p.latchL])
      frame.push(A.cube(inner-guideX,p.latchL,p.height-p.earZ+p.base,
        sign>0?guideX:-inner,y,p.earZ-p.base));
    const button=[];
    for(const sign of [-1,1])button.push(A.extrude(A.poly([[0,p.rampZ-p.buttonT],[p.rampL,p.rampZ+p.slope*p.rampL-p.buttonT],
      [p.rampL,p.rampZ+p.slope*p.rampL],[0,p.rampZ]]),p.rampW).rotateY(Math.PI/2).rotateX(Math.PI/2)
      .translate(sign>0?p.rampX:-p.rampX-p.rampW,0,0));
    button.push(A.cube(2*(p.rampX+p.rampW),p.rampL-p.buttonY,p.buttonT,-p.rampX-p.rampW,p.buttonY,p.rampZ+p.slope*p.rampL));
    const tongue=A.poly(rect(-p.tongueW/2,p.tongueFront,p.tongueW,p.tongueL));
    tongue.holes.push(A.poly(rect(-d.winW/2,p.windowY,d.winW,d.winL)));
    return [{part:1,tag:'steel frame / tongue bore / open cover window',geos:frame,at:[0,0,0],explode:[0,0,-p.exLift]},
      {part:2,tag:'moulded press button and lifting ramps',geos:button,at:[0,-p.travel*p.s,0],stage:1,explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:3,tag:'steel latch and ramp ears',geos:[A.cube(p.latchW,p.latchL,p.earZ-p.latchZ,-p.latchW/2,p.latchY,p.latchZ),
        A.cube(p.earW,p.latchL,p.earT,-p.earW/2,p.latchY,p.earZ)],at:[0,0,d.lift],stage:0,explode:[[0,0,p.exLift],[-p.exSide,0,0]]},
      {part:4,tag:'steel tongue / through window',geos:[A.extrude(tongue,p.t,p.tongueZ)],at:[0,-d.drop,0],
        explode:[[0,-p.exSide,0],[p.exSide,0,0]],stage:2},
      {part:5,tag:'bought eject spring envelope',geos:[A.extrude(circle(p.springR,p),d.spring).rotateX(Math.PI/2)],
        at:[0,p.back,p.springZ],explode:[[0,0,p.exLift],[0,p.exSide,0]],stage:1}];
  }
  function elevation(svg,p,d) {
    const box=(x,y,w,h,t)=>`<rect x="${150+x*4}" y="${155-(y+h)*3}" width="${w*4}" height="${h*3}" fill="var(${t})"/>`;
    svg.innerHTML=box(-p.w/2,p.front,p.w,p.len,'--p3')+box(-p.w/2+p.wall,p.front,p.w-2*p.wall,p.len-p.wall,'--stage')+
      box(-p.tongueW/2,p.tongueFront-d.drop,p.tongueW,p.tongueL,'--p6')+
      box(-d.winW/2,p.windowY-d.drop,d.winW,d.winL,'--stage')+
      box(-p.latchW/2,p.latchY,p.latchW,p.latchL,'--p5')+box(-p.rampX-p.rampW,p.buttonY-p.travel*p.s,2*(p.rampX+p.rampW),p.rampL-p.buttonY,'--p4')+
      `<text x="8" y="16">STEEL LOAD PATH · tongue pull ↓ −Y</text><text x="8" y="285">Latch lift ${d.lift.toFixed(1)} mm · click on insertion only</text>`;
  }
  Atlas.run({title:'Seatbelt buckle',eyebrow:'design-library / latches / seatbelt-buckle',
    blurb:'A windowed steel tongue is captured by a steel latch. The familiar press button lifts it clear before ejection.',
    meta:[['Row','L1-04 / M02'],['Load path','STEEL'],['Force','unknown']],
    how:['The tongue pulls toward the open front. Its window bears against the latch, which transfers load into the frame: all three are steel in a real buckle.',
      'Pressing the button slides two ramps below the latch ears. The tongue ejects only after the catch clears its top face. The click belongs to insertion when the latch snaps down into the window.',
      'The cover roof and near steel cheek are sectioned away; the return preload on the latch is omitted. The visible spring is the bought tongue ejector, shown as an envelope with no calculated rate.',
      'Print the frame floor down, tongue broad face down, latch on its side. Keep the through window and ramp lands free of support scars. Separate covers and button can use broad-plane tooling.',
      'Frame --p3 Overture white PETG; button --p4 Overture red PETG; latch --p5 Overture green PETG; tongue --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG. These colours distinguish steel functions from the moulded control.'],
    public:{title:'Seatbelt buckle',eyebrow:'Moraine Works / latches / seatbelt buckle',
      blurb:'The button releases the latch; the steel frame carries the load.',meta:[['Load path','steel'],['Use','teaching coupon']],
      how:['The tongue window bears against a steel latch supported by a steel frame. Moulded components serve as covers and the button.',
        'Button ramps raise the latch; the spring ejects the tongue after clearance. Insertion produces the click, not release.',
        'Covers are sectioned away. The spring is a geometric envelope and the latch return preload is omitted.',
        'Print broad faces down and inspect the latch lands. This display is not restraint hardware.']},
    params:P,controls:[{key:'s',label:'Stroke — button press then tongue eject',min:0,max:1,step:.01,note:'Lift steel latch before the tongue withdraws.',affects:'all'},
      {key:'clr',label:'Guide clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Tongue bore fit and release clearance.',affects:'all'}],derive,
    readouts:(p,d)=>[['Steel engagement',Math.max(0,d.overlap).toFixed(2)+' mm',d.overlap<=0?'':'ok'],
      ['Click vs overlap',`insertion 1→0: overlap ${d.overlapAt.toFixed(2)}, click ${d.clickAt.toFixed(2)}`,d.falseClick?'warn':'ok'],
      ['Click event',d.falseClick?'FALSE CLICK':p.s===0?'CLICK position — INSERTION only':'quiet during release',d.falseClick?'warn':'ok'],
      ['Tongue ejection',d.drop.toFixed(1)+' mm; starts at '+d.clearAt.toFixed(2),'ok'],['Load path','STEEL tongue → latch → frame','ok']],
    works: { touch: [['steel latch', 'steel tongue'], ['steel latch', 'steel frame']], moves: ['press button', 'steel latch', 'steel tongue'], stays: ['steel frame'] },
    parts:[{n:1,name:'Steel frame, covers removed',tok:'--p3'},{n:2,name:'Moulded button',tok:'--p4'},
      {n:3,name:'Steel latch',tok:'--p5'},{n:4,name:'Steel tongue',tok:'--p6'},{n:5,name:'Eject spring',tok:'--p1'}]
      .map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),pieces,view:{center:[0,0,10],span:82,theta:-.45,phi:.65},elevation,elevationBox:'0 0 310 300'
  });
})();
