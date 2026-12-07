// F3-04 — 20-series M5 hammer nut, Misumi HNTT / OpenBuilds family; illustrative profile, not a SKU drawing.
// Choice: 14 × 6 × 4 chamfered hammer, 7 mm slot, 0.5 mm entry bevel, 3 mm lips; no end cap.
// T +Z: nut ears bear on lip undersides; bolt head bears on lip tops. Q: ear end flats meet channel sides at clr.
// Driver: ISO 4762 M5 / 4 mm hex bit from +Z, 18 mm straight bit; holder and 16 mm handle shown, continues.
// Service .3–.6 driver seats; .6–.78 bolt clears; .78–.82 nut drops 1 mm; .82–.9 turns 90°; .9–1 lifts and tilts 15°.
// Reverse inserts through the locally bevelled slot, turns across it and draws up; no end-slide substitute.
// Nozzle .6: lips 3 mm = 5 walls; minimum 3 walls. Floor 2 mm, channel side 3 mm.
// Access default 3.18 mm to lip entry / 5 mm to fence; slot extremes warn if entry or bearing is lost.
// Draft Y along slot, undercut Y at lips, side action Y. Print floor-down; lip peel strength unknown.
// Host sectioned on +Y; complete nut shows both ears. Bolt and nut threads omitted; smooth bore at clr.
// Service and nut angle are rigid transforms; slot, lip and chamfer controls change dimensions. See joinery A5-13 for rail joint.
(function(){
  const A=Atlas,P={s:0,clr:.2,nozzle:.6,nut_l:14,nut_w:6,nut_h:4,corner:2,slot_w:7,lip_t:3,entry_chamfer:.5,
    floor:2,lower:1,wall:3,D:16,shank:2.5,head:4.25,head_h:5,key:2.31,socket:2.5,bit:18,holder:4.5,holder_l:8,
    handle:15,handle_l:16,flare:6,fence_x:20,fence_t:3,fence_h:60,park:10,travel:45,nut_travel:19,tilt:15,ex:85,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const X=(pts,h,z=0)=>A.extrude(A.poly(pts),h,z);
  function derive(p){
    const c=Math.max(.05,p.clr),cavity=p.nut_l/2+c,under=p.floor+p.lower+p.nut_h,top=under+p.lip_t,
      lift=p.travel*win(p.s,.6,.78),drop=p.lower*win(p.s,.78,.82),nz=-drop+p.nut_travel*win(p.s,.9,1),
      angle=Math.PI/2*win(p.s,.82,.9),tilt=p.tilt*Math.PI/180*win(p.s,.96,1),
      tip=top+p.head_h-p.socket+c,access=Math.min(p.fence_x-p.handle,Math.hypot(Math.max(0,p.slot_w/2+p.entry_chamfer-p.key),tip-top));
    return {c,cavity,under,top,lift,nz,angle,tilt,tip,access,tool:tip+p.park*(1-win(p.s,.3,.6))+lift,
      overlap:(p.nut_l-p.slot_w)/2,entry:(p.slot_w-p.nut_w)/2,wall:p.wall/p.nozzle,
      bolt_l:top-p.floor-p.lower,lipWalls:p.lip_t/p.nozzle};
  }
  function pieces(p,d){
    const xo=d.cavity+p.wall,si=p.slot_w/2,l=p.nut_l/2,w=p.nut_w/2,k=p.corner;
    const nut=A.poly([[-l,-w+k],[-l+k,-w],[l-k,-w],[l,-w+k],[l,w-k],[l-k,w],[-l+k,w],[-l,w-k]]);
    nut.holes.push(A.circ(p.shank+d.c));
    const ng=A.extrude(nut,p.nut_h,-p.nut_h/2).rotateZ(d.angle).rotateY(d.tilt).translate(0,0,p.floor+p.lower+p.nut_h/2);
    const lip=(pts)=>X(pts,p.D).rotateX(Math.PI/2).translate(0,p.D,0);
    return [
      {part:1,tag:'host / sectioned T-slot rail lips and fence',at:[0,0,0],explode:[0,0,0],geos:[
        A.cube(2*xo,p.D,p.floor,-xo,0,0),A.cube(p.wall,p.D,d.under-p.floor,-xo,0,p.floor),
        A.cube(p.wall,p.D,d.under-p.floor,d.cavity,0,p.floor),
        lip([[-xo,d.under],[-si,d.under],[-si,d.top-p.entry_chamfer],[-si-p.entry_chamfer,d.top],[-xo,d.top]]),
        lip([[si,d.under],[xo,d.under],[xo,d.top],[si+p.entry_chamfer,d.top],[si,d.top-p.entry_chamfer]]),
        A.cube(p.fence_x+p.fence_t-xo,p.D,p.floor,-p.fence_x-p.fence_t,0,0),
        A.cube(p.fence_t,p.D,p.fence_h,-p.fence_x-p.fence_t,0,p.floor)]},
      {part:2,tag:'bolt / socket head bearing on slot lips',at:[0,0,d.lift],stage:1,jump:true,explode:[0,0,p.ex],geos:[
        A.cyl(p.shank,p.shank,d.bolt_l,0,0,p.floor+p.lower),A.cyl(p.head,p.head,p.head_h-p.socket,0,0,d.top),
        A.tube(p.head,p.key+d.c,p.socket,0,0,d.top+p.head_h-p.socket)]},
      {part:3,tag:'driver / bit holder and continuing handle',at:[0,0,d.tool],stage:0,explode:[0,0,2*p.ex],geos:[
        A.cyl(p.key,p.key,p.bit),A.cyl(p.holder,p.holder,p.holder_l,0,0,p.bit),
        A.cyl(p.holder,p.handle,p.flare,0,0,p.bit+p.holder_l),A.cyl(p.handle,p.handle,p.handle_l-p.flare,0,0,p.bit+p.holder_l+p.flare)]},
      {part:4,tag:'nut / hammer ears and M5 thread',at:[0,0,d.nz],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[ng]}
    ];
  }
  function elevation(svg,p,d){
    const r=(x,z,w,h,t)=>`<rect x="${110+3*x}" y="${310-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    const hw=(p.nut_l*Math.cos(d.angle)+p.nut_w*Math.sin(d.angle))/2;
    svg.innerHTML=r(-d.cavity-p.wall,0,2*(d.cavity+p.wall),p.floor,'--p3')+
      r(-d.cavity-p.wall,p.floor,p.wall,d.under-p.floor,'--p3')+r(d.cavity,p.floor,p.wall,d.under-p.floor,'--p3')+
      r(-d.cavity-p.wall,d.under,d.cavity+p.wall-p.slot_w/2,p.lip_t,'--p3')+r(p.slot_w/2,d.under,d.cavity+p.wall-p.slot_w/2,p.lip_t,'--p3')+
      r(-hw,p.floor+p.lower+d.nz,2*hw,p.nut_h,'--p6')+r(-p.shank,p.floor+p.lower+d.lift,2*p.shank,d.bolt_l,'--p4')+
      r(-p.head,d.top+d.lift,2*p.head,p.head_h,'--p4')+r(-p.key,d.tool,2*p.key,p.bit,'--p5')+
      `<text x="8" y="18">T +Z ↑ ears → lips · quarter turn ${(d.angle*180/Math.PI).toFixed(0)}°</text><text x="8" y="335">Reverse: tilt in ↓ turn 90° → draw up ↑</text>`;
  }
  Atlas.run({title:'T-slot hammer nut',eyebrow:'design-library / fasteners / t-slot-hammer-nut',
    blurb:'The nut enters through the slot, then turns across it so both ears carry the bolt load.',
    meta:[['Row','F3-04'],['Family','20-series M5 drop-in hammer'],['Torque / pull-out','unknown']],
    how:['The bolt clamps directly across the lips in this coupon. Service brings the hex bit from above and removes the bolt before releasing the hammer.',
      'The nut drops off the lips, rotates 90 degrees, then lifts through the slot and tilts. Reverse Service shows tilt-in and rotation; it never enters from a rail end.',
      'Ear end flats sit one clearance from the channel sides. The chamfered corners clear the turn while the ears overlap the lips in the loaded orientation.',
      'Print floor-down. Lips need three walls on 0.6; a widened entry still needs overlap. The profile is a chosen teaching envelope: measure the bought hammer nut. Joinery A5-13 owns the rail joint.',
      'Host --p3 Overture red PETG; bolt --p4 white; driver --p5 green; nut --p6 Anycubic clear. Metal hardware is represented by role, not printed as a working thread.'],
    public:{title:'Hammer nut in a T-slot',eyebrow:'Moraine Works / fasteners / hammer nut',blurb:'Drop through the slot, turn, and pull against the lips.',
      meta:[['Row','F3-04'],['Strength','unmeasured']],how:['The section shows the nut ears bearing under the slot lips.',
        'Service removes the bolt, lowers and turns the nut, then lifts it through the opening.',
        'Reverse the motion to see insertion from above without removing an end cap.',
        'The lips carry tension and the ear ends resist rotation. Print floor-down and verify the purchased nut profile.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Driver seats, bolt out, nut down, quarter-turn, lift and tilt.'},
      {key:'slot_w',label:'Slot width',min:5.5,max:9,step:.1,affects:'all',note:'Too narrow prevents entry; too wide loses bolt-head bearing.'},
      {key:'lip_t',label:'Lip thickness',min:1,max:5,step:.2,affects:'all',note:'At least three walls on the named 0.6 nozzle.'},
      {key:'entry_chamfer',label:'Entry bevel',min:0,max:1,step:.1,affects:'all',note:'Widens the mouth while retaining the underside bearing ledge.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to lip / fence',d.access<3?'warn':'ok'],
      ['Hammer entry',d.entry.toFixed(2)+' mm per side',d.entry<d.c?'warn':'ok'],
      ['Head on lip',(p.head-p.slot_w/2-p.entry_chamfer).toFixed(2)+' mm radial land',p.head<=p.slot_w/2+p.entry_chamfer?'warn':'ok'],
      ['Ear overlap',d.overlap.toFixed(2)+' mm',d.overlap<2?'warn':'ok'],['Rim / lips',d.lipWalls.toFixed(1)+' walls',d.lipWalls<3?'warn':'ok'],
      ['Floor',(p.floor/p.nozzle).toFixed(1)+' walls','ok'],['Head → seat',d.lift.toFixed(2)+' mm','ok'],['Thread → receiver',d.c.toFixed(2)+' mm radial','ok'],
      ['Ear flats',d.c.toFixed(2)+' mm; '+(d.angle*180/Math.PI).toFixed(0)+'° released','ok']],
    works:{touch:[['bolt','host'],['bolt','nut'],['nut','host']],moves:['driver','bolt','nut'],stays:['host']},
    parts:[{n:1,name:'Sectioned rail',tok:'--p3'},{n:2,name:'M5 socket bolt',tok:'--p4'},{n:3,name:'4 mm hex driver',tok:'--p5'},
      {n:4,name:'Hammer nut receiver',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-3,3,25],span:105,theta:-1.1,phi:1.05},elevation,elevationBox:'0 0 350 355'});
})();

