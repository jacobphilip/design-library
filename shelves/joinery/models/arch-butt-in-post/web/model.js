// A10-61 · A single plank butted inside a crossing pair's space, the pair as its fish plates — Shawver, Plank Frame Barn Construction
// (1904), p. 32: supports "so long that they have to be spliced. While this is easily done in the case of posts, it is not so readily
// performed with supports, and, when so done, it will not present as attractive an appearance"; Fig. 2: two bolt dots where the arch
// crosses the purlin post. The book draws no splice in a support: putting the butt inside the post is this library's answer.
// Shown with the post upright: a stub of the purlin post (two 2x8s, 2 in apart) and the arch (one 2x6) crossing it at 29° (the barn's
// 47° arch on its 76° post), in two lengths butted square on the post's centre line, a ½-in bolt 3½ in either side of the butt through
// plank, arch and plank. sc = 2 mm/in. Load: the arch's thrust crosses the butt in bearing; the bolts in double shear hold the two lengths
// in line between the post's planks. Explode: the bolts out +x, the near plank off +x, the arch's lengths out along their own line.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2,t:2,w:8,sp:2,d:6,H:36,cross:29,Ls:20,bo:3.5,br:.25,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yzH=(q,holes,x0,x1)=>{const s=A.poly(ccw(q));for(const [y,z,r] of holes)s.holes.push(A.circ(r,y,z));return A.extrude(s,x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  const add=(p,v,k=1)=>[p[0]+k*v[0],p[1]+k*v[1]];
  const boltX=(y,z,r,x0,x1,hr,ht)=>[A.cyl(r,r,x1-x0,0,0,0,24).rotateY(PI/2).translate(x0,y,z),A.cyl(hr,hr,ht,0,0,0,24).rotateY(PI/2).translate(x1,y,z),A.cyl(hr,hr,ht,0,0,0,24).rotateY(PI/2).translate(x0-ht,y,z)];
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,d=P.d*k,H=P.H*k,Ls=P.Ls*k,r=P.br*k,b=P.bo*k,a0=P.cross*PI/180;
    const C=[w/2,H/2],a=[Math.sin(a0),Math.cos(a0)],n=[-a[1],a[0]];                 // the arch's axis and its normal, in (y, z)
    const len=(s0,s1)=>[add(add(C,a,s0),n,-d/2),add(add(C,a,s1),n,-d/2),add(add(C,a,s1),n,d/2),add(add(C,a,s0),n,d/2)];
    const foot=len(-Ls,-c/2),head=len(c/2,Ls),bolts=[add(C,a,-b),add(C,a,b)].map(([y,z])=>[y,z,r+c]);
    const inside=w/Math.sin(a0),edge=Math.min(...bolts.map(([y])=>Math.min(y,w-y)));  // the arch's centre line inside the post; the bolts' edge distance
    return {k,c,t,w,sp,d,H,Ls,r,b,C,a,foot,head,bolts,inside,edge,ok:b<=inside/2-r&&edge>=1.5*2*r};}
  function pieces(P,D){const {c,t,w,sp,H,r,a,foot,head,bolts}=D,out=[],put=(part,tag,geos,stage,ex,o={})=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex,...o});
    const post=[[0,0],[w,0],[w,H],[0,H]];
    put(1,'purlin post plank, far / 2x8, the bolts through it',[yzH(post,bolts,-sp/2-t,-sp/2)],3,[0,0,0]);
    put(2,'arch, foot length / 2x6, butted on the post\'s centre line',[yzH(foot,[bolts[0]],-sp/2+c/2,sp/2-c/2)],1,[0,-a[0]*1.2*D.Ls,-a[1]*1.2*D.Ls]);
    put(2,'arch, head length / 2x6, butted on the post\'s centre line',[yzH(head,[bolts[1]],-sp/2+c/2,sp/2-c/2)],1,[0,a[0]*1.2*D.Ls,a[1]*1.2*D.Ls]);
    put(1,'purlin post plank, near / 2x8',[yzH(post,bolts,sp/2,sp/2+t)],2,[4*t,0,0]);
    bolts.forEach(([y,z],i)=>put(3,`bolt ${i+1} / ½ in through plank, arch and plank, ${i?'above':'below'} the butt`,boltX(y,z,r,-sp/2-t-.01,sp/2+t+.01,2.2*r,.6*r),0,[10*t,0,0],{union:true,jump:true}));
    return out;}
  function elevation(svg,P,D){const {w,H,foot,head,bolts,r,C,a}=D,o=[],pg=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    pg([[0,0],[w,0],[w,H],[0,H]],'--p3');pg(foot,'--p4');pg(head,'--p4');
    for(const [y,z] of bolts)o.push(`<circle cx="${y.toFixed(1)}" cy="${(-z).toFixed(1)}" r="${(2*r).toFixed(1)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>`);
    const T=add(C,a,-D.Ls);o.push(`<line x1="${T[0].toFixed(1)}" y1="${(-T[1]).toFixed(1)}" x2="${(T[0]+a[0]*8).toFixed(1)}" y2="${(-T[1]-a[1]*8).toFixed(1)}" stroke="var(--ink)" stroke-width=".6" marker-end="url(#ar)"/>`);
    o.unshift('<defs><marker id="ar" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--ink)"/></marker></defs>');
    o.push(`<text x="${(-D.Ls*a[0]-4).toFixed(1)}" y="8" font-size="3.4">The near plank taken off: the arch butted inside the post, a bolt each side; the arrow is its thrust</text>`);
    const xs=[...foot,...head].map(p=>p[0]),zs=[...foot,...head].map(p=>p[1]);
    svg.setAttribute('viewBox',`${(Math.min(0,...xs)-4).toFixed(1)} ${(-Math.max(H,...zs)-4).toFixed(1)} ${(Math.max(w,...xs)-Math.min(0,...xs)+8).toFixed(1)} ${(Math.max(H,...zs)-Math.min(0,...zs)+16).toFixed(1)}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Arch butted inside the purlin post',eyebrow:'design-library / joinery / arch-butt-in-post',
    blurb:'A single plank too long for the yard, butted where it passes between the two planks of the post it crosses, so the post\'s planks splint the joint and the crossing\'s two bolts hold it either side.',
    meta:[['Index','A10-61'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 32, Fig. 2'],['Scale','2 mm/in']],
    how:['In Shawver\'s gambrel bent the arch (the 2x6 sub-support) runs from the wall post\'s head to the peak, 30 ft at a 40-ft span: too long for a 24-ft plank. Shawver warns that a support is "not so readily" spliced as a post, and that the splice shows. So butt it where it already passes between the purlin post\'s two planks.',
      'Cut both lengths square and bring the butt to the post\'s centre line. Bolt through plank, arch and plank 3½ in (seven bolt diameters) either side of the butt: Fig. 2 already dots two bolts at this crossing, and here they stand one on each length.',
      'In the barn the arch crosses the post at 29°, so 16½ in of it lies inside the post: room for the two bolts with the butt between them. A flatter crossing gives more room; a squarer one may leave too little — the readout says.',
      'Explode: the bolts come out, the near plank comes off, the arch\'s two lengths slide out along their own line.',
      'Post planks --p3 Overture red PETG, arch --p4 white, bolts --p5 green (M3 rod in a real coupon). Print each piece flat.'],
    public:{title:'Arch butted inside the purlin post',eyebrow:'Moraine Works / joinery / arch butted inside the post',
      blurb:'Where a plank-frame barn\'s arch is longer than any plank, its joint is hidden between the two planks of the post it crosses and bolted either side.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 post planks, a 2x6 arch, ½-in bolts']],
      how:['The arch of a plank-frame gambrel barn is a single 2x6 from the wall post\'s head to the peak, and in a 40-ft barn it is longer than a lumberyard plank. Shawver warned that such a support is harder to splice than a post and that the splice shows.',
        'So the arch is made of two lengths butted where it already passes between the two planks of the leaning purlin post. The post\'s planks clasp the joint on both faces, and the two bolts the crossing needs anyway stand one either side of it.',
        'The thrust down the arch crosses the joint in bearing; the bolts keep the two lengths in line. Nothing of the joint shows outside the post.',
        'Shown at 2 mm to the inch with the post upright; Explode takes the bolts out and the pieces apart.']},
    params:P,controls:[{key:'cross',label:'Crossing angle',min:22,max:40,step:1,unit:'°',note:'The angle between the arch and the post (29° in the barn). Rebuilds the arch and the bolt holes.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at the butt and round the bolts.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 60 70',
    works:{stroke:'explode',touch:[['arch, foot length /','arch, head length /'],['arch, foot length /','purlin post plank, far /'],['arch, head length /','purlin post plank, near /'],
      ['bolt 1 /','arch, foot length /'],['bolt 2 /','arch, head length /'],['bolt 1 /','purlin post plank, far /']],moves:['bolt 1 /','arch, head length /','purlin post plank, near /'],stays:['purlin post plank, far /']},
    readouts:(P,D)=>[['Arch inside the post',(D.inside/D.k).toFixed(1)+' in of centre line; bolts '+P.bo+' in either side of the butt',D.ok?'ok':'warn'],['Bolt clearance',P.clr.toFixed(2)+' mm',P.clr<.05?'warn':'ok']],
    parts:[{n:1,name:'purlin post planks',tok:'--p3',qty:2,status:'design'},{n:2,name:'arch lengths',tok:'--p4',qty:2,status:'design'},{n:3,name:'bolts',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,D.w/2,D.H/2],span:2.4*D.H,theta:-.6,phi:1.2})});
})();
