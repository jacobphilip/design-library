// M03 / F4-09 — ASME B18.6.1 #8 82° head against 82° and ISO 10642 90° sinks.
// Tension +Z: conical head loads the seat band and wedges the printed rim outward.
// PH2 / ISO 8764 from +Z toward -Z, run 70 mm; first: empty bin (coupon already empty).
// Nozzle .4; default rim 2 mm = 5 walls; warn below two walls beyond sink OD.
// Default Driver access 3.00 mm; rim slider does not obstruct the approach.
// Draft Y (cone is draft), undercut N, side action N; handle continues past 30 mm.
// Choice: 82° head in 90° sink bears at the THROAT rim, .263 mm proud at defaults.
// Upper-mouth rim contact would interpenetrate these cones; the lower ring is physical.
// through is derived: cylindrical breakout runs from floor bottom to cone throat.
// Reverse Service seats both heads; forward approaches then removes; exhibit: true.
// Choice: closed +Y half screws/seats; close section view crops the upper tool handles.
// Default band/ring gap 0, thread gap .20; smooth threads, torque/pull-out unknown.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,rim:2,head_r:4,shaft_r:2.05,hole_r:2.25,
    head_angle:82,other_angle:90,pitch:24,engage:8,tip_r:1,bit_r:3.175,bit_l:12,
    holder_r:4.5,holder_l:8,handle_r:8,handle_l:30,park:26,travel:20,ex:90,segments:32};
  const window=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function halfCone(rb,rt,h,z,p) {
    // Matching angular samples keep the screw band coincident with the seat facets.
    const profile=r=>Array.from({length:p.segments+1},(_,i)=>{
      const a=i*Math.PI/p.segments;return [r*Math.cos(a),r*Math.sin(a)];});
    return A.loft(profile(rb),z,profile(rt),z+h,true,true);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),tan=Math.tan(p.head_angle*Math.PI/360),headH=(p.head_r-p.shaft_r)/tan;
    const seats=[p.head_angle,p.other_angle].map((angle,i)=>{
      const slope=Math.tan(angle*Math.PI/360),throat=p.floor-(p.head_r-p.hole_r)/slope;
      const headBottom=throat-(p.hole_r-p.shaft_r)/tan,top=headBottom+headH;
      return {angle,throat,headBottom,top,x:(i-.5)*p.pitch,through:throat>0,proud:top-p.floor};});
    const lift=p.travel*window(p.s,.7,1);
    return {c,headH,seats,lift,tool:p.park*(1-window(p.s,.3,.7))+lift,outer:p.head_r+p.rim,
      access:p.head_r-p.tip_r,rimWalls:p.rim/p.nozzle,through:seats.every(q=>q.through),headGap:lift,
      threadGap:c,run:p.bit_l+p.holder_l+p.handle_l+p.travel};
  }
  function seat(p,d,q) {
    const out=[ring(d.outer,p.hole_r,q.throat,0,p)];
    // Each convex annular sector is closed at both elevations; no open lathe caps.
    for(let i=0;i<p.segments;i++){
      const a=i*Math.PI/p.segments,b=(i+1)*Math.PI/p.segments;
      const poly=r=>[[r*Math.cos(a),r*Math.sin(a)],[d.outer*Math.cos(a),d.outer*Math.sin(a)],
        [d.outer*Math.cos(b),d.outer*Math.sin(b)],[r*Math.cos(b),r*Math.sin(b)]];
      out.push(A.loft(poly(p.hole_r),q.throat,poly(p.head_r),p.floor,true,true));
    }return out;
  }
  function pieces(p,d) {return d.seats.flatMap((q,i)=>[
    {part:1,tag:'seat '+q.angle+' / sectioned sink and through floor',at:[q.x,0,0],explode:[0,0,0],geos:seat(p,d,q)},
    {part:2,tag:'screw '+q.angle+' / same 82 degree head',at:[q.x,0,d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[(i?1:-1)*p.ex,0,0]],geos:[
      halfCone(p.shaft_r,p.shaft_r,p.engage+q.headBottom,-p.engage,p),halfCone(p.shaft_r,p.head_r,d.headH,q.headBottom,p)]},
    {part:3,tag:'driver '+q.angle+' / PH2 envelope',at:[q.x,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,q.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,q.top+p.bit_l),
      A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,q.top+p.bit_l+p.holder_l)]},
    {part:4,tag:'receiver '+q.angle+' / wood bore',at:[q.x,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(d.outer,p.shaft_r+d.c,p.engage,-p.engage,p)]}]);}
  function elevation(svg,p,d) {
    const pts=xs=>xs.map(([x,z])=>`${180+8*x},${300-8*z}`).join(' ');
    const poly=(xs,t)=>`<polygon points="${pts(xs)}" fill="var(${t})"/>`;
    let drawing='';for(const q of d.seats){const x=q.x;
      for(const sign of [-1,1]) drawing+=poly([[x+sign*p.hole_r,0],[x+sign*d.outer,0],[x+sign*d.outer,p.floor],
        [x+sign*p.head_r,p.floor],[x+sign*p.hole_r,q.throat]],'--p3')+
        poly([[x+sign*(p.shaft_r+d.c),-p.engage],[x+sign*d.outer,-p.engage],[x+sign*d.outer,0],[x+sign*(p.shaft_r+d.c),0]],'--p6');
      drawing+=poly([[x-p.shaft_r,-p.engage+d.lift],[x+p.shaft_r,-p.engage+d.lift],[x+p.shaft_r,q.headBottom+d.lift],
        [x+p.head_r,q.top+d.lift],[x-p.head_r,q.top+d.lift],[x-p.shaft_r,q.headBottom+d.lift]],'--p4');
      const z=q.top+d.tool;drawing+=poly([[x-p.tip_r,z],[x+p.tip_r,z],[x+p.bit_r,z+p.bit_l],[x+p.holder_r,z+p.bit_l],
        [x+p.handle_r,z+p.bit_l+p.holder_l+p.handle_l],[x-p.handle_r,z+p.bit_l+p.holder_l+p.handle_l],[x-p.holder_r,z+p.bit_l],[x-p.bit_r,z+p.bit_l]],'--p5');
      drawing+=`<text x="${145+8*x}" y="405">${q.angle}° ${q.angle===82?'BAND':'RIM RING'}</text>`;}
    svg.innerHTML=drawing+'<text x="8" y="18">+Z ↑ · same 82° heads · real through holes</text>';
  }
  Atlas.run({title:'Countersink seat comparison',eyebrow:'design-library / fasteners / countersink-seat',exhibit:true,
    blurb:'The same 82° #8 head seats on a band in its matching sink, but only on the throat rim of a 90° sink.',
    meta:[['Row','F4-09 / M03'],['Angles','ASME 82° / ISO 90°'],['Torque / pull-out','unknown']],
    how:['Two specimens compare the same #8 head. Screws and seats share a centreline cut so the close view exposes the bearing faces; upper tool handles extend beyond the frame. The 82° sink supports its whole conical band. The 90° sink meets it on the lower throat rim and leaves the head slightly proud.',
      'An 82° head cannot bear only on the upper rim of a 90° sink without crossing its wall. The displayed lower ring is the physically coherent mismatch, and the readout names it.',
      'The cylindrical throat breaks through the floor; through is derived, never a 0.01 mm proud cutter. This isolated coupon represents the bin already emptied, the INDEX prerequisite.',
      'Service approaches with both tools, then removes both screws; reverse it to seat the heads. Print floor down, cone upward; keep at least two nozzle walls outside the sink OD.',
      'Hosts --p3 Overture red PETG; screws --p4 Overture white PETG; tools --p5 Overture green PETG; wood --p6 Anycubic clear PETG. Smooth threads and nominal tool envelopes explain geometry only.'],
    public:{title:'Match the countersink angle',eyebrow:'Moraine Works / fasteners / countersink seat',blurb:'Matching head and seat angles spread the load across a band.',
      meta:[['Comparison','82° and 90°'],['Strength','unmeasured']],how:['Identical 82° heads sit in two different sink angles. Heads and seats are sectioned together to expose their contact in the close view; upper tool handles extend beyond the frame.',
        'The matching seat supports a band; the mismatched seat supports a ring at its throat rim and leaves the head proud.',
        'Both throats pass cleanly through the floor. Service removes the screws; reverse it to compare seating.',
        'Print floor down and inspect the rim ligament. Colours identify the hosts, fasteners, tools and receiving members; the bin prerequisite is already removed on these coupons.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Tool seats .3–.7; screw removes .7–1. Reverse to seat both heads.'},
      {key:'rim',label:'Ligament beyond sink OD',min:.4,max:4,step:.2,unit:' mm',affects:'all',note:'Below two 0.4 mm walls warns of a rim that can split under the cone.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to sink rim',d.access<3?'warn':'ok'],
      ['82° bearing','Whole conical band','ok'],['90° bearing','Ring at throat rim; '+d.seats[1].proud.toFixed(3)+' mm proud','ok'],
      ['Rim',d.rimWalls.toFixed(1)+' walls on 0.4',d.rimWalls<2?'warn':'ok'],['Through',d.through?'YES — continuous throat to underside':'NO',d.through?'ok':'warn'],
      ['Head → seat axial gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → wood',d.threadGap.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw 82','seat 82'],['screw 90','seat 90'],['screw 82','receiver 82'],['screw 90','receiver 90']],
      moves:['driver 82','driver 90','screw 82','screw 90'],stays:['seat 82','seat 90','receiver 82','receiver 90']},
    parts:[{n:1,name:'Sectioned 82° and 90° sinks',tok:'--p3'},{n:2,name:'Identical #8 82° heads',tok:'--p4'},
      {n:3,name:'PH2 driver envelopes',tok:'--p5'},{n:4,name:'Wood receivers',tok:'--p6'}].map(x=>({...x,qty:2,status:'design',dims:'mm'})),
    pieces,view:{center:[0,0,10],span:34,theta:-Math.PI/2,phi:1.45},elevation,elevationBox:'0 0 370 425'});
})();
