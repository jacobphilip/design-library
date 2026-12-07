/* M01 — wedged through mortise and tenon; INDEX A1-03 / A2-08. 2026-09-16.
 * Seed: catalogue brief, no project-specific tenon. Choices: 20 x 40 stock,
 * 60 mm members; 40% tenon thickness and 70% breadth; two blunt tapered wedges.
 * This is a loose dry-fit teaching state: kerfs are already relieved to the wedge
 * shape. Driving wedges further to spread wood is NOT simulated or claimed as a
 * locked PETG fit. The clearance is real; grain would run along the tenon in X.
 * Wedges share --p5 as the specified third part (qty 2), separate printed pieces.
 * SELF-CHECK default: tenon 28 x 8; mortise 28.4 x 8.4; 0.20 per face.
 * Wedges 2 -> 3 thick, 7.6 wide; kerf 2.400 -> 3.400 normal-offset envelope,
 * 8.0 wide; wedge-tip end gap 0.20; minimum section 2.0 mm at a blunt wedge tip (main mortise cheeks 5.8 mm).
 * Exact kerf face offset uses sqrt(1+slope^2), not a vertical-only allowance.
// … 27 more header lines (self-check sweep tables) moved to models/wedged-through-tenon/HEADER-HISTORY.md — R1 2026-09-17
 */
