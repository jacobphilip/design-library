// M07 / F4-07 — EJOT DELTA PT / SPIROL annular-boss coupon, not a strength rule.
// Choice: d=2.4 mm smooth screw envelope; D/d=2, 2.5, 3; bore d+2clr.
// Tension +Z: head → boss seat; thread → bore; tightening adds radial hoop load.
// ISO 8764 driver from +Z toward -Z, F4-01 envelope; run 64 mm; first: nothing.
// Nozzle .4/.6, line width chosen equal to nozzle; smallest wall 1 mm = 2.5/1.67 roads.
// Default access 3.03 mm to seat edge; neither nozzle changes the tool clearance.
// Draft Y ~1° speculative, undercut N, side action N; handle continues beyond 30 mm.
// Reverse Service inserts the middle screw; forward removes it, preserving s=0 loaded.
// Thin annuli intentionally retain physical wall dimensions despite the 2 mm display rule.
// Closed +Y half-annuli expose the bore; solid surrounding material is legitimate.
// View choice: close, nearly frontal section of the middle boss and tool tip; crop the handle.
// Thread/seat axial split is integral host material, separately coloured to expose engagement.
// Head gap 0; radial thread gap .20; torque/pull-out unknown. See joinery/screw-boss.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:'0.4',line:.4,screw_d:2.4,ratios:[2,2.5,3],pitch:16,
    boss_h:10,seat_t:3,head_r:2.8,head_h:3,tip_r:1,bit_r:3.175,bit_l:10,
    holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,park:24,travel:16,ex:65,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),b=p.screw_d/2+c,lift=p.travel*win(p.s,.7,1),top=p.boss_h+p.head_h;
    return {c,b,top,lift,tool:p.park*(1-win(p.s,.3,.7))+lift,
      walls:p.ratios.map(r=>(r*p.screw_d/2-b)/p.line),access:Math.hypot(p.head_h,b-p.tip_r),
      headGap:lift,threadGap:c,run:p.bit_l+p.holder_l+p.handle_l+p.travel};
  }
  function pieces(p,d) {
    const out=p.ratios.map((r,i)=>({part:1,tag:'host '+r+' / annular boss seat',at:[(i-1)*p.pitch,0,0],
      explode:[0,0,0],geos:[ring(r*p.screw_d/2,d.b,p.seat_t,p.boss_h-p.seat_t,p)]}));
    out.push({part:2,tag:'screw / head and thread',at:[0,0,d.lift],jump:true,stage:1,
      explode:[[0,0,p.ex],[p.ex,0,0]],geos:[A.cyl(p.screw_d/2,p.screw_d/2,p.boss_h,0,0,0),
        A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.boss_h)]},
      {part:3,tag:'driver / cone holder handle',at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
        A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
        A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)]});
    p.ratios.forEach((r,i)=>out.push({part:4,tag:'receiver '+r+' / integral threaded boss',at:[(i-1)*p.pitch,0,0],
      stage:2,explode:[0,0,-p.ex],geos:[ring(r*p.screw_d/2,d.b,p.boss_h-p.seat_t,0,p)]}));
    return out;
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${140+x*4}" y="${285-(z+h)*4}" width="${w*4}" height="${h*4}" fill="var(${t})"/>`;
    let out='';p.ratios.forEach((ratio,i)=>{const x=(i-1)*p.pitch,ro=ratio*p.screw_d/2;
      for(const sign of [-1,1]){const a=x+(sign<0?-ro:d.b);out+=r(a,0,ro-d.b,p.boss_h-p.seat_t,'--p6')+r(a,p.boss_h-p.seat_t,ro-d.b,p.seat_t,'--p3');}
      out+=`<text x="${122+x*4}" y="306">${ratio}× · ${d.walls[i].toFixed(2)} walls</text>`;});
    svg.innerHTML=out+r(-p.screw_d/2,d.lift,p.screw_d,p.boss_h,'--p4')+r(-p.head_r,p.boss_h+d.lift,2*p.head_r,p.head_h,'--p4')+
      `<path d="M ${140-p.tip_r*4} ${285-(d.top+d.tool)*4} l ${-(p.bit_r-p.tip_r)*4} ${-p.bit_l*4} h ${p.bit_r*8} l ${-(p.bit_r-p.tip_r)*4} ${p.bit_l*4} Z" fill="var(--p5)"/>`+
      r(-p.holder_r,d.top+d.tool+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+
      r(-p.handle_r,d.top+d.tool+p.bit_l+p.holder_l,2*p.handle_r,p.handle_l,'--p5')+
      '<text x="8" y="18">T +Z ↑ · hoop → annular roads</text>';
  }
  Atlas.run({title:'Boss wall ratio',eyebrow:'design-library / fasteners / boss-wall-ratio',exhibit:true,
    blurb:'Three annular bosses use one screw diameter. Change the nozzle and count the roads left around each bore.',
    meta:[['Row','F4-07 / M07'],['Ratios','coupon hypotheses'],['Torque / pull-out','unknown']],
    how:['These D/d ratios are a coupon to print, not a published number. Hoop split follows the roads; ribs cannot replace missing annular wall.',
      'Line width is chosen equal to nozzle diameter. The 1 mm wall has 2.5 roads on 0.4 and 1.67 on 0.6; actual slicer line width must replace that assumption.',
      'Service brings the driver down and removes the middle screw. Reverse it to watch the screw enter. The smooth thread bears within the declared radial clearance; no helix is drawn.',
      'Print each boss standing on its base. The near half is sectioned; the seat and receiving length are one physical boss. Compare cracking by hand; torque is unknown.',
      'See <a href="../../../../joinery/models/screw-boss/web/model.js">joinery / screw-boss</a> for thread versus pilot; this row owns wall count per nozzle.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; driver --p5 Overture green PETG; receiving annulus --p6 Anycubic clear PETG. The split colours expose the load path.'],
    public:{title:'Annular boss wall count',eyebrow:'Moraine Works / fasteners / boss wall ratio',blurb:'One diameter ratio gives different road counts on different nozzles.',
      meta:[['Evidence','print coupon'],['Strength','unknown']],how:['The three diameter ratios are coupon hypotheses, not published FDM limits. Hoop split follows roads or layer boundaries.',
        'Changing nozzle size changes the wall count; line width is assumed equal to nozzle diameter. Gauge the sliced roads before printing.',
        'Service approaches with the tool and removes the central screw. Reverse Service shows insertion into the sectioned boss.',
        'Print standing and inspect the annulus. Distinct part colours expose seat, screw, tool and receiving length; the seat and receiver are integral.',
        'See <a href="../../../../joinery/models/screw-boss/web/model.js">joinery / screw-boss</a> for thread versus pilot.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'First nothing; tool .3–.7, screw out .7–1. Reverse to insert.'},
      {type:'choice',key:'nozzle',label:'Nozzle / assumed line width',options:[{label:'0.4',set:{line:.4}},{label:'0.6',set:{line:.6}}],affects:'all',note:'Count radial wall thickness divided by line width.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to boss seat edge',d.access<3?'warn':'ok'],
      ...p.ratios.map((r,i)=>['D/d = '+r,d.walls[i].toFixed(2)+' walls on '+p.nozzle,d.walls[i]<2?'warn':'ok']),
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial','ok'],['Straight run',d.run+' mm','ok']],
    works:{touch:[['screw','host 2.5'],['screw','receiver 2.5']],moves:['driver','screw'],stays:['host 2 /','host 2.5','host 3','receiver 2.5']},
    parts:[{n:1,name:'Three annular seats',tok:'--p3',qty:3},{n:2,name:'Same-diameter screw',tok:'--p4',qty:1},
      {n:3,name:'F4-01 driver envelope',tok:'--p5',qty:1},{n:4,name:'Integral receiving annuli',tok:'--p6',qty:3}].map(x=>({...x,status:'design',dims:'mm'})),
    pieces,view:{center:[0,0,18],span:34,theta:-Math.PI/2,phi:1.4},elevation,elevationBox:'0 0 340 330'});
})();
