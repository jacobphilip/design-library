// A6-77 · Bridge-tree keyed to the bray tree · HAER PA-64 (Betz's Mill, c. 1770) sheet 9 detail C (iso, ½ in = 1 ft). The front of the
// bridge-tree crosses over the bray tree, a housing in its underside straddling the bray tree; keys driven along the bray tree on each
// side of it, between its faces and the housing's cheeks, "adjust and lock the bridge-tree in place laterally as well as forward or
// backward"; "a wedge is bevelled on one side; a key is bevelled on two to prevent it from 'popping' out of joint". Full size (measured
// off detail C): bridge-tree 9 wide x 10 deep, bray tree a plank on edge about 4 x 13 (sheets 2/4: 5 x 12), keys about 18 in long and
// 2½ in deep. ESTIMATED: the housing 2½ in deep, the keys 1½ in thick at the butt, ¾ in at the point; the housing's cheeks cut to them.
// A key bevelled on both faces, laid against the bray tree's flat face, leaves the cheek to take the whole taper: drawn so.
// Load −z: the runner stone's weight, on the spindle's foot farther along the bridge-tree, comes down on the bray tree's top edge through
// the housing's roof; the lighter staff lifts the bray tree, and the bridge-tree's front with it. The keys take the bridge-tree's thrust
// along its length (±x). Explode: the keys draw out along the bray tree (−y), then the bridge-tree lifts off (+z). sc = 2.5 mm/in.
(function () {
  const A=Atlas,P={sc:2.5,bt:4,bh:13,bw:9,bd:10,hd:2.5,kb:1.5,kp:.75,kl:18,kb0:7.5,len:30,over:4,brayL:40,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(q,z,Z)=>A.extrude(A.poly(ccw(q)),Z-z,z);
  function derive(P){const k=P.sc,c=P.clr,bt=P.bt*k,bh=P.bh*k,bw=P.bw*k,bd=P.bd*k,hd=P.hd*k,kl=P.kl*k,ya=-bw/2-P.kb0*k,yb=ya+kl,
      tk=y=>(P.kb-(P.kb-P.kp)*(y-ya)/kl)*k;                                   // a key's thickness at y (the butt at ya, the point at yb)
    return {k,c,bt,bh,bw,bd,hd,kl,ya,yb,tk,len:P.len*k,over:P.over*k,brayL:P.brayL*k,z0:bh-hd,
      seat:bt,housing:[bt+2*tk(-bw/2),bt+2*tk(bw/2)],lift:(P.bd+6)*k};}
  function pieces(P,D){const {c,bt,bh,bw,bd,hd,ya,yb,tk,len,over,brayL,z0,lift}=D,h=bt/2,y0=-bw/2,y1=bw/2,cx=y=>h+tk(y);
    const bray=[box(-h,h,-brayL/2,brayL/2,0,bh)];
    const tree=[box(-len,over,y0,y1,bh,z0+bd),
      xy([[-len,y0],[-cx(y0),y0],[-cx(y1),y1],[-len,y1]],z0,bh),xy([[cx(y0),y0],[over,y0],[over,y1],[cx(y1),y1]],z0,bh)];
    const key=s=>xy([[s*h,ya],[s*h,yb],[s*cx(yb),yb],[s*cx(ya),ya]],z0,bh-c);
    return [{part:1,tag:'bray tree / oak plank on edge, the lever the lighter staff lifts',geos:bray,at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'bridge-tree / oak 9x10, a housing in its underside over the bray tree',geos:tree,at:[0,0,0],stage:1,explode:[0,0,lift]},
      {part:3,tag:'key, one side / oak, bevelled on two faces',geos:[key(1)],at:[0,0,0],stage:0,explode:[0,-(P.kl+P.bw)*D.k,0]},
      {part:4,tag:'key, the other side / oak, the same',geos:[key(-1)],at:[0,0,0],stage:0,explode:[0,-(P.kl+P.bw)*D.k,0]}];}
  function elevation(svg,P,D){const {bt,bh,bw,bd,hd,z0,tk,len,over}=D,h=bt/2,o=[],r=(x,z,w,hh,t)=>o.push(`<rect x="${x.toFixed(1)}" y="${(-z-hh).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    const t0=tk(0);r(-len*.5,bh,len*.5+over,z0+bd-bh,'--p4');r(-len*.5,z0,len*.5-h-t0,hd,'--p4');r(h+t0,z0,over-h-t0,hd,'--p4');r(-h,0,bt,bh,'--p3');r(h,z0,t0,hd,'--p5');r(-h-t0,z0,t0,hd,'--p6');
    o.push(`<path d="M${-len*.35},${-z0-bd-4}v-8m-2,3l2,-3 2,3" stroke="var(--ink)" fill="none"/><text x="${-len*.5}" y="8" font-size="4">Section along the bridge-tree: the housing, the bray tree and a key each side</text>`);
    svg.setAttribute('viewBox',`${-len*.5-4} ${-z0-bd-16} ${len*.5+over+8} ${z0+bd+28}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Bridge-tree keyed to the bray tree',eyebrow:'design-library / joinery / bridge-tree-keyed-bray',
    blurb:'The front of a mill\'s bridge-tree sits over the bray tree in a housing, held fore and aft by two keys the miller can drive.',
    meta:[['Index','A6-77'],['Reference','HAER PA-64, Betz\'s Mill, sheet 9 detail C'],['Scale','2.5 mm/in']],
    how:['The bridge-tree carries the stone spindle\'s foot; its rear is hinged on a post (A6-76) and its front lies across the bray tree, the long lever the lighter staff lifts to set the grind. Betz\'s Mill\'s drawing: "the keys adjust and lock the bridge-tree in place laterally as well as forward or backward."',
      'Cut a housing across the bridge-tree\'s underside wider than the bray tree, set it down over the bray tree\'s top edge, and drive a key along the bray tree into the space each side. Drive one and draw the other to move the tree forward or back; that is how the spindle is set plumb under the stone. "A key is bevelled on two [sides] to prevent it from popping out of joint": here each key\'s inner face lies flat on the bray tree and the housing\'s cheek is cut to its whole taper.',
      'Load: the stone\'s weight comes down through the housing\'s roof onto the bray tree\'s top edge; the keys only hold the tree along its length. The housing\'s depth and the keys\' taper are estimated.',
      'Explode draws both keys out along the bray tree, then lifts the bridge-tree off.',
      'Bray tree --p3 Overture red PETG, bridge-tree --p4 Overture white, keys --p5 Overture green and --p6 Anycubic clear. Print the bridge-tree upside down so the housing is open upward, the keys flat.'],
    public:{title:'Bridge-tree keyed to the bray tree',eyebrow:'Moraine Works / joinery / Bridge-tree keyed to the bray tree',
      blurb:'In a 1770 Pennsylvania mill, the front of the timber under the millstone\'s spindle sits over a lever in a housing and is set with two keys.',
      meta:[['Reference','HAER PA-64, Betz\'s Mill, Lehigh County, PA (sheet 9, detail C)'],['Members','oak bridge-tree 9x10, bray tree about 4x13']],
      how:['The bridge-tree carries the foot of the spindle that turns the runner stone. Its front end crosses the bray tree, the lever that is raised or lowered to set how fine the stones grind.',
        'A housing in the bridge-tree\'s underside straddles the bray tree, and a key is driven in along the bray tree on each side. The drawing says the keys "adjust and lock the bridge-tree in place laterally as well as forward or backward."',
        'The stone\'s weight bears on the bray tree\'s top edge; the keys only hold the bridge-tree along its length.',
        'Explode draws the keys out, then lifts the bridge-tree. Shown at 2.5 mm to the inch; the housing\'s depth and the keys\' taper are estimated.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'hd',label:'Housing depth',min:1.5,max:3.5,step:.25,unit:' in',note:'How deep the housing lets the bridge-tree down over the bray tree; the keys follow.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'The gap over each key; the roof and the keys\' faces stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 100 80',
    readouts:(P,D)=>[['Housing across, at its two faces',(D.housing[0]/D.k).toFixed(2)+' / '+(D.housing[1]/D.k).toFixed(2)+' in','ok'],
      ['Bridge-tree left over the housing',((D.bd-D.hd)/D.k).toFixed(1)+' in',(D.bd-D.hd)/D.k<6?'warn':'ok'],['Key at the butt / point',P.kb+' / '+P.kp+' in','ok'],['Gap over each key',P.clr.toFixed(2)+' mm','ok']],
    works:{touch:[['bridge-tree','bray tree'],['key, one side','bray tree'],['key, one side','bridge-tree'],['key, the other side','bray tree'],['key, the other side','bridge-tree']]},
    parts:[{n:1,name:'bray tree',tok:'--p3',qty:1,status:'design'},{n:2,name:'bridge-tree',tok:'--p4',qty:1,status:'design'},{n:3,name:'key, one side',tok:'--p5',qty:1,status:'design'},{n:4,name:'key, the other side',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[-D.len*.25,0,D.bh],span:1.3*D.brayL,theta:-.8,phi:1.1})});
})();
