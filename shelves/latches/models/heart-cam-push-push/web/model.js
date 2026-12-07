// M03 / L1-02 — cabinet push-to-open/ashtray heart-cam vocabulary, not a teardown.
// Choice: s0 holds at the cusp; s1 is released at the lower stop, ~5.18 mm off the island.
// Negative Stroke adds the closing cycle: -1→0 LEFT in; 0→1 RIGHT out, never retracing.
// Load -Y: carriage upper slot face → pin → cusp flanks → integral island / plate.
// L5-11 cam-drop: closing overlapAt ≈ -.08; clickAt 0; running clr .20 per face.
// Preload takes up slot play and seats the polygonal pin against both cusp flanks.
// Slotted carriage/pin stands in for the wire follower's lateral compliance; no flexure animation.
// Track is an INTERNAL UNDERCUT in a closed production plate: side action or split tool.
// Choice: section away the retaining roof to expose the groove; PL parallel to plate.
// Polygonal groove illustrates routing; production depth steps enforce one-way travel.
// Review stays in model/final response: the one-file restriction excludes a separate report.
(function () {
  const A=Atlas,P={s:0,open:0,clr:.2,w:36,h:48,base:2,depth:3,pin:1,head:1.6,
    carriageW:24,carriageH:6,carriageZ:7,carriageT:2,headT:1,anchorY:21,springX:15,springZ:11.5,springR:1,
    outerW:14,outerBottom:20,outerSide:-4,outerShoulder:12,outerRise:13,outerLobe:6,outerTop:18,outerCusp:12,
    innerW:6,innerBottom:12,innerSide:-3,innerShoulder:5,innerRise:8,innerLobe:3,innerTop:10,innerCusp:4,
    pathW:10,pathShoulder:9,pathSide:-4,pathRise:10,pathLobe:6,pathTop:14,pathLip:3,pathLipY:13,sides:40};
  function polygon(r,p) {return A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));}
  function contour(p,kind) {
    const o=kind==='outer',w=o?p.outerW:p.innerW,b=o?p.outerBottom:p.innerBottom,side=o?p.outerSide:p.innerSide,
      sh=o?p.outerShoulder:p.innerShoulder,rise=o?p.outerRise:p.innerRise,l=o?p.outerLobe:p.innerLobe,top=o?p.outerTop:p.innerTop,cusp=o?p.outerCusp:p.innerCusp;
    return [[0,-b],[-w,side],[-sh,rise],[-l,top],[0,cusp],[l,top],[sh,rise],[w,side]];
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),r=p.pin+c,slope=(p.innerTop-p.innerCusp)/p.innerLobe;
    const cusp=p.innerCusp+p.pin*Math.max(...Array.from({length:p.sides},(_,i)=>{
      const a=i*2*Math.PI/p.sides;return slope*Math.cos(a)-Math.sin(a);
    }));
    const rest=-p.outerBottom+r*Math.hypot(p.outerW,p.outerBottom+p.outerSide)/p.outerW;
    const path=[[0,0,rest],[.2,-p.pathW,p.pathSide],[.3,-p.pathShoulder,p.pathRise],[.35,-p.pathLobe,p.pathTop],
      [.4,-p.pathLip,p.pathLipY],[.5,0,cusp],[.6,p.pathLip,p.pathLipY],[.65,p.pathLobe,p.pathTop],
      [.7,p.pathShoulder,p.pathRise],[.85,p.pathW,p.pathSide],[1,0,rest]].map(([s,x,y])=>[2*s-1,x,y]);
    let j=1;while(j<path.length-1&&p.s>path[j][0])j++;
    const a=path[j-1],b=path[j],t=(p.s-a[0])/(b[0]-a[0]),x=a[1]+(b[1]-a[1])*t,y=a[2]+(b[2]-a[2])*t;
    const overlapAt=-.2+.2*(p.pathLipY-(p.innerTop-p.pin))/(p.pathLipY-cusp),clickAt=0;
    return {c,r,cusp,rest,path,x,y,overlapAt,clickAt,falseClick:clickAt<overlapAt,
      spring:p.anchorY-y-p.carriageH/2,wall:p.w/2-p.outerW,clearance:-p.innerBottom-y-p.pin};
  }
  function pieces(p,d) {
    const outer=A.poly([[-p.w/2,-p.h/2],[p.w/2,-p.h/2],[p.w/2,p.h/2],[-p.w/2,p.h/2]]);
    outer.holes.push(A.poly(contour(p,'outer')));
    const body=[A.cube(p.w,p.h,p.base,-p.w/2,-p.h/2,0),A.extrude(outer,p.depth,p.base),
      A.cube(2*p.springR+2*d.c,p.carriageH/2,p.springZ+p.springR-p.base,p.springX-p.springR-d.c,p.anchorY,p.base)];
    const carriage=[];
    for(const sign of [-1,1]) carriage.push(A.cube(p.carriageW,p.carriageH/2-p.pin-(sign<0?2*d.c:0),p.carriageT,-p.carriageW/2,
      sign>0?p.pin:-p.carriageH/2,p.carriageZ));
    carriage.push(A.cube(p.springX+p.carriageH/2-p.carriageW/2,p.carriageH,p.carriageT,p.carriageW/2,-p.carriageH/2,p.carriageZ),
      A.cube(2*p.springR+2*d.c,p.carriageH/2,p.springZ+p.springR-p.carriageZ-p.carriageT,
        p.springX-p.springR-d.c,0,p.carriageZ+p.carriageT));
    const follower=[A.extrude(polygon(p.pin,p),p.carriageZ+p.carriageT-p.base,p.base+d.c),
      A.extrude(polygon(p.head,p),p.headT,p.carriageZ+p.carriageT+d.c)];
    const spring=A.extrude(polygon(p.springR,p),d.spring).rotateX(Math.PI/2).translate(p.springX,p.anchorY,p.springZ);
    return [{part:1,tag:'track plate / sectioned outer wall',geos:body,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'slotted push carriage',geos:carriage,at:[0,d.y,p.open],stage:1,explode:[0,0,p.carriageZ+p.depth]},
      {part:3,tag:'captive follower pin',geos:follower,at:[d.x,d.y,p.open],jump:true,explode:[[0,0,p.carriageZ+p.carriageT+p.headT],[-p.w,0,0]]},
      {part:4,tag:'heart island / cusp keeper',geos:[A.extrude(A.poly(contour(p,'inner')),p.depth,p.base)],at:[0,0,0],stage:2,explode:[[0,0,p.base+p.depth],[0,-(p.h/2+p.innerBottom),0]]},
      {part:5,tag:'return spring envelope',geos:[spring],at:[0,0,p.open],explode:[p.w/2+p.springR,0,0]}];
  }
  function elevation(svg,p,d) {
    const pts=xs=>xs.map(([x,y])=>`${150+x*4},${125-y*4}`).join(' ');
    svg.innerHTML=`<rect x="${150-p.w*2}" y="${125-p.h*2}" width="${p.w*4}" height="${p.h*4}" fill="var(--p3)"/>
      <polygon points="${pts(contour(p,'outer'))}" fill="var(--stage)"/><polygon points="${pts(contour(p,'inner'))}" fill="var(--p6)"/>
      <polyline points="${pts(d.path.map(q=>q.slice(1)))}" fill="none" stroke="var(--muted)" stroke-dasharray="3 3"/>
      <circle cx="${150+d.x*4}" cy="${125-d.y*4}" r="${p.pin*4}" fill="var(--p5)"/>
      <line x1="${150-p.carriageW*2}" y1="${125-d.y*4}" x2="${150+p.carriageW*2}" y2="${125-d.y*4}" stroke="var(--p4)" stroke-width="2"/>
      <text x="8" y="16">PLAN · LEFT IN → CUSP → RIGHT OUT</text><text x="220" y="180">load ↓ −Y</text>
      <text x="8" y="243">${p.s===0?'CLICK / CUSP HOLDS':p.s<0?'closing / left branch':p.s===1?'RELEASED':'release / right branch'} · spring ${d.spring.toFixed(1)} mm</text>`;
  }
  Atlas.run({title:'Heart-cam push-push',eyebrow:'design-library / latches / heart-cam-push-push',
    blurb:'A captive follower traces a heart-shaped groove: up the first branch, into the cusp, then down the other branch to release.',
    meta:[['Row','L1-02 / M03'],['Track','internal undercut, roof sectioned'],['Force','unknown']],
    how:['Stroke 0 starts held in the cusp; 0 to 1 presses and releases down the right branch. The extra -1 to 0 range shows closing up the left branch and dropping into the cusp.',
      'The captive pin slides laterally in the actuator carriage, an idealisation of the wire follower. Preload seats the upper slot face against the pin. The retaining roof and carriage guides are sectioned away.',
      'Production groove depth steps enforce one-way routing. This display prescribes that route and does not simulate impacts or contact forces.',
      'Print the plate flat, groove upward, and the carriage on its broad face. Watch ridge burrs at the cusp. A one-piece closed groove needs side action; an open plate plus separate roof avoids it. Parting lies parallel to the plate, off the cusp bearing flanks.',
      'Plate --p3 Overture red PETG; carriage --p4 Overture white PETG; follower --p5 Overture green PETG; cusp --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG display envelope. The island is integral with the plate floor.'],
    public:{title:'Heart-cam latch',eyebrow:'Moraine Works / latches / heart cam',
      blurb:'A groove chooses a different return path after each push.',meta:[['Mechanism','cardioid track'],['Force','unmeasured']],
      how:['Stroke 0 is held at the cusp; 0 to 1 releases along the right branch. The extra -1 to 0 range shows closing along the left branch.',
        'A slotted carriage and pin represent the wire follower allowing lateral travel while the return spring acts along the push axis. The carriage guides are sectioned away.',
        'The track retaining roof is sectioned away. A production closed groove is an internal undercut and uses depth steps to select the route.',
        'Print the plate with its groove upward. Keep the cusp free of burrs; the model explains geometry without assigning a spring rate.']},
    params:P,controls:[{key:'s',label:'Stroke — 0 held; 1 released',min:-1,max:1,step:.01,note:'-1 to 0: close on left branch. 0 to 1: press and release on right branch. Fractions describe sequence, not linear displacement.',affects:'all'},
      {key:'open',label:'Open — view only',min:0,max:14,step:1,note:'Lift the carriage, follower and spring from the plate.',affects:'all'},
      {key:'clr',label:'Pin clearance per face',min:.05,max:.35,step:.05,unit:' mm',note:'Running fit and lower-stop clearance; preload takes up play at the cusp.',affects:'all'}],derive,
    readouts:(p,d)=>[['Click vs overlap',`closing: overlap ${d.overlapAt.toFixed(2)}, click ${d.clickAt.toFixed(2)}`,d.falseClick?'warn':'ok'],
      ['Cusp detent',d.falseClick?'FALSE CLICK':p.s===d.clickAt?'CLICK / HELD':p.s<0?'closing on left branch':p.s===1?'RELEASED':'releasing on right branch',d.falseClick?'warn':'ok'],
      ['Released island gap',d.clearance>0?d.clearance.toFixed(2)+' mm below island':'pin alongside island',p.s===1&&d.clearance<=d.c?'warn':'ok'],
      ['Return-stop / cusp separation',(d.cusp-d.rest).toFixed(2)+' mm','ok'],
      ['Spring length',d.spring.toFixed(2)+' mm; rate unknown',d.spring<=0?'warn':'ok'],
      ['Remaining plate wall',d.wall.toFixed(2)+' mm',d.wall<2?'warn':'ok'],['Assembly','from open face, then retaining roof','ok']],
    works: { touch: [['slotted', 'captive'], ['captive', 'heart']], moves: ['slotted', 'captive', 'return'], stays: ['track', 'heart'] },
    parts:[{n:1,name:'Grooved housing plate',tok:'--p3'},{n:2,name:'Push carriage',tok:'--p4',opacity:.6},
      {n:3,name:'Follower pin',tok:'--p5'},{n:4,name:'Integral heart island / cusp',tok:'--p6'},
      {n:5,name:'Return spring',tok:'--p1'}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[0,0,4],span:72,theta:-.7,phi:.55},elevation,elevationBox:'0 0 350 260'
  });
})();
