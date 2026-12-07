// F5-12 / F5-13 / F5-14 — Structural wood fastener: a 2x6 ledger (1.5 × 5.5 in, PS 20) on the edge of a 2x4 stud, three ways, one choice.
// A (F5-12): ⅜ × 5 in lag, ASME B18.2.1 (hex 9/16 AF × ¼, shank Ø9.53, 2 in plain + 3 in thread), washer under the head (USS ⅜ 25.4 OD × 11.1 × 2.1 ⚠ table, no row standard).
//   Tension +Z: head → washer → ledger face; the thread bears in the stud's side grain. The stud gets a TWO-diameter lead hole: shank Ø for the plain length, PILOT for the thread.
//   Pilot = ROOT (6.7 mm ⚠ — the row calls that rule speculative) by default; the slider runs it to the major, where the lag never bites. Tip lands 2.1 mm short of the stud's far face.
//   Tool: ⅜-drive ratchet + 9/16 socket (Ø21.5 × 26, head Ø34 × 12, handle 16 × 8 drawn to 60 mm and continuing ⚠ no SKU), +Z. First: nothing — two hands and a socket that fits.
// B (F5-13): ISO 4017 M10 × 80 through 23/32 ply (18.26, APA PS 1), ISO 7093-1 M10 fender washers (30 OD × 2.5) both faces, ISO 4032 nut (8.4 × 16 AF) below. BOTH FACES ACCESSIBLE:
//   socket +Z on the head, 16 mm open-end wrench along −X under the ply (two tools). Ledger and ply holes Ø11 ⚠ (ISO 273 medium — not in the row).
// C (F5-14): #10 × 3½ in washer-head construction screw (SPAX / GRK RSS type ⚠ head Ø11.5 × 3, shank 4.8) on a FLAT land, no countersink; T25 bit (ISO 10664, A = 4.43) — CONFIRM the bit on the box.
// Service: .3–.6 tool seats (in B the wrench slides in under the ply at the same time) · .6–.8 nut drops with the wrench (B only) · .6 (A, C) or .8 (B) –1 the fastener backs out with the tool:
//   unscrewing drawn as a lift of its full length + 6 mm, no threads drawn. Washers stay on the wood; the far washer is drawn where it was.
// Upright: the next member standing on the ledger at wall_x from the axis (part of the host). Access at defaults 7.0 mm (ratchet head Ø34 to the upright); wall_x 16 BLOCKS — the tool stops on it and nothing backs out.
// Withdrawal, torque, kN: UNKNOWN — speculative per the row; the shop has no torque wrench or crane scale. Stop at snug-plus.
// Edge distances read against the 3×D note in research/libraries-2026-09-24 (a glulam note ⚠, not a framing rule). Hosts are wood in every choice — no nozzle wall count applies; a printed land is F4-18.
// Draft n/a (wood); a printed bracket version drafts Y, undercut N, side action N. Ledger, stud / ply, washers, socket and nut sectioned to +Y; fastener, ratchet head, handle, driver and wrench whole.
// The stud / ply piece is tagged for what it is, not 'receiver': solid timber is not a housing, and shape.js's fill rule keys on that word. Header line 12 of 18.
// Numbers: research where it had them (2x6, 2x4, 23/32, 3×D); the rows' named standards otherwise (B18.2.1, ISO 4017 / 4032 / 7093 / 10664); ⚠ marks what neither gives.
(function () {
  const A=Atlas,P={s:0,clr:.2,kind:0,pilot_d:6.7,wall_x:24,led_t:38.1,led_w:139.7,D:40,rec_w:38.1,rec_t:88.9,f_len:127,f_r:4.765,plain:50.8,root_r:3.35,tip:6,
    head_af:14.29,head_h:6.35,head_r:5.75,rec_d:2,w_od:25.4,w_id:11.1,w_t:2.1,led_hole:0,nut_h:8.4,nut_af:16,sock_ro:10.75,sock_l:26,sock_lift:.5,rat_r:17,rat_h:12,
    hand_in:12,hand_L:60,hand_w:16,hand_t:8,bit_r:2.2,bit_l:25,hold_r:5.5,hold_l:30,cone_r:17,cone_h:6,handle_show:16,jaw_t:5,jaw_l:11,jaw_h:6,wr_L:60,wr_w:14,
    up_t:38.1,up_h:60,park:35,wr_park:40,nut_drop:20,ex:140,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,p)=>{const o=[];for(let i=p.seg;i>=0;i--){const a=i*Math.PI/p.seg;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const arcF=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const slab=(x0,x1,r,h,z,p)=>A.extrude(A.poly([[x0,0],...arc(r,p),[x1,0],[x1,p.D],[x0,p.D]]),h,z);            // sectioned plate, half-hole on the axis
  const ring=(ro,ri,h,z,p)=>A.extrude(A.poly([...arcF(ro,0,Math.PI,p.seg),...arcF(ri,Math.PI,0,p.seg)]),h,z);   // sectioned washer / socket
  const hexPts=R=>[0,1,2,3,4,5].map(i=>[R*Math.cos(i*Math.PI/3),R*Math.sin(i*Math.PI/3)]);
  const halfHex=(af,ri,h,z,p)=>{const R=af/Math.sqrt(3);return A.extrude(A.poly([[-R,0],...arc(ri,p),[R,0],[R/2,af/2],[-R/2,af/2]]),h,z);};
  function derive(p) {
    const c=Math.max(.05,p.clr),k=p.kind,wt=p.w_t,D=2*p.f_r,ledHole=p.led_hole>0?p.led_hole:p.f_r+c,headTop=wt+p.head_h;
    const lead=k===0?p.plain-p.led_t-wt:0,pilot=k===0?p.pilot_d:(k===1?2*p.led_hole:D),pilotR=pilot/2+c,tipZ=wt-p.f_len,recBot=-p.led_t-p.rec_t;
    const embed=p.f_len-p.led_t-wt,short=p.rec_t-embed,bite=(D-p.pilot_d)/2,prot=p.f_len-p.led_t-2*wt-p.rec_t-p.nut_h;
    const toolR=k===2?p.cone_r:Math.max(p.sock_ro,p.rat_r),access=p.wall_x-toolR,blocked=access<=0;
    const ratBot=wt+p.sock_lift+p.sock_l,coneBot=headTop-p.rec_d+c+p.bit_l+p.hold_l,low=k===2?coneBot:ratBot;
    const tzSeat=blocked?Math.max(0,p.up_h+c-low):0,rise=win(p.s,.3,.6),l0=k===1?.8:.6;
    const lift=blocked?0:(p.f_len+6)*win(p.s,l0,1),tz=tzSeat+p.park*(1-rise)+lift;
    const nutDrop=blocked?0:p.nut_drop*win(p.s,.6,.8),wrX=p.wr_park*(1-rise),farW=recBot-wt,nutZ=farW-p.nut_h;
    return {c,k,wt,D,ledHole,headTop,lead,pilot,pilotR,tipZ,recBot,embed,short,bite,prot,access,blocked,tz,lift,nutDrop,wrX,farW,nutZ,rise,
      edgeL:p.led_w/2,edgeR:p.rec_w/2,dL:p.led_w/2/D,dR:p.rec_w/2/D,sockBore:p.head_af/Math.sqrt(3)+c,nutBore:p.f_r+c};
  }
  function tool(p,d) {if(d.k===2){const z0=d.headTop-p.rec_d+d.c,z1=z0+p.bit_l,z2=z1+p.hold_l,z3=z2+p.cone_h;
      return [A.cyl(p.bit_r,p.bit_r,p.bit_l,0,0,z0),A.cyl(p.hold_r,p.hold_r,p.hold_l,0,0,z1),A.cyl(p.hold_r,p.cone_r,p.cone_h,0,0,z2),A.cyl(p.cone_r,p.cone_r,p.handle_show,0,0,z3)];}
    const z0=d.wt+p.sock_lift,z1=z0+p.sock_l;return [ring(p.sock_ro,d.sockBore,p.sock_l,z0,p),A.cyl(p.rat_r,p.rat_r,p.rat_h,0,0,z1),
      A.cube(p.hand_L-p.hand_in,p.hand_w,p.hand_t,-p.hand_L,-p.hand_w/2,z1+(p.rat_h-p.hand_t)/2)];}
  function fastener(p,d) {const g=[A.cyl(p.f_r,p.f_r,p.plain,0,0,d.wt-p.plain)],thr=p.f_len-p.plain-p.tip;
    if(thr>0)g.push(A.cyl(p.root_r,p.root_r,thr,0,0,d.tipZ+p.tip));if(p.tip>0)g.push(A.cyl(.8,p.root_r,p.tip,0,0,d.tipZ));
    if(d.k===2){g.push(A.cyl(p.head_r,p.head_r,p.head_h-p.rec_d,0,0,d.wt),A.tube(p.head_r,p.bit_r+d.c,p.rec_d,0,0,d.wt+p.head_h-p.rec_d));}
    else g.push(A.extrude(A.poly(hexPts(p.head_af/Math.sqrt(3))),p.head_h,d.wt));return g;}
  function receiver(p,d) {const x0=-p.rec_w/2,x1=p.rec_w/2,g=[],top=-p.led_t,lb=top-d.lead,pb=Math.max(d.recBot,d.tipZ);
    if(d.lead>0)g.push(slab(x0,x1,p.f_r+d.c,d.lead,lb,p));if(lb-pb>0)g.push(slab(x0,x1,d.pilotR,lb-pb,pb,p));
    if(pb-d.recBot>0)g.push(A.cube(p.rec_w,p.D,pb-d.recBot,x0,0,d.recBot));return g;}
  function pieces(p,d) {const W=p.led_w/2,o=[
    {part:1,tag:'host / 2x6 ledger with the shank hole, and the upright beside the fastener',at:[0,0,0],explode:[0,0,0],geos:[
      slab(-W,W,d.ledHole,p.led_t,-p.led_t,p),A.cube(p.up_t,p.D,p.up_h,p.wall_x,0,0)]},
    {part:2,tag:'fastener / '+['⅜ × 5 lag','M10 × 80 hex bolt','#10 × 3½ flange-head construction screw'][d.k],at:[0,0,d.lift],stage:2,jump:true,explode:[[0,0,p.ex],[p.ex/2,0,0]],geos:fastener(p,d)},
    {part:3,tag:'tool / '+(d.k===2?'T25 bit, holder and driver cone, handle continues':'ratchet and socket, handle continues'),at:[0,0,d.tz],stage:1,explode:[0,0,1.5*p.ex],geos:tool(p,d)},
    {part:4,tag:(d.k===1?'ply / 23/32, far face open — what the bolt holds to':'stud / 2x4 edge with the lead hole and the pilot — what the thread holds to'),at:[0,0,0],stage:5,explode:[0,0,-p.ex/2],geos:receiver(p,d)}];
    if(p.w_t>0)o.push({part:5,tag:'washer / under the head, stays on the wood',at:[0,0,0],stage:3,explode:[[0,0,p.ex/2],[-p.ex/2,0,0]],geos:[ring(p.w_od/2,p.w_id/2,p.w_t,0,p)]});
    if(d.k===1){const jy=p.nut_af/2+d.c,zj=d.nutZ+(p.nut_h-p.jaw_h)/2;o.push(
      {part:5,tag:'far washer / ISO 7093 under the ply',at:[0,0,0],stage:3,explode:[0,0,-p.ex*.4],geos:[ring(p.w_od/2,p.w_id/2,p.w_t,d.farW,p)]},
      {part:2,tag:'nut / ISO 4032 M10 on the far side',at:[0,0,-d.nutDrop],stage:4,explode:[0,0,-p.ex*.7],geos:[halfHex(p.nut_af,d.nutBore,p.nut_h,d.nutZ,p)]},
      {part:3,tag:'wrench / 16 mm open end under the ply, handle continues',at:[d.wrX,0,-d.nutDrop],stage:4,explode:[p.ex,0,-p.ex*.7],geos:[
        A.cube(2*p.jaw_l,p.jaw_t,p.jaw_h,-p.jaw_l,jy,zj),A.cube(2*p.jaw_l,p.jaw_t,p.jaw_h,-p.jaw_l,-jy-p.jaw_t,zj),
        A.cube(6,2*(jy+p.jaw_t),p.jaw_h,p.jaw_l,-jy-p.jaw_t,zj),A.cube(p.wr_L-p.jaw_l-6,p.wr_w,p.jaw_h,p.jaw_l+6,-p.wr_w/2,zj)]});}
    return o;}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${170+x}" y="${200-(z+h)}" width="${w}" height="${h}" fill="var(${t})"/>`,W=p.led_w/2,R=p.rec_w/2;
    let s=r(-W,-p.led_t,W-d.ledHole,p.led_t,'--p3')+r(d.ledHole,-p.led_t,W-d.ledHole,p.led_t,'--p3')+r(p.wall_x,0,p.up_t,p.up_h,'--p3')+
      r(-R,d.recBot,R-d.pilotR,p.rec_t,'--p6')+r(d.pilotR,d.recBot,R-d.pilotR,p.rec_t,'--p6')+r(-p.f_r,d.tipZ+d.lift,2*p.f_r,p.f_len,'--p4');
    if(p.w_t>0)s+=r(-p.w_od/2,0,p.w_od,p.w_t,'--p7');
    if(d.k===2){s+=r(-p.head_r,d.wt+d.lift,2*p.head_r,p.head_h,'--p4')+r(-p.bit_r,d.headTop-p.rec_d+d.tz,2*p.bit_r,p.bit_l,'--p5')+r(-p.hold_r,d.headTop-p.rec_d+p.bit_l+d.tz,2*p.hold_r,p.hold_l,'--p5')+
      r(-p.cone_r,d.headTop-p.rec_d+p.bit_l+p.hold_l+d.tz,2*p.cone_r,p.cone_h+p.handle_show,'--p5');}
    else{const hr=p.head_af/Math.sqrt(3),z1=d.wt+p.sock_lift+p.sock_l+d.tz;s+=r(-hr,d.wt+d.lift,2*hr,p.head_h,'--p4')+r(-p.sock_ro,d.wt+p.sock_lift+d.tz,2*p.sock_ro,p.sock_l,'--p5')+
      r(-p.rat_r,z1,2*p.rat_r,p.rat_h,'--p5')+r(-p.hand_L,z1+2,p.hand_L-p.hand_in,p.hand_t,'--p5');}
    if(d.k===1)s+=r(-p.w_od/2,d.farW,p.w_od,p.w_t,'--p7')+r(-p.nut_af/2,d.nutZ-d.nutDrop,p.nut_af,p.nut_h,'--p4')+r(-p.jaw_l+d.wrX,d.nutZ-d.nutDrop+1,p.wr_L,p.jaw_h,'--p5');
    svg.innerHTML=s+`<text x="8" y="18">T +Z · head → ${p.w_t>0?'washer → ':''}ledger face · thread → ${d.k===1?'nut':'side grain'} · Service ${p.s.toFixed(2)}</text>`+
      `<text x="8" y="336">Driver ${d.blocked?'BLOCKED by the upright':d.access.toFixed(1)+' mm to the upright'} · ${d.k===1?'M10 '+d.prot.toFixed(1)+' mm proud of the nut':'embed '+d.embed.toFixed(1)+' mm, '+d.short.toFixed(1)+' short of the far face'}</text>`;
  }
  Atlas.run({title:'Structural wood fastener',eyebrow:'design-library / fasteners / structural-wood-fastener',
    blurb:'A 2x6 ledger on a 2x4 stud, fastened three ways: a ⅜ lag with a washer into side grain, an M10 through-bolt with fender washers and a nut, and a washer-head construction screw on a flat land.',
    meta:[['Rows','F5-12 · F5-13 · F5-14'],['Ledger','2x6, 1.5 × 5.5 in'],['Tool','ratchet + socket · two wrenches · T25 driver'],['Withdrawal / torque','unknown — speculative']],
    how:['The lag: a two-diameter lead hole in the stud — shank-size for the 2 in plain length, pilot for the thread. Pilot at the root (default) bites 1.4 mm a side; drag it to the major and it bites nothing. Both are drawn; neither is a strength number.',
      'The tip of a ⅜ × 5 through a 2x with a washer lands 2.1 mm short of the far face of a 2x4 edge. A longer lag comes out the back of the stud.',
      'The through-bolt is the honest joint: the bolt carries tension, the wood only bears under a 30 mm fender washer. It costs a free far face — the wrench slides in under the ply and the nut drops with it before the bolt lifts.',
      'The construction screw seats a washer head on a flat wood face. Countersinking a washer head crushes the seat; assuming a Phillips bit cams it out. The bit here is a T25 — confirm it on the box.',
      'The upright beside the fastener is what the ratchet head or driver cone has to clear. Driver access is that margin; bring the upright to 16 mm and the tool stops on it.',
      'Host --p3 (ledger and upright), fastener --p4, tool --p5, stud or ply --p6, washers --p7. Ledger, stud, washers, socket and nut are sectioned; no threads drawn.'],
    public:{title:'Ledger to stud, three ways',eyebrow:'Moraine Works / fasteners / structural wood fastener',blurb:'A lag, a through-bolt or a construction screw into a stud — what each needs drilled, seated and reachable.',
      meta:[['Members','2x6 on a 2x4'],['Strength','unmeasured']],how:['The section shows the ledger, the stud below it, and the fastener in its holes with the tool above.',
        'A lag needs a stepped hole: shank-size where the shank is, pilot-size where the thread is. A pilot the size of the shank holds nothing — drag the slider and see it.',
        'A through-bolt with a nut and big washers is the strongest of the three and the only one that needs both faces. A washer-head screw wants a flat seat, not a countersink.',
        'Service brings the tool down, seats it, and backs the fastener all the way out. The upright beside it shows what a socket or driver has to clear.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'.3–.6 tool seats; .6–.8 nut drops (bolt only); then the fastener backs out with the tool.'},
      {type:'choice',key:'kind',label:'Fastener',options:[
        {label:'⅜ × 5 in lag + washer (F5-12)',set:{kind:0,rec_w:38.1,rec_t:88.9,f_len:127,f_r:4.765,plain:50.8,root_r:3.35,tip:6,head_af:14.29,head_h:6.35,w_od:25.4,w_id:11.1,w_t:2.1,led_hole:0,sock_ro:10.75}},
        {label:'M10 through-bolt + fender washers + nut (F5-13)',set:{kind:1,rec_w:139.7,rec_t:18.26,f_len:80,f_r:5,plain:80,root_r:5,tip:0,head_af:16,head_h:6.4,w_od:30,w_id:10.5,w_t:2.5,led_hole:5.5,sock_ro:11.75}},
        {label:'#10 × 3½ in washer-head screw, T25 (F5-14)',set:{kind:2,rec_w:38.1,rec_t:88.9,f_len:88.9,f_r:2.4,plain:82.9,root_r:2.4,tip:6,head_af:0,head_h:3,w_od:0,w_id:0,w_t:0,led_hole:0,sock_ro:10.75}}],
        affects:'all',note:'B18.2.1 lag · ISO 4017 / 4032 / 7093 · SPAX / GRK-type screw (⚠ product dims).'},
      {key:'pilot_d',label:'Lag pilot Ø in the stud',min:6.7,max:9.5,step:.1,unit:' mm',affects:'all',note:'6.7 = root (speculative rule); 9.5 = the major, and the lag never bites. Lag only.'},
      {key:'wall_x',label:'Upright from the axis',min:16,max:31,step:1,unit:' mm',affects:'all',note:'The ratchet head and driver cone are Ø34; 16 blocks them (and just clears the 30 OD washer).'}],derive,
    readouts:(p,d)=>[['Driver access',d.blocked?'BLOCKED by the upright — the tool stops on it, nothing backs out':d.access.toFixed(1)+' mm to the upright',d.access<3?'warn':'ok'],
      ['Pilot',d.k===0?'Ø'+p.pilot_d.toFixed(1)+' for a Ø'+d.D.toFixed(2)+' shank: bite '+d.bite.toFixed(2)+' mm a side — pilot = root is the row’s speculative rule, confirm':
        d.k===1?'Ø11 clearance through ledger and ply (⚠ ISO 273 medium); the pilot slider is the lag’s':'none — self-drilling in pine; the pilot slider is the lag’s',d.k===0&&d.bite<.5?'warn':'ok'],
      ['Embed',d.k===1?'M10 × 80: '+d.prot.toFixed(1)+' mm proud of the nut':d.embed.toFixed(1)+' mm into the 88.9 stud; tip '+d.short.toFixed(1)+' mm short of the far face','ok'],
      ['Seat',['head → USS ⅜ washer (25.4 OD ⚠) → ledger face; no washer and the head buries','ISO 7093 30 OD both faces; the wood under it crushes before the bolt yields','washer head Ø11.5 on a FLAT land — no countersink; a CSK crushes the seat'][d.k],'ok'],
      ['Edge distance',d.edgeL.toFixed(1)+' mm on the ledger = '+d.dL.toFixed(1)+' D; '+d.edgeR.toFixed(1)+' on the '+(d.k===1?'ply':'stud face')+' = '+d.dR.toFixed(1)+' D (3×D note ⚠ glulam, not framing)','ok'],
      ['Bit / socket',['9/16 socket on a ⅜ drive ⚠ no SKU; ratchet needs its reset arc','16 mm socket above, 16 mm open end below — the far face must be open','T25 (ISO 10664) — CONFIRM on the box; Phillips cams out'][d.k],'ok'],
      ['Withdrawal / torque','unknown — speculative per the row; no torque wrench, no crane scale. Stop at snug-plus','ok'],
      ['Head → seat gap',d.lift.toFixed(2)+' mm','ok'],['Thread → receiver',d.k===1?'nut bore '+d.c.toFixed(2)+' mm radial; smooth envelope':d.c.toFixed(2)+' mm radial at the root; no thread drawn','ok']],
    works:{touch:[['fastener','washer'],['washer','host'],['fastener','stud'],['host','stud']],moves:['tool','fastener'],stays:['host','stud','washer']},
    parts:[{n:1,name:'2x6 ledger and the upright',tok:'--p3'},{n:2,name:'⅜ lag · M10 bolt and nut · #10 construction screw',tok:'--p4'},{n:3,name:'Ratchet + socket, T25 driver, 16 mm wrench',tok:'--p5'},
      {n:4,name:'2x4 stud edge, or 23/32 ply',tok:'--p6'},{n:5,name:'Washers: under the head (lag, bolt) and under the ply (bolt)',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,20,0],span:250,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 345'});
})();
