// A10-36 · Cone rafters to a centre post
// Reference: ☑ descriptive (the session's reading; no source checked)
// Reading it: four radial rafters gather on an octagonal hanging post; one continues to a bird's-mouth seat on the round plate.
// Choice: the permitted single plumb head against one octagon face, spiked, rather than two cheeks; other rafters show 100 mm along slope.
// Load: roof load travels down the rafters to the plate; the head spikes suspend the post, which extends above them as a stem.
// Defaults (mm, a coupon at 1:6): rafters 7 x 23 at 12 in 12; post 16 across flats x 70; plate 7 x 15 over 30°; seat cut 7 deep.
// Coupon radius 120 at the wall's outer face, reduced from the 229 mm scaled 9 ft tower; clr 0.20 per bearing face.
// Explode is rigid motion: rafters withdraw radially (stage 0), post lifts (1); the one plate segment stays.
// Built 2026-10-16 for the Hinckley House's turret (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={r:120,pw:15,pt:7,rt:7,rh:23,pitch:12,af:16,H:70,L:100,stem:20,seat:7,tail:12,angle:30,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0),rad=a=>a*Math.PI/180;
  const arc=(ri,ro,a,b)=>{const n=Math.max(12,Math.ceil((b-a)*2)),q=[];for(let i=0;i<=n;i++){const t=rad(a+(b-a)*i/n);q.push([ro*Math.cos(t),ro*Math.sin(t)]);}for(let i=n;i>=0;i--){const t=rad(a+(b-a)*i/n);q.push([ri*Math.cos(t),ri*Math.sin(t)]);}return q;};
  const side=(Q,w,a)=>pr(Q,-w/2,w/2).rotateX(Math.PI/2).rotateZ(a);
  function derive(P){const c=P.clr,p=P.pitch/12,d=P.rh*Math.sqrt(1+p*p),heel=P.r+c,h=P.af/2+c,zs=P.pt+c,Z=zs-P.seat+p*heel+d;return {c,p,d,heel,h,zs,Z,join:heel-P.seat/p,short:h+P.L/Math.sqrt(1+p*p),postTop:Z+P.stem,ok:P.seat<d/2&&P.seat/p<P.pw};}
  function profile(P,D,long){const {p,d,heel,h,zs,Z,join}=D,end=long?heel+P.tail:D.short,top=x=>Z-p*x,bottom=x=>top(x)-d;
    return long?[[h,bottom(h)],[join,zs],[heel,zs],[heel,bottom(heel)],[end,bottom(end)],[end,top(end)],[h,top(h)]]:[[h,bottom(h)],[end,bottom(end)],[end,top(end)],[h,top(h)]];}
  function pieces(P,D){const out=[],pc=(part,tag,geo,stage,explode)=>out.push({part,tag,geos:[geo],at:[0,0,0],stage,explode}),R=P.af/(2*Math.cos(Math.PI/8)),oct=Array.from({length:8},(_,i)=>[R*Math.cos(Math.PI/8+i*Math.PI/4),R*Math.sin(Math.PI/8+i*Math.PI/4)]);
    pc(1,'plate',pr(arc(P.r-P.pw,P.r,-P.angle/2,P.angle/2),0,P.pt),1,[0,0,0]);pc(2,'post',pr(oct,D.postTop-P.H,D.postTop),1,[0,0,P.H]);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;pc(3,'rafter '+(i+1),side(profile(P,D,i===0),P.rt,a),0,[P.L*Math.cos(a),P.L*Math.sin(a),0]);}return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`);
    pg([[P.r-P.pw,0],[P.r,0],[P.r,P.pt],[P.r-P.pw,P.pt]],'--p3');pg([[-P.af/2,D.postTop-P.H],[P.af/2,D.postTop-P.H],[P.af/2,D.postTop],[-P.af/2,D.postTop]],'--p4');pg(profile(P,D,true),'--p5');pg(profile(P,D,false).map(([x,z])=>[-x,z]),'--p5');
    o.push('<text x="-86" y="25" font-size="4">Section: load ↓ along rafters to the seat; spikes suspend the post</text>');svg.setAttribute('viewBox','-90 -180 240 212');svg.innerHTML=o.join('');}
  const how=['A conical roof gathers its rafters around a short octagonal post. Four heads show the arrangement; one full rafter reaches the curved plate.',
    'Each head has a single plumb cut against an octagon face and is spiked to it. The post hangs from these fastenings and extends above the heads as the finial stem.',
    'The long rafter has a real bird’s mouth: a level seat and a plumb heel, with 0.20 mm clearance above and beside the plate. Explode draws the rafters outward, then lifts the post.',
    'Plate --p3, post --p4 and rafters --p5 separate the supports and load carriers. Print the plate flat, rafters on their side profiles and post on a flat face; keep the seat corner sharp.'];
  Atlas.run({title:'Cone rafters to a centre post',eyebrow:'design-library / joinery / cone-rafters-centre-post',blurb:'Four rafter heads meet an octagonal post; one rafter continues to its bird’s-mouth seat on a curved plate.',
    meta:[['Index','A10-36'],['Reference',"☑ descriptive (the session's reading; no source checked)"],['Interfaces','single plumb heads · hanging post · level seat and plumb heel']],how:[...how],
    public:{title:'Cone rafters to a centre post',eyebrow:'Moraine Works / joinery / Cone rafters to a centre post',blurb:'Radial rafters gather on an octagonal post and carry the cone down to its round plate.',meta:[['Reference',"☑ descriptive — the library's reading, no source checked"]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'-90 -180 240 212',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Seat depth',P.seat.toFixed(1)+' mm · '+P.pitch+' in 12',D.ok?'ok':'warn'],['Assembly order','plate · post held temporarily · rafters seated and spiked']],
    works:{touch:[['rafter 1','post'],['rafter 2','post'],['rafter 3','post'],['rafter 4','post'],['rafter 1','plate']]},
    parts:[{n:1,name:'curved plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'octagonal post',tok:'--p4',qty:1,status:'design'},{n:3,name:'radial rafters',tok:'--p5',qty:4,status:'design'}],
    view:(P,D)=>({center:[P.r/5,0,D.postTop/2],span:300,theta:-.9,phi:1.05})});
})();
