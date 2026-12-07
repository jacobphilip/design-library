// M02 / L7-02 — generic snap hook / keeper bearing coupon, catalogue exemplar.
// Load +X: hook end face → keeper left face. Flash on that face adds stand-off.
// Flash is a 4 mm display ridge across the land, NOT a claimed flash allowance; nominal clearance .20.
// Through-land PL at z=10; moved PL at z=18, wholly off the bearing face z=8..12.
// Tip rotates about root; a real beam curves, and this tip angle is the chord.
// Default overlapAt .34 approximately; derive solves actual tooth/keeper separation.
// No separate detent: clickAt null; this release coupon has no click by design.
// Keeper sectioned to +Y; missing near wall exposes the land; camera looks at the ridge.
// Side action N with through shutoff.
(function () {
  const A=Atlas,P={s:0,clr:.2,onLand:1,beam:24,root:14,beamT:4,tooth:4,drop:6,w:8,keeperH:4,keeperW:6,keeperZ:8,flash:4,angle:28,wall:3,frameW:24,frameL:36,ex:30};

  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);
  // Orthographic SVG uses the same triangles, including section voids and moving tools.
  function elevation(svg,p,d) {
    const faces=[],project=([x,y,z])=>[x-.55*y,-z+.3*y+.15*x];
    for(const pc of pieces(p,d)) for(const g of pc.geos){
      const a=g.getAttribute('position'),ix=g.getIndex(),n=ix?ix.count:a.count;
      for(let i=0;i<n;i+=3){const v=[];for(let j=0;j<3;j++){const k=ix?ix.getX(i+j):i+j;v.push([a.getX(k)+pc.at[0],a.getY(k)+pc.at[1],a.getZ(k)+pc.at[2]]);}
        faces.push({v:v.map(project),depth:v.reduce((s,q)=>s+q[1]-q[2]-.4*q[0],0),tok:parts.find(q=>q.n===pc.part).tok});}
    }
    const all=faces.flatMap(f=>f.v),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(460/w,270/h);
    svg.innerHTML=faces.sort((a,b)=>b.depth-a.depth).map(f=>`<polygon points="${f.v.map(q=>`${20+(q[0]-x)*k},${35+(q[1]-y)*k}`).join(' ')}" fill="var(${f.tok})" stroke="var(--ink)" stroke-width=".15"/>`).join('')+
      `<text x="12" y="18">SECTION · load +X → keeper · ridge on the land</text><text x="12" y="332">${readouts(p,d)[0][1]}</text>`;
  }

  function derive(p){const a=-p.s*p.angle*Math.PI/180,land=p.beam+(p.onLand?p.flash:0)+p.clr;
    const tipZ=s=>p.root-p.drop+p.beam*Math.sin(s*p.angle*Math.PI/180);
    let lo=0,hi=1;for(let i=0;i<24;i++){let m=(lo+hi)/2;if(tipZ(m)<p.keeperZ+p.keeperH)lo=m;else hi=m;}
    return {a,land,overlap:p.keeperZ+p.keeperH-tipZ(p.s),overlapAt:hi,clickAt:null};}
  function pieces(p,d){const hook=[slab([[p.tooth,p.root],[p.beam-p.tooth,p.root],[p.beam-p.tooth,p.root-p.drop],
      [p.beam,p.root-p.drop],[p.beam,p.root+p.beamT],[0,p.root+p.beamT],[0,p.root-p.drop],[p.tooth,p.root-p.drop]],p.w)];
    const ridge=p.onLand?A.cube(p.flash,p.w,p.keeperH,p.beam,-p.w/2,p.keeperZ):
      A.cube(p.flash,p.w,p.flash,p.beam-p.flash,-p.w/2,p.root+p.beamT);
    const rotate=g=>g.translate(0,0,-(p.root-p.drop)).rotateY(d.a).translate(0,0,p.root-p.drop);
    const frame=[A.cube(p.wall+p.tooth,p.frameW,p.root-p.drop,-p.wall,-p.frameW/2,0),
      A.cube(p.frameL,p.wall,p.wall,0,p.frameW/2-p.wall,0)];
    const keeper=[A.cube(p.keeperW,p.frameW/2,p.keeperH,d.land,0,p.keeperZ),
      A.cube(p.keeperW,p.wall,p.keeperZ-p.wall,d.land,p.frameW/2-p.wall,p.wall)];
    return [piece(1,'sectioned support housing / open window',frame,[0,0,0],[0,p.ex,0]),
      piece(2,'cantilever hook bearing land',hook.map(rotate),[0,0,0],[0,-p.ex,0]),
      piece(3,'keeper bearing shoulder',keeper,[0,0,0],[p.ex,0,0]),
      piece(4,'enlarged flash ridge',[rotate(ridge)],[0,0,0],[0,0,p.ex])];}

  const parts=[{"n": 1, "name": "Sectioned support body", "tok": "--p3", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 2, "name": "Snap hook catch", "tok": "--p5", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 3, "name": "Keeper", "tok": "--p6", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 4, "name": "Flash witness", "tok": "--p7", "qty": 1, "status": "design", "dims": "display coupon · mm"}];
  const readouts=(p,d)=>[['Flash on load-bearing face',p.onLand?'YES — stand-off / contact on flash':'NO — land wholly in one half',p.onLand?'warn':'ok'],
      ['Land stand-off',`${p.onLand?p.flash:0} mm display enlargement + ${p.clr} mm fit`,'ok'],
      ['Keeper overlap',`${Math.max(0,d.overlap).toFixed(2)} mm${d.overlap<=0?' — RELEASED':''}`,'ok'],
      ['Click vs overlap',`no click — by design; release overlapAt ${d.overlapAt.toFixed(2)}, clickAt null`,'ok'],
      ['Flash size','4 mm display ridge across the land; no process allowance asserted','ok']];
  Atlas.run({title:"Parting line on a land",eyebrow:"design-library / latches / parting-line-on-a-land",
    blurb:"A parting line through a snap bearing land puts flash directly in the load path.",meta:[["Row","L7-02 / M02"],["Status","teaching geometry; unqualified tooling"]],
    how:["A parting line through a snap bearing land puts flash directly in the load path.", "Switch the line location: the keeper visibly stands off against the enlarged ridge, then seats nearer the clean land when the ridge moves away.", "Stroke rotates the hook about its root as a stand-in for beam bending. The tooth clears the keeper; no separate detent is included.", "Print the hook on its broad section face, keeper on its foot. Watch layer cracks at the hook root and burrs on the bearing face.", "Body --p3, catch --p5, keeper --p6, flash --p7. The ridge is 4 mm across the land for visibility, not a moulder tolerance. The keeper is sectioned so that ridge is the thing you look at."],
    public:{title:"Parting line on a land",eyebrow:"Moraine Works / latches / parting line on a land",blurb:"Move the parting line off the face that carries the load.",meta:[["Row","L7-02 / M02"],["Purpose","print → mould"]],how:["Move the parting line off the face that carries the load.", "The first state shows flash holding the keeper away; the second moves the flash to a nonbearing edge.", "The ridge is deliberately enlarged and the keeper is cut away on the near side so the contact reads at thumbnail size. Its height is a display convention, not a process prediction.", "Print broad faces down and inspect the hook root. Stroke releases the hook; the missing housing wall exposes the contact."]},
    params:P,controls:[{type:'choice',key:'line',label:'PARTING LINE',options:[{label:'Through bearing land',set:{onLand:1}},{label:'Moved off land',set:{onLand:0}}],note:'Moves the real display ridge from the load face to the back edge.',affects:'all'},
      {key:'s',label:'STROKE — release hook',min:0,max:1,step:.01,note:'Lift the tooth clear of the keeper; the ridge follows the hook.',affects:'all'}],derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 345",
    view:{center:[22,-2,11],span:40,theta:-1.05,phi:.85}
  });
})();
