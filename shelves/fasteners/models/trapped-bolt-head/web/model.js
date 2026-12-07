// F3-09 — ISO 4017 M6 hex-head bolt (AF10 × 4) trapped AFTER printing; ISO 4032 M6 nut on far −Z side.
// Choice: open +Z head well, 3 mm floor and ligament, 4 mm clamped bracket; no well cover prerequisite.
// T +Z reaction on head underside at the pocket floor; far nut bears up on bracket underside. Q bears on hex flats.
// Tool: 10 mm hex socket on a 1/4-inch driver from −Z; 15 mm socket envelope, holder and first 18 mm handle; continues.
// Service .3–.6 socket seats; .6–.85 far nut unscrews down 8 mm; .85–1 bolt lifts out +Z. Reverse drops head into well.
// Nozzle .6: floor and ligament 3 mm = 5 walls. Print floor-down; head pull-through and pocket rounding govern.
// Driver access default 5 mm to flange over full approach; socket lip stops clr below the bracket at its intended seat.
// Draft Y open well, undercut N, side action N. MID closure rejected here because it would prevent bolt replacement.
// Section +Y on host, nut, bracket and socket; full hex head/shank. Threads omitted; torque / pull-out unknown.
// Service is rigid motion; head AF, height, floor and clearance controls rebuild geometry; head/well clr default .20.
(function(){
  const A=Atlas,P={s:0,clr:.2,nozzle:.6,head_af:10,head_h:4,floor_t:3,lig:3,extra:.5,W:36,D:14,mem:4,
    shank:3,hole:3.25,nut_af:10,nut_h:5,sock_r:7.5,sock_below:10,cap_t:2,holder:4.5,holder_l:8,handle:15,handle_l:18,flare:6,
    flange_x:20,flange_t:4,flange_h:40,park:12,clear:3,ex:70,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,p)=>Array.from({length:p.seg+1},(_,i)=>{const a=Math.PI*(1-i/p.seg);return [r*Math.cos(a),r*Math.sin(a)];});
  const X=(pts,h,z)=>A.extrude(A.poly(pts),h,z);
  const plate=(p,x0,x1,h,z)=>X([[x0,0],...arc(p.hole,p),[x1,0],[x1,p.D],[x0,p.D]],h,z);
  const halfHex=(af,ri,h,z,p)=>{const r=af/Math.sqrt(3);return X([[-r,0],...arc(ri,p),[r,0],[r/2,af/2],[-r/2,af/2]],h,z);};
  function derive(p){
    const c=Math.max(.05,p.clr),afp=p.head_af+2*c,ri=afp/Math.sqrt(3),ro=(afp+2*p.lig)/Math.sqrt(3),
      pocket_h=p.head_h+p.extra,nutB=-p.mem-p.nut_h,drop=(p.nut_h+p.clear)*win(p.s,.6,.85),
      lift=(p.floor_t+p.mem+p.nut_h+pocket_h+p.clear)*win(p.s,.85,1),sockTop=-p.mem-c,sockB=nutB-p.sock_below,
      tool=-p.park*(1-win(p.s,.3,.6))-drop,access=p.flange_x-Math.max(p.handle,p.sock_r,p.holder);
    return {c,afp,ri,ro,pocket_h,nutB,drop,lift,sockTop,sockB,tool,access,bolt_l:p.floor_t-nutB,
      floorWalls:p.floor_t/p.nozzle,ligWalls:p.lig/p.nozzle,headGap:lift,flat:c};
  }
  function pieces(p,d){
    const headR=p.head_af/Math.sqrt(3),nutR=(p.nut_af+2*d.c)/Math.sqrt(3),cap=d.sockB-p.cap_t;
    return [
      {part:1,tag:'host / sectioned hex head well and floor',at:[0,0,0],explode:[0,0,0],geos:[
        plate(p,-p.W/2,p.W/2,p.floor_t,0),
        X([[-d.ro,0],[-d.ri,0],[-d.ri/2,d.afp/2],[d.ri/2,d.afp/2],[d.ri,0],[d.ro,0],
          [d.ro/2,(d.afp+2*p.lig)/2],[-d.ro/2,(d.afp+2*p.lig)/2]],d.pocket_h,p.floor_t)]},
      {part:2,tag:'bolt / trapped ISO 4017 hex head and shank',at:[0,0,d.lift],stage:2,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
        A.cyl(p.shank,p.shank,d.bolt_l,0,0,d.nutB),
        X(Array.from({length:6},(_,i)=>[headR*Math.cos(i*Math.PI/3),headR*Math.sin(i*Math.PI/3)]),p.head_h,p.floor_t)]},
      {part:3,tag:'driver / hex socket holder and continuing handle',at:[0,0,d.tool],stage:0,explode:[0,0,-2*p.ex],geos:[
        X([...arc(p.sock_r,p),[nutR,0],[nutR/2,(p.nut_af+2*d.c)/2],[-nutR/2,(p.nut_af+2*d.c)/2],[-nutR,0]],d.sockTop-d.sockB,d.sockB),
        A.cyl(p.sock_r,p.sock_r,p.cap_t,0,0,cap),A.cyl(p.holder,p.holder,p.holder_l,0,0,cap-p.holder_l),
        A.cyl(p.handle,p.holder,p.flare,0,0,cap-p.holder_l-p.flare),
        A.cyl(p.handle,p.handle,p.handle_l-p.flare,0,0,cap-p.holder_l-p.handle_l)]},
      {part:4,tag:'nut / serviceable ISO 4032 far-side thread',at:[0,0,-d.drop],stage:1,jump:true,explode:[0,0,-p.ex],geos:[
        halfHex(p.nut_af,p.shank+d.c,p.nut_h,d.nutB,p)]},
      {part:5,tag:'bracket / clamped member and access flange',at:[0,0,0],stage:3,explode:[0,0,-p.ex/2],geos:[
        plate(p,-p.flange_x-p.flange_t,p.W/2,p.mem,-p.mem),
        A.cube(p.flange_t,p.D,p.flange_h,-p.flange_x-p.flange_t,0,-p.mem-p.flange_h)]}
    ];
  }
  function elevation(svg,p,d){
    const r=(x,z,w,h,t)=>`<rect x="${100+3*x}" y="${85-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    const pair=(ro,ri,z,h,t)=>r(-ro,z,ro-ri,h,t)+r(ri,z,ro-ri,h,t);
    svg.innerHTML=pair(p.W/2,p.hole,0,p.floor_t,'--p3')+pair(d.ro,d.ri,p.floor_t,d.pocket_h,'--p3')+
      pair(p.W/2,p.hole,-p.mem,p.mem,'--p7')+r(-p.flange_x-p.flange_t,-p.mem-p.flange_h,p.flange_t,p.flange_h,'--p7')+
      r(-p.shank,d.nutB+d.lift,2*p.shank,d.bolt_l,'--p4')+r(-p.head_af/Math.sqrt(3),p.floor_t+d.lift,2*p.head_af/Math.sqrt(3),p.head_h,'--p4')+
      pair(p.nut_af/Math.sqrt(3),p.shank+d.c,d.nutB-d.drop,p.nut_h,'--p6')+
      pair(p.sock_r,(p.nut_af+2*d.c)/Math.sqrt(3),d.sockB+d.tool,d.sockTop-d.sockB,'--p5')+
      r(-p.handle,d.sockB-p.cap_t-p.holder_l-p.handle_l+d.tool,2*p.handle,p.handle_l,'--p5')+
      `<text x="8" y="18">T +Z ↑ head underside → floor · nut serviced below</text><text x="8" y="305">Nut ↓ clears thread first; trapped bolt then lifts ↑</text>`;
  }
  Atlas.run({title:'Trapped bolt head',eyebrow:'design-library / fasteners / trapped-bolt-head',
    blurb:'A hex well holds the bolt against rotation while a socket services the nut on the far side.',
    meta:[['Row','F3-09'],['Standard','ISO 4017 M6 bolt / ISO 4032 nut'],['Process','AFTER, open head well']],
    how:['Drop the bolt into the open head well from +Z, then run the nut onto the far end. No cover has to come off this chosen open well.',
      'Service approaches the nut from below, backs it clear of the thread, then lifts the freed bolt from the head side. Reverse Service shows the real drop-in path.',
      'The hex head underside bears on the floor. Its flats sit one clearance from the matching pocket flats, so the bolt cannot spin freely while the nut is turned.',
      'Print floor-down. A thin floor pulls through and a loose hex rounds; increasing pocket clearance warns. Threads are smooth envelopes, torque and pull-out unknown.',
      'Host --p3 Overture red PETG; bolt --p4 white; driver --p5 green; far nut --p6 Anycubic clear; bracket --p7 grey. The section exposes the pocket and far-side socket.'],
    public:{title:'A trapped hex bolt',eyebrow:'Moraine Works / fasteners / trapped bolt head',blurb:'Hold the bolt at its head and service the nut from the other side.',
      meta:[['Row','F3-09'],['Strength','unmeasured']],how:['The bolt drops into an open hex well after printing.',
        'The pocket flats resist turning, and the head underside bears on the floor.',
        'Service removes the far-side nut before lifting the bolt out through the head well.',
        'Print floor-down and retain enough material beneath the head. The open well allows replacement without destroying the host.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Socket from below, far nut off, bolt lifts from head side.'},
      {key:'head_af',label:'Measured head AF',min:9,max:13,step:.5,affects:'all',note:'Hex pocket follows the measured head across flats.'},
      {key:'head_h',label:'Head height',min:3,max:6,step:.5,affects:'all',note:'Rebuilds the open well around the head.'},
      {key:'floor_t',label:'Floor under head',min:.8,max:6,step:.2,affects:'all',note:'Minimum two walls; bolt length follows so both bearings stay seated.'},
      {key:'clr',label:'Pocket fit per face',min:.1,max:.4,step:.05,affects:'all',note:'Loose flats permit rotation before they bear.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to flange',d.access<3?'warn':'ok'],
      ['Hex anti-rotation',d.flat.toFixed(2)+' mm per face',d.flat>.3?'warn':'ok'],
      ['Rim',d.ligWalls.toFixed(1)+' walls',d.ligWalls<2?'warn':'ok'],['Floor',d.floorWalls.toFixed(1)+' walls',d.floorWalls<2?'warn':'ok'],
      ['Head → floor',d.headGap.toFixed(2)+' mm','ok'],['Thread → far nut',d.c.toFixed(2)+' mm radial','ok'],
      ['Nut → bracket',d.drop.toFixed(2)+' mm','ok'],['Socket → nut flats',d.c.toFixed(2)+' mm','ok']],
    works:{touch:[['bolt','host'],['bolt','nut'],['nut','bracket'],['host','bracket'],{a:'driver',b:'nut',s:.75}],
      moves:['driver','nut','bolt'],stays:['host','bracket']},
    parts:[{n:1,name:'Sectioned hex head pocket',tok:'--p3'},{n:2,name:'ISO 4017 M6 bolt',tok:'--p4'},
      {n:3,name:'10 mm socket driver',tok:'--p5'},{n:4,name:'Serviceable far nut',tok:'--p6'},{n:5,name:'Clamped bracket',tok:'--p7'}]
      .map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-3,2,-15],span:100,theta:-1.1,phi:1.05},elevation,elevationBox:'0 0 350 325'});
})();

