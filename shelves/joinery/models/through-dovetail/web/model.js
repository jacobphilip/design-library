/* M02 — two-tail through dovetail corner; INDEX A1-04 / A2-11. 2026-09-16.
 * Seed: catalogue brief. Choices: 20 x 40 x 60 boards, two equal tails,
 * 10 degree flanks and a 0.175 breadth fraction (7 mm neck). A 14 degree
 * flank at this short, thick coupon makes the outside half-pins too fragile.
 * Tail board lies along X, pin board along Y, common board height is Z.
 * Tail board inserts +Y, NOT along X through the dovetail undercut.
 * SELF-CHECK default: root neck 7.000; mouth neck 7.071; head 14.124; female widths
 * at the mouth / head stations 7.477 / 14.530; angled-face NORMAL gap 0.200. Flat shoulders
 * have 0.200 clearance in X and Y; outside half-pins 2.735 mm minimum.
 * FINAL SELF-CHECK — default and both ends of every slider (one changed at a time).
 * Each entry is male/female mm; angled entries are normal sections.
// … 25 more header lines (self-check sweep tables) moved to models/through-dovetail/HEADER-HISTORY.md — R1 2026-09-17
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

  const P={stock:20,width:40,member:60,tails:2,neckFraction:0.175,angle:10,clr:0.20,open:0,explode:32};
  function derive(P) {
    const slope=Math.tan(rad(P.angle)),sec=Math.hypot(1,slope),rootNeck=P.width*P.neckFraction,neck=rootNeck+2*P.clr*slope;
    const head=neck+2*P.stock*slope,offset=P.clr*sec,pitch=P.width/P.tails;
    const wall=(pitch-head-2*offset)/2;
    const checks=[pair('Neck · normal section',neck/sec,(neck+2*offset)/sec,P.clr),
      pair('Head · normal section',head/sec,(head+2*offset)/sec,P.clr)];
    const fit=fits(checks),valid=fit&&wall>0&&neck>0&&P.member>P.stock&&P.angle>0;
    return {slope,sec,rootNeck,neck,head,offset,pitch,wall,checks,fit,valid,
      glue:2*P.tails*P.stock*P.stock*sec,axis:valid?'+y tail board; reverse −y':'blocked: no sound pins'};
  }
  function layout(P,D) {
    if(!D.valid)return [];
    const tails=[],holes=[];
    for(let i=0;i<P.tails;i++) {
      const z=(i+0.5)*D.pitch,h=x=>D.neck/2+x*D.slope;
      tails.push(prism('xz',[[-P.clr,z-h(-P.clr)],[P.stock,z-h(P.stock)],
        [P.stock,z+h(P.stock)],[-P.clr,z+h(-P.clr)]],-P.stock,0));
      holes.push([[0,z-h(0)-D.offset],[P.stock,z-h(P.stock)-D.offset],
        [P.stock,z+h(P.stock)+D.offset],[0,z+h(0)+D.offset]]);
    }
    return [{part:1,tag:'tails',at:[0,-P.open,0],explode:[0,-P.explode,0],solids:[
      box(P.stock-P.member,-P.clr,-P.stock,0,0,P.width),...tails]},
    {part:2,tag:'pins',at:[0,0,0],explode:[0,0,0],solids:[
      box(0,P.stock,P.clr,P.member-P.stock,0,P.width),
      ...cut([rect(0,0,P.stock,P.width)],holes).map(p=>prism('xz',p,-P.stock,P.clr))]}];
  }
  const how=[
    '<b>A corner that resists pulling apart.</b> The wide tail ends resist withdrawal along the tail board. Glue and the rest of the box help resist racking; the corner can still separate along its assembly direction before gluing.',
    '<b>Assembly.</b> Bring the tail board in +y, square to the broad face of the pin board. Explode moves it back in −y. Trying to push it along x runs the heads into the undercut.',
    '<b>Cut it in pine.</b> Keep grain along each board’s length. Saw tails first, mark the pins from them, and keep the outside half-pins intact. This coupon uses 10° flanks so the short half-pins have useful width.',
    '<b>Print orientation.</b> Lay the tail board on its broad X–Z face, and the pin board on its broad Y–Z face. Keep perimeter roads running into the tail necks. Clean first-layer bulges from the mating faces; watch neck fracture and pin splitting.',
    '<b>Colour key.</b> Tail board --p3 = Overture red PETG; pin board --p4 = Overture white PETG. Two separate colours make the wide tails and the complementary half-pins visible on both outside faces.'
  ];
  Atlas.run({title:'Through Dovetail / Two Tails',eyebrow:'projects / shop / joinery-catalogue / through-dovetail',
    blurb:'A small box corner with two tails and three real pin spaces. The flank clearance is measured square to the slope.',
    meta:[['Catalogue','M02 · A1-04 / A2-11'],['Stock','20 × 40 × 60 mm'],['Tails','Two · 10° flanks']],how,
    public:{eyebrow:'Moraine Works / joinery / through dovetail',title:'Through Dovetail',
      blurb:'The flared ends of one board fit between the fingers of another, making a corner that resists being pulled apart. Separate the colours to see how the shapes match.',
      meta:[['Pieces','Tail board and pin board'],['Example','Two tails in a box corner']],how:[...how.slice(0,4),
        '<b>Follow the colours.</b> One colour carries the two tails; the other carries the matching pins. Separate prints make the insertion direction and the narrow necks easy to examine.']},
    params:P,controls:[slider('stock','Board thickness',16,24,1,'Also sets how far the tails pass through the pin board.'),
      slider('width','Board height',36,44,1,'Sets the spacing between the two tails.'),
      slider('member','Board length',60,80,1,'Adds length behind the corner.'),
      slider('neckFraction','Tail neck / board height',0.12,0.42,0.01,'Wider necks strengthen tails but remove pin material; impossible settings warn.',''),
      slider('angle','Dovetail flank angle',6,20,1,'Steeper flanks enlarge the heads and can erase the half-pins.','°'),
      slider('clr','Clearance per face',0,0.4,0.01,'True normal offset of the sloping faces; shoulders have the same gap.'),
      slider('open','Tail board withdrawal · view only',0,36,1,'Pulls along −y, the reverse of assembly.')],derive,
    readouts:(P,D)=>[...fitRows(P,D),['Neck / head at X stations',num(D.neck)+' / '+num(D.head)+' mm'],
      ['Shoulder gaps · x / y',num(P.clr)+' / '+num(P.clr)+' mm']],
    parts:[{n:1,name:'Tail board',dims:'Two flared tails',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Pin board',dims:'One centre pin and two half-pins',qty:1,status:'design',tok:'--p4'}],
    pieces:(P,D)=>meshPieces(layout(P,D)),view:P=>({center:[P.stock-P.member/2,P.member/2-P.stock,P.width/2],span:P.member+P.stock,theta:-0.8,phi:0.95}),
    elevation:(svg,P,D)=>draw(svg,[{polys:section(layout(P,D),1,-P.stock/2-P.open/2),label:'X–Z SECTION · TWO TAILS / THREE PINS'},
      {polys:section(layout(P,D),2,P.width/(2*P.tails)),label:'PLAN THROUGH ONE TAIL · INSERT +y'}]),
    elevationBox:'0 0 110 150',debug:{layout,vertices,derive}
  });
})();
