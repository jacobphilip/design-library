// F4-20 — Horizontal roof relief: an ISO 4762 M5 seat printed ON ITS SIDE (layers stack along +Y).
// Counterbore Ø11 × 6 (DIN 974 coarse) over a Ø5.5 hole; head Ø8.5 × 5; M5 × 20; M5 nut behind a 4 mm plate.
// Tension +Z through the head into the counterbore floor; the nut takes it on the far side of the plate.
// Tool: 4 mm AF hex key (drawn round, envelope 4.62 across corners), from +Z down the bore; no prerequisite.
// Service: .3–.7 key seats in the socket; .7–1 screw backs out with the key, 30 mm, clear of the host.
// The roof: a round bore printed sideways has a cap above the overhang limit (ovh, default 45° from vertical)
// with nothing under it. Teardrop relief replaces that cap with two flanks AT the limit, apex r/sin(ovh).
// Sag is MODELLED as the cap height r(1−sin ovh) = 1.61 mm at Ø11 — unmeasured; the relief slider at 0 draws it.
// Nozzle 0.4: roof wall above the apex 8.2 mm = 20 walls; floor rim (5.5→2.75) is the seat, 2.75 mm = 6.9 walls.
// Access at defaults 3.19 mm (key to bore); head to roof 1.25 mm. relief 0 BLOCKS the head (−0.36 mm) — warned.
// Draft X (a teardrop is a print feature, not a moulded one); undercut N; side action N.
// Head/seat gap 0; thread/nut 0.20 radial; no threads drawn; torque and pull-out unknown.
// Screw and nut sectioned to +Y with the host; the key and the sag are whole. Forward Service removes.
// shape.js: host fill 0.95 is a solid bracket around one bore — legitimate, the void IS the bore; not hollowed.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,relief:1,ovh:45,W:36,D:16,thru:8,cb:6,hole_r:2.75,cb_r:5.5,
    shank_r:2.5,head_r:4.25,head_h:5,socket_r:2.05,socket_d:3,key_r:2,key_ac:2.31,key_l:38,arm_l:22,arm_w:4,
    engage:20,plate_t:4,nut_r:4.6,nut_t:4,park:24,travel:30,ex:100,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),R=Math.PI/180;
  const arc=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  function hdisc(r,h,z,p){return A.extrude(A.poly(arc(r,0,Math.PI,p.seg)),h,z);}
  function ring(ro,ri,h,z,p){return A.extrude(A.poly([...arc(ro,0,Math.PI,p.seg),...arc(ri,Math.PI,0,p.seg)]),h,z);}
  // roof of a sideways bore, sampled by angle: radius morphs from the circle (relief 0) to the tangent flanks meeting at r/sin(ovh) (relief 1)
  function roofMid(r,rel,p,inset){const o=p.ovh*R,n=16,m=[];for(let i=0;i<=n;i++){const t=o+(Math.PI-2*o)*i/n,ph=Math.abs(t-Math.PI/2),
      rr=r+rel*(r/Math.cos(Math.PI/2-o-ph)-r)-(inset||0);m.push([rr*Math.cos(t),rr*Math.sin(t)]);}return m;}
  function roof(r,rel,p){const o=p.ovh*R;return [...arc(r,0,o,8).slice(0,-1),...roofMid(r,rel,p),...arc(r,Math.PI-o,Math.PI,8).slice(1)];}
  function cutBore(r,rel,h,z,p){const pts=[...roof(r,rel,p),[-p.W/2,0],[-p.W/2,p.D],[p.W/2,p.D],[p.W/2,0]];return A.extrude(A.poly(pts),h,z);}
  function derive(p) {
    const c=Math.max(.05,p.clr),o=p.ovh*R,seat=p.thru,socket=seat+p.head_h-p.socket_d,rim=seat+p.cb;
    const apexFull=p.cb_r/Math.sin(o),apexY=p.cb_r+p.relief*(apexFull-p.cb_r);
    const fx=p.cb_r*Math.cos(o),fy=p.cb_r*Math.sin(o),dmax=p.cb_r-fy,chord=2*fx,droop=dmax*(1-p.relief),roofLow=apexY-droop;
    const lift=p.travel*win(p.s,.7,1),tool=p.park*(1-win(p.s,.3,.7))+lift;
    const access=Math.min(p.cb_r,roofLow)-p.key_ac,headRoof=Math.min(p.cb_r,roofLow)-p.head_r;
    return {c,seat,socket,rim,apexY,apexFull,fx,fy,dmax,chord,droop,roofLow,lift,tool,access,headRoof,
      roofWalls:(p.D-apexFull)/p.nozzle,seatWalls:(p.cb_r-p.hole_r)/p.nozzle,run:p.park+p.travel+p.key_l};
  }
  function sag(p,d){const m=roofMid(p.cb_r,p.relief,p,.02),q=x=>Math.min(1,(x/d.fx)**2);
    return A.extrude(A.poly([...m,...m.slice(1,-1).reverse().map(([x,y])=>[x,y-d.droop*(1-q(x))])]),p.cb,d.seat);}
  function pieces(p,d) {const L=[
    {part:1,tag:'host / bracket printed on its side, teardrop bore and counterbore',at:[0,0,0],explode:[0,0,0],geos:[
      cutBore(p.hole_r,p.relief,p.thru,0,p),cutBore(p.cb_r,p.relief,p.cb,d.seat,p)]},
    {part:2,tag:'screw / M5 ISO 4762 shank, head and socket',at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      hdisc(p.shank_r,p.engage,d.seat-p.engage,p),hdisc(p.head_r,p.head_h-p.socket_d,d.seat,p),ring(p.head_r,p.socket_r,p.socket_d,d.socket,p)]},
    {part:3,tag:'key / 4 mm hex key, long arm down the bore',at:[0,0,d.tool],stage:1,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(p.key_r,p.key_r,p.key_l-p.arm_w,0,0,d.socket),A.cube(p.arm_l,p.arm_w,p.arm_w,-p.key_r,-p.arm_w/2,d.socket+p.key_l-p.arm_w)]},
    {part:4,tag:'receiver / plate with clearance hole and M5 nut',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[
      cutBore(p.hole_r,0,p.plate_t,-p.plate_t,p),ring(p.nut_r,p.shank_r+d.c,p.nut_t,-p.plate_t-p.nut_t,p)]}];
    if(p.relief<.999)L.push({part:5,tag:'sag / the roof drooping into the counterbore (modelled)',at:[0,0,0],explode:[[0,0,p.ex],[0,p.ex,0]],geos:[sag(p,d)]});
    return L;}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${100+2*x}" y="${205-2*(z+h)}" width="${2*w}" height="${2*h}" fill="var(${t})"/>`;
    let b='';for(const g of [-1,1]){b+=r(g<0?-p.W/2:p.hole_r,0,p.W/2-p.hole_r,p.thru,'--p3')+r(g<0?-p.W/2:p.cb_r,d.seat,p.W/2-p.cb_r,p.cb,'--p3')+
      r(g<0?-p.W/2:p.hole_r,-p.plate_t,p.W/2-p.hole_r,p.plate_t,'--p6')+r(g<0?-p.nut_r:p.shank_r+d.c,-p.plate_t-p.nut_t,p.nut_r-p.shank_r-d.c,p.nut_t,'--p6');}
    svg.innerHTML=b+r(-p.shank_r,d.seat-p.engage+d.lift,2*p.shank_r,p.engage,'--p4')+r(-p.head_r,d.seat+d.lift,2*p.head_r,p.head_h,'--p4')+
      r(-p.key_r,d.socket+d.tool,2*p.key_r,p.key_l-p.arm_w,'--p5')+r(-p.key_r,d.socket+d.tool+p.key_l-p.arm_w,p.arm_l,p.arm_w,'--p5')+
      `<text x="8" y="18">+Z ↑ head → counterbore floor · layers along Y</text><text x="8" y="250">1: key ↓ · 2: screw ↑ · roof sag ${d.droop.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Horizontal roof relief',eyebrow:'design-library / fasteners / roof-relief-seat',
    blurb:'A counterbore printed on its side sags at its roof. A teardrop roof keeps the hex key and the head clear.',
    meta:[['Row','F4-20'],['Seat','Ø11 × 6 over Ø5.5, M5 ISO 4762'],['Relief','teardrop, apex r/sin(ovh)'],['Torque / pull-out','unknown']],
    how:['The bracket prints on its side, so the bore and counterbore are horizontal holes: their roofs are bridges over nothing. The arc above the overhang limit sags into the bore.',
      'Teardrop relief replaces that cap with two flanks at exactly the limit meeting at an apex r/sin(ovh) above the axis. Nothing in the roof is flatter than the nozzle can hang.',
      'Service lowers the 4 mm key down the bore into the socket, then backs the screw out 30 mm. Driver access is the key envelope against the lowest roof point; the head has its own readout.',
      'Drag Relief to 0: the roof is round and drawn sagging by the modelled cap height. The head can no longer pass and the readout says BLOCKED — that is the row\'s failure.',
      'Host --p3 red PETG; screw --p4 white PETG; key --p5 green PETG; plate and nut --p6 clear PETG; the sag --p7. Screw and nut sectioned with the host; no threads; sag is a model, not a measurement.'],
    public:{title:'Teardrop counterbore',eyebrow:'Moraine Works / fasteners / roof relief',blurb:'A sideways hole needs a roof that can print.',
      meta:[['Seat','Ø11 × 6 mm'],['Strength','unmeasured']],how:['Printed on its side, a round counterbore has an unsupported cap at its roof; it droops into the tool path.',
        'A teardrop roof puts every surface at or under the overhang limit, so the bore prints true and the hex key and cap head pass.',
        'Service brings the key down and backs the screw out; slide Relief to 0 to watch the round roof sag onto the head.',
        'The sag drawn is a geometric model of the unsupported cap, not a measurement.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'.3–.7 key in; .7–1 screw out.'},
      {key:'relief',label:'Roof relief',min:0,max:1,step:.05,affects:'all',note:'1 teardrop at the overhang limit; 0 round, drawn sagging.'},
      {key:'ovh',label:'Overhang limit',min:30,max:60,step:5,unit:'°',affects:'all',note:'Steepest flank the nozzle can hang; sets the apex.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by the roof':d.access.toFixed(2)+' mm key to roof',d.access<3?'warn':'ok'],
      ['Head → roof',d.headRoof<=0?'BLOCKED — roof sag '+d.droop.toFixed(2)+' mm':d.headRoof.toFixed(2)+' mm',d.headRoof<=0?'warn':'ok'],
      ['Roof sag absorbed',d.dmax.toFixed(2)+' mm cap over a '+d.chord.toFixed(1)+' mm chord (modelled)','ok'],
      ['Relief apex','+'+(d.apexY-p.cb_r).toFixed(2)+' mm above the bore radius','ok'],
      ['Roof wall',d.roofWalls.toFixed(1)+' walls on 0.4 above the apex',d.roofWalls<2?'warn':'ok'],
      ['Head → seat gap',d.lift.toFixed(2)+' mm','ok'],['Thread → nut',d.c.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['key','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Bracket, printed on its side',tok:'--p3'},{n:2,name:'M5 × 20 ISO 4762',tok:'--p4'},{n:3,name:'4 mm hex key',tok:'--p5'},
      {n:4,name:'Plate and M5 nut',tok:'--p6'},{n:5,name:'Roof sag (modelled)',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[6,0,30],span:100,theta:-1.45,phi:1.25},elevation,elevationBox:'0 0 340 270'});
})();
