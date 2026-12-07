// A6-67 · Rod grille between a sill and a girt ✅ HABS NY-6133 (Johannes Decker Barn) sheet 1: "2" ϕ RODS FOR GRILLE ENCLOSING
// ANIMALS — NOW MISSING", "APPROX. 11" O.C."; sheet 4: "2" ϕ RODS FOR GRILLE AT 3 CENTER BAYS"; sheet 6: the "4¾" x 5¾"" girt. No seed.
// Two post stubs on a sill; a girt between them; three round rods stepped into bored holes in the sill's top and the girt's underside.
// Scale: stock = the girt's width (5¾ in). The coupon is SHORT: the barn's rods stand 5'-3" clear; `rise` sets it (default 12 in).
// Load ±x: an animal pushes its head between two rods and leans — the rod bears on the walls of its two bores (gap clr), so it bends
// between them and cannot be pushed out of line. Lifting a rod is stopped by the girt over it; the girt is held by its posts.
// Choices: bores 1½ in deep both ends (ESTIMATED — the rods are missing on the barn); the girt butted between the posts with clr (the
// frame's A6-05 tenons left off so it can drop on). Explode: the girt lifts off first, then the rods; the sill and posts stay.
// Dimension controls rebuild the geometry. Print the sill and the girt on their sides, the rods upright; holes are drawn as holes.
(function () {
  const A=Atlas,P={stock:12,rod:2,oc:11,n:3,rise:12,bore:1.5,post:10,sill_w:10,sill_d:6,girt_d:4.75,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const rect=(x,X,y,Y)=>A.poly([[x,y],[X,y],[X,Y],[x,Y]]);
  function slab(x0,x1,y0,y1,z0,z1,xs,r){const s=rect(x0,x1,y0,y1);for(const x of xs)s.holes.push(A.circ(r,x,0));return A.extrude(s,z1-z0,z0,48);}
  function derive(P){const k=P.stock/5.75,c=P.clr,r=P.rod*k/2,oc=P.oc*k,n=Math.max(1,Math.round(P.n)),G=P.rise*k,b=P.bore*k,pw=P.post*k,sw=P.sill_w*k,sd=P.sill_d*k,gw=P.stock,gd=P.girt_d*k;
    const xs=Array.from({length:n},(_,i)=>(i-(n-1)/2)*oc),half=(n+1)*oc/2;          // the posts' inner faces an o.c. beyond the end rods
    return {k,c,r,oc,n,G,b,pw,sw,sd,gw,gd,xs,half,gapRod:oc-2*r,wallG:gw/2-r-c,wallS:sw/2-r-c};}
  function pieces(P,D){const {c,r,G,b,pw,sw,sd,gw,gd,xs,half}=D,out=[],top=G+gd+4*D.k;
    out.push({part:1,tag:'sill / under the posts, the rods\' bores in its top',geos:[box(-half-pw,half+pw,-sw/2,sw/2,-sd,-b),slab(-half-pw,half+pw,-sw/2,sw/2,-b,0,xs,r+c)],at:[0,0,0],stage:2,explode:[0,0,0],union:true});
    for(const s of [-1,1])out.push({part:1,tag:`post ${s<0?'1':'2'} / on the sill, the girt framed into it`,geos:[box(s<0?-half-pw:half,s<0?-half:half+pw,-sw/2,sw/2,0,top)],at:[0,0,0],stage:2,explode:[0,0,0]});
    out.push({part:2,tag:'girt / between the posts, the rods\' bores in its underside',geos:[slab(-half+c,half-c,-gw/2,gw/2,G,G+b,xs,r+c),box(-half+c,half-c,-gw/2,gw/2,G+b,G+gd)],
      at:[0,0,0],stage:0,explode:[0,0,top+P.open],union:true});
    xs.forEach((x,i)=>out.push({part:3,tag:`rod ${i+1} / 2 in round, in a bore at each end`,geos:[A.cyl(r,r,G+2*b-2*c,x,0,-b+c,48)],at:[0,0,0],stage:1,explode:[0,0,G+2*b+P.open]}));
    return out;}
  function elevation(svg,P,D){const {c,r,G,b,pw,sd,gd,xs,half}=D,o=[],top=G+gd+4*D.k;
    const R=(x,z,dx,dz,t)=>o.push(`<rect x="${x.toFixed(2)}" y="${(-z-dz).toFixed(2)}" width="${dx.toFixed(2)}" height="${dz.toFixed(2)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    R(-half-pw,-sd,2*half+2*pw,sd,'--p3');for(const s of [-1,1])R(s<0?-half-pw:half,0,pw,top,'--p3');
    R(-half+c,G,2*half-2*c,gd,'--p4');
    for(const x of xs){R(x-r,-b+c,2*r,G+2*b-2*c,'--p5');o.push(`<rect x="${(x-r-c).toFixed(2)}" y="${(-G-b).toFixed(2)}" width="${(2*r+2*c).toFixed(2)}" height="${b.toFixed(2)}" fill="none" stroke="var(--ink)" stroke-dasharray=".6 .6" stroke-width=".15"/>`);}
    const xm=(xs[0]+(xs[1]??xs[0]+D.oc))/2;o.push(`<path d="M${xm-6},${-G/2}h5m-2,-2l2,2 -2,2" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${-half-pw}" y="${sd+5}" font-size="3">A push between the rods (→) bears on each rod's two bores; the girt over them stops a rod lifting</text>`);
    svg.setAttribute('viewBox',`${-half-pw-3} ${-top-4} ${2*half+2*pw+6} ${top+sd+14}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/item/ny1150/';
  Atlas.run({title:'Rod grille between a sill and a girt',eyebrow:'design-library / joinery / rod-grille',
    blurb:'Round rods stood upright about 11 in apart, each stepped into a bore in the sill below and a bore in the girt above; the girt framed into the posts closes them in. The grille between a Dutch barn\'s threshing floor and the animals in its aisle.',
    meta:[['Index','A6-67'],['Reference','✅ HABS NY-6133 sheets 1, 4 and 6'],['Interfaces','rod in two bores; girt over the rods']],
    how:['The load is sideways: a cow or a horse puts its head between two rods to the hay on the threshing floor and leans. Each rod bears on the walls of its two bores and bends between them; it cannot come out of line, and it cannot lift because the girt sits over its head.',
      'Bore the sill and the girt on the same spacing. Stand the rods in the sill\'s bores, then bring the girt down over their heads — in the barn the girt is framed into its two posts at the raising, so the rods go in with it. Explode lifts the girt, then the rods.',
      '<a href="'+src+'">HABS NY-6133, the Johannes Decker Barn</a>: sheet 1 — "2" ϕ rods for grille enclosing animals — now missing, approx. 11" o.c."; sheet 4 — "at 3 center bays"; sheet 6 — the 4¾" x 5¾" girt and "grilles on south side only". The bores\' depth is this page\'s reading, since the rods are gone.',
      'The coupon is short: on the barn the rods stand 5\'-3" clear between the sill and the girt. The rise slider shows them at any height.',
      'Print the sill and the girt on their sides so the bores print as round holes, and the rods upright. GAP: no 2 in rod or dowel stock is recorded here.',
      'Sill and posts --p3 Overture red PETG; girt --p4 Overture white PETG; rods --p5 the third colour.'],
    public:{title:'Rod grille between a sill and a girt',eyebrow:'Moraine Works / joinery / Rod grille between a sill and a girt',
      blurb:'Round rods set upright about 11 inches apart, each stepped into a bore in the sill and a bore in the girt above — the feeding grille of a Dutch barn.',
      meta:[['Reference','✅ Historic American Buildings Survey NY-6133, the Johannes Decker Barn, sheets 1, 4 and 6'],['Interfaces','rod in two bores; girt over the rods']],
      how:['An animal in the aisle reaches between the rods to the hay on the threshing floor. When it leans, each rod bears on the walls of its two bores; the girt over the rods stops them lifting out.',
        'The sill and the girt are bored on the same spacing. The rods stand in the sill, and the girt — framed into its posts when the frame is raised — comes down over their heads.',
        'From <a href="'+src+'">the Historic American Buildings Survey drawings of the Johannes Decker Barn</a>, Shawangunk, New York: "2-inch rods for grille enclosing animals, approx. 11 inches on centre", in the three middle bays of the south side. The rods are missing on the barn; their bores remain.',
        'The model is shortened: on the barn the rods stand over five feet between the sill and the girt.',
        'Each part has its own colour: the sill and posts, the girt, and the rods.']},
    params:P,controls:[
      {key:'stock',label:'Girt width',min:10,max:40,step:.5,unit:' mm',note:'Scales everything; the drawing\'s girt is 5¾ in wide.',affects:'all'},
      {key:'oc',label:'Rod spacing',min:8,max:14,step:.5,unit:' in o.c.',note:'The record\'s 11 in; closer rods, smaller gaps for a head.',affects:'all'},
      {key:'rod',label:'Rod diameter',min:1.25,max:3,step:.25,unit:' in',note:'The record\'s 2 in; a fatter rod bends less and weakens the girt more.',affects:'all'},
      {key:'rise',label:'Clear height',min:8,max:63,step:1,unit:' in',note:'Sill to girt; the barn\'s is 63 in, the coupon\'s 12.',affects:'all'},
      {key:'bore',label:'Bore depth',min:.75,max:3,step:.25,unit:' in',note:'How far each rod is stepped in at each end.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap round each rod in its bore and at the girt\'s ends.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-60 -50 120 70',
    readouts:(P,D)=>[['Gap between rods',(P.oc-P.rod).toFixed(1)+' in',P.oc-P.rod<6?'warn':'ok'],['Girt wall beside a bore',D.wallG.toFixed(1)+' mm',D.wallG<2?'warn':'ok'],
      ['Sill wall beside a bore',D.wallS.toFixed(1)+' mm',D.wallS<2?'warn':'ok'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−z: rods into the sill, the girt down over them']],
    works:{stroke:'explode',touch:[['rod 1','sill'],['rod 1','girt'],['girt','post 1'],['girt','post 2'],['post 1','sill']],moves:['girt','rod 1'],stays:['sill']},
    parts:[{n:1,name:'sill and posts',tok:'--p3',qty:3,status:'design'},{n:2,name:'girt',tok:'--p4',qty:1,status:'design'},{n:3,name:'rods',tok:'--p5',qty:3,status:'design'}],
    view:(P,D)=>({center:[0,0,D.G/2],span:1.2*Math.max(2*D.half+2*D.pw,D.G+D.gd),theta:-.6,phi:1.1})
  });
})();
