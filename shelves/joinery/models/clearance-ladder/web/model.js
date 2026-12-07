// M18 — Signed clearance ladder; INDEX A5-06 / C-02; no seed. mm, 2026-09-16.
// Choice: eight identical Ø10 pins; socket diameters vary, 9.80 through 10.60.
// Eight diameter gaps: −0.20, −0.10, 0, +0.10, +0.20, +0.30, +0.40, +0.60.
// The eight-station selection omits +0.50. Per-face gaps are half these values.
// Nonpositive fits park 2 mm above their mouths; positive fits are seated.
// This avoids drawing rigid interference fits as overlapping assembled solids.
// clr=0.20 is the baseline: changing it shifts every diameter gap by 2·Δclr.
// Plate 103.20 × 16 × 4; minimum web 2.10; positive pin-head gap 0.20.
(function () {
  const A=Atlas, TAU=2*Math.PI;
  const P={pin_d:10,pin_l:10,pitch:12.6,width:16,thick:4,edge:2.2,head_extra:1.6,
    head_h:3,park:2,steps:[-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2],clr:0.20,open:0};
  const circle=(r,x=0)=>Array.from({length:64},(_,i)=>[x+r*Math.cos(i*TAU/64),r*Math.sin(i*TAU/64)]);
  const signed=n=>(n>=0?'+':'−')+Math.abs(n).toFixed(2);
  function derive(P) {
    const stations=P.steps.map((offset,i)=>{
      const gap=2*P.clr+offset, hole=P.pin_d+gap, x=(i-(P.steps.length-1)/2)*P.pitch;
      const seated=gap>0, z=seated ? P.thick+P.clr-P.pin_l : P.thick+P.park;
      return {i,x,gap,hole,seated,z};
    });
    const maxHole=Math.max(...stations.map(s=>s.hole)), len=(stations.length-1)*P.pitch+maxHole+2*P.edge;
    const web=Math.min(...stations.slice(1).map((s,i)=>P.pitch-(s.hole+stations[i].hole)/2));
    const wall=Math.min(web,(P.width-maxHole)/2,P.edge,P.thick);
    const seated=stations.filter(s=>s.seated).length, head=P.pin_d+P.head_extra;
    return {stations,maxHole,len,web,wall,seated,head,good:wall>=2 && head<P.pitch,
      top:Math.max(...stations.map(s=>s.z))+P.pin_l+P.head_h+P.open};
  }
  function pieces(P,D) {
    const plate=A.poly([[-D.len/2,-P.width/2],[D.len/2,-P.width/2],[D.len/2,P.width/2],[-D.len/2,P.width/2]]);
    for(const s of D.stations) plate.holes.push(A.poly(circle(s.hole/2,s.x)));
    return [
      {part:1,tag:'eight-socket plate',geos:[A.extrude(plate,P.thick)],at:[0,0,0],explode:[0,0,0]},
      ...D.stations.map(s=>({part:2,tag:'pin '+(s.i+1)+' · '+signed(s.gap)+' diameter gap',
        geos:[A.extrude(A.poly(circle(P.pin_d/2)),P.pin_l),
          A.extrude(A.poly(circle(D.head/2)),P.head_h,P.pin_l)],
        at:[s.x,0,s.z+P.open],explode:[0,0,P.pin_l+P.thick+P.park]}))
    ];
  }
  function elevation(svg,P,D) {
    const bits=[], bottom=Math.min(0,...D.stations.map(s=>s.z+P.open));
    svg.setAttribute('viewBox',`${-D.len/2-4} ${-D.top-7} ${D.len+8} ${D.top-bottom+22}`);
    const rect=(x,z,w,h,tok)=>bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    let edge=-D.len/2;
    for(const s of D.stations) {
      const left=s.x-s.hole/2,right=s.x+s.hole/2;
      rect(edge,0,left-edge,P.thick,'--p3'); edge=right;
      rect(s.x-P.pin_d/2,s.z+P.open,P.pin_d,P.pin_l,'--p4');
      rect(s.x-D.head/2,s.z+P.pin_l+P.open,D.head,P.head_h,'--p4');
      bits.push(`<text x="${s.x}" y="${-bottom+5}" text-anchor="middle" font-size="2.3" fill="var(--ink)">${s.i+1}: ${signed(s.gap)}</text>`);
    }
    rect(edge,0,D.len/2-edge,P.thick,'--p3');
    bits.push(`<text x="${-D.len/2}" y="${-bottom+11}" font-size="2.4" fill="var(--muted)">XZ THROUGH ALL SOCKETS · labels = female − male, diameter mm</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For choosing a print fit.</b> Eight sockets compare the same pin against a signed diameter ladder. A negative number means interference; zero means nominal contact; a positive number means clearance. This is a measuring coupon, not a rated fastening joint.',
    '<b>Assembly.</b> Try each pin straight down along −z in its numbered socket. The positive-fit pins start seated. Nonpositive-fit pins are parked above their mouths because rigid solids cannot occupy an interference fit without deformation. Explode lifts all eight along +z.',
    '<b>Read the sign.</b> The station value is socket diameter minus pin diameter. Divide by two for the radial gap. The baseline clearance control shifts the entire ladder; it does not make every station have the same gap.',
    '<b>PETG.</b> Print the plate flat and the pins head-down, shafts upright. Use the same profile and orientation as the intended joint. Elephant foot, seam blobs and hole shrinkage can change the winning station. Let the parts cool before judging fit; forced pins can split across layers. Pine needs a separate test because grain and moisture move the fit.',
    '<b>Colour.</b> Plate is Overture red PETG (<code>--p3</code>); all eight identical pins are Overture white PETG (<code>--p4</code>). The pins share one part entry with quantity eight so a different socket is the only intentional fit change.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Plate in one colour, all eight pins in another: the pins are identical, so a different socket is the only thing that changes the fit.' : h);  // site copy: roles, not filaments
  Atlas.run({
  // specimens side by side, not an assembly — see bears.js
  exhibit: true,
    title:'Signed clearance ladder',eyebrow:'projects / shop / joinery-catalogue / clearance-ladder',
    blurb:'Eight nominal Ø10 sockets and eight matching pins compare <b>−0.20 to +0.60 mm diameter fit</b>. Tight stations wait above their mouths.',
    meta:[['Index','A5-06 / C-02'],['Stations','8 · signed diameter gaps'],['State','design · fit coupon']],how,
    public:{title:'Signed clearance ladder',eyebrow:'Moraine Works / joinery / clearance ladder',
      blurb:'How much room does a printed peg need? Eight openings compare tight, touching and loose fits using identical pins. The sign tells you which is which.',
      meta:[['Coupon','Eight sockets, eight pins'],['Range','−0.20 to +0.60 mm diametral'],['Material','Two-colour PETG']],how: howPub},
    params:P,
    controls:[
      {key:'pin_d',label:'Nominal pin diameter',min:8,max:10,step:0.5,unit:' mm',affects:'all',note:'All eight pins remain identical; every socket follows this diameter plus its signed gap.'},
      {key:'pitch',label:'Station spacing',min:12,max:16,step:0.2,unit:' mm',affects:'all',note:'Centre spacing; tight spacing leaves thin webs between the larger sockets.'},
      {key:'thick',label:'Plate thickness',min:2,max:6,step:0.5,unit:' mm',affects:'all',note:'Length of the socket bearing surface; seated pin shoulders follow the top.'},
      {key:'pin_l',label:'Pin shaft length',min:8,max:14,step:1,unit:' mm',affects:'all',note:'Length below each grip head; positive fits pass through the plate.'},
      {key:'clr',label:'Baseline clearance',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'At 0.20 the ladder is −0.20 to +0.60 diameter; each +0.05 adds +0.10 to every station.'},
      {key:'open',label:'Open — view only',min:0,max:24,step:1,unit:' mm',affects:'all',note:'Lifts every pin along its actual insertion axis; parked pins stay above their sockets.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Baseline clearance',P.clr.toFixed(2)+' mm; see signed station gaps'],
      ['Minimum plate wall / web',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],
      ...D.stations.map(s=>['Station '+(s.i+1)+' · Ø'+s.hole.toFixed(2),
        signed(s.gap)+' mm diameter / '+signed(s.gap/2)+' per face'+(s.seated?'':' · parked'),s.seated?'ok':'warn']),
      ['Assembles along','−z: '+D.seated+' clearance fits; '+(D.stations.length-D.seated)+' contact/interference fits parked',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'plate',dims:'one row of eight signed sockets',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'pins',dims:'eight identical headed pins',qty:8,status:'design',tok:'--p4'}
    ],
    view:(P,D)=>({center:[0,0,P.thick],span:D.len*1.25,theta:-1.2,phi:0.8}),
    elevation,elevationBox:'-56 -26 112 48'
  });
})();
