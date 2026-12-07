// A10-51 · Sill pair with a 6-in space, the posts standing in it — Shawver, Plank Frame Barn Construction (1904), p. 7–8: "The sill of
// the superstructure, marked 4, consists of two 2 × 8 inch plank, with 6-inch space between them"; p. 12: "The braces in the basement are
// permitted to extend up and between the sills of the superstructure"; p. 20, Fig. 1 (the sill planks F F on the bearer A).
// Shown: the joist bearers (three 2x10s, along x), the two sill planks across them (along y) 6 in apart, a filler of three 2x8s in the
// space under a doubled post's foot (the library's reading of the bill's "post fillers"), the post's foot, and a clamp brace's head
// risen into the space. sc = 2.5 mm/in. Load −z: the post on the filler, the filler on the bearer; the sill planks hold the post's foot
// and the brace head sideways. Explode: the post lifts, the brace drops away, the sill planks part ±x; the bearer and filler stay.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,w:8,sp:6,bd:10,L:32,fl:14,postH:22,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,bd=P.bd*k,L=P.L*k,fl=P.fl*k,H=P.postH*k;
    const a=PI/4,bw=4*k*Math.SQRT2,len=18*k,h=w*.75,b0=fl+h+c+k;   // the brace: 2x4 legs at 45°, its head between the sills beyond the filler
    const brace=[[b0-h,h],[b0+bw-h,h],[b0+bw+len*Math.cos(a),-len*Math.sin(a)],[b0+len*Math.cos(a),-len*Math.sin(a)]],block=[[b0-h,h],[b0+bw-h,h],[b0+bw,0],[b0,0]];
    return {k,c,t,w,sp,bd,L,fl,H,brace,block};}
  function pieces(P,D){const {c,t,w,sp,bd,L,fl,H,brace}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    put(3,'joist bearers / three 2x10s along the barn',[-1,0,1].map(i=>box(-L/2,L/2,i*t-t/2+c/2,i*t+t/2-c/2,-bd,-c)),3,[0,0,0]);
    put(2,'filler / three 2x8s in the sill\'s space, under the post\'s foot',[-1,0,1].map(i=>box(i*t-t/2+c/2,i*t+t/2-c/2,-w/2+c,fl,0,w)),3,[0,0,0]);
    for(const s of [-1,1])put(1,`sill plank, ${s<0?'west':'east'} / 2x8 on edge across the barn`,[box(s<0?-sp/2-t:sp/2,s<0?-sp/2:sp/2+t,-w,L,0,w)],1,[s*3*t,0,0]);
    put(4,'post foot / two 2x8s, 2 in apart, standing on the filler in the sill\'s space',[-1,1].map(s=>box(s<0?-sp/2+c:t/2,s<0?-t/2:sp/2-c,-w/2+c,w/2-c,w+c,w+H)),0,[0,0,1.3*H]);
    put(5,'clamp brace head / two 2x4s and a block, risen into the space',[yz(brace,-3*t/2+c/2,-t/2-c/2),yz(D.block,-t/2+c/2,t/2-c/2),yz(brace,t/2+c/2,3*t/2-c/2)],2,[0,0,-1.5*w]);
    return out;}
  function elevation(svg,P,D){const {t,w,sp,bd,L,fl,H,brace,c}=D,o=[],pl=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`),rc=(y0,y1,z0,z1,tok)=>pl([[y0,z0],[y1,z0],[y1,z1],[y0,z1]],tok);
    rc(-w,L,0,w,'--p3');rc(-w/2,fl,0,w,'--p4');rc(-w/2,w/2,w,w+H,'--p6');pl(brace,'--p1');
    o.push(`<text x="${-w}" y="${bd+8}" font-size="4">Along the sill: the post on its filler, the brace head between the planks</text>`);
    svg.setAttribute('viewBox',`${-w-4} ${-w-H-4} ${L+w+8} ${w+H+bd+20}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Sill pair with the posts standing in its space',eyebrow:'design-library / joinery / plank-sill-pair',
    blurb:'The superstructure\'s sill is two 2x8s on edge, 6 in apart: the doubled posts stand in the space, and the basement braces rise into it.',
    meta:[['Index','A10-51'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 7–8, p. 12, p. 20 Fig. 1'],['Scale','2.5 mm/in']],
    how:['A Shawver bent stands on its own sill: two 2x8s on edge across the barn, 6 in apart, lying on the basement\'s joist bearers. A doubled post is 6 in thick, so its foot drops into the space.',
      'Spike a filler of three 2x8s into the space under each post\'s foot, stand the post on it, spike through the sill planks. Between the posts the basement\'s clamp braces come up into the same space and are spiked there, which ties the basement to the frame.',
      'Keep the space 6 in exactly: the posts and the braces are sized to it.',
      'Explode lifts the post, drops the brace, parts the sill planks.',
      'Sill planks --p3 Overture red PETG, filler --p4 white, bearers --p5 green, post --p6 Anycubic clear, brace --p1 Anycubic brown. Print flat.'],
    public:{title:'Sill pair with the posts standing in its space',eyebrow:'Moraine Works / joinery / sill pair with a 6-in space',
      blurb:'Two planks on edge, 6 in apart, as the sill of a plank-frame bent: the posts stand in the space and the basement braces rise into it.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 sill planks and fillers, 2x10 bearers, 2x4 braces']],
      how:['Each bent of a plank-frame barn has its own sill across the barn: two 2x8s on edge with a 6-in space between them, lying on the basement\'s joist bearers.',
        'The posts, two planks with a 2-in space, are 6 in thick: their feet stand in the sill\'s space on filler blocks, spiked through. The basement\'s braces rise into the same space, binding the basement to the frame above.',
        'Raising: the bearers, the fillers and sill planks, the posts. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap between planks.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 70',
    readouts:(P,D)=>[['Space',P.sp+' in = a doubled post (2 + 2 + 2)','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'sill planks',tok:'--p3',qty:2,status:'design'},{n:2,name:'filler',tok:'--p4',qty:3,status:'design'},{n:3,name:'joist bearers',tok:'--p5',qty:3,status:'design'},{n:4,name:'post foot',tok:'--p6',qty:2,status:'design'},{n:5,name:'clamp brace head',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,D.L/3,D.w],span:2.2*D.L,theta:-.9,phi:1.1})});
})();
