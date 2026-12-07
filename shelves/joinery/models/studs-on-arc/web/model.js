// A10-35 · Studs on the arc
// Reference: ☑ descriptive (the session's reading; no source checked)
// Reading it: radial studs toe-nailed between curved sill and plate give narrow curved sheathing a close nailing line.
// Coupon: 110° of a 120 mm radius (a 9 ft tower is 229 mm at 1:6), so five studs stand at the row's 12 in (51 mm) on the outer face.
// The readout reports the spacing on the outer face (corrected 2026-10-16 by the session: the first draft's 60° put them at 29 mm).
// Load: the plate bears down through the studs into the sill; toenails restrain the feet and heads.
// Defaults (mm, a coupon at 1:6): studs 7 x 15 x 60, sill and plate 15 x 7, clr 0.20 at each bearing face.
// Coupon radius 120 at the studs' outer faces, reduced from a 9 ft tower's scaled 229 mm; only one sill/stud/plate segment.
// Explode is rigid motion: plate up (stage 0), studs up (1); sill stays.
// Built 2026-10-16 for the Hinckley House's turret (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={r:120,sd:15,st:7,pt:7,H:60,angle:110,count:5,nominal:51,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0),rad=a=>a*Math.PI/180;
  const arc=(ri,ro,a,b)=>{const n=Math.max(12,Math.ceil((b-a)*2)),q=[];for(let i=0;i<=n;i++){const t=rad(a+(b-a)*i/n);q.push([ro*Math.cos(t),ro*Math.sin(t)]);}for(let i=n;i>=0;i--){const t=rad(a+(b-a)*i/n);q.push([ri*Math.cos(t),ri*Math.sin(t)]);}return q;};
  const stud=(P,a)=>[[P.r-P.sd,-P.st/2],[P.r,-P.st/2],[P.r,P.st/2],[P.r-P.sd,P.st/2]].map(([x,y])=>[x*Math.cos(rad(a))-y*Math.sin(rad(a)),x*Math.sin(rad(a))+y*Math.cos(rad(a))]);
  function derive(P){const margin=Math.atan((P.st/2+P.clr)/(P.r-P.sd))*180/Math.PI,step=(P.angle-2*margin)/(P.count-1);return {c:P.clr,angles:Array.from({length:P.count},(_,i)=>-P.angle/2+margin+i*step),spacing:rad(step)*P.r,zs:P.pt+P.clr,zp:P.pt+P.H+2*P.clr};}
  function pieces(P,D){const out=[],pc=(part,tag,geo,stage,explode)=>out.push({part,tag,geos:[geo],at:[0,0,0],stage,explode}),Q=arc(P.r-P.sd,P.r,-P.angle/2,P.angle/2);
    pc(1,'sill',pr(Q,0,P.pt),1,[0,0,0]);D.angles.forEach((a,i)=>pc(2,'stud '+(i+1),pr(stud(P,a),D.zs,D.zs+P.H),1,[0,0,P.H]));pc(3,'plate',pr(Q,D.zp,D.zp+P.pt),0,[0,0,2*P.H]);return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    pg(arc(P.r-P.sd,P.r,-P.angle/2,P.angle/2),'--p3');for(const a of D.angles)pg(stud(P,a),'--p4');o.push(`<text x="55" y="72" font-size="4">Plan: ${D.spacing.toFixed(1)} mm centres; load ↓ plate → studs → sill</text>`);svg.setAttribute('viewBox','50 -68 145 146');svg.innerHTML=o.join('');}
  const how=['Radial studs keep each broad face square to the round wall. Close spacing gives the curved sheathing and lath frequent nailing lines.',
    'Stand the studs on the curved sill and fit the curved plate above them. Both horizontal bearing faces have 0.20 mm print clearance; toenails are described rather than modelled.',
    'The five studs stand about a foot apart on the outer face, closer than a straight wall’s, so the sheathing can bend round between them. Explode lifts the plate, then the studs; the sill stays.',
    'Sill --p3, studs --p4 and plate --p5 distinguish the load path. Print the arcs flat and the studs on a broad side, clearing elephant foot from the bearing ends.'];
  Atlas.run({title:'Studs on the arc',eyebrow:'design-library / joinery / studs-on-arc',blurb:'Five radial studs between a curved sill and plate, showing the close framing of a round wall.',
    meta:[['Index','A10-35'],['Reference',"☑ descriptive (the session's reading; no source checked)"],['Coupon','1:6 stock · radius 120 mm · 110° arc']],how:[...how],
    public:{title:'Studs on the arc',eyebrow:'Moraine Works / joinery / Studs on the arc',blurb:'A curved sill and plate hold five studs square to a round wall.',meta:[['Reference',"☑ descriptive — the library's reading, no source checked"]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'50 -68 145 146',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Outer-face spacing',D.spacing.toFixed(1)+' mm (nominal '+P.nominal+')',D.spacing>=P.nominal?'ok':'warn'],['Assembly order','sill · five radial studs · plate']],
    works:{touch:[['stud 1','sill'],['stud 2','sill'],['stud 3','sill'],['stud 4','sill'],['stud 5','sill'],['plate','stud 1'],['plate','stud 2'],['plate','stud 3'],['plate','stud 4'],['plate','stud 5']]},
    parts:[{n:1,name:'curved sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'radial studs',tok:'--p4',qty:5,status:'design'},{n:3,name:'curved plate',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[P.r-P.sd,0,D.zp/2],span:195,theta:-.8,phi:1.1})});
})();
