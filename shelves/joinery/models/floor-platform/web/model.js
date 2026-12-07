// A10-13 · Floor platform · NLMA House Framing Details (1929), plate XII, Q; plate inspected.
// Seed: gambrel-purlin-break / principal-rafter-heel / purlin-post Atlas idiom.
// Typical sizes: 2x4 wall/plates 1⅝×3⅝, 2x10 floor 1⅝×9½ inches; sc=4 mm/in.
// Choice: doubled lower-wall top plate, two lower stud stubs, one floor strip and upper sole.
// Upper studs, sheathing and nails omitted to expose the platform; no timber-frame joinery.
// Load −z: sole → floor → header/joists → top plates → lower studs; level top faces stop descent.
// Explode: sole, floor, joists, header, upper plate, lower plate; lower studs stay.
// Every bearing face and joist end has clr=.20 mm; scale/clearance rebuild, Explode is rigid motion.
(function () {
  const A=Atlas,P={sc:4,t:1.625,wall:3.625,jh:9.5,floor:.875,width:22,reach:19,spacing:16,
    deck:9,stub:7,travel:5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.wall*k,L=P.width*k,R=P.reach*k,h=P.jh*k,
    f=P.floor*k,deck=P.deck*k,sp=P.spacing*k,st=P.stub*k,pz=st+c,qz=pz+t+c,
    jz=qz+t+c,fz=jz+h+c,sz=fz+f+c;
    return {k,c,t,w,L,R,h,f,deck,sp,st,pz,qz,jz,fz,sz,top:sz+t,bearing:w-t-c,travel:P.travel*k};}
  function pieces(P,D){const {c,t,w,L,R,h,f,deck,sp,st,pz,qz,jz,fz,sz,travel}=D,out=[];
    const put=(part,tag,g,stage,lift)=>out.push({part,tag,geos:[g],at:[0,0,0],stage,explode:[0,0,lift]});
    for(const y of [-sp/2,sp/2])put(1,'lower stud '+y,box(0,w,y-t/2,y+t/2,0,st),0,0);
    put(2,'lower top plate',box(0,w,-L/2,L/2,pz,pz+t),5,travel);
    put(2,'upper top plate',box(0,w,-L/2,L/2,qz,qz+t),4,2*travel);
    put(3,'header',box(0,t,-L/2,L/2,jz,jz+h),3,3*travel);
    for(const y of [-sp/2,sp/2])put(4,'joist '+y,box(t+c,R,y-t/2,y+t/2,jz,jz+h),2,4*travel);
    put(5,'rough floor',box(0,deck,-L/2,L/2,fz,fz+f),1,5*travel);
    put(6,'upper sole',box(0,w,-L/2,L/2,sz,sz+t),0,6*travel);
    return out;}
  function elevation(svg,P,D){const {c,t,w,R,h,f,deck,st,pz,qz,jz,fz,sz,top}=D,o=[];
    const rc=(x,X,z,Z,tok)=>o.push(`<rect x="${x}" y="${-Z}" width="${X-x}" height="${Z-z}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    rc(0,w,0,st,'--p3');rc(0,w,pz,pz+t,'--p4');rc(0,w,qz,qz+t,'--p4');
    rc(0,t,jz,jz+h,'--p5');rc(t+c,R,jz,jz+h,'--p6');rc(0,deck,fz,fz+f,'--p1');rc(0,w,sz,sz+t,'--p7');
    o.push(`<path d="M${w/2},${-top-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push('<text x="0" y="9" font-size="3">Q · load ↓ sole → floor → plates → lower wall</text>');
    svg.setAttribute('viewBox',`-5 ${-top-16} ${R+12} ${top+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Floor platform — western frame',eyebrow:'design-library / joinery / floor-platform',
    blurb:'The next story starts on the floor below it: an edge header and joists sit on the lower wall plates, with rough flooring and an upper sole above.',
    meta:[['Index','A10-13'],['Reference','NLMA 1929 · plate XII, Q'],['Scale','4 mm/in · typical period sections']],
    how:['The lower wall carries the floor through its top plates. The next wall stands on its own sole on the rough floor. The header closes the ends; nails connect the joist butts and keep the platform together.',
      'Set the two top plates over the lower studs, then the header and joists. Lay the rough floor to the outside and place the next wall sole. Two lower studs and one floor strip keep the load path visible.',
      'Explode lifts the upper sole first, then the floor, joists, header and each top plate. The lower studs stay. Upper studs, diagonal sheathing and all nails are omitted.',
      'Print the joists, plates and floor on broad faces, the studs on a side. Watch the rough-floor strip for warping and remove elephant foot from the 0.20 mm bearing gaps.',
      'Lower studs --p3 Overture red PETG; plates --p4 Overture white; header --p5 Overture green; joists --p6 Anycubic translucent clear; floor --p1 Anycubic translucent purple; sole --p7 Anycubic translucent grey. Each role separates from the load stack.'],
    public:{title:'Floor platform — western frame',eyebrow:'Moraine Works / joinery / Floor platform',
      blurb:'Each story rests on a floor platform carried by the wall below.',
      meta:[['Reference','National Lumber Manufacturers Association · 1929 · plate XII, Q'],['Detail','Upper-floor platform with doubled top plates']],
      how:['The lower studs support top plates. The header and joists bear on those plates, and the rough floor spans their tops beneath the next wall sole.',
        'Nailing connects the joist ends to the header and secures the floor and wall. The model omits nails, sheathing and upper studs to expose the bearing stack.',
        'Explode reverses raising: upper sole, floor, joists, header, then the two top plates. The lower studs stay in place.',
        'Typical 1929 lumber sizes are reduced to 4 mm per inch. Print boards on broad faces and stud stubs on a side; guard against floor-strip warping. Geometry alone does not establish load capacity.']},
    params:P,controls:[
      {key:'sc',label:'Scale',min:3,max:5,step:.25,unit:' mm/in',note:'Rebuilds the lumber sections and all cut lengths together.',affects:'all'},
      {key:'clr',label:'Bearing clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds each bearing gap and the butt against the header.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-5 -110 90 130',
    readouts:(P,D)=>[['Bearing gap',P.clr.toFixed(2)+' mm','ok'],['Joist seat on plate',D.bearing.toFixed(2)+' mm',D.bearing<2?'warn':'ok'],
      ['Floor thickness',D.f.toFixed(2)+' mm',D.f<2?'warn':'ok'],['Assembly','plates ↓ · header ↓ · joists ↓ · floor ↓ · sole ↓']],
    parts:[{n:1,name:'lower stud stubs',tok:'--p3',qty:2,status:'design'},{n:2,name:'lower-wall top plates',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'header joist',tok:'--p5',qty:1,status:'design'},{n:4,name:'floor joists',tok:'--p6',qty:2,status:'design'},
      {n:5,name:'rough-floor strip',tok:'--p1',qty:1,status:'design'},{n:6,name:'upper wall sole',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.R/2,0,D.top/2],span:1.2*Math.max(D.L,D.top,D.R),theta:.8,phi:1})
  });
})();
