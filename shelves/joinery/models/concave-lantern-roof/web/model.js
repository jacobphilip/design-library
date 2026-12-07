// A10-44 · A concave pyramid roof framed with curved hips and rafters to a king post, its base inside the walls on the ceiling joists ☑ HABS TX-142,
// sheet 9 (the House of the Seasons): the cupola's concave pyramidal roof rising 3 ft 11 in from a base about 10 ft 7 in square, tangent to the
// cornice's flat top inside the wall line, three 2x10s cut at the cornice's top; the rafters and king post are not drawn. The usual way, estimated:
// four hips from the base's corners to a king post on the middle ceiling joist that carries the finial, a common and jacks on each face, every
// member sawn to the curve from a wide plank, its foot sawn flat on the ceiling joists. Defaults (mm, a coupon at 1:6, one quarter): height
// ∝ (distance in)^2.5. Built 2026-10-16, corrected the same day (the base had been put at the cornice's outer edge), for the House of the Seasons.
(function () {
  const A=Atlas,S=25.4/6,P={clr:.2,pow:2.5};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);                                   // a plan polygon, z0..z1
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // a member in a vertical plane: q a polygon in (s, z), s along the plan direction d from o, t thick centred on the line
  const mem=(o,d,q,t)=>A.extrude(A.poly(ccw(q)),t).rotateX(Math.PI/2).translate(0,t/2,0).rotateZ(Math.atan2(d[1],d[0])).translate(o[0],o[1],0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // a quarter of the roof: the king post at the origin, the base's corner at (R, R), the east face's base on x = R; the ceiling joists
  // at the cornice's top run along x with their tops at z = 0, and every rafter's foot is sawn flat on them
  function derive(P){const c=P.clr,R=63.5*S,foot=2*S,H=45*S,n=P.pow,dep=6*S,zt=d=>foot+H*Math.pow(Math.max(0,d)/R,n),sl=d=>H*n*Math.pow(Math.max(1e-6,d)/R,n-1)/R;return {c,R,H,n,dep,zt,sl,kp:6*S,rt:2*S,jd:10*S,ys:[0,25.33*S,50.67*S],L:81*S};}
  function pieces(P,D){const {c,R,dep,zt,sl,kp,rt,jd,ys,L}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const prof=(d0,d1,f=1,dd=dep)=>{const t=[],b=[];for(let k=0;k<=16;k++){const d=d0+(d1-d0)*k/16,s=sl(d)/f;t.push([d*f,zt(d)]);b.push([d*f,Math.max(c,zt(d)-dd*Math.sqrt(1+s*s*f*f))]);}return [...b,...t.reverse()];};
    pc(1,'ceiling joists at the cornice\'s top',ys.map(y=>box(-kp/2-4*S,y-rt/2,-jd,L,y+rt/2,0)),4,[0,0,0]);
    pc(2,'king post on the middle joist',[box(-kp/2,-kp/2,c,kp/2,kp/2,zt(R)+12*S)],3,[0,0,1.6*R]);
    const l=(R-kp/2)*Math.SQRT2-c,hq=[];{const t=[],b=[];for(let k=0;k<=16;k++){const s=l*k/16,d=s/Math.SQRT2,g=sl(d)/Math.SQRT2;t.push([s,zt(d)]);b.push([s,Math.max(c,zt(d)-dep*Math.sqrt(1+2*g*g))]);}hq.push(...b,...t.reverse());}
    pc(3,'hip, curved, sawn from a plank',[mem([R,R],[-Math.SQRT1_2,-Math.SQRT1_2],hq,2*S)],1,[.4*R,.4*R,1.1*R]);
    // the east face's common on the middle joist to the king post, and two jacks on the joists cut to the hip
    const g=[];g.push(mem([R,0],[-1,0],prof(0,R-kp/2-c),rt));
    for(const y of ys.slice(1)){const dEnd=R-y-(S+c)*Math.SQRT2-rt/2;g.push(mem([R,y],[-1,0],prof(0,dEnd),rt));}
    pc(4,'common and jack rafters, curved',g,0,[.8*R,0,.9*R]);
    return out;}
  function elevation(svg,P,D){const {R,dep,zt,sl,jd,c,L}=D,o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    const t=[],b=[];for(let k=0;k<=24;k++){const d=R*k/24,s=sl(d);t.push([R-d,zt(d)]);b.push([R-d,Math.max(c,zt(d)-dep*Math.sqrt(1+s*s))]);}pg([...b,...t.reverse()],'--p6');
    pg([[0,-jd],[L,-jd],[L,0],[0,0]],'--p5');
    o.push(`<text x="0" y="${(jd+30).toFixed(0)}" font-size="6">Section: the curved rafter from its foot on the ceiling joists, inside the wall line, to the king post</text>`);
    svg.setAttribute('viewBox',`-30 ${(-zt(R)-60).toFixed(0)} ${(L+60).toFixed(0)} ${(zt(R)+jd+110).toFixed(0)}`);svg.innerHTML=o.join('');}
  const readouts=(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Rise',((D.H/S)+2).toFixed(0)+' in over a base '+(2*D.R/S/12).toFixed(1)+' ft square','ok'],['Curve','height ∝ (distance in)^'+P.pow+', level at the base','ok']];
  const how=['A concave pyramid roof — a bell turned inside out — rises steeply to a point and flattens to level at its base. It is framed like a hipped roof with curved members: four hips from the base\'s corners to a king post at the centre that carries the finial, and on each face a common rafter to the king post and jacks cut to the hips, every one sawn to the same curve from a wide plank, its foot sawn flat where it lies on the ceiling joists.',
    'At the House of the Seasons the lantern\'s roof rises 3 ft 11 in from a base about 10 ft 7 in square that sits INSIDE the walls, on the flat top of the bracketed cornice; its drawing (sheet 9) cuts three 2x10s at the cornice\'s top, the ceiling\'s joists, which carry it. The rafters\' layout and the king post are not drawn, so this is the usual way, estimated.',
    'Explode lifts the rafters, then the hip, then the king post off the joists.'];

  Atlas.run({title:"Concave lantern roof: curved hips and rafters to a king post",eyebrow:'design-library / joinery / concave-lantern-roof',blurb:"A lantern's concave pyramid roof: curved hips from the base's corners to a king post that carries the finial, curved commons and jacks between, each sawn from a plank, their feet flat on the ceiling joists inside the walls.",
    meta:[['Index','A10-44'],['Reference',"\u2611 the roof's base and curve from HABS TX-142, sheet 9; \u26a0 the rafters and king post are not drawn \u2014 the usual way, estimated"],['Interfaces',"feet sawn flat on the ceiling joists \u00b7 hips butted to the king post \u00b7 jacks to the hips"]],
    how:[...how,"Ceiling joists --p5 Overture red PETG; king post --p4 Overture white PETG; hip --p1 Anycubic translucent purple PETG; rafters --p6 Anycubic translucent clear PETG."],
    public:{title:"Concave lantern roof",eyebrow:'Moraine Works / joinery / '+"Concave lantern roof",blurb:"A lantern's concave pyramid roof: curved hips from the base's corners to a king post that carries the finial, curved commons and jacks between, each sawn from a plank, their feet flat on the ceiling joists inside the walls.",meta:[['Reference',"\u2611 the roof's base and curve from HABS TX-142, sheet 9; \u26a0 the rafters and king post are not drawn \u2014 the usual way, estimated"],['Interfaces',"feet sawn flat on the ceiling joists \u00b7 hips butted to the king post \u00b7 jacks to the hips"]],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:"-30 -260 400 330",readouts,works:{touch:[["common and jack rafters", "ceiling joists"], ["common and jack rafters", "king post"], ["hip", "king post"], ["hip", "ceiling joists"], ["king post", "ceiling joists"]]},parts:[{"n": 1, "name": "ceiling joists", "tok": "--p5", "qty": 3, "status": "design"}, {"n": 2, "name": "king post", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "hip", "tok": "--p1", "qty": 1, "status": "design"}, {"n": 4, "name": "common and jack rafters", "tok": "--p6", "qty": 3, "status": "design"}],view:(P,D)=>({center:[140,140,60],span:520,theta:.75,phi:1.1})});
})();
