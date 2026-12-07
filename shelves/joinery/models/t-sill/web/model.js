// A10-05 · T-sill E / F; NLMA House Framing Details (1929), plate X, details E and F.
// Seed: light-frame-sill; E (stud directly on sill) default; F adds a sole under the stud.
// Typical 1929 actual sizes: 2x4 stud/sole, 2x8 joists/header, broad 2x10 sill; sc=4 mm/in.
// Load −z: joist underside and stud foot stop on sill top; F routes the stud through sole top.
// The header stands on edge between joist ends and studs, closing the end cavity; it is a draftstop.
// All bearing faces .20 mm apart; nails, mortar and anchorage outside this slice are omitted.
// Explode: stud, joists, draftstop, sole (F), sill lift in order; masonry stays.
// Choice and clearance rebuild; Explode is rigid motion. Cropped lengths are chosen for a coupon.
(function(){
  const A=Atlas,P={sc:4,sole:0,t:1.625,w:3.625,jh:7.5,sw:9.5,len:24,jlen:23,stud:22,spacing:12,masonry:2,margin:1,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,h=P.jh*k,L=P.len*k,J=P.jlen*k,H=P.stud*k,
    sw=P.sw*k,m=P.margin*k,b=P.masonry*k+c,z=b+t+c,y0=-w-c,yi=y0+sw,sz=z+(P.sole?t+c:0);
    return {k,c,t,w,h,L,J,H,sw,m,b,z,y0,yi,sz,spacing:P.spacing*k,bearing:yi-t-c,fit:sz-(P.sole?z+t:b+t)};}
  function pieces(P,D){const {c,t,w,h,L,J,H,m,b,z,y0,yi,sz,spacing}=D,o=[];
    const put=(part,tag,geo,stage,lift)=>o.push({part,tag,geos:[geo],at:[0,0,0],stage,explode:[0,0,lift]});
    put(1,'masonry',box(-L/2-m,L/2+m,y0-m,yi+m,0,b-c),0,0);
    put(2,'sill',box(-L/2,L/2,y0,yi,b,b+t),4,t*2);
    put(3,'draftstop header',box(-L/2,L/2,0,t,z,z+h),2,H*.6);
    for(const x of [-spacing/2,spacing/2])put(4,'joist '+x,box(x-t/2,x+t/2,t+c,J,z,z+h),1,H);
    put(5,'stud',box(-t/2,t/2,y0,-c,sz,sz+H),0,H*1.5);
    if(P.sole)put(6,'sole',box(-L/2,L/2,y0,-c,z,z+t),3,t*4);
    return o;}
  function elevation(svg,P,D){const {c,t,w,h,J,H,m,b,z,y0,yi,sz}=D,o=[];
    const r=(x,X,z,Z,tok)=>o.push(`<rect x="${x}" y="${-Z}" width="${X-x}" height="${Z-z}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    r(y0-m,yi+m,0,b-c,'--p3');r(y0,yi,b,b+t,'--p4');r(0,t,z,z+h,'--p5');r(t+c,J,z,z+h,'--p6');
    if(P.sole)r(y0,-c,z,z+t,'--p7');r(y0,-c,sz,sz+H,'--p1');
    o.push(`<path d="M${y0+w/2},${-sz-H-12}v10m-2,-3l2,3 2,-3 M${J/2},${-z-h-12}v10m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    o.push(`<text x="${y0-m}" y="8" font-size="3">${P.sole?'F · sole under stud':'E · stud on sill'} · section · draftstop closes joist ends</text>`);
    svg.setAttribute('viewBox',`${y0-m-4} ${-sz-H-16} ${J-y0+m+12} ${sz+H+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'T-sill with draftstop header',eyebrow:'design-library / joinery / t-sill',
    blurb:'Two joist ends meet an upright draftstop header while the wall stud stands behind it on the sill. Form F adds a sole beneath the stud.',
    meta:[['Index','A10-05'],['Reference','NLMA 1929 · plate X E/F'],['Sizes','Typical dressed sections · 4 mm/in']],
    how:['The T-sill closes the ends of the floor framing while keeping the stud load on the sill. The draftstop is an edge-set board; its purpose here is closure, not a lintel over a wall opening.',
      'Lay the sill, add the sole for F, stand the draftstop, set the joists against it and raise the stud behind it. Explode reverses those steps; the masonry stays.',
      'E places the stud directly on the sill. F raises only the stud on a 2x4 sole. The header and joists retain their common lower bearing level.',
      'Nails, mortar and remote anchors are omitted. The small display gaps explain separate pieces; they are not deliberate draught paths in a building.',
      'Print the sill and masonry flat, the stud and joists on broad sides, the draftstop and sole on broad faces. Watch thin board edges and elephant foot at the bearing faces.',
      'Masonry --p3 Overture red PETG; sill --p4 Overture white; draftstop --p5 Overture green; joists --p6 Anycubic translucent clear; stud --p1 Anycubic translucent purple; sole --p7 Anycubic translucent grey. Roles show the two load paths.'],
    public:{title:'T-sill with draftstop header',eyebrow:'Moraine Works / joinery / T-sill',
      blurb:'A header closes the joist ends while the studs stand behind it, either on the sill or on a sole.',
      meta:[['Reference','NLMA · House Framing Details · 1929 · plate X E/F'],['Scale','4 mm/in · typical sizes']],
      how:['The upright draftstop header closes the end cavity of the floor. Joists and studs bear on the sill, which transfers their weight to the masonry.',
        'Choose E for a stud directly on the sill, or F for a sole beneath the stud. The sole adds a cross-grain layer under the wall while leaving the joists at their original level.',
        'Explode lifts the stud, joists, draftstop, optional sole and sill in order. Reverse this to see the assembly.',
        'Nails, mortar and remote anchors are omitted. Display gaps separate the members; a real draftstop needs continuous closure. The model does not establish fire performance or capacity.',
        'Print the members on broad faces and the masonry on its base. Keep bearing edges free of elephant foot and protect the thin draftstop edge.']},
    params:P,controls:[{type:'choice',key:'form',label:'Stud bearing',options:[{label:'On sill E',set:{sole:0}},{label:'On sole F',set:{sole:1}}],note:'Rebuilds with a sole beneath the stud in F.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps at the bearing and end faces.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-24 -125 124 140',counts:P=>({6:P.sole?1:0}),
    readouts:(P,D)=>[['Fit per face',D.c.toFixed(2)+' mm',Math.abs(D.fit-D.c)<1e-6?'ok':'warn'],['Joist bearing',D.bearing.toFixed(1)+' mm',D.bearing<2?'warn':'ok'],
      ['Stud bearing',P.sole?'sole → sill':'sill'],['Draftstop thickness',D.t.toFixed(1)+' mm',D.t<2?'warn':'ok'],['Assembly','sill ↓ · sole ↓ (F) · header ↓ · joists ↓ · stud ↓']],
    parts:[{n:1,name:'masonry',tok:'--p3',qty:1,status:'design'},{n:2,name:'sill',tok:'--p4',qty:1,status:'design'},{n:3,name:'draftstop header',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'joists',tok:'--p6',qty:2,status:'design'},{n:5,name:'stud',tok:'--p1',qty:1,status:'design'},{n:6,name:'sole (F)',tok:'--p7',qty:0,status:'design'}],
    view:(P,D)=>({center:[0,D.J/3,(D.sz+D.H)/2],span:155,theta:-.85,phi:1.1})});
})();
