// A6-80 · Wheel wedged on a many-faced shaft · HAER PA-64 (Betz's Mill, c. 1770; LoC pa1337) sheet 6 details A and C: the wallower on
// the "counter shaft — 12 faces (flats)" and the master cog-wheel on the "water wheel shaft — 16 faces (flats)", each held by "wedges"
// driven into the gap between the shaft's flats and the wheel's eye (detail A draws one on about every other flat, their heads left proud
// of the face). The coupon is the wallower's disc (trimmed to its hub) on the 12-faced counter shaft, 12.6 in across its flats (sheet 2).
// ESTIMATED: the gap 1 in, wedges 2½ in wide narrowing to 1½ at the point, heads 1½ in proud with a ½-in lip on the disc's face, six of
// twelve flats wedged, the eye a 12-faced hole. Oak (the sheets). Load: torque about z; the eye's flats bear on the wedges and the wedges
// on the shaft's flats, so the faces carry it, not friction; the wedges also hold the wheel true (concentric) and square on the shaft.
// Explode (+z): the wedges knocked back out, then the wheel slid off the shaft; the shaft stays.
(function () {
  const A=Atlas,P={sc:3.5,af:12.6,n:12,gap:1,disc:22,t:3,ww:2.5,wt:1.5,head:1.5,lip:.5,below:4,above:6,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yzS=(s,x0,x1)=>A.extrude(s,x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);          // shape in (y,z), x0..x1
  const ngon=(n,af)=>{const R=af/2/Math.cos(Math.PI/n);return Array.from({length:n},(_,j)=>{const a=(j+.5)*2*Math.PI/n;return [R*Math.cos(a),R*Math.sin(a)];});};
  function derive(P){const k=P.sc,c=P.clr,n=Math.round(P.n),af=P.af*k,g=P.gap*k,t=P.t*k,flat=P.af*Math.tan(Math.PI/n);
    return {k,c,n,af,g,t,flat,R:P.disc*k/2,ww:P.ww*k,wt:P.wt*k,head:P.head*k,lip:P.lip*k,z0:-P.below*k,z1:t+P.above*k,fit:P.ww<flat-.25};}
  function pieces(P,D){const {c,n,af,g,t,R,ww,wt,head,lip,z0,z1}=D,out=[];
    out.push({part:1,tag:'shaft / oak, 12 faces',geos:[A.extrude(A.poly(ngon(n,af)),z1-z0,z0)],at:[0,0,0],stage:2,explode:[0,0,0]});
    const d=A.disc(R);d.holes.push(A.poly(ngon(n,af+2*g)));
    out.push({part:2,tag:'wheel eye / the wallower\'s oak disc, its eye cut 1 in large on every flat',geos:[A.extrude(d,t,0,96)],at:[0,0,0],stage:1,explode:[0,0,t+head+(z1-t)]});
    const ws=[];for(let j=0;j<n;j+=2){const a=j*2*Math.PI/n,x0=af/2+c,x1=af/2+g-c,zt=t+c+head;
      const body=yzS(A.poly(ccw([[-wt/2,0],[wt/2,0],[ww/2,zt],[-ww/2,zt]])),x0,x1);                    // narrows to its point at the eye's back face
      const lipG=A.cube(lip+c,ww,head,x1,-ww/2,t+c);                                                    // the head's lip on the disc's face
      ws.push(body.rotateZ(a),lipG.rotateZ(a));}
    out.push({part:3,tag:'wedges / oak, one on every other flat, heads proud',geos:ws,at:[0,0,0],stage:0,explode:[0,0,2*(z1-t)+head]});
    return out;}
  function elevation(svg,P,D){const {n,af,g,R,ww,c}=D,o=[],pl=(q,f)=>o.push(`<polygon points="${q.map(([x,y])=>x.toFixed(1)+','+(-y).toFixed(1)).join(' ')}" fill="${f}" stroke="var(--ink)" stroke-width=".3"/>`);
    o.push(`<circle cx="0" cy="0" r="${R.toFixed(1)}" fill="var(--p4)" stroke="var(--ink)" stroke-width=".3"/>`);pl(ngon(n,af+2*g),'var(--bg, white)');pl(ngon(n,af),'var(--p3)');
    for(let j=0;j<n;j+=2){const a=j*2*Math.PI/n,ca=Math.cos(a),sa=Math.sin(a),r0=af/2+c,r1=af/2+g-c,h=ww/2,p=(r,s)=>[r*ca-s*sa,r*sa+s*ca];pl([p(r0,-h),p(r1,-h),p(r1,h),p(r0,h)],'var(--p5)');}
    o.push(`<text x="${-R}" y="${R+7}" font-size="${(R/16).toFixed(1)}">Section: 12-faced shaft, eye 1 in large, six wedges</text>`);
    svg.setAttribute('viewBox',`${-R-4} ${-R-4} ${2*R+8} ${2*R+16}`);svg.innerHTML=o.join('');}
  const pub=['A wooden gear is not bored to a tight fit on its shaft. The shaft is hewn to many flat faces (twelve under Betz\'s Mill\'s wallower, sixteen under its master wheel), the wheel\'s eye is cut a little large, and wedges driven into the gap on the flats hold the wheel true and turn it.',
    'Driving the wedges in turn, round the shaft, centres the wheel and squares it; knocking one back moves it, which is how a millwright trues a wheel that runs out. The flats carry the turning force face to face, so nothing depends on the wedges\' grip.',
    'The drawings (HAER PA-64, sheet 6) show the wedges on about every other flat with their heads left standing proud of the wheel. The gap and the wedges\' size are estimated.',
    'Raising: the wheel slid on, then the wedges driven. Explode runs it backwards.'];
  Atlas.run({title:'Wheel wedged on a many-faced shaft',eyebrow:'design-library / joinery / wheel-wedged-faceted-shaft',
    blurb:'A wooden gear\'s eye, cut large, held true on a twelve-faced shaft by wedges driven on every other flat.',
    meta:[['Index','A6-80'],['Reference','HAER PA-64 (Betz\'s Mill, c. 1770) sheet 6, details A and C'],['Scale',P.sc+' mm/in'],['Shaft','12 faces, 12.6 in across']],
    how:['<b>What it is for.</b> Fixing a wooden wheel to a wooden shaft so it turns with it, runs true, and can be set again when it doesn\'t: Betz\'s Mill\'s wallower and trundles on the 12-faced counter shafts, the master wheel (its eye made by four clasp arms) on the 16-faced wheel shaft.',
      '<b>How it goes together.</b> Hew the shaft to its flats, cut the eye one wedge larger on every flat, slide the wheel on, and drive wedges on alternate flats a little at a time, going round, checking the wheel for wobble and run-out between blows.',
      '<b>What to watch.</b> Wedges dry and of hard wood, their grain along their length; drive them evenly or the wheel is pushed off centre. Leave the heads proud so a wedge can be knocked back to true the wheel later.',
      '<b>Load.</b> Torque about the shaft: the eye\'s flats bear on the wedges and the wedges on the shaft\'s flats (compression across the wedge), so the twelve faces carry it rather than friction. The cogs\' thrust along the shaft is taken by the wedges\' grip and the heads\' lips.',
      '<b>Colour.</b> Shaft <code>--p3</code> Overture red PETG, wheel <code>--p4</code> Overture white, wedges <code>--p5</code> Overture green. Print the shaft standing, the disc flat, the wedges on their sides.'],
    public:{title:'Wheel wedged on a many-faced shaft',eyebrow:'Moraine Works / joinery / Wheel wedged on a many-faced shaft',
      blurb:'How a wooden gear is fixed and trued on its shaft: a large eye on a faceted shaft, wedges on alternate flats.',
      meta:[['Reference','Betz\'s Mill, Lehigh County, Pennsylvania, c. 1770 (HAER PA-64, sheet 6)'],['Material','oak, as the sheets note']],how:pub},
    params:P,controls:[{key:'sc',label:'Scale',min:2,max:5,step:.5,unit:' mm/in',note:'Rebuilds every piece at this many mm to the inch.',affects:'all'},
      {key:'gap',label:'Gap on each flat',min:.5,max:1.5,step:.25,unit:' in',note:'How much larger the eye is cut; the wedges fill it.',affects:'all'},
      {key:'ww',label:'Wedge width',min:1.5,max:3.25,step:.25,unit:' in',note:'Must sit on its flat (3.38 in long on a 12-faced 12.6-in shaft).',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.5,step:.05,unit:' mm',note:'Per face, wedge to flat and wedge to eye.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 100 110',
    readouts:(P,D)=>[['Flat length',D.flat.toFixed(2)+' in','ok'],['Wedge on its flat',D.fit?'yes':'wider than the flat',D.fit?'ok':'warn'],['Wedged flats','6 of 12','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'shaft',tok:'--p3',qty:1,status:'design'},{n:2,name:'wheel eye',tok:'--p4',qty:1,status:'design'},{n:3,name:'wedges',tok:'--p5',qty:6,status:'design'}],
    works:{touch:[['wedges','shaft'],['wedges','wheel eye']]},
    view:(P,D)=>({center:[0,0,D.t/2],span:2.3*D.R,theta:.6,phi:.9})});
})();
