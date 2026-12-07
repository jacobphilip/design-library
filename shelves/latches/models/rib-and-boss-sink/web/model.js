// L7-11 — Rib and boss sink and knit. Two sectioned wall coupons side by side (exhibit): LEFT rib 100 % of
// wall + solid boss 2× wall; RIGHT rib 50 % of wall + cored boss with a 55 % wall and two gussets.
// Each coupon is cut on the plane y=0 (near half removed) so the T-section of the rib, the boss wall and the
// sink depth read at once; the cosmetic face is +Z, features hang from the underside.
// Stroke s = cool-down: the sink dish deepens on the LEFT face over the rib and over the boss; RIGHT stays
// flat. The dish is real geometry (the wall is a closed height-field slab rebuilt every frame), depth is a
// display choice (sinkMax 1.0 mm on a 4 mm wall ≈ ×4 a real sink) — it is not a shrinkage prediction.
// Knit: an annot blade proud of the LEFT face where the fronts rejoin behind the solid boss, downstream of
// the gate beacon; the cored coupon's fronts also rejoin — where is L7-08's gate question and is not drawn.
// No load path, no latch: clickAt null, overlapAt null. Nothing moves rigidly; nothing is a flexure.
// Moulding: side action N — every feature pulls along Z; PL on the cosmetic face's rim, off the face itself.
// Ratios from INDEX L7-11 (proposed screens, not laws): rib 40–60 % wall, boss wall 50–60 %, rib height ~3×.
// Disagrees: shape.js warns the gussets are 1 mm — they are 2 mm (half the wall, the row's ratio) halved by the
// cut plane; what reads is their 6 × 6 mm triangular section on that plane, not their thickness. Not fattened.
// works: the wall is NOT in `stays` — its face dishing 1 mm over the stroke is the exhibit, not an animated fixed part.
(function () {
  const A=Atlas,P={s:0,clr:.2,t:4,W:40,D:22,xr:11,ribBad:4,ribGood:2,ribH:12,xb:29,bossR:4,coreR:1.8,bossH:10,
    gusT:2,gusL:6,gusH:6,sinkMax:1,sinkW:1.6,dishR:7,knitT:1.2,knitL:7,knitH:3,beacon:3,pitch:60,ex:24};

  const piece=(part,tag,geos,at,explode)=>({part,tag,geos,at,explode});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);

  // ⭐ a closed height-field slab: corner at origin, bottom z=0, top z=top(x,y); walls follow the top edge.
  function field(W,D,nx,ny,top,ox){
    const v=[],T=(a,b,c)=>v.push(a[0]+ox,a[1],a[2],b[0]+ox,b[1],b[2],c[0]+ox,c[1],c[2]);
    const X=i=>W*i/nx,Y=j=>D*j/ny;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x0=X(i),x1=X(i+1),y0=Y(j),y1=Y(j+1);
      T([x0,y0,top(x0,y0)],[x1,y0,top(x1,y0)],[x1,y1,top(x1,y1)]);T([x0,y0,top(x0,y0)],[x1,y1,top(x1,y1)],[x0,y1,top(x0,y1)]);
      T([x0,y0,0],[x1,y1,0],[x1,y0,0]);T([x0,y0,0],[x0,y1,0],[x1,y1,0]);}
    for(let i=0;i<nx;i++){const x0=X(i),x1=X(i+1);
      T([x0,0,0],[x1,0,0],[x1,0,top(x1,0)]);T([x0,0,0],[x1,0,top(x1,0)],[x0,0,top(x0,0)]);
      T([x0,D,0],[x1,D,top(x1,D)],[x1,D,0]);T([x0,D,0],[x0,D,top(x0,D)],[x1,D,top(x1,D)]);}
    for(let j=0;j<ny;j++){const y0=Y(j),y1=Y(j+1);
      T([0,y0,0],[0,y0,top(0,y0)],[0,y1,top(0,y1)]);T([0,y0,0],[0,y1,top(0,y1)],[0,y1,0]);
      T([W,y0,0],[W,y1,top(W,y1)],[W,y0,top(W,y0)]);T([W,y0,0],[W,y1,0],[W,y1,top(W,y1)]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;
  }
  const bump=u=>Math.abs(u)<1?0.5*(1+Math.cos(Math.PI*u)):0;      // smooth dish profile, 1 at centre, 0 at |u|=1

  function derive(p){
    const sink=p.s*p.sinkMax;
    return {sink,clickAt:null,overlapAt:null,ribBad:p.ribBad/p.t,ribGood:p.ribGood/p.t,
      bossWall:(p.bossR-p.coreR)/p.t,bossSolid:2*p.bossR/p.t};
  }
  // sink over the rib: a trough along y, half-width sinkW × rib width; over the boss: a dish of radius dishR
  const sinkFn=(p,d)=>(x,y)=>p.t-d.sink*(bump((x-p.xr)/(p.sinkW*p.ribBad))+bump(Math.hypot(x-p.xb,y)/p.dishR));
  const half=(r,n=24)=>Array.from({length:n+1},(_,i)=>[r*Math.cos(Math.PI*i/n),r*Math.sin(Math.PI*i/n)]);

  function pieces(p,d){
    const L=0,R=p.pitch,t=p.t;
    const wall=[field(p.W,p.D,64,16,sinkFn(p,d),L),field(p.W,p.D,4,2,()=>t,R)];
    const ribs=[A.cube(p.ribBad,p.D,p.ribH,L+p.xr-p.ribBad/2,0,-p.ribH),A.cube(p.ribGood,p.D,p.ribH,R+p.xr-p.ribGood/2,0,-p.ribH)];
    // LEFT: solid half-cylinder on the cut plane. RIGHT: half-annulus, wall = bossR − coreR
    const bosses=[A.extrude(A.poly(half(p.bossR)),p.bossH,-p.bossH).translate(L+p.xb,0,0),
      A.extrude(A.arcSector(p.bossR,p.coreR,0,Math.PI),p.bossH,-p.bossH).translate(R+p.xb,0,0)];
    // gussets in the cut plane, half thickness on +Y, triangular from the boss wall down to the plate
    const gus=[1,-1].map(sx=>{const pts=[[sx*p.bossR,0],[sx*p.bossR,-p.gusH],[sx*(p.bossR+p.gusL),0]];
      return slab(sx<0?pts.reverse():pts,p.gusT/2,p.gusT/4).translate(R+p.xb,0,0);});
    const knit=[A.cube(p.knitL,p.knitT,p.knitH+.5,L+p.xb+p.bossR+.5,0,t-.5),
      A.cube(p.beacon,p.beacon,t+p.beacon,L-p.beacon,4,0)];
    return [piece(1,'cosmetic wall',wall,[0,0,0],[0,0,0]),
      piece(2,'rib',ribs,[0,0,0],[0,0,-p.ex]),
      piece(3,'boss',bosses,[0,0,0],[0,0,-p.ex*1.6]),
      piece(4,'gussets',gus,[0,0,0],[0,0,-p.ex*1.6]),
      // ⚠ annot: a witness of where the fronts rejoin and where the gate is — labels drawn proud of the face
      {...piece(5,'gate beacon / knit line',knit,[0,0,0],[0,0,p.ex]),annot:true}];
  }

  function elevation(svg,p,d){
    const k=2.6,oy=150,X=(x0,x)=>26+(x0+x)*k,Y=y=>oy-y*k;
    const rect=(x0,x,z,w,h,tok)=>`<rect x="${X(x0,x)}" y="${Y(z+h)}" width="${w*k}" height="${h*k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const face=(x0,top)=>{let s=`M${X(x0,0)},${Y(0)} L${X(x0,0)},${Y(top(0,0))}`;
      for(let i=1;i<=64;i++){const x=p.W*i/64;s+=` L${X(x0,x)},${Y(top(x,0))}`;}
      return `<path d="${s} L${X(x0,p.W)},${Y(0)} Z" fill="var(--p3)" stroke="var(--ink)" stroke-width=".5"/>`;};
    const coupon=(x0,top,rib,label)=>face(x0,top)+rect(x0,p.xr-rib/2,-p.ribH,rib,p.ribH,'--p4')+
      `<text x="${X(x0,0)}" y="${Y(-p.ribH-5)}" font-size="10">${label}</text>`;
    svg.innerHTML=`<text x="12" y="16" font-size="11">SECTION on y = 0 · cosmetic face up · rib T-profile and boss below</text>`+
      coupon(0,sinkFn(p,d),p.ribBad,'LEFT · rib = wall · solid boss · sink + knit')+
      rect(0,p.xb-p.bossR,-p.bossH,2*p.bossR,p.bossH,'--p5')+
      coupon(p.pitch,()=>p.t,p.ribGood,'RIGHT · rib ½ wall · cored boss · flat')+
      rect(p.pitch,p.xb-p.bossR,-p.bossH,p.bossR-p.coreR,p.bossH,'--p5')+rect(p.pitch,p.xb+p.coreR,-p.bossH,p.bossR-p.coreR,p.bossH,'--p5')+
      rect(p.pitch,p.xb-p.bossR-p.gusL,-p.gusH,p.gusL,p.gusH,'--p6')+rect(p.pitch,p.xb+p.bossR,-p.gusH,p.gusL,p.gusH,'--p6')+
      `<text x="12" y="${oy+p.ribH*k+34}" font-size="10">sink ${d.sink.toFixed(2)} mm drawn at ${(p.s*100).toFixed(0)} % cool-down — display depth, not a shrink prediction</text>`;
  }

  const parts=[{"n":1,"name":"Cosmetic wall","tok":"--p3","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":2,"name":"Rib","tok":"--p4","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":3,"name":"Boss","tok":"--p5","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":4,"name":"Gussets","tok":"--p6","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":5,"name":"Gate beacon / knit line","tok":"--p7","qty":1,"status":"design","dims":"display coupon · mm"}];
  const readouts=(p,d)=>[['Left coupon',`rib ${(d.ribBad*100).toFixed(0)} % of wall, solid boss ${d.bossSolid.toFixed(1)}× wall — sink over both, knit behind the boss`,'ok'],
    ['Right coupon',`rib ${(d.ribGood*100).toFixed(0)} % of wall, boss wall ${(d.bossWall*100).toFixed(0)} % cored, gusseted — face stays flat`,'ok'],
    ['Cool-down',`${(p.s*100).toFixed(0)} % — sink ${d.sink.toFixed(2)} mm drawn (display depth; a real sink is a fraction of that)`,'ok'],
    ['Knit','Fronts rejoin behind any boss; drawn on the solid one. Where the cored coupon\'s meet is a gate question (L7-08)','ok'],
    ['Click vs overlap','no click, no overlap — a moulding exhibit, not a latch; clickAt null','ok'],
    ['Numbers','Rib 40–60 % of wall, boss wall 50–60 %, rib height ~3× wall — proposed screens, not laws (INDEX L7-11)','ok']];
  Atlas.run({title:"Rib and boss sink and knit",eyebrow:"design-library / latches / rib-and-boss-sink",
    blurb:"A rib or boss thicker than the wall it stands on pulls a sink into the cosmetic face as it cools, and a solid boss leaves a knit line behind it.",
    meta:[["Row","L7-11"],["Status","teaching geometry; unqualified tooling"]],
    how:["LEFT: rib as thick as the wall, boss two walls across and solid. RIGHT: rib at half the wall, boss cored to a 55 % wall with two gussets. Both coupons are cut on y = 0 so the section reads.",
      "COOL-DOWN deepens the sink dish on the left face over the rib and over the boss; the right face stays flat. The dish is real geometry; its depth is a display choice, roughly four times a real sink.",
      "The knit blade stands where the two fronts rejoin behind the solid boss, downstream of the gate beacon. It is a witness, not a weld width.",
      "Print broad faces down; a printed coupon shows no sink, which is the point of the row — this is a print → mould difference.",
      "Wall --p3 · rib --p4 · boss --p5 · gussets --p6 · witnesses --p7."],
    public:{title:"Rib and boss sink and knit",eyebrow:"Moraine Works / latches / rib and boss sink and knit",
      blurb:"Where a rib or boss is thick, the wall behind it sinks as it cools.",
      meta:[["Row","L7-11"],["Purpose","print → mould"]],
      how:["Two sectioned wall coupons. Left: a rib as thick as the wall and a solid boss. Right: a rib at half the wall and a boss cored to a thin wall with gussets.",
        "Drag COOL-DOWN and watch the left face sink over the rib and over the boss while the right face stays flat. The dish depth is exaggerated so it reads.",
        "The tall blade behind the solid boss marks where the flow fronts rejoined. It is a witness, not a measurement.",
        "Rib 40–60 % of wall, boss wall 50–60 %, rib height about three walls — screens to start from, not laws."]},
    params:P,controls:[{key:'s',label:'COOL-DOWN — sink forms',min:0,max:1,step:.01,note:'The left face dishes over its rib and boss as the part cools; the right face stays flat.',affects:'all'}],
    derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 250",
    exhibit:true,
    works:{touch:[['rib','wall'],['boss','wall'],['gusset','boss']],stays:['rib','boss']},
    view:{center:[50,11,-3],span:125,theta:-1.45,phi:1.12}
  });
})();
