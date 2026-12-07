// A10-55 · Stays clasping the roof support and sub-support — Shawver, Plank Frame Barn Construction (1904), p. 8: "10 10 are stays of
// two 2 × 4 inch plank, with intervening 2-inch space"; p. 12–13 and Fig. 6: "At c is represented a sectional view of the sub-support, to
// which the stays d d are secured"; Fig. 2 (in the gambrel, the stay hangs from beside the purlin plate to the long diagonal).
// Shown: a stub of roof support (one 2x8, under the upper rafters, 3.8 in 12), a stub of sub-support (one 2x6, the arch, 43.5° by pixel
// on Fig. 2), and the stay — two 2x4s 2 in apart, square to the roof, the roof support between their heads and the sub-support between
// their feet. sc = 2.5 mm/in; the stay shown 2 ft deep. Load: the stay holds the arch up under the roof support (tension or compression
// as the roof loads); spikes through all three at each end. Explode: the stays come off ±x, the sub-support drops; the roof support stays.
(function () {
  const A=Atlas,PI=Math.PI,P={sc:2.5,t:2,rs:8,ss:6,sw:4,s2:3.8,arch:43.5,depth:24,L:24,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>.01?o:null;}
  const cut=(Q,p,d,ref,off=0)=>{const L=Math.hypot(d[0],d[1]),n=[-d[1]/L,d[0]/L],s=Math.sign(n[0]*(ref[0]-p[0])+n[1]*(ref[1]-p[1]))||1;return clip(Q,-s*n[0],-s*n[1],-s*(n[0]*p[0]+n[1]*p[1])-off);};
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);
  const add=(p,v,k=1)=>[p[0]+k*v[0],p[1]+k*v[1]],quad=(p,a,b,la,lb)=>[p,add(p,a,la),add(add(p,a,la),b,lb),add(p,b,lb)];
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,s2=P.s2/12,n2=Math.hypot(1,s2),u=[1/n2,s2/n2],nr=[s2/n2,-1/n2],L=P.L*k,sw=P.sw*k;
    const rs=quad(add([0,0],u,-L),u,nr,2*L,P.rs*k),a=P.arch*PI/180,ds=[Math.cos(a),Math.sin(a)],dn=[Math.sin(a),-Math.cos(a)];
    const M=add(add([0,0],u,sw/2),nr,P.depth*k),ss=quad(add(add(M,ds,-L),dn,c),ds,dn,1.4*L,P.ss*k);
    const foot=add(add(M,dn,P.ss*k+c),ds,0);let stay=quad(add([0,0],nr,c),u,nr,sw,3*P.depth*k);stay=cut(stay,foot,ds,[0,0]);
    return {k,c,t,u,nr,rs,ss,stay,L,ds};}
  function pieces(P,D){const {c,t,rs,ss,stay}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    put(1,'roof support / one 2x8 under the upper rafters',[yz(rs,-t/2+c/2,t/2-c/2)],2,[0,0,0]);
    put(2,'sub-support / one 2x6, the arch',[yz(ss,-t/2+c/2,t/2-c/2)],1,[0,0,-6*t]);
    for(const s of [-1,1])put(3,`stay, ${s<0?'near':'far'} plank / 2x4 square to the roof`,[yz(stay,s<0?-3*t/2:t/2,s<0?-t/2:3*t/2)],0,[s*4*t,0,0]);
    return out;}
  function elevation(svg,P,D){const {rs,ss,stay,L}=D,o=[],pl=(q,tok)=>{if(q)o.push(`<polygon points="${q.map(([y,z])=>y.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);};
    pl(rs,'--p3');pl(ss,'--p4');pl(stay,'--p5');o.push(`<text x="${-L}" y="${2.2*L}" font-size="4">In the bent's plane: the stay square to the roof, clasping both</text>`);
    svg.setAttribute('viewBox',`${-1.2*L} ${-0.6*L} ${2.4*L} ${3*L}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Stays clasping the roof support and sub-support',eyebrow:'design-library / joinery / plank-stays',
    blurb:'Two 2x4s, 2 in apart, square to the roof: the roof support passes between their heads and the sub-support between their feet.',
    meta:[['Index','A10-55'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 8, p. 12–13, Figs. 2 and 6'],['Scale','2.5 mm/in']],
    how:['In a Shawver bent the arch (the sub-support) runs below the roof support. A stay — two 2x4s with a 2-in space — hangs square to the roof and clasps both, so the purlin plate\'s load is shared down the arch.',
      'Set the stays after the roof supports and sub-supports are up; spike through both stay planks and the single plank between them, at each end.',
      'Cut the foot to the sub-support\'s lower edge so nothing hangs below it to catch the hay.',
      'Explode takes the stays off and drops the sub-support.',
      'Roof support --p3 Overture red PETG, sub-support --p4 white, stays --p5 green. Print flat.'],
    public:{title:'Stays clasping the roof support and sub-support',eyebrow:'Moraine Works / joinery / stays',
      blurb:'A pair of 2x4s, square to the roof, tying the arch of a plank-frame barn to the roof support above it.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 roof support, 2x6 sub-support, 2x4 stays']],
      how:['Shawver\'s roof is carried by an arch of single planks, the sub-supports, below the roof supports that lie under the rafters. Stays — two 2x4s with a 2-in space — hang square to the roof and clasp both.',
        'The single planks pass between the stay\'s two planks and are spiked through, so the arch and the roof work together.',
        'Raising: roof support, sub-support, stays. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch, the stay cut short.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'depth',label:'Stay depth',min:16,max:40,step:1,unit:' in',note:'Moves the sub-support; the stay\'s foot follows it.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gaps.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 150',
    readouts:(P,D)=>[['Stay',D.stay?'clasps both':'misses the sub-support',D.stay?'ok':'warn']],
    parts:[{n:1,name:'roof support',tok:'--p3',qty:1,status:'design'},{n:2,name:'sub-support',tok:'--p4',qty:1,status:'design'},{n:3,name:'stays',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,-P.depth*D.k/2],span:2.6*D.L,theta:-.8,phi:1.2})});
})();
