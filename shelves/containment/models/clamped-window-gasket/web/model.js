// C4-06 — clamped window gasket, ROSE enclosure reference; circular coupon chosen.
// WET window edge → gasket land → DRY bay; compressed sheet cuts the edge path.
// External pressure -Z seats glazing; load is frame → window → gasket → body.
// INDEX ⚠sheet compression unspecified; chosen ⚠3 sheet, 20% squeeze, 75% fill.
// W04 .4 nozzle: ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins.
// D: drafted axial frame/body, no undercut, side action N; bought window/gasket/screws.
// ⚠Choices: 24 bore, 5 groove width, 2.4 depth, 3 radial gasket width, 6 body height,
// 2.5 glazing, 2 frame, 7 lift; limiter sleeve represents the screw spacing stack.
// All parts sectioned on +Y; pane translucent. Sheet thins and bulges radially at fixed area.
// Close translates window/frame to .6 then deforms sheet; dimensions rebuild meshes.
// ⚠.8 route / 3 lead / 26 explode; clr .20 per face, round fits floored at .05.
// H− proposed external 1 m column, untested. Screw pitch/torque and pane strength unknown.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    bore:12,width:5,depth:2.4,section:3,band:3,height:6,window:2.5,frame:2,lift:7,path:.8,lead:3,ex:26,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p){const q=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;q.push([ro*Math.cos(a),ro*Math.sin(a)]);}for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function derive(p){const t=win(p.s,.6,1),h=p.section+(p.depth-p.section)*t,b=p.band*p.section/h,gi=p.bore+p.wall,go=gi+p.width,
    outer=go+p.wall,foot=outer+2*p.wall,c=Math.max(.05,p.clr),floor=p.height-p.depth,rc=(gi+go)/2,lift=p.lift*(1-win(p.s,0,.6)),top=floor+h+lift;
    const path=[[foot+p.lead,top+p.window+p.lead],[go-c,top+p.window],[go-c,floor+h/2],[rc+b/2,floor+h/2],[p.bore-p.lead,floor+h/2],[p.bore-p.lead,0]];
    return {h,b,gi,go,outer,foot,c,floor,rc,top,lift,path:p.s===1?path.slice(0,4):path,roads:p.wall/p.line,
      squeeze:100*(1-h/p.section),target:100*(1-p.depth/p.section),fill:100*p.band*p.section/(p.width*p.depth),leak:p.s===1?'cut at sheet gasket · 1 barrier':'open'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return A.cyl(p.path/2,p.path/2,L).rotateY(Math.atan2(dx,dz)).translate(a[0],-p.lead,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / open bay and gasket groove',at:[0,0,0],explode:[0,0,0],geos:[ring(d.foot,p.bore,p.wall,0,p),ring(d.outer,p.bore,d.floor-p.wall,p.wall,p),ring(d.gi,p.bore,p.depth,d.floor,p),ring(d.outer,d.go,p.depth,d.floor,p)]},
    {part:2,tag:'window / bought glazing',at:[0,0,d.top],stage:1,explode:[0,0,p.ex],geos:[ring(d.go-d.c,0,p.window,0,p)]},
    {part:3,tag:'gasket / deformed sheet ring',at:[0,0,0],stage:2,explode:[0,0,p.ex/2],geos:[ring(d.rc+d.b/2,d.rc-d.b/2,d.h,d.floor,p)]},
    {part:4,tag:'leak path / window edge to bay',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
    {part:5,tag:'frame / clamp ring',at:[0,0,d.top+p.window],stage:0,explode:[0,0,2*p.ex],geos:[ring(d.foot,p.bore-p.wall,p.frame,0,p)]},
    {part:5,tag:'limiter / screw stack sleeve',at:[0,0,p.wall],stage:3,explode:[0,0,p.ex],geos:[ring(d.foot,d.outer+d.c,p.height+p.window-p.wall,0,p)]}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${175+5*x}" y="${210-5*(z+h)}" width="${5*w}" height="${5*h}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const r=(ri,ro,z,h,t)=>rect(k<0?-ro:ri,z,ro-ri,h,t);out+=r(p.bore,d.foot,0,p.wall,'--p3')+r(p.bore,d.outer,p.wall,d.floor-p.wall,'--p3')+
      r(p.bore,d.gi,d.floor,p.depth,'--p3')+r(d.go,d.outer,d.floor,p.depth,'--p3')+r(d.rc-d.b/2,d.rc+d.b/2,d.floor,d.h,'--p5')+
      r(d.outer+d.c,d.foot,p.wall,p.height+p.window-p.wall,'--p1')+r(p.bore-p.wall,d.foot,d.top+p.window,p.frame,'--p1');}
    out+=rect(-d.go+d.c,d.top,2*(d.go-d.c),p.window,'--p4');
    svg.innerHTML=out+`<polyline points="${d.path.map(([x,z])=>`${175+5*x},${210-5*z}`).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/><text x="8" y="18">External pressure ↓ seats window on gasket</text><text x="8" y="241">WET edge → gasket → DRY bay · frame sets squeeze</text>`;}
  Atlas.run({title:'Clamped window gasket',eyebrow:'design-library / containment / clamped-window-gasket',blurb:'A frame ring presses a translucent window onto a visibly thinning sheet gasket; the surrounding stop limits travel.',meta:[['Row','C4-06'],['Reference','ROSE enclosure'],['Shape','Circular trial section']],
    how:['Close brings frame and glazing down, then squeezes the sheet between window and body. The gasket becomes thinner and wider without entering either solid.',
      'The frame loads the window edge, leaving the viewing aperture open. A surrounding limiter represents the screw stack height; screw threads are outside this sealing lesson.',
      'The INDEX leaves compression open. ⚠20% and the circular coupon dimensions are chosen; calculate glass strength and clamp spacing for an actual window.',
      'Print body base down and frame face down. Inspect flatness between fasteners and sealing-land seams. Use bought glazing, gasket and screws.',
      'Body --p3 Overture red PETG; window --p4 Anycubic clear PETG proxy; gasket --p5 Overture green PETG proxy; path --p6 Anycubic pink PETG annotation; frame/limiter --p1 Overture black PETG.'],
    public:{title:'A window seals at its edge',eyebrow:'Moraine Works / containment / clamped window gasket',blurb:'The section exposes the glazing, compressed sheet and clamp load path.',meta:[['Reference','ROSE enclosure'],['Test','Untested coupon']],
      how:['A frame presses the window onto the gasket; the opening through the frame remains visible.',
        'Close approaches first, then thins and widens the gasket. Its contact cuts the edge leak path.',
        'Compression and coupon dimensions are trial choices. External pressure seats the glazing; pane strength and screw spacing are unverified.',
        'Print the body base down and frame face down. Inspect flatness. Colours distinguish body, glazing, gasket, route and clamp.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Lower glazing and frame, then compress sheet to limiter.'},
      {key:'width',label:'Groove width',min:4.5,max:6,step:.1,affects:'all',note:'Space for radial sheet bulge.'},
      {key:'depth',label:'Groove depth',min:2.2,max:2.6,step:.1,affects:'all',note:'Defines final compressed sheet height and limiter.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % · ⚠chosen sheet trial',d.target<15||d.target>25?'warn':'ok'],['Gland fill',d.fill.toFixed(1)+' % · ⚠trial',d.fill>85||d.b>p.width?'warn':'ok'],
      ['Leak path',d.leak,'ok'],['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],['Pressure','H− external 1 m water column proposed, untested','warn']],
    works:{touch:[{a:'frame /',b:'window /',s:1},{a:'window /',b:'gasket /',s:1},{a:'gasket /',b:'body /',s:1},{a:'limiter /',b:'body /',s:1},{a:'frame /',b:'limiter /',s:1}],moves:['window /','frame /'],stays:['body /','limiter /']},
    parts:[{n:1,name:'Body and open bay',tok:'--p3'},{n:2,name:'Bought transparent window',tok:'--p4',opacity:.45},{n:3,name:'Bought sheet gasket',tok:'--p5'},
      {n:4,name:'Leak path annotation',tok:'--p6'},{n:5,name:'Clamp frame and limiter',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,5,8],span:58,theta:-Math.PI/2,phi:1.05},elevation,elevationBox:'0 0 350 255'});
})();
