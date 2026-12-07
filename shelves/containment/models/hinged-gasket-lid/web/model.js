// C1-05 — Pelican-case reference; longitudinal section through hinge and latch lands.
// WET hinge corner → captured gasket → DRY bay; tongue contact cuts that route.
// External pressure -Z closes lid onto gasket/floor; latch force is not pressure rating.
// INDEX sF ⚠20%; chosen ⚠3 mm sheet, 6 mm groove, 2.4 mm depth, 62.5% fill.
// W04 .4 nozzle: ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 floor/roof.
// D: drafted axial body, no undercut, side action N; hinge hardware assembled separately.
// ⚠Choices: 40 land spacing, 12 section width, 10 floor elevation, 8 hinge offset,
// 2 tongue/lid, 1.5 pin radius, 42° opening; section omits transverse gasket returns.
// Uneven squeeze DURING landing: the hinge end contacts first because its arc is shorter;
// aligned final stops restore INDEX uniform ⚠20% squeeze. Sheet bulges at free cut edges.
// Close rigidly rotates lid, then deforms gasket to the actual tilted tongue plane.
// Dimension controls rebuild. ⚠.8 route, 3 lead, 24 explode; clr .20, round floor .05.
// H− proposed external 1 m column, untested; gasket and latch hardware bought.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    span:40,band:3,width:6,depth:2.4,section:3,breadth:12,floor:10,offset:8,
    tongue:2,lid:2,pin:1.5,angle:42,path:.8,lead:3,ex:24};
  function prism(q,w,y=0){return A.extrude(A.poly(q),w,0).rotateX(Math.PI/2).translate(0,y+w,0);}
  function derive(p){const a=p.angle*Math.PI/180*(1-p.s),hx=-p.span/2-p.offset,hz=p.floor+p.depth+p.tongue+p.lid/2,c=Math.max(.05,p.clr);
    const plane=x=>hz+(x-hx)*Math.tan(a)+(p.floor+p.depth-hz)/Math.cos(a);
    const seals=[-1,1].map(k=>{const x=k*p.span/2-p.band/2,x1=x+p.band,
      h0=Math.min(p.section,plane(x)-p.floor),h1=Math.min(p.section,plane(x1)-p.floor),h=(h0+h1)/2;
      return {x,x1,h0,h1,w:p.breadth*p.section/h,q:[[x,p.floor],[x1,p.floor],[x1,p.floor+h1],[x,p.floor+h0]],sq:100*(1-h/p.section)};});
    const closed=p.floor+p.depth,turn=([x,z])=>[hx+(x-hx)*Math.cos(a)-(z-hz)*Math.sin(a),hz+(x-hx)*Math.sin(a)+(z-hz)*Math.cos(a)];
    const plate=[[hx+p.pin+c,closed+p.tongue],[p.span/2+p.width/2+p.wall,closed+p.tongue],[p.span/2+p.width/2+p.wall,closed+p.tongue+p.lid],[hx+p.pin+c,closed+p.tongue+p.lid]].map(turn);
    const tongues=[-1,1].map(k=>{const x=k*p.span/2-p.band/2-p.clr,w=p.band+2*p.clr;return [[x,closed],[x+w,closed],[x+w,closed+p.tongue],[x,closed+p.tongue]].map(turn);});
    const path=[[hx,p.floor+p.section+p.lead],[-p.span/2-p.width/2-p.wall-p.lead,p.floor+p.section],[-p.span/2-p.band/2,p.floor+p.depth/2],[0,p.floor+p.depth/2],[0,p.skin+p.lead]];
    return {a,hx,hz,c,seals,plate,tongues,path:p.s===1?path.slice(0,3):path,fill:100*p.band*p.section/(p.width*p.depth),target:100*(1-p.depth/p.section),roads:p.wall/p.line,
      leak:p.s===1?'cut at hinge gasket · 1 barrier':'open · hinge end lands first'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return A.cyl(p.path/2,p.path/2,L).rotateY(Math.atan2(dx,dz)).translate(a[0],-p.lead,a[1]);});}
  function pieces(p,d){const outer=p.span/2+p.width/2+p.wall,R=p.pin+d.c+p.wall;
    const body=[A.cube(2*outer,p.breadth,p.skin,-outer,0,0)];
    for(const k of [-1,1]){const x=k*p.span/2-p.width/2;body.push(A.cube(p.width+2*p.wall,p.breadth,p.floor-p.skin,x-p.wall,0,p.skin),
      A.cube(p.wall,p.breadth,p.depth,x-p.wall,0,p.floor),A.cube(p.wall,p.breadth,p.depth,x+p.width,0,p.floor));}
    body.push(A.cube(outer-d.hx+R,p.wall,p.skin,d.hx-R,p.breadth,0),
      A.cube(2*R,p.wall,d.hz-R-p.skin,d.hx-R,p.breadth,p.skin),
      A.tube(R,p.pin+d.c,p.wall).rotateX(-Math.PI/2).translate(d.hx,p.breadth,d.hz));
    const lid=[prism(d.plate,p.breadth),...d.tongues.map(q=>prism(q,p.breadth)),A.tube(R,p.pin+d.c,p.breadth).rotateX(-Math.PI/2).translate(d.hx,0,d.hz)];
    return [{part:1,tag:'body / bay and captured gland floors',at:[0,0,0],explode:[0,0,0],geos:body},
      {part:2,tag:'lid / hinged tongue',stage:1,at:[0,0,0],explode:[0,0,p.ex],geos:lid},
      {part:3,tag:'gasket / two cut lands',stage:2,at:[0,0,0],explode:[0,0,p.ex/2],geos:d.seals.map(q=>prism(q.q,q.w,p.breadth-q.w))},
      {part:4,tag:'leak path / WET hinge to DRY bay',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
      {part:5,tag:'pin / bought hinge retainer',at:[d.hx,0,d.hz],explode:[0,-p.ex,0],geos:[A.cyl(p.pin,p.pin,p.breadth+p.wall).rotateX(-Math.PI/2)]}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${195+5*x},${265-5*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const x=k*p.span/2-p.width/2;out+=poly([[x-p.wall,0],[x+p.width+p.wall,0],[x+p.width+p.wall,p.floor],[x-p.wall,p.floor]],'--p3');
      for(const xx of [x-p.wall,x+p.width])out+=poly([[xx,p.floor],[xx+p.wall,p.floor],[xx+p.wall,p.floor+p.depth],[xx,p.floor+p.depth]],'--p3');}
    out+=poly(d.plate,'--p4')+d.tongues.map(q=>poly(q,'--p4')).join('')+d.seals.map(q=>poly(q.q,'--p5')).join('');
    svg.innerHTML=out+`<circle cx="${195+5*d.hx}" cy="${265-5*d.hz}" r="${5*p.pin}" fill="var(--p1)"/><polyline points="${d.path.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/><text x="8" y="18">External pressure ↓ · hinge end squeezes first</text><text x="8" y="291">WET hinge corner → gasket → DRY bay</text>`;}
  Atlas.run({title:'Hinged gasket landing',eyebrow:'design-library / containment / hinged-gasket-lid',
    blurb:'A real hinge arc lands the near gasket first; the final stops align both sealing lands.',meta:[['Row','C1-05'],['Reference','Pelican case'],['Section','Longitudinal coupon']],
    how:['Close rotates the lid about its bought pin. The tongue compresses the hinge gasket before the far gasket, because the far edge travels a larger arc.',
      'At the final pose both lands have ⚠20% squeeze. This section cuts away the transverse gasket returns; rubber bulges at the exposed cut edges.',
      'External pressure seats the lid. Latch hardware must hold the stop position; the hinge does not supply uniform clamp force by itself.',
      'Print the body floor down and lid face down; inspect groove corners, hinge alignment and layer seams. Fit bought gasket and hinge hardware.',
      'Body --p3 Overture red PETG; lid --p4 Overture white PETG; gasket --p5 Overture green PETG proxy; path --p6 Anycubic clear PETG annotation; pin --p1 Overture black PETG proxy.'],
    public:{title:'A hinge lands a gasket',eyebrow:'Moraine Works / containment / hinged gasket lid',blurb:'The section exposes uneven landing and the final aligned squeeze.',meta:[['Reference','Pelican case'],['Test','Untested coupon']],
      how:['The lid rotates about its hinge; the near gasket compresses first because its arc is shorter.',
        'Aligned final stops restore equal squeeze. The section omits the transverse returns of the continuous gasket.',
        'External pressure seats the lid; separate latch hardware maintains closure. Trial dimensions are unverified.',
        'Print the floor and lid face on the bed. Inspect sealing faces and hinge alignment. Colours identify body, lid, gasket, water route and pin.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Hinge arc lands near seal first, then both compress.'},
      {key:'width',label:'Groove width',min:5,max:7,step:.1,affects:'all',note:'Space around the captured sheet gasket.'},
      {key:'depth',label:'Groove depth',min:2.2,max:2.6,step:.1,affects:'all',note:'Moves final stops and changes squeeze.'},
      {key:'offset',label:'Hinge offset',min:7,max:10,step:.5,affects:'all',note:'Changes difference between near and far landing arcs.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.seals.map(q=>q.sq.toFixed(1)).join(' / ')+' % near / far · ⚠trial',Math.abs(d.target-20)>.01?'warn':'ok'],
      ['Gland fill',d.fill.toFixed(1)+' % · ⚠trial free-width envelope',d.fill>85?'warn':'ok'],['Leak path',d.leak,'ok'],
      ['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],['Pressure','H− external 1 m water column proposed, untested','warn']],
    works:{touch:[{a:'gasket /',b:'body /',s:1},{a:'gasket /',b:'lid /',s:1},{a:'pin /',b:'lid /',s:1},{a:'pin /',b:'body /',s:1}],moves:['lid /'],stays:['body /','pin /']},
    parts:[{n:1,name:'Body and gland floors',tok:'--p3'},{n:2,name:'Hinged lid and tongue',tok:'--p4'},{n:3,name:'Bought gasket',tok:'--p5'},
      {n:4,name:'Leak path',tok:'--p6'},{n:5,name:'Bought hinge pin',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,20],span:72,theta:-Math.PI/2,phi:1.15},elevation,elevationBox:'0 0 370 305'});
})();
