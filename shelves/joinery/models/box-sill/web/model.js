// A10-03 · Box sill · NLMA House Framing Details (1929), plate X, C; plate inspected.
// Seed: gambrel-purlin-break / principal-rafter-heel / purlin-post Atlas idiom.
// Typical sizes: 4x6 sill 3⅝×5⅝, 2x10 joists 1⅝×9½, 2x4 wall 1⅝×3⅝ inches; sc=4 mm/in.
// Choice: two joist ends, short stud stubs and one rough-floor strip; masonry below omitted.
// Load −z: studs → sole → rough floor → header/joists → sill; horizontal top faces stop descent.
// Sill stays. Explode reverses raising: studs, sole, floor, joists, header, each vertically up.
// Nails and foundation anchorage omitted; bearing faces and end butts are clr=.20 mm apart.
// Scale and clearance are dimension controls (rebuild); Explode is rigid motion only.
(function () {
  const A=Atlas,P={sc:4,t:1.625,wall:3.625,sillW:5.625,sillH:3.625,jh:9.5,floor:.875,
    width:22,reach:19,spacing:16,deck:9,studH:8,travel:5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.wall*k,L=P.width*k,R=P.reach*k,h=P.jh*k,
    sw=P.sillW*k,sh=P.sillH*k,f=P.floor*k,deck=P.deck*k,sp=P.spacing*k,st=P.studH*k,
    jz=sh+c,fz=jz+h+c,sz=fz+f+c,uz=sz+t+c;
    return {k,c,t,w,L,R,h,sw,sh,f,deck,sp,st,jz,fz,sz,uz,top:uz+st,bearing:sw-t-c,fit:sw>t+c,travel:P.travel*k};}
  function pieces(P,D){const {c,t,w,L,R,h,sw,sh,f,deck,sp,st,jz,fz,sz,uz,travel}=D,out=[];
    const put=(part,tag,g,stage,lift)=>out.push({part,tag,geos:[g],at:[0,0,0],stage,explode:[0,0,lift]});
    put(1,'sill',box(0,sw,-L/2,L/2,0,sh),0,0);
    put(2,'header',box(0,t,-L/2,L/2,jz,jz+h),4,travel);
    for(const y of [-sp/2,sp/2])put(3,'joist '+y,box(t+c,R,y-t/2,y+t/2,jz,jz+h),3,2*travel);
    put(4,'rough floor',box(0,deck,-L/2,L/2,fz,fz+f),2,3*travel);
    put(5,'sole',box(0,w,-L/2,L/2,sz,sz+t),1,4*travel);
    for(const y of [-sp/2,sp/2])put(6,'stud '+y,box(0,w,y-t/2,y+t/2,uz,uz+st),0,5*travel);
    return out;}
  function elevation(svg,P,D){const {t,w,R,h,sw,sh,f,deck,st,jz,fz,sz,uz,top}=D,o=[];
    const rc=(x,X,z,Z,tok)=>o.push(`<rect x="${x}" y="${-Z}" width="${X-x}" height="${Z-z}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    rc(0,sw,0,sh,'--p3');rc(0,t,jz,jz+h,'--p4');rc(t+D.c,R,jz,jz+h,'--p5');
    rc(0,deck,fz,fz+f,'--p6');rc(0,w,sz,sz+t,'--p1');rc(0,w,uz,uz+st,'--p7');
    o.push(`<path d="M${w/2},${-top-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push('<text x="0" y="9" font-size="3">C · load ↓ wall → floor → joists/header → sill</text>');
    svg.setAttribute('viewBox',`-5 ${-top-16} ${R+12} ${top+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Box sill — western frame',eyebrow:'design-library / joinery / box-sill',
    blurb:'The wall starts on a floor platform: joists butt against an edge header, both bear on the sill, and the rough floor runs out beneath the wall sole.',
    meta:[['Index','A10-03'],['Reference','NLMA 1929 · plate X, C'],['Scale','4 mm/in · typical 1929 sizes']],
    how:['The sill carries the floor ends and header. The wall bears through its sole and rough floor onto that platform. Nails hold the butted ends and restrain separation; bearing alone does not resist uplift.',
      'Set the header and joists on the sill, nail their ends, lay the rough floor to the outside edge, then raise the sole and studs. The model uses one floor strip to expose the joist ends.',
      'Explode lifts the studs, sole, floor, joists and header in that order. The sill remains on its foundation datum. Nails, masonry and foundation anchors are omitted.',
      'Print boards on their broad faces and studs on a side. Watch the thin floor strip for warping and keep the butt ends square; the 0.20 mm gaps teach fit, not a construction tolerance.',
      'Sill --p3 Overture red PETG; header --p4 Overture white; joists --p5 Overture green; floor --p6 Anycubic translucent clear; sole --p1 Anycubic translucent purple; studs --p7 Anycubic translucent grey. Separate roles expose the bearing stack.'],
    public:{title:'Box sill — western frame',eyebrow:'Moraine Works / joinery / Box sill',
      blurb:'A floor platform on a foundation sill carries the wall above it, one story at a time.',
      meta:[['Reference','National Lumber Manufacturers Association · 1929 · plate X, C'],['Members','Typical period dimension lumber']],
      how:['The header closes the floor joist ends. Both bear on the sill, and the rough floor extends to the outside edge beneath the wall sole.',
        'The studs load the sole, the sole loads the floor, and the header and joists carry that weight to the sill. Nails keep the butted members together; the bearing faces alone do not hold against uplift.',
        'Explode reverses assembly: studs, sole, rough floor, joists, header. The sill stays. Nails, masonry and foundation anchorage are omitted from this detail.',
        'Sizes are typical 1929 sections at 4 mm per inch. Print boards on their broad faces and studs on a side; prevent the floor strip from warping. This is a geometry study.']},
    params:P,controls:[
      {key:'sc',label:'Scale',min:3,max:5,step:.25,unit:' mm/in',note:'Rebuilds every period lumber section and the cut lengths.',affects:'all'},
      {key:'clr',label:'Bearing clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps at the sill, floor, sole and joist ends.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-5 -115 90 130',
    readouts:(P,D)=>[['Bearing gap',P.clr.toFixed(2)+' mm','ok'],['Joist seat on sill',D.bearing.toFixed(2)+' mm',D.fit&&D.bearing>2?'ok':'warn'],
      ['Rough floor thickness',D.f.toFixed(2)+' mm',D.f<2?'warn':'ok'],['Assembly','header ↓ · joists ↓ · floor ↓ · sole ↓ · studs ↓']],
    parts:[{n:1,name:'sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'header joist',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'floor joists',tok:'--p5',qty:2,status:'design'},{n:4,name:'rough-floor strip',tok:'--p6',qty:1,status:'design'},
      {n:5,name:'wall sole',tok:'--p1',qty:1,status:'design'},{n:6,name:'stud stubs',tok:'--p7',qty:2,status:'design'}],
    view:(P,D)=>({center:[D.R/2,0,D.top/2],span:1.15*Math.max(D.L,D.top,D.R),theta:.8,phi:1})
  });
})();
