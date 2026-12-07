// A10-39 · Roof framed against a round tower
// Reference: ☑ descriptive (the session's reading; no source checked)
// Reading it: two jack ends and the diagonal hip butt to an exterior curved header spiked across four continuing tower studs.
// Load: the cut roof members transfer downward load through their end spikes to the header, then through its spikes into the studs.
// Defaults (mm, a coupon at 1:6): studs 7 x 15 x 110; header 7 x 23 on edge; jacks 7 x 23 at 12 in 12; hip 7 x 30 at 9 in 12.
// Coupon radius 120 at the studs' outer-face centres, reduced from the scaled 229 mm of a 9 ft tower; a quarter circle only, clr 0.20.
// Header clears the square studs' outer corners; curved plumb roof ends use 24 narrow profile extrusions across each 7 mm width.
// This stepped curve approximation adds less than 0.01 mm to the head clearance; the upper and lower roof faces remain planar.
// Explode is rigid motion: jacks and hip radially outward (stage 0), header outward on the diagonal (1); studs stay.
// Built 2026-10-16 for the Hinckley House's turret (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={r:120,sd:15,st:7,H:110,ht:7,hh:23,rt:7,rh:23,hipDepth:30,pitch:12,hipPitch:9,L:40,rise:8,angle:90,studInset:7.5,jackAngle:22.5,slices:24,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0),rad=a=>a*Math.PI/180,rot=(Q,a)=>Q.map(([x,y])=>[x*Math.cos(rad(a))-y*Math.sin(rad(a)),x*Math.sin(rad(a))+y*Math.cos(rad(a))]);
  const arc=(ri,ro,a,b)=>{const n=Math.max(12,Math.ceil((b-a)*2)),q=[];for(let i=0;i<=n;i++){const t=rad(a+(b-a)*i/n);q.push([ro*Math.cos(t),ro*Math.sin(t)]);}for(let i=n;i>=0;i--){const t=rad(a+(b-a)*i/n);q.push([ri*Math.cos(t),ri*Math.sin(t)]);}return q;};
  const stud=(P,a)=>rot([[P.r-P.sd,-P.st/2],[P.r,-P.st/2],[P.r,P.st/2],[P.r-P.sd,P.st/2]],a);
  function derive(P){const n=Math.max(12,Math.ceil(P.angle*2)),ri=(Math.hypot(P.r,P.st/2)+P.clr)/Math.cos(rad(P.angle/n)/2),zh=(P.H-P.hh)/2;return {c:P.clr,ri,ro:ri+P.ht,zh,top:zh+P.hh+P.rise,studs:Array.from({length:4},(_,i)=>P.studInset+i*(P.angle-2*P.studInset)/3),angles:[P.jackAngle,P.angle-P.jackAngle,P.angle/2],ok:P.rise<P.hh};}
  // Each contiguous strip is a genuine side-profile extrusion: plumb end, planar sloped top and bottom; no mesh deformation.
  function member(P,D,pitch,depth,a){const p=pitch/12,d=depth*Math.sqrt(1+p*p),R=D.ro+D.c,geos=[],end=D.ro+P.L,t=x=>D.top-p*(x-D.ro);
    for(let i=0;i<P.slices;i++){const y0=-P.rt/2+P.rt*i/P.slices,y1=-P.rt/2+P.rt*(i+1)/P.slices,near=y0*y1<=0?0:Math.min(Math.abs(y0),Math.abs(y1)),x=Math.sqrt(R*R-near*near),Q=[[x,t(x)-d],[end,t(end)-d],[end,t(end)],[x,t(x)]];
      geos.push(pr(Q,-y1,-y0).rotateX(Math.PI/2).rotateZ(rad(a)));}return geos;}
  function pieces(P,D){const out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    D.studs.forEach((a,i)=>pc(1,'stud '+(i+1),[pr(stud(P,a),0,P.H)],1,[0,0,0]));pc(2,'header',[pr(arc(D.ri,D.ro,0,P.angle),D.zh,D.zh+P.hh)],1,[P.H/Math.sqrt(2),P.H/Math.sqrt(2),0]);
    D.angles.forEach((a,i)=>pc(i===2?4:3,i===2?'hip':'jack '+(i+1),member(P,D,i===2?P.hipPitch:P.pitch,i===2?P.hipDepth:P.rh,a),0,[P.H*Math.cos(rad(a)),P.H*Math.sin(rad(a)),0]));return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    for(const a of D.studs)pg(stud(P,a),'--p3');pg(arc(D.ri,D.ro,0,P.angle),'--p4');D.angles.forEach((a,i)=>{const R=D.ro+D.c,Q=[[D.ro+P.L,-P.rt/2],[D.ro+P.L,P.rt/2]];for(let j=0;j<=P.slices;j++){const y=P.rt/2-P.rt*j/P.slices;Q.push([Math.sqrt(R*R-y*y),y]);}pg(rot(Q,a),i===2?'--p6':'--p5');});
    o.push('<text x="0" y="12" font-size="4">Plan: roof ends ↓ spikes → curved header → tower studs</text>');svg.setAttribute('viewBox','-5 -175 195 195');svg.innerHTML=o.join('');}
  const how=['Where a roof meets a rising round tower, its cut rafters and hip terminate at a curved header across the tower’s outer stud faces.',
    'Spike the header to the continuing studs, then fit the plumb, curved roof ends against its outside. These ends transfer vertical load through fastenings; they do not sit on top of the header.',
    'The jacks slope at 12 in 12; the diagonal hip slopes at 9 in 12. Narrow profile strips approximate each curved end while keeping its upper and lower faces on the correct roof planes.',
    'Explode withdraws the roof ends radially, then moves the header away on the diagonal. Studs --p3, header --p4, jacks --p5 and hip --p6 show which pieces carry each connection.',
    'Print the header flat on its lower edge face and the studs and roof members on broad side faces. Clean the fine steps at the curved heads without rounding away the bearing line.'];
  Atlas.run({title:'Roof framed against a round tower',eyebrow:'design-library / joinery / roof-against-tower',blurb:'Two jacks and a diagonal hip end against a curved exterior header across four continuing tower studs.',
    meta:[['Index','A10-39'],['Reference',"☑ descriptive (the session's reading; no source checked)"],['Interfaces','curved plumb ends spiked to header · header spiked to outer stud faces']],how:[...how],
    public:{title:'Roof against a round tower',eyebrow:'Moraine Works / joinery / Roof against a round tower',blurb:'A curved header transfers the cut roof members’ loads into the tower’s continuing studs.',meta:[['Reference',"☑ descriptive — the library's reading, no source checked"]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'-5 -175 195 195',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm (curve sampled)','ok'],['Jack / hip pitch',P.pitch+' in 12 / '+P.hipPitch+' in 12',D.ok?'ok':'warn'],['Assembly order','tower studs · exterior header · jacks and hip spiked to header']],
    works:{touch:[['header','stud 1'],['header','stud 2'],['header','stud 3'],['header','stud 4'],['jack 1','header'],['jack 2','header'],['hip','header']]},
    parts:[{n:1,name:'tower studs',tok:'--p3',qty:4,status:'design'},{n:2,name:'curved header',tok:'--p4',qty:1,status:'design'},{n:3,name:'jack rafters',tok:'--p5',qty:2,status:'design'},{n:4,name:'hip end',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[P.r/1.5,P.r/1.5,P.H/2],span:250,theta:-.8,phi:1})});
})();
