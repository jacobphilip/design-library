// F4-23 — Screw retrieval port: a Southco-style captive M4 (DIN 912 head Ø7 × 4, hex 3 AF; neck Ø3 × 11 under the
// head; thread Ø4 × 6 at the tip) through a printed cover into a chassis boss. The cover's shoulder bore is neck-sized,
// so the thread — driven through it once at assembly — cannot come back up: a backed-out screw HANGS in the cover.
// Tension +Z through the head into the cover plate; the thread bears on the boss bore. Torque and pull-out unknown.
// Tool: 3 mm hex bit (drawn round) in a ¼-inch holder, from +Z down the port; axial, no swing; no prerequisite.
// Service: .3–.6 the bit comes down the port into the socket; .6–1 the screw backs out with it — lift is capped by the
// shoulder (the neck's free length, 8 mm) once the 6 mm thread is clear (unscrewing drawn as a lift; no threads).
// The port is a Ø13 ring 8 tall around the Ø7 head on the 3 mm plate: room for the bit, and a 3 mm ring for tweezers.
// Nozzle 0.6: shoulder (plate) 3 mm = 5 walls (7.5 on 0.4); port wall 3 mm = 5 walls; chassis floor 4 mm.
// Access at defaults 3.33 mm (bit to the port wall); Port radius 4 leaves 0.83 mm, warned, never blocked (min > bit).
// Fails by "trapped loose screw": Shoulder bore ≥ 4.4 passes the thread and nothing holds a backed-out screw — it is loose
// in the assembly; Neck under 6 catches the shoulder with thread still engaged and the cover cannot lift. Both warned.
// Draft C: port and bore draft, the plate is flat; the shoulder bore is a through hole; undercut N; side action N.
// Head/seat gap 0; thread/bore 0.20 radial; neck/shoulder 0.20 radial; bit/socket 0.20 radial. Cavity 18 under the cover.
// Cover, boss and chassis floor sectioned to +Y; screw and driver whole. Handle continues beyond the 30 mm drawn.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.6,lig:3,well_d:8,port_r:6.5,wall:3,head_r:3.5,head_h:4,sock_d:2,neck_r:1.5,neck:8,th_r:2,th_l:6,
    bore_d:3.4,boss_r:6,cav:18,ch_t:4,X0:-22,X1:22,D:20,tip_l:4,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,
    park:30,ex:100,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const X=(pts,h,z)=>A.extrude(A.poly(pts),h,z);
  const halfRing=(ro,ri,h,z,p)=>X([...arc(ro,0,Math.PI,p.seg),...arc(ri,Math.PI,0,p.seg)],h,z);
  const slab=(r,h,z,p)=>X([...arc(r,0,Math.PI,p.seg),[p.X0,0],[p.X0,p.D],[p.X1,p.D],[p.X1,0]],h,z);   // +Y half plate with a half-bore
  function derive(p) {
    const c=Math.max(.05,p.clr),bore=p.bore_d/2,sock_r=1.73+c,tip_r=sock_r-c,headTop=p.lig+p.head_h,portTop=p.lig+p.well_d;
    const captive=bore<p.th_r+c,extract=p.th_l+2,liftMax=captive?Math.min(extract,p.neck-.05):extract,lift=liftMax*win(p.s,.6,1);
    const seat=headTop-p.sock_d,tool=p.park*(1-win(p.s,.3,.6))+lift,engaged=Math.max(0,p.th_l-lift);
    const access=p.port_r-p.bit_r,ring=p.port_r-p.head_r,jam=captive&&p.neck<p.th_l;
    return {c,bore,sock_r,tip_r,headTop,portTop,captive,liftMax,lift,seat,tool,engaged,access,ring,jam,
      proud:headTop+liftMax-portTop,shoulderWalls:p.lig/p.nozzle,portWalls:p.wall/p.nozzle};
  }
  function pieces(p,d) {const cap=A.disc(p.head_r);cap.holes.push(A.circ(d.sock_r));return [
    {part:1,tag:'host / cover plate (the shoulder) and port ring',at:[0,0,0],explode:[0,0,0],geos:[
      slab(d.bore,p.lig,0,p),halfRing(p.port_r+p.wall,p.port_r,p.well_d,p.lig,p)]},
    {part:2,tag:'screw / M4 captive: head, neck and thread',at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      A.cyl(p.head_r,p.head_r,p.head_h-p.sock_d,0,0,p.lig),A.extrude(cap,p.sock_d,d.headTop-p.sock_d),
      A.cyl(p.neck_r,p.neck_r,p.lig+p.neck,0,0,-p.neck),A.cyl(p.th_r,p.th_r,p.th_l,0,0,-p.neck-p.th_l)]},
    {part:3,tag:'driver / 3 mm hex bit, quarter-inch holder and handle',at:[0,0,d.tool],stage:1,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(d.tip_r,d.tip_r,p.tip_l,0,0,d.seat),A.cyl(p.bit_r,p.bit_r,p.bit_l,0,0,d.seat+p.tip_l),
      A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.seat+p.tip_l+p.bit_l),A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.seat+p.tip_l+p.bit_l+p.holder_l)]},
    {part:4,tag:'receiver / chassis floor and boss',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[
      slab(p.th_r+d.c,p.ch_t,-p.cav-p.ch_t,p),halfRing(p.boss_r,p.th_r+d.c,p.cav,-p.cav,p)]}];}
  function elevation(svg,p,d) {   // XZ section through the axis
    const r=(x,z,w,h,t)=>`<rect x="${170+3*x}" y="${(240-3*(z+h)).toFixed(1)}" width="${3*w}" height="${(3*h).toFixed(1)}" fill="var(${t})"/>`,z0=d.seat+d.tool;
    svg.innerHTML=r(p.X0,0,-d.bore-p.X0,p.lig,'--p3')+r(d.bore,0,p.X1-d.bore,p.lig,'--p3')+r(-p.port_r-p.wall,p.lig,p.wall,p.well_d,'--p3')+r(p.port_r,p.lig,p.wall,p.well_d,'--p3')+
      r(p.X0,-p.cav-p.ch_t,p.X1-p.X0,p.ch_t,'--p6')+r(-p.boss_r,-p.cav,p.boss_r-p.th_r-d.c,p.cav,'--p6')+r(p.th_r+d.c,-p.cav,p.boss_r-p.th_r-d.c,p.cav,'--p6')+
      r(-p.head_r,p.lig+d.lift,2*p.head_r,p.head_h,'--p4')+r(-p.neck_r,-p.neck+d.lift,2*p.neck_r,p.lig+p.neck,'--p4')+r(-p.th_r,-p.neck-p.th_l+d.lift,2*p.th_r,p.th_l,'--p4')+
      r(-d.tip_r,z0,2*d.tip_r,p.tip_l,'--p5')+r(-p.bit_r,z0+p.tip_l,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,z0+p.tip_l+p.bit_l,2*p.holder_r,p.holder_l+6,'--p5')+
      `<text x="8" y="18">+Z ↑ head → plate · thread → boss · cavity below the cover</text><text x="8" y="262">1: bit ↓ · 2: screw ↑ ${d.lift.toFixed(1)} mm · engaged ${d.engaged.toFixed(1)} mm</text>`;
  }
  Atlas.run({title:'Screw retrieval port',eyebrow:'design-library / fasteners / screw-retrieval-port',
    blurb:'A cover screw that stays in the cover when it is backed out: a neck-sized shoulder the thread cannot pass, inside a port the bit and tweezers can reach.',
    meta:[['Row','F4-23'],['Screw','M4 captive, neck Ø3, thread Ø4 × 6'],['Port','Ø13 × 8 around a Ø7 head'],['Torque','unknown']],
    how:['The screw has a reduced neck under its head. Its thread was driven through the cover plate once at assembly; the plate bore is neck-sized, so the thread cannot come back up through it.',
      'Service brings the hex bit down the port into the socket, then backs the screw out. The thread leaves the boss after 6 mm and the shoulder catches the thread top 2 mm later — the screw hangs in the cover with its head proud of the port.',
      'Retrievable says whether that happens: a Shoulder bore of 4.4 or more passes the thread and nothing holds the screw; a Neck under 6 catches it with thread still engaged, so the cover cannot come off.',
      'Driver access is the bit to the port wall; Port is the ring around the head that tweezers need. Thread engaged counts down as the slider runs.',
      'Cover --p3 red PETG; screw --p4 white PETG; driver --p5 green PETG; chassis --p6 clear PETG. Cover and chassis sectioned; no threads.'],
    public:{title:'Captive cover screw',eyebrow:'Moraine Works / fasteners / screw retrieval port',blurb:'A screw that stays with the cover instead of falling into the machine.',
      meta:[['Port','Ø13 × 8 mm'],['Strength','unmeasured']],how:['A screw with a thin neck under the head goes through a hole sized for the neck, not the thread. Once the thread is through, it cannot come back.',
        'Back the screw out and it rises until the thread meets the plate, then hangs there — in the cover, where it can be picked up, not loose in the assembly.',
        'The port around the head has to pass the driver bit and leave room for tweezers. Readouts show both.',
        'Open the shoulder bore past the thread, or shorten the neck below the thread length, to see each way it fails.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'.3–.6 bit in; .6–1 screw backs out until the shoulder catches it.'},
      {key:'bore_d',label:'Shoulder bore',min:3.4,max:5.2,step:.2,unit:' mm',affects:'all',note:'Neck Ø3 needs 3.4. At 4.4 the Ø4 thread passes and the screw is no longer captive.'},
      {key:'neck',label:'Neck free length',min:2,max:12,step:1,unit:' mm',affects:'all',note:'Thread top to the shoulder at rest. Under the 6 mm thread the shoulder catches a screw still engaged.'},
      {key:'port_r',label:'Port radius',min:4,max:9,step:.5,unit:' mm',affects:'all',note:'Head is Ø7, bit is Ø6.35. Under 4.7 the bit is inside 1.5 mm; under 5 tweezers cannot get in.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by the port wall':d.access.toFixed(2)+' mm bit to the port wall',d.access<3?'warn':'ok'],
      ['Retrievable',!d.captive?'NO — Ø'+p.bore_d.toFixed(1)+' passes the Ø4 thread; nothing holds a backed-out screw':d.jam?'JAMS — shoulder catches with '+(p.th_l-p.neck).toFixed(1)+' mm of thread still engaged':
        'yes — hangs in the cover, head '+d.proud.toFixed(1)+' mm above the port',(!d.captive||d.jam)?'warn':'ok'],
      ['Port',d.ring.toFixed(2)+' mm around the head'+(d.ring<1.5?' — tweezers need 1.5':''),d.ring<1.5?'warn':'ok'],
      ['Shoulder',d.shoulderWalls.toFixed(1)+' walls on 0.6',d.shoulderWalls<2?'warn':'ok'],['Port wall',d.portWalls.toFixed(1)+' walls on 0.6',d.portWalls<2?'warn':'ok'],
      ['Thread engaged',d.engaged.toFixed(1)+' mm of '+p.th_l,'ok'],['Head → seat gap',d.lift.toFixed(2)+' mm','ok'],['Thread → bore',d.c.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Cover plate and port ring',tok:'--p3'},{n:2,name:'M4 captive screw',tok:'--p4'},{n:3,name:'3 mm hex bit and holder',tok:'--p5'},
      {n:4,name:'Chassis floor and boss',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,8,8],span:90,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 280'});
})();
