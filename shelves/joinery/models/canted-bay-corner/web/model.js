// A10-30 · Canted bay corner — sill halved on the bevel, plate mitred and lapped, square end studs with blocks between ✅ NLMA, House
// Framing Details, 7th ed. 1929 (public domain, archive.org HouseFramingDetails), plate XVII, "Details of framing for bay in dining room": the
// bay's canted plate and sill, a BLOCK at each corner between the studs of the two walls. Reading it: at a canted bay's 135° corner the two
// walls' sills are halved into each other on the bevel, and their plates mitred and lapped the same way (the cant's sill on top at the
// sill, the face's plate on top at the plate, so the laps cross); each wall's end stud stands square to its own wall, set back until its
// inner corner clears the mitre, and short blocks cut to the angle are nailed between the two end studs up the corner. Load: the plates
// and the laps tie the corner; the studs carry the plate down to the sill; the blocks give the sheathing and lath a nailing edge.
// Defaults (mm, a coupon at 1:6): sills 24 x 15 laid flat, halved 7.5 and 7.5; studs 7 x 15; plates 15 x 7, halved 3.5 each; 55 of each
// wall; every face 0.20 apart. Explode: the face's plate lifts, then the cant's (stages 0, 1), the blocks (2), the studs (3), the cant's
// sill off its lap (4); the face's sill stays. Built 2026-09-27 for the Chisholm House (assemblies/chisholm-house/, HABS MD-1101).
(function () {
  const A=Atlas,P={w:24,h:15,st:7,sd:15,pt:7,H:60,L:55,bh:14,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // the face wall runs along +x, its outer face on y = 0, the room at +y; the cant is its mirror across the corner's bisector (67.5°)
  const S22=Math.sin(Math.PI/8),C22=Math.cos(Math.PI/8),r=Math.SQRT1_2,K=Math.SQRT2,Rf=Q=>Q.map(([x,y])=>{const u=S22*x+C22*y;return [2*u*S22-x,2*u*C22-y];});
  function derive(P){const c=P.clr,xa=P.sd*(K-1)+c,z0p=P.h+c+P.H+c;return {c,xa,z0p,zm:P.h/2,ok:xa+P.st<P.L};}
  function pieces(P,D){const {c,xa,z0p,zm}=D,{w,h,st,sd,pt,H,L,bh}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // a wall's whole footprint to the other wall's outer face, and the part clear of the lap (the other's inner face + clr)
    const Af=wd=>[[0,0],[L,0],[L,wd],[-wd,wd]],Ax=wd=>[[(wd+c)*K,0],[L,0],[L,wd],[(wd+c)*K-wd,wd]];
    pc(1,'face sill',[pr(Af(w),0,zm),pr(Ax(w),zm,h)],5,[0,0,0]);                                   // under: its lower half runs through the lap
    pc(3,'cant sill',[pr(Rf(Af(w)),zm+c,h),pr(Rf(Ax(w)),0,zm+c)],4,[0,0,2.2*h]);                   // over: its upper half across the lap
    const sA=[[xa,0],[xa+st,0],[xa+st,sd],[xa,sd]];
    pc(2,'end studs',[pr(sA,h+c,h+c+H),pr(Rf(sA),h+c,h+c+H)],3,[0,0,.8*H]);
    let kite=[[-60,-60],[60,-60],[60,60],[-60,60]];for(const [a,b,k] of [[0,-1,0],[-r,-r,0],[1,0,xa-c],[-r,r,xa-c],[0,1,sd],[r,r,sd]])kite=clip(kite,a,b,k);
    pc(4,'corner blocks',[.25,.6].map(f=>pr(kite,h+c+f*H,h+c+f*H+bh)),2,[0,0,H]);
    const zmp=z0p+pt/2,z1p=z0p+pt;
    pc(5,'face plate',[pr(Af(sd),zmp+c,z1p),pr(Ax(sd),z0p,zmp+c)],0,[0,0,2.2*H]);                 // over at the plate: the laps cross
    pc(6,'cant plate',[pr(Rf(Af(sd)),z0p,zmp),pr(Rf(Ax(sd)),zmp,z1p)],1,[0,0,1.5*H]);
    return out;}
  function elevation(svg,P,D){const {xa,c}=D,{w,st,sd,L}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const Af=[[0,0],[L,0],[L,w],[-w,w]];pg(Af,'--p3');pg(Rf(Af).slice(),'--p5');pg([[0,0],[w*K,0],[w*(K-1),w],[-w,w]],null,1);
    const sA=[[xa,0],[xa+st,0],[xa+st,sd],[xa,sd]];pg(sA,'--p4');pg(Rf(sA),'--p4');
    let kite=[[-60,-60],[60,-60],[60,60],[-60,60]];for(const [a,b,k] of [[0,-1,0],[-r,-r,0],[1,0,xa-c],[-r,r,xa-c],[0,1,sd],[r,r,sd]])kite=clip(kite,a,b,k);pg(kite,'--p6');
    o.push(`<text x="-44" y="9" font-size="4.2">Plan: the sills halved across the lap (dashed); each end stud square to its wall; the block between them</text>`);
    svg.setAttribute('viewBox','-46 -62 112 76');svg.innerHTML=o.join('');}
  const how=['A bay window with canted sides meets its face at two corners of 135°. The walls cannot be framed like a square corner: the studs would have to be cut to a diamond. This is how the National Lumber Manufacturers Association’s 1929 details frame it. The two sills are halved into each other on the bevel, and the plates are mitred and lapped the same way. Each wall’s last stud stands square to its own wall, set back just far enough that its inner corner clears the mitre. Short blocks, cut to the angle, are nailed between the two end studs up the corner.',
    'The laps cross: the cant’s sill lies over the face’s at the bottom, and the face’s plate over the cant’s at the top, so neither wall can pull away from the other. The blocks give the sheathing outside and the lath inside something to nail to where the two walls meet.',
    'Explode lifts the plates, then the blocks and the studs, and then the cant’s sill off its half of the lap. The face’s sill stays.'];
  Atlas.run({title:'Canted bay corner: halved sill, lapped plate, square studs and blocks',eyebrow:'design-library / joinery / canted-bay-corner',
    blurb:'A canted bay’s 135° corner: the sills halved on the bevel, the plates mitred and lapped, each wall’s end stud square to its wall and blocks between them.',
    meta:[['Index','A10-30'],['Reference','✅ NLMA, House Framing Details (1929), plate XVII'],['Interfaces','sills halved on the bevel · plates lapped · studs on the sill · blocks nailed between the studs']],
    how:[...how,'Face sill --p3 Overture green PETG; end studs --p4 Overture white PETG; cant sill --p5 Overture red PETG; blocks --p6 Anycubic translucent clear PETG; face plate --p1 Anycubic translucent purple PETG; cant plate --p7 Anycubic translucent grey PETG. Print the sills and the plates lap face down, so the halving is a flat bed face.'],
    public:{title:'Canted bay corner',eyebrow:'Moraine Works / joinery / Canted bay corner',
      blurb:'A canted bay’s 135° corner: the sills halved on the bevel, the plates mitred and lapped, each wall’s end stud square to its wall and blocks between them.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plate XVII'],['Interfaces','sills halved on the bevel · plates lapped · studs on the sill · blocks nailed between the studs']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -62 112 76',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['End stud set back',D.xa.toFixed(1)+' mm from the corner',D.ok?'ok':'warn'],['Assembly order','sills lapped · studs · blocks · plates lapped the other way']],
    works:{touch:[['cant sill','face sill'],['end studs','cant sill'],['corner blocks','end studs'],['cant plate','end studs'],['face plate','cant plate']]},
    parts:[{n:1,name:'face sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'end studs',tok:'--p4',qty:2,status:'design'},{n:3,name:'cant sill',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'corner blocks',tok:'--p6',qty:2,status:'design'},{n:5,name:'face plate',tok:'--p1',qty:1,status:'design'},{n:6,name:'cant plate',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[5,20,45],span:230,theta:-1.35,phi:1.1})});
})();
