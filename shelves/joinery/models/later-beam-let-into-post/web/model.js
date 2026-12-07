// A6-82 · Later beam let into the face of an existing post ✅ HABS NY-6133 (Johannes Decker Barn) sheets 1 and 6: "9½" x 15" beam
// for later hayloft", drawn in plan and end on flush with the post's east face, the bent's own anchor brace beside it in the post's
// west part; no peg, block or notch drawn at its end (the original joints' pegs are). No seed.
// One H-post (15½ along the barn x 10 across), the end of the later beam in a housing cut in the post's inner face at its east corner,
// open on the inner face and the east face; beside it, in the west part of the post, the foot of the bent's original brace. The housing
// is the beam's full section plus clr each face, 1 in deep (ESTIMATED: the sheets draw the beam meeting the post's face, not into it).
// Load −z: the floor's weight comes down the beam onto the housing's floor (the post's wood under it); the housing's cheeks keep the
// end from sliding sideways (±x is stopped by the post's west cheek on one side only — the east side is open, which is how it went in).
// Explode: the beam slides out EAST (+x) along the open side, the way a later carpenter put it in between two standing posts — a beam
// 2 in longer than the gap can't be dropped in. Post and brace stay. Dimension controls rebuild the geometry.
// Print the post on its side (inner face up), the beam end flat, the brace flat; no CSG — the housing is the post around it.
(function () {
  const A=Atlas,P={stock:30,post_w:15.5,post_d:10,beam_w:9.5,beam_d:15,house:1,brace_t:6,brace_w:8.5,clr:.2,open:0};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const k=P.stock/P.post_d,c=P.clr,pw=P.post_w*k,pd=P.post_d*k,bw=P.beam_w*k,bd=P.beam_d*k,h=P.house*k,bt=P.brace_t*k,bwb=P.brace_w*k;
    const ext=6*k,H=bd+2*ext,run=16*k,side=pw-bw-bt;                                   // side: wood left between the brace and the beam
    return {k,c,pw,pd,bw,bd,h,bt,bwb,ext,H,run,side,bear:bw*h};}
  function pieces(P,D){const {k,c,pw,pd,bw,bd,h,bt,bwb,ext,H,run}=D,out=[];
    // the post: x 0..pw (west to east), y −pd..0 (its inner face at y = 0), z 0..H; the housing at the east corner: x pw−bw−c..pw, y −h−c..0
    const hx=pw-bw-c,hz0=ext-c,hz1=ext+bd+c;
    out.push({part:1,tag:'H-post / the housing cut in its inner face, open to the east',geos:[box(0,pw,-pd,0,0,hz0),box(0,pw,-pd,0,hz1,H),box(0,hx,-pd,0,hz0,hz1),box(hx,pw,-pd,-h-c,hz0,hz1)],
      at:[0,0,0],stage:1,explode:[0,0,0],union:true});
    out.push({part:2,tag:'later beam, its end / let 1 in into the post\'s corner, flush with its east face',geos:[box(pw-bw,pw,-h,run,ext,ext+bd)],
      at:[0,0,0],stage:0,explode:[pw+run*.6+P.open,0,0]});
    // the original brace foot, in the post's west part beside the beam: rising at 45° from the inner face, cut plumb on the face
    const z0=ext-bwb*.4,q=[[c,z0],[run*.9,z0+run*.9-c],[run*.9,z0+bwb*1.414+run*.9-c],[c,z0+bwb*1.414]];   // counter-clockwise in (y, z)
    out.push({part:3,tag:'the bent\'s original brace / its foot tenoned into the post (A6-03), beside the later beam',
      geos:[A.extrude(A.poly(q),bt-c,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(0,0,0)],at:[0,0,0],stage:1,explode:[0,0,0]});
    return out;}
  function elevation(svg,P,D){const {k,c,pw,pd,bw,bd,h,bt,ext,H,run}=D,o=[];
    const R=(x,z,dx,dz,t)=>o.push(`<rect x="${x.toFixed(2)}" y="${(-z-dz).toFixed(2)}" width="${dx.toFixed(2)}" height="${dz.toFixed(2)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    // left: plan at the beam's height (x along, y across); right: the post's inner face, looking at it (x along, z up)
    R(0,-pd,pw,pd,'--p3');R(pw-bw-c,-h-c,bw+c,h+c,'--p7');R(pw-bw,-h,bw,h+run*.6,'--p4');R(0,0,bt,run*.5,'--p5');
    const x0=pw+12;R(x0,0,pw,H,'--p3');R(x0+pw-bw,ext,bw,bd,'--p4');R(x0,ext-2*k,bt,bd*.7,'--p5');
    o.push(`<path d="M${x0+pw-bw/2},${-ext-bd-9}v6m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="0" y="${pd+6}" font-size="3">Plan: the housing at the post's east corner (left) · the inner face: load ↓ onto the housing's floor (right)</text>`);
    svg.setAttribute('viewBox',`-3 ${-H-12} ${2*pw+18} ${H+pd+22}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/item/ny1150/';
  Atlas.run({title:'Later beam let into the face of an existing post',eyebrow:'design-library / joinery / later-beam-let-into-post',
    blurb:'A beam added to a standing frame years later: its end let an inch into a housing cut at the corner of an old post, flush with the post\'s face, beside the bent\'s own brace. How a hayloft went into a Dutch barn.',
    meta:[['Index','A6-82'],['Reference','✅ HABS NY-6133 sheets 1 and 6'],['Interfaces','beam end in a corner housing; the original brace beside it']],
    how:['For putting a new beam into a frame that is already standing — a loft floor, a mow — where the posts are full of the old joints. The beam\'s end sits in a shallow housing at the post\'s corner, so its weight comes down on wood, not on a nail; it lies beside the bent\'s own brace, not through it.',
      'Cut the housing in each post with saw and chisel, the beam\'s section plus a hair, open on the inner face and on the face the beam lies flush with. The beam goes in SIDEWAYS: it is longer than the gap between the posts, so it is slid along the barn into both housings at once from the open side, then spiked.',
      '<a href="'+src+'">HABS NY-6133, the Johannes Decker Barn</a>: sheet 1 — "9½" x 15" beam for later hayloft" (also 8x15 and 8x12), each drawn flush with one face of its posts; sheet 6 draws the ends in section beside the anchor braces\' ends. The housing\'s depth is this page\'s reading: the sheets show the beam meeting the post, no peg, block or notch.',
      'GAP: no 15-in beams or chisels for a housing this size are recorded here; the coupon is the point. Explode slides the beam out east.',
      'Print the post on its side with the inner face up, so the housing prints as an open pocket; the beam end and the brace flat.',
      'Post --p3 Overture red PETG; the later beam --p4 Overture white PETG; the original brace --p5 the third colour, to show it is the old frame.'],
    public:{title:'Later beam let into the face of an existing post',eyebrow:'Moraine Works / joinery / Later beam let into the face of an existing post',
      blurb:'A beam added to an old barn frame: its end let into a shallow housing at the corner of a standing post, beside the original brace.',
      meta:[['Reference','✅ Historic American Buildings Survey NY-6133, the Johannes Decker Barn, sheets 1 and 6'],['Interfaces','beam end in a corner housing']],
      how:['When a hayloft floor was put into this barn long after it was built, three new beams had to go in between posts already full of the old joints. Each beam\'s end sits in a shallow pocket cut at the corner of the post, so the load bears on wood, and the beam lies beside the bent\'s original brace rather than through it.',
        'The beam is longer than the gap between the posts, so it cannot be dropped in. The pockets are open on one side, and the beam is slid in sideways, into both posts at once.',
        'From <a href="'+src+'">the Historic American Buildings Survey drawings of the Johannes Decker Barn</a>, Shawangunk, New York: "9½-inch by 15-inch beam for later hayloft", drawn flush with the face of its posts. How deep the pocket is, the drawings don\'t say.',
        'Explode slides the beam out sideways, the way it went in.',
        'Each part has its own colour: the post, the later beam, and the original brace beside it.']},
    params:P,controls:[
      {key:'stock',label:'Post width',min:15,max:60,step:1,unit:' mm',note:'Scales everything; the drawing\'s post is 10 in across.',affects:'all'},
      {key:'house',label:'Housing depth',min:.5,max:2.5,step:.25,unit:' in',note:'How far the beam\'s end goes into the post: its bearing, and how much post is cut away.',affects:'all'},
      {key:'beam_w',label:'Beam width',min:6,max:10,step:.5,unit:' in',note:'The drawing\'s beams are 8 and 9½ wide; wider leaves less post beside the brace.',affects:'all'},
      {key:'beam_d',label:'Beam depth',min:10,max:16,step:.5,unit:' in',note:'The drawing labels 12 and 15.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap per face in the housing.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-3 -45 60 60',
    readouts:(P,D)=>[['Post beside the beam',`${(D.side/D.k).toFixed(2)} in between the brace and the beam`,D.side<0?'warn':'ok'],
      ['Bearing',`${P.beam_w} x ${P.house} in on the housing's floor`,P.house<.75?'warn':'ok'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','+x: slid in sideways from the open face']],
    works:{stroke:'explode',touch:[['later beam','H-post']],moves:['later beam'],stays:['H-post','the bent\'s original brace']},
    parts:[{n:1,name:'H-post',tok:'--p3',qty:1,status:'design'},{n:2,name:'later beam',tok:'--p4',qty:1,status:'design'},{n:3,name:'original brace',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.pw/2,D.run/3,D.H/2],span:1.4*Math.max(D.H,D.run),theta:.9,phi:1.15})
  });
})();
