// A6-76 · Bridge-tree hinged on a double tenon in a post, wedged · HAER PA-64 (Betz's Mill, c. 1770) sheet 9 detail D (iso, ½ in = 1 ft).
// The rear of the bridge-tree (the beam under a stone spindle's foot) ends in two thin tenons side by side, entering two tall mortise
// holes in an oak post: "the mortises and tenons allow the bridge-tree to move up and down like a hinge. As the wedge was driven in, it
// would adjust the forward or backward position of the bridge-tree." Full size (measured off detail D): post 10x10, bridge-tree 9 wide
// x 10 deep, tenons about 2 in thick, 4 in high, 3 in apart, the holes about 12 in high; the wedge 18 in long, flat, about 1½ in thick.
// ESTIMATED: the tenons' length (3 in) and the holes' depth (3½), the wedge's taper (3⅝ → 2½ in across 9 in) and the recess it lies in
// at the foot of the tree's end, cut to its bevel (the drawing shows a notch there and the wedge "bevelled on one side", detail C).
// This library's reading: at rest the tenons sit on the holes' floors (load −z: the stone's weight at the rear end); the 8 in above them
// is the room the end has to ride up. Fore-aft, the wedge between the tree's bevelled recess and the post's face holds the tree off the
// post (thrust +x → the post). Explode: the wedge slides out sideways (+y), then the tree draws back off the post (−x). sc = 2.5 mm/in.
(function () {
  const A=Atlas,P={sc:2.5,post:10,ph:30,bw:9,bd:10,tt:2,tg:3,th:4,tl:3,hd:3.5,hh:12,gap:1,z0:8,rd:1.5,rh:2.5,taper:1/8,wl:18,len:30,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(q,z,Z)=>A.extrude(A.poly(ccw(q)),Z-z,z);
  function derive(P){const k=P.sc,c=P.clr,s=P.gap*k,pw=P.post*k,bw=P.bw*k,bd=P.bd*k,tt=P.tt*k,tg=P.tg*k,th=P.th*k,tl=P.tl*k,hd=P.hd*k,hh=P.hh*k,
      zb=P.z0*k,zt0=zb+bd-th-1.5*k,rd=P.rd*k,rh=P.rh*k,t=P.taper,y0=-bw/2,y1=bw/2;
    const sx=y=>-s-rd-t*(y-y0);                                            // the recess's bevelled back face, x at y
    return {k,c,s,pw,bw,bd,tt,tg,th,tl,hd,hh,zb,zt0,rd,rh,t,y0,y1,sx,ph:P.ph*k,len:P.len*k,wl:P.wl*k,yt:[tg/2,tg/2+tt],
      inPost:tl-s,room:hh-th,lift:(P.len*.4)*k};}
  function pieces(P,D){const {c,s,pw,bw,bd,tt,tg,th,tl,hd,hh,zb,zt0,rh,t,y0,y1,sx,ph,len,wl,yt,lift}=D,out=[];
    const holes=[[-yt[1]-c,-yt[0]+c],[yt[0]-c,yt[1]+c]],hz0=zt0,hz1=zt0+hh;              // holes from the tenons' seat up
    const post=[box(0,pw,-pw/2,pw/2,0,hz0),box(0,pw,-pw/2,pw/2,hz1,ph),box(hd,pw,-pw/2,pw/2,hz0,hz1),
      box(0,hd,-pw/2,holes[0][0],hz0,hz1),box(0,hd,holes[0][1],holes[1][0],hz0,hz1),box(0,hd,holes[1][1],pw/2,hz0,hz1)];
    out.push({part:1,tag:'post / oak 10x10, two mortise holes in its face',geos:post,at:[0,0,0],stage:2,explode:[0,0,0]});
    const xr=-s-D.rd-t*bw-D.k,tree=[box(-len,xr,y0,y1,zb,zb+bd),                               // behind the recess
      box(xr,-s,y0,y1,zb+rh,zb+bd),                                                           // the end above the recess, its face at x = −s
      xy([[xr,y0],[sx(y0),y0],[sx(y1),y1],[xr,y1]],zb,zb+rh)];                                 // the recess's bevelled back face
    for(const [a,b] of [[-yt[1],-yt[0]],[yt[0],yt[1]]])tree.push(box(-s,-s+tl,a,b,zt0,zt0+th));      // the double tenon
    out.push({part:2,tag:'bridge-tree / oak 9x10, a double tenon at its rear end',geos:tree,at:[0,0,0],stage:1,explode:[-lift,0,0]});
    const wy0=y0-(wl-bw)/2,wy1=y1+(wl-bw)/2,wedge=[xy([[0,wy0],[0,wy1],[sx(wy1),wy1],[sx(wy0),wy0]],zb,zb+rh)];
    out.push({part:3,tag:'wedge / oak, flat, bevelled on one side',geos:wedge,at:[0,0,0],stage:0,explode:[0,wl+pw,0]});
    return out;}
  function elevation(svg,P,D){const {s,pw,bw,bd,tl,hd,hh,zb,zt0,th,rh,len,ph}=D,o=[],r=(x,z,w,h,t)=>o.push(`<rect x="${x.toFixed(1)}" y="${(-z-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    r(0,0,pw,ph,'--p3');o.push(`<rect x="0" y="${(-zt0-hh).toFixed(1)}" width="${hd.toFixed(1)}" height="${hh.toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width=".3" stroke-dasharray="1 1"/>`);r(-len*.6,zb,len*.6-s,bd,'--p4');r(-s,zt0,tl,th,'--p4');r(-s-D.rd-D.t*bw/2,zb,D.rd+D.t*bw/2+s,rh,'--p5');
    o.push(`<path d="M${-len*.3},${-zb-bd-4}v-8m-2,3l2,-3 2,3" stroke="var(--ink)" fill="none"/><text x="${-len*.6}" y="8" font-size="4">Side: the tenon in its tall hole, the wedge at the foot</text>`);
    svg.setAttribute('viewBox',`${-len*.6-4} ${-ph-6} ${len*.6+pw+8} ${ph+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Bridge-tree hinged on a double tenon',eyebrow:'design-library / joinery / bridge-tree-hinge-tenon',
    blurb:'The rear of a mill\'s bridge-tree: two thin tenons in tall mortise holes, so the tree can rise like a hinge, and a wedge to set it fore and aft.',
    meta:[['Index','A6-76'],['Reference','HAER PA-64, Betz\'s Mill, sheet 9 detail D'],['Scale','2.5 mm/in']],
    how:['The bridge-tree carries the foot of the stone spindle, and with it the runner stone\'s weight. Its front end rests on the bray tree, which the miller raises or lowers to set the grind (A6-77); its rear end has to let it, so it is hinged on a post. Betz\'s Mill\'s drawing: "the mortises and tenons allow the bridge-tree to move up and down like a hinge. As the wedge was driven in, it would adjust the forward or backward position of the bridge-tree."',
      'Cut two thin tenons side by side on the tree\'s end (2 in thick, 3 in apart) and two mortise holes in the post three times as tall as the tenons. Cut a shallow recess at the foot of the tree\'s end, its back bevelled to the wedge. Enter the tenons, then drive the flat wedge in between the recess and the post\'s face.',
      'Load: at rest the tenons sit on the holes\' floors and carry the rear end down; the room above them is the hinge\'s travel. The wedge takes the thrust that would push the tree against the post, and its depth sets where the spindle\'s foot stands fore and aft. The tenons\' length, the holes\' depth and the wedge\'s taper are estimated.',
      'Explode slides the wedge out sideways, then draws the tree back off the post.',
      'Post --p3 Overture red PETG, bridge-tree --p4 Overture white, wedge --p5 Overture green. Print the post on its back with the holes open upward, the tree on its side.'],
    public:{title:'Bridge-tree hinged on a double tenon',eyebrow:'Moraine Works / joinery / Bridge-tree hinged on a double tenon',
      blurb:'In a 1770 Pennsylvania mill, the timber under the millstone\'s spindle is hinged at one end on two tenons in tall mortises.',
      meta:[['Reference','HAER PA-64, Betz\'s Mill, Lehigh County, PA (sheet 9, detail D)'],['Members','oak post 10x10, bridge-tree 9x10']],
      how:['The bridge-tree carries the foot of the spindle that turns the runner stone. Its front end is raised or lowered to set how fine the stones grind, so its rear end is a hinge.',
        'Two thin tenons on the tree\'s end enter two mortise holes much taller than they are; the drawing says they "allow the bridge-tree to move up and down like a hinge."',
        'A flat wedge driven in between the tree\'s end and the post sets the tree forward or back.',
        'Explode takes the wedge out, then the tree. Shown at 2.5 mm to the inch; the tenons\' length and the wedge\'s taper are estimated.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'gap',label:'Wedge setting',min:.5,max:1.5,step:.25,unit:' in',note:'How far the wedge holds the tree off the post: the fore-aft adjustment.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'The gap each side of each tenon in its hole; the seat and the wedge stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 90',
    readouts:(P,D)=>[['Tenons in the post',(D.inPost/D.k).toFixed(2)+' in',D.inPost<=0||D.inPost>=D.hd?'warn':'ok'],['Room above the tenons',(D.room/D.k).toFixed(1)+' in','ok'],
      ['Post wall behind the holes',((D.pw-D.hd)/D.k).toFixed(1)+' in','ok'],['Fit each side of a tenon',P.clr.toFixed(2)+' mm','ok']],
    works:{touch:[['bridge-tree','post'],['wedge','bridge-tree'],['wedge','post']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'bridge-tree',tok:'--p4',qty:1,status:'design'},{n:3,name:'wedge',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[-D.len*.25,0,D.zb+D.bd/2],span:1.2*(D.len+D.pw),theta:-2.3,phi:1.0})});
})();
