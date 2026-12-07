// C2-09 — flat sheet gasket land; Garlock gasket design reference, coupon not a product.
// WET bore → raised land/gasket → DRY flange edge; continuous gasket contact cuts it.
// Internal pressure separates lid +Z; screw closes -Z through lid → gasket → land.
// Flange bow BETWEEN SCREWS can unload the gasket: test the U2 midpoint, not just bolts.
// ⚠Choices: 2 sheet, 20% compression to 1.6, 4 free width; supplier compression unknown.
// Unconfined land: gland fill N/A; width expands to 5 conserving section area, no overlap.
// W04 .4 nozzle, ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins; H+ 1 m untested.
// D: drafted axial draw, no undercut, side action N; toolmaker determines draft.
// ⚠24 bore, 40 flange OD, 1 raised land, 46 bolt pitch, 12 land height, 2 lid.
// ⚠Sleeve OD6/ID3.4; screw Ø3, .20 radial fit; sleeve height = land + compressed sheet.
// Close translates lid then compresses gasket; section/squeeze/land controls rebuild.
// +Y half section; one representative bolt/sleeve of the chosen opposing bolt pair.
// ⚠3 mm approach leg for drawn route. Pattern countersink-seat; bought gasket, screw and sleeve shown as display proxies.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,bore:12,outer:20,
    height:12,land:1,landWidth:6,section:2,squeeze:.2,gasketWidth:4,lid:2,boltPitch:46,
    sleeveR:3,screwR:1.5,headH:2,engage:3,lift:12,lead:3,path:.8,ex:24,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p){const q=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;q.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function derive(p){const t=win(p.s,.6,1),h=p.section*(1-p.squeeze*t),closed=p.section*(1-p.squeeze),w=p.gasketWidth*p.section/h;
    const rc=(p.bore+p.wall+p.outer)/2,gi=rc-w/2,go=rc+w/2,li=rc-p.landWidth/2,lo=rc+p.landWidth/2;
    return {t,h,closed,w,rc,gi,go,li,lo,base:p.height-p.land,top:p.height+h+p.lift*(1-win(p.s,0,.6)),
      sleeve:p.land+closed,bx:p.boltPitch/2,c:Math.max(.05,p.clr),squeeze:100*p.squeeze*t,roads:p.wall/p.line,
      leak:p.s===1?'cut at raised land · 1 barrier':'open'};}
  function tab(p,d,h,z){return [ring(p.sleeveR,p.screwR+d.c,h,z,p).translate(d.bx,0,0),
    A.cube(d.bx-p.outer+p.sleeveR,p.sleeveR-p.screwR-d.c,h,p.outer-p.sleeveR,p.screwR+d.c,z)];}
  function route(p,d){const z=p.height+d.h/2,pts=p.s===1?[[p.bore-3,z-p.lead],[p.bore-3,z],[d.gi,z]]:[[p.bore-3,d.top],[p.outer+4,d.top],[p.outer+4,p.height-3]];
    return pts.slice(1).map((b,i)=>{const a=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?p.lead:0,L=Math.hypot(dx,dy,dz);return A.cyl(p.path/2,p.path/2,L,0,0,0)
      .rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.path-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / bore, flange and raised land',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.bore+p.wall,p.bore,d.base-p.skin,0,p),ring(p.outer,p.bore,p.skin,d.base-p.skin,p),
      ring(d.lo,d.li,p.land,d.base,p),...tab(p,d,p.engage,d.base-p.engage)]},
    {part:2,tag:'lid / flange face',at:[0,0,d.top],stage:1,explode:[0,0,p.ex],geos:[ring(p.outer,0,p.lid,0,p),...tab(p,d,p.lid,0)]},
    {part:3,tag:'gasket / compressed sheet',at:[0,0,p.height],stage:2,explode:[0,0,p.ex],geos:[ring(d.go,d.gi,d.h,0,p)]},
    {part:4,tag:'leak path / land bypass',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
    {part:5,tag:'limiter sleeve / positive compression stop',at:[d.bx,0,d.base],stage:2,explode:[p.ex,0,0],geos:[ring(p.sleeveR,p.screwR+d.c,d.sleeve,0,p)]},
    {part:5,tag:'screw / clamp load',at:[d.bx,0,d.top+p.lid],stage:0,jump:true,explode:[0,0,p.ex*2],geos:[
      ring(p.screwR,0,d.sleeve+p.lid+p.engage,-d.sleeve-p.lid-p.engage,p),ring(p.sleeveR,0,p.headH,0,p)]}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${150+6*x}" y="${220-6*(z+h)}" width="${6*w}" height="${6*h}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){out+=rect(k<0?-p.bore-p.wall:p.bore,0,p.wall,d.base,'--p3');
      out+=rect(k<0?-p.outer:p.bore,d.base-p.skin,p.outer-p.bore,p.skin,'--p3');
      out+=rect(k<0?-d.lo:d.li,d.base,p.landWidth,p.land,'--p3');
      out+=rect(k<0?-d.go:d.gi,p.height,d.w,d.h,'--p5');}
    out+=rect(-p.outer,d.top,2*p.outer,p.lid,'--p4');
    for(const k of [-1,1]){const x=d.bx+(k<0?-p.sleeveR:p.screwR+d.c);
      out+=rect(x,d.base-p.engage,p.sleeveR-p.screwR-d.c,p.engage,'--p3');
      out+=rect(x,d.base,p.sleeveR-p.screwR-d.c,d.sleeve,'--p1');
      out+=rect(x,d.top,p.sleeveR-p.screwR-d.c,p.lid,'--p4');}
    out+=rect(d.bx-p.screwR,d.top-d.sleeve-p.engage,2*p.screwR,d.sleeve+p.lid+p.engage,'--p1');
    out+=rect(d.bx-p.sleeveR,d.top+p.lid,2*p.sleeveR,p.headH,'--p1');
    out+=`<path d="M ${150+6*(p.bore-3)} ${220-6*(p.height+d.h/2)} H ${150+6*(p.s===1?d.gi:p.outer+3)}" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="8" y="18">WET → gasket → DRY · pressure ↑ · screw ↓</text><text x="8" y="255">Sleeve stops crush; inspect bow between screws</text>';}
  Atlas.run({title:'Flat gasket and compression limiter',eyebrow:'design-library / containment / flat-gasket-land',
    blurb:'The sleeve stops lid travel at a chosen gasket thickness; a raised land carries the seal.',
    meta:[['Row','C2-09'],['Reference','Garlock gasket design'],['Bolt pair','⚠46 mm pitch']],
    how:['The gasket blocks the bore-to-edge route on a raised land. A sleeve at the screw prevents crushing it past the chosen thickness.',
      'Close approaches to .6, then compresses the sheet while spreading its width. The lid seats on both gasket and limiter at 1.',
      'Supplier compression is unknown. The displayed 20% is a trial choice, not a material specification. Flange bow between screws can still unload the midpoint.',
      'Print body floor down and lid face down; inspect flatness, layer seams and land scratches. Buy compatible sheet, screws and limiter sleeves.',
      'Body --p3 Overture red PETG; lid --p4 Overture white PETG; gasket --p5 Overture green PETG proxy; path --p6 Anycubic clear PETG annotation; retainer --p1 Overture black PETG proxy.'],
    public:{title:'Stop the gasket at its design thickness',eyebrow:'Moraine Works / containment / flat gasket land',
      blurb:'A raised land and screw sleeve expose the closing load path.',meta:[['Reference','Garlock gasket design'],['Compression','Trial choice']],
      how:['The lid loads the sheet against a raised land. The section shows the sleeve that stops further travel.',
        'Close compresses the sheet and spreads its width. The stopped leak route marks the contact barrier.',
        'Use supplier compression data. Flange bow between screws can defeat contact even when the bolt locations are tight.',
        'Print body floor down and lid face down. Inspect flatness and sealing surfaces, and use bought sheet and hardware. Colours distinguish their roles.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach then compress to the sleeve stop.'},
      {key:'section',label:'Free sheet thickness',min:1.8,max:2.4,step:.1,affects:'all',note:'Sizes the sleeve for the chosen compression.'},
      {key:'squeeze',label:'Trial compression',min:.1,max:.3,step:.05,affects:'all',note:'Supplier value unknown; changes stopped thickness and lateral spread.'},
      {key:'landWidth',label:'Raised land width',min:5.8,max:6.2,step:.1,affects:'all',note:'Supports the widened gasket without enclosing it.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % · ⚠supplier value unknown','ok'],
      ['Gland fill','N/A · unconfined sheet land','ok'],['Leak path',d.leak,'ok'],['Limiter',d.sleeve.toFixed(2)+' mm · ⚠chosen','ok'],
      ['Land margin',((p.landWidth-d.w)/2).toFixed(2)+' mm per edge',d.w>p.landWidth?'warn':'ok'],
      ['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],['Pressure','1 m water column (proposed coupon), untested','warn']],
    works:{touch:[{a:'gasket',b:'body',s:1},{a:'gasket',b:'lid',s:1},{a:'limiter sleeve',b:'body',s:1},
      {a:'limiter sleeve',b:'lid',s:1},{a:'screw',b:'lid',s:1}],moves:['lid','screw'],stays:['body','limiter sleeve']},
    parts:[{n:1,name:'Body and raised land',tok:'--p3'},{n:2,name:'Lid',tok:'--p4'},{n:3,name:'Bought sheet gasket',tok:'--p5'},
      {n:4,name:'Leak path annotation',tok:'--p6'},{n:5,name:'Screw and limiter sleeve',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[3,3,12],span:56,theta:-Math.PI/2,phi:1.0},elevation,elevationBox:'0 0 335 275'});
})();
