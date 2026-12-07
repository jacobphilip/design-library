// A10-54 · Coupling block in the purlin plate's space at the bent — Shawver, Plank Frame Barn Construction (1904), p. 12–13: the purlin
// plates "are made of two 2 × 8 or 2 × 10 plank with a 2-inch space between them … The coupling or splicing block extends either way from
// the roof support a to the dotted lines b b"; Fig. 6; the bill, p. 23: "8 couplings 2 × 8 × 8".
// Shown level (in the barn the plate is square to the roof): the plate's two 2x8 planks broken over the bent at x = 0, the 2x8 coupling
// in the space between them, 4 ft either way in the barn (shown 20 in, the coupon cut short), four ½-in bolts through all three. sc =
// 2.5 mm/in. Load: the plate's bending crosses the break through the coupling, the bolts in double shear. Explode: the bolts out ±y,
// the near plank's two lengths off −y, the far plank's off +y; the coupling stays.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,w:8,sp:2,half:20,L:30,br:.25,clr:.2};
  const xzH=(x0,x1,z0,z1,holes,y0,y1)=>{const s=A.poly([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);for(const [x,z,r] of holes)s.holes.push(A.circ(r,x,z));return A.extrude(s,y1-y0,0).rotateX(PI/2).translate(0,y1,0);};
  const boltY=(x,z,r,y0,y1,hr,ht)=>[A.cyl(r,r,y1-y0,0,0,0,24).rotateX(-PI/2).translate(x,y0,z),A.cyl(hr,hr,ht,0,0,0,24).rotateX(-PI/2).translate(x,y1,z),A.cyl(hr,hr,ht,0,0,0,24).rotateX(-PI/2).translate(x,y0-ht,z)];
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,hf=P.half*k,L=P.L*k,r=P.br*k;
    const bx=[-.75*hf,-.3*hf,.3*hf,.75*hf],holes=bx.map((x,i)=>[x,w*(i%2?.3:.7),r+c]);return {k,c,t,w,sp,hf,L,r,holes};}
  function pieces(P,D){const {c,t,w,sp,hf,L,r,holes}=D,out=[],put=(part,tag,geos,stage,ex,o={})=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex,...o});
    put(2,'coupling / 2x8 in the space, 4 ft either way of the bent',[xzH(-hf,hf,0,w,holes,-sp/2+c/2,sp/2-c/2)],2,[0,0,0]);
    for(const [s,nm] of [[-1,'near'],[1,'far']])for(const [x0,x1,side] of [[-L,-c/2,'west'],[c/2,L,'east']]){
      const hs=holes.filter(([x])=>x>x0&&x<x1);put(1,`purlin plate, ${nm} plank, ${side} length / 2x8, broken over the bent`,[xzH(x0,x1,0,w,hs,s<0?-sp/2-t:sp/2,s<0?-sp/2:sp/2+t)],1,[0,s*4*t,0]);}
    holes.forEach(([x,z],i)=>put(3,`bolt ${i+1} / ½ in through the plate and coupling`,boltY(x,z,r,-sp/2-t-.01,sp/2+t+.01,2.2*r,.6*r),0,[0,-8*t,0],{union:true,jump:true}));
    return out;}
  function elevation(svg,P,D){const {w,hf,L,holes,r,c}=D,o=[],rc=(x0,x1,z0,z1,tok,dash)=>o.push(`<rect x="${x0.toFixed(1)}" y="${(-z1).toFixed(1)}" width="${(x1-x0).toFixed(1)}" height="${(z1-z0).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"${dash?' stroke-dasharray="1.5 1"':''}/>`);
    rc(-L,-c/2,0,w,'--p3');rc(c/2,L,0,w,'--p3');rc(-hf,hf,0,w,'--p4',1);for(const [x,z] of holes)o.push(`<circle cx="${x.toFixed(1)}" cy="${(-z).toFixed(1)}" r="${(2*r).toFixed(1)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<text x="${-L}" y="8" font-size="4">Side of the plate: the break over the bent, the coupling (dashed) behind, four bolts</text>`);
    svg.setAttribute('viewBox',`${-L-4} ${-w-4} ${2*L+8} ${w+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Coupling block in the purlin plate',eyebrow:'design-library / joinery / purlin-coupling-block',
    blurb:'The plank purlin plate breaks over a bent; an 8-ft 2x8 coupling fills the 2-in space between its planks there and is bolted through, so short plank carries like one timber.',
    meta:[['Index','A10-54'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 12–13, Fig. 6, bill p. 23'],['Scale','2.5 mm/in']],
    how:['Shawver\'s purlin plate is two planks with a 2-in space, and plank comes in short lengths. Break both planks over a bent and fill the space there with a coupling: a 2x8 eight feet long, four feet either way.',
      'Spike or bolt through plank, coupling and plank. The coupling also gives the stays and braces something solid to land on at the bent.',
      'Stagger nothing: both planks break at the bent, and the coupling covers the break.',
      'Explode: the bolts come out, the planks come off either side, the coupling stays.',
      'Plate planks --p3 Overture red PETG, coupling --p4 white, bolts --p5 green. Print the planks flat.'],
    public:{title:'Coupling block in the purlin plate',eyebrow:'Moraine Works / joinery / coupling block in the purlin plate',
      blurb:'An 8-ft block bolted into the 2-in space of a plank purlin plate where it breaks over a bent.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 planks and coupling, ½-in bolts']],
      how:['The purlin plate of a plank-frame barn is two planks with a 2-in space between them. At each bent both planks break, and a coupling — a 2x8 eight feet long — is set into the space, four feet either way.',
        'Bolted through all three, the coupling carries the plate across its break in double shear, so the plate acts as one continuous member built of short lumberyard plank.',
        'Raising: the coupling with the planks, then the bolts. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch, the coupling cut short.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps and the bolt holes.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 160 40',
    readouts:(P,D)=>[['Coupling',(2*P.half/12).toFixed(1)+' ft shown (8 ft in the barn)','ok'],['Bolt clearance',P.clr.toFixed(2)+' mm',P.clr<.05?'warn':'ok']],
    parts:[{n:1,name:'plate planks',tok:'--p3',qty:4,status:'design'},{n:2,name:'coupling',tok:'--p4',qty:1,status:'design'},{n:3,name:'bolts',tok:'--p5',qty:4,status:'design'}],
    view:(P,D)=>({center:[0,0,D.w/2],span:2.2*D.L,theta:-1.1,phi:1.2})});
})();