(function () {
  const A = Atlas, rad = x => x * Math.PI / 180;
  const rect = (x0,y0,x1,y1) => [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const area = p => Math.abs(p.reduce((s,a,i) => {const b=p[(i+1)%p.length]; return s+a[0]*b[1]-a[1]*b[0];},0))/2;
  function half(p,f) {
    const q=[];
    for(let i=0;i<p.length;i++) {
      const a=p[i],b=p[(i+1)%p.length],fa=f(a),fb=f(b);
      if(fa>=-1e-9) q.push(a);
      if((fa>1e-9&&fb< -1e-9)||(fa< -1e-9&&fb>1e-9)) {
        const t=fa/(fa-fb); q.push(a.map((v,j)=>v+t*(b[j]-v)));
      }
    }
    return q.filter((v,i)=>!i||Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1])>1e-8);
  }
  // Analytic planar clipping: emit the material on each side of a void. No CSG,
  // dark inserts or Shape.holes, including where a socket meets an outside edge.
  function subtract(p,c) {
    if(!p.length)return [];
    const outside=[0,1].some(k=>Math.max(...p.map(v=>v[k]))<Math.min(...c.map(v=>v[k]))-1e-9||
      Math.max(...c.map(v=>v[k]))<Math.min(...p.map(v=>v[k]))-1e-9);
    if(outside)return [p];
    let overlap=p;
    for(let i=0;i<c.length&&overlap.length;i++) {
      const a=c[i],b=c[(i+1)%c.length];
      overlap=half(overlap,v=>(b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]));
    }
    if(overlap.length<3||area(overlap)<1e-8)return [p];
    const out=[]; let inside=p;
    for(let i=0;i<c.length&&inside.length;i++) {
      const a=c[i],b=c[(i+1)%c.length],f=v=>(b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]);
      const q=half(inside,v=>-f(v)); if(q.length>=3&&area(q)>1e-8)out.push(q);
      inside=half(inside,f);
    }
    return out;
  }
  const cut = (pp,cc) => cc.reduce((out,c)=>out.flatMap(p=>subtract(p,c)),pp);
  const prism = (plane,p,lo,hi) => ({plane,p,lo,hi});
  const box = (x0,x1,y0,y1,z0,z1) => ({...prism('xy',rect(x0,y0,x1,y1),z0,z1),box:[x0,x1,y0,y1,z0,z1]});
  function geometry(s) {
    if(s.box) {const [a,b,c,d,e,f]=s.box; return A.cube(b-a,d-c,f-e,a,c,e);}
    const g=A.extrude(A.poly(s.p),s.hi-s.lo,0);
    if(s.plane==='xy')return g.translate(0,0,s.lo);
    if(s.plane==='xz')return g.rotateX(Math.PI/2).translate(0,s.hi,0);
    return g.rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(s.lo,0,0);
  }
  const meshPieces = pp => pp.map(({solids,...s})=>({...s,geos:solids.filter(v=>v.hi-v.lo>1e-8&&area(v.p)>1e-8).map(geometry)}));
  const num = (n,d=2) => n.toFixed(d);
  const slider = (key,label,min,max,step,note,unit=' mm') => ({key,label,min,max,step,note,unit,affects:'all'});
  const pair = (label,male,female,clearance) => ({label,male,female,clearance,gap:(female-male)/2});
  const fits = checks => checks.every(c=>Number.isFinite(c.gap)&&c.gap>=c.clearance-1e-8);
  function fitRows(P,D) {
    return [['Fit per face',num(P.clr)+' mm',D.fit?'ok':'warn'],
      ...D.checks.map(c=>[c.label,`${num(c.male)} → ${num(c.female)} mm; ${num(c.gap)} / face`,c.gap>=c.clearance-1e-8?'ok':'warn']),
      ['Remaining wall',num(D.wall)+' mm',D.wall<3?'warn':'ok'],
      [D.glueLabel||'Glue area · nominal mating faces',num(D.glue,0)+' mm²'],
      ['Assembles along',D.axis,D.valid?'ok':'warn'],
      ['Geometry',D.valid?'coherent':'incoherent — adjust the warning parameter',D.valid?'ok':'warn']];
  }
  function vertices(s) {
    return [s.lo,s.hi].flatMap(h=>s.p.map(([a,b])=>s.plane==='xy'?[a,b,h]:s.plane==='xz'?[a,h,b]:[h,a,b]));
  }
  // A section really intersects each prism; it is not a silhouette of hidden solids.
  function section(pp,axis,value) {
    const axes=[0,1,2].filter(n=>n!==axis),out=[];
    for(const part of pp)for(const s of part.solids) {
      const v=vertices(s).map(q=>q.map((a,i)=>a+part.at[i])),n=s.p.length,edges=[];
      for(let i=0;i<n;i++)edges.push([i,(i+1)%n],[i+n,(i+1)%n+n],[i,i+n]);
      const pts=[];
      for(const [i,j]of edges) {
        const a=v[i],b=v[j],da=a[axis]-value,db=b[axis]-value;
        if(Math.abs(da)<1e-8)pts.push(axes.map(k=>a[k]));
        if(da*db<0) {const t=da/(da-db);pts.push(axes.map(k=>a[k]+t*(b[k]-a[k])));}
      }
      const unique=pts.filter((a,i)=>!pts.slice(0,i).some(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-7));
      if(unique.length<3)continue;
      const center=unique.reduce((a,b)=>[a[0]+b[0]/unique.length,a[1]+b[1]/unique.length],[0,0]);
      unique.sort((a,b)=>Math.atan2(a[1]-center[1],a[0]-center[0])-Math.atan2(b[1]-center[1],b[0]-center[0]));
      if(area(unique)>1e-8)out.push({part:part.part,p:unique});
    }
    return out;
  }
  function draw(svg,panels) {
    const tok=['--p3','--p4','--p5','--p6','--p1','--p7'];
    let y=0,html='',width=0;
    for(const {polys,label}of panels) {
      const pts=polys.flatMap(s=>s.p); if(!pts.length)continue;
      const x0=Math.min(...pts.map(v=>v[0])),x1=Math.max(...pts.map(v=>v[0]));
      const z0=Math.min(...pts.map(v=>v[1])),z1=Math.max(...pts.map(v=>v[1]));
      html+=`<text x="0" y="${y+4}" font-size="3.1" fill="var(--ink)">${label}</text>`;
      html+=polys.map(s=>`<polygon points="${s.p.map(([x,z])=>`${x-x0+3},${y+10+z1-z}`).join(' ')}" fill="var(${tok[s.part-1]})" stroke="var(--ink)" stroke-width="0.12"/>`).join('');
      width=Math.max(width,x1-x0+6,label.length*1.8); y+=z1-z0+17;
    }
    svg.setAttribute('viewBox',`0 0 ${Math.max(width,90)} ${Math.max(y,25)}`);
    svg.innerHTML=html||'<text x="2" y="10" font-size="4" fill="var(--ink)">Incoherent dimensions — adjust sliders.</text>';
  }

  const P={stock:20,width:40,member:60,fraction:0.4,breadth:0.7,proud:2,
    kerfDepth:12,wedgeTip:2,wedgeHead:3,wedgePitch:14,clr:0.20,open:0,explode:34};
  function derive(P) {
    const t=P.stock*P.fraction,w=P.width*P.breadth,len=P.stock+P.proud;
    const x0=len-P.kerfDepth+P.clr,x1=len-P.clr,k=(P.wedgeHead-P.wedgeTip)/(2*(x1-x0));
    const off=P.clr*Math.sqrt(1+k*k),kw=P.wedgeHead+2*off;
    const wall=Math.min((P.stock-t-2*P.clr)/2,(P.member-w-2*P.clr)/2,
      (w-P.wedgePitch-kw)/2,P.wedgePitch-kw,P.wedgeTip,t-2*P.clr);
    const checks=[pair('Tenon breadth',w,w+2*P.clr,P.clr),pair('Tenon thickness',t,t+2*P.clr,P.clr),
      pair('Wedge width',t-2*P.clr,t,P.clr),pair('Wedge head · normal',P.wedgeHead/Math.sqrt(1+k*k),kw/Math.sqrt(1+k*k),P.clr)];
    const fit=fits(checks),valid=fit&&wall>0&&P.member>len&&P.kerfDepth>2*P.clr&&P.wedgeHead>=P.wedgeTip;
    const cutFrom=Math.max(0,x0-P.clr),cutTo=Math.min(P.stock,len);
    const kerfWidth=x=>P.wedgeTip+2*k*(x-x0)+2*off;
    const lost=Math.max(0,cutTo-cutFrom)*(kerfWidth(cutFrom)+kerfWidth(cutTo))/2;
    return {t,w,len,x0,x1,k,off,kw,wall,checks,fit,valid,neck:t,fraction:t/P.stock,
      glue:2*P.stock*(w+t)-4*lost,axis:valid?'+x tenon; then −x wedges':'blocked dimensions'};
  }
  function layout(P,D) {
    const out=[],put=(part,tag,solids,at,explode)=>out.push({part,tag,solids,at,explode});
    if(!D.valid)return out;
    const holes=[],wedges=[];
    for(const y of [-P.wedgePitch/2,P.wedgePitch/2]) {
      const h=x=>P.wedgeTip/2+D.k*(x-D.x0);
      holes.push([[D.x0-P.clr,y-h(D.x0-P.clr)-D.off],[D.len,y-h(D.len)-D.off],
        [D.len,y+h(D.len)+D.off],[D.x0-P.clr,y+h(D.x0-P.clr)+D.off]]);
      wedges.push(prism('xy',[[D.x0,y-P.wedgeTip/2],[D.x1,y-P.wedgeHead/2],
        [D.x1,y+P.wedgeHead/2],[D.x0,y+P.wedgeTip/2]],(P.stock-D.t)/2+P.clr,(P.stock+D.t)/2-P.clr));
    }
    const tenon=[box(D.len-P.member,-P.clr,-P.width/2,P.width/2,0,P.stock),
      ...cut([rect(-P.clr,-D.w/2,D.len,D.w/2)],holes).map(p=>prism('xy',p,(P.stock-D.t)/2,(P.stock+D.t)/2))];
    const my=(D.w+2*P.clr)/2,mz=(P.stock-D.t)/2-P.clr;
    const mortise=[box(0,P.stock,-P.member/2,-my,0,P.stock),box(0,P.stock,my,P.member/2,0,P.stock),
      box(0,P.stock,-my,my,0,mz),box(0,P.stock,-my,my,P.stock-mz,P.stock)];
    put(1,'tenon',tenon,[-P.open,0,0],[-P.explode,0,0]);
    put(2,'mortise',mortise,[0,0,0],[0,0,0]);
    wedges.forEach((s,i)=>put(3,'wedge '+(i+1),[s],[P.open,0,0],[P.explode,0,0]));
    return out;
  }
  const how=[
    '<b>Frame joint.</b> The shoulders take compression and the tenon takes shear. In wood, driven wedges spread the end to resist withdrawal. This loose teaching fit does not model that spreading or promise a locked plastic joint.',
    '<b>Assembly.</b> Push the tenon in +x through the open mortise, then push both wedges in −x from the proud end. Explode reverses those axes; the wedges move away from their kerfs as the tenon backs out.',
    '<b>Cut it in pine.</b> Run grain along the tenon. Keep the kerfs short of its root and orient the wedging force along the mortise member, so driving does not split its narrow cheeks. Tune a wood push fit on scrap.',
    '<b>Print orientation.</b> Put the broad X–Y face of each main member on the bed; lay each wedge on its broad face. Inspect the kerf roots and the tenon shoulder for weak layer adhesion and remove elephant’s foot before fitting.',
    '<b>Colour key.</b> Tenon --p3 = Overture red PETG; mortise --p4 = Overture white PETG; both wedges --p5 = Anycubic translucent purple PETG. The third colour lets you follow exactly what enters each kerf.'
  ];
  Atlas.run({title:'Wedged Through Tenon',eyebrow:'projects / shop / joinery-catalogue / wedged-through-tenon',
    blurb:'One through tenon, one open mortise, two loose wedges. Pull the assembly apart to see the shoulders, cheeks and relieved kerfs.',
    meta:[['Catalogue','M01 · A1-03 / A2-08'],['Stock','20 × 40 mm · 60 mm members'],['State','Dry fit; wood spreading omitted']],how,
    public:{eyebrow:'Moraine Works / joinery / wedged through tenon',title:'Wedged Through Tenon',
      blurb:'A narrow tongue passes through a second piece and accepts two wedges. The colours show where the wood would spread to keep a frame together.',
      meta:[['Pieces','Two members and two wedges'],['Study','A loose assembly before the wedges are driven']],how:[...how.slice(0,4),
        '<b>Follow the colours.</b> One member carries the tongue, the other surrounds it, and a third colour picks out both wedges. Print the pieces separately to make the fit easy to inspect.']},
    params:P,controls:[slider('stock','Stock thickness',16,24,1,'Sets member thickness and mortise depth.'),
      slider('width','Rail breadth',32,44,1,'Leaves more wood outside the two kerfs.'),
      slider('member','Member length',60,80,1,'Length of each coupon member including the tenon.'),
      slider('fraction','Tenon thickness fraction',0.25,1.05,0.05,'Above the stock thickness the joint is incoherent; thin mortise cheeks warn.',''),
      slider('wedgeHead','Wedge head thickness',2,4,0.1,'Changes the taper; both kerfs follow the actual normal offset.'),
      slider('clr','Clearance per face',0,0.4,0.01,'Adds twice this amount to each paired opening.'),
      slider('open','Pull apart · view only',0,40,1,'Tenon moves −x and wedges +x; dimensions stay unchanged.')],
    derive,readouts:(P,D)=>[...fitRows(P,D),['Tenon fraction',num(D.fraction*100,0)+'%'],
      ['Kerf-tip end gap',num(P.clr)+' mm'],['Lock state','loose dry fit; no elastic spreading']],
    parts:[{n:1,name:'Tenon piece',dims:'Shoulders and two relieved kerfs',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Mortise piece',dims:'Four walls around a through opening',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'Wedge',dims:'Two blunt tapers; loose teaching fit',qty:2,status:'design',tok:'--p5'}],
    pieces:(P,D)=>meshPieces(layout(P,D)),view:P=>({center:[P.proud-P.member/2+P.stock,0,P.stock/2],span:P.member+P.stock,theta:-0.8,phi:0.75}),
    elevation:(svg,P,D)=>draw(svg,[{polys:section(layout(P,D),2,P.stock/2),label:'PLAN THROUGH BOTH KERFS · +x tenon / −x wedges'}]),
    elevationBox:'0 0 100 90',debug:{layout,vertices,derive}
  });
})();
