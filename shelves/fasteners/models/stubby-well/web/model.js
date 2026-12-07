// F4-03 — Stubby-driver well; Wera Kraftform Stubby / Wiha Stubby PH2 as a nominal envelope, unmeasured in this shop.
// Choice: #8 screw in a Ø24 × 18 well under a 78 mm overhead; a 200 mm cabinet driver (blade 100 + handle 100, nominal) stands beside it.
// Row carries no joint load; coupon tension +Z bears head → well floor → wood thread. Smooth thread, no threads drawn.
// Tool: the stubby slides +X→axis under the ceiling 2 mm over the well rim, drops -Z onto the head; first: nothing.
// Nozzle .4; floor 4 mm = 10 walls; well wall 4 mm = 10 walls; ceiling 6 mm = 15 walls.
// Default access 6.0 mm to the ceiling (stubby 70 mm + 2 mm slide gap); standard driver BLOCKED, needs 124 mm more overhead.
// overhead 55 and handle_l 60 block on the ceiling; handle_od 44 blocks on the back wall — motion stops before contact and warns.
// Buys ~50–80 mm of axial length (INDEX, speculative); spends leverage — cam-out torque unknown, no torque wrench.
// Draft Y on the well, undercut N, side action N. Handles are nominal envelopes; the standard's continues past the 30 mm drawn.
// Sectioned to +Y: half-annulus well, floor and receiver; back plate, wall and ceiling on +Y only. Wood is legitimately solid around its bore.
// Service .3–.55 slides in, .55–.7 seats, .7–1 lifts the screw 14 mm so the thread clears the receiver by 4 mm.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,well_r:12,outer_r:16,well_h:18,shaft_r:2.05,hole_r:2.25,head_r:4,head_h:3,engage:10,
    overhead:78,ceil_t:6,ceil_x:28,wall_x:20,wall_t:6,plate_x:-64,std_x:-46,
    handle_od:32,handle_l:45,blade:25,tip_r:1,bit_r:3,neck_r:6,flare:8,
    std_blade:100,std_handle_r:15,std_handle_l:100,std_show:30,gap:2,travel:14,park:50,ex:60,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),top=p.floor+p.head_h,rim=p.floor+p.well_h,zc=rim+p.overhead,hr=p.handle_od/2,Ls=p.blade+p.handle_l;
    const axial=Math.min(zc-(rim+p.gap+Ls),zc-(top+Ls+p.travel)),radial=p.wall_x-hr,access=Math.min(axial,radial);
    const Lstd=p.std_blade+p.std_handle_l,std=Math.min(zc-(rim+p.gap+Lstd),zc-(top+Lstd+p.travel));
    const zIn=rim+p.gap,xstop=radial<=0?hr+c-p.wall_x:0;
    const tx=axial<=0?p.park:p.park-(p.park-xstop)*win(p.s,.3,.55);
    const dz=access>0?(zIn-top)*win(p.s,.55,.7):0,lift=access>0?p.travel*win(p.s,.7,1):0;
    return {c,top,rim,zc,hr,Ls,axial,radial,access,Lstd,std,tx,tz:zIn-dz+lift,lift,
      floorWalls:p.floor/p.nozzle,wellWalls:(p.outer_r-p.well_r)/p.nozzle,headGap:lift,threadGap:c};
  }
  const stack=(pr,rows)=>rows.map(r=>A.cyl(r[0],r[1],r[2],0,0,r[3]));
  function stubby(p,d) {return stack(p,[[p.tip_r,p.bit_r,8,0],[p.bit_r,p.bit_r,p.blade-8,8],[p.neck_r,d.hr,p.flare,p.blade],[d.hr,d.hr,p.handle_l-p.flare,p.blade+p.flare]]);}
  function standard(p) {return stack(p,[[p.tip_r,p.bit_r,8,0],[p.bit_r,p.bit_r,p.std_blade-8,8],[p.neck_r,p.std_handle_r,p.flare,p.std_blade],[p.std_handle_r,p.std_handle_r,p.std_show-p.flare,p.std_blade+p.flare]]);}
  function pieces(p,d) {return [
    {part:1,tag:'host / sectioned well, floor, back wall and ceiling',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.outer_r,p.hole_r,p.floor,0,p),ring(p.outer_r,p.well_r,p.well_h,p.floor,p),
      A.cube(-p.outer_r-p.plate_x,p.outer_r,p.floor,p.plate_x,0,0),
      A.cube(p.wall_t,p.outer_r,d.zc+p.ceil_t-p.floor,-p.wall_x-p.wall_t,0,p.floor),
      A.cube(p.ceil_x+p.wall_x,p.outer_r,p.ceil_t,-p.wall_x,0,d.zc)]},
    {part:2,tag:'screw / head and thread',at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,40],[0,-p.ex,0]],geos:[
      A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
    {part:3,tag:'stubby / PH2 blade, neck and short handle',at:[d.tx,0,d.tz],stage:0,explode:[40,0,0],geos:stubby(p,d)},
    {part:4,tag:'receiver / sectioned wood thread bore',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(p.outer_r,p.shaft_r+d.c,p.engage,-p.engage,p)]},
    {part:5,tag:'standard / 200 mm cabinet driver beside the overhang, handle continues',at:[p.std_x,0,p.floor],stage:0,explode:[-40,0,0],geos:standard(p)}];}
  function elevation(svg,p,d) {
    const X=x=>149+x*2.2,Z=z=>315-z*2.2,r=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${w*2.2}" height="${h*2.2}" fill="var(${t})"/>`;
    const prof=(rows,x0,z0,t)=>{const up=[],dn=[];let z=0;for(const q of rows){up.push([q[0],z]);z+=q[2];up.push([q[1],z]);}
      for(const q of up)dn.unshift([-q[0],q[1]]);return `<polygon points="${up.concat(dn).map(q=>X(x0+q[0])+','+Z(z0+q[1])).join(' ')}" fill="var(${t})"/>`;};
    const sRows=[[p.tip_r,p.bit_r,8],[p.bit_r,p.bit_r,p.blade-8],[p.neck_r,d.hr,p.flare],[d.hr,d.hr,p.handle_l-p.flare]];
    const tRows=[[p.tip_r,p.bit_r,8],[p.bit_r,p.bit_r,p.std_blade-8],[p.neck_r,p.std_handle_r,p.flare],[p.std_handle_r,p.std_handle_r,p.std_show-p.flare]];
    svg.innerHTML=r(-p.outer_r,0,p.outer_r-p.hole_r,p.floor,'--p3')+r(p.hole_r,0,p.outer_r-p.hole_r,p.floor,'--p3')+
      r(-p.outer_r,p.floor,p.outer_r-p.well_r,p.well_h,'--p3')+r(p.well_r,p.floor,p.outer_r-p.well_r,p.well_h,'--p3')+
      r(p.plate_x,0,-p.outer_r-p.plate_x,p.floor,'--p3')+r(-p.wall_x-p.wall_t,p.floor,p.wall_t,d.zc+p.ceil_t-p.floor,'--p3')+r(-p.wall_x,d.zc,p.ceil_x+p.wall_x,p.ceil_t,'--p3')+
      r(-p.outer_r,-p.engage,p.outer_r-p.shaft_r-d.c,p.engage,'--p6')+r(p.shaft_r+d.c,-p.engage,p.outer_r-p.shaft_r-d.c,p.engage,'--p6')+
      r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      prof(sRows,d.tx,d.tz,'--p5')+prof(tRows,p.std_x,p.floor,'--p7')+
      `<text x="8" y="18">T +Z ↑ head → well floor · Service ${p.s.toFixed(2)}</text><text x="8" y="340">Stubby ${d.access<=0?'BLOCKED':d.access.toFixed(1)+' mm'} · standard ${d.std<=0?'BLOCKED':'fits'} under ${p.overhead} mm</text>`;
  }
  Atlas.run({title:'Stubby-driver well',eyebrow:'design-library / fasteners / stubby-well',
    blurb:'Lower the overhead until a stubby is the only driver that fits, then fatten its handle until the back wall stops it.',
    meta:[['Row','F4-03'],['Tool','Kraftform / Wiha Stubby PH2'],['Torque / pull-out','unknown']],
    how:['Service starts loaded with the stubby parked outside the overhang. Stage 1 slides it in over the well rim and drops it onto the head; stage 2 lifts the screw with it. Explode is separate.',
      'The near half of the well and wood is removed so the seat floor, through hole and engaged shank are visible with the stubby above them.',
      'Driver access is the smaller of the axial margin to the ceiling (stubby length plus the head lift) and the radial margin to the back wall (half the handle OD). Below 3 mm warns; a blocked stubby stops before contact.',
      'The standard cabinet driver stands beside the overhang at full scale: its blade alone is longer than the default overhead, and the readout says how much more headroom it would need.',
      'What the stubby costs is leverage — a short fat handle cams out sooner, and the shop has no torque wrench to say when. Print the host on its flat foot, well upward.',
      'Colour by role: host --p3, screw --p4, stubby --p5, wood --p6, standard driver --p7. Both handles are nominal envelopes; measure the real tool.'],
    public:{title:'Stubby-driver overhead',eyebrow:'Moraine Works / fasteners / stubby well',blurb:'A screw is only serviceable if some driver fits between its head and whatever is above it.',
      meta:[['Standard','ISO 8764 PH2'],['Strength','unmeasured']],how:['A sectioned well shows the seated screw, its receiver and the ceiling above.',
        'Service slides the stubby under the overhang, seats it, and withdraws the screw. Explode separates the components.',
        'Lowering the overhead or lengthening the handle blocks the stubby on the ceiling; a wider handle blocks on the back wall. A blocked tool halts before contact.',
        'The full-length driver beside the coupon shows why it can never get under; the trade is leverage, which is unmeasured.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 loaded; .3–.7 stubby slides in and seats; .7–1 screw lifts.'},
      {key:'overhead',label:'Overhead above the well rim',min:55,max:130,step:1,unit:' mm',affects:'all',note:'Ceiling underside; 55 blocks the 70 mm stubby.'},
      {key:'handle_od',label:'Stubby handle OD',min:24,max:44,step:1,unit:' mm',affects:'all',note:'Half of it must clear the 20 mm back wall.'},
      {key:'handle_l',label:'Stubby handle length',min:30,max:60,step:1,unit:' mm',affects:'all',note:'Plus a 25 mm blade; 60 blocks at the default overhead.'}],derive,
    readouts:(p,d)=>[['Driver access (stubby)',d.access<=0?'BLOCKED by the '+(d.axial<=0?'ceiling':'back wall'):d.access.toFixed(1)+' mm to the '+(d.axial<=d.radial?'ceiling':'back wall'),d.access<3?'warn':'ok'],
      ['Standard '+d.Lstd+' mm driver',d.std<=0?'BLOCKED — needs '+(-d.std).toFixed(0)+' mm more overhead':d.std.toFixed(0)+' mm spare','ok'],
      ['Stubby',d.Ls+' mm long, handle Ø'+p.handle_od+' — leverage lost, torque unknown','ok'],
      ['Floor / well wall',d.floorWalls.toFixed(1)+' / '+d.wellWalls.toFixed(1)+' walls on 0.4',Math.min(d.floorWalls,d.wellWalls)<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['stubby','screw'],stays:['host','receiver','standard']},
    parts:[{n:1,name:'Sectioned well, floor and overhang',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},{n:3,name:'Stubby PH2 driver envelope',tok:'--p5'},
      {n:4,name:'Wood receiver',tok:'--p6'},{n:5,name:'Standard cabinet driver, comparison',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-4,0,58],span:180,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 350'});
})();
