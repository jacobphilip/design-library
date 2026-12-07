// F4-04 — Right-angle / offset-bit access; ¼-inch bit ratchet (Wera 8001 A as a nominal envelope, unmeasured) through a side port.
// Choice: #8 screw under a 6 mm roof, port open on +X; the F4-01 PH2 driver stands on the roof to show the +Z axis BLOCKED.
// Row carries no joint load; coupon tension +Z bears head → floor → wood thread. Smooth thread, no threads drawn.
// Tool: ratchet slides +X→axis 2 mm over the head, drops onto it, swings reset_deg toward +Y, then drives back as the screw lifts.
// First: the side cover over the port slides off along its face (+Y, away from the section) in stage 0 — it was what blocked +X.
// Nozzle .4; floor 4 mm = 10 walls; roof 6 mm = 15 walls. Port rule from the INDEX: port_h ≥ ratchet stack + head lift + 2.
// Default access 5.0 mm: port 48 against 3 head + 16 bit + 12 ratchet head + 12 lift; reset 30° leaves 6.9 mm to the side wall.
// port_h 30 blocks the slide-in; head_t 24 seats but the screw stops 4.8 mm up under the roof; reset 60° stops at the wall. All warn.
// Buys the blocked +Z axis; spends torque and feel — the bit unseats under side load at a torque nobody here has measured.
// Draft Y on the port, undercut Y (the head is buried), side action Y. Handle drawn to 50 mm, continues.
// Sectioned to +Y: floor, back wall, roof and the +Y side wall on +Y only; the side wall is what the reset arc must clear.
// Service 0–.3 cover off, .3–.55 slides in, .55–.62 seats, .62–.7 resets, .7–1 drives back and lifts the screw 12 mm clear.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,hole_r:2.25,shaft_r:2.05,head_r:4,head_h:3,engage:10,seat_r:8,rec_r:12,
    port_h:48,roof_t:6,wall_t:6,host_x:30,back_x:16,wall_y:30,
    head_t:12,head_d:24,bit_out:16,bit_r:3.5,tip_r:1,tip_l:6,hand_l:50,hand_w:10,hand_t:8,
    reset_deg:30,gap:2,travel:12,park:60,cover_t:3,
    tip_r0:1,bit_r0:3.175,bit_l0:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,ex:60,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  // +Y edge of the handle at the port mouth (or at its end if that comes first) for a swing of th radians.
  function armY(p,th) {const w=p.hand_w/2,xEnd=p.hand_l*Math.cos(th)-w*Math.sin(th);
    return xEnd<p.host_x?p.hand_l*Math.sin(th)+w*Math.cos(th):p.host_x*Math.tan(th)+w/Math.cos(th);}
  function derive(p) {
    const c=Math.max(.05,p.clr),top=p.floor+p.head_h,stack=p.bit_out+p.head_t,roof=p.floor+p.port_h,depth=p.wall_y+p.wall_t;
    const seat=roof-(top+p.gap+stack),liftMax=Math.max(0,roof-top-stack-c),liftOK=liftMax>=p.travel,extract=roof-(top+stack+p.travel);
    const access=seat<=0?seat:Math.min(seat,extract),run=p.bit_l0+p.holder_l+p.handle_l+p.travel;
    let thStop=0;for(let a=0;a<=90;a+=.5){if(p.wall_y-armY(p,a*Math.PI/180)<c)break;thStop=a;}
    const arcBlocked=p.reset_deg>thStop,swing=Math.min(p.reset_deg,thStop),arc=p.wall_y-armY(p,p.reset_deg*Math.PI/180);
    const zIn=top+p.gap,tx=seat<=0?p.park:p.park*(1-win(p.s,.3,.55)),dz=seat>0?p.gap*win(p.s,.55,.62):0;
    const th=seat>0?swing*(win(p.s,.62,.7)-win(p.s,.7,1))*Math.PI/180:0,lift=seat>0?Math.min(p.travel,liftMax)*win(p.s,.7,1):0;
    return {c,top,stack,roof,depth,seat,liftMax,liftOK,extract,access,run,thStop,arcBlocked,swing,arc,tx,tz:zIn-dz+lift,th,lift,
      coverY:(depth+6)*win(p.s,0,.3),floorWalls:p.floor/p.nozzle,roofWalls:p.roof_t/p.nozzle,headGap:lift,threadGap:c};
  }
  function ratchet(p,d) {return [A.cyl(p.tip_r,p.bit_r,p.tip_l,0,0,0),A.cyl(p.bit_r,p.bit_r,p.bit_out-p.tip_l,0,0,p.tip_l,6),
    A.cyl(p.head_d/2,p.head_d/2,p.head_t,0,0,p.bit_out),A.cube(p.hand_l,p.hand_w,p.hand_t,p.head_d/2-2,-p.hand_w/2,p.bit_out+(p.head_t-p.hand_t)/2)].map(g=>g.rotateZ(d.th));}
  function pieces(p,d) {return [
    {part:1,tag:'host / sectioned floor, back wall, roof and side wall',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.seat_r,p.hole_r,p.floor,0,p),A.cube(p.back_x+p.wall_t-p.seat_r,d.depth,p.floor,-p.back_x-p.wall_t,0,0),
      A.cube(p.host_x-p.seat_r,d.depth,p.floor,p.seat_r,0,0),A.cube(2*p.seat_r,d.depth-p.seat_r,p.floor,-p.seat_r,p.seat_r,0),
      A.cube(p.wall_t,d.depth,p.port_h+p.roof_t,-p.back_x-p.wall_t,0,p.floor),
      A.cube(p.host_x+p.back_x,p.wall_t,p.port_h+p.roof_t,-p.back_x,p.wall_y,p.floor),
      A.cube(p.host_x+p.back_x,p.wall_y,p.roof_t,-p.back_x,0,d.roof)]},
    {part:2,tag:'screw / head and thread',at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,30],[0,-p.ex,0]],geos:[
      A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
    {part:3,tag:'ratchet / ¼-inch bit ratchet, PH2 bit, head and handle',at:[d.tx,0,d.tz],stage:0,explode:[40,0,0],geos:ratchet(p,d)},
    {part:4,tag:'receiver / sectioned wood thread bore',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(p.rec_r,p.shaft_r+d.c,p.engage,-p.engage,p)]},
    {part:5,tag:'cover / side cover over the port, slides off first',at:[0,d.coverY,0],stage:0,explode:[0,p.ex,0],geos:[A.cube(p.cover_t,d.depth,p.floor+p.port_h+p.roof_t,p.host_x,0,0)]},
    {part:6,tag:'driver / F4-01 PH2 driver standing on the roof — the +Z axis it cannot use',at:[0,0,d.roof+p.roof_t],stage:0,explode:[0,0,40],geos:[
      A.cyl(p.tip_r0,p.bit_r0,p.bit_l0,0,0,0),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l0),A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,p.bit_l0+p.holder_l)]}];}
  function elevation(svg,p,d) {
    const X=x=>56+x*2.2,Z=z=>253-z*2.2,r=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${w*2.2}" height="${h*2.2}" fill="var(${t})"/>`;
    const hx=p.hand_l*Math.cos(d.th),hz=d.tz+p.bit_out+(p.head_t-p.hand_t)/2;
    svg.innerHTML=r(-p.back_x-p.wall_t,0,p.back_x+p.wall_t-p.hole_r,p.floor,'--p3')+r(p.hole_r,0,p.host_x-p.hole_r,p.floor,'--p3')+
      r(-p.back_x-p.wall_t,p.floor,p.wall_t,p.port_h+p.roof_t,'--p3')+r(-p.back_x,d.roof,p.host_x+p.back_x,p.roof_t,'--p3')+
      r(-p.rec_r,-p.engage,p.rec_r-p.shaft_r-d.c,p.engage,'--p6')+r(p.shaft_r+d.c,-p.engage,p.rec_r-p.shaft_r-d.c,p.engage,'--p6')+
      r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      (d.coverY<d.depth?r(p.host_x,0,p.cover_t,p.floor+p.port_h+p.roof_t,'--p1'):'')+
      r(d.tx-p.bit_r,d.tz,2*p.bit_r,p.bit_out,'--p5')+r(d.tx-p.head_d/2,d.tz+p.bit_out,p.head_d,p.head_t,'--p5')+r(d.tx+p.head_d/2-2,hz,hx,p.hand_t,'--p5')+
      r(-p.bit_r0,d.roof+p.roof_t,2*p.bit_r0,p.bit_l0,'--p7')+r(-p.holder_r,d.roof+p.roof_t+p.bit_l0,2*p.holder_r,p.holder_l,'--p7')+r(-p.handle_r,d.roof+p.roof_t+p.bit_l0+p.holder_l,2*p.handle_r,p.handle_l,'--p7')+
      `<text x="8" y="18">T +Z ↑ head → floor · +Z driver BLOCKED by roof · Service ${p.s.toFixed(2)}</text>`+
      `<text x="8" y="290">+X ratchet ${d.access<=0?'BLOCKED':d.access.toFixed(1)+' mm'} in a ${p.port_h} mm port · reset ${d.swing.toFixed(0)}° → ${d.arcBlocked?'BLOCKED':d.arc.toFixed(1)+' mm to side wall'}</text>`;
  }
  Atlas.run({title:'Side-port ratchet',eyebrow:'design-library / fasteners / side-port-ratchet',
    blurb:'The roof blocks the screw axis; a bit ratchet comes in through the side port, seats, swings its reset arc and backs the screw out — if the port is tall enough for the withdrawal too.',
    meta:[['Row','F4-04'],['Tool','¼-inch bit ratchet, 8001 A envelope'],['Torque / pull-out','unknown']],
    how:['Service starts with the cover on and the ratchet parked. Stage 0 slides the cover off; stage 1 brings the ratchet in over the head, seats the bit and swings the reset arc; stage 2 drives back while the screw lifts. Explode is separate.',
      'The near half of the host is removed so the buried head, the port and the ratchet stack under the roof are visible. The F4-01 driver on the roof is the axis that cannot be used.',
      'Driver access is the roof margin over the whole stack plus the head withdrawal. A port that admits the ratchet but not the rising screw seats and then sticks — the readout says which.',
      'The reset arc is checked against the +Y side wall at the port mouth; a wider arc than the port allows stops at the wall and warns. What the ratchet spends is torque and feel; the bit unseats under side load at a torque nobody has measured.',
      'Print the host floor down; the port is a bridged opening. Colour by role: host --p3, screw --p4, ratchet --p5, wood --p6, cover --p1, on-axis driver --p7.'],
    public:{title:'Side-port ratchet access',eyebrow:'Moraine Works / fasteners / side-port ratchet',blurb:'When the screw axis is blocked, a right-angle tool needs a port tall enough for the tool and for the screw on its way out.',
      meta:[['Standard','¼-inch hex bit, ISO 1173'],['Strength','unmeasured']],how:['A sectioned port shows the buried screw, the roof over it and the driver that cannot get down to it.',
        'Service removes the cover, slides the ratchet in, seats it, swings the reset arc and withdraws the screw. Explode separates the components.',
        'A low port blocks the ratchet; a thick ratchet head seats but leaves no room for the screw to rise; a wide reset arc hits the side wall. Every blocked motion halts before contact.',
        'The cost of the right-angle route is torque and feel, and it never replaces a missing extraction path.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 loaded; 0–.3 cover off; .3–.7 ratchet seats and resets; .7–1 screw lifts.'},
      {key:'port_h',label:'Port height under the roof',min:30,max:60,step:1,unit:' mm',affects:'all',note:'Must clear the bit, the ratchet head and the screw lift.'},
      {key:'head_t',label:'Ratchet head thickness',min:8,max:24,step:1,unit:' mm',affects:'all',note:'24 seats in the default port but the screw cannot come out.'},
      {key:'reset_deg',label:'Reset arc',min:0,max:60,step:1,unit:'°',affects:'all',note:'Swing toward the side wall; over ~37° it hits at the port mouth.'}],derive,
    readouts:(p,d)=>[['Driver access (+X ratchet)',d.seat<=0?'BLOCKED — port too low for the '+d.stack+' mm stack':d.liftOK?d.access.toFixed(1)+' mm to the roof, including the head lift':'BLOCKED — seats, but the screw stops '+d.liftMax.toFixed(1)+' mm up under the roof',d.access<3?'warn':'ok'],
      ['On-axis driver (+Z)','BLOCKED by the roof — needs '+d.run+' mm of run, has '+(p.port_h-p.head_h)+' mm under it','ok'],
      ['Reset arc',d.arcBlocked?'BLOCKED by the side wall at '+d.thStop.toFixed(0)+'°, wanted '+p.reset_deg+'°':p.reset_deg+'° leaves '+d.arc.toFixed(1)+' mm to the side wall',d.arcBlocked||d.arc<3?'warn':'ok'],
      ['Floor / roof',d.floorWalls.toFixed(1)+' / '+d.roofWalls.toFixed(1)+' walls on 0.4',Math.min(d.floorWalls,d.roofWalls)<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['ratchet','screw','cover'],stays:['host','receiver','driver']},
    parts:[{n:1,name:'Sectioned host with roof and side port',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},{n:3,name:'¼-inch bit ratchet envelope',tok:'--p5'},
      {n:4,name:'Wood receiver',tok:'--p6'},{n:5,name:'Side cover, comes off first',tok:'--p1'},{n:6,name:'On-axis PH2 driver, blocked',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[30,0,40],span:170,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 305'});
})();
