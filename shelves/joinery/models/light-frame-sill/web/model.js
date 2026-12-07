// A10-02 / A10-04 · Balloon B / braced D sill; NLMA House Framing Details (1929), plate X.
// Seed: principal-rafter-heel helpers and staged motion; plate B is the default.
// Typical 1929 actual sizes: 2x4 studs, 2x8 joist, 2x6 light sill or 4x6 heavy sill; sc=4 mm/in.
// Load −z: stud feet and joist underside stop on sill top; sill underside bears on masonry.
// Two square-shank spike stand-ins pass through real holes; other nails and remote anchors omitted.
// clr=.20 at bearing faces and each bore face; 6.50 shanks of lumber, 1.12 spike bores.
// Explode: spikes −x, stud +z, joist +z, sill +z; masonry stays. Raising runs backwards.
// Choice and clearance rebuild geometry; Explode is rigid motion. Lengths are cropped coupons.
(function(){
  const A=Atlas,P={sc:4,heavy:0,t:1.625,w:3.625,jh:7.5,sw:5.625,sh:3.625,len:20,jlen:22,stud:22,
    masonry:3,margin:1,nail:.18,head:.4,headT:.12,nailY:1.8,nailZ:[2,5],clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z),rect=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]];
  const yz=(q,x,X,holes=[])=>{const f=a=>a.map(([y,z])=>[z,y]),s=A.poly(f(q));holes.forEach(h=>s.holes.push(A.poly(f(h))));return A.extrude(s,X-x,0).rotateY(-Math.PI/2).translate(X,0,0);};
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,h=P.jh*k,sw=P.sw*k,sh=(P.heavy?P.sh:P.t)*k;
    const m=P.margin*k,L=P.len*k,J=P.jlen*k,H=P.stud*k,b=P.masonry*k+c,z=b+sh+c,n=P.nail*k,ny=P.nailY*k;
    return {k,c,t,w,h,sw,sh,m,L,J,H,b,z,n,ny,holes:P.nailZ.map(a=>rect(ny-n/2-c,ny+n/2+c,z+a*k-n/2-c,z+a*k+n/2+c)),
      bearing:Math.min(w,sw-m),fit:n+2*c>=n,wall:Math.min(ny-n/2-c,w-ny-n/2-c)};}
  function pieces(P,D){const {k,c,t,w,h,sw,sh,m,L,J,H,b,z,n,ny,holes}=D,out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    put(1,'masonry',[box(-L/2-m,L/2+m,-m-m,sw,0,b-c)],0,[0,0,0]);
    put(2,'sill',[box(-L/2,L/2,-m,sw-m,b,b+sh)],3,[0,0,sh*1.5]);
    put(3,'joist',[yz(rect(0,J,z,z+h),-t-c,-c,holes)],2,[0,0,H*.8]);
    put(4,'stud',[yz(rect(0,w,z,z+H),0,t,holes)],1,[0,0,H]);
    for(const a of P.nailZ){const nz=z+a*k,r=n/2,hr=P.head*k/2,x=-t-c-c;
      put(5,'spike '+a,[box(x,t-c,ny-r,ny+r,nz-r,nz+r),box(x-P.headT*k,x,ny-hr,ny+hr,nz-hr,nz+hr)],0,[-4*t,0,0]);}
    return out;}
  function elevation(svg,P,D){const {k,c,t,w,h,sw,sh,m,J,H,b,z,n,ny}=D,o=[];
    const r=(x,X,z,Z,tok,op=1)=>o.push(`<rect x="${x}" y="${-Z}" width="${X-x}" height="${Z-z}" fill="var(${tok})" opacity="${op}" stroke="var(--ink)" stroke-width=".15"/>`);
    r(-2*m,sw,0,b-c,'--p3');r(-m,sw-m,b,b+sh,'--p4');r(0,J,z,z+h,'--p5');r(0,w,z,z+H,'--p6',.65);
    for(const a of P.nailZ)r(ny-n/2,ny+n/2,z+a*k-n/2,z+a*k+n/2,'--p1');
    o.push(`<path d="M${w/2},${-z-H-12}v10m-2,-3l2,3 2,-3 M${J/2},${-z-h-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    o.push(`<text x="${-2*m}" y="8" font-size="3">${P.heavy?'D · heavy sill':'B · light sill'} · side elevation · stud beside joist · load ↓ sill</text>`);
    svg.setAttribute('viewBox',`${-2*m-4} ${-z-H-16} ${J+2*m+12} ${z+H+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Balloon and braced frame sills',eyebrow:'design-library / joinery / light-frame-sill',
    blurb:'A stud and a joist stand side by side on one sill, with two spikes tying their sides together. Choose the light balloon sill B or the heavy braced sill D.',
    meta:[['Index','A10-02 / A10-04'],['Source','NLMA 1929 · plate X, B and D'],['Scale','4 mm/in · typical actual sizes']],
    how:['The stud foot and joist underside deliver gravity load directly to the sill. Continuous balloon studs avoid a floor-depth cross-grain stack at each storey; the sill itself can still shrink.',
      'Lay the sill on masonry, lower the joist, stand the stud beside it, then spike their sides. Explode withdraws the spikes, lifts the stud, lifts the joist, then lifts the sill.',
      'B uses a typical 2x6 sill; D uses a 4x6. The drawings supply the arrangement, not these coupon lengths. Remote anchorage, mortar and other nails are omitted.',
      'Print sill and masonry on their bases, stud and joist on broad sides, spikes lengthwise. The thin spikes are fragile; keep hole mouths free of elephant foot.',
      'Masonry --p3 Overture red PETG; sill --p4 Overture white; joist --p5 Overture green; stud --p6 Anycubic translucent clear; spikes --p1 Anycubic translucent purple. Separate roles expose the shared bearing level.'],
    public:{title:'Balloon and braced frame sills',eyebrow:'Moraine Works / joinery / Balloon and braced frame sills',
      blurb:'Studs and floor joists share a sill: two versions of the base of an American framed wall.',
      meta:[['Reference','NLMA · House Framing Details · 1929 · plate X B/D'],['Sizes','Typical 1929 dressed lumber at 4 mm/in']],
      how:['The stud and joist stand beside one another on the sill. Gravity bears on its upper face, then passes into the masonry below. The spikes tie the adjoining member faces.',
        'Balloon form B uses a light sill. Braced form D uses a heavier sill. Continuous studs reduce the cross-grain stack between storeys; they do not eliminate sill shrinkage.',
        'Explode reverses assembly: spikes withdraw along their shanks, then stud, joist and sill lift. The masonry stays.',
        'The two spikes have actual openings through both members. Mortar, remote anchorage and other nails are omitted. This is a geometry study, not a capacity rating.',
        'Print the sill on its underside, the stud and joist on broad sides and the spikes lengthwise. Watch fragile shanks and narrowed hole mouths.']},
    params:P,controls:[{type:'choice',key:'form',label:'Sill form',options:[{label:'Balloon B',set:{heavy:0}},{label:'Braced D',set:{heavy:1}}],note:'Rebuilds the light sill as a heavy sill while retaining direct bearing.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds bearing gaps and spike openings per face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-12 -130 112 144',
    readouts:(P,D)=>[['Bearing / bore gap',P.clr.toFixed(2)+' mm','ok'],['Joist bearing',D.bearing.toFixed(1)+' mm',D.bearing<2?'warn':'ok'],
      ['Bore edge wood',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Spike / opening',D.n.toFixed(2)+' / '+(D.n+2*D.c).toFixed(2)+' mm',D.fit?'ok':'warn'],['Assembly','sill ↓ · joist ↓ · stud ↓ · spikes +x']],
    parts:[{n:1,name:'masonry',tok:'--p3',qty:1,status:'design'},{n:2,name:'sill',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'joist',tok:'--p5',qty:1,status:'design'},{n:4,name:'stud',tok:'--p6',qty:1,status:'design'},{n:5,name:'spikes',tok:'--p1',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,D.J/3,(D.z+D.H)/2],span:145,theta:-.9,phi:1.1})});
})();
