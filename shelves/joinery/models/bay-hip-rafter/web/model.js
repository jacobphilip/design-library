// A10-31 · Bay-roof hip rafter over a canted corner ✅ NLMA, House Framing Details, 7th ed. 1929 (public domain, archive.org
// HouseFramingDetails), plate XVII, "ROOF": the bay's rafters converging on its canted plate, a hip over each canted corner. Reading it: a
// canted bay's own roof is hipped; at each 135° corner of its plate a hip rafter is seated over the corner — a bird's mouth wrapping the
// plate's outer corner — its tail to the eaves' corner, its head at the apex by the house's wall; the jacks of the two faces either side
// are seated on the plate and cut at the head to the hip's side. Because the corner is obtuse the hip runs on the 67.5° bisector and
// climbs at 0.92 of the commons' pitch; it is dropped a little so its top corners stay under the two faces. Load: the jacks bear on the
// plate and are nailed to the hip; the hip carries its share down into the canted corner.
// Defaults (mm, a coupon at 1:6): the plate 15 x 7, rafters and hip 7 x 24 (2x6), pitch 8 in 12, tails 10 out; every face 0.20 apart.
// Explode: the jacks come away from the hip (stage 0), the hip lifts off the corner (1); the plate stays. Built 2026-09-27 for the
// Chisholm House (assemblies/chisholm-house/, HABS MD-1101), whose bay roof runs back into the house's on valleys (A6-41).
(function () {
  const A=Atlas,P={pw:15,pt:7,rt:7,rh:24,pitch:8,tail:10,xj:25,uh:62,L:55,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // a prism on a plan polygon between two (sloped) planes zb(x,y) and zt(x,y)
  const pris=(Q,zb,zt)=>{Q=ccw(Q);const v=[],n=Q.length,Bv=Q.map(([x,y])=>[x,y,zb(x,y)]),Tv=Q.map(([x,y])=>[x,y,zt(x,y)]);
    for(let i=0;i<n;i++){const j=(i+1)%n;v.push(...Bv[i],...Bv[j],...Tv[j],...Bv[i],...Tv[j],...Tv[i]);}
    for(let i=1;i<n-1;i++)v.push(...Tv[0],...Tv[i],...Tv[i+1],...Bv[0],...Bv[i+1],...Bv[i]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;};
  // the face's plate along +x, its outer face on y = 0, the bay's inside at +y; the cant is its mirror across the bisector m (67.5°)
  const S22=Math.sin(Math.PI/8),C22=Math.cos(Math.PI/8),K=Math.SQRT2,m=[S22,C22],mp=[C22,-S22],Rf=Q=>Q.map(([x,y])=>{const u=S22*x+C22*y;return [2*u*S22-x,2*u*C22-y];}),Rp=(x,y)=>Rf([[x,y]])[0];
  function derive(P){const c=P.clr,p=P.pitch/12,D=P.rh*Math.sqrt(1+p*p),ph=p*C22,Dh=P.rh*Math.sqrt(1+ph*ph),zp=P.pt,Z0=zp+c+D-p*P.pw,drop=p*S22*P.rt/2,
      use=(P.pw+S22*P.rt/2)/C22,uT=-P.tail/C22;
    return {c,p,D,ph,Dh,zp,Z0,drop,use,uT,ok:D>Dh&&Z0-drop>zp+c+P.rh/2};}
  function pieces(P,D){const {c,p,D:Dj,ph,Dh,zp,Z0,drop,use,uT}=D,{pw,rt,tail,xj,uh,L}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const armA=[[0,0],[L,0],[L,pw],[-pw,pw]],armB=[[pw*K,0],[L,0],[L,pw],[pw*K-pw,pw]].map(([s,t])=>[s*-Math.SQRT1_2+t*Math.SQRT1_2,s*Math.SQRT1_2+t*Math.SQRT1_2]);
    pc(1,'plate at the canted corner',[pr(armA,0,zp),pr(armB,0,zp)],2,[0,0,0]);
    // the face's jack: tail, seat (the bird's mouth over the plate), body to the hip's side
    const zt=(x,y)=>Z0+p*y,zu=(x,y)=>zt(x,y)-Dj,flat=()=>zp+c,x0=xj-rt/2,x1=xj+rt/2,strip=(y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    const body=clip(strip(pw,200),-mp[0],-mp[1],-(rt/2+c));
    const jack=[pris(strip(-tail,-c),zu,zt),pris(strip(-c,pw),flat,zt),pris(body,zu,zt)];
    pc(3,'face jack',jack,0,[0,-.5*Dj,1.4*Dj]);
    const RZ=f=>(x,y)=>{const [a,b]=Rp(x,y);return f(a,b);};
    pc(3,'cant jack',[pris(Rf(strip(-tail,-c)),RZ(zu),RZ(zt)),pris(Rf(strip(-c,pw)),flat,RZ(zt)),pris(Rf(body),RZ(zu),RZ(zt))],0,[-.5*Dj*Math.SQRT1_2,-.5*Dj*Math.SQRT1_2,1.4*Dj]);
    // the hip on the bisector: dropped, its top level across its width; seated over the corner, its tail to the eaves' corner
    const U=(x,y)=>m[0]*x+m[1]*y,ht=(x,y)=>Z0-drop+p*C22*U(x,y),hb=(x,y)=>ht(x,y)-Dh,band=(u0,u1)=>[[u0,-rt/2],[u1,-rt/2],[u1,rt/2],[u0,rt/2]].map(([u,w])=>[u*m[0]+w*mp[0],u*m[1]+w*mp[1]]);
    pc(2,'hip',[pris(band(uT,-c),hb,ht),pris(band(-c,use+c),flat,ht),pris(band(use+c,uh),hb,ht)],1,[-.4*Dj*m[0],-.4*Dj*m[1],2.2*Dj]);
    return out;}
  function elevation(svg,P,D){const {c}=D,{pw,rt,tail,xj,uh,L}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const armA=[[0,0],[L,0],[L,pw],[-pw,pw]];pg(armA,'--p3');pg(Rf(armA),'--p3');
    const x0=xj-rt/2,x1=xj+rt/2,j=clip([[x0,-tail],[x1,-tail],[x1,200],[x0,200]],-mp[0],-mp[1],-(rt/2+c));pg(j,'--p5');pg(Rf(j),'--p5');
    pg([[D.uT,-rt/2],[uh,-rt/2],[uh,rt/2],[D.uT,rt/2]].map(([u,w])=>[u*m[0]+w*mp[0],u*m[1]+w*mp[1]]),'--p4');
    o.push(`<line x1="${(-tail).toFixed(1)}" y1="${tail}" x2="${L}" y2="${tail}" stroke="var(--ink)" stroke-width=".25" stroke-dasharray="1.5 1"/>`);
    o.push(`<text x="-44" y="18" font-size="4.2">Plan: the hip on the corner’s bisector, over the plate’s corner to the eaves’ corner; a jack each side cut to it</text>`);
    svg.setAttribute('viewBox','-46 -70 112 94');svg.innerHTML=o.join('');}
  const how=['A canted bay usually has a roof of its own, hipped. Where the bay’s face meets a canted side the plate turns through 135°, and a hip rafter stands over that corner. Its bird’s mouth wraps the plate’s outer corner, its tail runs out to the corner of the eaves, and its head climbs to the apex against the house’s wall. The jacks of the face and of the cant are seated on the plate like any rafter, and their heads are cut to the hip’s side and nailed to it.',
    'Because the corner is obtuse, the hip runs on the bisector at 67.5° to each wall and rises at a little over nine-tenths of the commons’ pitch, not the square hip’s seven-tenths. Its top is level across its width and set a hair low, so its corners stay under the two roof faces.',
    'The National Lumber Manufacturers Association’s 1929 plate of a dining-room bay draws the rafters converging on its plate this way. Explode draws the jacks away from the hip, then lifts the hip off the corner. The plate stays.'];
  Atlas.run({title:'Bay-roof hip rafter over a canted corner',eyebrow:'design-library / joinery / bay-hip-rafter',
    blurb:'A canted bay’s hipped roof: the hip seated over the plate’s 135° corner on the bisector, a jack from each face cut to its side.',
    meta:[['Index','A10-31'],['Reference','✅ NLMA, House Framing Details (1929), plate XVII, “Roof”'],['Interfaces','hip bird’s-mouthed over the plate’s corner · jacks seated on the plate, nailed to the hip']],
    how:[...how,'Plate --p3 Overture green PETG; hip --p4 Overture white PETG; jacks --p5 Overture red PETG. Print the jacks and the hip on a side face so the bird’s mouth and the head’s bevel are drawn in the layers, not bridged.'],
    public:{title:'Bay-roof hip rafter over a canted corner',eyebrow:'Moraine Works / joinery / Bay-roof hip rafter',
      blurb:'A canted bay’s hipped roof: the hip seated over the plate’s 135° corner on the bisector, a jack from each face cut to its side.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plate XVII'],['Interfaces','hip bird’s-mouthed over the plate’s corner · jacks seated on the plate, nailed to the hip']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -70 112 94',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Hip’s pitch',(D.ph*12).toFixed(1)+' in 12 (the faces '+P.pitch+')',D.ok?'ok':'warn'],['Assembly order','plate · hip over the corner · a jack each side, nailed to it']],
    works:{touch:[['hip','plate at the canted corner'],['face jack','plate at the canted corner'],['cant jack','plate at the canted corner'],['face jack','hip'],['cant jack','hip']]},
    parts:[{n:1,name:'plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'hip',tok:'--p4',qty:1,status:'design'},{n:3,name:'jacks',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[8,18,25],span:160,theta:-1.2,phi:1.05})});
})();
