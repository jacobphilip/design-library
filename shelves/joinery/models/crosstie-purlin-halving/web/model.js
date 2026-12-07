// A6-52 · Crosstie halved across the purlin on its post — the West Family Workshop's roof (HABS NY,1-COL,3- sheet 7, framing detail X,
// 1941): a 7x7 purlin on a 7x7 post, a 7x7 crosstie lying level with the purlin and tying it to its pair across the roof. At the crossing
// the crosstie keeps its lower half as a lap, the purlin its upper half over it; the post's head tenon goes up through the lap into the
// purlin's underside, and two pegs are driven down through the purlin into the lap (detail X draws the two holes on the lap's top face).
// Load: the purlin's upper half bears on the lap, the lap on the post's shoulders; the tenon locates all three; the pegs hold the crosstie
// to the purlin against the purlins spreading. ⚠ Detail X draws the pieces apart and gives no tenon or peg sizes: the tenon here is a third
// of the post by half its depth, the pegs ¾ in — this library's reading, not measured.
// Defaults (mm, a coupon at 1:8): every member 22 x 22 (7 x 7 in); the lap half the depth, the crosstie's end flush with the purlin's face;
// the tenon 7 x 11, 17 long (through the 11 of the lap and 6 into the purlin); pegs 3 mm, 19 into the member below their head; faces 0.20 apart.
// Explode: the pegs draw up out of the purlin (stage 0), the purlin lifts off (1), the crosstie lifts off the tenon (2); the post stays.
(function () {
  const A=Atlas,P={s:22,post:60,tie:80,pur:120,tw:7,tl:11,tn:17,peg:3,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(x,y,r)=>Array.from({length:24},(_,i)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12)]);
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  // a plan (x, y) shape with holes, extruded up from z0 to z1
  const up=(q,z0,z1,holes=[])=>{const s=A.poly(ccw(q));for(const h of holes)s.holes.push(A.poly(cw(h)));return A.extrude(s,z1-z0,z0);};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x along the purlin, y along the crosstie (the crosstie runs +y from the purlin's outer face at y = -s/2), z up from the post's shoulders
  function derive(P){const c=P.clr,h=P.s/2,half=P.s/2,pegs=[[-h/2-1,-h/2],[h/2+1,h/2]],pz=[half-7,P.s];      // the pegs' feet 7 into the lap
    return {c,h,half,pegs,pz,ok:P.tn>P.s/2&&P.tn<P.s-3&&P.tw<P.s/2};}
  function pieces(P,D){const {c,h,half,pegs,pz}=D,{s,tw,tl,tn,peg}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const ten=rect(-tw/2,-tl/2,tw/2,tl/2),tenH=rect(-tw/2-c,-tl/2-c,tw/2+c,tl/2+c),pegH=pegs.map(([x,y])=>circle(x,y,peg/2+c));
    // the post and its head tenon
    pc(1,'post',[box(-h,h,-h,h,-P.post,0),box(-tw/2,tw/2,-tl/2,tl/2,0,tn)],3,[0,0,0]);
    // the crosstie: its lap (the lower half) over the post, a mortise through it for the tenon and the pegs' blind holes; full depth beyond the purlin
    pc(2,'crosstie',[up(rect(-h,-h,h,h),c,pz[0]-c,[tenH]),up(rect(-h,-h,h,h),pz[0]-c,half-c/2,[tenH,...pegH]),box(-h,h,h+c,P.tie,c,s)],2,[0,0,50]);
    // the purlin: full depth each side of the crossing, its upper half over the lap with a blind mortise for the tenon and the pegs' holes through
    pc(3,'purlin',[box(-P.pur/2,-h-c,-h,h,c,s),box(h+c,P.pur/2,-h,h,c,s),up(rect(-h-c,-h,h+c,h),half+c/2,tn+c,[tenH,...pegH]),up(rect(-h-c,-h,h+c,h),tn+c,s,pegH)],1,[0,0,100]);
    pc(4,'pegs',pegs.map(([x,y])=>up(circle(x,y,peg/2),pz[0],pz[1]+4)),0,[0,0,150]);
    return out;}
  function elevation(svg,P,D){const {h,half,pegs}=D,{s,tw,tn,peg}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg(rect(-h,-P.post,h,0),'--p3');pg(rect(-tw/2,0,tw/2,tn),'--p3',1);pg(rect(-h,0,h,half),'--p4');pg([[-P.pur/2,0],[-h,0],[-h,half],[h,half],[h,0],[P.pur/2,0],[P.pur/2,s],[-P.pur/2,s]],'--p5');
    for(const [x] of pegs)pg(rect(x-peg/2,half-7,x+peg/2,s+4),'--p6',1);
    o.push(`<text x="-60" y="${P.post/2+8}" font-size="4.2">Along the purlin: its upper half over the crosstie's lap, both on the post; the tenon and pegs dashed</text>`);
    svg.setAttribute('viewBox',`-64 ${-s-12} 130 ${s+P.post+26}`);svg.innerHTML=o.join('');}
  const how=['In a roof whose purlins stand on posts from the attic floor, the two purlin lines want tying together, and the West Family Workshop at Watervliet ties them with a crosstie lying level with them. At each post the crosstie keeps only its lower half for the width of the purlin: that half is a lap, and the purlin, notched from below, keeps its upper half over it.',
    'The pair cross on the head of the post. The post\'s head tenon goes up through the lap and into the purlin, locating all three, and two pegs are driven down through the purlin into the lap, so the crosstie cannot draw away when the purlins are pushed apart. The purlin\'s load goes down through its upper half onto the lap and through the lap onto the post\'s shoulders.',
    'Framing detail X on sheet 7 of the Historic American Buildings Survey drawings (1941) draws the crosstie\'s two halved ends, each with its two peg holes, beside the purlin and the post. It gives no sizes for the tenon or the pegs; those here are a reading.',
    'Explode draws the pegs up out of the purlin, lifts the purlin off, then lifts the crosstie off the tenon. The post stays.'];
  Atlas.run({title:'Crosstie halved across the purlin on its post',eyebrow:'design-library / joinery / crosstie-purlin-halving',
    blurb:'A 7x7 crosstie lying level with the purlin it ties: its lower half under the purlin\'s upper half, the pair crossing on the post\'s head, the tenon up through both, two pegs down.',
    meta:[['Index','A6-52'],['Reference','HABS NY,1-COL,3- sheet 7, framing detail X (the West Family Workshop, Watervliet Shakers, 1941)'],['Interfaces','a halving on the post\'s shoulders · the head tenon through the lap · two pegs']],
    how:[...how,'Post --p3 Overture green PETG; crosstie --p4 Overture white PETG; purlin --p5 Overture red PETG; pegs --p6 Anycubic translucent clear PETG. Print the crosstie and the purlin on their sides, so the halving\'s faces are walls, not overhangs.'],
    public:{title:'Crosstie halved across the purlin',eyebrow:'Moraine Works / joinery / Crosstie halved across the purlin',
      blurb:'A crosstie lying level with the purlin it ties: its lower half under the purlin\'s upper half, the pair crossing on the post\'s head, the tenon up through both, two pegs down.',
      meta:[['Reference','Historic American Buildings Survey NY,1-COL,3-, sheet 7, framing detail X (1941)'],['Interfaces','a halving on the post\'s shoulders · the head tenon through the lap · two pegs']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-64 -34 130 108',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon',`${P.tw} x ${P.tl}, ${P.tn} long: through the lap and ${P.tn-P.s/2} into the purlin`,D.ok?'ok':'warn'],['Assembly order','post · crosstie onto the tenon · purlin down over both · pegs']],
    works:{touch:[['crosstie','post'],['purlin','crosstie'],['purlin','post'],['pegs','purlin'],['pegs','crosstie']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'crosstie',tok:'--p4',qty:1,status:'design'},{n:3,name:'purlin',tok:'--p5',qty:1,status:'design'},{n:4,name:'pegs',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,10,5],span:190,theta:-.8,phi:1.1})});
})();
