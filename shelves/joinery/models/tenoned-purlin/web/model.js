// A6-10 · Butt / tenoned purlin ends · catalogue row A6-10; ordinary end-seat and mortise vocabulary.
// Seed: purlin-post's mortise-wall construction; no surveyed detail claimed for these coupon dimensions.
// Choice: two opposing housed, pegged ends; aligned or staggered upslope, roof-square sections.
// Load −z: each purlin → its shallow housing floor and tenon underside → principal; pegs retain the ends.
// Defaults: 20-wide principal, 2-deep housings, 6-deep tenons, 4 mm central web; all bearing/bore faces gap .20.
// Pins are square teaching pegs in real square bores, driven normal to the roof; no drawbore offset.
// Explode: both pegs +roof normal (0), purlins outward along ±ridge (1); principal stays.
// Stock, pitch, depth, stagger choice and clearance rebuild; open rigidly withdraws the pegs.
(function () {
  const A=Atlas,P={stock:20,depth:1.4,len:4,purlin_l:2,pw:.7,ph:.8,housing:.1,ten_d:.3,tw:.4,th:.4,
    offset:0,rise:10,peg:.12,proud:.15,clr:.2,open:0};
  const rect=(x,X,y,Y)=>[[x,y],[X,y],[X,Y],[x,Y]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function bore(x,X,y,Y,z,Z,u,v,r){const q=A.poly(rect(x,X,y,Y));q.holes.push(A.poly(rect(u-r,u+r,v-r,v+r)));return A.extrude(q,Z-z,z);}
  function derive(P){const s=P.stock,c=P.clr,a=Math.atan(P.rise/12),h=s/2,H=s*P.depth,L=s*P.len,pl=s*P.purlin_l;
    const pw=s*P.pw,ph=s*P.ph,tw=s*P.tw,th=s*P.th,hd=s*P.housing,td=s*P.ten_d,inner=h-hd,tip=inner-td;
    const n=-H/2,p=s*P.peg,r=p/2+c,yp=(tip+inner)/2+c,off=s*P.offset;
    return {s,c,a,h,H,L,pl,pw,ph,tw,th,hd,td,inner,tip,n,p,r,yp,off,cs:Math.cos(a),sn:Math.sin(a),
      web:2*tip,cheek:(H-ph)/2-c,bridge:Math.abs(off)-tw-2*c,fit:tip>=0&&r<td/2-c};}
  function pieces(P,D){const {s,c,a,h,H,L,pl,pw,ph,tw,th,inner,tip,n,p,r,yp,off}=D,principal=[box(-L/2,L/2,-tip,tip,-H,0)],out=[];
    const tilt=g=>g.rotateY(-a),normal=v=>[-D.sn*v,0,D.cs*v],pins=[];
    for(const sign of [-1,1]){const u=sign<0?0:off,range=(a,b)=>sign<0?[-b,-a]:[a,b],v=sign*yp;
      // Each side: the shallow full-section seat, then the narrower tenon pocket.
      for(const [start,end,w,t,drilled] of [[tip,inner,tw,th,true],[inner,h,pw,ph,false]]){
        const [y,Y]=range(start,end),lo=u-w/2-c,hi=u+w/2+c,b=n-t/2-c,T=n+t/2+c;
        principal.push(box(-L/2,lo,y,Y,-H,0),box(hi,L/2,y,Y,-H,0));
        principal.push(drilled?bore(lo,hi,y,Y,-H,b,u,v,r):box(lo,hi,y,Y,-H,b),
          drilled?bore(lo,hi,y,Y,T,0,u,v,r):box(lo,hi,y,Y,T,0));}
      const [by,bY]=range(inner+c,pl),[ty,tY]=range(tip+c,inner+c);
      out.push({part:sign<0?2:3,tag:sign<0?'near purlin end':'far purlin end',
        geos:[box(u-pw/2,u+pw/2,by,bY,n-ph/2,n+ph/2),bore(u-tw/2,u+tw/2,ty,tY,n-th/2,n+th/2,u,v,r)].map(tilt),
        at:[0,0,0],stage:1,explode:[0,sign*2*s,0]});
      pins.push(tilt(box(u-p/2,u+p/2,v-p/2,v+p/2,-H-s*P.proud,s*P.proud)));}
    out.unshift({part:1,tag:'principal rafter',geos:principal.map(tilt),at:[0,0,0],stage:0,explode:[0,0,0]});
    out.push({part:4,tag:'retaining pegs',geos:pins,at:normal(P.open),stage:0,explode:normal(H+2*s)});return out;}
  function elevation(svg,P,D){const {s,c,h,H,pl,pw,ph,tw,th,inner,tip,n,p,yp}=D,o=[];
    const poly=(q,t)=>o.push(`<polygon points="${q.map(([y,z])=>`${y},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(rect(-tip,tip,-H,0),'--p3');
    for(const sign of [-1,1]){const range=(a,b)=>sign<0?[-b,-a]:[a,b],tok=sign<0?'--p4':'--p5';
      for(const [a,b,t] of [[tip,inner,th],[inner,h,ph]]){const [y,Y]=range(a,b);poly(rect(y,Y,-H,n-t/2-c),'--p3');poly(rect(y,Y,n+t/2+c,0),'--p3');}
      const [y,Y]=range(inner+c,pl),[v,V]=range(tip+c,inner+c);
      poly(rect(y,Y,n-ph/2,n+ph/2),tok);poly(rect(v,V,n-th/2,n+th/2),tok);
      poly(rect(sign*yp-p/2,sign*yp+p/2,-H-s*P.proud,s*P.proud),'--p6');}
    o.push(`<path d="M${-pl*.7},${-n-ph/2-12}v9m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-pl}" y="${H+10}" font-size="3">Roof-normal load component ↓ housing floors; downslope component into side walls</text>`);
    o.push(`<text x="${-pl}" y="${H+15}" font-size="3">Projected ridge section; far mortise offset ${D.off.toFixed(1)} mm upslope</text>`);
    svg.setAttribute('viewBox',`${-pl-6} -16 ${2*pl+12} ${H+36}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Butt / tenoned purlin ends',eyebrow:'design-library / joinery / tenoned-purlin',
    blurb:'Two bay-length purlins end in the sides of a principal rafter. Shallow housings carry their shoulders; deeper tenons locate the ends and pegs retain them.',
    meta:[['Index','A6-10'],['Source','Catalogue description; generic housed end tenons'],['Variants','Aligned or staggered mortises']],
    how:['Each purlin ends at the principal instead of crossing over it. Its lower housing face carries bearing, and its tenon underside transfers reaction into the remaining principal.',
      'Insert the two ends along the ridge from opposite sides, then drive both pegs normal to the roof. Explode pulls the pegs before withdrawing the purlins.',
      'The aligned choice exposes the thin central web between opposing mortises. Staggering shifts the far mortise upslope; the readout shows whether their footprints still overlap. Neither arrangement establishes timber capacity.',
      'Geometry follows the catalogue description; these section sizes, housings and square pegs are chosen teaching details. Cut both mortises from a common reference face and preserve their remaining cheeks.',
      'Print principal and purlins on side faces, pegs lengthwise. Watch the mortise cheeks and tenon roots across layers. Principal --p3 Overture red PETG; near end --p4 Overture white PETG; far end --p5 Anycubic translucent purple PETG; pegs --p6 Overture green PETG.'],
    public:{title:'Butt / tenoned purlin ends',eyebrow:'Moraine Works / joinery / Tenoned purlin ends',
      blurb:'Bay-length purlins end in housed tenons on either side of a principal rafter, with pegs retaining each end.',
      meta:[['Source','Catalogue description; no surveyed joint detail'],['Variants','Aligned or staggered mortises']],
      how:['The purlins terminate at the principal. Their shallow end housings provide bearing, while their tenons locate the ends and transfer reaction through the lower mortise faces.',
        'Insert the opposing purlins along the ridge, then drive the retaining pegs normal to the roof. Explode removes the pegs before withdrawing the ends.',
        'Aligned mortises leave a central web. Staggering one mortise upslope separates their footprints when the offset exceeds their opening width; inspect both the web and the remaining side material.',
        'The geometry follows the catalogue description. Coupon dimensions, shallow housings and square teaching pegs are chosen details, without a claim to reproduce a particular surveyed house.',
        'Print the principal and purlin ends on side faces, and pegs lengthwise. Protect the tenon roots and inspect the mortise cheeks for layer splitting.']},
    params:P,controls:[
      {type:'choice',key:'layout',label:'Mortise arrangement',options:[{label:'Aligned',set:{offset:0}},{label:'Staggered upslope',set:{offset:.6}}],note:'Rebuilds the far mortise and its purlin at a different upslope station.',affects:'all'},
      {key:'stock',label:'Principal width',min:16,max:24,step:1,unit:' mm',note:'Rebuilds all sections, housings and peg bores.',affects:'all'},
      {key:'ten_d',label:'Tenon depth / width',min:.2,max:.35,step:.025,note:'Rebuilds the blind pockets; deeper opposing tenons reduce their central web.',affects:'all'},
      {key:'rise',label:'Roof pitch',min:6,max:14,step:.25,unit:'/12',note:'Rebuilds the principal and roof-square purlin sections at this slope.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds housing, shoulder, tenon-end and bore gaps.',affects:'all'},
      {key:'open',label:'Withdraw pegs',min:0,max:5,step:.5,unit:' mm',note:'Rigid motion normal to the roof; ends stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -16 92 64',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',D.fit?'ok':'warn'],['Central web',D.web.toFixed(1)+' mm',D.web<3?'warn':'ok'],
      ['Above / below housing',D.cheek.toFixed(1)+' mm',D.cheek<3?'warn':'ok'],['Mortise footprints',D.bridge>=0?D.bridge.toFixed(1)+' mm apart':'overlap; central web separates them'],
      ['Assembly','opposing ends along ridge; then pegs −roof normal']],
    parts:[{n:1,name:'principal rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'near purlin end',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'far purlin end',tok:'--p5',qty:1,status:'design'},{n:4,name:'retaining pegs',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[D.H*D.sn/2,0,-D.H*D.cs/2],span:D.L*1.45,theta:-.9,phi:.85})
  });
})();
