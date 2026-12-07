// A10-23 · Open stringer cut to the treads and risers ✅ NLMA, *House Framing Details*, 7th ed. 1929 (public domain, archive.org
// `HouseFramingDetails`), plate XXI, "Detail of Stair Construction": "OPEN STRINGER", "FINISHED TREAD", "RISER", "WALL STRINGER", "FIRESTOP",
// "CARPENTER BUILT STAIR". Reading it: on the room side the stringer is a plank cut sawtooth — a level cut for each tread and a plumb cut for
// each riser — and the finished treads and risers are laid on its notches and nailed; on the wall side a plank stringer is housed on its
// inner face for the treads and risers (A2-03, a stopped housing) and spiked to the studs. Its head is cut plumb against the header of the
// opening it rises to, its foot level on the floor. Load: each tread's load goes into the level cuts of the open stringer and the wall
// stringer's housings, and down the stringers to the floor and the header.
// Defaults (mm, a coupon at 1:6): rise 31, going 40, treads 5 thick with a 7 mm nosing, risers 4; the open stringer 7 × 40, the wall
// stringer 4 × 50 housed 2 deep; three steps; every face 0.20 apart. Explode: the open stringer drops away (stage 0), then the treads
// and risers slide out of the wall stringer's housings (1); the wall stringer stays.
(function () {
  const A=Atlas,P={r:31,g:40,tt:5,nose:7,rt:4,ct:7,cd:40,wt:4,wd:50,hin:2,w:60,n:3,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(q,y0,y1)=>A.extrude(A.poly(ccw(q)),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);   // a profile in (x,z), y0..y1
  function derive(P){const c=P.clr,t=P.r/P.g,co=Math.cos(Math.atan(t)),S=k=>(k-1)*P.g,Lv=k=>k*P.r-P.tt,n=P.n,zb=s=>-P.tt+P.r+s*t-P.cd/co;
    const cp=[[c,c]];for(let k=1;k<=n;k++){cp.push([S(k)+c,Lv(k)-c]);cp.push([S(k+1)+c,Lv(k)-c]);}cp.push([S(n+1)+c,zb(S(n+1))]);cp.push([(c-(-P.tt+P.r-P.cd/co))/t,c]);
    const steps=[];for(let k=1;k<=n;k++){steps.push({k,tread:[S(k)-P.rt-P.nose,Lv(k),S(k+1),Lv(k)+P.tt],riser:[S(k)-P.rt,k===1?c:(k-1)*P.r+c,S(k),Lv(k)-c]});}
    return {c,t,co,S,Lv,cp:ccw(cp),steps,ok:P.cd>P.r*1.2};}
  function pieces(P,D){const {c,cp,steps,t,co}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const y0=0,y1=P.w,wy0=y1-P.hin,wy1=y1-P.hin+P.wt;   // the open stringer at y 0..ct; the treads span 0..w; the wall stringer housed from y1−hin
    pc(1,'open stringer',[xz(cp,0,P.ct)],0,[0,0,-1.6*P.cd-P.n*P.r]);
    const g=[];for(const s of steps){g.push(box(s.tread[0],s.tread[2],y0,y1,s.tread[1],s.tread[3]));g.push(box(s.riser[0],s.riser[2],y0,y1,s.riser[1],s.riser[3]));}
    pc(2,'treads and risers',g,1,[0,-1.5*P.w,0]);
    // the wall stringer: a plank parallel to the flight, over the nosings, its inner 2 mm housed for every tread and riser
    const L=(P.n+1)*P.g,top=x=>P.r+10+x*t,bot=x=>top(x)-P.wd/co,band=ccw([[-P.nose-6,bot(-P.nose-6)],[L,bot(L)],[L,top(L)],[-P.nose-6,top(-P.nose-6)]]).map(([x,z])=>[x,Math.max(z,c)]);
    const rects=steps.flatMap(s=>[s.tread,s.riser]).map(([a,b,e,f])=>[[a-c,b-c],[e+c,b-c],[e+c,f+c],[a-c,f+c]]);
    const inner=A.extrude(A.poly(ccw(band)),P.hin-c,0).rotateX(Math.PI/2).translate(0,y1+P.hin-c+c,0);
    const wallG=[xz(band,y1+P.hin,y1+P.hin+P.wt-P.hin)];
    // the housed layer: the band less the treads' and risers' outlines, drawn as the pieces between them
    const cutH=[];let pieces2=[band];const sub=(Pp,M)=>{const o=[];let R=Pp;for(let i=0;i<M.length;i++){const [x0,z0]=M[i],[x1,z1]=M[(i+1)%M.length],a=z1-z0,b=x0-x1,cc=a*x0+b*z0;if(!R)break;const clip=(Q,sa,sb,sc)=>{if(!Q)return null;const r=[];for(let j=0;j<Q.length;j++){const p=Q[j],q=Q[(j+1)%Q.length],fp=sa*p[0]+sb*p[1]-sc,fq=sa*q[0]+sb*q[1]-sc;if(fp<=0)r.push(p);if(fp*fq<0){const u=fp/(fp-fq);r.push([p[0]+u*(q[0]-p[0]),p[1]+u*(q[1]-p[1])]);}}return r.length>2?r:null;};const outp=clip(R,-a,-b,-cc);if(outp)o.push(outp);R=clip(R,a,b,cc);}return o;};
    for(const m of rects)pieces2=pieces2.flatMap(q=>sub(q,ccw(m)));
    for(const q of pieces2)if(Math.abs(area(q))>1)wallG.push(xz(q,y1-P.hin+c,y1+P.hin));
    pc(3,'wall stringer',wallG,2,[0,0,0]);
    return out;}
  function elevation(svg,P,D){const {cp,steps}=D,o=[],poly=(q,tok)=>o.push(`<polygon points="${q.map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    poly(cp,'--p3');for(const s of steps){const [a,b,e,f]=s.tread,[g,h,i,j]=s.riser;poly([[a,b],[e,b],[e,f],[a,f]],'--p6');poly([[g,h],[i,h],[i,j],[g,j]],'--p4');}
    o.push(`<text x="-10" y="14" font-size="4.5">Side: the open stringer cut sawtooth, the treads and risers on its notches</text>`);
    svg.setAttribute('viewBox',`-16 ${-(P.n+1)*P.r-14} ${(P.n+1)*P.g+30} ${(P.n+1)*P.r+36}`);svg.innerHTML=o.join('');}
  const how=['A carpenter-built stair of the 1920s has two stringers. On the open side, toward the room, the stringer is a plank cut sawtooth: a level cut for every tread and a plumb cut for every riser. The finished treads and risers are laid on its notches and nailed, the tread’s nosing standing out past the riser below it.',
    'On the wall side the stringer is left whole and housed on its inner face for the ends of the treads and risers, then spiked to the studs. The head of the flight is cut plumb against the header of the floor opening it rises to; its foot sits on the floor. The lumber manufacturers’ book of 1929 draws it this way, a firestop between the stringers halfway up.',
    'Explode drops the open stringer away from under the steps, then slides the treads and risers out of the wall stringer\u2019s housings; the wall stringer stays.'];
  Atlas.run({title:'Open stringer cut to the treads and risers',eyebrow:'design-library / joinery / open-stringer-stair',
    blurb:'A stair’s room-side stringer cut sawtooth to carry its finished treads and risers, the wall-side stringer housed for their ends.',
    meta:[['Index','A10-23'],['Reference','✅ NLMA, House Framing Details (1929), plate XXI'],['Interfaces','treads on the level cuts · risers against the plumb cuts · both housed in the wall stringer (A2-03)']],
    how:[...how,'Open stringer --p3 Overture green PETG; treads and risers --p6 Anycubic translucent clear PETG; wall stringer --p5 Overture red PETG. Print the stringers on a side, the treads and risers flat.'],
    public:{title:'Open stringer cut to the treads and risers',eyebrow:'Moraine Works / joinery / Open stringer cut to the treads and risers',
      blurb:'A stair’s room-side stringer cut sawtooth to carry its finished treads and risers, the wall-side stringer housed for their ends.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plate XXI'],['Interfaces','treads on the level cuts · risers against the plumb cuts · both housed in the wall stringer']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-16 -138 190 160',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Rise and going',P.r+' / '+P.g+' mm',D.ok?'ok':'warn'],['Assembly order','stringers · risers and treads onto the notches, into the housings']],
    works:{touch:[['treads and risers','open stringer'],['treads and risers','wall stringer']]},
    parts:[{n:1,name:'open stringer',tok:'--p3',qty:1,status:'design'},{n:2,name:'treads and risers',tok:'--p6',qty:6,status:'design'},{n:3,name:'wall stringer',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[(P.n+1)*P.g/2,P.w/2,P.n*P.r/2],span:2.1*(P.n+1)*P.g,theta:-2.2,phi:1.1})});
})();
