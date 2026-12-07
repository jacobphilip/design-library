// A7-18 · Lien de faîtage — the ridge brace, from the king post up to the ridge piece, halved across the sous-faîtage: the triangulation of
// a French roof's longitudinal frame. HABS MO-1105 sheet 6 (the Louis Bolduc House, 1938), "Wood Truss Detail": braces "5½"" wide from each
// king post up to the ridge piece "3'-5"" (and "3'-3"") out, their feet "3'-4½"" below it, pegged at both ends ("Wood pegs"), passing the
// "5½"" sous-faîtage "1'-5½"" below the ridge piece; the data pages: "king-post trusses with longitudinal braces". Load: the brace holds the
// ridge piece and the king post square to each other along the roof — racking along the ridge puts it in compression one way, its pegs in
// shear the other; the halving lets it pass the sous-faîtage in one plane. Each end is A6-03's brace tenon, drawn here butted (that row is
// the end's page). ⚠ The halving's depth (half the brace's thickness each) is this library's reading of the drawing's dashed crossing.
// Defaults (mm, a coupon at 1:10): king post 16 x 17; ridge piece and sous-faîtage 10 x 14, 44.5 apart; brace 10 thick, 14 wide, 104 out,
// 103 down; faces 0.20 apart. Explode: the brace slides out sideways, the sous-faîtage out along the roof, the ridge piece up.
(function () {
  const A=Atlas,P={kx:16,ky:16.5,w:10,d:14,gap:44.5,run:104,drop:103,bw:14,L:180,clr:.2};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},HS=(n,d)=>{const l=Math.hypot(...n);return [n.map(x=>x/l),d/l];};
  const Xle=a=>HS([1,0,0],a),Xge=a=>HS([-1,0,0],-a),Yle=a=>HS([0,1,0],a),Yge=a=>HS([0,-1,0],-a),Zle=a=>HS([0,0,1],a),Zge=a=>HS([0,0,-1],-a);
  const boxF=(x0,y0,z0,x1,y1,z1)=>{const v=(i,j,k)=>[[x0,x1][i],[y0,y1][j],[z0,z1][k]];return [[v(0,0,0),v(0,1,0),v(1,1,0),v(1,0,0)],[v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)],[v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1)],[v(0,1,0),v(0,1,1),v(1,1,1),v(1,1,0)],[v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],[v(1,0,0),v(1,1,0),v(1,1,1),v(1,0,1)]];};
  function clipF(F,[n,d]){if(F.every(f=>f.every(p=>dot(n,p)-d<=1e-6)))return F;const out=[],cap=[],e=1e-7;
    for(const f of F){const o=[];for(let i=0;i<f.length;i++){const p=f[i],q=f[(i+1)%f.length],a=dot(n,p)-d,b=dot(n,q)-d;if(a<=e)o.push(p);if(Math.abs(a)<=e)cap.push(p);
      if((a<-e&&b>e)||(a>e&&b<-e)){const t=a/(a-b),r=[0,1,2].map(k=>p[k]+t*(q[k]-p[k]));o.push(r);cap.push(r);}}if(o.length>=3)out.push(o);}
    const pts=[];for(const p of cap)if(!pts.some(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+Math.abs(q[2]-p[2])<1e-6))pts.push(p);
    if(pts.length>=3){const c=pts.reduce((s,p)=>s.map((x,k)=>x+p[k]/pts.length),[0,0,0]),u=unit(Math.abs(n[0])<.9?crs(n,[1,0,0]):crs(n,[0,1,0])),v=crs(n,u);
      out.push(pts.map(p=>{const w=sub(p,c);return [Math.atan2(dot(w,v),dot(w,u)),p];}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]));}return out;}
  const ext=F=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const f of F)for(const p of f)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}return [lo,hi];};
  const bodyF=(bb,pl)=>{let F=boxF(...bb);for(const h of pl){F=clipF(F,h);if(F.length<4)return null;}return F;};
  const G=F=>{if(!F)return null;const pos=[];for(const f of F)for(let i=1;i<f.length-1;i++)pos.push(...f[0],...f[i],...f[i+1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // x along the roof, y across it, z up; the ridge piece's underside at z = 0, the king post's face toward the brace at x = kx/2
  function derive(P){const c=P.clr,l1=-P.gap,l0=l1-P.d,xf=P.kx/2+c,zf=-P.drop,al=Math.hypot(P.run,P.drop),u=[P.run/al,P.drop/al],n=[-u[1],u[0]];
    const band=[HS([n[0],0,n[1]],n[0]*xf+n[1]*zf+P.bw/2),HS([-n[0],0,-n[1]],-(n[0]*xf+n[1]*zf)+P.bw/2),Xge(xf),Zle(-c)];
    const bb=[xf,-P.w/2,zf-40,xf+P.run*1.3,P.w/2,0],X=bodyF(bb,[...band,Zge(l0-c),Zle(l1+c)]),[lo,hi]=X?ext(X):[[0],[0]];
    return {c,l0,l1,xf,zf,al,band,bb,cx:[lo[0]-c,hi[0]+c],ang:Math.atan2(P.drop,P.run)*180/Math.PI};}
  function pieces(P,D){const {c,l0,l1,band,bb,cx}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const kx=P.kx/2,ky=P.ky/2,w=P.w/2,mw=w+c,h=P.L;
    pc(1,'king post',[box(-kx,kx,-ky,ky,-150,l0-c),box(-kx,kx,-ky,ky,l1+c,-c),box(-kx,kx,-ky,-mw,l0-c,l1+c),box(-kx,kx,mw,ky,l0-c,l1+c)],3,[0,0,0]);
    pc(2,'ridge piece',[box(-30,h,-w,w,0,P.d)],2,[0,0,80]);
    // the sous-faîtage: through the king post, its far half let away where the brace crosses
    pc(3,'sous-faîtage',[box(-30,cx[0],-w,w,l0,l1),box(cx[0],cx[1],c/2,w,l0,l1),box(cx[1],h,-w,w,l0,l1)],1,[170,0,0]);
    // the brace: its near half kept where it crosses the sous-faîtage
    pc(4,'brace',[G(bodyF(bb,[...band,Zle(l0-c)])),G(bodyF(bb,[...band,Zge(l0-c),Zle(l1+c),Yle(-c/2)])),G(bodyF(bb,[...band,Zge(l1+c)]))].filter(Boolean),0,[0,-60,0]);
    return out;}
  function elevation(svg,P,D){const {l0,l1,xf,zf}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const r=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],u=[P.run/D.al,P.drop/D.al],n=[-u[1]*P.bw/2,u[0]*P.bw/2];
    pg(r(-P.kx/2,-150,P.kx/2,0),'--p3');pg(r(-30,0,P.L,P.d),'--p4');pg(r(-30,l0,P.L,l1),'--p5');
    const e=[xf+P.run*1.1,zf+P.drop*1.1];pg([[xf+n[0],zf+n[1]],[e[0]+n[0],e[1]+n[1]],[e[0]-n[0],e[1]-n[1]],[xf-n[0],zf-n[1]]].map(([x,z])=>[x,Math.min(z,0)]),'--p6');
    o.push(`<text x="-30" y="160" font-size="5">Along the roof: the brace from the king post up to the ridge piece, halved across the sous-faîtage</text>`);
    svg.setAttribute('viewBox',`-36 -24 ${P.L+50} 196`);svg.innerHTML=o.join('');}
  const how=['The longitudinal brace of a French roof frame (lien de faîtage). Each king post carries the ridge piece in its fork (A7-17) and the sous-faîtage through it; braces run up from the king posts\' sides to the ridge piece, about 45° each way, and pass the sous-faîtage on the way. The survey of the Louis Bolduc House (Ste. Genevieve, about 1792) draws them: 5½ in wide, 3\'-5" out, their feet 3\'-4½" below the ridge piece, pegged at both ends.',
    'The braces make the frame along the ridge a row of triangles, so the king posts cannot rack over and the ridge piece cannot slide along them. Racking one way puts a brace in compression; the other way its pegs work in shear. Where a brace crosses the sous-faîtage both are let into each other by half, so all three timbers lie in one plane.',
    'Cut the halving after the frame is laid out on the ground with every brace in its place: the crossing\'s position depends on the brace\'s angle. Each end is A6-03\'s pegged brace tenon (drawn butted here; see that row).',
    'Explode slides the brace out sideways, then the sous-faîtage out along the roof, then lifts the ridge piece. The king post stays.'];
  Atlas.run({title:'Ridge brace, halved across the sous-faîtage',eyebrow:'design-library / joinery / ridge-brace-halved',
    blurb:'The lien de faîtage: a brace from a king post up to the ridge piece, halved across the sous-faîtage it passes.',
    meta:[['Index','A7-18'],['Reference','HABS MO-1105 sheet 6 (the Louis Bolduc House, 1938): "Wood Truss Detail" — braces 5½", 3\'-5" out, 3\'-4½" down, pegged'],['Interfaces','the brace\'s ends on the king post and the ridge piece (A6-03) · a halving across the sous-faîtage']],
    how:[...how,'King post --p3 Overture green PETG; ridge piece --p4 Overture white PETG; sous-faîtage --p5 Overture red PETG; brace --p6 Anycubic translucent clear PETG. Print the brace and the sous-faîtage flat so the halving\'s face is on the bed.'],
    public:{title:'Ridge brace, halved across the sous-faîtage',eyebrow:'Moraine Works / joinery / Ridge brace halved across the sous-faîtage',
      blurb:'The lien de faîtage: a brace from a king post up to the ridge piece, halved across the sous-faîtage it passes.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 6, wood truss detail (the Louis Bolduc House, Ste. Genevieve, Missouri, 1938)'],['Interfaces','the brace\'s ends on the king post and the ridge piece · a halving across the sous-faîtage']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-36 -24 230 196',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Brace',`${D.ang.toFixed(1)}°, ${(D.al/2.54).toFixed(0)} in long`,'ok'],['Assembly order','king post · sous-faîtage through it · ridge piece · brace into both, halved over the sous-faîtage']],
    works:{touch:[['brace','king post'],['brace','ridge piece'],['brace','sous-faîtage'],['sous-faîtage','king post'],['ridge piece','king post']]},
    parts:[{n:1,name:'king post',tok:'--p3',qty:1,status:'design'},{n:2,name:'ridge piece',tok:'--p4',qty:1,status:'design'},{n:3,name:'sous-faîtage',tok:'--p5',qty:1,status:'design'},{n:4,name:'brace',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[60,0,-60],span:260,theta:-1.25,phi:1.3})});
})();
