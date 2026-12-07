/* M05 — round puzzle tab over a lap; INDEX A5-01. 2026-09-16.
 * Seed: laptop-cooling-pad/DESIGN.md and cad/cooling_pad.scad, pz_raw /
 * pz_tab_2d: head 14, nominal neck 8, centre 5, depth 12, root fillet 1.4,
 * root behind seam 3, lap 6 x 1.6; ROUND offset(r), never mitred delta.
 * Choices: scale the seed features 1.25x to make the 1.6 mm lap a 2 mm
 * minimum wall; keep clearance unscaled. 20 x 40 stock, 60 mm members;
 * assembled length 105 mm. Lap is a shallow under-leaf below the puzzle,
 * not half of the full stock height. Both original numbers and scale are params.
 * Circular head and root fillets are sampled; female is a ROUND Minkowski
 * expansion of the same convex fragments. Tangent circumscription guarantees
 * at least clr, including joins; there are no touching-contour holes.
// … 36 more header lines (self-check sweep tables) moved to models/puzzle-tab-lapped/HEADER-HISTORY.md — R1 2026-09-17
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

  const P={stock:20,width:40,member:60,seedHead:14,seedNeck:8,seedCenter:5,
    seedFillet:1.4,seedRoot:3,seedLap:6,seedLeaf:1.6,scale:1.25,
    circleSteps:64,filletSteps:8,roundStep:11.25,neckSamples:512,clr:0.20,open:0,explode:28};
  const ccw=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0];},0)<0?p.slice().reverse():p;
  function roundOffset(p,r,roundStep) {
    if(!r)return p;
    const out=[];
    for(let i=0;i<p.length;i++) {
      const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];
      const t0=Math.atan2(-(b[0]-a[0]),b[1]-a[1]);
      let t1=Math.atan2(-(c[0]-b[0]),c[1]-b[1]);while(t1<t0-1e-9)t1+=2*Math.PI;
      const n=Math.max(1,Math.ceil((t1-t0)/rad(roundStep))),dt=(t1-t0)/n;
      out.push([b[0]+r*Math.cos(t0),b[1]+r*Math.sin(t0)]);
      for(let j=0;j<n;j++) {const t=t0+(j+0.5)*dt,k=r/Math.cos(dt/2);out.push([b[0]+k*Math.cos(t),b[1]+k*Math.sin(t)]);}
      out.push([b[0]+r*Math.cos(t1),b[1]+r*Math.sin(t1)]);
    }
    return out;
  }
  function tab(P,D) {
    const out=[rect(-D.root,-D.nominalNeck/2,D.center,D.nominalNeck/2),
      Array.from({length:P.circleSteps},(_,i)=>[D.center+D.head/2*Math.cos(i*2*Math.PI/P.circleSteps),D.head/2*Math.sin(i*2*Math.PI/P.circleSteps)])];
    for(const sign of [-1,1])for(let i=0;i<P.filletSteps;i++) {
      const arc=j=>{const t=-Math.PI/2-j*Math.PI/(2*P.filletSteps);return [D.fillet+D.fillet*Math.cos(t),sign*(D.nominalNeck/2+D.fillet+D.fillet*Math.sin(t))];};
      out.push(ccw([[0,sign*D.nominalNeck/2],arc(i),arc(i+1)]));
    }
    return out.filter(p=>area(p)>1e-8);
  }
  function derive(P) {
    const D={head:P.seedHead*P.scale,nominalNeck:P.seedNeck*P.scale,center:P.seedCenter*P.scale,
      fillet:P.seedFillet*P.scale,root:P.seedRoot*P.scale,lap:P.seedLap*P.scale,leaf:P.seedLeaf*P.scale};
    D.depth=D.center+D.head/2;D.socket=tab(P,D).map(p=>roundOffset(p,P.clr,P.roundStep));
    const points=D.socket.flat(),ys=points.map(p=>p[1]);D.socketHead=Math.max(...ys)-Math.min(...ys);
    const raw=tab(P,D);
    const neckAt=x=> {
      const yy=[];
      for(const p of raw)for(let i=0;i<p.length;i++) {
        const a=p[i],b=p[(i+1)%p.length];
        if(Math.abs(a[0]-x)<1e-9)yy.push(a[1]);
        if((a[0]-x)*(b[0]-x)<0)yy.push(a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]));
      }
      return Math.max(...yy)-Math.min(...yy);
    };
    D.neck=Math.min(...Array.from({length:P.neckSamples+1},(_,i)=>neckAt(D.center*i/P.neckSamples)));
    D.rebate=D.leaf+2*P.clr;
    D.wall=Math.min(D.leaf,(P.width-D.socketHead)/2,P.stock-D.rebate,D.neck,P.member-D.depth-P.clr);
    D.checks=[pair('Head envelope',D.head,D.socketHead,P.clr),pair('Lap leaf / rebate',D.leaf,D.rebate,P.clr)];
    D.fit=fits(D.checks);D.valid=D.fit&&D.wall>0&&D.head>D.nominalNeck&&D.root>P.clr&&D.lap<D.depth&&D.center>0;
    D.glue=cut([rect(0,-P.width/2,D.lap,P.width/2)],D.socket).reduce((sum,p)=>sum+area(p),0);D.axis=D.valid?'−z tile B onto tile A; lift +z to release':'blocked tab/lap dimensions';
    return D;
  }
  function union(pp) {const out=[];for(const p of pp)out.push(...cut([p],out));return out;}
  function layout(P,D) {
    if(!D.valid)return [];
    const left=D.depth-P.member,raw=tab(P,D),base=rect(left,-P.width/2,-P.clr,P.width/2);
    const female=cut([rect(0,-P.width/2,P.member,P.width/2)],D.socket);
    const bottom=cut([rect(D.lap+P.clr,-P.width/2,P.member,P.width/2)],D.socket);
    return [{part:1,tag:'tile A',at:[0,0,0],explode:[0,0,0],solids:[
      prism('xy',base,0,D.rebate),box(-P.clr,D.lap,-P.width/2,P.width/2,P.clr,D.leaf+P.clr),
      ...union([base,...raw]).map(p=>prism('xy',p,D.rebate,P.stock))]},
    {part:2,tag:'tile B',at:[0,0,P.open],explode:[0,0,P.explode],solids:[
      ...bottom.map(p=>prism('xy',p,0,D.rebate)),
      ...female.map(p=>prism('xy',p,D.rebate,P.stock))]}];
  }
  const how=[
    '<b>A tile seam.</b> The round head resists in-plane separation. The under-lap keeps tile B from stepping down relative to A and adds glue area. B can still lift out in +z; a lap alone is not a lock against peel.',
    '<b>Assembly.</b> Keep tile A flat and lower tile B over the puzzle in −z onto the rebate. Explode lifts B straight up. Pushing the round head sideways through the narrower mouth is not an assembly route.',
    '<b>The seed.</b> The cooling-pad tab was head 14, neck 8, depth 12, with a 6 × 1.6 mm lap and round clearance offset. Here those features are 1.25× so the lap is 2 mm thick. The round head overlaps the nominal neck; the readout also gives the exposed neck.',
    '<b>Cut or print.</b> Pine grain should run into the neck, not across it. Print A with its large bottom face down and B with its broad top face down so the rebate stays open. Watch neck fracture, layer peel at the lap root and first-layer bulges inside the socket.',
    '<b>Colour key.</b> Tile A --p3 = Overture green PETG; tile B --p4 = Anycubic translucent clear PETG. Green shows the tab and lower leaf through the clear receiving tile; separate prints expose the round clearance band.'
  ];
  Atlas.run({title:'Puzzle Tab / Lapped',eyebrow:'projects / shop / joinery-catalogue / puzzle-tab-lapped',
    blurb:'The cooling pad’s round puzzle tab with a supporting lap below it. Seed features are enlarged 1.25× to keep the thinnest leaf at 2 mm.',
    meta:[['Catalogue','M05 · A5-01'],['Seed','Cooling pad · round offset'],['Coupon','20 × 40 section · 105 mm assembled']],how,
    public:{eyebrow:'Moraine Works / joinery / lapped puzzle tab',title:'Lapped Puzzle Tab',
      blurb:'A jigsaw-shaped tab joins two tiles. A shelf beneath the seam keeps them level and gives glue somewhere to work, while the round head keeps the seam from pulling open sideways.',
      meta:[['Pieces','Tab tile and receiving tile'],['Features','Round head and supporting lap']],
      how:[how[0],how[1],'<b>Feature sizes.</b> The round head is 17.5 mm across and the lower leaf is 2 mm thick. Clearance is measured from the same rounded outline on both parts.',how[3],
        '<b>Follow the colours.</b> One colour carries the tab and the lower leaf; the other carries their matching openings. Print separately to inspect the overlapping seam.']},
    params:P,controls:[slider('stock','Tile thickness',12,24,1,'Leaves material above the shallow under-lap.'),
      slider('width','Tile breadth',32,48,1,'Leaves material beside the round socket.'),
      slider('member','Member length',60,80,1,'Each tile includes the tab or socket in this length.'),
      slider('scale','Seed feature scale',1,1.5,0.05,'Scales head, neck, root fillet and lap together; the original 1.6 mm leaf warns.','×'),
      slider('seedHead','Head before scale',12,18,0.5,'Enlarges the retaining head; the socket follows a round offset.'),
      slider('seedNeck','Nominal neck before scale',6,16,0.5,'Controls the root rectangle; a neck at least as wide as the head is incoherent.'),
      slider('seedLeaf','Lap leaf before scale',1.6,18,0.2,'Controls the under-leaf; a rebate deeper than the stock warns.'),
      slider('clr','Clearance per face',0,0.4,0.01,'Round expansion of the socket; rebate height is leaf plus twice this gap.'),
      slider('open','Receiving tile lift · view only',0,32,1,'Lifts tile B along +z out of both features.')],derive,
    readouts:(P,D)=>[...fitRows(P,D),['Nominal / sampled exposed neck',num(D.nominalNeck)+' / '+num(D.neck)+' mm'],
      ['Tab depth',num(D.depth)+' mm'],['Lap length / leaf',num(D.lap)+' / '+num(D.leaf)+' mm'],
      ['Straight seam / lap-end gap',num(P.clr)+' / '+num(P.clr)+' mm'],['Lap upper / lower gap',num(P.clr)+' / '+num(P.clr)+' mm']],
    parts:[{n:1,name:'Tile A',dims:'Round tab and lower lap leaf',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Tile B',dims:'Round-offset socket and lap rebate',qty:1,status:'design',tok:'--p4'}],
    pieces:(P,D)=>meshPieces(layout(P,D)),view:(P,D)=>({center:[D.depth/2,0,P.stock/2],span:2*P.member-D.depth+P.stock/2,theta:-1.0,phi:0.65}),
    elevation:(svg,P,D)=>draw(svg,[{polys:section(layout(P,D),2,(D.rebate+P.stock)/2),label:'PLAN ABOVE LAP · ROUND HEAD AND MATCHING SOCKET'},
      {polys:section(layout(P,D),1,0),label:'SECTION THROUGH HEAD · LOWER LAP / OPEN REBATE'}]),
    elevationBox:'0 0 125 105',debug:{layout,vertices,derive,tab,roundOffset}
  });
})();
