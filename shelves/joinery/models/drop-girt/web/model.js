// A10-12 · Drop girt, braced frame; NLMA House Framing Details (1929), plate XII detail P.
// Seed: ribbon-let-in; chosen form is P's outer-face let-in, cropped to one post and joist.
// Typical 1929 actual sizes: 6x6 post 5⅝ square, 4x6 girt 3⅝×5⅝, 2x8 joist 1⅝×7½; sc=4.
// Load −z: joist underside stops on girt top; girt underside stops on the post housing floor.
// Girt projects outside the post; 1⅝ in embedment leaves 15.80 mm of post behind the housing.
// Default housing 22.90 high for 22.50 girt; every bearing face .20 apart; nails omitted, no pegs.
// Explode: joist +z first, girt −y out through the outer face next; post stays.
// Housing-depth and clearance controls rebuild geometry; Explode is rigid motion.
(function(){
  const A=Atlas,P={sc:4,post:5.625,gw:3.625,gh:5.625,t:1.625,jh:7.5,embed:1.625,length:26,height:26,
    jlen:20,seat:7,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,s=P.post*k,w=P.gw*k,h=P.gh*k,t=P.t*k,jh=P.jh*k,e=P.embed*k,
    L=P.length*k,H=P.height*k,J=P.jlen*k,a=P.seat*k,b=a+h+2*c,back=-s/2+e,front=back-w;
    return {k,c,s,w,h,t,jh,e,L,H,J,a,b,back,front,wall:s-e-c,bearing:e,fit:b-a-h};}
  function pieces(P,D){const {c,s,w,h,t,jh,L,H,J,a,b,back,front}=D;
    return [{part:1,tag:'housed post',at:[0,0,0],stage:0,explode:[0,0,0],geos:[
      box(-s/2,s/2,-s/2,s/2,0,a),box(-s/2,s/2,back+c,s/2,a,b),box(-s/2,s/2,-s/2,s/2,b,H)]},
      {part:2,tag:'drop girt',at:[0,0,0],stage:1,explode:[0,-w*2,0],geos:[box(-L/2,L/2,front,back,a+c,b-c)]},
      {part:3,tag:'joist',at:[0,0,0],stage:0,explode:[0,0,H],geos:[box(s/2+c,s/2+c+t,front,J,b,b+jh)]}];}
  function elevation(svg,P,D){const {c,s,h,jh,H,J,a,b,back,front}=D,o=[];
    const r=(y,Y,z,Z,tok,op=1)=>o.push(`<rect x="${y}" y="${-Z}" width="${Y-y}" height="${Z-z}" fill="var(${tok})" opacity="${op}" stroke="var(--ink)" stroke-width=".15"/>`);
    r(-s/2,s/2,0,a,'--p3');r(back+c,s/2,a,b,'--p3');r(-s/2,s/2,b,H,'--p3');r(front,back,a+c,b-c,'--p4');r(front,J,b,b+jh,'--p5',.65);
    o.push(`<path d="M${front+h/3},${-b-jh-12}v10m-2,-3l2,3 2,-3 M${(back-s/2)/2},${-a-h/2}v${h/3}m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    o.push(`<text x="${front}" y="8" font-size="3">P · outside ← → inside · load ↓ joist → girt → housing floor</text>`);
    svg.setAttribute('viewBox',`${front-6} ${-H-16} ${J-front+14} ${H+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Drop girt in a braced frame',eyebrow:'design-library / joinery / drop-girt',
    blurb:'A heavy floor girt is let into the outside of a post. The joist bears on the girt and the girt bears on the floor of its housing.',
    meta:[['Index','A10-12'],['Reference','NLMA 1929 · plate XII P'],['Form','Outer-face let-in · typical 4x6 girt / 6x6 post']],
    how:['The drop girt carries an upper floor across a braced frame. Its projection supports the joist; the housed portion transfers gravity into the post through the horizontal notch floor.',
      'With the post standing, bring the girt inward from the outside and seat it in the housing, then lower the joist. Explode lifts the joist before withdrawing the girt outward.',
      'This is the outer-face arrangement in detail P, reduced to one post and one joist. End framing between remote posts, nails and finishes are omitted. The coupon shows bearing, not a complete frame against racking or uplift.',
      'The housing-depth slider changes how much girt enters the post. Watch the wood remaining behind the housing; a deeper cut buys bearing at the expense of the post.',
      'Print the post on its inside face with the housing upward; print girt and joist on broad faces. Avoid elephant foot at the seat and splitting at the housing corners.',
      'Post --p3 Overture red PETG; girt --p4 Overture white; joist --p5 Overture green. Separate parts show the two horizontal stopping faces.'],
    public:{title:'Drop girt in a braced frame',eyebrow:'Moraine Works / joinery / Drop girt',
      blurb:'An upper-floor girt carried in the outside face of a post, with a joist resting on top.',
      meta:[['Reference','NLMA · House Framing Details · 1929 · plate XII P'],['Sections','Typical 1929 dressed lumber at 4 mm/in']],
      how:['The joist sends its weight into the girt top. The girt transfers this force into the horizontal floor of the post housing.',
        'The girt enters from outside the wall. Seat it in the housing, then lower the joist. Explode reverses this: joist up, girt outward, post fixed.',
        'The housing is an actual opening through the outer face. Increasing its depth gives more bearing while reducing the post section left behind it.',
        'The model selects detail P’s outer-face arrangement. Nails, finishes and remote end connections are omitted; frame stability and member capacity are not established by this coupon.',
        'Print the post with its inside face on the bed and its housing upward; lay girt and joist on broad faces. Protect housing corners and keep the bearing faces flat.']},
    params:P,controls:[{key:'embed',label:'Housing depth',min:1,max:2.5,step:.125,unit:' in',note:'Rebuilds the outer-face housing; deeper gives more bearing and less post behind it.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds housing height and back gap per mating face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-26 -120 120 134',
    readouts:(P,D)=>[['Fit per face',D.c.toFixed(2)+' mm',Math.abs(D.fit-2*D.c)<1e-6?'ok':'warn'],['Post behind housing',D.wall.toFixed(2)+' mm',D.wall<D.s/2?'warn':'ok'],
      ['Housing floor bearing',D.bearing.toFixed(2)+' mm',D.bearing<2?'warn':'ok'],['Girt / housing height',D.h.toFixed(2)+' / '+(D.b-D.a).toFixed(2)+' mm'],['Assembly','girt +y from outside · joist ↓']],
    parts:[{n:1,name:'housed post',tok:'--p3',qty:1,status:'design'},{n:2,name:'drop girt',tok:'--p4',qty:1,status:'design'},{n:3,name:'joist',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,D.J/4,D.H/2],span:150,theta:-2.35,phi:1.05})});
})();
