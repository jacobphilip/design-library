/* M03 — stopped sliding dovetail; INDEX A1-05 / A2-12. 2026-09-16.
 * Seed: floating-bed v2 README (recorded f59f9c2): 3/4 inch deep x
 * 5 1/4 inch tall, 14 degrees, lowered from above, 1 1/2 inch horns.
 * The current README preserves the v2 history but has removed its detail table.
 * Choices: scale those three seed dimensions to 1/4 (4.7625 x 33.3375,
 * horn 9.525 mm). Use 20 x 40 coupon stock and 60 mm members, a 10 mm
 * neck, a 12 mm bottom stop, and an OPEN TOP entry. A closed upper stop
 * would contradict the required drop-in motion; this socket is stopped at
 * its bottom and blind in depth, with two intact lateral horns.
 * SELF-CHECK: neck 10.000 / socket 10.412 at x=0; head 12.375 / 12.787
 * at x=4.7625; sloping NORMAL face gaps 0.200; rear and floor gaps 0.200;
// … 32 more header lines (self-check sweep tables) moved to models/stopped-sliding-dovetail/HEADER-HISTORY.md — R1 2026-09-17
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

  const P={stock:20,width:40,member:60,railHeight:40,neck:10,angle:14,
    inch:25.4,seedDepth:0.75,seedHeight:5.25,seedHorn:1.5,scale:0.25,
    stop:12,clr:0.20,open:0,explode:54};
  function derive(P) {
    const depth=P.seedDepth*P.inch*P.scale,height=P.seedHeight*P.inch*P.scale;
    const horn=P.seedHorn*P.inch*P.scale,slope=Math.tan(rad(P.angle)),sec=Math.hypot(1,slope),off=P.clr*sec;
    const head=P.neck+2*depth*slope,back=depth+P.clr;
    const cy=-P.width/2+horn+head/2+off+P.clr*slope;
    const farHorn=P.width-(head+2*off+2*P.clr*slope)-horn;
    const z0=P.stop+P.clr,z1=z0+height,railZ=(z0+z1-P.railHeight)/2;
    const wall=Math.min(P.stock-back,horn,farHorn,P.stop,P.neck,(P.railHeight-height)/2);
    const checks=[pair('Neck · normal section',P.neck/sec,(P.neck+2*off)/sec,P.clr),
      pair('Head · normal section',head/sec,(head+2*off)/sec,P.clr)];
    const fit=fits(checks),entry=P.member-z1;
    const valid=fit&&wall>0&&entry>=P.clr&&railZ>=0&&P.railHeight>=height&&P.member>depth;
    return {depth,height,horn,farHorn,slope,sec,off,head,back,cy,z0,z1,railZ,wall,checks,fit,valid,
      neck:P.neck,entry,release:Math.max(P.explode,P.member-z0+P.stock/2),rearGap:back-depth,floorGap:z0-P.stop,glue:2*height*depth*sec+head*height,
      axis:valid?'−z from the open top; stop below':'blocked: pin/stop outside stock'};
  }
  function layout(P,D) {
    if(!D.valid)return [];
    const h=x=>P.neck/2+x*D.slope,tail=[[-P.clr,D.cy-h(-P.clr)],[D.depth,D.cy-h(D.depth)],
      [D.depth,D.cy+h(D.depth)],[-P.clr,D.cy+h(-P.clr)]];
    const socket=[[0,D.cy-h(0)-D.off],[D.back,D.cy-h(D.back)-D.off],
      [D.back,D.cy+h(D.back)+D.off],[0,D.cy+h(0)+D.off]];
    return [{part:1,tag:'rail',at:[0,0,P.open],explode:[0,0,D.release],solids:[
      box(D.depth-P.member,-P.clr,D.cy-P.stock/2,D.cy+P.stock/2,D.railZ,D.railZ+P.railHeight),
      prism('xy',tail,D.z0,D.z1)]},
    {part:2,tag:'socket',at:[0,0,0],explode:[0,0,0],solids:[box(0,P.stock,-P.width/2,P.width/2,0,P.stop),
      ...cut([rect(0,-P.width/2,P.stock,P.width/2)],[socket]).map(p=>prism('xy',p,P.stop,P.member))]}];
  }
  const how=[
    '<b>Keep a rail from pulling out.</b> The dovetail flanks resist withdrawal in x, the horns retain the sides, and the lower stop takes downward bearing. The rail is free to lift out; this joint does not resist uplift by itself.',
    '<b>Assembly.</b> Align the pin above the post and lower it in −z through the open top. Its bottom stops above the socket floor by the selected clearance. Explode lifts it straight up. A closed top would make this assembly impossible.',
    '<b>Cut it in pine.</b> This is the bed v2 idea at quarter scale: ¾″ × 5¼″ and 1½″ horns become 4.7625 × 33.3375 mm and 9.525 mm. Grain follows each member’s length. Leave the horns intact and trial the 14° cutter on scrap.',
    '<b>Print orientation.</b> Lay the rail on a broad X–Z face; print the post on its bottom Z face with the entry upwards. Watch layer adhesion across the pin neck and the small overhangs of the socket lips; remove seam blobs before sliding.',
    '<b>Colour key.</b> Pin / rail --p3 = Overture green PETG; socket / post --p4 = Anycubic translucent clear PETG. Clear makes the blind back and the lower stop easier to inspect with the green pin seated.'
  ];
  Atlas.run({title:'Stopped Sliding Dovetail',eyebrow:'projects / shop / joinery-catalogue / stopped-sliding-dovetail',
    blurb:'The bed’s 14° rail joint at coupon scale: a blind socket, a bottom stop and intact horns, with a real entry from above.',
    meta:[['Catalogue','M03 · A1-05 / A2-12'],['Seed','Floating bed v2 · quarter scale'],['Entry','Open top · lower stop']],how,
    public:{eyebrow:'Moraine Works / joinery / stopped sliding dovetail',title:'Stopped Sliding Dovetail',
      blurb:'A flared rail end slides down into a matching channel. The channel has a floor to support the rail and solid sides to keep it from pulling away.',
      meta:[['Pieces','Rail and socket post'],['Profile','14° · open above, stopped below']],
      how:[how[0],how[1],'<b>Wood.</b> Keep grain along each member and leave solid material beside the socket. Fit a scrap first; the flanks need a smooth sliding fit.',how[3],
        '<b>Follow the colours.</b> One colour is the rail; the post is drawn translucent. Separate prints let you watch the pin reach the lower stop.']},
    params:P,controls:[slider('stock','Stock thickness',16,24,1,'Leaves the blind back behind the dovetail.'),
      slider('width','Socket stock breadth',32,48,1,'Changes the far horn; the seed sets the near horn.'),
      slider('member','Member length',60,80,1,'Adds height above the socket and length behind the rail.'),
      slider('scale','Seed scale',0.2,0.28,0.01,'Scales depth, height and horn together; fit clearance stays in millimetres.','×'),
      slider('neck','Pin neck width',6,16,0.5,'Wider necks reduce wood beside the socket.'),
      slider('angle','Dovetail angle',8,24,1,'Changes the flare; the female follows a normal offset.','°'),
      slider('stop','Bottom stop height',6,30,1,'Moves the seated rail up; a pin above the post warns.'),
      slider('clr','Clearance per face',0,0.4,0.01,'Flanks, rear wall, rail shoulder and bottom stop all follow this gap.'),
      slider('open','Rail lift · view only',0,60,1,'Raises the rail along the real vertical slide.')],derive,
    readouts:(P,D)=>[...fitRows(P,D),['Depth / pin height',num(D.depth,4)+' / '+num(D.height,4)+' mm'],
      ['Neck / head',num(D.neck)+' / '+num(D.head)+' mm'],['Rear / floor gap',num(D.rearGap)+' / '+num(D.floorGap)+' mm'],
      ['Near / far horn',num(D.horn)+' / '+num(D.farHorn)+' mm'],['Open entry above pin',num(D.entry)+' mm',D.entry>=P.clr?'ok':'warn']],
    parts:[{n:1,name:'Pin / rail',dims:'14° flared end, grain along rail',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Socket / post',dims:'Blind back, lower stop, two horns',qty:1,status:'design',tok:'--p4',opacity:0.72}],
    pieces:(P,D)=>meshPieces(layout(P,D)),view:P=>({center:[-P.stock/2,0,P.member/2],span:1.25*Math.hypot(P.member+P.stock,P.width,P.member),theta:-2.2,phi:0.9}),
    elevation:(svg,P,D)=>draw(svg,[{polys:section(layout(P,D),2,(D.z0+D.z1)/2),label:'PLAN · FLARED PIN AND BOTH HORNS'},
      {polys:section(layout(P,D),1,D.cy),label:'VERTICAL SECTION · OPEN TOP / BOTTOM STOP'}]),
    elevationBox:'0 0 110 160',debug:{layout,vertices,derive}
  });
})();
