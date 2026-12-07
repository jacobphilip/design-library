// L7-10 / M10 — generic moulded push-button: cored back versus solid thick head.
// Choice: GOOD uniform 3 mm crown / skirt with a 2 mm rib; BAD thick mass.
// Cooling rebuilds a real axisymmetric dish and flared pilot; no vertex deformation.
// Stroke extracts both, forms sink / warp, then tries reinsertion into the same guides.
// This L7 process exhibit uses cooling and gauging rather than latch release.
// Insertion -Z ↓ stops the flared BAD pilot on the guide rim; no solids cross.
// All round bodies are longitudinal half-sections on +Y, exposing the back and dish.
// Sink 2.4 mm / flare 1.4 mm are enlarged teaching choices, not process predictions.
// No click / flexure approximation: clickAt null; overlapAt .104 (pilots clear guide).
// Side action N with back core; parting around head rim, off guide contact.
// Dimensions chosen 2026-09-24; initial .20 mm radial fit; forces unknown.
(function(){
  const A=Atlas,P={s:0,clr:.2,pitch:44,baseW:28,baseD:14,baseT:3,wall:3,guideH:8,
    pilotR:4,pilotWall:2,pilotH:11,headR:11,headH:9,rib:2,sink:2.4,flare:1.4,
    extract:15,phaseOut:.2,phaseCool:.7,ex:30};
  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  const half=profile=>A.lathe(profile,40,0,Math.PI);
  function derive(p){
    const cool=Math.max(0,Math.min(1,(p.s-p.phaseOut)/(p.phaseCool-p.phaseOut)));
    const insert=Math.max(0,(p.s-p.phaseCool)/(1-p.phaseCool));
    const up=p.extract*Math.min(1,p.s/p.phaseOut),warp=p.flare*cool;
    return {cool,depth:p.sink*cool,warp,gap:p.clr-warp,liftGood:up*(1-insert),
      liftBad:up*(1-insert)+(warp>p.clr?p.guideH:0)*insert,clickAt:null,
      overlapAt:p.phaseOut*(p.guideH-p.clr)/p.extract};
  }
  function pieces(p,d){
    const out=[],z0=p.baseT+p.clr,hb=z0+p.pilotH,ht=hb+p.headH;
    const ri=p.pilotR+p.clr,ro=ri+p.wall,gb=p.baseT,gt=gb+p.guideH;
    for(const good of [true,false]){
      const x=(good?-1:1)*p.pitch/2,label=good?'GOOD':'BAD',warp=good?0:d.warp;
      const body=[A.cube(p.baseW,p.baseD,p.baseT,-p.baseW/2,0,0),
        half([[ri,gb],[ro,gb],[ro,gt],[ri,gt],[ri,gb]])];
      const pilot=half([[p.pilotR-p.pilotWall,z0],[p.pilotR+warp,z0],[p.pilotR,hb],
        [p.pilotR-p.pilotWall,hb],[p.pilotR-p.pilotWall,z0]]);
      let head;
      if(good){
        head=[half([[0,ht-p.wall],[p.headR-p.wall,ht-p.wall],[p.headR-p.wall,hb],
          [p.headR,hb],[p.headR,ht],[0,ht],[0,ht-p.wall]]),
          A.cube(p.rib,p.headR-p.wall,p.headH-p.wall,-p.rib/2,0,hb)];
      }else{
        const surface=Array.from({length:13},(_,i)=>{
          const r=p.headR*(1-i/12);return [r,ht-d.depth*(1-(r/p.headR)**2)**2];});
        head=[half([[0,hb],[p.headR,hb],...surface,[0,hb]])];
      }
      out.push(piece(1,label+' sectioned guide body',body,[x,0,0],[0,0,0]));
      out.push(piece(2,label+' button and pilot',[pilot,...head],[x,0,good?d.liftGood:d.liftBad],
        [[0,0,p.ex],[0,-p.ex,0]],{stage:0}));
    }
    return out;
  }
  const parts=[
    {n:1,name:'Sectioned guide bodies',tok:'--p3',qty:2,dims:'real semicircular bores',status:'design'},
    {n:2,name:'Cored and solid actuator buttons',tok:'--p4',qty:2,dims:'sectioned crown, rib and pilot',status:'design'}];
  const readouts=(p,d)=>[
    ['Sink formation','GOOD: flat cored crown; BAD: real dish '+d.depth.toFixed(2)+' mm deep','ok'],
    ['Guide fit','GOOD radial gap '+p.clr.toFixed(2)+' mm; BAD free gap '+d.gap.toFixed(2)+' mm',d.gap<0?'warn':'ok'],
    ['Insertion',d.gap<0?'BAD flared pilot is too wide and stops above guide rim':'Both pilots fit the guide','ok'],
    ['Thickness','GOOD crown / skirt '+p.wall+' mm, rib '+p.rib+' mm; BAD head '+p.headH+' mm before sink','ok'],
    ['Click vs overlap','no click — by design; clickAt null; overlapAt '+d.overlapAt.toFixed(2),'ok']];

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

  Atlas.run({title:'Thick button sink and guide warp',eyebrow:'design-library / latches / thick-button-sink',
    blurb:'GOOD left cores the button back and supports a uniform crown with a rib. BAD right forms an actual sunken dish and a flared pilot that fails its guide.',
    meta:[['Row','L7-10 / M10'],['View','Longitudinal half-section on +Y'],['Distortion','Enlarged illustration']],
    how:['Core the back of a thick button. Use uniform walls and ribs instead of a lump of material.',
      'Stroke extracts both buttons, rebuilds their cooling shapes, then attempts insertion. GOOD fits; BAD rests above its guide mouth.',
      'The sink is a curved solid surface below the head rim. The BAD pilot also flares; the GOOD back is genuinely hollow except for its reinforcing rib.',
      'The dish and flare amplify a possible consequence, not a cooling simulation. Their exact sizes and forces are unknown in production.',
      'Print section faces down and inspect crown sag, rib bonding and pilot roundness. Guide --p3: Overture red PETG; actuator --p4: Overture white PETG.'],
    public:{title:'Thick button sink and guide warp',eyebrow:'Moraine Works / latches / thick button sink',
      blurb:'A thick button can lose both its surface and its running fit as it cools.',meta:[['Row','L7-10'],['Remedy','Core the back; uniform walls; ribs']],
      how:['GOOD left has a hollow back, uniform crown and supporting rib. BAD right retains a thick head.',
        'Stroke extracts both buttons, forms the BAD dish and pilot flare, then attempts insertion into their guides.',
        'The BAD pilot stops at the rim when its free diameter is too large. The section exposes the real dish, core void and guide bore.',
        'Distortion is enlarged for teaching, not a material prediction. Print on the section face and inspect crown sag, rib bonding and pilot shape.']},
    exhibit:true,params:P,controls:[{key:'s',label:'STROKE — extract / cool / test guides',min:0,max:1,step:.01,affects:'all',
      note:'Both specimens cool together; the BAD dish deepens and its pilot flares before the fit test.'}],
    derive,readouts,parts,pieces,works:{touch:[['GOOD button and pilot','GOOD sectioned guide body'],
      ['BAD button and pilot','BAD sectioned guide body']],moves:['GOOD button and pilot','BAD button and pilot'],
      stays:['GOOD sectioned guide body','BAD sectioned guide body']},
    elevation,elevationBox:'0 0 700 375',view:{center:[0,2,19],span:85,theta:-Math.PI/2,phi:.9}
  });
})();
