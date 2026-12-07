// M73 — Clinker lap and clenched rivet; INDEX A4-17; no seed; mm.
// Brief: Batch 7 / A4; no clinker photo is present in the local reference set.
// Hull coupon laid flat: exterior +z, runoff +y over A's edge onto B.
// Opening load ±z is stopped by the outer head and inner square rove/clench.
// Defaults: planks 70 × 30 × 4, land 14; lap gap .20; square shank 3 / bore 3.40.
// Rove 9 square × 2; ligament at land edge 5.30. Clench is a removable stand-in.
(function () {
  const A=Atlas, P={len:70,w:30,t:4,land:14,pin:3,head:8,rove:9,cap:2,clr:.20,open:0};
  function derive(P) {
    const hole=P.pin+2*P.clr,top=2*P.t+P.clr,low=-P.clr-P.cap;
    return {hole,top,low,wall:(P.land-hole)/2,roveWall:(P.rove-hole)/2,
      area:P.len*P.land-hole*hole,good:P.land<P.w&&P.land>hole};
  }
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const round=d=>Array.from({length:32},(_,i)=>[d/2*Math.cos(i*Math.PI/16),d/2*Math.sin(i*Math.PI/16)]);
  function bored(P,D,y0,y1,z) {
    const s=A.poly(rect(-P.len/2,y0,P.len/2,y1));
    s.holes.push(A.poly(rect(-D.hole/2,-D.hole/2,D.hole/2,D.hole/2)));
    return A.extrude(s,P.t,z);
  }
  function pieces(P,D) {
    const rove=A.poly(rect(-P.rove/2,-P.rove/2,P.rove/2,P.rove/2));
    rove.holes.push(A.poly(rect(-D.hole/2,-D.hole/2,D.hole/2,D.hole/2)));
    return [
      {part:1,tag:'outer upper strake',geos:[bored(P,D,-P.w+P.land/2,P.land/2,P.t+P.clr)],at:[0,0,0],explode:[0,0,P.w]},
      {part:2,tag:'inner lower strake',geos:[bored(P,D,-P.land/2,P.w-P.land/2,0)],at:[0,0,0],explode:[0,0,-P.w]},
      {part:3,tag:'rivet and outer head',geos:[A.cube(P.pin,P.pin,D.top+P.clr-D.low,-P.pin/2,-P.pin/2,D.low),
        A.extrude(A.poly(round(P.head)),P.cap,D.top+P.clr)],at:[0,0,P.open],explode:[0,0,2*P.w]},
      {part:3,tag:'square rove and clench',geos:[A.extrude(rove,P.cap,D.low),
        A.extrude(A.poly(round(P.head)),P.cap,D.low-P.cap)],at:[0,0,-P.open],explode:[0,0,-2*P.w]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],r=(y,z,w,h,t)=>b.push(`<rect x="${y}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.w-5} ${-D.top-P.open-17} ${2*P.w+10} ${D.top+2*P.open+40}`);
    const section=(a,c,z,t)=>{r(a,z,-D.hole/2-a,P.t,t);r(D.hole/2,z,c-D.hole/2,P.t,t);};
    section(-P.w+P.land/2,P.land/2,P.t+P.clr,'--p3');section(-P.land/2,P.w-P.land/2,0,'--p4');
    r(-P.pin/2,D.low+P.open,P.pin,D.top+P.clr-D.low,'--p5');r(-P.head/2,D.top+P.clr+P.open,P.head,P.cap,'--p5');
    r(-P.rove/2,D.low-P.open,(P.rove-D.hole)/2,P.cap,'--p5');r(D.hole/2,D.low-P.open,(P.rove-D.hole)/2,P.cap,'--p5');
    r(-P.head/2,D.low-P.cap-P.open,P.head,P.cap,'--p5');
    b.push(`<path d="M${-P.w+5},${-D.top-8}h${P.w}m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.w+2}" y="${-D.top-11}" font-size="2.8" fill="var(--ink)">RUNOFF +y · exterior above · YZ section</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Ship planking.</b> Klinkbygging / klinkbygning (clinker building) overlaps neighbouring strakes. This hull patch lies flat with its exterior upward: water runs +y over the outer plank edge onto the next plank. The lap sheds water; the rivet takes tension that would open it. The lap alone is not a tension lock.',
    '<b>Fasten the land.</b> Bring the planks together along z, drill through the land, insert the nail from outside, drive the square rove on inside and clench the point over it. The Norwegian word for rove remains unverified; this model uses the English term.',
    '<b>Read Explode in order.</b> Remove the clenched end and rove before withdrawing the nail +z, then separate the planks. The removable clench represents irreversible metal forming; a real rivet must be cut or drilled out. Open separates the hardware only. Clearance represents a teaching fit, not a watertight seam.',
    '<b>Pine and PETG.</b> Grain follows x along both strakes. Print planks broad-face down, nail on its head and rove flat; print the clench separately for assembly. Thin nail layers can snap, so this is a metal-fastener stand-in, not working hull hardware.',
    '<b>Colour.</b> Plank A uses Overture red PETG (--p3), plank B white (--p4), and rivet plus rove green (--p5). One hardware colour traces the clamp through the lap.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Clinker lap + rivet',eyebrow:'projects / shop / joinery-catalogue / clinker-lap-rivet',
    blurb:'Two overlapping strakes, an outside nail head and an inside square rove show how a clinker land stays closed.',
    meta:[['Index','A4-17 · M73'],['Coupon','70 mm strakes · 14 mm land'],['State','design · clenched hardware stand-in']],how,
    public:{title:'Clinker lap + rivet',eyebrow:'Moraine Works / joinery / clinker lap',
      blurb:'Overlapping boat planks shed water. A nail clenched over a small inside washer keeps their edges together.',
      meta:[['System','Klinkbygging / klinkbygning'],['Fastening','Rivet and square rove']],how: howPub},
    params:P,controls:[
      {key:'t',label:'Plank thickness',min:3,max:6,step:.5,unit:' mm',affects:'all',note:'Both strakes and rivet grip follow this thickness.'},
      {key:'land',label:'Overlap land',min:10,max:20,step:1,unit:' mm',affects:'all',note:'Wider overlap leaves more wood around the rivet.'},
      {key:'pin',label:'Square nail shank',min:2,max:4,step:.5,unit:' mm',affects:'all',note:'Both through-holes grow by twice the face clearance.'},
      {key:'clr',label:'Clearance per face',min:0.05,max:.6,step:.05,unit:' mm',affects:'all',note:'Sets nail-hole and lap-face gaps.'},
      {key:'open',label:'Withdraw hardware',min:0,max:25,step:1,unit:' mm',affects:'all',note:'View only: nail outward, removable rove/clench inward.'}
    ],derive,pieces,readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Shank / opening',P.pin+' / '+D.hole.toFixed(2)+' mm'],
      ['Land edge ligament',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Rove wall',D.roveWall.toFixed(2)+' mm',D.roveWall<2?'warn':'ok'],
      ['Land bearing area',D.area.toFixed(0)+' mm²'],['Assembles along','planks ±z; rivet −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'plank A',dims:'outer strake',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'plank B',dims:'inner strake',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'rivet + square rove',dims:'removable clench stand-in',qty:1,status:'design',tok:'--p5'}],
    view:{center:[0,0,4],span:90,theta:-.7,phi:.85},elevation,elevationBox:'-35 -30 70 60'
  });
})();
