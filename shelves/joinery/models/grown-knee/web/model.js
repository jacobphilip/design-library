// M76 — Grown knee (kne); INDEX A4-20; no seed; mm.
// Batch 7 interpretation; no grown-knee photo is present in local references.
// Beam +x, frame down and out at 95°; knee is a side-fastened curved timber.
// Beam load −z bears on frame's horizontal top; opening moment loads knee grain and pegs.
// Defaults: timber depth/width 20, knee 8 thick / arm 14, two Ø5 trenails / Ø5.40 bores.
// Side gap .20; beam/frame gap .20; knee bore ligament 4.30; no cross-part overlap.
(function () {
  const A=Atlas,P={len:60,w:20,h:20,knee_l:35,knee_drop:40,knee_t:8,arm:14,angle:95,
    peg:5,peg_x:25,peg_drop:30,clr:.20,open:0};
  function derive(P) {
    const k=Math.tan((P.angle-90)*Math.PI/180),cx=-P.h/2,cz=P.h/2,r=P.peg/2+P.clr;
    const holes=[[P.peg_x,cz],[cx-k*P.peg_drop,-P.peg_drop]],front=-P.w/2-P.clr;
    return {k,cx,cz,r,holes,front,wall:P.arm/2-r,area:P.arm*(P.knee_l-cx+P.knee_drop),
      good:P.peg_x+ r<P.knee_l&&P.peg_drop+r<P.knee_drop};
  }
  const beam=P=>[[-P.h,0],[P.len,0],[P.len,P.h],[-P.h,P.h]];
  const frame=(P,D)=>[[-P.h,-P.clr],[0,-P.clr],[-D.k*P.len,-P.len-P.clr],[-P.h-D.k*P.len,-P.len-P.clr]];
  function knee(P,D) {
    const a=P.arm/2,z=-P.knee_drop,cx=D.cx;
    const pts=[[P.knee_l,D.cz+a],[cx-a,D.cz+a],[cx-a,0],[cx+D.k*z-a,z],[cx+D.k*z+a,z]];
    const start=[cx-D.k*P.arm+a,-P.arm],end=[cx+P.arm,D.cz-a];pts.push(start);
    for(let i=1;i<=8;i++){const t=i/8,u=1-t;pts.push([u*u*start[0]+2*u*t*(cx+a)+t*t*end[0],u*u*start[1]+2*u*t*(D.cz-a)+t*t*end[1]]);}
    pts.push([P.knee_l,D.cz-a]);return pts;
  }
  function slab(pts,holes,r,t,y) {
    const s=A.poly(pts);for(const [x,z] of holes)s.holes.push(A.circ(r,x,z));
    return A.extrude(s,t).rotateX(Math.PI/2).translate(0,y,0);
  }
  function pieces(P,D) {
    const out=[
      {part:1, stage: 2,tag:'deck beam',geos:[slab(beam(P),[D.holes[0]],D.r,P.w,P.w/2)],at:[0,0,0],explode:[0,0,P.h]},
      {part:2, stage: 2,tag:'hull frame',geos:[slab(frame(P,D),[D.holes[1]],D.r,P.w,P.w/2)],at:[0,0,0],explode:[0,0,-P.h]},
      {part:3, stage: 1,tag:'grown knee',geos:[slab(knee(P,D),D.holes,D.r,P.knee_t,D.front)],at:[0,-P.open,0],explode:[0,-P.w,0]}
    ];
    for(const [x,z] of D.holes) {
      const circle=Array.from({length:32},(_,i)=>[x+P.peg/2*Math.cos(i*Math.PI/16),z+P.peg/2*Math.sin(i*Math.PI/16)]);
      out.push({part:4, stage: 0,tag:'trenail '+z,geos:[slab(circle,[],0,P.w+P.clr+P.knee_t,P.w/2)],at:[0,-2*P.open,0],explode:[0,-3*P.w,0]});
    }
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,t,opacity=1)=>b.push(`<polygon points="${pts.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" fill-opacity="${opacity}" stroke="var(--ink)" stroke-width=".25"/>`);
    svg.setAttribute('viewBox',`${-P.h-D.k*P.len-10} ${-P.h-12} ${P.len+P.h+D.k*P.len+25} ${P.len+P.h+29}`);
    poly(beam(P),'--p3');poly(frame(P,D),'--p4');poly(knee(P,D),'--p5',.8);
    for(const [x,z] of D.holes)b.push(`<circle cx="${x}" cy="${-z}" r="${D.r}" fill="var(--bg)"/><circle cx="${x}" cy="${-z}" r="${P.peg/2}" fill="var(--p6)"/>`);
    b.push(`<path d="M${P.knee_l-3},${-D.cz}H${D.cx+P.arm} Q${D.cx},${-D.cz} ${D.cx-D.k*P.arm},${P.arm} L${D.cx-D.k*(P.knee_drop-3)},${P.knee_drop-3}" fill="none" stroke="var(--ink)" opacity=".35" stroke-width=".6"/>`);
    b.push(`<path d="M${P.len-8},${-P.h-6}v23 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".7"/>`);
    b.push(`<text x="${-P.h}" y="${P.len+11}" font-size="3" fill="var(--ink)">XZ elevation · ${P.angle}° · faint curve = grown grain · load −z</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>The timber bracket.</b> Kne (grown knee) joins a deck beam to a hull frame. This side-fastened knee spans a 95° bend. Downward beam load bears on the frame top; forces opening the corner pass through the pegs and curved knee. Two plain pegs do not establish a rated resistance to sideways pull-off.',
    '<b>Follow the grain.</b> The faint arc shows fibres following the bend, as in naturally curved timber. A straight-grained board cut to the same outline would leave short grain across one arm and split there. Grown grain avoids that short-grain cut; it does not make the wood unbreakable.',
    '<b>Assembly.</b> Seat the beam above the frame, place the knee against their common side face and bore through both arms. Drive one trenail through the beam arm and one through the frame arm along +y. Withdraw pegs −y before removing the knee −y; Explode shows those axes. Open separates knee and pegs at different rates.',
    '<b>Pine and PETG.</b> Pine straight grain is only a shape stand-in for a grown knee. Print beam, frame and knee on their broad side faces, with the bend in the bed plane; print trenails lying lengthwise with support as needed. A knee standing on an edge places splitting loads across FDM layers.',
    '<b>Colour.</b> Beam uses Overture red PETG (--p3), frame white (--p4), knee green (--p5), and both trenails Anycubic translucent purple (--p6). The distinct knee colour and grain arc separate its load path from the straight members.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Grown knee / kne',eyebrow:'projects / shop / joinery-catalogue / grown-knee',
    blurb:'A curved-grain knee bridges a deck beam and a hull frame at 95°, with one trenail through each arm.',
    meta:[['Index','A4-20 · M76'],['Coupon','20 mm timber · 8 mm knee'],['State','design · side-fastened knee']],how,
    public:{title:'Grown knee / kne',eyebrow:'Moraine Works / joinery / grown knee',
      blurb:'Naturally curved timber makes a strong corner bracket because its grain follows the bend. Two wooden pins connect it to a beam and frame.',
      meta:[['Name','kne · grown timber knee'],['Connection','Two trenails']],how: howPub},
    params:P,controls:[
      {key:'angle',label:'Beam / frame angle',min:90,max:100,step:1,unit:'°',affects:'all',note:'Tilts the frame outward; the knee arm and its bore follow.'},
      {key:'arm',label:'Knee arm width',min:12,max:18,step:1,unit:' mm',affects:'all',note:'Sets the wood ligament around each trenail and the curved throat.'},
      {key:'knee_t',label:'Knee thickness',min:5,max:12,step:1,unit:' mm',affects:'all',note:'Adds side-bearing thickness; the trenails span the whole stack.'},
      {key:'peg',label:'Trenail diameter',min:4,max:7,step:.5,unit:' mm',affects:'all',note:'Both timber and knee bores retain radial clearance.'},
      {key:'clr',label:'Clearance per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Radial bore gap plus knee-side and beam-seat gaps.'},
      {key:'open',label:'Remove knee — view only',min:0,max:25,step:1,unit:' mm',affects:'all',note:'Knee moves −y; pegs withdraw faster along the same bore axes.'}
    ],derive,pieces,readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Peg / bore Ø',P.peg+' / '+(2*D.r).toFixed(2)+' mm'],
      ['Knee bore ligament',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Beam / frame',P.angle+'°'],['Approximate arm face area',D.area.toFixed(0)+' mm²'],
      ['Assembles along','beam −z; knee and pegs +y',D.good?'ok':'warn']],
    parts:[{n:1,name:'deck beam',dims:'20 mm section',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'hull frame',dims:'inclined, horizontal bearing top',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'grown knee',dims:'grain follows the bend',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'trenails',dims:'one per knee arm',qty:2,status:'design',tok:'--p6'}],
    view:{center:[15,-3,-20],span:115,theta:-.9,phi:1.1},elevation,elevationBox:'-36 -32 111 109'
  });
})();
