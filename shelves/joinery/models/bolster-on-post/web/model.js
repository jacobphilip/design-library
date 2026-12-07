// A6-53 · Bolster on a post under a beam — a short timber laid along a beam on the post's head: the post's stub tenon up into a mortise in
// the bolster's underside, pegged across; the beam seated on the bolster's top, located by two oak dowels standing up out of the bolster
// into holes bored in the beam's underside. The beam's load spreads along the bolster instead of landing on the post's end grain alone:
// a pine ridge beam on an oak bolster 3½ ft long bears on 42 in of oak, not 10. Written 2026-09-27 for the Homestead Shop, Concept A
// (assemblies/homestead-shop/, round 2), whose garage drawing G2 draws a bolster 3.6 x 0.6 ft under the 1.4 ft ridge beam on 10x10 posts.
// ⚠ The drawing gives the bolster's size only: the tenon (3 x 8 in, 4 long), the peg and the dowels (1 in) are this library's reading.
// Defaults (mm, a coupon at 1:8): the post 32 square; the bolster 133 x 32 x 22 (42 x 10 x 7 in); the beam 25 x 54 (8 x 17 in); the
// tenon 25 along the bolster by 10 across, 13 long; the peg 3 across at the tenon's middle; the dowels 3, at ±45 (14 in), 8 into the
// bolster and 9 into the beam; every face 0.20 apart.
// Explode: the beam lifts off the dowels (stage 0), the dowels lift out (1), the peg draws out sideways (2), the bolster lifts off the
// tenon (3); the post stays.
(function () {
  const A=Atlas,P={post:32,ph:70,bl:133,bd:22,bw:25,bh:54,beam:220,tx:25,ty:10,tl:13,peg:3,dw:3,dx:45,din:8,dup:9,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(a,b,r)=>Array.from({length:24},(_,i)=>[a+r*Math.cos(i*Math.PI/12),b+r*Math.sin(i*Math.PI/12)]);
  const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
  const shape=(q,holes)=>{const s=A.poly(ccw(q));for(const h of holes||[])s.holes.push(A.poly(cw(h)));return s;};
  const up=(q,z0,z1,holes)=>A.extrude(shape(q,holes),z1-z0,z0);                                                     // plan (x,y), z0..z1
  const xz=(q,y0,y1,holes)=>A.extrude(shape(q,holes),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);                  // (x,z), y0..y1
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x along the beam, y across it, z up from the post's shoulders (the bolster's underside)
  function derive(P){const c=P.clr,h=P.post/2,pz=P.tl/2,zb=P.bd,zd=P.bd-P.din;return {c,h,pz,zb,zd,ok:P.tl<P.bd-P.din&&P.dx+P.dw<P.bl/2&&P.tx<P.post};}
  function pieces(P,D){const {c,h,pz,zb,zd}=D,{bl,bw,bh,tx,ty,tl,peg,dw,dx,dup}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const pegH=circle(0,pz,peg/2+c),dwH=[-dx,dx].map(x=>circle(x,0,dw/2+c));
    pc(1,'post',[box(-h,h,-h,h,-P.ph,0),xz(rect(-tx/2,0,tx/2,tl),-ty/2,ty/2,[pegH])],4,[0,0,0]);
    // the bolster: its two side slabs carry the peg's hole; the middle slab the mortise below and the dowels' holes above
    const B=bl/2,ym=ty/2+c,g=[];
    for(const [y0,y1] of [[-h,-ym],[ym,h]])g.push(xz(rect(-B,c,B,zb-c/2),y0,y1,[pegH]));
    g.push(box(-B,-tx/2-c,-ym,ym,c,tl+c),box(tx/2+c,B,-ym,ym,c,tl+c),box(-B,B,-ym,ym,tl+c,zd-c),up(rect(-B,-ym,B,ym),zd-c,zb-c/2,dwH));
    pc(2,'bolster',g,3,[0,0,50]);
    pc(3,'beam',[up(rect(-P.beam/2,-bw/2,P.beam/2,bw/2),zb+c/2,zb+dup+c,dwH),box(-P.beam/2,P.beam/2,-bw/2,bw/2,zb+dup+c,zb+bh)],0,[0,0,150]);
    pc(4,'peg',[xz(circle(0,pz,peg/2),-h-3,h+3)],2,[0,70,0]);
    pc(5,'dowels',[-dx,dx].map(x=>up(circle(x,0,dw/2),zd,zb+dup)),1,[0,0,100]);
    return out;}
  function elevation(svg,P,D){const {h,pz,zb,zd}=D,{bl,bh,tx,tl,peg,dw,dx,dup}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg(rect(-h,-P.ph,h,0),'--p3');pg(rect(-tx/2,0,tx/2,tl),'--p3',1);pg(rect(-bl/2,0,bl/2,zb),'--p4');pg(rect(-P.beam/2,zb,P.beam/2,zb+bh),'--p5');
    for(const x of [-dx,dx])pg(rect(x-dw/2,zd,x+dw/2,zb+dup),'--p6',1);
    o.push(`<circle cx="0" cy="${-pz}" r="${peg/2}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<text x="-110" y="${P.ph/2+10}" font-size="4.2">Along the beam: the beam on the bolster, the bolster on the post's tenon; the dowels dashed</text>`);
    svg.setAttribute('viewBox',`-114 ${-zb-bh-10} 228 ${zb+bh+P.ph+28}`);svg.innerHTML=o.join('');}
  const how=['A beam that lands on a post bears only on the post\'s top, a square of end grain as wide as the post. A bolster is a short timber laid along the beam on the post\'s head, so the beam bears along its length instead: here an oak bolster three and a half feet long under a pine ridge beam, which bears on 42 inches of oak instead of 10.',
    'The post\'s stub tenon goes up into a mortise in the bolster\'s underside and is pegged across. Two oak dowels stand up out of the bolster\'s top, and the beam, bored to take them, is lowered onto it, so it cannot slide off. Where the beam is scarfed over the post, the scarf lies on the bolster, one dowel in each length.',
    'Explode lifts the beam off the dowels, draws the dowels out, draws the peg out sideways and lifts the bolster off the tenon. The post stays.'];
  Atlas.run({title:'Bolster on a post under a beam',eyebrow:'design-library / joinery / bolster-on-post',
    blurb:'A short oak timber laid along a beam on the post\'s head, so the beam bears on its length, not on the post\'s end grain: pegged to the post\'s tenon, the beam on two dowels.',
    meta:[['Index','A6-53'],['Reference','the Homestead Shop\'s garage drawing G2 (a bolster 3.6 x 0.6 ft under a 1.4 ft ridge beam); the tenon, peg and dowels are a reading'],['Interfaces','the post\'s stub tenon into the bolster, pegged · the beam on two dowels']],
    how:[...how,'Post --p3 Overture green PETG; bolster --p4 Overture white PETG; beam --p5 Overture red PETG; peg --p6 Anycubic translucent clear PETG; dowels --p7 Overture black PETG. Print the bolster on its side so the mortise is a wall, and the beam on its side.'],
    public:{title:'Bolster on a post under a beam',eyebrow:'Moraine Works / joinery / Bolster on a post under a beam',
      blurb:'A short oak timber laid along a beam on the post\'s head, so the beam bears on its length, not on the post\'s end grain: pegged to the post\'s tenon, the beam on two dowels.',
      meta:[['Reference','a concept design\'s ridge beam on its centre posts'],['Interfaces','the post\'s stub tenon into the bolster, pegged · the beam on two dowels']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-114 -86 228 184',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Bearing',`the beam on ${P.bl} mm of bolster, not the post's ${P.post}`,D.ok?'ok':'warn'],['Assembly order','post · bolster onto the tenon · peg · dowels · beam']],
    works:{touch:[['bolster','post'],['beam','bolster'],['peg','bolster'],['peg','post'],['dowels','bolster'],['dowels','beam']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'bolster',tok:'--p4',qty:1,status:'design'},{n:3,name:'beam',tok:'--p5',qty:1,status:'design'},{n:4,name:'peg',tok:'--p6',qty:1,status:'design'},{n:5,name:'dowels',tok:'--p7',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,20],span:260,theta:-.7,phi:1.15})});
})();
