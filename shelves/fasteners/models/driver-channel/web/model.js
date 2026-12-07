// M11 / F4-15 — TUF v2 14 mm channel through a 25 mm structural block.
// Row has no joint load: channel is a patch. Coupon T+Z: head → floor → bench thread.
// ISO 8764 PH2 / F4-01 cone from +Z; chosen 21 mm slim extension, run 114 mm; first: nothing.
// Nozzle .4; floor 3 mm = 7.5 walls; at 14 mm, block cheeks 5.5 mm = 13.75 walls.
// Default channel_w=14 shows service working, access 3 mm including head withdrawal.
// Close to 0: the intact block sits on the axis and blocks tool; motion stops before contact.
// Draft Y, undercut N, side action N. Handle continues beyond the first 30 mm.
// Choice: long slim extension keeps the inherited full cone above the 25 mm block.
// Power-brick lead uses a parallel lane in the same slot; too narrow parks it behind block.
// Section away -Y; block pieces MISS the channel. No dark-box subtraction.
// Head/seat gap 0; thread/receiver gap .20. Smooth thread, torque/pull-out unknown.
// Bench is legitimately solid around its bore; the channel removes structural material.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,channel_w:14,block:25,block_z:8,post_w:3,floor:3,foot_r:20,shaft_r:2.05,
    head_r:4,head_h:3,engage:10,extension:21,lead_r:1,lead_y:9,lead_park:17,
    tip_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,
    park:38,travel:45,ex:105,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function radius(z,p) {if(z<0)return 0;if(z<p.extension)return p.tip_r;z-=p.extension;
    if(z<p.bit_l)return p.tip_r+(p.bit_r-p.tip_r)*z/p.bit_l;if(z<p.bit_l+p.holder_l)return p.holder_r;
    return Math.min(p.handle_r,p.holder_r+(p.handle_r-p.holder_r)*(z-p.bit_l-p.holder_l)/p.handle_l);}
  function derive(p) {
    const c=Math.max(.05,p.clr),b=p.shaft_r+c,top=p.floor+p.head_h,blockTop=p.block_z+p.block;
    const cone=p.channel_w/2-radius(blockTop-top,p),withdraw=p.channel_w/2-p.head_r,lead=p.channel_w/2-p.lead_r;
    const access=Math.min(cone,withdraw,lead),cheek=(p.block-p.channel_w)/2;
    let stop=0;for(let z=0;z<=p.extension+p.bit_l+p.holder_l+p.handle_l;z+=.1)
      if(radius(z,p)>p.channel_w/2-c){stop=Math.max(0,blockTop-top-z+c);break;}
    const lift=access<=0?0:p.travel*win(p.s,.7,1);
    return {c,b,top,blockTop,cone,withdraw,lead,access,cheek,lift,
      tool:Math.max(stop,p.park*(1-win(p.s,.3,.7)))+lift,leadY:lead<c?p.lead_park:p.lead_y,
      headGap:lift,threadGap:c,floorWalls:p.floor/p.nozzle,rim:cheek/p.nozzle};
  }
  function pieces(p,d) {return [
    {part:1,tag:'host / structural block through-channel and seat floor',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.foot_r,d.b,p.floor,0,p),A.cube(d.cheek,p.block/2,p.block,-p.block/2,0,p.block_z),
      A.cube(d.cheek,p.block/2,p.block,p.channel_w/2,0,p.block_z),
      A.cube(p.post_w,p.block/2,p.block_z-p.floor,-p.block/2,0,p.floor),
      A.cube(p.post_w,p.block/2,p.block_z-p.floor,p.block/2-p.post_w,0,p.floor)]},
    {part:2,tag:'screw / head and thread',at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
    {part:3,tag:'driver / extension cone holder handle',at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(p.tip_r,p.tip_r,p.extension,0,0,d.top),A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top+p.extension),
      A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.extension+p.bit_l),
      A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.extension+p.bit_l+p.holder_l)]},
    {part:4,tag:'receiver / bench thread bore',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(p.foot_r,d.b,p.engage,-p.engage,p)]},
    {part:5,tag:'lead / power-brick cable in parallel lane',at:[0,d.leadY,0],stage:0,explode:[[0,0,p.ex],[0,p.ex,0]],
      geos:[A.cyl(p.lead_r,p.lead_r,d.blockTop-p.floor,0,0,p.floor)]}];}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${155+2.6*x}" y="${305-(z+h)*2.6}" width="${w*2.6}" height="${h*2.6}" fill="var(${t})"/>`;
    let out='';for(const sign of [-1,1])out+=r(sign<0?-p.foot_r:d.b,0,p.foot_r-d.b,p.floor,'--p3')+
      r(sign<0?-p.block/2:p.channel_w/2,p.block_z,d.cheek,p.block,'--p3')+
      r(sign<0?-p.foot_r:d.b,-p.engage,p.foot_r-d.b,p.engage,'--p6');
    svg.innerHTML=out+r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      `<polygon points="${[-1,1].flatMap(sign=>{const zs=[0,p.extension,p.extension+p.bit_l,p.extension+p.bit_l+p.holder_l,p.extension+p.bit_l+p.holder_l+p.handle_l];return (sign<0?zs:zs.reverse()).map(z=>`${155+sign*radius(z,p)*2.6},${305-(d.top+d.tool+z)*2.6}`);}).join(' ')}" fill="var(--p5)"/>`+
      `<text x="8" y="18">T +Z ↑ through seat · channel is the patch</text><text x="8" y="350">${p.channel_w} mm opening · ${d.access<=0?'BLOCKED':d.access.toFixed(2)+' mm service margin'}</text>`;
  }
  Atlas.run({title:'Driver channel',eyebrow:'design-library / fasteners / driver-channel',
    blurb:'Close the channel to put a structural block on the screw axis. Open it to 14 mm and the driver, screw and cable have a route.',
    meta:[['Row','F4-15 / M11'],['Seed','TUF v2 channel'],['Load rating','unknown']],
    how:['Start at the working 14 mm patch, then close channel_w to 0. The intact 25 mm block blocks the axis. Service halts before a collision; blocked screws remain seated.',
      'The full F4-01 cone is reused above a chosen 21 mm slim bit extension. The power-brick lead occupies a separate lane in the same channel; an undersized channel parks the lead outside.',
      'Driver access includes the seated cone, the lead and full screw-head withdrawal. A bit that fits is insufficient if the head cannot come back through the opening.',
      'v3/v4 deleted the channel by moving the screw to F4-14, bin-floor-screw-seat. A permanent hole through a structural block is the patch, not the fix.',
      'Print floor down and inspect the remaining cheeks. The near half is sectioned; every block primitive misses the channel. Threads are smooth envelopes; no structural rating is known.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; tool --p5 Overture green PETG; bench --p6 Anycubic clear PETG; cable --p7 Anycubic purple PETG. Separate roles make the shared access route visible.'],
    public:{title:'A channel is an access patch',eyebrow:'Moraine Works / fasteners / driver channel',blurb:'Tool clearance can consume material that a structural feature was meant to keep.',
      meta:[['Opening','0–14 mm'],['Better layout','F4-14 bin-floor screw seat']],how:['At zero opening the structural block obstructs the axis; at 14 mm the extended tool and screw can pass.',
        'A separate cable lane shares the channel. The margin includes the tool, cable and screw-head withdrawal, and obstructed motion stops before contact.',
        'v3/v4 deleted this channel by moving the screw to F4-14. A permanent hole through a structural block is the patch, not the fix.',
        'Print floor down and inspect the remaining cheeks. The section and distinct colours expose the host, screw, tool, receiver and cable.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Driver passes through the channel, then the screw backs out if the whole route fits.'},
      {key:'channel_w',label:'Through-channel width',min:0,max:14,step:.25,unit:' mm',affects:'all',note:'0 intact and blocked; 14 clears the driver, screw head and lead.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED — '+(d.cone<=0?'cone hits block':'head cannot withdraw'):d.access.toFixed(2)+' mm including withdrawal',d.access<3?'warn':'ok'],
      ['Cone alone',d.cone.toFixed(2)+' mm',d.cone<3?'warn':'ok'],['Lead lane',d.lead<d.c?'parked outside — channel too narrow':d.lead.toFixed(2)+' mm margin',d.lead<d.c?'warn':'ok'],
      ['Rim / floor',d.rim.toFixed(2)+' / '+d.floorWalls.toFixed(1)+' walls on 0.4',Math.min(d.rim,d.floorWalls)<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','host'],['screw','receiver'],['lead','host']],moves:['driver','screw'],stays:['host','receiver','lead']},
    parts:[{n:1,name:'25 mm block and seat floor',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},
      {n:3,name:'Extended F4-01 PH2 driver',tok:'--p5'},{n:4,name:'Bench receiver',tok:'--p6'},{n:5,name:'Power-brick lead',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,4,42],span:135,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 355 370'});
})();
