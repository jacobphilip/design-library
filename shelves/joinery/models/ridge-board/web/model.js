// A6-48 · Ridge board ☑ HABS TX-342 sheet 6's framing detail (the Inge-Stoneham House, Texas: a board on edge along the main roof's ridge
// and the portico's, the rafters' heads against it) and HABS NY,1-COL,13- sheet 8 (the Watervliet Brothers' Dormitory: a board on the king
// post's head between the rafters). Reading it: a board set on edge along the ridge; each rafter's head cut plumb and butted to the board's
// face, its pair on the other face, nailed through — not A6-42, where the pair is pinned to itself and a ridge piece lies in a notch over it.
// Load: each pair's thrust passes through the board from one head to the other; the board lines the pairs up and gives the roof a straight top.
// Defaults (mm, a coupon): board 4 × 24; rafters 8 × 16 at 34°; two pairs 40 apart; every face 0.20 apart.
// Explode: the rafters come away sideways (stage 0); the board lifts (stage 1).
(function () {
  const A=Atlas,P={bt:4,bh:24,rt:8,rh:16,pitch:34,run:60,sp:40,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);   // poly in (y,z), x0..x1
  function derive(P){const c=P.clr,t=Math.tan(P.pitch*Math.PI/180),y0=P.bt/2+c,d=P.rh/Math.cos(P.pitch*Math.PI/180),zt=P.bh;
    const raft=[[y0,zt],[y0+P.run,zt-P.run*t],[y0+P.run,zt-P.run*t-d],[y0,zt-d]];return {c,t,y0,d,raft,xs:[-P.sp/2,P.sp/2],ok:d<P.bh};}
  function pieces(P,D){const {c,raft,xs}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(1,'ridge board',[box(-P.sp/2-P.rt-6,P.sp/2+P.rt+6,-P.bt/2,P.bt/2,0,P.bh)],1,[0,0,2*P.bh]);
    xs.forEach((x,k)=>{pc(2,`rafter ${k+1} north`,[yz(raft,x-P.rt/2,x+P.rt/2)],0,[0,.7*P.run,0]);
      pc(2,`rafter ${k+1} south`,[yz(raft.map(([y,z])=>[-y,z]),x-P.rt/2,x+P.rt/2)],0,[0,-.7*P.run,0]);});
    return out;}
  function elevation(svg,P,D){const {raft}=D,o=[],poly=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>`${y.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly([[-P.bt/2,0],[P.bt/2,0],[P.bt/2,P.bh],[-P.bt/2,P.bh]],'--p3');poly(raft,'--p4');poly(raft.map(([y,z])=>[-y,z]),'--p4');
    o.push(`<text x="${(-P.run).toFixed(1)}" y="${(30).toFixed(1)}" font-size="3.4">Section: each rafter's plumb head butted to the board, its pair opposite</text>`);
    svg.setAttribute('viewBox',`${(-P.run-6).toFixed(1)} ${(-P.bh-8).toFixed(1)} ${(2*P.run+12).toFixed(1)} ${(P.bh+60).toFixed(1)}`);svg.innerHTML=o.join('');}
  const how=['A ridge board is the simplest way to finish the top of a common-rafter roof: a board stood on edge along the ridge, and every rafter’s head cut plumb and butted to its face, the rafter’s pair against the other face, nailed through. The board lines the pairs up along the ridge and gives the roof a straight top; each pair still pushes against itself, through the board.',
    'It is not the older way, where a pair is mortised, tenoned and pinned to itself at the peak and a light ridge piece is laid in a notch over the joint (its own entry). The Texas house this comes from has ridge boards on its main roof and its portico; a Shaker dwelling in New York has one on its king post’s head.',
    'Explode draws the rafters away from the board, then lifts the board.'];
  Atlas.run({title:'Ridge board',eyebrow:'design-library / joinery / ridge-board',
    blurb:'A board on edge along the ridge, each rafter’s plumb head butted to its face and nailed, the pair opposite.',
    meta:[['Index','A6-48'],['Reference','☑ HABS TX-342 sheet 6 (the Inge-Stoneham House); HABS NY,1-COL,13- sheet 8 (the Watervliet dormitory)'],['Interfaces','plumb head against the board, nailed']],
    how:[...how,'Ridge board --p3 Overture green PETG; rafters --p4 Overture white PETG. Print the board flat, the rafters on a side.'],
    public:{title:'Ridge board',eyebrow:'Moraine Works / joinery / Ridge board',
      blurb:'A board on edge along the ridge, each rafter’s plumb head butted to its face and nailed, the pair opposite.',
      meta:[['Reference','☑ Historic American Buildings Survey TX-342 and NY,1-COL,13-'],['Interfaces','plumb head against the board, nailed']],how},
    params:P,controls:[
      {key:'pitch',label:'Pitch',min:20,max:50,step:1,unit:'°',note:'Rebuilds. A steeper roof makes a deeper plumb cut; it must stay within the board.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-66 -32 132 92',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Plumb cut',D.d.toFixed(1)+' mm against a '+P.bh+' mm board',D.ok?'ok':'warn'],['Assembly order','board · rafters → against it, a pair at a time']],
    works:{touch:[['rafter 1 north','ridge board'],['rafter 1 south','ridge board'],['rafter 2 north','ridge board']]},
    parts:[{n:1,name:'ridge board',tok:'--p3',qty:1,status:'design'},{n:2,name:'rafter',tok:'--p4',qty:4,status:'design'}],
    view:(P,D)=>({center:[0,0,P.bh/2-10],span:2.6*P.run,theta:-1.0,phi:1.2})});
})();
