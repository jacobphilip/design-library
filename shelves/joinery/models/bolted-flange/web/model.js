// M92 — Sleeved bolted flange; INDEX A1-16; no seed; mm.
// Two Ø40 flanges, four M5 smooth bolt stand-ins, separate nuts grouped as hardware.
// Axial separation ±z loads bolt heads/nuts; transverse shear meets the pilot ring.
// Defaults: Ø11 pilot / Ø11.40 counterbore; .20 radial fit, .20 face and tip gaps.
// Ø5 bolts / Ø5.40 sleeve bores; sleeves Ø9.40 / flange holes Ø9.80, .20 per face.
// Sleeves 2 mm wall span the full 12.20 stack and touch both head and nut bearing faces.
// Pilot wall 2, tube wall 4, flange rim 2.10; smooth fasteners omit working threads.
(function () {
  const A=Atlas,P={flange_d:40,flange_t:6,tube_r:7.5,bore_r:3.5,stub:16,pilot_r:5.5,pilot_h:3,
    bolt_d:5,bolt_circle:13,sleeve_wall:2,head_r:5.3,head_t:3,nut_t:3,clr:.20,open:0};
  const circle=(r,x=0,y=0,n=48)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n)]);
  function derive(P) {
    const si=P.bolt_d/2+P.clr,so=si+P.sleeve_wall,hole=so+P.clr,upper=P.flange_t+P.clr,H=2*P.flange_t+P.clr;
    const socket=P.pilot_r+P.clr,rim=P.flange_d/2-P.bolt_circle-hole,ligament=P.bolt_circle-hole-socket;
    const wall=Math.min(rim,ligament,P.pilot_r-P.bore_r,P.tube_r-P.bore_r,P.flange_t-P.pilot_h,P.sleeve_wall);
    const positions=Array.from({length:4},(_,i)=>[P.bolt_circle*Math.cos(i*Math.PI/2),P.bolt_circle*Math.sin(i*Math.PI/2)]);
    return {si,so,hole,upper,H,socket,rim,ligament,wall,positions,engage:P.pilot_h-P.clr,
      good:wall>=2&&P.pilot_h>P.clr&&P.head_r>so&&P.flange_t>P.pilot_h};
  }
  function ring(ro,ri,h,z,n=48) {
    const s=A.poly(circle(ro,0,0,n));s.holes.push(A.poly(circle(ri)));return A.extrude(s,h,z);
  }
  function flange(P,D,ri,h,z) {
    const s=A.poly(circle(P.flange_d/2));s.holes.push(A.poly(circle(ri)));
    for(const [x,y] of D.positions)s.holes.push(A.poly(circle(D.hole,x,y)));
    return A.extrude(s,h,z);
  }
  function pieces(P,D) {
    const out=[
      {part:1,tag:'lower flange with male pilot',geos:[flange(P,D,P.bore_r,P.flange_t,0),
        ring(P.tube_r,P.bore_r,P.stub,-P.stub),ring(P.pilot_r,P.bore_r,P.pilot_h,P.flange_t)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'upper flange with pilot socket',geos:[flange(P,D,D.socket,P.pilot_h,D.upper),
        flange(P,D,P.bore_r,P.flange_t-P.pilot_h,D.upper+P.pilot_h),ring(P.tube_r,P.bore_r,P.stub,D.H)],
        at:[0,0,P.open],explode:[0,0,2*P.stub]}
    ];
    for(const [x,y] of D.positions) {
      out.push({part:3,tag:'M5 bolt stand-in',geos:[A.extrude(A.poly(circle(P.bolt_d/2)),D.H+P.nut_t),
        A.extrude(A.poly(circle(P.head_r,0,0,6)),P.head_t,-P.head_t)],at:[x,y,-P.open],explode:[0,0,-2*P.stub]});
      out.push({part:3,tag:'removable nut stand-in',geos:[ring(P.head_r,P.bolt_d/2+P.clr,P.nut_t,D.H,6)],
        at:[x,y,3*P.open],explode:[0,0,4*P.stub]});
      out.push({part:4,tag:'continuous compression sleeve',geos:[ring(D.so,D.si,D.H,0)],
        at:[x,y,2*P.open],explode:[0,0,3*P.stub]});
    }
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],r=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".16"/>`);
    const top=Math.max(D.H+P.stub+P.open,D.H+P.nut_t+3*P.open),bottom=Math.min(-P.stub,-P.head_t-P.open),R=P.flange_d/2;
    svg.setAttribute('viewBox',`${-R-9} ${-top-12} ${2*R+30} ${top-bottom+28}`);
    const pair=(ro,ri,z,h,t)=>{r(-ro,z,ro-ri,h,t);r(ri,z,ro-ri,h,t);};
    pair(P.tube_r,P.bore_r,-P.stub,P.stub,'--p3');pair(P.pilot_r,P.bore_r,P.flange_t,P.pilot_h,'--p3');
    pair(P.tube_r,P.bore_r,D.H+P.open,P.stub,'--p4');
    for(const [inner,z,h,t] of [[P.bore_r,0,P.flange_t,'--p3'],[D.socket,D.upper+P.open,P.pilot_h,'--p4'],
      [P.bore_r,D.upper+P.pilot_h+P.open,P.flange_t-P.pilot_h,'--p4']]) {
      for(const s of [-1,1]) {
        r(s<0?-R:P.bolt_circle+D.hole,z,R-P.bolt_circle-D.hole,h,t);
        r(s<0?-P.bolt_circle+D.hole:inner,z,P.bolt_circle-D.hole-inner,h,t);
      }
    }
    for(const x of [-P.bolt_circle,P.bolt_circle]) {
      r(x-P.bolt_d/2,-P.open,P.bolt_d,D.H+P.nut_t,'--p5');r(x-P.head_r,-P.head_t-P.open,2*P.head_r,P.head_t,'--p5');
      for(const s of [-1,1]) {
        r(x+(s<0?-D.so:D.si),2*P.open,D.so-D.si,D.H,'--p6');
        r(x+(s<0?-P.head_r:D.si),D.H+3*P.open,P.head_r-D.si,P.nut_t,'--p5');
      }
    }
    b.push(`<path d="M0,${-D.H-P.stub-P.open+2}v-10 m-2,3 l2,-3 l2,3 M0,${P.stub-2}v10 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push(`<text x="${-R}" y="${-bottom+11}" font-size="2.4" fill="var(--ink)">AXIAL SECTION · bolts take separation · pilot takes shear</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A flange that locates before it clamps.</b> The pilot ring centres the two hollow stub tubes and carries transverse shear after the fit gap closes. Four bolts and nuts resist axial separation. These display dimensions are a teaching coupon, not a pressure-flange standard or a load rating.',
    '<b>Lower the socket onto the pilot.</b> Bring the upper flange down −z, align the four holes, insert the compression sleeves through the stack, push the bolts upward and fit the nuts above. Reverse that order to dismantle: nuts +z, bolts −z, sleeves +z, upper flange +z. Open and Explode follow those axes.',
    '<b>Sleeves carry the preload.</b> Each sleeve touches the head and nut bearing faces through the whole stack. Real metal sleeves limit how much PETG can crush and creep under tightening. The drawing retains a small teaching gap between flange faces; it is not a gasketed seal. Sleeve length and actual bearing contact must be set for a functional assembly.',
    '<b>Hardware is simplified.</b> Smooth shanks and open nut bores expose the clearances without pretending to have a working M5 helix. The nut is a separate removable piece sharing the bolt colour. The full pilot and both tube bores remain open through the centre.',
    '<b>Print.</b> Print the lower flange tube-end down with support under the projecting flange, or reorient and support the pilot for the chosen process. Print the upper flange socket-face down so its tube grows upward; inspect the counterbore roof. Print bolt stand-ins on a side and sleeves upright. Functional fasteners and compression sleeves should be metal; printed sleeves do not solve plastic creep.',
    '<b>Colour.</b> Lower flange (--p3) uses Overture red PETG, upper flange (--p4) white, bolts and nuts (--p5) green, and sleeve stand-ins (--p6) Anycubic translucent purple. The fourth colour makes the separate compression path visible.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Sleeved bolted flange',eyebrow:'projects / shop / joinery-catalogue / bolted-flange',
    blurb:'Two Ø40 tube flanges, a locating pilot, four M5 bolt stand-ins and four continuous compression sleeves.',meta:[['Index','A1-16 · M92'],['State','design · smooth hardware stand-ins']],how,
    public:{title:'Sleeved bolted flange',eyebrow:'Moraine Works / joinery / bolted flange',
      blurb:'A small ring centres two tube ends while four bolts hold them together. Sleeves through the bolt holes provide a firm path for the clamping force.',meta:[['Diameter','40 mm flanges'],['Load paths','Pilot for shear · sleeves for preload']],how: howPub},
    params:P,controls:[
      {key:'flange_t',label:'Flange thickness',min:5,max:8,step:.5,unit:' mm',affects:'all',note:'Both plates and the continuous sleeve length follow this thickness.'},
      {key:'pilot_h',label:'Pilot projection',min:2,max:4,step:.5,unit:' mm',affects:'all',note:'Longer engagement increases the locating surface but reduces the counterbore roof.'},
      {key:'bolt_circle',label:'Bolt circle radius',min:12.5,max:14,step:.25,unit:' mm',affects:'all',note:'Trades inner ligament for outside edge distance; thin lands warn.'},
      {key:'clr',label:'Fit per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Pilot, shank, sleeve and nut radial gaps; also the teaching flange face gap.'},
      {key:'open',label:'Separate stack — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Nuts lift fastest; sleeves and upper flange lift while bolts withdraw downward.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',P.clr?'ok':'warn'],['Pilot / socket Ø',(2*P.pilot_r).toFixed(2)+' / '+(2*D.socket).toFixed(2)+' mm'],
      ['Minimum wall / land',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Pilot engagement',D.engage.toFixed(2)+' mm',D.engage>0?'ok':'warn'],
      ['Sleeve length',D.H.toFixed(2)+' mm · head-to-nut bearing'],['Tube flow bore',(2*P.bore_r).toFixed(1)+' mm · continuous'],
      ['Assembles along','upper flange −z, bolts +z, nuts −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'flange A',dims:'lower tube and male pilot',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'flange B',dims:'upper tube and pilot socket',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'bolts with removable nuts',dims:'four M5 stand-in pairs',qty:4,status:'design',tok:'--p5'},
      {n:4,name:'compression sleeves',dims:'continuous through-stack sleeves',qty:4,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[0,0,D.H/2],span:75,theta:-.75,phi:1}),elevation,elevationBox:'-29 -40 70 70'
  });
})();
