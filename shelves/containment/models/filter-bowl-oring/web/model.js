// C7-03 — filter-bowl closure; Banjo T-strainer / Pentair Pentek references, generic coupon.
// WET bowl → joint above ring → outside bowl neck → DRY thread skirt; radial ring cuts it.
// Internal pressure separates bowl -Z from head; threads retain, pressure urges ring down gland.
// INDEX ⚠20% is FACE trial only; Batch 2 asks radial: chosen ⚠20% radial, not transferred spec.
// ⚠3 ring, 4.2 axial groove, 2.4 radial depth, fill ⚠70.1%, circumferential stretch ⚠0%.
// W04 .4 nozzle, ⚠4 × .45 roads = 1.8 minimum groove wall; .20 layers, 1.2 skins.
// T: drafted body, unscrewing core, side action N; screen/ring bought, boom duty N.
// ⚠Choices: bore radius13, groove floor14.8, head bore17.2, lip17; ring centre z31.
// ⚠Bowl38 high, skin1.2, head z17–42, chamfer z24–28; chosen INDEX ¾ inch port=19.05.
// ⚠Threads 3 stepped pitch rings, .8 rise / 1 width at z18,21,24; mating envelope only.
// ⚠Screen shown as coarse 2 mm bars at 4 pitch on support z4–6; actual mesh unspecified.
// Close screws bowl +Z: approach 0–.6 then enters lead-in; ring ellipse solves bore contact.
// Area-conserving radial squash / axial bulge; dimension controls rebuild, sections keep +Y.
// ⚠22 travel, 3 lead, .8 path, 48 explode; ring stays on bowl and deforms without overlap.
// Conditional ~40–60 PSI only if section-line installation; H+ coupon untested, no rating.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    bore:13,section:3,width:4.2,depth:2.4,height:38,ringZ:31,headBottom:17,headTop:42,
    leadZ:24,leadH:4,leadR:1.3,headWall:2.6,port:19.05,lift:22,approach:7.4,
    pitch:3,crest:.8,tooth:1,threadZ:18,threads:3,screenZ:6,screenBar:2,screenPitch:4,
    path:.8,lead:3,ex:48,segments:32,profile:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function rev(q,p){const cap=A.extrude(A.poly(q),0,0).rotateX(Math.PI/2);
    return [A.lathe([...q,q[0]],p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function band(ro,ri,h,z,p){return rev([[ri,z],[ro,z],[ro,z+h],[ri,z+h]],p);}
  function derive(p){const c=Math.max(.05,p.clr),floor=p.bore+p.wall,headR=floor+p.depth,lip=headR-c,
    mouth=headR+p.leadR,outer=mouth+p.headWall,t=win(p.s,.6,1),
    offset=-p.approach*(1-t)-(p.lift-p.approach)*(1-win(p.s,0,.6)),zc=p.ringZ+offset;
    const boreAt=z=>z<p.headBottom?Infinity:z<=p.leadZ?mouth:z<p.leadZ+p.leadH?mouth-p.leadR*(z-p.leadZ)/p.leadH:headR;
    const ellipse=h=>Array.from({length:p.profile},(_,i)=>{const a=i*2*Math.PI/p.profile;return [floor+h/2+h/2*Math.cos(a),zc+p.section*p.section/(2*h)*Math.sin(a)];});
    let lo=p.depth,hi=p.section;for(let i=0;i<40;i++){const h=(lo+hi)/2;if(ellipse(h).every(([r,z])=>r<=boreAt(z)))lo=h;else hi=h;}
    const radial=lo,axial=p.section*p.section/radial,seal=ellipse(radial),g0=p.ringZ-p.width/2,g1=p.ringZ+p.width/2;
    const bowl=[[0,0],[lip,0],[lip,g0],[floor,g0],[floor,g1],[lip,g1],[lip,p.height],[p.bore,p.height],[p.bore,p.skin],[0,p.skin]],
      head=[[mouth,p.headBottom],[outer,p.headBottom],[outer,p.headTop],[p.port/2,p.headTop],
        [p.port/2,p.headTop-p.headWall],[headR,p.headTop-p.headWall],[headR,p.leadZ+p.leadH],[mouth,p.leadZ]];
    const path=[[p.bore-p.lead,p.height+offset+p.lead],[headR,p.height+offset+p.lead],[headR,p.s===1?zc:zc-p.width],
      [outer+p.lead,zc-p.width],[outer+p.lead,p.headBottom-p.lead]];
    const flow=[[p.lead,p.headTop+p.lead],[p.lead,p.screenZ-p.lead+offset],[-p.lead,p.screenZ-p.lead+offset],[-p.lead,p.headTop+p.lead]];
    return {c,floor,headR,lip,mouth,outer,t,offset,zc,radial,axial,seal,g0,g1,bowl,head,flow,path:p.s===1?path.slice(0,3):path,
      squeeze:100*(1-radial/p.section),fill:100*Math.PI*p.section*p.section/(4*p.depth*p.width),roads:p.wall/p.line,
      leak:p.s===1?'cut at radial ring · 1 barrier':'open · bowl entering bore',margin:p.width-axial};}
  function tubes(p,points){return points.slice(1).map((b,i)=>{const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?2*p.path:0,L=Math.hypot(dx,dy,dz);
    return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.lead-dy,a[1]);});}
  function pieces(p,d){const bars=[];for(let y=0;y+p.screenBar<p.bore;y+=p.screenPitch){const half=Math.sqrt(p.bore*p.bore-(y+p.screenBar)**2);
    bars.push(A.cube(2*half,p.screenBar,p.screenBar,-half,y,0));}
    return [
      {part:1,tag:'body / head bore and lead-in',at:[0,0,0],explode:[0,0,0],geos:rev(d.head,p)},
      {part:2,tag:'bowl / threaded hollow closer',at:[0,0,d.offset],stage:0,jump:true,explode:[0,0,-p.ex],geos:[...rev(d.bowl,p),
        ...band(p.bore,p.bore-p.screenBar,p.screenBar,p.screenZ-p.screenBar,p),
        ...Array.from({length:p.threads},(_,i)=>band(d.lip+p.crest,d.lip,p.tooth,p.threadZ+i*p.pitch,p)).flat()]},
      {part:3,tag:'seal / radial O-ring',at:[0,0,0],stage:0,explode:[0,0,-p.ex],jump:true,geos:rev(d.seal,p)},
      {part:4,tag:'leak path / joint bypass',annot:true,at:[0,0,0],explode:[0,0,0],geos:tubes(p,d.path)},
      {part:4,tag:'intended flow / through screen stays open',annot:true,at:[0,0,0],explode:[0,0,0],geos:tubes(p,d.flow)},
      {part:5,tag:'screen / bought mesh display bars',at:[0,0,p.screenZ+d.offset],stage:0,jump:true,explode:[0,0,-p.ex],geos:bars}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${180+6*x},${325-6*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const side=q=>q.map(([r,z])=>[k*r,z]);out+=poly(side(d.head),'--p3')+poly(side(d.bowl.map(([r,z])=>[r,z+d.offset])),'--p4')+poly(side(d.seal),'--p5');
      for(let i=0;i<p.threads;i++){const z=p.threadZ+i*p.pitch+d.offset;out+=poly(side([[d.lip,z],[d.lip+p.crest,z],[d.lip+p.crest,z+p.tooth],[d.lip,z+p.tooth]]),'--p4');}}
    out+=poly([[-p.bore,p.screenZ+d.offset],[p.bore,p.screenZ+d.offset],[p.bore,p.screenZ+p.screenBar+d.offset],[-p.bore,p.screenZ+p.screenBar+d.offset]],'--p7');
    for(const [q,dash] of [[d.path,''],[d.flow,'5 4']])out+=`<polyline points="${q.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3" stroke-dasharray="${dash}"/>`;
    svg.innerHTML=out+'<text x="8" y="16">Pressure separates bowl ↓ · Close screws bowl ↑</text><text x="8" y="475">Solid: joint leak · dashed: intended through-screen flow</text>';}
  Atlas.run({title:'Filter bowl: radial O-ring entry',eyebrow:'design-library / containment / filter-bowl-oring',
    blurb:'The bowl rises into a chamfered head, changing a round ring into a radially squeezed, axially wider seal.',
    meta:[['Row','C7-03'],['Reference','Banjo / Pentair Pentek'],['Port','⚠¾ inch chosen']],
    how:['Close screws the hollow bowl up into the head. The section exposes stepped thread rings, the entry chamfer, groove and bought O-ring.',
      'The ring stays with the bowl. Its elliptical section conserves area and solves clearance against the head lead-in, then touches the bore and groove floor.',
      'The INDEX 20% value is a face-coupon trial; this radial 20% is a separate chosen trial. Actual gland profile, ring dash and service pressure remain unverified.',
      'The joint leak stops at the ring. The separate central route through the bought screen stays open; coarse bars indicate a screen, not a mesh specification. Thread rings show pitch, not resolved helical flanks.',
      'Print bowl base down and head broad face down; inspect groove corners, entry chamfer and layer seams. Body --p3 Overture red PETG; bowl --p4 Overture white PETG; seal --p5 Overture green PETG proxy; paths --p6 Anycubic clear PETG annotation; screen --p7 Anycubic grey PETG proxy.'],
    public:{title:'A bowl ring entering its bore',eyebrow:'Moraine Works / containment / filter bowl O-ring',
      blurb:'The section reveals radial squeeze as the bowl closes into its head.',meta:[['Reference','Banjo / Pentair Pentek'],['Trial','Untested radial coupon']],
      how:['Close lifts the bowl through its threaded approach and into the head lead-in.',
        'The ring narrows radially and widens axially while remaining in contact with the groove floor; the joint route stops at the bore contact.',
        'Through-screen flow remains intentionally open. Screen bars and stepped thread rings are display approximations; actual mesh and thread flanks are unspecified.',
        'The radial squeeze is a chosen trial; the reference row supplies only a face-coupon trial. Print bowl base down, inspect the lead-in and use bought service hardware. Colours distinguish head, bowl, seal, water routes and screen.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Bowl rises; ring deforms as it enters the chamfer and bore.'},
      {key:'width',label:'Axial groove width',min:4,max:4.8,step:.1,affects:'all',note:'Room for the radial ring to bulge axially.'},
      {key:'depth',label:'Radial groove depth',min:2.3,max:2.5,step:.1,affects:'all',note:'Changes head bore and closed radial squeeze.'},
      {key:'section',label:'Free ring section',min:2.8,max:3.1,step:.1,affects:'all',note:'Changes conserved section area; excessive fill warns.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % radial · ⚠chosen; INDEX face trial only',Math.abs(100*(1-p.depth/p.section)-20)>.01?'warn':'ok'],
      ['Gland fill',d.fill.toFixed(1)+' % · ⚠trial',d.fill>85||d.margin<0?'warn':'ok'],['Stretch','⚠0 % circumferential choice','ok'],
      ['Leak path',d.leak,'ok'],['Intended flow','Through screen remains open','ok'],
      ['Wall',p.wall+' mm = '+d.roads+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','Conditional ~40–60 PSI duty; H+ coupon untested','warn']],
    works:{touch:[{a:'seal /',b:'body /',s:1},{a:'seal /',b:'bowl /',s:1},{a:'screen /',b:'bowl /',s:1}],
      moves:['bowl /','seal /','screen /'],stays:['body /']},
    parts:[{n:1,name:'Head and entry bore',tok:'--p3'},{n:2,name:'Threaded filter bowl',tok:'--p4'},{n:3,name:'Bought O-ring',tok:'--p5'},
      {n:4,name:'Leak and intended flow annotations',tok:'--p6'},{n:5,name:'Bought screen',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,19],span:76,theta:-Math.PI/2,phi:1.05},elevation,elevationBox:'0 0 365 495'});
})();
