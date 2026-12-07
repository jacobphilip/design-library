// L7-04 / M04 — closed track undercut, generic ball-lock housing tooling coupon.
// Choice: GOOD separate -Y slide; BAD integral finger in a nominal +Z pull core.
// +Z opening load is stopped by the underside of the real overhanging shoulder.
// Stroke is rigid tool withdrawal; BAD arrests at contact, never passes through plastic.
// Front half and roof sectioned away: tool finger remains visible at Y=0.
// Explode removes BAD tooling through the section cut (not a production escape route).
// No flexure or detent; clickAt null, overlapAt .171 when GOOD slide clears shoulder.
// Side action Y for this one-piece part; parting plane at the upper rim.
// Dimensions chosen 2026-09-24; 0.20 mm teaching fit, ejection force unknown.
(function(){
  const A=Atlas,P={s:0,clr:.2,pitch:44,w:24,depth:12,wall:3,h:22,shoulderZ:14,shoulderW:6,
    fingerH:4,stemX:-7,stemW:9.8,coreH:24,reach:4,slideTravel:18,lift:27,phase:.35,ex:30};
  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  function derive(p){return {slide:p.slideTravel*Math.min(1,p.s/p.phase),
    lift:p.lift*Math.max(0,(p.s-p.phase)/(1-p.phase)),blocked:Math.min(p.clr,p.lift*p.s),
    clickAt:null,overlapAt:p.phase*(p.depth-p.wall-p.clr)/p.slideTravel};}
  function pieces(p,d){
    const out=[],right=p.w/2-p.wall,front=p.depth-p.wall,stemEnd=p.stemX+p.stemW;
    for(const good of [true,false]){
      const x=(good?-1:1)*p.pitch/2,label=good?'GOOD':'BAD';
      const shell=[A.cube(p.w,p.depth,p.wall,-p.w/2,0,0),
        A.cube(p.wall,front,p.h-p.wall,-p.w/2,0,p.wall),
        A.cube(p.wall,front,p.h-p.wall,right,0,p.wall),
        A.cube(p.w,p.wall,p.h-p.wall,-p.w/2,front,p.wall),
        A.cube(p.shoulderW,front,p.wall,right-p.shoulderW,0,p.shoulderZ)];
      const stem=A.cube(p.stemW,front-p.clr,p.coreH,p.stemX,0,p.wall+p.clr);
      const finger=()=>A.cube(right-p.clr-stemEnd,front+p.reach-p.clr,p.fingerH,
        stemEnd,-p.reach,p.shoulderZ-p.clr-p.fingerH);
      out.push(piece(1,label+' sectioned housing',shell,[x,0,0],[0,0,0]));
      out.push(piece(2,label+' pull core',good?[stem]:[stem,finger()],
        [x,0,good?d.lift:d.blocked],good?[[0,0,p.ex],[0,0,p.ex]]:[[0,-p.ex,0],[0,0,p.ex]],
        {stage:1,jump:!good}));
      if(good)out.push(piece(2,'GOOD lateral slide',[finger()],[x,-d.slide,0],[[0,-p.ex,0],[0,-p.reach,0]],{stage:0}));
    }
    return out;
  }
  const parts=[
    {n:1,name:'Sectioned moulded housings',tok:'--p3',qty:2,dims:'closed undercut · mm',status:'design'},
    {n:2,name:'Pull cores and lateral slide',tok:'--p7',qty:3,dims:'sectioned tool steel',status:'design'}];
  const readouts=(p,d)=>[
    ['GOOD / side action Y','GOOD: slide -Y '+d.slide.toFixed(1)+' mm; core +Z '+d.lift.toFixed(1)+' mm','ok'],
    ['BAD / integral core','BAD: +Z stops at '+d.blocked.toFixed(2)+' mm against undercut shoulder','ok'],
    ['Click vs overlap','no click — by design; clickAt null; overlapAt '+d.overlapAt.toFixed(2),'ok'],
    ['Tool choice','One piece needs a slide; assembled pin or another process changes the design','ok']];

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

  Atlas.run({title:'Undercut forces a side action',eyebrow:'design-library / latches / undercut-side-action',
    blurb:'GOOD left withdraws its side slide before the core rises. BAD right traps an integral tool finger beneath the same closed shoulder.',
    meta:[['Row','L7-04 / M04'],['View','Front section; mould opens +Z ↑'],['Force','unknown']],
    how:['The closed undercut captures steel beneath its shoulder. Both specimens start closed.',
      'Stroke withdraws the GOOD slide toward the open section, then lifts its pull core. BAD stops on the shoulder.',
      'An assembled pin or different process is an alternative to tooling this as one piece. The drawn part requires a side action.',
      'Print the section face down and inspect the overhang for layer separation. Tool pieces print separately.',
      'Housing --p3: Overture red PETG; tooling --p7: Overture white PETG. Explode of the trapped core uses the teaching cut.'],
    public:{title:'Undercut forces a side action',eyebrow:'Moraine Works / latches / undercut side action',
      blurb:'A closed shoulder traps straight-pull steel.',meta:[['Row','L7-04'],['Tooling','Side action required']],
      how:['GOOD is left; BAD is right. Both show the same closed undercut.',
        'Stroke withdraws the lateral slide before the GOOD core opens. The integral BAD finger hits its shoulder and stops.',
        'The front section exposes the trapped steel. Explode removes the trapped tool through this teaching cut.',
        'An assembled pin or another manufacturing process can change this tooling decision. Print section faces down; inspect the overhang.']},
    exhibit:true,params:P,controls:[{key:'s',label:'STROKE — withdraw slide / open mould',min:0,max:1,step:.01,affects:'all',
      note:'Both tools attempt opening; GOOD releases, BAD arrests at the closed shoulder.'}],
    derive,readouts,parts,pieces,works:{touch:[['GOOD pull core','GOOD sectioned housing'],['BAD pull core','BAD sectioned housing'],
      ['GOOD lateral slide','GOOD sectioned housing']],moves:['GOOD lateral slide','GOOD pull core'],stays:['GOOD sectioned housing','BAD sectioned housing','BAD pull core']},
    elevation,elevationBox:'0 0 700 375',view:{center:[0,1,23],span:90,theta:-Math.PI/2,phi:1.05}
  });
})();
