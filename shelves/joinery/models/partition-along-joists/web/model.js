// A10-16 · Partition along joists · NLMA 1929 plate XIII, T/V/X; plate inspected.
// Seed: gambrel-purlin-break / principal-rafter-heel / purlin-post Atlas idiom.
// Typical sizes: 2x4 1⅝×3⅝, 2x10 1⅝×9½ inches; sc=4 mm/in; nails drawn as square shafts.
// T default: doubled joists. V: studs start on a plate between spread joists and pass the floor.
// V's 1⅝-square nailing strip is let into the stud faces; two spikes traverse real bores.
// X: spread joists with two full-depth bridges; lower plate chosen 2x8, pipe bay left open between bridges.
// Load −z: T/X studs → sole/floor → joists/bridges → plate → lower studs; level top faces stop descent.
// V studs bear on the partition plate; floor bears on joist/strip tops. Joist span supports are outside coupon.
// clr=.20 mm at bearings, trenches and bores; other nails omitted. Choices/scale/clearance rebuild.
// Explode reverses raising; lower studs stay. V spikes leave first, then floor, joists, strip, studs, plate.
(function () {
  const A=Atlas,P={sc:4,frame:0,t:1.625,w:3.625,jh:9.5,floor:.875,L:24,spacing:16,deck:10,
    stub:5,upper:7,widePlate:7.5,pipe:3.625,nail:.125,head:.375,headT:.125,proud:.25,travel:5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const rect=(u,U,z,Z)=>[[u,z],[U,z],[U,Z],[u,Z]];
  const yz=(q,x,X,holes=[])=>{const f=a=>a.map(([y,z])=>[z,y]),s=A.poly(f(q));for(const h of holes)s.holes.push(A.poly(f(h)));
    return A.extrude(s,X-x,0).rotateY(-Math.PI/2).translate(X,0,0);};
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,h=P.jh*k,f=P.floor*k,L=P.L*k,sp=P.spacing*k,
    deck=P.deck*k,stub=P.stub*k,up=P.upper*k,V=P.frame===1,X=P.frame===2,pw=X?P.widePlate*k:w,
    gap=P.frame===0?c:(V?w+2*c:P.pipe*k+2*c),inner=gap/2,outer=inner+t,pz=stub+c,
    jz=V?pz:pz+t+c,jt=jz+h,fz=jt+c,sz=fz+f+c,uz=sz+t+c,top=V?fz+f+up:uz+up,
    bz=V?pz+t+c:uz,stripz=jt-t,nz=stripz+t/2,n=P.nail*k,hr=n/2+c,
    ys=[-sp/2,sp/2],holes=ys.map(y=>rect(y-hr,y+hr,nz-hr,nz+hr)),
    gaps=[[-L/2,-sp/2-t/2-c],[-sp/2+t/2+c,sp/2-t/2-c],[sp/2+t/2+c,L/2]];
    return {k,c,t,w,h,f,L,sp,deck,stub,up,V,X,pw,gap,inner,outer,pz,jz,jt,fz,sz,uz,top,bz,stripz,nz,n,hr,ys,holes,gaps,
      back:w-t-c,bearing:Math.min(pw/2,outer)-inner,pipeRun:sp-t-2*c,travel:P.travel*k};}
  function pieces(P,D){const {k,c,t,w,h,f,L,sp,deck,stub,V,X,pw,inner,outer,pz,jz,jt,fz,sz,uz,top,bz,stripz,nz,n,ys,holes,gaps,travel}=D,out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode}),lift=a=>[0,0,a*travel];
    for(let i=0;i<ys.length;i++){const y=ys[i];
      put(1,'lower stud '+i,[box(-w/2,w/2,y-t/2,y+t/2,0,stub)],0,[0,0,0]);
      const upper=V?[box(-w/2,w/2,y-t/2,y+t/2,bz,stripz-c),
        yz(rect(y-t/2,y+t/2,stripz-c,jt+c),-w/2,w/2-t-c,[holes[i]]),box(-w/2,w/2,y-t/2,y+t/2,jt+c,top)]:
        [box(-w/2,w/2,y-t/2,y+t/2,uz,top)];
      put(1,'upper stud '+i,upper,V?4:0,lift(V?2:6));}
    put(2,'lower partition plate',[box(-pw/2,pw/2,-L/2,L/2,pz,pz+t)],5,lift(1));
    if(!V)put(2,'upper sole',[box(-w/2,w/2,-L/2,L/2,sz,sz+t)],1,lift(5));
    put(3,'left joist',[box(-outer,-inner,-L/2,L/2,jz,jt)],V?2:4,V?[-3*travel,0,0]:lift(2));
    put(3,'right joist',[V?yz(rect(-L/2,L/2,jz,jt),inner,outer,holes):box(inner,outer,-L/2,L/2,jz,jt)],V?2:4,V?[3*travel,0,0]:lift(2));
    if(V)put(4,'nailing strip',[yz(rect(-L/2,L/2,stripz,jt),w/2-t,w/2,holes)],3,[travel,0,0]);
    if(X)for(const y of ys)put(4,'solid bridge '+y,[box(-inner+c,inner-c,y-t/2,y+t/2,jz,jt)],3,lift(3));
    const floor=V?[box(-deck/2,-w/2-c,-L/2,L/2,fz,fz+f),box(w/2+c,deck/2,-L/2,L/2,fz,fz+f),
      ...gaps.map(([a,b])=>box(-w/2-c,w/2+c,a,b,fz,fz+f))]:[box(-deck/2,deck/2,-L/2,L/2,fz,fz+f)];
    put(5,'rough floor',floor,V?1:2,lift(V?6:4));
    if(V)for(const y of ys){const hd=P.head*k/2,ht=P.headT*k;
      put(6,'fixing spike '+y,[box(-w/2+P.proud*k,outer+c,y-n/2,y+n/2,nz-n/2,nz+n/2),
        box(outer+c,outer+c+ht,y-hd,y+hd,nz-hd,nz+hd)],0,[4*travel,0,0]);}
    return out;}
  function elevation(svg,P,D){const {c,t,w,f,deck,stub,V,X,pw,inner,outer,pz,jz,jt,fz,sz,uz,top,bz,stripz,nz,n}=D,o=[];
    const rc=(a,b,z,Z,tok)=>o.push(`<rect x="${a}" y="${-Z}" width="${b-a}" height="${Z-z}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    rc(-w/2,w/2,0,stub,'--p3');rc(-pw/2,pw/2,pz,pz+t,'--p4');
    rc(-outer,-inner,jz,jt,'--p5');rc(inner,outer,jz,jt,'--p5');
    if(X)rc(-inner+c,inner-c,jz,jt,'--p6');
    if(V){rc(-w/2,w/2,bz,stripz-c,'--p3');rc(-w/2,w/2-t-c,stripz-c,jt+c,'--p3');rc(-w/2,w/2,jt+c,top,'--p3');
      rc(w/2-t,w/2,stripz,jt,'--p6');rc(-deck/2,-w/2-c,fz,fz+f,'--p1');rc(w/2+c,deck/2,fz,fz+f,'--p1');
      rc(-w/2+P.proud*D.k,outer+c,nz-n/2,nz+n/2,'--p7');
    }else{rc(-deck/2,deck/2,fz,fz+f,'--p1');rc(-w/2,w/2,sz,sz+t,'--p4');rc(-w/2,w/2,uz,top,'--p3');}
    o.push(`<path d="M0,${-top-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-deck/2-6}" y="9" font-size="2.2">${['T · doubled joists','V · plate between joists','X · bridge under stud'][P.frame]} · transverse section · load ↓</text>`);
    svg.setAttribute('viewBox',`${-deck/2-8} ${-top-16} ${deck+16} ${top+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Partition along the joists',eyebrow:'design-library / joinery / partition-along-joists',
    blurb:'A wall parallel to the floor joists: on doubled joists, on a plate between spread joists, or over solid bridging with a passage for pipes.',
    meta:[['Index','A10-16'],['Reference','NLMA 1929 · plate XIII, T/V/X'],['Sections','Typical 1929 lumber · 4 mm/in']],
    how:['T places the sole and rough floor over two joists side by side, on the lower partition plate. X spreads the joists and adds two full-depth bridges beneath the studs; the space between bridges remains available for pipes.',
      'V places the upper studs on a partition plate between the joists and continues them past the rough floor. A nailing strip along the inner joist face is let into the studs; two representative spikes cross joist, strip and stud through actual bores.',
      'The lower plate is chosen as 2x8 in X so it carries both spread joists. V uses a chosen shallow trench for its nailing strip. All nails except the two fixing spikes are omitted, and remote joist supports are outside the coupon.',
      'Explode: T/X upper studs, sole, floor, bridges when present, joists, plate. V spikes, floor, joists outward, strip outward, upper studs upward, plate upward. Lower studs stay.',
      'Print members on broad side faces, the floor flat and spikes lengthwise. Watch thin spike shafts, stud trench corners and the floor beside its stud openings. This is a fit model, not a structural sizing schedule.',
      'Studs --p3 Overture red PETG; plates --p4 Overture white; joists --p5 Overture green; strip or bridges --p6 Anycubic translucent clear; floor --p1 Anycubic translucent purple; spikes --p7 Anycubic translucent grey. Separate roles reveal each load path.'],
    public:{title:'Partition along the joists',eyebrow:'Moraine Works / joinery / Partition along the joists',
      blurb:'Three ways to support a partition running in the direction of the floor joists.',
      meta:[['Reference','National Lumber Manufacturers Association · 1929 · plate XIII, T/V/X'],['Scale','Typical period sections at 4 mm per inch']],
      how:['T supports the wall sole and rough floor on doubled joists. X spreads the joists and carries the partition over solid bridges, leaving a passage between the bridges for pipes.',
        'V starts the upper studs on a partition plate between the joists, continuing them past the floor. A nailing strip let into their faces supports the floor edge and connects to the adjacent joist.',
        'Two representative spikes in V pass through joist, strip and stud; the other nails are omitted. The strip trench is a chosen interpretation, and X uses a wider lower plate to support both joists.',
        'Explode removes the upper wall first in T and X. In V the spikes leave first, followed by the floor, joists and strip, then the upper studs and plate. Lower stud stubs stay fixed.',
        'Print members on broad sides, the floor flat and spikes lengthwise. Protect slender shafts and trench corners. The model demonstrates fit and arrangement; remote joist supports are outside the detail.']},
    params:P,controls:[
      {type:'choice',key:'form',label:'Partition form',options:[{label:'Western T',set:{frame:0}},{label:'Balloon and braced V',set:{frame:1}},{label:'Spread for pipes X',set:{frame:2}}],note:'Rebuilds doubled joists, plate-and-strip framing or spread joists with bridges.',affects:'all'},
      {key:'sc',label:'Scale',min:3,max:5,step:.25,unit:' mm/in',note:'Rebuilds period sections, pipe passage, trenches and spikes.',affects:'all'},
      {key:'clr',label:'Fit per face',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds each bearing gap, stud opening and spike bore.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-30 -125 60 140',
    readouts:(P,D)=>[['Bearing / bore gap',P.clr.toFixed(2)+' mm','ok'],['Stud behind V trench',D.back.toFixed(2)+' mm',D.back<3?'warn':'ok'],
      ['Joist bearing on lower plate',D.V?'side attachment; span supports omitted':D.bearing.toFixed(2)+' mm',!D.V&&D.bearing<2?'warn':'ok'],
      ['Space between joists',D.gap.toFixed(2)+' mm'],['Pipe bay between bridges',D.X?D.pipeRun.toFixed(2)+' mm':'not the pipe form',D.X&&D.pipeRun<2?'warn':'ok'],
      ['Assembly',D.V?'plate ↓ · studs ↓ · strip → trenches · joists → · floor ↓ · spikes →':'plate ↓ · joists ↓ · bridges ↓ · floor ↓ · upper wall ↓']],
    counts:(P,D)=>({1:4,2:D.V?1:2,3:2,4:D.V?1:D.X?2:0,5:1,6:D.V?2:0}),
    parts:[{n:1,name:'partition studs',tok:'--p3',qty:4,status:'design'},{n:2,name:'partition plate and sole',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'floor joists',tok:'--p5',qty:2,status:'design'},{n:4,name:'nailing strip or solid bridges',tok:'--p6',qty:0,status:'design'},
      {n:5,name:'rough-floor strip',tok:'--p1',qty:1,status:'design'},{n:6,name:'fixing spikes',tok:'--p7',qty:0,status:'design'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:1.25*Math.max(D.L,D.top),theta:-.8,phi:1})
  });
})();
