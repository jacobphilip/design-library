// M49 — Pine corner block; INDEX A5-30; no seed. mm, 2026-09-17.
// Actual 1x pine: 19 × 40 section; short arms retain full stock thickness.
// In-plane racking reaches screw shanks, then the gusset lands and triangular web.
// Choice: inside L lands with a bottom web; smooth screws in open clearance bores.
// Defaults: wood/land gap .20; Ø4 shanks / Ø4.40 holes; lands 6, web 4 thick.
// Butt faces touch; no preload or threads. Perpendicular screws cross if moved together.
// Safe stages: first screw pair 0, second pair 1, gusset 2, arms 3; no geometry changed.
(function () {
  const A=Atlas;
  const P={stock:19,h:40,len:65,reach:42,land:6,web:4,screw_d:4,screw_z:26,
    near:14,far:30,embed:12,head_r:4,head_t:3,clr:0.20,open:0};
  function derive(P) {
    const bore=P.screw_d/2+P.clr,headY=P.land+2*P.clr;
    const wall=Math.min(P.land,P.web,P.h-P.screw_z-bore,P.reach-P.far-bore);
    return {bore,headY,wall,fit:2*bore-P.screw_d,area:P.reach*P.reach/2,
      good:wall>=2&&P.embed<P.stock&&P.screw_z-P.head_r>P.web};
  }
  const ring=(r,u,z)=>Array.from({length:32},(_,i)=>[u+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)]);
  const face=(s,t,y,rot=0)=>A.extrude(s,t,0).rotateX(Math.PI/2).translate(0,y,0).rotateZ(rot);
  function drilled(P,D,u0,u1,t,y,us,rot) {
    const s=A.poly([[u0,0],[u1,0],[u1,P.h],[u0,P.h]]);
    for(const u of us)s.holes.push(A.circ(D.bore,u,P.screw_z));
    return face(s,t,y,rot);
  }
  function pieces(P,D) {
    const out=[
      {part:1, stage: 3,tag:'pine arm A',geos:[drilled(P,D,-P.stock,P.len,P.stock,0,[P.near,P.far],0)],at:[0,0,0],explode:[0,0,0]},
      {part:2, stage: 3,tag:'pine arm B',geos:[drilled(P,D,-P.len,0,P.stock,0,[-P.far,-P.near],-Math.PI/2)],at:[0,0,0],explode:[0,0,0]},
      {part:3, stage: 2,tag:'inside gusset',geos:[
        drilled(P,D,P.clr,P.reach+P.clr,P.land,P.clr+P.land,[P.near,P.far],0),
        drilled(P,D,-P.reach-P.clr,-P.clr,P.land,P.clr+P.land,[-P.far,-P.near],-Math.PI/2),
        A.extrude(A.poly([[P.clr,P.clr],[P.reach+P.clr,P.clr],[P.clr,P.reach+P.clr]]),P.web,0)],
        at:[0,0,0],explode:[0,0,2*P.h]}
    ];
    for(const axis of [0,1])for(const s of [P.near,P.far]) {
      const u=axis?-s:s,rot=axis?-Math.PI/2:0;
      out.push({part:4, stage: axis,tag:'face screw '+axis+' '+s,geos:[
        face(A.poly(ring(P.screw_d/2,u,P.screw_z)),D.headY+P.embed,D.headY,rot),
        face(A.poly(ring(P.head_r,u,P.screw_z)),P.head_t,D.headY+P.head_t,rot)],
        at:axis?[0,0,0]:[0,P.open,0],explode:axis?[[P.h,0,0],[0,0,2*P.h]]:[[0,P.h,0],[0,0,4*P.h]]});
    }
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,y,w,h,t)=>b.push(`<rect x="${x}" y="${-y-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.stock-8} ${-P.len-10} ${P.len+P.stock+25} ${P.len+P.stock+28}`);
    rect(-P.stock,-P.stock,P.len+P.stock,P.stock,'--p3');rect(-P.stock,0,P.stock,P.len,'--p4');
    b.push(`<polygon points="${P.clr},${-P.clr} ${P.clr+P.reach},${-P.clr} ${P.clr},${-P.clr-P.reach}" fill="var(--p5)" opacity=".35"/>`);
    // Horizontal section through screw centres: lands and timber miss the bores.
    for(const axis of [0,1]) {
      b.push(`<g transform="${axis?'matrix(0 -1 -1 0 0 0)':'matrix(1 0 0 1 0 0)'}">`);
      let u=P.clr;
      for(const s of [P.near,P.far]) {
        rect(u,P.clr,s-D.bore-u,P.land,'--p5');
        b.push(`<rect x="${s-D.bore}" y="${-P.clr-P.land}" width="${2*D.bore}" height="${P.land+P.clr+P.stock}" fill="var(--paper)"/>`);
        rect(s-P.screw_d/2,-P.embed+(axis?0:P.open),P.screw_d,D.headY+P.embed,'--p6');
        rect(s-P.head_r,D.headY+(axis?0:P.open),2*P.head_r,P.head_t,'--p6');u=s+D.bore;
      }
      rect(u,P.clr,P.reach+P.clr-u,P.land,'--p5');b.push('</g>');
    }
    b.push(`<path d="M${P.len-10},8h18 m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.stock}" y="${P.stock+12}" font-size="3" fill="var(--ink)">XY SECTION · racking → screw bearing → gusset</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>For a square pine corner.</b> Two actual 19 × 40 mm 1x arms meet at 90°. Face screws transfer in-plane racking into the printed L lands and triangular web. This small connector does not establish a structural capacity or a reliable out-of-plane bending connection.',
    '<b>Assembly.</b> Square the butt, lower the gusset into the inside corner, and drive two screws into each broad face. Remove the four screws along their axes before lifting the block. Open withdraws the first pair only. Explode withdraws and lifts the first screw pair in stage 0, then the perpendicular pair in stage 1, before lifting the gusset in stage 2; the arms are stage 3. Both pairs cannot withdraw simultaneously because their paths cross.',
    '<b>Screw lands.</b> Every bore is open through both land and timber. Smooth clearance-fit shanks show the axes; a real wood screw needs an appropriate pilot and thread engagement. Keep the grain along each arm and avoid driving into end grain.',
    '<b>Printing.</b> Put the triangular web on the bed, both pine stand-ins on their broad faces, and screw stand-ins on their sides with support. Thin lands can split between layers when overtightened; use steel screws in the working connector.',
    '<b>Colour.</b> Arm A is Overture red PETG (<code>--p3</code>), arm B white (<code>--p4</code>), gusset green (<code>--p5</code>), and four screws Anycubic translucent purple (<code>--p6</code>). Separate wood colours make the corner and shared hardware axes easy to follow.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> Each pine arm has its own colour. The gusset has a third colour and all four screws share a fourth, showing how force crosses the corner.':h);
  Atlas.run({
    title:'Pine corner block',eyebrow:'projects / shop / joinery-catalogue / pine-corner-block',
    blurb:'An inside printed gusset joins two actual 19 × 40 mm pine arms with four face screws.',
    meta:[['Index','A5-30'],['Stock','Actual 1x · 19 × 40 mm'],['State','design · smooth screw stand-ins']],how,
    public:{title:'Pine corner block',eyebrow:'Moraine Works / joinery / pine corner block',
      blurb:'A printed block keeps two pine arms square. Four screws connect the wood faces to the ribbed inside corner.',
      meta:[['Stock','19 × 40 mm pine'],['Connection','Inside gusset · four face screws']],how:howPub},
    params:P,controls:[
      {key:'reach',label:'Gusset reach',min:38,max:50,step:1,unit:' mm',affects:'all',note:'Length of each land and the triangular web; keeps both screws supported.'},
      {key:'land',label:'Screw land thickness',min:3,max:9,step:.5,unit:' mm',affects:'all',note:'Material between the wood face and screw head.'},
      {key:'web',label:'Web thickness',min:2,max:8,step:.5,unit:' mm',affects:'all',note:'Triangular floor transfers racking between the two lands.'},
      {key:'clr',label:'Fit per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Wood-to-block gap and radial allowance around each smooth shank.'},
      {key:'open',label:'Withdraw screws — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Withdraws the first screw pair only; Explode sequences both perpendicular pairs before the gusset.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Shank / bore',P.screw_d+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Perpendicular head clearance',(P.near-P.head_r-D.headY-P.head_t).toFixed(2)+' mm',P.near-P.head_r-D.headY-P.head_t<0?'warn':'ok'],
      ['Minimum wall',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],['Web plan area',D.area.toFixed(0)+' mm²'],
      ['Glue area','0 · screw-fastened'],['Assembles along','gusset −z; screws −x and −y',D.good?'ok':'warn']],
    parts:[{n:1,name:'pine arm A',dims:'actual 19 × 40 · along x',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'pine arm B',dims:'actual 19 × 40 · along y',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'inside gusset',dims:'two bored lands + triangular web',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'face screws',dims:'smooth shanks and heads',qty:4,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[20,20,P.h/2],span:125,theta:.8,phi:1.0}),elevation,elevationBox:'-27 -75 109 112'
  });
})();
