// C2-06 — captive dovetail face gland; Parker §2.2.3 reference, trial coupon.
// WET bore → flange → ring → DRY edge; compressed ring cuts the face route.
// Internal pressure urges ring outward and lid +Z; closing load -Z reaches gland floor.
// INDEX sF ⚠20%; chosen ⚠3 section, 5.2 floor width, 2.8 mouth, 2.4 depth; fill ⚠73.6%.
// W04 .4 nozzle, ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins; H+ untested.
// U: undercut requires split/collapsible tooling or side action; print undercut unresolved.
// ⚠Choices: 24 bore, 12 flange height, 2 lid, 12 lift, symmetric dovetail rather than half.
// Close approaches 0–.6 then deforms ring .6–1; dimensions rebuild; no runtime hooks.
// Ring stays on floor at s=0; mouth smaller than free section retains it when lid lifts.
// ⚠Stretch 0%; all +Y sections capped. Exploding ring jumps: removal requires flex.
// ⚠Route diameter .8, approach3, explode24; Batch 1 face-gland pattern.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    bore:12,height:12,section:3,width:5.2,mouth:2.8,depth:2.4,lid:2,lift:12,lead:3,path:.8,ex:24,segments:32,profile:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p){const q=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;q.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function derive(p){const t=win(p.s,.6,1),h=p.section+(p.depth-p.section)*t,b=p.section*p.section/h;
    const gi=p.bore+p.wall,go=gi+p.width,outer=go+p.wall,floor=p.height-p.depth,zc=floor+h/2,rc=(gi+go)/2;
    const lift=p.lift*(1-win(p.s,0,.6)),top=floor+h+lift;
    return {t,h,b,gi,go,outer,floor,zc,rc,top,lift,c:Math.max(.05,p.clr),
      squeeze:100*(1-h/p.section),target:100*(1-p.depth/p.section),fill:100*Math.PI*p.section*p.section/(2*(p.width+p.mouth)*p.depth),
      wall:p.wall,roads:p.wall/p.line,leak:p.s===1?'cut at gland · 1 barrier':'open',
      path:[[p.bore-3,p.height+lift],[gi,p.height+lift],[rc,p.height+lift],[outer+3,p.height+lift],[outer+3,p.height-4]]};}
  function wedge(q,p){const cap=A.extrude(A.poly(q),0,0).rotateX(Math.PI/2);
    return [A.lathe([...q,q[0]],p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function seal(p,d){const profile=Array.from({length:p.profile+1},(_,i)=>{const a=2*Math.PI*i/p.profile;
      return [d.rc+d.b/2*Math.cos(a),d.zc+d.h/2*Math.sin(a)];});
    const cap=A.extrude(A.poly(profile.slice(0,-1)),0,0).rotateX(Math.PI/2);
    return [A.lathe(profile,p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function route(p,d){const points=p.s===1?[[p.bore-3,d.zc-p.lead],[p.bore-3,d.zc],[d.rc-d.b/2,d.zc]]:d.path;
    return points.slice(1).map((b,i)=>{const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?2*p.path:0,L=Math.hypot(dx,dy,dz);
      return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.path-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / bore and gland floor',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.bore+p.wall,p.bore,d.floor-p.skin,0,p),ring(d.outer,p.bore,p.skin,d.floor-p.skin,p),
      ...wedge([[p.bore,d.floor],[d.gi,d.floor],[d.rc-p.mouth/2,p.height],[p.bore,p.height]],p),
      ...wedge([[d.go,d.floor],[d.outer,d.floor],[d.outer,p.height],[d.rc+p.mouth/2,p.height]],p)]},
    {part:2,tag:'lid face',at:[0,0,d.top],stage:0,explode:[0,0,p.ex],geos:[ring(d.outer,0,p.lid,0,p)]},
    {part:3,tag:'seal / deformed O-ring',at:[0,0,0],stage:1,jump:true,explode:[0,0,p.ex],geos:seal(p,d)},
    {part:4,tag:'leak path / WET toward DRY',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${170+7*x}" y="${225-7*(z+h)}" width="${7*w}" height="${7*h}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){out+=rect(k<0?-p.bore-p.wall:p.bore,0,p.wall,p.height,'--p3');
      out+=rect(k<0?-d.outer:p.bore,d.floor-p.skin,d.outer-p.bore,p.skin,'--p3');
      out+=rect(k<0?-d.outer:d.go,d.floor,p.wall,p.depth,'--p3');
      for(const q of [[[d.gi,d.floor],[d.rc-p.mouth/2,p.height],[d.gi,p.height]],[[d.go,d.floor],[d.go,p.height],[d.rc+p.mouth/2,p.height]]])out+=`<polygon points="${q.map(([r,z])=>`${170+7*k*r},${225-7*z}`).join(' ')}" fill="var(--p3)"/>`;
      out+=`<ellipse cx="${170+7*k*d.rc}" cy="${225-7*d.zc}" rx="${7*d.b/2}" ry="${7*d.h/2}" fill="var(--p5)"/>`;}
    out+=rect(-d.outer,d.top,2*d.outer,p.lid,'--p4');
    const path=p.s===1?[[p.bore-3,d.zc-p.lead],[p.bore-3,d.zc],[d.rc-d.b/2,d.zc]]:d.path;
    out+=`<polyline points="${path.map(([x,z])=>`${170+7*x},${225-7*z}`).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="8" y="18">WET bore → ring outward → DRY edge · lid ↑</text><text x="8" y="260">Ring stays captive when lid lifts · mouth < free section</text>';}
  Atlas.run({title:'Captive dovetail O-ring',eyebrow:'design-library / containment / dovetail-gland',
    blurb:'A squeezed ring fills part of a dovetail gland and bears outward under internal pressure.',
    meta:[['Row','C2-06'],['Reference','Parker §2.2.3'],['Geometry','Trial coupon']],
    how:['This internal-pressure gland blocks the route from the bore across the flange. The undercut mouth retains the relaxed ring when the lid lifts.',
      'Close approaches to .6, then compresses the ring. The elliptical section conserves area while touching the floor and lid; it never occupies the body.',
      'The trial 20% squeeze and calculated fill are not a gland-table selection. Width, depth and ring section expose the available rubber space.',
      'Print the body upright and lid face down. Inspect layer seams, gland corners and the outer wall; use a bought compatible O-ring.',
      'Body --p3 Overture red PETG; lid --p4 Overture white PETG; seal --p5 Overture green PETG display proxy; path --p6 Anycubic clear PETG annotation.'],
    public:{title:'An O-ring under a closing face',eyebrow:'Moraine Works / containment / face O-ring gland',
      blurb:'The section shows squeeze, contact and the pressure-supported outer wall.',meta:[['Reference','Parker §2.2.3'],['Test','Proposed 1 m column, untested']],
      how:['Internal pressure urges the ring toward the outer groove wall and lifts the lid; the undercut retains the ring.',
        'Close first approaches, then changes the ring section while conserving its area. Contact with both faces blocks the drawn route.',
        'The dimensions and squeeze are coupon choices; obtain a validated gland selection before manufacture.',
        'Print the body upright and lid face down. Use a bought ring and inspect the sealing surfaces. Colours identify body, lid, seal and the water route.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach to .6, squeeze to 1.'},
      {key:'width',label:'Groove width',min:5.2,max:6,step:.1,affects:'all',note:'Changes free rubber space; retains the pressure-supporting outer wall.'},
      {key:'depth',label:'Groove depth',min:2.4,max:2.5,step:.1,affects:'all',note:'Sets closed ring height and squeeze.'},
      {key:'mouth',label:'Dovetail mouth',min:2.8,max:2.9,step:.05,affects:'all',note:'Stays narrower than the free ring; retaining lips remain visible.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % · ⚠trial; target '+d.target.toFixed(1)+' %',Math.abs(d.target-20)>.01?'warn':'ok'],
      ['Gland fill',d.fill.toFixed(1)+' % · ⚠trial',d.fill>85||d.b>p.width?'warn':'ok'],['Stretch','⚠0 % chosen','ok'],['Retention',(p.section-p.mouth).toFixed(2)+' mm section over mouth',p.mouth>=p.section?'warn':'ok'],
      ['Leak path',d.leak,'ok'],['Wall',d.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','1 m water column (proposed coupon), untested','warn']],
    works:{touch:[{a:'seal',b:'body',s:1},{a:'seal',b:'lid face',s:1}],moves:['lid face'],stays:['body']},
    parts:[{n:1,name:'Body and dovetail gland',tok:'--p3'},{n:2,name:'Lid face',tok:'--p4'},
      {n:3,name:'Bought O-ring',tok:'--p5'},{n:4,name:'Leak path annotation',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,12],span:48,theta:-Math.PI/2,phi:1.0},elevation,elevationBox:'0 0 350 275'});
})();
