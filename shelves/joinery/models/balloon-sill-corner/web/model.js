// A10-25 · Sill corner tenoned and pinned; A10-26 · Balloon studs stub-tenoned into a timber sill ✅ HABS DC-473 sheet 3, framing detail B
// (the John C. Cowing House, Peotone Township, Illinois, about 1855, drawn by Bethanie C. Grashof, 1983): "Sill 7 3/8" x 7"" tenoned into
// the side of "Sill 7 5/8" x 7"" and pinned by a round pin down through both; "Stud 1 5/8" x 4"", "Stud 1 7/8" x 4"" and the "Corner Post"
// (2" x 4" and 1 7/8" x 4") each cut to a stub tenon in a mortise in the sill's top; sheet 1: "the sills were timber-size; the joists
// continued to be notched to fit over the sills; the sill and studs were held together by mortise and tenon joints". Reading it: a balloon
// frame on a timber-frame sill — the end sill's tenon in a mortise in the long sill's inner side, pinned vertically; the light studs' feet
// stub-tenoned into mortises in the sill's outer half; the floor joists notched down over its inner half (A4-14). Load: the corner held
// by the pin in the tenon; the studs located on the sill by their tenons; the floor carried on the sill's inner half.
// Defaults (mm, a coupon at 1:5): sills 38 x 36, the tenon 22 wide, 16 high, 18 long, the pin 6 across; studs 9 x 20 with 10 mm tenons 8 deep;
// the corner post two pieces 10 and 9 x 20; a joist 10 x 40 notched to sit 6 mm over the sill; every face 0.20 apart. Explode: the pin, the
// studs, the corner post and the joist lift (stage 0); the end sill draws its tenon out (1); the long sill stays.
(function () {
  const A=Atlas,P={w:38,h:36,tw:22,th:16,tl:18,pin:6,st:9,sd:20,tt:10,md:8,jt:10,jd:40,jup:6,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const R=(x,X,y,Y)=>[[x,y],[X,y],[X,Y],[x,Y]];
  const slab=(outer,holes,z0,z1)=>{const s=A.poly(ccw(outer));for(const h of holes){s.holes.push(A.poly(cw(h)));}return A.extrude(s,z1-z0,z0);};
  const circle=(x,y,r)=>Array.from({length:24},(_,i)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12)]);
  function derive(P){const c=P.clr,t0=8,t1=t0+P.tw,z0=(P.h-P.th)/2,z1=z0+P.th,px=(t0+t1)/2,py=P.w-P.tl/2,studs=[[4,4,2*P.st+1+c,4+(P.st+1)/2],[60,2,P.st,60+P.st/2]];   // [x, y, width along x, the tenon's centre]
    return {c,t0,t1,z0,z1,px,py,studs,ok:P.tl<=P.w-P.sd};}
  function pieces(P,D){const {c,t0,t1,z0,z1,px,py,studs}=D,W=P.w,H=P.h,L=120,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const mort=(x,y,wx,tc)=>R(tc-P.tt/2,tc+P.tt/2,y+P.sd/2-P.tt/2,y+P.sd/2+P.tt/2),pinR=P.pin/2;
    const top=[circle(px,py,pinR+c),...studs.map(([x,y,wx,tc])=>mort(x,y,wx,tc))];
    pc(1,'long sill',[box(0,L,0,W,0,z0),
      slab([[0,0],[L,0],[L,W],[t1+c,W],[t1+c,W-P.tl-c],[t0-c,W-P.tl-c],[t0-c,W],[0,W]],[],z0,z1),
      slab(R(0,L,0,W),[circle(px,py,pinR+c)],z1,H-P.md),slab(R(0,L,0,W),top,H-P.md,H)],2,[0,0,0]);
    pc(2,'end sill',[box(0,W,W+c,110,0,H),slab(R(t0,t1,W-P.tl,W+c+.01),[circle(px,py,pinR+c)],z0+c,z1-c)],1,[0,1.6*W,0]);
    pc(3,'pin',[A.extrude(A.poly(ccw(circle(px,py,pinR))),H-z0+6,z0+2)],0,[0,0,2.6*H]);   // left 8 mm proud, to be seen
    const post=[],studG=[];
    for(const [x,y,wx,tc] of studs){const ten=box(tc-P.tt/2+c,tc+P.tt/2-c,y+P.sd/2-P.tt/2+c,y+P.sd/2+P.tt/2-c,H-P.md+c,H+c+.01);
      if(x<10)post.push(box(x,x+P.st+1,y,y+P.sd,H+c,H+70),ten,box(x+P.st+1+c,x+wx,y,y+P.sd,H+c,H+70));   // two pieces spiked together, the tenon on the first
      else studG.push(box(x,x+wx,y,y+P.sd,H+c,H+70),ten);}
    pc(4,'corner post',post,0,[0,0,2*H]);pc(4,'stud',studG,0,[0,0,2*H]);
    const jx=90,zt=H+P.jup;pc(5,'joist',[box(jx,jx+P.jt,W+c,110,zt-P.jd,zt),box(jx,jx+P.jt,P.sd+c,W+c+.01,H+c,zt)],0,[0,0,1.6*H]);
    return out;}
  function elevation(svg,P,D){const {t0,t1,z0,z1,px,py}=D,W=P.w,o=[],r=(x0,y0,x1,y1,tok,d)=>o.push(`<rect x="${x0}" y="${-y1}" width="${x1-x0}" height="${y1-y0}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    r(0,0,120,W,'--p3');r(0,W,W,110,'--p5');r(t0,W-P.tl,t1,W,null,1);o.push(`<circle cx="${px}" cy="${-py}" r="${P.pin/2}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".3"/>`);
    for(const [x,y,wx] of D.studs)r(x,y,x+wx,y+P.sd,'--p4');r(90,P.sd,100,110,'--p1');
    o.push(`<text x="0" y="12" font-size="4.5">Plan: the end sill's tenon (dashed) in the long sill, the pin through both; studs on the outer half, a joist over the inner</text>`);
    svg.setAttribute('viewBox','-6 -116 140 134');svg.innerHTML=o.join('');}
  const how=['This is how an Illinois farmhouse of about 1855 put a balloon frame on a timber-frame sill. The sills are heavy timbers: at the corner the end sill’s tenon goes into a mortise in the long sill’s inner side, and a round pin is driven down through both. The light studs of the balloon frame do not simply stand on the sill and get nailed; each one’s foot is cut to a stub tenon that drops into a mortise in the sill’s top, and the corner post — two studs spiked together — the same.',
    'The floor joists lie on the sill’s inner half, notched down over it so the floor comes out just above the sill. The Historic American Buildings Survey drew the corner of the house in 1983, when part of it was re-erected in the Smithsonian’s Museum of American History.',
    'Explode lifts the pin, the studs, the corner post and the joist, then draws the end sill’s tenon out; the long sill stays.'];
  Atlas.run({title:'Sill corner tenoned and pinned, studs tenoned into it',eyebrow:'design-library / joinery / balloon-sill-corner',
    blurb:'A balloon frame’s timber sill: the end sill tenoned into the long sill’s side and pinned, the studs stub-tenoned into the sill’s top, the joists notched over it.',
    meta:[['Index','A10-25 · A10-26'],['Reference','✅ HABS DC-473 sheet 3, detail B (the John C. Cowing House)'],['Interfaces','tenon in the long sill, pinned · stud tenons in the sill · joist notched over it']],
    how:[...how,'Long sill --p3 Overture green PETG; end sill --p5 Overture red PETG; pin --p6 Anycubic translucent clear PETG; studs and corner post --p4 Overture white PETG; joist --p1 Anycubic translucent purple PETG.'],
    public:{title:'Sill corner tenoned and pinned, studs tenoned into it',eyebrow:'Moraine Works / joinery / Sill corner tenoned and pinned',
      blurb:'A balloon frame’s timber sill: the end sill tenoned into the long sill’s side and pinned, the studs stub-tenoned into the sill’s top, the joists notched over it.',
      meta:[['Reference','✅ Historic American Buildings Survey DC-473, the John C. Cowing House, sheet 3'],['Interfaces','tenon in the long sill, pinned · stud tenons in the sill · joist notched over it']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-6 -116 140 134',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon',P.tw+' x '+P.th+' x '+P.tl+' mm',D.ok?'ok':'warn'],['Assembly order','sills, tenon home · pin · studs into their mortises · joists']],
    works:{touch:[['end sill','long sill'],['pin','long sill'],['pin','end sill'],['stud','long sill'],['corner post','long sill'],['joist','long sill']]},
    parts:[{n:1,name:'long sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'end sill',tok:'--p5',qty:1,status:'design'},{n:3,name:'pin',tok:'--p6',qty:1,status:'design'},{n:4,name:'studs',tok:'--p4',qty:3,status:'design'},{n:5,name:'joist',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[55,45,40],span:250,theta:-2.25,phi:1.05})});
})();
