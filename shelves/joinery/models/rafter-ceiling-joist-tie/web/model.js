// A10-22 · Rafter nailed to the ceiling joist on the plate ✅ NLMA, *House Framing Details*, 7th ed. 1929 (public domain, archive.org
// `HouseFramingDetails`), plates IX and VII (the rafters on the plate beside the attic's joists) and plate III (the attic floor's joists,
// one beside each rafter). Reading it: the attic floor's joists lie across the top plate at the rafters' spacing, running out to the wall's
// outer face; each rafter is cut with a seat (a bird's mouth) onto the plate and lies against the side of its joist, and the two are nailed
// together — so the joist, spanning to its mate on the far wall, holds the rafters' feet from spreading. Load: the rafter's outward thrust
// passes through the nails into the joist as tension; the rafter's weight onto the plate at the seat.
// Defaults (mm, a coupon): the doubled plate 13 × 29 (two 2x4s), the joist 13 × 45 (a 2x6), the rafter 13 × 45 at 8 in 12 (33.7°);
// every face 0.20 apart. Explode: the rafter comes away up its own slope (stage 0), then the joist lifts (1); the plate stays.
(function () {
  const A=Atlas,P={t:13,pd:29,jd:45,rd:45,pitch:33.7,run:110,len:70,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);   // poly in (y,z), x0..x1
  function derive(P){const c=P.clr,t=Math.tan(P.pitch*Math.PI/180),co=Math.cos(P.pitch*Math.PI/180),zp=2*P.t,d=P.rd/co;
    // the rafter in (y,z): y from the wall's outer face (y=0) inward; its underside through the plate's outer top corner
    const raft=[[-12,zp-12*t],[P.run,zp+P.run*t],[P.run,zp+P.run*t+d],[-12,zp-12*t+d]],seat=[[0,zp],[P.pd+2,zp],[P.pd+2,zp-40],[0,zp-40]];
    return {c,t,zp,d,raft,seat,ok:P.jd<P.pd*3};}
  function pieces(P,D){const {c,t,zp,raft}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const L=P.len,x0=-P.t/2,x1=P.t/2;   // the joist at x −t/2..t/2, the rafter beside it at x t/2+c..
    pc(1,'plate',[box(-L/2,L/2,0,P.pd,0,P.t),box(-L/2,L/2,0,P.pd,P.t+c,zp)],2,[0,0,0]);
    pc(2,'ceiling joist',[box(x0,x1,0,P.run,zp+c,zp+c+P.jd)],1,[0,0,1.5*P.jd]);
    // the rafter's seat: its underside through the plate's outer top corner, cut level over the plate (the bird's mouth)
    const q=raft.map(([y,z])=>[y,z]);const cutq=[];{const zb=zp+c;for(const p of q)cutq.push(p);}
    const seatCut=A.extrude(A.poly(ccw([[-12,zp-12*D.t],[0,zp+c],[P.pd,zp+c],[P.pd,zp+c+P.pd*D.t],[P.run,zp+P.run*D.t],[P.run,zp+P.run*D.t+D.d],[-12,zp-12*D.t+D.d]])),P.t,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x1+c,0,0);
    pc(3,'rafter',[seatCut],0,[0,-.6*P.run,.6*P.run*D.t+P.jd]);
    return out;}
  function elevation(svg,P,D){const {zp,t,d}=D,o=[],poly=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>`${y.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".25"/>`);
    poly([[0,0],[P.pd,0],[P.pd,zp],[0,zp]],'--p5');poly([[0,zp+.2],[P.run,zp+.2],[P.run,zp+.2+P.jd],[0,zp+.2+P.jd]],'--p3');
    poly([[-12,zp-12*t],[0,zp+.2],[P.pd,zp+.2],[P.pd,zp+.2+P.pd*t],[P.run,zp+P.run*t],[P.run,zp+P.run*t+d],[-12,zp-12*t+d]],'--p6');
    o.push(`<text x="-12" y="16" font-size="4">Section: the rafter seated on the plate, lying against the joist behind it (nailed)</text>`);
    svg.setAttribute('viewBox',`-18 ${-(zp+P.run*t+d)-8} ${P.run+26} ${zp+P.run*t+d+30}`);svg.innerHTML=o.join('');}
  const how=['In a light frame the attic floor’s joists lie across the top plate at the rafters’ spacing and run out to the wall’s outer face. Each rafter is cut with a seat that sits on the plate and lies against the side of its joist, and the two are nailed together.',
    'The joist, reaching across the house to its mate, then holds the rafters’ feet from spreading: the roof’s outward thrust goes through the nails into the joist as a pull. The 1929 lumber manufacturers’ book draws the rafters on the plate beside the attic joists in its framing plates, one joist beside each rafter.',
    'Explode draws the rafter up its slope, then lifts the joist; the plate stays.'];
  Atlas.run({title:'Rafter nailed to the ceiling joist on the plate',eyebrow:'design-library / joinery / rafter-ceiling-joist-tie',
    blurb:'A rafter seated on the top plate beside an attic joist and nailed to it, so the joist ties the rafter’s foot against spreading.',
    meta:[['Index','A10-22'],['Reference','✅ NLMA, House Framing Details (1929), plates III, VII and IX'],['Interfaces','rafter seat on the plate · rafter nailed to the joist’s side']],
    how:[...how,'Plate --p5 Overture red PETG; joist --p3 Overture green PETG; rafter --p6 Anycubic translucent clear PETG. Print each on a side.'],
    public:{title:'Rafter nailed to the ceiling joist on the plate',eyebrow:'Moraine Works / joinery / Rafter nailed to the ceiling joist on the plate',
      blurb:'A rafter seated on the top plate beside an attic joist and nailed to it, so the joist ties the rafter’s foot against spreading.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929)'],['Interfaces','rafter seat on the plate · rafter nailed to the joist’s side']],how},
    params:P,controls:[{key:'pitch',label:'Pitch',min:20,max:45,step:.5,unit:'°',note:'Rebuilds.',affects:'all'},{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-18 -140 136 170',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembly order','plate · joist on it · rafter seated beside the joist, nailed']],
    works:{touch:[['ceiling joist','plate'],['rafter','plate'],['rafter','ceiling joist']]},
    parts:[{n:1,name:'plate',tok:'--p5',qty:1,status:'design'},{n:2,name:'ceiling joist',tok:'--p3',qty:1,status:'design'},{n:3,name:'rafter',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,30,D.zp+20],span:2.2*P.run,theta:-.7,phi:1.1})});
})();
