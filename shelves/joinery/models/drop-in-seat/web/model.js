// M91 — Arc drop-in seat and back-stop; INDEX A5-05.
// Seed: water-scrubber part5 target / part7 ring; 110° arc, 3 mm wall, 3 mm seat.
// Reduced to radius 25 on a 70 × 40 plate; added raised outer back-stop per Batch 8.
// Downward load −z lands on the groove floor at z=3; outward radial load meets back-stop.
// Defaults: wall radii 23.5..26.5 / groove 23.3..26.7, .20 radial clearance.
// End faces receive at least .20 gap; floor contact is intentional, not .20 suspension.
// No uplift retention: lift +z before removing the wall, or bond it for service.
(function () {
  const A=Atlas,P={len:70,w:40,floor:3,seat:3,radius:25,wall:3,height:24,span:110,stop_t:4,stop_h:8,clr:.20,open:0};
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  function derive(P) {
    const ri=P.radius-P.wall/2,ro=P.radius+P.wall/2,a=(90-P.span/2)*Math.PI/180,b=(90+P.span/2)*Math.PI/180;
    const end=Math.asin(P.clr/ri),gr=ri-P.clr,go=ro+P.clr,z=P.floor+P.seat;
    const land=Math.min(P.len/2-go*Math.cos(a-end),P.w-go,gr*Math.sin(a-end));
    return {ri,ro,a,b,end,gr,go,z,land,bearing:P.radius*(b-a)*P.wall,
      good:Math.min(P.floor,P.wall,P.stop_t,land)>=2&&P.height>P.seat&&P.stop_h>0};
  }
  function arc(ro,ri,a,b) {
    const edge=r=>Array.from({length:49},(_,i)=>{const t=a+(b-a)*i/48;return [r*Math.cos(t),r*Math.sin(t)];});
    return [...edge(ro),...edge(ri).reverse()];
  }
  function pieces(P,D) {
    const top=A.poly(rect(-P.len/2,0,P.len,P.w));top.holes.push(A.poly(arc(D.go,D.gr,D.a-D.end,D.b+D.end)));
    return [
      {part:1,tag:'grooved plate and raised back-stop',geos:[A.cube(P.len,P.w,P.floor,-P.len/2,0,0),A.extrude(top,P.seat,P.floor),
        A.extrude(A.poly(arc(D.go+P.stop_t,D.go,D.a,D.b)),P.stop_h,D.z)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'curved target wall',geos:[A.extrude(A.poly(arc(D.ro,D.ri,D.a,D.b)),P.height,P.floor)],
        at:[0,0,P.open],explode:[0,0,P.height+P.seat]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(p,t)=>b.push(`<polygon points="${p.map(([x,y])=>x+','+y).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".18"/>`);
    svg.setAttribute('viewBox',`${-P.len/2-8} -8 ${P.len+62} ${P.w+30}`);
    poly(rect(-P.len/2,0,P.len,P.w),'--p3');poly(arc(D.go,D.gr,D.a-D.end,D.b+D.end),'--bg');
    poly(arc(D.go+P.stop_t,D.go,D.a,D.b),'--p3');poly(arc(D.ro,D.ri,D.a,D.b),'--p4');
    const ox=P.len/2+10,oy=P.floor+P.height+P.open+5;
    const section=(r,z,w,h,t)=>poly(rect(ox+r-D.ri,oy-z-h,w,h),t);
    section(D.ri-P.stop_t,0,P.wall+2*P.stop_t,P.floor,'--p3');
    section(D.ri-P.stop_t,P.floor,P.stop_t-P.clr,P.seat,'--p3');
    section(D.go,P.floor,P.stop_t-P.clr,P.seat,'--p3');section(D.go,D.z,P.stop_t,P.stop_h,'--p3');
    section(D.ri,P.floor+P.open,P.wall,P.height,'--p4');
    b.push(`<path d="M${ox+P.wall/2},${oy-P.floor-P.height-P.open-7}v6 m-2,-3 l2,3 l2,-3 M0,${D.ro+1}v6 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push(`<text x="${-P.len/2}" y="${P.w+10}" font-size="2.5" fill="var(--ink)">PLAN + RADIAL SECTION · ↓ floor bearing · outer stop takes radial load</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Locate a curved wall.</b> The scrubber target drops into an arc groove instead of balancing on a flat plate. The groove floor bears downward weight; its cheeks locate the curve and the raised outer back-stop takes outward side load. Nothing here locks against uplift.',
    '<b>Drop straight down.</b> Align the two arc ends, then lower the wall along −z until it touches the floor. Open and Explode lift it along +z, clear of both groove and back-stop. A seated wall can be bonded when removal is not wanted; adhesive is omitted.',
    '<b>Same seat, smaller coupon.</b> The source has a 3 mm wall in a 3 mm deep, 110° seat with 0.2 mm radial gaps. This model preserves those dimensions at a smaller radius and adds the raised back-stop. The radial section shows floor contact and side clearance separately.',
    '<b>Print and fit.</b> Print the plate flat and the curved wall upright on its arc edge, using a brim if needed. Remove elephant foot before testing the groove. An upright wall can split along layers when bent; seat depth and the back-stop reduce its unsupported root. A curved pine wall would need a different grain-aware construction.',
    '<b>Colour.</b> Overture red PETG (--p3) is the plate and its integral back-stop; white (--p4) is the curved wall. Separate colours make the depth of insertion clear in the section and when lifted.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Arc drop-in seat',eyebrow:'projects / shop / joinery-catalogue / drop-in-seat',
    blurb:'A curved wall drops into a genuine arc groove; the floor supports it and an outer back-stop braces it.',meta:[['Index','A5-05 · M91'],['Seed','Scrubber target seat'],['State','design']],how,
    public:{title:'Arc drop-in seat',eyebrow:'Moraine Works / joinery / arc drop-in seat',
      blurb:'A shallow curved channel positions a matching wall. It carries weight on the channel floor while a raised stop supports the wall from behind.',meta:[['Assembly','Vertical drop-in'],['Retention','Gravity; optional bonding']],how: howPub},
    params:P,controls:[
      {key:'radius',label:'Arc centre radius',min:20,max:28,step:1,unit:' mm',affects:'all',note:'Changes wall, groove and back-stop together while keeping their shared curvature.'},
      {key:'wall',label:'Curved wall thickness',min:2,max:5,step:.5,unit:' mm',affects:'all',note:'Groove grows by twice the per-face clearance.'},
      {key:'seat',label:'Seat depth',min:2,max:6,step:.5,unit:' mm',affects:'all',note:'Deeper engagement braces more of the wall; the floor remains 3 mm thick.'},
      {key:'clr',label:'Radial fit per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Side and arc-end clearances; the bottom still bears directly on the floor.'},
      {key:'open',label:'Lift wall — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Withdraws the wall vertically without crossing the back-stop.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Radial fit per face',P.clr.toFixed(2)+' mm',P.clr?'ok':'warn'],['Wall / groove width',P.wall.toFixed(2)+' / '+(P.wall+2*P.clr).toFixed(2)+' mm'],
      ['Floor / plate land',P.floor.toFixed(1)+' / '+D.land.toFixed(1)+' mm',D.good?'ok':'warn'],['Seat bearing area',D.bearing.toFixed(1)+' mm²'],
      ['Uplift retention','none — gravity seat'],['Assembles along','wall −z onto floor; removal +z','ok']],
    parts:[{n:1,name:'base and back-stop',dims:'blind arc groove with bearing floor',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'curved wall',dims:'110° target arc',qty:1,status:'design',tok:'--p4'}],
    view:{center:[0,20,12],span:95,theta:-.8,phi:.9},elevation,elevationBox:'-43 -8 132 70'
  });
})();
