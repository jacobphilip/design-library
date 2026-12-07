// A10-37 · Sprocket at the rafter's foot (the kicked eave)
// Reference: ☑ descriptive ("sprocket" or "cocking piece" is the usual English name for the piece; the side-nailed form here is the session's reading, no source checked)
// Reading it: a flatter piece nailed beside the seated rafter carries the boarding out into a kicked eave; fasteners are described only.
// Load: boards bear down on rafter and sprocket; side nails transfer the sprocket's load into the rafter and its plate seat.
// Defaults (mm, a coupon at 1:6): plate 7 x 15 x 60; rafter and sprocket 7 x 23; pitches 12 in 12 and 5 in 12; boards 3 x 30.
// The rafter ends plumb 25 beyond the plate's outer face; sprocket starts 25 inside the inner face and ends 60 beyond the outer face.
// Only the foot coupon is shown, so no tower radius is needed; seat depth 7 and clr 0.20 per mating face, including the side lap.
// Explode is rigid motion: boards up (stage 0), sprocket sideways (1), rafter up (2); plate stays.
// Built 2026-10-16 for the Hinckley House's turret (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={pw:15,pt:7,pl:60,rt:7,rh:23,pitch:12,kick:5,seat:7,tail:25,inside:25,over:60,head:55,bt:3,bw:30,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0),side=(Q,y0,y1)=>pr(Q,-y1,-y0).rotateX(Math.PI/2);
  function derive(P){const c=P.clr,p=P.pitch/12,s=P.kick/12,d=P.rh*Math.sqrt(1+p*p),ds=P.rh*Math.sqrt(1+s*s),heel=P.pw+c,zs=P.pt+c,Z=zs-P.seat+p*heel+d;return {c,p,s,d,ds,heel,zs,Z,join:heel-P.seat/p,start:-P.inside,end:P.pw+P.over,tail:P.pw+P.tail,yc:(P.rt+c)/2,ok:P.seat<d/2&&s<p};}
  function profiles(P,D){const {c,p,s,d,ds,heel,zs,Z,join,start,end,tail}=D,t=x=>Z-p*x,k=x=>t(start)-s*(x-start),strip=(a,b,f,depth)=>[[a,f(a)],[b,f(b)],[b,f(b)+depth],[a,f(a)+depth]];
    const rafter=[[-P.head,t(-P.head)-d],[join,zs],[heel,zs],[heel,t(heel)-d],[tail,t(tail)-d],[tail,t(tail)],[-P.head,t(-P.head)]];
    const seam=start+c*(Math.sqrt(1+p*p)-Math.sqrt(1+s*s))/(p-s); // both board undersides clear the rafter at the bend
    return {rafter,sprocket:strip(start,end,x=>k(x)-ds,ds),steep:strip(-P.head,seam-c,x=>t(x)+c*Math.sqrt(1+p*p),P.bt*Math.sqrt(1+p*p)),shallow:strip(seam,end,x=>k(x)+c*Math.sqrt(1+s*s),P.bt*Math.sqrt(1+s*s))};}
  function pieces(P,D){const out=[],pc=(part,tag,geo,stage,explode)=>out.push({part,tag,geos:[geo],at:[0,0,0],stage,explode}),Q=profiles(P,D);
    pc(1,'plate',A.cube(P.pw,P.pl,P.pt,0,-P.pl/2,0),2,[0,0,0]);pc(2,'rafter',side(Q.rafter,-P.rt/2,P.rt/2),2,[0,0,P.rh*2]);
    pc(3,'sprocket',side(Q.sprocket,P.rt/2+D.c,1.5*P.rt+D.c),1,[0,P.pl,0]);
    pc(4,'steep boards',side(Q.steep,D.yc-P.bw/2,D.yc+P.bw/2),0,[0,0,P.rh*4]);pc(5,'eave boards',side(Q.shallow,D.yc-P.bw/2,D.yc+P.bw/2),0,[0,0,P.rh*4]);return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="var(${tok})" fill-opacity="${d?.55:1}" stroke="var(--ink)" stroke-width=".3"/>`),Q=profiles(P,D);
    pg([[0,0],[P.pw,0],[P.pw,P.pt],[0,P.pt]],'--p3');pg(Q.rafter,'--p4');pg(Q.sprocket,'--p5',1);pg(Q.steep,'--p6');pg(Q.shallow,'--p1');o.push('<text x="-60" y="36" font-size="4">Side: boards ↓ sprocket → side nails → rafter → plate seat</text>');svg.setAttribute('viewBox','-65 -115 155 158');svg.innerHTML=o.join('');}
  const how=['A sprocket changes the roof pitch near the eave. Its top meets the main rafter’s top at its inner end, then falls more gently toward the eave.',
    'Seat the main rafter on the plate with its bird’s mouth, then nail the sprocket beside it. The 0.20 mm side gap exposes the lap without merging the two pieces.',
    'Two board pieces show the change from 12 in 12 to 5 in 12. Their undersides sit a normal clearance above the supporting top faces; their plumb ends leave a small seam at the bend.',
    'Explode lifts the boards, moves the sprocket sideways and lifts the rafter. Plate --p3, rafter --p4, sprocket --p5, steep boards --p6 and eave boards --p1 distinguish each operation.',
    'Print the plate flat, the rafter and sprocket on their side profiles, and each board on a broad face. Keep the bird’s-mouth heel and board seam free of elephant foot.'];
  Atlas.run({title:'Sprocket at the rafter’s foot',eyebrow:'design-library / joinery / rafter-sprocket',blurb:'A side-nailed sprocket flattens the eave beyond a seated rafter, with boarding on both pitches.',
    meta:[['Index','A10-37'],['Reference','☑ descriptive ("sprocket" or "cocking piece" is the usual English name for the piece; the side-nailed form here is the session\'s reading, no source checked)'],['Interfaces','bird’s mouth · side-nailed lap · boarding on two pitches']],how:[...how],
    public:{title:'Sprocket at the rafter’s foot',eyebrow:'Moraine Works / joinery / Rafter sprocket',blurb:'A short piece beside the rafter carries the last roof boards at a flatter pitch.',meta:[['Reference',"☑ descriptive — the library's reading, no source checked"]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'-65 -115 155 158',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Roof / eave pitch',P.pitch+' in 12 / '+P.kick+' in 12',D.ok?'ok':'warn'],['Assembly order','plate · seated rafter · side-nailed sprocket · boards']],
    works:{touch:[['rafter','plate'],['sprocket','rafter'],['steep boards','rafter'],['eave boards','sprocket'],['steep boards','eave boards']]},
    parts:[{n:1,name:'plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'rafter',tok:'--p4',qty:1,status:'design'},{n:3,name:'sprocket',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'steep boards',tok:'--p6',qty:1,status:'design'},{n:5,name:'eave boards',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.Z/2],span:210,theta:-1.1,phi:1.15})});
})();
