// A10-49 · Spaced plank pair, a single plank through the space, bolted — Shawver, Plank Frame Barn Construction (1904), p. 7–9:
// "posts 5 5 are made of two 2 × 8 inch plank, with intervening 2-inch space"; "11 11 are the main ties of one 2 × 8 inch piece";
// "The topmost intersections are bolted, as shown by means of the dots" (Fig. 2 draws two dots at the post head).
// Shown: a wall post's head (two 2x8s, 2 in apart, a filler block in the space below the tie) and the main tie run into the space,
// two ½-in bolts through all three. Sizes full-sawn (2 in plank, as the book's 2-in spaces assume); sc = 2.5 mm/in; post cut at 24 in.
// Load: the tie pulls along +y (the bent's spread) and the post carries −z; both pass through the bolts in double shear. Holes are
// the bolt + clr. Explode: the bolts out along x, the tie out along +y, the near plank out −x. Scale and clearance rebuild.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,w:8,sp:2,H:24,tieUnder:4,tieL:22,br:.25,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yzH=(q,holes,x0,x1)=>{const s=A.poly(ccw(q));for(const [y,z,r] of holes)s.holes.push(A.circ(r,y,z));return A.extrude(s,x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  const R=(y0,y1,z0,z1)=>[[y0,z0],[y1,z0],[y1,z1],[y0,z1]];
  const boltX=(y,z,r,x0,x1,hr,ht)=>[A.cyl(r,r,x1-x0,0,0,0,24).rotateY(PI/2).translate(x0,y,z),A.cyl(hr,hr,ht,0,0,0,24).rotateY(PI/2).translate(x1,y,z),A.cyl(hr,hr,ht,0,0,0,24).rotateY(PI/2).translate(x0-ht,y,z)];
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,H=P.H*k,zt1=H-P.tieUnder*k,zt0=zt1-w,r=P.br*k;
    const holes=[[w/2,zt0+w*.28],[w/2,zt0+w*.72]].map(([y,z])=>[y,z,r+c]);
    return {k,c,t,w,sp,H,zt0,zt1,r,holes,xa:-sp/2-t,xb:sp/2+t,L:P.tieL*k};}
  function pieces(P,D){const {c,t,w,sp,H,zt0,zt1,r,holes,xa,xb,L}=D,out=[];
    const put=(part,tag,geos,stage,ex,o={})=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex,...o});
    put(1,'post plank, far / 2x8, the bolts through it',[yzH(R(0,w,0,H),holes,-sp/2-t,-sp/2)],3,[0,0,0]);
    put(2,'filler / 2x8 block in the space under the tie',[yzH(R(0,w,0,zt0-c),[],-sp/2+c,sp/2-c)],3,[0,0,0]);
    put(3,'main tie / one 2x8, run into the space',[yzH(R(c,L,zt0,zt1),holes,-sp/2+c,sp/2-c)],1,[0,1.3*L,0]);
    put(1,'post plank, near / 2x8',[yzH(R(0,w,0,H),holes,sp/2,sp/2+t)],2,[3*t+sp,0,0]);
    holes.forEach(([y,z],i)=>put(4,`bolt ${i+1} / ½ in through all three`,boltX(y,z,r,xa-.01,xb+.01,2.2*r,.6*r),0,[0,0,0],{explode:[5*t,0,0],union:true,jump:true}));
    return out;}
  function elevation(svg,P,D){const {w,H,zt0,zt1,L,holes,r}=D,o=[],rc=(y0,y1,z0,z1,tok)=>o.push(`<rect x="${y0.toFixed(1)}" y="${(-z1).toFixed(1)}" width="${(y1-y0).toFixed(1)}" height="${(z1-z0).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    rc(0,w,0,H,'--p3');rc(0,L,zt0,zt1,'--p5');for(const [y,z] of holes)o.push(`<circle cx="${y.toFixed(1)}" cy="${(-z).toFixed(1)}" r="${(2*r).toFixed(1)}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<text x="0" y="8" font-size="4">Elevation: the tie runs into the post's 2-in space; two bolts</text>`);
    svg.setAttribute('viewBox',`-4 ${-H-4} ${L+8} ${H+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Spaced plank pair, a tie through the space',eyebrow:'design-library / joinery / spaced-plank-pair',
    blurb:'The plank frame\'s one idea: a post of two 2-in planks held 2 in apart, and a single plank run into the space and bolted through all three.',
    meta:[['Index','A10-49'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 7–9, Fig. 2'],['Scale','2.5 mm/in']],
    how:['Every member of a Shawver bent is either doubled — two planks with a 2-in space — or single, and a single member always runs into a doubled one\'s space. Here the main tie enters the wall post\'s head.',
      'Spike the two post planks to a filler block below the tie (and above it, if the post runs on), slide the tie into the space, bore through all three and bolt. No mortise: nothing holds water.',
      'Watch the bore: square to the planks, the bolt snug in the holes; a sloppy bore lets the bent rack before the bolts bear.',
      'Explode: the bolts come out, the tie slides out of the space, the near plank comes off.',
      'Post planks and filler --p3/--p4 Overture red and white PETG, tie --p5 Overture green, bolts --p6 Anycubic translucent grey. Print each plank flat; the bolts are M3 rod in a real coupon.'],
    public:{title:'Spaced plank pair, a tie through the space',eyebrow:'Moraine Works / joinery / spaced plank pair',
      blurb:'A post of two planks held two inches apart, a single plank run into the space and bolted through: the whole system of the plank-frame barn.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 planks, ½-in bolts']],
      how:['The plank frame replaced the timber barn\'s mortises with lumberyard plank. Posts, purlin posts, collars and plates are each two planks held 2 in apart; ties, roof supports and braces are single planks that run into those spaces.',
        'Where they meet, a bolt goes through all three, so the single plank is held in double shear and every member stays in one plane of the bent.',
        'Raising: the post with its filler, the tie into the space, the bolts. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch, the post cut short.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at the tie and round the bolts.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 70',
    readouts:(P,D)=>[['Space between planks',P.sp.toFixed(1)+' in = one plank','ok'],['Bolt clearance',P.clr.toFixed(2)+' mm',P.clr<.05?'warn':'ok']],
    parts:[{n:1,name:'post planks',tok:'--p3',qty:2,status:'design'},{n:2,name:'filler',tok:'--p4',qty:1,status:'design'},{n:3,name:'main tie',tok:'--p5',qty:1,status:'design'},{n:4,name:'bolts',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,D.L/3,D.H*.7],span:2.2*D.L,theta:-.7,phi:1.1})});
})();
