// A6-64 · Keyed mitre at a beam corner · HABS CA-1981 sheet 10 (Greene & Greene, 1908-02-19), "F.S.D. of BEAM" in the East Gable End and
// Bed Rm No. 3 Beam Details: two exposed beams meet at a corner on a mitre, an "OAK" key let into their faces across the mitre line.
// The sheet draws it at full size beside a cogged lap (not this row); "F.S.D. of cuts on all timbers will be given" (sheet 6).
// Sizes: beams 6 wide x 11½ deep (the house's exposed beams at the second floor's line), the key 1½ x 5 x 2 deep; sc=2.5 mm/in.
// Load: the key in its two half-mortises holds the mitre closed against the beams pulling apart along their lengths; the beams bear on
// whatever carries the corner (a post, a wall). Explode lifts the key, then draws the second beam off along its length; the first stays.
(function () {
  const A=Atlas,P={sc:2.5,bw:6,bd:11.5,len:30,kw:1.5,kl:5,kd:2,lift:30,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const prism=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);
  function derive(P){const k=P.sc,c=P.clr,W=P.bw*k,H=P.bd*k,L=P.len*k,kw=P.kw*k,kl=P.kl*k,kd=P.kd*k,r=Math.SQRT1_2;
    const m=[W/2,W/2],a=[-r,-r],n=[r,-r],at=(s,t)=>[m[0]+a[0]*s+n[0]*t,m[1]+a[1]*s+n[1]*t];      // a along the mitre, n into beam A (x side)
    return {k,c,W,H,L,kw,kl,kd,m,a,n,at,lift:P.lift*k};}
  function pieces(P,D){const {c,W,H,L,kw,kl,kd,at,lift}=D,h=c/2,kz=H-kd;
    // beam A runs along +x from the corner, beam B along +y; the mitre from the outer corner (0,0) to the inner (W,W), each side set back c/2
    const e=h*Math.SQRT2,A0=[[e,0],[L,0],[L,W],[W+e,W]],Bf=[[0,e],[W,W+e],[W,L],[0,L]];            // the mitre set back c/2 each side
    const s0=kw/2+c,t0=kl/2+c;                                         // each beam's half of the key's mortise
    const Atop=[[e,0],[L,0],[L,W],[W+e,W],at(-s0,h),at(-s0,t0),at(s0,t0),at(s0,h)];
    const Btop=[[0,e],at(s0,-h),at(s0,-t0),at(-s0,-t0),at(-s0,-h),[W,W+e],[W,L],[0,L]];
    const key=[at(kw/2,kl/2),at(-kw/2,kl/2),at(-kw/2,-kl/2),at(kw/2,-kl/2)];
    return [{part:1,tag:'beam A / mitred, half the key\'s mortise in its top',geos:[prism(A0,0,kz),prism(Atop,kz,H)],at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'beam B / mitred, the other half of the mortise',geos:[prism(Bf,0,kz),prism(Btop,kz,H)],at:[0,0,0],stage:1,explode:[0,2*lift,0]},
      {part:3,tag:'oak key / let across the mitre into both beams',geos:[prism(key,kz+c,H)],at:[0,0,0],stage:0,explode:[0,0,lift]}];}
  function elevation(svg,P,D){const {W,L,kw,kl,at}=D,o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,y])=>x.toFixed(1)+','+(-y).toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    poly([[0,0],[L,0],[L,W],[W,W]],'--p3');poly([[0,0],[W,W],[W,L],[0,L]],'--p4');poly([at(kw/2,kl/2),at(-kw/2,kl/2),at(-kw/2,-kl/2),at(kw/2,-kl/2)],'--p5');
    o.push(`<text x="0" y="8" font-size="4">Plan: the mitre and the oak key across it</text>`);
    svg.setAttribute('viewBox',`-4 ${-L-4} ${L+8} ${L+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Keyed mitre at a beam corner',eyebrow:'design-library / joinery / keyed-beam-mitre',
    blurb:'Two exposed beams meet at a corner on a mitre, held closed by an oak key let across the joint, as Greene & Greene drew it at full size in 1908.',
    meta:[['Index','A6-64'],['Reference','HABS CA-1981 sheet 10, F.S.D. of beam (Greene & Greene, 1908)'],['Scale','2.5 mm/in']],
    how:['The Gamble House\'s exposed beams turn corners at the gables and balconies. Greene & Greene mitred them, so no end grain shows, and let an oak key across the mitre to hold it closed: the key\'s two halves sit in mortises in each beam and resist them pulling apart along their lengths.',
      'Cut the mitre, chop a shallow mortise across it in the top (or face), and drive the key; the sheet draws it full size, its exact size is this library\'s reading at that scale.',
      'The mitre is only display here: what carries the corner (a post under it, a wall) is the frame\'s job. The sheet also draws a cogged lap beside it; that is not this row.',
      'Explode lifts the key and draws beam B off along its length; beam A stays.',
      'Beam A --p3 Overture red PETG, beam B --p4 Overture white, key --p5 Overture green. Print the beams on their sides and the key flat.'],
    public:{title:'Keyed mitre at a beam corner',eyebrow:'Moraine Works / joinery / Keyed mitre at a beam corner',
      blurb:'Two beams mitred at a corner and locked by an oak key across the joint, from Greene & Greene\'s full-size detail for the Gamble House.',
      meta:[['Reference','Greene & Greene, working drawings for the Gamble House, 1908 (HABS CA-1981, sheet 10)'],['Members','6 x 11½ beams, an oak key']],
      how:['Where the Gamble House\'s exposed beams turn a corner, they meet on a mitre so that no end grain shows.',
        'An oak key let into both beams across the mitre holds it closed; each half sits in a shallow mortise in one beam.',
        'Raising: beam A, beam B against it, then the key driven across the joint. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch. The key\'s size is read from the architects\' full-size drawing as reduced.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at the mitre and round the key.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 90 90',
    readouts:(P,D)=>[['Key across the mitre',(P.kl).toFixed(1)+' in, '+(P.kd).toFixed(1)+' in deep','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'beam A',tok:'--p3',qty:1,status:'design'},{n:2,name:'beam B',tok:'--p4',qty:1,status:'design'},{n:3,name:'oak key',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.L/3,D.L/3,D.H/2],span:1.4*D.L,theta:-2.3,phi:.8})});
})();
