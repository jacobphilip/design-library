// F3-08 — ISO 7089 M10 washer (20 OD × 10.5 ID × 2), ISO 4762 M10 bolt; F3-01 / ratchet-pocket patterns.
// Choice: open AFTER recess, 4 mm floor, 3 mm rim, 8 mm threaded lower member; gravity retains the washer during Service.
// T: head underside → washer → pocket floor → lower member; thread → lower member. Washer does not make the joint.
// Tool: 8 mm hex bit from +Z, 18 mm straight run plus holder and first 14 mm of handle; handle continues. First: nothing.
// Service .3–.6 driver seats, .6–1 bolt backs out clear; washer stays. Reverse Explode drops washer from above, then bolt.
// Nozzle .6: floor 4 mm = 6.7 walls, rim 3 mm = 5 walls. Washer is metal, drawn at its actual 2 mm thickness.
// Access default 6.98 mm to rim; floor and rim edges included over whole approach. No access-blocking control extreme.
// Draft Y, undercut N open +Z, side action N. Print floor-down; floor creep / punch-through strength unknown.
// Host, washer and lower member sectioned to +Y; full bolt and tool. No threads; torque unknown.
// Service is rigid motion; washer OD/thickness and floor controls rebuild geometry; thread clearance floored at .05.
(function(){
  const A=Atlas,P={s:0,clr:.2,nozzle:.6,washer_od:20,washer_id:10.5,washer_t:2,floor_t:4,rim:3,extra:1,W:36,D:18,
    shank:5,hole:5.25,head:8,head_h:10,key:4.62,socket:5,receiver_r:12,receiver_h:8,
    bit:18,holder:6,holder_l:8,handle:12,handle_l:14,flare:5,park:12,ex:65,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [r*Math.cos(t),r*Math.sin(t)];});
  const X=(pts,h,z)=>A.extrude(A.poly(pts),h,z);
  const ring=(ro,ri,h,z,p,a=0,b=Math.PI)=>X([...arc(ro,a,b,p.seg),...arc(ri,b,a,p.seg)],h,z);
  function derive(p){
    const c=Math.max(.05,p.clr),pocket=p.washer_od/2+c,rimTop=p.floor_t+p.washer_t+p.extra,seat=p.floor_t+p.washer_t,
      tip=seat+p.head_h-p.socket+c,travel=p.receiver_h+rimTop+2,lift=travel*win(p.s,.6,1);
    const access=Math.min(Math.hypot(Math.max(0,pocket-p.key),tip-rimTop),Math.hypot(Math.max(0,p.hole-p.key),tip-p.floor_t));
    return {c,pocket,rimTop,seat,tip,travel,lift,access,tool:tip+p.park*(1-win(p.s,.3,.6))+lift,bolt_l:p.receiver_h+seat,
      rimWalls:p.rim/p.nozzle,floorWalls:p.floor_t/p.nozzle,washerGap:p.washer_id/2-p.shank};
  }
  function pieces(p,d){return [
    {part:1,tag:'host / sectioned counterbore rim and floor',at:[0,0,0],explode:[0,0,0],geos:[
      X([[-p.W/2,0],...arc(p.hole,Math.PI,0,p.seg),[p.W/2,0],[p.W/2,p.D],[-p.W/2,p.D]],p.floor_t,0),
      ring(d.pocket+p.rim,d.pocket,p.washer_t+p.extra,p.floor_t,p)]},
    {part:2,tag:'bolt / ISO 4762 M10 head and shank',at:[0,0,d.lift],stage:1,jump:true,explode:[0,0,p.ex],geos:[
      A.cyl(p.shank,p.shank,d.bolt_l,0,0,-p.receiver_h),A.cyl(p.head,p.head,p.head_h-p.socket,0,0,d.seat),
      A.tube(p.head,p.key+d.c,p.socket,0,0,d.seat+p.head_h-p.socket)]},
    {part:3,tag:'driver / 8 mm hex bit holder and handle',at:[0,0,d.tool],stage:0,explode:[0,0,2*p.ex],geos:[
      A.cyl(p.key,p.key,p.bit),A.cyl(p.holder,p.holder,p.holder_l,0,0,p.bit),
      A.cyl(p.holder,p.handle,p.flare,0,0,p.bit+p.holder_l),A.cyl(p.handle,p.handle,p.handle_l-p.flare,0,0,p.bit+p.holder_l+p.flare)]},
    {part:4,tag:'receiver / sectioned threaded lower member',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:
      Array.from({length:3},(_,i)=>ring(p.receiver_r,p.shank+d.c,p.receiver_h,-p.receiver_h,p,i*Math.PI/3,(i+1)*Math.PI/3))},
    {part:5,tag:'washer / ISO 7089 load spreader retained in recess',at:[0,0,0],stage:2,explode:[[0,0,p.ex/2],[p.ex,0,0]],geos:[
      ring(p.washer_od/2,p.washer_id/2,p.washer_t,p.floor_t,p)]}
  ];}
  function elevation(svg,p,d){
    const r=(x,z,w,h,t)=>`<rect x="${100+3*x}" y="${250-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    const pair=(ro,ri,z,h,t)=>r(-ro,z,ro-ri,h,t)+r(ri,z,ro-ri,h,t);
    svg.innerHTML=pair(p.W/2,p.hole,0,p.floor_t,'--p3')+pair(d.pocket+p.rim,d.pocket,p.floor_t,p.washer_t+p.extra,'--p3')+
      pair(p.receiver_r,p.shank+d.c,-p.receiver_h,p.receiver_h,'--p6')+pair(p.washer_od/2,p.washer_id/2,p.floor_t,p.washer_t,'--p7')+
      r(-p.shank,-p.receiver_h+d.lift,2*p.shank,d.bolt_l,'--p4')+r(-p.head,d.seat+d.lift,2*p.head,p.head_h,'--p4')+
      r(-p.key,d.tool,2*p.key,p.bit,'--p5')+r(-p.holder,d.tool+p.bit,2*p.holder,p.holder_l,'--p5')+
      `<text x="8" y="18">T ↓ head → washer → floor · bolt lifts ↑</text><text x="8" y="295">Washer stays seated; Explode lifts it out of the recess</text>`;
  }
  Atlas.run({title:'Captive washer pocket',eyebrow:'design-library / fasteners / captive-washer-pocket',
    blurb:'The recess keeps the washer in place when the bolt leaves, and spreads the head load into the printed floor.',
    meta:[['Row','F3-08'],['Washer','ISO 7089 M10 · 20 × 10.5 × 2'],['Strength','unknown']],
    how:['Drop the washer from +Z into the open counterbore, then install the bolt. Reverse Explode shows this assembly path.',
      'Service seats the driver and removes the bolt while the washer stays on its floor. The recess retains it laterally; gravity holds it down once the bolt is gone.',
      'The section exposes three bearings: head on washer, washer on floor, and thread in the lower member. No hidden solid fills either bore.',
      'Print floor-down. A thin floor creeps or punches through; the rim only locates the washer. Open AFTER assembly keeps the washer replaceable.',
      'Host --p3 Overture red PETG; bolt --p4 white; driver --p5 green; receiver --p6 Anycubic clear; washer --p7 grey. Washer and bolt are metal in service.'],
    public:{title:'A pocket for a washer',eyebrow:'Moraine Works / fasteners / washer pocket',blurb:'Keep the load spreader seated during bolt service.',
      meta:[['Row','F3-08'],['Strength','unmeasured']],how:['The washer drops into an open recess before the bolt is fitted.',
        'Service lifts the bolt out while the washer stays in the pocket. Explode shows how to replace the washer.',
        'The section follows the load from head to washer to floor, and the thread into the lower member.',
        'Print floor-down and leave enough material beneath the washer. The open pocket avoids permanently trapping a wear part.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Driver approaches; bolt backs out; washer remains seated.'},
      {key:'washer_od',label:'Measured washer OD',min:18,max:24,step:.5,affects:'all',note:'Rebuilds the recess around the measured washer.'},
      {key:'washer_t',label:'Washer thickness',min:1,max:3,step:.25,affects:'all',note:'Changes the load spreader and head seat; thin display warns.'},
      {key:'floor_t',label:'Floor thickness',min:.8,max:6,step:.2,affects:'all',note:'Material between washer and lower member; minimum two nozzle walls.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to rim / floor',d.access<3?'warn':'ok'],
      ['Rim',d.rimWalls.toFixed(1)+' walls','ok'],['Floor',d.floorWalls.toFixed(1)+' walls',d.floorWalls<2?'warn':'ok'],
      ['Washer',p.washer_t.toFixed(2)+' mm thick',p.washer_t<2?'warn':'ok'],['Head → washer',d.lift.toFixed(2)+' mm','ok'],
      ['Washer → floor','0.00 mm','ok'],['Thread → receiver',d.c.toFixed(2)+' mm radial','ok'],['Washer lateral fit',d.c.toFixed(2)+' mm per face','ok']],
    works:{touch:[['bolt','washer'],['washer','host'],['bolt','receiver'],['host','receiver']],moves:['driver','bolt'],stays:['host','receiver','washer']},
    parts:[{n:1,name:'Sectioned washer recess',tok:'--p3'},{n:2,name:'M10 socket bolt',tok:'--p4'},{n:3,name:'8 mm hex driver',tok:'--p5'},
      {n:4,name:'Threaded lower member',tok:'--p6'},{n:5,name:'ISO 7089 washer',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,22],span:100,theta:-1.1,phi:1.05},elevation,elevationBox:'0 0 340 315'});
})();

