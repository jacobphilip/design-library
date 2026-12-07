/* M06 — barbed post in a stepped mortise; INDEX A5-03. 2026-09-16.
 * Seed: water-scrubber README findings 23–24 and cad/water-scrubber.scad:
 * 10 post, 4 slot, two 3 mm arms, 20 flex length, 1.2 barbs; first 3 mm
 * of the 6 mm plate is 10.4 square, then a 13.2 square pocket; tip sunk 0.3.
 * Choices: 20 mm square coupon shoulder, 60 mm total post member and a
 * 60 x 40 x 6 plate. Preserve the thin seed plate instead of making it 20 thick.
 * Add clr under the barb ledges (shorten the ramp accordingly), and retain the
 * seed's extra 0.2-per-face pocket relief, hence actual barb/pocket gap 0.4.
 * Straight rigid withdrawal is IMPOSSIBLE for a retained snap. A model-local
 * scene-matrix hook compresses the arms while the barb clears the throat,
 * then lets them recover; Explode and open share this same geometric path.
// … 38 more header lines (self-check sweep tables) moved to models/snap-post-stepped-mortise/HEADER-HISTORY.md — R1 2026-09-17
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

  const P={stock:20,width:40,member:60,plate:6,guide:3,post:10,slot:4,flex:20,
    barb:1.2,ledge:0.6,sunk:0.3,pocketExtra:0.2,recovery:2,strainWarn:2,
    clr:0.20,open:0,explode:32};
  function derive(P) {
    const throat=P.post+2*P.clr,pocket=P.post+2*P.barb+2*(P.clr+P.pocketExtra);
    const tip=P.plate-P.sunk,root=tip-P.flex,latch=P.guide+P.clr,arm=(P.post-P.slot)/2;
    const ramp=tip-latch-P.ledge,squeeze=P.barb,slotReleased=P.slot-2*squeeze;
    const wall=Math.min(arm,P.guide,P.plate-P.guide,(P.width-pocket)/2,
      (P.member-pocket)/2,tip-P.member<root?P.member-P.flex:0);
    const checks=[pair('Post / guide throat',P.post,throat,P.clr),
      pair('Barbs / upper pocket',P.post+2*P.barb,pocket,P.clr+P.pocketExtra),
      pair('Released barbs / throat',P.post+2*P.barb-2*squeeze,throat,P.clr)];
    const fit=fits(checks),rigid=P.barb<=P.clr;
    const valid=fit&&wall>0&&ramp>0&&slotReleased>0&&root< -P.clr&&P.stock>P.post&&P.barb>P.clr;
    return {throat,pocket,tip,root,latch,arm,ramp,squeeze,slotReleased,wall,checks,fit,valid,rigid,
      neck:arm,strain:150*arm*squeeze/(P.flex*P.flex),glue:(4*P.post-2*P.slot)*P.guide,
      axis:valid?'+z with arms squeezed; recover in pocket':'blocked: no safe geometric release'};
  }
  function compression(P,D,travel) {
    if(travel<=0)return 0;
    if(travel<P.clr)return travel/P.clr;
    if(travel<=D.tip)return 1;
    return Math.max(0,1-(travel-D.tip)/P.recovery);
  }
  function deflect(P,D,y,z,f) {
    const u=Math.max(0,Math.min(1,(z-D.root)/(D.latch-D.root)));
    return y-Math.sign(y)*D.squeeze*u*f;
  }
  function layout(P,D,travel=P.open) {
    if(!D.valid)return [];
    const solids=[box(-P.stock/2,P.stock/2,-P.stock/2,P.stock/2,D.tip-P.member,D.root)];
    for(const sign of [-1,1]) {
      const lo=sign<0?-P.stock/2:P.slot/2,hi=sign<0?-P.slot/2:P.stock/2;
      solids.push(prism('yz',rect(lo,D.root,hi,-P.clr),-P.stock/2,P.stock/2));
      const a=sign<0?-P.post/2:P.slot/2,b=sign<0?-P.slot/2:P.post/2;
      solids.push(prism('yz',rect(a,-P.clr,b,D.latch),-P.post/2,P.post/2),
        prism('yz',rect(a,D.latch,b,D.tip),-P.post/2,P.post/2));
      let barb=[[P.post/2,D.latch],[P.post/2+P.barb,D.latch],
        [P.post/2+P.barb,D.latch+P.ledge],[P.post/2,D.tip]];
      if(sign<0)barb=barb.map(([y,z])=>[-y,z]).reverse();
      solids.push(prism('yz',barb,-P.post/2,P.post/2));
    }
    const f=compression(P,D,travel),postSolids=solids.map(s=>s.plane==='yz'?prism('yz',s.p.map(([y,z])=>[deflect(P,D,y,z,f),z]),s.lo,s.hi):s);
    const plate=[];
    for(const [opening,z0,z1]of [[D.throat,0,P.guide],[D.pocket,P.guide,P.plate]]) {
      plate.push(...cut([rect(-P.width/2,-P.member/2,P.width/2,P.member/2)],
        [rect(-opening/2,-opening/2,opening/2,opening/2)]).map(p=>prism('xy',p,z0,z1)));
    }
    return [{part:1,tag:'snap post',solids:postSolids,at:[0,0,-travel],jump:true,explode:[0,0,-P.explode]},
      {part:2,tag:'stepped plate',solids:plate,at:[0,0,0],explode:[0,0,0]}];
  }
  function deformGeometry(g,P,D,travel) {
    const f=compression(P,D,travel);
    g.userData=g.userData||{};
    if(g.userData.squeeze===f)return;
    const a=g.attributes.position,rest=g.userData.rest||(g.userData.rest=Array.from(a.array));
    for(let i=0;i<a.count;i++)a.setXYZ(i,rest[3*i],deflect(P,D,rest[3*i+1],rest[3*i+2],f),rest[3*i+2]);
    a.needsUpdate=true;g.userData.squeeze=f;
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  }
  function pieces(P,D) {
    const pp=meshPieces(layout(P,D,0));
    const e=typeof document!=='undefined'?document.getElementById('explode'):null,travel=P.open+(e?Number(e.value):0)*P.explode;
    for(const p of pp)if(p.part===1) {p.at=[0,0,-P.open];for(const g of p.geos)deformGeometry(g,P,D,travel);}
    return pp;
  }
  function installMotion() {
    if(!A.debug||!A.debug.world||typeof document==='undefined')return;
    const world=A.debug.world,original=world.updateMatrixWorld;
    world.updateMatrixWorld=function(force) {
      const p=A.debug.P,d=derive(p),e=document.getElementById('explode'),travel=p.open+(e?Number(e.value):0)*p.explode;
      for(const g of this.children)if(g.userData.tag==='snap post') {
        g.position.set(0,0,-travel);for(const mesh of g.children)if(mesh.geometry)deformGeometry(mesh.geometry,p,d,travel);
      }
      return original.call(this,force);
    };
  }
  const how=[
    '<b>A leg that stays with its plate.</b> The shoulder supports the plate and the barbs catch the internal step against withdrawal. The post locates shear. The arms can creep or fatigue, so this coupon demonstrates engagement rather than a permanent load capacity.',
    '<b>Assembly and release.</b> Push the post up in +z; its two arms squeeze through the narrow throat and spring into the upper pocket. To remove it, squeeze first and pull in −z. Explode shows that compression before the barbs cross the step, then their recovery.',
    '<b>The seed repair.</b> The scrubber’s first barbs stood above the ring and hit the part on top. Here the 10.4 mm throat steps out to a 13.2 mm pocket after 3 mm, and the post finishes 0.3 mm below the 6 mm plate. Nothing sticks above the seating face.',
    '<b>Print or cut.</b> Print the plate bottom-down and the post on a broad side with its flex slot in the bed plane; support the shoulder transition if the slicer needs it. Keep roads along the arms. Inspect their roots for layer cracks. Pine is useful for the rigid mortise comparison, not as a drop-in substitute for these small PETG flex arms.',
    '<b>Colour key.</b> Post --p3 = Overture green PETG; plate --p4 = Anycubic translucent clear PETG. The clear pocket lets you see the green barbs below the top face. Print them separately to compare the relaxed and squeezed widths.'
  ];
  Atlas.run({title:'Snap Post / Stepped Mortise',eyebrow:'projects / shop / joinery-catalogue / snap-post-stepped-mortise',
    blurb:'The scrubber leg’s split post with its latch sunk into a two-level mortise. Explode compresses the arms before drawing the post through the throat.',
    meta:[['Catalogue','M06 · A5-03'],['Seed','Scrubber findings 23–24'],['Latch','Below the plate top']],how,
    public:{eyebrow:'Moraine Works / joinery / snap post in stepped mortise',title:'Snap Post / Stepped Mortise',
      blurb:'Two flexible hooks squeeze through a small opening, then spring into a wider pocket. The hooks stay below the top surface so another part can sit flat above them.',
      meta:[['Pieces','Split post and stepped plate'],['Motion','Squeeze, insert, recover']],
      how:[how[0],how[1],'<b>A clear top face.</b> The 10.4 mm guide opens into a 13.2 mm pocket after 3 mm. The post tip is recessed 0.3 mm, keeping the top seating face clear.',how[3],
        '<b>Follow the colours.</b> One colour marks the flexible post; the plate is drawn translucent so the two opening sizes show around it. Separate prints let you inspect the latch before pressing it home.']},
    params:P,controls:[slider('stock','Shoulder stock',18,24,1,'Sets the wider leg body below the plate.'),
      slider('width','Plate breadth',20,48,1,'Leaves material around the upper pocket.'),
      slider('member','Coupon member length',60,80,1,'Length of the leg and long dimension of the plate.'),
      slider('post','Post square',8,12,0.5,'The throat and barb pocket follow the post size.'),
      slider('slot','Flex slot width',2,6,0.25,'Too narrow prevents squeezing; too wide leaves thin arms.'),
      slider('flex','Arm flex length',12,26,1,'Longer arms reduce the nominal bending-strain estimate.'),
      slider('barb','Barb projection',0.6,1.8,0.1,'Sets retaining overlap and the release squeeze.'),
      slider('guide','Narrow guide depth',2,5,0.25,'A high step can leave no room for the sunk barb ramp.'),
      slider('clr','Clearance per face',0,0.4,0.01,'Guide gap; pocket adds the seed’s extra 0.20 mm per face.'),
      slider('open','Release travel · view only',0,36,0.1,'Squeezes the arms as the post moves down through the throat.')],derive,
    readouts:(P,D)=>[...fitRows(P,D),['Arm thickness',num(D.arm)+' mm',D.arm<3?'warn':'ok'],
      ['Latch / shoulder gap',num(P.clr)+' / '+num(P.clr)+' mm'],['Recess below top',num(P.sunk)+' mm'],
      ['Release squeeze per arm',num(D.squeeze)+' mm'],['Slot after squeezing',num(D.slotReleased)+' mm',D.slotReleased>0?'ok':'warn'],
      ['Nominal narrow-arm strain',num(D.strain)+'% · illustration',D.strain>P.strainWarn?'warn':'ok'],
      ['Rigid straight withdrawal',D.rigid?'no retention':'blocked by barbs; squeeze to release']],
    parts:[{n:1,name:'Snap post',dims:'Split arms and two sunk barbs',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Stepped mortise plate',dims:'Narrow guide under wider barb pocket',qty:1,status:'design',tok:'--p4',opacity:0.7}],
    pieces,view:P=>({center:[0,0,-P.member/3],span:P.member+P.stock,theta:-0.8,phi:1.05}),
    elevation:(svg,P,D)=>draw(svg,[{polys:section(layout(P,D),0,0),label:'Y–Z SECTION · SQUEEZE ARMS, THEN WITHDRAW −z'},
      {polys:section(layout(P,D),2,(P.guide+P.plate)/2),label:'PLAN THROUGH THE UPPER BARB POCKET'}]),
    elevationBox:'0 0 100 130',debug:{layout,vertices,derive,compression,deflect,motion:installMotion}
  });
  installMotion();
})();
