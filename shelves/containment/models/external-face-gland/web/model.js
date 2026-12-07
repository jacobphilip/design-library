// C2-02 — external-pressure face gland; Parker Table 2.3 reference, trial coupon only.
// WET outer edge → flange face → O-ring → DRY bore; ring cuts the face route.
// External pressure pushes ring INWARD onto the inner groove wall and lid DOWN (-Z).
// Closing load -Z: lid → squeezed ring → gland floor; inner wall is shown in section.
// INDEX sF = ⚠20% squeeze. ⚠Chosen 3 section, 4.2 groove width, 2.4 depth; fill ⚠70.1%.
// W04 .4 nozzle, ⚠4 × .45 roads = 1.8 wall; .20 layers, 1.2 skins. H− 1 m outside untested.
// D: drafted axial draw, no undercut, side action N; toolmaker defines draft.
// ⚠Choices: 24 bore, 12 flange height, 2 lid, 12 lift, 1.8 groove side walls.
// Close: approach 0–.6, area-conserving elliptical squeeze .6–1, no steel overlap.
// Width/depth/section are dimension controls; clearance is floored .05 for round fits.
// All rotational sections keep +Y; end caps close the exposed torus section.
// ⚠3 mm approach leg in the drawn route. Pattern countersink-seat. Bought ring; circumferential stretch chosen ⚠0%.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    bore:12,height:12,section:3,width:4.2,depth:2.4,lid:2,lift:12,lead:3,path:.8,ex:24,segments:32,profile:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p){const q=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;q.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function derive(p){const t=win(p.s,.6,1),h=p.section+(p.depth-p.section)*t,b=p.section*p.section/h;
    const gi=p.bore+p.wall,go=gi+p.width,outer=go+p.wall,floor=p.height-p.depth,zc=floor+h/2,rc=gi+p.section*p.section/(2*p.depth);
    const lift=p.lift*(1-win(p.s,0,.6)),top=floor+h+lift;
    return {t,h,b,gi,go,outer,floor,zc,rc,top,lift,c:Math.max(.05,p.clr),
      squeeze:100*(1-h/p.section),target:100*(1-p.depth/p.section),fill:100*Math.PI*p.section*p.section/(4*p.width*p.depth),
      wall:p.wall,roads:p.wall/p.line,leak:p.s===1?'cut at gland · 1 barrier':'open',
      path:[[outer+p.lead,p.height+lift+p.lead],[outer+p.lead,p.height+lift],[rc,p.height+lift],[p.bore-p.lead,p.height+lift],[p.bore-p.lead,p.height-p.lead]]};}
  function seal(p,d){const profile=Array.from({length:p.profile+1},(_,i)=>{const a=2*Math.PI*i/p.profile;
      return [d.rc+d.b/2*Math.cos(a),d.zc+d.h/2*Math.sin(a)];});
    const cap=A.extrude(A.poly(profile.slice(0,-1)),0,0).rotateX(Math.PI/2);
    return [A.lathe(profile,p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function route(p,d){const points=p.s===1?[[d.outer+p.lead,d.zc+p.lead],[d.outer+p.lead,d.zc],[d.rc+d.b/2,d.zc]]:d.path;
    return points.slice(1).map((b,i)=>{const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?2*p.path:0,L=Math.hypot(dx,dy,dz);
      return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.lead-p.path-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / bore and gland floor',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.bore+p.wall,p.bore,d.floor-p.skin,0,p),ring(d.outer,p.bore,p.skin,d.floor-p.skin,p),
      ring(d.gi,p.bore,p.depth,d.floor,p),ring(d.outer,d.go,p.depth,d.floor,p)]},
    {part:2,tag:'lid face',at:[0,0,d.top],stage:0,explode:[0,0,p.ex],geos:[ring(d.outer,0,p.lid,0,p)]},
    {part:3,tag:'seal / deformed O-ring',at:[0,0,0],stage:1,explode:[0,0,p.ex],geos:seal(p,d)},
    {part:4,tag:'leak path / WET toward DRY',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${170+7*x}" y="${225-7*(z+h)}" width="${7*w}" height="${7*h}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){out+=rect(k<0?-p.bore-p.wall:p.bore,0,p.wall,p.height,'--p3');
      out+=rect(k<0?-d.outer:p.bore,d.floor-p.skin,d.outer-p.bore,p.skin,'--p3');
      out+=rect(k<0?-d.outer:d.go,d.floor,p.wall,p.depth,'--p3');
      out+=`<ellipse cx="${170+7*k*d.rc}" cy="${225-7*d.zc}" rx="${7*d.b/2}" ry="${7*d.h/2}" fill="var(--p5)"/>`;}
    out+=rect(-d.outer,d.top,2*d.outer,p.lid,'--p4');
    const path=p.s===1?[[d.outer+p.lead,d.zc+p.lead],[d.outer+p.lead,d.zc],[d.rc+d.b/2,d.zc]]:d.path;
    out+=`<polyline points="${path.map(([x,z])=>`${170+7*x},${225-7*z}`).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="8" y="18">WET edge → ring inward → DRY bore · lid ↓</text><text x="8" y="260">Ring bears on floor, lid and inner groove wall</text>';}
  Atlas.run({title:'External-pressure face O-ring',eyebrow:'design-library / containment / external-face-gland',
    blurb:'A squeezed ring fills part of a rectangular gland and bears inward under external pressure.',
    meta:[['Row','C2-02'],['Reference','Parker Table 2.3'],['Geometry','Trial coupon']],
    how:['This external-pressure gland blocks the route from the outside across the flange. The inner groove wall receives the pressure-driven ring.',
      'Close approaches to .6, then compresses the ring. The elliptical section conserves area while touching the floor and lid; it never occupies the body.',
      'The trial 20% squeeze and calculated fill are not a gland-table selection. Width, depth and ring section expose the available rubber space.',
      'Print the body upright and lid face down. Inspect layer seams, gland corners and the inner wall; use a bought compatible O-ring.',
      'Body --p3 Overture red PETG; lid --p4 Overture white PETG; seal --p5 Overture green PETG display proxy; path --p6 Anycubic clear PETG annotation.'],
    public:{title:'An O-ring under a closing face',eyebrow:'Moraine Works / containment / face O-ring gland',
      blurb:'The section shows squeeze, contact and the pressure-supported inner wall.',meta:[['Reference','Parker Table 2.3'],['Test','Proposed 1 m column, untested']],
      how:['External pressure urges the ring toward the inner groove wall and seats the lid.',
        'Close first approaches, then changes the ring section while conserving its area. Contact with both faces blocks the drawn route.',
        'The dimensions and squeeze are coupon choices; obtain a validated gland selection before manufacture.',
        'Print the body upright and lid face down. Use a bought ring and inspect the sealing surfaces. Colours identify body, lid, seal and the water route.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach to .6, squeeze to 1.'},
      {key:'width',label:'Groove width',min:4,max:5,step:.1,affects:'all',note:'Changes free rubber space; retains the pressure-supporting outer wall.'},
      {key:'depth',label:'Groove depth',min:2.2,max:2.6,step:.1,affects:'all',note:'Sets closed ring height and squeeze.'},
      {key:'section',label:'Free ring section',min:2.8,max:3.1,step:.1,affects:'all',note:'Sets conserved rubber area.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % · ⚠trial; target '+d.target.toFixed(1)+' %',Math.abs(d.target-20)>.01?'warn':'ok'],
      ['Gland fill',d.fill.toFixed(1)+' % · ⚠trial',d.fill>85||d.b>p.width?'warn':'ok'],['Stretch','⚠0 % chosen','ok'],
      ['Leak path',d.leak,'ok'],['Wall',d.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','1 m outside water column (proposed coupon), untested','warn']],
    works:{touch:[{a:'seal',b:'body',s:1},{a:'seal',b:'lid face',s:1}],moves:['lid face'],stays:['body']},
    parts:[{n:1,name:'Body and rectangular gland',tok:'--p3'},{n:2,name:'Lid face',tok:'--p4'},
      {n:3,name:'Bought O-ring',tok:'--p5'},{n:4,name:'Leak path annotation',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,12],span:48,theta:-Math.PI/2,phi:1.0},elevation,elevationBox:'0 0 350 275'});
})();
