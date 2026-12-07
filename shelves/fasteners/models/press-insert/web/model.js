// F2-07 symmetric press insert (SPIROL 50-type) / F2-08 headed press insert (SPIROL 51-type). M3 scale from
// research/libraries-2026-09-24.md B: insert Ø4.6 × 5.8, hole Ø4.0 + 1.2 relief (heat-set numbers, the only
// scraped ones; SPIROL's own press-fit hole table did not scrape, so the hole is a slider). No knurl, no thread.
// Load: bolt tension +Z through the head into the insert top (F2-07) or the flange (F2-08); the knurl carries it
// as friction into the boss wall — the interference IS the joint. Press force, pull-out, split threshold: UNKNOWN.
// Tools: a flat punch under an arbor-press ram (Ø7.2 pad, Ø11 ram, ram continues), then a 2.5 mm hex bit in a
// holder for the M3 SHCS; both straight +Z; first: nothing comes off. s0 = loaded reference. 0–.15 bolt backs
// out; .15–.3 insert lifts to the hole mouth (a replay, not a claim a press insert is reusable); .25–.4 punch
// lands; .4–.6 PRESS: each 1 mm hoop slice of the boss dilates as the insert passes it (bore to insert OD; the
// outside by 2× the interference, declared, so the strain can be seen); .6–.75 punch clears; .75–1 driver seats
// the bolt, s1 holds it engaged. Nozzle .4: boss wall 2.0 = 5 walls (3.3 on .6); floor 4.0 under the relief.
// Fails: F2-07 hoop split, F2-08 boss fracture under the flange. Driver access at defaults 4.5 mm, arbor ram to
// the neighbouring wall; wall slider under 8.5 warns, at 5 BLOCKED (warned). Moulding: plain round boss, +Z
// draft, no undercut; the wall is a host feature, no side action. Host, insert cut at Y<0 (lathe parts on +Y);
// bolt, punch and driver full. Bolt socket is a real void the bit enters. Insert wall 0.75 and flange 1.0 mm
// are a bought part drawn true to size, under the 2 mm rule on purpose. Choice: symmetric (pressed flush) /
// headed (the flange lands on the boss top and sets the depth; the bolt then bears on the flange).
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,headed:0,hole_d:4,wall_x:10,insert_r:2.3,insert_id:1.55,insert_l:5.8,relief:1.2,
    head_r:3.25,head_h:1,boss_r:4,boss_h:8,slice:1,strain_draw:2,rr:.05,plate_l:32,plate_x0:-12,plate_half:10,plate_t:3,
    wall_t:2.4,wall_h:16,bolt_r:1.5,bolt_l:5.5,bhead_r:2.75,bhead_h:3,socket_r:1.3,socket_d:2.4,bit_r:1.25,bit_l:10,
    holder_r:3.5,holder_l:12,neck:6,handle_r:7,handle_l:30,pad_r:3.6,pad_h:6,ram_r:5.5,ram_l:30,bolt_out:12,park:80,park_x:40,ex:60,segments:32};
  const W=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {                                    // half annulus on +Y, closed
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function disc(r,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const hole_r=p.hole_d/2,delta=Math.max(0,p.insert_r-hole_r),headH=p.headed?p.head_h:0;
    const zf=p.boss_h-p.insert_l-p.relief,seatZ=p.boss_h-p.insert_l,boltSeat=p.boss_h+headH;
    const lift=W(p.s,.15,.3),press=W(p.s,.4,.6),land=W(p.s,.25,.4),out=W(p.s,.6,.75);
    const insertZ=seatZ+p.insert_l*(lift-press),insertTop=insertZ+p.insert_l+headH;
    const k=Math.max(1-land,out),punchZ=insertTop+(p.park-insertTop)*k,punchX=-p.park_x*k;   // parks up and to -X, off the driver's axis
    const back=W(p.s,0,.15),up=W(p.s,.15,.2),down=W(p.s,.75,.85),home=W(p.s,.85,1);
    const boltZ=boltSeat+p.bolt_out*(back-home)+p.park*(up-down);
    const driverZ=boltZ+p.bhead_h-p.socket_d+p.park*(1-down);
    const ri=Math.max(hole_r,p.insert_r+p.rr),ro=p.boss_r+p.strain_draw*delta;
    const slices=[];for(let za=zf;za<p.boss_h-1e-6;za+=p.slice){const zb=Math.min(za+p.slice,p.boss_h);
      const on=insertZ<zb-1e-6&&insertZ+p.insert_l>za+1e-6;slices.push({za,h:zb-za,ri:on?ri:hole_r,ro:on?ro:p.boss_r});}
    return {hole_r,delta,zf,seatZ,insertZ,insertTop,punchZ,punchX,boltZ,driverZ,boltSeat,slices,ro,
      access:p.wall_x-p.ram_r,bitM:p.wall_x-p.bit_r,strain:100*delta/hole_r,walls:(p.boss_r-hole_r)/p.nozzle,
      floor:zf+p.plate_t,headGap:boltZ-boltSeat,threadGap:p.insert_id-p.bolt_r,fitGap:ri-p.insert_r,reliefGap:insertZ-zf};
  }
  function pieces(p,d) {
    const host=[A.cube(p.plate_l,p.plate_half,p.plate_t,p.plate_x0,0,-p.plate_t),A.cube(p.wall_t,p.plate_half,p.wall_h,p.wall_x,0,0),
      disc(p.boss_r,d.zf,0,p),...d.slices.map(q=>ring(q.ro,q.ri,q.h,q.za,p))];
    const insert=[ring(p.insert_r,p.insert_id,p.insert_l,0,p)];if(p.headed)insert.push(ring(p.head_r,p.insert_id,p.head_h,p.insert_l,p));
    return [
      {part:1,tag:'host / sectioned boss on a plate beside a wall',at:[0,0,0],explode:[0,0,0],geos:host},
      {part:2,tag:'insert / M3 press insert, knurl drawn smooth',at:[0,0,d.insertZ],stage:2,jump:true,explode:[[0,0,p.ex],[0,p.ex,0]],geos:insert},
      {part:3,tag:'punch / flat pad under the arbor-press ram',at:[d.punchX,0,d.punchZ],stage:0,explode:[0,0,p.ex],geos:[
        A.cyl(p.pad_r,p.pad_r,p.pad_h),A.cyl(p.ram_r,p.ram_r,p.ram_l,0,0,p.pad_h)]},
      {part:3,tag:'driver / 2.5 mm hex bit, holder and handle',at:[0,0,d.driverZ],stage:0,explode:[0,0,p.ex],geos:[
        A.cyl(p.bit_r,p.bit_r,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l),
        A.cyl(p.holder_r,p.handle_r,p.neck,0,0,p.bit_l+p.holder_l),A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.holder_l+p.neck)]},
      {part:4,tag:'bolt / M3 socket head cap screw',at:[0,0,d.boltZ],stage:1,jump:true,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
        A.cyl(p.bolt_r,p.bolt_r,p.bolt_l,0,0,-p.bolt_l),A.cyl(p.bhead_r,p.bhead_r,p.bhead_h-p.socket_d),
        ring(p.bhead_r,p.socket_r,p.socket_d,p.bhead_h-p.socket_d,p),ring(p.bhead_r,p.socket_r,p.socket_d,p.bhead_h-p.socket_d,p).rotateZ(Math.PI)]}];
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${120+4*x}" y="${180-4*(z+h)}" width="${4*w}" height="${4*h}" fill="var(${t})"/>`;
    const headH=p.headed?p.head_h:0;
    svg.innerHTML=r(p.plate_x0,-p.plate_t,p.plate_l,p.plate_t,'--p3')+r(p.wall_x,0,p.wall_t,p.wall_h,'--p3')+r(-p.boss_r,0,2*p.boss_r,d.zf,'--p3')+
      d.slices.map(q=>r(-q.ro,q.za,q.ro-q.ri,q.h,'--p3')+r(q.ri,q.za,q.ro-q.ri,q.h,'--p3')).join('')+
      r(-p.insert_r,d.insertZ,p.insert_r-p.insert_id,p.insert_l,'--p4')+r(p.insert_id,d.insertZ,p.insert_r-p.insert_id,p.insert_l,'--p4')+
      (p.headed?r(-p.head_r,d.insertZ+p.insert_l,2*p.head_r,p.head_h,'--p4'):'')+
      r(-p.bolt_r,d.boltZ-p.bolt_l,2*p.bolt_r,p.bolt_l,'--p7')+r(-p.bhead_r,d.boltZ,2*p.bhead_r,p.bhead_h,'--p7')+
      r(d.punchX-p.pad_r,d.punchZ,2*p.pad_r,p.pad_h,'--p5')+r(d.punchX-p.ram_r,d.punchZ+p.pad_h,2*p.ram_r,p.ram_l,'--p5')+
      r(-p.bit_r,d.driverZ,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.driverZ+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+
      r(-p.handle_r,d.driverZ+p.bit_l+p.holder_l,2*p.handle_r,p.neck+p.handle_l,'--p5')+
      `<text x="8" y="18">↑ bolt tension · punch and driver come down +Z</text><text x="8" y="208">Interference ${(2*d.delta).toFixed(2)} mm on Ø · hoop ${d.strain.toFixed(1)} % · relief ${p.relief} mm${headH?' · flange sets depth':''}</text>`;
  }
  Atlas.run({title:'Press-in insert: symmetric and headed',eyebrow:'design-library / fasteners / press-insert',
    blurb:'A cold press insert holds by interference alone. The punch drives it in and the boss hoop stretches around it, slice by slice; then the M3 bolt goes home.',
    meta:[['Row','F2-07 / F2-08'],['Insert','SPIROL 50 / 51-type, M3, Ø4.6 × 5.8'],['Press force / pull-out','unknown — not measured']],
    how:['s0 is the loaded reference: insert pressed, bolt seated. Stage 0 backs the bolt out and lifts the insert to the hole mouth for an installation replay; that is not a claim a press insert can be pulled and reused.',
      'The punch lands on the insert (or its flange) and presses from .4 to .6. Each 1 mm slice of the boss hoop dilates as the insert passes it: the bore opens to the insert OD, the outside grows by twice the interference so the strain is visible. Slices the insert has not reached stay at the drilled size; the bottom slice is the relief and never stretches.',
      'The symmetric SPIROL 50-type is pressed flush and goes in either way up. The SPIROL 51-type flange lands on the boss top and sets the depth; the bolt head then bears on the flange, so the failure moves from hoop split to fracture of the boss under the flange.',
      'The hole slider is the whole design decision: interference below zero means the insert is loose, and how much interference a printed hoop survives before it splits is unknown. Hole depth is insert length plus relief, 4 mm of floor under it on 0.4.',
      'Host --p3, insert --p4, punch and driver --p5, bolt --p7. Host and insert are cut at the axis; the near half is removed so the bore, the relief and the strained slices are visible. The neighbouring wall exists to give the arbor ram something to miss.'],
    public:{title:'Press an insert into a printed boss',eyebrow:'Moraine Works / fasteners / press-in insert',blurb:'Interference is the joint: watch the boss hoop stretch as the punch drives the insert in.',
      meta:[['Insert','M3, Ø4.6 × 5.8 mm'],['Strength','unmeasured']],how:['A cold press insert has no heat and no adhesive; the knurl bites because the hole is smaller than the insert.',
        'Service replays the installation: the bolt backs out, the insert lifts to the mouth, the punch presses it home and the hoop of the boss stretches around it one slice at a time, then the hex driver seats the bolt.',
        'Choose the symmetric insert, pressed flush, or the headed one whose flange stops on the boss face. Drag the hole diameter to see the interference change; above the insert diameter there is none and the insert is loose.',
        'How much interference a printed boss survives before it splits has not been measured; the hole depth includes a relief below the insert.']},
    params:P,controls:[{key:'s',label:'Service / installation replay',min:0,max:1,step:.01,affects:'all',note:'Loaded → bolt out → insert to the mouth → punch presses → punch clears → driver seats the bolt.'},
      {type:'choice',key:'type',label:'Insert',options:[{label:'F2-07 symmetric (SPIROL 50-type)',set:{headed:0}},{label:'F2-08 headed (SPIROL 51-type)',set:{headed:1}}],affects:'all',note:'The flange sets the depth and carries the bolt head.'},
      {key:'hole_d',label:'Hole diameter',min:3.6,max:4.8,step:.05,unit:' mm',affects:'all',note:'Insert OD is 4.6; the difference is the interference.'},
      {key:'wall_x',label:'Neighbouring wall offset',min:5,max:16,step:.5,unit:' mm',affects:'all',note:'The Ø11 arbor ram has to pass it.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by the wall (arbor ram)':d.access.toFixed(1)+' mm, arbor ram to the wall; hex bit '+d.bitM.toFixed(1)+' mm',d.access<3?'warn':'ok'],
      ['Hoop',d.delta<=0?'no interference — the insert is loose':d.strain.toFixed(1)+' % strain on the bore; '+(2*d.delta).toFixed(2)+' mm on Ø, outside drawn ×'+p.strain_draw+'; split threshold unknown',d.delta<=0?'warn':'ok'],
      ['Boss wall',d.walls.toFixed(1)+' walls on '+p.nozzle+' ('+((p.boss_r-d.hole_r)/.6).toFixed(1)+' on 0.6)',d.walls<2?'warn':'ok'],
      ['Floor',d.floor.toFixed(1)+' mm under the relief',d.floor<2*p.nozzle?'warn':'ok'],
      ['Head → seat',d.headGap.toFixed(2)+' mm axial'+(p.headed?' on the flange':' on the insert top'),'ok'],
      ['Thread → insert',d.threadGap.toFixed(2)+' mm radial, smooth envelopes','ok'],
      ['Relief',d.reliefGap.toFixed(2)+' mm below the insert','ok']],
    works:{touch:[['bolt','insert'],['insert','host'],{a:'punch',b:'insert',s:.5}],moves:['insert','punch','driver','bolt'],stays:['host']},
    parts:[{n:1,name:'Sectioned boss, plate and neighbouring wall',tok:'--p3'},{n:2,name:'M3 press insert',tok:'--p4'},
      {n:3,name:'Arbor punch and 2.5 mm hex driver',tok:'--p5',qty:2},{n:4,name:'M3 socket head cap screw',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[1,0,9],span:36,theta:-1.9,phi:1.3},elevation,elevationBox:'0 0 380 220'});
})();
