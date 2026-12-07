// F4-21 — Ratchet pocket: an M6 nut (10 AF × 5) in a printed pocket, serviced by a ¼-inch drive 10 mm socket
// (OD 15 × 22) on a ¼-inch ratchet (head Ø22 × 8, handle 10 × 6, drawn to 40 mm from the axis and continuing).
// Torque about Z: the nut bears on the pocket floor and threads the M6 stud rising from the plate below.
// Tool: socket from +Z down the pocket axis, then the ratchet sweeps its RESET arc (default 10° = 36 teeth); no prerequisite.
// Service: .3–.6 socket seats over the nut; .6–.8 the handle swings the reset arc toward the neighbouring wall;
// .8–1 nut and socket lift off the stud 20 mm (unscrewing drawn as a lift; no threads).
// Nozzle 0.6: pocket rim 3 mm = 5 walls (7.5 on 0.4); floor 4 mm = 6.7 walls. The pocket is Ø22 around a Ø15 socket.
// Access at defaults 3.50 mm (socket to pocket wall); the reset arc ends 3.58 mm from the wall.
// Pocket radius 7 BLOCKS the socket; wall at 34 BLOCKS the handle at rest; reset 15° leaves 2.7 mm — all warned.
// Fails by "no reset arc": a wall closer than the handle's swing means the pawl never takes a new tooth.
// Draft C: the round pocket drafts, the neighbouring wall is the part's own geometry; undercut N; side action N.
// Nut/floor gap 0; thread/stud 0.20 radial; socket bore drawn round at the nut's corners + 0.20; torque unknown.
// Host, nut and socket sectioned to +Y; stud, ratchet head and handle whole. Host fill is a plate plus a rim — legitimate.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.6,pocket_r:11,wall:3,reset:10,wall_x:42,phi0:35,plate_t:4,depth:8,X0:-26,X1:50,D:30,
    stud_r:3,hole_c:.25,nut_af:10,nut_t:5,stud_up:4,sock_ro:7.5,sock_l:22,sock_lift:.5,head_r:11,head_h:8,hand_in:9,hand_L:40,
    hand_w:10,hand_t:6,fence_t:4,fence_h:44,lower_t:4,park:30,travel:20,ex:100,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),R=Math.PI/180;
  const arc=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const X=(pts,h,z)=>A.extrude(A.poly(pts),h,z);
  function ring(ro,ri,h,z,p){return X([...arc(ro,0,Math.PI,p.seg),...arc(ri,Math.PI,0,p.seg)],h,z);}
  function handlePts(p,phi){const a=phi*R,c=Math.cos(a),s=Math.sin(a);
    return [[p.hand_in,-p.hand_w/2],[p.hand_L,-p.hand_w/2],[p.hand_L,p.hand_w/2],[p.hand_in,p.hand_w/2]].map(([u,v])=>[u*c-v*s,u*s+v*c]);}
  function derive(p) {
    const c=Math.max(.05,p.clr),floor=p.plate_t,rim=floor+p.depth,nut_ac=p.nut_af/Math.sqrt(3),bore=nut_ac+c;
    const lift=p.travel*win(p.s,.8,1),tool=p.park*(1-win(p.s,.3,.6))+lift,phi=p.phi0-p.reset*win(p.s,.6,.8);
    const fence=ph=>p.wall_x-Math.max(...handlePts(p,ph).map(q=>q[0]));
    const pocketClr=p.pocket_r-p.sock_ro,restClr=fence(p.phi0),arcClr=fence(p.phi0-p.reset);
    const blocked=pocketClr<=0?'the pocket wall':restClr<=0?'the neighbouring wall':null;
    return {c,floor,rim,nut_ac,bore,lift,tool,phi,pocketClr,restClr,arcClr,blocked,access:Math.min(pocketClr,restClr),
      sockZ:floor+p.sock_lift,rimWalls:p.wall/p.nozzle,floorWalls:p.plate_t/p.nozzle,studTop:floor+p.nut_t+p.stud_up};
  }
  function pieces(p,d) {const hz=d.sockZ+p.sock_l,r=p.nut_af/Math.sqrt(3);return [
    {part:1,tag:'host / floor, pocket rim and the neighbouring wall',at:[0,0,0],explode:[0,0,0],geos:[
      X([...arc(p.stud_r+p.hole_c,0,Math.PI,p.seg),[p.X0,0],[p.X0,p.D],[p.X1,p.D],[p.X1,0]],p.plate_t,0),
      ring(p.pocket_r+p.wall,p.pocket_r,p.depth,d.floor,p),A.cube(p.fence_t,p.D,p.fence_h-p.plate_t,p.wall_x,0,p.plate_t)]},
    {part:2,tag:'nut / M6 hex nut on the pocket floor',at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      X([[r,0],[r/2,r*Math.sqrt(3)/2],[-r/2,r*Math.sqrt(3)/2],[-r,0],...arc(p.stud_r+d.c,Math.PI,0,p.seg)],p.nut_t,d.floor)]},
    {part:3,tag:'ratchet / quarter-inch drive socket, head and handle',at:[0,0,d.tool],stage:1,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      ring(p.sock_ro,d.bore,p.sock_l,d.sockZ,p),A.cyl(p.head_r,p.head_r,p.head_h,0,0,hz),X(handlePts(p,d.phi),p.hand_t,hz+(p.head_h-p.hand_t)/2)]},
    {part:4,tag:'receiver / lower plate and M6 stud',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[
      A.cube(p.X1-p.X0,p.D,p.lower_t,p.X0,0,-p.lower_t),A.cyl(p.stud_r,p.stud_r,d.studTop,0,0,0)]}];}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${70+2*x}" y="${215-2*(z+h)}" width="${2*w}" height="${2*h}" fill="var(${t})"/>`;
    const hx=handlePts(p,d.phi).map(q=>q[0]),hz=d.sockZ+p.sock_l+d.tool;
    svg.innerHTML=r(p.X0,0,p.X1-p.X0,p.plate_t,'--p3')+r(-p.pocket_r-p.wall,d.floor,p.wall,p.depth,'--p3')+r(p.pocket_r,d.floor,p.wall,p.depth,'--p3')+
      r(p.wall_x,p.plate_t,p.fence_t,p.fence_h-p.plate_t,'--p3')+r(p.X0,-p.lower_t,p.X1-p.X0,p.lower_t,'--p6')+r(-p.stud_r,0,2*p.stud_r,d.studTop,'--p6')+
      r(-d.nut_ac,d.floor+d.lift,2*d.nut_ac,p.nut_t,'--p4')+r(-p.sock_ro,d.sockZ+d.tool,2*p.sock_ro,p.sock_l,'--p5')+r(-p.head_r,hz,2*p.head_r,p.head_h,'--p5')+
      r(Math.min(...hx),hz+1,Math.max(...hx)-Math.min(...hx),p.hand_t,'--p5')+
      `<text x="8" y="18">torque about Z · nut → pocket floor · stud below</text><text x="8" y="250">1: socket ↓ · swing ${(p.phi0-d.phi).toFixed(1)}° · 2: nut ↑</text>`;
  }
  Atlas.run({title:'Ratchet pocket',eyebrow:'design-library / fasteners / ratchet-pocket',
    blurb:'A nut pocket must clear the socket body and leave the ratchet handle its reset arc, or the pawl never takes a new tooth.',
    meta:[['Row','F4-21'],['Pocket','Ø22 × 8 around a Ø15 socket'],['Reset arc','10° (36 teeth) by default'],['Torque','unknown']],
    how:['The M6 nut sits on the pocket floor over a stud from the plate below. Service lowers the ¼-inch drive socket down the pocket axis over the nut.',
      'Then the ratchet handle swings its reset arc toward the neighbouring wall — the free back-swing that lets the pawl drop into the next tooth. Reset arc reads the clearance at the end of that swing.',
      'Finally the nut lifts off with the socket; unscrewing is drawn as a 20 mm lift. Driver access is the smaller of socket-to-pocket-wall and handle-to-wall at rest.',
      'Drag Pocket radius to 7 and the socket cannot enter; drag Wall to 34 and the handle hits before it seats; raise Reset arc and the swing runs out of room first. Each is warned.',
      'Host --p3 red PETG; nut --p4 white PETG; ratchet and socket --p5 green PETG; plate and stud --p6 clear PETG. Host, nut and socket sectioned; no threads.'],
    public:{title:'Nut pocket for a ratchet',eyebrow:'Moraine Works / fasteners / ratchet pocket',blurb:'Room for the socket, and room for the swing.',
      meta:[['Pocket','Ø22 × 8 mm'],['Strength','unmeasured']],how:['The pocket around a nut has to clear the socket body, not just the nut.',
        'A ratchet needs its reset arc — the back-swing that lets it take a new tooth. A wall inside that arc stops the tool working.',
        'Service brings the socket down, swings the handle its reset arc, and lifts the nut away. Readouts show the margins to the pocket wall and the neighbouring wall.',
        'Try a smaller pocket, a closer wall or a coarser ratchet to see each one fail.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'.3–.6 socket in; .6–.8 handle swings; .8–1 nut off.'},
      {key:'pocket_r',label:'Pocket radius',min:7,max:14,step:.5,unit:' mm',affects:'all',note:'Socket OD is 15; under 7.5 it cannot enter.'},
      {key:'reset',label:'Reset arc',min:5,max:25,step:2.5,unit:'°',affects:'all',note:'360° over the tooth count: 72 teeth 5°, 36 teeth 10°, 24 teeth 15°.'},
      {key:'wall_x',label:'Wall',min:34,max:50,step:1,unit:' mm',affects:'all',note:'Neighbouring wall distance from the nut axis.'}],derive,
    readouts:(p,d)=>[['Driver access',d.blocked?'BLOCKED by '+d.blocked:d.access.toFixed(2)+' mm',d.access<3?'warn':'ok'],
      ['Reset arc',d.arcClr<=0?'BLOCKED — handle hits the wall before '+p.reset+'°':d.arcClr.toFixed(2)+' mm to the wall at '+p.reset+'°',d.arcClr<3?'warn':'ok'],
      ['Rim',d.rimWalls.toFixed(1)+' walls on 0.6',d.rimWalls<2?'warn':'ok'],['Floor',d.floorWalls.toFixed(1)+' walls on 0.6',d.floorWalls<2?'warn':'ok'],
      ['Nut → floor gap',d.lift.toFixed(2)+' mm','ok'],['Thread → stud',d.c.toFixed(2)+' mm radial','ok'],['Socket → nut',d.c.toFixed(2)+' mm at the corners','ok']],
    works:{touch:[['nut','host'],['nut','receiver']],moves:['ratchet','nut'],stays:['host','receiver']},
    parts:[{n:1,name:'Pocket, floor and neighbouring wall',tok:'--p3'},{n:2,name:'M6 nut',tok:'--p4'},{n:3,name:'¼-inch ratchet and 10 mm socket',tok:'--p5'},
      {n:4,name:'Plate and M6 stud',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[12,10,22],span:120,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 270'});
})();
