// M05 / L7-12 — catalogue L1-10 rocker on trunnions, not a production teardown.
// FDM: rocker and capped trunnions are one part, free inside printed bearing clearances.
// Moulded: rocker bore replaces integral axle; a separate axial pin joins the pieces.
// Moulded bosses split at z=pivot into saddles + caps; their bores lie on the parting plane.
// Frame/caps draw ±Z; separate rocker draws ±Y through its axial bore. Side action N.
// Body and rocker are moulded separately then pinned: never claim one-shot moving assembly.
// Load downward at +X paddle → pin → bearing bosses. No latch tooth/detent in this hinge coupon.
// Stroke is rigid rotation about the actual Y pin axis; no mesh bending.
// overlapAt null, clickAt null: no click by design. Bearings clr .20 per face.
// Sectioned open frame and visible end caps expose the captive / separate axle distinction.
(function () {
  const A=Atlas,P={s:0,clr:.2,moulded:0,l:40,w:30,base:3,wall:4,pivot:12,bossW:20,bossH:18,bearingY:9,rockL:34,rockW:12,rockT:4,hubR:5.5,pinR:3,capR:4.5,capT:2,angle:22,segments:40,ex:30};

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
      `<text x="12" y="18">HINGE SECTION · load ↓ at paddle · pin axis Y</text><text x="12" y="332">${readouts(p,d)[0][1]}</text>`;
  }

  const circle=(r,p)=>A.poly(Array.from({length:p.segments},(_,i)=>[r*Math.cos(i*2*Math.PI/p.segments),r*Math.sin(i*2*Math.PI/p.segments)]));
  function boreShape(p,w,h,r){const sh=A.poly([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]);sh.holes.push(circle(r,p));return sh;}
  function axle(p,r,len,y){return A.extrude(circle(r,p),len).rotateX(Math.PI/2).translate(0,y+len, p.pivot);}
  function saddle(p,r,upper){const pts=[[-p.bossW/2,-p.bossH/2],[p.bossW/2,-p.bossH/2],[p.bossW/2,0]];
    for(let i=0;i<=p.segments/2;i++){const a=i*Math.PI/(p.segments/2);pts.push([r*Math.cos(a),-r*Math.sin(a)]);}
    pts.push([-p.bossW/2,0]);return A.poly(upper?pts.map(([x,z])=>[x,-z]).reverse():pts);}
  function derive(p){return {angle:p.s*p.angle*Math.PI/180,bore:p.pinR+Math.max(.05,p.clr),slides:p.moulded?0:null,overlapAt:null,clickAt:null};}
  function pieces(p,d){const body=[],caps=[];
    for(const side of [-1,1]){
      const y=side<0?-p.bearingY-p.wall:p.bearingY;
      if(p.moulded){
        body.push(A.extrude(saddle(p,d.bore,false),p.wall).rotateX(Math.PI/2).translate(0,y+p.wall,p.pivot));
        caps.push(A.extrude(saddle(p,d.bore,true),p.wall).rotateX(Math.PI/2).translate(0,y+p.wall,p.pivot));
      }else body.push(A.extrude(boreShape(p,p.bossW,p.bossH,d.bore),p.wall).rotateX(Math.PI/2).translate(0,y+p.wall,p.pivot));
      body.push(A.cube(p.l,p.wall,p.base,-p.l/2,y,0));}
    for(const x of [-p.l/2,p.l/2-p.wall])body.push(A.cube(p.wall,2*p.bearingY,p.base,x,-p.bearingY,0));
    const hub=circle(p.hubR,p);if(p.moulded)hub.holes.push(circle(d.bore,p));
    const rock=[A.extrude(hub,p.rockW).rotateX(Math.PI/2).translate(0,p.rockW/2,p.pivot)];
    // Paddle halves miss the bore; the hub joins them without filling the pin hole.
    for(const side of [-1,1])rock.push(A.cube(p.rockL/2-p.hubR+p.rockT/2,p.rockW,p.rockT,side<0?-p.rockL/2:p.hubR-p.rockT/2,-p.rockW/2,p.pivot-p.rockT/2));
    const tip=p.bearingY+p.wall+p.clr,len=2*tip;
    const pin=[axle(p,p.pinR,len,-tip),axle(p,p.capR,p.capT,tip),axle(p,p.capR,p.capT,-tip-p.capT)];
    if(!p.moulded)rock.push(...pin);
    const rotate=g=>g.translate(0,0,-p.pivot).rotateY(d.angle).translate(0,0,p.pivot);
    const out=[piece(1,'open bearing housing / actual transverse bores',body,[0,0,0],[0,0,-p.ex],{stage:3,jump:true}),
      piece(2,p.moulded?'separate bored rocker':'rocker with fused capped trunnions',rock.map(rotate),[0,0,0],
        p.moulded?[0,0,p.ex]:[0,p.ex,0],{stage:2,jump:!p.moulded})];
    if(p.moulded){
      out.push(piece(1,'separate boss caps / split at pin centreline',caps,[0,0,0],[0,0,p.ex*2],{stage:1}));
      // One removable end retainer is required for insertion; it is a separate physical piece.
      out.push(piece(3,'separate headed hinge pin',pin.slice(0,2),[0,0,0],[0,p.ex*2,0],{stage:0}),
        piece(3,'removable end retainer',[pin[2]],[0,0,0],[0,-p.ex,0],{stage:0}));}
    return out;}

  const parts=[{"n": 1, "name": "Open bearing housing", "tok": "--p3", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 2, "name": "Rocker actuator", "tok": "--p4", "qty": 1, "status": "design", "dims": "display coupon · mm"}, {"n": 3, "name": "Separate hinge pin and retainer", "tok": "--p7", "qty": 1, "status": "design", "dims": "display coupon · mm"}];
  const readouts=(p,d)=>[['Manufacturing route',p.moulded?'Separate mouldings + axial pin assembly':'Free in FDM; IMPOSSIBLE as one-shot captive moving moulding',p.moulded?'ok':'warn'],
      ['Side action count',p.moulded?'0 — N; saddle/caps draw Z, rocker bore draws Y':'One-shot route blocked by captive bearing gaps',p.moulded?'ok':'warn'],
      ['Parting line',`Boss split at pin centreline Z = ${p.pivot} mm`,'ok'],
      ['Bearing fit',`${(d.bore-p.pinR).toFixed(2)} mm / face — user supplied`,'ok'],
      ['Assembly',p.moulded?'Seat rocker, close boss caps, insert pin, fit retainer':'Print captive; Explode jumps the impossible disassembly','ok'],
      ['Click vs overlap','no click — by design; overlapAt null, clickAt null','ok']];
  Atlas.run({title:"Print in place versus pin",eyebrow:"design-library / latches / print-in-place-vs-pin",
    blurb:"A printer can leave clearance around captive trunnions. A one-shot mould cannot release steel from the same moving assembly.",meta:[["Row","L7-12 / M05"],["Status","teaching geometry; unqualified tooling"]],
    how:["A printer can leave clearance around captive trunnions. A one-shot mould cannot release steel from the same moving assembly.", "Switch to MOULDED: the rocker gains a bore and the differently coloured separate pin passes through it and both bearing bosses. Pull the pin and lift the boss caps before lifting the rocker.", "The boss bores lie on the split between open saddles and separate caps. Frame and caps draw along Z; the separate rocker mould draws along its bore in Y. Cap fastening is omitted from this unloaded coupon.", "FDM Explode jumps the captive rocker out for inspection; that is not an assembly route. Print the FDM coupon with the pin axis vertical and qualify bridging and bearing clearance.", "Body --p3, rocker and fused trunnions --p4, separate pin/retainer --p7. Print the moulded teaching parts separately, then pin and retain them."],
    public:{title:"Print in place versus pin",eyebrow:"Moraine Works / latches / print in place versus pin",blurb:"The print-in-place hinge becomes separate mouldings joined by a pin.",meta:[["Row","L7-12 / M05"],["Purpose","print → mould"]],how:["The print-in-place hinge becomes separate mouldings joined by a pin.", "The first state has a captive axle integral with the rocker. The second exposes split bosses, a bored rocker and a removable headed pin with an end retainer.", "Bosses split into open saddles and caps at the pin centreline. Frame and caps draw along Z; the separate rocker draws along Y. This layout avoids side actions; cap fastening is omitted.", "Stroke rotates both versions. Explode shows the pin removal sequence; the captive printed version jumps apart only as a display aid."]},
    params:P,controls:[{type:'choice',key:'route',label:'PRINT → MOULD',options:[{label:'FDM — fused trunnions, print in place',set:{moulded:0}},{label:'MOULDED — separate rocker + pin',set:{moulded:1}}],note:'The captive integral axle becomes a removable pin through real rocker and boss bores.',affects:'all'},
      {key:'s',label:'STROKE — rock paddle',min:0,max:1,step:.01,note:'Rigid rocker rotation about its actual pin axis; both routes operate.',affects:'all'},
      {key:'clr',label:'Bearing clearance / face',min:.05,max:.4,step:.05,unit:' mm',note:'Your supplied running fit; no moulding tolerance is asserted.',affects:'all'}],derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 345",
    view:{center:[0,0,10],span:66,theta:.45,phi:.85}
  });
})();
