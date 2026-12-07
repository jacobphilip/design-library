// A10-58 · Nailers lapped across the outside of the posts — Shawver, Plank Frame Barn Construction (1904), p. 28: "The drawings indicate
// that the nailers are cut to fit between the posts, in which case they must be mortised, gained or toe nailed. The first two require
// unnecessary work, while the latter is not strong enough" — so Shawver's run across the posts' outer faces; Fig. 4 (four rows); the
// bill, p. 22: "24 nailers 2 × 6 × 12", side sills 2 × 8.
// Shown: three doubled wall posts (two 2x8s, 2 in apart: 6 in along the wall), two rows of 2x6 nailers on their outer faces, each row in
// two lengths breaking on the middle post's face at its centre line, and the 2x8 side sill across their feet. sc = 2 mm/in, posts 30 in
// apart (12'-6" in the barn). Load: the siding's weight −z through the spikes into the posts; the nailers brace the wall along its
// length. Explode: the nailers come off −y, then the side sill; the posts stay.
(function () {
  const A=Atlas,P={sc:2,t:2,w:8,sp:2,H:36,bay:30,nw:6,rows:[12,26],sill:8,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,H=P.H*k,bay=P.bay*k,X=[-bay,0,bay],hw=sp/2+t;return {k,c,t,w,sp,H,bay,X,hw,nw:P.nw*k,rows:P.rows.map(r=>r*k),sill:P.sill*k};}
  function pieces(P,D){const {c,t,w,sp,H,bay,X,hw,nw,rows,sill}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    X.forEach((x,i)=>put(1,`wall post ${i+1} / two 2x8s, 2 in apart`,[box(x-hw,x-sp/2,0,w,0,H),box(x+sp/2,x+hw,0,w,0,H)],2,[0,0,0]));
    put(2,'side sill / 2x8 across the posts\' feet',[box(-bay-hw,bay+hw,-t,-c,0,sill)],1,[0,-4*t,0]);
    rows.forEach((z,j)=>[[-bay-hw,-c/2,'west'],[c/2,bay+hw,'east']].forEach(([x0,x1,s])=>put(3,`nailer, row ${j+1}, ${s} length / 2x6 lapped across the posts, breaking on the middle post`,[box(x0,x1,-t,-c,z,z+nw)],0,[0,-8*t,0])));
    return out;}
  function elevation(svg,P,D){const {t,H,bay,X,hw,nw,rows,sill,c,sp}=D,o=[],rc=(x0,x1,z0,z1,tok)=>o.push(`<rect x="${x0.toFixed(1)}" y="${(-z1).toFixed(1)}" width="${(x1-x0).toFixed(1)}" height="${(z1-z0).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    X.forEach(x=>rc(x-hw,x+hw,0,H,'--p3'));rc(-bay-hw,bay+hw,0,sill,'--p4');rows.forEach(z=>{rc(-bay-hw,-c/2,z,z+nw,'--p5');rc(c/2,bay+hw,z,z+nw,'--p5');});
    o.push(`<text x="${-bay-hw}" y="8" font-size="4">The wall from outside: nailers across the posts, broken on a post's face</text>`);
    svg.setAttribute('viewBox',`${-bay-hw-4} ${-H-4} ${2*bay+2*hw+8} ${H+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Nailers lapped across the posts',eyebrow:'design-library / joinery / nailer-lapped-posts',
    blurb:'Shawver\'s wall nailers are not cut between the posts: they run across the posts\' outer faces and are spiked, each length breaking on a post.',
    meta:[['Index','A10-58'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 28, Fig. 4, bill p. 22'],['Scale','2 mm/in']],
    how:['The barn\'s vertical boards need horizontal nailers. Cut between the posts they must be mortised, gained or toe-nailed — work, or weak. Shawver laps them across the outside of the posts and spikes them.',
      'Run four rows of 2x6 a side, each length breaking on a post\'s face at its centre so both ends get spikes; a 2x8 side sill the same way across the posts\' feet and the floor\'s ends.',
      'Break the rows on different posts so no post carries every joint.',
      'Explode takes the nailers off, then the side sill.',
      'Posts --p3 Overture red PETG, side sill --p4 white, nailers --p5 green.'],
    public:{title:'Nailers lapped across the posts',eyebrow:'Moraine Works / joinery / nailers lapped across the posts',
      blurb:'Horizontal nailers spiked across the outside of a plank-frame barn\'s posts instead of being cut in between them.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x6 nailers, a 2x8 side sill, doubled 2x8 posts']],
      how:['Shawver on nailers cut to fit between the posts: they "must be mortised, gained or toe nailed. The first two require unnecessary work, while the latter is not strong enough."',
        'So his nailers run across the posts\' outer faces and are spiked to them, each length breaking on a post. The barn\'s vertical boards are nailed to the nailers.',
        'Raising: posts, side sill, nailers. Explode runs it backwards.',
        'Shown at 2 mm to the inch, two rows of four.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 160 50',
    readouts:(P,D)=>[['Joint','on the middle post\'s centre line, 3 in of face each side','ok']],
    parts:[{n:1,name:'wall posts',tok:'--p3',qty:6,status:'design'},{n:2,name:'side sill',tok:'--p4',qty:1,status:'design'},{n:3,name:'nailers',tok:'--p5',qty:4,status:'design'}],
    view:(P,D)=>({center:[0,0,D.H/2],span:1.4*(2*D.bay),theta:-1.9,phi:1.2})});
})();
