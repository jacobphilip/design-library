// L4-04 — trigger-and-pawl; ratchet strap / caulk gun, a schematic coupon.
// Load −X: the rack's steep left tooth face bears on the matching pawl nose.
// Choice: skeletal single-cheek frame; coarse 5 mm teeth; deeply seated hooked pawl.
// A real pivot rotates; no flexure stand-in. Bought spring shown as its envelope.
// Release first cams the rack slightly +X against load, then permits −X withdrawal.
// Defaults: clr .20 mm; 3.70 mm engagement; overlapAt ≈ .23; clickAt 0 on RETURN.
// Click L5-08: pawl reseating after overlap; release itself is quiet.
// Back-drive warning uses the contact normal's moment about the pivot, not a force.
// Mould: rack/pawl/trigger draw Y, PL at profile rim, off contact lands (L7-02).
// Frame's opposed guide lips trap a Y core: side action or split frame (L7-03).
// Review stays in the response: the brief permits changing only this model file.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: .20, hl: 52, hh: 32, wall: 2.6, floorT: 3.2,
    rw: 8, rH: 3.5, rL: 80, th: 5, pitch: 14, nTooth: 5, t0: 8,
    alpha: 30, beta: 80, seatTooth: 2, px: 22, pz: 19, pDrop: 10.8,
    pawlW: 6, hub: 3.2, arm: 10, throat: 9, hubFloor: 1.8, nose: 1.4, shaft: 1.4, triggerT: 3,
    triggerL: 30, gripW: 5, gripL: 18, springX: 5, springW: 2.2,
    springY: 2, springTop: 29, liftEnd: .55, thMax: 32, slide: 14,
    triggerEx: 34, springEx: 26, pawlEx: 20, rackEx: 72 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function xz(pts, w, y, holes = []) {
    const sh = A.poly(pts); holes.forEach(h => sh.holes.push(A.poly(h)));
    return A.extrude(sh, w).rotateX(Math.PI / 2).translate(0, y + w, 0);
  }
  const rect = (x0, z0, x1, z1) => [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  const circle = (r, x, z) => Array.from({length: 32}, (_, i) =>
    [x + r * Math.cos(i * Math.PI / 16), z + r * Math.sin(i * Math.PI / 16)]);
  const rotate = (p, d, [x,z]) => [p.px + x*Math.cos(d.theta) - z*Math.sin(d.theta),
    p.pz + x*Math.sin(d.theta) + z*Math.cos(d.theta)];
  function derive(p) {
    const c = Math.max(.05, p.clr), cot = 1 / Math.tan(p.beta * rad);
    const gullet = p.floorT + c + p.rH, crest = gullet + p.th;
    const tooth = p.t0 + p.seatTooth*p.pitch, tip = p.pz - p.pDrop;
    const reach = tooth + (tip-gullet)*cot - p.px;
    const topX = tooth + p.th*cot - p.px;
    const theta = p.thMax*rad*clamp(p.s/p.liftEnd);
    const clearAngle = Math.asin((crest-p.pz)/Math.hypot(reach,p.pDrop)) + Math.atan2(p.pDrop,reach);
    const overlapAt = p.liftEnd*clearAngle/(p.thMax*rad), clickAt = 0;
    const a = Math.min(theta, clearAngle), z = p.pz + reach*Math.sin(a)-p.pDrop*Math.cos(a);
    const cam = Math.max(0, p.px+reach*Math.cos(a)+p.pDrop*Math.sin(a)-tooth-(z-gullet)*cot);
    const rackX = cam-p.slide*clamp((p.s-p.liftEnd)/(1-p.liftEnd));
    const tipZ = p.pz+reach*Math.sin(theta)-p.pDrop*Math.cos(theta);
    const minZ = Math.min(...pawlProfile(p,{topX,crest,reach}).map(([x,z]) =>
      p.pz+x*Math.sin(theta)+z*Math.cos(theta)));
    const moment = topX*Math.cos(p.beta*rad)+(crest-p.pz)*Math.sin(p.beta*rad);
    const outer = p.rw/2+c+p.wall, triggerY = outer+c;
    return { c, cot, gullet, crest, tooth, reach, topX, theta, overlapAt, clickAt,
      falseClick: clickAt > overlapAt, cam, rackX, tipZ, minZ, slips: moment >= 0,
      outer, triggerY, bore: Math.SQRT2*p.shaft+c,
      springBase: x => p.pz+(p.hub+(x-p.px)*Math.sin(theta))/Math.cos(theta) };
  }
  function pawlProfile(p,d) {
    return [[-p.hub,p.hub],[p.arm,p.hub],[d.topX,d.crest-p.pz],
      [d.reach,-p.pDrop],[d.reach-p.nose,-p.pDrop],
      [p.throat,-p.hubFloor],[-p.hub,-p.hubFloor]];
  }
  function triggerProfile(p) {
    return [[-p.hub,p.hub],[p.hub,p.hub],[p.hub,-p.arm],
      [p.gripW,-p.triggerL+p.gripW],[p.gripW,-p.triggerL],
      [-p.hub,-p.triggerL],[-p.hub,-p.arm]];
  }
  function frameProfile(p) {
    const low=p.floorT+p.rH/2, left=p.px-p.hub-p.wall, right=p.px+p.hub+p.wall;
    return [[0,0],[p.hl,0],[p.hl,low],[right,low],[right,p.hh],
      [left,p.hh],[left,low],[0,low]];
  }
  function rackProfile(p,d) {
    const pts = [[0,p.floorT+d.c],[p.rL,p.floorT+d.c],[p.rL,d.gullet]];
    for (let i=p.nTooth-1; i>=0; i--) {
      const x=p.t0+i*p.pitch;
      pts.push([x+p.pitch,d.gullet],[x+p.pitch-p.th/Math.tan(p.alpha*rad),d.crest],
        [x+p.th*d.cot,d.crest],[x,d.gullet]);
    }
    pts.push([0,d.gullet]); return pts;
  }
  function pieces(p,d) {
    const b=p.hub, h=p.shaft, y=d.outer, sy=p.px+p.springX;
    const frame = [
      xz(frameProfile(p),p.wall,-y,[circle(d.bore,p.px,p.pz)]),
      A.cube(p.hl,2*y-p.wall,p.floorT,0,-y+p.wall,0),
      A.cube(p.hl,p.wall,p.rH/2,0,y-p.wall,p.floorT),
      A.cube(p.springW,y+p.springY/2,p.hh-p.springTop,sy-p.springW/2,-y,p.springTop),
      A.cube(p.gripW,2*y,p.gripL,p.hl-p.gripW,-y,-p.gripL)
    ];
    const spin = geo => geo.rotateY(-d.theta).translate(p.px,0,p.pz);
    const pawl = [spin(xz(pawlProfile(p,d),p.pawlW,-p.pawlW/2)),
      spin(xz(rect(-h,-h,h,h),2*y+p.triggerT+2*d.c+p.wall,-y-p.wall))];
    const trigger = [spin(xz(triggerProfile(p),p.triggerT,d.triggerY,
      [rect(-h-d.c,-h-d.c,h+d.c,h+d.c)]))];
    const x0=sy-p.springW/2, x1=sy+p.springW/2;
    const spring=[xz([[x0,d.springBase(x0)],[x1,d.springBase(x1)],
      [x1,p.springTop],[x0,p.springTop]],p.springY,-p.springY/2)];
    return [
      {part:1,tag:'skeletal frame / pivot bore',geos:frame,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'keyed trigger',geos:trigger,at:[0,0,0],explode:[0,p.triggerEx,0]},
      {part:3,tag:'pawl / square axle',geos:pawl,at:[0,0,0],explode:[0,p.pawlEx,0],stage:1},
      {part:4,tag:'toothed rack',geos:[xz(rackProfile(p,d),p.rw,-p.rw/2)],
        at:[d.rackX,0,0],explode:[-p.rackEx,0,0],stage:2},
      {part:5,tag:'compression spring envelope',geos:spring,at:[0,0,0],explode:[0,p.springEx,0]}
    ];
  }
  function elevation(svg,p,d) {
    const X=x=>40+3*x, Z=z=>123-3*z;
    const poly=(pts,tok)=>`<polygon points="${pts.map(([x,z])=>X(x)+','+Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const sx=p.px+p.springX, x0=sx-p.springW/2, x1=sx+p.springW/2;
    svg.setAttribute('viewBox','0 0 320 210');
    svg.innerHTML=poly(frameProfile(p),'--p3')+
      poly(rect(p.hl-p.gripW,-p.gripL,p.hl,0),'--p3')+
      poly(rect(x0,p.springTop,x1,p.hh),'--p3')+
      poly(rackProfile(p,d).map(([x,z])=>[x+d.rackX,z]),'--p6')+
      poly(triggerProfile(p).map(pt=>rotate(p,d,pt)),'--p4')+
      poly(pawlProfile(p,d).map(pt=>rotate(p,d,pt)),'--p5')+
      poly([[x0,d.springBase(x0)],[x1,d.springBase(x1)],[x1,p.springTop],[x0,p.springTop]],'--p1')+
      `<circle cx="${X(p.px)}" cy="${Z(p.pz)}" r="${3*d.bore}" fill="none" stroke="var(--ink)"/>
      <path d="M${X(9)} ${Z(p.floorT+p.rH/2)} h-22 m5,-3 l-5,3 l5,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load −X · advance +X · β ${p.beta}°</text>
      <text x="${X(p.rL-p.pitch)}" y="${Z(d.crest)-8}" font-size="9" fill="var(--ink)">RACK</text>
      <text x="${X(p.px+p.arm)}" y="${Z(p.pz+p.hub)-9}" font-size="9" fill="var(--ink)">PAWL</text>
      <text x="${X(p.px)-27}" y="${Z(-p.gripL)-5}" font-size="9" fill="var(--ink)">TRIGGER</text>
      <text x="8" y="204" font-size="9" fill="var(--ink)">${p.s<d.overlapAt?'ENGAGED':d.minZ>d.crest?'CLEAR':'STOP FACE CLEAR'} · ${d.slips?'BACK-DRIVE RISK':'seating load moment'} · spring envelope</text>`;
  }
  Atlas.run({
    title:'Trigger and pawl', eyebrow:'design-library / latches / trigger-and-pawl',
    blurb:'A sprung pawl holds a toothed rack against withdrawal. The keyed trigger lifts it clear; shallow tooth back faces can back-drive.',
    meta:[['Row','L4-04'],['Exemplar','ratchet strap / caulk gun'],['Force','unknown']],
    how:[
      '<b>Hold.</b> The rack advances +X over the ramp faces; load −X bears on the steep back face and matching pawl nose. The pin transfers that load into the frame.',
      '<b>Operate.</b> The trigger keys onto the square pawl axle. Stroke lifts the pawl, camming the rack slightly +X against load before withdrawal −X. Release force is unmeasured; a loaded rack must be able to make that relief movement.',
      '<b>Return click.</b> Read stroke backwards: overlap returns before the pawl seats at zero. That seating is the L5-08 click; lifting is quiet. The spring envelope stays between the moving arm and the fixed perch; its rate is not modelled.',
      '<b>Assembly and print.</b> Slide the rack along X, insert the pawl axle along Y, seat the bought spring, then fit the keyed trigger. Retainers are omitted. Print profiles flat, with teeth in the bed plane; keep elephant foot off teeth and bores. Mould the planar parts along Y with the parting line at the profile rim; the opposed frame lips need a side action or a split frame.',
      '<b>Colour.</b> --p3 frame Overture red PETG; --p4 trigger Overture white PETG; --p5 pawl Overture green PETG; --p6 rack Overture black PETG; --p1 spring envelope Anycubic grey PETG for display only.'
    ],
    public:{
      title:'Trigger and pawl',eyebrow:'Moraine Works / latches / trigger and pawl',
      blurb:'One-way rack advance, a spring-seated pawl, and a trigger that releases it.',
      meta:[['Mechanism','trigger-lifted pawl'],['Lock','tooth back face β'],['Force','unmeasured']],
      how:[
        '<b>Purpose.</b> Hold a strap or rod against withdrawal while allowing advance over the tooth ramps.',
        '<b>Release.</b> The keyed trigger rotates the pawl. The rack first moves slightly against its load as the faces disengage, then withdraws. A constrained or heavily loaded rack may resist release.',
        '<b>Click.</b> On return, overlap is restored before the spring seats the pawl. Lifting has no click. The back-face warning identifies a contact normal that can rotate the pawl out of engagement.',
        '<b>Make and assemble.</b> Print planar tooth profiles flat; watch the bore and tooth edges. Assemble the axle through the frame before fitting the trigger. The bought spring is shown as an envelope, with no force prediction; retainers and mould draft are omitted. Planar parts draw along the axle with the parting line off the contact lands; the frame guide lips require a side action or a split frame.'
      ]
    },
    params:P,controls:[
      {key:'s',label:'Stroke',min:0,max:1,step:.01,note:'Lift the pawl with the trigger, then withdraw the released rack. Return is read from 1 to 0.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.45,step:.05,unit:' mm',note:'Rack guides, round pivot clearance and square trigger socket.',affects:'all'},
      {key:'beta',label:'Pawl / tooth back-face β',min:50,max:90,step:1,unit:'°',note:'Changes both mating faces. Warns when the contact normal can lift the pawl about its pivot.',affects:'all'}
    ],derive,pieces,elevation,elevationBox:'0 0 320 210',
    readouts:(p,d)=>[
      ['Back-face β',p.beta+'° · '+(d.slips?'BACK-DRIVE RISK':'load seats pawl'),d.slips?'warn':'ok'],
      ['Click vs overlap','return 1→0: overlap at '+d.overlapAt.toFixed(2)+', click at '+d.clickAt.toFixed(2),d.falseClick?'warn':'ok'],
      ['Pawl seating',d.falseClick?'FALSE CLICK':p.s===0?'CLICK position on return; engaged':'quiet on release',d.falseClick?'warn':'ok'],
      ['Stop-face overlap',Math.max(0,d.crest-d.tipZ).toFixed(2)+' mm',d.slips?'warn':'ok'],
      ['Whole pawl / crest gap',(d.minZ-d.crest).toFixed(2)+' mm',p.s===1&&d.minZ-d.crest<d.c?'warn':'ok'],
      ['Rack relief against load',d.cam.toFixed(2)+' mm before withdrawal',''],
      ['Fit per face',d.c.toFixed(2)+' mm','ok']
    ],
    works: { touch: [['pawl', 'toothed rack'], ['keyed trigger', 'pawl']], moves: ['keyed trigger', 'pawl', 'toothed rack'], stays: ['skeletal frame'] },
    parts:[
      {n:1,name:'Skeletal frame and pivot bore',tok:'--p3'},
      {n:2,name:'Keyed trigger',tok:'--p4'},
      {n:3,name:'Pawl and integral axle',tok:'--p5'},
      {n:4,name:'Toothed rack',tok:'--p6'},
      {n:5,name:'Pawl return spring envelope',tok:'--p1'}
    ].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    view:{center:[38,0,7],span:100,theta:1.35,phi:1.25}
  });
})();
