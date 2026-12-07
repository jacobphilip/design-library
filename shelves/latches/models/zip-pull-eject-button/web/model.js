// M03 / L1-20 — luggage TSA-lock release vocabulary; combination gate omitted.
// Load +Z from both zip pulls: lower eye bridges → slender bolts in BENDING → guide wall.
// One rigid button carriage withdraws both bolts -X; pulls can leave only when tips clear.
// INDEX click: bolt engagement on return; clickAt 0, overlapAt .667 at defaults.
// Free length 12 mm / square section 2.5 mm = 4.8; no material strength or force assumed.
// L/t > 8 is a teaching screening threshold, not a calculated fracture limit.
// Near wall and roof removed to reveal two independent eye openings and both bolt roots.
// Rigid bolts; bending is the failure being explained, not mesh deformation.
// Mould: paired tab windows open at split; PL through bolt axes, side core for closed guides.
(function () {
  const A=Atlas,P={s:0,clr:.2,free:12,section:2.5,slenderLimit:8,travel:6,penetration:4,
    root:-6,carrierW:4,carrierY:12,boltZ:9,pitch:8,eyeWall:3,eyeT:3,eyeTop:28,
    floor:3,wall:3,halfD:17,guideH:15,left:-25,buttonH:9,springR:1.5,ex:45};
  const b=(x,y,z,w,h,t)=>A.cube(w,h,t,x,y,z);
  function derive(p){const press=p.s*p.travel,half=p.section/2+p.clr;
    return {press,half,eyeX:p.free-p.penetration,eyeBottom:p.boltZ-half-p.eyeWall,
      overlap:p.penetration-press,slender:p.free/p.section,clickAt:0,overlapAt:p.penetration/p.travel,
      spring:p.root-p.carrierW-press-p.left-p.wall};}
  function eyes(p,d,y){const outer=A.poly([[y-d.half-p.eyeWall,d.eyeBottom],[y+d.half+p.eyeWall,d.eyeBottom],
      [y+d.half+p.eyeWall,p.eyeTop],[y-d.half-p.eyeWall,p.eyeTop]]);
    outer.holes.push(A.poly([[y-d.half,p.boltZ-d.half],[y+d.half,p.boltZ-d.half],
      [y+d.half,p.eyeTop-p.eyeWall],[y-d.half,p.eyeTop-p.eyeWall]]));
    return A.extrude(outer,p.eyeT).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(d.eyeX,0,0);}
  function pieces(p,d){const right=p.free+2*p.wall,body=[
      b(p.left,-p.halfD,0,right-p.left,2*p.halfD,p.floor),
      b(p.left,-p.halfD,p.floor,p.wall,2*p.halfD,p.guideH-p.floor),
      b(p.left+p.wall,p.halfD-p.wall,p.floor,right-p.left-p.wall,p.wall,p.guideH-p.floor),
      b(right-p.wall,-p.halfD,p.floor,p.wall,2*p.halfD,p.guideH-p.floor),
      b(-p.wall,-p.halfD,p.floor,p.wall,2*p.halfD,p.boltZ-d.half-p.floor),
      b(-p.wall,-p.halfD,p.boltZ+d.half,p.wall,2*p.halfD,p.guideH-p.boltZ-d.half)];
    for(const [lo,hi] of [[-p.halfD,-p.pitch-d.half],[-p.pitch+d.half,p.pitch-d.half],[p.pitch+d.half,p.halfD]])
      body.push(b(-p.wall,lo,p.boltZ-d.half,p.wall,hi-lo,2*d.half));
    const out=[{part:1,tag:'sectioned lock housing / two real bolt bores',geos:body,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'common eject button and twin-bolt carriage',at:[-d.press,0,0],jump:true,stage:1,
        explode:[[0,0,p.ex],[-p.ex,0,0]],geos:[
          b(p.root-p.carrierW,-p.carrierY,p.boltZ-p.section/2,p.carrierW,2*p.carrierY,p.section),
          b(p.root-p.carrierW,-p.wall,p.boltZ+p.section/2,p.carrierW,2*p.wall,p.buttonH)]}];
    for(const y of [-p.pitch,p.pitch]){out.push(
      {part:3,tag:'slender bolt / cantilevered beyond guide',at:[-d.press,0,0],jump:true,stage:0,
        explode:[[-p.ex,0,0],[0,0,p.ex]],geos:[b(p.root,y-p.section/2,p.boltZ-p.section/2,p.free-p.root,p.section,p.section)]},
      {part:4,tag:'zip pull / through-eye keeper',at:[0,0,0],jump:true,stage:2,
        explode:[[0,0,p.ex],[p.ex,0,0]],geos:[eyes(p,d,y)]});}
    out.push({part:5,tag:'button return spring envelope',at:[0,0,0],jump:true,stage:3,
      explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[A.cyl(p.springR,p.springR,d.spring).rotateY(Math.PI/2)
        .translate(p.left+p.wall,0,p.boltZ)]});return out;}
  function elevation(svg,p,d){const X=x=>140+x*4,Y=y=>100-y*4;
    const r=(x,y,w,h,t)=>`<rect x="${X(x)}" y="${Y(y+h)}" width="${w*4}" height="${h*4}" fill="var(${t})"/>`;
    svg.innerHTML=`<text x="8" y="16">PLAN · ONE BUTTON ← TWO BOLTS · pull load +Z ⊙</text>`+
      r(p.left,-p.halfD,p.wall,2*p.halfD,'--p3')+r(-p.wall,-p.halfD,p.wall,2*p.halfD,'--p3')+
      [-p.pitch,p.pitch].map(y=>r(-p.wall,y-d.half,p.wall,2*d.half,'--stage')+
        r(d.eyeX,y-d.half-p.eyeWall,p.eyeT,2*(d.half+p.eyeWall),'--p6')+
        r(p.root-d.press,y-p.section/2,p.free-p.root,p.section,'--p5')).join('')+
      r(p.root-p.carrierW-d.press,-p.carrierY,p.carrierW,2*p.carrierY,'--p4')+
      r(p.left+p.wall,-p.springR,d.spring,2*p.springR,'--p1')+
      `<text x="8" y="193">Unsupported L ${p.free} mm / t ${p.section} mm = ${d.slender.toFixed(1)}</text>
       <text x="8" y="216">${d.slender>p.slenderLimit?'BENDING / FRACTURE RISK':d.overlap>0?'BOTH EYES CAPTURED':'BOTH BOLT TIPS CLEAR'}</text>`;}
  Atlas.run({title:'Zip-pull eject button',eyebrow:'design-library / latches / zip-pull-eject-button',
    blurb:'One button withdraws two slender bolts from two zip-pull eyes. Pulling the luggage tabs loads those bolts in bending.',
    meta:[['Row','L1-20 / M03'],['Scope','release train; code gate omitted'],['Force','unknown']],
    how:['The sectioned lock has two real guide bores. Each slender bolt passes through a separate zip-pull eye; one rigid carriage pulls both bolts back.',
      'Stroke withdraws both tips with visible clearance. The button return spring restores bolt engagement and the return CLICK; the combination mechanism is outside this coupon.',
      'Lift on a zip pull and its lower eye bridge bears upward on the bolt. The unsupported tip acts as a cantilever, not a shear pin supported on both sides.',
      'Length divided by section is the teaching readout. Above the chosen L/t screening threshold, expect bending and fracture risk instead of reliable withdrawal. Material, load, stress concentration and fracture strength remain unknown.',
      'Print the housing floor down and bolts lengthwise on the bed; across-layer roots worsen bending failure. Housing --p3 Overture red PETG; button --p4 Overture white; bolts --p5 Overture green; pulls --p6 Anycubic clear; spring --p1 Anycubic grey display envelope.'],
    public:{title:'Zip-pull eject button',eyebrow:'Moraine Works / latches / zip-pull eject button',
      blurb:'Two small bolts explain a large failure mode: bending under zip-pull load.',meta:[['Mechanism','one button, two bolts'],['Force','unmeasured']],
      how:['Both through-eyes and both guide bores are exposed by the sectioned housing.',
        'The common button withdraws both bolts. Their return engagement supplies the click; the combination gate is omitted.',
        'Long unsupported bolts can bend or fracture under pull load. The slenderness warning is a screening rule, not a material strength prediction.',
        'Print the bolts lengthwise and inspect their roots. The coupon demonstrates geometry and has no load rating.']},
    params:P,controls:[{key:'s',label:'Stroke — eject both pulls',min:0,max:1,step:.01,note:'One button retracts both bolts together.',affects:'all'},
      {key:'free',label:'Unsupported bolt length',min:8,max:24,step:1,unit:' mm',note:'Moves the eyes farther from the guide, increasing bending leverage.',affects:'all'},
      {key:'section',label:'Square bolt section',min:2,max:4,step:.25,unit:' mm',note:'Thinner bolts increase slenderness; bores and eyes follow the fit.',affects:'all'},
      {key:'clr',label:'Per-face clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Real openings around each bolt.',affects:'all'}],derive,
    readouts:(p,d)=>[['Bolt free length / section',`${p.free.toFixed(1)} mm / ${p.section.toFixed(2)} × ${p.section.toFixed(2)} mm; L/t ${d.slender.toFixed(2)}`,'ok'],
      ['Bending failure screen',d.slender>p.slenderLimit?'SLENDER — fracture risk instead of withdrawal; limit is qualitative':`L/t ≤ ${p.slenderLimit}; strength still unknown`,d.slender>p.slenderLimit?'warn':'ok'],
      ['Both bolts',d.overlap>0?d.overlap.toFixed(2)+' mm tip penetration':(-d.overlap).toFixed(2)+' mm withdrawal clearance','ok'],
      ['CLICK / overlap',`${p.s===0?'CLICK — bolts engaged on return':'withdrawing both bolts'}; clickAt ${d.clickAt}, overlapAt ${d.overlapAt.toFixed(3)}`,'ok'],
      ['Guide fit per face',p.clr.toFixed(2)+' mm','ok']],
    works: { touch: [['slender bolt','zip pull'], ['slender bolt','sectioned lock housing'], ['common eject','slender bolt']], moves: ['common eject','slender bolt'], stays: ['sectioned lock housing','zip pull'] },
    parts:[{n:1,name:'Sectioned lock housing',tok:'--p3',qty:1},{n:2,name:'Common button carriage',tok:'--p4',qty:1},
      {n:3,name:'Two slender bolts',tok:'--p5',qty:2},{n:4,name:'Two zip pulls / eye keepers',tok:'--p6',qty:2},
      {n:5,name:'Button spring',tok:'--p1',qty:1}].map(q=>({...q,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[-2,0,10],span:68,theta:-1.1,phi:.75},elevation,elevationBox:'0 0 340 235'});
})();
