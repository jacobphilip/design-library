// A6-94 · Spur cog mortised through the rim's edge, pinned inside · HABS DC-22 (Peirce Mill, Rock Creek Park; LoC dc0344) sheets 3 and 18.
// The great spur wheel's 85 cogs stand out of the rim's OUTER EDGE, radially (sheet 3's reflected ceiling plan draws them round the rim;
// sheet 18's isometric draws the heads standing out of the rim's edge, as deep as the rim is wide). A6-79 is the other way: a face
// wheel's cog through the rim's face, axially. Not drawn: the cog's shank, the mortise and the tail's fixing — the shank through a
// radial mortise and a pin through the tail inside the rim are ESTIMATED (the usual way, as A6-79's); every size is the assembly's
// (assemblies/peirce-mill: rim 29.5 to 34.86 in, face 8 in, the head 1.8 in proud, 1.1 thick at its root and 0.6 at its tip) or ESTIMATED
// (shank 0.75 x 6 in, tail 1.5, pin 0.4). sc mm per inch. Load: the nut's tooth pushes the head tangentially (±x); the shank bears on
// the mortise's sides, the head's shoulders on the rim's edge (−z, toward the wheel's centre); the pin on the rim's inner face holds the
// cog against flying out (+z). Explode: the pin out along x (dropping a little, clear of the curved inner face), then the cog out of its mortise along +z; the rim segment stays.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:5,r0:29.5,r1:34.86,face:8,span:3,hp:1.8,hw0:1.1,hw1:.6,sw:.75,sl:6,tail:1.5,pin:.4,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const xz=(q,y0,y1)=>A.extrude(A.poly(ccw(q)),y1-y0,0).rotateX(PI/2).translate(0,y1,0);                 // q in (x,z), y0..y1
  function derive(P){const k=P.sc,c=P.clr,R1=P.r1*k,R0=P.r0*k,T=R1-R0,hp=P.hp*k,h0=P.hw0*k/2,h1=P.hw1*k/2,sw=P.sw*k/2,sl=P.sl*k/2,W=P.face*k/2,
      tail=P.tail*k,pr=P.pin*k/2,pz=-T-c-pr,pitch=2*PI*P.r1/85*k,phi=P.span*pitch/2/R1;
    return {k,c,R1,R0,T,hp,h0,h1,sw,sl,W,tail,pr,pz,pitch,phi,shoulderX:(h0-sw)/k,shoulderY:(W-sl)/k,wall:(tail-c-2*pr)/k};}
  // the rim segment in (x,z): an annular sector about (0, -R1), the outer edge through the origin, less the mortise at x = 0
  const arc=(R,a0,a1,cz,n=24)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [R*Math.sin(a),cz+R*Math.cos(a)];});
  function pieces(P,D){const {c,R1,R0,T,hp,h0,h1,sw,sl,W,tail,pr,pz,phi}=D,cz=-R1,mx=sw+c,my=sl+c;
    const am=Math.asin(mx/R1),ai=Math.asin(mx/R0);                                                       // the mortise's cheeks, both arcs
    const side=s=>s<0?[...arc(R1,-phi,-am,cz),...arc(R0,-ai,-phi,cz)]:[...arc(R1,am,phi,cz),...arc(R0,phi,ai,cz)];
    const cheek=s=>xz(side(s),-W,W);
    const end=s=>{const q=[...arc(R1,-am,am,cz,6),...arc(R0,ai,-ai,cz,6)];return xz(q,s<0?-W:my,s<0?-my:W);};   // the rim over and under the shank, in y
    const rim=[cheek(-1),cheek(1),end(-1),end(1)];
    const z0=c;                                                                                          // the head's shoulders at clr off the edge
    const head=xz([[-h0,z0],[h0,z0],[h1,z0+hp],[-h1,z0+hp]],-W+c,W-c);                                   // as long as the face is wide
    const s=A.poly(ccw([[-sl,z0],[-sl,-T-tail],[sl,-T-tail],[sl,z0]]));s.holes.push(A.circ(pr+Math.max(c,.05),0,pz));   // (y,z), the pin's hole along x
    const shank=A.extrude(s,2*sw,0).rotateX(PI/2).rotateZ(PI/2).translate(-sw,0,0);
    const pl=sw+c+2*pr,pin=A.cyl(pr,pr,2*pl,0,0,0,32).rotateY(PI/2).translate(-pl,0,pz);                // just past the tail each side
    return [{part:1,tag:'rim / segment of the great spur wheel, the radial mortise through it',geos:rim,at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'cog / head on the rim\'s edge, shank through the rim, its tail inside',geos:[head,shank],at:[0,0,0],stage:1,explode:[0,0,T+tail+hp]},
      {part:3,tag:'pin / through the tail, bearing on the rim\'s inner face',geos:[pin],at:[0,0,0],stage:0,explode:[6*pl,0,-.3*pl]}];}
  function elevation(svg,P,D){const {c,R1,R0,T,hp,h0,h1,sw,tail,pr,pz,phi}=D,cz=-R1,o=[],mx=sw+c,poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>x.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    const am=Math.asin(mx/R1),ai=Math.asin(mx/R0),side=s=>s<0?[...arc(R1,-phi,-am,cz),...arc(R0,-ai,-phi,cz)]:[...arc(R1,am,phi,cz),...arc(R0,phi,ai,cz)];
    poly(side(-1),'--p3');poly(side(1),'--p3');poly([[-h0,c],[h0,c],[h1,c+hp],[-h1,c+hp]],'--p4');poly([[-sw,c],[sw,c],[sw,-T-tail],[-sw,-T-tail]],'--p4');
    o.push(`<circle cx="0" cy="${(-pz).toFixed(1)}" r="${pr.toFixed(1)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>`);
    const X=R1*Math.sin(phi);o.push(`<path d="M ${(-h0-12).toFixed(1)} ${(-c-hp/2).toFixed(1)} h 9" stroke="var(--ink)" stroke-width=".6" marker-end="url(#a)"/><defs><marker id="a" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--ink)"/></marker></defs>`);
    o.push(`<text x="${(-X).toFixed(1)}" y="${(T+tail+12).toFixed(1)}" font-size="3">Section across the rim: the tooth's push (arrow); pin inside the rim</text>`);
    svg.setAttribute('viewBox',`${(-X-16).toFixed(1)} ${(-c-hp-8).toFixed(1)} ${(2*X+32).toFixed(1)} ${(hp+T+tail+28).toFixed(1)}`);svg.innerHTML=o.join('');}
  const pub=['A great spur wheel\'s teeth are separate pieces of hard, straight-grained wood. Each is driven through a mortise in the rim from the outside, so its head stands out of the rim\'s edge where the stone nut\'s teeth catch it. A worn or broken cog is knocked out and replaced with the wheel still on its shaft.',
    'The shank is narrower than the head, so the head\'s shoulders sit on the rim\'s edge; the tail comes through to the inside of the rim and is pinned there, so the cog cannot fly out as the wheel turns.',
    'On Peirce Mill the great spur wheel carries 85 cogs round a rim about 6 ft across (HABS DC-22, sheet 3); the drawings show the heads but not the shanks or how the tails are held, so those are estimated here.',
    'Raising: the cog through its mortise from outside, then the pin through the tail. Explode runs it backwards.'];
  Atlas.run({title:'Spur cog mortised through the rim\'s edge',eyebrow:'design-library / joinery / spur-cog-rim-edge',
    blurb:'One of a great spur wheel\'s 85 cogs: head standing out of the rim\'s edge, shank through a radial mortise, its tail pinned inside the rim.',
    meta:[['Index','A6-94'],['Reference','HABS DC-22 (Peirce Mill, 1820/29; the 1934-36 machinery) sheets 3, 18'],['Scale',P.sc+' mm/in'],['Load','tangential on the head, ± x']],
    how:['<b>What it is for.</b> A spur wheel\'s wooden teeth wear and break, so each is its own piece, driven radially through the rim and replaceable without taking the wheel off its shaft. Peirce Mill\'s great spur wheel carries 85 of them (T1-16 is the mesh with the stone nuts). A6-79 is the face wheel\'s cog, through the rim\'s face; this one goes through its edge.',
      '<b>How it goes together.</b> Drive the cog through its mortise from outside until the head\'s shoulders sit on the rim\'s edge, then pin the tail inside. The head is as long as the rim is wide (8 in), 1.1 in thick at its root and 0.6 at its tip, standing 1.8 in proud; the shank is ¾ x 6 in, through a rim 5⅜ in deep, the tail 1½ in inside.',
      '<b>What to watch.</b> The mortise runs along the radius, so its cheeks are end grain on the rim\'s segments: cut it a hair tight and let the head\'s shoulders, not the pin, take the seating. The push is tangential, carried by the shank\'s sides; the pin only stops the cog flying out. The shank, mortise and pin are ESTIMATED: the sheets draw the heads and nothing inside the rim.',
      '<b>Load.</b> Tangential (± x) on the head into the shank and the mortise\'s sides; the shoulders bear in (−z) on the rim\'s edge; the pin bears out (+z) on the rim\'s inner face.',
      '<b>Colour.</b> Rim <code>--p3</code> Overture red PETG, cog <code>--p4</code> Overture white, pin <code>--p5</code> Overture green. Print the rim segment on its side (the mortise vertical), the cog lying on its broad face, the pin lying down.'],
    public:{title:'Spur cog mortised through the rim',eyebrow:'Moraine Works / joinery / Spur cog mortised through the rim\'s edge',
      blurb:'A great spur wheel\'s replaceable wooden tooth: driven through the rim\'s edge, its head standing out, its tail pinned inside.',
      meta:[['Reference','Peirce Mill, Washington DC, 1820/29 (HABS DC-22, sheets 3, 18)'],['Material','hard, straight-grained wood (the record names none)']],how:pub},
    params:P,controls:[{key:'sc',label:'Scale',min:3,max:8,step:.5,unit:' mm/in',note:'Rebuilds every piece at this many mm to the inch.',affects:'all'},
      {key:'hp',label:'Head proud',min:1.2,max:2.6,step:.1,unit:' in',note:'How far the head stands out of the rim\'s edge: the depth the nut\'s teeth engage.',affects:'all'},
      {key:'tail',label:'Tail',min:1,max:3,step:.25,unit:' in',note:'The tail inside the rim; the pin sits in it, so less tail leaves less wood behind the pin.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.6,step:.05,unit:' mm',note:'Per face, in the mortise, under the shoulders and round the pin.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 120',
    readouts:(P,D)=>[['Shoulder, across the tooth',D.shoulderX.toFixed(2)+' in',D.shoulderX<.1?'warn':'ok'],['Shoulder, along the rim\'s width',D.shoulderY.toFixed(2)+' in','ok'],
      ['Wood behind the pin',D.wall.toFixed(2)+' in',D.wall<.5?'warn':'ok'],['Head proud',P.hp.toFixed(2)+' in','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'rim',tok:'--p3',qty:1,status:'design'},{n:2,name:'cog',tok:'--p4',qty:1,status:'design'},{n:3,name:'pin',tok:'--p5',qty:1,status:'design'}],
    works:{touch:[['cog','rim'],['pin','rim'],['pin','cog']]},
    view:(P,D)=>({center:[0,0,D.hp],span:2.7*Math.max(D.R1*Math.sin(D.phi),D.T+D.tail+D.hp,D.W),theta:-1.15,phi:1.25})});
})();
