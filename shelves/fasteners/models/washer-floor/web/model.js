// M12 / F4-18 — #8 bearing-floor coupon with ISO 7089 M5 washer, 5.3 × 10 × 1 mm.
// Tension +Z: head → washer → floor → receiver; thin land dishes under bearing load.
// ISO 8764 PH2, F4-01 envelope from +Z toward -Z; run 72 mm; first: nothing on open wells.
// Nozzle .4, line width .4: thin 1 mm = 2.5 walls, thick 4 mm = 10 walls.
// Default Driver access 4.19 mm; floor_t changes the bearing thickness, not cone access.
// Draft Y, undercut N, side action N. Handle continues beyond the shown 30 mm.
// Choice: actual thin washer/floor dimensions override the 2 mm display floor; no fake thick washer.
// Choice: screw, washer and host share a closed +Y half-section; face-on bearing detail views.
// Head gap 0 and washer/floor gap 0 at rest, derived as shared faces; thread gap .20 radial.
// No sag animation or strength claim: dishes is a failure warning; torque/pull-out unknown.
// Receiver legitimately solid around its bore; washer remains on its floor during service.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor_t:1,thick_t:4,outer_r:14,well_r:7,well_h:7,
    washer_r:5,washer_bore:2.65,washer_t:1,shaft_r:2.05,shaft_l:14,head_r:4,head_h:3,
    receiver_h:14,spacing:40,tip_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,
    handle_r:9,handle_l:30,park:30,travel:24,ex:85,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0)for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function radius(z,p) {if(z<0)return 0;if(z<p.bit_l)return p.tip_r+(p.bit_r-p.tip_r)*z/p.bit_l;
    if(z<p.bit_l+p.holder_l)return p.holder_r;return Math.min(p.handle_r,p.holder_r+(p.handle_r-p.holder_r)*(z-p.bit_l-p.holder_l)/p.handle_l);}
  function derive(p) {
    const c=Math.max(.05,p.clr),b=p.shaft_r+c,lift=p.travel*win(p.s,.7,1);
    const access=Math.min(p.well_r-radius(p.well_h-p.washer_t-p.head_h,p),Math.hypot(p.washer_t+p.head_h,b-p.tip_r));
    return {c,b,lift,tool:p.park*(1-win(p.s,.3,.7))+lift,access,thinWalls:p.floor_t/p.nozzle,
      thickWalls:p.thick_t/p.nozzle,rim:(p.outer_r-p.well_r)/p.nozzle,
      headGap:lift,washerGap:0,threadGap:c,engagement:[p.floor_t,p.thick_t].map(t=>Math.max(0,p.shaft_l-t-p.washer_t-lift))};
  }
  function pieces(p,d) {
    const out=[];for(let i=0;i<2;i++) {
      const x=(i-.5)*p.spacing,t=i?p.thick_t:p.floor_t,name=i?'thick':'thin',seat=t+p.washer_t,top=seat+p.head_h;
      out.push({part:1,tag:name+' host / floor and sectioned well',at:[x,0,0],explode:[0,0,0],geos:[
        ring(p.outer_r,d.b,t,0,p),ring(p.outer_r,p.well_r,p.well_h,t,p)]},
        {part:2,tag:name+' screw / head and thread',at:[x,0,d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
          ring(p.shaft_r,0,p.shaft_l,seat-p.shaft_l,p),ring(p.head_r,0,p.head_h,seat,p)]},
        {part:3,tag:name+' driver / PH2 cone holder handle',at:[x,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
          A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,top+p.bit_l),
          A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,top+p.bit_l+p.holder_l)]},
        {part:4,tag:name+' receiver / thread bore',at:[x,0,0],stage:3,explode:[0,0,-p.ex],geos:[ring(p.outer_r,d.b,p.receiver_h,-p.receiver_h,p)]},
        {part:5,tag:name+' washer / ISO 7089 bearing face',at:[x,0,0],stage:2,explode:[[0,0,p.ex],[0,-p.ex,0]],
          geos:[ring(p.washer_r,p.washer_bore,p.washer_t,t,p)]});
    }
    return out;
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${180+x*2.7}" y="${260-(z+h)*2.7}" width="${w*2.7}" height="${h*2.7}" fill="var(${t})"/>`;
    let out='';for(let i=0;i<2;i++) {
      const x=(i-.5)*p.spacing,t=i?p.thick_t:p.floor_t,seat=t+p.washer_t,top=seat+p.head_h;
      for(const sign of [-1,1])out+=r(x+(sign<0?-p.outer_r:d.b),0,p.outer_r-d.b,t,'--p3')+
        r(x+(sign<0?-p.outer_r:p.well_r),t,p.outer_r-p.well_r,p.well_h,'--p3')+
        r(x+(sign<0?-p.outer_r:d.b),-p.receiver_h,p.outer_r-d.b,p.receiver_h,'--p6')+
        r(x+(sign<0?-p.washer_r:p.washer_bore),t,p.washer_r-p.washer_bore,p.washer_t,'--p7');
      out+=r(x-p.shaft_r,seat-p.shaft_l+d.lift,2*p.shaft_r,p.shaft_l,'--p4')+r(x-p.head_r,seat+d.lift,2*p.head_r,p.head_h,'--p4')+
        `<polygon points="${[-1,1].flatMap(sign=>{const zs=[0,p.bit_l,p.bit_l+p.holder_l,p.bit_l+p.holder_l+p.handle_l];return (sign<0?zs:zs.reverse()).map(z=>`${180+(x+sign*radius(z,p))*2.7},${260-(top+d.tool+z)*2.7}`);}).join(' ')}" fill="var(--p5)"/>`+
        `<text x="${147+x*2.7}" y="312">${i?'thick':'thin'}: ${(t/p.nozzle).toFixed(1)} walls</text>`;
    }
    svg.innerHTML=out+'<text x="8" y="18">T +Z ↑ · head → washer → floor</text>';
  }
  Atlas.run({title:'Washer floor',eyebrow:'design-library / fasteners / washer-floor',exhibit:true,
    blurb:'The same screw and washer bear on two floor thicknesses. A washer only spreads load when it sits on the floor.',
    meta:[['Row','F4-18 / M12'],['Washer','ISO 7089 M5, 5.3 × 10 × 1'],['Torque / pull-out','unknown']],
    how:['The thin specimen starts below three solid walls and warns that it dishes. Increase floor_t to put actual material under the washer; infill is not a substitute for the bearing floor.',
      'At Service 0 both heads bear on their washers, and both washers bear on their floors. Use Thin bearing / Thick bearing for a close view of the shared cut faces through screw, washer and floor. The smooth screw envelope engages the receiver.',
      'First nothing on these open wells. Stage 1 lowers both drivers; stage 2 backs both screws out. The washers stay on their floors. Explode separately lifts washers after the screws.',
      'Print floor down, wells upward. Watch creep, punch-through and a floor accidentally broken by a neighbouring bore. Dishes names the failure; there is no invented deflection or load rating.',
      'The chosen washer is an ISO 7089 M5 clearance washer around the #8: <a href="https://eshop.wuerth.de/Flat-washer-without-chamfer-ISO-7089-steel-200-HV-plain-WSH-ISO7089-200HV-5/46418065.sku/en/US/EUR/">Würth 5.3 × 10 × 1 dimensions</a>. Hardware is not recorded in stock.',
      'Host --p3 Overture red PETG; screws --p4 Overture white PETG; tools --p5 Overture green PETG; receivers --p6 Anycubic clear PETG; washer envelopes --p7 Anycubic purple PETG. Real washers are metal; the sections expose every bearing face.'],
    public:{title:'A floor that supports the washer',eyebrow:'Moraine Works / fasteners / washer floor',blurb:'A washer spreads bearing load into the material directly beneath it.',
      meta:[['Washer','ISO 7089 M5'],['Strength','unknown']],how:['Two specimens use the same screw and washer. The thin floor warns below three solid walls and identifies dishing as the failure.',
        'Head, washer and floor share bearing faces at rest. Service withdraws the screws with their drivers while both washers remain seated.',
        'Screws, washers and floors share a section plane. Use Thin bearing / Thick bearing at Service 0 to inspect both contact faces closely. Explode lifts the washer separately after the screw.',
        'Print floor down and inspect creep, punch-through and neighbouring bores. Distinct colours identify each bearing role; actual washers are metal.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Drivers down .3–.7, both screws out .7–1; washers stay seated.'},
      {key:'floor_t',label:'Thin specimen floor',min:.6,max:3.2,step:.1,unit:' mm',affects:'all',note:'Below three 0.4 mm solid walls the floor warns: dishes.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to nearest host feature, both',d.access<3?'warn':'ok'],
      ['Thin floor',d.thinWalls.toFixed(2)+' walls on 0.4'+(d.thinWalls<3?' — dishes':''),d.thinWalls<3?'warn':'ok'],
      ['Thick floor',d.thickWalls.toFixed(1)+' walls on 0.4',d.thickWalls<3?'warn':'ok'],['Rim',d.rim.toFixed(1)+' walls on 0.4',d.rim<2?'warn':'ok'],
      ['Head → washer gap',d.headGap.toFixed(2)+' mm, both','ok'],['Washer → floor gap',d.washerGap.toFixed(2)+' mm, both','ok'],
      ['Thread → receiver',d.threadGap.toFixed(2)+' mm radial; engagement '+d.engagement.join(' / ')+' mm','ok']],
    works:{touch:[['thin screw','thin washer'],['thin washer','thin host'],['thin screw','thin receiver'],
      ['thick screw','thick washer'],['thick washer','thick host'],['thick screw','thick receiver']],
      moves:['thin driver','thick driver','thin screw','thick screw'],stays:['thin host','thick host','thin receiver','thick receiver','thin washer','thick washer']},
    parts:[{n:1,name:'Thin and thick bearing floors',tok:'--p3'},{n:2,name:'Identical #8 screws',tok:'--p4'},
      {n:3,name:'F4-01 PH2 drivers',tok:'--p5'},{n:4,name:'Thread receivers',tok:'--p6'},{n:5,name:'ISO 7089 washer sections',tok:'--p7'}].map(x=>({...x,qty:2,status:'design',dims:'mm'})),
    pieces,view:{center:[0,0,35],span:100,theta:-Math.PI/2,phi:1.3},
    views:[{label:'Thin bearing',center:[-P.spacing/2,0,P.floor_t+P.washer_t/2],span:20,theta:-Math.PI/2,phi:Math.PI/2},
      {label:'Thick bearing',center:[P.spacing/2,0,P.thick_t+P.washer_t/2],span:20,theta:-Math.PI/2,phi:Math.PI/2}],
    elevation,elevationBox:'0 0 380 330'});
})();
