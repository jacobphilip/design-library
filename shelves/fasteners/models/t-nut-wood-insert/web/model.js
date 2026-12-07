// F5-05 / F5-06 — a ¼-20 bolt through a printed seat into 23/32 ACX, held by EITHER a 4-prong T-nut set from the FAR face
// (McMaster 90946A class) OR a knife-thread brass insert for wood (E-Z LOK type) screwed in from the NEAR face by its installer.
// Numbers from research/libraries-2026-09-24.md §A: ¼-20 4-prong T-nut flange ¾ in OD, barrel 0.305 in, drill 5/16 in
// (aftfasteners). ⚠ E-Z LOK drill sizes: secondhand snippet only — the insert hole is DRAWN at body root + clearance and the
// readout says to check the maker's chart. ⚠ Drawn, not sourced: T-nut barrel 7.9 mm, flange 1.2 mm, prongs 1.2×3×3.5 mm;
// insert OD 9.5 mm × 12.7 mm long, knife OD 11.2 mm, 2.5 mm display pitch, slotted drive; ¼ in clearance 9/32 in; SHCS head.
// Load: bolt tension +Z through the head into the seat; T-nut flange bears on the FAR face, opposite the pull — the only way it
// works (F5-05); the insert's knife thread carries it in the wood and the bolt sees metal (F5-06). Torque / pull-out unknown.
// Tools: 3/16 in hex bit in a ¼ in holder on +Z for the bolt; a press anvil on −Z for the T-nut (far-side access is the
// prerequisite); a slotted blade in the same holder on +Z for the insert. Service runs the INSTALL: T-nut — 0–.25 anvil presses
// the nut up, .25–.4 anvil retreats, .4–.85 bolt drives, .85–1 driver lifts. Insert — 0–.15 installer seats, .15–.4 insert
// screws in flush (the wood bore opens behind its lowest knife), .4–.6 installer lifts and steps aside, .5–.62 the seat slides
// in from beside the block and lands, .6–.85 the bolt and driver come in from the other side and drive, .85–1 driver lifts.
// ⚠ In the insert choice the seat MOVES (it cannot go on before the insert) and the wood bore opens with the cut, so `works`
// stays are true of the T-nut default only. Nozzle .4: seat floor 8 mm = 20 walls. Access: flat seat, nothing in the run.
// The bolt stops at the hole bottom if it is too long and the head is left proud (readout warns). Machine threads are smooth.
// Sectioned at y = 0, material on +Y; bolt, nut, insert and tools are full round. Moulding: seat draft Y, undercut N, side action N.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,kind:'tnut',W:44,T:18.26,Yd:22,tp:8,bolt_len:25.4,bolt_r:3.175,head_r:4.76,head_h:6.35,
    sock_d:3.2,bit_r:2.4,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:24,park:16,clear_r:3.57,
    flange_r:9.525,flange_t:1.2,barrel_r:3.875,barrel_l:7.9,drill_r:3.97,prong_r:6.5,prong_t:1.2,prong_w:3,prong_h:3.5,press:12,retreat:20,anvil_r:12,
    ins_r:4.75,ins_len:12.7,knife_r:5.6,pitch:2.5,slot_w:1.4,slot_d:2,relief:1.5,ex:30};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),C=p=>Math.max(.05,p.clr);
  function derive(p) {
    const c=Math.max(.05,p.clr),tn=p.kind==='tnut',s=p.s;
    const aside=p.W/2+p.handle_r+3;                                            // one axis, two tools: they take turns beside the block
    const seatX=tn?0:(p.W+8)*(1-win(s,.5,.58)),seatZ=tn?0:4*(1-win(s,.58,.62)); // the seat is on from the start, or slides in after the insert
    const nutZ=-p.T-p.flange_t-p.press*(1-win(s,0,.25)),anvilZ=nutZ-p.retreat*win(s,.25,.4);
    const insZ=-p.ins_len*win(s,.15,.4),instZ=insZ+p.ins_len-(p.slot_d-c)+p.park*(1-win(s,0,.15))+(p.park+4)*win(s,.4,.5),instX=aside*win(s,.5,.6);
    const holeBot=tn?-1e9:-(p.ins_len+p.relief),seat=Math.max(p.tp-p.bolt_len,holeBot+c),proud=seat-(p.tp-p.bolt_len);
    const start=p.tp+p.park,boltX=tn?0:-aside*(1-win(s,.6,.66)),boltZ=seat+(start-seat)*(1-win(s,tn?.4:.66,.85));
    const drvZ=boltZ+p.bolt_len+p.head_h-(p.sock_d-c)+p.park*win(s,.85,1);
    const zone=tn?[-p.T-p.flange_t,-p.T+p.barrel_l]:[-p.ins_len,0],eng=Math.max(0,zone[1]-Math.max(seat,zone[0]));
    const drillR=tn?p.drill_r:p.ins_r+c,cutR=p.knife_r+c,front=Math.max(holeBot,Math.min(0,insZ+1));   // lowest knife
    const cells=[];
    if(tn){cells.push({z0:-p.T,z1:-p.T+p.prong_h+c,rb:drillR,slots:true},{z0:-p.T+p.prong_h+c,z1:0,rb:drillR});}
    else{const zs=[-p.T,holeBot,front,0].filter((z,i,a)=>i===0||z>a[i-1]+1e-6);
      for(let i=0;i<zs.length-1;i++)cells.push({z0:zs[i],z1:zs[i+1],rb:zs[i]>=front-1e-6?cutR:(zs[i]>=holeBot-1e-6?drillR:0)});}
    return {c,tn,seatX,seatZ,nutZ,anvilZ,insZ,instZ,instX,seat,proud,boltX,boltZ,drvZ,eng,zone,drillR,cutR,cells,walls:p.tp/p.nozzle,
      end:tn?(zone[0]-seat):(seat-holeBot)};
  }
  function cell(k,p,x0,x1) {                  // slab on +Y with a half-round notch of radius rb on its y = 0 face
    const pts=[[x0,p.Yd]],a=Math.max(x0,-k.rb),b=Math.min(x1,k.rb);
    if(k.rb>0&&b>a+1e-6){if(a>x0+1e-6)pts.push([x0,0]);
      const f=q=>Math.acos(Math.max(-1,Math.min(1,q/k.rb))),ta=f(a),tb=f(b);   // by angle: even chords, sagitta < clr
      for(let i=0;i<=12;i++){const t=ta+(tb-ta)*i/12;pts.push([k.rb*Math.cos(t),k.rb*Math.sin(t)]);}
      if(b<x1-1e-6)pts.push([x1,0]);}
    else pts.push([x0,0],[x1,0]);
    pts.push([x1,p.Yd]);
    const sh=A.poly(pts);
    if(k.slots)for(const ang of [45,135]){const t=ang*Math.PI/180,cx=p.prong_r*Math.cos(t),cy=p.prong_r*Math.sin(t),u=[Math.cos(t),Math.sin(t)],v=[-u[1],u[0]],
      h=p.prong_t/2+C(p),w=p.prong_w/2+C(p);sh.holes.push(A.poly([[1,1],[-1,1],[-1,-1],[1,-1]].map(q=>[cx+q[0]*h*u[0]+q[1]*w*v[0],cy+q[0]*h*u[1]+q[1]*w*v[1]])));}
    return A.extrude(sh,k.z1-k.z0,k.z0);
  }
  function prong(p,ang,z) {const t=ang*Math.PI/180,cx=p.prong_r*Math.cos(t),cy=p.prong_r*Math.sin(t),u=[Math.cos(t),Math.sin(t)],v=[-u[1],u[0]],h=p.prong_t/2,w=p.prong_w/2;
    return A.extrude(A.poly([[1,1],[-1,1],[-1,-1],[1,-1]].map(q=>[cx+q[0]*h*u[0]+q[1]*w*v[0],cy+q[0]*h*u[1]+q[1]*w*v[1]])),p.prong_h,z);}
  function slotHalf(p,sg,z) {const ro=p.ins_r,ri=p.bolt_r+C(p),y0=p.slot_w/2+C(p),to=Math.asin(y0/ro),ti=Math.asin(y0/ri),pts=[];
    for(let i=0;i<=16;i++){const a=to+(Math.PI-2*to)*i/16;pts.push([ro*Math.cos(a),sg*ro*Math.sin(a)]);}
    for(let i=16;i>=0;i--){const a=ti+(Math.PI-2*ti)*i/16;pts.push([ri*Math.cos(a),sg*ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),p.slot_d,z);}
  function bolt(p) {return [A.cyl(p.bolt_r,p.bolt_r,p.bolt_len),A.cyl(p.head_r,p.head_r,p.head_h-p.sock_d,0,0,p.bolt_len),
    A.tube(p.head_r,p.bit_r+C(p),p.sock_d,0,0,p.bolt_len+p.head_h-p.sock_d)];}
  function driver(p) {return [A.cyl(p.bit_r,p.bit_r,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l),A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.holder_l)];}
  function installer(p) {return [A.cube(2*p.ins_r-1,p.slot_w,6,-(p.ins_r-.5),-p.slot_w/2,0),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,6),A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,6+p.holder_l)];}
  function tnut(p) {const g=[A.tube(p.flange_r,p.bolt_r+C(p),p.flange_t),A.tube(p.barrel_r,p.bolt_r+C(p),p.barrel_l,0,0,p.flange_t)];
    for(const a of [45,135,225,315])g.push(prong(p,a,p.flange_t));return g;}
  function insert(p) {const g=[A.tube(p.ins_r,p.bolt_r+C(p),p.ins_len-p.slot_d),slotHalf(p,1,p.ins_len-p.slot_d),slotHalf(p,-1,p.ins_len-p.slot_d)];
    for(let z=1;z+1<=p.ins_len-p.slot_d-.5;z+=p.pitch)g.push(A.cyl(p.ins_r,p.knife_r,1,0,0,z));return g;}
  function pieces(p,d) {const W=p.W/2,out=[
    {part:1,tag:'printed seat / sectioned plate, 9/32 clearance',geos:[cell({z0:0,z1:p.tp,rb:p.clear_r},p,-W,W)],at:[d.seatX,0,d.seatZ],stage:2,explode:[0,0,p.ex]},
    {part:2,tag:'bolt / 1/4-20 socket head, smooth thread',geos:bolt(p),at:[d.boltX,0,d.boltZ],stage:1,jump:true,explode:[0,0,2*p.ex]},
    {part:3,tag:'driver / 3/16 hex bit, quarter-inch holder, handle stub',geos:driver(p),at:[d.boltX,0,d.drvZ],stage:0,explode:[0,0,3*p.ex]},
    {part:5,tag:'wood / sectioned 23/32 ACX face',geos:d.cells.map(k=>cell(k,p,-W,W)),at:[0,0,0],explode:[0,0,0]}];
    if(d.tn)out.push({part:4,tag:'nut / 4-prong T-nut, flange on the far face',geos:tnut(p),at:[0,0,d.nutZ],stage:1,jump:true,explode:[0,0,-p.ex]},
      {part:3,tag:'anvil / press from the far side',geos:[A.cyl(p.anvil_r,p.anvil_r,10,0,0,-10)],at:[0,0,d.anvilZ],stage:0,explode:[0,0,-2*p.ex]});
    else out.push({part:4,tag:'insert / knife-thread brass, slotted, screws in flush',geos:insert(p),at:[0,0,d.insZ],stage:1,jump:true,explode:[0,0,p.ex]},
      {part:3,tag:'installer / slotted blade in the same holder',geos:installer(p),at:[d.instX,0,d.instZ],stage:0,explode:[0,0,3*p.ex]});
    return out;}
  function elevation(svg,p,d) {
    const k=2.2,X=x=>170+x*k,Y=z=>230-z*k,R=(x0,x1,z0,z1,t)=>x1-x0>1e-6&&z1-z0>1e-6?`<rect x="${X(x0)}" y="${Y(z1)}" width="${(x1-x0)*k}" height="${(z1-z0)*k}" fill="var(${t})"/>`:'';
    const cellR=(c,z,t)=>R(-p.W/2,-c.rb,c.z0+z,c.z1+z,t)+R(c.rb,p.W/2,c.z0+z,c.z1+z,t),W=p.W/2;
    const sym=(x0,x1,z0,z1,z,t)=>R(x0,x1,z0+z,z1+z,t)+R(-x1,-x0,z0+z,z1+z,t);
    const bx=d.boltX,ix=d.instX;
    let s=d.cells.map(c=>cellR(c,0,'--p7')).join('')+R(d.seatX-W,d.seatX-p.clear_r,d.seatZ,d.seatZ+p.tp,'--p3')+R(d.seatX+p.clear_r,d.seatX+W,d.seatZ,d.seatZ+p.tp,'--p3')+
      R(bx-p.bolt_r,bx+p.bolt_r,d.boltZ,d.boltZ+p.bolt_len,'--p4')+R(bx-p.head_r,bx+p.head_r,d.boltZ+p.bolt_len,d.boltZ+p.bolt_len+p.head_h,'--p4')+
      R(bx-p.bit_r,bx+p.bit_r,d.drvZ,d.drvZ+p.bit_l,'--p5')+R(bx-p.holder_r,bx+p.holder_r,d.drvZ+p.bit_l,d.drvZ+p.bit_l+p.holder_l,'--p5')+
      `<polygon points="${[[-p.holder_r,0],[p.holder_r,0],[p.handle_r,p.handle_l],[-p.handle_r,p.handle_l]].map(q=>`${X(bx+q[0])},${Y(d.drvZ+p.bit_l+p.holder_l+q[1])}`).join(' ')}" fill="var(--p5)"/>`;
    if(d.tn)s+=R(-p.flange_r,p.flange_r,d.nutZ,d.nutZ+p.flange_t,'--p6')+sym(p.bolt_r+d.c,p.barrel_r,p.flange_t,p.flange_t+p.barrel_l,d.nutZ,'--p6')+
      sym(p.prong_r-p.prong_t/2,p.prong_r+p.prong_t/2,p.flange_t,p.flange_t+p.prong_h,d.nutZ,'--p6')+R(-p.anvil_r,p.anvil_r,d.anvilZ-10,d.anvilZ,'--p5');
    else{s+=sym(p.bolt_r+d.c,p.ins_r,0,p.ins_len,d.insZ,'--p6');for(let z=1;z+1<=p.ins_len-p.slot_d-.5;z+=p.pitch)s+=sym(p.ins_r,p.knife_r,z,z+1,d.insZ,'--p6');
      s+=R(ix-p.ins_r+.5,ix+p.ins_r-.5,d.instZ,d.instZ+6,'--p5')+R(ix-p.holder_r,ix+p.holder_r,d.instZ+6,d.instZ+6+p.holder_l,'--p5');}
    svg.innerHTML=s+`<text x="8" y="18">+Z ↑ bolt tension · section at y = 0 · Service ${p.s.toFixed(2)}</text><text x="8" y="332">${d.tn?'T-nut from the far face':'knife insert from the near face'} · engagement ${d.eng.toFixed(1)} mm</text>`;
  }
  Atlas.run({title:'T-nut vs wood insert',eyebrow:'design-library / fasteners / t-nut-wood-insert',
    blurb:'A ¼-20 bolt into 23/32 ply two ways: a pronged T-nut pressed in from the far face, or a knife-thread insert screwed in from the near face — the tools are drawn, because far-side access is the whole difference.',
    meta:[['Rows','F5-05 · F5-06'],['T-nut','¼-20 4-prong, flange ¾ in, barrel 0.305 in, drill 5/16 in'],['Insert','E-Z LOK-type knife thread ⚠ drill uncertain'],['Torque / pull-out','unknown']],
    how:['Pick the receiver and run Service. T-nut: the anvil presses it up into the far face, retreats, then the bolt drives from the near face. Insert: the slotted installer screws it in flush, lifts, the seat lands, then the bolt drives. Explode is separate.',
      'The flange must be on the face OPPOSITE the pull; a T-nut on the near face just pulls out. The prongs are drawn in slots they cut; the wood is otherwise a plain sectioned block — plies are drawn in wood-screw-substrate, not here.',
      'The insert hole is drawn at the body root plus clearance because the E-Z LOK drill size did not survive the research; drill by the maker\'s chart. Its knife thread is stacked fins at a display pitch and the wood bore opens behind the lowest fin as it goes in.',
      'Bolt length and seat thickness are dimension controls: too short and the barrel or insert is barely engaged; too long into the insert and the bolt bottoms in the hole and the head sits proud. Print the seat flat; nothing here is a printed thread.',
      'Seat --p3 Overture red PETG; bolt --p4 Overture white PETG; tools --p5 Overture green PETG; T-nut or insert --p6 Anycubic grey PETG; wood --p7 Anycubic brown PETG. Metal parts are bought — none recorded in inventory.'],
    public:{title:'T-nut or wood insert',eyebrow:'Moraine Works / fasteners / T-nut vs wood insert',
      blurb:'Two ways to put a machine thread in plywood, drawn with the tool each one needs — one of them needs the back of the panel.',
      meta:[['T-nut','¼-20 4-prong, flange on the far face'],['Insert','knife-thread brass, near face'],['Strength','unmeasured']],
      how:['Service runs the install for whichever receiver is chosen: the press or the installer first, then the bolt and its driver.',
        'A T-nut only works with its flange on the face opposite the pull, so it needs the far face reachable once. An insert needs only the near face, and its own installer.',
        'The section shows the barrel or the knife thread in the wood, the bolt engagement, and whether a too-long bolt bottoms in the hole.',
        'The insert drill size is shown as uncertain on purpose; drill by the maker\'s chart, not by this drawing.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'T-nut: 0–.25 press, .25–.4 anvil retreats, .4–.85 bolt drives, .85–1 driver lifts. Insert: 0–.4 insert screws in, .4–.6 installer steps aside, .5–.62 seat slides on, .66–.85 bolt drives.'},
      {type:'choice',key:'kind',label:'Receiver',affects:'all',note:'T-nut from the far face, or a knife-thread insert from the near face.',options:[
        {label:'T-nut, far face',set:{kind:'tnut',bolt_len:25.4,tp:8}},{label:'Knife insert, near face',set:{kind:'insert',bolt_len:19.05,tp:8}}]},
      {key:'bolt_len',label:'Bolt length',min:12.7,max:31.75,step:.25,unit:' mm',affects:'all',note:'Dimension: engagement in the barrel or insert; too long into the insert bottoms in the hole.'},
      {key:'tp',label:'Printed seat thickness',min:4,max:16,step:.25,unit:' mm',affects:'all',note:'Dimension: grip under the head; eats bolt length.'}],
    derive,readouts:(p,d)=>[['Set from',d.tn?'the FAR face — flange opposite the pull, prongs bite on the press':'the NEAR face — knife thread screws in flush with its installer','ok'],
      ['Far-side access',d.tn?`anvil Ø${2*p.anvil_r} mm on the far face, press ${p.press} mm — the prerequisite; a hidden far face rules the T-nut out`:'not needed — everything comes from +Z','ok'],
      ['Drill',d.tn?`5/16 in = ${(2*p.drill_r).toFixed(2)} mm through; barrel 0.305 in = ${(2*p.barrel_r).toFixed(2)} mm`:`⚠ E-Z LOK drill uncertain — drawn ${(2*d.drillR).toFixed(1)} mm (body root + clearance), ${(p.ins_len+p.relief).toFixed(1)} mm deep; check the maker's chart`,'ok'],
      ['Thread engagement',`${d.eng.toFixed(1)} mm of ${(d.zone[1]-d.zone[0]).toFixed(1)} mm in the ${d.tn?'barrel and flange':'insert'}`,d.eng<2*p.bolt_r?'warn':'ok'],
      ['Bolt end',d.proud>1e-6?`bottoms in the hole — head ${d.proud.toFixed(1)} mm proud of the seat`:d.tn?(d.end<0?`${(-d.end).toFixed(1)} mm below the flange`:`${d.end.toFixed(1)} mm short of the flange`):`${d.end.toFixed(1)} mm above the hole bottom`,d.proud>1e-6?'warn':'ok'],
      ['Driver access','flat seat, nothing in the run; the bit sits in the head socket','ok'],
      ['Seat floor',`${p.tp.toFixed(1)} mm = ${d.walls.toFixed(0)} walls on ${p.nozzle}`,d.walls<2?'warn':'ok']],
    works:{touch:[{a:'bolt',b:'printed seat',s:1},{a:'bolt',b:'nut',s:1},{a:'nut',b:'wood',s:1}],moves:['driver','bolt','nut','anvil'],stays:['printed seat','wood']},
    parts:[{n:1,name:'Printed seat, sectioned',tok:'--p3'},{n:2,name:'¼-20 socket head bolt',tok:'--p4'},{n:3,name:'Tools: hex driver, press anvil, insert installer',tok:'--p5'},
      {n:4,name:'T-nut or knife-thread insert',tok:'--p6'},{n:5,name:'23/32 ACX, sectioned',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,6,14],span:135,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 340'});
})();
