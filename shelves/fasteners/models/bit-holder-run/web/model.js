// M02 / F4-02 — ¼-inch hex bit / holder, stepped deep-recess coupon.
// Q about Z goes through the head only when the holder can stay outside the mouth.
// Choice: #8 smooth shank, long exposed bit 24 mm; no prerequisite on this coupon.
// From +Z toward -Z; straight run 128 mm = 24+24+10+30+40, including retrieval.
// Nozzle .4; floor 4 mm = 10 walls, mouth radial wall 10 mm = 25 walls.
// Default Driver access 3.00 mm at the holder shoulder; short bit blocks access.
// Draft Y, undercut N, side action N for axially split stepped coupon tooling.
// The inward mouth shoulder is a removable mouth plate in production (axial core trap).
// Handle continues past shown 30 mm; envelope dimensions nominal, measure actual holder.
// Head/seat gap 0, receiver gap .20; wood is solid around its bore; torque/pull-out unknown.
// Reverse Service shows insertion; forward .3–.7 seats tool, .7–1 extracts screw.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:4,outer_r:17,bit_bore_r:7,chamber_r:13,
    lower_h:10,chamber_h:10,mouth_h:4,shaft_r:2.05,hole_r:2.25,head_r:4,head_h:3,engage:10,
    tip_r:1,bit_r:3.175,bit_l:24,holder_r:10,holder_l:10,handle_r:12,handle_l:30,
    park:18,travel:40,ex:120,segments:32};
  const window=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),top=p.floor+p.head_h,recess=p.lower_h+p.chamber_h+p.mouth_h,mouth=p.floor+recess;
    const axial=top+p.bit_l-mouth,radial=p.bit_bore_r-p.bit_r,access=Math.min(axial,radial);
    const stop=Math.max(0,-axial+c),lift=access<=0?0:p.travel*window(p.s,.7,1);
    return {c,top,recess,mouth,axial,access,lift,tool:Math.max(stop,p.park*(1-window(p.s,.3,.7)))+lift,
      run:recess+p.bit_l+p.holder_l+p.handle_l+p.travel,headGap:lift,threadGap:c,floorWalls:p.floor/p.nozzle};
  }
  function pieces(p,d) {return [
    {part:1,tag:'host / sectioned stepped well',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.outer_r,p.hole_r,p.floor,0,p),ring(p.outer_r,p.bit_bore_r,p.lower_h,p.floor,p),
      ring(p.outer_r,p.chamber_r,p.chamber_h,p.floor+p.lower_h,p),ring(p.outer_r,p.bit_bore_r,p.mouth_h,d.mouth-p.mouth_h,p)]},
    {part:2,tag:'screw / head and thread',at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,p.ex],[p.ex,0,0]],geos:[
      A.cyl(p.shaft_r,p.shaft_r,p.engage+p.floor,0,0,-p.engage),A.cyl(p.head_r,p.head_r,p.head_h,0,0,p.floor)]},
    {part:3,tag:'driver / bit holder handle stub',at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]],geos:[
      A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
      A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)]},
    {part:4,tag:'receiver / sectioned wood bore',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[ring(p.outer_r,p.shaft_r+d.c,p.engage,-p.engage,p)]}];}
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${160+2*x}" y="${245-2*(z+h)}" width="${2*w}" height="${2*h}" fill="var(${t})"/>`;
    let body='';for(const sign of [-1,1])for(const [ri,z,h] of [[p.hole_r,0,p.floor],[p.bit_bore_r,p.floor,p.lower_h],
      [p.chamber_r,p.floor+p.lower_h,p.chamber_h],[p.bit_bore_r,d.mouth-p.mouth_h,p.mouth_h]])
      body+=r(sign<0?-p.outer_r:ri,z,p.outer_r-ri,h,'--p3');
    svg.innerHTML=body+r(-p.outer_r,-p.engage,p.outer_r-p.shaft_r-d.c,p.engage,'--p6')+
      r(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+r(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      r(-p.bit_r,d.top+d.tool,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.top+d.tool+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+
      r(-p.handle_r,d.top+d.tool+p.bit_l+p.holder_l,2*p.handle_r,p.handle_l,'--p5')+
      `<text x="8" y="18">Q ↻ Z · holder MUST stay above mouth</text><text x="8" y="280">Straight run ${d.run.toFixed(1)} mm · access ${d.access.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Bit and holder straight run',eyebrow:'design-library / fasteners / bit-holder-run',
    blurb:'A stepped well has a narrow lower bore, a holder chamber and a restrictive mouth. A short bit cannot reach the screw.',
    meta:[['Row','F4-02 / M02'],['Tool','¼-inch hex bit and holder'],['Torque','unknown']],
    how:['Stage 1 lowers the bit toward the head. Stage 2 removes the screw; reverse Service puts it back. There is no prerequisite here.',
      'The narrow lower bore and mouth admit the bit and screw head, but not the holder. The enlarged middle chamber does not make the restrictive mouth disappear.',
      'Shorten the exposed bit: the holder stops above the mouth, the bit cannot seat, and the screw stays put. Straight run includes recess, bit, holder, handle and screw travel.',
      'Print the section on its cut face to inspect all three diameters; production upright printing needs a separate mouth plate to avoid an unsupported inward shoulder. Inspect the axial joints.',
      'Host --p3 Overture red PETG; screw --p4 Overture white PETG; tool --p5 Overture green PETG; receiver --p6 Anycubic clear PETG. These are separate teaching pieces, with threads simplified.'],
    public:{title:'Deep recess access',eyebrow:'Moraine Works / fasteners / bit and holder run',blurb:'A long bit buys reach while the holder remains outside.',
      meta:[['Fastener','#8 envelope'],['Strength','unmeasured']],how:['The section exposes a bit bore, enlarged chamber and restrictive mouth.',
        'Service approaches with the tool and removes the screw; a short bit stops before reaching its head.',
        'Straight run adds every axial length, including space to retrieve the screw. The handle continues beyond the displayed stub.',
        'Print the section on its cut face, or split off the mouth plate for upright production. Part colours distinguish the host, screw, tool and receiving member.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Approach .3–.7; screw extraction .7–1.'},
      {key:'bit_l',label:'Exposed bit length',min:8,max:32,step:1,unit:' mm',affects:'all',note:'Too short forces the holder into a bit-only mouth; motion stops before collision.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED: holder would enter bit-only bore':d.access.toFixed(2)+' mm at mouth / shoulder',d.access<3?'warn':'ok'],
      ['Straight run',`${d.run.toFixed(1)} mm = ${d.recess}+${p.bit_l}+${p.holder_l}+${p.handle_l}+${p.travel}`,'ok'],
      ['Floor',d.floorWalls.toFixed(1)+' walls on 0.4',d.floorWalls<2?'warn':'ok'],['Head → floor',d.headGap.toFixed(2)+' mm','ok'],
      ['Thread → receiver',d.threadGap.toFixed(2)+' mm radial','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Sectioned stepped well',tok:'--p3'},{n:2,name:'#8 screw',tok:'--p4'},{n:3,name:'Long bit, holder and handle',tok:'--p5'},
      {n:4,name:'Wood receiver',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,0,42],span:130,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 330 300'});
})();
