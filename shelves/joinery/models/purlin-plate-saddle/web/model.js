// A10-53 · Purlin plate on edge in the purlin post's saddle, the gambrel's rafters on it — Shawver, Plank Frame Barn Construction
// (1904), p. 9: "The upper ends of the purlin posts are cut down 4 inches, on a line parallel with the roof supports, and again at right
// angles with the first cut, forming a saddle, into which are placed the purlin plates"; p. 14: "purlin plate of two 2 × 8 plank set at
// right angles with roof"; Fig. 2 (the gambrel bent). Slopes measured off Fig. 2: lower roof 20.9 in 12, upper 3.8 in 12.
// Shown: the doubled purlin post's head (two 2x8s, 2 in apart, leaning 12° in), its saddle; the plate (two 2x8s on edge, square to the
// upper roof, 2 in apart); one lower and one upper 2x6 rafter meeting over the plate's outer corner on a mitre. Square to the UPPER
// roof is this library's reading (Shawver: "at right angles with the combined pressure"). sc = 2.5 mm/in. Load: both slopes −z onto the
// plate; the upper roof's slide down-slope is stopped by the saddle's shoulder (the ear). Explode: rafters lift, the plate lifts off
// the saddle square to the roof; the post stays.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,w:8,sp:2,s1:20.9,s2:3.8,lean:12,notch:4,rd:6,postL:30,L:40,rx:10,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>.01?o:null;}
  const cut=(Q,p,d,ref,off=0)=>{const L=Math.hypot(d[0],d[1]),n=[-d[1]/L,d[0]/L],s=Math.sign(n[0]*(ref[0]-p[0])+n[1]*(ref[1]-p[1]))||1;return clip(Q,-s*n[0],-s*n[1],-s*(n[0]*p[0]+n[1]*p[1])-off);};
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);
  const add=(p,v,k=1)=>[p[0]+k*v[0],p[1]+k*v[1]];
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,sp=P.sp*k,s1=P.s1/12,s2=P.s2/12,n2=Math.hypot(1,s2),u=[1/n2,s2/n2],nr=[s2/n2,-1/n2];
    const d1=P.rd*k*Math.hypot(1,s1),d2=P.rd*k*Math.hypot(1,s2),K=[0,0],Kt=[(d2-d1)/(s1-s2),s1*(d2-d1)/(s1-s2)+d1];   // the knee, underside and top
    const pl=s=>[add(add(K,u,s[0]),nr,c),add(add(K,u,s[1]),nr,c),add(add(K,u,s[1]),nr,w+c),add(add(K,u,s[0]),nr,w+c)];
    const plates=[pl([0,t]),pl([2*t,3*t])],Q=add(add(K,u,3*t),nr,w+2*c);            // the saddle's base under the plate's inner corner
    const ph=P.lean*PI/180,ax=[Math.sin(ph),Math.cos(ph)],no=[-Math.cos(ph),Math.sin(ph)],zb=-P.postL*k;
    const lb=(zb-Q[1])/ax[1],band=[add(Q,ax,lb),add(Q,ax,w),add(add(Q,no,w),ax,w),add(add(Q,no,w),ax,lb)];
    const base=cut(band,Q,u,add(Q,nr,5)),outer=add(K,u,-c),earTop=add(Q,nr,-P.notch*k);
    let ear=cut(band,Q,u,add(Q,nr,-5));ear=cut(ear,outer,nr,add(outer,u,-5));ear=cut(ear,earTop,u,add(earTop,nr,5));ear=cut(ear,K,[1,s1],[-5,-50],c*Math.hypot(1,s1));
    const y0=-20*k,y1=26*k,lower=cut([[y0,s1*y0],K,Kt,[y0,s1*y0+d1]],K,[Kt[0]-K[0],Kt[1]-K[1]],[y0,0],c/2),upper=cut([K,[y1,s2*y1],[y1,s2*y1+d2],Kt],K,[Kt[0]-K[0],Kt[1]-K[1]],[y1,0],c/2);
    return {k,c,t,w,sp,u,nr,plates,base,ear,lower,upper,L:P.L*k,rx:P.rx*k,zb,s1,s2,y0,y1,d2};}
  function pieces(P,D){const {c,t,sp,plates,base,ear,lower,upper,L,rx,nr,w}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos:geos.filter(Boolean),at:[0,0,0],stage,explode:ex});
    put(1,'purlin post / two 2x8s, 2 in apart, its head cut to a saddle',[base,ear].filter(Boolean).flatMap(q=>[yz(q,-sp/2-t,-sp/2),yz(q,sp/2,sp/2+t)]),2,[0,0,0]);
    plates.forEach((q,i)=>put(2,`purlin plate, ${i?'inner':'outer'} plank / 2x8 on edge, square to the upper roof`,[yz(q,-L/2,L/2)],1,[0,-nr[0]*3*w,-nr[1]*3*w]));
    put(3,'lower rafter / 2x6 at 20.9 in 12, mitred to the upper over the plate\'s outer corner',[yz(lower,rx-t/2,rx+t/2)],0,[0,0,6*w]);
    put(4,'upper rafter / 2x6 at 3.8 in 12, lying on the plate',[yz(upper,rx-t/2,rx+t/2)],0,[0,0,6*w]);
    return out;}
  function elevation(svg,P,D){const {plates,base,ear,lower,upper,zb,y0,y1,s2,d2}=D,o=[],pl=(q,tok)=>{if(q)o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);};
    pl(base,'--p3');pl(ear,'--p3');plates.forEach(q=>pl(q,'--p4'));pl(lower,'--p5');pl(upper,'--p6');
    o.push(`<text x="${y0}" y="${-zb+8}" font-size="4">Section at the knee: saddle, plate square to the upper roof, rafters mitred</text>`);
    svg.setAttribute('viewBox',`${y0-4} ${-s2*y1-d2-30} ${y1-y0+8} ${s2*y1+d2+30-zb+14}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Purlin plate in the purlin post\'s saddle',eyebrow:'design-library / joinery / purlin-plate-saddle',
    blurb:'At a Shawver gambrel\'s knee the leaning purlin post is cut to a saddle, the plank purlin plate sits in it square to the upper roof, and both slopes\' rafters land on it.',
    meta:[['Index','A10-53'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 9, p. 14, Fig. 2'],['Scale','2.5 mm/in']],
    how:['The purlin post leans in from the sill to the gambrel\'s break. Its head is cut down 4 in on a line parallel with the roof support and again square to that, leaving a saddle with a shoulder on the downhill side.',
      'Spike the plate\'s two 2x8s to a coupling block at the bent (A10-54), set them in the saddle on edge, square to the upper roof, and spike down through into the post\'s planks. The upper rafters lie flat on the plate; the lower ones butt them on a mitre over its outer corner, and are spiked to them.',
      'Lay out the saddle\'s two cuts from the roof support\'s line, not from the post: the post leans, the plate must not.',
      'Explode lifts the rafters and takes the plate off the saddle.',
      'Post --p3 Overture red PETG, plate --p4 white, lower rafter --p5 green, upper rafter --p6 Anycubic clear. Print the post planks flat so the saddle\'s shoulder prints crisp.'],
    public:{title:'Purlin plate in the purlin post\'s saddle',eyebrow:'Moraine Works / joinery / purlin plate in the saddle',
      blurb:'The knee of a plank-frame gambrel roof: the leaning purlin post cut to a saddle, the plank plate in it, both slopes\' rafters on it.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 post and plate planks, 2x6 rafters']],
      how:['In Shawver\'s gambrel barn a doubled purlin post leans in from the sill to the roof\'s break. Its head is "cut down 4 inches, on a line parallel with the roof supports, and again at right angles with the first cut, forming a saddle".',
        'The purlin plate, two 2x8s set on edge square to the roof, sits in the saddle; the shoulder left on the downhill side keeps it from sliding down the roof. The upper rafters lie on the plate and the lower ones butt them over its outer corner.',
        'Raising: post, plate, rafters. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch, the post cut short; the slopes are measured off the book\'s Fig. 2.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'lean',label:'Post lean',min:4,max:20,step:1,unit:'°',note:'Rebuilds the post and its saddle; the plate stays square to the roof.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps at the saddle, the plate and the mitre.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 110',
    readouts:(P,D)=>[['Saddle shoulder',D.ear?'4 in, on the downhill side':'none — the post misses the plate\'s outer face',D.ear?'ok':'warn'],['Slopes',P.s1+' and '+P.s2+' in 12 (Fig. 2)','ok']],
    parts:[{n:1,name:'purlin post',tok:'--p3',qty:2,status:'design'},{n:2,name:'purlin plate',tok:'--p4',qty:2,status:'design'},{n:3,name:'lower rafter',tok:'--p5',qty:1,status:'design'},{n:4,name:'upper rafter',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,-6*D.k],span:1.6*D.L,theta:-.75,phi:1.2})});
})();
