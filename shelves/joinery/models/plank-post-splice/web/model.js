// A10-60 · Spaced plank pair spliced, the butts staggered, a splice block across each butt — Shawver, Plank Frame Barn Construction
// (1904), p. 6: "If a given piece is too short it is spliced in a moment's time and no loss of strength is sustained"; p. 22, the bill:
// "8 purlin posts 2 × 8 × 24 (or twelve 2 × 8 × 16)"; p. 32: splicing "is easily done in the case of posts". The book never draws it.
// Shown upright: a purlin post's two 2x8 planks, 2 in apart; the near plank butted at z = 0, the far plank at z = stagger (10 ft in the
// barn, shown 30 in), a 2x8 splice block in the space across each butt (2 ft either way in the barn, shown 1 ft), four spikes each,
// drawn as ½-in pins so they read (an M3 rod in a printed coupon).
// Full-sawn sizes; sc = 1.25 mm/in. Load: the post's thrust (−z) crosses each butt in the unbroken plank and, through the spikes in
// double shear, the block. Explode: the spikes out ±x, the near plank's two lengths off +x, the far plank's off −x; the blocks stay.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:1.25,t:2,w:8,sp:2,half:12,stag:30,tail:8,sr:.5,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yzH=(q,holes,x0,x1)=>{const s=A.poly(ccw(q));for(const [y,z,r] of holes)s.holes.push(A.circ(r,y,z));return A.extrude(s,x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  const R=(y0,y1,z0,z1)=>[[y0,z0],[y1,z0],[y1,z1],[y0,z1]];
  const pinX=(y,z,r,x0,x1,hr,ht,s)=>[A.cyl(r,r,x1-x0,0,0,0,16).rotateY(PI/2).translate(x0,y,z),A.cyl(hr,hr,ht,0,0,0,16).rotateY(PI/2).translate(s>0?x1:x0-ht,y,z)];   // head on the driven side
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,h=P.half*k,S=P.stag*k,r=P.sr*k,z0=-h-P.tail*k,z1=S+h+P.tail*k;
    const sp4=(zb,s)=>[[.3*w,zb-.55*h],[.7*w,zb-.3*h],[.3*w,zb+.3*h],[.7*w,zb+.55*h]].map(([y,z])=>[y,z,r+c,s]);
    const spikes=[...sp4(0,1),...sp4(S,-1)];                                  // the near butt's spikes driven from +x, the far butt's from −x
    return {k,c,t,w,sp,h,S,r,z0,z1,spikes,gapOK:S>=2*h+2*c};}
  function pieces(P,D){const {c,t,w,sp,h,S,r,z0,z1,spikes}=D,out=[],put=(part,tag,geos,stage,ex,o={})=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex,...o});
    const hs=(a,b)=>spikes.filter(([,z])=>z>a&&z<b);
    for(const [zb,nm] of [[0,'lower'],[S,'upper']])put(2,`splice block, ${nm} butt / 2x8 in the space, 2 ft either way of the butt`,[yzH(R(0,w,zb-h,zb+h),hs(zb-h,zb+h),-sp/2+c/2,sp/2-c/2)],2,[0,0,0]);
    put(1,'near plank, foot length / 2x8, butted at z 0',[yzH(R(0,w,z0,-c/2),hs(z0,0),sp/2,sp/2+t)],1,[4*t,0,0]);
    put(1,'near plank, head length / 2x8, butted at z 0',[yzH(R(0,w,c/2,z1),hs(0,z1),sp/2,sp/2+t)],1,[4*t,0,0]);
    put(1,'far plank, foot length / 2x8, butted at the stagger',[yzH(R(0,w,z0,S-c/2),hs(z0,S),-sp/2-t,-sp/2)],1,[-4*t,0,0]);
    put(1,'far plank, head length / 2x8, butted at the stagger',[yzH(R(0,w,S+c/2,z1),hs(S,z1),-sp/2-t,-sp/2)],1,[-4*t,0,0]);
    spikes.forEach(([y,z,,s],i)=>put(3,`spike ${i+1} / through plank, block and plank`,pinX(y,z,r,-sp/2-t-.01,sp/2+t+.01,2.2*r,.4*r,s),0,[s*10*t,0,0],{union:true,jump:true}));
    return out;}
  function elevation(svg,P,D){const {w,h,S,z0,z1,r,c,spikes}=D,o=[],rc=(y0,y1,a,b,tok,dash)=>o.push(`<rect x="${y0.toFixed(1)}" y="${(-b).toFixed(1)}" width="${(y1-y0).toFixed(1)}" height="${(b-a).toFixed(1)}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${dash?' stroke-dasharray="1.5 1"':''}/>`);
    const gx=w+8;   // near plank left, far plank right, side by side as two faces
    rc(0,w,z0,-c/2,'--p3');rc(0,w,c/2,z1,'--p3');rc(0,w,-h,h,null,1);rc(0,w,S-h,S+h,null,1);
    rc(gx,gx+w,z0,S-c/2,'--p3');rc(gx,gx+w,S+c/2,z1,'--p3');rc(gx,gx+w,-h,h,null,1);rc(gx,gx+w,S-h,S+h,null,1);
    for(const [y,z] of spikes)for(const x of [0,gx])o.push(`<circle cx="${(x+y).toFixed(1)}" cy="${(-z).toFixed(1)}" r="${(1.6*r).toFixed(1)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".2"/>`);
    o.push(`<text x="0" y="${(-z0+6).toFixed(1)}" font-size="3.2">Near plank (left) and far plank (right), face on: each butt has an unbroken plank beside it; blocks dashed</text>`);
    svg.setAttribute('viewBox',`-4 ${(-z1-4).toFixed(1)} ${(gx+w+8).toFixed(1)} ${(z1-z0+14).toFixed(1)}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Spaced plank pair spliced, the butts staggered',eyebrow:'design-library / joinery / plank-post-splice',
    blurb:'A doubled plank post longer than the yard\'s plank: each plank in two lengths, the butts staggered so the other plank always runs past, a block spiked into the space across each butt.',
    meta:[['Index','A10-60'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 6, p. 22 (bill), p. 32'],['Scale','1.25 mm/in']],
    how:['A plank-frame purlin post at 40 ft is 30 ft long and the yard\'s longest plank is 24. Shawver: a short piece "is spliced in a moment\'s time", and his bill orders the purlin posts as 24s "or twelve 2 × 8 × 16" — each plank a 16 and half of one. He never draws it; this is the plain way with what the frame already has.',
      'Butt each plank square and stagger the butts: in the barn 8 ft up the west plank and 18 ft up the east, so at every butt the other plank runs on unbroken. Fill the 2-in space across each butt with a 2x8 block, 2 ft either way (shown 1 ft), and spike through plank, block and plank on both sides of the butt.',
      'Keep each block clear of whatever else runs through the space — in Shawver\'s bent the main tie and the arch — and keep the butts apart by more than a block\'s length. Cut the butts square and tight: the thrust crosses them in bearing.',
      'Explode: the spikes come out, the planks come off either side in their two lengths each, the blocks stay.',
      'Planks --p3 Overture red PETG, blocks --p4 white, spikes --p5 green (M3 rod in a real coupon). Print each plank flat.'],
    public:{title:'Spaced plank pair spliced, the butts staggered',eyebrow:'Moraine Works / joinery / staggered plank splice',
      blurb:'How a plank-frame post longer than any lumberyard plank is made: two lengths a plank, the joints staggered, a block spiked into the space across each.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 planks and blocks, spikes']],
      how:['A post in a plank-frame barn is two planks held 2 in apart, and the leaning purlin posts of a gambrel barn run longer than the planks a lumberyard sells. Shawver wrote that a short piece "is spliced in a moment\'s time and no loss of strength is sustained".',
        'Each plank comes in two lengths, butted square, and the two planks\' joints are staggered, so beside every joint the other plank runs on unbroken. A block fills the space across each joint and is spiked through both planks.',
        'The thrust down the post crosses each joint in the unbroken plank and through the spikes and the block, so the post works as one length.',
        'Shown at 1.25 mm to the inch, the stagger cut short; Explode takes the spikes out and the planks off.']},
    params:P,controls:[{key:'stag',label:'Stagger shown',min:26,max:40,step:2,unit:' in',note:'The distance between the two butts (10 ft in the barn). Rebuilds the planks.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps at the butts and round the spikes.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 40 120',
    works:{stroke:'explode',touch:[['splice block, lower butt /','near plank, foot length /'],['splice block, lower butt /','near plank, head length /'],['splice block, lower butt /','far plank, foot length /'],
      ['splice block, upper butt /','far plank, head length /'],['splice block, upper butt /','near plank, head length /'],['near plank, foot length /','near plank, head length /'],
      ['far plank, foot length /','far plank, head length /'],['spike 1 /','splice block, lower butt /']],moves:['spike 1 /','near plank, foot length /','far plank, head length /'],stays:['splice block, lower butt /']},
    readouts:(P,D)=>[['Stagger',P.stag+' in shown (10 ft in the barn); blocks '+(2*P.half)+' in shown (4 ft in the barn)'+(D.gapOK?'':' — the blocks overlap'),D.gapOK?'ok':'warn'],['Spike clearance',P.clr.toFixed(2)+' mm',P.clr<.05?'warn':'ok']],
    parts:[{n:1,name:'post planks',tok:'--p3',qty:4,status:'design'},{n:2,name:'splice blocks',tok:'--p4',qty:2,status:'design'},{n:3,name:'spikes',tok:'--p5',qty:8,status:'design'}],
    view:(P,D)=>({center:[0,D.w/2,(D.z0+D.z1)/2],span:1.25*(D.z1-D.z0),theta:-.75,phi:1.25})});
})();
