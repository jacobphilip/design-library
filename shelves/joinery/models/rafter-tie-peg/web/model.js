// A6-44 · Rafter foot pegged to ceiling joist; HABS TX-342 sheet 6 detail 7-D, called out on sheet 5.
// Seed: principal-rafter-heel's real bored members; gambrel-purlin-break scale and public copy pattern.
// Typical, not stated: 3x6 rafter, 3x7 joist, 6x6 plate slice; 2.5 mm/in. Long taper follows the described detail.
// Choice: half-width side lap, square teaching peg, aligned bores; no simulated drawbore or whole roof.
// Thrust down the rafter (−x,−z) meets the upper sloping notch abutment and pin; the joist carries it in tension.
// Gravity −z bears through the lap floor, joist underside and plate top. Every bearing/bore face clr = .20 mm.
// Explode: peg −y first, rafter +y out of the side notch second, joist +z third; plate stays.
// Pitch and clearance rebuild geometry; Explode is rigid reverse raising, with no flex or strength inference.
(function(){
  const A=Atlas,P={sc:2.5,rw:3,rh:6,jw:3,jh:7,jlen:37,pw:6,ph:6,plen:14,relish:4,toe:1,taper:14,run:34,pegAt:5,peg:.75,proud:1.5,rise:9,clr:.2,open:0};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(q,y,Y,h)=>{const s=A.poly(q);if(h)s.holes.push(A.poly(h));return A.extrude(s,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P){const k=P.sc,c=P.clr,m=P.rise/12,rw=P.rw*k,rh=P.rh*k*Math.hypot(1,m),jw=P.jw*k,jh=P.jh*k,L=P.jlen*k,H=P.ph*k,base=H+c,top=base+jh,rel=P.relish*k;
    const toe=base+P.toe*k,taper=P.taper*k,R=P.run*k,b=m-rh/taper,cg=c*Math.hypot(1,m),cb=c*Math.hypot(1,b),xt=(rh+cg-cb)/(m-b),xa=(top-toe-cg)/m,xb=(top-toe+rh+cg)/m;
    const xp=P.pegAt*k,zp=toe+(m+b)*xp/2,p=P.peg*k,r=p/2+c;
    const rafter=[[0,toe],[taper,toe+b*taper],[R,toe+m*R-rh],[R,toe+m*R]];
    const side=[[-rel,base],[L,base],[L,top],[xb,top],[xt,toe+b*xt-cb],[-c,toe-b*c-cb],[-c,toe-m*c+cg],[xa,top],[-rel,top]];
    return {k,c,m,rw,rh,jw,jh,L,H,base,top,rel,toe,taper,R,b,cg,cb,xt,xa,xb,xp,zp,p,r,rafter,side,wall:toe-cb-base,back:jw/2-c,boreEdge:(m-b)*xp/2-r,tipRelish:rel-c};}
  function pieces(P,D){const {k,c,rw,jw,L,H,base,top,rel,xp,zp,p,r,rafter,side}=D,out=[],hole=rect(xp-r,xp+r,zp-r,zp+r);
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    put(1,'plate slice',[box(-rel,P.pw*k-rel,-P.plen*k/2,P.plen*k/2,0,H)],0,[0,0,0]);
    put(2,'ceiling joist',[xz(rect(-rel,L,base,top),-jw/2,-c,hole),xz(side,-c,jw/2)],2,[0,0,H*2]);
    put(3,'tapered rafter foot',[xz(rafter,0,rw,hole)],1,[0,rw*4,0]);
    put(4,'lap peg',[box(xp-p/2,xp+p/2,-jw/2-P.proud*k,rw+P.proud*k,zp-p/2,zp+p/2)],0,[0,-(jw+rw+P.proud*k)*2,0]);return out;}
  function elevation(svg,P,D){const {k,m,L,H,base,top,rel,toe,taper,R,b,xp,zp,p,rafter,side}=D,o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(rect(-rel,P.pw*k-rel,0,H),'--p3');poly(side,'--p4');poly(rafter,'--p5');poly(rect(xp-p/2,xp+p/2,zp-p/2,zp+p/2),'--p6');
    const ax=R*.65,az=toe+m*ax-D.rh/2;
    o.push(`<path d="M${ax},${-az}l-12,${12*m}m1,-4l-1,4 4,-1 M${L-6},${-top-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".4"/><text x="${-rel}" y="9" font-size="3">Thrust ↙ tapered abutment + peg → joist tension; gravity ↓ plate.</text>`);
    svg.setAttribute('viewBox',`${-rel-6} ${-toe-m*R-12} ${Math.max(L,R)+rel+12} ${toe+m*R+28}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Rafter foot pegged to ceiling joist',eyebrow:'design-library / joinery / rafter-tie-peg',blurb:'A long tapered rafter foot laps into the side of a ceiling joist and is pinned through; the joist rests on a plate slice.',meta:[['Index','A6-44'],['Reference','HABS TX-342 sheet 6, detail 7-D'],['Stock','Typical 3x6 rafter, 3x7 joist, 6x6 plate']],
    how:['The ceiling joist ties the rafter feet together. Outward thrust goes through the lap abutment and peg into the joist; the plate supports gravity.',
      'Set the joist on the plate, enter the tapered foot sideways into its matching notch and drive the peg through both. Explode withdraws the peg before the foot moves.',
      'The side notch follows both slopes of the taper, then opens at the joist top. A full back cheek and continuous bottom remain; neither the lap nor the peg is represented by a dark solid.',
      'Print joist and rafter on side faces and the peg lengthwise. Watch the thin taper tip and the wood beneath the notch; leave the joist end beyond the abutment.',
      'Plate --p3 Overture red PETG; joist --p4 Overture white PETG; rafter --p5 Overture green PETG; peg --p6 Anycubic translucent purple PETG separate support, tie, roof member and retainer.'],
    public:{title:'Rafter foot pegged to ceiling joist',eyebrow:'Moraine Works / joinery / Rafter tie',blurb:'A tapered foot and one peg connect the roof rafter to the joist that ties its feet together.',meta:[['Reference','Inge-Stoneham House, HABS TX-342, detail 7-D'],['Sizes','Typical sections, not survey dimensions']],
      how:['The ceiling joist runs across to the opposite rafter and acts as the tie. The rafter pushes against the sloping notch abutment and the peg; the plate receives gravity beneath the joist.',
        'A long taper laps sideways into a matching notch in the joist side. One peg passes through real bores in both the remaining joist cheek and the rafter.',
        'Explode pulls the peg out first, withdraws the rafter sideways and then lifts the joist from the plate. This reverses the assembly sequence.',
        'The taper and peg follow the catalogue reading of the surveyed detail. Member sizes and proportions are typical choices, and the coupon does not establish capacity.',
        'Print the joist and rafter on side faces, the plate on its bottom and the peg lengthwise. Protect the taper tip and the continuous wood beneath the notch from weak layer orientation.']},
    params:P,controls:[{key:'rise',label:'Pitch',min:6,max:12,step:.5,unit:' /12',note:'Rebuilds the foot taper and its matching side notch.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Normal gaps on both tapered faces, the cheek, peg and plate seat.',affects:'all'}],derive,pieces,elevation,elevationBox:'-16 -100 120 115',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Continuous wood below notch',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Remaining back cheek',D.back.toFixed(1)+' mm',D.back<2?'warn':'ok'],['Peg edge margin',D.boreEdge.toFixed(1)+' mm',D.boreEdge<2?'warn':'ok'],['Relish beyond toe',D.tipRelish.toFixed(1)+' mm',D.tipRelish<2?'warn':'ok'],['Assembly','joist ↓ · rafter sideways −y · peg →']],
    parts:['plate slice','ceiling joist','tapered rafter','lap peg'].map((name,i)=>({n:i+1,name,tok:['--p3','--p4','--p5','--p6'][i],qty:1,status:'design'})),
    view:(P,D)=>({center:[(D.L-D.rel)/2,0,(D.toe+D.m*D.R)/2],span:(D.L+D.rel)*1.25,theta:-1.05,phi:1.05})});
})();
