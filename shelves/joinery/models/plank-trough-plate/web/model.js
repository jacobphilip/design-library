// A10-52 · Plate of two planks spiked into a trough, inverted over the posts — Shawver, Plank Frame Barn Construction (1904), p. 9:
// "the main plates, made of two 2 × 8 inch plank, are placed into a V-trough and inverted over the top of the post"; p. 12: "two 2 × 8
// plank spiked together to form a trough and inverted over the tops of the posts"; Fig. 9, "Sectional View of Plate": an L.
// Shown: two doubled wall posts (two 2x8s, 2 in apart, 6 in thick along the wall), their heads cut square; the L — one 2x8 laid flat on
// the heads, one on edge down their outer faces, tops flush (the edge plank outside is this library's reading: it takes the roof's
// outward push); one rafter (2x6 at the gambrel's lower pitch, 20.9 in 12) seated on the flat plank against the edge plank's top.
// sc = 2.5 mm/in. Load: the rafter −z on the seat, its thrust outward (−y) on the edge plank, which hooks the post heads.
// Explode: the rafter lifts, the plate lifts; the posts stay.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,w:8,sp:2,H:18,L:48,bay:30,rd:6,pitch:20.9,seat:3,tail:12,head:30,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,H=P.H*k,L=P.L*k,bay=P.bay*k,m=P.pitch/12,dv=P.rd*k*Math.sqrt(1+m*m);
    const zs=H+t+2*c,ys=-t+P.seat*k,und=y=>zs+(y-ys)*m;            // y = 0 the posts' outer face, +y in; the seat level on the flat plank
    const y0=-t-P.tail*k,y1=P.head*k;
    const rq=[[y0,und(y0)],[-t-c,und(-t-c)],[-t-c,zs],[ys,zs],[y1,und(y1)],[y1,und(y1)+dv],[y0,und(y0)+dv]];
    return {k,c,t,w,sp,H,L,bay,m,zs,ys,und,rq,dv,y1};}
  function pieces(P,D){const {c,t,w,sp,H,L,bay,rq,dv}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    for(const x of [-bay/2,bay/2])put(1,`wall post at ${x<0?'the west':'the east'} bent / two 2x8s, 2 in apart, its head cut square`,[box(x-sp/2-t,x-sp/2,0,w,0,H),box(x+sp/2,x+sp/2+t,0,w,0,H)],2,[0,0,0]);
    put(2,'plate, flat plank / 2x8 laid on the post heads',[box(-L/2,L/2,c,w,H+c,H+t+c)],1,[0,0,2*w]);
    put(3,'plate, edge plank / 2x8 on edge down the posts\' outer faces, spiked to the flat one',[box(-L/2,L/2,-t,0,H+t+c-w,H+t+c)],1,[0,0,2*w]);
    put(4,'rafter / 2x6 seated on the flat plank against the edge plank\'s top',[yz(rq,-t/2,t/2)],0,[0,0,5*w]);
    return out;}
  function elevation(svg,P,D){const {t,w,H,rq,c,und,y1,dv}=D,o=[],pl=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`),rc=(y0,y1,z0,z1,tok)=>pl([[y0,z0],[y1,z0],[y1,z1],[y0,z1]],tok);
    rc(0,w,0,H,'--p3');rc(c,w,H+c,H+t+c,'--p4');rc(-t,0,H+t+c-w,H+t+c,'--p5');pl(rq,'--p6');
    o.push(`<text x="${-3*w}" y="8" font-size="4">Section across the wall (outside left): the L over the post's head</text>`);
    svg.setAttribute('viewBox',`${-3*w} ${-und(y1)-dv-4} ${y1+3*w+8} ${und(y1)+dv+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Plate of two planks inverted over the posts',eyebrow:'design-library / joinery / plank-trough-plate',
    blurb:'The plank barn\'s wall plate: two 2x8s spiked into an L, laid flat on the posts\' heads and down their outer faces, the rafters seated in the angle.',
    meta:[['Index','A10-52'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 9, p. 12, Fig. 9'],['Scale','2.5 mm/in']],
    how:['Shawver\'s plate is a trough turned upside down: two 2x8s spiked together at a right angle and set over the posts\' heads, one flat on top, one on edge down the outside. The flat plank carries the rafters; the edge plank hooks the posts against the roof\'s outward push.',
      'Cut the posts\' heads square and level, spike the two planks together on the ground, set the L over the heads and spike down and in. Seat each rafter on the flat plank with its heel against the edge plank\'s top; its tail runs out over the siding.',
      'Break the planks over different posts so the L is never cut through at one post.',
      'Explode lifts the rafter, then the plate.',
      'Posts --p3 Overture red PETG, flat plank --p4 white, edge plank --p5 green, rafter --p6 Anycubic clear. Print the rafter on its side.'],
    public:{title:'Plate of two planks inverted over the posts',eyebrow:'Moraine Works / joinery / plate of two planks',
      blurb:'Two 2x8s spiked together into an L and set over the posts\' heads: the wall plate of a plank-frame barn.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 plate planks, 2x8 posts, 2x6 rafters']],
      how:['The plank frame has no heavy plate timber. Two 2x8s are spiked together at a right angle, "a trough … inverted over the tops of the posts": one plank lies flat on the posts\' heads, the other runs down their outer faces.',
        'The rafters sit on the flat plank with their heels against the edge plank, which holds the posts\' heads against the roof\'s outward push.',
        'Raising: posts, plate, rafters. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'pitch',label:'Rafter pitch',min:6,max:24,step:.1,unit:' in 12',note:'Rebuilds the rafter; the seat stays on the flat plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 90',
    readouts:(P,D)=>[['Seat on the flat plank',P.seat+' in','ok'],['Pitch',P.pitch+' in 12','ok']],
    parts:[{n:1,name:'wall posts',tok:'--p3',qty:4,status:'design'},{n:2,name:'flat plank',tok:'--p4',qty:1,status:'design'},{n:3,name:'edge plank',tok:'--p5',qty:1,status:'design'},{n:4,name:'rafter',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.H],span:1.6*D.L,theta:-.9,phi:1.15})});
})();
