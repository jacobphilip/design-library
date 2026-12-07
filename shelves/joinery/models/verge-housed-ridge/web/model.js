// A6-65 · Verge boards housed into the ridge beam's end · HABS CA-1981 sheets 6, 7, 10 (Greene & Greene, 1908-02-19): "Verge boards housed
// into ridge" — the 4x12 verges of each slope meet the projecting 4x10 ridge beam at the rake, each verge's head let into a housing in the
// beam's side, their outer faces flush with the beam's end. Sizes: ridge 4x10, verges 4x12 at 3¼ in 12, the housing 1 in deep; sc=2.5 mm/in.
// Load −z: each verge's head bears in its housing (the housing's floor under it is the beam's core between the two); the outlookers carry
// the verge farther down (A6-63). Explode draws each verge out of its housing sideways; the ridge stays.
(function () {
  const A=Atlas,P={sc:2.5,rw:4,rd:10,vw:4,vd:12,hd:1,pitch:3.25,len:24,run:30,lift:20,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);   // q in (y,z), x0..x1
  function derive(P){const k=P.sc,c=P.clr,t=P.pitch/12,co=1/Math.sqrt(1+t*t),rw=P.rw*k,rd=P.rd*k,vw=P.vw*k,vD=P.vd*k/co,hd=P.hd*k,L=P.len*k,run=P.run*k,Z0=rd;
    return {k,c,t,co,rw,rd,vw,vD,hd,L,run,Z0,top:y=>Z0-(Math.abs(y)-rw/2)*t,lift:P.lift*k};}
  function pieces(P,D){const {c,rw,rd,vw,vD,hd,L,run,Z0,top,lift}=D,x1=L,x0=L-vw,yh=rw/2-hd;
    const ridge=[box(0,x0-c,-rw/2,rw/2,0,Z0),box(x0-c,x1,-yh+c,yh-c,0,Z0)];
    const verge=s=>{const y0=s*yh,y1=s*(yh+run),q=[[y0,top(y0)],[y1,top(y1)],[y1,top(y1)-vD],[y0,top(y0)-vD]];return yz(q,x0,x1);};
    return [{part:1,tag:'ridge beam / 4x10 run out to the rake, housed on both sides at its end',geos:ridge,at:[0,0,0],stage:1,explode:[0,0,0]},
      {part:2,tag:'verge, one slope / 4x12, its head housed into the ridge beam\'s side',geos:[verge(-1)],at:[0,0,0],stage:0,explode:[0,-lift,0]},
      {part:3,tag:'verge, the other slope / the same, from the other side',geos:[verge(1)],at:[0,0,0],stage:0,explode:[0,lift,0]}];}
  function elevation(svg,P,D){const {rw,rd,vD,hd,run,Z0,top}=D,o=[],yh=rw/2-hd,poly=(q,t)=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    poly([[-rw/2,0],[rw/2,0],[rw/2,Z0],[-rw/2,Z0]],'--p3');for(const s of [-1,1]){const y0=s*yh,y1=s*(yh+run);poly([[y0,top(y0)],[y1,top(y1)],[y1,top(y1)-vD],[y0,top(y0)-vD]],s<0?'--p4':'--p5');}
    o.push(`<text x="${-run}" y="10" font-size="4">The rake seen end on: the verges' heads in the ridge beam's housings</text>`);
    svg.setAttribute('viewBox',`${-run-6} ${-Z0-10} ${2*run+12} ${Z0+vD+24}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Verge boards housed into the ridge beam',eyebrow:'design-library / joinery / verge-housed-ridge',
    blurb:'At a deep Craftsman rake the two verge boards meet the projecting ridge beam, each let into a housing in its side.',
    meta:[['Index','A6-65'],['Reference','HABS CA-1981 sheets 6, 7, 10 (Greene & Greene, 1908)'],['Scale','2.5 mm/in']],
    how:['On the Gamble House the ridge beam runs out past every gable to the rake, and the 4x12 verge boards of the two slopes meet it there. The sheets say it in three places: "Verge boards housed into ridge." Each verge\'s head drops into a shallow housing cut in the beam\'s side, so the joint shows no gap and the beam holds the heads in line.',
      'Cut the housings as deep as the drawing allows (1 in here, this library\'s reading), square to the verge\'s slope, and set the verges in from the sides before the outlookers below take their weight.',
      'The beam\'s core between the housings stays whole; the verges, deeper than the beam, run on below it.',
      'Explode draws each verge out of its housing sideways; the ridge stays.',
      'Ridge --p3 Overture red PETG, verges --p4 Overture white and --p5 Overture green. Print the ridge on its side so the housings are open upward.'],
    public:{title:'Verge boards housed into the ridge beam',eyebrow:'Moraine Works / joinery / Verge boards housed into the ridge beam',
      blurb:'The two verge boards of a deep rake let into the sides of the projecting ridge beam, as the Gamble House\'s drawings direct.',
      meta:[['Reference','Greene & Greene, working drawings for the Gamble House, 1908 (HABS CA-1981, sheets 6, 7, 10)'],['Members','4x10 ridge beam, 4x12 verges']],
      how:['The Gamble House\'s ridge beams run out past the gables, and the verge boards of the two slopes meet them at the rake. The drawings note it three times: "Verge boards housed into ridge."',
        'Each verge\'s head sits in a shallow housing cut into the side of the beam; the beam\'s core between them stays whole.',
        'Raising: the ridge beam, then a verge into each housing. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch; the housing\'s depth is estimated.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'hd',label:'Housing depth',min:.5,max:1.5,step:.25,unit:' in',note:'Rebuilds the housings and the verges\' heads.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap in each housing.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 140 60',
    readouts:(P,D)=>[['Core between housings',((P.rw-2*P.hd)).toFixed(2)+' in',P.rw-2*P.hd<1.5?'warn':'ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'ridge beam',tok:'--p3',qty:1,status:'design'},{n:2,name:'verge, one slope',tok:'--p4',qty:1,status:'design'},{n:3,name:'verge, the other slope',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.L*.8,0,D.Z0/2],span:1.2*(2*D.run),theta:.5,phi:1.2})});
})();
