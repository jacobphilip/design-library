// A10-40 · Rafter heads on a ring under a lantern — the top of a truncated hip ☑ HABS TX-142 (the House of the Seasons, Jefferson TX, 1966), sheet 9:
// the 2x6 rafter's head on a 6x6 under the cupola's wall, the 2x10 floor joists of the cupola on the same 6x6. Reading it: each face's rafters end at
// the ring's outer face, the underside on its outer top edge, the head plumb against the rim joist of the floor the ring carries; the hips run to
// the ring's corners. Defaults (mm, a coupon at 1:6): ring 6x6, rim and joists 2x10, rafters 2x6 at 6/12, the hip 2x8; every face 0.20 apart.
// Explode: the rafters and the hip lift (stage 0, 1), the rim and edge joist (2), the east timber slides off (3); the north timber stays. Built
// 2026-10-16 for the House of the Seasons (assemblies/seasons-house/).
(function () {
  const A=Atlas,S=25.4/6,P={clr:.2,pitch:6};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);                                   // a plan polygon, z0..z1
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // a member in a vertical plane: q a polygon in (s, z), s along the plan direction d from o, t thick centred on the line
  const mem=(o,d,q,t)=>A.extrude(A.poly(ccw(q)),t).rotateX(Math.PI/2).translate(0,t/2,0).rotateZ(Math.atan2(d[1],d[0])).translate(o[0],o[1],0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // the ring's corner at the origin, its top at z = 0, the outside at x < 0 and y < 0; the north timber along +x, the east one along +y
  function derive(P){const c=P.clr,p=P.pitch/12,rd=6*S,D=rd*Math.sqrt(1+p*p),ph=p/Math.SQRT2,Dh=8*S*Math.sqrt(1+ph*ph);return {c,p,D,ph,Dh,rw:6*S,jt:2*S,jd:10*S,L:36*S,Ls:30*S,xa:20*S,drop:S};}
  function pieces(P,D){const {c,p,rw,jt,jd,L,Ls,xa,ph,Dh,drop}=D,Dv=D.D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(1,'north ring timber',[box(0,0,-rw,L,rw,0)],4,[0,0,0]);
    pc(2,'east ring timber',[box(0,rw+c,-rw,rw,L,0)],3,[-1.2*L,0,0]);
    pc(3,'rim joist and edge joist of the lantern floor',[box(0,0,c,L,jt,c+jd),box(0,jt+c,c,jt,L,c+jd)],2,[0,0,1.2*L]);
    const raf=s=>[[0,c],[Ls,c-p*Ls],[Ls,Dv-p*Ls],[0,Dv]];   // s out from the ring's face: the underside on the arris at s = 0
    pc(4,'rafter, north face',[mem([xa,-c],[0,-1],raf(),2*S)],0,[0,-.6*L,.9*L]);
    pc(5,'rafter, east face',[mem([-c,xa],[-1,0],raf(),2*S)],0,[-.6*L,0,.9*L]);
    const lh=Ls*1.2,top=s=>Dv-drop-ph*s;pc(6,'hip to the ring\'s corner',[mem([-c,-c],[-Math.SQRT1_2,-Math.SQRT1_2],[[0,top(0)-Dh],[lh,top(lh)-Dh],[lh,top(lh)],[0,top(0)]],2*S)],1,[-.5*L,-.5*L,1.1*L]);
    return out;}
  function elevation(svg,P,D){const {c,p,rw,jt,jd,Ls}=D,Dv=D.D,o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    pg([[0,-rw],[rw,-rw],[rw,0],[0,0]],'--p3');pg([[0,c],[jt,c],[jt,c+jd],[0,c+jd]],'--p5');pg([[jt+c,c],[rw+20,c],[rw+20,c+jd],[jt+c,c+jd]],'--p5');
    pg([[-c,c],[-c-Ls,c-p*Ls],[-c-Ls,Dv-p*Ls],[-c,Dv]],'--p6');
    o.push(`<text x="-130" y="40" font-size="5">Section across the ring: the rafter's underside on its outer arris, its head plumb against the floor's rim joist</text>`);
    svg.setAttribute('viewBox','-135 -70 190 120');svg.innerHTML=o.join('');}
  const readouts=(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Pitch',P.pitch+'/12','ok'],['Rafter\'s seat','on the ring\'s outer arris, head against the rim','ok']];
  const how=['A truncated hip roof stops short of a ridge: every face rises from the eaves to a square ring of timbers, and a lantern or a flat walk stands on the ring. At the House of the Seasons the ring is a 6x6 under the lantern\'s walls, and its measured drawing shows how the roof meets it: each 2x6 rafter\'s underside rests on the ring\'s outer top edge, and its head is cut plumb against the rim joist of the lantern\'s floor, which stands on the ring.',
    'The hips run from the eaves\' corners to the ring\'s corners, where the faces meet. The ring\'s four timbers are framed into one another, and the lantern\'s floor joists span between two of them. The weight of the roof\'s upper end goes into the ring, and the ring\'s posts carry it down.',
    'Explode lifts the rafters and the hip, then the floor\'s rim and edge joists, then draws the east timber off the north one.'];

  Atlas.run({title:"Rafter heads on a ring under a lantern: a truncated hip's top",eyebrow:'design-library / joinery / ring-rafter-heads',blurb:"The top of a truncated hip roof: each rafter's underside on the outer edge of a ring of 6x6 timbers under a lantern, its head plumb against the lantern floor's rim; the hips to the ring's corners.",
    meta:[['Index','A10-40'],['Reference',"\u2611 HABS TX-142, sheet 9 (the House of the Seasons, 1966): the 2x6 rafters, the 6x6 under their heads, the cupola's 2x10 floor on it"],['Interfaces',"rafters on the ring's arris \u00b7 heads against the rim joist \u00b7 hips to the corners \u00b7 the ring's timbers framed together"]],
    how:[...how,"North ring timber --p3 Overture green PETG; east ring timber --p4 Overture white PETG; rim and edge joists --p5 Overture red PETG; north rafter --p6 Anycubic translucent clear PETG; east rafter --p7 Anycubic translucent grey PETG; hip --p1 Anycubic translucent purple PETG."],
    public:{title:"Rafter heads on a lantern ring",eyebrow:'Moraine Works / joinery / '+"Rafter heads on a lantern ring",blurb:"The top of a truncated hip roof: each rafter's underside on the outer edge of a ring of 6x6 timbers under a lantern, its head plumb against the lantern floor's rim; the hips to the ring's corners.",meta:[['Reference',"\u2611 HABS TX-142, sheet 9 (the House of the Seasons, 1966): the 2x6 rafters, the 6x6 under their heads, the cupola's 2x10 floor on it"],['Interfaces',"rafters on the ring's arris \u00b7 heads against the rim joist \u00b7 hips to the corners \u00b7 the ring's timbers framed together"]],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:"-135 -70 190 120",readouts,works:{touch:[["rafter, north face", "north ring timber"], ["rafter, north face", "rim joist"], ["rafter, east face", "east ring timber"], ["hip", "north ring timber"], ["rim joist", "north ring timber"], ["east ring timber", "north ring timber"]]},parts:[{"n": 1, "name": "north ring timber", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "east ring timber", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "rim and edge joists", "tok": "--p5", "qty": 2, "status": "design"}, {"n": 4, "name": "rafter, north face", "tok": "--p6", "qty": 1, "status": "design"}, {"n": 5, "name": "rafter, east face", "tok": "--p7", "qty": 1, "status": "design"}, {"n": 6, "name": "hip", "tok": "--p1", "qty": 1, "status": "design"}],view:(P,D)=>({center:[0,0,0],span:330,theta:-2.3,phi:1.05})});
})();
