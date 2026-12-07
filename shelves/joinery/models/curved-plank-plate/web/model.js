// A10-34 · Curved plate built up from plank segments
// Reference: ☑ descriptive (the session's reading of how a balloon-framed round tower's sills and plates were got out of plank; no source checked)
// Reading it: short arcs sawn from 2x12 plank, doubled and spiked with broken joints; the lower joints stand over studs.
// Choice: three upper pieces of 15°/30°/45° keep both internal joints offset 15° while retaining the Print column's three pieces.
// Load: the upper layer ties the lower joints; downward bearing passes through the lower layer into the two studs.
// Defaults (mm, a coupon at 1:6): 7 x 48 plank stock cut to a 15-wide arc, 7 thick; studs 7 x 15 x 40; clr 0.20 per face.
// Coupon radius 120 at the studs' outer faces, reduced from the 229 mm scaled radius of a 9 ft tower; a quarter circle only.
// Explode is rigid motion: upper segments lift (stage 0), lower segments lift (1); the studs stay.
// Built 2026-10-16 for the Hinckley House's turret (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={r:120,w:15,pt:7,stock:48,st:7,H:40,angle:90,segment:30,offset:15,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  const rad=a=>a*Math.PI/180,rot=(Q,a)=>Q.map(([x,y])=>[x*Math.cos(rad(a))-y*Math.sin(rad(a)),x*Math.sin(rad(a))+y*Math.cos(rad(a))]);
  const arc=(ri,ro,a,b)=>{const n=Math.max(12,Math.ceil((b-a)*2)),q=[];for(let i=0;i<=n;i++){const t=rad(a+(b-a)*i/n);q.push([ro*Math.cos(t),ro*Math.sin(t)]);}for(let i=n;i>=0;i--){const t=rad(a+(b-a)*i/n);q.push([ri*Math.cos(t),ri*Math.sin(t)]);}return q;};
  function derive(P){return {c:P.clr,zl:P.H+P.clr,zu:P.H+P.pt+2*P.clr,lower:[0,P.segment,2*P.segment,P.angle],upper:[0,P.offset,P.segment+P.offset,P.angle],ok:P.w+P.r*(1-Math.cos(rad((P.angle-P.segment-P.offset)/2)))<P.stock};}
  function segment(P,B,i){let q=arc(P.r-P.w,P.r,B[i],B[i+1]);if(i)q=clip(q,Math.sin(rad(B[i])),-Math.cos(rad(B[i])),-P.clr/2);if(i<2)q=clip(q,-Math.sin(rad(B[i+1])),Math.cos(rad(B[i+1])),-P.clr/2);return q;}
  const stud=(P,a)=>rot([[P.r-P.w,-P.st/2],[P.r,-P.st/2],[P.r,P.st/2],[P.r-P.w,P.st/2]],a);
  function pieces(P,D){const out=[],pc=(part,tag,geo,stage,explode)=>out.push({part,tag,geos:[geo],at:[0,0,0],stage,explode});
    [P.segment,2*P.segment].forEach((a,i)=>pc(1,'stud '+(i+1),pr(stud(P,a),0,P.H),1,[0,0,0]));
    for(let i=0;i<3;i++){pc(2,'lower '+(i+1),pr(segment(P,D.lower,i),D.zl,D.zl+P.pt),1,[0,0,P.H]);pc(3,'upper '+(i+1),pr(segment(P,D.upper,i),D.zu,D.zu+P.pt),0,[0,0,2*P.H]);}return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".4"${d?' stroke-dasharray="2 1"':''}/>`);
    for(let i=0;i<3;i++)pg(segment(P,D.lower,i),'--p4');for(const a of [P.segment,2*P.segment])pg(stud(P,a),'--p3');for(let i=0;i<3;i++)pg(segment(P,D.upper,i),null,1);
    o.push('<text x="4" y="12" font-size="4">Plan: upper joints dashed; load ↓ through lower joints into studs</text>');svg.setAttribute('viewBox','-5 -127 150 145');svg.innerHTML=o.join('');}
  const how=['A round wall needs a curved bearing and tie. Short pieces cut from plank make the curve without bending the stock.',
    'Set the lower joints over the studs, lay the upper pieces across those joints, and spike the layers together. This coupon keeps three pieces in each layer; the upper end piece spans 45°.',
    'Explode lifts the upper layer first, then the lower layer. The two studs stay. Downward load bears through the layers into the studs; spikes tie the segments together.',
    'Studs use --p3, lower segments --p4 and upper segments --p5 so the broken joints remain visible. Print the arcs flat and the studs on a broad side; remove elephant foot at every mating face.'];
  Atlas.run({title:'Curved plate built up from plank segments',eyebrow:'design-library / joinery / curved-plank-plate',
    blurb:'Two layers of curved plank segments tie a quarter of a round wall, with broken joints and two studs beneath the lower joints.',
    meta:[['Index','A10-34'],['Reference',"☑ descriptive (the session's reading of how a balloon-framed round tower's sills and plates were got out of plank; no source checked)"],['Coupon','1:6 stock · radius 120 mm · three segments per layer']],how:[...how],
    public:{title:'Curved plank plate',eyebrow:'Moraine Works / joinery / Curved plank plate',blurb:'A doubled curved plate with its joints staggered over two supporting studs.',
      meta:[['Reference',"☑ descriptive — the library's reading, no source checked"]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'-5 -127 150 145',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Broken joints',P.offset+'° offset · upper 15° / 30° / 45°',D.ok?'ok':'warn'],['Assembly order','studs · lower segments · upper segments']],
    works:{touch:[['stud 1','lower 1'],['stud 1','lower 2'],['stud 2','lower 2'],['stud 2','lower 3'],['lower 1','lower 2'],['lower 2','lower 3'],['upper 1','upper 2'],['upper 2','upper 3'],['upper 1','lower 1'],['upper 2','lower 1'],['upper 2','lower 2'],['upper 3','lower 2'],['upper 3','lower 3']]},
    parts:[{n:1,name:'studs',tok:'--p3',qty:2,status:'design'},{n:2,name:'lower segments',tok:'--p4',qty:3,status:'design'},{n:3,name:'upper segments',tok:'--p5',qty:3,status:'design'}],
    view:(P,D)=>({center:[P.r/2,P.r/2,D.zu/2],span:210,theta:-.8,phi:1})});
})();
