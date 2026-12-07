// F5-18 / F5-15 / F5-19 — Sheet anchor: a printed L-bracket on the near face of a steel sheet (16 ga = 1.52 ⚠ MSG table; slider 0.9–3.0), three ways, one choice.
// A (F5-18): M6 RIVNUT — flat head, body Ø9 × 15.5 under a Ø13 × 1.5 flange, grip 0.5–3.0 ⚠ (maker's numbers, no standard named); ISO 4762 M6 × 16 bolt, 5 mm hex bit. The bracket foot
//   has a counterbore for the flange: load path head → foot → flange → sheet; the set BULB behind the sheet is what holds. Setting tool: nose Ø14 on the flange, M6 mandrel down the bore, body Ø24 ⚠.
// B (F5-15): Tinnerman U-nut clipped over the sheet EDGE (+X, 12 mm from the hole ⚠); the TAB LEG is the far one and carries the thread; the near leg and the sheet are clearance (Ø5 ⚠).
//   ST4.2 × 16 pan-head sheet screw (ISO 7049 head ⚠ not in the row), PH2 bit ⚠. Legs drawn 1.5 mm (real ~0.8 ⚠) so they read; panel range 0.6–2.0 ⚠.
// C (F5-19): ISO 1478 ST4.2 × 13 thread-forming screw (d1 4.22, d2 3.10, pitch 1.41 — the standard) into a Ø3.5 pilot in the sheet ⚠ (maker's table for 1.5 mm; not in ISO 1478). Nothing behind the sheet.
// Tension +Z through the head into the bracket foot; the sheet is in bearing under the flange / the clip / the formed thread. Draft Y, undercut N (the counterbore and slot open on the underside), side action N.
// ⭐ The slider RUNS THE INSTALL IN REVERSE — read it 1 → 0. .1–.35 driver seats · .35–.6 fastener backs out · .6–.68 driver lifts clear · .6–.78 the BRACKET lifts and slides off −X (it is what
//   was fastened, so it moves; `stays` is the sheet) · A: .78–.9 the setter comes in from +X and seats, .9–1 the rivnut UN-UPSETS (the reverse of setting — impossible in metal, drawn so the
//   set can be seen) · B: .8–1 the clip slides off the edge · C: nothing further. Setting, clipping and thread-forming are not reversible; the slider is.
// Nozzle 0.4 / 0.6: foot 5 mm = 12.5 / 8.3 walls; counterbore floor 3.5 mm = 8.8 / 5.8 walls. Access at defaults 5.0 mm (driver cone Ø30 to the upright, 52 tall); wall_x 10 BLOCKS — the driver stops on it, nothing backs out.
// Pull-out, torque, spin-out: UNKNOWN in every choice — no torque wrench, no crane scale; the rows say so. Threads not drawn: shanks at the root, holes at root + clr where a thread bears.
// The sheet is drawn at its gauge (1.52 mm is the SKU — below the 2 mm feature floor on purpose; shape.js asks, this answers). Bracket, sheet, rivnut, clip legs sectioned to +Y; bolt / screw, driver, setter whole. Numbers: research (none applied here beyond the licence rule); named standards ISO 4762 / 1478 / 10664; ⚠ everything the rows leave to a maker.
(function () {
  const A=Atlas,P={s:0,clr:.2,kind:0,t:1.52,wall_x:20,D:30,e:12,x0:-40,ft:5,rec_d:1.5,fx1:8,up_t:4,up_h:52,f_len:16,f_r:3,head_r:5,head_h:6,sock_d:3,bit_r:2.887,hole_r:3.3,sh_r:2.5,pitch:1,
    rn_ro:4.5,rn_ri:3.2,rn_fl:6.5,rn_ft:1.5,rn_len:15.5,rn_zone:6,rn_stroke:3,rn_bulge:2.5,grip_lo:.5,grip_hi:3,cl_w:12,cl_t:1.5,cl_back:7,cl_lo:.6,cl_hi:2,cl_hole:2.5,
    bit_l:18,hold_r:5.5,hold_l:18,cone_r:15,cone_h:6,handle_show:10,park:15,nose_r:7,nose_h:8,body_r:12,body_h:16,mand_r:3,set_px:40,set_pz:14,br_lift:8,br_slide:40,drv_up:30,ex:60,seg:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,p)=>{const o=[];for(let i=p.seg;i>=0;i--){const a=i*Math.PI/p.seg;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const arcF=(r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const slab=(x0,x1,r,h,z,p,w)=>A.extrude(A.poly([[x0,0],...arc(r,p),[x1,0],[x1,w||p.D],[x0,w||p.D]]),h,z);          // sectioned plate, half-hole on the axis
  const ring=(ro,ri,h,z,p)=>A.extrude(A.poly([...arcF(ro,0,Math.PI,p.seg),...arcF(ri,Math.PI,0,p.seg)]),h,z);       // sectioned tube
  const GA=[[.91,'20 ga'],[1.21,'18 ga'],[1.52,'16 ga'],[1.9,'14 ga'],[2.66,'12 ga'],[3.04,'11 ga']];
  function derive(p) {
    const c=Math.max(.05,p.clr),k=p.kind,t=p.t,headTop=p.ft+p.head_h,seat=headTop-p.sock_d+c,tipZ=p.ft-p.f_len,zc0=seat+p.bit_l+p.hold_l;
    const rmax=p.up_h<=seat+p.bit_l?p.bit_r:p.up_h<=zc0?p.hold_r:p.up_h<=zc0+p.cone_h?p.hold_r+(p.cone_r-p.hold_r)*(p.up_h-zc0)/p.cone_h:p.cone_r;
    const access=p.wall_x-rmax,blocked=access<=0,tzSeat=blocked?Math.max(0,p.up_h+c-zc0):0,rise=win(p.s,.1,.35),L1=p.f_len+p.br_lift+6;
    const out=blocked?0:L1*win(p.s,.35,.6),up2=blocked?0:p.drv_up*win(p.s,.6,.68),tz=tzSeat+p.park*(1-rise)+out+up2;
    const lz=blocked?0:p.br_lift*win(p.s,.6,.68),sx=blocked?0:-p.br_slide*win(p.s,.68,.78);
    const sx2=p.set_px*(1-win(p.s,.78,.84)),sz=p.set_pz*(1-win(p.s,.84,.9)),u=blocked?1:1-win(p.s,.9,1),cx=blocked?0:(p.e+p.cl_back+4)*win(p.s,.8,1);
    const Lz=p.rn_zone-p.rn_stroke*u,Ll=p.rn_len-t-p.rn_zone,zoneB=-t-Lz,bot=zoneB-Ll,rb=p.rn_ro+p.rn_bulge*u,shR=k===0?p.rn_ro+c:k===1?p.sh_r:p.f_r+c;
    const eng=k===0?Math.min(Ll,zoneB-tipZ):k===1?p.cl_t:t,thr=eng/p.pitch,ga=GA.reduce((a,b)=>Math.abs(b[0]-t)<Math.abs(a[0]-t)?b:a);
    const rangeOK=k===0?t>=p.grip_lo&&t<=p.grip_hi:k===1?t>=p.cl_lo&&t<=p.cl_hi:thr>=1;
    return {c,k,t,headTop,seat,tipZ,zc0,access,blocked,tz,out,up2,lz,sx,sx2,sz,u,cx,Lz,Ll,zoneB,bot,rb,shR,eng,thr,ga:ga[1]+(Math.abs(ga[0]-t)>.05?'-ish':''),rangeOK,
      xb:-p.wall_x-p.up_t,foot4:p.ft/.4,foot6:p.ft/.6,cb4:(p.ft-p.rec_d)/.4,cb6:(p.ft-p.rec_d)/.6,mandBot:-p.rn_len+1,pilot:2*shR};
  }
  function bracket(p,d) {const g=[],x0=d.xb,x1=p.fx1;
    if(d.k===2)g.push(slab(x0,x1,p.hole_r,p.ft,0,p));
    else{g.push(slab(x0,x1,p.hole_r,p.ft-p.rec_d,p.rec_d,p));
      if(d.k===0)g.push(slab(x0,x1,p.rn_fl+d.c,p.rec_d,0,p));
      else{const sw=p.cl_w/2+d.c,xs=-p.cl_back-2;g.push(A.extrude(A.poly([[x0,0],[x0,p.D],[x1,p.D],[x1,sw],[xs,sw],[xs,0]]),p.rec_d,0));}}
    g.push(A.cube(p.up_t,p.D,p.up_h-p.ft,x0,0,p.ft));return g;}
  function anchor(p,d) {const t=d.t;if(d.k===0){const g=[ring(p.rn_fl,p.rn_ri,p.rn_ft,0,p),ring(p.rn_ro,p.rn_ri,t,-t,p)],n=4,h=d.Lz/n;
      for(let i=0;i<n;i++)g.push(ring(p.rn_ro+(d.rb-p.rn_ro)*Math.sin(Math.PI*(i+.5)/n),p.rn_ri,h,-t-h*(i+1),p));
      g.push(ring(p.rn_ro,p.rn_ri,d.Ll,d.bot,p));return g;}
    const w=p.cl_w/2;return [slab(-p.cl_back,p.e,p.cl_hole,p.cl_t,0,p,w),A.cube(p.cl_t,w,t+2*p.cl_t,p.e,0,-t-p.cl_t),slab(-p.cl_back+2,p.e,p.f_r+d.c,p.cl_t,-t-p.cl_t,p,w)];}
  function driver(p,d) {const z1=d.seat+p.bit_l,z2=z1+p.hold_l,z3=z2+p.cone_h;return [A.cyl(p.bit_r,p.bit_r,p.bit_l,0,0,d.seat),A.cyl(p.hold_r,p.hold_r,p.hold_l,0,0,z1),
    A.cyl(p.hold_r,p.cone_r,p.cone_h,0,0,z2),A.cyl(p.cone_r,p.cone_r,p.handle_show,0,0,z3)];}
  function pieces(p,d) {const o=[
    {part:1,tag:'bracket / printed L, foot with '+['a counterbore for the flange','a slot for the clip','a flat underside'][d.k]+', upright beside the fastener',at:[d.sx,0,d.lz],stage:3,explode:[0,0,0],geos:bracket(p,d)},
    {part:2,tag:['bolt / ISO 4762 M6 × 16 socket head','screw / ST4.2 × 16 pan head into the clip tab','screw / ISO 1478 ST4.2 × 13 thread-forming'][d.k],at:[0,0,d.out+d.up2],stage:2,jump:true,
      explode:[0,0,p.ex],geos:[A.cyl(p.f_r,p.f_r,p.f_len,0,0,d.tipZ),A.cyl(p.head_r,p.head_r,p.head_h-p.sock_d,0,0,p.ft),A.tube(p.head_r,p.bit_r+d.c,p.sock_d,0,0,d.headTop-p.sock_d)]},
    {part:3,tag:'driver / '+(d.k===0?'5 mm hex bit':'PH2 bit')+', holder and cone, handle continues',at:[0,0,d.tz],stage:1,explode:[0,0,1.5*p.ex],geos:driver(p,d)},
    {part:4,tag:'sheet / steel, edge at +X, hole on the axis, sectioned',at:[0,0,0],stage:5,explode:[0,0,-p.ex],geos:[slab(p.x0,p.e,d.shR,d.t,-d.t,p)]}];
    if(d.k===0)o.push({part:5,tag:'rivnut / M6 flat head; the shank upsets behind the sheet',at:[0,0,0],stage:4,explode:[[0,0,-p.ex/2],[p.ex/2,0,0]],geos:anchor(p,d)},
      {part:3,tag:'setter / hand rivnut tool: nose on the flange, mandrel down the bore, body continues',at:[d.sx2,0,d.sz],stage:4,explode:[p.ex,0,p.ex],geos:[
        A.cyl(p.nose_r,p.nose_r,p.nose_h,0,0,p.rn_ft+d.c),A.cyl(p.body_r,p.body_r,p.body_h,0,0,p.rn_ft+d.c+p.nose_h),A.cyl(p.mand_r,p.mand_r,p.rn_ft+d.c-d.mandBot,0,0,d.mandBot)]});
    if(d.k===1)o.push({part:5,tag:'clip / Tinnerman U-nut over the sheet edge, tab leg below',at:[d.cx,0,0],stage:4,explode:[p.ex,0,0],geos:anchor(p,d)});
    return o;}
  function elevation(svg,p,d) {
    const S=2.2,r=(x,z,w,h,t)=>`<rect x="${150+S*x}" y="${250-S*(z+h)}" width="${S*w}" height="${S*h}" fill="var(${t})"/>`,x0=d.xb+d.sx,x1=p.fx1+d.sx;
    let s=r(p.x0,-d.t,d.shR-p.x0,d.t,'--p6')+r(d.shR,-d.t,p.e-d.shR,d.t,'--p6')+r(x0,d.lz,-p.hole_r-x0+d.sx,p.ft,'--p3')+r(p.hole_r+d.sx,d.lz,x1-p.hole_r-d.sx,p.ft,'--p3')+r(x0,p.ft+d.lz,p.up_t,p.up_h-p.ft,'--p3')+
      r(-p.f_r,d.tipZ+d.out+d.up2,2*p.f_r,p.f_len,'--p4')+r(-p.head_r,p.ft+d.out+d.up2,2*p.head_r,p.head_h,'--p4')+r(-p.bit_r,d.seat+d.tz,2*p.bit_r,p.bit_l,'--p5')+
      r(-p.hold_r,d.seat+p.bit_l+d.tz,2*p.hold_r,p.hold_l,'--p5')+r(-p.cone_r,d.zc0+d.tz,2*p.cone_r,p.cone_h+p.handle_show,'--p5');
    if(d.k===0)s+=r(-p.rn_fl,0,2*p.rn_fl,p.rn_ft,'--p7')+r(-d.rb,d.zoneB,2*d.rb,d.Lz,'--p7')+r(-p.rn_ro,d.bot,2*p.rn_ro,d.Ll,'--p7')+
      r(-p.nose_r+d.sx2,p.rn_ft+d.sz,2*p.nose_r,p.nose_h,'--p5')+r(-p.body_r+d.sx2,p.rn_ft+p.nose_h+d.sz,2*p.body_r,p.body_h,'--p5')+r(-p.mand_r+d.sx2,d.mandBot+d.sz,2*p.mand_r,p.rn_ft-d.mandBot,'--p5');
    if(d.k===1)s+=r(-p.cl_back+d.cx,0,p.e+p.cl_back+p.cl_t,p.cl_t,'--p7')+r(p.e+d.cx,-d.t-p.cl_t,p.cl_t,d.t+2*p.cl_t,'--p7')+r(-p.cl_back+2+d.cx,-d.t-p.cl_t,p.e+p.cl_back-2,p.cl_t,'--p7');
    svg.innerHTML=s+`<text x="8" y="18">T +Z · head → foot → ${['flange → sheet','clip tab','formed thread'][d.k]} · sheet ${d.t.toFixed(2)} · Service ${p.s.toFixed(2)} (read 1 → 0 for the install)</text>`+
      `<text x="8" y="296">Driver ${d.blocked?'BLOCKED by the upright':d.access.toFixed(1)+' mm to the upright'}${d.k===0?' · rivnut '+(d.u>.99?'set':d.u<.01?'unset':'upsetting')+', bulb Ø'+(2*d.rb).toFixed(1):''}</text>`;
  }
  Atlas.run({title:'Sheet anchor',eyebrow:'design-library / fasteners / sheet-anchor',
    blurb:'A printed bracket on a steel sheet, three ways: a rivnut set from the near side, a U-nut clipped over the edge, and a thread-forming screw into a pilot. What each needs of the sheet, and what the tool needs of the bracket.',
    meta:[['Rows','F5-18 · F5-15 · F5-19'],['Sheet','16 ga (1.52 mm) by default'],['Tool','5 mm hex driver + rivnut setter · PH2 driver'],['Pull-out / torque','unknown']],
    how:['The section shows the sheet, the anchor in its hole or over its edge, the bracket foot on top and the fastener through all of it, with the driver above.',
      'Rivnut: the shank goes through a Ø9 hole and the setter pulls the mandrel; the thin wall collapses into a bulb behind the sheet and the flange is clamped to the near face. Drag toward 1 to watch the bulb open (in reverse — a set rivnut never comes back).',
      'U-nut: spring legs over the free edge; the far leg carries the thread, the near leg and the sheet are clearance. The edge has to be free once, and the clip is sized to the gauge — thicken the sheet past its range and the readout warns.',
      'Thread-forming screw: a pilot, then the screw cuts its own thread in the sheet. Engagement is the sheet thickness in pitches — under one turn it strips before it holds.',
      'The bracket is what was fastened, so it lifts and slides away once the fastener is out; the sheet is what stays. Driver access is the cone against the bracket upright — bring the upright to 10 mm and the driver stops on it.',
      'Bracket --p3, fastener --p4, driver and setter --p5, sheet --p6, rivnut or clip --p7. No threads drawn; gauge, ranges and pilots marked ⚠ are makers’ numbers, not standards.'],
    public:{title:'Anchoring to sheet metal',eyebrow:'Moraine Works / fasteners / sheet anchor',blurb:'A printed bracket on thin steel: a rivnut, a clip-on U-nut, or a screw that forms its own thread.',
      meta:[['Sheet','16 ga default, 20–11 ga slider'],['Strength','unmeasured']],how:['The near face is all you have: a rivnut is set from it, a U-nut clips over an edge, a thread-forming screw needs only a pilot.',
        'Drag the slider from the far end back to zero to see the install order: set the anchor, land the bracket, drive the fastener.',
        'Thicken the sheet and each anchor runs out of range in its own way — the rivnut grip, the clip opening, the number of turns a screw gets.',
        'The bracket upright shows what the driver has to clear. Every number a maker leaves to a catalogue is marked.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'.1–.35 driver seats; .35–.6 fastener out; .6–.78 bracket off; then the anchor comes undone — read 1 → 0 for the install.'},
      {type:'choice',key:'kind',label:'Anchor',options:[
        {label:'M6 rivnut + setter (F5-18)',set:{kind:0,f_len:16,f_r:3,head_r:5,head_h:6,sock_d:3,bit_r:2.887,hole_r:3.3,pitch:1}},
        {label:'U-nut on the edge (F5-15)',set:{kind:1,f_len:16,f_r:1.55,head_r:4,head_h:2.8,sock_d:1.5,bit_r:2,hole_r:2.3,pitch:1.41}},
        {label:'ISO 1478 ST4.2 thread-forming (F5-19)',set:{kind:2,f_len:13,f_r:1.55,head_r:4,head_h:2.8,sock_d:1.5,bit_r:2,hole_r:2.3,pitch:1.41}}],
        affects:'all',note:'ISO 4762 bolt · ST4.2 pan head ⚠ · ISO 1478 screw. Rivnut and clip dims are makers’ ⚠.'},
      {key:'t',label:'Sheet thickness',min:.9,max:3,step:.01,unit:' mm',affects:'all',note:'20 ga 0.91 · 16 ga 1.52 · 11 ga 3.04 ⚠ MSG table. Each anchor has a range.'},
      {key:'wall_x',label:'Upright from the axis',min:10,max:30,step:1,unit:' mm',affects:'all',note:'The driver cone is Ø30 and the upright is 52 tall; 10 blocks it.'}],derive,
    readouts:(p,d)=>[['Driver access',d.blocked?'BLOCKED by the upright — the driver stops on it, nothing backs out':d.access.toFixed(1)+' mm to the upright',d.access<3?'warn':'ok'],
      ['Sheet',d.t.toFixed(2)+' mm ('+d.ga+' ⚠ MSG table)','ok'],
      ['Hole / pilot',d.k===0?'Ø'+d.pilot.toFixed(1)+' drawn at body + clr; maker says Ø9.0 +0.1 ⚠':d.k===1?'sheet Ø'+d.pilot.toFixed(1)+' clearance ⚠ — the clip tab is the thread; clip 12 mm in from the edge ⚠':
        'pilot Ø'+d.pilot.toFixed(1)+' for ST4.2 in 1.5 mm ⚠ maker’s table, not in ISO 1478; a thicker sheet wants a bigger pilot','ok'],
      ['Range',d.k===0?'grip 0.5–3.0 ⚠ for '+d.t.toFixed(2)+' mm'+(d.rangeOK?'':' — OUT of grip'):d.k===1?'clip panel 0.6–2.0 ⚠ for '+d.t.toFixed(2)+' mm'+(d.rangeOK?'':' — legs will not spring over'):
        'engagement '+d.thr.toFixed(2)+' turns of the 1.41 pitch'+(d.rangeOK?'':' — under one turn, strips first'),d.rangeOK?'ok':'warn'],
      ['Anchor',d.k===0?'shank shortens '+(p.rn_stroke*d.u).toFixed(1)+' of '+p.rn_stroke+' mm ⚠, bulb Ø'+(2*d.rb).toFixed(1)+' behind the sheet — '+(d.u>.99?'set':d.u<.01?'unset':'upsetting'):
        d.k===1?'legs spring over the edge; the tab leg carries the thread; a stripped clip is replaced, the sheet is not':'thread-forming: the screw makes its own thread; nothing behind the sheet','ok'],
      ['Engagement',d.k===0?d.eng.toFixed(1)+' mm of M6 in the rivnut’s threaded end ⚠':d.k===1?'one tab leg, '+p.cl_t+' mm drawn ⚠ (real ~0.8)':d.eng.toFixed(2)+' mm = the sheet','ok'],
      ['Bit',d.k===0?'5 mm hex (ISO 4762)':'PH2 ⚠ — pan head recess per ISO 7049, not in the row; confirm','ok'],
      ['Foot',p.ft+' mm = '+d.foot4.toFixed(1)+' walls on 0.4, '+d.foot6.toFixed(1)+' on 0.6'+(d.k<2?'; counterbore floor '+(p.ft-p.rec_d).toFixed(1)+' = '+d.cb4.toFixed(1)+' / '+d.cb6.toFixed(1):''),Math.min(d.foot6,d.cb6)<2?'warn':'ok'],
      ['Pull-out / torque','unknown — spin-out (rivnut), clip walk (U-nut) and strip (screw) are the failures the rows name; none measured','ok'],
      ['Head → foot gap',(d.out+d.up2).toFixed(2)+' mm','ok'],['Thread → anchor',d.c.toFixed(2)+' mm radial at the root; no thread drawn','ok']],
    works:{touch:[['bolt','bracket'],['bolt','rivnut'],['rivnut','sheet'],['bracket','rivnut']],moves:['driver','bolt','bracket','setter'],stays:['sheet']},
    parts:[{n:1,name:'Printed L-bracket',tok:'--p3'},{n:2,name:'M6 bolt · ST4.2 pan head · ST4.2 thread-forming',tok:'--p4'},{n:3,name:'Driver, and the rivnut setter',tok:'--p5'},
      {n:4,name:'Steel sheet',tok:'--p6'},{n:5,name:'M6 rivnut, or U-nut clip',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-6,15,16],span:120,theta:-1.2,phi:1.2},elevation,elevationBox:'0 0 300 305'});
})();
