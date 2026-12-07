// A10-56 · Collar beams either side of the peak, bolted through the arch — Shawver, Plank Frame Barn Construction (1904), p. 13, Fig. 7:
// "The roof supports, which are usually of 2 × 8, are indicated by A A. The sub-supports, usually of 2 × 6 plank, are indicated by B B,
// while the dotted lines represent the collar beams, C, constructed of 2 × 12 inch plank, there being one on either side and bound together
// by ½-inch carriage bolts 6½ inches in length"; the bill, p. 22: "collar braces 2 × 12 × 5". Fig. 2 (the gambrel) draws six bolt dots.
// Shown at the gambrel's peak: the two roof supports (2x8, 3.8 in 12) butted at the centre, the two sub-supports (2x6, 43.5° by pixel on
// Fig. 2) butted under them, the two 2x12 collars 5 ft long either side, six ½-in bolts — two through each roof support, one through each
// sub-support. sc = 2 mm/in. Load: the arch's thrust crosses the peak in the bolts' double shear. Explode: bolts ±x, collars ±x, the
// sub-supports drop away; the roof supports stay.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2,t:2,rs:8,ss:6,cw:12,cl:60,s2:3.8,arch:43.5,L:40,br:.25,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yzH=(q,holes,x0,x1)=>{const s=A.poly(ccw(q));for(const [y,z,r] of holes)s.holes.push(A.circ(r,y,z));return A.extrude(s,x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  const boltX=(y,z,r,x0,x1,hr,ht)=>[A.cyl(r,r,x1-x0,0,0,0,24).rotateY(PI/2).translate(x0,y,z),A.cyl(hr,hr,ht,0,0,0,24).rotateY(PI/2).translate(x1,y,z),A.cyl(hr,hr,ht,0,0,0,24).rotateY(PI/2).translate(x0-ht,y,z)];
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,s2=P.s2/12,L=P.L*k,a=Math.tan(P.arch*PI/180),dvr=P.rs*k*Math.hypot(1,s2),dvs=P.ss*k*Math.hypot(1,a),r=P.br*k;
    const rsq=s=>[[s*c/2,-c/2*s2],[s*L,-s2*L],[s*L,-s2*L-dvr],[s*c/2,-s2*c/2-dvr]].map(([y,z])=>[y,z]);
    const z0=-dvr-c,ssq=s=>[[s*c/2,z0-a*c/2],[s*.8*L,z0-a*.8*L],[s*.8*L,z0-a*.8*L-dvs],[s*c/2,z0-a*c/2-dvs]];
    const hl=P.cl*k/2,ct=-s2*hl-c,cb=ct-P.cw*k,col=[[-hl,cb],[hl,cb],[hl,ct],[-hl,ct]];
    const rsMid=y=>(Math.max(-s2*y-dvr,cb)+Math.min(-s2*y,ct))/2,ssMid=y=>(Math.max(z0-a*y-dvs,cb)+Math.min(z0-a*y,ct))/2;
    const yr=[.45*hl,.85*hl],ys=.2*hl,bolts=[...[-1,1].flatMap(s=>yr.map(y=>[s*y,rsMid(y),'roof support'])),...[-1,1].map(s=>[s*ys,ssMid(ys),'sub-support'])];
    return {k,c,t,L,r,rsq,ssq,col,bolts,hl,ct,cb,dvr};}
  function pieces(P,D){const {c,t,r,rsq,ssq,col,bolts}=D,out=[],put=(part,tag,geos,stage,ex,o={})=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex,...o});
    const H=(f)=>bolts.filter(([y])=>f(y)).map(([y,z])=>[y,z,r+c]),in2=(q,y)=>{const ys=q.map(p=>p[0]);return y>Math.min(...ys)&&y<Math.max(...ys);};
    for(const s of [-1,1]){const q=rsq(s);put(1,`roof support, ${s<0?'west':'east'} / one 2x8, butted at the centre`,[yzH(q,H(y=>in2(q,y)&&bolts.find(b=>b[0]===y)[2]==='roof support'),-t/2+c/2,t/2-c/2)],3,[0,0,0]);}
    for(const s of [-1,1]){const q=ssq(s);put(2,`sub-support, ${s<0?'west':'east'} / one 2x6, the arch, butted under them`,[yzH(q,H(y=>in2(q,y)&&bolts.find(b=>b[0]===y)[2]==='sub-support'),-t/2+c/2,t/2-c/2)],2,[0,s*4*t,-8*t]);}
    for(const s of [-1,1])put(3,`collar, ${s<0?'near':'far'} / 2x12, 5 ft`,[yzH(col,H(()=>true),s<0?-3*t/2:t/2+c/2,s<0?-t/2-c/2:3*t/2)],1,[s*5*t,0,0]);
    bolts.forEach(([y,z,nm],i)=>put(4,`bolt ${i+1} / ½ in carriage bolt, 6½ in, through the collars and the ${nm}`,boltX(y,z,r,-3*t/2-.01,3*t/2+.01,2.2*r,.6*r),0,[20*t,0,0],{union:true,jump:true}));
    return out;}
  function elevation(svg,P,D){const {rsq,ssq,col,bolts,r,L,cb}=D,o=[],pl=(q,tok,ex='')=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"${ex}/>`);
    for(const s of [-1,1]){pl(rsq(s),'--p3');pl(ssq(s),'--p4');}pl(col,'--p5',' fill-opacity=".55"');for(const [y,z] of bolts)o.push(`<circle cx="${y.toFixed(1)}" cy="${(-z).toFixed(1)}" r="${(2*r).toFixed(1)}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<text x="${-L}" y="${-cb+12}" font-size="4">The peak, as Fig. 7: roof supports over sub-supports, the collar either side</text>`);
    svg.setAttribute('viewBox',`${-L-4} -12 ${2*L+8} ${-cb+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Collar beams either side of the peak',eyebrow:'design-library / joinery / collar-plates-peak',
    blurb:'At the crown of Shawver\'s arch, a 2x12 on each face of the bent clasps both roof supports and both sub-supports, bolted through with ½-in carriage bolts.',
    meta:[['Index','A10-56'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 13, Fig. 7; Fig. 2'],['Scale','2 mm/in']],
    how:['The plank barn\'s arch meets at the peak in four single planks: two roof supports under the rafters, two sub-supports below them. A 2x12 five feet long goes on each face and ½-in carriage bolts 6½ in long go through all three — 2 in, 2 in, 2 in and a nut.',
      'Butt the roof supports at the centre, the sub-supports under them, clamp both collars on, bore and bolt: two bolts through each roof support, one through each sub-support, as Fig. 2\'s six dots.',
      'Bolt with washers under the nuts; the collar is the arch\'s only tie at the crown.',
      'Explode: the bolts come out, the collars off, the sub-supports away.',
      'Roof supports --p3 Overture red PETG, sub-supports --p4 white, collars --p5 green, bolts --p6 Anycubic grey.'],
    public:{title:'Collar beams either side of the peak',eyebrow:'Moraine Works / joinery / collar beams at the peak',
      blurb:'Two 2x12s, one on each face, bolted through the four planks that meet at the crown of a plank-frame barn\'s arch.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 roof supports, 2x6 sub-supports, 2x12 collars, ½-in carriage bolts']],
      how:['The crown of a Shawver barn\'s arch: two roof supports and two sub-supports meet at the centre, and a 2x12 collar five feet long is laid on each face of the bent.',
        'Half-inch carriage bolts 6½ inches long go through collar, plank and collar, so the two halves of the arch are tied together in double shear.',
        'Raising: roof supports, sub-supports, collars, bolts. Explode runs it backwards.',
        'Shown at 2 mm to the inch.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps and the bolt holes.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 170 60',
    readouts:(P,D)=>[['Bolt length','6½ in = 2 + 2 + 2 + the nut','ok'],['Bolts','6, as Fig. 2\'s dots','ok']],
    parts:[{n:1,name:'roof supports',tok:'--p3',qty:2,status:'design'},{n:2,name:'sub-supports',tok:'--p4',qty:2,status:'design'},{n:3,name:'collars',tok:'--p5',qty:2,status:'design'},{n:4,name:'bolts',tok:'--p6',qty:6,status:'design'}],
    view:(P,D)=>({center:[0,0,D.cb/1.5],span:2.3*D.L,theta:-.9,phi:1.25})});
})();
