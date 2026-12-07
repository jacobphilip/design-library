// M06 / L7-15 — LEFT as-cut extra steel, RIGHT after one cavity cut; both always on screen.
// Cutting cavity steel grows the plastic seat, lifts the keeper, shrinks snap overlap. One way only.
// Sandwich beside each hook is the same stack: plastic land + remaining steel, total height fixed.
// Overlap numbers are coupon millimetres; the cut slider is USER SUPPLIED, not a moulder tolerance.
// Load +X: tooth end face → keeper. Tip rotated about root; real beam curves. clickAt null.
// Choice: close XZ half-section, front half omitted on both coupons; each hook has its own root.
// The seat is recessed below the keeper's nose to leave the hook's release sweep open.
(function () {
  const A=Atlas,P={s:0,clr:.2,corrected:0,cut:6,seat:6,root:12,beam:28,beamT:6,tooth:6,
    hookW:10,keeperW:10,keeperH:12,wall:4,base:4,frameW:22,angle:24,pitch:72,
    seatW:14,seatD:10,toolTop:24,toolTravel:14,ex:32,lip:4};

  const piece=(part,tag,geos,at,explode)=>({part,tag,geos,at,explode});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);

  function derive(p){
    const seat0=p.seat,seat1=p.seat+p.cut,ov=seat=>p.root+p.beamT-seat-p.clr;
    const tip=s=>p.root-p.beamT+2*p.beamT*Math.cos(s*p.angle*Math.PI/180)-p.beam*Math.sin(s*p.angle*Math.PI/180);
    let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(tip(m)>seat0+p.clr)lo=m;else hi=m;}
    return {seat0,seat1,ov0:ov(seat0),ov1:ov(seat1),steel0:p.toolTop-seat0,steel1:p.toolTop-seat1,
      angle:p.s*p.angle*Math.PI/180,now0:tip(p.s)-seat0-p.clr,now1:tip(p.s)-seat1-p.clr,
      overlapAt:hi,clickAt:null,land:p.beam+p.clr+1.6,
      seatEdge:Math.hypot(p.beam,2*p.beamT)+p.clr};
  }
  function hookProfile(p,d,ox){
    const pivot=p.root-p.beamT,c=Math.cos(d.angle),s=Math.sin(d.angle);
    return [[0,p.root-p.beamT],[p.beam-p.tooth,p.root-p.beamT],[p.beam-p.tooth,p.root-p.beamT-p.lip],
      [p.beam,p.root-p.beamT-p.lip],[p.beam,p.root+p.beamT],[p.beam-p.tooth,p.root+p.beamT],
      [p.beam-p.tooth,p.root],[0,p.root]].map(([x,z])=>[ox+x*c+(z-pivot)*s,pivot+(z-pivot)*c-x*s]);
  }
  function hook(p,d,ox){
    return slab(hookProfile(p,d,ox),p.hookW/2,p.hookW/4);
  }
  function coupon(p,d,ox,seat,hot){
    const land=ox+d.land,sx=land+p.keeperW+4,edge=ox+d.seatEdge;
    const body=[A.cube(p.wall,p.frameW/2,p.root+p.beamT,ox-p.wall,0,0),
      A.cube(p.beam+p.keeperW+4,p.wall,p.base,ox,p.frameW/2-p.wall,0),
      A.cube(land+p.keeperW-edge,p.hookW/2,seat,edge,0,0),
      A.cube(p.seatW,p.seatD/2,seat,sx,0,0)];
    const keeper=[A.cube(p.keeperW,p.hookW/2,p.keeperH,land,0,seat+p.clr)];
    const steel=[A.cube(p.seatW,p.seatD/2,Math.max(1.2,p.toolTop-seat),sx,0,seat)];
    if(hot) steel.push(A.cube(10,5,6,sx+p.seatW/2-5,0,p.toolTop+4));
    return {body,keeper,steel};
  }
  function pieces(p,d){
    const L=0,R=p.pitch,a=coupon(p,d,L,d.seat0,!p.corrected),b=coupon(p,d,R,d.seat1,!!p.corrected);
    return [piece(1,'sectioned support / seating land',[...a.body,...b.body],[0,0,0],[0,0,-p.ex]),
      piece(2,'snap hook overlap',[hook(p,d,L),hook(p,d,R)],[0,0,0],[0,-p.ex,0]),
      piece(3,'keeper on seating land',[...a.keeper,...b.keeper],[0,0,0],[0,0,p.ex]),
      piece(4,'cavity steel still on the land',[...a.steel,...b.steel],[0,0,p.s*p.toolTravel],[0,0,p.ex*1.5])];
  }

  function elevation(svg,p,d){
    const k=3.15,ox=36,oz=210,X=x=>ox+x*k,Z=z=>oz-z*k;
    const poly=(pts,tok)=>`<polygon points="${pts.map(([x,z])=>`${X(x)},${Z(z)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".45"/>`;
    const draw=(x0,seat,tag)=>{
      const land=x0+d.land,sx=land+p.keeperW+4,ht=p.root+p.beamT,edge=x0+d.seatEdge,lift=p.s*p.toolTravel;
      return poly([[x0-p.wall,0],[x0,0],[x0,ht],[x0-p.wall,ht]],'--p3')+
        poly(hookProfile(p,d,x0),'--p5')+
        poly([[edge,0],[land+p.keeperW,0],[land+p.keeperW,seat],[edge,seat]],'--p3')+
        poly([[land,seat+p.clr],[land+p.keeperW,seat+p.clr],[land+p.keeperW,seat+p.clr+p.keeperH],[land,seat+p.clr+p.keeperH]],'--p6')+
        poly([[sx,0],[sx+p.seatW,0],[sx+p.seatW,seat],[sx,seat]],'--p3')+
        poly([[sx,seat+lift],[sx+p.seatW,seat+lift],[sx+p.seatW,p.toolTop+lift],[sx,p.toolTop+lift]],'--p7')+
        `<text x="${X(x0)}" y="${Z(-4)}" font-size="11">${tag}</text>`;
    };
    const dim=(x1,z1,x2,z2,label,tx,tz)=>{
      const dx=X(x2)-X(x1),dy=Z(z2)-Z(z1),len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      return `<line x1="${X(x1)}" y1="${Z(z1)}" x2="${X(x2)}" y2="${Z(z2)}" stroke="var(--ink)" stroke-width="1.1"/>`+
        `<polygon points="${X(x2)},${Z(z2)} ${X(x2)-6*ux+3*uy},${Z(z2)-6*uy-3*ux} ${X(x2)-6*ux-3*uy},${Z(z2)-6*uy+3*ux}" fill="var(--ink)"/>`+
        `<text x="${X(tx)}" y="${Z(tz)}" font-size="10">${label}</text>`;
    };
    svg.innerHTML=`<text x="12" y="16" font-size="11">XZ · LEFT as-cut steel · RIGHT after one cut · sandwich = land + remaining steel</text>`+
      draw(0,d.seat0,'AS-CUT — STEEL LEFT ON')+draw(p.pitch,d.seat1,'AFTER ONE CORRECTION')+
      dim(d.land-1,d.seat0+p.clr,d.land-1,d.seat0+p.clr+d.now0,`${Math.max(0,d.now0).toFixed(1)} mm overlap`,0,-10)+
      dim(p.pitch+d.land-1,d.seat1+p.clr,p.pitch+d.land-1,d.seat1+p.clr+d.now1,`${Math.max(0,d.now1).toFixed(1)} mm overlap`,p.pitch,-10)+
      dim(d.land+p.keeperW+p.seatW+6,d.seat0,d.land+p.keeperW+p.seatW+6,p.toolTop,`${d.steel0.toFixed(1)} mm steel`,d.land+p.keeperW+p.seatW+8,d.seat0+d.steel0/2)+
      dim(p.pitch+d.land+p.keeperW+p.seatW+6,d.seat1,p.pitch+d.land+p.keeperW+p.seatW+6,p.toolTop,`${d.steel1.toFixed(1)} mm steel`,p.pitch+d.land+p.keeperW+p.seatW+8,d.seat1+d.steel1/2)+
      `<text x="12" y="268" font-size="10">load +X → keeper · remove steel → seat ↑ → overlap ↓ · cut is USER SUPPLIED</text>`;
  }

  const parts=[{"n":1,"name":"Support and seating land","tok":"--p3","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":2,"name":"Snap hook catch","tok":"--p5","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":3,"name":"Keeper on seating land","tok":"--p6","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":4,"name":"Cavity steel still on the land","tok":"--p7","qty":1,"status":"design","dims":"display coupon · mm"}];
  const readouts=(p,d)=>[['As-cut overlap',`${d.ov0.toFixed(2)} mm — steel still on the land`,'ok'],
    ['After this cut',`${d.ov1.toFixed(2)} mm${d.ov1<=0?' — NO HOLD':''}`,d.ov1<=0?'warn':'ok'],
    ['Correction direction','REMOVE steel → grow seat ↑ → overlap ↓ ONLY','ok'],
    ['Metal removed',`${p.cut.toFixed(2)} mm — planned cut is USER SUPPLIED`,'ok'],
    ['Click vs overlap',`no click — by design; overlapAt ${d.overlapAt.toFixed(2)}, clickAt null`,'ok']];
  Atlas.run({title:"Steel-safe land",eyebrow:"design-library / latches / steel-safe-land",
    blurb:"A print can be replaced. A steel correction removes material, so choose the direction of adjustment before cutting the tool.",
    meta:[["Row","L7-15 / M06"],["Status","teaching geometry; unqualified tooling"]],
    how:["LEFT is as-cut: a tall steel block still sits on the land and the hook takes a generous bite. RIGHT is after one cavity cut: the steel is shorter, the plastic seat has grown, the keeper has risen, the bite is smaller. Both stay on screen.",
      "The sandwich beside each hook is land + remaining cavity steel, total height fixed — cutting metal is the only move. Reversing it needs added or replaced steel.",
      "The cut slider is your first-article correction, not a tolerance. Choice beacons the coupon you are measuring. Stroke lowers both hooks and lifts the steel off the land.",
      "Print the hook broad-face down. Apply the same one-way check to detent drop heights before tooling.",
      "Support/seat --p3 Overture red PETG; hook --p5 Overture white PETG; keeper --p6 Overture green PETG; remaining steel --p7 Anycubic grey PETG."],
    public:{title:"Steel-safe land",eyebrow:"Moraine Works / latches / steel-safe land",
      blurb:"Leave steel where one later cut can move the fit in the required direction.",
      meta:[["Row","L7-15 / M06"],["Purpose","print → mould"]],
      how:["Two snap coupons sit side by side: as-cut steel on the left, one correction on the right.",
        "Removing cavity steel enlarges the seating land. The keeper rises and the snap overlap shrinks. That is the only direction a cut can move the fit.",
        "The block beside each hook is the remaining cavity steel, drawn large on purpose. The cut depth is yours to supply from first-article measurements.",
        "A second cut cannot put metal back. Set the extra stock before the tool is cut."]},
    params:P,controls:[{type:'choice',key:'steel',label:'STEEL CONDITION',options:[{label:'As-cut steel — generous overlap',set:{corrected:0}},{label:'After one correction — metal removed',set:{corrected:1}}],note:'Beacons the coupon you are inspecting. Both the as-cut and corrected stacks stay in view.',affects:'all'},
      {key:'cut',label:'Planned correction — USER SUPPLIED',min:0,max:8,step:.25,unit:' mm',note:'Illustrative cut depth, not a moulder tolerance; use first-article measurements.',affects:'all'},
      {key:'s',label:'STROKE — release / lift remaining steel',min:0,max:1,step:.01,note:'Deflect both hooks downward; lift the cavity-steel blocks off the lands.',affects:'all'}],
    derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 280",
    view:{center:[63,0,16],span:112,theta:-Math.PI/2,phi:Math.PI/2}
  });
})();
