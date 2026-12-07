// A10-41 · Parapet studs on the plate between the ceiling joists, the rafters' feet on a gutter sleeper ☑ HABS TX-142, sheet 8 (the House of the
// Seasons): the wall carried up as a band over the cornice, a box gutter behind it, the roof starting inside it. Reading it in a balloon frame:
// the ceiling joists run out over the plate to the wall's face; short studs stand on the plate between their ends and carry a cap; the rafters
// stop short of the wall, each foot cut plumb at the gutter's inner edge and seated with a bird's mouth on a sleeper laid on the ceiling joists.
// Defaults (mm, a coupon at 1:6): studs and plate 2x4, joists 2x10, the sleeper 4x6 ripped, the rafter 2x6 at 6/12, the parapet 2 ft 10 in.
// Built 2026-10-16 for the House of the Seasons (assemblies/seasons-house/).
(function () {
  const A=Atlas,S=25.4/6,P={clr:.2,pitch:6};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);                                   // a plan polygon, z0..z1
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // a member in a vertical plane: q a polygon in (s, z), s along the plan direction d from o, t thick centred on the line
  const mem=(o,d,q,t)=>A.extrude(A.poly(ccw(q)),t).rotateX(Math.PI/2).translate(0,t/2,0).rotateZ(Math.atan2(d[1],d[0])).translate(o[0],o[1],0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // the wall runs along x, its outer face on y = 0, the house at +y; the plate's top at z = 0
  function derive(P){const c=P.clr,p=P.pitch/12,rd=6*S,D=rd*Math.sqrt(1+p*p);return {c,p,D,st:2*S,sd:4*S,jt:2*S,jd:10*S,L:40*S,g:9*S,sw:4*S,H:34.5*S,run:22*S};}
  function pieces(P,D){const {c,p,st,sd,jt,jd,L,g,sw,H,run}=D,Dv=D.D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const xs=[4*S,20*S,36*S],js=xs.map(x=>x+st/2+c+jt/2);
    pc(1,'wall studs',xs.map(x=>box(x-st/2,0,-40*S,x+st/2,sd,-st-c)),6,[0,-1.2*L,0]);
    pc(2,'plate',[box(0,0,-st,L,sd,0)],5,[0,0,.25*L]);
    pc(3,'ceiling joists on the plate',js.map(x=>box(x-jt/2,c,c,x+jt/2,40*S,c+jd)),4,[0,0,.55*L]);
    const ps=xs.map(x=>x+8*S);pc(4,'parapet studs between the joists\' ends',ps.filter(x=>x<L-st).map(x=>box(x-st/2,0,c,x+st/2,sd,H)),2,[0,-.8*L,.9*L]);
    pc(5,'parapet cap',[box(0,0,H+c,L,sd,H+c+st)],1,[0,0,1.5*L]);
    const zt=c+jd,seat=zt+5.5*S;pc(6,'gutter sleeper',[box(0,g,zt+c,L,g+sw,seat)],3,[0,0,.8*L]);
    // the rafter: its foot plumb at the gutter line, a level seat on the sleeper, rising inward
    const z0=seat-p*sw,q=[[0,seat],[sw,seat],[run,z0+p*run],[run,z0+p*run+Dv],[0,z0+Dv]];pc(7,'rafter seated on the sleeper',[mem([28*S,g+c],[0,1],q,2*S)],0,[0,.3*L,1.2*L]);
    return out;}
  function elevation(svg,P,D){const {c,p,st,sd,jd,g,sw,H,run}=D,Dv=D.D,o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    pg([[0,-50],[sd,-50],[sd,-st-c],[0,-st-c]],'--p4');pg([[0,-st],[sd,-st],[sd,0],[0,0]],'--p5');pg([[c,c],[45*S,c],[45*S,c+jd],[c,c+jd]],'--p3');
    pg([[0,c+jd+c],[sd,c+jd+c],[sd,H],[0,H]],'--p4');pg([[0,H+c],[sd,H+c],[sd,H+c+st],[0,H+c+st]],'--p5');
    const zt=c+jd,seat=zt+5.5*S,z0=seat-p*sw;pg([[g,zt+c],[g+sw,zt+c],[g+sw,seat],[g,seat]],'--p1');pg([[g+c,seat],[g+sw,seat],[g+run,z0+p*run],[g+run,z0+p*run+Dv],[g+c,z0+Dv]],'--p6');
    o.push(`<text x="0" y="22" font-size="5">Section: the parapet stud on the plate (beside the joist, behind it), the gutter between it and the sleeper</text>`);
    svg.setAttribute('viewBox','-10 -170 210 200');svg.innerHTML=o.join('');}
  const readouts=(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Pitch',P.pitch+'/12','ok'],['Gutter','between the parapet and the sleeper, '+(D.g/S-4).toFixed(0)+' in clear','ok']];
  const how=['An Italianate house hides its eaves: the wall is carried up past the roof\'s foot as a parapet with a box gutter behind it, so from the street the roof is out of sight. In a balloon frame the parapet\'s studs stand on the wall\'s plate in the spaces between the ceiling joists, which run out over the plate to the wall\'s face, and a cap ties their heads.',
    'The rafters do not reach the wall. Each one\'s foot is cut plumb at the gutter\'s inner edge and seated with a bird\'s mouth on a sleeper laid on the ceiling joists, and the gutter\'s boards are laid between the sleeper and the parapet. The roof\'s thrust stays inside the ceiling, which ties it.',
    'Explode lifts the rafter, the cap, the parapet studs, the sleeper, the ceiling joists and the plate in turn; the wall\'s studs go out.'];

  Atlas.run({title:"Parapet on the plate, the rafters’ feet on a gutter sleeper",eyebrow:'design-library / joinery / parapet-gutter-sleeper',blurb:"A hidden gutter behind a parapet: short studs on the plate between the ceiling joists' ends, capped; the rafters' feet seated on a sleeper on the joists, the gutter between.",
    meta:[['Index','A10-41'],['Reference',"\u2611 HABS TX-142, sheet 8 (the House of the Seasons, 1966): the parapet band, the box gutter behind it, the roof starting inside the wall"],['Interfaces',"parapet studs on the plate \u00b7 cap on them \u00b7 joists over the plate \u00b7 rafter seated on the sleeper"]],
    how:[...how,"Wall studs --p4 Overture white PETG; plate --p5 Overture red PETG; ceiling joists --p3 Overture green PETG; parapet studs --p7 Anycubic translucent grey PETG; cap --p9 any contrasting PETG; sleeper --p1 Anycubic translucent purple PETG; rafter --p6 Anycubic translucent clear PETG."],
    public:{title:"Parapet and gutter sleeper",eyebrow:'Moraine Works / joinery / '+"Parapet and gutter sleeper",blurb:"A hidden gutter behind a parapet: short studs on the plate between the ceiling joists' ends, capped; the rafters' feet seated on a sleeper on the joists, the gutter between.",meta:[['Reference',"\u2611 HABS TX-142, sheet 8 (the House of the Seasons, 1966): the parapet band, the box gutter behind it, the roof starting inside the wall"],['Interfaces',"parapet studs on the plate \u00b7 cap on them \u00b7 joists over the plate \u00b7 rafter seated on the sleeper"]],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:"-10 -170 210 200",readouts,works:{touch:[["plate", "wall studs"], ["ceiling joists", "plate"], ["parapet studs", "plate"], ["parapet cap", "parapet studs"], ["gutter sleeper", "ceiling joists"], ["rafter", "gutter sleeper"]]},parts:[{"n": 1, "name": "wall studs", "tok": "--p4", "qty": 3, "status": "design"}, {"n": 2, "name": "plate", "tok": "--p5", "qty": 1, "status": "design"}, {"n": 3, "name": "ceiling joists", "tok": "--p3", "qty": 3, "status": "design"}, {"n": 4, "name": "parapet studs", "tok": "--p7", "qty": 2, "status": "design"}, {"n": 5, "name": "parapet cap", "tok": "--p9", "qty": 1, "status": "design"}, {"n": 6, "name": "gutter sleeper", "tok": "--p1", "qty": 1, "status": "design"}, {"n": 7, "name": "rafter", "tok": "--p6", "qty": 1, "status": "design"}],view:(P,D)=>({center:[85,60,40],span:420,theta:-2.0,phi:1.15})});
})();
