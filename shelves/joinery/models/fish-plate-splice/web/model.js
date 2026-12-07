// M38 — Double-cover fish-plate splice; INDEX A1-15; no seed. mm, 2026-09-17.
// Beam tension ±x bears on bolt shanks, then plate bore walls across the butt.
// Choice: plates above/below beams; four vertical bolts, separate nut stand-ins.
// Defaults: beams 40 × 20 × 20; butt gap .40; plate/beam gaps .20.
// Ø4 bolts / Ø4.40 holes; plates 64 × 20 × 4; minimum beam end ligament 9.60.
// Explode is staged: nuts off −z, bolts out +z, plates away, then beams ±x.
(function () {
  const A=Atlas;
  const P={len:40,w:20,h:20,plate_l:64,plate_t:4,bolt_d:4,inner:12,outer:24,
    head_r:5,head_t:3,nut_t:4,clr:0.20,open:0};
  function derive(P) {
    const bore=P.bolt_d/2+P.clr,xs=[-P.outer,-P.inner,P.inner,P.outer];
    const bottom=-P.clr-P.plate_t,top=P.h+P.clr,headZ=top+P.plate_t+P.clr;
    const nutZ=bottom-P.clr-P.nut_t,wall=Math.min(P.w/2-bore,P.plate_l/2-P.outer-bore);
    const end=P.inner-P.clr-bore,spacing=P.outer-P.inner-2*bore;
    const nutWall=P.head_r*Math.sqrt(3)/2-bore;
    return {bore,xs,bottom,top,headZ,nutZ,wall,end,spacing,nutWall,
      good:Math.min(wall,end,spacing,P.plate_t,nutWall)>=2,bearing:4*P.bolt_d*P.plate_t};
  }
  const ring=(r,x,n=32)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n)]);
  function drilled(P,D,x0,x1,holes,z,t) {
    const s=A.poly([[x0,-P.w/2],[x1,-P.w/2],[x1,P.w/2],[x0,P.w/2]]);
    for(const x of holes)s.holes.push(A.circ(D.bore,x,0));
    return A.extrude(s,t,z);
  }
  function pieces(P,D) {
    const out=[
      {part:1, stage: 2,tag:'beam A',geos:[drilled(P,D,-P.len,-P.clr,D.xs.slice(0,2),0,P.h)],at:[0,0,0],explode:[-P.len,0,0]},
      {part:2, stage: 2,tag:'beam B',geos:[drilled(P,D,P.clr,P.len,D.xs.slice(2),0,P.h)],at:[0,0,0],explode:[P.len,0,0]}
    ];
    for(const [z,sign] of [[D.bottom,-1],[D.top,1]])out.push({part:3, stage: 1,tag:'cover plate '+sign,
      geos:[drilled(P,D,-P.plate_l/2,P.plate_l/2,D.xs,z,P.plate_t)],at:[0,0,0],explode:[0,0,sign*P.h]});
    for(const x of D.xs) {
      const nut=A.poly(ring(P.head_r,x,6));nut.holes.push(A.circ(D.bore,x,0));
      out.push({part:4, stage: 0,tag:'bolt '+x,geos:[A.extrude(A.poly(ring(P.bolt_d/2,x)),D.headZ-D.nutZ,D.nutZ),
        A.extrude(A.poly(ring(P.head_r,x,6)),P.head_t,D.headZ)],at:[0,0,P.open],explode:[0,0,3*P.h]});
      out.push({part:4, stage: 0,tag:'nut '+x,geos:[A.extrude(nut,P.nut_t,D.nutZ)],at:[0,0,-P.open],explode:[0,0,-2*P.h]});
    }
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,z,w,h,tok)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.len-12} ${-D.headZ-P.head_t-P.open-8} ${2*P.len+24} ${D.headZ+P.head_t-D.nutZ+2*P.open+23}`);
    const section=(x0,x1,holes,z,t,tok)=>{let a=x0;for(const x of holes){rect(a,z,x-D.bore-a,t,tok);a=x+D.bore;}rect(a,z,x1-a,t,tok);};
    section(-P.len,-P.clr,D.xs.slice(0,2),0,P.h,'--p3');section(P.clr,P.len,D.xs.slice(2),0,P.h,'--p4');
    for(const z of [D.bottom,D.top])section(-P.plate_l/2,P.plate_l/2,D.xs,z,P.plate_t,'--p5');
    for(const x of D.xs) {
      rect(x-P.bolt_d/2,D.nutZ+P.open,P.bolt_d,D.headZ-D.nutZ,'--p6');
      rect(x-P.head_r,D.headZ+P.open,2*P.head_r,P.head_t,'--p6');
      rect(x-P.head_r,D.nutZ-P.open,P.head_r-D.bore,P.nut_t,'--p6');rect(x+D.bore,D.nutZ-P.open,P.head_r-D.bore,P.nut_t,'--p6');
    }
    b.push(`<path d="M${-P.len+8},${-P.h/2}h-16 m3,-2 l-3,2 l3,2 M${P.len-8},${-P.h/2}h16 m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.len}" y="${-D.nutZ+P.open+9}" font-size="2.7" fill="var(--ink)">XZ SECTION · tension ±x · shanks bear on open bores</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>For a beam splice.</b> Two cover plates bridge the butt. Beam tension along x reaches the plates through bolt bearing and shear; the opposite bolts return it to the other beam. Compression can close the butt gap. This short coupon does not establish a structural bending capacity.',
    '<b>Assembly.</b> Butt the beams, place one plate above and one below, align all four bores, then insert bolts along −z and fit nuts from below. Explode shows the removal axes: take nuts off first, withdraw bolts, remove plates, then separate the beams.',
    '<b>Hardware stand-ins.</b> Heads, smooth shanks and bored nuts represent complete through-fasteners. Threads and clamp preload are omitted. Open withdraws the bolts upward and nuts downward; the plates and beams stay assembled.',
    '<b>Pine and PETG.</b> Keep pine grain along the beams and drill all layers from one template. Print beams and plates broad-face down, bolts on a shank side with support, and nuts on a hex face. Printed shanks can shear at layer lines; metal bolts are the intended hardware for a working timber splice.',
    '<b>Colour.</b> Beam A is Overture red PETG (<code>--p3</code>), beam B white (<code>--p4</code>), both plates green (<code>--p5</code>), and all bolt/nut sets Anycubic translucent purple (<code>--p6</code>). Shared colours identify repeated parts.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> The two beams have separate colours. Both cover plates share a third colour; all four fastener sets share a fourth, tracing the load through the splice.':h);
  Atlas.run({
    title:'Fish-plate splice',eyebrow:'projects / shop / joinery-catalogue / fish-plate-splice',
    blurb:'Two butted beams, two bored cover plates and four through-fasteners show the complete double-cover load path.',
    meta:[['Index','A1-15'],['Coupon','20 mm square beams · 80 mm assembled'],['State','design · smooth hardware stand-ins']],how,
    public:{title:'Fish-plate splice',eyebrow:'Moraine Works / joinery / fish-plate splice',
      blurb:'A plate on each side bridges two beam ends. Four bolts carry force from one beam, through the plates, into the other.',
      meta:[['Joint','Double-cover butt splice'],['Hardware','Four through-bolts and nuts']],how:howPub},
    params:P,controls:[
      {key:'w',label:'Beam and plate width',min:14,max:28,step:1,unit:' mm',affects:'all',note:'Sets side ligament around the single row of bolts.'},
      {key:'h',label:'Beam depth',min:14,max:26,step:1,unit:' mm',affects:'all',note:'Bolts follow the complete beam and cover-plate stack.'},
      {key:'plate_t',label:'Plate thickness',min:2,max:7,step:0.5,unit:' mm',affects:'all',note:'More plate thickness increases projected bolt bearing area.'},
      {key:'bolt_d',label:'Bolt diameter',min:3,max:6,step:0.5,unit:' mm',affects:'all',note:'Every beam and plate bore follows the shank with twice clearance.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Radial bore clearance and plate gaps; the butt has twice this gap.'},
      {key:'open',label:'Withdraw hardware — view only',min:0,max:42,step:1,unit:' mm',affects:'all',note:'Bolts move +z and nuts −z before the splice can be dismantled.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Bolt / bore Ø',P.bolt_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm'],
      ['Plate edge ligament',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Beam butt ligament',D.end.toFixed(2)+' mm',D.end>=2?'ok':'warn'],
      ['Nut wall at flats',D.nutWall.toFixed(2)+' mm',D.nutWall>=2?'ok':'warn'],
      ['Plate bearing, both sides of one beam',D.bearing.toFixed(1)+' mm²'],['Assembles along','plates ±z, bolts −z, nuts +z',D.good?'ok':'warn']],
    parts:[{n:1,name:'beam A',dims:'two through-bores',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'beam B',dims:'two through-bores',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'cover plates',dims:'four aligned bores each',qty:2,status:'design',tok:'--p5'},
      {n:4,name:'bolt + nut sets',dims:'smooth shanks; separate bored nuts',qty:4,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[0,0,P.h/2],span:2*P.len*1.25,theta:-0.8,phi:1.05}),elevation,elevationBox:'-52 -44 104 68'
  });
})();
