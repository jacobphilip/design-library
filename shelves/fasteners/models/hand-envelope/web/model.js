// F4-16 — Hand envelope + service sequence; "say where the driver's hand goes". Hand is a STAND-IN, unmeasured: four Ø18 fingers, a 25 × 60 palm, a thumb over the top.
// Choice: #8 screw in a Ø16 × 6 well between a 60 mm brick and a covered bay; a PH2 bit + optional extension + Ø30 handle, the fist gripping the handle base.
// Row carries no joint load (it is the rest of F4-06); coupon tension +Z bears head → well floor → bench thread. No threads drawn.
// Tool: PH2 bit, holder, Ø30 handle (100 mm drawn, continues); approach −Z on the screw axis. First: THE COVER OFF — the hand occupies the bay it closes.
// Sequence on the page: stage 0 cover lifts and parks aside (s 0–.3) · stage 1 driver + hand descend and seat (.3–.7) · stage 2 screw backs out 14 mm (.7–1).
// Nozzle .4; floor 4 mm = 10 walls; well wall 3 mm = 7.5 walls; cover 3 mm = 7.5 walls.
// Access is measured on the HAND and the handle, not the bit: cover on = BLOCKED by the cover (palm sits 3 mm below its top); cover off = 3.0 mm to the brick.
// wall_x 30 blocks the fingers on the brick — the driver stops short and warns; ext_l 31 lifts the fist above the brick, 4 above the cover (then the cover could stay).
// Buys a recorded sequence; costs the extension's length and leverage. Torque unknown, no torque wrench.
// Draft Y on the well and bay, undercut N, side action N. Hand and handle are keep-out envelopes; tape the real driver before trusting the numbers.
// Sectioned to +Y: half-annulus well, floor and bench with round notches; brick, far wall and cover on +Y only. Hand and driver are full solids; fingers 16 tall on an 18 pitch so they read.
// Blocked descent stops with the fist 0.2 mm above the brick; the screw does not lift when the hand cannot reach.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,depth:50,well_r:8,outer_r:11,well_h:6,shaft_r:2.05,hole_r:2.25,head_r:4,head_h:3,engage:10,
    wall_x:36,wall_t:6,wall_h:60,bay_x0:12,bay_x1:82,cov_z:33,cov_t:3,leg_t:3,cov_lift:40,cov_side:76,
    tip_r:1,bit_r:3.175,bit_l:10,ext_r:3,ext_l:0,holder_r:4.5,holder_l:8,handle_r:15,handle_l:100,flare:6,
    fd:18,palm_t:25,palm_w:60,grip:8,park:40,travel:14,ex:60,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),D=Math.PI/180;
  function ring(ro,ri,h,z,p) {return A.extrude(A.arcSector(ro,ri,0,Math.PI),h,z);}
  function plate(x0,x1,h,z,r,p) {
    const pts=[[x0,0]];if(r>0){for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([r*Math.cos(a),r*Math.sin(a)]);}}
    pts.push([x1,0],[x1,p.depth],[x0,p.depth]);return A.extrude(A.poly(pts),h,z);
  }
  const gap=(a,b)=>{const dx=Math.max(0,b[0]-a[1],a[0]-b[1]),dz=Math.max(0,b[2]-a[3],a[2]-b[3]);return Math.hypot(dx,dz);};
  function derive(p) {
    const c=Math.max(.05,p.clr),top=p.floor+p.head_h,hr=p.handle_r,handOff=p.bit_l+p.ext_l+p.holder_l+p.grip,hz0=top+handOff,brickTop=p.floor+p.wall_h;
    const hand=[-(hr+p.fd),hr+c+p.palm_t,hz0,hz0+5*p.fd],handle=[-hr,hr,hz0-p.grip,hz0-p.grip+p.handle_l];
    const brick=[-p.wall_x-p.wall_t,-p.wall_x,p.floor,brickTop],far=[p.bay_x1,p.bay_x1+p.wall_t,p.floor,p.cov_z],
      cover=[p.bay_x0,p.bay_x1+p.wall_t,p.cov_z,p.cov_z+p.cov_t],leg=[p.bay_x0,p.bay_x0+p.leg_t,p.floor,p.cov_z];
    const near=list=>list.reduce((m,f)=>{const g=Math.min(gap(hand,f[1]),gap(handle,f[1]));return g<m[0]?[g,f[0]]:m;},[1e9,'']);
    const off=near([['brick',brick],['far wall',far]]),on=near([['brick',brick],['far wall',far],['cover',cover],['cover leg',leg]]);
    const coverOn=p.s<.3,acc=coverOn?on:off,blockedOff=off[0]<=0;
    const cz=p.cov_lift*win(p.s,0,.15),cx=p.cov_side*win(p.s,.15,.3);
    const stopZ=blockedOff?brickTop+c-handOff:top,w=win(p.s,.3,.7),lift=blockedOff?0:p.travel*win(p.s,.7,1);
    const tz=stopZ+(top+p.park-stopZ)*(1-w)+lift;
    const needExt=Math.max(0,brickTop+3-hz0),aboveCover=hz0-p.grip-(p.cov_z+p.cov_t);
    return {c,top,hr,handOff,hz0,acc,off,on,coverOn,blockedOff,cz,cx,tz,lift,needExt,aboveCover,bit:p.well_r-p.bit_r,
      floorWalls:p.floor/p.nozzle,wellWalls:(p.outer_r-p.well_r)/p.nozzle,covWalls:p.cov_t/p.nozzle,headGap:lift,threadGap:c};
  }
  function driver(p,d) {const g=[A.cyl(p.tip_r,p.bit_r,4,0,0,0),A.cyl(p.bit_r,p.bit_r,p.bit_l-4,0,0,4)];let z=p.bit_l;
    if(p.ext_l>0){g.push(A.cyl(p.ext_r,p.ext_r,p.ext_l,0,0,z));z+=p.ext_l;}
    g.push(A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,z),A.cyl(p.holder_r,d.hr,p.flare,0,0,z+p.holder_l),A.cyl(d.hr,d.hr,p.handle_l-p.flare,0,0,z+p.holder_l+p.flare));return g;}
  function hand(p,d) {const ri=d.hr+d.c,ro=d.hr+p.fd,g=[];
    for(let i=0;i<4;i++)g.push(A.extrude(A.arcSector(ro,ri,80*D,280*D),p.fd-2,i*p.fd));
    g.push(A.cube(p.palm_t,p.palm_w,4*p.fd,ri,-p.palm_w/2,0),A.extrude(A.arcSector(ro,ri,-90*D,90*D),p.fd,4*p.fd));return g;}
  function pieces(p,d) {const x0=-p.wall_x-p.wall_t,x1=p.bay_x1+p.wall_t;return [
    {part:1,tag:'host / sectioned floor, well, brick and far wall',at:[0,0,0],explode:[0,0,0],geos:[
      plate(x0,x1,p.floor,0,p.hole_r,p),ring(p.outer_r,p.well_r,p.well_h,p.floor,p),
      A.cube(p.wall_t,p.depth,p.wall_h,x0,0,p.floor),A.cube(p.wall_t,p.depth,p.cov_z-p.floor,p.bay_x1,0,p.floor)]},
    {part:2,tag:'screw / #8 head and thread',at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,40],[0,-p.ex,0]],geos:[
      A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
    {part:3,tag:'driver / PH2 bit, extension, holder and handle',at:[0,0,d.tz],stage:1,explode:[0,0,p.ex],geos:driver(p,d)},
    {part:4,tag:'bench / sectioned wood thread bore',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[plate(x0,x1,p.engage,-p.engage,p.shaft_r+d.c,p)]},
    {part:5,tag:'cover / bay lid and leg, first off',at:[d.cx,0,d.cz],stage:0,explode:[[p.ex,0,0],[0,0,p.cov_lift]],geos:[
      A.cube(x1-p.bay_x0,p.depth,p.cov_t,p.bay_x0,0,p.cov_z),A.cube(p.leg_t,p.depth,p.cov_z-p.floor,p.bay_x0,0,p.floor)]},
    {part:6,tag:'hand / fingers, palm and thumb gripping the handle — stand-in',at:[0,0,d.tz+d.handOff],stage:1,explode:[[0,0,p.ex+120],[p.ex,0,0]],geos:hand(p,d)}];}
  function elevation(svg,p,d) {
    const X=x=>110+x*2,Z=z=>400-z*2,r=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${w*2}" height="${h*2}" fill="var(${t})"/>`;
    const x0=-p.wall_x-p.wall_t,x1=p.bay_x1+p.wall_t,hz=d.tz+d.handOff,zh=d.tz+p.bit_l+p.ext_l+p.holder_l;
    svg.innerHTML=r(x0,0,-p.hole_r-x0,p.floor,'--p3')+r(p.hole_r,0,x1-p.hole_r,p.floor,'--p3')+r(-p.outer_r,p.floor,p.outer_r-p.well_r,p.well_h,'--p3')+r(p.well_r,p.floor,p.outer_r-p.well_r,p.well_h,'--p3')+
      r(x0,p.floor,p.wall_t,p.wall_h,'--p3')+r(p.bay_x1,p.floor,p.wall_t,p.cov_z-p.floor,'--p3')+
      r(x0,-p.engage,-p.shaft_r-d.c-x0,p.engage,'--p6')+r(p.shaft_r+d.c,-p.engage,x1-p.shaft_r-d.c,p.engage,'--p6')+
      r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      r(p.bay_x0+d.cx,p.cov_z+d.cz,x1-p.bay_x0,p.cov_t,'--p1')+r(p.bay_x0+d.cx,p.floor+d.cz,p.leg_t,p.cov_z-p.floor,'--p1')+
      r(-p.bit_r,d.tz,2*p.bit_r,p.bit_l+p.ext_l,'--p5')+r(-p.holder_r,d.tz+p.bit_l+p.ext_l,2*p.holder_r,p.holder_l,'--p5')+r(-d.hr,zh,2*d.hr,p.handle_l,'--p5')+
      r(-d.hr-p.fd,hz,p.fd,4*p.fd,'--p7')+r(d.hr+d.c,hz,p.palm_t,4*p.fd,'--p7')+r(0,hz+4*p.fd,d.hr+p.fd,p.fd,'--p7')+
      `<text x="8" y="18">T +Z ↑ head → well floor · Service ${p.s.toFixed(2)} · ${d.coverOn?'cover ON':'cover off'}</text><text x="8" y="436">Hand ${d.acc[0]<=0?'BLOCKED by the '+d.acc[1]:d.acc[0].toFixed(1)+' mm to the '+d.acc[1]} · bit ${d.bit.toFixed(1)} mm</text>`;
  }
  Atlas.run({title:'Hand envelope + service sequence',eyebrow:'design-library / fasteners / hand-envelope',
    blurb:'The bit reaches the screw with the cover on; the fist does not. Take the cover off, then bring the hand in — and see how much extension lifts it clear of the brick.',
    meta:[['Row','F4-16'],['Tool','PH2 bit + extension + Ø30 handle, hand stand-in'],['Torque / pull-out','unknown']],
    how:['Service starts loaded with the cover on the bay and the driver parked above. Stage 0 lifts the cover and parks it beyond the far wall; stage 1 lowers driver and fist onto the head; stage 2 backs the screw out. Explode is separate.',
      'The near half of the floor, well and bench is removed so the seated screw and its bore are visible under the bit; the brick, far wall and cover stand on the far half.',
      'Access is the gap between the fist (or the handle) and the nearest host feature, as boxes. With the cover on the palm sits below the cover top and is blocked; with it off the fingers pass the brick by 3 mm.',
      'Move the brick in to 30 mm and the fingers hit it: the driver stops 0.2 mm short and the screw stays put. Add extension and the fist rises; 31 mm puts it above the brick, 4 mm above the cover, at which point the cover could stay on.',
      'The hand is a stand-in — four Ø18 fingers, a 25 × 60 palm, a thumb over the top — until the real driver is taped. Handle continues past the 100 mm drawn.',
      'Colour by role: host --p3, screw --p4, driver --p5, bench --p6, cover --p1, hand --p7. Print the host on its flat foot; the well and the bay are open upward.'],
    public:{title:'Where the hand goes',eyebrow:'Moraine Works / fasteners / hand envelope',blurb:'A screw the bit can reach is not serviceable until the hand on the driver has room too.',
      meta:[['Standard','ISO 8764 PH2 · hand unmeasured'],['Strength','unmeasured']],how:['A sectioned well shows the seated screw between a tall wall and a covered bay.',
        'Service takes the cover off first, then lowers the driver with a fist around its handle, then withdraws the screw. Explode separates the components.',
        'The readout measures the hand, not the bit: with the cover on it is blocked; with it off, the fingers clear the wall by a few millimetres. Bring the wall closer and the driver stops short.',
        'A longer extension lifts the hand above everything, and the readout says how much is enough. The hand is a stand-in until the real driver is measured.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 loaded; 0–.3 cover off; .3–.7 driver and hand descend; .7–1 screw lifts.'},
      {key:'wall_x',label:'Brick distance from the axis',min:30,max:50,step:1,unit:' mm',affects:'all',note:'The fingers reach 33 mm; 30 blocks and the driver stops short.'},
      {key:'ext_l',label:'Extension length',min:0,max:60,step:1,unit:' mm',affects:'all',note:'Lifts the fist; 4 clears the cover, 31 clears the brick.'},
      {key:'cov_z',label:'Cover height',min:25,max:45,step:1,unit:' mm',affects:'all',note:'Below 30 the palm passes over the cover without removing it.'}],derive,
    readouts:(p,d)=>[['Driver access (hand)',d.acc[0]<=0?'BLOCKED by the '+d.acc[1]+(d.coverOn?' — first: cover off':' — driver stops short'):d.acc[0].toFixed(1)+' mm to the '+d.acc[1]+(d.coverOn?' (cover on)':''),d.acc[0]<3?'warn':'ok'],
      ['Hand with cover off',d.off[0]<=0?'BLOCKED by the '+d.off[1]:d.off[0].toFixed(1)+' mm to the '+d.off[1],d.off[0]<3?'warn':'ok'],
      ['Bit access',d.bit.toFixed(1)+' mm to the well rim','ok'],
      ['Extension to clear the brick',d.needExt<=0?'fist is above the brick':d.needExt.toFixed(0)+' mm more lifts the fist 3 mm above it','ok'],
      ['Cover',d.aboveCover>=0?'handle clears it by '+d.aboveCover.toFixed(1)+' mm — could stay':'must come off first (palm '+(-d.aboveCover).toFixed(1)+' mm below its top)','ok'],
      ['Sequence','1 cover off · 2 driver + hand in · 3 screw out','ok'],
      ['Floor / well / cover',d.floorWalls.toFixed(1)+' / '+d.wellWalls.toFixed(1)+' / '+d.covWalls.toFixed(1)+' walls on 0.4',Math.min(d.floorWalls,d.wellWalls,d.covWalls)<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[['screw','host'],['screw','bench'],['cover','host'],['hand','driver']],moves:['driver','hand','screw','cover'],stays:['host','bench']},
    parts:[{n:1,name:'Sectioned floor, well, brick and far wall',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},{n:3,name:'PH2 driver with extension',tok:'--p5'},
      {n:4,name:'Bench receiver',tok:'--p6'},{n:5,name:'Bay cover, prerequisite',tok:'--p1'},{n:6,name:'Hand envelope, stand-in',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[30,0,62],span:220,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 460 446'});
})();
