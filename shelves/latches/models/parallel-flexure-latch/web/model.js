// L6-05 — folded / parallel-motion flexure as a latch RETURN; soap-dispenser / lotion-pump vocabulary, not a teardown.
// Two parallel blades join a fixed anchor post to a platform: press the pad and the platform TRANSLATES down
// without tilting (a four-bar whose joints are the blade roots), and the blades' own bending returns it. No spring bought.
// The catch is an arm + upward nose on the platform, passed through a window in the lid wall; the nose sits OUTSIDE the lid.
// Load +X (lid pulled open): stopped by the nose's -X face bearing on the lid's outer face above the window rim.
// Stroke 0 holding; s·dz mm of descent; the nose drops inside the window's height at s = eng/dz and the lid can slide off.
// Blades are DRAWN deformed: cubic fixed-guided S-curves (zero slope at both roots) built from 16 mitred quads each.
// Rotate-about-root is NOT used: a parallel flexure's whole point is that the platform does not rotate. Chord stays L;
// the parasitic shortening 3·δ²/5L (0.83 mm at defaults, toward the post) is reported by a readout, not drawn.
// clickAt null — no detent, the return is silent. overlapAt 0.67 at defaults (eng 4 mm of dz 6 mm); release margin 2 mm.
// Blades 2 mm thick so they can be seen (a real dispenser blade is ~1 mm); the strain readout says so. No force claimed.
// Moulding: post, blades, platform and catch are one open-shut moulding pulled ±Y, no side action, parting line at mid-width.
(function () {
  const A=Atlas,P={s:0,clr:.2,ta:6,W:12,H:30,L:26,tb:2,zb1:10,zb2:22,tp:6,dz:6,eng:4,padH:3,armZ:16,armT:3,armW:8,hn:6,nw:4,
    tk:3,lidY:9,gapIn:8,footT:4,N:16};
  function derive(p) {
    const c=Math.max(.05,p.clr),d=p.s*p.dz,xp0=p.ta+p.L,xp1=xp0+p.tp,xk0=xp1+p.gapIn,xk1=xk0+p.tk,xn0=xk1+c,xn1=xn0+p.nw;
    const zp0=p.dz+c,noseTop0=p.armZ+p.armT+p.hn,zw1=noseTop0-p.eng,zw0=p.armZ-p.dz-c,lidZ1=zw1+6,wy=p.armW/2+c;
    const margin=p.dz-p.eng,overlapAt=+(p.eng/p.dz).toFixed(2),shift=3*p.dz*p.dz/(5*p.L),strain=300*p.tb*p.dz/(p.L*p.L);
    return {c,d,xp0,xp1,xk0,xk1,xn0,xn1,zp0,noseTop0,zw1,zw0,lidZ1,wy,margin,overlapAt,shift,strain,clickAt:null,
      above:noseTop0-d-zw1,stop:zp0-d-c,armTopClr:zw1-(p.armZ+p.armT)};
  }
  function curve(p,d,zb) {                 // centreline samples of a fixed-guided beam: [x, z, nx·h, nz·h] (unit normal × half thickness)
    const h=p.tb/2,zc=zb+h,out=[];
    for (let i=0;i<=p.N;i++) { const u=i/p.N,tx=p.L,tz=-d.d*6*u*(1-u),m=Math.hypot(tx,tz);
      out.push([p.ta+u*p.L,zc-d.d*(3*u*u-2*u*u*u),-tz/m*h,tx/m*h]); }
    return out;
  }
  function blade(p,d,zb) {                 // N mitred quads in XZ, extruded W wide and centred on y = 0; end faces exactly vertical
    const pts=curve(p,d,zb);
    return pts.slice(0,-1).map((a,i)=>{ const b=pts[i+1];
      return A.extrude(A.poly([[a[0]+a[2],a[1]+a[3]],[b[0]+b[2],b[1]+b[3]],[b[0]-b[2],b[1]-b[3]],[a[0]-a[2],a[1]-a[3]]]),p.W)
        .rotateX(Math.PI/2).translate(0,p.W/2,0); });
  }
  function pieces(p,d) {
    const y0=-p.W/2,c=A.cube;
    const body=[c(p.ta,p.W,p.H,0,y0,0),c(d.xk1,p.W,p.footT,0,y0,-p.footT)];
    const plat=[c(p.tp,p.W,p.H-d.zp0,d.xp0,y0,d.zp0-d.d),c(p.tp,p.W+4,p.padH,d.xp0,y0-2,p.H-d.d)];
    const hook=[c(d.xn1-d.xp1,p.armW,p.armT,d.xp1,-p.armW/2,p.armZ-d.d),c(p.nw,p.armW,p.hn,d.xn0,-p.armW/2,p.armZ+p.armT-d.d)];
    const lid=[c(p.tk,2*p.lidY,d.zw0,d.xk0,-p.lidY,0),c(p.tk,2*p.lidY,d.lidZ1-d.zw1,d.xk0,-p.lidY,d.zw1),
      c(p.tk,p.lidY-d.wy,d.zw1-d.zw0,d.xk0,-p.lidY,d.zw0),c(p.tk,p.lidY-d.wy,d.zw1-d.zw0,d.xk0,d.wy,d.zw0)];
    return [{part:1,tag:'anchor post + foot (fixed)',geos:body,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'platform + push pad (actuator)',geos:plat,at:[0,0,0],explode:[12,0,0]},
      {part:3,tag:'catch arm + nose (through the window)',geos:hook,at:[0,0,0],explode:[40,0,0]},
      {part:4,tag:'lid wall with window (keeper)',geos:lid,at:[0,0,0],explode:[26,0,0]},
      {part:5,tag:'upper blade, S-curve drawn',geos:blade(p,d,p.zb2),at:[0,0,0],explode:[0,0,10]},
      {part:5,tag:'lower blade, S-curve drawn',geos:blade(p,d,p.zb1),at:[0,0,0],explode:[0,0,-6]}];
  }
  function elevation(svg,p,d) {
    const k=4.2,X=x=>16+x*k,Y=z=>236-z*k,R=(x0,x1,z0,z1,tok)=>`<rect x="${X(x0)}" y="${Y(z1)}" width="${(x1-x0)*k}" height="${(z1-z0)*k}" fill="var(${tok})"/>`;
    const path=zb=>`<path d="${curve(p,d,zb).map((q,i)=>`${i?'L':'M'}${X(q[0])} ${Y(q[1])}`).join(' ')}" stroke="var(--p1)" stroke-width="${p.tb*k}" fill="none" stroke-linejoin="round"/>`;
    const ax=X(d.xk1)+12,ay=Y(d.lidZ1-3);
    svg.innerHTML=`${R(0,p.ta,0,p.H,'--p3')}${R(0,d.xk1,-p.footT,0,'--p3')}${path(p.zb1)}${path(p.zb2)}
      ${R(d.xp0,d.xp1,d.zp0-d.d,p.H-d.d,'--p4')}${R(d.xp0,d.xp1,p.H-d.d,p.H+p.padH-d.d,'--p4')}
      ${R(d.xp1,d.xn1,p.armZ-d.d,p.armZ+p.armT-d.d,'--p5')}${R(d.xn0,d.xn1,p.armZ+p.armT-d.d,d.noseTop0-d.d,'--p5')}
      ${R(d.xk0,d.xk1,0,d.zw0,'--p6')}${R(d.xk0,d.xk1,d.zw1,d.lidZ1,'--p6')}
      <line x1="${ax}" y1="${ay}" x2="${ax+26}" y2="${ay}" stroke="var(--ink)" stroke-width="3"/><polygon points="${ax+26},${ay-6} ${ax+36},${ay} ${ax+26},${ay+6}" fill="var(--ink)"/>
      <line x1="${X(d.xp0+p.tp/2)}" y1="${Y(p.H+p.padH-d.d)-30}" x2="${X(d.xp0+p.tp/2)}" y2="${Y(p.H+p.padH-d.d)-6}" stroke="var(--p4)" stroke-width="3"/>
      <text x="8" y="16">SECTION at y = 0 · stroke ${p.s.toFixed(2)} · platform down ${d.d.toFixed(2)} mm, tilt 0°</text>
      <text x="${ax-4}" y="${ay-10}">lid pulled +X</text><text x="8" y="${Y(-p.footT)+22}">${d.above>0?`HOLDING — nose ${d.above.toFixed(1)} mm above the window rim`:`CLEAR — nose ${(-d.above).toFixed(1)} mm inside the window; lid slides off`}</text>
      <text x="8" y="${Y(-p.footT)+40}">blades: cubic S-curves, chord ${p.L} mm · parasitic shift ${d.shift.toFixed(2)} mm not drawn</text>`;
  }
  Atlas.run({title:'Parallel-motion flexure latch',eyebrow:'design-library / latches / parallel-flexure-latch',
    blurb:'Two parallel blades carry a platform straight down without tilt; their bending is the return spring. The hook on the platform drops into a window and the lid comes free.',
    meta:[['Row','L6-05'],['Return','two integral flexure blades'],['Click','none — by design'],['Force','unknown']],
    how:['Stroke 0 is at rest and holding: the nose on the end of the catch arm stands outside the lid wall, above the window rim, and a pull on the lid (+X) lands on the nose\'s inner face. Press the pad: the platform descends, the two blades bend into S-curves, and the platform stays vertical because the blades are equal and parallel — a four-bar with flexure joints.',
      'The nose is inside the window\'s height once the platform has dropped by the engagement (4 mm at defaults, 0.67 of the stroke); the remaining 2 mm is release margin, and the platform then lands on the foot as a hard stop. Let go and the blades return everything; there is no spring to buy and no detent to click.',
      'The blades are drawn as fixed-guided cubic curves with zero slope at both roots, sixteen mitred segments each, from the same stroke number that moves the platform. Nothing is simulated: a real parallel flexure also shortens its chord by about 3δ²/5L and pulls the platform 0.8 mm toward the post — reported, not drawn.',
      'Blades are 2 mm thick here so they read on a page; a moulded dispenser blade is nearer 1 mm and the peak bending strain 3tδ/L² scales with thickness, so the readout gives the number and leaves the material limit to you. A blade that yields sets, and a set blade is a latch that no longer returns — that is the L6 failure mode for this row.',
      'Print the moulding flat on its side (Y down) so both blades lay along the bed in one piece with the post and platform; the lid wall prints standing. Blades across layers would snap at the root.',
      'Post and foot --p3; platform and pad --p4; catch arm and nose --p5; lid wall with its window --p6; the two blades --p1 because they are the spring.'],
    public:{title:'Parallel flexure latch',eyebrow:'Moraine Works / latches / parallel flexure latch',
      blurb:'Two thin parallel blades carry a push platform straight down, and their bending brings it back. A hook on the platform drops into a window in the lid.',meta:[['Mechanism','parallel-motion flexure'],['Click','none by design'],['Force','unmeasured']],
      how:['At rest the nose outside the lid wall stands above the window rim; a pull on the lid lands on it. Press the pad and the platform descends without tilting, because two equal parallel blades bend together.',
        'Once the nose is inside the window\'s height the lid slides off; the last part of the stroke is margin and the platform stops on the foot. Release, and the blades return the platform. Nothing clicks.',
        'The blades are drawn as S-curves from the stroke, not simulated. A real flexure also shifts slightly toward its anchor as it bends; that is reported, not drawn.',
        'Blades are drawn thicker than a moulded one would be so they can be seen; the strain readout scales with thickness and the material limit is yours to check.']},
    params:P,controls:[{key:'s',label:'Stroke — 0 holding; 1 platform on the foot',min:0,max:1,step:.01,note:'Platform translates down; blades bend; the nose drops into the window\'s height.',affects:'all'},
      {key:'dz',label:'Travel to the hard stop',min:3,max:8,step:.5,unit:' mm',note:'Full descent. The window bottom follows it so the arm never hits the rim.',affects:'all'},
      {key:'eng',label:'Engagement — nose above the window rim',min:1,max:5.5,step:.5,unit:' mm',note:'How far the nose stands above the rim at rest. More than the travel and it never releases.',affects:'all'},
      {key:'L',label:'Blade length (chord)',min:18,max:32,step:1,unit:' mm',note:'Longer blades bend more gently: strain falls as 1/L².',affects:'all'},
      {key:'tb',label:'Blade thickness',min:1,max:3,step:.5,unit:' mm',note:'Stiffness rises as t³; strain rises with t.',affects:'all'},
      {key:'clr',label:'Running clearance',min:.05,max:.35,step:.05,unit:' mm',note:'Nose to lid face, arm to window rim, platform to foot.',affects:'all'}],derive,
    readouts:(p,d)=>[['Click','no click — by design: the blades return the platform silently; nothing snaps','ok'],
      ['Release margin',d.margin>0?`${d.margin.toFixed(1)} mm of travel left after the nose clears at s ${d.overlapAt}`:'NO RELEASE — engagement exceeds the travel',d.margin>0?'ok':'warn'],
      ['Phase',d.above>0?`holding — nose ${d.above.toFixed(2)} mm above the rim`:p.s>=1?'RELEASED — platform on the foot, nose inside the window':`clear — nose ${(-d.above).toFixed(2)} mm inside the window`,'ok'],
      ['Parallel motion','platform tilt 0° — equal, parallel blades; drawn as cubic S-curves of fixed chord','ok'],
      ['Parasitic shift',`${d.shift.toFixed(2)} mm toward the post at full travel (3δ²/5L) — real, not drawn`,'ok'],
      ['Blade strain',`≈ 3tδ/L² = ${d.strain.toFixed(1)} % at full travel — compare with the material\'s limit; not modelled`,'ok'],
      ['Hard stop',`${d.stop.toFixed(2)} mm of travel before the platform lands on the foot`,'ok'],
      ['Fit',`nose to lid ${d.c.toFixed(2)} mm; arm in window ${d.c.toFixed(2)} mm per side; arm to top rail ${d.armTopClr.toFixed(2)} mm`,d.armTopClr>0?'ok':'warn']],
    works:{touch:[['nose','lid'],['upper blade','anchor'],['lower blade','platform']],moves:['platform','catch','upper blade','lower blade'],stays:['anchor','lid']},
    parts:[{n:1,name:'Anchor post + foot',tok:'--p3'},{n:2,name:'Platform + push pad',tok:'--p4'},{n:3,name:'Catch arm + nose',tok:'--p5'},
      {n:4,name:'Lid wall (keeper)',tok:'--p6'},{n:5,name:'Flexure blades',tok:'--p1',qty:2}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[27,0,14],span:74,theta:-.95,phi:1.15},elevation,elevationBox:'0 0 360 290'
  });
})();
