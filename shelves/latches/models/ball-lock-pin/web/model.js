// M05 / L1-06 — Jergens/McMaster quick-release vocabulary; chosen teaching dimensions.
// Load +Z on pin: expanded balls bear on the upper groove shoulder and stop withdrawal.
// Choice: press -Z; balls follow the available waist clearance, then withdraw pin +Z.
// Inward travel represents external contact seating the freed balls, not a mandrel pull.
// Balls are faceted latitude slabs; spring is an annular envelope of changing length.
// No flexure approximation. Release is quiet; L5-03 ball-drop CLICK is on return seating.
// Defaults clr .20 per face (round floor .05); overlapAt .239, clickAt .150 on return.
// Return s=1→0 restores radial overlap before balls finish snapping out into the groove.
// Mould: radial side actions; axial PL between ports, off their load-bearing edges.
// Display ports are open sectors; production needs retaining lips, not shown as a sealed wall.
// Review stays in the final response: the requested report path conflicts with one-file-only.
(function () {
  const A=Atlas,P={s:0,open:0,clr:.2,ro:5,mandrel:2.6,waist:1.4,ball:1.5,ballZ:12,
    length:32,buttonZ:40,buttonR:6,buttonT:3,waistZ:14,waistL:8,press:6,withdraw:21,
    keeperZ:6,keeperH:12,grooveZ:10,grooveH:4,grooveR:6.2,wall:3,springR:4,
    sides:48,slices:12,pressEnd:.45,pullStart:.65};
  const clamp=x=>Math.max(0,Math.min(1,x));
  function polygon(r,p) {return A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));}
  function ring(ro,ri,h,z,p) {const sh=polygon(ro,p);sh.holes.push(polygon(ri,p));return A.extrude(sh,h,z);}
  function sector(ro,ri,a,b,h,z,p) {
    const n=Math.ceil(p.sides*(b-a)/(2*Math.PI)),pts=[];
    for(let i=0;i<=n;i++) {const t=a+(b-a)*i/n;pts.push([ro*Math.cos(t),ro*Math.sin(t)]);}
    for(let i=n;i>=0;i--) {const t=a+(b-a)*i/n;pts.push([ri*Math.cos(t),ri*Math.sin(t)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),press=p.press*clamp(p.s/p.pressEnd),bore=p.ro+c;
    // The spherical envelope clears the descending shoulder before entering the waist.
    const dz=Math.max(0,Math.min(p.ball,p.ballZ-p.waistZ+press));
    const ballX=c+Math.max(p.waist+p.ball,p.mandrel+Math.sqrt(p.ball*p.ball-dz*dz));
    const ballR=Math.sqrt(p.ball*p.ball-(2*p.ball/p.slices)**2);
    const edge=bore-ballR-p.mandrel-c;
    const overlapAt=p.pressEnd*(p.waistZ-p.ballZ+Math.sqrt(Math.max(0,p.ball*p.ball-edge*edge)))/p.press;
    const clickAt=p.pressEnd*(p.waistZ-p.ballZ)/p.press;
    return {c,press,bore,ballR,overlapAt,clickAt,falseClick:clickAt>overlapAt,
      ballX,overlap:ballX+ballR-bore,pull:p.withdraw*clamp((p.s-p.pullStart)/(1-p.pullStart)),
      spring:p.buttonZ-p.length-press,port:p.ball+c,inner:p.mandrel+c,wall:p.ro-p.mandrel-c};
  }
  function pieces(p,d) {
    const low=p.ballZ-d.port,high=p.ballZ+d.port,alpha=Math.asin(d.port/d.inner);
    const body=[ring(p.ro,d.inner,low,0,p),ring(p.ro,d.inner,p.length-high,high,p),
      sector(p.ro,d.inner,alpha,Math.PI-alpha,2*d.port,low,p),
      sector(p.ro,d.inner,Math.PI+alpha,2*Math.PI-alpha,2*d.port,low,p)];
    const mandrel=[A.extrude(polygon(p.mandrel,p),p.waistZ,0),
      A.extrude(polygon(p.waist,p),p.waistL,p.waistZ),
      A.extrude(polygon(p.mandrel,p),p.buttonZ-p.waistZ-p.waistL,p.waistZ+p.waistL)];
    const keeper=[ring(p.grooveR+p.wall,d.bore,p.grooveZ-p.keeperZ,p.keeperZ,p),
      ring(p.grooveR+p.wall,p.grooveR,p.grooveH,p.grooveZ,p),
      ring(p.grooveR+p.wall,d.bore,p.keeperZ+p.keeperH-p.grooveZ-p.grooveH,p.grooveZ+p.grooveH,p)];
    const ball=[];
    for(let i=0;i<p.slices;i++) {
      const h=2*p.ball/p.slices,z=-p.ball+i*h,edge=Math.max(Math.abs(z),Math.abs(z+h));
      const r=Math.sqrt(Math.max(0,p.ball*p.ball-edge*edge));
      if(r>0) ball.push(A.extrude(polygon(r,p),h,z+p.ballZ));
    }
    // Captured keeper jumps free first; balls leave radially, then the axial internals.
    return [{part:1,tag:'pin housing / radial ports',geos:body,at:[0,0,d.pull],explode:[0,0,0]},
      {part:2,tag:'button',geos:[A.extrude(polygon(p.buttonR,p),p.buttonT,p.buttonZ)],at:[0,0,d.pull-d.press+p.open],stage:2,explode:[0,2*p.buttonR,3*p.length]},
      {part:3,tag:'waisted mandrel',geos:mandrel,at:[0,0,d.pull-d.press],stage:4,explode:[[0,0,p.length+d.press+d.c],[p.ro+p.mandrel+p.wall,0,0]]},
      {part:4,tag:'grooved keeper bore',geos:keeper,at:[p.open*3,0,0],stage:0,jump:true,explode:[0,0,-p.keeperZ-p.keeperH-d.c]},
      {part:5,tag:'return spring envelope',geos:[ring(p.springR,d.inner,d.spring,p.length,p)],at:[0,0,d.pull],stage:3,explode:[[0,0,p.buttonZ-p.length+d.c],[0,-p.buttonR-p.springR-p.wall,0]]},
      ...[-1,1].map(side=>({part:6,tag:'radial locking ball',geos:ball.map(g=>g.clone()),
        at:[side*d.ballX,0,d.pull],stage:1,jump:true,explode:[[side*(p.ro+p.wall),0,0],[0,side*(2*p.ball+p.wall),0]]}))];
  }
  function elevation(svg,p,d) {
    const box=(x,z,w,h,t)=>`<rect x="${145+x*5}" y="${225-(z+h)*4}" width="${w*5}" height="${h*4}" fill="var(${t})"/>`;
    let out='';for(const sign of [-1,1]) {
      const x=sign>0?d.inner:-p.ro;
      out+=box(x,d.pull,p.ro-d.inner,p.ballZ-d.port,'--p3')+box(x,p.ballZ+d.port+d.pull,p.ro-d.inner,p.length-p.ballZ-d.port,'--p3');
      const kx=sign>0?d.bore:-p.grooveR-p.wall;
      out+=box(kx,p.keeperZ,p.grooveR+p.wall-d.bore,p.grooveZ-p.keeperZ,'--p6')+
        box(kx,p.grooveZ+p.grooveH,p.grooveR+p.wall-d.bore,p.keeperZ+p.keeperH-p.grooveZ-p.grooveH,'--p6');
      out+=box(sign>0?p.grooveR:-p.grooveR-p.wall,p.grooveZ,p.wall,p.grooveH,'--p6');
      out+=box(sign>0?d.inner:-p.springR,p.length+d.pull,p.springR-d.inner,d.spring,'--p1');
      out+=`<ellipse cx="${145+sign*d.ballX*5}" cy="${225-(p.ballZ+d.pull)*4}" rx="${p.ball*5}" ry="${p.ball*4}" fill="var(--p7)"/>`;
    }
    svg.innerHTML=out+box(-p.mandrel,d.pull-d.press,2*p.mandrel,p.waistZ,'--p5')+
      box(-p.waist,p.waistZ+d.pull-d.press,2*p.waist,p.waistL,'--p5')+
      box(-p.mandrel,p.waistZ+p.waistL+d.pull-d.press,2*p.mandrel,p.buttonZ-p.waistZ-p.waistL,'--p5')+
      box(-p.buttonR,p.buttonZ+d.pull-d.press,2*p.buttonR,p.buttonT,'--p4')+
      `<text x="8" y="16">BUTTON ↓ · WAIST ALIGNS · BALLS IN</text><text x="210" y="95">load ↑ +Z</text><text x="8" y="248">Radial overlap ${d.overlap.toFixed(2)} mm · spring ${d.spring.toFixed(1)} mm</text>`;
  }
  Atlas.run({title:'Ball-lock quick-release pin',eyebrow:'design-library / latches / ball-lock-pin',
    blurb:'A waisted mandrel frees two radial balls before the pin can withdraw from its grooved bore.',
    meta:[['Row','L1-06 / M05'],['Mould','radial side action'],['Force','unknown']],
    how:['Expanded balls catch the upper bore-groove shoulder and resist an upward pin load.',
      'Press the button: balls move inward as the waist arrives, representing external contact seating the freed balls. The mandrel does not pull them inward. Then withdraw the pin.',
      'The ball seating click belongs to re-engagement. The readout compares its return event with the restoration of radial overlap.',
      'Print the pin halves with the axis in the bed plane. Ports need retaining lips in production; buy the balls and spring. Watch flash in the mandrel bore.',
      'Housing --p3 Overture red PETG; button --p4 Overture white PETG; mandrel --p5 Overture green PETG; keeper --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG; balls --p7 Anycubic purple PETG for display.'],
    public:{title:'Ball-lock pin',eyebrow:'Moraine Works / latches / ball-lock pin',
      blurb:'Press, retract the balls, then withdraw the pin.',meta:[['Mechanism','waisted mandrel'],['Force','unmeasured']],
      how:['Two balls carry the withdrawal load against a groove in the surrounding bore.',
        'The waist creates room for inward ball travel as the button moves. External contact seats the freed balls; the mandrel does not pull them inward.',
        'The seating click can be quiet. Its timing is shown on the return path after holding overlap is restored.',
        'Print the housing halves along the pin axis; inspect port edges. Production uses retained balls and a bought spring, and radial ports require a side action.']},
    params:P,controls:[{key:'s',label:'Stroke',min:0,max:1,step:.01,note:'Press, retract balls, withdraw pin in sequence.',affects:'all'},
      {key:'open',label:'Open — view only',min:0,max:14,step:1,note:'Move the keeper sideways and lift the button for inspection.',affects:'all'},
      {key:'clr',label:'Round fit per face',min:.05,max:.35,step:.05,unit:' mm',note:'Mandrel, ports and bore use this clearance.',affects:'all'}],derive,
    readouts:(p,d)=>[['Click vs overlap',`return 1→0: overlap ${d.overlapAt.toFixed(3)}, click ${d.clickAt.toFixed(3)}`,d.falseClick?'warn':'ok'],
      ['Ball detent',d.falseClick?'FALSE CLICK':Math.abs(p.s-d.clickAt)<.015?'CLICK — on return seating':'release quiet; ball snap on return',d.falseClick?'warn':'ok'],
      ['Ball / bore overlap',d.overlap.toFixed(2)+' mm',d.pull>0&&d.overlap>=0?'warn':'ok'],
      ['Released radial margin',(d.bore-p.waist-p.ball-d.c-d.ballR).toFixed(2)+' mm',d.bore<=p.waist+p.ball+d.c+d.ballR?'warn':'ok'],
      ['Spring length',d.spring.toFixed(2)+' mm; rate unknown',d.spring<=0?'warn':'ok'],
      ['Remaining radial wall',d.wall.toFixed(2)+' mm',d.wall<1?'warn':'ok'],['Assembly','mandrel axial; balls through radial ports','ok']],
    works: { touch: [['radial locking', 'grooved keeper'], ['radial locking', 'waisted mandrel']], moves: ['button', 'waisted mandrel', 'radial locking', 'pin housing'], stays: ['grooved keeper'] },
    parts:[{n:1,name:'Pin housing',tok:'--p3',opacity:.55},{n:2,name:'Push button',tok:'--p4'},
      {n:3,name:'Waisted mandrel',tok:'--p5'},{n:4,name:'Grooved keeper bore',tok:'--p6',opacity:.35},
      {n:5,name:'Return spring',tok:'--p1'},{n:6,name:'Locking balls',tok:'--p7',qty:2}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[0,0,22],span:77,theta:-.9,phi:1.15},elevation,elevationBox:'0 0 330 260'
  });
})();
