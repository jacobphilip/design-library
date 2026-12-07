// F7-01 / F7-02 / F7-03 / F7-04 — Bolted pad: a printed pad (48 × 30 × 12, sectioned to +Y) bolted to a 5 mm steel plate, four ways, one choice. WHERE THE CLAMP LOAD GOES.
// Bolt ISO 4017 M6 (Ø6, hex 10 AF × 4), nut ISO 4032 M6 below the plate (10 AF × 5), washer ISO 7089 M6 (12 × 6.4 × 1.6) under the head; holes Ø6.6 (ISO 273 medium). No threads drawn.
// A (F7-01) control: head → washer → PAD → plate → nut — the pad carries the clamp and creeps. B (F7-02): steel limiter Ø9 × Ø6.4 × lim_len in the bore — head → washer → LIMITER → plate; the pad is in no load path.
// C (F7-03): Ø10 × 25 steel standoff under the head — the pad still carries the clamp, the bolt has 2.3× the elastic length. D (F7-04): ISO 7093-1 M6 washer 18 × 6.4 × 1.6 — 2.7× the bearing area, the same plastic path.
// Tension +Z: head → washer → seat (pad top, or limiter top) → plate; nut → plate underside. The seat is the annulus under the washer, emitted as its own geo of the pad so it can sink.
// Service: 0–.3 TIME — the seat sinks by `creep`; washer, head, bolt and nut follow and the play appears under the nut. DRAWN, NOT MEASURED: the direction is physics, the number is the slider.
//   .3–.6 the 10 mm nut driver comes down +Z onto the head and the 10 mm open-end wrench slides in −X under the plate · .6–.8 the nut drops with the wrench · .8–1 the bolt lifts out with the driver. Washer, limiter, standoff stay.
// Creep in B is capped at what the limiter allows (pad_t − lim_len); a proud limiter leaves the pad unclamped. In D it is scaled by the 12-OD / 18-OD bearing-area ratio (pressure-driven; illustrative).
// Tools: 10 mm nut driver (socket Ø14 × 18, shank Ø7 × 8, handle Ø24 drawn 22 mm and continuing ⚠ no SKU), +Z; 10 mm open-end wrench (jaw 4 × 4, handle to 60 mm and continuing), −X. First: nothing.
// Access at defaults 8.0 mm (handle Ø24 to the upstand wall at 20); wall_x 9 BLOCKS — the handle stops on the wall top and nothing comes out. C's standoff lifts the handle above the wall: 13 mm.
// Bolt stretch per kN = grip / (E·As), E 206 GPa, As 20.1 mm² (M6): 0.0045 mm/kN at an 18.6 mm grip. Preload: UNKNOWN — no torque wrench; the readout turns creep into kN of stretch, never into a target.
// Nozzle 0.4: no rim or floor is counted — a solid pad 12 thick with a Ø6.6 (or Ø9.4) bore and ≥ 19 mm of wall around it. Draft Y (pad and upstand), undercut N, side action N.
// Pad, plate, seat, washer, limiter, standoff, nut and socket sectioned to +Y; bolt, driver shank / handle and wrench whole. Colours: pad --p3, bolt + nut --p4, tools --p5, plate --p6, washer / limiter / standoff --p7.
// Numbers: ISO 4017 / 4032 / 7089 / 7093-1 / 273 / 898-1 from the standards; the creep, the tool envelope and the wall are ⚠ choices, not measurements. 2026-09-25.
(function () {
  const A=Atlas,P={s:0,clr:.2,kind:0,creep:.3,wall_x:20,lim_len:12,lim:0,sp_h:0,w_od:12,w_id:6.4,w_t:1.6,pad_t:12,pad_w:48,D:30,plate_t:5,plate_w:80,bolt_r:3,hole_r:3.3,head_af:10,head_h:4,
    lim_od:9,lim_id:6.4,sp_od:10,nut_af:10,nut_h:5,proud:3,wall_t:4,wall_h:30,sock_ro:7,sock_l:18,sock_lift:.5,shank_r:3.5,shank_l:8,hand_r:12,hand_cone:5,hand_show:22,
    jaw_t:4,jaw_l:9,jaw_h:4,wr_L:60,wr_w:12,park:35,wr_park:45,nut_drop:22,As:20.1,E:206000,ex:110,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,p)=>{const o=[];for(let i=p.seg;i>=0;i--){const a=i*Math.PI/p.seg;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const arcF=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const slab=(x0,x1,r,h,z,p)=>A.extrude(A.poly([[x0,0],...arc(r,p),[x1,0],[x1,p.D],[x0,p.D]]),h,z);            // sectioned plate, half-hole on the axis
  const ring=(ro,ri,h,z,p)=>A.extrude(A.poly([...arcF(ro,0,Math.PI,p.seg),...arcF(ri,Math.PI,0,p.seg)]),h,z);   // sectioned washer / limiter / socket
  const hexPts=R=>[0,1,2,3,4,5].map(i=>[R*Math.cos(i*Math.PI/3),R*Math.sin(i*Math.PI/3)]);
  const halfHex=(af,ri,h,z,p)=>{const R=af/Math.sqrt(3);return A.extrude(A.poly([[-R,0],...arc(ri,p),[R,0],[R/2,af/2],[-R/2,af/2]]),h,z);};
  const area=(od,id)=>Math.PI/4*(od*od-id*id);
  function derive(p) {
    const c=Math.max(.05,p.clr),k=p.kind,lim=p.lim>0,areaW=area(p.w_od,p.w_id),area12=area(12,p.w_id),limShort=lim?p.pad_t-p.lim_len:0;
    const creepK=k===3?p.creep*area12/areaW:p.creep,creepEff=lim?Math.max(0,Math.min(creepK,limShort)):creepK,creepNow=creepEff*win(p.s,0,.3);
    const boreR=lim?p.lim_od/2+c:p.hole_r,seatR=p.w_od/2+1.5,seatTop=p.pad_t-creepNow,wBot=lim?Math.max(seatTop,p.lim_len):seatTop,wTop=wBot+p.w_t,hb=wTop+p.sp_h;
    const grip=hb+p.plate_t,L=grip+p.nut_h+p.proud,nutTop=-p.plate_t-creepNow,nutZ=nutTop-p.nut_h,stretch=grip/(p.E*p.As)*1000;   // mm per kN
    const z0=hb+p.sock_lift,z1=z0+p.sock_l,z2=z1+p.shank_l,wallTop=p.pad_t+p.wall_h,rmax=z2<wallTop?p.hand_r:(z0<wallTop?p.sock_ro:0);
    const access=p.wall_x-rmax,blocked=access<=0,by=rmax===p.hand_r?'handle':'socket',tzSeat=blocked?(p.wall_x-p.sock_ro-c>0&&z2<wallTop?wallTop+c-z2:wallTop+c-z0):0;
    const rise=win(p.s,.3,.6),lift=blocked?0:(L+6)*win(p.s,.8,1),tz=tzSeat+p.park*(1-rise)+lift,nutDrop=blocked?0:p.nut_drop*win(p.s,.6,.8),wrX=-p.wr_park*(1-rise);
    return {c,k,lim,areaW,area12,limShort,creepEff,creepNow,boreR,seatR,seatTop,wBot,wTop,hb,grip,L,nutTop,nutZ,stretch,z0,z1,z2,wallTop,access,blocked,by,tz,lift,nutDrop,wrX,rise,
      sockBore:p.head_af/Math.sqrt(3)+c,nutBore:p.bolt_r+c,kN:creepEff/stretch,path:lim&&limShort<=0?'metal':'plastic'};
  }
  function pieces(p,d) {const W=p.pad_w/2,jy=p.nut_af/2+d.c,zj=d.nutZ+(p.nut_h-p.jaw_h)/2,o=[
    {part:1,tag:'pad / printed, sectioned, upstand wall beside the axis; the seat under the washer is its own geo and sinks',at:[0,0,0],explode:[0,0,0],geos:[
      slab(-W,W,d.seatR,p.pad_t,0,p),ring(d.seatR,d.boreR,d.seatTop,0,p),A.cube(p.wall_t,p.D,p.wall_h,p.wall_x,0,p.pad_t)]},
    {part:2,tag:'bolt / ISO 4017 M6 × '+d.L.toFixed(0)+', hex head, smooth shank',at:[0,0,d.lift],stage:2,explode:[[0,0,p.ex],[p.ex/2,0,0]],geos:[
      A.cyl(p.bolt_r,p.bolt_r,d.L,0,0,d.hb-d.L),A.extrude(A.poly(hexPts(p.head_af/Math.sqrt(3))),p.head_h,d.hb)]},
    {part:3,tag:'driver / 10 mm nut driver: socket, shank, handle continues',at:[0,0,d.tz],stage:1,explode:[0,0,1.5*p.ex],geos:[
      ring(p.sock_ro,d.sockBore,p.sock_l,d.z0,p),A.cyl(p.shank_r,p.shank_r,p.shank_l,0,0,d.z1),A.cyl(p.shank_r,p.hand_r,p.hand_cone,0,0,d.z2),A.cyl(p.hand_r,p.hand_r,p.hand_show,0,0,d.z2+p.hand_cone)]},
    {part:4,tag:'plate / steel, 5 mm, hole Ø6.6 — what the pad is clamped to',at:[0,0,0],stage:5,explode:[0,0,-p.ex/2],geos:[slab(-p.plate_w/2,p.plate_w/2,p.hole_r,p.plate_t,-p.plate_t,p)]},
    {part:5,tag:'washer / '+(p.w_od>14?'ISO 7093-1 M6, 18 OD':'ISO 7089 M6, 12 OD')+' — stays on the seat',at:[0,0,0],stage:3,explode:[[0,0,p.ex/2],[-p.ex/2,0,0]],geos:[ring(p.w_od/2,p.w_id/2,p.w_t,d.wBot,p)]},
    {part:2,tag:'nut / ISO 4032 M6 under the plate',at:[0,0,-d.nutDrop],stage:4,explode:[0,0,-.8*p.ex],geos:[halfHex(p.nut_af,d.nutBore,p.nut_h,d.nutZ,p)]},
    {part:3,tag:'wrench / 10 mm open end under the plate, from −X, handle continues',at:[d.wrX,0,-d.nutDrop],stage:4,explode:[-p.ex,0,-.8*p.ex],geos:[
      A.cube(2*p.jaw_l,p.jaw_t,p.jaw_h,-p.jaw_l,jy,zj),A.cube(2*p.jaw_l,p.jaw_t,p.jaw_h,-p.jaw_l,-jy-p.jaw_t,zj),
      A.cube(6,2*(jy+p.jaw_t),p.jaw_h,-p.jaw_l-6,-jy-p.jaw_t,zj),A.cube(p.wr_L-p.jaw_l-6,p.wr_w,p.jaw_h,-p.wr_L,-p.wr_w/2,zj)]}];
    if(d.lim)o.push({part:5,tag:'limiter / steel Ø9 × Ø6.4 × '+p.lim_len.toFixed(1)+' in the bore — takes the clamp',at:[0,0,0],stage:3,explode:[[0,0,.4*p.ex],[p.ex/2,0,0]],geos:[ring(p.lim_od/2,p.lim_id/2,p.lim_len,0,p)]});
    if(p.sp_h>0)o.push({part:5,tag:'standoff / steel Ø10 × '+p.sp_h.toFixed(0)+' under the head — elastic length',at:[0,0,0],stage:3,explode:[[0,0,.9*p.ex],[-p.ex/2,0,0]],geos:[ring(p.sp_od/2,p.w_id/2,p.sp_h,d.wTop,p)]});
    return o;}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${170+x}" y="${230-(z+h)}" width="${w}" height="${h}" fill="var(${t})"/>`,W=p.pad_w/2,R=p.plate_w/2,hr=p.head_af/Math.sqrt(3);
    let s=r(-W,0,W-d.seatR,p.pad_t,'--p3')+r(d.seatR,0,W-d.seatR,p.pad_t,'--p3')+r(-d.seatR,0,d.seatR-d.boreR,d.seatTop,'--p3')+r(d.boreR,0,d.seatR-d.boreR,d.seatTop,'--p3')+r(p.wall_x,p.pad_t,p.wall_t,p.wall_h,'--p3')+
      r(-R,-p.plate_t,R-p.hole_r,p.plate_t,'--p6')+r(p.hole_r,-p.plate_t,R-p.hole_r,p.plate_t,'--p6')+r(-p.w_od/2,d.wBot,p.w_od,p.w_t,'--p7')+
      r(-p.bolt_r,d.hb-d.L+d.lift,2*p.bolt_r,d.L,'--p4')+r(-hr,d.hb+d.lift,2*hr,p.head_h,'--p4')+r(-p.nut_af/2,d.nutZ-d.nutDrop,p.nut_af,p.nut_h,'--p4')+
      r(-p.sock_ro,d.z0+d.tz,2*p.sock_ro,p.sock_l,'--p5')+r(-p.shank_r,d.z1+d.tz,2*p.shank_r,p.shank_l,'--p5')+r(-p.hand_r,d.z2+d.tz,2*p.hand_r,p.hand_cone+p.hand_show,'--p5')+
      r(-p.wr_L+d.wrX,d.nutZ-d.nutDrop+.5,p.wr_L+p.jaw_l,p.jaw_h,'--p5');
    if(d.lim)s+=r(-p.lim_od/2,0,p.lim_od,p.lim_len,'--p7');if(p.sp_h>0)s+=r(-p.sp_od/2,d.wTop,p.sp_od,p.sp_h,'--p7');
    svg.innerHTML=s+`<text x="8" y="18">T +Z · head → washer → ${d.path==='metal'?'limiter':'pad'} → plate → nut · Service ${p.s.toFixed(2)}</text>`+
      `<text x="8" y="336">Clamp path ${d.path} · creep drawn ${d.creepNow.toFixed(2)} mm · driver ${d.blocked?'BLOCKED by the wall':d.access.toFixed(1)+' mm to the wall'}</text>`;
  }
  Atlas.run({title:'Bolted pad',eyebrow:'design-library / fasteners / bolted-pad',
    blurb:'A printed pad bolted to a steel plate with an M6: the plain pad, a compression limiter, a long-grip standoff and a load-spreading washer. Where the clamp load goes, and what it does to the plastic.',
    meta:[['Rows','F7-01 · F7-02 · F7-03 · F7-04'],['Bolt','ISO 4017 M6, nut ISO 4032'],['Tool','10 mm nut driver +Z · 10 mm wrench −X'],['Preload / creep','unknown — creep is drawn, not measured']],
    how:['The plain pad (A) puts the plastic in the clamp path: head → washer → pad → plate. Plastic under a bolt head relaxes; the first 0.3 of the slider is time, and the seat sinks by the creep slider. The bolt follows and the play shows up under the nut.',
      'Bolt stretch is grip / (E·As): 0.0045 mm per kN on an 18.6 mm grip. 0.3 mm of creep is 67 kN of stretch — more than an M6 8.8 can hold (16 kN, ISO 898-1) — so the preload is gone long before the creep stops.',
      'The limiter (B) is a steel sleeve the length of the pad: head → washer → limiter → plate. The plastic is not in the path and cannot relax anything. Short sleeve: the plastic carries the clamp until it creeps down to the sleeve. Proud sleeve: the pad is held by nothing.',
      'The standoff (C) keeps the plastic in the path but gives the bolt 2.3× the elastic length, so the same creep costs less of the preload — a help, not a cure. It also lifts the driver handle clear of the upstand wall.',
      'The 18 OD washer (D) has 2.7× the bearing area of the 12 OD one, and creep is pressure-driven, so it is drawn creeping 2.7× less. Same path, slower loss. A bare M6 head bears on 31 mm² — never on plastic without a washer.',
      'Pad --p3, bolt and nut --p4, driver and wrench --p5, plate --p6, washer / limiter / standoff --p7. Pad, plate, nut, socket and the round metal parts are sectioned; no threads drawn.'],
    public:{title:'Bolting a printed pad down',eyebrow:'Moraine Works / fasteners / bolted pad',blurb:'A printed pad on a steel plate, four ways: where the bolt’s clamp load goes, and why the plastic loses it.',
      meta:[['Bolt','M6 hex, nut below'],['Preload','unmeasured — the creep is drawn to a slider']],how:['The section shows the pad on the plate, the bolt through both, the washer under the head and the nut below.',
        'Plastic under a bolt head slowly gives. The first part of the slider is time: the seat sinks, the bolt follows, and a gap opens under the nut. The bolt stretched only hundredths of a millimetre, so the clamp is gone.',
        'A steel sleeve the length of the pad takes the clamp instead, and the plastic feels nothing. A longer bolt on a standoff stretches more and tolerates more creep. A wider washer spreads the load and slows the creep.',
        'Service brings the nut driver down and the wrench in under the plate, drops the nut, and lifts the bolt out. The wall beside the bolt shows what the driver handle has to clear.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0–.3 time (creep); .3–.6 tools seat; .6–.8 nut drops; .8–1 bolt lifts out.'},
      {type:'choice',key:'kind',label:'Clamp path',options:[
        {label:'Plain bolted pad — the control (F7-01)',set:{kind:0,w_od:12,lim:0,lim_len:12,sp_h:0}},
        {label:'Compression limiter in the bore (F7-02)',set:{kind:1,w_od:12,lim:1,lim_len:12,sp_h:0}},
        {label:'Long-grip standoff under the head (F7-03)',set:{kind:2,w_od:12,lim:0,lim_len:12,sp_h:25}},
        {label:'Load-spreading washer, ISO 7093 (F7-04)',set:{kind:3,w_od:18,lim:0,lim_len:12,sp_h:0}}],affects:'all',note:'ISO 4017 / 4032 / 7089 / 7093-1; limiter and standoff are ⚠ generic steel parts.'},
      {key:'creep',label:'Creep of the pad under the washer',min:0,max:.8,step:.05,unit:' mm',affects:'all',note:'Drawn over the first .3 of Service. Illustrative — nothing here is measured.'},
      {key:'lim_len',label:'Limiter length (B only)',min:10,max:14,step:.1,unit:' mm',affects:'all',note:'Pad is 12: short and the plastic carries until it creeps to the sleeve; long and the pad is loose.'},
      {key:'wall_x',label:'Upstand wall from the axis',min:9,max:24,step:1,unit:' mm',affects:'all',note:'The driver handle is Ø24, the socket Ø14; 9 blocks the handle (the standoff lifts it clear).'}],derive,
    readouts:(p,d)=>[['Driver access',d.blocked?'BLOCKED by the wall — the '+d.by+' stops on it, nothing comes out':d.access.toFixed(1)+' mm, '+d.by+' to the wall',d.access<3?'warn':'ok'],
      ['Clamp path',d.k===1?(d.limShort<0?'NEITHER — limiter '+(-d.limShort).toFixed(1)+' mm proud: the pad is held by nothing and rattles under the washer':d.limShort>0?'plastic FIRST — limiter '+d.limShort.toFixed(1)+' mm short; the pad carries the clamp until it creeps that far, then the sleeve takes it':'metal — head → washer → limiter → plate; the pad is in no load path'):
        d.k===2?'plastic — through a 25 mm standoff: grip '+d.grip.toFixed(1)+' mm, '+(d.grip/18.6).toFixed(1)+'× the elastic length':d.k===3?'plastic — under an 18 OD washer, '+(d.areaW/d.area12).toFixed(1)+'× the bearing area':'plastic — head → washer → pad → plate; the pad carries the clamp',d.k===1&&d.limShort!==0?'warn':'ok'],
      ['Bearing area',d.areaW.toFixed(0)+' mm² under the washer = '+(1000/d.areaW).toFixed(1)+' MPa per kN; a bare M6 head is ~31 mm²','ok'],
      ['Creep','drawn '+d.creepNow.toFixed(2)+' of '+d.creepEff.toFixed(2)+' mm (slider'+(d.k===3?' × 12/18 OD area':'')+(d.lim?', capped by the limiter':'')+') — illustrative, not measured','ok'],
      ['Bolt stretch',d.stretch.toFixed(4)+' mm per kN over a '+d.grip.toFixed(1)+' mm grip (E 206 GPa, As 20.1 mm²)','ok'],
      ['Preload after creep',d.path==='metal'?'held — the limiter carries the clamp and the plastic cannot relax it':d.creepEff<=0?'held — no creep set':d.creepEff.toFixed(2)+' mm of creep = '+d.kN.toFixed(0)+' kN of stretch'+(d.kN>16?' — beyond what an M6 8.8 holds (16 kN, ISO 898-1): the preload is GONE':' — a large part of any real preload'),'ok'],
      ['Play under the nut',d.creepNow.toFixed(2)+' mm at this point of the slider','ok'],
      ['Bolt','M6 × '+d.L.toFixed(0)+' ('+d.grip.toFixed(1)+' grip + nut + '+p.proud+' proud) ⚠ round up to a stock length; no threads drawn','ok'],
      ['Torque','unknown — no torque wrench; snug-plus, and on plastic that is already too much','ok'],
      ['Head → seat gap',d.lift.toFixed(2)+' mm · thread → nut '+d.c.toFixed(2)+' mm radial, smooth envelope','ok']],
    works:{touch:[['bolt','washer'],['washer','pad'],['pad','plate'],['nut','plate'],['bolt','nut']],moves:['driver','wrench','nut','bolt'],stays:['pad','plate','washer']},
    parts:[{n:1,name:'Printed pad with the upstand wall',tok:'--p3'},{n:2,name:'ISO 4017 M6 bolt and ISO 4032 nut',tok:'--p4'},{n:3,name:'10 mm nut driver, 10 mm open-end wrench',tok:'--p5'},
      {n:4,name:'Steel plate, 5 mm',tok:'--p6'},{n:5,name:'Washer (ISO 7089 / 7093-1), limiter, standoff',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,15,12],span:190,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 345'});
})();
