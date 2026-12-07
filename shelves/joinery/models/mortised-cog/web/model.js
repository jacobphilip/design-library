// A6-79 · Cog mortised through the rim, pinned behind · HAER PA-64 (Betz's Mill, c. 1770; LoC pa1337) sheets 2, 4, 6. The master
// cog-wheel's 60 face cogs: sheet 6 detail A draws each head standing on the rim's face with its top bevelled, sheet 2's plan shows the
// shanks' tails 2½ in out of the rim's back face and the heads 3 in proud of its front. The tails' fixing is NOT drawn: a pin through each
// tail behind the rim is ESTIMATED (the usual way). Sizes: rim 6 in thick (sheet 2), head 2½ x 4 in (sheet 4 reads ~1¼ x 2½ at 1/4 in,
// detail A larger: ESTIMATED between), shank 2 x 3 in, pin ¾ in; oak. sc mm per inch. Load: the lantern's round pushes the head
// tangentially (±x); the shank bears on the mortise's side, the shoulders on the rim's face (−z); the pin on the back face holds the cog
// against being drawn out (+z). Explode: the pin out along x, then the cog out of its mortise along +z; the rim stays.
(function () {
  const A=Atlas,P={sc:5,rim:6,rad:10,span:9,hw:2.5,hl:4,hp:3,tip:1.5,sw:2,sl:3,tail:2.5,pin:.75,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const xz=(q,y0,y1)=>A.extrude(A.poly(ccw(q)),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);                 // q in (x,z), y0..y1
  const yzS=(s,x0,x1)=>A.extrude(s,x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);          // shape in (y,z), x0..x1
  function derive(P){const k=P.sc,c=P.clr,T=P.rim*k,sw=P.sw*k/2,sl=P.sl*k/2,hw=P.hw*k/2,hl=P.hl*k/2,hp=P.hp*k,tip=P.tip*k/2,
      tail=P.tail*k,pr=P.pin*k/2,pz=-T-c-pr,shoulder=Math.min(hw-sw,hl-sl)/k;
    return {k,c,T,sw,sl,hw,hl,hp,tip,tail,pr,pz,shoulder,wall:(tail-c-2*pr)/k,X:P.span*k/2,R:P.rad*k/2};}
  function pieces(P,D){const {c,T,sw,sl,hw,hl,hp,tip,tail,pr,pz,X,R}=D,z0=c;                       // the cog seated at clr on the face
    const mx=sw+c,my=sl+c;                                                                          // the mortise
    const rim=[box(-X,-mx,-R,R,-T,0),box(mx,X,-R,R,-T,0),box(-mx,mx,-R,-my,-T,0),box(-mx,mx,my,R,-T,0)];
    const head=xz([[-hw,z0],[hw,z0],[tip,z0+hp],[-tip,z0+hp]],-hl,hl);                             // both flanks bevelled to the tip
    const s=A.poly(ccw([[-sl,z0],[-sl,-T-tail],[sl,-T-tail],[sl,z0]]));s.holes.push(A.circ(pr+Math.max(c,.05),0,pz));
    const shank=yzS(s,-sw,sw);
    const pin=A.cyl(pr,pr,4*sw+2*c,0,0,0,32).rotateY(Math.PI/2).translate(-2*sw-c,0,pz);
    return [{part:1,tag:'rim / oak, 6 in thick, the mortise through it',geos:rim,at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'cog / oak head on the face, shank through the rim, its tail out the back',geos:[head,shank],at:[0,0,0],stage:1,explode:[0,0,T+tail+hp]},
      {part:3,tag:'pin / through the tail, bearing on the rim\'s back face',geos:[pin],at:[0,0,0],stage:0,explode:[6*sw,0,0]}];}
  function elevation(svg,P,D){const {k,c,T,sw,sl,hw,hl,hp,tip,tail,pr,pz,X,R}=D,o=[],mx=sw+c,z0=c,poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>x.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    poly([[-X,-T],[-mx,-T],[-mx,0],[-X,0]],'--p3');poly([[mx,-T],[X,-T],[X,0],[mx,0]],'--p3');
    poly([[-hw,z0],[hw,z0],[tip,z0+hp],[-tip,z0+hp]],'--p4');poly([[-sw,z0],[sw,z0],[sw,-T-tail],[-sw,-T-tail]],'--p4');
    o.push(`<circle cx="0" cy="${(-pz).toFixed(1)}" r="${pr.toFixed(1)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<path d="M ${-hw-12} ${(-z0-hp/2).toFixed(1)} h 9" stroke="var(--ink)" stroke-width=".6" marker-end="url(#a)"/><defs><marker id="a" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--ink)"/></marker></defs>`);
    o.push(`<text x="${-X}" y="${(T+tail+12).toFixed(1)}" font-size="2.6">Section: the round's push (arrow); pin behind the rim</text>`);
    svg.setAttribute('viewBox',`${-X-16} ${-z0-hp-8} ${2*X+24} ${hp+T+tail+28}`);svg.innerHTML=o.join('');}
  const pub=['A face cog-wheel\'s cogs are separate pieces of hard, straight-grained wood, each driven through a mortise in the rim so its head stands on the face where the lantern\'s rounds catch it. A worn or broken cog is knocked out and replaced, and the wheel stays on its shaft.',
    'The shank is narrower than the head, so the head\'s shoulders bear on the rim\'s face; the tail comes out through the back of the rim and is pinned there, so the cog cannot be drawn forward out of its mortise.',
    'On Betz\'s Mill the heads stand 3 in proud of the face and the tails 2½ in out of the back (HAER PA-64, sheet 2); the heads are bevelled to a narrower top (sheet 6). The pin behind the rim is not drawn on the sheets and is estimated.',
    'Raising: the cog through its mortise from the face, then the pin through the tail. Explode runs it backwards.'];
  Atlas.run({title:'Cog mortised through the rim, pinned behind',eyebrow:'design-library / joinery / mortised-cog',
    blurb:'One of a face wheel\'s sixty oak cogs: head on the face, shank through a mortise in the rim, its tail pinned behind.',
    meta:[['Index','A6-79'],['Reference','HAER PA-64 (Betz\'s Mill, c. 1770) sheets 2, 4, 6'],['Scale',P.sc+' mm/in'],['Load','tangential on the head, ± x']],
    how:['<b>What it is for.</b> A wooden cog-wheel\'s teeth wear and break, so each cog is its own piece, driven through the rim and replaceable without taking the wheel off its shaft. Betz\'s Mill\'s master wheel carries 60 of them on its face (A6-78 is the rim, T1-15 the mesh with the lantern).',
      '<b>How it goes together.</b> Drive the cog through its mortise from the face until its shoulders sit on the rim, then pin the tail behind. The shank is 2 x 3 in, the head 2½ x 4 in standing 3 in proud, the tail 2½ in out of the 6-in rim.',
      '<b>What to watch.</b> The mortise is cut square to the face and a hair tight; the round\'s push is tangential, so the shank\'s sides carry it, not the pin. The pin only holds the cog in against the round lifting it out. Bevel the head\'s flanks so the rounds come in and out of mesh clean.',
      '<b>Load.</b> Tangential (± x) on the head into the shank and the mortise\'s sides; the shoulders bear down (−z) on the face; the pin bears up on the back face. The pin is ESTIMATED: the sheets show the tails but not how they are held.',
      '<b>Colour.</b> Rim <code>--p3</code> Overture red PETG, cog <code>--p4</code> Overture white, pin <code>--p5</code> Overture green. Print the rim on its back face (mortise vertical), the cog on its side (the shank\'s grain along the layers is weak in bending: print it standing if it will be loaded), the pin lying down.'],
    public:{title:'Cog mortised through the rim',eyebrow:'Moraine Works / joinery / Cog mortised through the rim',
      blurb:'A wooden cog-wheel\'s replaceable tooth: driven through the rim, its head on the face, its tail pinned behind.',
      meta:[['Reference','Betz\'s Mill, Lehigh County, Pennsylvania, c. 1770 (HAER PA-64, sheets 2, 4, 6)'],['Material','oak, as the sheets note']],how:pub},
    params:P,controls:[{key:'sc',label:'Scale',min:3,max:8,step:.5,unit:' mm/in',note:'Rebuilds every piece at this many mm to the inch.',affects:'all'},
      {key:'hp',label:'Head proud',min:2,max:4,step:.25,unit:' in',note:'How far the head stands off the face, the depth the rounds engage.',affects:'all'},
      {key:'tail',label:'Tail',min:1.5,max:4,step:.25,unit:' in',note:'The tail behind the rim; the pin sits in it, so less tail leaves less wood behind the pin.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.6,step:.05,unit:' mm',note:'Per face, in the mortise, under the shoulders and round the pin.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 120',
    readouts:(P,D)=>[['Shoulder per side',D.shoulder.toFixed(2)+' in',D.shoulder<.2?'warn':'ok'],['Wood behind the pin',D.wall.toFixed(2)+' in',D.wall<.5?'warn':'ok'],['Head proud',P.hp.toFixed(2)+' in','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'rim',tok:'--p3',qty:1,status:'design'},{n:2,name:'cog',tok:'--p4',qty:1,status:'design'},{n:3,name:'pin',tok:'--p5',qty:1,status:'design'}],
    works:{touch:[['cog','rim'],['pin','rim'],['pin','cog']]},
    view:(P,D)=>({center:[0,0,-D.T/2],span:2.2*Math.max(D.X,D.T+D.tail+D.hp),theta:.55,phi:1.75})});
})();
