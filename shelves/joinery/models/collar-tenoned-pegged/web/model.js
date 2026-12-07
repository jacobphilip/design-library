// A7-15 · Entrait retroussé — a collar tenoned into the principal rafter and pegged twice: the collar of a French king-post truss, its end
// shouldered along the principal's underside and a tenon 2¼ in thick run up into the principal, two pegs through. HABS MO-1105 sheet 5 (the
// Louis Bolduc House, 1938), "Truss Detail": the principal "6"" deep, the collar's tenon dashed inside it, "2¼" wide", two pegs; the collar
// "7¾"" deep; "7'-4"" from the attic floor to the collar (1985: 5'-6¼"). Load: the collar holds the two principals apart (or together) at
// mid-height: its shoulder bears on the principal's underside in compression, and in tension the pegs hold the tenon in. ⚠ The tenon's
// length and the pegs' size are this library's reading (the tenon's end cut plumb about 2½ in past the shoulder, pegs ⅞ in).
// Defaults (mm, a coupon at 1:5): principal 33 wide x 30 deep at 46½°; collar 30 wide x 39 deep; tenon 11 thick, 25 deep; pegs 4.5;
// faces 0.20 apart. Explode: the pegs draw out sideways, the collar slides out along its length; the principal stays.
(function () {
  const A=Atlas,PI=Math.PI,P={pw:33,pd:30,cw:30,cd:39,tt:11,th:25,tb:7,tl:-6,peg:4.5,m:1.055,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(x,y,r)=>Array.from({length:24},(_,i)=>[x+r*Math.cos(i*PI/12),y+r*Math.sin(i*PI/12)]);
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>1?o:null;}
  const outside=(Q,M)=>{const out=[];let R=Q;const Mc=ccw(M);for(let i=0;i<Mc.length;i++){const p=Mc[i],q=Mc[(i+1)%Mc.length],a=q[1]-p[1],b=p[0]-q[0],c=a*p[0]+b*p[1];
    if(!R)break;const o=clip(R,-a,-b,-c);if(o)out.push(o);R=clip(R,a,b,c);}return out;};
  // a polygon in the (y,z) plane (the truss's plane) with holes, extruded along x (the members' width)
  const yz=(q,x0,x1,holes=[])=>{const s=A.poly(ccw(q));for(const h of holes)s.holes.push(A.poly(cw(h)));return A.extrude(s,x1-x0,0).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  // the principal's underside is z = m·y (rising to the right, toward the ridge); the collar runs right from it at z 0..cd
  function derive(P){const c=P.clr,k=Math.sqrt(1+P.m*P.m),top=P.pd*k,z0=P.tb,z1=P.tb+P.th,yt=P.tl;
    const prin=[[-45,-45*P.m],[60,60*P.m],[60,60*P.m+top],[-45,-45*P.m+top]];
    const ten=[[yt,z0],[z0/P.m,z0],[z1/P.m,z1],[yt,z1]];                                     // the tenon: its end plumb, its root on the underside
    const pegs=[[yt+5,z0+6.5],[yt+12,z1-6]];
    return {c,k,top,prin,ten,pegs,okIn:P.m*yt<=z0&&P.m*yt+top>=z1,ok:pegs.every(([y,z])=>y-P.peg/2>yt&&z/P.m>y+P.peg/2)};}
  function pieces(P,D){const {c,prin,ten,pegs}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const h=P.tt/2,ph=pegs.map(([y,z])=>circle(y,z,P.peg/2+c)),grow=Q=>{const cx=Q.reduce((s,p)=>s+p[0],0)/Q.length,cz=Q.reduce((s,p)=>s+p[1],0)/Q.length;return Q.map(([y,z])=>{const d=Math.hypot(y-cx,z-cz);return [y+(y-cx)/d*c*1.5,z+(z-cz)/d*c*1.5];});};
    // the principal: its two outer cheeks bored for the pegs; between them, cut away for the tenon (the mortise)
    const mid=outside(prin,grow(ten));
    pc(1,'principal',[yz(prin,-P.pw/2,-h-c,ph),yz(prin,h+c,P.pw/2,ph),...mid.map(q=>yz(q,-h-c,h+c))],2,[0,0,0]);
    // the collar: shouldered along the principal's underside, its tenon up into the mortise, bored for the pegs
    const body=[[c/P.m,0],[110,0],[110,P.cd],[P.cd/P.m+c,P.cd]].map(([y,z],i)=>[i===0||i===3?z/P.m+c*1.5:y,z]);
    pc(2,'collar',[yz(body,-P.cw/2,P.cw/2),yz(ten,-h,h,ph.map((_,i)=>circle(pegs[i][0],pegs[i][1],P.peg/2+c)))],1,[0,90,0]);
    pegs.forEach(([y,z],i)=>pc(3,`peg ${i+1}`,[yz(circle(y,z,P.peg/2),-P.pw/2-4,P.pw/2+4)],0,[60,0,0]));
    return out;}
  function elevation(svg,P,D){const {prin,ten,pegs}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg(prin,'--p3');pg([[0,0],[110,0],[110,P.cd],[P.cd/P.m,P.cd]],'--p4');pg(ten,null,1);for(const [y,z] of pegs)pg(circle(y,z,P.peg/2),'--p6');
    o.push(`<text x="-45" y="20" font-size="4">The truss's plane: the collar's tenon (dashed) up into the principal, two pegs</text>`);
    svg.setAttribute('viewBox',`-50 ${-60*P.m-D.top-6} 170 ${60*P.m+D.top+60*P.m+40}`);svg.innerHTML=o.join('');}
  const how=['The collar of a French king-post truss — the entrait retroussé, "turned-up tie" — joined to the principal rafter. Its end is cut to the principal\'s slope, so its shoulder lies along the principal\'s underside, and a tenon 2¼ in thick runs up into a mortise in the principal; two pegs go through. The survey of the Louis Bolduc House (Ste. Genevieve, about 1792) draws it in its truss detail: the principal 6 in deep, the collar 7¾, the tenon dashed inside the principal, two pegs.',
    'The collar ties the two principals at mid-height. Pushed (the roof spreading at the collar), its shoulder bears on the principal\'s underside; pulled, the pegs hold the tenon in the mortise. It is not A6-12\'s lapped half-dovetail, which lays the collar on the rafter\'s face: here the collar is in the principal\'s plane, the tenon inside it.',
    'Cut the shoulder to the principal\'s pitch, not square: a square shoulder bears only on its upper corner. Bore the pegs\' holes through the principal first and offset them a little toward the shoulder in the tenon, so the pegs draw it home.',
    'Explode draws the pegs out sideways and slides the collar out along its length. The principal stays.'];
  Atlas.run({title:'Collar tenoned into the principal, two pegs',eyebrow:'design-library / joinery / collar-tenoned-pegged',
    blurb:'The entrait retroussé of a French king-post truss: shouldered along the principal\'s underside, a 2¼ in tenon up into it, two pegs.',
    meta:[['Index','A7-15'],['Reference','HABS MO-1105 sheet 5 (the Louis Bolduc House, 1938): "Truss Detail" — the principal 6", the tenon "2¼" wide", two pegs, the collar 7¾"'],['Interfaces','the shoulder on the principal\'s underside · a tenon in a mortise · two pegs']],
    how:[...how,'Principal --p3 Overture green PETG; collar --p4 Overture white PETG; pegs --p6 Anycubic translucent clear PETG. Print both on their sides (the truss\'s plane flat on the bed) so the mortise and the tenon are walls.'],
    public:{title:'Collar tenoned into the principal, two pegs',eyebrow:'Moraine Works / joinery / Collar tenoned into the principal',
      blurb:'The entrait retroussé of a French king-post truss: shouldered along the principal\'s underside, a tenon up into it, two pegs.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 5, truss detail (the Louis Bolduc House, Ste. Genevieve, Missouri, 1938)'],['Interfaces','the shoulder on the principal\'s underside · a tenon in a mortise · two pegs']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-50 -110 170 160',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon inside the principal',D.okIn?'yes':'no — it breaks out',D.okIn?'ok':'warn'],['Pegs in the tenon',D.ok?'yes':'no',D.ok?'ok':'warn'],['Assembly order','principal · collar\'s tenon into the mortise · pegs']],
    works:{touch:[['collar','principal'],['peg 1','principal'],['peg 1','collar'],['peg 2','collar']]},
    parts:[{n:1,name:'principal',tok:'--p3',qty:1,status:'design'},{n:2,name:'collar',tok:'--p4',qty:1,status:'design'},{n:3,name:'pegs',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,20,25],span:200,theta:-0.5,phi:1.2})});
})();
