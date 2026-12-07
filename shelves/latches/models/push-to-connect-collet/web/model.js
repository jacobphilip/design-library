// M04 / L1-17 — John Guest Speedfit / SMC push-fit vocabulary; enlarged unmeasured coupon.
// Four fitting components plus a reference tube: body, collet, stainless grab ring, O-ring.
// Tube load +Z: inward grab teeth → stainless ring root → body shoulder; seal is not the catch.
// Push collet -Z: its tapered nose opens the grab teeth, allowing tube withdrawal +Z.
// No click by design (faint tick at most): clickAt null; overlapAt 0, grip relaxes immediately.
// Teeth rotate as rigid chords about their roots; real spring-metal fingers curve.
// Collet travel prescribes tooth chord angle; cam contact forces and seal compression omitted.
// Body, collet, ring, seal and tube are half sections on +Y, including the sectioned lathe.
// clr .20; visible steel/seal features enlarged to >=2 mm, not production wall gauges.
// Mould: axial tube-path core; split body at axial PL, ring retention requires split assembly.
(function () {
  const A=Atlas,P={s:0,clr:.2,tubeR:6,tubeWall:2,tubeZ:-4,tubeL:52,bodyR:18,
    bottom:0,seatLow:3,seatHigh:12,bodyTop:28,bore:14.3,sealR:2.5,sealZ:7.5,
    ringR:14,rootR:12,rootZ:26,ringT:2,toothZ:18,toothT:2,toothW:3,teeth:4,
    first:20,last:160,angle:18,travel:4,noseR:8.2,noseZ:21.3,noseH:4,neckR:9.8,
    collarZ:35,collarT:3,collarR:16,exZ:60,exSide:45,segments:24,sealProfile:12};
  const ring=(ro,ri,h,z)=>A.extrude(A.arcSector(ro,ri,0,Math.PI),h,z);
  function derive(p){const c=Math.max(.05,p.clr),a=p.s*p.angle*Math.PI/180;
    const v=p.tubeR-p.rootR,w=p.toothZ-p.rootZ,r=p.rootR+v*Math.cos(a)-w*Math.sin(a);
    return {c,a,press:p.travel*p.s,tipR:r,tipZ:p.rootZ+v*Math.sin(a)+w*Math.cos(a),
      clearance:r-p.tubeR,clickAt:null,overlapAt:0,sealOuter:p.tubeR+2*p.sealR,
      camMargin:camMargin(p,p.angle*Math.PI/180,p.travel)};}
  function camMargin(p,a,press){const dr=p.tubeR-p.rootR,dz=p.toothZ-p.rootZ;
    const tr=p.rootR+dr*Math.cos(a)-dz*Math.sin(a),tz=p.rootZ+dr*Math.sin(a)+dz*Math.cos(a);
    return Math.min(...[[p.noseZ-press,p.noseR],[p.noseZ+p.noseH-press,p.neckR]].map(([z,r])=>
      tr+(z-tz)*(p.rootR-tr)/(p.rootZ-tz)-r));}
  function pieces(p,d){const body=[ring(p.bodyR,p.tubeR+d.c,p.seatLow,p.bottom),
      ring(p.bodyR,d.sealOuter+d.c,p.seatHigh-p.seatLow,p.seatLow),
      ring(p.bodyR,p.bore,p.bodyTop-p.seatHigh,p.seatHigh)];
    // Axial retaining shoulder behind the grab-ring outer band; still a real tube bore.
    body.push(ring(p.bodyR,p.rootR,p.ringT,p.bodyTop));
    const collet=[ring(p.collarR,p.tubeR+d.c,p.collarT,p.collarZ)];
    // Four fingers, with real axial slots, support the collar; each nose is a tapered cam.
    const grab=[ring(p.ringR,p.rootR,p.ringT,p.rootZ)];
    for(let i=0;i<p.teeth;i++){
      const az=(p.first+(p.last-p.first)*i/(p.teeth-1))*Math.PI/180;
      const finger=[[p.tubeR+d.c,p.noseZ],[p.noseR,p.noseZ],[p.neckR,p.noseZ+p.noseH],
        [p.neckR,p.collarZ],[p.tubeR+d.c,p.collarZ]];
      collet.push(A.extrude(A.poly(finger),p.toothW).rotateX(Math.PI/2).translate(0,p.toothW/2,0).rotateZ(az));
      const pts=[[p.rootR,p.rootZ],[p.rootR+p.toothT,p.rootZ],
        [p.tubeR+p.toothT,p.toothZ],[p.tubeR,p.toothZ]].map(([r,z])=>[
          p.rootR+(r-p.rootR)*Math.cos(d.a)-(z-p.rootZ)*Math.sin(d.a),
          p.rootZ+(r-p.rootR)*Math.sin(d.a)+(z-p.rootZ)*Math.cos(d.a)]);
      grab.push(A.extrude(A.poly(pts),p.toothW).rotateX(Math.PI/2).translate(0,p.toothW/2,0).rotateZ(az));
    }
    const seal=Array.from({length:p.sealProfile+1},(_,i)=>{const a=2*Math.PI*i/p.sealProfile;
      return [p.tubeR+p.sealR+p.sealR*Math.cos(a),p.sealZ+p.sealR*Math.sin(a)];});
    return [{part:1,tag:'sectioned fitting body / stepped bore and seal seat',geos:body,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'release collet / slotted fingers and tapered noses',geos:collet,at:[0,0,-d.press],jump:true,stage:1,
        explode:[[0,0,p.exZ],[p.exSide,0,0]]},
      {part:3,tag:'stainless grab ring / four gripping teeth',geos:grab,at:[0,0,0],jump:true,stage:2,
        explode:[[0,0,p.exZ],[-p.exSide,0,0]]},
      {part:4,tag:'reference tube / hollow bore',geos:[ring(p.tubeR,p.tubeR-p.tubeWall,p.tubeL,p.tubeZ)],at:[0,0,0],jump:true,stage:0,
        explode:[[0,0,p.exZ+p.tubeL],[0,p.exSide,0]]},
      {part:5,tag:'O-ring seal / circular section in counterbore',geos:[A.lathe(seal,p.segments,0,Math.PI)],at:[0,0,0],jump:true,stage:3,
        explode:[[0,0,p.exZ],[0,p.exSide,0]]}];}
  function elevation(svg,p,d){const X=x=>155+x*5,Z=z=>260-z*5;
    const rect=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${w*5}" height="${h*5}" fill="var(${t})"/>`;
    const poly=(pts,t)=>`<polygon points="${pts.map(([x,z])=>[X(x),Z(z)].join(',')).join(' ')}" fill="var(${t})"/>`;
    svg.innerHTML=`<text x="8" y="15">AXIAL SECTION · tube load ↑ +Z · collet push ↓</text>`+
      [-1,1].map(sign=>{const r=(ri,ro,z,h,t)=>rect(sign>0?ri:-ro,z,ro-ri,h,t);
        const tooth=[[p.rootR,p.rootZ],[p.rootR+p.toothT,p.rootZ],[p.tubeR+p.toothT,p.toothZ],[p.tubeR,p.toothZ]]
          .map(([x,z])=>[sign*(p.rootR+(x-p.rootR)*Math.cos(d.a)-(z-p.rootZ)*Math.sin(d.a)),
            p.rootZ+(x-p.rootR)*Math.sin(d.a)+(z-p.rootZ)*Math.cos(d.a)]);
        return r(p.bore,p.bodyR,p.seatHigh,p.bodyTop-p.seatHigh,'--p3')+
          r(d.sealOuter+d.c,p.bodyR,p.seatLow,p.seatHigh-p.seatLow,'--p3')+
          r(p.tubeR+d.c,p.bodyR,0,p.seatLow,'--p3')+
          r(p.tubeR-p.tubeWall,p.tubeR,p.tubeZ,p.tubeL,'--p6')+
          r(p.tubeR+d.c,p.collarR,p.collarZ-d.press,p.collarT,'--p4')+
          poly([[p.tubeR+d.c,p.noseZ-d.press],[p.noseR,p.noseZ-d.press],[p.neckR,p.noseZ+p.noseH-d.press],
            [p.neckR,p.collarZ-d.press],[p.tubeR+d.c,p.collarZ-d.press]].map(([x,z])=>[x*sign,z]),'--p4')+
          r(p.rootR,p.ringR,p.rootZ,p.ringT,'--p5')+poly(tooth,'--p5')+
          `<circle cx="${X(sign*(p.tubeR+p.sealR))}" cy="${Z(p.sealZ)}" r="${p.sealR*5}" fill="var(--p7)"/>`;}).join('')+
      `<text x="8" y="298">NO CLICK — by design · tooth clearance ${d.clearance.toFixed(2)} mm</text>`;}
  Atlas.run({title:'Push-to-connect collet',eyebrow:'design-library / latches / push-to-connect-collet',
    blurb:'Push the collet into the fitting to open the gripping teeth. The grab ring holds the tube; the O-ring seals it. There is essentially no click.',
    meta:[['Row','L1-17 / M04'],['Parts','4 fitting components + reference tube'],['Force','unknown']],
    how:['The half-section exposes the complete tube path, stainless grab-ring teeth and O-ring counterbore. All sectioned geometry stays on the retained half of the fitting.',
      'The collet is the carrier and release actuator. Its four slotted fingers carry tapered noses; separate stainless teeth supply the gripping edges. Pressing the collar drives those noses under the teeth.',
      'The tooth tips rotate about their roots as a chord approximation to spring-metal bending. At full stroke they leave visible clearance around the tube. The O-ring remains seated and seals independently of the catch.',
      'There is no CLICK by design: a faint tick at most, never a confirmation of adequate insertion or sealing. The model omits contact forces and seal deformation; tube insertion depth must be checked separately.',
      'Print split sections on their cut faces; inspect finger roots and tooth edges across layers. Body --p3 Overture red PETG; collet --p4 Overture white; grab ring --p5 Overture green; tube --p6 Anycubic clear; seal --p7 Anycubic purple. Metal teeth and an elastomer seal are bought parts in service.'],
    public:{title:'Push-to-connect collet',eyebrow:'Moraine Works / latches / push-to-connect collet',
      blurb:'A quiet release: the collet opens gripping teeth while a separate O-ring seals the tube.',
      meta:[['Mechanism','four fitting components'],['Click','none by design']],
      how:['A half-section reveals the tube bore, grab ring, collet fingers and seal seat.',
        'Pushing the collet opens the spring-metal teeth. Tooth rotation approximates bending; the reference tube stays in place to show the release clearance.',
        'There is essentially no click. A faint tick does not verify insertion depth, grip or seal quality.',
        'Print the split components on their cut faces. The display enlarges small features; production teeth and seal require appropriate bought components.']},
    params:P,controls:[{key:'s',label:'Stroke — push collet inward',min:0,max:1,step:.01,note:'Collet noses open the grab-ring teeth; the tube stays as a clearance reference.',affects:'all'},
      {key:'angle',label:'Full-stroke tooth opening',min:8,max:22,step:1,unit:'°',note:'Rigid chord stand-in for spring-metal deflection; too little opening leaves inadequate clearance.',affects:'all'},
      {key:'clr',label:'Collet / tube-path clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Per-face fit; the O-ring tangency represents sealing contact.',affects:'all'}],derive,
    readouts:(p,d)=>[['CLICK / overlap','NO CLICK — by design (faint tick at most); clickAt null, overlapAt 0','ok'],
      ['Teeth / tube',p.s===0?'teeth tangent — engaged':d.clearance.toFixed(2)+' mm radial clearance','ok'],
      ['Release geometry',`${(p.s*p.angle).toFixed(1)}° chord / ${d.press.toFixed(2)} mm collet travel`,'ok'],
      ['Full-stroke cam fit',d.camMargin<0?'CAM WOULD JAM — teeth open too little for nose':d.camMargin.toFixed(2)+' mm minimum cam margin',d.camMargin<0?'warn':'ok'],
      ['O-ring seat',`Ø${(2*(d.sealOuter+d.c)).toFixed(2)} mm bore; seal compression omitted`,'ok'],
      ['Assembly','tube → collet → grab ring → O-ring via axial port','ok']],
    works: { touch: [['stainless grab', 'reference tube'], ['stainless grab', 'sectioned fitting']], moves: ['release collet', 'stainless grab'], stays: ['sectioned fitting', 'reference tube'] },
    parts:[{n:1,name:'Sectioned fitting body',tok:'--p3'},{n:2,name:'Slotted release collet',tok:'--p4'},
      {n:3,name:'Stainless grab ring and gripping teeth',tok:'--p5'},{n:4,name:'Reference tube / keeper',tok:'--p6'},
      {n:5,name:'O-ring seal',tok:'--p7'}].map(q=>({...q,qty:1,status:'design',dims:'enlarged coupon mm'})),
    pieces,view:{center:[0,4,21],span:69,theta:-.85,phi:1.12},elevation,elevationBox:'0 0 335 315'});
})();
