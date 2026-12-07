// A7-19 · Coyau feathered onto the rafter's back — the double pitch of the Creole roof: a second rafter (coyau), at a flatter pitch, laid
// on the back of each common rafter some feet inside the wall, its head cut to a long taper (feathered) so its top runs into the rafter's
// top at the break, spiked down, its foot carried on out over the gallery. HABS MO-1105 (the Louis Bolduc House): the data pages,
// "Secondary rafters extend over the gallery giving the characteristic double pitch to the roof"; 1985 sheet 4, the main slope 46½° breaking
// to 22° four feet seven inches inside the wall; 1938 sheet 5, the gallery's rafters and ceiling joists at the rafters' spacing. Load: the
// coyau's share of the gallery roof comes down its head onto the rafter's back (the spikes hold it from sliding down the slope) and its foot
// onto the gallery plate (A6-20's seat), a strut between helping. ⚠ The feather's length follows from the pitches and the depth; the
// spikes and their places are this library's reading (the survey draws none).
// Defaults (mm, a coupon at 1:5): rafter and coyau 20 wide x 25 deep (4 x 5 in), the rafter at 46½°, the coyau at 22¼°; spikes 2 square;
// faces 0.20 apart. Explode: the spikes draw up, the coyau lifts off the rafter's back; the rafter stays.
(function () {
  const A=Atlas,P={w:20,d:25,m1:1.055,m2:0.41,sp:[-12,-30],sw:2,pen:15,clr:.2};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},HS=(n,d)=>{const l=Math.hypot(...n);return [n.map(x=>x/l),d/l];};
  const Xle=a=>HS([1,0,0],a),Xge=a=>HS([-1,0,0],-a),Yle=a=>HS([0,1,0],a),Yge=a=>HS([0,-1,0],-a),Zle=a=>HS([0,0,1],a),Zge=a=>HS([0,0,-1],-a);
  const boxF=(x0,y0,z0,x1,y1,z1)=>{const v=(i,j,k)=>[[x0,x1][i],[y0,y1][j],[z0,z1][k]];return [[v(0,0,0),v(0,1,0),v(1,1,0),v(1,0,0)],[v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)],[v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1)],[v(0,1,0),v(0,1,1),v(1,1,1),v(1,1,0)],[v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],[v(1,0,0),v(1,1,0),v(1,1,1),v(1,0,1)]];};
  function clipF(F,[n,d]){if(F.every(f=>f.every(p=>dot(n,p)-d<=1e-6)))return F;const out=[],cap=[],e=1e-7;
    for(const f of F){const o=[];for(let i=0;i<f.length;i++){const p=f[i],q=f[(i+1)%f.length],a=dot(n,p)-d,b=dot(n,q)-d;if(a<=e)o.push(p);if(Math.abs(a)<=e)cap.push(p);
      if((a<-e&&b>e)||(a>e&&b<-e)){const t=a/(a-b),r=[0,1,2].map(k=>p[k]+t*(q[k]-p[k]));o.push(r);cap.push(r);}}if(o.length>=3)out.push(o);}
    const pts=[];for(const p of cap)if(!pts.some(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+Math.abs(q[2]-p[2])<1e-6))pts.push(p);
    if(pts.length>=3){const c=pts.reduce((s,p)=>s.map((x,k)=>x+p[k]/pts.length),[0,0,0]),u=unit(Math.abs(n[0])<.9?crs(n,[1,0,0]):crs(n,[0,1,0])),v=crs(n,u);
      out.push(pts.map(p=>{const w=sub(p,c);return [Math.atan2(dot(w,v),dot(w,u)),p];}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]));}return out;}
  const G=(bb,pl)=>{let F=boxF(...bb);for(const h of pl){F=clipF(F,h);if(F.length<4)return null;}const pos=[];for(const f of F)for(let i=1;i<f.length-1;i++)pos.push(...f[0],...f[i],...f[i+1]);
    if(!pos.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // y up the slope toward the ridge, z up; both tops pass through the origin, the break; x across (the members' width)
  const top=m=>HS([0,-m,1],0),under=(m,d)=>{const k=Math.sqrt(1+m*m);return HS([0,m,-1],d*k);};   // z <= m·y ; z >= m·y − d·k
  function derive(P){const c=P.clr,k1=Math.sqrt(1+P.m1*P.m1),k2=Math.sqrt(1+P.m2*P.m2),lap=P.d*k2/(P.m1-P.m2);
    const tip=P.sp.map(y=>P.m1*y-P.pen),head=P.sp.map(y=>P.m2*y+4);
    return {c,k1,k2,lap,tip,head,ok:P.sp.every(y=>y<0&&y>-lap+P.sw)};}
  function pieces(P,D){const {c,tip,head}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const w=P.w/2,s=P.sw/2+c,ys=[...P.sp].sort((a,b)=>a-b),bbR=[-w,-120,-200,w,50,80],bbC=[-w,-170,-120,w,0,20];
    const R=[Xge(-w),Xle(w),top(P.m1),under(P.m1,P.d),Yge(-120),Yle(50)],Cy=[top(P.m2),under(P.m2,P.d),[top(P.m1)[0].map(x=>-x),-top(P.m1)[1]-c],Yge(-170),Yle(0)];
    const strips=[[-w,-s],[s,w]],gaps=[[-1e3,ys[0]-s],[ys[0]+s,ys[1]-s],[ys[1]+s,1e3]];
    // the rafter: whole beside the spikes' line; along it, whole between them and below each spike's point
    const rg=[...strips.map(([a,b])=>G(bbR,[...R,Xge(a),Xle(b)])),...gaps.map(([a,b])=>G(bbR,[...R,Xge(-s),Xle(s),Yge(a),Yle(b)])),
      ...ys.map(y=>G(bbR,[...R,Xge(-s),Xle(s),Yge(y-s),Yle(y+s),Zle(P.m1*y-P.pen-c)]))];
    pc(1,'rafter',rg.filter(Boolean),2,[0,0,0]);
    // the coyau: its head feathered onto the rafter's back (it stays above the rafter's top), bored for the spikes
    const cg=[...strips.map(([a,b])=>G(bbC,[...Cy,Xge(Math.max(a,-w)),Xle(b)])),...gaps.map(([a,b])=>G(bbC,[...Cy,Xge(-s),Xle(s),Yge(a),Yle(b)]))];
    pc(2,'coyau',cg.filter(Boolean),1,[0,0,70]);
    ys.forEach((y,i)=>pc(3,`spike ${i+1}`,[box(-P.sw/2,P.sw/2,y-P.sw/2,y+P.sw/2,P.m1*y-P.pen,P.m2*y+4)],0,[0,0,120]));
    return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const r1=y=>P.m1*y,r2=y=>P.m2*y,b1=y=>P.m1*y-P.d*D.k1,b2=y=>P.m2*y-P.d*D.k2,yl=-D.lap;
    pg([[-120,r1(-120)],[50,r1(50)],[50,b1(50)],[-120,b1(-120)]],'--p3');pg([[-170,r2(-170)],[0,0],[yl,r1(yl)],[-170,b2(-170)]],'--p4');
    for(const y of P.sp)pg([[y-1,r1(y)-P.pen],[y+1,r1(y)-P.pen],[y+1,r2(y)+4],[y-1,r2(y)+4]],'--p6');
    o.push(`<text x="-170" y="${-b1(-120)+12}" font-size="5">The rafter at 46½°, the coyau at 22¼° feathered onto its back up to the break, two spikes</text>`);
    svg.setAttribute('viewBox',`-176 -70 236 ${-b1(-120)+90}`);svg.innerHTML=o.join('');}
  const how=['The double pitch of a Creole roof is made by two sets of rafters. The common rafters run from the house\'s plate up to the ridge at the steep pitch; a few feet inside the wall a second rafter — the coyau — is laid on the back of each, at a flatter pitch, and carried out over the gallery to its plate. Its head is cut to a long taper, so its top runs out into the rafter\'s top exactly at the break. The data pages of the survey of the Louis Bolduc House (Ste. Genevieve, about 1792): "Secondary rafters extend over the gallery giving the characteristic double pitch to the roof".',
    'The coyau\'s head bears on the rafter\'s back along the taper; spikes through it hold it from sliding down the slope. Its foot sits on the gallery plate in a bird\'s mouth (A6-20), and a strut from the gallery\'s ceiling joist props it between. The roof boards then run unbroken from the ridge over the break to the gallery\'s eave.',
    'Set out the break line first, level all round the house, and cut every coyau\'s taper from it: the length of the feather follows from the two pitches and the coyau\'s depth (here about 1\'-8"), so a coyau too deep or too shallow moves the break.',
    'Explode draws the spikes up and lifts the coyau off the rafter. The rafter stays.'];
  Atlas.run({title:'Coyau feathered onto the rafter',eyebrow:'design-library / joinery / coyau-feathered-on-rafter',
    blurb:'The Creole roof\'s double pitch: a flatter rafter laid on each common rafter\'s back, its head feathered into it at the break, spiked.',
    meta:[['Index','A7-19'],['Reference','HABS MO-1105 (the Louis Bolduc House): the data pages ("Secondary rafters extend over the gallery"), 1985 sheet 4 (the break 4\'-7" inside the wall)'],['Interfaces','the coyau\'s feathered head on the rafter\'s back · two spikes · its foot on the gallery plate (A6-20)']],
    how:[...how,'Rafter --p3 Overture green PETG; coyau --p4 Overture white PETG; spikes --p6 Anycubic translucent clear PETG. Print both on their sides so the slopes and the feather are in the bed\'s plane.'],
    public:{title:'Coyau feathered onto the rafter',eyebrow:'Moraine Works / joinery / Coyau feathered onto the rafter',
      blurb:'The Creole roof\'s double pitch: a flatter rafter laid on each common rafter\'s back, its head feathered into it at the break, spiked.',
      meta:[['Reference','Historic American Buildings Survey MO-1105 (the Louis Bolduc House, Ste. Genevieve, Missouri): the written data and the 1985 cross section'],['Interfaces','the coyau\'s feathered head on the rafter\'s back · spikes · its foot on the gallery plate']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-176 -70 236 200',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Feather',`${(D.lap/5).toFixed(1)} in along the rafter's back`,D.ok?'ok':'warn'],['Assembly order','rafter · coyau laid on its back · spikes']],
    works:{touch:[['coyau','rafter'],['spike 1','coyau'],['spike 1','rafter'],['spike 2','rafter']]},
    parts:[{n:1,name:'rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'coyau',tok:'--p4',qty:1,status:'design'},{n:3,name:'spikes',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,-50,-20],span:250,theta:-0.25,phi:1.3})});
})();
