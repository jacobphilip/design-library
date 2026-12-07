// M03 / L7-03 — generic housing cantilever; catalogue through-shutoff / slide alternatives.
// Load +X → tooth end face / keeper shoulder; tool motion is illustrative and unloaded.
// Window floor absent x=2..12; a drafted core tongue reaches the hook underside through it.
// Trapped variant restores that floor; the tongue is replaced by a slide withdrawing -Y.
// Parting Z; section removes front/roof of cavity. Core down, cavity up; slide moves first.
// Stroke opens tooling and rotates tip about root; real beam curves, tip angle is the chord.
// No detent in this tooling coupon: clickAt null; overlapAt solved from keeper height.
// Shutoff draft 3° is a drawn choice, not tooling approval. All tongues / walls ≥2 mm.
// Choice: longitudinal half-section at Y=0, viewed from -Y; tooth and keeper stay exposed.
// Tool opening remains illustrative; the lateral slide travels toward this section view.
(function () {
  const A=Atlas,P={s:0,clr:.2,trapped:0,w:24,l:36,wall:3,base:3,roof:18,rootX:-14,rootZ:12,beam:24,beamT:3,tooth:4,drop:5,hookW:8,winX:2,winW:10,winY:12,angle:22,shutoff:3,toolT:4,toolGap:4,travel:20,slideReach:22,ex:32};

  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);
  // Orthographic SVG uses the same triangles, including section voids and moving tools.
  function elevation(svg,p,d) {
    const faces=[],project=([x,y,z])=>[x,-z];
    for(const pc of pieces(p,d)) for(const g of pc.geos){
      const a=g.getAttribute('position'),ix=g.getIndex(),n=ix?ix.count:a.count;
      for(let i=0;i<n;i+=3){const v=[];for(let j=0;j<3;j++){const k=ix?ix.getX(i+j):i+j;v.push([a.getX(k)+pc.at[0],a.getY(k)+pc.at[1],a.getZ(k)+pc.at[2]]);}
        faces.push({v:v.map(project),depth:v.reduce((s,q)=>s+q[1],0),tok:parts.find(q=>q.n===pc.part).tok});}
    }
    const all=faces.flatMap(f=>f.v),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(460/w,270/h);
    svg.innerHTML=faces.sort((a,b)=>b.depth-a.depth).map(f=>`<polygon points="${f.v.map(q=>`${20+(q[0]-x)*k},${35+(q[1]-y)*k}`).join(' ')}" fill="var(${f.tok})" stroke="var(--ink)" stroke-width=".15"/>`).join('')+
      `<text x="12" y="18">SIDE SECTION Y=0 · load +X → shoulder</text><text x="12" y="332">${readouts(p,d)[0][1]} · slide toward viewer</text>`;
  }

  function derive(p){const angle=-p.angle*p.s*Math.PI/180;
    const release=Math.asin((p.drop-p.clr)/p.beam)*180/Math.PI/p.angle;
    return {angle,slides:p.trapped?1:0,open:p.travel*Math.max(0,(p.s-.35)/.65),slide:p.travel*Math.min(1,p.s/.35),
      taper:(p.rootZ-p.drop)*Math.tan(p.shutoff*Math.PI/180),overlapAt:release,clickAt:null};}
  function pieces(p,d){const floor=[A.cube(p.winX+p.l/2,p.w/2,p.base,-p.l/2,0,0),
      A.cube(p.l/2-p.winX-p.winW,p.w/2,p.base,p.winX+p.winW,0,0)];
    if(p.trapped)floor.push(A.cube(p.winW,p.w/2,p.base,p.winX,0,0));
    else floor.push(A.cube(p.winW,(p.w-p.winY)/2,p.base,p.winX,p.winY/2,0));
    floor.push(A.cube(p.l,p.wall,p.roof-p.base,-p.l/2,p.w/2-p.wall,p.base),
      A.cube(p.l/2+p.rootX+p.tooth,p.w/2-p.wall,p.rootZ-p.drop-p.base,-p.l/2,0,p.base));
    const hook=slab([[p.rootX+p.tooth,p.rootZ],[p.rootX+p.beam-p.tooth,p.rootZ],
      [p.rootX+p.beam-p.tooth,p.rootZ-p.drop],[p.rootX+p.beam,p.rootZ-p.drop],
      [p.rootX+p.beam,p.rootZ+p.beamT],[p.rootX,p.rootZ+p.beamT],[p.rootX,p.rootZ-p.drop],[p.rootX+p.tooth,p.rootZ-p.drop]],p.hookW/2,p.hookW/4)
      .translate(-p.rootX,0,-(p.rootZ-p.drop)).rotateY(d.angle).translate(p.rootX,0,p.rootZ-p.drop);
    const core=[A.cube(p.l,p.w/2,p.toolT,-p.l/2,0,-p.toolGap-p.toolT)];
    if(!p.trapped)core.push(slab([[p.winX+p.clr,-p.toolGap],[p.winX+p.winW-p.clr,-p.toolGap],
      [p.winX+p.winW-p.clr-d.taper,p.rootZ-p.drop-p.clr],[p.winX+p.clr+d.taper,p.rootZ-p.drop-p.clr]],p.hookW/2,p.hookW/4));
    const cavity=[A.cube(p.l,p.wall,p.roof+p.toolGap,-p.l/2,p.w/2+p.clr,0),
      A.cube(p.l,p.w/2,p.toolT,-p.l/2,0,p.roof+p.toolGap)];
    const out=[piece(1,'sectioned housing / floor window',floor,[0,0,0],[0,0,-p.ex],{stage:2}),
      piece(2,'cantilever hook', [hook],[0,0,0],[0,-p.ex,0],{stage:1}),
      piece(3,'keeper shoulder',[A.cube(p.wall,p.hookW/2,p.drop,p.rootX+p.beam+p.clr,0,p.rootZ-p.drop-p.clr),
        A.cube(p.wall,p.hookW/2,p.rootZ-p.drop-p.clr-p.base,p.winX+p.winW,0,p.base)],
        [0,0,0],[p.ex,0,0],{stage:1}),
      piece(4,'core half / drafted shutoff tongue',core,[0,0,-d.open],[0,0,-p.ex],{stage:0}),
      piece(4,'sectioned cavity half',cavity,[0,0,d.open],[0,0,p.ex],{stage:0})];
    if(p.trapped)out.push(piece(4,'side action slide',[A.cube(p.winW-p.clr*2,p.slideReach+p.hookW/2,p.rootZ-p.drop-p.base-p.clr*2,
      p.winX+p.clr,-p.slideReach,p.base+p.clr)],[0,-d.slide,0],[0,-p.ex,0],{stage:0}));
    return out;}

  const parts=[{"n": 1, "name": "Housing with window choice", "tok": "--p3", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 2, "name": "Cantilever catch", "tok": "--p5", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 3, "name": "Keeper shoulder", "tok": "--p6", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 4, "name": "Cavity / core / optional slide", "tok": "--p7", "qty": 1, "status": "design", "dims": "display coupon · mm"}];
  const readouts=(p,d)=>[['Side action count',`${d.slides} — ${d.slides?'Y: lateral slide required':'N: straight-pull shutoff'}`,d.slides?'warn':'ok'],
      ['Access behind hook',p.trapped?'Floor traps underside steel':'Open through-window for core tongue','ok'],
      ['Tool opening',`${d.open.toFixed(1)} mm per half; slide ${p.trapped?d.slide.toFixed(1):0} mm`,'ok'],
      ['Shutoff draft',`${p.shutoff}° drawn; toolmaker to qualify`,'ok'],
      ['Click vs overlap',`no click — by design; overlapAt ${d.overlapAt.toFixed(2)}, clickAt null`,'ok']];
  Atlas.run({title:"Window versus undercut",eyebrow:"design-library / latches / window-vs-undercut",
    blurb:"A window behind the hook lets straight-pull steel form its underside. Close that window and the steel becomes trapped.",meta:[["Row","L7-03 / M03"],["Status","teaching geometry; unqualified tooling"]],
    how:["A window behind the hook lets straight-pull steel form its underside. Close that window and the steel becomes trapped.", "Stroke first withdraws the lateral slide, then opens the cavity and core along Z. The hook also releases in an unloaded demonstration; this is not a moulding cycle simulation.", "The window variant has a 3° drafted tongue through a genuine opening. The trapped variant replaces it with a slide entering from the open front section.", "Print the housing floor down, hook broad face down, and tools separately. Inspect the shutoff land and the root across layers.", "Housing --p3, catch --p5, keeper --p6, tools --p7. The front and roof are cut away so the steel behind the hook stays visible."],
    public:{title:"Window versus undercut",eyebrow:"Moraine Works / latches / window versus undercut",blurb:"The opening behind a hook determines whether its underside can be formed without a side action.",meta:[["Row","L7-03 / M03"],["Purpose","print → mould"]],how:["The opening behind a hook determines whether its underside can be formed without a side action.", "Switch between a through-window and a closed floor; the tool changes from a vertical tongue to a lateral slide.", "Stroke withdraws the slide before opening the two tool halves. The simultaneous hook release is an unloaded teaching motion.", "Print the parts separately on broad faces. Drafted shutoffs require toolmaker review; the side action count describes this drawn arrangement."]},
    params:P,controls:[{type:'choice',key:'route',label:'MOULD DECISION',options:[{label:'Through-window + shutoff',set:{trapped:0}},{label:'Trapped undercut + slide',set:{trapped:1}}],note:'Restore the floor and vertical access disappears: a lateral tool must form the underside.',affects:'all'},
      {key:'s',label:'STROKE — release / open tool',min:0,max:1,step:.01,note:'Hook lifts; slide withdraws first, then cavity +Z and core −Z separate. Unloaded teaching sequence.',affects:'all'}],derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 345",
    view:{center:[0,0,9],span:58,theta:-Math.PI/2,phi:Math.PI/2}
  });
})();
