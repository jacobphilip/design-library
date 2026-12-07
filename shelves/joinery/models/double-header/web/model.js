// A10-17 · Double header over an opening; NLMA House Framing Details (1929), plate XVI.
// Seed: staged board helpers; average/narrow opening, one king plus one jack makes each doubled jamb.
// Typical 1929 actual sizes: 2x4 = 1⅝×3⅝ studs/plates, two 2x6 = 1⅝×5⅝ headers; sc=4 mm/in.
// Load −z: plate → cripple feet on header tops → header undersides on jack tops → sole.
// Full-height kings locate the header ends; no tenons or pegs. Nails omitted; pair has no filler.
// Default gaps .20 at bearings, header ends and between header plies; header bears 6.50 on each jack.
// Explode +z: top plate, cripples, header pair, jacks, kings; sole stays. Raising reversed.
// Opening width and clearance rebuild geometry; Explode is rigid motion; heights are cropped.
(function(){
  const A=Atlas,P={sc:4,t:1.625,w:3.625,hh:5.625,opening:16,jack:11,cripple:6,margin:1,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,h=P.hh*k,o=P.opening*k/2,J=P.jack*k,C=P.cripple*k,
    b=t+c,hz=b+J+c,cz=hz+h+c,top=cz+C,kx=o+t+c,L=2*(kx+t+P.margin*k);
    return {k,c,t,w,h,o,J,C,b,hz,cz,top,kx,L,edge:(w-2*t-c)/2,bearing:t,fit:hz-b-J};}
  function pieces(P,D){const {c,t,w,h,o,J,C,b,hz,cz,top,kx,L}=D,a=[];
    const put=(part,tag,geo,stage,lift)=>a.push({part,tag,geos:[geo],at:[0,0,0],stage,explode:[0,0,lift]});
    put(1,'sole',box(-L/2,L/2,-w/2,w/2,0,t),0,0);
    for(const s of [-1,1]){
      const x=s<0?-kx-t:kx;put(2,'king '+s,box(x,x+t,-w/2,w/2,b,top),4,top*.2);
      const j=s<0?-o-t:o;put(3,'jack '+s,box(j,j+t,-w/2,w/2,b,b+J),3,top*.4);
      const y=s<0?-c/2-t:c/2;put(4,'header ply '+s,box(-o-t,o+t,y,y+t,hz,hz+h),2,top*.7);
      const cr=s*o/2;put(5,'cripple '+s,box(cr-t/2,cr+t/2,-w/2,w/2,cz,top),1,top);
    }
    put(6,'top plate',box(-L/2,L/2,-w/2,w/2,top+c,top+c+t),0,top*1.5);return a;}
  function elevation(svg,P,D){const {c,t,w,h,o,J,b,hz,cz,top,kx,L}=D,a=[];
    const r=(x,X,z,Z,tok)=>a.push(`<rect x="${x}" y="${-Z}" width="${X-x}" height="${Z-z}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    r(-L/2,L/2,0,t,'--p3');for(const s of [-1,1]){const x=s<0?-kx-t:kx,j=s<0?-o-t:o;
      r(x,x+t,b,top,'--p4');r(j,j+t,b,b+J,'--p5');r(s*o/2-t/2,s*o/2+t/2,cz,top,'--p1');}
    r(-o-t,o+t,hz,hz+h,'--p6');r(-L/2,L/2,top+c,top+c+t,'--p7');
    a.push(`<path d="M0,${-top-t-14}v10m-2,-3l2,3 2,-3 M${-o-t/2},${-hz-h/2}v${h/3}m-2,-3l2,3 2,-3 M${o+t/2},${-hz-h/2}v${h/3}m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    // End section inset exposes both header plies and their separate bearing faces.
    const ix=L/2+w;r(ix-w/2,ix+w/2,hz-t-c,hz-c,'--p5');r(ix-c/2-t,ix-c/2,hz,hz+h,'--p6');r(ix+c/2,ix+c/2+t,hz,hz+h,'--p6');
    a.push(`<text x="${ix-w/2}" y="${-hz-h-4}" font-size="3">PAIR · END</text><text x="${-L/2}" y="8" font-size="3">Load ↓ plate → cripples → two headers → jacks → sole</text>`);
    svg.setAttribute('viewBox',`${-L/2-6} ${-top-t-18} ${L+2*w+12} ${top+t+32}`);svg.innerHTML=a.join('');}
  Atlas.run({title:'Double header over an opening',eyebrow:'design-library / joinery / double-header',
    blurb:'Two headers on edge bridge a wall opening. Short jack studs carry their ends beside full-height kings, with two cripple studs up to the plate.',
    meta:[['Index','A10-17'],['Reference','NLMA 1929 · plate XVI, average and narrow openings'],['Sections','Typical 2x4 framing and 2x6 headers · 4 mm/in']],
    how:['The opening removes studs from the load path. The header pair carries the cripple loads across that gap into the jack tops, then down to the sole. The king beside each jack completes the doubled jamb.',
      'Stand kings and jacks on the sole, lower the two headers onto the jacks, add the cripples and top plate. Explode reverses this order, leaving the sole fixed.',
      'Two separate header plies sit on edge. Their combined thickness is slightly less than the stud width; this coupon leaves the small centre seam unfilled. Nails and finishes are omitted.',
      'The opening slider changes the bridge length. The model demonstrates bearing and assembly, not allowable span. Keep the header ends square and fully supported by the jacks.',
      'Print all studs and headers on broad side faces, plates on their broad faces. Upright printed studs would put bending across weak layer joints; protect the slender cripples.',
      'Sole --p3 Overture red PETG; kings --p4 Overture white; jacks --p5 Overture green; headers --p6 Anycubic translucent clear; cripples --p1 Anycubic translucent purple; top plate --p7 Anycubic translucent grey. The roles trace the load around the opening.'],
    public:{title:'Double header over an opening',eyebrow:'Moraine Works / joinery / Double header',
      blurb:'A pair of edge-set headers diverts wall load around a door or window opening.',
      meta:[['Reference','NLMA · House Framing Details · 1929 · plate XVI'],['Framing','Header pair · doubled jambs · two cripples']],
      how:['The cripple studs bring load from the top plate onto the header pair. Each header end bears on a short jack stud; a full-height king stands beside it to form the doubled jamb.',
        'Set the kings and jacks on the sole, place the headers, then add the cripples and top plate. Explode removes these in reverse order while the sole stays fixed.',
        'Both header plies are separate boards on edge. An end section shows the pair. The small centre seam has no filler in this coupon; nails and wall finishes are omitted.',
        'Changing the opening changes the header span. The typical sections illustrate the arrangement and do not establish a permitted load or span.',
        'Print studs and headers on broad sides and plates on broad faces. Keep the bearing ends flat and protect the short, slender cripples.']},
    params:P,controls:[{key:'opening',label:'Opening width',min:12,max:24,step:1,unit:' in',note:'Rebuilds the header span and moves both doubled jambs.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds each bearing gap, jamb seam and header-ply gap.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-54 -126 148 140',
    readouts:(P,D)=>[['Fit per face',D.c.toFixed(2)+' mm',Math.abs(D.fit-D.c)<1e-6?'ok':'warn'],['Header bearing per end',D.bearing.toFixed(2)+' mm',D.bearing<2?'warn':'ok'],
      ['Pair inside stud width',D.edge.toFixed(2)+' mm margin each face',D.edge<0?'warn':'ok'],['Opening span',2*D.o+' mm'],['Assembly','kings ↓ · jacks ↓ · headers ↓ · cripples ↓ · plate ↓']],
    parts:[{n:1,name:'sole',tok:'--p3',qty:1,status:'design'},{n:2,name:'king studs',tok:'--p4',qty:2,status:'design'},{n:3,name:'jack studs',tok:'--p5',qty:2,status:'design'},
      {n:4,name:'header plies',tok:'--p6',qty:2,status:'design'},{n:5,name:'cripples',tok:'--p1',qty:2,status:'design'},{n:6,name:'top plate',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:Math.max(D.L,D.top)*1.25,theta:-1.15,phi:1.1})});
})();
