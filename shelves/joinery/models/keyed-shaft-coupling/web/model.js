// M29 — D-shaft coupling; INDEX A5-29 / A1-19; no seed. mm, 2026-09-17.
// Choice: Ø12 D-shaft, integral lower shoulder, Ø26 hub; no separate loose key.
// The requested axial set screw is an axial stop against that shoulder, not a
// radial grub screw or tension retainer. Smooth shank/bore stand in for threads.
// Defaults: shaft radius 6 / bore 6.20; flat x=4 / 4.20: 0.20 per face.
// Screw Ø3 / Ø3.40 bore; shoulder and screw-tip gaps 0.20; minimum hub wall 2.60.
// Open lifts only the screw; remove it, then slide the hub off the shaft along +z.
(function () {
  const A=Atlas, TAU=2*Math.PI;
  const P={outer_r:13,hub_h:20,shaft_d:12,shaft_l:60,flat:4,shoulder_h:4,
    screw_x:8.5,screw_d:3,recess:1,clr:0.20,open:0};
  const dProfile=(r,f)=>{
    const a=Math.acos(f/r);
    return Array.from({length:65},(_,i)=>{const t=a+(TAU-2*a)*i/64;return [r*Math.cos(t),r*Math.sin(t)];});
  };
  function derive(P) {
    const r=P.shaft_d/2, bore=r+P.clr, boreFlat=P.flat+P.clr, screwBore=P.screw_d/2+P.clr;
    const hubZ=P.clr, hubTop=hubZ+P.hub_h, screwZ=P.clr, screwL=P.hub_h-P.recess;
    const roundWall=P.outer_r-bore, screwWall=P.outer_r-P.screw_x-screwBore;
    const flatWall=P.screw_x-screwBore-boreFlat, flatWidth=2*Math.sqrt(r*r-P.flat*P.flat);
    const wall=Math.min(roundWall,screwWall,flatWall);
    return {r,bore,boreFlat,screwBore,hubZ,hubTop,screwZ,screwL,roundWall,screwWall,flatWall,flatWidth,wall,
      good:wall>=2 && P.flat>0 && P.flat<r && P.shoulder_h>=2 && screwL>0 && P.shaft_l>hubTop,
      bearing:flatWidth*P.hub_h};
  }
  function pieces(P,D) {
    const hub=A.disc(P.outer_r);
    hub.holes.push(A.poly(dProfile(D.bore,D.boreFlat)),A.circ(D.screwBore,P.screw_x,0));
    return [
      {part:1,tag:'hub with D-bore and axial screw hole',geos:[A.extrude(hub,P.hub_h,D.hubZ)],
        at:[0,0,0],explode:[0,0,P.shaft_l]},
      {part:2,tag:'D-shaft with integral shoulder',geos:[A.extrude(A.poly(dProfile(D.r,P.flat)),P.shaft_l),
        A.cyl(P.outer_r,P.outer_r,P.shoulder_h,0,0,-P.shoulder_h)],at:[0,0,0],explode:[0,0,0]},
      {part:3,tag:'axial set-screw stand-in',geos:[A.cyl(P.screw_d/2,P.screw_d/2,D.screwL,P.screw_x,0,D.screwZ)],
        at:[0,0,P.open],explode:[0,0,2*P.shaft_l]}
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],top=Math.max(P.shaft_l,D.screwZ+D.screwL+P.open);
    svg.setAttribute('viewBox',`${-P.outer_r-6} ${-top-7} ${2*P.outer_r+12} ${top+P.shoulder_h+20}`);
    const rect=(x,z,w,h,tok)=>bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    rect(-P.outer_r,D.hubZ,D.roundWall,P.hub_h,'--p3');
    rect(D.boreFlat,D.hubZ,D.flatWall,P.hub_h,'--p3');
    rect(P.screw_x+D.screwBore,D.hubZ,D.screwWall,P.hub_h,'--p3');
    rect(-D.r,0,D.r+P.flat,P.shaft_l,'--p4');
    rect(-P.outer_r,-P.shoulder_h,2*P.outer_r,P.shoulder_h,'--p4');
    rect(P.screw_x-P.screw_d/2,D.screwZ+P.open,P.screw_d,D.screwL,'--p5');
    bits.push(`<text x="${-P.outer_r}" y="${P.shoulder_h+8}" font-size="1.7" fill="var(--ink)">XZ · flat at x=${P.flat} · axial stop screw</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For transmitting torque in one orientation.</b> The flat in the hub bears on the matching shaft flat after clearance is taken up. The asymmetric bore indexes the parts. The shoulder stops travel down the shaft; this coupon has no retainer against lifting the hub off.',
    '<b>Assembly.</b> Line up the two flats and slide the hub along −z to the shoulder, then insert the axial screw along −z. Remove the screw along +z before lifting the hub. Explode raises the screw farther than the hub; Open raises only the screw.',
    '<b>Axial screw choice.</b> The screw runs parallel to the shaft through the hub wall and bears against the integral shoulder as an adjustable axial stop. It does not press radially on the shaft or carry the coupling torque. Its smooth clearance hole represents a threaded hole; the visible tip and shoulder gaps keep this display unpreloaded.',
    '<b>PETG and pine.</b> Print the hub end down and the shaft shoulder down to keep the D profiles in the bed plane; print the screw on its side. Bore seams can spoil the flat fit, and an upright shaft can fail between layers under bending. A pine hub needs ample grain around the flat and screw hole; use metal hardware for a working stop.',
    '<b>Colour.</b> Hub is Overture red PETG (<code>--p3</code>), shaft and integral shoulder Overture white (<code>--p4</code>), set screw Overture green (<code>--p5</code>). The third colour separates the axial adjustment from the torque-carrying flat.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Hub, shaft and set screw each use their own colour; the screw marks the axial adjustment, while the matching flats transmit torque.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'D-shaft keyed coupling',eyebrow:'projects / shop / joinery-catalogue / keyed-shaft-coupling',
    blurb:'A red D-bore hub on a white shouldered shaft. The green axial set screw is a stop; the matching flat carries torque.',
    meta:[['Index','A5-29 / A1-19'],['Key','Integral D-flat'],['State','design · axial stop screw']],how,
    public:{title:'D-shaft keyed coupling',eyebrow:'Moraine Works / joinery / D-shaft coupling',
      blurb:'A flat on a round shaft gives a matching hub one fitting orientation and a surface that transfers rotation. An axial screw sets a stop against the shaft shoulder.',
      meta:[['Joint','Indexed torque coupling'],['Shaft','Ø12 mm with one flat'],['Fit','0.20 mm radial and flat gaps']],how:howPub},
    params:P,
    controls:[
      {key:'outer_r',label:'Hub outside radius',min:11,max:16,step:0.5,unit:' mm',affects:'all',note:'Hub and shoulder radius; the off-centre screw hole sets the outside ligament.'},
      {key:'hub_h',label:'Hub length',min:12,max:28,step:1,unit:' mm',affects:'all',note:'Length of the torque-carrying flat; screw length follows with a top recess.'},
      {key:'shaft_d',label:'Shaft diameter',min:10,max:16,step:0.5,unit:' mm',affects:'all',note:'Round part of the D section; the bore grows by twice clearance.'},
      {key:'flat',label:'Flat distance from axis',min:2,max:5,step:0.25,unit:' mm',affects:'all',note:'Position of the +x flat; smaller values cut a broader flat into the shaft.'},
      {key:'screw_d',label:'Axial screw diameter',min:2,max:4.5,step:0.5,unit:' mm',affects:'all',note:'Smooth screw and hole grow together; a larger hole thins both hub ligaments.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Round and flat bore offsets, screw radius gap and shoulder/tip end gaps.'},
      {key:'open',label:'Withdraw screw — view only',min:0,max:35,step:1,unit:' mm',affects:'all',note:'Raises only the axial screw along +z, exposing its hole through the hub wall.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Shaft / bore round Ø',P.shaft_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Flat / bore-flat from axis',P.flat.toFixed(2)+' / '+D.boreFlat.toFixed(2)+' mm','ok'],
      ['Minimum hub wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],
      ['Screw / screw-hole Ø',P.screw_d.toFixed(2)+' / '+(2*D.screwBore).toFixed(2)+' mm','ok'],
      ['Flat bearing area',D.bearing.toFixed(1)+' mm²'],
      ['Axial screw role','shoulder stop; no tension retention'],
      ['Assembles along','align flats; hub −z, screw −z',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'hub',dims:'D-bore and separate axial screw bore',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'shaft',dims:'D section with integral lower shoulder',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'set-screw',dims:'headless axial stop, smooth stand-in',qty:1,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[0,0,(P.shaft_l-P.shoulder_h)/2],span:Math.max(2*P.outer_r,P.shaft_l+P.shoulder_h)*1.4,theta:-0.7,phi:0.95}),
    elevation,elevationBox:'-19 -67 38 85'
  });
})();
