// A6-41 · Valley rafter; HABS TX-342 sheet 6 Framing Detail: ordinary framing read from a small perspective.
// Seed: gambrel-purlin-break; ordinary framing interpretation with valley jack foot stubs, ridge ends omitted.
// Typical, not stated: 6x6 plates, 4x10 valley, 3x6 jacks; sc = 2.5 mm/in. Square teaching pin.
// Load −z: jack cheek connections deliver load to valley; horizontal birdsmouth bears on both plate tops.
// Bare jack cheek cuts show fit; their nails are omitted, so the loose jack stubs do not resist uplift.
// Backed valley follows both roof planes. Analytic rotated/scaled extrusions construct compound bevel prisms.
// All bearing faces and pin bores clr = .20 mm. Pitch/clearance rebuild; Explode is rigid staged motion.
// Explode: pin +z, first jack +z, other jack +z, valley +z, return plate +z; first plate stays.
(function(){
  const A=Atlas,P={sc:2.5,pw:6,ph:6,pl:18,hw:4,hh:10,rw:3,rh:6,run:36,jack:14,notch:1,peg:.75,proud:1.5,rise:9,clr:.2,open:0};
  const rect=(x,X,y,Y)=>[[x,y],[X,y],[X,Y],[x,Y]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(q,z,Z,h)=>{const s=A.poly(q);if(h)s.holes.push(A.poly(h));return A.extrude(s,Z-z,z);};
  const xz=(q,y,Y)=>A.extrude(A.poly(q),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  const yz=(q,x,X)=>A.extrude(A.poly(q.map(([y,z])=>[z,y])),X-x,0).rotateY(-Math.PI/2).translate(X,0,0);
  // Exact static placement z -> z + m*x, factored into rotations and dimension scales; no mesh edits or CSG.
  const slope=(g,m)=>{const a=.5*Math.atan2(2*m,m*m),s=Math.sqrt(1+m*m/2+Math.abs(m)*Math.sqrt(m*m+4)/2),b=Math.atan2(m*Math.cos(a)+Math.sin(a),Math.cos(a));return g.rotateY(a).scale(s,1,1/s).rotateY(-b);};
  function derive(P){const k=P.sc,c=P.clr,w=P.pw*k,H=P.ph*k,L=P.pl*k,W=P.hw*k,h=P.hh*k,R=P.run*k,m=P.rise/12,t=m/Math.SQRT2;
    const seat=Math.SQRT2*w+W/2+c,B=H+c+h-t*seat-P.notch*k,p=P.peg*k,pu=w/Math.SQRT2,r=p/2+c,J=P.jack*k,rw=P.rw*k,rh=P.rh*k*Math.hypot(1,m),d=W/Math.SQRT2;
    const top=u=>B+t*u,bot=u=>B+t*u-h,pegTop=B+t*(pu+r)+P.proud*k;
    const q=[[J-rw/2+d+c*Math.SQRT2,J-rw/2],[R,J-rw/2],[R,J+rw/2],[J+rw/2+d+c*Math.SQRT2,J+rw/2]];
    return {k,c,w,H,L,W,h,R,m,t,seat,B,p,pu,r,J,rw,rh,d,top,bot,pegTop,q,neck:top(0)-H-c,jackLength:R-J-rw/2-d-c*Math.SQRT2};}
  function pieces(P,D){const {k,c,w,H,L,W,R,m,t,seat,B,p,pu,r,top,bot,pegTop,q,rh}=D,out=[],rot=g=>g.rotateZ(Math.PI/4);
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const hole=rect(pu-r,pu+r,-r,r).map(([u,v])=>[(u-v)/Math.SQRT2,(u+v)/Math.SQRT2]);
    put(1,'side plate',[xy(rect(-L,w,0,w),0,H/2,hole),box(-L,-c,0,w,H/2,H)],0,[0,0,0]);
    put(2,'end plate',[xy(rect(0,w,-c,w),H/2+c,H,hole),box(0,w,-L,-c,0,H)],4,[0,0,H*2]);
    const hip=[],band=(a,b,v,V)=>hip.push(rot(xz([[a,H+c],[b,H+c],[b,top(b)],[a,top(a)]],v,V)));
    band(0,pu-r,-W/2,W/2);band(pu-r,pu+r,-W/2,-r);band(pu-r,pu+r,r,W/2);band(pu+r,seat,-W/2,W/2);
    hip.push(rot(xz([[seat,bot(seat)],[R,bot(R)],[R,top(R)],[seat,top(seat)]],-W/2,W/2)));
    const ridge=(a,b,v,V)=>{const pts=[[v,0],[V,0],[V,t*Math.abs(V)],[v,t*Math.abs(v)]];
      // The centre trough splits the roof backing into two simple triangular prisms.
      const clean=pts.filter((p,i)=>i===0||p[0]!==pts[i-1][0]||p[1]!==pts[i-1][1]);
      hip.push(rot(slope(yz(clean,a,b),t).translate(0,0,B)));};
    for(const [a,b]of [[0,pu-r],[pu+r,R]]){ridge(a,b,-W/2,0);ridge(a,b,0,W/2);}ridge(pu-r,pu+r,-W/2,-r);ridge(pu-r,pu+r,r,W/2);
    put(3,'valley rafter',hip,3,[0,0,H*2]);
    const jack=()=>slope(xy(q,B-rh,B),m);
    put(4,'side jack',[jack()],1,[0,0,H*4]);
    put(5,'end jack',[jack().rotateZ(Math.PI/2).scale(-1,1,1)],2,[0,0,H*4]);
    put(6,'corner pin',[rot(box(pu-p/2,pu+p/2,-p/2,p/2,-P.proud*k,pegTop))],0,[0,0,pegTop+H+P.open]);return out;}
  function elevation(svg,P,D){const {w,H,L,W,R,t,seat,B,top,bot,q,p,pu,pegTop}=D,o=[],poly=(q,tok)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(rect(0,Math.SQRT2*w,0,H),'--p3');poly([[0,H+P.clr],[seat,H+P.clr],[seat,bot(seat)],[R,bot(R)],[R,B+t*R],[0,B]],'--p5');
    poly(rect(pu-p/2,pu+p/2,-P.proud*P.sc,pegTop),'--p7');
    o.push(`<path d="M${R*.65},${-B-t*R*.65-13}v10m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".4"/><text x="0" y="12" font-size="3">Diagonal section: load ↓ valley seat → both plates.</text>`);
    // A separate plan makes the internal corner and both compound cheek cuts legible.
    const ox=R+L+12,plan=(q,tok)=>poly(q.map(([x,y])=>[ox+x,-y]),tok);
    plan(rect(-L,w,0,w),'--p3');plan(rect(0,w,-L,0),'--p4');
    plan([[0,-W/2],[R,-W/2],[R,W/2],[0,W/2]].map(([u,v])=>[(u-v)/Math.SQRT2,(u+v)/Math.SQRT2]),'--p5');plan(q,'--p6');plan(q.map(([x,y])=>[y,x]),'--p1');
    svg.setAttribute('viewBox',`-8 ${-B-t*R-20} ${2*R+L+30} ${B+t*R+R+35}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Valley rafter and two jacks',eyebrow:'design-library / joinery / valley-rafter',blurb:'A valley seated over an inside plate corner, with the feet of two jacks rising toward their ridges.',meta:[['Index','A6-41'],['Reference','HABS TX-342 sheet 6: framing perspective'],['Geometry','Ordinary framing interpretation; typical sections']],
    how:['The valley runs at 45 degrees in plan. Its seat carries gravity onto both plates; its backed top follows the two roof planes.',
      'Jack feet land against the valley cheeks and rise away toward the two ridges. Their compound cheek cuts rebuild with pitch. Short foot coupons omit their remote ridge joints and nails.',
      'Lay the side plate, lap the end plate onto it, seat the valley, place the jacks and drive the corner pin. Explode withdraws the pin first and lifts the members in reverse order.',
      'Print plates on their bottoms, rafters on side faces and the pin lengthwise. Watch the valley toe and the sharp jack arrises across layers.',
      'Side plate --p3 Overture red PETG; end plate --p4 Overture white; valley --p5 Overture green; side jack --p6 Anycubic translucent brown; end jack --p1 Anycubic translucent grey; pin --p7 Anycubic translucent purple.'],
    public:{title:'Valley rafter and two jacks',eyebrow:'Moraine Works / joinery / Valley rafter',blurb:'An inside roof corner carried by a diagonal valley, with a jack on each side.',meta:[['Reference','Inge-Stoneham House, HABS TX-342 sheet 6'],['Interpretation','Small framing perspective; detailed cuts and sizes interpreted']],
      how:['The valley runs diagonally between two roof planes. Its concave backing receives the intersecting roof planes. Its horizontal foot seat bears on both plates at their inside corner.',
        'The two jack feet meet opposite cheeks at compound bevels. Changing pitch rebuilds those cuts and the backing on the valley.',
        'These are jack foot stubs: their remote ridge joints, cheek nails and the valley joint at the ridge are outside the coupon. The cheek cuts alone do not retain uplift.',
        'Explode removes the corner pin, lifts the jacks, lifts the valley and then the end plate. The side plate stays.',
        'Print the plates on their bottoms, the rafters on sides and the pin lengthwise. Keep the narrow toe and bevel arrises from splitting along layers.']},
    params:P,controls:[{key:'rise',label:'Roof pitch',min:6,max:12,step:.5,unit:' /12',note:'Rebuilds diagonal pitch, backing, seat and both true cheek bevels.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds lap, seat, cheek and pin gaps.',affects:'all'}],derive,pieces,elevation,elevationBox:'-8 -100 220 200',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Valley pitch',(D.t*12).toFixed(2)+' /12','ok'],['Wood above seat at toe',D.neck.toFixed(1)+' mm',D.neck<2?'warn':'ok'],['Jack short edge',D.jackLength.toFixed(1)+' mm',D.jackLength<2?'warn':'ok'],['Pin bore', (D.p+2*D.c).toFixed(2)+' mm','ok'],['Assembly','plates · valley ↓ · jacks ↓ · pin ↓']],
    parts:['side plate','end plate','valley rafter','side jack','end jack','corner pin'].map((name,i)=>({n:i+1,name,tok:['--p3','--p4','--p5','--p6','--p1','--p7'][i],qty:1,status:'design'})),
    view:(P,D)=>({center:[(D.R-D.L)/2,(D.R-D.L)/2,(D.B+D.t*D.R)/2],span:(D.R+D.L)*1.3,theta:-.8,phi:.9})});
})();
