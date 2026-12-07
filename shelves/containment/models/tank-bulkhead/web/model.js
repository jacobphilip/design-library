// C7-01 — single-hole tank bulkhead; Banjo-style flange/gasket/nut, generic coupon.
// WET inside flange edge → gasket/wall → around hole → DRY nut; gasket cuts wall path.
// Internal head pushes flange +Z onto wet-side gasket; jam nut supplies initial squeeze.
// INDEX compression TBD; ⚠3 sheet, 20% squeeze, 18 ID / 28 free OD chosen; no gland fill.
// W06 .6 nozzle, ⚠4 × .65 roads = 2.6 wall, .20 layers, 1.2 skins; wall unproved.
// T: drafted flange; nut/thread core unscrews, side action N; bought gasket/nut/fitting.
// ⚠Choices: 10.8 flow ID, 16 shank OD, 34 flange OD, 4 panel, 3 nut, 6 approach.
// ⚠Threads: .8 crest rise, 3 pitch, 1 crest width; stepped pitch envelopes, flank not resolved.
// Close brings panel/nut down 0–.6, compresses gasket .6–1; body is reference frame.
// Bought gasket loses thickness and expands outward at constant annular volume, never overlaps.
// ⚠18 hole ID includes .2 per-face crest clearance; 43 panel OD, 24 shank, 34 explode.
// Dimensions rebuild; nut Explode jumps past threads (unscrewing); sections keep +Y.
// Actual tank head/size/material unknown; 300 gal is not pressure; proposed H+ untested.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.6,line:.65,wall:2.6,skin:1.2,layer:.2,
    shank:8,flange:17,flangeH:2.6,length:24,panelR:21.5,panel:4,gasket:3,gasketR:14,
    squeeze:20,lift:6,nutH:3,nutR:15,crest:.8,pitch:3,tooth:1,threadZ:10,threads:4,
    path:.8,lead:3,ex:34,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function rev(q,p){const cap=A.extrude(A.poly(q),0,0).rotateX(Math.PI/2);
    return [A.lathe([...q,q[0]],p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function band(ro,ri,h,z,p){return rev([[ri,z],[ro,z],[ro,z+h],[ri,z+h]],p);}
  function derive(p){const t=win(p.s,.6,1),c=Math.max(.05,p.clr),hole=p.shank+p.crest+c,bore=p.shank-p.wall,
    h=p.gasket*(1-p.squeeze*t/100),ro=Math.sqrt(hole*hole+(p.gasketR*p.gasketR-hole*hole)*p.gasket/h),
    lift=p.lift*(1-win(p.s,0,.6)),panelZ=p.flangeH+h+lift,nutZ=panelZ+p.panel+lift;
    const path=[[p.flange+p.lead,p.flangeH-p.lead],[p.flange+p.lead,p.flangeH+h/2],[ro,p.flangeH+h/2],
      [hole,p.flangeH+h/2],[hole,panelZ+p.panel+p.lead]];
    return {t,c,hole,bore,h,ro,lift,panelZ,nutZ,path:p.s===1?path.slice(0,3):path,
      squeeze:100*(1-h/p.gasket),roads:p.wall/p.line,margin:p.flange-ro,
      leak:p.s===1?'cut at wet-side gasket · 1 barrier':'open · loose flange / nut'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?2*p.path:0,L=Math.hypot(dx,dy,dz);
    return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.lead-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / wet flange and through bore',at:[0,0,0],explode:[0,0,0],geos:[...band(p.flange,d.bore,p.flangeH,0,p),
      ...band(p.shank,d.bore,p.length-p.flangeH,p.flangeH,p),
      ...Array.from({length:p.threads},(_,i)=>band(p.shank+p.crest,p.shank,p.tooth,p.threadZ+i*p.pitch,p)).flat()]},
    {part:2,tag:'jam nut / threaded closer envelope',at:[0,0,d.nutZ],stage:0,jump:true,explode:[0,0,p.ex*3],geos:band(p.nutR,d.hole,p.nutH,0,p)},
    {part:3,tag:'seal / deformed wet-side gasket',at:[0,0,p.flangeH],stage:2,explode:[0,0,p.ex],geos:band(d.ro,d.hole,d.h,0,p)},
    {part:4,tag:'leak path / wall and hole',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
    {part:5,tag:'tank panel / real clearance hole',at:[0,0,d.panelZ],stage:1,explode:[0,0,p.ex*2],geos:band(p.panelR,d.hole,p.panel,0,p)}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${180+6*x},${215-6*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const slab=(ri,ro,z,h,t)=>poly([[k*ri,z],[k*ro,z],[k*ro,z+h],[k*ri,z+h]],t);
      out+=slab(d.bore,p.flange,0,p.flangeH,'--p3')+slab(d.bore,p.shank,p.flangeH,p.length-p.flangeH,'--p3');
      for(let i=0;i<p.threads;i++)out+=slab(p.shank,p.shank+p.crest,p.threadZ+i*p.pitch,p.tooth,'--p3');
      out+=slab(d.hole,d.ro,p.flangeH,d.h,'--p5')+slab(d.hole,p.panelR,d.panelZ,p.panel,'--p7')+slab(d.hole,p.nutR,d.nutZ,p.nutH,'--p4');}
    svg.innerHTML=out+`<polyline points="${d.path.map(pt).join(' ')}" stroke="var(--p6)" stroke-width="3" fill="none"/><text x="8" y="16">WET below ↑ seats flange · nut ↓ supplies squeeze</text><text x="8" y="245">Gasket bulges outward; flow bore stays open</text>`;}
  Atlas.run({title:'Wet-side tank bulkhead gasket',eyebrow:'design-library / containment / tank-bulkhead',
    blurb:'A descending jam nut clamps the tank wall onto a visibly thinner, wider wet-side gasket.',
    meta:[['Row','C7-01'],['Reference','Banjo-style bulkhead'],['Head','Unknown']],
    how:['The flange sits inside the tank. Internal head seats it against the gasket; water can still escape around the hole if the gasket is loose or wrinkled.',
      'Close draws the nut and wall toward the stationary flange, then compresses the sheet gasket. Constant annular volume makes the outer edge bulge visibly.',
      'The hole clears the thread crests by 0.20 mm per face. Stepped rings show thread pitch; the nut is a mating-bore envelope, not a resolved load-flank thread.',
      'Print the coupon flange down and nut face down. Inspect the continuous W06 bore wall and flange skins; use bought service hardware. Tank material and head remain unknown.',
      'Body --p3 Overture red PETG; nut --p4 Overture white PETG proxy; gasket --p5 Overture green PETG proxy; route --p6 Anycubic clear PETG annotation; tank panel --p7 Anycubic grey PETG.'],
    public:{title:'A gasket on the wet side',eyebrow:'Moraine Works / containment / tank bulkhead',
      blurb:'The exposed joint shows why a flange gasket belongs against the tank wall.',meta:[['Reference','Banjo-style bulkhead'],['Test','Untested head coupon']],
      how:['Internal head pushes the wet-side flange onto its gasket. The nut establishes the initial compression.',
        'Close reduces gasket thickness and increases its outside diameter while preserving volume.',
        'Dimensions and compression are trial choices. Thread rings indicate pitch; load-flank geometry is not resolved. Actual tank head is unknown.',
        'Print a flange-down coupon and inspect wall continuity and gasket lands. Colours identify fitting, nut, gasket, water route and tank panel.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Nut approaches, then compresses wet-side gasket.'},
      {key:'panel',label:'Tank wall thickness',min:3,max:5,step:.5,affects:'all',note:'Moves nut bearing height without changing the gasket land.'},
      {key:'squeeze',label:'Trial sheet compression',min:15,max:25,step:1,affects:'all',note:'Chosen range; actual gasket compression TBD.'},
      {key:'gasket',label:'Free sheet thickness',min:2.5,max:3.5,step:.25,affects:'all',note:'Controls conserved annular volume.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % · ⚠chosen; INDEX TBD','ok'],['Gland fill','N/A · open sheet land','ok'],
      ['Land margin',d.margin.toFixed(2)+' mm outside bulge',d.margin<0?'warn':'ok'],['Fit per face',d.c.toFixed(2)+' mm at thread crests','ok'],
      ['Leak path',d.leak,'ok'],['Wall',p.wall+' mm = '+d.roads+' roads on 0.6',d.roads<3?'warn':'ok'],
      ['Pressure','Tank head unknown; 1 m coupon proposed, untested','warn']],
    works:{touch:[{a:'seal /',b:'body /',s:1},{a:'seal /',b:'tank panel',s:1},{a:'jam nut',b:'tank panel',s:1}],
      moves:['jam nut','tank panel'],stays:['body /']},
    parts:[{n:1,name:'Flanged fitting body',tok:'--p3'},{n:2,name:'Bought jam nut',tok:'--p4'},{n:3,name:'Bought sheet gasket',tok:'--p5'},
      {n:4,name:'Leak path',tok:'--p6'},{n:5,name:'Tank wall coupon',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,11],span:58,theta:-Math.PI/2,phi:1.05},elevation,elevationBox:'0 0 365 265'});
})();
