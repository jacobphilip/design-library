// M01 / L1-07 — Canon EF / Nikon F lock-button vocabulary; enlarged, unmeasured coupon.
// Load: lens reverse torque → notch flank → separate steel pin → camera mount ring.
// Axial lens retention belongs to the bayonet lugs; this isolates the anti-rotation lock.
// Button presses -Z, taking the pin below the flange; separate spring returns it +Z.
// INDEX click: pin snapping into flange notch, NOT L3-01's moulded plastic bump.
// Return clickAt 0, release overlapAt .667; pin penetration 4 mm, stroke 6 mm.
// Rigid pin/link; spring is a length-tracking envelope, no flexure animation.
// Mount and flange near sectors removed; pin guide also sectioned through its front.
// clr .20 per face. Split teaching mould on section plane; guide port needs side core if closed.
(function () {
  const A=Atlas,P={s:0,clr:.2,ro:30,ri:22,ringH:14,start:25,px:27.5,py:4.5,pinR:2,
    pinBottom:8,pinTop:20,flangeZ:16,flangeT:4,travel:6,guideW:10,guideD:10.7,
    floorZ:-7,floorT:2,linkT:3,buttonX:36,buttonW:7,buttonD:8,buttonT:4,springR:1.4,
    exZ:35,exX:48,exY:28};
  const box=(x,y,z,w,h,t)=>A.cube(w,h,t,x,y,z);
  function derive(p){const c=Math.max(.05,p.clr),press=p.s*p.travel;
    return {c,press,clickAt:0,overlapAt:(p.pinTop-p.flangeZ)/p.travel,
      overlap:p.pinTop-press-p.flangeZ,spring:p.pinBottom-p.linkT-press-p.floorZ-p.floorT};}
  function cheeks(p,d,z,h){const l=p.px-p.guideW/2,r=p.px+p.guideW/2,a=p.px-p.pinR-d.c,b=p.px+p.pinR+d.c;
    return [box(l,0,z,a-l,p.guideD,h),box(b,0,z,r-b,p.py-p.pinR-d.c,h),
      box(a,p.py+p.pinR+d.c,z,r-a,p.guideD-p.py-p.pinR-d.c,h)];}
  function pieces(p,d){const arc=(z,h)=>A.extrude(A.arcSector(p.ro,p.ri,p.start*Math.PI/180,Math.PI),h,z);
    return [{part:1,tag:'sectioned mount housing / bore and open pin guide',at:[0,0,0],explode:[0,0,0],
      geos:[arc(0,p.ringH),...cheeks(p,d,p.floorZ,p.ringH-p.floorZ),
        box(p.px-p.guideW/2,0,p.floorZ,p.guideW,p.guideD,p.floorT)]},
      {part:2,tag:'release button / rigid pin-lifting link',at:[0,0,-d.press],jump:true,
        explode:[[0,-p.exY,0],[p.exX,0,0]],geos:[
          box(p.px-p.pinR,p.py-p.pinR,p.pinBottom-p.linkT,p.buttonX-p.px+p.pinR,p.pinR*2,p.linkT),
          box(p.buttonX,p.py-p.buttonD/2,p.pinBottom-p.linkT,p.buttonW,p.buttonD,p.buttonT)]},
      {part:3,tag:'separate sprung steel locking pin',at:[0,0,-d.press],jump:true,stage:1,
        explode:[[0,0,p.exZ],[p.exX,0,0]],geos:[A.cyl(p.pinR,p.pinR,p.pinTop-p.pinBottom,p.px,p.py,p.pinBottom)]},
      {part:4,tag:'lens flange / open lock notch',at:[0,0,0],stage:0,explode:[[0,0,p.exZ],[0,p.exY,0]],
        geos:[arc(p.flangeZ,p.flangeT),...cheeks(p,d,p.flangeZ,p.flangeT),
          box(p.px+p.pinR+d.c,p.py-p.pinR-d.c,p.flangeZ,p.guideW/2-p.pinR-d.c,2*(p.pinR+d.c),p.flangeT)]},
      {part:5,tag:'compression return spring envelope',at:[0,0,0],jump:true,stage:2,
        explode:[[0,-p.exY,0],[-p.exX,0,0]],
        geos:[A.cyl(p.springR,p.springR,d.spring,p.px,p.py,p.floorZ+p.floorT)]}];}
  function elevation(svg,p,d){const X=x=>20+x*6,Z=z=>175-z*5;
    const rect=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${w*6}" height="${h*5}" fill="var(${t})"/>`;
    svg.innerHTML=`<text x="8" y="16">PIN SECTION · reverse torque → notch flank</text>`+
      rect(p.px-p.guideW/2,p.floorZ,p.guideW,p.floorT,'--p3')+
      rect(p.px-p.guideW/2,p.floorZ,p.guideW/2-p.pinR-d.c,p.ringH-p.floorZ,'--p3')+
      rect(p.px-p.guideW/2,p.flangeZ,p.guideW/2-p.pinR-d.c,p.flangeT,'--p6')+
      rect(p.px+p.pinR+d.c,p.flangeZ,p.guideW/2-p.pinR-d.c,p.flangeT,'--p6')+
      rect(p.px-p.pinR,p.pinBottom-d.press,p.pinR*2,p.pinTop-p.pinBottom,'--p5')+
      rect(p.px-p.pinR,p.pinBottom-p.linkT-d.press,p.buttonX+p.buttonW-p.px+p.pinR,p.linkT,'--p4')+
      rect(p.px-p.springR,p.floorZ+p.floorT,p.springR*2,d.spring,'--p1')+
      `<text x="8" y="235">PUSH ↓ −Z · ${d.overlap>0?'PIN HOLDS':'PIN CLEAR'} · ${d.overlap.toFixed(1)} mm overlap</text>`;}
  Atlas.run({title:'Bayonet lock-pin button',eyebrow:'design-library / latches / bayonet-lock-pin-button',
    blurb:'A separate sprung pin drops into a lens-flange notch. Press the button to withdraw it and allow reverse rotation.',
    meta:[['Row','L1-07 / M01'],['Seed','camera lens mount lock'],['Force','unknown']],
    how:['The sectioned camera ring carries the pin guide; the lens flange surrounds the pin at its notch. The main optical bore stays open.',
      'Stroke presses the linked button and steel pin down together. The pin clears the flange before the stroke ends. The spring envelope shortens under the link.',
      'The CLICK happens on return into the aligned notch. Metal pin and separate spring take repeated mounting cycles; this is not the moulded bump on a plastic lens hood. Cycle life is unmeasured.',
      'Explode separates the flange, removes the captive pin and link through the guide port, then extracts the spring. Axial bayonet lugs are outside this lock-only coupon.',
      'Print the ring on its bottom and the link broad face down; inspect the link root across layers. Use bought metal pin and spring for service. Body --p3 Overture red PETG; button --p4 Overture white; pin --p5 Overture green; flange --p6 Anycubic clear; spring --p1 Anycubic grey display geometry.'],
    public:{title:'Bayonet lock-pin button',eyebrow:'Moraine Works / latches / bayonet lock-pin button',
      blurb:'The click comes from a sprung pin entering a notch.',meta:[['Mechanism','separate pin lock'],['Force','unmeasured']],
      how:['A cutaway mount ring exposes the separate pin, its guide and the flange notch.',
        'Pressing the button retracts the pin. A spring returns it into the notch once the lens reaches its home position.',
        'This isolates the anti-rotation lock; the bayonet lugs carry axial lens load. It differs from an all-plastic bump detent.',
        'Print the ring flat and the link on its broad face. Metal pin and spring properties and cycle life are not simulated.']},
    params:P,controls:[{key:'s',label:'Stroke — press to unlock',min:0,max:1,step:.01,note:'Withdraws the pin below the lens flange.',affects:'all'},
      {key:'travel',label:'Button travel',min:3,max:7,step:.5,unit:' mm',note:'Too little travel leaves the pin engaged.',affects:'all'},
      {key:'clr',label:'Guide / notch clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Per-face fit around the separate pin.',affects:'all'}],derive,
    readouts:(p,d)=>[['CLICK / overlap',`${p.s===0?'CLICK — pin seated on return':'withdrawing pin'}; clickAt ${d.clickAt}, overlapAt ${d.overlapAt.toFixed(3)}`,'ok'],
      ['Pin engagement',d.overlap>0?d.overlap.toFixed(2)+' mm in notch':(-d.overlap).toFixed(2)+' mm clear','ok'],
      ['Full-stroke margin',(p.travel-p.pinTop+p.flangeZ).toFixed(2)+' mm',p.travel<=p.pinTop-p.flangeZ?'warn':'ok'],
      ['Spring length',d.spring.toFixed(2)+' mm; rate unknown','ok'],['Fit per face',d.c.toFixed(2)+' mm','ok']],
    works: { touch: [['locking pin', 'lens flange'], ['locking pin', 'sectioned mount']], moves: ['release button', 'locking pin'], stays: ['sectioned mount', 'lens flange'] },
    parts:[{n:1,name:'Sectioned mount ring housing',tok:'--p3'},{n:2,name:'Release button and link',tok:'--p4'},
      {n:3,name:'Separate steel pin',tok:'--p5'},{n:4,name:'Notched lens flange keeper',tok:'--p6'},
      {n:5,name:'Return spring',tok:'--p1'}].map(q=>({...q,qty:1,status:'design',dims:'enlarged coupon mm'})),
    pieces,view:{center:[7,9,7],span:81,theta:-1.05,phi:.85},elevation,elevationBox:'0 0 330 250'});
})();
