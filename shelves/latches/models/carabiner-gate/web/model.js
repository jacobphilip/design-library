// M04 / L4-07 — Petzl / BD gate-and-nose vocabulary, enlarged flat coupon.
// A printed one carries no life-safety rating. Real rated hardware is metal.
// Load runs around C spine; closed gate tip is captured between nose cheeks, against its stop.
// Press gate inward (counterclockwise in plan) about lower pivot; bought torsion spring returns it.
// Click is gate hitting nose on RETURN, clickAt 0; default overlapAt about .40 of opening stroke.
// Nose setback is a design slider: positive gap can remove capture even at rest (FALSE CLICK).
// Rigid pivot; spring coil stays rigid and its moving leg rotates, no coil deformation.
// Nose fork has a real gate pocket; open top view exposes capture and ≥2 mm parts.
// Spine and fork split on broad faces, separate pivot pin; no captive one-shot moulding.
(function () {
  const A=Atlas,P={s:0,clr:.2,gap:0,angle:35,t:3,gateT:4,gateW:6,gateL:42,pivotX:14.5,pivotY:-21,
    pinR:2,springR:4,springInner:2.4,springT:2,leg:12,legW:2,spineT:10.4,
    shoulderY:14,innerY:11,left:-23,inner:-16,shoulder:-10,innerShoulder:-7,top:27,innerTop:20,endX:8,noseX:18,
    noseY:19,noseL:8,stopW:3,footY:-27,footL:12,gateHeel:3,sides:32,exLift:24,exSide:48};
  const circle=(r,p)=>A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));
  function derive(p) {
    const c=Math.max(.05,p.clr),a=p.angle*Math.PI/180,theta=a*p.s,gateZ=p.t+c,nose=p.noseY+p.gap;
    const topY=p.pivotY+p.gateL*Math.cos(theta)+p.gateW/2*Math.sin(theta),tipX=p.pivotX-p.gateL*Math.sin(theta),
      capture=Math.min(topY-nose,tipX+p.gateW/2*Math.cos(theta)-p.endX);
    const engagement=t=>Math.min(p.pivotY+p.gateL*Math.cos(t*a)+p.gateW/2*Math.sin(t*a)-nose,
      p.pivotX-p.gateL*Math.sin(t*a)+p.gateW/2*Math.cos(t*a)-p.endX);
    let low=0,high=1;for(let i=0;i<32;i++){const mid=(low+high)/2;if(engagement(mid)>0)low=mid;else high=mid;}
    const overlapAt=(low+high)/2;
    const throat=Math.max(0,nose-topY,p.endX-tipX-p.gateW/2*Math.cos(theta));
    return {c,theta,gateZ,nose,topY,tipX,capture,throat,overlapAt,clickAt:0,falseClick:p.pivotY+p.gateL<=nose,
      springZ:gateZ+p.gateT+c,stopX:p.pivotX+p.gateW/2+c};
  }
  function pieces(p,d) {
    const outline=[[p.endX,p.footY],[p.shoulder,p.footY],[p.left,-p.shoulderY],[p.left,p.shoulderY+p.gap],[p.shoulder,p.top+p.gap],
      [p.endX,p.top+p.gap],[p.endX,p.innerTop+p.gap],[p.innerShoulder,p.innerTop+p.gap],
      [p.inner,p.innerY+p.gap],[p.inner,-p.innerY],[p.innerShoulder,-p.innerTop],[p.endX,-p.innerTop]];
    const foot=A.poly([[p.endX,p.footY],[p.noseX,p.footY],[p.noseX,p.footY+p.footL],[p.endX,p.footY+p.footL]]);
    // Bearing contour is centred on the pivot in the fixed foot.
    foot.holes.push(A.poly(Array.from({length:p.sides},(_,i)=>[p.pivotX+(p.pinR+d.c)*Math.cos(i*2*Math.PI/p.sides),p.pivotY+(p.pinR+d.c)*Math.sin(i*2*Math.PI/p.sides)])));
    const gate=A.poly([[-p.gateW/2,-p.gateHeel],[p.gateW/2,-p.gateHeel],[p.gateW/2,p.gateL],[-p.gateW/2,p.gateL]]);
    gate.holes.push(circle(p.pinR+d.c,p));
    const coil=circle(p.springR,p);coil.holes.push(circle(p.springInner,p));
    const nose=[A.cube(d.stopX-p.endX,p.noseL,p.t,p.endX,d.nose,0),
      A.cube(d.stopX-p.endX,p.noseL,p.t,p.endX,d.nose,d.gateZ+p.gateT+d.c),
      A.cube(p.stopW,p.noseL,d.gateZ+p.gateT+d.c+p.t,d.stopX,d.nose,0)];
    return [{part:1,tag:'C spine / open rope throat / hinge bearing',geos:[A.extrude(A.poly(outline),p.spineT),A.extrude(foot,p.t)],
      at:[0,0,0],explode:[0,0,-p.exLift]},
      {part:2,tag:'inward pivoting gate',geos:[A.extrude(gate,p.gateT).rotateZ(d.theta)],at:[p.pivotX,p.pivotY,d.gateZ],stage:1,
        explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:3,tag:'nose keeper / fork pocket / closing stop',geos:nose,at:[0,0,0],explode:[[0,p.exSide,0],[0,0,p.exLift]],stage:2},
      {part:4,tag:'bought torsion spring / rigid coil and legs',geos:[A.extrude(coil,p.springT),
        A.cube(p.pivotX-p.endX-p.springR+p.legW,p.legW,p.springT,p.endX-p.pivotX,-p.legW/2,0),
        A.cube(p.legW,p.leg,p.springT,p.springR-p.legW,0,0).rotateZ(d.theta)],at:[p.pivotX,p.pivotY,d.springZ],
        jump:true,explode:[[0,0,p.exLift],[-p.exSide,0,0]]},
      {part:5,tag:'separate hinge pin',geos:[A.extrude(circle(p.pinR,p),d.springZ+p.springT+p.legW)],at:[p.pivotX,p.pivotY,0],
        jump:true,explode:[[0,0,p.exLift],[p.exSide,0,0]]}];
  }
  function elevation(svg,p,d) {
    const xy=(x,y)=>`${150+x*4},${145-y*4}`;
    svg.innerHTML=`<path d="M ${xy(p.endX,p.footY+p.t)} H ${150+p.shoulder*4} L ${xy(p.left+p.t,-14)} V ${145-(14+p.gap)*4} L ${xy(p.shoulder,p.top+p.gap-p.t)} H ${150+p.noseX*4}" fill="none" stroke="var(--p3)" stroke-width="${p.gateW*4}"/>
      <rect x="${150+p.endX*4}" y="${145-(d.nose+p.noseL)*4}" width="${(d.stopX+p.stopW-p.endX)*4}" height="${p.noseL*4}" fill="var(--p6)"/>
      <line x1="${150+p.pivotX*4}" y1="${145-p.pivotY*4}" x2="${150+d.tipX*4}" y2="${145-(p.pivotY+p.gateL*Math.cos(d.theta))*4}" stroke="var(--p4)" stroke-width="${p.gateW*4}"/>
      <circle cx="${150+p.pivotX*4}" cy="${145-p.pivotY*4}" r="${p.springR*4}" fill="var(--p1)"/>
      <text x="8" y="16">LOAD ↕ along C spine · press gate inward ↶</text><text x="8" y="278">Nose capture ${d.capture.toFixed(2)} mm · opening ${d.throat.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Carabiner gate',eyebrow:'design-library / latches / carabiner-gate',
    blurb:'The gate closes into a forked nose. Its capture matters as much as the return spring. Printed parts have no life-safety rating.',
    meta:[['Row','L4-07 / M04'],['Use','teaching only'],['Force','unknown']],
    how:['Press Stroke to rotate the gate inward about the lower pin. The bought torsion spring returns it toward the nose stop.',
      'The gate tip sits between the fork cheeks. Nose setback changes the capture; the readout warns if it leaves a throat through which a rope could escape.',
      'The click is the return impact against the nose. A closing sound without capture is a false click; the model does not rate strength or rope size.',
      'Print the C spine and gate flat. Assemble spring and gate on a separate pin; split the nose fork for tooling instead of trapping its pocket. Keep bearing and nose faces free of flash.',
      'Spine --p3 Overture red PETG; gate --p4 Overture white PETG; nose --p6 Overture green PETG; spring --p1 Anycubic grey PETG; pin --p7 Anycubic clear PETG. Distinct roles expose the capture. A printed one carries no life-safety rating.'],
    public:{title:'Carabiner gate',eyebrow:'Moraine Works / latches / carabiner gate',
      blurb:'A pivot, a return spring and a captured nose make a closed loop.',meta:[['Rating','no life-safety rating'],['Force','unmeasured']],
      how:['The gate swings inward and returns on a torsion spring. Its tip closes between the nose cheeks.',
        'A nose setback can leave an escape opening. The capture and throat readouts describe the current geometry.',
        'The click occurs on return at the nose. It proves capture only if the gate still engages the fork.',
        'Print the spine and gate flat and assemble with a separate pin. This printed teaching piece has no life-safety rating.']},
    params:P,controls:[{key:'s',label:'Stroke — press gate inward',min:0,max:1,step:.01,note:'Rotation withdraws the gate tip from the nose.',affects:'all'},
      {key:'gap',label:'Nose setback',min:0,max:6,step:.25,unit:' mm',note:'Moves the nose away; warns when a rope escape gap opens.',affects:'all'},
      {key:'clr',label:'Bearing clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Per-face pin and fork clearance.',affects:'all'}],derive,
    readouts:(p,d)=>[['Gate-to-nose engagement',Math.max(0,d.capture).toFixed(2)+' mm',d.capture<=0?'warn':'ok'],
      ['Rope escape opening',d.throat>0?d.throat.toFixed(2)+' mm — rope could escape':'closed throat',d.throat>0?'warn':'ok'],
      ['Click vs overlap',`return 1→0: overlap ≈${d.overlapAt.toFixed(2)}, click 0`,d.falseClick?'warn':'ok'],
      ['Nose impact',d.falseClick?'FALSE CLICK — capture missing':p.s===0?'CLICK position — return only':'gate open',d.falseClick?'warn':'ok']],
    works: { touch: [['inward pivoting', 'nose keeper']], moves: ['inward pivoting'], stays: ['C spine', 'nose keeper', 'separate hinge'] },
    parts:[{n:1,name:'C spine',tok:'--p3'},{n:2,name:'Gate actuator',tok:'--p4'},{n:3,name:'Nose keeper',tok:'--p6'},
      {n:4,name:'Torsion spring',tok:'--p1'},{n:5,name:'Hinge pin',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[0,0,4],span:80,theta:.2,phi:.5},elevation,elevationBox:'0 0 330 290'
  });
})();
