// L7-14 — Shutoff flash on a snap window (G:R7-14). EXHIBIT: BAD (left) and GOOD (right) — same hook, same worn shutoff gap, different place.
// The hook's engaging face (tooth underside, z = zE) is formed by core steel — a finger — rising through the window in the base plate: L7-03's side-action-N trick.
// BAD: the finger ends in a knife edge exactly at the engaging plane and its outer face is a sliding shutoff against the cavity all the way down to the plate.
//   That thin steel wears; the gap opens at the tooth corner and the fin hangs from the ENGAGING FACE, into the keeper's path.
// GOOD: the window is e wider and the finger steps up past the engaging plane to a broad horizontal land 3 mm above it. The land closes in compression;
//   when it wears, the fin lands on the tip face, which nothing bears on. Same gap, same fin — only its address changed.
// In service the keeper (not drawn) is stopped by the tooth underside at z = zE — the face the bad fin lands on. The steel halves carry no latch load.
// Stroke — at zero the mould is closed with the part sitting at clr in both halves; at one it is open: cavity +exV, core −exC, part stays on the ejector plane, fins stay with the part.
// Shutoff gap g and fin length fl are display enlargements so the fin reads at thumbnail size — no wear or flash figure is asserted.
// Everything is a 10 mm slice of the mould with the section face toward the camera; the part is a full prism, so nothing is a lathe cut.
// No click and no keeper: clickAt null. overlapAt is the s at which the bad finger has dropped clear of the plate, i.e. the part is free of the core.
// Colours: moulded part --p5, cavity half --p3, core half + finger --p4, flash --p7. Parting line at the plate underside; side action N in both — that is the point of the window.
// 'warn' on the bad specimen's readout is static, following L7-02's precedent for the bad half of an exhibit. 2026-09-24.
// ⚠ looks.py rewrites the FIRST `s:<number>` in the source, so no comment above the params may contain one — that cost a round.
(function () {
  const A=Atlas,P={s:0,clr:.2,T:3,L:24,W:10,bx:6,bt:3,tooth:6,zE:13,lip:7,H:23,e:5,g:2.5,fl:4.5,zL:16,m:3,coreT:6,top:6,exV:25,exC:18,D:36};

  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);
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
      `<text x="12" y="18">SECTION · BAD left, GOOD right · the fin grows where plastic meets the shutoff</text><text x="12" y="332">${readouts(p,d)[3][1]}</text>`;
  }

  function derive(p){const tip=p.bx+p.bt+p.tooth,c=p.clr;
    // offset of the tooth ramp (tip,zE+lip)→(bx+bt,H) by clr, for the cavity outline
    const rx=-p.tooth,rz=p.H-p.zE-p.lip,len=Math.hypot(rx,rz),nx=rz/len*c,nz=p.tooth/len*c;
    const ax=tip+nx,az=p.zE+p.lip+nz;                       // offset ramp passes through (ax,az) with direction (rx,rz)
    const rampTopX=ax+rx*((p.H+c-az)/rz),rampTipZ=az+rz*((tip+c-ax)/rx);
    return {tip,rampTopX,rampTipZ,overlapAt:Math.min(1,(p.zE-c)/p.exC),clickAt:null,openV:p.s*p.exV,openC:p.s*p.exC};}

  function specimen(p,d,good,X){const c=p.clr,tip=d.tip,wx1=good?tip+p.e:tip,zTop=p.H+p.top,W=p.W;
    const hook=[slab([[0,0],[p.bx+p.bt,0],[p.bx+p.bt,p.zE],[tip,p.zE],[tip,p.zE+p.lip],[p.bx+p.bt,p.H],[p.bx,p.H],[p.bx,p.T],[0,p.T]],W),
      slab([[wx1,0],[p.L,0],[p.L,p.T],[wx1,p.T]],W)];
    // cavity: everything above the parting plane that is not part, offset by clr; the wall outboard of the tooth is the shutoff
    const cav=[[-p.m,c],[-c,c],[-c,p.T+c],[p.bx-c,p.T+c],[p.bx-c,p.H+c],[d.rampTopX,p.H+c],[tip+c,d.rampTipZ]];
    if(good) cav.push([tip+c,p.zL+p.g+c],[wx1+c,p.zL+p.g+c]);   // worn horizontal land, g high, above the tooth's tip face
    cav.push([wx1+c,p.T+c],[p.L+c,p.T+c],[p.L+c,c],[p.L+p.m,c],[p.L+p.m,zTop],[-p.m,zTop]);
    // core: a block under the parting plane with the window finger rising through the plate to form the engaging face
    const core=[[-p.m,-p.coreT],[p.L+p.m,-p.coreT],[p.L+p.m,-c],[wx1-c,-c]];
    if(good) core.push([wx1-c,p.zL-c],[tip+c,p.zL-c],[tip+c,p.zE-c]);            // step up to the land: the finger also forms the tip face
    else core.push([wx1-c,p.zE-p.fl-c],[tip-p.g-c,p.zE-p.fl-c],[tip-p.g-c,p.zE-c]);  // knife edge worn back by g at the tooth corner
    core.push([p.bx+p.bt+c,p.zE-c],[p.bx+p.bt+c,-c],[-p.m,-c]);
    const fin=good?[[tip,p.zL],[tip+p.fl,p.zL],[tip+p.fl,p.zL+p.g],[tip,p.zL+p.g]]           // horizontal fin on the tip face, 3 mm above the engaging plane
      :[[tip-p.g,p.zE-p.fl],[tip,p.zE-p.fl],[tip,p.zE],[tip-p.g,p.zE]];                      // vertical fin hanging from the engaging face's outer corner
    const n=0,tag=good?'good':'bad';
    return [piece(n+1,`${tag} hook coupon`,hook,[X,0,0],[0,0,0]),
      piece(n+2,`${tag} cavity half`,[slab(cav,W).translate(0,0,d.openV)],[X,0,0],[0,0,p.exV]),   // stroke baked into the geometry, `at` static
      piece(n+3,`${tag} core half with window finger`,[slab(core,W).translate(0,0,-d.openC)],[X,0,0],[0,0,-p.exC]),
      piece(n+4,`${tag} flash fin`,[slab(fin,W)],[X,0,0],[0,-p.exV/2,0])];}
  function pieces(p,d){return [...specimen(p,d,false,0),...specimen(p,d,true,p.D)];}

  // one parts row per role, qty 2: the exhibit is two of each; pieces keep their own bad/good tags
  const parts=[{"n":1,"name":"Hook coupon (BAD left, GOOD right)","tok":"--p5","qty":2,"status":"design","dims":"display coupon · mm"},
    {"n":2,"name":"Cavity half","tok":"--p3","qty":2,"status":"design","dims":"steel, 10 mm slice"},
    {"n":3,"name":"Core half with window finger — knife edge (BAD) / stepped land (GOOD)","tok":"--p4","qty":2,"status":"design","dims":"steel, 10 mm slice"},
    {"n":4,"name":"Flash fin — on the engaging face (BAD) / on the tip face (GOOD)","tok":"--p7","qty":2,"status":"design","dims":"display enlargement"}];
  const readouts=(p,d)=>[['BAD — fin lands on','the ENGAGING FACE: the finger ends in a knife edge at z = zE, the gap opens at the tooth corner, the fin hangs into the keeper\'s path','warn'],
      ['GOOD — fin lands on',`the tip face, ${(p.zL-p.zE).toFixed(0)} mm above the engaging plane; a ${(p.e-2*p.clr).toFixed(1)} mm horizontal land takes the closing force in compression`,'ok'],
      ['Shutoff gap',`${p.g} mm drawn, fin ${p.fl} mm long — display enlargement; no wear or flash figure asserted`,'ok'],
      ['Mould',p.s<.02?'closed — part at clr in both halves':p.s<1?`opening: cavity +${d.openV.toFixed(1)} mm, core −${d.openC.toFixed(1)} mm`:'open — part free, fins stay with the plastic','ok'],
      ['Click vs overlap',`no click — a mould exhibit; part clear of the core finger from s = ${d.overlapAt.toFixed(2)}, clickAt null`,'ok'],
      ['Side action','N in both — the window is what lets the finger form the undercut without a slide','ok']];
  Atlas.run({title:"Shutoff flash on a snap window",eyebrow:"design-library / latches / shutoff-flash-window",exhibit:true,
    blurb:"The steel that forms a snap window wears, and where its shutoff meets plastic is where the flash lands. Put that line on a face nothing bears on.",
    meta:[["Row","L7-14"],["Status","teaching geometry; unqualified tooling"]],
    how:["Two identical hooks in two moulds, sectioned. In each, a core finger rises through the base-plate window to form the tooth's underside — the engaging face — so no side action is needed.",
      "Left, BAD: the finger stops at the engaging plane in a knife edge and slides against the cavity down its outer face. Thin steel; it wears and deflects; the gap opens at the tooth corner and the flash fin hangs from the very face the keeper bears on.",
      "Right, GOOD: the window is a little wider and the finger steps up past the engaging plane to a broad horizontal land. The land closes in compression, so it wears slowly, and when it does the fin lands on the tip face — the lead-in, which carries no load.",
      "Stroke opens the mould: the cavity lifts, the core drops, the part stays on the ejector plane and its fin goes with it. At full stroke both fins are exposed and you can see whose is on a working face.",
      "Part --p5, cavity --p3, core --p4, flash --p7. The gap and fin are drawn many times oversize so they read at thumbnail; no wear rate or flash thickness is claimed."],
    public:{title:"Shutoff flash on a snap window",eyebrow:"Moraine Works / latches / shutoff flash on a snap window",
      blurb:"Where the mould steel meets across a snap window is where the flash grows. Put that line on a face the latch never bears on.",meta:[["Row","L7-14"],["Purpose","print → mould"]],
      how:["A snap hook can be moulded without a side action by letting a finger of steel rise through a window under the tooth to form its underside. That finger meets the other mould half at a shutoff, and a shutoff wears.",
        "Left: the finger ends exactly at the engaging face, so when it wears the flash forms on the face the keeper grips. Right: the finger steps up past that face to a broad land, so the same wear puts the flash on the lead-in face instead, where nothing bears.",
        "Drag the stroke to open the mould and free the part; each fin stays on the face it grew on. The gap and fin are drawn oversize so the difference reads at a glance.",
        "The lesson carries over from any printed prototype: the print has no shutoff, so this only appears in steel. Ask the moulder where the finger lands before the tool is cut."]},
    params:P,controls:[{key:'s',label:'STROKE — open the mould',min:0,max:1,step:.01,note:'Cavity lifts, core drops, the part and its flash stay put.',affects:'all'}],
    works:{touch:[['bad hook','bad cavity'],['bad hook','bad core'],['bad flash','bad hook'],['good hook','good cavity'],['good hook','good core'],['good flash','good hook']],
      moves:['bad cavity','bad core','good cavity','good core'],stays:['bad hook','good hook','bad flash','good flash']},
    derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 345",
    view:{center:[30,0,12],span:72,theta:-1.05,phi:.85}
  });
})();
