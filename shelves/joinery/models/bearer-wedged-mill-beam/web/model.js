// A6-75 · Bed-stone bearer wedged into a mill-beam pocket · HAER PA-64 (Betz's Mill, c. 1770) sheet 9 details A/B, sheet 6 detail D,
// sheet 9 detail F. The bed-stone bearer's square end slides into a pocket cut in the oak mill beam's side, the pocket longer along the
// beam than the bearer is wide; a tapered wedge driven in beside it forces the bearer laterally against the pocket's far end, so it
// "cannot pull free". Full size (measured): beam 11x18 (detail F, 3 in = 1 ft), bearer 16½ wide x 5½ deep (detail A 16.3 x 5.9, sheet 6
// D 16½ x 5), pocket mouth 19¾ in along the beam and 5 in deep (detail A); ESTIMATED: the wedge's taper (1 in 6), the end wall cut to it.
// Load −z: the bed stone's weight on the bearer bears on the pocket floor; the wedge's thrust (+u → −u) pushes the bearer onto the far
// end wall (u = 0). Explode: the wedge draws out of the pocket first (−y), then the bearer (−y). sc = 2.5 mm/in.
(function () {
  const A=Atlas,P={sc:2.5,bw:16.5,bh:5.5,mw:11,md:18,mouth:19.75,dp:5,top:5.5,taper:1/6,ext:3,lenB:28,lenM:40,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(q,z,Z)=>A.extrude(A.poly(ccw(q)),Z-z,z);                 // a plan polygon (x along the beam, y into it) between z and Z
  function derive(P){const k=P.sc,c=P.clr,bw=P.bw*k,bh=P.bh*k,mw=P.mw*k,md=P.md*k,dp=P.dp*k,g0=(P.mouth-P.bw)*k,g1=g0-dp*P.taper,
      zf=md-(P.top+P.bh)*k,zt=zf+bh+2*c,x0=-(P.lenM*k-P.mouth*k)/2,x1=x0+P.lenM*k;
    return {k,c,bw,bh,mw,md,dp,g0,g1,zf,zt,x0,x1,ext:P.ext*k,lenB:P.lenB*k,below:zf,above:md-zt,wall:mw-dp,lift:(P.lenB+12)*k};}
  function pieces(P,D){const {c,bw,bh,mw,md,dp,g0,g1,zf,zt,x0,x1,ext,lenB,lift}=D,X=bw;   // pocket: x 0..X+gap, y 0..dp (y = 0 the beam's face)
    const beam=[box(x0,x1,0,mw,0,zf),box(x0,x1,0,mw,zt,md),box(x0,x1,dp,mw,zf,zt),box(x0,0,0,dp,zf,zt),
      xy([[X+g0,0],[x1,0],[x1,dp],[X+g1,dp]],zf,zt)];                                     // the far end wall square, the wedge's end wall cut to its taper
    const bearer=[box(0,bw,-lenB,dp-c,zf,zf+bh)];                                          // seated on the floor and on the far end wall
    const t=P.taper,wedge=[xy([[X,-ext],[X,dp-c],[X+g1+c*t,dp-c],[X+g0+ext*t,-ext]],zf,zf+bh)];
    return [{part:1,tag:'mill beam / oak 11x18, a pocket cut in its side',geos:beam,at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'bed-stone bearer / oak 16½x5½, its square end in the pocket',geos:bearer,at:[0,0,0],stage:1,explode:[0,-lift,0]},
      {part:3,tag:'wedge / oak, driven in beside the bearer',geos:wedge,at:[0,0,0],stage:0,explode:[0,-lift-dp,0]}];}
  function elevation(svg,P,D){const {bw,mw,dp,g0,g1,x0,x1,ext,lenB}=D,X=bw,o=[],pg=(q,t)=>o.push(`<polygon points="${q.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    pg([[x0,0],[0,0],[0,dp],[X+g1,dp],[X+g0,0],[x1,0],[x1,mw],[x0,mw]],'--p3');pg([[0,-lenB],[bw,-lenB],[bw,dp],[0,dp]],'--p4');
    pg([[X,-ext],[X,dp],[X+g1,dp],[X+g0+ext*P.taper,-ext]],'--p5');
    o.push(`<path d="M${X+g0+12},${-ext-4}l-10,0m3,-2l-3,2 3,2" stroke="var(--ink)" fill="none"/><text x="${x0}" y="${-lenB-3}" font-size="4">Plan at the pocket: the wedge (→ −x) drives the bearer onto the far end wall</text>`);
    svg.setAttribute('viewBox',`${x0-4} ${-lenB-10} ${x1-x0+8} ${lenB+mw+14}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Bed-stone bearer wedged into a mill-beam pocket',eyebrow:'design-library / joinery / bearer-wedged-mill-beam',
    blurb:'The timbers under a millstone: each bearer\'s end slides into a pocket in the mill beam\'s side and a wedge locks it there.',
    meta:[['Index','A6-75'],['Reference','HAER PA-64, Betz\'s Mill, sheet 9 details A/B'],['Scale','2.5 mm/in']],
    how:['In Betz\'s Mill (c. 1770) the bed stone of each run rests on two oak bearers, and each bearer is carried at its ends by the oak mill beams of the hurst frame. The drawing\'s words: "the bed-stone bearer fits into the pocket of the mill beam; as the wedge is driven in, the bearer is forced laterally and locked into place so that it cannot pull free."',
      'Cut the pocket in the beam\'s side, 5 in deep and longer along the beam than the bearer is wide (19¾ in for a 16½-in bearer). Square its far end; cut the near end to the wedge\'s taper. Slide the bearer in, push it to the far end, and drive the wedge into the space left.',
      'Load: the stone\'s weight goes down through the bearer onto the pocket\'s floor; the wedge only holds it sideways. Leave the beam 7 in of wood under the pocket (the beam is 11x18) and don\'t let the pocket reach the beam\'s top.',
      'Not drawn here: the four wedges on top of the two bearers that level the bed stone (sheet 9 detail E). They level the stone; they don\'t hold the bearer, so they are the assembly\'s, not this row\'s.',
      'Explode draws the wedge out first, then the bearer, straight out of the pocket. Mill beam --p3 Overture red PETG, bearer --p4 Overture white, wedge --p5 Overture green. Print the beam on its side with the pocket open upward, the bearer and wedge flat.'],
    public:{title:'Bed-stone bearer wedged into a mill-beam pocket',eyebrow:'Moraine Works / joinery / Bed-stone bearer wedged into a mill-beam pocket',
      blurb:'How a 1770 Pennsylvania mill held the timbers under its millstones: a pocket, a bearer and a wedge.',
      meta:[['Reference','HAER PA-64, Betz\'s Mill, Lehigh County, PA (sheet 9, details A and B)'],['Members','oak mill beam 11x18, bearer 16½x5½']],
      how:['Each bed stone in Betz\'s Mill rests on two oak bearers, and each bearer\'s end sits in a pocket cut into the side of a mill beam. The pocket is longer than the bearer is wide.',
        'The bearer goes in and is pushed to the far end of the pocket, then a wedge is driven into the space left. The drawing says it is "forced laterally and locked into place so that it cannot pull free."',
        'The stone\'s weight bears on the pocket\'s floor; the wedge only holds the bearer in place.',
        'Explode takes the wedge out, then the bearer. Shown at 2.5 mm to the inch; the wedge\'s taper is estimated.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'dp',label:'Pocket depth',min:3,max:7,step:.5,unit:' in',note:'How far the bearer enters the beam; the wall behind it follows.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'The gap over the bearer and at the pocket\'s back; the bearing faces stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 150 90',
    readouts:(P,D)=>[['Wood under the pocket',(D.below/D.k).toFixed(1)+' in',D.below/D.k<4?'warn':'ok'],['Wood behind the pocket',(D.wall/D.k).toFixed(1)+' in',D.wall/D.k<4?'warn':'ok'],
      ['Wedge at the mouth / at the back',(D.g0/D.k).toFixed(2)+' / '+(D.g1/D.k).toFixed(2)+' in',D.g1<=0?'warn':'ok'],['Fit over the bearer',P.clr.toFixed(2)+' mm','ok']],
    works:{touch:[['bed-stone bearer','mill beam'],['wedge','bed-stone bearer'],['wedge','mill beam']]},
    parts:[{n:1,name:'mill beam',tok:'--p3',qty:1,status:'design'},{n:2,name:'bed-stone bearer',tok:'--p4',qty:1,status:'design'},{n:3,name:'wedge',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.bw/2,-D.lenB/3,D.md/2],span:1.3*(D.x1-D.x0),theta:-.9,phi:1.05})});
})();
