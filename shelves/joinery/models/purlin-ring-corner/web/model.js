// A6-50 · Purlin ring's corner under a hip ☑ HABS MA-929 sheet 6 (the Hadwen House, Nantucket, 1844–45, drawn by Gene Pandula, 1978): the
// roof framing plan draws a ring of purlin plates about ten feet in from every wall under the hipped roof, its four corners lying under the
// four hips; section A-A draws the ring's end plate on a corner post and a middle post, braced to both, and the jacks notched over it; the
// framing at the corner is not drawn — this is the ordinary way. Reading it: the long plate runs through the corner; the end plate is
// tenoned into its side over the corner post and pinned; the hip crosses the corner on the diagonal, and because a hip's underside, seated
// on its two faces, hangs lower on its centre line than the rafters beside it, the long plate's end is let down under it by that much. The
// jacks and commons bear on the plates' outer arrises. Load: the rafters' mid-span load and the hip's into the plates, down the corner post.
// Defaults (mm, a coupon): plates 18 × 24; post 16 square; the tenon 6 thick, 14 deep, 10 long; the hip 6 × 14 and a jack 6 × 12, at the
// roof's 6 in 12 (26.6°); every face 0.20 apart. The pin and the post's tenon are not drawn. Explode: the jack lifts (stage 0), the hip
// (1), the end plate draws its tenon out (2), the long plate lifts (3); the post stays.
(function () {
  const A=Atlas,P={w:18,h:24,ps:16,pl:40,tt:6,th:14,tl:10,ht:6,hd:14,rt:6,rd:12,pitch:26.6,lp:70,le:60,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);   // poly in (y,z), x0..x1
  const member=(q,ox,oy,ex,ey,w)=>A.extrude(A.poly(ccw(q)),w,0).rotateX(Math.PI/2).translate(0,w/2,0).rotateZ(Math.atan2(ey,ex)).translate(ox,oy,0);
  function derive(P){const c=P.clr,t=Math.tan(P.pitch*Math.PI/180),sl=t/Math.SQRT2,drop=P.ht/2*sl,zc=-drop,w2=P.w/2,z0=-P.h/2-P.th/2,z1=-P.h/2+P.th/2;
    const zu=r=>c-drop+r*sl,D=P.hd/Math.cos(Math.atan(sl)),r0=-24,r1=64,hip=[[r0,zu(r0)],[r1,zu(r1)],[r1,zu(r1)+D],[r0,zu(r0)+D]];
    const xj=34,ye=xj-P.rt/2-P.ht/2*Math.SQRT2-c,dj=P.rd/Math.cos(Math.atan(t)),y0=-44,ju=y=>c+(y+w2)*t,jack=[[y0,ju(y0)],[ye,ju(ye)],[ye,ju(ye)+dj],[y0,ju(y0)+dj]];
    return {c,t,sl,drop,zc,w2,z0,z1,hip,xj,jack,ok:P.tl<P.w&&P.th<P.h-2*drop};}
  function pieces(P,D){const {c,zc,w2,z0,z1,hip,xj,jack}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const m0=-P.tt/2-c,m1=P.tt/2+c,my=w2-P.tl-c;   // the mortise in the long plate's inner side
    pc(1,'post',[box(-P.ps/2,P.ps/2,-P.ps/2,P.ps/2,-P.h-c-P.pl,-P.h-c)],4,[0,0,0]);
    pc(2,'long plate',[box(w2,P.lp,-w2,w2,-P.h,0),box(-w2,m0,-w2,w2,-P.h,zc),box(m1,w2,-w2,w2,-P.h,zc),box(m0,m1,-w2,my,-P.h,zc),box(m0,m1,my,w2,-P.h,z0-c),box(m0,m1,my,w2,z1+c,zc)],3,[0,0,1.6*P.h]);
    pc(3,'end plate',[box(-w2,w2,w2+c,P.le,-P.h,0),box(-P.tt/2,P.tt/2,w2-P.tl,w2+c+.01,z0,z1)],2,[0,1.2*P.le,0]);
    pc(4,'hip',[member(hip,-w2,-w2,Math.SQRT1_2,Math.SQRT1_2,P.ht)],1,[P.lp,P.lp,2.2*P.h]);
    pc(5,'jack',[yz(jack,xj-P.rt/2,xj+P.rt/2)],0,[0,0,2.4*P.h]);
    return out;}
  function elevation(svg,P,D){const {w2}=D,o=[],poly=(q,tok,dash)=>o.push(`<polygon points="${q.map(([x,y])=>`${x.toFixed(2)},${(-y).toFixed(2)}`).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".25"${dash?' stroke-dasharray="1.2 .8"':''}/>`),R=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    poly(R(-w2,-w2,P.lp,w2),'--p3');poly(R(-w2,w2,w2,P.le),'--p5');poly(R(-P.tt/2,w2-P.tl,P.tt/2,w2),null,1);poly(R(-P.ps/2,-P.ps/2,P.ps/2,P.ps/2),null,1);
    const h=P.ht/2*Math.SQRT2,a=-w2-20,b=P.lp*.9;poly([[a-h,a],[a+h,a],[b+h,b],[b-h,b]].map(([x,y])=>[x,y]),'--p6');
    poly(R(D.xj-P.rt/2,-40,D.xj+P.rt/2,D.xj-P.rt/2-h),'--p4');
    o.push(`<text x="${(-w2-22).toFixed(1)}" y="48" font-size="3.4">Plan: the end plate tenoned into the long plate's side (dashed),</text>`,`<text x="${(-w2-22).toFixed(1)}" y="53" font-size="3.4">the post under the corner (dashed), the hip over it, a jack on the plate</text>`);
    svg.setAttribute('viewBox',`${(-w2-26).toFixed(1)} ${(-P.le-8).toFixed(1)} ${(P.lp+w2+34).toFixed(1)} ${(P.le+64).toFixed(1)}`);svg.innerHTML=o.join('');}
  const how=['Under a hipped roof whose rafters are too long to span from the plates to the ridge alone, the carpenters of the 1840s set a ring of purlin plates in the attic, about halfway up the rafters, on posts from the attic floor: two long plates under the side slopes and two short end plates under the hipped ends. Every common rafter and jack bears on it at mid-span. At a 45° hip the ring’s corners fall exactly under the hips.',
    'At each corner the long plate runs through; the end plate is tenoned into its side over the corner post and pinned, the post tenoned up under both. The hip crosses the corner on the diagonal. A hip is seated on its two faces, so along its centre line its underside hangs lower than the rafters beside it; the long plate’s end is let down under it by that much and the hip bears on the corner. The Nantucket house this comes from has one at each corner of its ring, the posts and braces round them drawn in section.',
    'Explode lifts the jack and the hip, draws the end plate’s tenon out of the long plate, and lifts the long plate; the post stays. The pin and the post’s tenon are not drawn.'];
  Atlas.run({title:'Purlin ring’s corner under a hip',eyebrow:'design-library / joinery / purlin-ring-corner',
    blurb:'The corner of a hipped roof’s ring of purlin plates: the end plate tenoned into the long plate’s side over the corner post, the long plate’s end let down under the hip that crosses it.',
    meta:[['Index','A6-50'],['Reference','☑ HABS MA-929 sheet 6 (the Hadwen House, Nantucket)'],['Interfaces','end plate tenoned into the long plate · the hip on the let-down corner · the plates on the post']],
    how:[...how,'Long plate --p3 Overture green PETG; end plate --p5 Overture red PETG; post --p1 Anycubic translucent purple PETG; hip --p6 Anycubic translucent clear PETG; jack --p4 Overture white PETG. Print the plates on a side, the hip and jack on a side, the post upright.'],
    public:{title:'Purlin ring’s corner under a hip',eyebrow:'Moraine Works / joinery / Purlin ring’s corner under a hip',
      blurb:'The corner of a hipped roof’s ring of purlin plates: the end plate tenoned into the long plate’s side over the corner post, the long plate’s end let down under the hip that crosses it.',
      meta:[['Reference','☑ Historic American Buildings Survey MA-929, the Hadwen House, sheet 6'],['Interfaces','end plate tenoned into the long plate · the hip on the let-down corner · the plates on the post']],how},
    params:P,controls:[
      {key:'pitch',label:'Roof pitch',min:18,max:45,step:.5,unit:'°',note:'Rebuilds. A steeper roof lets the corner down further under the hip.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-35 -68 131 124',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['The corner let down under the hip',D.drop.toFixed(2)+' mm',D.ok?'ok':'warn'],['Hip slope',(Math.atan(D.sl)*180/Math.PI).toFixed(1)+'°','ok'],['Assembly order','post · long plate · end plate → tenon into its side · hip · jacks']],
    works:{touch:[['long plate','post'],['end plate','long plate'],['hip','long plate'],['jack','long plate']]},
    parts:[{n:1,name:'post',tok:'--p1',qty:1,status:'design'},{n:2,name:'long plate',tok:'--p3',qty:1,status:'design'},{n:3,name:'end plate',tok:'--p5',qty:1,status:'design'},{n:4,name:'hip',tok:'--p6',qty:1,status:'design'},{n:5,name:'jack',tok:'--p4',qty:1,status:'design'}],
    view:(P,D)=>({center:[18,10,-14],span:2.4*P.lp,theta:-2.1,phi:1.0})});
})();
