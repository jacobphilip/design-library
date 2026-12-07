// M03 / L3-09 — Jacobs / DeWalt vocabulary; unloaded teaching piece, METAL jaws in service.
// Shank torque → jaw flats → steel guides; axial pull is held by friction, nut holds jaw setting.
// Choice: keyed sleeve drives a three-start nut; coarse stepped threads show the drive, not production detail.
// 18 mm lead × 240° / 360° = 12 mm axial release; radial release = axial × guide taper.
// Nut and jaw ridges interleave; their flank allowance includes the angular staircase resolution.
// Fixed viewing sections expose the nut/jaw mesh; removed material is a teaching cut, not an assembly gap.
// Optional commercial ratcheting clutch omitted: clickAt null, overlapAt 0, no click by design.
// Rigid jaws, no flexure. clr .20/face; Stroke is motion; clearance and shank radius change dimensions.
// Split shells/nut on section faces, axial parting line; no captive thread tool. Real load path is metal.
(function () {
  const A=Atlas,P={s:0,clr:.2,grip:4,shankR:4,shankZ:20,shankL:24,jawW:4,jawT:4,
    jawTop:28,jawBottom:8,gripL:6,taper:.3,lead:18,starts:3,turn:240,bodyR:23,bodyLow:-8,bodyTop:22,
    band:2,mount:6,sleeveWall:3,sleeveZ:-4,sleeveL:28.2,cut:120,segments:72,
    nutLow:6,nutTop:18,nutR:20.5,threadDepth:2,threadH:2,threadStep:5,nutBand:.5,
    section:100,keyAngle:110,keyArc:12,keyH:2,keyReach:1.5,exLift:48,exRad:60};
  function arc(ro,ri,start,end,p) {
    const n=Math.ceil((end-start)*p.segments/360),points=[];
    for(let i=0;i<=n;i++){const a=(start+(end-start)*i/n)*Math.PI/180;points.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=(start+(end-start)*i/n)*Math.PI/180;points.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.poly(points);
  }
  const circle=(r,p)=>A.poly(Array.from({length:p.segments},(_,i)=>[r*Math.cos(i*2*Math.PI/p.segments),r*Math.sin(i*2*Math.PI/p.segments)]));
  function derive(p) {
    const c=Math.max(.05,p.clr),angle=p.turn*p.s*Math.PI/180,lead=p.lead;
    const axial=angle*lead/(2*Math.PI),radial=axial*p.taper;
    const sleeveRi=p.bodyR+c,sleeveRo=sleeveRi+p.sleeveWall,pitch=lead/p.starts;
    // A jaw spans a finite angle: leave space for the stepped helix across its width.
    const flank=lead*Math.atan2(p.jawW/2,p.grip+p.jawT)/(2*Math.PI)+c;
    return {radial,axial,c,sleeveRi,sleeveRo,angle,lead,pitch,flank,
      keyZ:p.bodyTop+c,keyAngle:p.keyAngle+p.turn*p.s,
      opening:2*(p.grip+radial),overlapAt:0,clickAt:null,clearance:p.grip+radial-p.shankR};
  }
  const back=(p,z)=>p.grip+p.jawT+(p.jawTop-z)*p.taper;
  function pieces(p,d) {
    const body=[],nut=[],sleeve=[];
    for(let z=p.bodyLow;z<p.bodyTop;z+=p.band){
      const ri=z+p.band>p.nutLow ? p.nutR+d.c : Math.hypot(back(p,z)+p.threadDepth,p.jawW/2)+d.c;
      body.push(A.extrude(arc(p.bodyR,ri,p.cut/2,360-p.cut/2,p),Math.min(p.band,p.bodyTop-z),z));
    }
    body.push(A.extrude(arc(p.bodyR,p.bodyR-p.jawT,p.cut/2,360-p.cut/2,p),p.mount,p.bodyLow-p.mount));
    // Fixed section planes keep the drive visible while its helical phase and key rotate.
    sleeve.push(A.extrude(arc(d.sleeveRo,d.sleeveRi,p.section,360,p),d.keyZ-p.sleeveZ,p.sleeveZ));
    const keyGap=d.c/d.sleeveRi*180/Math.PI,ka=d.keyAngle-p.keyArc/2,kb=d.keyAngle+p.keyArc/2;
    sleeve.push(A.extrude(arc(d.sleeveRo,d.sleeveRi,p.section,ka-keyGap,p),p.keyH,d.keyZ));
    sleeve.push(A.extrude(arc(d.sleeveRo,d.sleeveRi,kb+keyGap,360,p),p.keyH,d.keyZ));
    sleeve.push(A.extrude(arc(d.sleeveRo,d.sleeveRi+p.keyReach+d.c,ka-keyGap,kb+keyGap,p),p.keyH,d.keyZ));
    // The nut occupies a real annular pocket, with a neck and key above the guide body.
    for(let z=p.nutLow;z<p.nutTop;z+=p.nutBand){
      const ri=Math.hypot(back(p,z)+p.threadDepth,p.jawW/2)+d.c;
      nut.push(A.extrude(arc(p.nutR,ri,p.section,360,p),p.nutBand,z));
    }
    nut.push(A.extrude(arc(p.nutR,p.nutR-p.threadDepth,p.section,360,p),d.keyZ+p.keyH-p.nutTop,p.nutTop));
    nut.push(A.extrude(arc(d.sleeveRi+p.keyReach,p.nutR-p.threadDepth,ka,kb,p),p.keyH,d.keyZ));
    // Three starts: z = lead * (world angle - nut angle) / 2π + k * pitch.
    // Short annular steps are visible ridges, rooted into the conical nut bore.
    for(let a=p.section;a<360;a+=p.threadStep){
      const phase=d.lead*(a+p.threadStep/2)/360-d.axial;
      const first=Math.floor((p.nutLow-phase)/d.pitch)-1,last=Math.ceil((p.nutTop-phase)/d.pitch);
      for(let k=first;k<=last;k++){
        const z=phase+k*d.pitch,lo=Math.max(p.nutLow,z),hi=Math.min(p.nutTop,z+p.threadH);
        if(hi<=lo)continue;
        nut.push(A.extrude(arc(Math.hypot(back(p,lo)+p.threadDepth,p.jawW/2)+d.c,
          Math.hypot(back(p,lo),p.jawW/2)+d.c,a,a+p.threadStep,p),hi-lo,lo));
      }
    }
    const out=[{part:1,tag:'sectioned tapered guide body / nut pocket',geos:body,at:[0,0,0],stage:1,explode:[[0,0,p.exLift],[-p.exRad,0,0]]},
      {part:2,tag:'twisting keyed sleeve / viewing window',geos:sleeve,at:[0,0,0],jump:true,stage:0,
        explode:[[0,0,p.exLift],[p.exRad,0,0]]},
      {part:5,tag:'threaded drive nut / helical ridges and sleeve key',geos:nut,at:[0,0,0],jump:true,stage:0,
        explode:[[0,0,p.exLift],[0,p.exRad,0]]}];
    for(let i=0;i<3;i++){
      const angle=i*2*Math.PI/3,b=(p.jawTop-p.jawBottom)*p.taper;
      const pts=[[p.grip,p.jawTop],[p.grip+p.jawT,p.jawTop],[p.grip+p.jawT+b,p.jawBottom],
        [p.grip+b,p.jawBottom],[p.grip,p.jawTop-p.gripL]];
      const profiles=[pts];
      for(let z=Math.floor(p.jawBottom/d.pitch)*d.pitch-d.pitch;z<p.jawTop;z+=d.pitch){
        const phase=d.lead*i/3,lo=Math.max(p.jawBottom,z+phase%d.pitch+p.threadH+d.flank),
          hi=Math.min(p.jawTop,z+phase%d.pitch+d.pitch-d.flank);
        if(hi<=lo)continue;
        profiles.push([[back(p,lo),lo],[back(p,lo)+p.threadDepth,lo],
          [back(p,hi)+p.threadDepth,hi],[back(p,hi),hi]]);
      }
      const geos=profiles.map(pts=>A.extrude(A.poly(pts),p.jawW).rotateX(Math.PI/2)
        .translate(d.radial,p.jawW/2,-d.axial).rotateZ(angle));
      out.push({part:3,tag:'steel jaw '+(i+1)+' / back rack teeth',geos,at:[0,0,0],stage:1,jump:true,
        explode:[[0,0,p.exLift],[p.exRad*Math.cos(angle),p.exRad*Math.sin(angle),0]]});
    }
    out.push({part:4,tag:'gripped drill shank',geos:[A.extrude(circle(p.shankR,p),p.shankL,p.shankZ)],at:[0,0,0],
      explode:[[0,0,p.exLift],[0,-p.exRad,0]],stage:0});
    return out;
  }
  function elevation(svg,p,d) {
    const poly=(r,t)=>`<circle cx="150" cy="135" r="${r*4}" fill="var(${t})"/>`;
    svg.innerHTML=poly(d.sleeveRo,'--p4')+poly(d.sleeveRi,'--stage')+poly(p.bodyR,'--p3')+poly(p.bodyR-p.jawT,'--stage')+poly(p.nutR,'--p7')+poly(back(p,p.nutTop)+p.threadDepth,'--stage')+
      Array.from({length:3},(_,i)=>`<rect x="${150+(p.grip+d.radial)*4}" y="${135-p.jawW*2}" width="${p.jawT*4}" height="${p.jawW*4}" fill="var(--p5)" transform="rotate(${i*120} 150 135)"/>`).join('')+
      poly(p.shankR,'--p6')+`<text x="8" y="16">END VIEW · torque ↻ through metal jaws</text><text x="8" y="270">Opening Ø${d.opening.toFixed(2)} mm · sleeve ${(p.turn*p.s).toFixed(0)}° ↻</text>`;
  }
  Atlas.run({title:'Keyless chuck collar',eyebrow:'design-library / latches / keyless-chuck-collar',
    blurb:'A keyed sleeve turns a threaded nut that drives three metal jaws along one taper. This moulded teaching version carries no load.',
    meta:[['Row','L3-09 / M03'],['Jaws','metal in service'],['Force','unknown']],
    how:['Turn Stroke to rotate the sleeve and its keyed drive nut through 240 degrees. All three jaws retreat axially and radially on a common taper, opening the central shank grip.',
      'The nut has three coarse helical starts, drawn as stepped ridges engaging the rack teeth on each jaw back. Nut rotation times its 18 mm lead determines axial travel; the taper determines radial travel. The optional ratcheting clutch is omitted: no click by design.',
      'Fixed cutaway planes in the sleeve, guide and nut expose the tooth mesh throughout the stroke. The key crosses above the guide into a matching sleeve notch; the nut sits in an annular body pocket.',
      'Print split shells on the section face and jaws broad face down. Check jaw synchronisation and guide fit. Real chuck jaws and the load path are metal; a moulded coupon carries no load.',
      'Nut --p7 Anycubic purple PETG; guide --p3 Overture red PETG; sleeve --p4 Overture white PETG; jaws --p5 Overture green PETG; shank --p6 Anycubic clear PETG. Print roles separately to inspect the taper.'],
    public:{title:'Keyless chuck collar',eyebrow:'Moraine Works / latches / keyless chuck collar',
      blurb:'A common taper makes three jaws converge on one shank.',meta:[['Use','unloaded teaching piece'],['Force','unmeasured']],
      how:['The sleeve key turns the threaded drive nut. Its helical ridges bear on the jaw rack teeth; nut turn and thread lead set jaw travel along the taper.',
        'The coarse three-start thread is a teaching approximation, drawn as short steps. The optional ratcheting clutch is omitted, so there is no click.',
        'Fixed sections expose the nut-to-jaw engagement and the sleeve key. A moulded version carries no load.',
        'Print shells on their section and jaws on broad faces. Inspect guide fits and simultaneous contact before using the coupon for teaching.']},
    params:P,controls:[{key:'s',label:'Stroke — twist open',min:0,max:1,step:.01,note:'Sleeve key turns the nut 240 degrees; its lead drives all three jaws along the taper.',affects:'all'},
      {key:'clr',label:'Guide clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Clearance outside the metal jaw guide envelope.',affects:'all'},
      {key:'shankR',label:'Shank radius',min:2,max:4,step:.25,unit:' mm',note:'Smaller shanks expose a loose grip at this sleeve setting.',affects:'all'}],derive,
    readouts:(p,d)=>[['Jaw opening now','Ø '+d.opening.toFixed(2)+' mm','ok'],['Shank fit',d.clearance.toFixed(2)+' mm radial gap',d.clearance>.01?'warn':'ok'],
      ['Jaw axial travel',d.axial.toFixed(2)+' mm','ok'],['Nut thread lead',d.lead.toFixed(2)+' mm / turn','ok'],
      ['Click vs overlap','no click — by design; overlapAt 0, clickAt null','ok'],['Load rating','Moulded teaching piece carries no load','ok']],
    works: { touch: [['steel jaw 2', 'gripped'], ['twisting', 'sectioned'], ['twisting', 'threaded drive nut'],
      ['threaded drive nut', 'steel jaw 1'], ['threaded drive nut', 'steel jaw 2'], ['threaded drive nut', 'steel jaw 3']],
      moves: ['twisting', 'threaded drive nut', 'steel jaw 1', 'steel jaw 2', 'steel jaw 3'], stays: ['sectioned', 'gripped'] },
    parts:[{n:1,name:'Tapered guide body',tok:'--p3',qty:1},{n:2,name:'Rotating sleeve',tok:'--p4',qty:1},
      {n:3,name:'Three metal jaws',tok:'--p5',qty:3},{n:4,name:'Shank keeper',tok:'--p6',qty:1},{n:5,name:'Threaded drive nut and key',tok:'--p7',qty:1}].map(x=>({...x,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[0,0,15],span:80,theta:.45,phi:.85},elevation,elevationBox:'0 0 320 285'
  });
})();
