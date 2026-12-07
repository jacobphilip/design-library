// M06 / L3-06 — Dzus / Camloc formed-wire receptacle vocabulary; quarter-turn coupon.
// The formed WIRE SPRING is BOUGHT; do not replace it with a moulded load-bearing spring.
// Panel pull +Z → stud head → spiral cam upper faces → wire → receptacle feet/frame.
// Locked cam is behind the wire's over-centre crest; release turns +90°, then lifts clear.
// Click is cam crossing over-centre PAST THE WIRE on locking, not the handle hitting a stop.
// Reverse locking stroke: overlapAt about .91, clickAt .17, after the .28 crest.
// Cam groove roof and receptacle front are sectioned away; bore and viewing window are real.
// Wire arms are rigid chord segments (a stand-in for bending); feet sit on the floor and side walls at clr.
// Default .20 radial cam-passage clearance; wire diameter 2.4 mm; force and spring rate unknown.
// Handle splits across its broad face; spiral undercuts require split machining/tooling, not axial stripping.
(function () {
  const A=Atlas,P={s:0,clr:.2,panelW:46,panelD:28,panelZ:20,panelT:3,wall:3,base:3,
    shaftR:4,shaftZ:15,headR:13,headT:4,headBase:2,slotW:2,camInner:6,camOuter:10,camBase:5,camLow:8,camPeak:11,
    camStart:-70,camEnd:20,camStep:5,crest:-25,pocket:-10,braceAngle:45,braceW:2.4,braceR:4.5,
    wireR:1.2,wireHalf:11,wireKnee:15,wireFoot:18,wireFootZ:5.6,wireRise:4,
    turn:90,lift:9,liftAt:.98,click:.17,sides:32,exLift:40,exSide:55};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const circle=(r,p)=>A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));
  function sector(ri,ro,a,b) {
    const pts=[];for(const [r,angles] of [[ro,[a,(a+b)/2,b]],[ri,[b,(a+b)/2,a]]])
      for(const q of angles)pts.push([r*Math.cos(q*Math.PI/180),r*Math.sin(q*Math.PI/180)]);
    return A.poly(pts);
  }
  function camBands(p) {
    return Array.from({length:Math.round((p.camEnd-p.camStart)/p.camStep)},(_,i)=>{
      const a=p.camStart+i*p.camStep,b=a+p.camStep,q=(a+b)/2;
      const height=q<p.crest?p.camLow+(p.camPeak-p.camLow)*clamp((q-p.camStart)/(p.crest-p.camStart)):
        p.camLow+(p.camPeak-p.camLow)*clamp((p.pocket-q)/(p.pocket-p.crest));
      return {a,b,height};
    });
  }
  function wirePts(p,d){
    const z0=p.base+p.clr,x0=p.panelW/2-p.wall-p.wireR-p.clr;
    return [[-x0,z0],[-x0,p.wireFootZ],[-p.wireKnee,d.wireZ+p.wireRise],[-p.wireHalf,d.wireZ],
      [p.wireHalf,d.wireZ],[p.wireKnee,d.wireZ+p.wireRise],[x0,p.wireFootZ],[x0,z0]];
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),degrees=p.turn*p.s,angle=degrees*Math.PI/180,
      half=Math.asin(p.wireR/p.camInner)*180/Math.PI,bands=camBands(p),
      touching=bands.filter(q=>q.a+degrees<half&&q.b+degrees>-half),
      top=touching.length?Math.max(...touching.map(q=>q.height)):p.camLow,
      wireZ=top+p.wireR,overlapAt=(-p.camStart+half)/p.turn,clickAt=p.click;
    return {c,angle,degrees,bands,wireZ,overlapAt,clickAt,falseClick:clickAt>=overlapAt,
      lift:p.lift*clamp((p.s-p.liftAt)/(1-p.liftAt)),held:touching.length>0,crestAt:-p.crest/p.turn};
  }
  function pieces(p,d) {
    const plate=A.poly([[-p.panelW/2,-p.panelD/2],[p.panelW/2,-p.panelD/2],[p.panelW/2,p.panelD/2],[-p.panelW/2,p.panelD/2]]);
    plate.holes.push(circle((p.camOuter+d.c)/Math.cos(Math.PI/p.sides),p));
    const frame=[A.extrude(plate,p.panelT,p.panelZ),A.cube(p.panelW,p.panelD,p.base,-p.panelW/2,-p.panelD/2,0),
      A.cube(p.panelW,p.wall,p.panelZ-p.base,-p.panelW/2,p.panelD/2-p.wall,p.base)];
    for(const sign of [-1,1])frame.push(A.cube(p.wall,p.panelD,p.panelZ-p.base,
      sign>0?p.panelW/2-p.wall:-p.panelW/2,-p.panelD/2,p.base));
    const stud=[A.extrude(circle(p.shaftR,p),p.panelZ+p.panelT-p.shaftZ,p.shaftZ),
      A.extrude(circle(p.headR,p),p.headBase,p.panelZ+p.panelT)];
    const slotAngle=Math.asin(p.slotW/(2*p.headR));
    for(const sign of [-1,1]){
      const cap=Array.from({length:p.sides+1},(_,i)=>{const a=slotAngle+i*(Math.PI-2*slotAngle)/p.sides;
        return [p.headR*Math.cos(a),sign*p.headR*Math.sin(a)];});
      stud.push(A.extrude(A.poly(cap),p.headT-p.headBase,p.panelZ+p.panelT+p.headBase));
    }
    const cams=[];
    for(const side of [0,180]){
      for(const q of d.bands)cams.push(A.extrude(sector(p.camInner,p.camOuter,q.a+side,q.b+side),q.height-p.camBase,p.camBase));
      cams.push(A.extrude(sector(p.shaftR,p.camOuter,p.camEnd+side,p.braceAngle+side),p.camLow-p.camBase,p.camBase));
      stud.push(A.cube(p.camOuter-p.braceR,p.braceW,p.shaftZ-p.camLow,p.braceR,-p.braceW/2,p.camLow).rotateZ((p.braceAngle+side)*Math.PI/180));
      stud.push(A.cube(p.braceR,p.braceW,p.braceW,0,-p.braceW/2,p.shaftZ).rotateZ((p.braceAngle+side)*Math.PI/180));
    }
    const points=wirePts(p,d),wire=[];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
      wire.push(A.extrude(circle(p.wireR,p),Math.hypot(dx,dz)).rotateY(Math.atan2(dx,dz)).translate(a[0],0,a[1]));
    }
    return [{part:1,tag:'panel and receptacle body / stud bore / front window',geos:frame,at:[0,0,0],jump:true,stage:2,
      explode:[[0,-p.exSide,0],[0,0,-p.exLift]]},
      {part:2,tag:'quarter-turn head / stud shaft / prongs',geos:stud.map(g=>g.rotateZ(d.angle)),at:[0,0,d.lift],jump:true,stage:1,
        explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:3,tag:'spiral cam / over-centre pocket',geos:cams.map(g=>g.rotateZ(d.angle)),at:[0,0,d.lift],jump:true,stage:1,
        explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:4,tag:'bought formed W wire spring',geos:wire,at:[0,0,0],jump:true,stage:0,
        explode:[[0,-p.exSide,0],[-p.exSide,0,0]]}];
  }
  function elevation(svg,p,d) {
    const pts=wirePts(p,d);
    svg.innerHTML=`<path d="M 35 220 V ${220-p.panelZ*6} H 310 V 220 Z" fill="none" stroke="var(--p3)" stroke-width="${p.wall*6}"/>
      <rect x="${172-p.shaftR*6}" y="${220-(p.panelZ+p.panelT+d.lift)*6}" width="${p.shaftR*12}" height="${(p.panelZ+p.panelT-p.shaftZ)*6}" fill="var(--p4)"/>
      <rect x="${172-p.headR*6}" y="${220-(p.panelZ+p.panelT+p.headT+d.lift)*6}" width="${p.headR*12}" height="${p.headT*6}" fill="var(--p4)"/>
      <path d="M ${172-p.camOuter*6} ${220-(d.wireZ-p.wireR+d.lift)*6} H ${172+p.camOuter*6}" stroke="var(--p5)" stroke-width="${p.wall*6}"/>
      <polyline points="${pts.map(([x,z])=>`${172+x*6},${220-z*6}`).join(' ')}" fill="none" stroke="var(--p1)" stroke-width="${p.wireR*12}"/>
      <text x="8" y="16">PANEL LOAD ↑ +Z · stud turns ${d.degrees.toFixed(0)}° ↻</text><text x="8" y="250">${d.held?'Wire over cam':'Cam clear of wire'} · bought formed W spring</text>`;
  }
  Atlas.run({title:'Dzus quarter-turn',eyebrow:'design-library / latches / dzus-quarter-turn',
    blurb:'A spiral cam turns below a bought formed-wire spring, crosses over-centre and parks behind it.',
    meta:[['Row','L3-06 / M06'],['Receptacle','bought wire'],['Force','unknown']],
    how:['Turn Stroke through 90 degrees to release. The wire follows the spiral cam crest; after the cam clears it, the stud lifts. Reverse the stroke to lock.',
      'The click is the cam crossing over-centre past the wire and dropping into the locked pocket. It is not a handle-stop click. The spring and receptacle are bought hardware.',
      'The front wall and cam groove roof are sectioned away. The stud passes through an actual panel bore; the wire spans below it between fixed feet.',
      'Wire segments change chord angles to represent bending; no spring rate or force is calculated. Print the frame base down and split the cam through its axis; a spiral undercut cannot strip axially.',
      'Panel/frame --p3 Overture red PETG; head/stud --p4 Overture white PETG; cam --p5 Overture green PETG; wire --p1 Anycubic grey PETG display geometry. Distinct cam colour makes its passage over the bought wire visible.'],
    public:{title:'Dzus quarter-turn',eyebrow:'Moraine Works / latches / Dzus quarter-turn',
      blurb:'A quarter-turn captures a panel against a formed-wire receptacle.',meta:[['Spring','bought formed wire'],['Force','unmeasured']],
      how:['The stud turns through a quarter-turn and lifts after its cam clears the wire. Reverse the motion to lock.',
        'The locking click is the cam passing over-centre beyond the wire, after overlap has been established.',
        'A front section exposes the spring and spiral cam inside the receptacle. Wire chords approximate bending without calculating a spring rate.',
        'Print the frame base down and split the cam for fabrication. Buy the formed-wire spring; do not substitute a moulded structural spring.']},
    params:P,controls:[{key:'s',label:'Stroke — quarter-turn unlock',min:0,max:1,step:.01,note:'Turn the spiral cam past the wire, then lift clear; reverse to click locked.',affects:'all'},
      {key:'clr',label:'Cam insertion bore clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Radial clearance for the cam to pass the panel bore.',affects:'all'}],derive,
    readouts:(p,d)=>[['Stud turn',d.degrees.toFixed(1)+'° / 90°','ok'],['Wire capture',d.held?'wire above cam — retained':'cam clear — released','ok'],
      ['Click vs overlap',`locking 1→0: overlap ${d.overlapAt.toFixed(2)}, click ${d.clickAt.toFixed(2)}`,d.falseClick?'warn':'ok'],
      ['Over-centre event',d.falseClick?'FALSE CLICK':Math.abs(p.s-d.clickAt)<.011?'CLICK — locking past wire':`crest at ${d.crestAt.toFixed(2)}; pocket at 0`,d.falseClick?'warn':'ok'],
      ['Wire centre',d.wireZ.toFixed(2)+' mm; spring rate unknown','ok'],['Procurement','BUY formed-wire spring / receptacle','ok']],
    works: { touch: [['spiral', 'bought'], ['quarter-turn', 'panel'], ['bought', 'panel']], moves: ['quarter-turn', 'spiral'], stays: ['panel'] },
    parts:[{n:1,name:'Panel and receptacle frame',tok:'--p3'},{n:2,name:'Stud actuator',tok:'--p4'},
      {n:3,name:'Integral spiral cam',tok:'--p5'},{n:4,name:'Bought wire spring',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[0,0,12],span:70,theta:-1.4,phi:1.25},elevation,elevationBox:'0 0 345 270'
  });
})();
