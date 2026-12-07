// L2-18 — squeeze-and-turn child-resistant cleaner cap: an OVALISING SHELL. Vocabulary, not a teardown.
// The release IS the deformation: thumbs at ±Y squeeze the thin hoop, ±Y shrinks, ±X grows, and the two
// internal lugs at ±X lift radially off the neck bead; then the cap lifts (the turn and its thread are not drawn).
// ⚠ Nothing deforms in this library. Every intermediate oval is DRAWN from the stroke (a+b = const, an
// inextensible hoop to first order), NOT simulated. No hoop stiffness, no wall stress, no force — unknown.
// Stroke: -1→0 refit (cap descends, the bead chamfer cams the lugs out — a drawn passive oval — snap in at 0,
// the only CLICK); 0→sqEnd squeeze (radial overlap reaches 0 at overlapAt); sqEnd→1 lift, squeeze held.
// Load +Z (a child pulls): lug top face → bead underside → neck. The squeeze is what makes the lug miss the bead.
// Section: everything on +Y — half lathes with drawn cut caps, half-ellipse extrudes. The lugs sit ON the cut
// plane so the section shows lug against bead in profile. The −Y thumb is cut away; the +Y one is a finger pad.
// Moulding: thin hoop; lugs on the parting line need no side action; the inner thread is a collapsible-core question.
(function () {
  const A=Atlas,P={s:0,clr:.2,sq:2.5,sqEnd:.6,lift:8,refit:10,ri:15,t:2,rin:10,rn:12,rb:14,zb0:9,zb1:11.5,ch:1,zn:16,
    zSkirt:4,zTop:17,top:2,lugD:2.5,lugT:3,lugW:6,padW:10,padH:1.2,padZ0:7,padZ1:14,fingerR:5.5,fingerL:11,n:48};
  function derive(p) {
    const c=Math.max(.05,p.clr),overlap=p.rb-(p.ri-p.lugD),zl1=p.zb0-c,zl0=zl1-p.lugT;
    let ov,L;
    if(p.s<0){L=-p.s*p.refit;ov=(overlap+c)*Math.min(1,Math.max(0,(p.zb1-zl0-L)/p.ch));}
    else{ov=Math.min(1,p.s/p.sqEnd)*p.sq;L=Math.max(0,(p.s-p.sqEnd)/(1-p.sqEnd))*p.lift;}
    const a=p.ri+ov,b=p.ri-ov,face=p.ri-p.lugD+ov,radial=p.rb-face;
    const clears=p.sq>=overlap+c,overlapAt=clears?+(p.sqEnd*overlap/p.sq).toFixed(2):null,clickAt=0;
    return {c,overlap,zl0,zl1,ov,L,a,b,face,radial,clears,overlapAt,clickAt,neckGap:p.ri-p.sq-p.rn,
      lugNeck:p.ri-p.lugD-p.rn,liftAbove:zl0+L-p.zb1};
  }
  function halfEllipse(a,b,n) {return Array.from({length:n+1},(_,k)=>{const f=Math.PI*k/n;return [a*Math.cos(f),b*Math.sin(f)];});}
  function halfRing(a,b,t,n) {return A.poly(halfEllipse(a+t,b+t,n).concat(halfEllipse(a,b,n).reverse()));}
  function lugShape(p,d,sgn) {             // outer edge on the shell wall's own polygon points: touching, never crossing
    const pts=[[d.face,0]],yw=p.lugW/2;
    for(let k=0;k<=p.n;k++){const f=Math.PI*k/p.n,x=d.a*Math.cos(f),y=d.b*Math.sin(f),[px,py]=pts[pts.length-1];
      if(y>=yw){pts.push([px+(x-px)*(yw-py)/(y-py),yw]);break;}pts.push([x,y]);}
    pts.push([d.face,yw]);return A.poly(pts.map(([x,y])=>[sgn*x,y]));
  }
  function half(prof) {                    // closed [r,z] loop → +Y half lathe plus two drawn cut caps on the y=0 plane
    const cap=sgn=>A.extrude(A.poly(prof.map(([r,z])=>[sgn*r,z])),.05,-.05).rotateX(Math.PI/2);
    return [A.lathe(prof.concat([prof[0]]),64,0,Math.PI),cap(1),cap(-1)];
  }
  function pieces(p,d) {
    const neck=half([[p.rin,0],[p.rn,0],[p.rn,p.zn],[p.rin,p.zn]]);
    const bead=half([[p.rn,p.zb0],[p.rb,p.zb0],[p.rb,p.zb1-p.ch],[p.rn,p.zb1]]);
    const shell=[A.extrude(halfRing(d.a,d.b,p.t,p.n),p.zTop+p.top-p.zSkirt,p.zSkirt),
      A.extrude(A.poly(halfEllipse(d.a+p.t,d.b+p.t,p.n)),p.top,p.zTop),
      A.cube(p.padW,p.padH,p.padZ1-p.padZ0,-p.padW/2,d.b+p.t-.01,p.padZ0)];
    const lugs=[1,-1].map(sgn=>A.extrude(lugShape(p,d,sgn),p.lugT,d.zl0));
    const finger=A.cyl(p.fingerR,p.fingerR,p.fingerL).rotateX(-Math.PI/2).translate(0,d.b+p.t+p.padH+.3,(p.padZ0+p.padZ1)/2);
    return [{part:1,tag:'neck / sectioned',geos:neck,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'neck bead (integral)',geos:bead,at:[0,0,0],explode:[0,0,p.zn+2]},
      {part:3,tag:'ovalising shell, drawn oval',geos:shell,at:[0,0,d.L],explode:[0,40,0]},
      {part:4,tag:'internal lugs (integral with shell)',geos:lugs,at:[0,0,d.L],explode:[0,40,0]},
      {part:5,tag:'+Y thumb',geos:[finger],at:[0,0,d.L],explode:[0,60,0]}];
  }
  function elevation(svg,p,d) {
    const X=x=>150+x*4,Y=y=>125-y*4,ell=(a,b)=>`<ellipse cx="150" cy="125" rx="${a*4}" ry="${b*4}"`;
    const lug=sgn=>`<rect x="${X(sgn>0?d.face:-d.a)}" y="${Y(p.lugW/2)}" width="${p.lugD*4}" height="${p.lugW*4}" fill="var(--p5)"/>`;
    svg.innerHTML=`${ell(d.a+p.t,d.b+p.t)} fill="var(--p4)"/>${ell(d.a,d.b)} fill="var(--stage)"/>
      <circle cx="150" cy="125" r="${p.rb*4}" fill="var(--p6)"/><circle cx="150" cy="125" r="${p.rn*4}" fill="var(--p3)"/>
      <circle cx="150" cy="125" r="${p.rin*4}" fill="var(--stage)"/>${lug(1)}${lug(-1)}
      <line x1="150" y1="${Y(d.b+p.t+9)}" x2="150" y2="${Y(d.b+p.t+1)}" stroke="var(--p7)" stroke-width="3"/>
      <line x1="150" y1="${Y(-d.b-p.t-9)}" x2="150" y2="${Y(-d.b-p.t-1)}" stroke="var(--p7)" stroke-width="3"/>
      <text x="8" y="16">PLAN · squeeze ±Y, lugs at ±X lift off the bead</text>
      <text x="8" y="243">oval ${d.ov.toFixed(2)} mm · ${d.radial>0?'lug under bead '+d.radial.toFixed(2):'lug clear '+(-d.radial).toFixed(2)} mm · drawn, not simulated</text>`;
  }
  Atlas.run({title:'Ovalising CR cap',eyebrow:'design-library / latches / ovalising-cr-cap',
    blurb:'Squeeze the thin shell into an oval and its internal lugs swing out from under the neck bead: the deformation is the release.',
    meta:[['Row','L2-18'],['Release','ovalise — drawn, not simulated'],['Click','refit snap only'],['Force','unknown']],
    how:['Stroke 0 is closed and held: the lugs at ±X sit under the neck bead with the shell round. 0 to 0.6 squeezes at ±Y; the hoop is drawn as an ellipse with a+b constant, so the lug faces move out and clear the bead. 0.6 to 1 lifts the cap with the squeeze held.',
      'The -1 to 0 range is refit: the cap comes down round, the bead chamfer cams the lugs outward (drawn as the same oval, driven by the bead), and at 0 the hoop springs round under the bead. That snap is the only click; the release has none.',
      'Nothing here is a stress model. The oval is geometry driven by the stroke; hoop stiffness, squeeze force and child-resistance ratings are unknown and not claimed. The thread inside the shell and the quarter turn are omitted.',
      'Everything is kept on +Y so the probe stays exact across the open cut. The lugs lie on the cut plane to show lug-against-bead in profile; the -Y thumb is cut away with the shell.',
      'Print the neck and bead as one lathe part upright; the shell skirt-down. A moulded hoop this thin wants a uniform wall and lugs on the parting line to avoid side action; the inner thread needs a collapsible core or an unscrewing tool.',
      'Neck --p3; shell --p4; lugs --p5; bead --p6; thumb --p7.'],
    public:{title:'Ovalising cap',eyebrow:'Moraine Works / latches / ovalising cap',
      blurb:'Squeeze the cap into an oval and its lugs step out from under the bead.',meta:[['Mechanism','squeeze-and-turn'],['Force','unmeasured']],
      how:['Stroke 0 is held; 0 to 0.6 squeezes the shell oval so the lugs clear the bead; 0.6 to 1 lifts the cap. -1 to 0 shows refit, where the bead cams the lugs out and the shell snaps round at 0.',
        'The oval is drawn from the stroke, not computed from the material; the squeeze force is unmeasured.',
        'The shell is sectioned with the lugs on the cut so you can see the lug against the bead. The thread and the turn are omitted.',
        'A production shell is a thin hoop with lugs on the parting line; the inner thread is a collapsible-core question.']},
    params:P,controls:[{key:'s',label:'Stroke — 0 held; 0.6 ovalised; 1 lifted',min:-1,max:1,step:.01,note:'-1 to 0 refit and snap; 0 to 0.6 squeeze; 0.6 to 1 lift with the squeeze held.',affects:'all'},
      {key:'sq',label:'Squeeze per side at full',min:.5,max:3,step:.25,unit:' mm',note:'How far each thumb pushes the wall in; the lug faces move out by the same amount (a+b constant).',affects:'all'},
      {key:'lugD',label:'Lug radial depth',min:1.5,max:2.75,step:.25,unit:' mm',note:'Engagement under the bead is lugD minus the shell-to-bead gap of 1.0 mm.',affects:'all'},
      {key:'clr',label:'Running clearance',min:.05,max:.35,step:.05,unit:' mm',note:'Axial gap lug-to-bead when held, and the radial margin the refit cam keeps.',affects:'all'}],derive,
    readouts:(p,d)=>[['Radial engagement',d.radial>0?d.radial.toFixed(2)+' mm of lug under the bead':'lug clear by '+(-d.radial).toFixed(2)+' mm',d.overlap<=0?'warn':'ok'],
      ['Click vs overlap',d.clears?`release: overlap 0 at s ${d.overlapAt}; click only on refit at s 0`:'squeeze never clears the bead',d.clears?'ok':'warn'],
      ['Phase',p.s<0?(d.ov>0?'refit: bead camming lugs out':'refit: descending round'):p.s===0?'HELD — lugs under bead':p.s<p.sqEnd?'squeezing':p.s<1?'lifting, squeeze held':'RELEASED',d.overlap<=0?'warn':'ok'],
      ['Shell inner axes',`${d.a.toFixed(1)} × ${d.b.toFixed(1)} mm — drawn, not simulated`,'ok'],
      ['Wall to neck at ±Y',(p.ri-p.sq-p.rn).toFixed(2)+' mm at full squeeze',d.neckGap<d.c?'warn':'ok'],
      ['Lug to neck',d.lugNeck.toFixed(2)+' mm radial',d.lugNeck<d.c?'warn':'ok'],
      ['Lug above bead',p.s>=p.sqEnd&&d.liftAbove>0?d.liftAbove.toFixed(1)+' mm':'not lifted','ok'],
      ['Assembly','push on; the bead chamfer cams the lugs over','ok']],
    works: { touch: [['internal lugs','neck bead'],['internal lugs','ovalising shell']], moves: ['ovalising shell','internal lugs'], stays: ['neck /','neck bead'] },
    parts:[{n:1,name:'Bottle neck',tok:'--p3'},{n:2,name:'Neck bead (integral)',tok:'--p6'},
      {n:3,name:'Ovalising shell',tok:'--p4',opacity:.82},{n:4,name:'Internal lugs',tok:'--p5'},
      {n:5,name:'Thumb (+Y)',tok:'--p7',opacity:.55}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[0,0,10],span:40,theta:-1.3,phi:1.3},elevation,elevationBox:'0 0 350 260'
  });
})();
