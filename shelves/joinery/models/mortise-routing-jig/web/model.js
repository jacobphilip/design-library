// M90 — Mortise routing jig; INDEX A5-34; no seed; mm.
// Capsule guide slot and finished capsule mortise share a 20 mm centre travel.
// Defaults: Ø18 bush / 18.40 slot; 8 mm tenon / 8.40 mortise, .20 per face.
// Tenon length 28 / mortise 28.40; cut depth 12 in 20 stock leaves 8 floor.
// Jig has one face fence; clamps and router omitted. Steel cutter diameter sets width.
// Loose tenon is intentionally beside the rail; placement into the mortise is −z.
// Downward bearing −z meets pocket floor; shoulders/glue, not this loose fit, retain uplift.
(function () {
  const A=Atlas,P={len:70,w:30,stock:20,depth:12,travel:20,cutter_d:8,guide_d:18,guide_id:10,
    jig_w:46,jig_l:80,jig_t:5,fence_t:4,fence_h:10,flange_r:13,flange_t:2,tenon_h:20,side_gap:8,clr:.20,open:0};
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const circle=r=>Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24)]);
  function capsule(r,travel) {
    return [1,-1].flatMap(s=>Array.from({length:17},(_,i)=>{const a=(s>0?0:Math.PI)+i*Math.PI/16;
      return [r*Math.cos(a),s*travel/2+r*Math.sin(a)];}));
  }
  function derive(P) {
    const mort=P.cutter_d/2+P.clr,slot=P.guide_d/2+P.clr,floor=P.stock-P.depth,jigZ=P.stock+P.clr;
    const guideZ=jigZ+P.clr,headZ=jigZ+P.jig_t+P.clr,tenonX=P.jig_w/2+P.side_gap+P.cutter_d/2;
    const wall=Math.min(floor,P.w/2-mort,P.jig_w/2-slot,P.jig_l/2-P.travel/2-slot);
    return {mort,slot,floor,jigZ,guideZ,headZ,tenonX,wall,offset:(P.guide_d-P.cutter_d)/2,
      endGap:P.depth-P.tenon_h/2,good:wall>=2&&P.depth>=P.tenon_h/2&&P.guide_id>P.cutter_d&&P.jig_t>P.clr};
  }
  function ring(ro,ri,h,z) {
    const s=A.poly(circle(ro));s.holes.push(A.poly(circle(ri)));return A.extrude(s,h,z);
  }
  function pieces(P,D) {
    const template=A.poly(rect(-P.jig_w/2,-P.jig_l/2,P.jig_w,P.jig_l));template.holes.push(A.poly(capsule(D.slot,P.travel)));
    const rail=A.poly(rect(-P.w/2,-P.len/2,P.w,P.len));rail.holes.push(A.poly(capsule(D.mort,P.travel)));
    return [
      {part:1,tag:'slotted jig with face fence',geos:[A.extrude(template,P.jig_t,D.jigZ),
        A.cube(P.fence_t,P.jig_l,P.fence_h+P.clr,P.w/2+P.clr,-P.jig_l/2,P.stock-P.fence_h)],at:[0,0,P.open],explode:[0,0,P.stock]},
      {part:2,tag:'rail with finished mortise',geos:[A.cube(P.w,P.len,D.floor,-P.w/2,-P.len/2,0),A.extrude(rail,P.depth,D.floor)],at:[0,0,0],explode:[0,0,0]},
      {part:3,tag:'steel guide bush stand-in',geos:[ring(P.guide_d/2,P.guide_id/2,P.jig_t-P.clr,D.guideZ),
        ring(P.flange_r,P.guide_id/2,P.flange_t,D.headZ)],at:[0,0,2*P.open],explode:[0,0,2*P.stock]},
      {part:4,tag:'loose tenon beside rail',geos:[A.extrude(A.poly(capsule(P.cutter_d/2,P.travel)),P.tenon_h)],
        at:[D.tenonX,0,0],explode:[0,0,P.stock]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],r=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".18"/>`);
    const top=D.headZ+P.flange_t+2*P.open;
    svg.setAttribute('viewBox',`${-P.jig_w/2-8} ${-top-10} ${P.jig_w/2+D.tenonX+P.cutter_d+22} ${top+28}`);
    r(-P.w/2,0,P.w,D.floor,'--p4');r(-P.w/2,D.floor,P.w/2-D.mort,P.depth,'--p4');r(D.mort,D.floor,P.w/2-D.mort,P.depth,'--p4');
    r(-P.jig_w/2,D.jigZ+P.open,P.jig_w/2-D.slot,P.jig_t,'--p3');r(D.slot,D.jigZ+P.open,P.jig_w/2-D.slot,P.jig_t,'--p3');
    r(P.w/2+P.clr,P.stock-P.fence_h+P.open,P.fence_t,P.fence_h+P.clr,'--p3');
    for(const [ro,z,h] of [[P.guide_d/2,D.guideZ,P.jig_t-P.clr],[P.flange_r,D.headZ,P.flange_t]])
      for(const s of [-1,1])r(s<0?-ro:P.guide_id/2,z+2*P.open,ro-P.guide_id/2,h,'--p5');
    r(D.tenonX-P.cutter_d/2,0,P.cutter_d,P.tenon_h,'--p6');
    b.push(`<path d="M0,${-P.stock+1}v${P.depth-2} m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push(`<text x="${-P.jig_w/2}" y="11" font-size="2.4" fill="var(--ink)">XZ SECTION · fence at right · rounded tenon shown beside</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A jig that cuts a loose-tenon mortise.</b> A printed fence registers the rail face. A capsule slot controls the guide bush path and its end travel; the finished rounded mortise is shown below. The mortise floor bears downward, while shoulders and glue in a completed joint carry the intended loads.',
    '<b>Guide size is not cutter size.</b> The Ø18 bush surrounds an Ø8 steel cutter, which is omitted here. Both trace the same 20 mm centre travel. Slot width includes the bush clearance, so the shown cut envelope also includes that lateral freedom. The router sets depth; the jig does not guarantee it.',
    '<b>Clamp and plunge.</b> Register the face fence, position the slot and clamp the broad lands securely. Plunge a suitable steel cutter and traverse the slot in shallow passes. Lift the router and bush +z before removing the jig. Open and Explode lift the bush faster than the jig to preserve that order.',
    '<b>Fit the tenon.</b> The separate rounded tenon is shown beside the rail so the mortise stays visible. Translate it over the pocket and insert along −z; half its length is intended for each mating rail. The second rail is omitted. Clearance is per face, with spare depth for glue rather than a bottomed-out joint.',
    '<b>Print and cut.</b> Print the jig on its top face so the fence rises from the bed, the rail underside-down, the guide flange-down and the tenon on a broad face. Keep pine grain along the rail. Printed guide lands can wear or soften: the bush and cutter are steel in use, and secure clamps remain essential.',
    '<b>Colour.</b> Jig (--p3) uses Overture red PETG, rail (--p4) white, guide bush (--p5) green and tenon (--p6) Anycubic translucent purple. Four colours distinguish the guide path, cut material, tool locator and mating part.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({
  // specimens side by side, not an assembly — see bears.js
  exhibit: true,title:'Mortise routing jig',eyebrow:'projects / shop / joinery-catalogue / mortise-routing-jig',
    blurb:'A face-registering template, a real rounded mortise, a guide bush and a matching loose tenon beside the rail.',meta:[['Index','A5-34 · M90'],['State','design · finished-cut envelope']],how,
    public:{title:'Mortise routing jig',eyebrow:'Moraine Works / joinery / mortise routing jig',
      blurb:'A printed guide positions a router over a wooden rail. Its slot makes a rounded pocket for the loose tenon shown beside it.',meta:[['Guidance','Face fence and rounded slot'],['Depth','Set on the router']],how: howPub},
    params:P,controls:[
      {key:'depth',label:'Mortise depth',min:8,max:16,step:1,unit:' mm',affects:'all',note:'Cut depth below the rail top; warns if half the tenon cannot enter.'},
      {key:'travel',label:'Router centre travel',min:14,max:28,step:1,unit:' mm',affects:'all',note:'Shared centre travel determines slot, mortise and tenon length.'},
      {key:'cutter_d',label:'Cutter / tenon width',min:6,max:9,step:.5,unit:' mm',affects:'all',note:'Mortise width is this cutter diameter plus twice guide clearance.'},
      {key:'clr',label:'Fit per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Guide-to-slot and tenon-to-pocket clearance; fence clearance also follows.'},
      {key:'open',label:'Lift tooling — view only',min:0,max:25,step:1,unit:' mm',affects:'all',note:'Lifts the bush before the template along +z.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',P.clr?'ok':'warn'],['Mortise / tenon width',(2*D.mort).toFixed(2)+' / '+P.cutter_d.toFixed(2)+' mm'],
      ['Guide offset',D.offset.toFixed(2)+' mm'],['Remaining floor',D.floor.toFixed(1)+' mm',D.floor>=2?'ok':'warn'],
      ['Minimum land',D.wall.toFixed(1)+' mm',D.wall>=2?'ok':'warn'],['Half-tenon depth reserve',D.endGap.toFixed(1)+' mm',D.endGap>0?'ok':'warn'],
      ['Assembles along','guide −z; tenon −z after centring',D.good?'ok':'warn']],
    parts:[{n:1,name:'routing jig',dims:'capsule slot and face fence',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'rail',dims:'blind rounded mortise',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'guide bush',dims:'steel tube and flange stand-in',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'loose tenon',dims:'rounded matching section, beside rail',qty:1,status:'design',tok:'--p6'}],
    view:{center:[8,0,15],span:110,theta:-.8,phi:.8},elevation,elevationBox:'-31 -38 92 54'
  });
})();
