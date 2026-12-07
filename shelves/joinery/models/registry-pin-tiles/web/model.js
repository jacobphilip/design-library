// M26 — Registry-pin tiles; INDEX A5-27; seed: Atlas-modular unit, no CAD seed.
// Choice: two 60 × 60 × 8 tiles, two loose straight pins on the x centreline.
// Matching through-holes, not blind sockets; pins locate but do not retain tiles.
// Defaults: Ø5 pins / Ø5.40 holes, 0.20 radial and tile-face gaps; pitch 36.
// Pins recessed 1 at each outside face; edge ligament 9.30; engagement 7 each.
// Open lifts tile B; Explode first lifts B, then withdraws both pins along +z.
(function () {
  const A=Atlas;
  const P={size:60,thick:8,pitch:36,pin_d:5,recess:1,clr:0.20,open:0};
  function derive(P) {
    const bore=P.pin_d/2+P.clr, upperZ=P.thick+P.clr, stack=2*P.thick+P.clr;
    const pinL=stack-2*P.recess, edge=(P.size-P.pitch)/2-bore, web=P.pitch-2*bore;
    const engagement=P.thick-P.recess;
    return {bore,upperZ,stack,pinL,edge,web,engagement,
      good:Math.min(edge,web,P.thick)>=2 && engagement>=P.pin_d,
      bearing:2*P.pin_d*engagement};
  }
  function tile(P,D,z) {
    const h=P.size/2, s=A.poly([[-h,-h],[h,-h],[h,h],[-h,h]]);
    for(const x of [-P.pitch/2,P.pitch/2])s.holes.push(A.circ(D.bore,x,0));
    return A.extrude(s,P.thick,z);
  }
  function pieces(P,D) {
    return [
      {part:1,tag:'tile A',geos:[tile(P,D,0)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'tile B',geos:[tile(P,D,D.upperZ)],at:[0,0,P.open],explode:[0,0,P.thick*6]},
      ...[-P.pitch/2,P.pitch/2].map((x,i)=>({part:3,tag:'registry pin '+(i+1),
        geos:[A.cyl(P.pin_d/2,P.pin_d/2,D.pinL,x,0,P.recess)],at:[0,0,0],explode:[0,0,P.thick*3]}))
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],top=D.stack+P.open, xs=[-P.pitch/2,P.pitch/2];
    svg.setAttribute('viewBox',`${-P.size/2-5} ${-top-8} ${P.size+10} ${top+20}`);
    const rect=(x,z,w,h,tok)=>bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".18"/>`);
    for(const [z,tok] of [[0,'--p3'],[D.upperZ+P.open,'--p4']]) {
      rect(-P.size/2,z,D.edge,P.thick,tok);
      rect(xs[0]+D.bore,z,D.web,P.thick,tok);
      rect(xs[1]+D.bore,z,D.edge,P.thick,tok);
    }
    for(const x of xs)rect(x-P.pin_d/2,P.recess,P.pin_d,D.pinL,'--p5');
    bits.push(`<text x="${-P.size/2}" y="8" font-size="2.4" fill="var(--ink)">XZ THROUGH BOTH PINS · pitch ${P.pitch} · radial gap ${P.clr.toFixed(2)}</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For lining up modules.</b> Two pins register stacked tiles against lateral shift and rotation. Broad tile faces carry compression after the face gap closes. Loose pins do not resist separation; use a separate clamp or fastener where lift matters.',
    '<b>Assembly.</b> Place both pins in tile A, then lower tile B along −z over them. Lift B before withdrawing the pins along +z. Explode lifts B farther than the pins; Open lifts only B. The pins have no shoulder and can fall through the open holes.',
    '<b>Fit.</b> Both tiles use the same hole pattern. Every hole is pin diameter plus twice clearance. More pin spacing improves resistance to rocking but reduces material between the holes and the edges. Two round pins need an accurately matched pattern.',
    '<b>PETG and pine.</b> Print tiles broad-face down and pins on their sides for strength across the joint; clean flats and bore seams before judging fit. Vertical pins are rounder but can shear between layers. Drill pine tiles together with a backed exit face and keep the grain away from a thin edge ligament.',
    '<b>Colour.</b> Tile A is Overture red PETG (<code>--p3</code>), tile B Overture white (<code>--p4</code>), both pins Overture green (<code>--p5</code>). Matching pin colour makes the two repeated locating pieces easy to collect.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Each tile has its own colour; both locating pins share a third, identifying the repeated removable pieces.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'Registry-pin tiles',eyebrow:'projects / shop / joinery-catalogue / registry-pin-tiles',
    blurb:'Two 60 mm tiles share a pair of green locating pins. Lift the white tile to reveal the matching hole pattern.',
    meta:[['Index','A5-27'],['Unit','60 × 60 × 8 mm tiles'],['State','design · loose through-pins']],how,
    public:{title:'Registry-pin tiles',eyebrow:'Moraine Works / joinery / registry-pin tiles',
      blurb:'Two small pins make stacked panels line up the same way each time. They control sideways movement and rotation while leaving the panels easy to lift apart.',
      meta:[['Joint','Two tiles, two locating pins'],['Tiles','60 mm square'],['Fit','0.20 mm per radius']],how:howPub},
    params:P,
    controls:[
      {key:'size',label:'Tile size',min:48,max:80,step:2,unit:' mm',affects:'all',note:'Square tile size; smaller tiles leave less material beyond the holes.'},
      {key:'thick',label:'Tile thickness',min:5,max:12,step:0.5,unit:' mm',affects:'all',note:'Both tiles change together; pin length follows the assembled stack.'},
      {key:'pitch',label:'Pin spacing',min:20,max:44,step:1,unit:' mm',affects:'all',note:'Centre distance along x; wider spacing resists rocking but thins the edge ligament.'},
      {key:'pin_d',label:'Pin diameter',min:4,max:8,step:0.5,unit:' mm',affects:'all',note:'Both holes follow by twice clearance; large pins need deeper engagement.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Radial pin fit and the viewable gap between tile faces.'},
      {key:'open',label:'Lift tile B — view only',min:0,max:35,step:1,unit:' mm',affects:'all',note:'Lifts only the upper tile along its insertion axis.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Pin / hole Ø',P.pin_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Tile face gap',P.clr.toFixed(2)+' mm','ok'],
      ['Remaining edge ligament',D.edge.toFixed(2)+' mm',D.edge>=2?'ok':'warn'],
      ['Engagement per tile',D.engagement.toFixed(2)+' mm',D.engagement>=P.pin_d?'ok':'warn'],
      ['Two-pin projected bearing',D.bearing.toFixed(1)+' mm² per tile'],
      ['Assembles along','pins −z; tile B −z',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'tile A',dims:'lower tile, two through-holes',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'tile B',dims:'upper tile, matching through-holes',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'pins',dims:'two equal loose locating pins',qty:2,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[0,0,D.stack/2],span:P.size*1.6,theta:-0.9,phi:0.85}),
    elevation,elevationBox:'-35 -25 70 37'
  });
})();
