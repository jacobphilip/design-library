// A6-55 · Principal rafter's foot in a wall post's jowl, over a dropped tie — where the principal rafter reaches the wall higher than the
// tie, its foot is cut plumb with a level seat, set in a joggle on the face of the wall post's jowl and tenoned into it, pegged; the tie
// comes into the same jowl below it (A6-06), and the plate lies on the post's own head beside the jowl. The jowl is widest where the
// principal's thrust bends the post, between the foot and the tie. Written 2026-09-27 for the Homestead Greenhouse, Concept A
// (assemblies/homestead-greenhouse/): its north principals meet the 12-ft north wall 7⅝ in above the tie at the glass's spring line.
// ⚠ The joggle, the tenons and the pegs are this library's reading; the tie's wedged half-dovetail is A6-06's and is drawn here as a plain
// tenon. Defaults (mm, a coupon at 1:8): the post 25.4 square, its jowl 19.4 more inward below the joggle and 12.7 above it, rising to the
// plate's top; the plate 25.4 x 25.4 (8x8 in); the tie 25.4 x 31.75 (8x10); the principal 25.4 x 31.75 (8x10) at 26.8°, its seat 6.7 into
// the joggle; the tenons 6.35 wide; the pegs 3.2 (1 in); every face 0.20 apart.
// Explode: the principal's peg draws out (stage 0), the principal lifts off up its slope (1), the tie's peg draws out (2), the tie draws
// out of the jowl (3), the plate's peg draws out (4), the plate lifts off the post's tenon (5); the post stays.
(function () {
  const A=Atlas,P={post:25.4,j1:19.4,j2:12.7,pd:25.4,tt:-76.2,td:31.75,rd:31.75,deg:26.8,ru:-58.4,seat:-55,tw:3.175,peg:3.2,len:60,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(a,b,r)=>Array.from({length:24},(_,i)=>[a+r*Math.cos(i*Math.PI/12),b+r*Math.sin(i*Math.PI/12)]);
  const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
  const shape=(q,holes)=>{const s=A.poly(ccw(q));for(const h of holes||[])s.holes.push(A.poly(cw(h)));return s;};
  const xz=(q,y0,y1,holes)=>A.extrude(shape(q,holes),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);                               // (x,z), y0..y1
  const yz=(q,x0,x1,holes)=>A.extrude(shape(q,holes),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);             // (y,z), x0..x1
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x along the wall, y across it (+y outward, the principal and the tie come in from -y), z up from the plate's top
  function derive(P){const c=P.clr,h=P.post/2,s=Math.tan(P.deg*Math.PI/180),dv=P.rd/Math.cos(P.deg*Math.PI/180),yA=-h-P.j2,yB=-h-P.j1,
      zu=y=>P.ru+(yA-y)*s,ys=yA-(P.seat-P.ru)/s,ztb=P.tt-P.td;                                       // the principal's underside; where it rises to the seat
    return {c,h,s,dv,yA,yB,zu,ys,ztb,zptn:-P.pd+10.4,
      tie:{ye:yB+17.5,z0:ztb+4,z1:P.tt-4,py:yB+9.5,pz:(ztb+P.tt)/2},pr:{y1:yA+11,z0:P.seat+3,z1:P.ru+dv-7,py:yA+5.5,pz:(P.seat+3+P.ru+dv-7)/2},
      ok:ys<yA&&ys>yB-2&&P.seat>P.tt};}
  function pieces(P,D){const {c,h,s,dv,yA,yB,zu,ys,ztb,zptn,tie,pr}=D,{tw,peg,len}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const k=peg/2+c,ht=circle(tie.py,tie.pz,k),hr=circle(pr.py,pr.pz,k),m=tw+c;
    // the post, in slices across x: the jowl (19.4 in below the joggle, 12.7 above it) rising to the plate's top beside the plate;
    // the middle slice mortised for the two tenons, the outer slices bored for their pegs
    const prof=[[-h,-200],[h,-200],[h,-P.pd-c],[-h,-P.pd-c],[-h,0],[yA,0],[yA,P.seat],[yB,P.seat],[yB,-140],[-h,-165]];
    const mid=[[-h,-200],[h,-200],[h,-P.pd-c],[-h,-P.pd-c],[-h,0],[yA,0],[yA,pr.z1+c],[pr.y1+c,pr.z1+c],[pr.y1+c,pr.z0-c],[yA,pr.z0-c],[yA,P.seat],[yB,P.seat],
      [yB,tie.z1+c],[tie.ye+c,tie.z1+c],[tie.ye+c,tie.z0-c],[yB,tie.z0-c],[yB,-140],[-h,-165]];
    pc(1,'post',[yz(prof,-h,-m,[ht,hr]),yz(prof,m,h,[ht,hr]),yz(mid,-m,m),xz(rect(-6.35,-P.pd-c,6.35,zptn),-4,4,[circle(0,(-P.pd+zptn)/2,peg/2+c)])],6,[0,0,0]);
    // the plate on the post's head, beside the jowl: its mortise from below, the peg's hole across it from the outer face
    const pz=(-P.pd+zptn)/2,g=[],yp=-h+c,xm=6.35+c,ym=4+c,hx=circle(0,pz,k);
    for(const [y0,y1] of [[yp,-ym],[ym,h]])g.push(xz(rect(-len,-P.pd,len,zptn+c),y0,y1,[hx]));
    g.push(box(-len,-xm,-ym,ym,-P.pd,zptn+c),box(xm,len,-ym,ym,-P.pd,zptn+c),box(-len,len,yp,h,zptn+c,0));
    pc(2,'plate',g,5,[0,0,50]);
    // the tie, dropped below the principal's foot, tenoned into the jowl's lower face (A6-06's wedges not drawn)
    pc(3,'tie',[box(-h,h,-140,yB-c,ztb,P.tt),yz(rect(yB-c,tie.z0,tie.ye,tie.z1),-tw,tw,[circle(tie.py,tie.pz,peg/2+c)])],3,[0,-80,0]);
    // the principal: its underside rising inward at 26.8°, the foot cut plumb at the jowl's upper face with a level seat on the joggle
    const y0=-150,q=[[y0,zu(y0)],[ys,P.seat+c],[yA-c,P.seat+c],[yA-c,P.ru+dv],[y0,zu(y0)+dv]];
    pc(4,'principal',[yz(q,-h,h),yz(rect(yA-c,pr.z0,pr.y1,pr.z1),-tw,tw,[circle(pr.py,pr.pz,peg/2+c)])],1,[0,-60,30]);
    pc(5,'principal peg',[yz(circle(pr.py,pr.pz,peg/2),-h-3,h+3)],0,[60,0,0]);
    pc(5,'tie peg',[yz(circle(tie.py,tie.pz,peg/2),-h-3,h+3)],2,[60,0,0]);
    pc(5,'plate peg',[xz(circle(0,pz,peg/2),-h+c,h+3)],4,[0,60,0]);
    return out;}
  function elevation(svg,P,D){const {h,dv,yA,yB,zu,ys,ztb,zptn,tie,pr}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg([[-h,-190],[h,-190],[h,-P.pd],[-h,-P.pd],[-h,0],[yA,0],[yA,P.seat],[yB,P.seat],[yB,-140],[-h,-165]],'--p3');pg(rect(-h,-P.pd,h,0),'--p4');
    pg(rect(-110,ztb,yB,P.tt),'--p5');const y0=-110;pg([[y0,zu(y0)],[ys,P.seat],[yA,P.seat],[yA,P.ru+dv],[y0,zu(y0)+dv]],'--p6');
    pg(rect(yB,tie.z0,tie.ye,tie.z1),null,1);pg(rect(yA,pr.z0,pr.y1,pr.z1),null,1);pg(rect(-4,-P.pd,4,zptn),null,1);
    for(const [y,z] of [[tie.py,tie.pz],[pr.py,pr.pz],[0,(-P.pd+zptn)/2]])o.push(`<circle cx="${y}" cy="${-z}" r="${P.peg/2}" fill="var(--p7)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<text x="-118" y="206" font-size="4.6">Across the wall: the principal's foot in the jowl's joggle, the tie below, the plate beside; tenons dashed</text>`);
    svg.setAttribute('viewBox','-122 -40 160 256');svg.innerHTML=o.join('');}
  const how=['A king-post truss wants its rafters\' feet on the tie, so the tie holds their thrust in tension. Where one slope meets its wall higher than the tie can run, the principal rafter cannot reach it: the tie is dropped below the foot. The wall post then carries the foot on its own head, and the post\'s head is thickened inward, a jowl, to take it.',
    'The foot is cut plumb with a short level seat, and the seat sits in a joggle, a step cut in the jowl\'s face, so the rafter bears down and inward at once. A tenon from the plumb face goes into the jowl and is pegged. The tie comes into the same jowl below, and the plate lies on the post\'s own head beside the jowl. The thrust bends the post between the foot and the tie, which is why the jowl is widest there, and why an engineer looks at this post first.',
    'Explode draws the principal\'s peg and lifts the rafter up its slope, then draws out the tie, then lifts the plate off the post\'s tenon. The post stays.'];
  Atlas.run({title:'Principal\'s foot in a jowled wall post, over a dropped tie',eyebrow:'design-library / joinery / principal-foot-jowl',
    blurb:'Where the principal rafter meets its wall higher than the tie, its foot sits in a joggle on the wall post\'s jowl and is tenoned and pegged; the tie comes into the same jowl below.',
    meta:[['Index','A6-55'],['Reference','the Homestead Greenhouse, Concept A: its north principals meet the north posts 7⅝ in above the tie; the joggle, tenons and pegs a reading'],['Interfaces','the foot\'s seat in the joggle and its tenon, pegged · the tie\'s tenon below, pegged · the post\'s tenon into the plate, pegged']],
    how:[...how,'Post --p3 Overture green PETG; plate --p4 Overture white PETG; tie --p5 Overture red PETG; principal --p6 Anycubic translucent clear PETG; pegs --p7 Overture black PETG. Print the post on its side so both mortises are open to the bed.'],
    public:{title:'Principal\'s foot in a jowled wall post, over a dropped tie',eyebrow:'Moraine Works / joinery / Principal\'s foot in a jowled wall post',
      blurb:'Where the principal rafter meets its wall higher than the tie, its foot sits in a joggle on the wall post\'s jowl and is tenoned and pegged; the tie comes into the same jowl below.',
      meta:[['Reference','a concept greenhouse whose north principal meets its wall above the tie'],['Interfaces','the foot\'s seat in the joggle and its tenon, pegged · the tie\'s tenon below, pegged · the post\'s tenon into the plate, pegged']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-122 -40 160 256',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Drop',`the foot's seat ${(P.seat-P.tt).toFixed(1)} mm (${((P.seat-P.tt)/3.175).toFixed(1)} in full size) over the tie`,D.ok?'ok':'warn'],['Assembly order','post · plate, peg · tie into the jowl, peg · principal into the joggle, peg']],
    works:{touch:[['plate','post'],['tie','post'],['principal','post'],['principal peg','principal'],['principal peg','post'],['tie peg','tie'],['tie peg','post'],['plate peg','plate'],['plate peg','post']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'plate',tok:'--p4',qty:1,status:'design'},{n:3,name:'tie',tok:'--p5',qty:1,status:'design'},{n:4,name:'principal',tok:'--p6',qty:1,status:'design'},{n:5,name:'pegs',tok:'--p7',qty:3,status:'design'}],
    view:(P,D)=>({center:[0,-40,-70],span:170,theta:-2.3,phi:1.2})});
})();
