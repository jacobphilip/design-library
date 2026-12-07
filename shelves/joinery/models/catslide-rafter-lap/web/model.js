// A6-51 · Catslide rafter halved onto the house rafter over the plate — the saltbox's catslide carried down at the house's own pitch: each house
// rafter runs a short tail past its rear plate and each lean-to (catslide) rafter runs its head up past the same plate, in line with it; over the
// plate the two are halved side by side — the house rafter keeps one half of its thickness, the catslide rafter the other — both seated on the
// plate by the same bird's mouth, and pegged across the lap. The roof's plane goes on unbroken; each rafter bears on the plate. Load: each
// rafter's foot or head down through its half of the seat into the plate; the pegs tie the two lengths into one line against the lean-to's
// rafter sliding down its slope. Written 2026-09-27 for Concept A of the homestead project (assemblies/homestead-house/), whose lean-to is the
// main roof carried down at 9/12. ⚠ No HABS or text source was found that draws this joint; it is this library's framing of a catslide built
// in two lengths — the continuous rafter it replaces is the historical form (Comfort Starr's lean-to, added later, lapped its flatter rafters
// ONTO the house's instead: A6-39).
// Defaults (mm, a coupon at 1:8): the plate 25 x 32 (8 x 10 in); rafters 13 x 22 (4 x 7 in) at 9 in 12; the lap 64 up the slope past the
// wall's face and 38 down it (20 and 12 in); the bird's mouth seat 16 of the plate's 25; two 4 mm pegs; every face 0.20 apart.
// Explode: the pegs draw out across the lap (stage 0), the catslide rafter lifts off the plate (1), then the house rafter (2); the plate stays.
(function () {
  const A=Atlas,P={pw:25,ph:32,t:13,rh:22,pitch:9,up:64,down:38,seat:16,peg:4,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  const circle=(y,z,r)=>Array.from({length:24},(_,i)=>[y+r*Math.cos(i*Math.PI/12),z+r*Math.sin(i*Math.PI/12)]);
  // a profile in (y, z) extruded across x0..x1, with holes
  const yz=(q,x0,x1,holes=[])=>{const s=A.poly(ccw(q));for(const h of holes)s.holes.push(A.poly(cw(h)));return A.extrude(s,x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // y runs down the slope, 0 at the house wall's face (the plate's outer face); the plate at y -pw..0; up the slope is -y
  function derive(P){const c=P.clr,tt=P.pitch/12,D=P.rh*Math.sqrt(1+tt*tt),zp=P.ph,zu=y=>zp-tt*(P.seat+y),ya=-P.seat-c/tt,pegs=[-P.up+14,P.down/2].map(y=>[y,zu(y)+D/2]);
    return {c,tt,D,zp,zu,ya,pegs,ok:P.up>P.pw+2*P.peg&&P.seat<P.pw};}
  // a rafter from y0 to y1 (y0 up the slope): the band, its bird's mouth over the plate — a seat at zp + clr from ya to the face, a plumb heel there
  function prof(P,D,y0,y1){const {c,zu,zp,ya,D:Dp}=D,top=[[y1,zu(y1)+Dp],[y0,zu(y0)+Dp]];
    if(y1<=ya||y0>=c)return [[y0,zu(y0)],[y1,zu(y1)],...top];
    const lo=[[y0,zu(y0)]];if(y0<ya)lo.push([ya,zp+c]);else lo.push([y0,zp+c]);lo.push([Math.min(c,y1),zp+c]);if(y1>c)lo.push([c,zu(c)],[y1,zu(y1)]);return [...lo,...top];}
  function pieces(P,D){const {c,pegs}=D,{t,up,down,peg}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const H=pegs.map(([y,z])=>circle(y,z,peg/2+c));
    pc(1,'plate',[box(-30,30,-P.pw,0,0,P.ph)],3,[0,0,0]);
    pc(2,'house rafter',[yz(prof(P,D,-up-40,-up),-t/2,t/2),yz(prof(P,D,-up,down-c),-t/2,-c/2,H)],2,[0,0,70]);
    pc(3,'catslide rafter',[yz(prof(P,D,-up+c,down),c/2,t/2,H),yz(prof(P,D,down,down+45),-t/2,t/2)],1,[0,0,60]);
    pc(4,'pegs',pegs.map(([y,z])=>yz(circle(y,z,peg/2),-t/2-3,t/2+3)),0,[70,0,0]);
    return out;}
  function elevation(svg,P,D){const {pegs,zp}=D,{up,down,peg}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg([[-P.pw,0],[0,0],[0,P.ph],[-P.pw,P.ph]],'--p3');pg(prof(P,D,-up-40,down),'--p4');pg(prof(P,D,-up,down+45),'--p5',1);
    for(const [y,z] of pegs)o.push(`<circle cx="${y}" cy="${-z}" r="${peg/2}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<text x="-110" y="12" font-size="4.2">Side: the house rafter (solid) and the catslide rafter (dashed) in one line, halved over the plate, both on its bird's mouth</text>`);
    svg.setAttribute('viewBox','-112 -110 205 128');svg.innerHTML=o.join('');}
  const how=['A saltbox built all at once can carry its main roof straight down over the lean-to behind it, a catslide. Long rafters from the ridge to the lean-to\'s eave are rarely to be had in one piece, so here each is two lengths. The house rafter runs a short tail past its rear plate, and the catslide rafter runs its head up past the same plate, in line with it.',
    'Over the plate the two are halved side by side: the house rafter keeps one half of its thickness there, the catslide rafter the other. Both sit on the plate in the same bird\'s mouth, and two pegs are driven across the lap. The roof\'s plane goes on unbroken, each length bears on the plate, and the pegs keep the lean-to\'s rafter from sliding down its slope.',
    'Explode draws the pegs out across the lap, lifts the catslide rafter off the plate, and then the house rafter. The plate stays.'];
  Atlas.run({title:'Catslide rafter halved onto the house rafter over the plate',eyebrow:'design-library / joinery / catslide-rafter-lap',
    blurb:'A saltbox\'s catslide in two lengths: the house rafter and the lean-to rafter in one line, halved side by side over the plate, both seated on it, pegged.',
    meta:[['Index','A6-51'],['Reference','this library\'s framing of a two-length catslide — no drawing found (the historical catslide rafter is one piece)'],['Interfaces','both halves on one bird\'s mouth · two pegs across the lap']],
    how:[...how,'Plate --p3 Overture green PETG; house rafter --p4 Overture white PETG; catslide rafter --p5 Overture red PETG; pegs --p6 Anycubic translucent clear PETG. Print the rafters on their broad face, so the halving and the seat are flat bed faces.'],
    public:{title:'Catslide rafter halved over the plate',eyebrow:'Moraine Works / joinery / Catslide rafter halved over the plate',
      blurb:'A saltbox\'s catslide in two lengths: the house rafter and the lean-to rafter in one line, halved side by side over the plate, both seated on it, pegged.',
      meta:[['Reference','a framing of a two-length catslide; no historical drawing found'],['Interfaces','both halves on one bird\'s mouth · two pegs across the lap']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-112 -110 205 128',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Lap',(P.up+P.down)+' mm, the plate '+P.pw+' inside it',D.ok?'ok':'warn'],['Assembly order','house rafter on the plate · catslide rafter beside it · pegs']],
    works:{touch:[['house rafter','plate'],['catslide rafter','plate'],['catslide rafter','house rafter'],['pegs','house rafter'],['pegs','catslide rafter']]},
    parts:[{n:1,name:'plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'house rafter',tok:'--p4',qty:1,status:'design'},{n:3,name:'catslide rafter',tok:'--p5',qty:1,status:'design'},{n:4,name:'pegs',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,-20,55],span:240,theta:-.75,phi:1.15})});
})();
