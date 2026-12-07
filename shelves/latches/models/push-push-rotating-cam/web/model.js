// M02 / L1-01 — Parker Jotter vocabulary, chosen four-lane teaching cam.
// Choice resolving the two-toggle conflict: s0 is held at the DEEP return stop;
// first press/release catches SHALLOW; second press/release frees that latch to DEEP.
// A full two-toggle cycle returns to its starting axial state; no fictitious third toggle.
// Initial holding is deep-stop capture; final release refers to the shallow latch.
// Load +Z: spring → joined rotor lug → seat underside → sleeve top → housing cap.
// Stages: press 0–.25, release .25–.5, press .5–.75, release .75–1.
// Rigid indexing is prescribed; drive ramps are omitted. Spring envelope tracks travel; force unknown.
// L5-11 seat CLICK .50 / 1.00 follows full lug overlap ≈.340 / .840; radial fit .20 mm.
// Mould choice: axial core for open-ended sleeve steps, no side action; PL at top rim, off seats.
// Barrel, sleeve, spring and seat sectioned 0…π so the plunger and stem are the default view.
(function () {
  const A=Atlas,P={s:0,open:0,clr:.2,outer:12,camR:10,bore:5,rotor:3.8,shaft:2.2,
    lugIn:3,lugOut:8,lugW:2,lugT:2,deep:18,shallow:12,pressZ:6,top:25,
    springR:3.5,base:2,payloadL:24,plungerR:2.6,plungerL:24,btnR:6,btnH:7,refillR:4.4,lane:32,sides:48};
  const clamp=x=>Math.max(0,Math.min(1,x)),stage=(s,a,b)=>clamp((s-a)/(b-a)),PI=Math.PI;
  function poly(r,p) {return A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*PI/p.sides),r*Math.sin(i*2*PI/p.sides)]));}
  function ring(ro,ri,h,z,p) {const sh=poly(ro,p);sh.holes.push(poly(ri,p));return A.extrude(sh,h,z);}
  function sector(ro,ri,a,b,h,z,p) {
    const n=Math.max(2,Math.ceil(p.sides*(b-a)/(2*PI))),pts=[];
    for(let i=0;i<=n;i++) {const t=a+(b-a)*i/n;pts.push([ro*Math.cos(t),ro*Math.sin(t)]);}
    for(let i=n;i>=0;i--) {const t=a+(b-a)*i/n;pts.push([ri*Math.cos(t),ri*Math.sin(t)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),s=p.s;
    // Each press clears the lowest seat before rotation; each release finishes indexing before rising.
    const z=s<=.25?p.deep+(p.pressZ-p.deep)*stage(s,0,.15):s<=.5?p.pressZ+(p.shallow-p.pressZ)*stage(s,.35,.5):
      s<=.75?p.shallow+(p.pressZ-p.shallow)*stage(s,.5,.65):p.pressZ+(p.deep-p.pressZ)*stage(s,.85,1);
    const angle=PI/2*(stage(s,.15,.35)+stage(s,.65,.85));
    const half=p.lane*PI/360, lugHalf=Math.asin(p.lugW/(2*p.bore));
    const overlaps=[.15,.65].map(t=>t+.2*(1-(half-lugHalf)/(PI/2)));
    const clicks=[.5,1], seatIndex=Math.round(angle/(PI/2));
    const aligned=Math.abs(angle-seatIndex*PI/2)+lugHalf<=half;
    const seat=seatIndex%2?p.shallow:p.deep, seatGap=seat-z;
    const holding=aligned&&Math.abs(seatGap)<1e-6;
    return {c,z,angle,phase:Math.min(3,Math.floor(s*4)),clickAt:clicks[0],overlapAt:overlaps[0],
      clicks,overlaps,falseClick:clicks.some((t,i)=>t<overlaps[i])||half<=lugHalf,
      spring:z-p.lugT,wall:p.outer-p.camR-c,seatGap,holding,seatIndex,
      laneMargin:Math.sqrt(p.bore*p.bore-p.lugW*p.lugW/4)*Math.sin(half)-p.lugW/2*Math.cos(half),
      latched:holding&&seatIndex%2===1};
  }

  function pieces(p,d) {
    const body=[sector(p.outer,p.camR+d.c,0,PI,p.top,0,p),sector(p.outer,p.plungerR+d.c,0,PI,p.base,p.top,p)];
    const sleeve=[],half=p.lane*PI/360;
    const add=(a0,a1,h,z)=>{const lo=Math.max(a0,0),hi=Math.min(a1,PI);if(hi-lo>0.05)sleeve.push(sector(p.camR,p.bore,lo,hi,h,z,p));};
    for(let i=0;i<4;i++) {
      const a=i*PI/2,seat=i%2?p.shallow:p.deep;
      add(a-half,a+half,p.top-seat,seat);
      add(a+half,a+PI/2-half,p.top-p.shallow,p.shallow);
    }
    const rotor=[A.extrude(poly(p.rotor,p),p.lugT,-p.lugT),
      A.cube(p.lugOut-p.lugIn,p.lugW,p.lugT,p.lugIn,-p.lugW/2,-p.lugT)].map(g=>g.rotateZ(d.angle));
    const stem0=d.z-p.lugT-p.payloadL,seatZ=-p.base;
    return [{part:1,tag:'housing / sleeve retaining cap',geos:body,at:[0,0,0],explode:[0,0,0]},
      {part:1,tag:'removable spring seat',geos:[sector(p.outer,p.shaft+d.c,0,PI,p.base,seatZ,p)],at:[0,0,0],explode:[0,0,-2*(p.payloadL+p.base+p.top)]},
      {part:2,tag:'plunger',geos:[A.extrude(poly(p.plungerR,p),p.plungerL,d.z),A.extrude(poly(p.btnR,p),p.btnH,d.z+p.plungerL)],at:[0,0,p.open],explode:[[0,0,Math.max(p.base,p.top+2*p.base-d.z-p.open)],[2*p.outer,0,0]]},
      {part:3,tag:'rotating follower and lug',geos:rotor,at:[0,0,d.z],stage:3,explode:[[0,0,-d.z-2*p.base],[2*p.outer,0,0]]},
      {part:4,tag:'fixed alternating cam sleeve',geos:sleeve,at:[3*p.open,0,0],stage:4,explode:[[0,0,-p.top-2*p.base],[0,-2*p.outer,0]]},
      {part:5,tag:'return spring envelope',geos:[sector(p.springR,p.shaft+d.c,0,PI,d.spring,0,p)],at:[0,0,0],stage:2,explode:[[0,0,-d.spring-2*p.base],[0,2*p.outer,0]]},
      {part:6,tag:'payload stem',geos:[A.extrude(poly(p.shaft,p),(d.z-p.lugT)-seatZ,seatZ),A.extrude(poly(p.refillR,p),Math.max(0.2,(seatZ-d.c)-stem0),stem0)],at:[0,0,0],stage:1,explode:[[0,0,-d.z+p.lugT-2*p.base],[-2*p.outer,0,0]]}];
  }
  function elevation(svg,p,d) {
    const box=(x,z,w,h,t)=>`<rect x="${130+x*4}" y="${205-(z+h)*4}" width="${w*4}" height="${h*4}" fill="var(${t})"/>`;
    const seat=d.seatIndex%2?p.shallow:p.deep,stem0=d.z-p.lugT-p.payloadL;
    svg.innerHTML=box(-p.outer,0,p.outer-p.camR-d.c,p.top,'--p3')+box(p.camR+d.c,0,p.outer-p.camR-d.c,p.top,'--p3')+
      box(p.bore,seat,p.camR-p.bore,p.top-seat,'--p6')+box(-p.camR,seat,p.camR-p.bore,p.top-seat,'--p6')+
      box(-p.outer,p.top,p.outer-p.plungerR-d.c,p.base,'--p3')+box(p.plungerR+d.c,p.top,p.outer-p.plungerR-d.c,p.base,'--p3')+
      box(-p.outer,-p.base,p.outer-p.shaft-d.c,p.base,'--p3')+box(p.shaft+d.c,-p.base,p.outer-p.shaft-d.c,p.base,'--p3')+
      box(p.lugIn,d.z-p.lugT,p.lugOut-p.lugIn,p.lugT,'--p5')+
      box(-p.rotor,d.z-p.lugT,p.rotor*2,p.lugT,'--p5')+box(-p.plungerR,d.z,p.plungerR*2,p.plungerL,'--p4')+
      box(-p.btnR,d.z+p.plungerL,p.btnR*2,p.btnH,'--p4')+
      box(-p.shaft,-p.base,2*p.shaft,d.z-p.lugT+p.base,'--p7')+box(-p.refillR,stem0,2*p.refillR,-p.base-d.c-stem0,'--p7')+
      box(p.shaft+d.c,0,p.springR-p.shaft-d.c,d.spring,'--p1')+
      `<text x="8" y="16">NEAREST SEAT SECTION · load ↑ +Z</text><text x="8" y="296">${['1 PRESS','1 RELEASE / CATCH','2 PRESS','2 RELEASE / DEEP'][d.phase]} · rotor ${(d.angle*180/Math.PI).toFixed(0)}°</text><text x="8" y="316">Deep ${p.deep} / shallow ${p.shallow} · ${d.latched?'SHALLOW HOLD':d.holding?'DEEP STOP HOLD':'IN TRANSIT'}</text>`;
  }
  Atlas.run({title:'Push-push rotating cam',eyebrow:'design-library / latches / push-push-rotating-cam',
    blurb:'A plunger indexes a rotating follower between deep and shallow seats in a fixed sleeve. Stroke includes both press/release pairs.',
    meta:[['Row','L1-01 / M02'],['Cycle','deep → shallow → deep'],['Force','unknown']],
    how:['The return spring pushes the follower lug onto a seat underside; the sleeve bears against the housing cap. The payload follows the rotor axially.',
      'Stage one presses below the seats and indexes to a shallow lane; release catches there. Stage two indexes to the next deep lane and releases the shallow latch.',
      'The initial deep stop captures the preloaded spring. Two toggles necessarily return to that same axial state; the final clearance is from the shallow latch.',
      'The barrel, sleeve, spring and seat are sectioned on +Y so the plunger, the lug and the refill stem read in the default view. Insert the sleeve, rotor, spring and removable base from below. Print the sleeve on its top rim and the rotor flat. Watch stair steps and flash on the cam lands. Indexing is prescribed rigid motion; the driving ramps are omitted from this seat-and-travel diagram.',
      'Body --p3 Overture red PETG; plunger --p4 Overture white PETG; rotor --p5 Overture green PETG; sleeve --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG; payload --p7 Anycubic purple PETG. Buy the working spring.'],
    public:{title:'Push-push rotating cam',eyebrow:'Moraine Works / latches / rotating cam',
      blurb:'Two presses carry the follower from a deep return stop to a shallow latch and back.',meta:[['Mechanism','indexed cam sleeve'],['Force','unmeasured']],
      how:['The plunger drives a follower below the fixed sleeve seats before it turns.',
        'The first release catches the shallow seat. The second release returns through a deep lane, freeing that latch.',
        'The follower drops onto each seat with a cam click. Alignment precedes seating.',
        'Print the sleeve on its top rim and the rotor on its broad face. Indexing is prescribed; driving ramps are omitted. Inspect the seat edges and running clearance; spring rate is not modelled.']},
    params:P,controls:[{key:'s',label:'Stroke — full two-press cycle',min:0,max:1,step:.01,note:'Four stages: press, release, press, release.',affects:'all'},
      {key:'open',label:'Open — view only',min:0,max:16,step:1,note:'Expose sleeve and lift plunger; independent of stroke.',affects:'all'},
      {key:'clr',label:'Round clearance per face',min:.05,max:.35,step:.05,unit:' mm',note:'Radial guide clearance; loaded axial faces touch.',affects:'all'},
      {key:'shallow',label:'Shallow seat height',min:10,max:14,step:1,unit:' mm',note:'Changes latched output travel and spring length.',affects:'all'}],derive,
    readouts:(p,d)=>[['Stage',['1 press','1 release','2 press','2 release'][d.phase],'ok'],
      ['Click vs overlap',`click ${d.clickAt.toFixed(2)} / 1.00; full overlap ${d.overlaps.map(x=>x.toFixed(3)).join(' / ')}`,d.falseClick?'warn':'ok'],
      ['Cam drop',d.falseClick?'FALSE CLICK':d.clicks.some(x=>Math.abs(p.s-x)<1e-6&&d.holding)?'CLICK — follower seats':d.holding?'seated':'indexing / travel',d.falseClick?'warn':'ok'],
      ['Seat state',d.latched?'shallow holding':d.holding?'deep stop holding; shallow latch clear':'in transit — not seated','ok'],
      ['Rotor index',`${(d.angle*180/Math.PI).toFixed(0)}°; one 90° seat per press/release`,'ok'],
      ['Deep lane edge margin',d.laneMargin.toFixed(2)+' mm',d.laneMargin<d.c?'warn':'ok'],
      ['Remaining body wall',d.wall.toFixed(2)+' mm',d.wall<1?'warn':'ok'],['Spring envelope',d.spring.toFixed(2)+' mm; rate unknown','']],
    works: { touch: [['rotating follower', 'cam sleeve'], ['cam sleeve', 'housing /']], moves: ['rotating follower'], stays: ['housing /', 'cam sleeve'] },
    parts:[{n:1,name:'Housing / removable spring support',qty:2,tok:'--p3'},{n:2,name:'Plunger',tok:'--p4'},
      {n:3,name:'Rotating cam follower',tok:'--p5'},{n:4,name:'Fixed cam sleeve / seats',tok:'--p6',opacity:.7},
      {n:5,name:'Return spring',tok:'--p1'},{n:6,name:'Payload stem',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[0,3,18],span:62,theta:-1.25,phi:1.02},elevation,elevationBox:'0 0 340 335'
  });
})();
