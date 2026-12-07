// M05 / L2-07 — LEGO Technic ball-joint vocabulary, enlarged hoop-family coupon.
// Pull +Z; ball equator is retained below the socket mouth's circular undercut.
// The mouth grows in DIAMETER, not by hinging cantilever beams. Strain is delta-r / r.
// Circular diameter states approximate hoop dilation; no elastic solver or mesh deformation.
// Ball uses stacked circular sections; front socket sector is removed only as a teaching section.
// Mouth remains a continuous hoop. Tooling choice: SPLIT core/tool, not unqualified hot stripping.
// Integral mouth is coloured separately; parting through ball centre, collapsible/split socket core.
// Click is hoop rebound on insertion: overlapAt .25 in reverse stroke, clickAt 0 seated.
// .20 mm running clearance; Ø16 ball, Ø12 relaxed mouth; no material strain allowance or force claimed.
(function () {
  const A=Atlas,P={s:0,clr:.2,ballR:8,centre:12,mouthR:6,mouthZ:18,mouthT:3,wall:3,base:3,
    bodyR:11,stemR:2.5,stemL:14,pull:24,band:2,ballSlices:16,sides:32,cut:110,exLift:42,exSide:38};
  const circle=(r,p)=>A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));
  function ring(ro,ri,h,z,p,section=false) {
    if(!section){const sh=circle(ro,p);sh.holes.push(circle(ri,p));return A.extrude(sh,h,z);}
    const pts=[],start=p.cut/2,end=360-p.cut/2,n=p.sides;
    for(let i=0;i<=n;i++){const a=(start+(end-start)*i/n)*Math.PI/180;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=(start+(end-start)*i/n)*Math.PI/180;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function slices(p) {
    const h=2*p.ballR/p.ballSlices;
    return Array.from({length:p.ballSlices},(_,i)=>{const z=-p.ballR+i*h,near=Math.max(z,Math.min(0,z+h));
      return {z,h,r:Math.sqrt(p.ballR*p.ballR-near*near)};});
  }
  function radiusIn(p,centre,lo,hi) {
    return Math.max(0,...slices(p).filter(q=>centre+q.z<hi&&centre+q.z+q.h>lo).map(q=>q.r));
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),z=p.centre+p.pull*p.s,facet=Math.cos(Math.PI/p.sides),
      needed=radiusIn(p,z,p.mouthZ,p.mouthZ+p.mouthT),mouth=Math.max(p.mouthR,(needed+c)/facet),
      interference=2*(p.ballR-p.mouthR),strain=(mouth-p.mouthR)/p.mouthR,
      overlapAt=(p.mouthZ-p.centre)/p.pull,clickAt=0;
    return {c,z,facet,mouth,interference,strain,overlapAt,clickAt,falseClick:interference<=0,
      peak:((p.ballR+c)/facet-p.mouthR)/p.mouthR,released:z-p.ballR>=p.mouthZ+p.mouthT};
  }
  function pieces(p,d) {
    const body=[A.extrude(circle(p.bodyR,p),p.base)];
    for(let z=p.base;z<p.mouthZ;z+=p.band){
      const h=Math.min(p.band,p.mouthZ-z),ri=(Math.max(radiusIn(p,p.centre,z,z+h),radiusIn(p,d.z,z,z+h))+d.c)/d.facet;
      body.push(ring(Math.max(p.bodyR,ri+p.wall),ri,h,z,p,true));
    }
    const ball=slices(p).map(q=>A.extrude(circle(q.r,p),q.h,q.z));
    return [{part:1,tag:'sectioned socket body / spherical cavity',geos:body,at:[0,0,0],jump:true,
      explode:[[0,0,-p.exLift],[-p.exSide,0,0]]},
      {part:2,tag:'pull stem',geos:[A.extrude(circle(p.stemR,p),p.stemL,p.ballR)],at:[0,0,d.z],
        jump:true,stage:1,explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:3,tag:'integral continuous mouth hoop / undercut',geos:[ring(d.mouth+p.wall,d.mouth,p.mouthT,p.mouthZ,p)],at:[0,0,0],
        jump:true,stage:0,explode:[[0,0,p.exLift],[-p.exSide,0,0]]},
      {part:4,tag:'ball keeper',geos:ball,at:[0,0,d.z],jump:true,stage:1,
        explode:[[0,0,p.exLift],[p.exSide,0,0]]}];
  }
  function elevation(svg,p,d) {
    const box=(x,z,w,h,t)=>`<rect x="${145+x*5}" y="${260-(z+h)*5}" width="${w*5}" height="${h*5}" fill="var(${t})"/>`;
    svg.innerHTML=box(-p.bodyR,0,2*p.bodyR,p.base,'--p3')+
      `<path d="M ${145-p.bodyR*5} ${260-p.base*5} V ${260-p.mouthZ*5} M ${145+p.bodyR*5} ${260-p.base*5} V ${260-p.mouthZ*5}" stroke="var(--p3)" stroke-width="${p.wall*5}"/>`+
      box(-d.mouth-p.wall,p.mouthZ,p.wall,p.mouthT,'--p5')+box(d.mouth,p.mouthZ,p.wall,p.mouthT,'--p5')+
      `<circle cx="145" cy="${260-d.z*5}" r="${p.ballR*5}" fill="var(--p6)"/>`+
      box(-p.stemR,d.z+p.ballR,2*p.stemR,p.stemL,'--p4')+
      `<text x="8" y="16">PULL ↑ +Z · hoop expands radially ↔</text><text x="8" y="284">Mouth Ø${(2*d.mouth).toFixed(2)} · Δr/r ${(100*d.strain).toFixed(1)}%</text>`;
  }
  Atlas.run({title:'Ball-and-socket snap',eyebrow:'design-library / latches / ball-socket-snap',
    blurb:'The ball passes only when the socket mouth expands. This is a hoop snap with a circular undercut.',
    meta:[['Row','L2-07 / M05'],['Tooling','split core; not strip'],['Force','unknown']],
    how:['Pull Stroke to extract the ball. The mouth diameter grows as the equator passes, then relaxes. It is a continuous hoop, not a set of hinged beams.',
      'The undercut retains the equator below the mouth. The readout gives relaxed diametral interference and current hoop strain as delta-r over r; no permissible material strain is assumed.',
      'The socket front is sectioned away for visibility, while the mouth remains a complete hoop. Circular diameter states represent dilation; this is not an elastic simulation. The sphere is drawn in circular sections.',
      'Print the cup base down and the ball halves on their equator. The tooling choice is a split or collapsible core: this undercut is not claimed to strip. Keep seams and support scars off the mouth.',
      'Socket --p3 Overture red PETG; stem --p4 Overture white PETG; integral hoop --p5 Overture green PETG; ball --p6 Anycubic clear PETG. Separate colour on the mouth teaches the strain-bearing region.'],
    public:{title:'Ball-and-socket snap',eyebrow:'Moraine Works / latches / ball-and-socket snap',
      blurb:'A circular undercut holds the ball until the mouth spreads.',meta:[['Family','hoop snap'],['Force','unmeasured']],
      how:['Pulling the ball grows the mouth diameter so its equator can pass. The mouth relaxes after extraction.',
        'The strain readout is the radial growth divided by relaxed radius. A material-specific fatigue allowance has not been supplied.',
        'A front section exposes the ball in its cavity. The continuous mouth is an integral region shown separately for teaching.',
        'Use split or collapsible tooling for the undercut, not an assumed stripping process. Print the cup base down and ball halves on their equator.']},
    params:P,controls:[{key:'s',label:'Stroke — pull ball out',min:0,max:1,step:.01,note:'The mouth expands around the passing equator.',affects:'all'},
      {key:'mouthR',label:'Relaxed mouth radius',min:5.8,max:8.5,step:.1,unit:' mm',note:'Sets undercut interference; too large loses retention.',affects:'all'},
      {key:'clr',label:'Running clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Minimum radial clearance during the geometric passage.',affects:'all'}],derive,
    readouts:(p,d)=>[['Mouth interference',d.interference.toFixed(2)+' mm diametral',d.interference<=0?'warn':'ok'],
      ['Mouth diameter now',(2*d.mouth).toFixed(2)+' mm','ok'],['Hoop strain Δr / r',`${d.strain.toFixed(4)} = ${(d.strain*100).toFixed(1)}%`,d.strain>0?'warn':'ok'],
      ['Peak required strain',(d.peak*100).toFixed(1)+'%; grade allowance unknown',d.peak<0?'warn':''],
      ['Click vs overlap',`insertion 1→0: overlap ${d.overlapAt.toFixed(2)}, click 0`,d.falseClick?'warn':'ok'],
      ['Hoop rebound',d.falseClick?'FALSE CLICK — no undercut':p.s===0?'CLICK position — insertion only':d.released?'ball released':'mouth spreading',d.falseClick?'warn':'ok'],
      ['Undercut tooling','SPLIT / collapsible core; stripping unqualified','ok']],
    works: { touch: [['ball keeper', 'integral continuous'], ['ball keeper', 'sectioned socket']], moves: ['ball keeper', 'pull stem'], stays: ['sectioned socket', 'integral continuous'] },
    parts:[{n:1,name:'Socket cup',tok:'--p3'},{n:2,name:'Pull stem',tok:'--p4'},{n:3,name:'Integral hoop mouth',tok:'--p5'},
      {n:4,name:'Ball keeper',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[0,0,17],span:60,theta:.15,phi:1.1},elevation,elevationBox:'0 0 310 300'
  });
})();
