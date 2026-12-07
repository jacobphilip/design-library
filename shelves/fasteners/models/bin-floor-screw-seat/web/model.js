// M10 / F4-14 — TUF v4 #8 bin-floor seat, the screw relocation that deleted the channel.
// Tension +Z: head → well floor → bench; wood thread carries the joint load.
// ISO 8764 PH2 / F4-01 envelope from +Z toward -Z; run 72 mm; first: empty that bin.
// Nozzle .4; floor 4 mm = 10 walls, bin walls 3 mm = 7.5 walls.
// Empty-bin default access 3.20 mm; loaded prerequisite blocks. bin_w=13 warns at .35 mm.
// Draft Y, undercut N, side action N. Handle continues beyond the displayed 30 mm.
// Choice: flat-bottom #8 wells; 6 mm pocket radii, 16 mm spacing, 2 mm ligament.
// Spacing minimum 12.1 mm retains a real .1 mm ligament and teaches the .5 mm tangency band.
// Section removes -Y bin wall; first well is sectioned, second pocket remains a real hole.
// Contents lift, then slide aside in stage 0; tool waits clear of that path until stage 1.
// Head gap 0, thread gap .20 radial; smooth threads, torque/pull-out unknown.
// Bench section retains bore lands and a connecting rail; pocket ligament may be below 2 mm.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,bin_w:18.7,bin_d:38,bin_h:32,wall:3,floor:4,well_h:6,
    pocket_r:6,pocket_spacing:16,shaft_r:2.05,head_r:4,head_h:3,engage:10,bench_extra:4,
    contents_h:12,contents_lift:30,contents_side:42,tool_side:-30,
    tip_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,
    park:48,travel:24,ex:105,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function radius(z,p) {if(z<0)return 0;if(z<p.bit_l)return p.tip_r+(p.bit_r-p.tip_r)*z/p.bit_l;
    if(z<p.bit_l+p.holder_l)return p.holder_r;return Math.min(p.handle_r,p.holder_r+(p.handle_r-p.holder_r)*(z-p.bit_l-p.holder_l)/p.handle_l);}
  // A notch in the OUTER contour sections the first opening; the second hole is interior.
  function plate(p,r,w,depth,h,z) {
    const pts=[[-w/2,0],[-r,0]];
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    pts.push([w/2,0],[w/2,depth],[-w/2,depth]);const shape=A.poly(pts);
    shape.holes.push(A.poly(Array.from({length:2*p.segments},(_,i)=>{const a=i*Math.PI/p.segments;return [r*Math.cos(a),p.pocket_spacing+r*Math.sin(a)];})));
    return A.extrude(shape,h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),b=p.shaft_r+c,top=p.floor+p.head_h,binTop=p.floor+p.bin_h;
    const emptyAccess=Math.min(p.bin_w/2-radius(binTop-top,p),p.pocket_r-radius(p.floor+p.well_h-top,p));
    const cx=p.contents_side*win(p.s,.18,.3),cz=p.contents_lift*win(p.s,0,.18),cw=p.bin_w-2*c;
    const contentEdge=Math.hypot(Math.max(0,Math.abs(cx)-cw/2),c);
    const contentsMargin=contentEdge-radius(p.floor+p.well_h+c+cz+p.contents_h-top,p);
    const access=Math.min(emptyAccess,contentsMargin),lift=emptyAccess<=0?0:p.travel*win(p.s,.7,1);
    return {c,b,top,binTop,emptyAccess,access,cx,cz,cw,lift,tool:p.park*(1-win(p.s,.45,.7))+lift,
      tx:p.tool_side*(1-win(p.s,.3,.45)),ligament:p.pocket_spacing-2*p.pocket_r,
      headGap:lift,threadGap:c,floorWalls:p.floor/p.nozzle,rim:p.wall/p.nozzle};
  }
  function pieces(p,d) {
    const width=p.bin_w+2*p.wall;
    return [{part:1,tag:'host / sectioned bin walls wells and floor',at:[0,0,0],explode:[0,0,0],geos:[
      plate(p,d.b,width,p.bin_d+p.wall,p.floor,0),plate(p,p.pocket_r,p.bin_w,p.bin_d,p.well_h,p.floor),
      A.cube(p.wall,p.bin_d+p.wall,p.bin_h,-width/2,0,p.floor),A.cube(p.wall,p.bin_d+p.wall,p.bin_h,p.bin_w/2,0,p.floor),
      A.cube(p.bin_w,p.wall,p.bin_h,-p.bin_w/2,p.bin_d,p.floor)]},
      {part:2,tag:'screw / #8 head and bench thread',at:[0,0,d.lift],jump:true,stage:2,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
        A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
      {part:3,tag:'driver / PH2 cone holder handle',at:[d.tx,0,d.tool],stage:1,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
        A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
        A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)]},
      {part:4,tag:'receiver / bench and thread bores',at:[0,0,0],stage:3,explode:[0,0,-p.ex],
        geos:[A.extrude(A.arcSector(p.pocket_r,d.b,0,Math.PI),p.engage,-p.engage),
          A.tube(p.pocket_r,d.b,p.engage).translate(0,p.pocket_spacing,-p.engage),
          A.cube(p.bench_extra/2,p.pocket_spacing,p.engage,-p.pocket_r,0,-p.engage)]},
      {part:5,tag:'contents / first empty that bin',at:[d.cx,0,d.cz],stage:0,explode:[[0,0,p.contents_lift],[p.ex,0,0]],geos:[
        A.cube(d.cw,p.bin_d-2*d.c,p.contents_h,-d.cw/2,d.c,p.floor+p.well_h+d.c)]}];
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${150+2.5*x}" y="${300-2.5*(z+h)}" width="${2.5*w}" height="${2.5*h}" fill="var(${t})"/>`;
    let out='';for(const sign of [-1,1])out+=r(sign<0?-p.bin_w/2-p.wall:d.b,0,p.bin_w/2+p.wall-d.b,p.floor,'--p3')+
      r(sign<0?-p.bin_w/2:-p.pocket_r+2*p.pocket_r,p.floor,p.bin_w/2-p.pocket_r,p.well_h,'--p3')+
      r(sign<0?-p.bin_w/2-p.wall:p.bin_w/2,p.floor,p.wall,p.bin_h,'--p3')+
      r(sign<0?-p.pocket_r:d.b,-p.engage,p.pocket_r-d.b,p.engage,'--p6');
    svg.innerHTML=out+r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      r(d.cx-d.cw/2,p.floor+p.well_h+d.c+d.cz,d.cw,p.contents_h,'--p1')+
      `<polygon points="${[-1,1].flatMap(sign=>{const zs=[0,p.bit_l,p.bit_l+p.holder_l,p.bit_l+p.holder_l+p.handle_l];return (sign<0?zs:zs.reverse()).map(z=>`${150+(d.tx+sign*radius(z,p))*2.5},${300-(d.top+d.tool+z)*2.5}`);}).join(' ')}" fill="var(--p5)"/>`+
      `<text x="8" y="18">T +Z ↑ · first: empty that bin</text><text x="8" y="346">Empty cone ${d.emptyAccess.toFixed(2)} mm · pocket ligament ${d.ligament.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Bin-floor screw seat',eyebrow:'design-library / fasteners / bin-floor-screw-seat',
    blurb:'The TUF v4 fix puts the screw in an accessible bin floor. The bin must be emptied before the driver can use that space.',
    meta:[['Row','F4-14 / M10'],['Prerequisite','first: empty that bin'],['Torque / pull-out','unknown']],
    how:['First: empty that bin. Stage 0 lifts the plain contents block above the rim and moves it aside. Stage 1 brings the driver over the opening and down; stage 2 backs the screw out.',
      'The TUF v4 fix moved the screw into a bin floor and deleted the structural driver channel. A #8 passes through the printed seat into the bench; smooth thread geometry stands in for the wood engagement.',
      'The empty-bin cone margin is 3.2 mm at defaults. The live Driver access readout includes the contents until they clear the swept cone. Narrow bin_w to spend that margin.',
      'The second real pocket has its own bore. Pocket spacing within 0.5 mm of tangency warns: the TUF Simple: no defect. The slider keeps a positive ligament so holes never become overlapping fake solids.',
      'Print floor down with the bin open upward; inspect the solid seat and pocket ligament. The near wall is sectioned for viewing, not a proposed missing wall in service.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; tool --p5 Overture green PETG; bench --p6 Anycubic clear PETG; contents --p1 Anycubic brown PETG. Separate the contents so the prerequisite can actually leave.'],
    public:{title:'An accessible screw in a bin floor',eyebrow:'Moraine Works / fasteners / bin floor screw seat',blurb:'Moving the screw can remove the need for a permanent access channel.',
      meta:[['Prerequisite','empty the bin'],['Empty margin','3.2 mm at defaults']],how:['Empty the bin first. Service lifts and removes the contents before positioning the driver and withdrawing the screw.',
        'A section exposes two real pockets, the first seated screw and the bench receiver. The screw thread is a smooth engagement envelope.',
        'The live clearance includes remaining contents. Once they leave, the bin walls set the cone margin.',
        'Pocket ligaments within 0.5 mm of tangency warn. Print floor down and inspect that material; distinct colours identify each service role.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0–.3 empty bin; .3–.7 position and seat driver; .7–1 withdraw screw.'},
      {key:'bin_w',label:'Bin inside width',min:13,max:26,step:.1,unit:' mm',affects:'all',note:'Sets the nearest side wall and cone clearance.'},
      {key:'pocket_spacing',label:'Pocket centre spacing',min:12.1,max:20,step:.1,unit:' mm',affects:'all',note:'Warn when the two radius-6 pockets approach tangency within 0.5 mm.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED — first: empty that bin':d.access.toFixed(2)+' mm to nearest wall / contents',d.access<3?'warn':'ok'],
      ['Empty-bin margin',d.emptyAccess.toFixed(2)+' mm',d.emptyAccess<3?'warn':'ok'],['Pocket tangency',d.ligament.toFixed(2)+' mm ligament'+(d.ligament<=.5?' — Simple: no':''),d.ligament<=.5?'warn':'ok'],
      ['Floor / rim',d.floorWalls.toFixed(1)+' / '+d.rim.toFixed(1)+' walls on 0.4',Math.min(d.floorWalls,d.rim)<2?'warn':'ok'],
      ['Head → floor gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → bench',d.threadGap.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','host'],['screw','receiver'],['host','receiver']],moves:['contents','driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Sectioned bin and two wells',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},{n:3,name:'F4-01 PH2 driver',tok:'--p5'},
      {n:4,name:'Bench receiver',tok:'--p6'},{n:5,name:'Bin contents prerequisite',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,14,40],span:140,theta:-1.15,phi:1.05},elevation,elevationBox:'0 0 370 365'});
})();
