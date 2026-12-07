// L1-10 — see-saw side button, side-click pen exemplar; chosen coupon, not client dimensions.
// Choice: two mating housing shells enclose a rectangular stem bore and a side rocker window.
// Outside -X: press +X above the Y trunnions; the integral hook below withdraws -X.
// Load -Z: stem notch ceiling bears on the hook top, then trunnions/bearing walls.
// This load urges release: spring preload resists that torque; holding force is unknown.
// Hook side lands strike body seats on spring RETURN; no separate L5-14 flexure is claimed.
// Real rigid pivot; spring cylinder is a clearance envelope whose length tracks compression.
// Defaults: bore/pin clearance .20 per face; overlapAt ≈ .46, clickAt 0 on return (1→0).
// Overlap is restored before the return impact; press stroke has no click event.
// Mould route: shells split at Y=0, draw ±Y; separate rocker, PL through its broad mid-plane.
// Bore half-channels and axial bearing holes open to draw: no side action; keep flash off lands.
// Teaching section: omit the near (-Y) shell throughout the stroke to expose the see-saw.
(function () {
  const A = Atlas, P = { s: 0, open: 0, clr: .20, angle: 24, width: 6, arm: 10,
    pivot: 20, pin: 2, pinLength: 3, wall: 3, reach: 6, hook: 3, pad: 7,
    padOut: 4, beam: 3, keeperX: 4, shoulder: 6, stem: 3, stemWidth: 4,
    stemLow: -8, stemHigh: 24, notchLow: 4, guideLow: 3, windowTop: 14,
    guideTop: 17, guideWall: 1.5, springR: 1.3, springFree: 16,
    seat: 14, withdraw: 15, samples: 64 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const circle = r => A.poly(Array.from({length:P.samples}, (_,i) => [r*Math.cos(i*2*Math.PI/P.samples),r*Math.sin(i*2*Math.PI/P.samples)]));
  const rect = (x0,z0,x1,z1) => [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  function profile(pts,w,y) { return A.extrude(A.poly(pts),w).rotateX(Math.PI/2).translate(0,y+w,0); }
  function derive(p) {
    const a=p.angle*Math.PI/180, c=Math.max(.05,p.clr), theta=a*p.s;
    const threshold=x=>(Math.acos(x/Math.hypot(p.reach,p.arm))-Math.atan2(p.arm,p.reach))/a;
    const overlapAt=threshold(p.keeperX), clearAt=threshold(p.keeperX-c);
    const springStart=(1.5*p.pad+p.springR)*Math.tan(theta)+c;
    return { c,theta,overlapAt,clearAt,clickAt:0,overlap:p.reach*Math.cos(theta)-p.arm*Math.sin(theta)-p.keeperX,
      drop:p.withdraw*clamp((p.s-clearAt)/(1-clearAt)), springStart, springLength:p.seat-springStart,
      falseClick:overlapAt<=0, boreL:p.keeperX-c, boreR:p.keeperX+p.shoulder+c,
      boreY:p.stemWidth/2+c, cavityY:p.width/2+c, landZ:p.pivot-p.arm,
      roof: p.pivot+Math.hypot(2*p.pad,p.padOut)+c,
      endMargin:p.keeperX-p.reach*Math.cos(a)+p.arm*Math.sin(a) };
  }
  function pieces(p,d) {
    const w=p.width, t=p.beam, z=p.pivot, out=[];
    // Show only the far shell; the near shell is omitted for an unobstructed teaching section.
    for(const side of [1]) {
      const sh=A.poly(rect(-p.padOut,0,p.seat+p.wall,d.roof+p.wall));
      // Bearing hole lies in the X/Z profile, centred on the real pivot.
      sh.holes.push(A.poly(Array.from({length:p.samples},(_,i)=>[Math.cos(i*2*Math.PI/p.samples)*(p.pin+d.c),z+Math.sin(i*2*Math.PI/p.samples)*(p.pin+d.c)])));
      sh.holes.push(A.poly(rect(-p.padOut+p.wall,p.notchLow,d.boreR,p.windowTop)));
      const y=(lo,hi)=>side>0?lo:-hi;
      const geos=[A.extrude(sh,p.wall).rotateX(Math.PI/2).translate(0,y(d.cavityY,d.cavityY+p.wall)+p.wall,0)];
      const box=(x0,x1,lo,hi,z0,z1)=>geos.push(A.cube(x1-x0,hi-lo,z1-z0,x0,y(lo,hi),z0));
      box(p.seat,p.seat+p.wall,0,d.cavityY,0,d.roof+p.wall);
      box(-p.padOut,p.seat,0,d.cavityY,d.roof,d.roof+p.wall);
      box(-p.padOut,d.boreL,0,d.cavityY,0,p.guideLow);
      box(d.boreR,p.seat,0,d.cavityY,0,p.stemHigh+d.c);
      box(d.boreL-p.guideWall,d.boreL,0,d.cavityY,p.windowTop,p.guideTop);
      for(const [lo,hi] of [[0,p.notchLow],[p.windowTop,p.stemHigh+d.c]])
        box(d.boreL,d.boreR,d.boreY,d.cavityY,lo,hi);
      // Hook side lands hit these ceilings at rest, outside the narrower stem's path.
      box(p.keeperX,p.reach,d.boreY,d.cavityY,d.landZ,p.guideTop);
      out.push({part:1,tag:side>0?'housing / far shell':'housing / near shell',geos,at:[0,side*p.open,0],explode:[0,0,0]});
    }
    const rot=g=>g.rotateY(d.theta).translate(0,0,z);
    const rocker=[rot(A.cube(t,w,p.arm+p.pad,-t/2,-w/2,-p.arm)),
      rot(A.cube(p.padOut,w,p.pad,-p.padOut,-w/2,p.pad))];
    for(const side of [-1,1]) rocker.push(A.extrude(circle(p.pin),p.pinLength+d.c).rotateX(Math.PI/2)
      .translate(0,side>0?w/2+d.c+p.pinLength:-w/2,z));
    const hk=rot(profile(rect(-t/2,-p.arm-p.hook,p.reach,-p.arm),w,-w/2));
    const stemProfile=[[p.keeperX,p.stemLow],[p.keeperX+p.shoulder,p.stemLow],
      [p.keeperX+p.shoulder,p.stemHigh],[p.keeperX,p.stemHigh],
      [p.keeperX,d.landZ],[p.keeperX+p.shoulder-p.stem,d.landZ],
      [p.keeperX+p.shoulder-p.stem,p.notchLow],[p.keeperX,p.notchLow]];
    const spring=A.extrude(circle(p.springR),d.springLength).rotateY(Math.PI/2).translate(d.springStart,0,z+1.5*p.pad);
    return out.concat([{part:2,tag:'rocker / pad / trunnions',geos:rocker,at:[0,0,0],
      explode:[[0,-(w/2+d.c+p.pinLength+d.cavityY+p.wall+p.open+12),0],[-(p.seat+p.padOut+12),0,0]],jump:true},
      {part:3,tag:'integral hook',geos:[hk],at:[0,0,0],
        explode:[[0,-(w/2+d.c+p.pinLength+d.cavityY+p.wall+p.open+12),0],[-(p.seat+p.padOut+12),0,0]],jump:true},
      {part:4,tag:'notched sliding stem',geos:[profile(stemProfile,p.stemWidth,-p.stemWidth/2)],at:[0,0,-d.drop],
        explode:[[0,0,-(p.stemHigh-d.drop+12)],[p.seat+p.wall+12,0,0]],stage:1},
      {part:5,tag:'compression spring envelope',geos:[spring],at:[0,-p.open,0],
        explode:[[-(p.seat+p.padOut+12),0,0],[0,d.cavityY+p.wall+p.springR+p.open+12,0]],stage:1}]);
  }
  function elevation(svg,p,d) {
    const poly=(pts,tok)=>`<polygon points="${pts.map(([x,z])=>`${80+x*4},${190-z*4}`).join(' ')}" fill="var(${tok})"/>`;
    const rr=pts=>pts.map(([x,z])=>[x*Math.cos(d.theta)+z*Math.sin(d.theta),p.pivot+z*Math.cos(d.theta)-x*Math.sin(d.theta)]);
    const box=(x0,z0,x1,z1,tok='--p3')=>poly(rect(x0,z0,x1,z1),tok);
    svg.innerHTML=box(-p.padOut,0,d.boreL,p.guideLow)+box(d.boreR,0,p.seat,p.stemHigh+d.c)+
      box(d.boreL-p.guideWall,p.windowTop,d.boreL,p.guideTop)+
      box(p.seat,0,p.seat+p.wall,d.roof+p.wall)+box(-p.padOut,d.roof,p.seat,d.roof+p.wall)+
      poly(rr(rect(-p.beam/2,-p.arm,p.beam/2,p.pad)),'--p4')+
      poly(rr(rect(-p.padOut,p.pad,0,2*p.pad)),'--p4')+
      poly(rr(rect(-p.beam/2,-p.arm-p.hook,p.reach,-p.arm)),'--p5')+
      box(p.keeperX,p.stemLow-d.drop,p.keeperX+p.shoulder,p.notchLow-d.drop,'--p6')+
      box(p.keeperX+p.shoulder-p.stem,p.notchLow-d.drop,p.keeperX+p.shoulder,d.landZ-d.drop,'--p6')+
      box(p.keeperX,d.landZ-d.drop,p.keeperX+p.shoulder,p.stemHigh-d.drop,'--p6')+
      box(d.springStart,p.pivot+1.5*p.pad-p.springR,p.seat,p.pivot+1.5*p.pad+p.springR,'--p1')+
      `<circle cx="80" cy="${190-p.pivot*4}" r="${p.pin*4}" fill="var(--p4)"/><text x="8" y="18">SECTION · PAD → +X</text><text x="170" y="205">load ↓ −Z</text><text x="8" y="285">${d.overlap>0?'HOLDING':'RELEASED'} · return CLICK at s=0</text>`;
  }
  Atlas.run({
    title:'Rocker side button',eyebrow:'design-library / latches / rocker-side-button',
    blurb:'Press the pad above the trunnions. The integral hook below them swings out of the sliding stem shoulder.',
    meta:[['Row','L1-10 / M01'],['Dimensions','chosen coupon'],['Force','unknown']],
    how:['The notch ceiling bears on the upper hook land under a downward stem load. That load urges release; spring preload limits retention, and the force is unknown.',
      'Fit the notched stem in the rectangular bore, seat the spring behind the pad, and close the two housing shells around the trunnions.',
      'The near housing shell is omitted to expose the rocker, trunnions and hook-to-stem contact throughout Stroke. Open separates the pieces along the pin axis; the hook is integral with the rocker.',
      'Print each shell on its outer cheek, cavity up; print the rocker on its broad side. Keep support scars, flash and elephant foot off the bore, trunnions and hook land.',
      'Body --p3: Overture red PETG; rocker --p4 and integral hook --p5: Overture white PETG. Keeper --p6: Overture green PETG. Spring --p1: Anycubic grey PETG display placeholder; use a bought spring.'],
    public:{title:'Rocker side button',eyebrow:'Moraine Works / latches / rocker side button',
      blurb:'A real pivot separates thumb input from the holding shoulder.',meta:[['Mechanism','see-saw'],['Force','unmeasured']],
      how:['The near housing shell is omitted so the pivot and hook-to-stem contact remain exposed. The pad is above the pivot and the hook below it. Pressing inward withdraws the hook.',
        'The stem loads the upper hook face; holding capacity depends on spring preload and is unmeasured. On return, the hook side lands strike housing seats after overlap is restored.',
        'Two housing shells form the stem bore and capture the trunnions. Print shells cavity up and the rocker on its broad side; inspect guide and bearing fits.',
        'The catch and actuator are regions of one rigid piece. The spring cylinder represents its occupied length, not a calculated rate.']},
    params:P,controls:[
      {key:'s',label:'Stroke',min:0,max:1,step:.01,note:'Press the pad, then withdraw the stem after clearance.',affects:'all'},
      {key:'open',label:'Open — view only',min:0,max:15,step:1,unit:' mm',note:'Separate parts along Y for inspection.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Radial bearing clearance and rectangular stem bore clearance per face.',affects:'all'},
      {key:'angle',label:'Rocker travel',min:20,max:28,step:1,unit:'°',note:'Rotation around the trunnions.',affects:'all'}],derive,
    readouts:(p,d)=>[['Hook overlap',d.overlap.toFixed(2)+' mm',d.overlap>0?'ok':''],
      ['Full release margin',d.endMargin.toFixed(2)+' mm',d.endMargin<d.c?'warn':'ok'],
      ['Click vs overlap',`return 1→0: overlap ${d.overlapAt.toFixed(2)}, click ${d.clickAt.toFixed(2)}`,d.falseClick?'warn':'ok'],
      ['Seat impact',d.falseClick?'FALSE CLICK':p.s===0?'CLICK position — return only':'quiet while pressing',d.falseClick?'warn':'ok'],
      ['Stem withdrawal',`starts at ${d.clearAt.toFixed(2)} after ${d.c.toFixed(2)} mm clearance`,d.clearAt>=1?'warn':'ok'],
      ['Bore / stem',`${(p.shoulder+2*d.c).toFixed(2)} × ${(p.stemWidth+2*d.c).toFixed(2)} / ${p.shoulder} × ${p.stemWidth} mm`,'ok'],
      ['Fit per face',d.c.toFixed(2)+' mm; guide wall '+p.guideWall.toFixed(2)+' mm','ok'],
      ['Spring compression', (p.springFree-d.springLength).toFixed(2)+' mm envelope; force unknown',d.springLength<=0?'warn':'ok']],
    works: { touch: [['integral hook', 'notched sliding stem'], ['integral hook', 'housing / far']], moves: ['rocker', 'integral hook', 'notched sliding stem'], stays: ['housing / far'] },
    parts:[{n:1,name:'Housing shells / bore / seats',tok:'--p3',qty:2},{n:2,name:'Rocker pad and trunnions',tok:'--p4',qty:1},
      {n:3,name:'Hook — region of rocker',tok:'--p5',qty:0},{n:4,name:'Notched keeper stem',tok:'--p6',qty:1},
      {n:5,name:'Compression spring',tok:'--p1',qty:1}].map(x=>({...x,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[5,0,19],span:66,theta:-.85,phi:1.1},elevation,elevationBox:'0 0 300 300'
  });
})();
