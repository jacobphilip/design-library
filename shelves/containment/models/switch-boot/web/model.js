// C4-09 — switch boot mounting lip, APEM boot reference; bought elastomer/switch.
// WET boot flange → panel hole → DRY switch; clamped flange cuts the annular route.
// Inward load -Z presses boot onto plunger; mounting nut traps lip against panel.
// INDEX ⚠compression TBD; chosen ⚠3 lip, 20% clamp squeeze, 1.5 boot wall; free bulge.
// W04 .4 nozzle: ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins.
// D: drafted axial panel, no undercut, side action N; bought boot geometry is illustrative.
// ⚠Choices: 18 panel radius, 5 switch radius, 3 plunger radius, 8 switch depth,
// 8.5/14 lip radii, 10 neck radius, 14 free crown height, 4 press and 1.5 plunger travel.
// Close .0–.3 approaches nut, .3–.6 clamps lip, .6–1 presses/deforms boot onto switch.
// This staging resolves Batch 3's actuation request and INDEX's tighten-to-capture motion.
// Dimensions rebuild; boot shell profile changes, not a rigid translated cap; all on +Y.
// ⚠.8 route / 3 lead / 24 explode, 6 nut lift, 2 nut thickness; clr .20, round floor .05.
// Splash only, untested; lip squeeze and press are coupon choices, not APEM specifications.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    radius:18,switchR:5,plungerR:3,depth:8,lipIn:8.5,lipOut:14,neck:10,lip:3,squeeze:.2,
    bootWall:1.5,crown:14,press:4,travel:1.5,plungerTop:10,plungerLength:8,guide:6,
    nut:2,lift:6,path:.8,lead:3,ex:24,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p){const q=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;q.push([ro*Math.cos(a),ro*Math.sin(a)]);}for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function rev(q,p){const cap=A.extrude(A.poly(q),0,0).rotateX(Math.PI/2);return [A.lathe([...q,q[0]],p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function derive(p){const clamp=win(p.s,.3,.6),press=win(p.s,.6,1),h=p.lip*(1-p.squeeze*clamp),ro=Math.sqrt(p.lipIn**2+(p.lipOut**2-p.lipIn**2)*p.lip/h),
    c=Math.max(.05,p.clr),cap=p.crown-p.press*press,top=p.plungerTop-p.travel*press,nutZ=p.wall+h+p.lift*(1-win(p.s,0,.3)),z=p.wall+h;
    const q=[[p.lipIn,p.wall],[ro,p.wall],[ro,z],[p.neck,z],[p.neck-p.bootWall,z+p.nut],[p.switchR+p.bootWall,cap-p.bootWall],
      [p.plungerR+p.bootWall,cap],[0,cap],[0,cap-p.bootWall],[p.plungerR+p.bootWall,cap-p.bootWall],
      [p.switchR,cap-2*p.bootWall],[p.neck-2*p.bootWall,z+p.nut],[p.lipIn,z]];
    const path=[[ro+p.lead,nutZ+p.nut+p.lead],[ro+p.lead,p.wall+h/2],[ro,p.wall+h/2],[p.switchR+c,p.wall/2],[p.switchR+c,-p.depth]];
    return {clamp,press,h,ro,c,cap,top,nutZ,q,path:clamp===1?path.slice(0,3):path,roads:p.wall/p.line,
      squeeze:100*(1-h/p.lip),gap:cap-p.bootWall-top,leak:clamp===1?'cut at captured lip · 1 barrier':'open · flange not clamped'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return A.cyl(p.path/2,p.path/2,L).rotateY(Math.atan2(dx,dz)).translate(a[0],-p.lead,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / panel and open switch bay',at:[0,0,0],explode:[0,0,0],geos:[ring(p.radius+p.wall,p.switchR+d.c,p.wall,0,p),ring(p.radius+p.wall,p.radius,p.depth,-p.depth,p)]},
    {part:2,tag:'plunger / switch closer',at:[0,0,d.top-p.plungerLength],stage:2,explode:[0,0,p.ex],geos:[ring(p.plungerR,0,p.plungerLength,0,p)]},
    {part:3,tag:'boot seal / flexible crown and lip',at:[0,0,0],stage:1,explode:[0,0,p.ex],geos:rev(d.q,p)},
    {part:4,tag:'leak path / flange to switch hole',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
    {part:5,tag:'nut / lip capture ring',at:[0,0,d.nutZ],stage:0,explode:[0,0,2*p.ex],geos:[ring(p.radius-p.wall,p.neck+d.c,p.nut,0,p)]},
    {part:6,tag:'switch / bought stationary guide',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:[ring(p.switchR,p.plungerR+d.c,p.depth+p.guide,-p.depth,p),ring(p.switchR,0,p.wall,-p.depth,p),ring(p.lipIn,p.switchR,p.wall,-p.wall,p)]}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${155+6*x},${175-6*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`,rect=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    let out='';for(const k of [-1,1]){out+=poly(d.q.map(([x,z])=>[k*x,z]),'--p5');const rr=(ri,ro,z,h,t)=>rect(k<0?-ro:ri,z,ro-ri,h,t);
      out+=rr(p.switchR+d.c,p.radius+p.wall,0,p.wall,'--p3')+rr(p.radius,p.radius+p.wall,-p.depth,p.depth,'--p3')+
        rr(p.neck+d.c,p.radius-p.wall,d.nutZ,p.nut,'--p1')+rr(p.plungerR+d.c,p.switchR,-p.depth,p.depth+p.guide,'--p7')+rr(p.switchR,p.lipIn,-p.wall,p.wall,'--p7');}
    svg.innerHTML=out+rect(-p.plungerR,d.top-p.plungerLength,2*p.plungerR,p.plungerLength,'--p4')+
      `<polyline points="${d.path.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/><text x="8" y="18">Inward press ↓ flexes boot onto plunger</text><text x="8" y="250">WET flange → captured lip → DRY switch hole</text>`;}
  Atlas.run({title:'Switch boot and captured lip',eyebrow:'design-library / containment / switch-boot',blurb:'The nut first captures the mounting lip; continued Close visibly folds the boot down onto the switch plunger.',meta:[['Row','C4-09'],['Reference','APEM boot'],['Motion','Clamp, then press']],
    how:['Close approaches the nut, compresses its captured flange, then presses the boot onto the plunger. The roof and sloping walls actually change shape.',
      'The lip stays against the panel while its thickness decreases and its outer radius grows. This represents bought elastomer, not printed flexible PETG.',
      'The INDEX leaves lip compression and switch stroke open. ⚠20% lip squeeze and the chosen press travel are a teaching coupon; obtain the matching boot and switch.',
      'Print the panel face down; inspect the hole edge for burrs that could cut the boot. The section exposes the plunger guide and boot underside.',
      'Body --p3 Overture red PETG; plunger --p4 Overture white PETG proxy; boot --p5 Overture green PETG proxy; path --p6 Anycubic clear PETG annotation; nut --p1 Overture black PETG; switch --p7 Anycubic grey PETG proxy.'],
    public:{title:'A boot seals while a switch moves',eyebrow:'Moraine Works / containment / switch boot',blurb:'A captured flange seals the mounting hole while the crown deforms onto the plunger.',meta:[['Reference','APEM boot'],['Test','Untested splash coupon']],
      how:['Close first clamps the mounting lip, then presses the flexible crown onto the switch.',
        'The lip spreads while thinning; the crown and walls deform above it. The route stops at the captured flange.',
        'Compression, profile and switch travel are illustrative. Use a matched bought boot and switch.',
        'Print the panel face down and remove sharp hole edges. Colours identify panel, plunger, elastomer, route, nut and switch guide.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach nut, capture lip, then press boot onto switch.'},
      {key:'lip',label:'Free lip thickness',min:2.8,max:3.2,step:.1,affects:'all',note:'Changes captured flange thickness and free bulge.'},
      {key:'clr',label:'Guide clearance per face',min:.05,max:.3,step:.05,affects:'all',note:'Round switch and plunger fits; boot contact is unchanged.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % lip · ⚠chosen trial','ok'],['Gland fill','N/A · open land; ⚠free radial bulge','ok'],
      ['Crown clearance',d.gap.toFixed(2)+' mm to plunger',d.gap<-.01?'warn':'ok'],['Leak path',d.leak,'ok'],['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],['Pressure','Splash; no sustained head, untested','warn']],
    works:{touch:[{a:'boot seal /',b:'body /',s:1},{a:'boot seal /',b:'nut /',s:1},{a:'boot seal /',b:'plunger /',s:1},{a:'switch /',b:'body /',s:1},{a:'plunger /',b:'switch /',s:1}],moves:['boot seal /','plunger /','nut /'],stays:['body /','switch /']},
    parts:[{n:1,name:'Panel and open bay',tok:'--p3'},{n:2,name:'Switch plunger',tok:'--p4'},{n:3,name:'Bought elastomer boot',tok:'--p5'},
      {n:4,name:'Leak path',tok:'--p6'},{n:5,name:'Capture nut',tok:'--p1'},{n:6,name:'Bought switch guide',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,4],span:52,theta:-Math.PI/2,phi:1.15},elevation,elevationBox:'0 0 320 265'});
})();
