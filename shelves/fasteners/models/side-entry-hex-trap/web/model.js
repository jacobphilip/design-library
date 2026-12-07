// F3-02 — ISO 4032 M5 side-entry hex nut, ISO 4762 M5 bolt; follows F3-01 / ratchet-pocket.
// Choice: AF8 × 4.7 nut, 36 × 7.2 coupon, 3 mm roof and floor, sliding keeper at +X.
// T +Z: nut top bears on roof underside; bolt head bears down on the bracket; Q into rear and left hex flats.
// Tool: 4 mm hex bit from +Z, 18 mm straight bit, holder and first 16 mm of handle; handle continues.
// First: slot keeper slides out +X then +Y (.0–.3); driver seats (.3–.6); bolt lifts (.6–.85); nut exits +X (.85–1).
// Reverse Service inserts the nut from +X under the roof before the bolt engages. Nut slide 28 mm ≥ AF + 2.
// Nozzle .4: roof 3 mm = 7.5 walls; .6 requires ≥3 walls. Floor 3 mm; rear ligament 3 mm.
// Driver access default 5 mm to bracket fence throughout approach; fence_x ≤15 blocks and stops service.
// Draft Y on open slot; undercut Y at roof; side action Y. Print on floor; roof bridging and layer peel govern.
// Section +Y on host, nut and bracket; socket is a round envelope. Threads omitted; torque / pull-out unknown.
// Service is rigid motion; clearance, slot width and roof controls rebuild geometry. Sizes illustrative, measure bought hardware.
(function(){
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,af:8,nut_h:4.7,slot_w:8.4,roof_t:3,floor_t:3,lig:3,W:36,D:7.2,mem:4,
    shank:2.5,hole:2.75,head:4.25,head_h:5,key:2.31,socket:2.5,bit:18,holder:4.5,holder_l:8,handle:15,handle_l:16,flare:6,
    fence_x:20,fence_t:4,fence_h:35,park:10,slide:28,keeper_t:3,ex:65,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,p)=>Array.from({length:p.seg+1},(_,i)=>{const a=Math.PI*(1-i/p.seg);return [r*Math.cos(a),r*Math.sin(a)];});
  const X=(q,h,z)=>A.extrude(A.poly(q),h,z);
  const plate=(p,h,z,r)=>X([[-p.W/2,0],...arc(r,p),[p.W/2,0],[p.W/2,p.D],[-p.W/2,p.D]],h,z);
  const hex=(p,c,h,z)=>{const r=p.af/Math.sqrt(3);return X([[-r,0],...arc(p.shank+c,p),[r,0],[r/2,p.af/2],[-r/2,p.af/2]],h,z);};
  function derive(p){
    const c=Math.max(.05,p.clr),roof=p.floor_t+c+p.nut_h,seat=roof+p.roof_t+p.mem,access=p.fence_x-p.handle,blocked=access<=0;
    const lift=blocked?0:(seat-p.floor_t+2)*win(p.s,.6,.85),nx=blocked?0:p.slide*win(p.s,.85,1);
    return {c,roof,seat,access,blocked,lift,nx,tool:seat+p.head_h-p.socket+c+p.park*(1-win(p.s,.3,.6))+lift,
      kx:p.keeper_t*win(p.s,0,.1),ky:p.ex*win(p.s,.1,.3),flat:(p.slot_w-p.af)/2,wall:p.lig/p.nozzle,
      roofWalls:p.roof_t/p.nozzle,slotOK:p.slot_w>=p.af,bolt_l:seat-p.floor_t,headGap:lift};
  }
  function pieces(p,d){const r=(p.af+2*d.c)/Math.sqrt(3),sy=p.slot_w/2;return [
    {part:1,tag:'host / roof floor and rear hex faces',at:[0,0,0],explode:[0,0,0],geos:[
      plate(p,p.floor_t,0,p.hole),plate(p,p.roof_t,d.roof,p.hole),
      X([[-p.W/2,0],[-r,0],[-r/2,sy],[p.W/2,sy],[p.W/2,p.D],[-p.W/2,p.D]],d.roof-p.floor_t,p.floor_t)]},
    {part:2,tag:'bolt / socket head and shank',at:[0,0,d.lift],stage:2,jump:true,explode:[0,0,p.ex],geos:[
      A.cyl(p.shank,p.shank,d.bolt_l,0,0,p.floor_t),A.cyl(p.head,p.head,p.head_h-p.socket,0,0,d.seat),
      A.tube(p.head,p.key+d.c,p.socket,0,0,d.seat+p.head_h-p.socket)]},
    {part:3,tag:'driver / bit holder and continuing handle',at:[0,0,d.tool],stage:1,explode:[0,0,2*p.ex],geos:[
      A.cyl(p.key,p.key,p.bit),A.cyl(p.holder,p.holder,p.holder_l,0,0,p.bit),
      A.cyl(p.holder,p.handle,p.flare,0,0,p.bit+p.holder_l),A.cyl(p.handle,p.handle,p.handle_l-p.flare,0,0,p.bit+p.holder_l+p.flare)]},
    {part:4,tag:'nut / side-sliding hex receiver',at:[d.nx,0,0],stage:3,explode:[[p.ex,0,0],[0,0,p.ex]],geos:[hex(p,d.c,p.nut_h,p.floor_t+d.c)]},
    {part:5,tag:'keeper / removable slot cover',at:[d.kx,d.ky,0],stage:0,explode:[[p.keeper_t,0,0],[0,p.ex,0]],geos:[
      A.cube(p.keeper_t,p.D,d.roof+p.roof_t,p.W/2,0,0)]},
    {part:6,tag:'bracket / clamped seat and tool fence',at:[0,0,0],stage:4,explode:[0,0,p.ex],geos:[
      X([[-p.fence_x-p.fence_t,0],...arc(p.hole,p),[p.W/2,0],[p.W/2,p.D],[-p.fence_x-p.fence_t,p.D]],p.mem,d.roof+p.roof_t),A.cube(p.fence_t,p.D,p.fence_h,-p.fence_x-p.fence_t,0,d.seat)]}
  ];}
  function elevation(svg,p,d){
    const r=(x,z,w,h,t)=>`<rect x="${90+3*x}" y="${285-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    const slab=(z,h,t)=>r(-p.W/2,z,p.W/2-p.hole,h,t)+r(p.hole,z,p.W/2-p.hole,h,t);
    svg.innerHTML=slab(0,p.floor_t,'--p3')+slab(d.roof,p.roof_t,'--p3')+slab(d.roof+p.roof_t,p.mem,'--p7')+
      r(-p.af/Math.sqrt(3)+d.nx,p.floor_t+d.c,2*p.af/Math.sqrt(3),p.nut_h,'--p6')+
      r(-p.shank,p.floor_t+d.lift,2*p.shank,d.bolt_l,'--p4')+r(-p.head,d.seat+d.lift,2*p.head,p.head_h,'--p4')+
      r(-p.key,d.tool,2*p.key,p.bit,'--p5')+r(-p.holder,d.tool+p.bit,2*p.holder,p.holder_l,'--p5')+
      r(p.W/2+d.kx,0,p.keeper_t,d.roof+p.roof_t,'--p1')+
      `<text x="8" y="18">T +Z ↑ nut → roof · nut exits +X →</text><text x="8" y="320">Service ${p.s.toFixed(2)} · keeper moves +X then +Y</text>`;
  }
  Atlas.run({title:'Side-entry hex trap',eyebrow:'design-library / fasteners / side-entry-hex-trap',
    blurb:'A closed roof carries the nut load. The side slot is the only way to replace the nut.',
    meta:[['Row','F3-02'],['Standard','ISO 4032 / ISO 4762 M5'],['Strength','unknown']],
    how:['Service removes the slot keeper, seats the driver from above, backs the bolt clear, then slides the nut out +X. Reverse to insert it under the roof.',
      'The near half is sectioned: roof, bore, sliding channel and three hex faces remain visible. Rear and left flats arrest torque within the fit clearance.',
      'The removable keeper stops the nut walking out. A slot narrower than the nut warns; the roof needs three walls on a 0.6 nozzle.',
      'Print floor-down; inspect bridges under the roof and watch roof peel. Metal hardware dimensions must be measured; threads are smooth envelopes.',
      'Host --p3 Overture red PETG; bolt --p4 white; driver --p5 green; receiver --p6 Anycubic clear; keeper --p1 black; bracket --p7 grey. Hardware and tool colours are display roles.'],
    public:{title:'Side-entry nut trap',eyebrow:'Moraine Works / fasteners / side-entry hex trap',blurb:'A replaceable nut under a load-bearing roof.',
      meta:[['Row','F3-02'],['Strength','unmeasured']],how:['Slide the nut through the side slot before engaging the bolt.',
        'Service takes the keeper off first, removes the bolt, and extracts the nut along the slot.',
        'The section exposes the roof bearing and the hex faces that resist rotation.',
        'Print with the floor on the bed. A weak bridge or thin roof can peel before the metal nut fails.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Keeper off; driver down; bolt up; nut out +X.'},
      {key:'slot_w',label:'Side slot width',min:7.5,max:9,step:.1,affects:'all',note:'AF8 nut needs space to slide, but excessive width loses flat bearing.'},
      {key:'roof_t',label:'Roof thickness',min:1,max:5,step:.2,affects:'all',note:'Three walls minimum with a 0.6 nozzle.'},
      {key:'clr',label:'Clearance per face',min:.1,max:.4,step:.05,affects:'all',note:'Hex and thread fit; above .3 allows rotation before bearing.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(1)+' mm to fence',d.access<3?'warn':'ok'],
      ['Slot / anti-rotation',d.flat.toFixed(2)+' mm per rear flat',d.flat<0||d.flat>.3?'warn':'ok'],
      ['Roof',p.roof_t+' mm / '+d.roofWalls.toFixed(1)+' walls',p.roof_t<3*.6?'warn':'ok'],
      ['Floor',(p.floor_t/p.nozzle).toFixed(1)+' walls','ok'],['Head → seat',d.headGap.toFixed(2)+' mm','ok'],
      ['Thread → receiver',d.c.toFixed(2)+' mm radial',d.c>.3?'warn':'ok'],['Nut → roof','0.00 mm seated; lateral extraction','ok']],
    works:{touch:[['bolt','bracket'],['bolt','nut'],['nut','host'],['host','bracket'],['keeper','host']],moves:['driver','bolt','nut','keeper'],stays:['host','bracket']},
    parts:[{n:1,name:'Sectioned host',tok:'--p3'},{n:2,name:'M5 socket bolt',tok:'--p4'},{n:3,name:'4 mm hex driver',tok:'--p5'},
      {n:4,name:'ISO 4032 nut',tok:'--p6'},{n:5,name:'Slot keeper',tok:'--p1'},{n:6,name:'Clamped bracket',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[4,3,22],span:110,theta:-1.15,phi:1.05},elevation,elevationBox:'0 0 330 340'});
})();

