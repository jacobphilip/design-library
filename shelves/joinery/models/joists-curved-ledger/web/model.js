// A10-38 · Joists on a curved ledger
// Reference: ☑ descriptive (the session's reading for a balloon frame; A10-33's ledger taken round the curve)
// Reading it: a curved ledger is spiked inside radial studs; parallel joists sit ON it, with their ends cut to the studs' inner circle.
// Choice: three stud centres at -18°, 0°, +18° within the 50° coupon envelope let the 40° ledger bear against all three studs.
// Load: joists bear down on the ledger's top; its spikes carry that load into the studs. The coupon starts at the studs' feet.
// Defaults (mm, a coupon at 1:6): studs 7 x 15 x 70, ledger 7 x 23 on edge, joists 7 x 23 x 80, clr 0.20 per mating face.
// Coupon radius 120 at the studs' outer faces, reduced from a 9 ft tower's scaled 229 mm; only the upper-floor ledger joint is shown.
// Explode is rigid motion: joists up (stage 0), ledger toward the centre of the arc (1); studs stay.
// Built 2026-10-16 for the Hinckley House's turret (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={r:120,sd:15,st:7,H:70,lt:7,lh:23,jt:7,jd:23,L:80,angle:50,ledgerAngle:40,studAngle:18,jy:20,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0),rad=a=>a*Math.PI/180;
  const arc=(ri,ro,a,b)=>{const n=Math.max(12,Math.ceil((b-a)*2)),q=[];for(let i=0;i<=n;i++){const t=rad(a+(b-a)*i/n);q.push([ro*Math.cos(t),ro*Math.sin(t)]);}for(let i=n;i>=0;i--){const t=rad(a+(b-a)*i/n);q.push([ri*Math.cos(t),ri*Math.sin(t)]);}return q;};
  const stud=(P,a)=>[[P.r-P.sd,-P.st/2],[P.r,-P.st/2],[P.r,P.st/2],[P.r-P.sd,P.st/2]].map(([x,y])=>[x*Math.cos(rad(a))-y*Math.sin(rad(a)),x*Math.sin(rad(a))+y*Math.cos(rad(a))]);
  function derive(P){const ro=P.r-P.sd-P.clr,zl=P.H/2-P.lh/2;return {c:P.clr,ro,ri:ro-P.lt,zl,zj:zl+P.lh+P.clr,angles:[-P.studAngle,0,P.studAngle],ok:P.studAngle+Math.atan(P.st/2/(P.r-P.sd))*180/Math.PI<P.ledgerAngle/2};}
  function joist(P,D,y){const end=Math.sqrt(D.ro*D.ro-y*y),x0=end-P.L,y0=y-P.jt/2,y1=y+P.jt/2,Q=[[x0,y0]];for(let i=0;i<=12;i++){const v=y0+(y1-y0)*i/12;Q.push([Math.sqrt(D.ro*D.ro-v*v),v]);}Q.push([x0,y1]);return Q;}
  function pieces(P,D){const out=[],pc=(part,tag,geo,stage,explode)=>out.push({part,tag,geos:[geo],at:[0,0,0],stage,explode});
    D.angles.forEach((a,i)=>pc(1,'stud '+(i+1),pr(stud(P,a),0,P.H),1,[0,0,0]));pc(2,'ledger',pr(arc(D.ri,D.ro,-P.ledgerAngle/2,P.ledgerAngle/2),D.zl,D.zl+P.lh),1,[-P.H/2,0,0]);
    [-P.jy,P.jy].forEach((y,i)=>pc(3,'joist '+(i+1),pr(joist(P,D,y),D.zj,D.zj+P.jd),0,[0,0,P.H]));return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    for(const a of D.angles)pg(stud(P,a),'--p3');pg(arc(D.ri,D.ro,-P.ledgerAngle/2,P.ledgerAngle/2),'--p4');for(const y of [-P.jy,P.jy])pg(joist(P,D,y),'--p5');o.push('<text x="15" y="50" font-size="4">Plan: joists sit on ledger; load ↓ ledger → spikes → studs</text>');svg.setAttribute('viewBox','10 -48 155 105');svg.innerHTML=o.join('');}
  const how=['Parallel floor joists meet a round wall at different angles. A curved ledger across the inner stud faces gives their ends a continuous bearing.',
    'Spike the ledger to the three studs at mid-height, then lower the joists onto its top. The joist ends follow the inner stud circle with print clearance; they extend across the ledger’s full radial width.',
    'The outer studs are inset within the 50° coupon envelope so the 40° ledger reaches them. Explode lifts the joists, then draws the ledger toward the tower’s centre; the studs stay.',
    'Studs --p3, ledger --p4 and joists --p5 distinguish the load path. Print the ledger on a broad flat face and each joist on a broad side, leaving its curved end upright; clear elephant foot from the bearing faces.'];
  Atlas.run({title:'Joists on a curved ledger',eyebrow:'design-library / joinery / joists-curved-ledger',blurb:'Two parallel joists with curved ends sit on a ledger spiked across three radial studs.',
    meta:[['Index','A10-38'],['Reference',"☑ descriptive (the session's reading for a balloon frame; A10-33's ledger taken round the curve)"],['Interfaces','joist undersides on ledger top · ledger spiked to stud faces']],how:[...how],
    public:{title:'Joists on a curved ledger',eyebrow:'Moraine Works / joinery / Joists on a curved ledger',blurb:'A ledger follows the round wall and supports the curved ends of straight, parallel joists.',meta:[['Reference',"☑ descriptive — the library's reading, no source checked"]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'10 -48 155 105',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Ledger bearing',P.lt.toFixed(1)+' mm radial width',D.ok?'ok':'warn'],['Assembly order','radial studs · spiked ledger · joists lowered onto top']],
    works:{touch:[['ledger','stud 1'],['ledger','stud 2'],['ledger','stud 3'],['joist 1','ledger'],['joist 2','ledger']]},
    parts:[{n:1,name:'radial studs',tok:'--p3',qty:3,status:'design'},{n:2,name:'curved ledger',tok:'--p4',qty:1,status:'design'},{n:3,name:'parallel joists',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[P.r-P.L/2,0,P.H/2],span:180,theta:-.9,phi:1})});
})();
