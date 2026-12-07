// M06 / F4-13 — gripper standing finger, horizontal Ø4 × 6 bore; M3 SKU TBD.
// Local screw +Z is world -X: tensile pull-out → head/finger seat → insert → bore.
// YIHUA 8786D insert tip approaches from -X toward +X, then PH1 driver; first: nothing.
// Straight runs: iron 34+8 = 42 mm; M3 driver 48+18 = 66 mm; handles continue.
// Nozzle .4; flat bridge spans 4 mm; 5 mm limit is a SHOP RULE, not a datasheet.
// Default Driver access .05 mm at the installation nose: a necessary close working fit.
// The <3 mm access warning remains honest here; bridge >5 is a separate shop-rule warning.
// Choice: 20 mm block, blind 6 mm socket; transverse core/side action for moulding.
// Choice: s0 loaded reference; 0–.3 disassembles reference for an INSTALLATION REPLAY.
// .25–.6 iron approaches and presses; .6–.75 clears; .75–1 driver brings M3 home.
// Reset withdrawal is illustrative, not a claim a heat-set insert is reusable cold.
// Inactive tools park outside the fixed view; s1 holds the driver engaged on the M3.
// Choice: Ø3.9 × 5 insert in Ø4 × 6 bore; s0 recessed 1 mm, replacement flush; gaps .05.
// Joinery owns heat-set-insert-boss (vertical). Here only the horizontal bridged roof.
// Y<0 is cut away from finger and insert; flat roof and rounded bore floor are real faces.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,bridge:4,bridge_rule:5,depth:6,finger_depth:20,finger_h:38,finger_half:10,insert_l:5,start_recess:1,
    axis_h:20,insert_r:1.95,insert_id:1.55,head_r:3,head_h:2,screw_r:1.5,screw_l:5,
    iron_tip_r:1.95,iron_tip_l:4,iron_r:4,iron_l:30,tool_park:180,
    reset:8,screw_out:18,tip_r:1,bit_r:3.175,bit_l:10,
    holder_r:4.5,holder_l:8,handle_r:7,handle_l:30,bench_left:65,bench_right:24,bench_half:10,bench_t:4,
    ex:100,segments:32};
  const window=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),r=p.bridge/2;
    const reset=window(p.s,.15,.3),press=window(p.s,.4,.6),insertX=(p.start_recess-(p.start_recess+p.reset)*reset)*(1-press);
    const screwX=-p.screw_out*window(p.s,0,.15)*(1-window(p.s,.85,1));
    const screwZ=p.tool_park*window(p.s,.15,.2)*(1-window(p.s,.75,.85));
    const ironX=-p.tool_park+(p.tool_park-p.reset)*window(p.s,.25,.4)+p.reset*press-p.tool_park*window(p.s,.6,.75);
    const ironZ=p.axis_h;
    const driverX=-p.screw_out-p.head_h+p.screw_out*window(p.s,.85,1);
    const driverZ=p.axis_h+p.tool_park*(1-window(p.s,.75,.85));
    return {c,r,insertX,screwX,screwZ,ironX,ironZ,driverX,driverZ,
      access:Math.min(Math.hypot(p.head_h,r-p.tip_r),r-p.iron_tip_r,p.axis_h-p.handle_r),fit:r-p.insert_r,bridgeWalls:(p.finger_h-p.axis_h-r)/p.nozzle,
      headGap:-screwX,threadGap:p.insert_id-p.screw_r,insertGap:r-p.insert_r,ironGap:Math.abs(ironX-insertX)};
  }
  const axial=(g,x,z)=>g.rotateY(Math.PI/2).translate(x,0,z);
  function finger(p,d) {
    const pts=[[0,p.axis_h-d.r],[d.r,p.axis_h-d.r],[d.r,p.axis_h]];
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/(2*p.segments);pts.push([d.r*Math.sin(a),p.axis_h-d.r*Math.cos(a)]);}
    const lower=A.extrude(A.poly(pts.map(([y,z])=>[-z,y])),p.depth).rotateY(Math.PI/2);
    return [A.cube(p.depth,p.finger_half,p.axis_h-d.r,0,0,0),
      A.cube(p.depth,p.finger_half,p.finger_h-p.axis_h-d.r,0,0,p.axis_h+d.r),
      A.cube(p.depth,p.finger_half-d.r,2*d.r,0,d.r,p.axis_h-d.r),lower,
      A.cube(p.finger_depth-p.depth,p.finger_half,p.finger_h,p.depth,0,0)];
  }
  function pieces(p,d) {return [
    {part:1,tag:'finger / standing section with flat bridged roof',at:[0,0,0],explode:[0,0,0],geos:finger(p,d)},
    {part:2,tag:'insert / M3 brass receiver',at:[d.insertX,0,0],stage:2,jump:true,explode:[[-p.ex,0,0],[0,p.ex,0]],geos:[
      axial(ring(p.insert_r,p.insert_id,p.insert_l,0,p),0,p.axis_h)]},
    {part:3,tag:'iron / temperature-controlled insert tip and barrel',at:[d.ironX,0,d.ironZ],stage:0,explode:[[-p.ex,0,0],[0,0,p.ex]],geos:[
      axial(A.cyl(p.iron_tip_r,p.iron_tip_r,p.iron_tip_l,0,0,-p.iron_tip_l),0,0),
      axial(A.cyl(p.iron_r,p.iron_r,p.iron_l,0,0,-p.iron_tip_l-p.iron_l),0,0)]},
    {part:3,tag:'driver / PH1 M3 service tool',at:[d.driverX,0,d.driverZ],stage:0,explode:[[-p.ex,0,0],[0,0,p.ex]],geos:[
      axial(A.cyl(p.bit_r,p.tip_r,p.bit_l,0,0,-p.bit_l),0,0),
      axial(A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,-p.bit_l-p.holder_l),0,0),
      axial(A.cyl(p.handle_r,p.holder_r,p.handle_l,0,0,-p.bit_l-p.holder_l-p.handle_l),0,0)]},
    {part:4,tag:'bench / stationary support',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[
      A.cube(p.bench_left+p.bench_right,2*p.bench_half,p.bench_t,-p.bench_left,-p.bench_half,-p.bench_t)]},
    {part:5,tag:'screw / M3 head and thread',at:[d.screwX,0,d.screwZ],stage:1,jump:true,explode:[[-p.ex,0,0],[0,-p.ex,0]],geos:[
      axial(A.cyl(p.screw_r,p.screw_r,p.screw_l),0,p.axis_h),axial(A.cyl(p.head_r,p.head_r,p.head_h,0,0,-p.head_h),0,p.axis_h)]}];}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${300+3*x}" y="${160-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    svg.innerHTML=r(-p.bench_left,-p.bench_t,p.bench_left+p.bench_right,p.bench_t,'--p6')+
      r(0,0,p.depth,p.axis_h-d.r,'--p3')+r(0,p.axis_h+d.r,p.depth,p.finger_h-p.axis_h-d.r,'--p3')+
      r(p.depth,0,p.finger_depth-p.depth,p.finger_h,'--p3')+
      r(d.insertX,p.axis_h-p.insert_r,p.insert_l,p.insert_r-p.insert_id,'--p4')+
      r(d.insertX,p.axis_h+p.insert_id,p.insert_l,p.insert_r-p.insert_id,'--p4')+
      r(d.screwX,p.axis_h+d.screwZ-p.screw_r,p.screw_l,2*p.screw_r,'--p7')+
      r(d.screwX-p.head_h,p.axis_h+d.screwZ-p.head_r,p.head_h,2*p.head_r,'--p7')+
      r(d.ironX-p.iron_tip_l,d.ironZ-p.iron_tip_r,p.iron_tip_l,2*p.iron_tip_r,'--p5')+
      r(d.ironX-p.iron_tip_l-p.iron_l,d.ironZ-p.iron_r,p.iron_l,2*p.iron_r,'--p5')+
      r(d.driverX-p.bit_l,d.driverZ-p.tip_r,p.bit_l,2*p.tip_r,'--p5')+
      r(d.driverX-p.bit_l-p.holder_l-p.handle_l,d.driverZ-p.handle_r,p.holder_l+p.handle_l,2*p.handle_r,'--p5')+
      `<text x="8" y="18">← tensile load / screw axis · install →</text><text x="8" y="200">Horizontal bridge ${p.bridge.toFixed(1)} mm · shop limit ${p.bridge_rule} mm</text>`;
  }
  Atlas.run({title:'Horizontal bridged insert bore',eyebrow:'design-library / fasteners / bridged-insert-bore',
    blurb:'A standing finger bridges the roof of its horizontal insert bore. The iron presses an insert in before the M3 screw enters.',
    meta:[['Row','F4-13 / M06'],['Installer','YIHUA 8786D + insert tip'],['Insert SKU / strength','TBD / unknown']],
    how:['The loaded s0 reference has the M3 head on the finger and its thread in the insert. Stage 0 resets that reference for an installation replay; it does not claim heat-set inserts can be removed cold and reused.',
      'Stage 1 brings the YIHUA iron along the horizontal bore and presses the insert in. It withdraws out of frame before stage 2 brings in the M3 with its PH1 driver; s1 shows the driver engaged on the seated screw. Inactive tools are parked out of frame.',
      'Print the finger standing on its foot. The bore roof bridges across its own 4 mm opening. The 5 mm warning threshold is a shop rule on 0.4, not a datasheet or validated strength limit; buy and measure the M3 insert SKU and tip.',
      'The 20 mm thick finger and insert are sectioned on the bore axis, keeping the far half so the 6 mm blind socket, rounded floor and flat roof are exposed. Joinery owns <a href="/models/heat-set-insert-boss/">heat-set-insert-boss</a>, the vertical insert boss. Threads and knurls are smooth contact envelopes; no hot-air installation.',
      'Finger --p3 Overture red PETG; insert --p4 Overture white PETG; tools --p5 Overture green PETG; bench --p6 Anycubic clear PETG; screw --p7 Anycubic purple PETG. The insert is also the screw receiver. The loaded reference is recessed 1 mm; the replacement is installed flush. The narrow installation nose necessarily triggers the 3 mm access warning.'],
    public:{title:'Bridge a horizontal insert bore',eyebrow:'Moraine Works / fasteners / bridged insert bore',blurb:'Print orientation changes the roof above an insert.',
      meta:[['Bore','nominal Ø4 × 6 mm'],['Strength','unmeasured']],how:['The standing finger exposes a horizontal bore with a flat bridged roof.',
        'Service resets the loaded reference for an installation replay, presses the insert with an iron, clears the iron out of view, then seats the M3 screw with its driver. The finger and insert are cut along the bore axis to expose the blind socket. Reset is not a reusable-insert claim.',
        'Print the finger upright and inspect bridge sag. The span threshold is a shop rule; confirm dimensions against the purchased insert and installer tip.',
        'The <a href="/models/heat-set-insert-boss/">heat-set-insert-boss</a> model covers the vertical orientation. Here colours identify finger, insert, tools, supporting bench and screw.']},
    params:P,controls:[{key:'s',label:'Service / installation replay',min:0,max:1,step:.01,affects:'all',note:'Loaded reference → reset → iron presses → iron out of view → driver seats M3.'},
      {key:'bridge',label:'Horizontal bridge span',min:4,max:6,step:.2,unit:' mm',affects:'all',note:'5 mm is a shop rule on 0.4; widening also loosens the fixed insert.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm at iron nose / bore mouth (working fit)',d.access<3?'warn':'ok'],
      ['Bridge span',p.bridge.toFixed(1)+' mm; '+p.bridge_rule+' mm shop rule on 0.4',p.bridge>p.bridge_rule?'warn':'ok'],
      ['Insert → bore',d.insertGap.toFixed(2)+' mm radial',d.insertGap>p.clr?'warn':'ok'],
      ['Roof',d.bridgeWalls.toFixed(1)+' walls on 0.4',d.bridgeWalls<2?'warn':'ok'],
      ['Head → finger',d.headGap.toFixed(2)+' mm axial','ok'],['Thread → insert',d.threadGap.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','finger'],['screw','insert'],['insert','finger'],['finger','bench'],{a:'iron',b:'insert',s:.6}],
      moves:['iron','driver','screw','insert'],stays:['finger','bench']},
    parts:[{n:1,name:'Standing sectioned finger',tok:'--p3'},{n:2,name:'M3 brass insert / receiver',tok:'--p4'},
      {n:3,name:'YIHUA iron and PH1 driver',tok:'--p5',qty:2},{n:4,name:'Bench',tok:'--p6'},
      {n:5,name:'M3 screw',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[-18,0,18],span:96,theta:-1.9,phi:1.3},elevation,elevationBox:'0 0 380 220'});
})();
