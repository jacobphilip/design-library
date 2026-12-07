// M02 / L1-21 — laptop lid latch vocabulary; enlarged unmeasured coupon, not a teardown.
// Lid load +Z: keeper lip top → hook underside → transverse guide → housing.
// Button push -Z drives hook +X on a wedge; angle measured from the push axis.
// Lost input travel = clr / tan(angle); output = max(0, input*tan(angle)-clr).
// INDEX click: hook reseating on return; clickAt 0, release overlapAt .677 default.
// Assumed dry friction mu=.30, not measured: mu*tan(angle)>=1 flags sliding jam risk.
// Rigid sliding hook; spring envelope tracks compression, no invented flexure pivot.
// Near wall and roof sectioned; keeper is forward of the wedge so both bearing faces show.
// Mould: hook window permits open-shut split on XZ; closed transverse guide needs side core.
(function () {
  const A=Atlas,P={s:0,clr:.2,angle:35,mu:.3,out:6,engage:4,tip:4,lo:6,hi:8,followW:3,
    noseOffset:3,reach:7,hookT:3,hookZ:15,keeperT:3,keeperTop:25,depth:12,wall:3,
    buttonW:8,buttonT:3,springR:1.5,springRest:12,ex:45};
  function derive(p){const k=Math.tan(p.angle*Math.PI/180),travel=(p.out+p.clr)/k,input=p.s*travel;
    const dx=Math.max(0,input*k-p.clr),right=(p.hi-p.tip)*k+p.clr+p.followW,nose=right+p.noseOffset;
    return {k,travel,input,dx,right,nose,upright:nose+p.reach,wallX:nose+p.reach+p.hookT+p.springRest,
      lost:p.clr/k,clickAt:0,overlapAt:(p.engage+p.clr)/(p.out+p.clr),jam:p.mu*k>=1,
      top:p.hi+p.clr+travel,bottom:-travel,overlap:p.engage-dx};}
  const b=(x,y,z,w,h,t)=>A.cube(w,h,t,x,y,z);
  function wedge(p,d){return [[-p.wall,p.tip],[0,p.tip],[(d.top-p.tip)*d.k,d.top],[-p.wall,d.top]];}
  function follower(p,d){return [[(p.lo-p.tip)*d.k+p.clr,p.lo],[d.right,p.lo],[d.right,p.hi],[(p.hi-p.tip)*d.k+p.clr,p.hi]];}
  function xz(pts,y,t){return A.extrude(A.poly(pts),t).rotateX(Math.PI/2).translate(0,y+t,0);}
  function pieces(p,d){const wallTop=Math.max(p.keeperTop,d.top),springX=d.upright+p.hookT+d.dx;
    return [{part:1,tag:'sectioned housing / plunger well and transverse guide',at:[0,0,0],explode:[0,0,0],geos:[
      b(-2*p.wall,0,d.bottom,d.wallX+3*p.wall,p.depth,p.wall),
      b(-2*p.wall,0,d.bottom+p.wall,p.wall,p.depth,wallTop-d.bottom-p.wall),
      b(d.wallX,0,d.bottom+p.wall,p.wall,p.depth,wallTop-d.bottom-p.wall),
      b(-p.wall,p.depth-p.wall,d.bottom+p.wall,d.wallX+p.wall,p.wall,wallTop-d.bottom-p.wall)]},
      {part:2,tag:'push plunger / angled wedge',at:[0,0,-d.input],jump:true,explode:[[0,0,p.ex],[-p.ex,0,0]],geos:[
        xz(wedge(p,d),p.wall,p.wall*2),b(-p.wall,p.wall,d.top,p.buttonW,p.wall*2,p.buttonT)]},
      {part:3,tag:'transversely sliding hook / wedge follower',at:[d.dx,0,0],jump:true,stage:1,
        explode:[[0,-p.ex,0],[p.ex,0,0]],geos:[xz(follower(p,d),p.wall,p.wall*2),
          b(d.right,p.wall,p.lo,d.upright+p.hookT-d.right,p.wall*2,p.hi-p.lo),
          b(d.upright,0,p.lo,p.hookT,p.wall*3,p.hookZ+p.hookT-p.lo),
          b(d.nose,0,p.hookZ,p.reach,p.wall,p.hookT)]},
      {part:4,tag:'lid keeper / under-hook lip',at:[0,0,0],jump:true,stage:0,
        explode:[[0,-p.ex,0],[0,0,p.ex]],geos:[
          b(d.nose-p.keeperT-p.clr,0,p.hookZ-p.keeperT-p.clr,p.keeperT,p.wall,p.keeperTop-p.hookZ+p.keeperT+p.clr),
          b(d.nose-p.clr,0,p.hookZ-p.keeperT-p.clr,p.engage+p.clr,p.wall,p.keeperT)]},
      {part:5,tag:'hook return spring envelope',at:[0,0,0],jump:true,stage:2,
        explode:[[0,-p.ex,0],[0,0,-p.ex]],geos:[
          A.cyl(p.springR,p.springR,d.wallX-springX).rotateY(Math.PI/2).translate(springX,2*p.wall,p.lo+p.springR)]}];}
  function elevation(svg,p,d){const X=x=>35+x*5,Z=z=>175-z*4;
    const poly=(pts,t)=>`<polygon points="${pts.map(([x,z])=>[X(x),Z(z)].join(',')).join(' ')}" fill="var(${t})"/>`;
    const rect=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    svg.innerHTML=`<text x="8" y="16">PUSH ↓ −Z → HOOK +X · lid load ↑ +Z</text>`+
      rect(-p.wall,d.bottom,d.wallX+p.wall,p.wall,'--p3')+rect(d.wallX,d.bottom,p.wall,p.keeperTop-d.bottom,'--p3')+
      poly(wedge(p,d).map(([x,z])=>[x,z-d.input]),'--p4')+
      poly(follower(p,d).map(([x,z])=>[x+d.dx,z]),'--p5')+
      rect(d.right+d.dx,p.lo,d.upright+p.hookT-d.right,p.hi-p.lo,'--p5')+
      rect(d.upright+d.dx,p.lo,p.hookT,p.hookZ+p.hookT-p.lo,'--p5')+
      rect(d.nose+d.dx,p.hookZ,p.reach,p.hookT,'--p5')+
      rect(d.nose-p.keeperT-p.clr,p.hookZ-p.keeperT-p.clr,p.keeperT,p.keeperTop-p.hookZ+p.keeperT+p.clr,'--p6')+
      rect(d.nose-p.clr,p.hookZ-p.keeperT-p.clr,p.engage+p.clr,p.keeperT,'--p6')+
      rect(d.upright+p.hookT+d.dx,p.lo,p.springRest-d.dx,p.springR*2,'--p1')+
      `<text x="8" y="265">${p.angle}° · lost ${d.lost.toFixed(2)} mm · ${d.jam?'JAM RISK':d.overlap>0?'HOLDING':'RELEASED'}</text>`;}
  Atlas.run({title:'Plunger-to-hook wedge',eyebrow:'design-library / latches / plunger-to-hook-wedge',
    blurb:'One straight push drives a hook sideways. Wedge angle sets the travel ratio and the risk of binding.',
    meta:[['Row','L1-21 / M02'],['Angle convention','from push axis'],['Force','unknown']],
    how:['Press Stroke to translate the plunger downward and the hook to the right. The keeper lip is trapped below the hook until the transverse overlap is gone.',
      'Input first takes up wedge clearance. Lost travel is clearance divided by tan(angle); the remaining input creates transverse motion at tan(angle). The button stroke adjusts to retain the same final hook clearance.',
      'The friction coefficient is an illustrative assumption. When mu × tan(angle) reaches one, the contact-force component available to drive the hook vanishes in this simple sliding model: jam risk, not a measured force rating.',
      'The roof and near wall are sectioned. Explode removes parts through the open face; the spring is a compression envelope and the hook reseats with a CLICK on return.',
      'Print the housing on its floor, wedge and hook on broad faces. Inspect wedge finish and hook-root layers. Housing --p3 Overture red PETG; plunger --p4 Overture white; hook --p5 Overture green; keeper --p6 Anycubic clear; spring --p1 Anycubic grey display geometry.'],
    public:{title:'Plunger-to-hook wedge',eyebrow:'Moraine Works / latches / plunger-to-hook wedge',
      blurb:'A wedge converts button travel into hook retraction.',meta:[['Use','laptop lid latch study'],['Force','unmeasured']],
      how:['The section exposes the wedge, sliding follower, hook, keeper and return spring.',
        'Angle is measured from the push direction. Clearance creates lost input travel before the hook starts moving.',
        'Steep angles can bind. The warning uses an assumed friction coefficient; actual friction and load need measurement.',
        'Print the wedge and hook on broad faces and check the bearing finish. The click marks hook reseating on return.']},
    params:P,controls:[{key:'s',label:'Stroke — press plunger',min:0,max:1,step:.01,note:'Straight input drives the hook sideways after clearance take-up.',affects:'all'},
      {key:'angle',label:'Wedge angle from push axis',min:20,max:78,step:1,unit:'°',note:'Steeper gives more output per input but can jam under friction.',affects:'all'},
      {key:'clr',label:'Wedge running clearance',min:.05,max:.5,step:.05,unit:' mm',note:'Increases lost travel before follower motion.',affects:'all'}],derive,
    readouts:(p,d)=>[['Wedge angle / ratio',`${p.angle}° / ${d.k.toFixed(2)} mm output per mm input`,'ok'],
      ['Lost input travel',`${d.lost.toFixed(2)} mm of ${d.travel.toFixed(2)} mm total`,'ok'],
      ['Sliding condition',d.jam?`JAM RISK — mu·tan(angle)=${(p.mu*d.k).toFixed(2)}`:`mu·tan(angle)=${(p.mu*d.k).toFixed(2)} < 1 (assumed mu ${p.mu})`,d.jam?'warn':'ok'],
      ['Hook travel / overlap',`${d.dx.toFixed(2)} mm / ${d.overlap.toFixed(2)} mm`,'ok'],
      ['CLICK / overlap',`${p.s===0?'CLICK — hook reseated':'release stroke'}; clickAt ${d.clickAt}, overlapAt ${d.overlapAt.toFixed(3)}`,'ok']],
    works: { touch: [['push plunger', 'sliding hook'], ['sliding hook', 'lid keeper']], moves: ['push plunger', 'sliding hook'], stays: ['sectioned housing', 'lid keeper'] },
    parts:[{n:1,name:'Sectioned housing',tok:'--p3'},{n:2,name:'Plunger and wedge',tok:'--p4'},
      {n:3,name:'Sliding hook and follower',tok:'--p5'},{n:4,name:'Lid keeper',tok:'--p6'},
      {n:5,name:'Return spring',tok:'--p1'}].map(q=>({...q,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[16,4,6],span:66,theta:-1.3,phi:1.05},elevation,elevationBox:'0 0 330 280'});
})();
