// F2-09 expansion insert (Dodge Spred-Lok-type) / F2-10 cutting insert (Ensat-type) / F2-11 thread-forming
// insert (SPIROL 10-type). M3 scale from research/libraries-2026-09-24.md B: Ø4.6 × 5.8; hole 4.7 slip for the
// expansion, 4.0 for the cutting and forming (heat-set numbers — each maker's own hole table did not scrape).
// Load: bolt tension +Z, head on the insert top; the insert carries it into the boss wall by the spread legs
// (F2-09), a cut thread (F2-10) or a formed thread (F2-11). Pull-out, torque, split threshold: UNKNOWN.
// Tool: an installation mandrel — Ø3 stud into the bore, Ø6 shoulder on the collar, Ø6.35 shank, handle continues —
// straight +Z; it pushes the Spred-Lok and screws the Ensat/SPIROL in; then a 2.5 mm hex driver for the M3 SHCS.
// First: nothing comes off. s0 loaded reference; 0–.15 bolt backs out (legs close with it); .15–.3 insert lifts
// to the mouth — a replay: chips and bulge un-happen, no claim any of these is reusable; .25–.4 mandrel comes in
// sideways then down; .4–.6 INSTALL: legs are only pushed in, the Ensat cuts (chips pile in the well at 2× solid
// volume), the SPIROL forms (bore opens to the OD, hoop grows volume-conserving, drawn ×3); .6–.75 mandrel out;
// .75–1 driver seats the bolt and, on F2-09, the bolt hinges the four legs open at their root until the tips
// bite 0.35 mm into the wall. --p6 is the DISPLACED HOST MATERIAL: bulge shell or chips; it is the wall, moved.
// Nozzle .4: wall 2.0 (1.65 on the slip hole) = 5 / 4.1 walls; 3.6 on .6. Fails: hoop split / back-out from a
// full chip well / boss burst. Driver access at defaults 4.0 mm, handle to the wall; wall slider ≤ 7 BLOCKED (warned).
// Moulding: plain round boss, +Z draft, no undercut; the wall is a host feature. Host, insert, chips, bulge cut at
// Y<0 (lathe parts on +Y); bolt, mandrel and driver full. Threads and cutting edges smooth; the Ensat's cutting
// slot is drawn at the foot. Insert wall 0.75 mm is a bought part at true size, under the 2 mm rule on purpose.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,mode:0,hole_d:4.7,relief:1.5,wall_x:11,insert_r:2.3,insert_id:1.55,insert_l:5.8,collar_h:1.5,
    bite:.35,slot_half:8,slot_h:2,fluff:2,strain_draw:3,rr:.05,boss_r:4,boss_h:12,plate_l:32,plate_x0:-12,plate_half:10,plate_t:3,
    wall_t:2.4,wall_h:36,bolt_r:1.5,bolt_l:5.5,bhead_r:2.75,bhead_h:3,socket_r:1.3,socket_d:2.4,bit_r:1.25,bit_l:10,holder_r:3.5,holder_l:12,
    neck:6,handle_r:7,handle_l:30,stud_r:1.5,shoulder_r:3,shoulder_h:3,shank_r:3.175,shank_l:12,bolt_out:12,park:80,park_b:160,park_x:40,ex:60,segments:32};
  const W=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),D=Math.PI/180;
  function arc(ro,ri,a0,a1,h,z,p) {                                // closed annular sector, angles in degrees
    const pts=[],n=p.segments;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=(a0+(a1-a0)*i/n)*D;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  const ring=(ro,ri,h,z,p)=>arc(ro,ri,0,180,h,z,p);
  function disc(r,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const hole_r=p.hole_d/2,leg_l=p.insert_l-p.collar_h,zf=p.boss_h-p.insert_l-p.relief,seatZ=p.boss_h-p.insert_l,boltSeat=p.boss_h;
    const back=W(p.s,0,.15),up=W(p.s,.15,.2),lift=W(p.s,.15,.3),land=W(p.s,.25,.4),drive=W(p.s,.4,.6),out=W(p.s,.6,.75),down=W(p.s,.75,.85),home=W(p.s,.85,1);
    const insertZ=seatZ+p.insert_l*(lift-drive),insertTop=insertZ+p.insert_l,hingeZ=insertZ+leg_l;
    const boltZ=boltSeat+p.bolt_out*(back-home)+p.park_b*(up-down),driverZ=boltZ+p.bhead_h-p.socket_d+p.park_b*(1-down);
    const k=Math.max(1-land,out),kz=Math.min(1,2*k),kx=Math.max(0,2*k-1),mandrelZ=insertTop+(p.park-insertTop)*kz,mandrelX=-p.park_x*kx;
    const eng=Math.max(0,Math.min(1,(insertTop-(boltZ-p.bolt_l))/p.insert_l));               // bolt engagement in the insert
    const g=hole_r+p.bite-p.insert_id,R=Math.hypot(p.insert_r-p.insert_id,leg_l),thMax=Math.max(0,Math.asin(Math.min(1,g/R))-Math.atan2(p.insert_r-p.insert_id,leg_l));
    const th=p.mode===0?thMax*eng:0,rLeg=t=>p.insert_id+(p.insert_r-p.insert_id)*Math.cos(th)+t*Math.sin(th);
    const cut=Math.max(0,Math.min(p.insert_l,p.boss_h-insertZ)),annulus=Math.PI*Math.max(0,p.insert_r*p.insert_r-hole_r*hole_r);
    const chipH=p.mode===1?annulus*cut*p.fluff/(Math.PI*hole_r*hole_r):0,chipTop=zf+chipH,boltTip=boltZ-p.bolt_l;
    const n=Math.max(1,Math.round(p.boss_h-zf)),sh=(p.boss_h-zf)/n,slices=[];
    for(let i=0;i<n;i++){const za=zf+i*sh,zb=za+sh;let need=0;
      if(p.mode===0){if(insertZ<zb&&hingeZ>za)need=rLeg(Math.min(leg_l,hingeZ-za));if(hingeZ<zb&&insertTop>za)need=Math.max(need,p.insert_r);}
      else if(insertZ<zb&&insertTop>za)need=p.insert_r;
      const ri=need>0?Math.max(hole_r,need+p.rr):hole_r,grow=p.mode===1||ri<=hole_r?0:Math.sqrt(p.boss_r*p.boss_r+ri*ri-hole_r*hole_r)-p.boss_r;
      slices.push({za,h:sh,ri,ro:p.boss_r+p.strain_draw*grow,grow});}
    const growMax=Math.max(...slices.map(q=>q.grow)),elem=p.wall_h>p.boss_h+p.shoulder_h+p.shank_l+p.neck?p.handle_r:p.shank_r;
    return {hole_r,leg_l,zf,insertZ,insertTop,hingeZ,boltZ,driverZ,mandrelZ,mandrelX,th,thMax,rLeg,eng,cut,chipH,chipTop,boltTip,slices,growMax,
      access:p.wall_x-elem,walls:(p.boss_r-hole_r)/p.nozzle,floor:zf+p.plate_t,headGap:boltZ-boltSeat,threadGap:p.insert_id-p.bolt_r,
      chipRoom:Math.min(insertZ,boltTip)-chipTop,tipR:rLeg(leg_l),pressFit:p.mode===0&&hole_r+p.bite<p.insert_r,noCut:p.mode>0&&annulus<=0};
  }
  function pieces(p,d) {
    const host=[A.cube(p.plate_l,p.plate_half,p.plate_t,p.plate_x0,0,-p.plate_t),A.cube(p.wall_t,p.plate_half,p.wall_h,p.wall_x,0,0),
      disc(p.boss_r,d.zf,0,p),...d.slices.map(q=>ring(p.boss_r,q.ri,q.h,q.za,p))];
    const disp=d.slices.filter(q=>q.ro>p.boss_r+1e-6).map(q=>ring(q.ro,p.boss_r,q.h,q.za,p));
    if(p.mode===1&&d.chipH>0)disp.push(disc(d.hole_r-p.rr,d.chipH,d.zf,p));
    if(!disp.length)disp.push(ring(p.boss_r+.03,p.boss_r,1,d.zf,p));                          // nothing displaced yet: a 0.03 mm placeholder shell
    let insert;
    if(p.mode===0){insert=[ring(p.insert_r,p.insert_id,p.collar_h,d.leg_l,p)];               // collar, then four legs hinged at the collar root
      for(const phi of [45,135])insert.push(arc(p.insert_r,p.insert_id,-45+p.slot_half,45-p.slot_half,d.leg_l,-d.leg_l,p)
        .translate(-p.insert_id,0,0).rotateY(-d.th).translate(p.insert_id,0,0).rotateZ(phi*D).translate(0,0,d.leg_l));}
    else if(p.mode===1)insert=[ring(p.insert_r,p.insert_id,p.insert_l-p.slot_h,p.slot_h,p),arc(p.insert_r,p.insert_id,0,84,p.slot_h,0,p),arc(p.insert_r,p.insert_id,96,180,p.slot_h,0,p)];
    else insert=[ring(p.insert_r,p.insert_id,p.insert_l,0,p)];
    return [
      {part:1,tag:'host / sectioned boss on a plate beside a wall',at:[0,0,0],explode:[0,0,0],geos:host},
      {part:2,tag:'insert / M3 self-tapping insert, threads drawn smooth',at:[0,0,d.insertZ],stage:2,jump:true,explode:[[0,0,p.ex],[0,p.ex,0]],geos:insert},
      {part:3,tag:'mandrel / installation tool: stud, shoulder, shank, handle',at:[d.mandrelX,0,d.mandrelZ],stage:0,explode:[0,0,p.ex],geos:[
        A.cyl(p.stud_r,p.stud_r,p.insert_l-.3,0,0,-(p.insert_l-.3)),A.cyl(p.shoulder_r,p.shoulder_r,p.shoulder_h),A.cyl(p.shank_r,p.shank_r,p.shank_l,0,0,p.shoulder_h),
        A.cyl(p.shank_r,p.handle_r,p.neck,0,0,p.shoulder_h+p.shank_l),A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.shoulder_h+p.shank_l+p.neck)]},
      {part:3,tag:'driver / 2.5 mm hex bit, holder and handle',at:[0,0,d.driverZ],stage:0,explode:[0,0,p.ex],geos:[
        A.cyl(p.bit_r,p.bit_r,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l),
        A.cyl(p.holder_r,p.handle_r,p.neck,0,0,p.bit_l+p.holder_l),A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.holder_l+p.neck)]},
      {part:4,tag:'displaced / host material moved by the insert: bulge shell or chips',at:[0,0,0],stage:3,explode:[0,p.ex,0],geos:disp},
      {part:5,tag:'bolt / M3 socket head cap screw',at:[0,0,d.boltZ],stage:1,jump:true,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
        A.cyl(p.bolt_r,p.bolt_r,p.bolt_l,0,0,-p.bolt_l),A.cyl(p.bhead_r,p.bhead_r,p.bhead_h-p.socket_d),
        ring(p.bhead_r,p.socket_r,p.socket_d,p.bhead_h-p.socket_d,p),ring(p.bhead_r,p.socket_r,p.socket_d,p.bhead_h-p.socket_d,p).rotateZ(Math.PI)]}];
  }
  function elevation(svg,p,d) {
    const X=x=>120+4*x,Z=z=>180-4*z,r=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${4*w}" height="${4*h}" fill="var(${t})"/>`;
    const leg=sg=>`<polygon points="${X(sg*p.insert_id)},${Z(d.hingeZ)} ${X(sg*p.insert_r)},${Z(d.hingeZ)} ${X(sg*d.tipR)},${Z(d.insertZ)} ${X(sg*(d.tipR-(p.insert_r-p.insert_id)))},${Z(d.insertZ)}" fill="var(--p4)"/>`;
    svg.innerHTML=r(p.plate_x0,-p.plate_t,p.plate_l,p.plate_t,'--p3')+r(p.wall_x,0,p.wall_t,p.wall_h,'--p3')+r(-p.boss_r,0,2*p.boss_r,d.zf,'--p3')+
      d.slices.map(q=>r(-p.boss_r,q.za,p.boss_r-q.ri,q.h,'--p3')+r(q.ri,q.za,p.boss_r-q.ri,q.h,'--p3')+(q.ro>p.boss_r?r(-q.ro,q.za,q.ro-p.boss_r,q.h,'--p6')+r(p.boss_r,q.za,q.ro-p.boss_r,q.h,'--p6'):'')).join('')+
      (d.chipH>0?r(-d.hole_r,d.zf,2*d.hole_r,d.chipH,'--p6'):'')+
      (p.mode===0?r(-p.insert_r,d.hingeZ,p.insert_r-p.insert_id,p.collar_h,'--p4')+r(p.insert_id,d.hingeZ,p.insert_r-p.insert_id,p.collar_h,'--p4')+leg(-1)+leg(1)
        :r(-p.insert_r,d.insertZ,p.insert_r-p.insert_id,p.insert_l,'--p4')+r(p.insert_id,d.insertZ,p.insert_r-p.insert_id,p.insert_l,'--p4'))+
      r(-p.bolt_r,d.boltZ-p.bolt_l,2*p.bolt_r,p.bolt_l,'--p7')+r(-p.bhead_r,d.boltZ,2*p.bhead_r,p.bhead_h,'--p7')+
      r(d.mandrelX-p.stud_r,d.mandrelZ-(p.insert_l-.3),2*p.stud_r,p.insert_l-.3,'--p5')+r(d.mandrelX-p.shoulder_r,d.mandrelZ,2*p.shoulder_r,p.shoulder_h,'--p5')+
      r(d.mandrelX-p.shank_r,d.mandrelZ+p.shoulder_h,2*p.shank_r,p.shank_l,'--p5')+r(d.mandrelX-p.handle_r,d.mandrelZ+p.shoulder_h+p.shank_l,2*p.handle_r,p.neck+p.handle_l,'--p5')+
      r(-p.bit_r,d.driverZ,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.driverZ+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+r(-p.handle_r,d.driverZ+p.bit_l+p.holder_l,2*p.handle_r,p.neck+p.handle_l,'--p5')+
      `<text x="8" y="18">↑ bolt tension · mandrel and driver come down +Z</text><text x="8" y="208">${['Legs '+(d.th/D).toFixed(1)+'° open, tips at Ø'+(2*d.tipR).toFixed(2),'Chips '+d.chipH.toFixed(1)+' mm deep in a '+p.relief+' mm well','Hoop grown '+d.growMax.toFixed(2)+' mm (drawn ×'+p.strain_draw+')'][p.mode]}</text>`;
  }
  Atlas.run({title:'Self-tapping inserts: expand, cut, form',eyebrow:'design-library / fasteners / self-tapping-insert',
    blurb:'Three ways a cold insert makes its own hold in a printed boss: legs the bolt spreads, a thread it cuts (chips), a thread it forms (bulge). The mandrel installs, the driver follows.',
    meta:[['Row','F2-09 / F2-10 / F2-11'],['Insert','Dodge / Ensat / SPIROL 10-type, M3, Ø4.6 × 5.8'],['Pull-out / torque','unknown — not measured']],
    how:['s0 is the loaded reference. Stage 0 backs the bolt out (on the expansion insert the legs close as it leaves) and lifts the insert to the mouth; that is an installation replay, and chips and bulge un-happen with it. None of these inserts is claimed reusable.',
      'The mandrel comes in from the side, drops its stud into the bore and lands its shoulder on the collar, then drives from .4 to .6. On the Spred-Lok it only pushes. The Ensat cuts the bore out to its own diameter and the swarf piles in the well below the insert at twice its solid volume; a hole too small for the well fills it to the bolt tip, which is the back-out failure. The SPIROL forms: the bore opens the same way but nothing is removed, so the hoop grows, volume-conserving, drawn three times for legibility.',
      'From .75 the hex driver seats the bolt. Only on the expansion insert does the bolt do the fastening work: the four legs hinge open at the collar root in proportion to bolt depth until their tips bite 0.35 mm into the wall, and the bulge that appears at the tips is the wall pushed outward.',
      'The hole diameter slider is the design decision for all three. Below the insert diameter the expansion insert is a press fit, not an expansion insert; above it the cutting and forming inserts have nothing to bite. How much any printed hoop takes before it splits or bursts has not been measured.',
      'Host --p3, insert --p4, mandrel and driver --p5, displaced host material --p6, bolt --p7. Host, insert, chips and bulge are cut at the axis so the well, the legs and the moved material are visible; the neighbouring wall exists to give the tool handles something to miss.'],
    public:{title:'Inserts that make their own hold',eyebrow:'Moraine Works / fasteners / self-tapping insert',blurb:'Spread, cut or form: three cold inserts and what each one does to the boss wall.',
      meta:[['Insert','M3, Ø4.6 × 5.8 mm'],['Strength','unmeasured']],how:['No heat and no press: an expansion insert is spread by its own bolt, a cutting insert threads the hole and leaves chips, a forming insert pushes the wall aside.',
        'Service replays the installation: the bolt backs out, the insert lifts, the mandrel comes in and drives it home, then the hex driver seats the bolt. On the expansion insert the legs open with the bolt.',
        'The material the insert displaces is drawn in its own colour: a pile of chips in the well below a cutting insert, a bulge around the boss for a forming insert or at the leg tips of an expansion insert.',
        'Drag the hole diameter to see when the well fills to the bolt tip, when the expansion insert becomes a press fit and when a cutting insert has nothing left to cut. Strength has not been measured.']},
    params:P,controls:[{key:'s',label:'Service / installation replay',min:0,max:1,step:.01,affects:'all',note:'Loaded → bolt out → insert to the mouth → mandrel installs → mandrel out → driver seats the bolt.'},
      {type:'choice',key:'type',label:'Insert',options:[{label:'F2-09 expansion (Dodge Spred-Lok-type)',set:{mode:0,hole_d:4.7,relief:1.5}},
        {label:'F2-10 cutting (Ensat-type)',set:{mode:1,hole_d:4,relief:4.5}},{label:'F2-11 forming (SPIROL 10-type)',set:{mode:2,hole_d:4,relief:1.5}}],affects:'all',note:'Each preset brings its own hole size and relief; the cutting insert gets a chip well.'},
      {key:'hole_d',label:'Hole diameter',min:3.8,max:4.8,step:.05,unit:' mm',affects:'all',note:'Insert OD is 4.6: spread, cut or form what the hole leaves.'},
      {key:'wall_x',label:'Neighbouring wall offset',min:5,max:16,step:.5,unit:' mm',affects:'all',note:'The Ø14 tool handles have to pass it.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by the wall (tool handle)':d.access.toFixed(1)+' mm, tool handle to the wall',d.access<3?'warn':'ok'],
      p.mode===0?['Legs',d.pressFit?'hole smaller than the insert: a press fit, not an expansion insert':(d.th/D).toFixed(1)+'° of '+(d.thMax/D).toFixed(1)+'° open; tips Ø'+(2*d.tipR).toFixed(2)+' into a Ø'+p.hole_d.toFixed(2)+' hole; bite '+p.bite+' mm',d.pressFit?'warn':'ok']
        :p.mode===1?['Chip well',d.noCut?'hole is not smaller than the insert: nothing to cut':d.chipH.toFixed(2)+' mm of chips at ×'+p.fluff+'; '+d.chipRoom.toFixed(2)+' mm below the bolt tip / insert',d.noCut||d.chipRoom<.5?'warn':'ok']
        :['Hoop',d.noCut?'hole is not smaller than the insert: nothing to form':d.growMax.toFixed(2)+' mm outer growth, volume-conserving, drawn ×'+p.strain_draw+'; burst threshold unknown',d.noCut?'warn':'ok'],
      ['Boss wall',d.walls.toFixed(1)+' walls on '+p.nozzle+' ('+((p.boss_r-d.hole_r)/.6).toFixed(1)+' on 0.6)',d.walls<2?'warn':'ok'],
      ['Floor',d.floor.toFixed(1)+' mm under the well','ok'],['Head → insert',d.headGap.toFixed(2)+' mm axial','ok'],
      ['Thread → insert',d.threadGap.toFixed(2)+' mm radial, smooth envelopes; bolt engagement '+(100*d.eng).toFixed(0)+' %','ok']],
    works:{touch:[['bolt','insert'],['insert','host'],['displaced','host'],{a:'mandrel',b:'insert',s:.5}],moves:['insert','mandrel','driver','bolt'],stays:['host']},
    parts:[{n:1,name:'Sectioned boss, plate and neighbouring wall',tok:'--p3'},{n:2,name:'M3 self-tapping insert',tok:'--p4'},
      {n:3,name:'Installation mandrel and 2.5 mm hex driver',tok:'--p5',qty:2},{n:4,name:'Displaced host material (bulge or chips)',tok:'--p6'},
      {n:5,name:'M3 socket head cap screw',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[1,0,10],span:38,theta:-1.9,phi:1.3},elevation,elevationBox:'0 0 380 220'});
})();
