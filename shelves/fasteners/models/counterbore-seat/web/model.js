// M04 / F4-10 — MSI dock, 9.0 × 5 mm counterbore over Ø4.5 for a #8.
// Tension +Z: head bears on flat floor; wood thread receives tension, no wedge.
// PH2 / ¼-inch holder from +Z toward -Z; run 78 mm, handle continues past 30 mm.
// Service: after assembly, before the laptop; stage 0 slides laptop out first.
// Choice: floor 4 mm (10 walls on .4); warn below 3 walls; head Ø8 × 3 envelope.
// Access at s0 BLOCKED by laptop (-16.09 mm); after stage 0, 3.14 mm at well rim.
// Draft Y, undercut N, side action N. Solid receiving wood legitimately has high fill.
// Head/seat gap 0, thread/bore .20; no threads, torque and pull-out unknown.
// Forward Service removes; reverse seats the head, then replaces the laptop.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,well_r:4.5,outer_r:9,foot_r:18,depth:5,
    hole_r:2.25,shaft_r:2.05,head_r:4,head_h:3,engage:10,tip_r:1,bit_r:3.175,bit_l:12,
    holder_r:4.5,holder_l:10,handle_r:9,handle_l:30,park:28,travel:26,ex:100,
    laptop_w:28,laptop_d:20,laptop_h:4,laptop_run:58,segments:32};
  const window=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),top=p.floor+p.head_h,rim=p.floor+p.depth,slide=p.laptop_run*window(p.s,0,.3);
    const radius=z=>p.tip_r+(p.bit_r-p.tip_r)*Math.max(0,z-top)/p.bit_l;
    const wellAccess=p.well_r-radius(rim),laptopAccess=slide-p.laptop_w/2-radius(rim+p.laptop_h);
    const lift=p.travel*window(p.s,.7,1);
    return {c,top,rim,slide,lift,tool:p.park*(1-window(p.s,.3,.7))+lift,access:Math.min(wellAccess,laptopAccess),
      wellAccess,laptopAccess,floorWalls:p.floor/p.nozzle,headGap:lift,threadGap:c,run:p.bit_l+p.holder_l+p.handle_l+p.travel};
  }
  function pieces(p,d) {return [
    {part:1,tag:'host / dock foot counterbore floor',at:[0,0,0],explode:[0,0,0],geos:[ring(p.foot_r,p.hole_r,p.floor,0,p),ring(p.outer_r,p.well_r,p.depth,p.floor,p)]},
    {part:2,tag:'screw / flat head and thread',at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
    {part:3,tag:'driver / PH2 bit holder handle',at:[0,0,d.tool],stage:1,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
      A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)]},
    {part:4,tag:'receiver / sectioned bench wood',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[ring(p.foot_r,p.shaft_r+d.c,p.engage,-p.engage,p)]},
    {part:5,tag:'laptop / prerequisite slides out',at:[d.slide,0,0],stage:0,explode:[p.laptop_run,0,0],geos:[A.cube(p.laptop_w,p.laptop_d,p.laptop_h,-p.laptop_w/2,-p.laptop_d/2,d.rim)]}];}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${80+2*x}" y="${215-2*(z+h)}" width="${2*w}" height="${2*h}" fill="var(${t})"/>`;
    let body='';for(const sign of [-1,1]){body+=r(sign<0?-p.foot_r:p.hole_r,0,p.foot_r-p.hole_r,p.floor,'--p3');
      body+=r(sign<0?-p.outer_r:p.well_r,p.floor,p.outer_r-p.well_r,p.depth,'--p3');}
    svg.innerHTML=body+r(-p.foot_r,-p.engage,p.foot_r-p.shaft_r-d.c,p.engage,'--p6')+
      r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      r(-p.bit_r,d.top+d.tool,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.top+d.tool+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+
      r(-p.handle_r,d.top+d.tool+p.bit_l+p.holder_l,2*p.handle_r,p.handle_l,'--p5')+
      r(d.slide-p.laptop_w/2,d.rim,p.laptop_w,p.laptop_h,'--p1')+
      `<text x="8" y="18">+Z ↑ head → flat floor</text><text x="8" y="250">0: laptop → out · 1: tool ↓ · 2: screw ↑</text>`;
  }
  Atlas.run({title:'Counterbore seat',eyebrow:'design-library / fasteners / counterbore-seat',
    blurb:'The MSI dock screw loads a flat floor. Its driver can enter only after the laptop leaves.',
    meta:[['Row','F4-10 / M04'],['Well','Ø9 × 5; shank Ø4.5'],['Torque / pull-out','unknown']],
    how:['After assembly, before the laptop: Service first slides the laptop out, then lowers the driver, then lifts the screw out. Reverse Service seats the head before the laptop returns.',
      'The sectioned boss has a real 9 × 5 mm well over a 4.5 mm through hole. The #8 head bears on the remaining flat floor, which spreads tension without a countersink wedge.',
      'Driver access includes the laptop at its current stage. It is blocked at rest until stage 0 removes that prerequisite; the well then clears the bit.',
      'Print the foot flat with the well upward. Inspect the floor and count at least three 0.4 mm walls; a thinner floor risks punching through. The wood is solid except for its threaded bore.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; tool --p5 Overture green PETG; bench --p6 Anycubic clear PETG; laptop --p1 Overture black PETG. Threads and the laptop are simplified.'],
    public:{title:'Counterbore service sequence',eyebrow:'Moraine Works / fasteners / counterbore seat',blurb:'A flat seat needs a clear tool path and a real floor.',
      meta:[['Well','9 × 5 mm'],['Strength','unmeasured']],how:['Remove the laptop before bringing the driver into the well.',
        'The section shows the head on a flat floor and the shank passing through to the bench.',
        'Service withdraws the screw; reverse Service seats it and replaces the prerequisite. Access follows the laptop position.',
        'Print foot down, well upward, and inspect the remaining floor thickness. Distinct colours identify host, screw, tool, bench and laptop.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0–.3 laptop out; .3–.7 tool in; .7–1 screw out.'},
      {key:'floor',label:'Flat floor thickness',min:.8,max:5,step:.2,unit:' mm',affects:'all',note:'Warn below three walls on the named 0.4 mm nozzle.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by laptop — remove in stage 0':d.access.toFixed(2)+' mm',d.access<3?'warn':'ok'],
      ['Floor',d.floorWalls.toFixed(1)+' walls on 0.4',d.floorWalls<3?'warn':'ok'],['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],
      ['Thread → receiver',d.threadGap.toFixed(2)+' mm radial','ok'],['Straight run',d.run.toFixed(1)+' mm','ok']],
    works:{touch:[['screw','host'],['screw','receiver'],['laptop','host']],moves:['driver','screw','laptop'],stays:['host','receiver']},
    parts:[{n:1,name:'Dock foot and counterbore',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},{n:3,name:'PH2 driver envelope',tok:'--p5'},
      {n:4,name:'Bench receiver',tok:'--p6'},{n:5,name:'Laptop prerequisite',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[14,0,35],span:120,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 270'});
})();
