// A10-46 · 8x6 sill laid flat, halved together at every intersection · HABS CA-1981 sheet 10 (Greene & Greene, 1908-02-19), the typical
// wall section: "Sills 8"x6" Clear Rwd halved together at all intersections." An outside corner and a tee: at the corner the long sill keeps its
// upper half, the end sill its lower; at the tee the long sill is notched from above and the partition's sill keeps its upper half over it.
// Sizes: 8x6 laid flat (8 wide, 6 high); sc=3 mm/in. Load −z: the box sill, joists and walls bear on the sills, the sills on the brick.
// The end sill stays; Explode lifts the partition's sill, then the long sill. Scale and clearance rebuild (dimension controls).
(function () {
  const A=Atlas,P={sc:3,w:8,h:6,len:40,arm:26,tee:22,lift:14,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,w=P.w*k,h=P.h*k,L=P.len*k,B=P.arm*k,xt=P.tee*k,m=h/2;return {k,c,w,h,L,B,xt,m,lo:m-c/2,hi:m+c/2,lift:P.lift*k,lap:w};}
  function pieces(P,D){const {c,w,h,L,B,xt,lo,hi,lift}=D;
    const end=[box(0,w,0,w,0,lo),box(0,w,w+c,B,0,h)];                                 // the end sill: its lower half at the corner, then full
    const long=[box(0,w,0,w,hi,h),box(w+c,xt-c,0,w,0,h),box(xt,xt+w,0,w,0,lo),box(xt+w+c,L,0,w,0,h)];   // the long sill: upper half at the corner, notched at the tee
    const tee=[box(xt,xt+w,0,w,hi,h),box(xt,xt+w,w+c,B,0,h)];                          // the partition's sill: its upper half over the notch
    return [{part:1,tag:'end sill / its lower half under the corner',geos:end,at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'long sill / upper half over the corner, notched from above at the tee',geos:long,at:[0,0,0],stage:1,explode:[0,0,2*lift]},
      {part:3,tag:'partition sill / upper half dropped into the notch',geos:tee,at:[0,0,0],stage:0,explode:[0,0,3*lift]}];}
  function elevation(svg,P,D){const {w,h,L,xt,lo,hi}=D,o=[],r=(x,X,z,Z,t)=>o.push(`<rect x="${x}" y="${-Z}" width="${X-x}" height="${Z-z}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    r(0,w,0,lo,'--p3');r(0,w,hi,h,'--p4');r(w,xt,0,h,'--p4');r(xt,xt+w,0,lo,'--p4');r(xt,xt+w,hi,h,'--p5');r(xt+w,L,0,h,'--p4');
    o.push(`<text x="0" y="8" font-size="4">The long sill seen from the outside: halved over the end sill, notched for the partition's</text>`);
    svg.setAttribute('viewBox',`-4 ${-h-8} ${L+8} ${h+20}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Sill halved at every intersection',eyebrow:'design-library / joinery / sill-halved-every-intersection',
    blurb:'An 8x6 redwood sill laid flat on brick and halved together where it meets another, at the corners and where a partition\'s sill runs in.',
    meta:[['Index','A10-46'],['Reference','HABS CA-1981 sheet 10 (Greene & Greene, 1908)'],['Scale','3 mm/in']],
    how:['The sills of a platform frame lie flat on the brick; the rims and joists stand on them. Halving them together keeps every sill\'s top in one plane, so the floor platform starts level, and locks each corner and tee against sliding apart.',
      'At the outside corner the long sill keeps its upper half and the end sill its lower; at the tee the long sill is cut down from above and the partition\'s sill keeps its upper half to drop into the notch. Lay the end sill, then the long sill over it, then the partition\'s.',
      'Watch the halving depth: half of 6 in, 3 in each, so the tops come flush. The sheet draws no anchor; nails or spikes through the laps are the usual fixing.',
      'Explode lifts the partition\'s sill, then the long sill; the end sill stays.',
      'End sill --p3 Overture red PETG, long sill --p4 Overture white, partition sill --p5 Overture green. Print each on its broad face; the halves are thin, so keep the first layer flat.'],
    public:{title:'Sill halved at every intersection',eyebrow:'Moraine Works / joinery / Sill halved at every intersection',
      blurb:'An 8x6 sill laid flat on the foundation and halved together at each corner and tee, as Greene & Greene drew it for the Gamble House in 1908.',
      meta:[['Reference','Greene & Greene, working drawings for the Gamble House, 1908 (HABS CA-1981, sheet 10)'],['Members','8x6 clear redwood, laid flat']],
      how:['The architects\' typical wall section reads "Sills 8 x 6 clear redwood halved together at all intersections." The sills lie flat on the brick and carry the floor platform.',
        'At a corner one sill keeps its upper half and the other its lower, so their tops come flush. Where a partition\'s sill runs in, the long sill is notched from above and the partition\'s sill drops in.',
        'Raising: the end sill, the long sill over it, the partition\'s sill into its notch. Explode runs it backwards.',
        'Shown at 3 mm to the inch. The drawing shows no anchor bolt; the fixing through the laps is not drawn.']},
    params:P,controls:[{key:'sc',label:'Scale',min:2,max:4,step:.25,unit:' mm/in',note:'Rebuilds every section and length.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at every lap face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 140 50',
    readouts:(P,D)=>[['Lap depth',(D.h/2/D.k).toFixed(2)+' in each','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok'],['Tops flush','yes','ok']],
    parts:[{n:1,name:'end sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'long sill',tok:'--p4',qty:1,status:'design'},{n:3,name:'partition sill',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.L/2,D.B/2,D.h],span:1.3*D.L,theta:-.9,phi:.9})});
})();
