// M08 / F4-08 — TUF upright root-fillet defect; three-gusset boss coupon.
// Tension +Z: head → boss seat → floor; gussets carry bending, annulus carries hoop.
// ISO 8764 PH2, F4-01 cone from +Z toward -Z; run 70 mm; first: nothing.
// Nozzle .4; floor/ribs 3 mm = 7.5 walls; exterior fillet 6 mm = 15 walls.
// Default access 3.25 mm at seat; raised rib_h blocks; driver halts before collision.
// Draft Y, undercut N, side action N; the handle continues beyond its 30 mm stub.
// Choice: boxes make stepped gussets and a stepped stand-in for a root fillet, ABOVE floor.
// fillet=missing reproduces the square-root TUF defect; no hidden volume claims a fillet.
// Head gap 0; thread/receiver .20 radial. Smooth thread; torque and pull-out unknown.
// Boss legitimately solid around its bore; the near half is sectioned for inspection.
// Choice: close root/access view crops the parked handle; full service restores the overview.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,inspection:'root and access',close_view:1,fillet:'present',has_fillet:1,fillet_r:6,steps:3,
    floor:3,base:42,boss_r:5.5,boss_h:12,rib_h:10,rib_t:3,rib_inner:5,rib_run:12,
    shaft_r:2.05,head_r:4,head_h:3,engage:10,tip_r:1,bit_r:3.175,bit_l:10,
    holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,park:46,travel:28,ex:85,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function radius(z,p) {if(z<0)return 0;if(z<p.bit_l)return p.tip_r+(p.bit_r-p.tip_r)*z/p.bit_l;
    if(z<p.bit_l+p.holder_l)return p.holder_r;return Math.min(p.handle_r,p.holder_r+(p.handle_r-p.holder_r)*(z-p.bit_l-p.holder_l)/p.handle_l);}
  function derive(p) {
    const c=Math.max(.05,p.clr),b=p.shaft_r+c,seat=p.floor+p.boss_h,top=seat+p.head_h;
    const z=p.floor+p.rib_h-top,edge=p.rib_inner;
    const access=Math.min(Math.hypot(p.head_h,b-p.tip_r),z<0?Math.hypot(edge-p.tip_r,-z):edge-radius(z,p));
    let stop=0;for(let h=0;h<=p.bit_l+p.holder_l+p.handle_l;h+=.1)
      if(radius(h,p)>edge-c){stop=Math.max(0,p.floor+p.rib_h-top-h+c);break;}
    const lift=access<=0?0:p.travel*win(p.s,.7,1);
    return {c,b,seat,top,access,lift,tool:Math.max(stop,p.park*(1-win(p.s,.3,.7)))+lift,
      headGap:lift,threadGap:c,rim:(p.boss_r-b)/p.nozzle,floorWalls:p.floor/p.nozzle};
  }
  function pieces(p,d) {
    const host=[ring(p.base/2,d.b,p.floor,0,p),ring(p.boss_r,d.b,p.boss_h,p.floor,p)];
    for(const angle of [0,Math.PI/2,Math.PI]) {
      for(let i=0;i<p.steps;i++)host.push(A.cube(p.rib_run/p.steps,p.rib_t,p.rib_h*(p.steps-i)/p.steps,
        p.rib_inner+i*p.rib_run/p.steps,-p.rib_t/2,p.floor).rotateZ(angle));
      if(p.has_fillet)for(let i=0;i<p.steps;i++)for(const sign of [-1,1]) {
        const width=p.fillet_r*(p.steps-i)/p.steps;
        host.push(A.cube(p.rib_run,width,p.fillet_r/p.steps,p.rib_inner,
          sign>0?p.rib_t/2:-p.rib_t/2-width,p.floor+i*p.fillet_r/p.steps).rotateZ(angle));
      }
    }
    // Rear half-floor plus the two front rib feet keeps all gussets physically rooted.
    host.push(A.cube(p.base/2-p.rib_inner,p.rib_t/2+p.fillet_r,p.floor,p.rib_inner,-p.rib_t/2-p.fillet_r,0),
      A.cube(p.base/2-p.rib_inner,p.rib_t/2+p.fillet_r,p.floor,-p.base/2,-p.rib_t/2-p.fillet_r,0));
    return [{part:1,tag:'host / sectioned boss floor gussets and exterior roots',geos:host,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'screw / head and thread',at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
        A.cyl(p.shaft_r,p.shaft_r,p.engage+d.seat,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,d.seat)]},
      {part:3,tag:'driver / PH2 cone holder handle',at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
        A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
        A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)]},
      {part:4,tag:'receiver / thread bore beneath floor',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(p.base/2,d.b,p.engage,-p.engage,p)]}];
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${150+3*x}" y="${330-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    let out='';for(const sign of [-1,1]){out+=r(sign<0?-p.base/2:d.b,0,p.base/2-d.b,p.floor,'--p3')+
      r(sign<0?-p.boss_r:d.b,p.floor,p.boss_r-d.b,p.boss_h,'--p3')+r(sign<0?-p.base/2:d.b,-p.engage,p.base/2-d.b,p.engage,'--p6');
      for(let i=0;i<p.steps;i++)out+=r(sign<0?-p.rib_inner-(i+1)*p.rib_run/p.steps:p.rib_inner+i*p.rib_run/p.steps,p.floor,p.rib_run/p.steps,p.rib_h*(p.steps-i)/p.steps,'--p3');}
    svg.innerHTML=out+r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+d.seat,'--p4')+r(-p.head_r,d.seat+d.lift,2*p.head_r,p.head_h,'--p4')+
      `<polygon points="${[-1,1].flatMap(sign=>{const zs=[0,p.bit_l,p.bit_l+p.holder_l,p.bit_l+p.holder_l+p.handle_l];return (sign<0?zs:zs.reverse()).map(z=>`${150+sign*radius(z,p)*3},${330-(d.top+d.tool+z)*3}`);}).join(' ')}" fill="var(--p5)"/>`+
      `<text x="8" y="18">T +Z ↑ · bending → gusset roots</text><text x="8" y="382">Fillet ${p.fillet} · access ${d.access.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Ribbed boss',eyebrow:'design-library / fasteners / ribbed-boss',
    blurb:'Three gussets carry the root load. The exterior root must exist, and the driver cone must remain empty.',
    meta:[['Row','F4-08 / M08'],['Seed','TUF missing exterior fillet'],['Torque / pull-out','unknown']],
    how:['The TUF page claimed a fillet while fillet_x landed inside the slab. Choose missing to reproduce that square-root defect.',
      'Present adds a real exterior stepped stack above the floor beside each gusset. In the close view, switch present/missing to inspect the roots; set Service to 0.70 to inspect the seated driver clearance. These steps stand in for a fillet, not a smooth radius.',
      'Raise rib_h: the nearest rib approaches the driver cone, warns below 3 mm and eventually blocks it. A blocked tool stops before contact; the screw stays seated.',
      'Service lowers the driver and backs the screw out. Print the floor on the bed; inspect root peel and annular hoop split. Smooth screw threads are display envelopes.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; driver --p5 Overture green PETG; receiver --p6 Anycubic clear PETG. Print these teaching roles separately to expose the bores.'],
    public:{title:'Ribs, roots and tool access',eyebrow:'Moraine Works / fasteners / ribbed boss',blurb:'A fillet must occupy the exterior root, and a rib must leave room for the tool.',
      meta:[['Test','geometry coupon'],['Strength','unknown']],how:['The missing choice reproduces a claimed fillet that did not exist outside the floor.',
        'The present choice builds exterior steps as a stand-in for a fillet. Compare present/missing in the close view; set Service to 0.70 to inspect seated tool clearance. Full service view shows the entire tool travel.',
        'Tall ribs obstruct the tool. The moving driver stops before collision, leaving the screw seated when access is blocked.',
        'Print floor down and inspect root peel and hoop splitting. Distinct part colours identify host, screw, tool and receiver.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'First nothing; approach .3–.7, screw out .7–1 if accessible.'},
      {type:'choice',key:'inspection',label:'Inspection view',options:[{label:'root and access',set:{close_view:1}},{label:'full service',set:{close_view:0}}],affects:'all',note:'Close section for exterior roots and seated cone; overview for the full tool travel.'},
      {type:'choice',key:'fillet',label:'Exterior root fillet',options:[{label:'present',set:{has_fillet:1}},{label:'missing',set:{has_fillet:0}}],affects:'all',note:'Removes only the exterior stepped root volume.'},
      {key:'rib_h',label:'Rib height',min:8,max:48,step:1,unit:' mm',affects:'all',note:'Higher gussets enter the seated driver cone.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by rib':d.access.toFixed(2)+' mm to nearest host feature',d.access<3?'warn':'ok'],
      ['Exterior root',p.has_fillet?'present — stepped fillet':'MISSING — square root',p.has_fillet?'ok':'warn'],
      ['Rim',d.rim.toFixed(1)+' walls on 0.4',d.rim<2?'warn':'ok'],['Floor',d.floorWalls.toFixed(1)+' walls on 0.4',d.floorWalls<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','host'],['screw','receiver'],['host','receiver']],moves:['driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Boss floor and three gussets',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},
      {n:3,name:'F4-01 PH2 driver',tok:'--p5'},{n:4,name:'Thread receiver',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:p=>p.close_view?{center:[0,0,18],span:55,theta:-1.2,phi:1.22}:
      {center:[0,0,42],span:133,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 400'});
})();
