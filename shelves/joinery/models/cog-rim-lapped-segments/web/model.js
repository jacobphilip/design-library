// A6-78 · Cog-wheel rim of two courses of segments, lapped across each other's joints and pegged, on its arms · HAER PA-64 (Betz's Mill,
// c. 1770; LoC pa1337) sheet 6 details A and C: "wheel arm", "wooden pegs", "square lap joint", "butt joint" on the master cog-wheel
// (7'-10", 60 cogs, oak). Reading: each course's segments butt end to end; the second course lies on the first with its joints half a
// segment along, so every butt is lapped square by the other course; treenails in two rows (one between each pair of cogs, inside and
// outside the cog ring) run through both courses. The arm lies on the rim's back face and the treenails over it run through it too.
// Sizes: R 47 in (the stated 7'-10"), rim 12 in deep radially (ESTIMATED, detail C), 6 in thick (sheet 2) as two 3-in courses (ESTIMATED
// split), 36° segments (ESTIMATED: ten to the round), 1-in treenails (detail A), arm 6 x 5 in (ESTIMATED). Cogs (A6-79) left out.
// Load: the cogs' drive is tangential; the courses carry it across each butt by shear on the treenails and friction on the lap. Explode
// (+z): the treenails out, then the face course, then the back course off the arm; the arm stays.
(function () {
  const A=Atlas,P={sc:2,Ro:47,Ri:35,t:3,seg:36,j0:3,peg:1,ri:37.5,ro:44.5,aw:6,ad:5,a0:9,clr:.2};
  const W0=-24,W1=30,PEGS=[-18,-12,-6,0,6,12,18,24],rad=d=>d*Math.PI/180;
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  // an annular segment between angles a0..a1 (deg); an end that is a joint is drawn back clr/2 square to its radial line
  function segQ(D,a0,a1,j0,j1){const {Ro,Ri,c}=D,q=[],n=24,off=(R,a,s,j)=>a+(j?s*Math.asin(c/2/R)*180/Math.PI:0);
    for(let i=0;i<=n;i++){const a=off(Ro,a0,1,j0)+(off(Ro,a1,-1,j1)-off(Ro,a0,1,j0))*i/n;q.push([Ro*Math.cos(rad(a)),Ro*Math.sin(rad(a))]);}
    for(let i=n;i>=0;i--){const a=off(Ri,a0,1,j0)+(off(Ri,a1,-1,j1)-off(Ri,a0,1,j0))*i/n;q.push([Ri*Math.cos(rad(a)),Ri*Math.sin(rad(a))]);}
    return q;}
  const pegXY=(D,r,a)=>[r*Math.cos(rad(a)),r*Math.sin(rad(a))];
  function derive(P){const k=P.sc,c=P.clr,s=x=>x*k,Ro=s(P.Ro),Ri=s(P.Ri),t=s(P.t),pr=s(P.peg)/2,hr=pr+Math.max(c,.05);
    const J=[P.j0,P.j0-P.seg/2,P.j0+P.seg/2];                                               // the back course's joint, the face course's two
    const minGap=Math.min(...J.flatMap(j=>PEGS.map(a=>Math.abs(a-j)*Math.PI/180*P.ri-P.peg/2)));
    const aw=s(P.aw),ad=s(P.ad),onArm=a=>Math.abs(a-P.a0)*Math.PI/180*P.ri<P.aw/2-P.peg;
    return {k,c,Ro,Ri,t,pr,hr,J,minGap,aw,ad,onArm,L1:s(24),deep:(P.Ro-P.Ri)};}
  function pieces(P,D){const {c,Ro,Ri,t,pr,hr,J,aw,ad,onArm}=D,out=[],holes=(q,a0,a1)=>{const s=A.poly(ccw(q));
      for(const a of PEGS)if(a>a0+1&&a<a1-1)for(const r of [P.ri,P.ro]){const [x,y]=pegXY(D,r*D.k,a);s.holes.push(A.circ(hr,x,y));}return s;};
    const seg=(tag,a0,a1,j0,j1,z,stage,part)=>out.push({part,tag,geos:[A.extrude(holes(segQ(D,a0,a1,j0,j1),a0,a1),t,z)],at:[0,0,0],stage,explode:[0,0,(stage===1?4:2)*t]});
    seg('back course, segment west',W0,J[0],false,true,0,2,1);seg('back course, segment east',J[0],W1,true,false,0,2,1);
    seg('face course, short end west',W0,J[1],false,true,t+c,1,2);seg('face course, segment lapped over the butt',J[1],J[2],true,true,t+c,1,2);
    seg('face course, short end east',J[2],W1,true,false,t+c,1,2);
    // the arm on the back face, square to the rim, its end 1 in short of the rim's outer edge
    const ca=Math.cos(rad(P.a0)),sa=Math.sin(rad(P.a0)),L0=D.L1,L1=Ro-D.k,pt=(u,v)=>[u*ca-v*sa,u*sa+v*ca];
    const as=A.poly(ccw([pt(L0,-aw/2),pt(L1,-aw/2),pt(L1,aw/2),pt(L0,aw/2)]));
    for(const a of PEGS)if(onArm(a))for(const r of [P.ri,P.ro]){const [x,y]=pegXY(D,r*D.k,a);as.holes.push(A.circ(hr,x,y));}
    out.push({part:3,tag:'arm / oak, lying on the rim\'s back face',geos:[A.extrude(as,ad,-ad-c)],at:[0,0,0],stage:3,explode:[0,0,0]});
    const pegs=[];for(const a of PEGS)for(const r of [P.ri,P.ro]){const [x,y]=pegXY(D,r*D.k,a),z0=onArm(a)?-ad-c:0;pegs.push(A.cyl(pr,pr,2*t+c-z0,x,y,z0,24));}
    out.push({part:4,tag:'treenails / oak, 1 in, two rows through both courses',geos:pegs,at:[0,0,0],stage:0,explode:[0,0,8*t]});
    return out;}
  function elevation(svg,P,D){const {Ro,Ri,J}=D,o=[],pl=(q,f,ds)=>o.push(`<polygon points="${q.map(([x,y])=>x.toFixed(1)+','+(-y).toFixed(1)).join(' ')}" fill="${f}" stroke="var(--ink)" stroke-width=".3"${ds?' stroke-dasharray="1.5 1"':''}/>`);
    pl(segQ(D,W0,J[1],false,true),'var(--p4)');pl(segQ(D,J[1],J[2],true,true),'var(--p4)');pl(segQ(D,J[2],W1,true,false),'var(--p4)');
    for(const j of [J[0]]){const a=rad(j);o.push(`<line x1="${(Ri*Math.cos(a)).toFixed(1)}" y1="${(-Ri*Math.sin(a)).toFixed(1)}" x2="${(Ro*Math.cos(a)).toFixed(1)}" y2="${(-Ro*Math.sin(a)).toFixed(1)}" stroke="var(--p3)" stroke-width=".8" stroke-dasharray="1.5 1"/>`);}
    for(const a of PEGS)for(const r of [P.ri,P.ro]){const [x,y]=pegXY(D,r*D.k,a);o.push(`<circle cx="${x.toFixed(1)}" cy="${(-y).toFixed(1)}" r="${D.pr.toFixed(1)}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".2"/>`);}
    o.push(`<text x="${(Ri*.95).toFixed(1)}" y="${(Ro*.62).toFixed(1)}" font-size="2.4">Plan: face course over the back butt (dashed)</text>`);
    svg.setAttribute('viewBox',`${(Ri*.8).toFixed(1)} ${(-Ro*.55).toFixed(1)} ${(Ro*.45).toFixed(1)} ${(Ro*1.25).toFixed(1)}`);svg.innerHTML=o.join('');}
  const pub=['A big wooden cog-wheel cannot be cut from one board, so its rim is built of curved segments. Betz\'s Mill\'s master wheel (7 ft 10 in across, sixty cogs, all oak) shows two courses of them: each course\'s segments butt end to end, and the second course is laid over the first with its joints half a segment along, so every butt joint is covered by a whole segment of the other course.',
    'Wooden treenails, one between each pair of cogs on either side of the cog ring, run through both courses and pin them into one rim. Where an arm lies against the rim\'s back face the treenails run on through the arm.',
    'The drawings (HAER PA-64, sheet 6) name the parts: wheel arm, wooden pegs, square lap joint, butt joint. The rim\'s radial depth, the split into two equal courses and the segment length are estimated from them.',
    'Raising: the arms, the back course on the arms, the face course over its joints, then the treenails. Explode runs it backwards.'];
  Atlas.run({title:'Cog-wheel rim of lapped segments, pegged',eyebrow:'design-library / joinery / cog-rim-lapped-segments',
    blurb:'Two courses of oak segments, each lapping the other\'s butt joints, pinned with treenails in two rows: the rim of a wooden cog-wheel.',
    meta:[['Index','A6-78'],['Reference','HAER PA-64 (Betz\'s Mill, c. 1770) sheet 6, details A and C'],['Scale',P.sc+' mm/in'],['Window','54° of a 7\'-10" rim']],
    how:['<b>What it is for.</b> The rim of a wooden face cog-wheel: big enough to carry sixty cogs on a 7\'-10" circle and stiff enough to hold them true, made from boards. Betz\'s Mill\'s master wheel; its cogs are A6-79, its eye on the shaft A6-80.',
      '<b>How it goes together.</b> Set the arms, lay the back course of segments on them butt to butt, lay the face course over it with its joints half a segment along (the square lap), bore through both and drive the treenails, two rows, one between each pair of cogs.',
      '<b>What to watch.</b> Keep every joint clear of a cog\'s mortise and of a treenail; scribe the segments to one circle before boring; drive the treenails dry and tight so the courses cannot slide on each other under the cogs\' tangential load.',
      '<b>Load.</b> Tangential: the cogs drive the face course round; at each butt the force crosses into the other course through the treenails in shear and the lap in friction; the arms take it to the shaft. Gravity is −z here (the rim lies flat for printing; in the mill it stands).',
      '<b>Colour.</b> Back course <code>--p3</code> Overture red PETG, face course <code>--p4</code> Overture white, arm <code>--p5</code> Overture green, treenails <code>--p6</code> Overture black. Print every piece flat on its broad face; the treenails standing.'],
    public:{title:'Cog-wheel rim of lapped segments',eyebrow:'Moraine Works / joinery / Cog-wheel rim of lapped segments',
      blurb:'The rim of a wooden cog-wheel: two courses of segments, each lapping the other\'s joints, pinned with treenails.',
      meta:[['Reference','Betz\'s Mill, Lehigh County, Pennsylvania, c. 1770 (HAER PA-64, sheet 6)'],['Material','oak, as the sheets note']],how:pub},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3,step:.25,unit:' mm/in',note:'Rebuilds every piece at this many mm to the inch.',affects:'all'},
      {key:'j0',label:'Back joint',min:2,max:4,step:.5,unit:'°',note:'Where the back course\'s butt falls; the face course\'s joints stay half a segment either side.',affects:'all'},
      {key:'seg',label:'Segment',min:24,max:48,step:12,unit:'°',note:'Arc of one segment (in whole cog pitches, so no joint lands on a treenail); sets how far the lap breaks joint.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.5,step:.05,unit:' mm',note:'Per face: at each butt, between the courses, round each treenail.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 100 120',
    readouts:(P,D)=>[['Nearest joint to a treenail',D.minGap.toFixed(2)+' in',D.minGap<.5?'warn':'ok'],['Rim',`${D.deep} in deep, ${2*P.t} in thick`,'ok'],['Lap breaks joint by',(P.seg/2).toFixed(1)+'°','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'back course',tok:'--p3',qty:2,status:'design'},{n:2,name:'face course',tok:'--p4',qty:3,status:'design'},{n:3,name:'arm',tok:'--p5',qty:1,status:'design'},{n:4,name:'treenails',tok:'--p6',qty:16,status:'design'}],
    works:{touch:[['face course, segment lapped','back course, segment west'],['face course, segment lapped','back course, segment east'],['back course, segment west','back course, segment east'],['back course, segment east','arm'],['treenails','face course, segment lapped']]},
    view:(P,D)=>({center:[(D.Ro+D.Ri)/2*Math.cos(rad(3)),(D.Ro+D.Ri)/2*Math.sin(rad(3)),0],span:1.1*D.Ro,theta:-.4,phi:.95})});
})();
