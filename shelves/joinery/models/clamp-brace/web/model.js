// A10-57 · Clamp brace (the clothes pin) — Shawver, Plank Frame Barn Construction (1904), p. 7: "The braces 3 3 3 are made of two 2 × 4
// inch stuff the required length, with a short piece of the same material forming a clamp brace somewhat similar in shape to a clothes
// pin"; p. 19–20, Fig. 1 ("Showing Method of Bracing") and Fig. 2 ("One Form of Brace Employed": two strips, a short block between at one
// end). Shown: a post plank (2x8) and the beam plank it carries (2x10), both 2 in thick; the brace's two 2x4 legs straddle both, 2 in
// apart, the short block between them at the foot butting the post's edge; 45°, legs 2 ft. sc = 2.5 mm/in. Load: the brace takes the
// racking as compression or tension through the spikes in double shear at each end. Explode: the brace slides out along its own line;
// the post and beam stay.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,pw:8,bd:10,H:36,L:40,leg:24,bw:4,blk:6,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,pw=P.pw*k,bd=P.bd*k,H=P.H*k,L=P.L*k,lg=P.leg*k,bw=P.bw*k*Math.SQRT2,y4=pw/2,zb=H-lg,z0=zb-y4;
    const leg=[[0,z0],[bw,z0],[lg+bd+y4+bw,H+bd],[lg+bd+y4,H+bd]];                       // 45°, the foot over the post, the head over the beam
    const b0=y4+c,b1=b0+P.blk*k,blk=[[b0,z0+b0-bw],[b1,z0+b1-bw],[b1,z0+b1],[b0,z0+b0]];   // the block between the legs, just past the post's edge
    return {k,c,t,pw,bd,H,L,lg,y4,leg,blk};}
  function pieces(P,D){const {c,t,pw,bd,H,L,y4,leg,blk,lg}=D,out=[],put=(part,tag,geos,stage,ex,o={})=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex,...o});
    put(1,'post plank / 2x8, 2 in thick',[box(-t/2+c/2,t/2-c/2,-y4,y4,0,H)],1,[0,0,0]);
    put(2,'beam plank / 2x10 on the post',[box(-t/2+c/2,t/2-c/2,-y4,L,H+c,H+bd)],1,[0,0,0]);
    put(3,'clamp brace / two 2x4 legs straddling post and beam, a short block between them at the foot',[yz(leg,-3*t/2,-t/2-c/2),yz(leg,t/2+c/2,3*t/2),yz(blk,-t/2+c,t/2-c)],0,[-5*t,0,0],{jump:true});
    return out;}
  function elevation(svg,P,D){const {pw,bd,H,L,y4,leg,blk}=D,o=[],pl=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`),rc=(y0,y1,z0,z1,tok)=>pl([[y0,z0],[y1,z0],[y1,z1],[y0,z1]],tok);
    rc(-y4,y4,0,H,'--p3');rc(-y4,L,H,H+bd,'--p4');pl(leg,'--p5');pl(blk,'--p6');
    o.push(`<text x="${-y4}" y="8" font-size="4">Side view: the legs over the post and beam, the block at the foot</text>`);
    svg.setAttribute('viewBox',`${-y4-4} ${-H-bd-4} ${L+y4+8} ${H+bd+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Clamp brace (the clothes pin)',eyebrow:'design-library / joinery / clamp-brace',
    blurb:'Two 2x4s, 2 in apart, with a short block between them at one end: Shawver\'s brace, spiked across a plank post and the plank it carries.',
    meta:[['Index','A10-57'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 7, p. 19–20 Figs. 1–2'],['Scale','2.5 mm/in']],
    how:['A plank frame has no mortise to tenon a brace into, so Shawver\'s brace is a clamp: two 2x4s with a short block between them at one end, "somewhat similar in shape to a clothes pin". The legs straddle a 2-in plank at each end and are spiked through.',
      'Make the brace on the ground: two 2x4s, the block spiked between them at the foot. Slip it over the post and the beam, the block against the post\'s edge, and spike through legs and plank.',
      'Keep the space exactly one plank: a loose clamp racks before the spikes bear.',
      'Explode slides the brace off along its own line.',
      'Post --p3 Overture red PETG, beam --p4 white, brace legs --p5 green, block --p6 Anycubic clear.'],
    public:{title:'Clamp brace (the clothes pin)',eyebrow:'Moraine Works / joinery / clamp brace',
      blurb:'A brace of two 2x4s with a block between them at one end, straddling the planks it braces: the plank-frame barn\'s brace.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x4 legs and block, 2x8 and 2x10 planks']],
      how:['The plank-frame barn\'s brace is "two 2 × 4 inch stuff the required length, with a short piece of the same material forming a clamp brace somewhat similar in shape to a clothes pin".',
        'The two legs straddle the post and the beam it carries; a short block between them at the foot butts the post. Spiked through, it braces the joint with no mortise.',
        'Raising: the post and beam, then the brace. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'leg',label:'Brace leg',min:12,max:30,step:1,unit:' in',note:'Rebuilds the brace at 45°.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 100',
    readouts:(P,D)=>[['Space between the legs','2 in = one plank','ok'],['Angle','45°','ok']],
    parts:[{n:1,name:'post plank',tok:'--p3',qty:1,status:'design'},{n:2,name:'beam plank',tok:'--p4',qty:1,status:'design'},{n:3,name:'brace legs',tok:'--p5',qty:2,status:'design'},{n:4,name:'block',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,D.L/3,D.H*.7],span:1.8*D.L,theta:-1,phi:1.15})});
})();
