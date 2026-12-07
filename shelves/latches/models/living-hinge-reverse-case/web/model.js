// L7-13 — Living hinge, the reverse case. L7-12 is free in FDM and impossible in a mould; this is the mirror:
// a thin PP living hinge is five cents in a mould and unreliable printed. Two coupons (exhibit), each a
// fixed leaf, a thin web and a lid leaf. LEFT = FDM PETG printed flat, layer seams drawn on its faces; as it
// folds a crack opens on the web's outer (tension) fibre — a real V-notch from s = crackAt, a display choice,
// the fold at which a printed web really cracks is unknown. RIGHT = moulded PP: gate beacon at the far end
// of the fixed leaf and a flow river running along it, THROUGH the hinge and on into the lid (INDEX: gated
// through the hinge, uniform web, PL across so flow runs along it); it folds to 180° clean.
// Stroke s folds both lids 0 → fold°. The web is drawn as a constant-thickness arc of the fold angle and the
// lid rides on the arc's end; a real web strains and thins at the outer fibre — the arc is the schematic.
// Coupon ×3: web 1.5 mm stands for a ~0.5 mm PP web on a 1.5 mm wall; the web is long (16 mm) so the 180°
// loop clears the leaves (needs L ≥ π(t − w/2)); a real hinge is shorter and recessed instead.
// No latch: clickAt null, overlapAt null. Load: the lid's weight and the user's thumb, taken by the web only.
// Moulding: side action N, parting line across the hinge on the leaf rims, gate on the fixed leaf's far end.
(function () {
  const A=Atlas,P={s:0,clr:.2,t:5,w:1.5,L:16,La:24,Lb:24,D:18,fold:180,crackAt:.4,crackDepth:.7,notchW:1.6,
    seamT:.3,seamD:.4,riverW:3,riverT:1.2,beacon:3,pitch:78,ex:26};

  const piece=(part,tag,geos,at,explode)=>({part,tag,geos,at,explode});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);

  function derive(p){
    const th=p.s*p.fold*Math.PI/180,R=th>1e-3?p.L/th:0;
    const crack=Math.max(0,Math.min(1,(p.s-p.crackAt)/(1-p.crackAt)))*p.crackDepth*p.w;
    const px=R?R*Math.sin(th):p.L,pz=R?p.w/2+R*(1-Math.cos(th)):p.w/2;      // the web's end, where the lid rides
    const Rfull=p.L/(p.fold*Math.PI/180),clear=2*Rfull+p.w-2*p.t;             // lid over fixed leaf at full fold
    return {th,R,crack,px,pz,deg:p.s*p.fold,clear,clickAt:null,overlapAt:null};
  }
  // XZ band between two fibres of the straight web (heights zA < zB), bent to angle th; cut(u) trims fibre zA
  function arc(p,th,zA,zB,cut){
    const N=40,R=th>1e-3?p.L/th:0,C=p.w/2+R,a=[],b=[];
    for(let i=0;i<=N;i++){const u=i/N,f=u*th,c=cut?cut(u):0;
      if(R){const ra=C-zA-c,rb=C-zB;a.push([ra*Math.sin(f),C-ra*Math.cos(f)]);b.push([rb*Math.sin(f),C-rb*Math.cos(f)]);}
      else{a.push([u*p.L,zA+c]);b.push([u*p.L,zB]);}}
    return a.concat(b.reverse());
  }
  const notch=(p,d)=>u=>d.crack*Math.max(0,1-Math.abs(u-.5)*p.L/p.notchW);   // V-notch, apex at mid-arc
  const lid=(p,d,g,ox)=>g.translate(0,0,-p.w/2).rotateY(-d.th).translate(ox+d.px,0,d.pz);

  function pieces(p,d){
    const L=p.La,R=p.La+p.pitch,t=p.t,w=p.w,D=p.D,ym=D/2;
    const fixed=[L,R].map(ox=>A.cube(p.La,D,t,ox-p.La,0,0));
    const lids=[L,R].map(ox=>lid(p,d,A.cube(p.Lb,D,t,0,0,0),ox));
    const webs=[slab(arc(p,d.th,0,w,notch(p,d)),D,ym).translate(L,0,0),slab(arc(p,d.th,0,w,null),D,ym).translate(R,0,0)];
    // RIGHT witnesses: gate beacon, river along the fixed leaf, down its rim, along the web's top, up and along the lid
    const rv=[A.cube(p.beacon,p.beacon,p.beacon,R-p.La+1,ym-p.beacon/2,t),
      A.cube(p.La-4,p.riverW,p.riverT,R-p.La+4,ym-p.riverW/2,t),A.cube(p.riverT,p.riverW,t-w,R,ym-p.riverW/2,w),
      slab(arc(p,d.th,w,w+p.riverT,null),p.riverW,ym).translate(R,0,0),
      lid(p,d,A.cube(p.riverT,p.riverW,t-w,-p.riverT,ym-p.riverW/2,w),R),lid(p,d,A.cube(p.Lb-4,p.riverW,p.riverT,0,ym-p.riverW/2,t),R)];
    // LEFT witnesses: layer seams proud of the front faces (printed flat: layers parallel to the web), crack beacon
    const sm=[];
    for(const z of [t/3,2*t/3]){sm.push(A.cube(p.La,p.seamD,p.seamT,L-p.La,-p.seamD,z-p.seamT/2),lid(p,d,A.cube(p.Lb,p.seamD,p.seamT,0,-p.seamD,z-p.seamT/2),L));}
    for(const z of [w/3,2*w/3]) sm.push(slab(arc(p,d.th,z-p.seamT/2,z+p.seamT/2,null),p.seamD,-p.seamD/2).translate(L,0,0));
    if(d.crack>0){const C=w/2+d.R,r=C+2+p.beacon/2,f=d.th/2;
      sm.push(A.cube(p.beacon,p.beacon,p.beacon,L+r*Math.sin(f)-p.beacon/2,ym-p.beacon/2,C-r*Math.cos(f)-p.beacon/2));}
    return [piece(1,'fixed leaf',fixed,[0,0,0],[0,0,0]),
      piece(2,'lid leaf',lids,[0,0,0],[0,0,p.ex]),   // 2026-09-24: +X slid the left lid into the right coupon's fixed leaf
      piece(3,'hinge web',webs,[0,0,0],[0,0,p.ex]),
      // ⚠ annot: labels drawn on the faces they describe — a schematic of flow and of layer boundaries
      {...piece(4,'gate / flow through hinge',rv,[0,0,0],[0,0,p.ex*2]),annot:true},
      {...piece(5,'layer seams / crack beacon',sm,[0,0,0],[0,0,p.ex*2]),annot:true}];
  }

  function elevation(svg,p,d){
    const k=2.4,oy=190,X=(x0,x)=>20+(x0+x)*k,Y=z=>oy-z*k;
    const path=(x0,pts,tok)=>`<path d="M${pts.map(q=>`${X(x0,q[0])},${Y(q[1])}`).join(' L')} Z" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const c=Math.cos(d.th),s=Math.sin(d.th),lidPt=([x,z])=>{z-=p.w/2;return [x*c-z*s+d.px,x*s+z*c+d.pz];};
    const coupon=(x0,cut,label)=>path(x0,[[-p.La,0],[0,0],[0,p.t],[-p.La,p.t]],'--p3')+path(x0,arc(p,d.th,0,p.w,cut),'--p5')+
      path(x0,[[0,0],[p.Lb,0],[p.Lb,p.t],[0,p.t]].map(lidPt),'--p4')+`<text x="${X(x0,-p.La)}" y="${oy+16}" font-size="10">${label}</text>`;
    svg.innerHTML=`<text x="12" y="16" font-size="11">SIDE VIEW · fold ${d.deg.toFixed(0)}° · web drawn as a constant-thickness arc</text>`+
      coupon(p.La,notch(p,d),'LEFT · FDM PETG · layers parallel to the web · cracks at the outer fibre')+
      coupon(p.La+p.pitch,null,'RIGHT · moulded PP · gated through the hinge · folds clean')+
      `<text x="12" y="${oy+34}" font-size="10">crack ${d.crack.toFixed(2)} mm · lid clears the fixed leaf by ${d.clear.toFixed(1)} mm at full fold · no cycle count — unknown</text>`;
  }

  const parts=[{"n":1,"name":"Fixed leaf","tok":"--p3","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":2,"name":"Lid leaf","tok":"--p4","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":3,"name":"Hinge web","tok":"--p5","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":4,"name":"Gate / flow through hinge","tok":"--p6","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":5,"name":"Layer seams / crack beacon","tok":"--p7","qty":1,"status":"design","dims":"display coupon · mm"}];
  const readouts=(p,d)=>[['Left coupon','FDM PETG printed flat — the web is two or three layers; the outer fibre cracks as it folds','ok'],
    ['Right coupon','Moulded PP, gated through the hinge, uniform web, PL across — folds to 180° and back','ok'],
    ['Fold',`${d.deg.toFixed(0)}° — web arc radius ${d.R?d.R.toFixed(2)+' mm':'straight'}`,'ok'],
    ['Crack',d.crack>0?`notch ${d.crack.toFixed(2)} mm into a ${p.w} mm web — opened at s = ${p.crackAt}, a display choice`:'not yet — opens at s = '+p.crackAt,'ok'],
    ['Click vs overlap','no click, no overlap — a hinge exhibit, not a latch; clickAt null','ok'],
    ['Numbers','Five cents in a mould, unreliable in FDM; PETG is not a substitute (INDEX L7-13). Cycle life and strain: unknown','ok']];
  Atlas.run({title:"Living hinge — the reverse case",eyebrow:"design-library / latches / living-hinge-reverse-case",
    blurb:"The mirror of the print-in-place hinge: a thin polypropylene web costs nothing in a mould and cannot be trusted printed.",
    meta:[["Row","L7-13"],["Status","teaching geometry; unqualified tooling"]],
    how:["LEFT: the same hinge printed flat in PETG — layer seams drawn on its faces; fold it and a crack opens on the web's outer fibre. RIGHT: moulded PP, a gate beacon on the fixed leaf and a river of flow running through the hinge into the lid.",
      "STROKE folds both lids to 180°. The web is drawn as a constant-thickness arc and the lid rides on its end; a real web strains and thins — the arc is the picture, not a stress model.",
      "The crack is a real notch cut from a chosen stroke; the fold at which a printed web actually fails is unknown and depends on layer height, width and material.",
      "The coupon is about three times a real hinge, and the web is drawn long so the folded loop clears the leaves. Print nothing from this: the row's point is that the printed one is the bad one.",
      "Fixed leaf --p3 · lid --p4 · web --p5 · gate and flow --p6 · seams and crack beacon --p7."],
    public:{title:"Living hinge — the reverse case",eyebrow:"Moraine Works / latches / living hinge, the reverse case",
      blurb:"A thin polypropylene living hinge is nearly free in a mould and unreliable when printed.",
      meta:[["Row","L7-13"],["Purpose","print → mould"]],
      how:["Two hinges side by side. Left: printed flat in PETG, layer lines drawn on its faces. Right: moulded in polypropylene, gated so the melt runs through the hinge.",
        "Drag STROKE to fold both lids. The moulded web bends into a clean loop; the printed web opens a crack on its outer fibre partway through the fold.",
        "The web is drawn as a constant-thickness arc, three times real scale and longer than a real hinge so the loop reads.",
        "The stroke at which the crack opens is a choice for the picture; when a printed hinge really fails is not known here."]},
    params:P,controls:[{key:'s',label:'STROKE — fold the lid',min:0,max:1,step:.01,note:'Both lids fold to 180°; the printed web cracks on the way, the moulded one does not.',affects:'all'}],
    derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 240",
    exhibit:true,
    works:{touch:[['hinge web','fixed leaf'],['hinge web','lid leaf']],moves:['lid leaf'],stays:['fixed leaf']},
    view:{center:[71,9,5],span:160,theta:-1.45,phi:1.12}
  });
})();
