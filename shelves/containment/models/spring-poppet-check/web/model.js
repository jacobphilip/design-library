// C6-09 — spring poppet check; Swagelok C-series reference, trial coupon only.
// WET reverse outlet → poppet rim → face ring → DRY inlet; ring cuts reverse path.
// Spring and reverse pressure push poppet -Z onto ring/floor; forward pressure opens +Z.
// INDEX sF ⚠20%; chosen ⚠3 section, 4.2 width, 2.4 depth, fill ⚠70.1%, stretch ⚠0%.
// W04 .4 nozzle, ⚠4 × .45 roads = 1.8 wall; .20 layers, 1.2 skins; H+ reverse untested.
// T: drafted housing, threaded core unscrews, side action N; spring/ring/stem bought.
// ⚠Choices: 6 bore, 6 body height, 2 poppet, 6 lift, bridge at28, guide radius1.5.
// ⚠Spring mean radius3.4, wire1.2, 3 turns, free length24; force/rate/cracking unknown.
// Close approaches 0–.6 then squeezes ring .6–1; spring extends as poppet returns.
// Spring pitch SHRINKS on opening under forward pressure; rigid translation is not a spring.
// Explode removes bridge before spring, poppet and ring; dimension controls rebuild; +Y section reveals actual helix, stem guide and gland.
// ⚠Route diameter .8, approach3, explode30; Batch 1 face gland pattern.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    bore:3,height:6,section:3,width:4.2,depth:2.4,lid:2,lift:6,lead:3,path:.8,ex:30,bridge:28,stem:1.5,springR:3.4,wire:1.2,turns:3,freeLength:24,coilSegments:12,segments:32,profile:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p){const q=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;q.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function derive(p){const t=win(p.s,.6,1),h=p.section+(p.depth-p.section)*t,b=p.section*p.section/h;
    const gi=p.bore+p.wall,go=gi+p.width,outer=go+p.wall,floor=p.height-p.depth,zc=floor+h/2,rc=(gi+go)/2;
    const lift=p.lift*(1-win(p.s,0,.6)),top=floor+h+lift;
    const springL=p.bridge-top-p.lid,pitch=(springL-p.wire)/p.turns;
    return {springL,pitch,t,h,b,gi,go,outer,floor,zc,rc,top,lift,c:Math.max(.05,p.clr),
      squeeze:100*(1-h/p.section),target:100*(1-p.depth/p.section),fill:100*Math.PI*p.section*p.section/(4*p.width*p.depth),
      wall:p.wall,roads:p.wall/p.line,leak:p.s===1?'cut at gland · 1 barrier':'open',
      path:[[outer+p.lead,p.height+lift+p.lead],[outer+p.lead,p.height+lift],[rc,p.height+lift],[p.bore-p.path,p.height+lift],[p.bore-p.path,0]]};}
  function seal(p,d){const profile=Array.from({length:p.profile+1},(_,i)=>{const a=2*Math.PI*i/p.profile;
      return [d.rc+d.b/2*Math.cos(a),d.zc+d.h/2*Math.sin(a)];});
    const cap=A.extrude(A.poly(profile.slice(0,-1)),0,0).rotateX(Math.PI/2);
    return [A.lathe(profile,p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function route(p,d){const points=p.s===1?[[d.outer+p.lead,d.zc+p.lead],[d.outer+p.lead,d.zc],[d.rc+d.b/2,d.zc]]:d.path;
    return points.slice(1).map((b,i)=>{const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?2*p.path:0,L=Math.hypot(dx,dy,dz);
      return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.path-dy,a[1]);});}
  function spring(p,d){const lower=d.top+p.lid,out=[ring(p.springR+p.wire/2,p.springR-p.wire/2,p.wire,lower,p),
      ring(p.springR+p.wire/2,p.springR-p.wire/2,p.wire,p.bridge-p.wire,p)];
    for(let turn=0;turn<p.turns;turn++)for(let i=0;i<p.coilSegments;i++){
      const point=j=>{const a=j*Math.PI/p.coilSegments;return [p.springR*Math.cos(a),p.springR*Math.sin(a),lower+p.wire/2+d.pitch*(turn+a/(2*Math.PI))];},
        a=point(i),b=point(i+1),v=b.map((x,k)=>x-a[k]),L=Math.hypot(...v);
      out.push(A.cyl(p.wire/2,p.wire/2,L,0,0,0).rotateY(Math.acos(v[2]/L)).rotateZ(Math.atan2(v[1],v[0])).translate(...a));}return out;}
  function pieces(p,d){return [
    {part:1,tag:'body / bore and gland floor',at:[0,0,0],explode:[0,0,0],geos:[
      ring(p.bore+p.wall,p.bore,d.floor-p.skin,0,p),ring(d.outer,p.bore,p.skin,d.floor-p.skin,p),
      ring(d.gi,p.bore,p.depth,d.floor,p),ring(d.outer,d.go,p.depth,d.floor,p),
      ...[-1,1].map(k=>A.cube(p.wall,p.wall,p.bridge-p.height,k<0?-d.outer:d.go,0,p.height)),
      ] },
    {part:2,tag:'poppet face',at:[0,0,d.top],stage:2,explode:[0,0,p.ex],geos:[ring(d.go-d.c,0,p.lid,0,p),ring(p.stem,0,p.bridge,p.lid,p)]},
    {part:3,tag:'seal / deformed O-ring',at:[0,0,0],stage:3,explode:[0,0,p.ex],geos:seal(p,d)},
    {part:4,tag:'leak path / WET toward DRY',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
    {part:5,tag:'spring / bought compression helix',at:[0,0,0],stage:1,explode:[0,0,p.ex*2],geos:spring(p,d)},
    {part:6,tag:'retainer / removable spring bridge',at:[0,0,p.bridge],stage:0,explode:[0,0,p.ex*3],geos:[ring(d.outer,p.stem+d.c,p.lid,0,p)]}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${170+7*x}" y="${410-7*(z+h)}" width="${7*w}" height="${7*h}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){out+=rect(k<0?-p.bore-p.wall:p.bore,0,p.wall,p.height,'--p3');
      out+=rect(k<0?-d.outer:p.bore,d.floor-p.skin,d.outer-p.bore,p.skin,'--p3');
      out+=rect(k<0?-d.outer:d.go,d.floor,p.wall,p.depth,'--p3');
      out+=`<ellipse cx="${170+7*k*d.rc}" cy="${410-7*d.zc}" rx="${7*d.b/2}" ry="${7*d.h/2}" fill="var(--p5)"/>`;}
    out+=rect(-d.go+d.c,d.top,2*(d.go-d.c),p.lid,'--p4')+rect(-p.stem,d.top+p.lid,2*p.stem,p.bridge,'--p4');
    out+=rect(-d.outer,p.bridge,2*d.outer,p.lid,'--p7');
    for(let i=0;i<p.turns;i++)out+=`<path d="M ${170-7*p.springR} ${410-7*(d.top+p.lid+p.wire/2+i*d.pitch)} l ${14*p.springR} ${-7*d.pitch/2}" stroke="var(--p1)" stroke-width="${7*p.wire}"/>`;
    const path=p.s===1?[[d.outer+p.lead,d.zc+p.lead],[d.outer+p.lead,d.zc],[d.rc+d.b/2,d.zc]]:d.path;
    out+=`<polyline points="${path.map(([x,z])=>`${170+7*x},${410-7*z}`).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="8" y="18">Reverse ↓ + spring ↓ seat poppet; forward ↑ opens</text><text x="8" y="445">Spring pitch tightens as forward flow lifts poppet</text>';}
  Atlas.run({title:'Spring poppet check',eyebrow:'design-library / containment / spring-poppet-check',
    blurb:'A bought spring and reverse pressure return the poppet to its O-ring seat; forward lift compresses the visible helix.',
    meta:[['Row','C6-09'],['Reference','Swagelok C-series'],['Geometry','Trial coupon']],
    how:['Reverse pressure and the bought spring seat the poppet against an O-ring. Forward flow lifts it and shortens the spring, visibly tightening its pitch.',
      'Close approaches to .6, then compresses the ring. The elliptical section conserves area while touching the floor and lid; it never occupies the body.',
      'The trial 20% squeeze and calculated fill are not a gland-table selection. Width, depth and ring section expose the available rubber space.',
      'Print the body upright and poppet face down. Inspect layer seams, gland corners and the outer wall; use a bought compatible O-ring.',
      'Body --p3 Overture red PETG; lid --p4 Overture white PETG; seal --p5 Overture green PETG display proxy; path --p6 Anycubic clear PETG annotation; spring --p1 Overture black PETG proxy; bridge --p7 Anycubic grey PETG.'],
    public:{title:'A spring closes a poppet',eyebrow:'Moraine Works / containment / spring poppet check',
      blurb:'The section shows the spring, stem guide and squeezed seat ring.',meta:[['Reference','Swagelok C-series'],['Test','Proposed 1 m column, untested']],
      how:['Reverse pressure and the spring close the poppet. Forward lift shortens the spring and tightens its pitch.',
        'Close first approaches, then changes the ring section while conserving its area. Contact with both faces blocks the drawn route.',
        'The dimensions and squeeze are coupon choices; obtain a validated gland selection before manufacture.',
        'Print the body upright and poppet face down. Use a bought ring and inspect the sealing surfaces. Colours identify body, lid, seal and the water route.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach to .6, squeeze to 1.'},
      {key:'width',label:'Groove width',min:4,max:5,step:.1,affects:'all',note:'Changes free rubber space; retains the pressure-supporting outer wall.'},
      {key:'depth',label:'Groove depth',min:2.2,max:2.6,step:.1,affects:'all',note:'Sets closed ring height and squeeze.'},
      {key:'section',label:'Free ring section',min:2.8,max:3.1,step:.1,affects:'all',note:'Sets conserved rubber area.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % · ⚠trial; target '+d.target.toFixed(1)+' %',Math.abs(d.target-20)>.01?'warn':'ok'],
      ['Gland fill',d.fill.toFixed(1)+' % · ⚠trial',d.fill>85||d.b>p.width?'warn':'ok'],['Stretch','⚠0 % chosen','ok'],['Spring pitch',d.pitch.toFixed(2)+' mm; force unknown',d.pitch<=p.wire?'warn':'ok'],['Spring compression',(p.freeLength-d.springL).toFixed(2)+' mm · ⚠chosen preload',d.springL>p.freeLength?'warn':'ok'],
      ['Leak path',d.leak,'ok'],['Wall',d.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','1 m water column (proposed coupon), untested','warn']],
    works:{touch:[{a:'seal',b:'body',s:1},{a:'seal',b:'poppet face',s:1},{a:'spring /',b:'poppet face',s:1},{a:'spring /',b:'retainer /',s:1},{a:'retainer /',b:'body',s:1}],moves:['poppet face','spring /'],stays:['body']},
    parts:[{n:1,name:'Body and rectangular gland',tok:'--p3'},{n:2,name:'Lid face',tok:'--p4'},
      {n:3,name:'Bought O-ring',tok:'--p5'},{n:4,name:'Leak path annotation',tok:'--p6'},{n:5,name:'Bought compression spring',tok:'--p1'},{n:6,name:'Removable spring bridge',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,23],span:58,theta:-Math.PI/2,phi:1.0},elevation,elevationBox:'0 0 350 465'});
})();
