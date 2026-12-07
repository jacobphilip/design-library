// M05 / F4-11 — ISO 273 medium Ø3.4 clearance for M3; Ø2.5 pilot in boss.
// Tension +Z: head → lid → boss; only the receiver thread carries screw tension.
// PH1 / ISO 8764 with ¼-inch holder, from +Z toward -Z; run 72 mm; first: nothing.
// Nozzle .4; lid 3 mm = 7.5 walls; default rear-rib access 9.01 mm.
// which_member chooses a correct clearance lid or wrong pilot lid; wrong gives FALSE CLAMP.
// Draft Y, undercut N, side action N. Handle continues past its first 30 mm.
// Choice: reverse Service shows insertion; forward removes the initially seated screw.
// Thread helix omitted: Ø2.4 root envelope in Ø2.5 pilot, bearing gap .05 mm.
// Wrong pilot catches Ø3 shoulder on lid top: head gap 3 mm, never a false flush pose.
// Choice: axial cut at Y=0 retains +Y of lid, screw and boss; view faces the cut.
// Boss walls surround a real pilot void; no torque or pull-out rating is known.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,which_member:'Correct',wrong:0,clear_d:3.4,pilot_d:2.5,
    lid_t:3,lid_r:14,boss_r:8,boss_h:10,thread_r:1.2,shaft_r:1.5,head_r:3,head_h:2,
    thread_l:8,rib_y:12,rib_w:14,rib_t:4,rib_h:16,tip_r:1,bit_r:3.175,bit_l:12,
    holder_r:4.5,holder_l:10,handle_r:8,handle_l:30,park:26,travel:20,ex:90,segments:32};
  const window=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0){for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}}
    else pts.push([0,0]); // Closed half-disc: screw shares the lid and boss section plane.
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),lidHole=(p.wrong?p.pilot_d:p.clear_d)/2,falseLift=p.wrong?p.lid_t:0;
    const lift=p.travel*window(p.s,.7,1),top=p.lid_t+p.head_h+falseLift;
    const radius=p.tip_r+(p.bit_r-p.tip_r)*Math.min(p.bit_l,Math.max(0,p.rib_h-top))/p.bit_l;
    return {c,lidHole,falseLift,lift,top,tool:p.park*(1-window(p.s,.3,.7))+lift,access:p.rib_y-radius,
      headGap:falseLift+lift,threadGap:p.pilot_d/2-p.thread_r,lidGap:lidHole-p.shaft_r,
      rim:(p.lid_r-lidHole)/p.nozzle,run:p.bit_l+p.holder_l+p.handle_l+p.travel};
  }
  function pieces(p,d) {return [
    {part:1,tag:'host / sectioned lid and rear rib',at:[0,0,0],explode:[0,0,0],geos:[ring(p.lid_r,d.lidHole,p.lid_t,0,p),
      A.cube(p.rib_w,p.rib_t,p.rib_h,-p.rib_w/2,p.rib_y,0)]},
    {part:2,tag:'screw / M3 head shoulder thread',at:[0,0,d.falseLift+d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      ring(p.thread_r,0,p.thread_l,-p.thread_l,p),ring(p.shaft_r,0,p.lid_t,0,p),
      ring(p.head_r,0,p.head_h,p.lid_t,p)]},
    {part:3,tag:'driver / PH1 bit holder handle',at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
      A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)]},
    {part:4,tag:'receiver / pilot boss',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(p.boss_r,p.pilot_d/2,p.boss_h,-p.boss_h,p)]}];}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${150+3*x}" y="${275-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    let body='';for(const sign of [-1,1]){body+=r(sign<0?-p.lid_r:d.lidHole,0,p.lid_r-d.lidHole,p.lid_t,'--p3');
      body+=r(sign<0?-p.boss_r:p.pilot_d/2,-p.boss_h,p.boss_r-p.pilot_d/2,p.boss_h,'--p6');}
    const move=d.falseLift+d.lift;
    svg.innerHTML=body+r(-p.thread_r,-p.thread_l+move,2*p.thread_r,p.thread_l,'--p4')+
      r(-p.shaft_r,move,2*p.shaft_r,p.lid_t,'--p4')+r(-p.head_r,p.lid_t+move,2*p.head_r,p.head_h,'--p4')+
      r(-p.bit_r,d.top+d.tool,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.top+d.tool+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+
      r(-p.handle_r,d.top+d.tool+p.bit_l+p.holder_l,2*p.handle_r,p.handle_l,'--p5')+
      `<text x="8" y="18">+Z ↑ head → lid → boss</text><text x="8" y="320">${p.wrong?'FALSE CLAMP: shoulder stops in lid':'CLEARANCE LID / PILOT BOSS'} · head gap ${d.headGap.toFixed(1)} mm</text>`;
  }
  Atlas.run({title:'Pilot and clearance pair',eyebrow:'design-library / fasteners / pilot-clearance-pair',
    blurb:'An M3 needs clearance in the lid and a pilot in the receiver. A pilot in both members stops the shoulder before the head clamps.',
    meta:[['Row','F4-11 / M05'],['Chosen size','M3; ISO 273 medium Ø3.4'],['Torque / pull-out','unknown']],
    how:['The default joint has a 3.4 mm lid clearance hole over a 2.5 mm pilot. Lid, screw and boss share an axial cutaway so the shoulder clearance and receiver depth are exposed. The smooth thread root represents engagement, without drawing a helix.',
      'Choose Wrong: the 3 mm shoulder stops on the pilot lid, leaving the head visibly 3 mm above its seat. Thread engagement alone does not prove that the lid is clamped.',
      'Service brings in the PH1 tool and removes the screw; reverse Service shows the thread entering the boss and the correct shoulder passing through the lid. First: nothing.',
      'Print the lid broad face down and the boss base down, holes vertical. Check ovality and elephant foot in the small bores; ream the lid only, never turn the pilot into a clearance hole.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; driver --p5 Overture green PETG; boss --p6 Anycubic clear PETG. Separate teaching pieces make the false head gap visible.'],
    public:{title:'Clearance belongs in the lid',eyebrow:'Moraine Works / fasteners / pilot and clearance pair',blurb:'The clamped member must let the screw pass freely.',
      meta:[['Size','M3; 3.4 mm medium clearance'],['Strength','unmeasured']],how:['A clearance hole in the lid sits above a smaller pilot in the receiving boss. A common axial cut through lid, screw and boss exposes the shoulder clearance and receiver depth.',
        'The wrong choice puts a pilot in the lid as well. The screw shoulder then stops before its head can clamp.',
        'Service approaches with the tool and removes the screw. Reverse it to inspect assembly and the final head gap.',
        'Print holes vertically and inspect their roundness. The separate colours identify lid, fastener, tool and boss; the thread is a smooth root envelope.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Approach .3–.7, remove .7–1; reverse to assemble.'},
      {type:'choice',key:'which_member',label:'Which member gets clearance?',options:[{label:'Correct',set:{wrong:0}},{label:'Wrong — pilot in lid too',set:{wrong:1}}],
        affects:'all',note:'Wrong catches the screw shoulder in the lid and leaves a visible head gap.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by rear rib':d.access.toFixed(2)+' mm to rear rib',d.access<3?'warn':'ok'],
      ['Clamp',p.wrong?'FALSE CLAMP — shoulder in lid':'Clearance lid; pilot receiver',p.wrong?'warn':'ok'],
      ['Head → lid gap',d.headGap.toFixed(2)+' mm',p.wrong?'warn':'ok'],['Thread → boss',d.threadGap.toFixed(2)+' mm radial','ok'],
      ['Rim',d.rim.toFixed(1)+' walls on 0.4',d.rim<2?'warn':'ok'],['Straight run',d.run.toFixed(1)+' mm','ok']],
    works:{touch:[['screw','host'],['screw','receiver'],['host','receiver']],moves:['driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Clearance lid',tok:'--p3'},{n:2,name:'M3 shouldered screw envelope',tok:'--p4'},
      {n:3,name:'PH1 driver',tok:'--p5'},{n:4,name:'Pilot boss',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,0,33],span:108,theta:-Math.PI/2,phi:1.45},elevation,elevationBox:'0 0 345 340'});
})();
