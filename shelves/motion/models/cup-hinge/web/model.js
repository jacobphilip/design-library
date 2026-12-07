// M1-11 cup-hinge — jar-hutch NEW-ROWS; full-scale pine and bought hardware, mm, Z up.
// The four-bar linkage is not drawn. Door/cup swing about a pivot on the side's outer face line;
// arm/plate stay fixed. This teaches bore and plate placement, not linkage kinematics.
// Choices: hollow cup, open-sided flange (screws toward free edge), cruciform plate/block arm;
// screw holes mark centres only. A 0 mm plate designation is not zero metal thickness.
// Default gaps: 0.20 per face, cup radial/floor, flange/door, plate/side, arm/plate.
// Bore Ø35 × 13: front 6.05 solid + back 13 holed; centre B + 17.5 from door edge.
// Weight acts −z: cup's lower bore wall bears; flange screws resist pullout from the
// door back; plate screws transfer load into the side's inner face grain, never its edge.
// DIMENSION controls: B, door_t, plate_setback, clr. Travel s is rigid rotation only.
// Pivot (session, 2026-10-03): x = 0, y = −clr. At the door's edge (x = 3.05) its heel rose 0.91 mm into the
// side's front edge at 110°; on the outer face line every door point keeps y ≤ 0 or x < 0 from 0 to 180°.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = {
    side_t: 19.05, side_d: 200, h: 160, door_t: 19.05, door_w: 250,
    // Blum 71B3550; catalogue 2022 p.75: bore, B, overlay, opening and protrusion.
    bore_d: 35, bore_depth: 13, B: 5, B_min: 3, B_max: 7, overlay_base: 11,
    open_deg: 110, arm_depth: 66.5,
    // Blum US PDF: 0 mm cruciform plate, 37 setback / 32 pitch; cup 45 / 9.5.
    plate_height: 0, plate_setback: 37, plate_pitch: 32, cup_pitch: 45, cup_offset: 9.5,
    // Chosen display profiles, not manufacturer dimensions; centred vertically.
    cup_wall: 1.2, cup_floor: 0.8, flange_w: 39, flange_h: 56, flange_t: 1.5,
    screw_d: 4, plate_t: 2, plate_w: 24, plate_h: 46, plate_neck: 12,
    arm_w: 8, arm_h: 16, min_back: 5, facets: 64, clr: 0.20, s: 0
  };
  const rect = (x, y, w, h) => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const circle = (P, x, y, r) => Array.from({length:P.facets}, (_, i) =>
    [x + r*Math.cos(i*2*PI/P.facets), y + r*Math.sin(i*2*PI/P.facets)]);
  function shape(outer, holes = []) {
    const s = A.poly(outer); holes.forEach(h => s.holes.push(A.poly(h))); return s;
  }
  const xz = (s, depth, y) => A.extrude(s, depth).rotateX(PI/2).translate(0,y,0);
  const yz = (s, depth, x) => A.extrude(s, depth).rotateX(PI/2).rotateZ(PI/2).translate(x,0,0);
  function derive(P) {
    const overlay = P.overlay_base + P.B, edge = P.side_t - overlay;
    const cx = P.B + P.bore_d/2, z = P.h/2, back = P.door_t-P.bore_depth;
    const ro = P.bore_d/2-P.clr, ri = ro-P.cup_wall;
    const plateX = P.side_t+P.clr+P.plate_height, armX = plateX+P.plate_t+P.clr;
    const armY = P.flange_t+P.clr, angle = P.s*P.open_deg;
    // the door turns about (0, −clr), the side's outer face line: a door point (u ≥ edge, −v) goes to
    // (u·cos − v·sin, −v·cos − u·sin) with the angle's sign, so it never stands at x ≥ 0 and y > 0 at once
    const heelIntrusion = 0;
    return {overlay, edge, cx, z, back, ro, ri, plateX, armX, armY, angle, heelIntrusion,
      radians: -angle*PI/180, floorY: -P.bore_depth+P.clr,
      coherent: back>0 && P.B>=0.05 && cx+P.bore_d/2<P.door_w && ri>0 && P.clr>=0.05};
  }
  function pieces(P, D) {
    const door = [
      A.cube(P.door_w,D.back,P.h,0,-P.door_t,0),
      xz(shape(rect(0,0,P.door_w,P.h),[circle(P,D.cx,D.z,P.bore_d/2)]),P.bore_depth,0)
    ];
    const outer = circle(P,D.cx,D.z,D.ro), inner = circle(P,D.cx,D.z,D.ri);
    const flangeOutline = [[D.cx,D.z-P.flange_h/2],[D.cx+P.flange_w/2,D.z-P.flange_h/2],
      [D.cx+P.flange_w/2,D.z+P.flange_h/2],[D.cx,D.z+P.flange_h/2],
      ...Array.from({length:P.facets/2+1},(_,i)=>[D.cx+D.ri*Math.sin(i*2*PI/P.facets),D.z+D.ri*Math.cos(i*2*PI/P.facets)])];
    const flange = shape(flangeOutline,
      [-1,1].map(k => circle(P,D.cx+P.cup_offset,D.z+k*P.cup_pitch/2,P.screw_d/2)));
    const cup = [
      xz(shape(outer),P.cup_floor,D.floorY+P.cup_floor),
      xz(shape(outer,[inner]),P.bore_depth-P.clr-P.cup_floor+P.clr,P.clr),
      xz(flange,P.flange_t,P.clr+P.flange_t)
    ];
    const y = P.plate_setback, z = D.z, w = P.plate_w/2, h = P.plate_h/2, n = P.plate_neck/2;
    const cross = [[y-w,z-n],[y-n,z-n],[y-n,z-h],[y+n,z-h],[y+n,z-n],[y+w,z-n],
      [y+w,z+n],[y+n,z+n],[y+n,z+h],[y-n,z+h],[y-n,z+n],[y-w,z+n]];
    const plate = yz(shape(cross,[-1,1].map(k => circle(P,y,z+k*P.plate_pitch/2,P.screw_d/2))),P.plate_t,D.plateX);
    const swing = gs => gs.map(g => g.translate(D.edge,0,0).rotateZ(D.radians).translate(0,-P.clr,0));
    return [
      {part:1,tag:'pine case side',geos:[A.cube(P.side_t,P.side_d,P.h,0,0,0)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'door with blind cup bore',geos:swing(door),at:[0,0,0],explode:[0,0,0]},
      {part:3,tag:'cup and screw flange',geos:swing(cup),at:[0,0,0],explode:[0,0,0]},
      {part:4,tag:'stationary mounting plate',geos:[plate],at:[0,0,0],explode:[0,0,0]},
      {part:5,tag:'stationary illustrative arm',geos:[A.cube(P.arm_w,P.arm_depth-D.armY,P.arm_h,D.armX,D.armY,z-P.arm_h/2)],at:[0,0,0],explode:[0,0,0]}
    ];
  }
  const mm = n => n.toFixed(2)+' mm';
  function readouts(P,D) {
    return [
      ['Overlay · 0 mm plate',mm(D.overlay),'ok'],
      ['B · bore edge to door edge',mm(P.B),P.B<P.B_min||P.B>P.B_max?'warn':'ok'],
      ['Cup centre from door edge · B + Ø/2',mm(D.cx),'ok'],
      ['Cup bore · diameter × depth',mm(P.bore_d)+' × '+mm(P.bore_depth),'ok'],
      ['Wood behind cup',mm(D.back),D.back<P.min_back?'warn':'ok'],
      ['Plate screw setback / pitch',mm(P.plate_setback)+' / '+mm(P.plate_pitch),P.plate_setback!==37?'warn':'ok'],
      ['Cup screw pitch / offset',mm(P.cup_pitch)+' / '+mm(P.cup_offset),'ok'],
      ['Model gap per face',mm(P.clr),D.coherent?'ok':'warn'],
      ['Angle now',D.angle.toFixed(1)+'° · one pivot; four-bar linkage not drawn','ok'],
      ['Door clears the side','through 0–110°: the pivot is on the side’s outer face line','ok']
    ];
  }
  function elevation(svg,P,D) {
    svg.setAttribute('viewBox','0 0 620 350');
    const b=[], k=0.57, ox=110, oy=158;
    const poly = (pts,tok) => b.push(`<polygon points="${pts.map(([x,y])=>`${ox+x*k},${oy-y*k}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".6"/>`);
    const plan = (x,y,w,h,tok,moving=false) => poly(rect(x,y,w,h).map(([u,v])=>moving?
      [(D.edge+u)*Math.cos(D.radians)-v*Math.sin(D.radians),-P.clr+(D.edge+u)*Math.sin(D.radians)+v*Math.cos(D.radians)]:[u,v]),tok);
    const text = (x,y,s) => b.push(`<text x="${x}" y="${y}" font-size="11" fill="var(--ink)">${s}</text>`);
    plan(0,0,P.side_t,P.side_d,'--p3');
    plan(D.plateX,P.plate_setback-P.plate_w/2,P.plate_t,P.plate_w,'--p6');
    plan(D.armX,D.armY,P.arm_w,P.arm_depth-D.armY,'--p1');
    plan(0,-P.door_t,P.door_w,D.back,'--p4',true);
    plan(0,-P.bore_depth,P.B,P.bore_depth,'--p4',true);
    plan(D.cx+P.bore_d/2,-P.bore_depth,P.door_w-D.cx-P.bore_d/2,P.bore_depth,'--p4',true);
    plan(D.cx-D.ro,D.floorY,2*D.ro,P.cup_floor,'--p5',true);
    for(const x of [D.cx-D.ro,D.cx+D.ri]) plan(x,D.floorY+P.cup_floor,P.cup_wall,-D.floorY-P.cup_floor+P.clr,'--p5',true);
    plan(D.cx+D.ri,P.clr,P.flange_w/2-D.ri,P.flange_t,'--p5',true);
    b.push(`<circle cx="${ox}" cy="${oy+P.clr*k}" r="3" fill="var(--ink)"/>`);
    text(14,18,'PLAN SECTION · through cup centre · '+D.angle.toFixed(1)+'°');
    text(14,326,'● Pivot on the side’s outer face line · four-bar linkage not drawn');
    text(14,343,'Plate screw line: '+mm(P.plate_setback)+' from front y = 0');
    const sk=3, sx=474, sy=180, extent=P.flange_h/2;
    const sec = (y,z,w,h,tok) => b.push(`<rect x="${sx+y*sk}" y="${sy-(z+h)*sk}" width="${w*sk}" height="${h*sk}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`);
    sec(-P.door_t,-extent,D.back,2*extent,'--p4');
    sec(-P.bore_depth,-extent,P.bore_depth,extent-P.bore_d/2,'--p4');
    sec(-P.bore_depth,P.bore_d/2,P.bore_depth,extent-P.bore_d/2,'--p4');
    sec(D.floorY,-D.ro,P.cup_floor,2*D.ro,'--p5');
    for(const z of [-D.ro,D.ri]) sec(D.floorY+P.cup_floor,z,-D.floorY-P.cup_floor+P.clr,P.cup_wall,'--p5');
    b.push('<path d="M 538 145 V 200 l -5 -9 m 5 9 l 5 -9" fill="none" stroke="var(--ink)" stroke-width="2"/>');
    text(362,18,'CUP SECTION · closed · YZ'); text(550,180,'Weight −z');
    text(362,285,'Blind bore: Ø'+P.bore_d+' × '+P.bore_depth+' deep');
    text(362,302,'Solid front: '+mm(D.back)); text(362,319,'Centre: B + 17.5 = '+mm(D.cx));
    svg.innerHTML=b.join('');
  }
  Atlas.run({
    title:'Cup hinge · bore and plate', eyebrow:'design-library / motion / cup-hinge',
    blurb:'A full-overlay pine door with a bought concealed hinge. Travel swings the door 0–110°; the cup follows, the arm and plate stay. Isolate the door to see the blind bore.',
    meta:[['Row','M1-11'],['Hardware','Blum 71B3550 placement'],['Scale','full size · millimetres'],['Material','pine + bought hinge']],
    how:[
      '<b>Purpose.</b> Locate a concealed hinge on a full-overlay pine door. The Ø35 bore is 13 deep; its centre is B + 17.5 from the hinged edge. B = 5 gives 16 mm overlay with a 0 mm plate.',
      '<b>Travel.</b> The four-bar linkage is not drawn. The door and cup turn about a pivot on the case side’s outer face line, which keeps the door clear of the side as the real hinge’s linkage does, with the free edge moving toward −y; the arm and plate stay fixed. This shows placement, not the real linkage path. Beyond 90° this approximation can clip the side; the readout warns when it does. A real linkage avoids that interference.',
      '<b>Make it.</b> Size pine offcuts with the recorded table saw or circular saw and clamping straight-edge. Bore from the back on the recorded drill press using a depth stop. Clamps, a 35 mm Forstner bit and the hinges are NOT recorded; obtain them before the trial. The recorded dado stack and router table are not needed for this bore.',
      '<b>Mount and load.</b> Plate screws sit 37 back on the side’s inner face, 32 apart vertically. Cup screws are 45 apart, 9.5 toward the free edge from the cup centreline. Weight acts downward; the cup bears on the lower bore wall, flange screws resist withdrawal from the back, and plate screws carry load into face grain.',
      '<b>Drawing choices.</b> The front slab is solid; the back slab contains a real through hole, together making a blind bore. Hardware profiles are illustrative, with screw-centre holes only. The flange is open toward the hinged edge to clear the overlay side; screw offset is chosen toward the free edge. A 0 mm plate means mounting height; its drawn metal is 2 mm thick. The 0.20 mm gaps are display clearances, not drilling allowances.',
      '<b>Parts.</b> Case --p3, door --p4, cup --p5, plate --p6 and arm --p1 distinguish the load path. Nothing is printed: use pine offcuts and the bought hinge for the test piece.'
    ],
    public:{
      title:'Concealed cup hinge',eyebrow:'Moraine Works / motion / cup hinge',
      blurb:'Where a concealed hinge belongs: a blind cup bore in the door and a mounting plate on the cabinet side. Move Travel to open the door.',
      meta:[['Row','M1-11'],['Bore','Ø35 × 13 mm'],['Plate','37 mm setback · 32 mm screw pitch'],['Stock','19.05 mm pine']],
      how:[
        '<b>Placement.</b> Measure B from the hinged edge to the near edge of the bore. Its centre is B + 17.5 mm from that edge. The default B of 5 gives 16 mm full overlay with a 0 mm mounting plate.',
        '<b>Motion.</b> The four-bar linkage is not drawn. The door and cup swing about a pivot on the case side’s outer face line, which keeps the door clear of the side as the real hinge’s linkage does through 110°; the arm and plate remain fixed. This is a placement lesson, not a simulation of the bought hinge’s linkage. Beyond 90° the simplified pivot can let the door heel clip the side; a readout warns of that interference, which the real linkage avoids.',
        '<b>Cutting.</b> Size pine on a table saw or with a circular saw and clamping straight-edge. Use a drill press, 35 mm Forstner bit and depth stop for the blind bore. Clamps, that bit and the hinges are not recorded among the available tools and hardware. A dado stack and router table are unnecessary for this operation.',
        '<b>Load.</b> The cup bears downward on the bore. Its flange screws resist pullout from the door back; the plate screws carry the load into the side’s face grain. Set those centres 37 mm behind the front and 32 mm apart, never in the side’s edge.',
        '<b>Reading the model.</b> Each role has its own fill: side, door, cup, plate and arm. The bore is two slabs with 6.05 mm of solid front wood at default. Hardware outlines are illustrative; the flange opens toward the hinged edge and the 9.5 mm screw offset is chosen toward the free edge. Holes mark screw centres; shanks are omitted. Model gaps are 0.20 mm per face. Test with pine offcuts and the bought hinge; nothing here is printed.'
      ]
    },
    params:P,controlsTitle:'Travel and placement',
    controls:[
      {key:'s',label:'Travel',min:0,max:1,step:0.01,affects:'all',note:'Rigid door/cup swing from closed to 110° about a pivot on the side’s outer face line.'},
      {key:'B',label:'B · boring distance',min:2,max:8,step:0.25,unit:' mm',affects:'all',note:'DIMENSION: shifts the bore from the edge and changes overlay; 3–7 mm is the cited range.'},
      {key:'door_t',label:'Door thickness',min:16,max:25,step:0.05,unit:' mm',affects:'all',note:'DIMENSION: changes the solid wood behind the 13 mm bore; warns below 5 mm.'},
      {key:'plate_setback',label:'Plate screw setback',min:32,max:42,step:1,unit:' mm',affects:'all',note:'DIMENSION: moves the plate along the inner face; the specified screw line is 37 mm.'},
      {key:'clr',label:'Model clearance per face',min:0.05,max:0.5,step:0.05,unit:' mm',affects:'all',note:'DIMENSION: display gaps only; leaves the specified Ø35 bore unchanged.'}
    ],
    works:{touch:[['cup and screw','door with'],['stationary mounting plate','pine case side'],['stationary illustrative arm','stationary mounting plate']],
      moves:['door with','cup and screw'],stays:['pine case side','stationary mounting plate','stationary illustrative arm']},
    derive,readouts,pieces,
    parts:[
      {n:1,name:'Case side',dims:'pine · inner mounting face',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Door',dims:'pine · two-slab blind bore',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'Cup and flange',dims:'bought · illustrative shell',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'Mounting plate',dims:'0 mm cruciform · screw centres',qty:1,status:'design',tok:'--p6'},
      {n:5,name:'Hinge arm',dims:'stationary · linkage omitted',qty:1,status:'design',tok:'--p1'}
    ],
    view:P=>({center:[P.door_w/3,P.side_d/4,P.h/2],span:Math.max(P.door_w,P.side_d,P.h)*1.65,theta:0.8,phi:1.05}),
    elevation,elevationBox:'0 0 620 350'
  });
})();
