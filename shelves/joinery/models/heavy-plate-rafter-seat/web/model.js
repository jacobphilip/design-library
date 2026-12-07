// A10-47 · Heavy plate on a doubled top plate, the rafter seated on it with an exposed tail · HABS CA-1981 sheet 10 (Greene & Greene,
// 1908-02-19), the typical wall section: an "8"x6" O.P." laid on the stud wall's doubled plate, flush outside, carrying the rafters
// ("Rafters O.P. 24" O.C."), each with a bird's mouth over the 8x6 and its tail run out 5'-10" past the frame line, exposed.
// Sizes: 2x4 studs and plates (1⅝ x 3⅝), the 8x6 (8 wide, 6 high), a 3x8 rafter at 3¼ in 12; sc=2.5 mm/in; the tail shown 30 in.
// Load −z: the rafter's seat on the 8x6, the 8x6 on the two plates, the plates on the studs; the heel stops it sliding out.
// The studs stay; Explode lifts the rafter, the 8x6, the plates. Scale, clearance and pitch rebuild (dimension controls).
(function () {
  const A=Atlas,P={sc:2.5,st:1.625,sd:3.625,pw:8,ph:6,rt:3,rd:8,pitch:3.25,tail:30,head:36,L:30,studH:14,lift:16,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);   // q in (y,z), x0..x1
  function derive(P){const k=P.sc,c=P.clr,t=P.pitch/12,co=1/Math.sqrt(1+t*t),st=P.st*k,sd=P.sd*k,pw=P.pw*k,ph=P.ph*k,L=P.L*k,sh=P.studH*k;
    const zp1=sh+c,zp2=zp1+st+c,z8=zp2+st+c,Zs=z8+ph,hs=Math.min(pw*t,P.rd*k/3),und=y=>Zs-hs+y*t,D=P.rd*k/co;
    return {k,c,t,co,st,sd,pw,ph,L,sh,zp1,zp2,z8,Zs,hs,und,D,tail:P.tail*k,head:P.head*k,rt:P.rt*k,lift:P.lift*k,seat:(hs+c)/t};}
  function pieces(P,D){const {c,st,sd,pw,ph,L,sh,zp1,zp2,z8,Zs,und,D:Dp,tail,head,rt,lift,seat}=D,out=[];
    const put=(part,tag,geos,stage,lz)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:[0,0,lz]});
    put(1,'studs / 2x4, the wall\'s outer face on the frame line',[-L/3,L/3].map(x=>box(x-st/2,x+st/2,0,sd,0,sh)),3,0);
    put(2,'doubled top plate / two 2x4s laid flat',[box(-L/2,L/2,0,sd,zp1,zp1+st),box(-L/2,L/2,0,sd,zp2,zp2+st)],2,lift);
    put(3,'8x6 O.P. / laid on the plates, flush outside, overhanging inside',[box(-L/2,L/2,0,pw,z8,Zs)],1,2*lift);
    const y0=-tail,y1=head,q=[[y0,und(y0)],[-c,und(-c)],[-c,Zs+c],[seat,Zs+c],[y1,und(y1)],[y1,und(y1)+Dp],[y0,und(y0)+Dp]];
    put(4,'rafter / 3x8, a bird\'s mouth over the 8x6, its tail run out past the frame line',[yz(q,-rt/2,rt/2)],0,3*lift);return out;}
  function elevation(svg,P,D){const {c,sd,pw,ph,sh,zp1,zp2,z8,Zs,und,D:Dp,tail,head,st,seat}=D,o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`),r=(y,Y,z,Z,t)=>poly([[y,z],[Y,z],[Y,Z],[y,Z]],t);
    r(0,sd,0,sh,'--p3');r(0,sd,zp1,zp1+st,'--p4');r(0,sd,zp2,zp2+st,'--p4');r(0,pw,z8,Zs,'--p5');
    poly([[-tail,und(-tail)],[-c,und(-c)],[-c,Zs+c],[seat,Zs+c],[head,und(head)],[head,und(head)+Dp],[-tail,und(-tail)+Dp]],'--p6');
    o.push(`<text x="${-tail}" y="8" font-size="4">Section across the wall: frame line at 0, outside to the left</text>`);
    svg.setAttribute('viewBox',`${-tail-4} ${-und(head)-Dp-6} ${tail+head+8} ${und(head)+Dp+18}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'8x6 plate under the rafters, tails exposed',eyebrow:'design-library / joinery / heavy-plate-rafter-seat',
    blurb:'A heavy 8x6 laid on a stud wall\'s doubled plate, the rafters bird\'s-mouthed over it and run out past the wall as exposed tails.',
    meta:[['Index','A10-47'],['Reference','HABS CA-1981 sheet 10 (Greene & Greene, 1908)'],['Scale','2.5 mm/in']],
    how:['The platform frame\'s walls end in a doubled 2x4 plate; Greene & Greene laid an 8x6 on it, flush with the outside, and seated the 3x8 rafters on that. The deep plate spreads each rafter\'s load over both plates and gives the long exposed tails a solid seat at the wall line.',
      'Cut each rafter\'s bird\'s mouth so its level seat covers the 8x6\'s full width and its heel bears on the outer face; the tail runs on 5\'-10" past the frame line in the house. Set the 8x6 on the plates, then the rafters at 24 in.',
      'The 8x6 overhangs the stud wall inside by 4⅜ in; nail it down through to the plates. Watch the seat depth: here a third of the rafter\'s depth at most.',
      'Explode lifts the rafter, the 8x6 and the plates; the studs stay.',
      'Studs --p3 Overture red PETG, plates --p4 Overture white, the 8x6 --p5 Overture green, rafter --p6 Anycubic translucent clear. Print the rafter on its side so the bird\'s mouth\'s corner prints crisp.'],
    public:{title:'8x6 plate under the rafters, tails exposed',eyebrow:'Moraine Works / joinery / 8x6 plate under the rafters',
      blurb:'A heavy timber laid on a stud wall\'s doubled plate, carrying rafters whose tails run out past the wall, as Greene & Greene drew it in 1908.',
      meta:[['Reference','Greene & Greene, working drawings for the Gamble House, 1908 (HABS CA-1981, sheet 10)'],['Members','2x4 studs and plates, an 8x6, 3x8 rafters']],
      how:['On the Gamble House the stud walls end in a doubled plate and an 8x6 laid on it, flush outside. The rafters sit on the 8x6.',
        'Each rafter is notched over the 8x6 with a level seat and a plumb heel, and runs on past the wall as an exposed tail; on the house the tails reach 5\'-10" past the frame line.',
        'Raising: studs, plates, the 8x6, the rafters. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch with a short tail. The nails are not drawn.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'pitch',label:'Pitch',min:2,max:6,step:.25,unit:' in 12',note:'Rebuilds the rafter; the seat stays the 8x6\'s width.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at every bearing face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 180 90',
    readouts:(P,D)=>[['Seat depth',(D.hs/D.k).toFixed(2)+' in',D.hs/D.k>P.rd/3+.01?'warn':'ok'],['Seat length',(Math.min(D.seat,D.pw)/D.k).toFixed(2)+' in','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'studs',tok:'--p3',qty:2,status:'design'},{n:2,name:'doubled top plate',tok:'--p4',qty:2,status:'design'},{n:3,name:'8x6 plate',tok:'--p5',qty:1,status:'design'},{n:4,name:'rafter',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.Zs],span:2.4*D.L,theta:-.6,phi:1.1})});
})();
