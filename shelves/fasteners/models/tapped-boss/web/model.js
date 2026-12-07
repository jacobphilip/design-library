// F1-08 through tapped boss / F1-09 blind tapped boss — ISO metric tap in a printed boss, then the machine screw.
// Size choice M3 (default) / M4 / M5: tap drill 2.5 / 3.3 / 4.2 from the ISO metric tap-drill table (standard, not
// measured here); pitch .5 / .7 / .8; screw is an ISO 4762 socket head cap (dk 5.5/7/8.5, k 3/4/5), threads drawn smooth.
// Load: tension +Z through the head into the boss top; the cut thread carries it into the boss wall. Pull-out and strip
// torque UNKNOWN. Nothing is clamped under the head — the coupon is the thread, the clamped part is omitted.
// Tool: the tap (chamfer cone → full thread, drawn 26 mm long to pass the plate — longer than an ISO 529 hand tap), shank and
// square in a T-handle tap wrench (bar along Y, Ø40 sweep), straight +Z; then a hex key as bit, holder and handle stub. First:
// nothing comes off. Service runs the INSTALL direction (as wood-screw-substrate does): s0 hole drilled, tools parked; 0–.08 tap slides in; .08–.35 tap cuts down — the bore opens from the drill Ø to the major Ø
// behind the chamfer and chips appear; .35–.48 tap unscrews out; .48–.55 parks; .55–.62 screw and key slide in;
// .62–.85 screw drives; .85–1 key lifts. --p6 is the CHIPS: through, a curl ring pushed out under the plate; blind, a
// pack on the hole floor. ⚠ Modelling choice: 35 % of the blind chips pack ahead of the tap at ×2 bulk, the rest ride
// the flutes — unmeasured. The tap stops on that pack: usable full thread = hole depth − chamfer − pack, and a screw
// longer than that BOTTOMS (drawn: the head stands proud, readout warns). Chamfer slider: 1–2 thr bottoming, 3–5 plug,
// 7–9 taper (ISO 529 classes). Nozzle .4: wall 3.0 from the major Ø = 7.5 walls (5 on .6). Access at defaults 6.0 mm,
// T-bar to the wall; wall offset ≤ 20 BLOCKED (warned). Engagement 2×D rule of thumb ⚠ unsourced. Moulding: round boss,
// +Z draft, no undercut; the thread is post-mould (tapped). Host and chips cut at Y<0 (lathe parts on +Y); tools full.
// Slider kinds: s motion; chamfer, hole depth, screw length, boss wall, wall offset are dimension controls. ⚠ The host is NOT
// in works.stays: its bore re-meshes as the tap cuts (as wood-screw-substrate's substrate does); the wall is the stays claim.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,mode:0,M:3,pitch:.5,drill_d:2.5,head_r:2.75,head_h:3,hex:2.5,screw_l:6,cham_thr:4,hole_depth:12,
    wall_t:3,boss_h:14,plate_x0:-14,plate_l:44,plate_half:10,plate_t:3,wall_x:26,wall_tn:2.4,wall_h:52,tap_thr:26,shank_l:10,sq:2,sq_l:4,
    wr_r:5,wr_h:10,bar_half:20,bar:4,tip_under:.15,fluff:2,ahead:.35,rr:.05,curl:1.5,bit_l:10,holder_r:3.5,holder_l:12,neck:6,handle_r:7,
    handle_l:24,park_x:18,park_z:4,park_b:20,start:.5,ex:50,segments:32};
  const W=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),D=Math.PI/180;
  function arc(ro,ri,a0,a1,h,z,p) {                                // closed annular sector on +Y, angles in degrees
    const pts=[],n=p.segments;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=(a0+(a1-a0)*i/n)*D;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  const ring=(ro,ri,h,z,p)=>arc(ro,ri,0,180,h,z,p);
  function disc(r,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function slab(x0,x1,yd,h,z,rb,p) {                              // +Y slab with a half-round notch of radius rb at the axis
    const pts=[[x0,yd],[x0,0]];
    if(rb>0){for(let i=0;i<=p.segments;i++){const a=Math.PI-i*Math.PI/p.segments;pts.push([rb*Math.cos(a),rb*Math.sin(a)]);}}
    pts.push([x1,0],[x1,yd]);return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),major_r=p.M/2,rd=p.drill_d/2,tipR=rd-p.tip_under,cham=p.cham_thr*p.pitch,boss_r=major_r+p.wall_t;
    const zf=p.mode?p.boss_h-p.hole_depth:-p.plate_t,rc=rd-p.rr,socket_r=p.hex/2*1.1,socket_d=p.head_h-1;
    const in1=W(p.s,0,.08),cut=W(p.s,.08,.35),up=W(p.s,.35,.48),out1=W(p.s,.48,.55),in2=W(p.s,.55,.62),drv=W(p.s,.62,.85),lift=W(p.s,.85,1);
    const k=p.ahead*p.fluff*(major_r*major_r-rd*rd)/(rc*rc),top=p.boss_h+p.park_z;
    const tipMin=p.mode?Math.max(zf+.05,(zf+.05+k*(p.boss_h-cham))/(1+k)):-p.plate_t-cham-.5;
    const deep=top-(top-tipMin)*cut,tapZ=top-(top-tipMin)*Math.max(0,cut-up),tapX=-p.park_x*(1-in1+out1);
    const envAt=(z,dp)=>z<=dp?0:tipR+(major_r-tipR)*Math.min(1,(z-dp)/cham),env=z=>envAt(z,deep);   // tap radius at z; the bore is cut to it
    const matCut=Math.max(0,Math.min(p.boss_h-zf,p.boss_h-cham-deep)),ro=rd+p.curl,ri=major_r+c+.05;
    const chipH=p.mode?k*matCut:p.fluff*(major_r*major_r-rd*rd)*matCut/(ro*ro-ri*ri);
    const n=Math.max(1,Math.round(p.boss_h-zf)),sh=(p.boss_h-zf)/n,slices=[];
    for(let i=0;i<n;i++){const za=zf+i*sh,r=env(za+sh);slices.push({za,h:sh,ri:Math.max(rd,r+c),riFull:Math.max(rd,envAt(za+sh,tipMin)+c)});}
    let fitZ=p.boss_h;for(const q of slices)if(q.riFull>=major_r){fitZ=q.za;break;}                // seat from the FINISHED thread, not the cut so far
    const seatZ=Math.max(p.boss_h,fitZ+p.screw_l),proud=seatZ-p.boss_h,startZ=p.boss_h+p.screw_l+p.start;
    const screwZ=startZ-(startZ-seatZ)*drv,screwX=p.park_x*(1-in2),driverZ=screwZ+p.head_h-socket_d+p.park_b*lift;
    const usable=p.mode?Math.max(0,p.boss_h-cham-tipMin):p.boss_h+p.plate_t,eng=Math.min(p.screw_l,usable);
    const barLow=tipMin+p.tap_thr+p.shank_l+p.sq_l+p.wr_h,drvLow=seatZ+p.head_h-socket_d+p.bit_l+p.holder_l+p.neck;
    const aBar=p.wall_x-(p.wall_h>barLow?p.bar_half:p.wr_r),aDrv=p.wall_x-(p.wall_h>drvLow?p.handle_r:p.holder_r);
    return {c,major_r,rd,tipR,cham,boss_r,zf,rc,socket_r,socket_d,tipMin,deep,tapZ,tapX,matCut,ro,ri,chipH,slices,fitZ,seatZ,proud,screwZ,screwX,driverZ,
      usable,eng,access:Math.min(aBar,aDrv),accessWho:aBar<=aDrv?'T-bar':'key handle',walls:p.wall_t/p.nozzle,floor:zf+p.plate_t,pack:p.mode?chipH:0,
      shallow:p.mode&&p.hole_depth<cham+p.pitch};
  }
  function pieces(p,d) {
    const host=[];
    if(p.mode){host.push(slab(p.plate_x0,p.plate_x0+p.plate_l,p.plate_half,p.plate_t,-p.plate_t,0,p));if(d.zf>0)host.push(disc(d.boss_r,d.zf,0,p));}
    for(const q of d.slices)host.push(q.za<-1e-6?slab(p.plate_x0,p.plate_x0+p.plate_l,p.plate_half,q.h,q.za,q.ri,p):ring(d.boss_r,q.ri,q.h,q.za,p));
    const chips=d.chipH>1e-3?[p.mode?disc(d.rc,d.chipH,d.zf,p):ring(d.ro,d.ri,d.chipH,-p.plate_t-d.chipH,p)]:[ring(d.boss_r+.03,d.boss_r,1,p.boss_h-1,p)];   // nothing cut yet: 0.03 mm placeholder shell
    const tz=p.tap_thr+p.shank_l,wz=tz+p.sq_l;
    return [
      {part:1,tag:'host / sectioned boss and plate, bore opening behind the tap',at:[0,0,0],explode:[0,0,0],geos:host},
      {part:1,tag:'wall / neighbouring wall the tool sweeps have to miss',at:[0,0,0],explode:[0,0,0],geos:[A.cube(p.wall_tn,p.plate_half,p.wall_h,p.wall_x,0,0)]},
      {part:2,tag:'screw / M'+p.M+' socket head cap screw, thread drawn smooth',at:[d.screwX,0,d.screwZ],stage:1,jump:true,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
        A.cyl(d.major_r-.05,d.major_r-.05,p.screw_l,0,0,-p.screw_l),A.cyl(p.head_r,p.head_r,p.head_h-d.socket_d),
        ring(p.head_r,d.socket_r,d.socket_d,p.head_h-d.socket_d,p),ring(p.head_r,d.socket_r,d.socket_d,p.head_h-d.socket_d,p).rotateZ(Math.PI)]},
      {part:3,tag:'tap / M'+p.M+' tap: chamfer, full thread, shank, square, T-handle tap wrench',at:[d.tapX,0,d.tapZ],stage:0,jump:true,explode:[0,0,p.ex],geos:[
        A.cyl(d.tipR,d.major_r,d.cham),A.cyl(d.major_r,d.major_r,p.tap_thr-d.cham,0,0,d.cham),A.cyl(p.sq/2*1.1,p.sq/2*1.1,p.shank_l,0,0,p.tap_thr),
        A.cube(p.sq,p.sq,p.sq_l,-p.sq/2,-p.sq/2,tz),A.cyl(p.wr_r,p.wr_r,p.wr_h,0,0,wz),A.cube(p.bar,2*p.bar_half,p.bar,-p.bar/2,-p.bar_half,wz+p.wr_h)]},
      {part:3,tag:'driver / hex key '+p.hex+' mm drawn as bit, holder and handle stub',at:[d.screwX,0,d.driverZ],stage:2,explode:[0,0,p.ex],geos:[
        A.cyl(p.hex/2,p.hex/2,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l),
        A.cyl(p.holder_r,p.handle_r,p.neck,0,0,p.bit_l+p.holder_l),A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.holder_l+p.neck)]},
      {part:4,tag:'chips / host material the tap removed: a curl ring under the plate or a pack on the floor',at:[0,0,0],stage:3,explode:[0,p.ex,0],geos:chips}];
  }
  function elevation(svg,p,d) {
    const X=x=>130+3*x,Z=z=>272-3*z,r=(x,z,w,h,t)=>w>1e-6&&h>1e-6?`<rect x="${X(x)}" y="${Z(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`:'';
    const prof=(pts,x,z,t)=>`<polygon points="${pts.concat(pts.slice().reverse().map(q=>[-q[0],q[1]])).map(q=>`${X(x+q[0])},${Z(z+q[1])}`).join(' ')}" fill="var(${t})"/>`;
    const x0=p.plate_x0,x1=p.plate_x0+p.plate_l,tz=p.tap_thr+p.shank_l,wz=tz+p.sq_l,sr=p.sq/2*1.1;
    let s=r(p.wall_x,0,p.wall_tn,p.wall_h,'--p3');
    if(p.mode)s+=r(x0,-p.plate_t,p.plate_l,p.plate_t,'--p3')+r(-d.boss_r,0,2*d.boss_r,d.zf,'--p3');
    for(const q of d.slices){const L=q.za<-1e-6?x0:-d.boss_r,R=q.za<-1e-6?x1:d.boss_r;s+=r(L,q.za,-q.ri-L,q.h,'--p3')+r(q.ri,q.za,R-q.ri,q.h,'--p3');}
    if(d.chipH>1e-3)s+=p.mode?r(-d.rc,d.zf,2*d.rc,d.chipH,'--p6'):r(-d.ro,-p.plate_t-d.chipH,d.ro-d.ri,d.chipH,'--p6')+r(d.ri,-p.plate_t-d.chipH,d.ro-d.ri,d.chipH,'--p6');
    s+=prof([[0,0],[d.tipR,0],[d.major_r,d.cham],[d.major_r,p.tap_thr],[sr,p.tap_thr],[sr,tz],[p.sq/2,tz],[p.sq/2,wz],[p.wr_r,wz],[p.wr_r,wz+p.wr_h],[p.bar/2,wz+p.wr_h],[p.bar/2,wz+p.wr_h+p.bar],[0,wz+p.wr_h+p.bar]],d.tapX,d.tapZ,'--p5');
    s+=prof([[0,-p.screw_l],[d.major_r-.05,-p.screw_l],[d.major_r-.05,0],[p.head_r,0],[p.head_r,p.head_h],[d.socket_r,p.head_h],[d.socket_r,p.head_h-d.socket_d],[0,p.head_h-d.socket_d]],d.screwX,d.screwZ,'--p4');
    s+=prof([[0,0],[p.hex/2,0],[p.hex/2,p.bit_l],[p.holder_r,p.bit_l],[p.holder_r,p.bit_l+p.holder_l],[p.handle_r,p.bit_l+p.holder_l+p.neck],[p.handle_r,p.bit_l+p.holder_l+p.neck+p.handle_l],[0,p.bit_l+p.holder_l+p.neck+p.handle_l]],d.screwX,d.driverZ,'--p5');
    svg.innerHTML=s+`<text x="8" y="18">↑ screw tension · tap and key come down +Z · section at y = 0</text><text x="8" y="306">${p.mode?'Blind: usable thread '+d.usable.toFixed(1)+' mm, chips packed '+d.pack.toFixed(1)+' mm':'Through: chips '+d.chipH.toFixed(1)+' mm curl under the plate'}${d.proud>.01?' · screw BOTTOMS, head '+d.proud.toFixed(1)+' mm proud':''}</text>`;
  }
  Atlas.run({title:'Tapped boss: through and blind',eyebrow:'design-library / fasteners / tapped-boss',
    blurb:'A printed boss drilled to the ISO tap-drill size, tapped with a hand tap in a T-wrench, then a socket head cap screw. Through, the chips leave out the bottom; blind, they pack on the floor and the tap bottoms on them.',
    meta:[['Row','F1-08 through / F1-09 blind'],['Tap drill','M3 2.5 · M4 3.3 · M5 4.2 (ISO metric table)'],['Screw','ISO 4762 socket head cap, M3 default'],['Pull-out / strip torque','unknown — not measured']],
    how:['Service runs the install. The hole is drilled at s = 0; the tap slides in over the axis, cuts down (the bore opens from the drill size to the major diameter behind its chamfer), unscrews out and parks; the screw and hex key slide in, the screw drives, the key lifts. Explode is separate.',
      'Through (F1-08): the tap passes the plate and the chips are pushed out the far side as a curl ring under the exit. Blind (F1-09): the chips have nowhere to go, so a share of them packs on the hole floor and the tap stops on the pack. Usable full thread is hole depth minus the chamfer minus the pack; drag the chamfer to a 9-thread taper tap or shorten the hole and the screw bottoms — its head stands proud of the boss and the readout says by how much. Drill deeper than the thread needs: that extra is the chip well.',
      'The chip share packed ahead of the tap (35 % at twice solid bulk) is a modelling choice, not a measurement; the rest is assumed to ride the flutes. Pull-out and the torque a printed thread strips at have not been measured — the 2×D engagement line is a plastics rule of thumb.',
      'Print the boss axis up so the tapped wall is hoops, not layer seams; tap after printing, with the boss supported, and back the tap out every turn or two on a blind hole to clear the pack. The tap is drawn 26 mm long so it can pass the plate, longer than a stock hand tap.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; tap, wrench and key --p5 Overture green PETG; chips --p6 Anycubic clear PETG. Host and chips are cut at the axis so the bore, the floor and the pack are visible; the neighbouring wall exists so the T-bar sweep has something to miss.'],
    public:{title:'Tapping a printed boss',eyebrow:'Moraine Works / fasteners / tapped boss',blurb:'Drill, tap, screw: the same boss through and blind, and where the chips go in each.',
      meta:[['Tap drill','M3 2.5 · M4 3.3 · M5 4.2 mm, ISO metric table'],['Strength','unmeasured']],
      how:['Service runs the install: the tap comes in on the axis, cuts the thread as it goes down, backs out, and the socket head screw follows with its hex key.',
        'Through, the tap passes the plate and the chips leave out the far side. Blind, they pack on the hole floor and the tap stops on them — the usable thread is what is left after the chamfer and the pack.',
        'Lengthen the chamfer or shorten the hole and the screw bottoms: its head stands off the boss and the readout says by how much. The cure is a deeper hole, a chip well below the thread, or a bottoming tap for the last turns.',
        'The chip pack is a modelling choice, not a measurement, and no pull-out or strip torque has been measured on a printed thread.']},
    params:P,controls:[{key:'s',label:'Service / install',min:0,max:1,step:.01,affects:'all',note:'Drilled → tap cuts → tap out → screw and key in → screw drives → key lifts.'},
      {type:'choice',key:'row',label:'Hole',options:[{label:'F1-08 through',set:{mode:0}},{label:'F1-09 blind',set:{mode:1}}],affects:'all',note:'Through: chips leave below. Blind: chips pack on the floor; the tap bottoms on them.'},
      {type:'choice',key:'size',label:'Thread size',options:[{label:'M3 × 0.5, drill 2.5',set:{M:3,pitch:.5,drill_d:2.5,head_r:2.75,head_h:3,hex:2.5}},
        {label:'M4 × 0.7, drill 3.3',set:{M:4,pitch:.7,drill_d:3.3,head_r:3.5,head_h:4,hex:3}},{label:'M5 × 0.8, drill 4.2',set:{M:5,pitch:.8,drill_d:4.2,head_r:4.25,head_h:5,hex:4}}],affects:'all',note:'ISO metric tap drill = major − pitch; ISO 4762 head.'},
      {key:'cham_thr',label:'Tap chamfer',min:1.5,max:9,step:.5,unit:' threads',affects:'all',note:'1–2 bottoming, 3–5 plug, 7–9 taper (ISO 529): the chamfer is thread the screw cannot use.'},
      {key:'hole_depth',label:'Blind hole depth',min:3,max:13,step:.5,unit:' mm',affects:'all',note:'Blind only. Drill deeper than the thread: the surplus is the chip well.'},
      {key:'screw_l',label:'Screw length',min:3,max:14,step:.5,unit:' mm',affects:'all',note:'Longer than the usable thread and the screw bottoms; the head stands proud.'},
      {key:'wall_t',label:'Boss wall',min:.6,max:5,step:.1,unit:' mm',affects:'all',note:'Wall from the major diameter to the outside of the boss; counted in nozzle walls.'},
      {key:'wall_x',label:'Neighbouring wall offset',min:12,max:30,step:.5,unit:' mm',affects:'all',note:'The Ø40 T-bar sweep and the Ø14 key handle have to miss it.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by the wall ('+d.accessWho+')':d.access.toFixed(1)+' mm, '+d.accessWho+' to the wall',d.access<3?'warn':'ok'],
      p.mode?['Usable thread',d.shallow?'hole shallower than the chamfer: nothing usable':d.usable.toFixed(1)+' mm full thread = '+p.hole_depth+' hole − '+d.cham.toFixed(1)+' chamfer − '+d.pack.toFixed(1)+' packed chips; screw needs '+p.screw_l,d.shallow||d.proud>.01?'warn':'ok']
        :['Engagement',d.eng.toFixed(1)+' mm = '+(d.eng/p.M).toFixed(1)+'×D through '+(p.boss_h+p.plate_t)+' mm of boss and plate (2×D rule of thumb ⚠ unsourced); strip torque unknown',d.eng<2*p.M?'warn':'ok'],
      ['Screw seat',d.proud>.01?'BOTTOMS: head '+d.proud.toFixed(1)+' mm proud of the boss — deeper hole, chip well or bottoming tap':'head on the boss top; thread → bore '+(d.c+.05).toFixed(2)+' mm radial, smooth envelopes',d.proud>.01?'warn':'ok'],
      ['Chips',p.mode?d.chipH.toFixed(1)+' mm packed on the floor at ×'+p.fluff+' bulk, '+(100*p.ahead)+' % ahead of the tap (modelling choice)':d.chipH.toFixed(1)+' mm curl ring under the plate at ×'+p.fluff+' bulk','ok'],
      ['Boss wall',d.walls.toFixed(1)+' walls on '+p.nozzle+' ('+(p.wall_t/.6).toFixed(1)+' on 0.6) from the major Ø',d.walls<2?'warn':'ok'],
      ['Floor',p.mode?d.floor.toFixed(1)+' mm under the hole floor':'through — no floor','ok']],
    works:{touch:[{a:'screw',b:'host',s:1},{a:'tap',b:'host',s:.35},{a:'chips',b:'host',s:1}],moves:['tap','screw','driver'],stays:['wall']},
    parts:[{n:1,name:'Sectioned boss, plate and neighbouring wall',tok:'--p3'},{n:2,name:'Socket head cap screw',tok:'--p4'},
      {n:3,name:'Tap in T-handle wrench, and hex key',tok:'--p5',qty:2},{n:4,name:'Chips (removed host material)',tok:'--p6'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[0,0,22],span:80,theta:-1.9,phi:1.3},elevation,elevationBox:'0 0 300 316'});
})();
