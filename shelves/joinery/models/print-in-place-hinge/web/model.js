// M88 — Print-in-place hinge; INDEX A5-20; seed: M15 knuckle-hinge display pattern.
// Captive, double-headed pin and three interleaved knuckles; 45° included opening.
// Batch-specific clr=.30 overrides the general .20: Ø5 pin / Ø5.60 bore, .30 end gaps.
// Barrel radius 5 leaves 2.20 wall; plate 4; pin heads radius 4.5 capture both ends.
// No nondestructive insertion/removal axis exists: it is manufactured assembled.
// Explode/Open are conceptual axial pin extraction after cutting off its lower head;
// whole pin remains drawn to explain captivity, and intermediate interference warns.
(function () {
  const A=Atlas,P={len:40,width:20,thick:4,barrel_r:5,pin_d:5,head_r:4.5,head_t:2,clr:.30,angle:45,open:0};
  const circle=r=>Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24)]);
  function derive(P) {
    const bore=P.pin_d/2+P.clr,k=(P.len-2*P.clr)/3,middle=k+P.clr,last=2*middle;
    const edge=P.barrel_r+P.clr,theta=(180-P.angle)*Math.PI/180,wall=P.barrel_r-bore;
    const clash=P.open>P.clr&&P.open<P.len+P.clr+P.head_t;
    return {bore,k,middle,last,edge,theta,wall,clash,retention:P.head_r-bore,
      good:wall>=2&&P.clr>=.2&&P.head_r>bore&&P.angle>=45};
  }
  function leaf(P,D,side,starts) {
    const out=[A.cube(P.width,P.thick,P.len,side<0?-D.edge-P.width:D.edge,-P.thick/2,0)];
    for(const z of starts) {
      const s=A.poly(circle(P.barrel_r));s.holes.push(A.poly(circle(D.bore)));
      out.push(A.extrude(s,D.k,z),A.cube(D.edge-D.bore,P.thick,D.k,side<0?-D.edge:D.bore,-P.thick/2,z));
    }
    return out;
  }
  function pieces(P,D) {
    return [
      {part:1,tag:'leaf A / end knuckles',geos:leaf(P,D,-1,[0,D.last]),at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'leaf B / middle knuckle',geos:leaf(P,D,1,[D.middle]).map(g=>g.rotateZ(D.theta)),
        at:[0,0,0],jump:true,explode:[P.width*Math.cos(D.theta),P.width*Math.sin(D.theta),0]},
      {part:3,tag:'double-headed captive pin',geos:[A.extrude(A.poly(circle(P.pin_d/2)),P.len+2*P.clr,-P.clr),
        A.extrude(A.poly(circle(P.head_r)),P.head_t,-P.clr-P.head_t),
        A.extrude(A.poly(circle(P.head_r)),P.head_t,P.len+P.clr)],at:[0,0,P.open],jump:true,explode:[0,0,2*P.len]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    const extent=D.edge+P.width,top=P.len+P.clr+P.head_t+P.open;
    svg.setAttribute('viewBox',`${-extent-7} ${-top-10} ${2*extent+18} ${top+P.head_t+P.clr+25}`);
    rect(-extent,0,P.width,P.len,'--p3');rect(D.edge,0,P.width,P.len,'--p4');
    for(const [z,t,s] of [[0,'--p3',-1],[D.middle,'--p4',1],[D.last,'--p3',-1]]) {
      rect(-P.barrel_r,z,D.wall,D.k,t);rect(D.bore,z,D.wall,D.k,t);
      rect(s<0?-D.edge:D.bore,z,D.edge-D.bore,D.k,t);
    }
    rect(-P.pin_d/2,-P.clr+P.open,P.pin_d,P.len+2*P.clr,'--p5');
    for(const z of [-P.clr-P.head_t,P.len+P.clr])rect(-P.head_r,z+P.open,2*P.head_r,P.head_t,'--p5');
    b.push(`<text x="${-extent}" y="11" font-size="2.4" fill="var(--ink)">UNFOLDED AXIAL SECTION · 3D opening ${P.angle}° · heads trap pin</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A hinge made already assembled.</b> Two leaves rotate around a pin that has a retaining head at each end. The pin carries radial bearing load and the heads resist axial escape. There is no hold-open detent or structural load rating.',
    '<b>The gaps are the design.</b> The 0.3 mm radial pin gap, knuckle end gaps and head gaps must survive the actual printer, material and first-layer settings. Fused gaps make a solid ornament instead of a hinge. The 3D view starts with a 45° included angle between the leaves.',
    '<b>Captive means captive.</b> The pin cannot be inserted afterward or pulled out intact. Open and Explode conceptually pull it +z to expose the bore; real removal would first require cutting off the bottom head, and intermediate positions warn. Explode also separates the middle leaf radially after pin removal. It is a teaching separation, not a nondestructive assembly sequence.',
    '<b>Print in place.</b> Keep the pin axis vertical and print the connected mechanism in one job, with the leaves open enough for access. Check bridging over the lower head gap and the upper retaining head, and do not fill running gaps with permanent support. Elephant foot can weld the lower knuckle. Test a short gap coupon before committing the hinge.',
    '<b>Colour.</b> Leaf A (--p3) is Overture red PETG, leaf B (--p4) white, and pin (--p5) green. They are separate colours only to explain motion and captivity; the mechanism prints in one assembled job, usually all in one filament. A pine door would need separate proven mounting hardware.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Print-in-place hinge',eyebrow:'projects / shop / joinery-catalogue / print-in-place-hinge',
    blurb:'Three interleaved knuckles trap a double-headed pin, with 0.3 mm running gaps and a 45° opening.',meta:[['Index','A5-20 · M88'],['State','design · manufactured assembled']],how,
    public:{title:'Print-in-place hinge',eyebrow:'Moraine Works / joinery / print-in-place hinge',
      blurb:'This hinge comes off the printer with its pin already trapped inside. Small clear spaces let the leaves turn without any later assembly.',meta:[['Fit','0.3 mm gaps'],['Pose','45° open']],how: howPub},
    params:P,controls:[
      {key:'len',label:'Hinge length',min:30,max:50,step:1,unit:' mm',affects:'all',note:'Three knuckles divide this length; both pin heads follow the ends.'},
      {key:'pin_d',label:'Pin diameter',min:4,max:6,step:.5,unit:' mm',affects:'all',note:'Bore follows by twice clearance; larger pins reduce barrel wall.'},
      {key:'angle',label:'Included opening',min:45,max:120,step:5,unit:'°',affects:'all',note:'Rotates leaf B around the captive pin; 180° would lay both leaves flat.'},
      {key:'clr',label:'Running gaps',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Radial and axial gaps; small gaps warn because they may fuse.'},
      {key:'open',label:'Conceptual pin withdrawal',min:0,max:60,step:1,unit:' mm',affects:'all',note:'View only; the lower retaining head would need cutting off for real withdrawal.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',P.clr>=.2?'ok':'warn'],['Pin / bore Ø',P.pin_d+' / '+(2*D.bore).toFixed(2)+' mm'],
      ['Barrel wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Head radial capture',D.retention.toFixed(2)+' mm',D.retention>0?'ok':'warn'],
      ['Withdrawal display',D.clash?'head intersects barrel: cut required':'home or separated',D.clash?'warn':'ok'],
      ['Assembles along','none: printed in place',D.good?'ok':'warn']],
    parts:[{n:1,name:'leaf A',dims:'two end knuckles',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'leaf B',dims:'middle knuckle',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'captive pin',dims:'retaining head at both ends',qty:1,status:'design',tok:'--p5'}],
    view:(P,D)=>({center:[-8,6,P.len/2],span:75,theta:-1,phi:1.05}),elevation,elevationBox:'-32 -53 70 70'
  });
})();
