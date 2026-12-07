// A6-56 · Valley laid on a roof deck (the overlay or "California" valley) — where a second roof is built over one already framed and
// boarded, there is no valley rafter: a flat valley board lies on the lower roof's boards along the line where the roofs meet, spiked
// through them into the rafters below, and the upper roof's jacks sit on it, their feet cut to a level seat and a compound bevel.
// Written 2026-09-27 for the Homestead Walkway and Woodshed, Concept A (assemblies/homestead-walkway/): the outdoor kitchen's roof is
// carried north over the walkway's. Load −z: each jack's seat bears on the board, the board on the boards, the boards on the rafters;
// the spikes locate the board, and the jacks' heads (off the coupon) sit on a ridge standing on struts, so the jacks do not thrust.
// ⚠ The board's size, the seat and the spikes are this library's reading; a spike is drawn at a peg's size so it prints.
// Defaults (a coupon at 1:8, mm = in × 3.175): both roofs 9/12; the lower rafters 3x10 at 16 in; boards 1 in; the valley board 2x10;
// the jacks 3x6, their seats stepped in three slices across their width (the compound bevel); every face 0.20 apart.
// Explode: the two jacks lift (stages 0, 1), the spikes draw out (2), the valley board lifts (3), the boards lift (4); the rafters stay.
(function () {
  const A=Atlas,P={k:3.175,rise:9,rt:3,rd:10,rx:[0,16],ry:28,bd:1,deck:[-12,30],vb:2,vw:10,vc:-4.5,vy:26,jt:3,jd:6,jy:[9,17],jl:20,sp:1,spk:[[1.5,6],[17.5,22]],clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(a,b,r)=>Array.from({length:24},(_,i)=>[a+r*Math.cos(i*Math.PI/12),b+r*Math.sin(i*Math.PI/12)]);
  const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
  const shape=(q,holes)=>{const s=A.poly(ccw(q));for(const h of holes||[])s.holes.push(A.poly(cw(h)));return s;};
  const xy=(q,z0,z1,holes)=>A.extrude(shape(q,holes),z1-z0,z0);                                                         // plan (x,y), z0..z1
  const xz=(q,y0,y1)=>A.extrude(shape(q),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);                                 // (x,z), y0..y1
  // exact placement z -> z + m*x by rotations and scales (the valley-rafter model's), turned to z -> z + m*y for the lower roof's slope
  const slope=(g,m)=>{const a=.5*Math.atan2(2*m,m*m),s=Math.sqrt(1+m*m/2+Math.abs(m)*Math.sqrt(m*m+4)/2),b=Math.atan2(m*Math.cos(a)+Math.sin(a),Math.cos(a));return g.rotateY(a).scale(s,1,1/s).rotateY(-b);};
  const onRoof=(g,m)=>slope(g.rotateZ(-Math.PI/2),m).rotateZ(Math.PI/2);
  // x along the lower roof's eave, y up its slope in plan, z up; the lower roof's rafter backs pass z = 0 at y = 0; the upper roof rises in +x
  function derive(P){const k=P.k,c=P.clr,t=P.rise/12,co=1/Math.hypot(1,t),dr=P.rd/co*k,db=P.bd/co*k,dv=P.vb/co*k,dj=P.jd/co*k,hw=P.vw/2*Math.SQRT2*k;
    const top=y=>t*y+db+dv,ab=P.vc*k-dj/(2*t),au=ab+dj/t,Jb=x=>t*(x-ab)+db+dv;                                       // the board's top; where a jack's back and underside meet it
    return {k,c,t,dr,db,dv,dj,hw,top,ab,au,Jb,seat:(au-ab)/k};}
  function pieces(P,D){const {k,c,t,dr,db,dv,dj,hw,top,ab,au,Jb}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const r=P.sp*k/2,sp=P.spk.map(([x,y])=>[x*k,y*k]),bore=g=>sp.filter(([x,y])=>g(x,y)).map(([x,y])=>circle(x,y,r+c)),Y=P.ry*k;
    // the lower roof: two rafters and a patch of its boards, each bored where a spike goes down through it
    const raft=P.rx.map(x0=>{const a=x0*k,b=(x0+P.rt)*k;return onRoof(xy(rect(a,0,b,Y),-dr,0,bore((x,y)=>x>a&&x<b)),t);});
    pc(1,'lower rafters',raft,5,[0,0,0]);
    pc(2,'lower roof boards',[onRoof(xy(rect(P.deck[0]*k,0,P.deck[1]*k,Y),c,db,bore(()=>true)),t)],4,[0,0,45]);
    // the valley board: flat on the boards, a strip at 45° in plan, its centre line x = y + vc
    const v0=0,v1=P.vy*k,cx=P.vc*k,strip=[[v0+cx-hw,v0],[v0+cx+hw,v0],[v1+cx+hw,v1],[v1+cx-hw,v1]];
    pc(3,'valley board',[onRoof(xy(strip,db+c,db+dv,bore(()=>true)),t)],3,[0,0,90]);
    // the jacks: backs in the upper roof's plane, feet cut to a level seat on the board (three slices across the width: the compound bevel)
    P.jy.forEach((y0,i)=>{const g=[],yh=(y0+P.jt)*k,xt=yh+ab+k,xe=xt+P.jl*k;
      for(let s=0;s<3;s++){const a=y0*k+s*P.jt*k/3,b=a+P.jt*k/3,z=top(b)+c,xu=b+au;
        g.push(xz([[xt,z],[xu,z],[xe,Jb(xe)-dj],[xe,Jb(xe)],[xt,Jb(xt)]],a,b));}
      pc(4,`jack ${i+1}`,g,1-i,[0,0,140]);});
    pc(5,'spikes',sp.map(([x,y])=>xy(circle(x,y,r),t*y-3*k,top(y)+.3*k)),2,[0,0,190]);
    return out;}
  function elevation(svg,P,D){const {k,t,dr,db,dv,dj,hw,top,ab,Jb}=D,o=[],y=(P.jy[0]+P.jt)*k,pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    const z0=t*y;for(const x0 of P.rx)pg(rect(x0*k,z0-dr,(x0+P.rt)*k,z0),'--p3');pg(rect(P.deck[0]*k,z0,P.deck[1]*k,z0+db),'--p4');
    const cx=y+P.vc*k;pg(rect(cx-hw,z0+db,cx+hw,z0+db+dv),'--p5');
    const yh=(P.jy[0]+P.jt)*k,xt=yh+ab+k,xe=xt+P.jl*k,zs=top(yh);pg([[xt,zs],[yh+ab+dj/t,zs],[xe,Jb(xe)-dj],[xe,Jb(xe)],[xt,Jb(xt)]],'--p6');
    o.push(`<text x="${P.deck[0]*k}" y="${-z0+dr+14}" font-size="4.4">At a jack's face: its seat on the valley board, the board on the lower roof's boards, the boards on its rafters</text>`);
    svg.setAttribute('viewBox',`${P.deck[0]*k-6} ${-Jb(xe)-12} ${(P.deck[1]-P.deck[0])*k+50} ${Jb(xe)+dr+40}`);svg.innerHTML=o.join('');}
  const how=['When a gable or an addition is framed over a roof that is already built and boarded, its valleys need no valley rafter. A flat board is laid on the lower roof\'s boards along the line where the two roofs will meet, and spiked down through them into the rafters below. The lower roof stays whole underneath: its boards run on unbroken, and only its roofing stops short of the new roof.',
    'Each jack of the upper roof is cut at its foot to sit on the board: a level seat and a plumb toe, bevelled across its width because the board slopes with the lower roof. The jacks\' heads sit on a ridge that stands on struts down to the lower roof, so the jacks bear down on the board rather than pushing it outward.',
    'Explode lifts the two jacks off the board, draws the spikes, then lifts the board and the patch of boards. The rafters stay.'];
  Atlas.run({title:'Valley laid on a roof deck',eyebrow:'design-library / joinery / deck-valley',
    blurb:'Where a roof is built over one already boarded, a flat valley board lies on the lower roof\'s boards and the upper roof\'s jacks sit on it; no valley rafter, and the lower roof is not cut.',
    meta:[['Index','A6-56'],['Reference','the Homestead Walkway and Woodshed, Concept A: the outdoor kitchen\'s roof carried over the walkway\'s; the board, seat and spikes a reading'],['Interfaces','jack seats on the valley board · the board spiked through the boards into the rafters · the boards on the rafters']],
    how:[...how,'Lower rafters --p3 Overture green PETG; the boards --p4 Overture white PETG; valley board --p5 Overture red PETG; jacks --p6 Anycubic translucent clear PETG; spikes --p7 Overture black PETG. Print the rafters and the boards on their bottoms, the valley board flat, the jacks on their sides.'],
    public:{title:'Valley laid on a roof deck',eyebrow:'Moraine Works / joinery / Valley laid on a roof deck',
      blurb:'Where a roof is built over one already boarded, a flat valley board lies on the lower roof\'s boards and the upper roof\'s jacks sit on it; no valley rafter, and the lower roof is not cut.',
      meta:[['Reference','a concept walkway, where a kitchen pavilion\'s roof is carried over the walkway\'s'],['Interfaces','jack seats on the valley board · the board spiked through the boards into the rafters · the boards on the rafters']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-45 -120 200 200',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Seat on the board',`${D.seat.toFixed(1)} in along each jack, full size`,D.seat<P.vw*Math.SQRT2?'ok':'warn'],['Assembly order','rafters · boards · valley board, spikes · jacks on the board']],
    works:{touch:[['lower roof boards','lower rafters'],['valley board','lower roof boards'],['jack 1','valley board'],['jack 2','valley board'],['spikes','valley board'],['spikes','lower rafters']]},
    parts:[{n:1,name:'lower rafters',tok:'--p3',qty:2,status:'design'},{n:2,name:'lower roof boards',tok:'--p4',qty:1,status:'design'},{n:3,name:'valley board',tok:'--p5',qty:1,status:'design'},{n:4,name:'jacks',tok:'--p6',qty:2,status:'design'},{n:5,name:'spikes',tok:'--p7',qty:2,status:'design'}],
    view:(P,D)=>({center:[9*P.k,14*P.k,12*P.k],span:62*P.k,theta:-2.5,phi:1.25})});
})();
