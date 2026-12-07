// A10-11 · Ribbon let into studs; NLMA House Framing Details (1929), plate XII detail O.
// Seed: light-frame-sill helpers; three cropped continuous studs, one joist, inner-face ribbon.
// Typical 1929 actual sizes: 2x4 = 1⅝×3⅝, 2x8 = 1⅝×7½, 1x4 ribbon = 13/16×3⅝; sc=4 mm/in.
// Load −z: joist underside stops on ribbon top; ribbon underside stops on stud notch floors.
// Stud-to-joist spikes resist separation; two square-shank stand-ins in real bores. Other nails omitted.
// Default ribbon 3.25×14.50; trench 3.65 deep, 14.90 high; bearing and bore gaps .20 per face.
// Explode: spikes +x, joist +z, ribbon +y out of the inner-face trenches; studs stay.
// Clearance and ribbon-depth choice rebuild geometry; Explode is rigid motion; no pegs.
(function(){
  const A=Atlas,P={sc:4,t:1.625,w:3.625,jh:7.5,rt:.8125,rh:3.625,length:25,spacing:10,height:26,jlen:20,
    seat:8,nail:.18,head:.4,headT:.12,nailZ:[2,5],clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z),rect=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]];
  const yz=(q,x,X,holes=[])=>{const f=a=>a.map(([y,z])=>[z,y]),s=A.poly(f(q));holes.forEach(h=>s.holes.push(A.poly(f(h))));return A.extrude(s,X-x,0).rotateY(-Math.PI/2).translate(X,0,0);};
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,h=P.jh*k,rt=P.rt*k,rh=P.rh*k,L=P.length*k,H=P.height*k,
    J=P.jlen*k,a=P.seat*k,b=a+rh+2*c,ry=-rt-c,jx=t/2+c,n=P.nail*k,ny=ry+rt/2,r=n/2+c;
    return {k,c,t,w,h,rt,rh,L,H,J,a,b,ry,jx,n,ny,spacing:P.spacing*k,wall:w-rt-2*c,engage:rt,
      holes:P.nailZ.map(v=>rect(ny-r,ny+r,b+v*k-r,b+v*k+r)),fit:(b-a)-rh};}
  function pieces(P,D){const {k,c,t,w,h,rt,rh,L,H,J,a,b,ry,jx,n,ny,spacing,holes}=D,o=[];
    const put=(part,tag,geos,stage,explode)=>o.push({part,tag,geos,at:[0,0,0],stage,explode});
    for(const x of [-spacing,0,spacing])put(1,'notched stud '+x,[box(x-t/2,x+t/2,-w,0,0,a),
      box(x-t/2,x+t/2,-w,ry-c,a,b),yz(rect(-w,0,b,H),x-t/2,x+t/2,x===0?holes:[])],0,[0,0,0]);
    put(2,'ribbon',[box(-L/2,L/2,ry,-c,a+c,b-c)],2,[0,rt*5,0]);
    put(3,'joist',[yz(rect(ry,J,b,b+h),jx,jx+t,holes)],1,[0,0,H]);
    for(const v of P.nailZ){const nz=b+v*k,r=n/2,hr=P.head*k/2,x=jx+t+c;
      put(4,'spike '+v,[box(-t/2+c,x,ny-r,ny+r,nz-r,nz+r),box(x,x+P.headT*k,ny-hr,ny+hr,nz-hr,nz+hr)],0,[t*3,0,0]);}
    return o;}
  function elevation(svg,P,D){const {k,c,w,h,rt,rh,H,J,a,b,ry,n,ny}=D,o=[];
    const r=(y,Y,z,Z,tok,op=1)=>o.push(`<rect x="${y}" y="${-Z}" width="${Y-y}" height="${Z-z}" fill="var(${tok})" opacity="${op}" stroke="var(--ink)" stroke-width=".15"/>`);
    r(-w,0,0,a,'--p3');r(-w,ry-c,a,b,'--p3');r(-w,0,b,H,'--p3');r(ry,-c,a+c,b-c,'--p4');r(ry,J,b,b+h,'--p5',.65);
    for(const v of P.nailZ)r(ny-n/2,ny+n/2,b+v*k-n/2,b+v*k+n/2,'--p6');
    o.push(`<path d="M${rt*2},${-b-h-12}v10m-2,-3l2,3 2,-3 M${ry+rt/2},${-b+rh/3}v${rh/2}m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    o.push(`<text x="${-w}" y="8" font-size="3">O · inner-face trench · load ↓ joist → ribbon → notch floor</text>`);
    svg.setAttribute('viewBox',`${-w-6} ${-H-16} ${J+w+14} ${H+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Ribbon let into balloon studs',eyebrow:'design-library / joinery / ribbon-let-in',
    blurb:'A thin ledger let into three continuous studs carries an upper-floor joist. Two spikes connect the joist to the side of the middle stud.',
    meta:[['Index','A10-11'],['Reference','NLMA 1929 · plate XII O'],['Sizes','Typical 1929 actual sizes · 4 mm/in']],
    how:['The ribbon carries the joist on its narrow top edge and transfers that load into the horizontal floors of the stud notches. Continuous studs pass the floor without being stacked on it.',
      'Cut matching trenches in the inner faces, insert the ribbon from inside, lower the joist beside a stud and spike the two together. Explode removes spikes, lifts the joist, then pulls the ribbon inward; studs stay.',
      'A typical 1x4 ribbon is shown by default; a 1x6 choice deepens the trenches vertically. Neither ribbon is a full-depth girt. Other nails, wall finishes and the remote sill are omitted.',
      'Print studs on their outside faces with notches upward, ribbon and joist on broad faces, spikes lengthwise. Protect the notch corners and the fragile spike shanks.',
      'Studs --p3 Overture red PETG; ribbon --p4 Overture white; joist --p5 Overture green; spikes --p6 Anycubic translucent clear. The ledger is separate so its narrow bearing and the missing wood can be seen.'],
    public:{title:'Ribbon let into balloon studs',eyebrow:'Moraine Works / joinery / Ribbon let into studs',
      blurb:'A ledger seated in the inner faces of continuous studs supports an upper-floor joist.',
      meta:[['Reference','NLMA · House Framing Details · 1929 · plate XII O'],['Forms','Typical 1x4 or 1x6 ribbon']],
      how:['The joist bears on the ribbon top. The ribbon bears on the bottom of each stud notch, carrying the floor load into the continuous studs.',
        'Insert the ribbon into the inner-face notches, lower the joist beside a stud and spike the adjoining faces together. The two spikes run through actual openings.',
        'Explode withdraws the spikes first, then lifts the joist and pulls the ribbon horizontally out of the trenches. The studs remain fixed.',
        'The deeper ribbon option increases the vertical height of the notch. Other nails, finishes and the remote sill are omitted. These are typical sections, not a structural specification.',
        'Print studs on the faces opposite the notches, boards on broad faces and spikes lengthwise. Keep the notch corners sharp and protect the small shanks.']},
    params:P,controls:[{type:'choice',key:'ribbon',label:'Ribbon section',options:[{label:'1x4',set:{rh:3.625}},{label:'1x6',set:{rh:5.625}}],note:'Rebuilds a taller trench and raises the joist with the ribbon top.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the trench and spike bores with this gap per mating face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-21 -120 110 134',
    readouts:(P,D)=>[['Fit per face',D.c.toFixed(2)+' mm',Math.abs(D.fit-2*D.c)<1e-6?'ok':'warn'],['Stud behind trench',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],
      ['Ribbon edge bearing',D.engage.toFixed(2)+' mm',D.engage<2?'warn':'ok'],['Ribbon / trench height',D.rh.toFixed(2)+' / '+(D.b-D.a).toFixed(2)+' mm'],['Assembly','ribbon −y · joist ↓ · spikes −x']],
    parts:[{n:1,name:'notched studs',tok:'--p3',qty:3,status:'design'},{n:2,name:'ribbon',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'joist',tok:'--p5',qty:1,status:'design'},{n:4,name:'spikes',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,D.J/3,D.H/2],span:150,theta:-.8,phi:1.05})});
})();
