// A10-43 · A captain's walk carried level over the rafters ☑ HABS TX-142, sheet 9 (the House of the Seasons): a 4x4 on the 2x6 rafters beside the
// cupola's wall, the walk's floor on it, a boxed curb 1 ft 8 in deep at the walk's edge. Reading it: the 4x4's underside bevelled to the rafters,
// the curb a flat plate on cripples standing on them, the walk's joists level between. Defaults (mm, a coupon at 1:6): rafters 2x6 at 6/12, the
// walk 35 in wide, joists 2x6, boards 3/4 in. Built 2026-10-16 for the House of the Seasons.
(function () {
  const A=Atlas,S=25.4/6,P={clr:.2,pitch:6};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);                                   // a plan polygon, z0..z1
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // a member in a vertical plane: q a polygon in (s, z), s along the plan direction d from o, t thick centred on the line
  const mem=(o,d,q,t)=>A.extrude(A.poly(ccw(q)),t).rotateX(Math.PI/2).translate(0,t/2,0).rotateZ(Math.atan2(d[1],d[0])).translate(o[0],o[1],0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // the lantern's wall line on y = 0, the walk out to y = -wk; the rafters run down the slope toward -y, their tops at z = zt(s), s = -y
  function derive(P){const c=P.clr,p=P.pitch/12,rd=6*S,Dv=rd*Math.sqrt(1+p*p);return {c,p,Dv,rt:2*S,jt:2*S,jd:6*S,wk:35*S,sl:4*S,cw:4*S,ct:2*S,L:48*S,top:10*S,inset:10*S};}
  function pieces(P,D){const {c,p,Dv,rt,jt,jd,wk,sl,cw,ct,L,top,inset}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const zt=s=>top-p*s,xs=[8*S,24*S,40*S],zw=zt(0)+3.5*S+.75*S,zjb=zw-.75*S-jd;   // the walk's joists' tops 3/4 in under the floor
    pc(1,'rafters',xs.map(x=>mem([x,0],[0,-1],[[0,zt(0)-Dv],[wk+12*S,zt(wk+12*S)-Dv],[wk+12*S,zt(wk+12*S)],[0,zt(0)]],rt)),5,[0,0,0]);
    // the 4x4: its underside bevelled to the rafters, where their top is a 4x4 under the joists
    const sS=(top-(zjb-c-sl))/p,q=[[sS,zt(sS)+c],[sS+sl,zt(sS+sl)+c],[sS+sl,zjb-c],[sS,zjb-c]];
    const alongX=(qq,x0,x1)=>A.extrude(A.poly(ccw(qq)),x1-x0).applyMatrix4(new THREE.Matrix4().set(0,0,1,x0,1,0,0,0,0,1,0,0,0,0,0,1));   // a section in (y, z), x0..x1
    pc(2,'walk sleeper, a 4x4 bevelled to the rafters',[alongX(q.map(([s,z])=>[-s,z]),0,L)],3,[0,0,.6*L]);
    // the curb plate at the walk's edge on cripples standing on the rafters
    const zc1=zjb-c,zc0=zc1-ct,sm=wk-cw/2,cg=[box(0,-wk,zc0,L,-wk+cw,zc1)];
    for(const x of xs)cg.push(alongX([[-(sm-cw/2),zt(sm-cw/2)+c],[-(sm+cw/2),zt(sm+cw/2)+c],[-(sm+cw/2),zc0-c],[-(sm-cw/2),zc0-c]],x-S,x+S));
    pc(3,'curb plate on cripples',cg,2,[0,-.5*L,.8*L]);
    pc(4,'walk joists, level',[16*S,32*S].map(x=>box(x-jt/2,-wk,zjb,x+jt/2,-inset,zjb+jd)),1,[0,0,1.1*L]);
    pc(5,'walk boards',[box(0,-wk,zjb+jd+c/2,L,-inset+6*S,zw)],0,[0,0,1.5*L]);
    return out;}
  function elevation(svg,P,D){const {c,p,Dv,jd,wk,sl,cw,ct,top,inset}=D,o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    const zt=s=>top-p*s,zw=zt(0)+4.25*S,zjb=zw-.75*S-jd,sS=(top-(zjb-c-sl))/p;
    pg([[0,zt(0)-Dv],[-(wk+12*S),zt(wk+12*S)-Dv],[-(wk+12*S),zt(wk+12*S)],[0,zt(0)]],'--p3');
    pg([[-sS,zt(sS)+c],[-(sS+sl),zt(sS+sl)+c],[-(sS+sl),zjb-c],[-sS,zjb-c]],'--p4');
    pg([[-wk,zjb-c-ct],[-wk+cw,zjb-c-ct],[-wk+cw,zjb-c],[-wk,zjb-c]],'--p5');pg([[-wk,zjb],[-inset,zjb],[-inset,zjb+jd],[-wk,zjb+jd]],'--p6');
    o.push(`<text x="-170" y="${(-zt(wk)+30).toFixed(0)}" font-size="5">Section: the walk level over the sloping rafters — the 4x4 near the lantern, the curb at the edge</text>`);
    svg.setAttribute('viewBox',`-180 ${(-zw-20).toFixed(0)} 220 ${(zw-zt(wk+12*S)+Dv+50).toFixed(0)}`);svg.innerHTML=o.join('');}
  const readouts=(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Pitch',P.pitch+'/12','ok'],['Walk','level, '+(D.wk/S).toFixed(0)+' in wide over the roof','ok']];
  const how=['A captain\'s walk is a level deck round a lantern, built over the roof\'s sloping rafters rather than in place of them. The House of the Seasons\' drawing shows it: a 4x4 laid on the rafters close to the lantern\'s wall, the walk\'s floor carried level on it, and a boxed curb at the walk\'s edge dropping to the roof.',
    'Here the 4x4\'s underside is bevelled to the rafters\' slope, the curb is a flat plate on short cripples standing on the rafters, and the walk\'s joists run level between the two, parallel to the rafters below them. The roof\'s covering runs on under the walk; the curb\'s boards close the gap at its edge.',
    'Explode lifts the boards, the joists, the curb and the sleeper off the rafters.'];

  Atlas.run({title:"Captain’s walk on the rafters: a sleeper and a curb",eyebrow:'design-library / joinery / walk-on-rafters',blurb:"A captain's walk built level over a sloping roof: a 4x4 bevelled onto the rafters near the lantern, a curb plate on cripples at the walk's edge, the joists level between.",
    meta:[['Index','A10-43'],['Reference',"\u2611 HABS TX-142, sheet 9 (the House of the Seasons, 1966): the 4x4 on the rafters, the walk's floor on it, the boxed curb"],['Interfaces',"sleeper bevelled to the rafters \u00b7 curb on cripples \u00b7 joists level on both \u00b7 boards"]],
    how:[...how,"Rafters --p3 Overture green PETG; sleeper --p4 Overture white PETG; curb and cripples --p5 Overture red PETG; joists --p6 Anycubic translucent clear PETG; boards --p7 Anycubic translucent grey PETG."],
    public:{title:"Captain’s walk on the rafters",eyebrow:'Moraine Works / joinery / '+"Captain’s walk on the rafters",blurb:"A captain's walk built level over a sloping roof: a 4x4 bevelled onto the rafters near the lantern, a curb plate on cripples at the walk's edge, the joists level between.",meta:[['Reference',"\u2611 HABS TX-142, sheet 9 (the House of the Seasons, 1966): the 4x4 on the rafters, the walk's floor on it, the boxed curb"],['Interfaces',"sleeper bevelled to the rafters \u00b7 curb on cripples \u00b7 joists level on both \u00b7 boards"]],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:"-180 -200 220 260",readouts,works:{touch:[["walk sleeper", "rafters"], ["curb plate", "rafters"], ["walk joists", "walk sleeper"], ["walk joists", "curb plate"], ["walk boards", "walk joists"]]},parts:[{"n": 1, "name": "rafters", "tok": "--p3", "qty": 3, "status": "design"}, {"n": 2, "name": "walk sleeper", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "curb plate on cripples", "tok": "--p5", "qty": 4, "status": "design"}, {"n": 4, "name": "walk joists", "tok": "--p6", "qty": 2, "status": "design"}, {"n": 5, "name": "walk boards", "tok": "--p7", "qty": 1, "status": "design"}],view:(P,D)=>({center:[100,-90,20],span:420,theta:-1.0,phi:1.1})});
})();
