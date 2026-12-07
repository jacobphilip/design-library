// A6-87 · Anchor-beam through-tenon cut flush, pinned ✅ HABS NJ-364 (the De Clerque barn, Closter NJ; C. P. Johnson 1936–37):
// sheet 24 draws the "10" x 12"" anchor beam's end flush with both H-posts' outer faces; sheet 23 draws a pin through the post at
// each anchor beam; sheet 22 dashes the beam stopping at the posts. No seed. Contrast A6-21: run out past the post and wedged.
// A length of H-post (9 x 9) with the beam's end: the beam body (10 wide) shoulders on the post's inner face (y = 0); its tenon,
// 3 in thick at the beam's full 12 in depth, runs through the post's mortise to its outer face (y = post) and stops flush; two 1 in
// pins cross it along x through the post's cheeks. Scale: stock = the post's width (9 in).
// Load: the hay and the beam's weight (−z) bear through the tenon's underside on the mortise's floor (gap clr); the roof's spread
// pulls the post off the beam (+y) and the pins carry it in shear, bearing on the tenon's holes; inward (−y) the shoulders bear.
// Choices: the tenon's thickness and the pins (two, 1 in, at the post's mid-depth) are this library's reading — the sheets show the
// flush end and a pin, not their sizes. Explode: the pins out along +x, then the beam back along −y; the post stays.
// Print the post on its side, the beam on its broad side, the pins upright; the pin holes are drawn as holes.
(function () {
  const A=Atlas,PI=Math.PI,P={stock:20,post:9,beam_w:10,beam_d:12,tenon:3,pin:1,pins:2,below:10,above:12,beam_l:16,clr:.2,open:0};
  const ccw=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s<0?Q.slice().reverse():Q;};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // a (y,z) outline with round holes (y,z,r), extruded along x from x0 to x1
  const yzx=(q,holes,x0,x1)=>{const s=A.poly(ccw(q));for(const [y,z,r] of holes)s.holes.push(A.circ(r,y,z));
    return A.extrude(s,x1-x0,0,48).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  const rect=(y0,y1,z0,z1)=>[[y0,z0],[y1,z0],[y1,z1],[y0,z1]];
  function derive(P){const k=P.stock/P.post,c=P.clr,pw=P.post*k,bw=P.beam_w*k,bd=P.beam_d*k,t=P.tenon*k,r=P.pin*k/2,n=Math.max(1,Math.round(P.pins));
    const zs=Array.from({length:n},(_,i)=>bd*(i+1)/(n+1)),yp=pw/2,L=P.beam_l*k,lo=-P.below*k,hi=bd+P.above*k;
    return {k,c,pw,bw,bd,t,r,n,zs,yp,L,lo,hi,wall:pw/2-t/2-c,relish:pw-yp-r-c,shoulder:(bw-t)/2,edge:Math.min(...zs)-r-c};}
  function pieces(P,D){const {c,pw,bw,bd,t,r,zs,yp,L,lo,hi}=D,out=[],hole=zs.map(z=>[yp,z,r+c]),open=P.open||0;
    const pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // the post: two cheeks either side of the mortise (bored for the pins), the solid below and above it
    pc(1,'post, front cheek / bored for the pins',[yzx(rect(0,pw,lo,hi),hole,-pw/2,-t/2-c)],2,[0,0,0]);
    pc(1,'post, back cheek / bored for the pins',[yzx(rect(0,pw,lo,hi),hole,t/2+c,pw/2)],2,[0,0,0]);
    pc(1,'post, below the mortise / the floor the tenon bears on',[box(-t/2-c,t/2+c,0,pw,lo,-c)],2,[0,0,0]);
    pc(1,'post, above the mortise',[box(-t/2-c,t/2+c,0,pw,bd+c,hi)],2,[0,0,0]);
    // the beam: body to the shoulders on the post's inner face; the tenon through to the outer face, flush, bored for the pins
    const ex=[0,-(pw+L/2+open),0];
    pc(2,'anchor-beam end / its shoulders on the post\'s inner face',[box(-bw/2,bw/2,-L,-c,0,bd)],1,ex);
    pc(2,'tenon / through the post, cut flush',[yzx(rect(-c,pw,0,bd),zs.map(z=>[yp,z,r+c]),-t/2,t/2)],1,ex);
    zs.forEach((z,i)=>pc(3,`pin ${i+1} / across the tenon through both cheeks`,[A.cyl(r,r,pw,0,0,0,32).rotateY(PI/2).translate(-pw/2,yp,z)],0,[pw+open,0,0]));
    return out;}
  function elevation(svg,P,D){const {c,pw,bd,r,zs,yp,L,lo,hi}=D,o=[];
    const R=(y,z,w,h,tk,dash)=>o.push(`<rect x="${y.toFixed(2)}" y="${(-z-h).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${tk?`var(${tk})`:'none'}" stroke="var(--ink)" stroke-width=".15"${dash?' stroke-dasharray=".6 .6"':''}/>`);
    R(0,lo,pw,-c-lo,'--p3');R(0,bd+c,pw,hi-bd-c,'--p3');R(-L,0,L,bd,'--p4');R(0,0,pw,bd,'--p4');R(0,lo,pw,hi-lo,null,true);
    for(const z of zs)o.push(`<circle cx="${yp.toFixed(2)}" cy="${(-z).toFixed(2)}" r="${r.toFixed(2)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".15"/>`);
    o.push(`<path d="M${(pw+2).toFixed(1)},${(-bd/2).toFixed(1)}h6m-2,-2l2,2 -2,2" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${(-L).toFixed(1)}" y="${(-lo+6).toFixed(1)}" font-size="3">On the post's mid-plane: the tenon flush; pulled (→), the pins bear</text>`);
    svg.setAttribute('viewBox',`${(-L-3).toFixed(1)} ${(-hi-4).toFixed(1)} ${(L+pw+16).toFixed(1)} ${(hi-lo+14).toFixed(1)}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/item/nj0216/';
  Atlas.run({title:'Anchor-beam through-tenon cut flush, pinned',eyebrow:'design-library / joinery / anchor-beam-flush-tenon',
    blurb:'The anchor beam of a Dutch H-bent tenoned through its post at the beam\'s full depth, the tenon cut off flush with the post\'s outer face and pinned across — no tongue past the post, no wedges.',
    meta:[['Index','A6-87'],['Reference','✅ HABS NJ-364 sheets 22–24 (the De Clerque barn)'],['Contrast','A6-21: the tenon run out past the post and wedged']],
    how:['The beam carries the hay laid over it and its own weight down through the tenon\'s underside onto the floor of the mortise. When the roof spreads the posts, the post is pulled off the beam (→ in the section); the two pins across the tenon carry that in shear, bearing on the tenon\'s holes. Pushed inward, the beam\'s shoulders bear on the post\'s inner face.',
      'Cut the mortise right through the post, 3 in wide and as tall as the beam. Cut the tenon to the post\'s full width and stop it flush with the outer face. Bore the post\'s cheeks and the tenon for the pins — offset the tenon\'s holes a little toward the shoulder (draw-boring) so the pins pull the shoulder tight. Explode draws the pins along +x, then the beam back out of the post along −y.',
      '<a href="'+src+'">HABS NJ-364, the De Clerque Farm Group, Closter NJ</a>, drawn by C. P. Johnson in 1936–37: sheet 24 draws the 10 x 12 anchor beam ending flush with both posts\' outer faces; sheet 23 draws a pin through each post at the beam. The tenon\'s thickness and the pins\' size and number are this page\'s reading. Compare A6-21, where the tenon runs out past the post and two wedges through it bear on the post.',
      'At the barn\'s scale (a 9 x 9 post) the mortise leaves 3 in of cheek either side of the tenon; the pins sit at the post\'s mid-depth, 4½ in from its outer face. GAP: chisels, a mallet, an auger and pin stock are not recorded here.',
      'Print the post\'s pieces on their sides, the beam on its broad side and the pins upright, so the bores print round.',
      'Post --p3 Overture red PETG; beam --p4 Overture white PETG; pins --p5 the third colour.'],
    public:{title:'Anchor-beam through-tenon cut flush, pinned',eyebrow:'Moraine Works / joinery / Anchor-beam through-tenon cut flush, pinned',
      blurb:'A Dutch barn\'s anchor beam tenoned right through its post, the tenon cut off flush with the post\'s outer face and held with pins across it.',
      meta:[['Reference','✅ Historic American Buildings Survey NJ-364, the De Clerque barn, sheets 22–24'],['Contrast','the extended, wedged anchor-beam tenon']],
      how:['The anchor beam joins the two tall posts of a Dutch barn\'s H-bent. The hay laid over it and its own weight bear down through the tenon onto the floor of the mortise. When the roof pushes the posts apart, the pins across the tenon hold each post to the beam; pushed the other way, the beam\'s shoulders bear on the post.',
        'The mortise goes right through the post and the tenon is cut off flush with its outer face. The pin holes are bored through the post and the tenon; offsetting the tenon\'s holes a little toward the shoulder makes the pins draw the joint tight as they are driven.',
        'From <a href="'+src+'">the Historic American Buildings Survey drawings of the De Clerque barn</a>, Closter, New Jersey: the 10 by 12 inch anchor beams end flush with the posts\' outer faces, and a pin is drawn through each post at the beam. In other Dutch barns the tenon runs on past the post as a tongue and is wedged.',
        'The tenon\'s thickness and the pins\' size and number are this page\'s reading of drawings that show the flush end and a pin but not their sizes.',
        'Each part has its own colour: the post, the beam, and the pins.']},
    params:P,controls:[
      {key:'stock',label:'Post width',min:12,max:60,step:.5,unit:' mm',note:'Scales everything; the barn\'s posts are 9 in.',affects:'all'},
      {key:'tenon',label:'Tenon thickness',min:2,max:4.5,step:.25,unit:' in',note:'Thicker: a stronger tenon, thinner cheeks either side of it.',affects:'all'},
      {key:'pins',label:'Pins',min:1,max:3,step:1,note:'Across the tenon at the post\'s mid-depth, spread over the beam\'s depth.',affects:'all'},
      {key:'pin',label:'Pin diameter',min:.75,max:1.5,step:.125,unit:' in',note:'A fatter pin carries more and weakens the tenon more.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap round the tenon in its mortise and round each pin.',affects:'all'},
      {key:'open',label:'Draw the pins',min:0,max:20,step:1,unit:' mm',note:'View only: pulls the pins and the beam farther apart in Explode.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-50 -60 90 80',
    readouts:(P,D)=>[['Cheek beside the tenon',(D.wall/D.k).toFixed(2)+' in',D.wall/D.k<2?'warn':'ok'],['Pin to the outer face',(D.relish/D.k).toFixed(2)+' in',D.relish/D.k<2.5?'warn':'ok'],
      ['Shoulder each side',(D.shoulder/D.k).toFixed(2)+' in',D.shoulder<=0?'warn':'ok'],['Pin to the tenon\'s edge',(D.edge/D.k).toFixed(2)+' in',D.edge/D.k<1.5?'warn':'ok'],
      ['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','beam +y through the post; pins +x']],
    works:{stroke:'explode',touch:[['tenon','post, below the mortise'],['tenon','post, front cheek'],['tenon','post, back cheek'],
      ['anchor-beam end','post, front cheek'],['pin 1','tenon'],['pin 1','post, front cheek'],['pin 1','post, back cheek']],moves:['pin 1','anchor-beam end'],stays:['post, front cheek']},
    parts:[{n:1,name:'H-post',tok:'--p3',qty:4,status:'design'},{n:2,name:'anchor beam',tok:'--p4',qty:2,status:'design'},{n:3,name:'pins',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,D.pw/2-D.L/3,(D.lo+D.hi)/2],span:1.25*Math.max(D.L+D.pw,D.hi-D.lo),theta:.75,phi:1.15})
  });
})();
