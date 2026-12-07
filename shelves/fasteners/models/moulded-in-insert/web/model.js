// F2-12 / F2-13 — moulded-in insert, OPEN (through) vs BLIND, as a choice. SPIROL-type Ø6.4/7.4 × 8 for M4, SKU TBD.
// MOCKUP ONLY, not a shop process; no cycle, pressure, temperature or shrinkage figure is claimed. Load: bolt tension +Z,
// head → plate → boss top → insert face; thread → insert; insert knurl → moulded plastic.
// Tool: 3 mm hex bit in a holder, driver +Z straight down the axis, swing 0; first: NOTHING comes off — but the core
// half is over the insert until the mould opens, so the tool cannot exist before stage 0. Handle drawn 6 mm; it continues.
// Replay: 0–.05 mould shut, insert on the core pin, shot begun · .05–.4 two flow fronts run round the insert from a gate on -Y
// (cut away) and meet on +Y: the knit plane, drawn as a V-notch, the F2-12 failure · .42–.52 core half lifts 14, then .52–.62
// shuttles -X 30 as a shuttle-table insert tool does (a fixed tool opens further instead); open row: cavity pin retracts 6 as a
// core pull · .64–.78 plate, bolt and driver descend from a park above the frame · .8–.96 bolt descends · 1 seated, driver engaged.
// Open: the core pin passes through the insert and meets a cavity pin — the bolt runs on into the hole the pin frees.
// Blind: closed end 1.5; thread depth 6.5 + plate 4 = 10.5 mm. A longer bolt STOPS on the blind floor and the head is held off
// the plate — the F2-13 failure, shown by the readout and a floating head, never by a clash. Nozzle: none, moulded; the printable
// adaptation (0.4/0.6) is a boss round a heat-set insert, joinery's heat-set-insert-boss. Driver access at defaults: none while the
// mould is shut (a fact, not a fault); 12 mm to the shuttled core half once open, at every bolt length. Moulding: insert loaded on
// the core pin by hand each cycle; no undercut; draft not drawn. Section: Y<0 cut from mould, boss, insert, plate; axis parts full.
// Round-in-round gaps floored at .05, the insert bond drawn as .05 so the probe sees the fit. shape.js: cavity half and pin fill high,
// a block with one well and a solid pin, argued. works: the boss is in neither list, the shot grows. Explode stages: tools rise then
// step aside (0) · mould halves and cavity pin part (1) · insert rises, shot drops (2): a knurled insert cannot leave sideways.
(function () {
  const A=Atlas,P={s:0,clr:.2,blind:0,bolt_l:10,R:12,boss_r:6.5,boss_h:10,ins_r:3.2,knurl_r:3.7,ins_l:8,ins_id:2,end_t:1.5,pin_r:1.95,
    cav_pin_r:2.3,cav_pin_l:10,floor_t:8,core_t:6,plate_r:10,plate_t:4,hole_r:2.3,bolt_r:1.95,head_r:3.5,head_h:4,sock_r:1.75,sock_d:2.5,
    bit_r:1.7,bit_l:6,cone_l:2.5,holder_r:4.5,holder_l:5,handle_r:6,handle_l:6,lift:14,shuttle:30,retract:6,park:44,th0:.4,delta:.15,ex:90,seg:24};
  const W=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),PI=Math.PI;
  const sec=(ro,ri,a0,a1,h,z,n)=>{const pts=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0)for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}else pts.push([0,0]);
    return A.extrude(A.poly(pts),h,z);};
  const half=(ro,ri,h,z,p)=>sec(ro,ri,0,PI,h,z,2*p.seg);
  function derive(p) {
    const c=Math.max(.05,p.clr),g=.05,blind=p.blind>0,f=W(p.s,.05,.4),thMax=PI/2-p.delta,th=p.th0+(thMax-p.th0)*f;
    const opn=W(p.s,.42,.52),sh=W(p.s,.52,.62),coreZ=p.lift*opn,coreX=-p.shuttle*sh,pinZ=-p.retract*W(p.s,.42,.58);
    const pin_l=blind?p.ins_l-p.end_t:p.ins_l,kb=blind?-(p.ins_l-p.end_t):-(p.ins_l-2),depth=blind?p.ins_l-p.end_t:p.ins_l;
    const plateZ=g+p.park*(1-W(p.s,.64,.78)),drop=W(p.s,.8,.96);
    const tipFit=p.plate_t+g-p.bolt_l,floorZ=-(p.ins_l-p.end_t),tipEnd=blind?Math.max(tipFit,floorZ):tipFit;
    const tip=plateZ+1+(tipEnd-g-1)*drop,headB=tip+p.bolt_l,headT=headB+p.head_h,bitZ=headT-p.sock_d+g;
    const access=p.shuttle-p.R-p.handle_r,excess=blind?Math.max(0,p.bolt_l-(p.plate_t+depth)):0;
    const engage=Math.min(p.bolt_l-p.plate_t,depth),through=blind?0:Math.max(0,p.bolt_l-p.plate_t-p.ins_l),headGap=headB-p.plate_t-g;
    return {c,g,blind,f,th,opn,sh,coreZ,coreX,pinZ,pin_l,kb,depth,plateZ,drop,tip,headB,headT,bitZ,access,excess,engage,through,headGap};
  }
  function pieces(p,d) {
    const n=p.seg,ro=p.boss_r,thB=PI-d.th;
    const bands=[[p.ins_r+d.g,-2,2],[p.knurl_r+d.g,d.kb,-2-d.kb],[p.ins_r+d.g,-p.ins_l,p.ins_l+d.kb],[d.blind?0:p.cav_pin_r+d.g,-p.boss_h,p.boss_h-p.ins_l]];
    const boss=[];for(const [ri,z,h] of bands){boss.push(sec(ro,ri,0,d.th,h,z,n),sec(ro,ri,thB,PI,h,z,n));}
    const insert=d.blind?[half(p.ins_r,p.ins_id,2,-2,p),half(p.knurl_r,p.ins_id,-2-d.kb,d.kb,p),half(p.ins_r,0,p.end_t,-p.ins_l,p)]
      :[half(p.ins_r,p.ins_id,2,-2,p),half(p.knurl_r,p.ins_id,4,-6,p),half(p.ins_r,p.ins_id,2,-p.ins_l,p)];
    const out=[
      {part:1,tag:'core half / B-side block with the core pin',at:[d.coreX,0,d.coreZ],stage:1,explode:[0,0,p.ex],geos:[
        half(p.R,0,p.core_t,0,p),A.cyl(p.pin_r,p.pin_r,d.pin_l,0,0,-d.pin_l)]},
      {part:1,tag:'cavity half / A-side block with the well',at:[0,0,0],stage:1,explode:[0,0,-p.ex],geos:[
        half(p.R,p.boss_r+d.g,p.boss_h,-p.boss_h,p),half(p.R,d.blind?0:p.cav_pin_r+d.g,p.floor_t,-p.boss_h-p.floor_t,p)]},
      {part:2,tag:'plate / clamped member, clearance hole',at:[0,0,d.plateZ],stage:1,explode:[[p.ex*.4,0,0],[0,0,p.ex*.4]],geos:[half(p.plate_r,p.hole_r,p.plate_t,0,p)]},
      {part:3,tag:'bolt / M4 socket head, smooth thread envelope',at:[0,0,d.tip],stage:0,jump:true,explode:[[0,0,p.ex*.7],[p.ex*.4,0,0]],geos:[
        A.cyl(p.bolt_r,p.bolt_r,p.bolt_l),A.cyl(p.head_r,p.head_r,p.head_h-p.sock_d,0,0,p.bolt_l),A.tube(p.head_r,p.sock_r,p.sock_d,0,0,p.bolt_l+p.head_h-p.sock_d)]},
      {part:4,tag:'driver / 3 mm hex bit, holder and handle stub',at:[0,0,d.bitZ],stage:0,explode:[[0,0,p.ex],[p.ex*.4,0,0]],geos:[
        A.cyl(p.bit_r,p.bit_r,p.bit_l),A.cyl(p.bit_r+.3,p.holder_r,p.cone_l,0,0,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l+p.cone_l),
        A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.cone_l+p.holder_l)]},
      {part:5,tag:'insert / moulded-in brass, knurl band, '+(d.blind?'closed end':'open through'),at:[0,0,0],stage:2,explode:[0,0,p.ex*.5],geos:insert},
      {part:6,tag:'boss / the shot, two flow fronts round the metal',at:[0,0,0],stage:2,explode:[0,0,-p.ex*.3],geos:boss}];
    if(!d.blind)out.splice(2,0,{part:1,tag:'cavity pin / seals the open end, retracts as a core pull',at:[0,0,d.pinZ],stage:1,explode:[0,0,-p.ex*1.4],geos:[
      A.cyl(p.cav_pin_r,p.cav_pin_r,p.cav_pin_l,0,0,-p.ins_l-p.cav_pin_l)]});
    return out;}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${200+2.5*x}" y="${190-2.5*(z+h)}" width="${2.5*w}" height="${2.5*h}" fill="var(${t})"/>`;
    const fw=p.R-p.boss_r,bw=p.boss_r-p.knurl_r,cx=d.coreX;
    svg.innerHTML=r(-p.R,-p.boss_h-p.floor_t,2*p.R,p.floor_t,'--p1')+r(-p.R,-p.boss_h,fw,p.boss_h,'--p1')+r(p.boss_r,-p.boss_h,fw,p.boss_h,'--p1')+
      r(cx-p.R,d.coreZ,2*p.R,p.core_t,'--p1')+r(cx-p.pin_r,d.coreZ-d.pin_l,2*p.pin_r,d.pin_l,'--p1')+
      (d.blind?'':r(-p.cav_pin_r,d.pinZ-p.ins_l-p.cav_pin_l,2*p.cav_pin_r,p.cav_pin_l,'--p1'))+
      r(-p.boss_r,-p.boss_h,bw,p.boss_h*d.f,'--p7')+r(p.knurl_r,-p.boss_h,bw,p.boss_h*d.f,'--p7')+
      r(-p.ins_r,-p.ins_l,p.ins_r-p.ins_id,p.ins_l,'--p6')+r(p.ins_id,-p.ins_l,p.ins_r-p.ins_id,p.ins_l,'--p6')+
      r(-p.plate_r,d.plateZ,2*p.plate_r,p.plate_t,'--p3')+r(-p.bolt_r,d.tip,2*p.bolt_r,p.bolt_l,'--p4')+r(-p.head_r,d.headB,2*p.head_r,p.head_h,'--p4')+
      r(-p.bit_r,d.bitZ,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.bitZ+p.bit_l,2*p.holder_r,p.cone_l+p.holder_l+p.handle_l,'--p5')+
      `<text x="8" y="18">↑ bolt tension · core lifts then shuttles ← · ${d.blind?'blind':'open / through'}</text><text x="8" y="252">Fill drawn as a level here; the model shows the two fronts</text>`;
  }
  Atlas.run({title:'Moulded-in insert, open and blind',eyebrow:'design-library / fasteners / moulded-in-insert',
    blurb:'A two-half mould, sectioned: the insert rides the core pin, the shot runs round it, the core lifts and shuttles clear, and an M4 bolt follows. Open passes the bolt through; blind stops it.',
    meta:[['Rows','F2-12 open · F2-13 blind'],['Insert','SPIROL-type moulded-in, M4, SKU TBD'],['Process','mockup — not a shop process']],
    how:['Mockup of a process the shop does not run. The core half carries a pin; the insert is slid onto it by hand and its open face seals against the core face. For the open row a second pin in the cavity half meets the core pin and seals the far end; for the blind row the closed end sits in the shot.',
      'The shot enters from a gate on the cut-away side and runs round the insert as two fronts. Where they meet, opposite the gate and tangent to the insert, is the knit plane: drawn as a V-notch, because that is where the open row fractures. No fill time, pressure or shrinkage is claimed.',
      'The core half lifts off the insert and shuttles sideways, as a shuttle-table insert tool does so the operator can load the next insert; a fixed tool opens further instead. For the open row the cavity pin then retracts as a core pull, freeing the through hole. The part is left in the well so the bolt can follow; a production tool ejects it and this replay does not show that.',
      'Plate, bolt and driver descend from above once the core is clear, and the bolt runs into the insert. Move the bolt length: an open insert passes a long bolt through into the freed hole; a blind insert stops it on its floor and the head is held off the plate, which is the F2-13 failure.',
      'Threads and knurls are smooth envelopes. Colours: mould, plate, bolt, driver, insert, shot. The printable stand-in for this row is a boss round a heat-set insert, which joinery already owns as <a href="/models/heat-set-insert-boss/">heat-set-insert-boss</a>.'],
    public:{title:'Mould an insert in',eyebrow:'Moraine Works / fasteners / moulded-in insert',blurb:'An insert loaded into the tool before the shot, open or blind.',
      meta:[['Insert','moulded-in, M4 class'],['Process','illustrative only']],how:['The insert rides a core pin; the plastic is shot round it, then the core lifts and shuttles clear.',
        'Two flow fronts meet opposite the gate at the insert. That knit plane is drawn as a notch: the open insert breaks there.',
        'A blind insert has a floor. Drag the bolt length past the thread depth and the head lifts off the plate instead of clamping.',
        'An open insert passes the bolt through into the hole its cavity pin leaves. Threads are drawn smooth; nothing here is a process number.']},
    params:P,controls:[{key:'s',label:'Service / moulding replay',min:0,max:1,step:.01,affects:'all',note:'Mould shut → fill → core lifts and shuttles → plate, bolt and driver descend → bolt seats.'},
      {type:'choice',key:'kind',label:'Insert',options:[{label:'Open / through (F2-12)',set:{blind:0}},{label:'Blind (F2-13)',set:{blind:1}}],affects:'all',note:'Open passes the bolt through; blind stops it on its floor.'},
      {key:'bolt_l',label:'Bolt length under the head',min:8,max:16,step:1,unit:' mm',affects:'all',note:'Past 10.5 mm a blind insert bottoms; open runs through.'}],derive,
    readouts:(p,d)=>[['Driver access',d.sh<1?'none yet; the core half is over the insert until the mould opens':d.access.toFixed(0)+' mm to the shuttled core half, straight down the axis',d.sh<1||d.access>=3?'ok':'warn'],
      ['Fill',d.f<=0?'shot begun; insert seated on the core pin, bore sealed by the pin':d.f<1?'two fronts running round the insert from the gate on the cut side':'full; the fronts met opposite the gate, at the insert','ok'],
      ['Knit line',d.f<1?'not yet formed':(d.blind?'same plane as the open row; the blind end sits under plastic':'where the fronts met, tangent to the insert: the fracture plane the row names'),'ok'],
      ['Mould',d.opn<=0?'shut':d.sh<1?'opening; core pin withdrawing, core shuttling clear'+(d.blind?'':', cavity pin retracting'):'open; part left in the well for the bolt, a production tool ejects it','ok'],
      ['Thread depth',d.blind?d.depth.toFixed(1)+' mm to the blind floor under a '+p.plate_t+' mm plate; bolt '+p.bolt_l+' mm'+(d.excess>0?' BOTTOMS, head held '+d.excess.toFixed(1)+' mm off the plate':' clears by '+(p.plate_t+d.depth-p.bolt_l).toFixed(1)+' mm')
        :'through; the '+p.bolt_l+' mm bolt runs '+d.through.toFixed(1)+' mm past the insert into the freed hole',d.excess>0?'warn':'ok'],
      ['Engagement',d.engage.toFixed(1)+' mm of thread in the insert of '+d.depth.toFixed(1),d.engage<2*p.bolt_r?'warn':'ok'],
      ['Head → plate',(d.drop>=1?d.excess:d.headGap).toFixed(2)+' mm',d.drop>=1&&d.excess>0?'warn':'ok'],
      ['Strength','unknown; no pull-out or torque figure exists for this insert or this plastic','ok']],
    works:{touch:[['insert','core half'],['boss','insert'],['boss','cavity half'],{a:'bolt',b:'plate',s:1},{a:'bolt',b:'insert',s:1},{a:'plate',b:'boss',s:1},{a:'driver',b:'bolt',s:1}],
      moves:['core half','cavity pin','plate','bolt','driver'],stays:['cavity half','insert']},
    parts:[{n:1,name:'Mould: core half, cavity half, cavity pin',tok:'--p1',qty:3},{n:2,name:'Clamped plate',tok:'--p3'},{n:3,name:'M4 socket-head bolt',tok:'--p4'},
      {n:4,name:'3 mm hex driver',tok:'--p5'},{n:5,name:'Moulded-in insert',tok:'--p6'},{n:6,name:'Moulded boss, the shot',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[-4,0,4],span:58,theta:-1.75,phi:1.15},elevation,elevationBox:'0 0 400 260'});
})();
