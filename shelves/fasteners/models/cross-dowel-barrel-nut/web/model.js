// F3-05 — Häfele connecting-bolt / cross-dowel family; M6 teaching envelope, not a Minifix cam.
// Choice: Ø12 × 18 barrel on X, M6 bolt on Z, 26 × 10 × 22 sectioned host, removable +X port cap.
// T along +Z: head bears on host top, transverse nut bears on cross-bore crown; clocking Q goes through end slot.
// Tools: 5 mm hex bit from +Z and 6 × 2 slotted blade from +X; both have holders and shortened continuing handles.
// Service: cap off .0–.3; tools seat .3–.6; bolt backs out .6–.8; clock barrel 25° .8–.85; extract +X .85–1.
// Reverse drops barrel into cross-bore, clocks thread onto bolt axis and runs bolt down. No threads; torque unknown.
// Nozzle .4: crown 5.8 mm = 14.5 walls, rear ligament 3.8 mm = 9.5 walls; floor 3.8 mm.
// Access default 3.04 mm blade-to-port; bolt tool 3.22 mm to host. Offset beyond clr warns of thread misalignment.
// Draft Y both bores, undercut N with through bores, side action N per INDEX; print barrel-axis vertical to avoid bridge.
// Host and barrel sectioned to +Y before clocking. The transverse thread bore is a square clearance envelope, explicitly not thread geometry.
// Service is rigid motion; barrel diameter, length and offset controls rebuild geometry. Furniture joint lives at joinery A2-21.
(function(){
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,barrel_d:12,barrel_l:18,offset:0,bolt_d:6,W:26,D:10,H:22,zc:10,
    hole:3.25,head:5,head_h:6,key:2.89,socket:3,bit:18,holder:4.5,holder_l:8,handle:9,handle_l:14,flare:5,
    slot_w:2.4,slot_d:2,blade_w:6,blade_t:2,blade_l:8,clock_holder:3.5,clock_handle:6,cap_t:3,park:10,
    travel:38,nut_travel:32,clock_angle:25,ex:80,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [r*Math.cos(t),r*Math.sin(t)];});
  const axial=(pts,len,x,z)=>A.extrude(A.poly(pts),len,x).rotateY(Math.PI/2).translate(0,0,z);
  function derive(p){
    const c=Math.max(.05,p.clr),r=p.barrel_d/2,port=r+c,bore=p.bolt_d/2+c,root=p.zc-r+c,
      lift=p.travel*win(p.s,.6,.8),nx=p.nut_travel*win(p.s,.85,1),angle=p.clock_angle*Math.PI/180*win(p.s,.8,.85),
      seat=p.H+p.head_h-p.socket+c,clockTip=p.barrel_l/2-p.slot_d+c,
      mainAccess=Math.hypot(p.hole-p.key,seat-p.H),sideAccess=port-Math.hypot(p.blade_w/2,p.blade_t/2);
    return {c,r,port,bore,root,lift,nx,angle,seat,clockTip,
      tool:seat+p.park*(1-win(p.s,.3,.6))+lift,clockX:clockTip+p.park*(1-win(p.s,.3,.6))+nx+p.offset,
      capX:p.cap_t*win(p.s,0,.1),capY:p.ex*win(p.s,.1,.3),access:Math.min(mainAccess,sideAccess),
      crown:p.H-p.zc-port,rear:p.D-port,floor:p.zc-port,alignment:c-Math.abs(p.offset),bolt_l:p.H-root};
  }
  function pieces(p,d){
    const half=arc(d.r,0,Math.PI,p.seg),capY=y=>{const t=Math.asin(y/d.r);return arc(d.r,t,Math.PI-t,p.seg);},
      end=p.barrel_l/2,ring=[[-(p.H-p.zc),0],...arc(d.port,Math.PI,0,p.seg),[p.zc,0],[p.zc,p.D],[-(p.H-p.zc),p.D]],
      clock=g=>g.translate(0,0,-p.zc).rotateX(d.angle).translate(0,0,p.zc);
    const barrel=[axial(half,end-d.bore,-end,p.zc),axial(half,end-p.slot_d-d.bore,d.bore,p.zc),
      axial(capY(d.bore),2*d.bore,-d.bore,p.zc),axial(capY(p.slot_w/2),p.slot_d,end-p.slot_d,p.zc)].map(clock);
    const xTool=[A.cube(p.blade_l,p.blade_t,p.blade_w,0,-p.blade_t/2,-p.blade_w/2),
      A.cyl(p.clock_holder,p.clock_holder,p.holder_l).rotateY(Math.PI/2).translate(p.blade_l,0,0),
      A.cyl(p.clock_holder,p.clock_handle,p.flare).rotateY(Math.PI/2).translate(p.blade_l+p.holder_l,0,0),
      A.cyl(p.clock_handle,p.clock_handle,p.handle_l-p.flare).rotateY(Math.PI/2).translate(p.blade_l+p.holder_l+p.flare,0,0)]
      .map(g=>g.rotateX(d.angle).translate(0,0,p.zc));
    return [
      {part:1,tag:'host / cross-bore crown floor and bolt opening',at:[0,0,0],explode:[0,0,0],geos:[
        axial(ring,p.W/2-p.hole,-p.W/2,p.zc),axial(ring,p.W/2-p.hole,p.hole,p.zc),
        A.cube(2*p.hole,p.D-d.port,p.H,-p.hole,d.port,0),A.cube(2*p.hole,p.D,d.floor,-p.hole,0,0)]},
      {part:2,tag:'bolt / socket head and M6 shank',at:[0,0,d.lift],stage:2,jump:true,explode:[0,0,p.ex],geos:[
        A.cyl(p.bolt_d/2,p.bolt_d/2,d.bolt_l,0,0,d.root),A.cyl(p.head,p.head,p.head_h-p.socket,0,0,p.H),
        A.tube(p.head,p.key+d.c,p.socket,0,0,p.H+p.head_h-p.socket)]},
      {part:3,tag:'driver / 5 mm bit holder and handle',at:[0,0,d.tool],stage:1,explode:[0,0,2*p.ex],geos:[
        A.cyl(p.key,p.key,p.bit),A.cyl(p.holder,p.holder,p.holder_l,0,0,p.bit),
        A.cyl(p.holder,p.handle,p.flare,0,0,p.bit+p.holder_l),A.cyl(p.handle,p.handle,p.handle_l-p.flare,0,0,p.bit+p.holder_l+p.flare)]},
      {part:3,tag:'clocking tool / slotted blade from +X',at:[d.clockX,0,0],stage:1,explode:[2*p.ex,0,0],geos:xTool},
      {part:4,tag:'barrel nut / cross-dowel with slotted end',at:[p.offset+d.nx,0,0],stage:3,explode:[[p.ex,0,0],[0,0,p.ex]],geos:barrel},
      {part:5,tag:'cap / removable cross-port cover',at:[d.capX,d.capY,0],stage:0,explode:[[p.cap_t,0,0],[0,p.ex,0]],geos:[
        A.cube(p.cap_t,p.D,p.H,p.W/2,0,0)]}
    ];
  }
  function elevation(svg,p,d){
    const r=(x,z,w,h,t)=>`<rect x="${65+3*x}" y="${265-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    svg.innerHTML=r(-p.W/2,0,p.W,d.floor,'--p3')+r(-p.W/2,p.zc+d.port,p.W/2-p.hole,d.crown,'--p3')+
      r(p.hole,p.zc+d.port,p.W/2-p.hole,d.crown,'--p3')+
      r(-p.barrel_l/2+p.offset+d.nx,p.zc-d.r,p.barrel_l,p.barrel_d,'--p6')+
      r(-p.bolt_d/2,d.root+d.lift,p.bolt_d,d.bolt_l,'--p4')+r(-p.head,p.H+d.lift,2*p.head,p.head_h,'--p4')+
      r(-p.key,d.tool,2*p.key,p.bit,'--p5')+r(d.clockX,p.zc-p.blade_w/2,p.blade_l,p.blade_w,'--p5')+
      r(p.W/2+d.capX,0,p.cap_t,p.H,'--p1')+
      `<text x="8" y="18">T +Z ↑ head → crown · barrel exits +X →</text><text x="8" y="295">Clocking ${(d.angle*180/Math.PI).toFixed(0)}° · cap moves aside first</text>`;
  }
  Atlas.run({title:'Cross-dowel barrel nut',eyebrow:'design-library / fasteners / cross-dowel-barrel-nut',
    blurb:'The barrel crosses the bolt. Its end slot lets a second driver line up the thread before the bolt starts.',
    meta:[['Row','F3-05'],['Family','Häfele connecting bolt and barrel'],['Strength','unknown']],
    how:['The port cap leaves first. The upper hex driver and side slotted driver seat, then the bolt backs out before the barrel clocks or moves.',
      'Reverse Service inserts the barrel along the cross-bore from +X, clocks its transverse thread onto Z, and engages the bolt. This is the cross-dowel fastener; joinery A2-21 owns the furniture joint.',
      'The host is sectioned to show both bores. The barrel thread is represented by a square clearance window through a cylindrical nut; the bore is not a rendered thread.',
      'The side blade sits in an actual slot. Its faces carry clocking torque; the cross-bore crown carries the bolt load. Offset warns when the two thread axes cannot meet.',
      'Print barrel-axis vertical for a clean cross-hole, or inspect the bridge if lying down. Host --p3 Overture red PETG, bolt --p4 white, both tools --p5 green, nut --p6 Anycubic clear, cap --p1 black.'],
    public:{title:'Cross-dowel nut',eyebrow:'Moraine Works / fasteners / cross-dowel nut',blurb:'Two crossing holes, one threaded connection.',
      meta:[['Row','F3-05'],['Strength','unmeasured']],how:['A connecting bolt draws against a cylindrical nut across its axis.',
        'Remove the port cap before bringing in the two drivers. The second driver clocks the slotted nut.',
        'Service removes the bolt before rotating and extracting the barrel through the cross-bore.',
        'The section exposes the load-bearing crown and the thread alignment. Verify dimensions against purchased hardware.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Cap off, both tools seat, bolt out, barrel clocks and extracts +X.'},
      {key:'barrel_d',label:'Barrel diameter',min:11,max:14,step:.5,affects:'all',note:'Rebuilds the cross-bore and remaining crown.'},
      {key:'barrel_l',label:'Barrel length',min:16,max:20,step:.5,affects:'all',note:'Rebuilds barrel end and driver seating position.'},
      {key:'offset',label:'Cross-hole offset',min:-1,max:1,step:.1,affects:'all',note:'Moves the barrel thread away from the bolt axis; warns beyond clearance.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to port / top',d.access<3?'warn':'ok'],
      ['Thread alignment',d.alignment.toFixed(2)+' mm remaining',d.alignment<0?'warn':'ok'],
      ['Rim / crown',(d.crown/p.nozzle).toFixed(1)+' walls',d.crown<2*p.nozzle?'warn':'ok'],
      ['Floor',(d.floor/p.nozzle).toFixed(1)+' walls',d.floor<2*p.nozzle?'warn':'ok'],
      ['Head → seat',d.lift.toFixed(2)+' mm','ok'],['Thread → nut',d.c.toFixed(2)+' mm at window faces','ok'],
      ['Nut → cross-bore',d.c.toFixed(2)+' mm radial','ok'],['Clocking slot',((p.slot_w-p.blade_t)/2).toFixed(2)+' mm each face','ok']],
    works:{touch:[['bolt','host'],['bolt','barrel nut'],['barrel nut','host'],['cap','host'],{a:'clocking tool',b:'barrel nut',s:.75}],
      moves:['driver','clocking tool','bolt','barrel nut','cap'],stays:['host']},
    parts:[{n:1,name:'Sectioned cross-bored host',tok:'--p3'},{n:2,name:'M6 connecting bolt',tok:'--p4'},
      {n:3,name:'Hex and slotted service tools',tok:'--p5'},{n:4,name:'Cross-dowel nut',tok:'--p6'},{n:5,name:'Port cap',tok:'--p1'}]
      .map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[12,2,25],span:115,theta:-1.1,phi:1.05},elevation,elevationBox:'0 0 350 315'});
})();

