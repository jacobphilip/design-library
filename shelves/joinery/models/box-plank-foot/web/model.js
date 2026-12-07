// A6-45 · Box-construction plank wall, the plank tenoned into the sill ✅ HABS TX-342 sheet 6 detail 7-B (the Inge-Stoneham House, Texas,
// 1850s: a plank's end with a stub tenon over its mortise in a hewn sill, called at the sill of section C-C through the "box construction"
// master bedroom and dining room). Reading it: no studs — planks stand on end, edge to edge, on the hewn sill; each plank's foot is cut to a
// stub tenon, narrower and thinner than the plank, that drops into its own mortise in the top of the sill. The plate on the planks' heads
// is not drawn in 7-B and is not modelled. Load −z: the plate → the planks → their shoulders on the sill → the sill; the tenons hold the feet.
// Defaults (mm, a coupon): sill 40 × 34, hewn on its faces; planks 10 thick × 38 wide × 70 tall; tenon 6 × 20 × 10; every face 0.20 apart.
// Explode: the planks lift off their tenons, +z (stage 0); the sill stays.
(function () {
  const A=Atlas,P={sw:40,sh:34,pt:10,pw:38,ph:70,tt:6,tw:20,tl:10,n:2,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,L=P.n*P.pw+(P.n-1)*c+40,x0=-(P.n*P.pw+(P.n-1)*c)/2,xs=Array.from({length:P.n},(_,k)=>x0+k*(P.pw+c));
    return {c,L,xs,y0:-P.pt/2,ok:P.tt<P.pt&&P.tw<P.pw&&P.tl<P.sh-4};}
  function pieces(P,D){const {c,L,xs}=D,out=[],yt=P.tt/2;
    const pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // the sill: its top at z=0, cut round each mortise (a pocket tl deep, the tenon's size plus the clearance)
    const g=[box(-L/2,L/2,-P.sw/2,P.sw/2,-P.sh,-P.tl-c)];let a=-L/2;
    for(const x of xs){const m0=x+P.pw/2-P.tw/2-c,m1=x+P.pw/2+P.tw/2+c;g.push(box(a,m0,-P.sw/2,P.sw/2,-P.tl-c,0));
      g.push(box(m0,m1,-P.sw/2,-yt-c,-P.tl-c,0),box(m0,m1,yt+c,P.sw/2,-P.tl-c,0));a=m1;}
    g.push(box(a,L/2,-P.sw/2,P.sw/2,-P.tl-c,0));
    pc(1,'hewn sill',g,1,[0,0,0]);
    xs.forEach((x,k)=>pc(2,`plank ${k+1}`,[box(x,x+P.pw,-P.pt/2,P.pt/2,c,P.ph),box(x+P.pw/2-P.tw/2,x+P.pw/2+P.tw/2,-yt,yt,-P.tl,c)],0,[0,0,1.6*P.ph]));
    return out;}
  function elevation(svg,P,D){const {c,L,xs}=D,o=[],r=(x,X,z,Z,tok)=>o.push(`<rect x="${x.toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(X-x).toFixed(2)}" height="${(Z-z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    // a section across the wall, through a plank's tenon: the sill with its mortise, the plank and its tenon in it
    r(-P.sw/2,P.sw/2,-P.sh,-P.tl-c,'--p3');r(-P.sw/2,-P.tt/2-c,-P.tl-c,0,'--p3');r(P.tt/2+c,P.sw/2,-P.tl-c,0,'--p3');
    r(-P.pt/2,P.pt/2,c,P.ph*.6,'--p4');r(-P.tt/2,P.tt/2,-P.tl,c,'--p4');
    o.push(`<text x="${(-P.sw/2).toFixed(1)}" y="${(P.sh+8).toFixed(1)}" font-size="3">Section across the wall: plank ↓ tenon in its mortise · shoulders on the sill</text>`);
    svg.setAttribute('viewBox',`${(-P.sw/2-6).toFixed(1)} ${(-P.ph*.6-6).toFixed(1)} ${(P.sw+12).toFixed(1)} ${(P.ph*.6+P.sh+18).toFixed(1)}`);svg.innerHTML=o.join('');}
  const how=['Box construction is a wall with nothing in it but planks: no posts between the corners, no studs. The planks stand on end, edge to edge, on the sill and carry the plate and the roof themselves. The Texas house this comes from built two of its rooms that way and framed the rest.',
    'Each plank’s foot is cut to a short stub tenon, thinner and narrower than the plank, and dropped into its own mortise in the top of the hewn sill. The plank’s shoulders sit on the sill and carry the load; the tenon only keeps the foot from sliding along or off the sill. A Cape Cod plank frame does the same job with spikes instead of tenons.',
    'Explode lifts the planks off their tenons; the sill stays.'];
  Atlas.run({title:'Box-construction plank, tenoned into the sill',eyebrow:'design-library / joinery / box-plank-foot',
    blurb:'A wall with no studs: planks set on end, edge to edge, each plank’s foot stub-tenoned into its own mortise in a hewn sill.',
    meta:[['Index','A6-45'],['Reference','✅ HABS TX-342 sheet 6 detail 7-B (the Inge-Stoneham House)'],['Interfaces','stub tenon into a mortise in the sill’s top; shoulders on the sill']],
    how:[...how,'Hewn sill --p3 Overture green PETG; planks --p4 Overture white PETG. Print the sill on its side, the planks flat.'],
    public:{title:'Box-construction plank, tenoned into the sill',eyebrow:'Moraine Works / joinery / Box-construction plank',
      blurb:'A wall with no studs: planks set on end, edge to edge, each plank’s foot stub-tenoned into its own mortise in a hewn sill.',
      meta:[['Reference','✅ Historic American Buildings Survey TX-342, the Inge-Stoneham House, detail 7-B'],['Interfaces','stub tenon into a mortise in the sill’s top; shoulders on the sill']],how},
    params:P,controls:[
      {key:'tl',label:'Tenon length',min:5,max:20,step:1,unit:' mm',note:'Rebuilds. The mortise deepens with it.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-30 -50 60 90',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon',`${P.tt} × ${P.tw} × ${P.tl} mm`,D.ok?'ok':'warn'],['Assembly order','sill · planks ↓ onto their mortises']],
    works:{touch:[['plank 1','hewn sill'],['plank 2','hewn sill'],['plank 1','plank 2']]},
    parts:[{n:1,name:'hewn sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'plank',tok:'--p4',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,P.ph*.25],span:1.4*D.L,theta:-2.2,phi:1.15})});
})();
