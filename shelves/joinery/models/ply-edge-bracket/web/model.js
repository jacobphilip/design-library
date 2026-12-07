// M51 — Ply edge bracket; INDEX A5-32; no seed. mm, 2026-09-17.
// Actual ¾-inch plywood is 18.3 thick; panel broad faces are normal to x.
// Load −z: panel edge → channel floor; lateral load → cheeks and face screws.
// Choice: two screws enter a broad face, never the laminated edge; threads omitted.
// Defaults: 18.70 channel / 18.30 panel = .20/face; floor gap .20.
// Ø4 shanks / Ø4.40 open bores; cheeks 5, floor 5; screw penetration 14.
(function () {
  const A=Atlas;
  const P={stock:18.3,w:60,h:70,land_h:26,wall:5,base:5,screw_d:4,
    screw_pitch:36,screw_z:13,embed:14,head_r:4,head_t:3,clr:.20,open:0};
  function derive(P) {
    const inside=P.stock+2*P.clr,outer=inside+2*P.wall,bore=P.screw_d/2+P.clr;
    const headX=inside/2+P.wall+P.clr,ys=[-P.screw_pitch/2,P.screw_pitch/2];
    const wall=Math.min(P.wall,P.base,P.land_h-P.screw_z-bore,P.w/2-P.screw_pitch/2-bore);
    return {inside,outer,bore,headX,ys,wall,good:wall>=2&&P.embed<P.stock,
      bearing:P.stock*P.w,faceArea:2*P.land_h*P.w};
  }
  const yz=(s,t,x)=>A.extrude(s,t,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x,0,0);
  const ring=(r,y,z)=>Array.from({length:32},(_,i)=>[y+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)]);
  function drilled(P,D,z0,z1,t,x) {
    const s=A.poly([[-P.w/2,z0],[P.w/2,z0],[P.w/2,z1],[-P.w/2,z1]]);
    for(const y of D.ys)s.holes.push(A.circ(D.bore,y,P.screw_z));
    return yz(s,t,x);
  }
  function pieces(P,D) {
    const out=[
      {part:1, stage: 1,tag:'edge channel',geos:[
        A.cube(D.outer,P.w,P.base,-D.outer/2,-P.w/2,-P.clr-P.base),
        A.cube(P.wall,P.w,P.land_h+P.clr,-D.outer/2,-P.w/2,-P.clr),
        drilled(P,D,-P.clr,P.land_h,P.wall,D.inside/2)],at:[0,0,0],explode:[0,0,0]},
      {part:2, stage: 1,tag:'plywood panel',geos:[drilled(P,D,0,P.h,P.stock,-P.stock/2)],at:[0,0,0],explode:[0,0,P.h]}
    ];
    for(const y of D.ys)out.push({part:3, stage: 0,tag:'face screw '+y,geos:[
      yz(A.poly(ring(P.screw_d/2,y,P.screw_z)),D.headX-P.stock/2+P.embed,P.stock/2-P.embed),
      yz(A.poly(ring(P.head_r,y,P.screw_z)),P.head_t,D.headX)],at:[P.open,0,0],explode:[P.w,0,0]});
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-D.outer/2-9} ${-P.h-10} ${D.outer+P.open+44} ${P.h+P.base+29}`);
    rect(-D.outer/2,-P.clr-P.base,D.outer,P.base,'--p3');rect(-D.outer/2,-P.clr,P.wall,P.land_h+P.clr,'--p3');
    for(const [z0,z1] of [[0,P.screw_z-D.bore],[P.screw_z+D.bore,P.h]])rect(-P.stock/2,z0,P.stock,z1-z0,'--p4');
    for(const [z0,z1] of [[-P.clr,P.screw_z-D.bore],[P.screw_z+D.bore,P.land_h]])rect(D.inside/2,z0,P.wall,z1-z0,'--p3');
    rect(P.stock/2-P.embed+P.open,P.screw_z-P.screw_d/2,D.headX-P.stock/2+P.embed,P.screw_d,'--p5');
    rect(D.headX+P.open,P.screw_z-P.head_r,P.head_t,2*P.head_r,'--p5');
    b.push(`<path d="M0,${-P.h+6}v18 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-D.outer/2}" y="${P.base+12}" font-size="2.7" fill="var(--ink)">XZ SECTION at screw · load ↓ floor · screws enter FACE</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Support a plywood edge.</b> The panel is actual 18.3 mm ¾-inch plywood. Its bottom edge bears on the channel floor under downward load; the cheeks locate the broad faces. The bracket itself needs support or attachment to the surrounding assembly. This coupon does not rate the connection.',
    '<b>Face-fastened.</b> Two screws enter the broad plywood face along −x. They retain the panel against lifting and face separation; neither screw is driven into the vulnerable laminated edge. Smooth shanks and open clearance bores show the hardware path, with threads and clamp preload omitted.',
    '<b>Assembly.</b> Lower the panel along −z into the channel, then install the face screws. Remove screws first, then lift the panel; Explode shows those axes. Open withdraws only the screws. The floor clearance closes when the panel bears down.',
    '<b>Wood and print.</b> Measure the sheet thickness and use suitable pilot holes in a working bracket. Print the channel on its floor, panel on a broad face, and screw stand-ins on their sides with support. Watch elephant foot inside the channel and layer cracks at the cheek roots.',
    '<b>Colour.</b> Bracket <code>--p3</code> is Overture red PETG, panel <code>--p4</code> white, and both screws <code>--p5</code> green. The hardware colour makes broad-face fastening obvious in section.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> The channel, plywood and screws have separate colours so the supporting floor and broad-face fastening remain visible.':h);
  Atlas.run({
    title:'Ply edge bracket',eyebrow:'projects / shop / joinery-catalogue / ply-edge-bracket',
    blurb:'A printed channel receives an actual 18.3 mm plywood edge and retains it with two broad-face screws.',
    meta:[['Index','A5-32'],['Stock','Actual ¾-inch ply · 18.3 mm'],['State','design · face-fastened']],how,
    public:{title:'Plywood edge bracket',eyebrow:'Moraine Works / joinery / plywood edge bracket',
      blurb:'A channel supports the edge of a plywood panel. Two screws enter the broad face where the sheet can hold them more reliably.',
      meta:[['Panel','18.3 mm plywood'],['Connection','Channel floor + two face screws']],how:howPub},
    params:P,controls:[
      {key:'land_h',label:'Face land height',min:20,max:38,step:1,unit:' mm',affects:'all',note:'Height of the cheeks above the supported panel edge.'},
      {key:'wall',label:'Cheek thickness',min:2,max:8,step:.5,unit:' mm',affects:'all',note:'Material surrounding the face screw holes.'},
      {key:'screw_pitch',label:'Screw spacing',min:24,max:44,step:1,unit:' mm',affects:'all',note:'Distance between the two broad-face fasteners.'},
      {key:'clr',label:'Fit per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Adds twice this value to the channel and screw-bore widths.'},
      {key:'open',label:'Withdraw screws — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Pulls both screws away from the panel along +x.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Panel / channel',P.stock.toFixed(1)+' / '+D.inside.toFixed(2)+' mm','ok'],
      ['Minimum wall',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],['Floor bearing',D.bearing.toFixed(0)+' mm²'],
      ['Glue area','0 · face screws retain'],['Assembles along','panel −z, then screws −x',D.good?'ok':'warn']],
    parts:[{n:1,name:'channel bracket',dims:'floor + two face lands',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'plywood panel',dims:'actual 18.3 mm · two face bores',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'face screws',dims:'smooth Ø4 stand-ins',qty:2,status:'design',tok:'--p5'}],
    view:(P,D)=>({center:[0,0,P.h/2],span:110,theta:.8,phi:1.05}),elevation,elevationBox:'-24 -80 73 104'
  });
})();
