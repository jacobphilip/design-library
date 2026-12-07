// A6-81 · Lantern gear: rounds tenoned through two discs, the discs iron-banded · HAER PA-64 (Betz's Mill, c. 1770; LoC pa1337) sheets
// 2, 4, 6: the wallower ("lantern type, 3'-0" dia., contains 24 rounds") and the trundle ("lantern type, 1'-8" dia., 13 rounds"), oak.
// Sheet 6 details A and C draw the wallower's discs with a ring of round ends just inside an iron band on the rim: read as the rounds'
// round tenons coming through the disc (24 of them). The coupon is the wallower. ESTIMATED: discs 3 in thick, rounds 2 in (detail A
// measures 2.0 in at 1 in = 1 ft), tenons 1¼ in (the ends drawn ~1.2 in), on a 15½-in pitch radius (the ends sit at about 0.85 of the
// disc's radius in details A and C), 9 in clear between the discs (sheet 2 plan: about 14 in over all), the bands ½ x 3 in, the eye cut
// for the 12-faced counter shaft and its wedges (A6-80). Load: the face cogs push each round tangentially; the round carries it as a
// short beam into both discs through its tenons; the bands hold the discs from splitting along the ring of holes.
// Explode: the bands off, the front disc off the tenons (+z), the rounds out of the back disc (+z); the back disc stays.
(function () {
  const A=Atlas,P={sc:2.5,od:36,t:3,n:24,rd:2,td:1.25,rp:15.5,len:9,bt:.5,eye:14.6,clr:.2};
  const ngon=(n,af)=>{const R=af/2/Math.cos(Math.PI/n);return Array.from({length:n},(_,j)=>{const a=(j+.5)*2*Math.PI/n;return [R*Math.cos(a),R*Math.sin(a)];});};
  function derive(P){const k=P.sc,c=P.clr,n=Math.round(P.n),R=P.od*k/2,t=P.t*k,rr=P.rd*k/2,tr=P.td*k/2,rp=P.rp*k,L=P.len*k,bt=P.bt*k,hc=Math.max(c,.05);
    const gapR=(2*Math.PI*P.rp/n-P.rd),edge=P.od/2-P.rp-P.rd/2,pitch=2*Math.PI*P.rp/n;
    return {k,c,n,R,t,rr,tr,rp,L,bt,hc,gapR,edge,pitch,H:2*t+L};}
  function pieces(P,D){const {c,n,R,t,rr,tr,rp,L,bt,hc}=D,pos=j=>{const a=(j+.5)*2*Math.PI/n;return [rp*Math.cos(a),rp*Math.sin(a)];};
    const disc=z=>{const s=A.disc(R);s.holes.push(A.poly(ngon(12,P.eye*D.k)));for(let j=0;j<n;j++){const [x,y]=pos(j);s.holes.push(A.circ(tr+hc,x,y));}return A.extrude(s,t,z,96);};
    const rounds=[];for(let j=0;j<n;j++){const [x,y]=pos(j);rounds.push(A.cyl(tr,tr,t+c,x,y,0,24),A.cyl(rr,rr,L-2*c,x,y,t+c,32),A.cyl(tr,tr,t+c,x,y,t+L-c,24));}
    const band=z=>A.tube(R+c+bt,R+c,t,0,0,z);
    return [{part:1,tag:'back disc / oak, 3 in, the eye for the 12-faced counter shaft',geos:[disc(0)],at:[0,0,0],stage:3,explode:[0,0,0]},
      {part:2,tag:'rounds / 24 oak rounds, 2 in, tenoned 1¼ in through both discs',geos:rounds,at:[0,0,0],stage:2,explode:[0,0,1.6*D.H]},
      {part:3,tag:'front disc / oak, 3 in, driven onto the tenons',geos:[disc(t+L)],at:[0,0,0],stage:1,explode:[0,0,3.2*D.H]},
      {part:4,tag:'back band / iron, shrunk on the back disc',geos:[band(0)],at:[0,0,0],stage:0,explode:[0,0,-1.2*D.H]},
      {part:4,tag:'front band / iron, shrunk on the front disc',geos:[band(t+L)],at:[0,0,0],stage:0,explode:[0,0,4.4*D.H]}];}
  function elevation(svg,P,D){const {R,t,rr,tr,rp,L,bt,H}=D,o=[],rc=(x,z,w,h,f)=>o.push(`<rect x="${x.toFixed(1)}" y="${(-z-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="var(${f})" stroke="var(--ink)" stroke-width=".25"/>`);
    for(const s of [-1,1]){const x0=s<0?-R:R-0,w=R;}
    rc(-R,0,2*R,t,'--p3');rc(-R,t+L,2*R,t,'--p5');rc(-R-bt,0,bt,t,'--p6');rc(R,0,bt,t,'--p6');rc(-R-bt,t+L,bt,t,'--p6');rc(R,t+L,bt,t,'--p6');
    for(const x of [-rp,rp]){rc(x-rr,t,2*rr,L,'--p4');rc(x-tr,0,2*tr,t,'--p4');rc(x-tr,t+L,2*tr,t,'--p4');}
    o.push(`<text x="${-R}" y="${(12).toFixed(1)}" font-size="3">Section: rounds tenoned through both discs; bands on the rims</text>`);
    svg.setAttribute('viewBox',`${(-R-bt-4).toFixed(1)} ${(-H-6).toFixed(1)} ${(2*R+2*bt+8).toFixed(1)} ${(H+22).toFixed(1)}`);svg.innerHTML=o.join('');}
  const pub=['A lantern gear is two wooden discs joined by a ring of round bars, the rounds, like the bars of a lantern. The teeth of the wheel that drives it catch between the rounds. Betz\'s Mill has three: a 3-ft wallower with 24 rounds on each counter shaft, and a 1-ft-8-in trundle with 13 under each pair of stones.',
    'Each round is turned with a smaller round tenon at each end; the tenons pass through holes in the two discs, and an iron band shrunk round each disc\'s rim keeps it from splitting along that ring of holes. A worn round is replaced by taking a disc off.',
    'The drawings (HAER PA-64, sheets 2, 4, 6) state the diameters and the counts and draw the tenon ends in a ring inside the band. The discs\' thickness, the rounds\' size and the clear length between the discs are estimated from them.',
    'Raising: the rounds into the back disc, the front disc driven on over their tenons, the bands shrunk on. Explode runs it backwards.'];
  Atlas.run({title:'Lantern: rounds tenoned through two discs',eyebrow:'design-library / joinery / lantern-rounds-in-discs',
    blurb:'Betz\'s Mill\'s wallower: 24 oak rounds tenoned through two oak discs, an iron band shrunk on each rim.',
    meta:[['Index','A6-81'],['Reference','HAER PA-64 (Betz\'s Mill, c. 1770) sheets 2, 4, 6'],['Scale',P.sc+' mm/in'],['Gear','wallower, 3\'-0", 24 rounds']],
    how:['<b>What it is for.</b> The driven gear of a wooden mill train: a cage of rounds that a face wheel\'s cogs can drive at right angles (T1-15). Betz\'s Mill\'s wallower (24 rounds) and trundles (13) are built this way; the eye goes on the counter shaft with A6-80\'s wedges.',
      '<b>How it goes together.</b> Bore both discs together so the holes line up; drive every round\'s tenon into the back disc; drop the front disc over the other tenons and drive it down to the shoulders; heat the bands and shrink them on.',
      '<b>What to watch.</b> The rounds must be straight, parallel and equally spaced (the pitch, 4.06 in here, must match the cogs\'); the tenons\' shoulders set the clear length, so cut them all to one gauge. Hard, straight-grained wood for the rounds: they wear.',
      '<b>Load.</b> Each cog pushes a round tangentially near its middle; the round carries it as a short beam into the two discs through its tenons\' bearing, and the discs into the shaft. The bands take the hoop stress that would split a disc along its holes.',
      '<b>Colour.</b> Back disc <code>--p3</code> Overture red PETG, rounds <code>--p4</code> Overture white, front disc <code>--p5</code> Overture green, bands <code>--p6</code> Overture black. Print the discs flat, the rounds standing.'],
    public:{title:'Lantern: rounds tenoned through two discs',eyebrow:'Moraine Works / joinery / Lantern gear',
      blurb:'A wooden lantern gear: a ring of round bars tenoned through two discs, each disc banded with iron.',
      meta:[['Reference','Betz\'s Mill, Lehigh County, Pennsylvania, c. 1770 (HAER PA-64, sheets 2, 4, 6)'],['Material','oak and iron']],how:pub},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3,step:.25,unit:' mm/in',note:'Rebuilds every piece at this many mm to the inch.',affects:'all'},
      {key:'n',label:'Rounds',min:12,max:24,step:1,unit:'',note:'24 for the wallower, 13 for the trundle (with its own diameter).',affects:'all'},
      {key:'rd',label:'Round diameter',min:1.5,max:2.75,step:.25,unit:' in',note:'Thicker rounds leave less gap for the cogs between them.',affects:'all'},
      {key:'len',label:'Clear length',min:6,max:12,step:.5,unit:' in',note:'Between the discs: longer than the cogs are deep, so a cog never touches a disc.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.5,step:.05,unit:' mm',note:'Per face: tenons in their holes, shoulders on the discs, bands on the rims.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 110 70',
    readouts:(P,D)=>[['Pitch',D.pitch.toFixed(2)+' in','ok'],['Gap between rounds',D.gapR.toFixed(2)+' in',D.gapR<1.5?'warn':'ok'],['Disc beyond the rounds',D.edge.toFixed(2)+' in',D.edge<.75?'warn':'ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'back disc',tok:'--p3',qty:1,status:'design'},{n:2,name:'rounds',tok:'--p4',qty:24,status:'design'},{n:3,name:'front disc',tok:'--p5',qty:1,status:'design'},{n:4,name:'bands',tok:'--p6',qty:2,status:'design'}],
    works:{touch:[['rounds','back disc'],['rounds','front disc'],['back band','back disc'],['front band','front disc']]},
    view:(P,D)=>({center:[0,0,D.H/2],span:2.4*D.R,theta:.6,phi:1.0})});
})();
