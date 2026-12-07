// M01 / F4-01 — TUF access failure; Phillips #2 / ISO 8764, 1/4-inch holder.
// Choice: #8 envelope, unthreaded shank; nominal tool envelope, measure the actual tool.
// Row carries no joint load; coupon tension +Z bears head → flat floor → wood thread.
// Tool approaches from +Z toward -Z; run 68 mm; first: nothing on this coupon.
// Nozzle .4; floor 4 mm = 10 walls; well wall 4 mm = 10 walls.
// Default access 5.91 mm; boss_offset 17 blocks the swept cone; boss is Ø25 × 25.
// Draft Y on well, undercut N, side action N. Handle continues beyond shown 30 mm.
// Closed half-annulus walls section away -Y. Wood is legitimately solid around its bore; its high fill is expected.
// Service .3–.7 approaches, .7–1 extracts; blocked tool stops before contact.
// Head/seat gap 0; thread/wood gap .20; smooth thread envelope, torque/pull-out unknown.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,well_r:8,outer_r:12,well_h:8,
    shaft_r:2.05,hole_r:2.25,head_r:4,head_h:3,engage:10,boss_offset:24,boss_r:12.5,boss_h:25,
    tip_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,
    park:26,travel:20,ex:80,receiver_r:12,segments:32};
  const window=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function radius(z,p) {
    if(z<0)return 0;
    if(z<p.bit_l)return p.tip_r+(p.bit_r-p.tip_r)*z/p.bit_l;
    if(z<p.bit_l+p.holder_l)return p.holder_r;
    return Math.min(p.handle_r,p.holder_r+(p.handle_r-p.holder_r)*(z-p.bit_l-p.holder_l)/p.handle_l);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),top=p.floor+p.head_h,edge=p.boss_offset-p.boss_r;
    const access=Math.min(p.well_r-radius(p.floor+p.well_h-top,p),edge-radius(p.floor+p.boss_h-top,p));
    // Solve the first obstructing height, keeping the moving envelope outside the boss.
    let stop=0;for(let z=0;z<=p.bit_l+p.holder_l+p.handle_l;z+=.1)
      if(radius(z,p)>edge-c){stop=Math.max(0,p.floor+p.boss_h-top-z+c);break;}
    const lift=access<=0?0:p.travel*window(p.s,.7,1),tool=Math.max(stop,p.park*(1-window(p.s,.3,.7)))+lift;
    return {c,top,access,lift,tool,run:p.bit_l+p.holder_l+p.handle_l+p.travel,
      floorWalls:p.floor/p.nozzle,headGap:lift,threadGap:c};
  }
  function driver(p,d) {return [A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),
    A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
    A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)];}
  function pieces(p,d) {return [
    {part:1,tag:'host / sectioned well and floor',geos:[ring(p.outer_r,p.hole_r,p.floor,0,p),
      ring(p.outer_r,p.well_r,p.well_h,p.floor,p),A.cube(p.boss_offset+p.boss_r-p.outer_r,p.outer_r,p.floor,p.outer_r,0,0),
      A.cyl(p.boss_r,p.boss_r,p.boss_h,p.boss_offset,0,p.floor)],at:[0,0,0],explode:[0,0,0]},
    {part:2,tag:'screw / head and thread',geos:[A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),
      A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)],at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]]},
    {part:3,tag:'driver / Phillips bit holder handle envelope',geos:driver(p,d),at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]]},
    {part:4,tag:'receiver / sectioned wood thread bore',geos:[ring(p.receiver_r,p.shaft_r+d.c,p.engage,-p.engage,p)],
      at:[0,0,0],stage:2,explode:[0,0,-p.ex]}];}
  function elevation(svg,p,d) {
    const rect=(x,z,w,h,t)=>`<rect x="${100+x*3}" y="${285-(z+h)*3}" width="${w*3}" height="${h*3}" fill="var(${t})"/>`;
    svg.innerHTML=rect(-p.outer_r,0,p.outer_r-p.hole_r,p.floor,'--p3')+rect(p.hole_r,0,p.outer_r-p.hole_r,p.floor,'--p3')+
      rect(-p.outer_r,p.floor,p.outer_r-p.well_r,p.well_h,'--p3')+rect(p.well_r,p.floor,p.outer_r-p.well_r,p.well_h,'--p3')+
      rect(p.boss_offset-p.boss_r,p.floor,2*p.boss_r,p.boss_h,'--p3')+
      rect(-p.receiver_r,-p.engage,p.receiver_r-p.shaft_r-d.c,p.engage,'--p6')+
      rect(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+rect(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      `<polygon points="${[-1,1].flatMap(sign=>{const z=[0,p.bit_l,p.bit_l+p.holder_l,p.bit_l+p.holder_l+p.handle_l];return (sign<0?z:z.reverse()).map(h=>`${100+sign*radius(h,p)*3},${285-(d.top+d.tool+h)*3}`);}).join(' ')}" fill="var(--p5)"/>
      <text x="8" y="18">+Z ↑ head → floor · Service ${p.s.toFixed(2)}</text><text x="8" y="325">Driver access ${d.access.toFixed(2)} mm · Ø25 boss</text>`;
  }
  Atlas.run({title:'Driver cone',eyebrow:'design-library / fasteners / driver-cone',
    blurb:'Move the adjacent boss into the swept Phillips driver envelope: a screw that fits can still be impossible to service.',
    meta:[['Row','F4-01 / M01'],['Tool','PH2 / ¼-inch holder'],['Torque / pull-out','unknown']],
    how:['Service starts with the screw loaded and the tool clear above it. Stage 1 lowers the tool; stage 2 withdraws the screw with it. Explode is separate.',
      'The near half of the well and wood is removed so the flat seat, through hole and engaged shank can be inspected. Threads are smooth envelopes.',
      'Slide the Ø25 boss inward. Access is the smallest clearance over the whole seated approach; below 3 mm warns, and an obstructed tool stops before collision.',
      'Print the host on its flat foot, well upward. Watch elephant foot in the shank bore. The tool dimensions are a nominal envelope; measure the actual handle, which continues beyond this stub.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; tool --p5 Overture green PETG; receiver --p6 Anycubic clear PETG. Separate display parts expose the access problem.'],
    public:{title:'Driver access envelope',eyebrow:'Moraine Works / fasteners / driver cone',blurb:'Access includes the holder and handle, as well as the bit.',
      meta:[['Standard','ISO 8764 PH2'],['Strength','unmeasured']],how:['A sectioned well reveals the seated screw and its receiver.',
        'Service brings the tool down the axis and then withdraws the screw. Explode separates the components.',
        'Moving the adjacent boss changes the minimum clearance. A blocked tool halts before contact.',
        'Print the host foot down and inspect the through bore. The distinct part colours identify host, fastener, tool and receiver; threads are simplified.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 loaded; .3–.7 tool seats; .7–1 screw withdraws.'},
      {key:'boss_offset',label:'Boss offset from screw axis',min:17,max:30,step:.25,unit:' mm',affects:'all',note:'Moves the Ø25 boss into the tool cone; blocked motion stops safely.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by boss':d.access.toFixed(2)+' mm to nearest host edge',d.access<3?'warn':'ok'],
      ['Floor',d.floorWalls.toFixed(1)+' walls on 0.4',d.floorWalls<2?'warn':'ok'],['Straight run',d.run.toFixed(1)+' mm','ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Sectioned host and adjacent boss',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},
      {n:3,name:'PH2 swept tool envelope',tok:'--p5'},{n:4,name:'Wood receiver',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[8,0,34],span:112,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 340'});
})();
