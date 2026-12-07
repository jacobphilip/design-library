// A10-59 · Purlin brace spiked to the purlin post's side — Shawver, Plank Frame Barn Construction (1904), p. 14: "C is purlin plate …
// also braced at right angles"; Fig. 6 (braces e e); the bill, p. 23: "16 braces 2 × 4 × 7" at the purlins. Fig. 6 draws the braces'
// feet at the sub-support, under a gable barn's purlin; in the gambrel bent of Fig. 2 the purlin post stands under the plate, so here
// the foot is on the post (this library's reading).
// Shown upright for clarity (in the barn the post leans 13° and the plate is square to the roof): a doubled purlin post (two 2x8s, 2 in
// apart), the plate on it (two 2x8s on edge, 2 in apart), and a 2x4 brace each way along the barn, on the post's centre line, its foot
// butting the post plank's face and its head cut level under the plate; 45°, legs 2 ft (7 ft long in the barn). sc = 2 mm/in. Load:
// racking along the barn, taken by the brace in compression on one side and the other brace on the other. Explode: braces drop out
// along their own line; plate lifts; the post stays.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2,t:2,w:8,sp:2,H:36,L:44,leg:24,bw:4,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const xz=(q,y0,y1)=>A.extrude(A.poly(ccw(q)),y1-y0,0).rotateX(PI/2).translate(0,y1,0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,H=P.H*k,L=P.L*k,lg=P.leg*k,bw=P.bw*k*Math.SQRT2,hw=sp/2+t;
    const br=s=>[[s*(hw+c),H-lg-bw],[s*(hw+c),H-lg],[s*(hw+c+lg),H],[s*(hw+c+lg+bw),H]];   // 45°, plumb at the post, level under the plate
    return {k,c,t,w,sp,H,L,lg,hw,br};}
  function pieces(P,D){const {c,t,w,sp,H,L,hw,br,lg}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    put(1,'purlin post / two 2x8s, 2 in apart',[box(-hw,-sp/2,0,w,0,H),box(sp/2,hw,0,w,0,H)],2,[0,0,0]);
    put(2,'purlin plate / two 2x8s on edge, 2 in apart, along the barn',[box(-L,L,0,t,H+c,H+c+w),box(-L,L,2*t,3*t,H+c,H+c+w)],1,[0,0,3*w]);
    for(const s of [-1,1])put(3,`purlin brace, ${s<0?'west':'east'} / 2x4, 7 ft in the barn, spiked to the post plank's face, head under the plate`,[xz(br(s),w/2-t/2,w/2+t/2)],0,[s*.8*lg,0,-.8*lg]);
    return out;}
  function elevation(svg,P,D){const {w,H,L,hw,br,c}=D,o=[],pl=(q,tok)=>o.push(`<polygon points="${q.map(([x,z])=>x.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`),rc=(x0,x1,z0,z1,tok)=>pl([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],tok);
    rc(-hw,hw,0,H,'--p3');rc(-L,L,H+c,H+c+w,'--p4');pl(br(-1),'--p5');pl(br(1),'--p5');
    o.push(`<text x="${-L}" y="8" font-size="4">Along the barn: the post, the plate, a brace each way</text>`);
    svg.setAttribute('viewBox',`${-L-4} ${-H-w-6} ${2*L+8} ${H+w+18}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Purlin brace spiked to the purlin post',eyebrow:'design-library / joinery / purlin-brace-plank',
    blurb:'A 2x4 laid against the purlin post along the barn, its head cut level under the plank purlin plate: the plate braced both ways from every post.',
    meta:[['Index','A10-59'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 14, Fig. 6, bill p. 23'],['Scale','2 mm/in']],
    how:['The purlin plates run the barn\'s length on the leaning purlin posts and need bracing along the barn. Shawver\'s bill gives sixteen 2x4 braces seven feet long for them.',
      'Cut each brace\'s head level to the plate\'s underside and its foot plumb to the post; set it on the post\'s centre line and spike the foot to the post plank, the head up into the plate.',
      'Brace every post both ways; the end bents one way, inward.',
      'Explode drops the braces out along their own line and lifts the plate.',
      'Post --p3 Overture red PETG, plate --p4 white, braces --p5 green.'],
    public:{title:'Purlin brace spiked to the purlin post',eyebrow:'Moraine Works / joinery / purlin brace',
      blurb:'A 2x4 brace from a plank-frame barn\'s purlin post up to the purlin plate, along the barn, both ways.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 post and plate planks, 2x4 braces']],
      how:['The purlin plate of a plank-frame barn carries both slopes of the gambrel down its leaning posts. Braces along the barn keep it from racking.',
        'Each is a 2x4, seven feet long in the barn, its foot spiked to the post and its head cut level and spiked up into the plate.',
        'Raising: post, plate, braces. Explode runs it backwards.',
        'Shown at 2 mm to the inch, upright; in the barn the post leans and the plate is square to the roof.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'leg',label:'Brace leg',min:12,max:36,step:1,unit:' in',note:'Rebuilds the braces at 45°.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 180 80',
    readouts:(P,D)=>[['Brace length',(P.leg*Math.SQRT2/12).toFixed(1)+' ft shown (7 ft in the barn)','ok']],
    parts:[{n:1,name:'purlin post',tok:'--p3',qty:2,status:'design'},{n:2,name:'purlin plate',tok:'--p4',qty:2,status:'design'},{n:3,name:'purlin braces',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,D.H*.7],span:1.4*(2*D.L),theta:-1.3,phi:1.2})});
})();
