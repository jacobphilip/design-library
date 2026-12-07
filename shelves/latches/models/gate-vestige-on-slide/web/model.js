// L7-07 / M07 — carrier-fed latch slider, generic moulded slide coupon.
// Choice: GOOD gates into a front carrier; BAD gates directly onto the sliding flank.
// Service motion +Z ↑: BAD real cylindrical vestige hits the lower guide shoulder.
// Stroke is rigid slide motion; BAD stops on contact, GOOD leaves the guide completely.
// Guide front wall removed to expose the stub; no hidden solid or ink stand-in.
// Vestige Ø4 × 3 mm is enlarged for teaching, not a moulding allowance.
// No flexure / detent in this coupon: clickAt null; overlapAt = guide top / travel.
// Side action N with a suitable split; parting line on rear nonbearing edge.
// Dimensions chosen 2026-09-24; .20 mm per-face fit; sliding force unknown.
// Disagrees: shape's "tub" match in "stub" mistakes a solid vestige for a housing; it needs no bore.
(function(){
  const A=Atlas,P={s:0,clr:.2,pitch:44,w:24,depth:6,wall:3,guideZ:12,guideH:14,
    stemW:8,stemH:22,carrierW:18,carrierDepth:4,carrierH:4,stubR:2,stubL:3,stubZ:8,
    travel:30,ex:32};
  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  function derive(p){const stop=p.guideZ-p.stubZ-p.stubR;
    return {good:p.travel*p.s,bad:Math.min(p.travel*p.s,stop),stop,clickAt:null,
      overlapAt:(p.guideZ+p.guideH-p.clr)/p.travel};}
  function pieces(p,d){
    const out=[],inner=p.stemW/2+p.clr,outer=p.w/2,top=p.guideZ+p.guideH;
    for(const good of [true,false]){
      const x=(good?-1:1)*p.pitch/2,label=good?'GOOD':'BAD',lift=good?d.good:d.bad;
      const body=[A.cube(p.w,p.depth+p.clr+p.wall,p.wall,-outer,0,-p.wall),
        A.cube(outer-inner,p.depth,p.guideH,-outer,0,p.guideZ),
        A.cube(outer-inner,p.depth,p.guideH,inner,0,p.guideZ),
        A.cube(p.w,p.wall,top,-outer,p.depth+p.clr,0)];
      const slide=[A.cube(p.stemW,p.depth,p.stemH,-p.stemW/2,0,p.clr),
        A.cube(p.carrierW,p.carrierDepth,p.carrierH,-p.carrierW/2,-p.carrierDepth,p.clr)];
      const stub=good?A.cyl(p.stubR,p.stubR,p.stubL).rotateX(Math.PI/2)
        .translate(0,-p.carrierDepth,p.clr+p.carrierH/2):
        A.cyl(p.stubR,p.stubR,p.stubL).rotateY(Math.PI/2).translate(p.stemW/2,p.depth/2,p.stubZ);
      const path=[[0,-p.ex,0],[0,0,p.ex]];
      out.push(piece(1,label+' sectioned guide housing',body,[x,0,0],[0,0,0]));
      out.push(piece(2,label+' carrier and slider',slide,[x,0,lift],path,{jump:true}));
      out.push(piece(3,label+' integral gate stub',[stub],[x,0,lift],path,{jump:true}));
    }
    return out;
  }
  const parts=[
    {n:1,name:'Sectioned guide housings',tok:'--p3',qty:2,dims:'open front shows running flanks',status:'design'},
    {n:2,name:'Actuator sliders and carriers',tok:'--p4',qty:2,dims:'integral flow carrier',status:'design'},
    {n:3,name:'Integral gate vestiges',tok:'--p7',qty:2,dims:'contrasting real stubs',status:'design'}];
  const readouts=(p,d)=>[
    ['GOOD motion','GOOD: carrier gate stays outside guide; slide ↑ '+d.good.toFixed(1)+' mm','ok'],
    ['BAD motion','BAD: flank stub meets guide at '+d.stop.toFixed(1)+' mm; actual ↑ '+d.bad.toFixed(1)+' mm','ok'],
    ['Gate location','Carrier puts vestige away from both the running face and the thumb path','ok'],
    ['Click vs overlap','no click — by design; clickAt null; GOOD overlapAt '+d.overlapAt.toFixed(2),'ok']];

  // Fallback projects the actual section meshes, including every recess and tool.
  function elevation(svg,p,d) {
    const faces=[],project=([x,y,z])=>[x-.18*y,-z+.22*y];
    for(const pc of pieces(p,d)) for(const g of pc.geos) {
      const a=g.getAttribute('position'),ix=g.getIndex(),n=ix?ix.count:a.count;
      for(let i=0;i<n;i+=3) {
        const v=[];for(let j=0;j<3;j++){const k=ix?ix.getX(i+j):i+j;v.push([a.getX(k)+pc.at[0],a.getY(k)+pc.at[1],a.getZ(k)+pc.at[2]]);}
        faces.push({v:v.map(project),depth:v.reduce((t,q)=>t+q[1]-q[2],0),tok:parts.find(q=>q.n===pc.part).tok});
      }
    }
    const all=faces.flatMap(f=>f.v),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(650/w,270/h);
    svg.innerHTML=faces.sort((a,b)=>b.depth-a.depth).map(f=>'<polygon points="'+f.v.map(q=>(25+(q[0]-x)*k)+','+(45+(q[1]-y)*k)).join(' ')+'" fill="var('+f.tok+')" stroke="var(--ink)" stroke-width=".15"/>').join('')+
      '<text x="25" y="20">GOOD · left</text><text x="375" y="20">BAD · right</text>'+
      '<text x="25" y="335">'+readouts(p,d)[0][1]+'</text><text x="25" y="357">'+readouts(p,d)[1][1]+'</text>';
  }

  Atlas.run({title:'Gate vestige on a sliding face',eyebrow:'design-library / latches / gate-vestige-on-slide',
    blurb:'GOOD left carries its gate on a nonworking carrier. BAD right has a real stub that stops against its sliding guide.',
    meta:[['Row','L7-07 / M07'],['Service','Slide +Z ↑'],['Vestige','Enlarged solid stub']],
    how:['Gate into a carrier so flow reaches the working feature without leaving a vestige on its running face.',
      'Stroke lifts both sliders. GOOD clears its guide; BAD stops when its side stub meets the guide entrance.',
      'The front guide wall is sectioned away. Each contrasting stub is integral with its slider and follows it during Stroke and Explode.',
      'Print broad section faces down. Inspect the gate carrier and sliding faces for burrs; do not mistake display size for an allowable vestige.',
      'Housing --p3: Overture red PETG; actuator --p4: Overture white PETG; vestige --p7: Overture green PETG. Force is unknown.'],
    public:{title:'Gate vestige on a sliding face',eyebrow:'Moraine Works / latches / gate vestige on slide',
      blurb:'Move the gate remnant away from sliding contact.',meta:[['Row','L7-07'],['Comparison','Carrier gate / flank gate']],
      how:['GOOD left gates into the front carrier. BAD right gates into its working flank.',
        'Stroke shows both consequences at once: a clear moving slider and a stub arrested on the guide shoulder.',
        'The solid stubs are enlarged for visibility. Each is part of its slider; the contrasting material only identifies its location.',
        'The guide is sectioned to expose contact. Print broad faces down and inspect the carrier and guide for burrs.']},
    exhibit:true,params:P,controls:[{key:'s',label:'STROKE — slide both through guides',min:0,max:1,step:.01,affects:'all',
      note:'GOOD exits fully. BAD stops exactly where the vestige strikes the guide shoulder.'}],
    derive,readouts,parts,pieces,works:{touch:[['GOOD carrier and slider','GOOD sectioned guide housing'],
      ['BAD carrier and slider','BAD sectioned guide housing'],['GOOD integral gate stub','GOOD carrier and slider'],
      ['BAD integral gate stub','BAD carrier and slider'],{a:'BAD integral gate stub',b:'BAD sectioned guide housing',s:1}],
      moves:['GOOD carrier and slider','BAD carrier and slider','GOOD integral gate stub','BAD integral gate stub'],
      stays:['GOOD sectioned guide housing','BAD sectioned guide housing']},
    elevation,elevationBox:'0 0 700 375',view:{center:[0,0,24],span:90,theta:-Math.PI/2,phi:1.05}
  });
})();
