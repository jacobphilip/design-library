// A10-15 · Partition across joists · NLMA 1929 plate XIII, S/U/W; plate inspected.
// Seed: gambrel-purlin-break / principal-rafter-heel / purlin-post Atlas idiom.
// Typical actual sections: 2x4 1⅝×3⅝, 2x10 1⅝×9½ inches; sc=4 mm/in.
// S default: platform and full-depth bridging. U: continuous studs, flat draftstop, let-in plate.
// W follows the drawn sole and separate upper studs, despite the row grouping W with continuous U.
// U plate chosen half let into the stud face; its trench and the two spike bores are real voids.
// Load −z: S/W upper studs → sole/floor → joists/bridging → plate → lower studs; level seats stop it.
// U studs continue below the floor; joists bear on plate top, plate underside on stud trench floor.
// clr=.20 mm per bearing/bore face. Only U's stud-to-joist spikes shown; other nails omitted.
// Explode reverses raising in stages; lower/continuous studs stay. Choice/scale/clearance rebuild.
(function () {
  const A=Atlas,P={sc:4,frame:0,t:1.625,w:3.625,jh:9.5,floor:.875,L:22,R:24,spacing:16,
    deck:9,stub:5,upper:7,nail:.125,head:.375,headT:.125,proud:.25,travel:5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
  const xz=(q,y,Y,hole)=>{const s=A.poly(q);if(hole)s.holes.push(A.poly(hole));return A.extrude(s,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,h=P.jh*k,f=P.floor*k,L=P.L*k,R=P.R*k,
    sp=P.spacing*k,deck=P.deck*k,stub=P.stub*k,up=P.upper*k,pz=stub+c,jz=pz+t+c,
    jt=jz+h,fz=jt+c,sz=fz+f+c,uz=sz+t+c,top=uz+up,U=P.frame===1,
    sy=U?sp/2-t-c:sp/2,ys=[-sy,sy],nz=jz+h/2,n=P.nail*k,hr=n/2+c;
    const gaps=U?[[-L/2,-sy-t/2-c],[-sy+t/2+c,sy-t/2-c],[sy+t/2+c,L/2]]:[[-L/2,L/2]],
      by=sp/2-t/2-c,blocks=U?[[-sy+t/2+c,sy-t/2-c]]:[[-by,by]];
    return {k,c,t,w,h,f,L,R,sp,deck,stub,up,pz,jz,jt,fz,sz,uz,top,U,sy,ys,nz,n,hr,gaps,blocks,
      bz:P.frame===0?jz:jt-t,bw:P.frame===0?t:w,back:w/2-c,travel:P.travel*k,
      studProfile:[[-w/2,0],[w/2,0],[w/2,pz-c],[-c,pz-c],[-c,pz+t+c],[w/2,pz+t+c],[w/2,top],[-w/2,top]]};}
  function pieces(P,D){const {k,c,t,w,h,f,L,R,sp,deck,stub,up,pz,jz,jt,fz,sz,uz,top,U,ys,nz,n,hr,gaps,blocks,bz,bw,travel}=D,out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const lift=a=>[0,0,a*travel],hole=rect(-hr,hr,nz-hr,nz+hr);
    for(const y of ys){put(1,'lower stud '+y,[U?xz(D.studProfile,y-t/2,y+t/2,hole):box(-w/2,w/2,y-t/2,y+t/2,0,stub)],0,[0,0,0]);
      if(!U)put(1,'upper stud '+y,[box(-w/2,w/2,y-t/2,y+t/2,uz,top)],0,lift(6));}
    put(2,'lower partition plate',[box(U?0:-w/2,U?w:w/2,-L/2,L/2,pz,pz+t)],U?4:5,U?[3*travel,0,0]:lift(1));
    if(!U)put(2,'upper sole',[box(-w/2,w/2,-L/2,L/2,sz,sz+t)],1,lift(5));
    for(const y of [-sp/2,sp/2])put(3,'joist '+y,[U?xz(rect(-R/2,R/2,jz,jt),y-t/2,y+t/2,hole):box(-R/2,R/2,y-t/2,y+t/2,jz,jt)],U?3:4,lift(U?3:2));
    for(const [a,b] of blocks)put(4,'blocking '+a,[box(-bw/2,bw/2,a,b,bz,jt)],U?2:3,U?[4*travel,0,0]:lift(3));
    const floor=U?[box(-deck/2,-w/2-c,-L/2,L/2,fz,fz+f),box(w/2+c,deck/2,-L/2,L/2,fz,fz+f),
      ...gaps.map(([a,b])=>box(-w/2-c,w/2+c,a,b,fz,fz+f))]:[box(-deck/2,deck/2,-L/2,L/2,fz,fz+f)];
    put(5,'rough floor',floor,U?1:2,lift(U?6:4));
    if(U)for(const s of [-1,1]){const outer=sp/2+t/2+c,inner=D.sy-t/2-P.proud*k,hd=P.head*k/2,ht=P.headT*k;
      const range=(a,b)=>s<0?[-b,-a]:[a,b],[a,b]=range(inner,outer),[d,e]=range(outer,outer+ht);
      put(6,'stud spike '+s,[box(-n/2,n/2,a,b,nz-n/2,nz+n/2),box(-hd,hd,d,e,nz-hd,nz+hd)],0,[0,s*3*travel,0]);}
    return out;}
  function elevation(svg,P,D){const {c,t,w,L,sp,stub,pz,jz,jt,fz,f,sz,uz,top,U,ys,gaps,blocks,bz,nz,n}=D,o=[];
    const rc=(a,b,z,Z,tok)=>o.push(`<rect x="${a}" y="${-Z}" width="${b-a}" height="${Z-z}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    for(const y of ys){rc(y-t/2,y+t/2,0,U?pz-c:stub,'--p3');if(U)rc(y-t/2,y+t/2,pz+t+c,top,'--p3');else rc(y-t/2,y+t/2,uz,top,'--p3');}
    rc(-L/2,L/2,pz,pz+t,'--p4');if(!U)rc(-L/2,L/2,sz,sz+t,'--p4');
    for(const y of [-sp/2,sp/2])rc(y-t/2,y+t/2,jz,jt,'--p5');for(const [a,b] of blocks)rc(a,b,bz,jt,'--p6');
    for(const [a,b] of gaps)rc(a,b,fz,fz+f,'--p1');
    if(U)for(const s of [-1,1]){const a=s*(sp/2+t/2+c),b=s*(D.sy-t/2-P.proud*D.k);rc(Math.min(a,b),Math.max(a,b),nz-n/2,nz+n/2,'--p7');}
    o.push(`<path d="M${ys[0]},${-top-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-L/2}" y="9" font-size="2.6">${['S · full-depth bridging','U · continuous studs / let-in plate','W · sole / shallow draftstop'][P.frame]} · load ↓</text>`);
    svg.setAttribute('viewBox',`${-L/2-5} ${-top-16} ${L+10} ${top+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Partition across the joists',eyebrow:'design-library / joinery / partition-across-joists',
    blurb:'A transverse partition at a floor: western platform with solid bridging, continuous-stud framing, or the balloon sole-and-draftstop arrangement.',
    meta:[['Index','A10-15'],['Reference','NLMA 1929 · plate XIII, S/U/W'],['Sections','Typical 1929 lumber · 4 mm/in']],
    how:['S carries upper studs on a sole and rough floor, with full-depth solid bridging between joists over the lower partition plate. W substitutes a shallow draftstop; the floor delivers the wall load to the joists.',
      'U continues the studs past the floor. The partition plate is chosen half let into their faces and supports the joists; a draftstop closes the bay below the rough floor. Two spikes connect joists to the adjacent studs through real bores.',
      'W follows the plate’s drawn upper sole and separate upper studs. This differs from the catalogue’s shorthand grouping W with continuous-stud U. All other nails are omitted.',
      'Explode reverses raising: S/W upper studs, sole, floor, blocking, joists, plate; U spikes, floor, draftstop, joists, plate out of its trenches. Lower or continuous studs stay.',
      'Print studs, joists and plates on broad sides, the floor flat and spikes lengthwise. Thin spike shafts and the floor around stud openings need care; this coupon does not establish structural or fire performance.',
      'Studs --p3 Overture red PETG; plates --p4 Overture white; joists --p5 Overture green; blocking --p6 Anycubic translucent clear; floor --p1 Anycubic translucent purple; spikes --p7 Anycubic translucent grey. Roles expose the change in bearing.'],
    public:{title:'Partition across the joists',eyebrow:'Moraine Works / joinery / Partition across the joists',
      blurb:'Three period arrangements for a partition crossing the direction of the floor joists.',
      meta:[['Reference','National Lumber Manufacturers Association · 1929 · plate XIII, S/U/W'],['Scale','Typical period sections at 4 mm per inch']],
      how:['S places a sole on the rough floor, supported by joists and full-depth bridging over the lower partition plate. W uses a shallow draftstop beneath the floor.',
        'U continues the studs past the floor. A plate let halfway into the stud faces supports the joists, while a draftstop closes the intervening bay. Two representative spikes pass through the joists into the studs.',
        'W follows the source drawing’s upper sole and separate upper studs. The let-in depth in U is a chosen interpretation. Fasteners other than the two representative spikes are omitted.',
        'Explode removes the last-installed members first. In U the spikes leave before the floor and joists, and the plate slides out of its trenches last. The lower or continuous studs remain fixed.',
        'Print members on broad side faces, the floor flat and spikes lengthwise. Protect the slender shafts and the floor beside stud openings. The model explains arrangement, without structural or fire-performance claims.']},
    params:P,controls:[
      {type:'choice',key:'form',label:'Partition form',options:[{label:'Western S',set:{frame:0}},{label:'Balloon and braced U',set:{frame:1}},{label:'Balloon W',set:{frame:2}}],note:'Rebuilds solid bridging, continuous studs or the sole-and-draftstop form.',affects:'all'},
      {key:'sc',label:'Scale',min:3,max:5,step:.25,unit:' mm/in',note:'Rebuilds period lumber, let-in trenches and representative spikes.',affects:'all'},
      {key:'clr',label:'Fit per face',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds seats, stud openings, trenches and spike bores.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-50 -125 100 140',
    readouts:(P,D)=>[['Bearing / bore gap',P.clr.toFixed(2)+' mm','ok'],['Stud behind U trench',D.back.toFixed(2)+' mm',D.back<3?'warn':'ok'],
      ['Floor beside stud opening',((D.deck-D.w)/2-D.c).toFixed(2)+' mm',(D.deck-D.w)/2-D.c<2?'warn':'ok'],
      ['Blocking depth',(D.jt-D.bz).toFixed(2)+' mm'],['Assembly',D.U?'plate → trenches · joists ↓ · draftstop · floor ↓ · spikes →':'plate ↓ · joists ↓ · bridging ↓ · floor ↓ · upper wall ↓']],
    counts:(P,D)=>({1:D.U?2:4,2:D.U?1:2,3:2,4:1,5:1,6:D.U?2:0}),
    parts:[{n:1,name:'partition studs',tok:'--p3',qty:4,status:'design'},{n:2,name:'partition plate and sole',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'floor joists',tok:'--p5',qty:2,status:'design'},{n:4,name:'bridging or draftstop',tok:'--p6',qty:1,status:'design'},
      {n:5,name:'rough-floor strip',tok:'--p1',qty:1,status:'design'},{n:6,name:'stud-to-joist spikes',tok:'--p7',qty:0,status:'design'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:1.25*Math.max(D.R,D.L,D.top),theta:-.65,phi:1})
  });
})();
