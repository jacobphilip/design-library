// A6-54 · Flush tying joint under glass — the tie beam's end dovetailed down into the inner half of the wall plate, its top flush with
// the plate's top, and carried on the teazle tenon of the post's jowl. The English tying joint (A6-01) lays the tie OVER the plate; where a
// glass roof springs from the plate's top at the wall line, nothing may rise above that line, so the tie comes down flush beside it.
// Written 2026-09-27 for the Homestead Greenhouse, Concept A (assemblies/homestead-greenhouse/), whose roof glass rises at 30° from the
// south plate's top at +10'-0" and whose truss ties run at that line. ⚠ The dovetail's size, the tenons and the pegs are this library's reading.
// Defaults (mm, a coupon at 1:8): the post 25.4 square, its jowl 12.7 more inward; the plate 25.4 x 25.4 (8x8 in); the tie 25.4 x 31.75 (8x10),
// its top flush with the plate's; the dovetail 9.5 wide at the neck, 15.9 at the tail, 9.5 into the plate, 12.7 deep (half the plate); the
// post's tenon into the plate 12.7 x 8, 10.4 long; the teazle tenon into the tie 12.7 x 6.35, 12.7 long; the pegs 3.2 (1 in); a glazing
// bar (3x6) seated on the plate's outer half at 30°, clear of the tie; every face 0.20 apart.
// Explode: the glazing bar lifts (stage 0), the teazle's peg draws out (1), the tie lifts out of its housing and off the teazle (2), the
// plate's peg draws out (3), the plate lifts off the post's tenon (4); the post stays.
(function () {
  const A=Atlas,P={post:25.4,jowl:12.7,pd:25.4,td:31.75,len:60,tl:100,nk:4.75,tw:7.95,dv:9.5,dd:12.7,ptx:6.35,pty:4,pth:10.4,ttx:6.35,tt0:15.9,tt1:22.25,tth:12.7,peg:3.2,bar:9.5,bd:19,deg:30,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(a,b,r)=>Array.from({length:24},(_,i)=>[a+r*Math.cos(i*Math.PI/12),b+r*Math.sin(i*Math.PI/12)]);
  const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
  const shape=(q,holes)=>{const s=A.poly(ccw(q));for(const h of holes||[])s.holes.push(A.poly(cw(h)));return s;};
  const up=(q,z0,z1,holes)=>A.extrude(shape(q,holes),z1-z0,z0);                                                                  // plan (x,y), z0..z1
  const xz=(q,y0,y1,holes)=>A.extrude(shape(q,holes),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);                               // (x,z), y0..y1
  const yz=(q,x0,x1,holes)=>A.extrude(shape(q,holes),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);             // (y,z), x0..x1
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x along the wall, y inward across it (the tie's direction), z up from the plate's top
  function derive(P){const c=P.clr,h=P.post/2,zp=-P.pd,zt=-P.td,zpt=zp+P.pth,zpeg1=(zp+zpt)/2,zpeg2=zt+P.tth/2,ypeg2=(P.tt0+P.tt1)/2,t=Math.tan(P.deg*Math.PI/180);
    return {c,h,zp,zt,zpt,zpeg1,zpeg2,ypeg2,t,ok:zpt<-P.dd-1&&P.tt1<h+P.jowl&&P.tw<P.post/2&&P.dv<P.pd};}
  function pieces(P,D){const {c,h,zp,zt,zpt,zpeg1,zpeg2,ypeg2,t}=D,{post,jowl,dd,dv,nk,tw,ptx,pty,ttx,tt0,tt1,tth,peg,len,tl}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const p1=circle(0,zpeg1,peg/2+c),p2=circle(ypeg2,zpeg2,peg/2+c),yin=h;
    // the post: shaft to the plate's underside, the jowl inward to the tie's underside; its tenon up into the plate, the teazle up into the tie
    const prof=[[-h,-150],[h,-150],[h,zt-44.45],[h+jowl,zt-25.4],[h+jowl,zt-c],[h,zt-c],[h,zp-c],[-h,zp-c]];
    pc(1,'post',[yz(prof,-h,h),xz(rect(-ptx,zp-c,ptx,zpt),-pty,pty,[p1]),yz(rect(tt0,zt-c,tt1,zt+tth),-ttx,ttx,[p2])],5,[0,0,0]);
    // the plate: its mortise under, the peg's hole across, the dovetail housing let into its inner half from the top
    const g=[],mx=ptx+c,my=pty+c;
    for(const [y0,y1] of [[-h,-my],[my,h]])g.push(xz(rect(-len,zp,len,zpt+c),y0,y1,[p1]));
    g.push(box(-len,-mx,-my,my,zp,zpt+c),box(mx,len,-my,my,zp,zpt+c),box(-len,len,-h,h,zpt+c,-dd));
    const yt=yin-dv;g.push(up([[-len,-h],[len,-h],[len,h],[nk+c,h],[tw+c,yt-c],[-tw-c,yt-c],[-nk-c,h],[-len,h]],-dd,0));
    pc(2,'plate',g,4,[0,0,60]);
    // the tie: flush on top with the plate; its dovetail end; the teazle's mortise from below and the peg's hole across
    const tg=[],y0=yin+c,tx=ttx+c;
    for(const [x0,x1] of [[-h,-tx],[tx,h]])tg.push(yz(rect(y0,zt,tl,0),x0,x1,[p2]));
    tg.push(yz([[y0,zt],[tt0-c,zt],[tt0-c,zt+tth+c],[tt1+c,zt+tth+c],[tt1+c,zt],[tl,zt],[tl,0],[y0,0]],-tx,tx));
    tg.push(up([[-nk,y0],[-tw,yt],[tw,yt],[nk,y0]],-dd+c,0));
    pc(3,'tie',tg,2,[0,0,90]);
    pc(4,'teazle peg',[yz(circle(ypeg2,zpeg2,peg/2),-h-3,h+3)],1,[70,0,0]);pc(4,'plate peg',[xz(circle(0,zpeg1,peg/2),-h-3,h-c)],3,[0,-70,0]);
    // a glazing bar seated on the plate's outer half: the glass line the tie must stay under
    const bd=P.bd/Math.cos(P.deg*Math.PI/180),bq=[[-h,c],[c/t,c],[70,70*t],[70,70*t+bd],[-h,-h*t+bd]];
    pc(5,'glazing bar',[yz(bq,-P.bar/2,P.bar/2)],0,[0,0,120]);
    return out;}
  function elevation(svg,P,D){const {h,zp,zt,zpt,zpeg1,zpeg2,ypeg2,t}=D,{jowl,dd,dv,pty,tt0,tt1,tth,peg,tl}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg([[-h,-110],[h,-110],[h,zt-44.45],[h+jowl,zt-25.4],[h+jowl,zt],[h,zt],[h,zp],[-h,zp]],'--p3');
    pg(rect(-h,zp,h,0),'--p4');pg(rect(h,zt,tl,0),'--p5');pg(rect(h-dv,-dd,h,0),null,1);pg(rect(-pty,zp,pty,zpt),null,1);pg(rect(tt0,zt,tt1,zt+tth),null,1);
    for(const [y,z] of [[0,zpeg1],[ypeg2,zpeg2]])o.push(`<circle cx="${y}" cy="${-z}" r="${peg/2}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".3"/>`);
    const bd=P.bd/Math.cos(P.deg*Math.PI/180);pg([[-h,0],[0,0],[70,70*t],[70,70*t+bd],[-h,-h*t+bd]],'--p7');
    o.push(`<text x="-40" y="126" font-size="4.6">Across the wall: the tie flush with the plate, its dovetail and the tenons dashed; the glass bar above</text>`);
    svg.setAttribute('viewBox','-44 -70 160 204');svg.innerHTML=o.join('');}
  const how=['In the English tying joint the tie beam lies over the wall plate, lap-dovetailed down onto it, so its top stands above the plate\'s. Under a glass roof that springs from the plate\'s top at the wall line, nothing may rise above that line: the tie would stand in the glass.',
    'So the tie comes down flush. Its end is cut to a dovetail as deep as half the plate and dropped into a housing in the plate\'s inner half, and its underside rests on the teazle tenon of the post\'s jowl, which is pegged through it. The plate sits on the post\'s own tenon, pegged across. Pulled by the roof\'s thrust, the dovetail cannot draw out of the plate, and the plate cannot leave the post.',
    'The glazing bar is seated on the plate\'s outer half and rises at 30 degrees, clearing the tie\'s top as it passes over. Explode lifts the bar, draws the teazle\'s peg, lifts the tie out of its housing, draws the plate\'s peg and lifts the plate off the post. The post stays.'];
  Atlas.run({title:'Flush tying joint under glass',eyebrow:'design-library / joinery / flush-tying-joint',
    blurb:'The tie beam\'s end dovetailed down into the wall plate\'s inner half, flush with its top, on the teazle of the post\'s jowl: the English tying joint brought down under a glass roof.',
    meta:[['Index','A6-54'],['Reference','the Homestead Greenhouse, Concept A: roof glass at 30° from the south plate\'s top, the truss ties at that line; the dovetail, tenons and pegs a reading'],['Interfaces','the tie\'s dovetail into the plate · the teazle into the tie, pegged · the post\'s tenon into the plate, pegged']],
    how:[...how,'Post --p3 Overture green PETG; plate --p4 Overture white PETG; tie --p5 Overture red PETG; pegs --p6 Anycubic translucent clear PETG; glazing bar --p7 Overture black PETG. Print the plate on its outer face so the housing is open upward, and the tie on its side.'],
    public:{title:'Flush tying joint under glass',eyebrow:'Moraine Works / joinery / Flush tying joint under glass',
      blurb:'The tie beam\'s end dovetailed down into the wall plate\'s inner half, flush with its top, on the teazle of the post\'s jowl: the English tying joint brought down under a glass roof.',
      meta:[['Reference','a concept greenhouse whose roof glass springs from the wall plate'],['Interfaces','the tie\'s dovetail into the plate · the teazle into the tie, pegged · the post\'s tenon into the plate, pegged']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-44 -70 160 204',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Flush',`the tie's top level with the plate's; the glass bar ${(D.h*D.t).toFixed(1)} mm over it at the plate's inner face`,D.ok?'ok':'warn'],['Assembly order','post · plate onto the tenon, peg · tie down into the housing and onto the teazle, peg · the glazing bar']],
    works:{touch:[['plate','post'],['tie','plate'],['tie','post'],['plate peg','plate'],['plate peg','post'],['teazle peg','tie'],['teazle peg','post'],['glazing bar','plate']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'plate',tok:'--p4',qty:1,status:'design'},{n:3,name:'tie',tok:'--p5',qty:1,status:'design'},{n:4,name:'pegs',tok:'--p6',qty:2,status:'design'},{n:5,name:'glazing bar',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,15,-25],span:130,theta:2.05,phi:1.1})});
})();
