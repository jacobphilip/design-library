// F4-22 — Wrench-flat recess: an ISO 4032 M6 hex nut (10 AF × 5) seated in a printed recess shaped so a 10 mm
// open-end wrench (DIN 3110 / ISO 3318: head Ø22 × 5, jaw 10.4, handle 8 wide drawn to 40 mm from the axis and
// continuing; head drawn straight, not 15° offset) slides in from +X, takes the flats and SWINGS.
// Torque about Z: the nut bears on the recess floor and threads the M6 stud rising from the plate below.
// Tool: wrench from +X down the entry channel; swing 30° by default (one flip of a 15° head); no prerequisite.
// Service: .3–.6 wrench slides in and takes the flats; .6–.8 the handle swings its sweep toward the swing wall;
// .8–1 nut and wrench lift off the stud 20 mm (unscrewing drawn as a lift; no threads).
// Recess = the wrench's swept envelope: a Ø29 circle around the head, an entry channel 29 wide open to the +X
// edge, and a swing sector cut to `swing` (45°) whose wall sits 7.5 mm off the swing ray (handle half-width 4 + 3.5).
// Nozzle 0.6: floor 4 mm = 6.7 walls (10 on 0.4); back wall 9.5 mm = 15.8 walls. Recess depth 8.
// Access at defaults 3.50 mm (head to the recess wall); the 30° sweep ends 7.42 mm from the swing wall.
// Fails by "no swing": a recess cut to less than the wrench's sweep stops the handle before it re-indexes — Recess swing
// 10° BLOCKS; Wrench sweep 60° BLOCKS; Jaw clearance under 0 is a wrench that will not go on; over 0.5 rounds the corners.
// Draft X: the swing sector and channel draft, the sharp inside corner where the channel meets the swing wall does not
// mould — it is the part's own geometry, sliders cannot fix it; undercut N; side action N. Torque unknown.
// Nut/floor gap 0; thread/stud 0.20 radial; jaw/flats 0.20 per face; jaw bottom 0.20 off the +X corner.
// Host sectioned to +Y (the −Y channel wall is cut away; the swing wall is whole); nut, wrench and stud whole.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.6,af:10,jaw_c:.2,sweep:30,swing:45,rec_r:14.5,wall_off:7.5,plate_t:4,depth:8,X0:-24,X1:44,
    Y1:36,lower_t:4,stud_up:4,hole_c:.25,w_lift:.5,park:60,hand_L:40,travel:20,ex:100,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),R=Math.PI/180;
  const arc=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const X=(pts,h,z)=>A.extrude(A.poly(pts),h,z);
  const rot=(pts,phi)=>{const c=Math.cos(phi*R),s=Math.sin(phi*R);return pts.map(([u,v])=>[u*c-v*s,u*s+v*c]);};
  function wrenchPts(p,d,phi){const a=Math.asin(d.jaw/2/d.Rh),b=Math.asin(d.hw/2/d.Rh);
    return rot([[-d.Rh*Math.cos(a),d.jaw/2],...arc(d.Rh,Math.PI-a,b,p.seg),[p.hand_L,d.hw/2],[p.hand_L,-d.hw/2],
      ...arc(d.Rh,-b,-(Math.PI-a),p.seg),[d.xb,-d.jaw/2],[d.xb,d.jaw/2]],phi);}
  // the +Y void boundary for x ≥ 0: the channel top y = rec_r until the swing wall (offset wall_off from the swing ray) rises above it
  function wallLine(p){const sg=p.swing*R,S=Math.sin(sg),C=Math.cos(sg),R0=p.rec_r,W=p.wall_off,pt=t=>[t*C-W*S,t*S+W*C];
    let arcEnd,ts;const pts=[];
    if(W/C<R0){pts.push([Math.min((R0*C-W)/S,p.X1),R0]);ts=(R0-W*C)/S;arcEnd=Math.PI/2;}
    else{ts=Math.sqrt(R0*R0-W*W);arcEnd=sg+Math.atan2(W,ts);}
    const te=Math.min((p.Y1-W*C)/S,(p.X1+W*S)/C);if(te>ts)pts.push(pt(te));
    const last=pts[pts.length-1],corner=(last[0]>=p.X1-1e-6&&last[1]<p.Y1-1e-6)?[[p.X1,p.Y1]]:[];
    const line=[[R0*Math.cos(arcEnd),R0*Math.sin(arcEnd)],...pts];   // the wall polyline; the footprint corner is not a wall
    return {arcEnd,pts,corner,dist:q=>{let best=1e9;for(let i=0;i+1<line.length;i++){const a=line[i],b=line[i+1],dx=b[0]-a[0],dy=b[1]-a[1],
        L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2));best=Math.min(best,Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy));}
      const ytop=Math.max(R0,(W+q[0]*S)/C);return q[1]>ytop&&q[0]>=0?-best:best;}};}
  const hexPts=p=>{const r=p.af/Math.sqrt(3);return [[r,0],[r/2,p.af/2],[-r/2,p.af/2],[-r,0],[-r/2,-p.af/2],[r/2,-p.af/2]];};
  function derive(p) {
    const c=Math.max(.05,p.clr),Rh=1.1*p.af,hw=.8*p.af,th=.5*p.af,nut_t=.5*p.af,stud_r=.3*p.af,ac=p.af*2/Math.sqrt(3),jaw=p.af+2*p.jaw_c,xb=ac/2+c;
    const floor=p.plate_t,slide=p.park*(1-win(p.s,.3,.6)),phi=p.sweep*win(p.s,.6,.8),lift=p.travel*win(p.s,.8,1),wl=wallLine(p);
    const edgeClr=ph=>{let m=1e9;for(let i=0;i<=40;i++){const r=Rh+(p.hand_L-Rh)*i/40,q=rot([[r,hw/2]],ph)[0];if(Math.hypot(q[0],q[1])>p.rec_r-.01)m=Math.min(m,wl.dist(q));}return m;};
    const headClr=p.rec_r-Rh,swingClr=edgeClr(p.sweep);let hitAt=null;for(let a=0;a<=p.sweep;a+=1)if(edgeClr(a)<=0){hitAt=a;break;}
    const blocked=headClr<=0?'the recess wall':swingClr<=0?'the swing wall':p.jaw_c<0?'the nut flats (jaw undersize)':null;
    return {c,Rh,hw,th,nut_t,stud_r,ac,jaw,xb,floor,slide,phi,lift,wl,headClr,swingClr,hitAt,blocked,access:Math.min(headClr,swingClr),
      wz:floor+p.w_lift,floorWalls:p.plate_t/p.nozzle,back:-p.X0-p.rec_r,studTop:floor+nut_t+p.stud_up};
  }
  function pieces(p,d) {const hex=A.poly(rot(hexPts(p),d.phi));hex.holes.push(A.circ(d.stud_r+d.c));   // the nut turns with the wrench
    return [
    {part:1,tag:'host / floor, recess and swing wall',at:[0,0,0],explode:[0,0,0],geos:[
      X([...arc(d.stud_r+p.hole_c,0,Math.PI,p.seg),[p.X0,0],[p.X0,p.Y1],[p.X1,p.Y1],[p.X1,0]],p.plate_t,0),
      X([[p.X0,0],[-p.rec_r,0],...arc(p.rec_r,Math.PI,d.wl.arcEnd,p.seg),...d.wl.pts,...d.wl.corner,[p.X0,p.Y1]],p.depth,d.floor)]},
    {part:2,tag:'nut / ISO 4032 M6 hex nut on the recess floor',at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[A.extrude(hex,d.nut_t,d.floor)]},
    {part:3,tag:'wrench / 10 mm open-end, head and handle',at:[d.slide,0,d.lift],stage:1,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[X(wrenchPts(p,d,d.phi),d.th,d.wz)]},
    {part:4,tag:'receiver / lower plate and M6 stud',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[
      A.cube(p.X1-p.X0,p.Y1,p.lower_t,p.X0,0,-p.lower_t),A.cyl(d.stud_r,d.stud_r,d.studTop,0,0,0)]}];}
  function elevation(svg,p,d) {   // plan view, +Y up: the sectioned rim, the nut and the wrench at its current swing
    const pg=(pts,t,dx=0)=>`<polygon points="${pts.map(([x,y])=>`${(60+2*(x+dx)).toFixed(1)},${(200-2*y).toFixed(1)}`).join(' ')}" fill="var(${t})"/>`;
    svg.innerHTML=pg([[p.X0,0],[-p.rec_r,0],...arc(p.rec_r,Math.PI,d.wl.arcEnd,p.seg),...d.wl.pts,...d.wl.corner,[p.X0,p.Y1]],'--p3')+
      pg(rot(hexPts(p),d.phi),'--p4')+pg(wrenchPts(p,d,d.phi),'--p5',d.slide)+
      `<text x="8" y="18">plan · torque about Z · nut → recess floor · stud below</text><text x="8" y="250">1: wrench ← · swing ${d.phi.toFixed(1)}° · 2: nut ↑ ${d.lift.toFixed(0)} mm</text>`;
  }
  Atlas.run({title:'Wrench-flat recess',eyebrow:'design-library / fasteners / wrench-flat-recess',
    blurb:'A nut recess for an open-end wrench must clear the head on the way in and leave the handle its sweep, or the wrench never re-indexes.',
    meta:[['Row','F4-22'],['Recess','Ø29 × 8, channel 29 wide, swing 45°'],['Wrench','10 mm open-end, sweep 30°'],['Torque','unknown']],
    how:['The M6 nut sits on the recess floor over a stud from the plate below. Service slides the open-end wrench in from +X along the entry channel until the jaw takes the flats.',
      'Then the handle swings its sweep toward the swing wall — 30° is one flip of a 15° head; a straight head needs 60°. Swing reads the clearance at the end of that sweep, or the angle at which the handle hits.',
      'Finally the nut lifts off with the wrench; unscrewing is drawn as a 20 mm lift. Driver access is the smaller of head-to-recess-wall on the way in and handle-to-swing-wall at full sweep.',
      'Drag Recess swing to 10° and the handle hits before it re-indexes; drag Wrench sweep to 60° and the same wall stops it; take Jaw clearance under 0 and the wrench will not go on. Each is warned.',
      'Host --p3 red PETG; nut --p4 white PETG; wrench --p5 green PETG; plate and stud --p6 clear PETG. Host sectioned to +Y; no threads.'],
    public:{title:'Nut recess for a wrench',eyebrow:'Moraine Works / fasteners / wrench-flat recess',blurb:'Room for the head to come in, and room for the handle to swing.',
      meta:[['Recess','Ø29 × 8 mm'],['Strength','unmeasured']],how:['A recess around a nut has to pass the wrench head on the way in, not just the nut.',
        'An open-end wrench needs its sweep — the swing that lets it come off and take the next pair of flats. A wall inside that sweep stops the tool working.',
        'Service slides the wrench in along the channel, swings the handle its sweep, and lifts the nut away. Readouts show the margins to the recess wall and the swing wall.',
        'Try a narrower swing, a wrench that needs more sweep, or a jaw that is too tight, to see each one fail.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'.3–.6 wrench in; .6–.8 handle swings; .8–1 nut off.'},
      {key:'af',label:'Nut AF',min:8,max:13,step:1,unit:' mm',affects:'all',note:'ISO 4032: M5 8, M6 10, M8 13. The wrench scales with it; the recess does not.'},
      {key:'jaw_c',label:'Jaw clearance',min:-.3,max:1,step:.05,unit:' mm',affects:'all',note:'Per face. Under 0 the wrench will not go on; over 0.5 it rocks and rounds the corners.'},
      {key:'sweep',label:'Wrench sweep',min:15,max:60,step:5,unit:'°',affects:'all',note:'30° = one flip of a 15° head; 60° = a straight head re-indexing.'},
      {key:'swing',label:'Recess swing',min:10,max:60,step:5,unit:'°',affects:'all',note:'The angle the recess is cut to; its wall sits 7.5 mm off that ray.'}],derive,
    readouts:(p,d)=>[['Driver access',d.blocked?'BLOCKED by '+d.blocked:d.access.toFixed(2)+' mm ('+(d.headClr<=d.swingClr?'head to the recess wall':'handle to the swing wall')+')',d.blocked||d.access<3?'warn':'ok'],
      ['Swing',d.swingClr<=0?'BLOCKED — handle hits the wall at '+d.hitAt+'° before '+p.sweep+'°':d.swingClr.toFixed(2)+' mm to the wall at '+p.sweep+'°',d.swingClr<3?'warn':'ok'],
      ['Jaw → flats',p.jaw_c<0?'BLOCKED — jaw '+d.jaw.toFixed(1)+' under '+p.af+' AF':p.jaw_c.toFixed(2)+' mm per face'+(p.jaw_c>.5?' — rocks, rounds the corners':''),p.jaw_c<0||p.jaw_c>.5?'warn':'ok'],
      ['Floor',d.floorWalls.toFixed(1)+' walls on 0.6',d.floorWalls<2?'warn':'ok'],['Back wall',d.back.toFixed(1)+' mm = '+(d.back/p.nozzle).toFixed(1)+' walls on 0.6',d.back/p.nozzle<2?'warn':'ok'],
      ['Nut → floor gap',d.lift.toFixed(2)+' mm','ok'],['Thread → stud',d.c.toFixed(2)+' mm radial','ok']],
    works:{touch:[['nut','host'],['nut','receiver']],moves:['wrench','nut'],stays:['host','receiver']},
    parts:[{n:1,name:'Floor, recess and swing wall',tok:'--p3'},{n:2,name:'ISO 4032 M6 nut',tok:'--p4'},{n:3,name:'10 mm open-end wrench',tok:'--p5'},
      {n:4,name:'Plate and M6 stud',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[20,12,6],span:130,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 270'});
})();
