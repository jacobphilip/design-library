// A6-83 · Board floor nailed to its joists ☑ HABS NY-6133 (Johannes Decker Barn) sheets 4 and 6 draw the later hayloft's floor as a
// band of boards (~1¼ in) on joists (~5½ in) — its members and nails are not drawn; the form is the ordinary one. No seed.
// Two joists along; three boards across them, edge to edge; the middle board in two lengths butted over the first joist's centreline
// (the next board's butt goes on another joist). Each board is face-nailed to every joist it crosses with two cut nails, the pair
// across the board's width; a butted length gets its own two at the butt. Scale: stock = the board's width (10 in).
// Load −z: hay, feet and the fork come down through the board onto the joist's top. The nails hold the board against cupping up (+z)
// and creeping (±x, ±y) by their grip in the joist — which is why a butt lands on a joist, never between.
// Choices: boards 10 x 1¼ (ESTIMATED; the sections draw ~1¼), joists 3 x 5½ (ESTIMATED width; drawn ~5½ deep), nails ¼ in square
// shank, 2 in into the joist (a 10d–12d cut nail). Explode: the nails come out first (+z), then the boards lift; the joists stay.
// Print the joists on their sides, the boards flat, the nails upright in the third colour; no CSG — every nail hole is the board around it.
(function () {
  const A=Atlas,P={stock:36,board_w:10,board_t:1.25,joist_w:3,joist_d:5.5,oc:24,nail:.25,embed:2,proud:.12,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // a slab x0..x1, y0..y1, z0..z1 with square holes [hx0,hx1,hy0,hy1] through it, emitted as boxes that miss the holes
  function holed(x0,x1,y0,y1,z0,z1,holes){const xs=[x0,x1,...holes.flatMap(h=>[h[0],h[1]])].filter(v=>v>=x0&&v<=x1).sort((a,b)=>a-b),out=[];
    for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];if(b-a<1e-6)continue;const m=(a+b)/2,cut=holes.filter(h=>h[0]<m&&h[1]>m).sort((p,q)=>p[2]-q[2]);let y=y0;
      for(const h of cut){if(h[2]>y)out.push(box(a,b,y,h[2],z0,z1));y=Math.max(y,h[3]);}if(y1>y)out.push(box(a,b,y,y1,z0,z1));}return out;}
  function derive(P){const k=P.stock/P.board_w,c=P.clr,bw=P.board_w*k,bt=P.board_t*k,jw=P.joist_w*k,jd=P.joist_d*k,oc=P.oc*k,nl=P.nail*k,emb=P.embed*k,pr=P.proud*k;
    const J=[0,oc],yb0=-jw/2-5*k,yb1=oc+jw/2+5*k;                                     // joist centres along y (the board runs along y, across them)
    const X=[-bw-c,0,bw+c];                                                            // board centres along x (along the joists)
    return {k,c,bw,bt,jw,jd,oc,nl,emb,pr,J,X,yb0,yb1,hole:nl+2*c,wallX:(bw-2*(nl+2*c))/3,lap:jw/2-c/2};}
  function pieces(P,D){const {c,bw,bt,jw,jd,nl,emb,pr,J,X,yb0,yb1}=D,out=[],h=nl/2+c,sq=(x,y)=>[x-h,x+h,y-h,y+h];
    const nails=[];                                                                    // [x, y, board index, length]
    X.forEach((x,i)=>J.forEach((y,j)=>{if(i===1&&j===0){for(const s of [-1,1])for(const t of [-1,1])nails.push([x+t*bw/4,y+s*jw/4,i,s]);}
      else for(const t of [-1,1])nails.push([x+t*bw/4,y,i,i===1?1:0]);}));
    out.push({part:1,tag:'joists / along, 2 ft apart, the nails\' holes in their tops',geos:J.flatMap(y=>[box(-1.6*bw-c,1.6*bw+c,y-jw/2,y+jw/2,-jd,-emb),
      ...holed(-1.6*bw-c,1.6*bw+c,y-jw/2,y+jw/2,-emb,0,nails.filter(n=>Math.abs(n[1]-y)<jw).map(n=>sq(n[0],n[1])))]),at:[0,0,0],stage:2,explode:[0,0,0],union:true});
    X.forEach((x,i)=>{const mine=nails.filter(n=>n[2]===i),ex=[0,0,bt+emb+jd+P.open],x0=x-bw/2,x1=x+bw/2;
      if(i!==1){out.push({part:2,tag:`board ${i+1} / across both joists, nailed to each`,geos:holed(x0,x1,yb0,yb1,0,bt,mine.map(n=>sq(n[0],n[1]))),at:[0,0,0],stage:1,explode:ex,union:true});return;}
      for(const s of [-1,1]){const [a,b]=s<0?[yb0,J[0]-c/2]:[J[0]+c/2,yb1];
        out.push({part:2,tag:`board 2, ${s<0?'short':'long'} length / butted over the first joist, nailed`,geos:holed(x0,x1,a,b,0,bt,mine.filter(n=>n[3]===s).map(n=>sq(n[0],n[1]))),at:[0,0,0],stage:1,explode:ex,union:true});}});
    nails.forEach(([x,y,i],n)=>out.push({part:3,tag:`nail ${n+1} / cut nail through board ${i+1} into a joist`,geos:[box(x-nl/2,x+nl/2,y-nl/2,y+nl/2,-emb+c,bt+pr)],
      at:[0,0,0],stage:0,explode:[0,0,2*(bt+emb+jd)+P.open]}));
    return out;}
  function elevation(svg,P,D){const {c,bw,bt,jw,jd,nl,emb,pr,J,X,yb0,yb1}=D,o=[];
    const R=(x,z,dx,dz,t)=>o.push(`<rect x="${x.toFixed(2)}" y="${(-z-dz).toFixed(2)}" width="${dx.toFixed(2)}" height="${dz.toFixed(2)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    // a section across the boards (y horizontal): the joists end on, board 2's butt over the first, a nail each side of the butt
    for(const y of J)R(y-jw/2,-jd,jw,jd,'--p3');
    R(yb0,0,J[0]-c/2-yb0,bt,'--p4');R(J[0]+c/2,0,yb1-J[0]-c/2,bt,'--p4');
    for(const s of [-1,1])R(J[0]+s*jw/4-nl/2,-emb,nl,emb+bt+pr,'--p5');R(J[1]-nl/2,-emb,nl,emb+bt+pr,'--p5');
    o.push(`<path d="M${(J[0]+J[1])/2},${-bt-9}v6m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${yb0}" y="${jd+6}" font-size="3">Across the boards: load ↓ onto the joists · the butt over a joist, a nail each side</text>`);
    svg.setAttribute('viewBox',`${yb0-3} ${-bt-pr-12} ${yb1-yb0+6} ${bt+pr+jd+22}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/item/ny1150/';
  Atlas.run({title:'Board floor nailed to its joists',eyebrow:'design-library / joinery / board-floor-nailed',
    blurb:'Floor boards laid edge to edge across joists, each face-nailed to every joist it crosses with two cut nails, the ends butted over a joist and staggered. The plain floor of a loft or a mow.',
    meta:[['Index','A6-83'],['Reference','☑ HABS NY-6133 sheets 4 and 6 (the floor\'s depth only)'],['Interfaces','board on joist, two nails a crossing, butt on a joist']],
    how:['The load is straight down — hay, feet, a fork — and the joist carries it. The nails only keep the board flat and in place: they stop it cupping up as it dries and creeping along the joists, and they are why a butt joint must land on a joist, where both ends get their own two nails.',
      'Lay the boards across the joists edge to edge. Nail each one to every joist it crosses, two nails a crossing, a third of the board\'s width in from each edge. Where a board comes in two lengths, cut the butt on a joist\'s centreline and stagger the butts board to board.',
      '<a href="'+src+'">HABS NY-6133, the Johannes Decker Barn</a>: the later hayloft\'s floor, drawn on sheets 4 and 6 as a board layer (~1¼ in) on joists (~5½ in) — the boards, joists and nails themselves are not drawn; their sizes here are this page\'s reading.',
      'GAP: no cut nails or 10-in boards are recorded here; the printed coupon is the point. Explode draws the nails, then lifts the boards.',
      'Print the joists on their sides, the boards flat, the nails upright — at this scale a nail is under a millimetre square, so print them as a batch and treat them as markers.',
      'Joists --p3 Overture red PETG; boards --p4 Overture white PETG; nails --p5 the third colour so each one reads.'],
    public:{title:'Board floor nailed to its joists',eyebrow:'Moraine Works / joinery / Board floor nailed to its joists',
      blurb:'The plainest floor there is: boards laid across joists, nailed twice at every crossing, the ends butted over a joist.',
      meta:[['Reference','☑ Historic American Buildings Survey NY-6133, the Johannes Decker Barn (the hayloft floor)'],['Interfaces','board on joist, nails']],
      how:['The weight on a floor goes straight down through the boards into the joists. The nails do a smaller job: they keep each board flat as it dries and stop it creeping, which is why a board that comes in two pieces is always joined over a joist, so each end has its own nails.',
        'The boards run across the joists, edge to edge, two nails at every joist. Joints between lengths are staggered from board to board so no one joist carries them all.',
        'Drawn for the later hayloft floor of <a href="'+src+'">the Johannes Decker Barn</a>, Shawangunk, New York, whose survey drawings show the floor\'s boards and joists as layers but not their pieces.',
        'Explode pulls the nails first, then lifts the boards.',
        'Each part has its own colour: the joists, the boards, and the nails.']},
    params:P,controls:[
      {key:'stock',label:'Board width',min:20,max:60,step:1,unit:' mm',note:'Scales everything; the reading is a 10-in board.',affects:'all'},
      {key:'board_t',label:'Board thickness',min:.75,max:2,step:.125,unit:' in',note:'Thicker spans further between joists; the nails get longer.',affects:'all'},
      {key:'oc',label:'Joist spacing',min:12,max:32,step:1,unit:' in',note:'Wider spacing, fewer joists, more spring in the board.',affects:'all'},
      {key:'nail',label:'Nail shank',min:.125,max:.375,step:.0625,unit:' in',note:'A cut nail\'s shank near the head; bigger holds better and splits more.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap per face round each nail and at the butt.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-40 -25 140 45',
    readouts:(P,D)=>[['Board span',`${P.oc} in over ${P.board_t} in: ${(P.oc/P.board_t).toFixed(0)} : 1`,P.oc/P.board_t>24?'warn':'ok'],
      ['Wood beside the nails',D.wallX.toFixed(1)+' mm',D.wallX<2*D.nl?'warn':'ok'],['Butt on the joist',`${(D.lap/D.k).toFixed(2)} in each side`,D.lap/D.k<1.25?'warn':'ok'],
      ['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−z: boards laid on, nails driven down']],
    works:{stroke:'explode',touch:[['board 1','joists'],['board 3','joists'],['board 2, short length','joists'],['board 2, long length','joists'],['nail 1','board 1'],['nail 1','joists']],moves:['nail 1','board 1'],stays:['joists']},
    parts:[{n:1,name:'joists',tok:'--p3',qty:2,status:'design'},{n:2,name:'boards',tok:'--p4',qty:4,status:'design'},{n:3,name:'cut nails',tok:'--p5',qty:12,status:'design'}],
    view:(P,D)=>({center:[0,D.oc/2,0],span:1.15*Math.max(3.4*D.bw,D.yb1-D.yb0),theta:-.7,phi:.95})
  });
})();
