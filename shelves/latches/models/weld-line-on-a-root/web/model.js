// M04 / L7-08 — two buckle coupons always on screen: LEFT weld at fillet, RIGHT weld in bridge.
// Choice: narrow weld blades where two raised rivers converge; quarter-circle root fillets.
// Flow and blades are display witnesses, schematic only, not a flow solver.
// Choice: 72 mm coupon pitch, span 100; phi 1.12 lowers the eye (Atlas phi is measured from +Z).
// Load +X: prong tooth → keeper. Stroke rotates both prongs about the root; tip angle is the chord.
// clickAt null; overlapAt from lift. Side action N for the open coupon. No strength number.
// 2026-09-24 FIX: the neutral-axis pivot (2026-09-19) turned the root section too, so its upper half swung
// 1.02 mm into the frame at s=1 (probe hit at the frame corner). Pivot is now the root's TOP fibre z=t —
// the frame's own corner — and the tip underside carries a 2.5 chamfer so the chord swing stays off the keeper.
(function () {
  const A=Atlas,P={s:0,clr:.2,gateB:0,flow:1,W:34,H:22,t:5,winX:8,winW:18,winH:12,
    root:34,beam:26,beamW:8,fillet:5,tooth:5,drop:5,angle:24,planeT:5,blade:8,tipCh:2.5,
    weldT:2,weldW:4,beacon:4,flowW:3.5,flowT:3,pitch:72,ex:34};

  const piece=(part,tag,geos,at,explode)=>({part,tag,geos,at,explode});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);

  function derive(p){
    // the tooth's outer-bottom corner sits ON the pivot fibre (z = t), so its lift is beam·sin(a);
    // engagement is lost when it rises above the keeper's top face at t + drop + clr
    const lift=Math.asin(Math.min(1,(p.drop+p.clr)/p.beam))*180/Math.PI;
    return {angle:-p.s*p.angle*Math.PI/180,overlapAt:Math.min(1,lift/p.angle),clickAt:null,
      meetFail:p.root,meetOk:p.winX/2};
  }
  function frame(p,ox,kerf){
    const y0=-p.H/2,top=(p.H-p.winH)/2,geos=[];
    const bar=(x0,x1)=>{const k0=kerf-p.planeT/2-p.clr,k1=kerf+p.planeT/2+p.clr;
      if(k1<=x0||k0>=x1) geos.push(A.cube(x1-x0,p.H,p.t,ox+x0,y0,0));
      else{if(k0-x0>0.3)geos.push(A.cube(k0-x0,p.H,p.t,ox+x0,y0,0));
        if(x1-k1>0.3)geos.push(A.cube(x1-k1,p.H,p.t,ox+k1,y0,0));}};
    bar(0,p.winX);bar(p.winX+p.winW,p.W);
    geos.push(A.cube(p.winW,top,p.t,ox+p.winX,p.winH/2,0),A.cube(p.winW,top,p.t,ox+p.winX,y0,0));
    return geos;
  }
  function weld(p,ox,meet,hot){
    const root=meet===p.root,y=root?-p.beamW/2:0,z=p.t+(root?p.fillet:0);
    const geos=[A.cube(p.weldT,p.weldW,p.blade,ox+meet-p.weldT/2,y-p.weldW/2,z)];
    if(hot) geos.push(A.cube(p.beacon,p.beacon,p.beacon,ox+meet-p.beacon/2,y-p.beacon/2,z+p.blade));
    return geos;
  }
  function flowPaths(p,meet){
    const rail=(p.winH+p.flowW)/2;
    return [-1,1].map(side=>{
      const path=[[p.winX/2,0,p.t],[p.winX-p.flowW/2,side*rail,p.t],
        [p.winX+p.winW+p.flowW/2,side*rail,p.t],[p.root,-p.beamW/2,p.t+p.fillet]];
      return meet===p.root?path:path.reverse();
    });
  }
  function front(path,progress){
    const lengths=path.slice(1).map((b,i)=>Math.hypot(...b.map((v,j)=>v-path[i][j])));
    let remaining=progress*lengths.reduce((a,b)=>a+b,0);const out=[path[0]];
    for(let i=0;i<lengths.length&&remaining>0.001;i++){
      const f=Math.min(1,remaining/lengths[i]);
      out.push(path[i].map((v,j)=>v+f*(path[i+1][j]-v)));remaining-=lengths[i];
    }
    return out;
  }
  function rivers(p,ox,meet){
    const paths=flowPaths(p,meet),geos=[];
    for(const path of paths){const pts=front(path,p.flow);
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
        geos.push(slab([[0,a[2]],[len,b[2]],[len,b[2]+p.flowT],[0,a[2]+p.flowT]],p.flowW)
          .rotateZ(Math.atan2(dy,dx)).translate(ox+a[0],a[1],0));
      }
    }
    const gate=paths[0][0];
    return geos.concat([A.cube(p.beacon,p.beacon,p.flowT+p.beacon,
      ox+gate[0]-p.beacon/2,gate[1]-p.beacon/2,gate[2])]);
  }
  function prong(p,d,ox){
    const fillet=Array.from({length:13},(_,i)=>{const a=-Math.PI/2-i*Math.PI/24;
      return [p.fillet+p.fillet*Math.cos(a),p.t+p.fillet+p.fillet*Math.sin(a)];});
    return slab([[0,0],[p.beam-p.tipCh,0],[p.beam,p.tipCh],[p.beam,p.t+p.drop],[p.beam-p.tooth,p.t+p.drop],
      [p.beam-p.tooth,p.t],...fillet],p.beamW,-p.beamW/2)
      // ⭐⭐ PIVOT = the root's TOP fibre (z = t), which is the frame's own corner — 2026-09-24.
      // 2026-09-19 put it on the neutral axis (z = t/2) so the swept tip radius stayed under
      // the keeper's land — right for the tip, wrong at the root: a rigid rotation about a
      // mid-section axis turns the ROOT SECTION too, and its upper half swung 1.02 mm into the
      // frame at s=1 (the probe's frame/prong hit). About the top fibre every lower fibre
      // swings +X, away from the frame, and the fillet wall above it swings over open air.
      // What a top pivot swings furthest is the tip's bottom corner: hypot(beam, t) = 26.48,
      // proud of the land — hence the tipCh chamfer: hypot(beam, t − tipCh) = 26.12 < beam + clr.
      // (The 2026-09-19 objection was to a pivot at the top of the FILLET, z = t + fillet, which
      // swings that corner to 27.86; the beam's own top fibre is 1.38 mm closer.) The tip angle
      // is still the chord of a real curve — MODEL-SPEC rule 2.
      .translate(0,0,-p.t).rotateY(d.angle).translate(ox+p.root,0,p.t);
  }
  function pieces(p,d){
    const L=0,R=p.pitch,fail=d.meetFail,ok=d.meetOk;
    // the keeper's inner face IS the tooth's outer face plus one clearance
    const land=p.root+p.beam+p.clr;
    return [piece(1,'buckle frame / through-window',[...frame(p,L,fail),...frame(p,R,ok)],[0,0,0],[0,0,-p.ex]),
      // ⚠ annot: the header says it — "Flow is two raised rivers … schematic only" and the
      // weld blade is a "display witness, not a physical thickness". Both are drawn INTO the
      // material they describe, so they are labels, not parts.
      {...piece(2,'injection gate / advancing rivers',[...rivers(p,L,fail),...rivers(p,R,ok)],[0,0,0],[0,0,p.ex]), annot:true},
      piece(3,'filleted buckle prong',[prong(p,d,L),prong(p,d,R)],[0,0,0],[p.ex,0,0]),
      piece(4,'keeper bearing shoulder',[A.cube(p.tooth,p.beamW,p.drop,L+land,-p.beamW/2,p.t+p.clr),
        A.cube(p.tooth,p.beamW,p.drop,R+land,-p.beamW/2,p.t+p.clr)],[0,0,0],[p.ex*1.6,0,0]),
      {...piece(5,'weld meeting blade',[...weld(p,L,fail,!p.gateB),...weld(p,R,ok,!!p.gateB)],[0,0,0],[0,0,p.ex*2]), annot:true}];
  }

  function elevation(svg,p,d){
    const k=2.35,ox=28,oy=175,X=x=>ox+x*k,Y=y=>oy-y*k;
    const rect=(x,y,w,h,tok)=>`<rect x="${X(x)}" y="${Y(y+h)}" width="${w*k}" height="${h*k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const coupon=(x0,meet,tag)=>{
      const pr=x0+p.root;
      return rect(x0,-p.H/2,p.W,p.H,'--p3')+
        `<rect x="${X(x0+p.winX)}" y="${Y(p.winH/2)}" width="${p.winW*k}" height="${p.winH*k}" fill="var(--stage)" stroke="var(--ink)" stroke-width=".4"/>`+
        rect(pr, -p.beamW, p.beam, p.beamW,'--p5')+
        flowPaths(p,meet).map(path=>`<polyline points="${front(path,p.flow).map(v=>`${X(x0+v[0])},${Y(v[1])}`).join(' ')}" fill="none" stroke="var(--p4)" stroke-width="${p.flowW*k}" stroke-linejoin="round"/>`).join('')+
        rect(x0+meet-p.weldT/2, (meet===p.root?-p.beamW/2:0)-p.weldW/2, p.weldT, p.weldW,'--p7')+
        `<text x="${X(x0)}" y="${Y(-p.H/2-6)}" font-size="11">${tag}</text>`;
    };
    const ax=(x1,y1,x2,y2,label,tx,ty)=>{
      const xA=X(x1),yA=Y(y1),xB=X(x2),yB=Y(y2),dx=xB-xA,dy=yB-yA,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      return `<line x1="${xA}" y1="${yA}" x2="${xB}" y2="${yB}" stroke="var(--ink)" stroke-width="1.15"/>`+
        `<polygon points="${xB},${yB} ${xB-6*ux+3*uy},${yB-6*uy-3*ux} ${xB-6*ux-3*uy},${yB-6*uy+3*ux}" fill="var(--ink)"/>`+
        `<text x="${X(tx)}" y="${Y(ty)}" font-size="10">${label}</text>`;
    };
    svg.innerHTML=`<text x="12" y="18" font-size="11">PLAN · melt splits around the window · rivers converge at each blade</text>`+
      coupon(0,d.meetFail,'LEFT · GATE A · WELD AT FILLET — CRACK SITE')+
      coupon(p.pitch,d.meetOk,'RIGHT · GATE B · WELD IN RIGID BRIDGE')+
      ax(p.winX/2,p.H/2+4,d.meetFail,p.H/2+4,'fronts meet at flexing root',8,p.H/2+8)+
      ax(p.pitch+p.root,p.H/2+4,p.pitch+d.meetOk,p.H/2+4,'fronts meet in rigid bar',p.pitch+6,p.H/2+8)+
      `<text x="12" y="268" font-size="10">load +X → keeper · schematic flow, not a solver · blade thickness is display, not a weld width</text>`;
  }

  const parts=[{"n":1,"name":"Buckle frame","tok":"--p3","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":2,"name":"Injection gate / flow rivers","tok":"--p4","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":3,"name":"Filleted buckle prong","tok":"--p5","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":4,"name":"Keeper shoulder","tok":"--p6","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":5,"name":"Weld meeting blade","tok":"--p7","qty":1,"status":"design","dims":"display coupon · mm"}];
  const readouts=(p,d)=>[['Left coupon','Weld blade at filleted root — crack you get for free','ok'],
    ['Right coupon','Weld blade in rigid bridge — fronts meet off the flexure','ok'],
    ['Front progress',p.flow<1?`${(p.flow*100).toFixed(0)}% along each window rail`:'Rivers meet at the indicated blade','ok'],
    ['Flow evidence','Schematic only — verify with short shots / flow analysis','ok'],
    ['Click vs overlap',`no click — by design; overlapAt ${d.overlapAt.toFixed(2)}, clickAt null`,'ok'],
    ['Strength','Unknown; no weld-strength or force number assigned','ok']];
  Atlas.run({title:"Weld line on a root",eyebrow:"design-library / latches / weld-line-on-a-root",
    blurb:"Melt divides around the female window. Where it reunites matters when that material is also the flexing root.",
    meta:[["Row","L7-08 / M04"],["Status","teaching geometry; unqualified tooling"]],
    how:["LEFT: gate in the rigid bar, weld blade at the flexing fillet — the crack you get for free. RIGHT: gate at the root, weld blade in the rigid bar. Both coupons stay on screen.",
      "The narrow blade is a display witness of the meeting plane, not a physical weld thickness. Raised rivers split around the window and converge at the blade; this is a schematic, not a prediction of resin flow.",
      "Choice drops a beacon on the coupon you are inspecting. Advance FLOW FRONTS to watch each pair of rivers run from its gate to its blade.",
      "Stroke flexes both prongs about the root (the tip angle is the chord of a real curve). Print broad faces down; a printed coupon cannot qualify a moulded weld.",
      "Frame --p3 Overture red PETG; rivers --p4 Overture white PETG; prong --p5 Overture green PETG; keeper --p6 Anycubic clear PETG; weld blade --p7 Anycubic grey PETG."],
    public:{title:"Weld line on a root",eyebrow:"Moraine Works / latches / weld line on a root",
      blurb:"A weld line at a flexing fillet can become the crack initiation site.",
      meta:[["Row","L7-08 / M04"],["Purpose","print → mould"]],
      how:["Two buckle coupons sit side by side. On the left the flow fronts meet at the flexing fillet; on the right they meet in a rigid bar.",
        "The tall coloured blade is the meeting plane, drawn thick on purpose. It is a witness, not a weld width or a strength claim.",
        "Rivers on the window rails are a schematic of split flow around a real through-window. Confirm the gate with short shots or flow analysis.",
        "Stroke flexes both prongs. A printed coupon cannot establish moulded weld strength."]},
    params:P,controls:[{type:'choice',key:'gate',label:'GATE POSITION',options:[{label:'A — meet AT fillet',set:{gateB:0}},{label:'B — meet in rigid bridge',set:{gateB:1}}],note:'Beacons the coupon whose meeting plane you are inspecting. Both blades stay in view.',affects:'all'},
      {key:'flow',label:'FLOW FRONTS — advance',min:0,max:1,step:.01,note:'Schematic short-shot along both window rails, from each gate to its meeting blade.',affects:'all'},
      {key:'s',label:'STROKE — flex buckle prong',min:0,max:1,step:.01,note:'Rotate both prongs about the filleted root to release the keeper.',affects:'all'}],
    derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 280",
    // ⚠ tags: 'buckle' alone is ambiguous — it appears in both the frame and the prong.
    works:{touch:[['keeper','filleted']],moves:['filleted'],stays:['buckle frame','keeper']},
    // ⚠ CAMERA — 2026-09-19. theta was .22, which looks almost straight down the x axis;
    // the two coupons are separated by `pitch` in x, so they stacked one behind the other
    // and the whole premise — two coupons side by side — was invisible. Screen-right maps
    // to the x axis by -sin(theta), so a comparison spread along x wants theta near -pi/2.
    view:{center:[68,0,7],span:130,theta:-1.45,phi:1.12}
  });
})();
