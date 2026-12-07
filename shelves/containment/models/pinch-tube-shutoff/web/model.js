// C6-05 — Bio-Chem Valve reference; bought flexible tube, small sample/tank line only.
// WET lumen → pinch zone → DRY outlet; opposed tube walls meet and remove the lumen.
// Jaw load -Z closes onto anvil; internal pressure tries to reopen the lumen.
// INDEX OD/wall/stop unspecified; chosen ⚠8 OD / 1.5 wall, final jaw gap 3 mm.
// No invented elastomer compressive strain: wall section area conserved; lumen collapse 100%.
// W06 Dry .6 nozzle: ⚠4 × .65 roads = 2.6 wall, .20 layers, 1.2 skins; tube holds water.
// D: drafted jaws, no undercut, side action N; tube extruded and bought.
// ⚠Choices: 12 axial coupon, 24 clear frame, 22 bridge, 20 jaw width, 2 nose radius,
// 3 approach, 2 screw radius / .5 ridge / 2 pitch, 4 head radius / 3 head thickness.
// Close approaches to .6, then changes round tube into a stadium with a closing bore.
// Stadium mid-wall perimeter and rubber area stay constant; no wall enters the jaw.
// Dimensions rebuild; two wall halves expose actual contact. Screw shank/stepped ridges are a thread proxy.
// ⚠.8 route / 3 lead / 26 explode; clr .20, round guide floor .05.
// Pressure not stated; U6 H+ 1 m trial, untested; tube set/cutting and reuse life unknown.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.6,line:.65,wall:2.6,skin:1.2,layer:.2,
    od:8,tubeWall:1.5,length:12,frame:24,bridge:22,jaw:20,nose:2,lift:3,
    screw:2,ridge:.5,pitch:2,head:4,headH:3,screwL:24,path:.8,lead:3,ex:26,segments:12};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function prism(q,p){return A.extrude(A.poly(q),p.length,0).rotateX(Math.PI/2).translate(0,p.length,0);}
  function half(R,l){const q=[];for(let i=0;i<=P.segments;i++){const a=i*Math.PI/(2*P.segments);q.push([l+R*Math.cos(a),R*Math.sin(a)]);}for(let i=0;i<=P.segments;i++){const a=Math.PI/2+i*Math.PI/(2*P.segments);q.push([-l+R*Math.cos(a),R*Math.sin(a)]);}return q;}
  function derive(p){const t=win(p.s,.6,1),ri=p.od/2-p.tubeWall,r=ri*(1-t),R=r+p.tubeWall,l=Math.PI*(ri-r)/2,zc=p.wall+R,
    outer=half(R,l),inner=r>0?half(r,l):[[l,0],[-l,0]],q=[...outer,...inner.reverse()],lift=p.lift*(1-win(p.s,0,.6)),jawZ=p.wall+2*R+lift,c=Math.max(.05,p.clr);
    const path=[[0,-p.lead,zc],[0,0,zc],[0,p.length+p.lead,zc]];
    return {t,ri,r,R,l,zc,q,jawZ,c,path:p.s===1?path.slice(0,2):path,roads:p.wall/p.line,gap:2*R,
      collapse:100*(1-r/ri),area:Math.PI*(R*R-r*r)+4*l*p.tubeWall,leak:p.s===1?'cut at opposed tube walls · 1 barrier':'open · residual lumen '+(2*r).toFixed(2)+' mm'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i];return A.cyl(p.path/2,p.path/2,b[1]-a[1]).rotateX(-Math.PI/2).translate(...a);});}
  function pieces(p,d){const f=p.frame/2,bore=p.screw+p.ridge+d.c,y=p.length/2,body=[A.cube(p.frame+2*p.wall,p.length,p.wall,-f-p.wall,0,0),
      ...[-1,1].map(k=>A.cube(p.wall,p.length,p.bridge-p.wall,k<0?-f-p.wall:f,0,p.wall)),
      A.cube(f+p.wall-bore,p.length,p.wall,-f-p.wall,0,p.bridge),A.cube(f+p.wall-bore,p.length,p.wall,bore,0,p.bridge),
      A.cube(2*bore,y-bore,p.wall,-bore,0,p.bridge),A.cube(2*bore,y-bore,p.wall,-bore,y+bore,p.bridge)];
    const jaw=[[-p.jaw/2,p.nose],[-p.jaw/2,p.wall],[p.jaw/2,p.wall],[p.jaw/2,p.nose]];
    for(let i=0;i<=p.segments;i++){const a=i*Math.PI/(2*p.segments);jaw.push([p.jaw/2-p.nose+p.nose*Math.cos(a),p.nose-p.nose*Math.sin(a)]);}
    for(let i=0;i<=p.segments;i++){const a=Math.PI/2+i*Math.PI/(2*p.segments);jaw.push([-p.jaw/2+p.nose+p.nose*Math.cos(a),p.nose-p.nose*Math.sin(a)]);}
    const screw=[A.cyl(p.screw,p.screw,p.screwL,0,y,0),A.cyl(p.head,p.head,p.headH,0,y,p.screwL)];
    for(let z=p.pitch;z<p.screwL;z+=p.pitch)screw.push(A.cyl(p.screw+p.ridge,p.screw+p.ridge,p.ridge,0,y,z));
    return [{part:1,tag:'body / open jaw frame and anvil',at:[0,0,0],explode:[0,0,0],geos:body},
      {part:2,tag:'jaw / rounded screw shoe',at:[0,0,d.jawZ],stage:1,explode:[0,-p.ex,0],geos:[prism(jaw,p)]},
      {part:3,tag:'seal upper / tube wall',at:[0,0,0],stage:2,explode:[0,-p.ex,0],geos:[prism(d.q.map(([x,z])=>[x,d.zc+z]),p)]},
      {part:3,tag:'seal lower / tube wall',at:[0,0,0],stage:2,explode:[0,-p.ex,0],geos:[prism(d.q.map(([x,z])=>[x,d.zc-z]),p)]},
      {part:4,tag:'leak path / tube lumen',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
      {part:5,tag:'screw / bought jaw adjuster',at:[0,0,d.jawZ+p.wall],stage:0,explode:[0,0,p.ex],geos:screw}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${160+7*x},${295-7*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`,rect=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    let out=rect(-p.frame/2-p.wall,0,p.frame+2*p.wall,p.wall,'--p3');for(const k of [-1,1])out+=rect(k<0?-p.frame/2-p.wall:p.frame/2,p.wall,p.wall,p.bridge,'--p3');
    out+=rect(-p.frame/2,p.bridge,p.frame,p.wall,'--p3')+rect(-p.jaw/2,d.jawZ,p.jaw,p.wall,'--p4')+rect(-p.screw,d.jawZ+p.wall,2*p.screw,p.screwL,'--p1');
    for(const k of [-1,1])out+=poly(d.q.map(([x,z])=>[x,d.zc+k*z]),'--p5');
    svg.innerHTML=out+`<circle cx="160" cy="${295-7*d.zc}" r="${7*p.path/2}" fill="var(--p6)"/><text x="8" y="16">Screw ↓ closes lumen · internal pressure ↑ reopens</text><text x="8" y="323">WET → DRY along tube axis · gap ${d.gap.toFixed(2)} mm</text>`;}
  Atlas.run({title:'Pinch-tube shutoff',eyebrow:'design-library / containment / pinch-tube-shutoff',blurb:'A screw shoe flattens a bought tube until its opposing walls meet; the jaw gap remains twice the wall thickness.',meta:[['Row','C6-05'],['Reference','Bio-Chem Valve'],['Boundary','Bought tube']],
    how:['Close first brings the shoe to the tube, then flattens the round lumen into a slit and finally closes it. The shoe never passes through rubber.',
      'The stadium section conserves rubber area and mid-wall perimeter while the bore shrinks. At closure the jaw gap is two wall thicknesses, never zero.',
      'The screw has a shank, head and stepped thread proxy. The two tube wall halves are sections of one bought tube, not separate seals.',
      'Print frame base down and shoe top down. Round contact edges; inspect bought tube for set and cuts before reuse. Pressure and cycle life are unknown.',
      'Body --p3 Overture red PETG; jaw --p4 Overture white PETG; tube --p5 Overture green PETG proxy; path --p6 Anycubic clear PETG annotation; screw --p1 Overture black PETG proxy.'],
    public:{title:'The tube itself becomes the valve',eyebrow:'Moraine Works / containment / pinch tube shutoff',blurb:'A visible lumen disappears between two deformed tube walls.',meta:[['Reference','Bio-Chem Valve'],['Test','Untested coupon']],
      how:['The screw shoe approaches the tube, then flattens it until the inner walls meet.',
        'The section conserves rubber area as it widens. The final gap stays twice the tube wall thickness.',
        'Inside pressure tries to reopen the tube. Dimensions are trial choices; pressure capacity and reuse life are unknown.',
        'Print the frame base down and shoe top down. Inspect rounded contact edges and bought tube condition. Colours identify frame, jaw, tube, route and adjuster.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach, flatten actual tube section, then remove lumen.'},
      {key:'od',label:'Tube outside diameter',min:7,max:9,step:.5,affects:'all',note:'Recomputes lumen, conserved rubber area and jaw approach.'},
      {key:'tubeWall',label:'Tube wall thickness',min:1.2,max:1.8,step:.1,affects:'all',note:'Sets nonzero final jaw gap.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.collapse.toFixed(1)+' % lumen collapse · ⚠chosen geometry','ok'],['Gland fill','N/A · bought tube walls meet','ok'],
      ['Jaw gap',d.gap.toFixed(2)+' mm; stop '+(2*p.tubeWall).toFixed(2)+' mm',d.gap<2*p.tubeWall-.01?'warn':'ok'],['Rubber area',d.area.toFixed(2)+' mm² · ⚠conserved trial','ok'],
      ['Leak path',d.leak,'ok'],['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.6 · Dry',d.roads<3?'warn':'ok'],['Pressure','Not stated; U6 1 m H+ coupon proposed, untested','warn']],
    works:{touch:[{a:'jaw /',b:'seal upper /',s:1},{a:'seal lower /',b:'body /',s:1},{a:'seal upper /',b:'seal lower /',s:1},{a:'screw /',b:'jaw /',s:1},{a:'screw /',b:'body /',s:1}],moves:['jaw /','screw /','seal upper /'],stays:['body /']},
    parts:[{n:1,name:'Dry frame and lower anvil',tok:'--p3'},{n:2,name:'Screw-driven jaw',tok:'--p4'},{n:3,name:'Bought tube seal',tok:'--p5'},
      {n:4,name:'Lumen route',tok:'--p6'},{n:5,name:'Bought screw adjuster',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,4,17],span:53,theta:-Math.PI/2,phi:1.1},elevation,elevationBox:'0 0 325 340'});
})();
