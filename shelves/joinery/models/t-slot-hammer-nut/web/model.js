// M16 — T-slot hammer nut; INDEX A5-13; no seed. mm, 2026-09-16.
// Choice: 20 × 20 × 60 teaching stub with a 10 mm mouth, not standard-compatible.
// Wider mouth keeps 2.10 mm nut walls around a smooth Ø5.40 M5 stand-in bore.
// Nut 12 × 9.60 × 4; channel 15.77 wide clears its complete turning envelope.
// Defaults: mouth gap 0.20/face, bore gap 0.20/radius, nut floor/roof gaps 0.20.
// Bolt has an oversized 14 mm coupon head and no threads; it cannot clamp.
// Home is turned across the slot; Open unlocks 90° before lifting.
// Explode: bolt 0; locked nut slides −y out the open slot end 1; extrusion 2.
(function () {
  const A = Atlas, TAU = 2*Math.PI;
  const P = { stock:20, len:60, roof:3, nut_l:12, nut_w:9.6, nut_h:4,
    chamfer:1.5, bolt_d:5, head_d:14, head_h:4, clr:0.20, open:0 };
  const circle = r => Array.from({length:64},(_,i)=>[r*Math.cos(i*TAU/64),r*Math.sin(i*TAU/64)]);
  function derive(P) {
    const slot = P.nut_w+2*P.clr, channel = Math.hypot(P.nut_l,P.nut_w)+2*P.clr;
    const roofZ = P.stock-P.roof, nutZ = roofZ-P.clr-P.nut_h, floor = nutZ-P.clr;
    const bore = P.bolt_d/2+P.clr, nutWall = P.nut_w/2-bore, side = (P.stock-channel)/2;
    const capture = (P.nut_l-slot)/2, headZ = P.stock+P.clr, boltZ = nutZ+P.clr;
    return { slot,channel,roofZ,nutZ,floor,bore,nutWall,side,capture,headZ,boltZ,
      wall:Math.min(side,nutWall,P.roof,floor), angle:P.open ? Math.PI/2 : 0,
      good:side>=2 && nutWall>=2 && capture>0 && floor>=2 && P.head_d>slot };
  }
  function section(P,D) {
    const h=P.stock/2, s=D.slot/2, c=D.channel/2;
    return [[-h,0],[h,0],[h,P.stock],[s,P.stock],[s,D.roofZ],[c,D.roofZ],
      [c,D.floor],[-c,D.floor],[-c,D.roofZ],[-s,D.roofZ],[-s,P.stock],[-h,P.stock]];
  }
  function pieces(P,D) {
    const a=P.nut_l/2,b=P.nut_w/2,c=P.chamfer;
    const nut=A.poly([[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]]);
    nut.holes.push(A.poly(circle(D.bore)));
    return [
      { part:1, stage: 2, tag:'T-slot extrusion', geos:[A.extrude(A.poly(section(P,D)),P.len)
        .rotateX(Math.PI/2).translate(0,P.len/2,0)], at:[0,0,0], explode:[0,0,0] },
      { part:2, stage: 1, tag:'hammer nut, turned home', geos:[A.extrude(nut,P.nut_h,D.nutZ).rotateZ(D.angle)],
        at:[0,0,P.open], explode:[0,-P.len-P.nut_l,0] },
      { part:3, stage: 0, tag:'M5 bolt stand-in', geos:[A.extrude(A.poly(circle(P.bolt_d/2)),D.headZ-D.boltZ,D.boltZ),
        A.extrude(A.poly(circle(P.head_d/2)),P.head_h,D.headZ)],
        at:[0,0,2*P.open], explode:[0,0,P.stock*3] }
    ];
  }
  function elevation(svg,P,D) {
    const bits=[], top=D.headZ+P.head_h+2*P.open;
    svg.setAttribute('viewBox',`${-P.stock/2-8} ${-top-7} ${P.stock+16} ${top+17}`);
    const poly=(pts,tok)=>bits.push(`<polygon points="${pts.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,z,w,h,tok)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],tok);
    poly(section(P,D),'--p3');
    const half=(P.open ? P.nut_w : P.nut_l)/2;
    rect(-half,D.nutZ+P.open,half-D.bore,P.nut_h,'--p4');
    rect(D.bore,D.nutZ+P.open,half-D.bore,P.nut_h,'--p4');
    rect(-P.bolt_d/2,D.boltZ+2*P.open,P.bolt_d,D.headZ-D.boltZ,'--p5');
    rect(-P.head_d/2,D.headZ+2*P.open,P.head_d,P.head_h,'--p5');
    bits.push(`<text x="${-P.stock/2-5}" y="6" font-size="1.8" fill="var(--ink)">XZ · mouth ${D.slot.toFixed(2)} · roof gap ${P.clr.toFixed(2)}</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For adjustable attachments.</b> A nut turned across the opening catches under the slot lips. A real threaded bolt supplies clamp force; this smooth stand-in only shows alignment and clearances. It can slide along the slot until clamped.',
    '<b>Assembly.</b> Align the long nut axis with the slot, drop along −z, then turn 90° under the lips. The channel clears the entire turning envelope. Insert the bolt from above. Default shows the nut turned home.',
    '<b>Release.</b> Remove the bolt, turn the nut back, and lift. Open changes the nut to its entry orientation before lifting it; Explode instead removes the bolt in stage 0, then slides the still-turned nut out the open slot end along −y in stage 1. The extrusion is stage 2 and stays fixed.',
    '<b>Coupon choice.</b> The 20 mm stub has a deliberately wide mouth so the printed nut retains 2 mm walls around an M5-sized hole. It is not a measured commercial profile. Print the stub on an end, the nut flat, and the bolt on its side; clear bore seams and watch layer peeling at the lips. A pine T-track needs stronger, larger lips.',
    '<b>Colour.</b> Extrusion is Overture red PETG (<code>--p3</code>), nut Overture white (<code>--p4</code>), bolt Overture green (<code>--p5</code>). The green fastener makes the path through the white nut visible.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Extrusion, nut and bolt each in their own colour; the third colour follows the fastener\'s path through the nut.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'T-slot hammer nut', eyebrow:'projects / shop / joinery-catalogue / t-slot-hammer-nut',
    blurb:'A drop-in nut turns across a T-slot and catches under both lips. The green M5-sized bolt is a smooth stand-in.',
    meta:[['Index','A5-13'],['Stub','20 × 20 × 60 mm'],['State','design · enlarged teaching slot']],how,
    public:{title:'T-slot hammer nut',eyebrow:'Moraine Works / joinery / T-slot hammer nut',
      blurb:'A fastening nut that drops into a rail from above, then turns to catch under its edges. This enlarged coupon shows the motion and fit.',
      meta:[['Joint','Drop-in quarter-turn nut'],['Material','Three-colour PETG'],['Geometry','Teaching profile, unthreaded bolt']],how: howPub},
    params:P,
    controls:[
      {key:'stock',label:'Stub section',min:18,max:26,step:1,unit:' mm',affects:'all',note:'Square outer section; a narrow stub leaves thin walls beside the turning cavity.'},
      {key:'len',label:'Stub length',min:40,max:80,step:1,unit:' mm',affects:'all',note:'Length along the open T-slot.'},
      {key:'nut_l',label:'Nut length',min:11,max:14,step:0.5,unit:' mm',affects:'all',note:'More length increases capture but widens the turning envelope.'},
      {key:'roof',label:'Slot lip thickness',min:2,max:4,step:0.5,unit:' mm',affects:'all',note:'Material over the nut; the nut follows its underside.'},
      {key:'bolt_d',label:'Bolt diameter',min:4,max:6,step:0.5,unit:' mm',affects:'all',note:'Smooth nominal shaft; its clearance bore grows with it and may thin the nut.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Controls mouth, turning envelope, bolt bore, floor and roof gaps.'},
      {key:'open',label:'Unlock and lift — view only',min:0,max:32,step:1,unit:' mm',affects:'all',note:'Turns the nut to its drop-in orientation before raising it; bolt lifts farther.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Nut entry width / mouth',P.nut_w.toFixed(2)+' / '+D.slot.toFixed(2)+' mm','ok'],
      ['Turn envelope / cavity',Math.hypot(P.nut_l,P.nut_w).toFixed(2)+' / '+D.channel.toFixed(2)+' mm','ok'],
      ['Bolt / bore Ø',P.bolt_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Minimum remaining wall',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],
      ['Capture under each lip',D.capture.toFixed(2)+' mm',D.capture>0?'ok':'warn'],
      ['Assembles along','−z, turn 90°, then bolt −z',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'extrusion',dims:'20-series-style teaching stub',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'hammer nut',dims:'drop-in, smooth clearance bore',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'bolt',dims:'M5 shaft, oversized coupon head',qty:1,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[0,0,P.stock/2],span:Math.max(P.len,P.stock)*1.5,theta:-0.85,phi:0.9}),
    elevation,elevationBox:'-18 -34 36 44'
  });
})();
