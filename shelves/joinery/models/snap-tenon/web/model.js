// M42 — Printed snap tenon; INDEX A5-11, analogue of A1-03; no seed. mm, 2026-09-17.
// Withdrawal −x brings the two barb rear faces against the mortise's inner catches.
// Choice: split tenon cheeks, through mortise, enlarged internal pocket; relaxed fit.
// Defaults: neck 10 / throat 10.40; barbed head 12.40 / pocket 12.80.
// Tenon 8 / opening 8.40; rear-shoulder gap .20; pocket side walls 3.60.
// Arms 3 thick, slot 4; each cheek must flex inward 1.00 to cross the catches.
// Open/Explode show withdrawal along −x after squeezing; flex is not animated.
(function () {
  const A=Atlas;
  const P={rail_l:40,stock:20,socket_l:24,neck:10,tenon_t:8,split:4,root:2,
    barb_x:14,reach:20,barb:1.2,clr:0.20,open:0};
  function derive(P) {
    const low=(P.stock-P.tenon_t)/2,throat=P.neck+2*P.clr,pocket=P.neck+2*P.barb+2*P.clr;
    const catchX=P.barb_x-P.clr,arm=(P.neck-P.split)/2,wall=(P.stock-pocket)/2;
    const zWall=low-P.clr,deflect=Math.max(0,P.barb-P.clr),flex=P.barb_x-P.root;
    const squeeze=P.split/2-deflect,strain=1.5*arm*deflect/(flex*flex)*100;
    const crossing=P.open>P.clr && P.open<P.reach;
    return {low,throat,pocket,catchX,arm,wall,zWall,deflect,flex,squeeze,strain,crossing,
      bearing:2*Math.max(0,P.barb-P.clr)*P.tenon_t,
      good:Math.min(arm,wall,zWall)>=2 && squeeze>0 && P.barb>P.clr};
  }
  const cheek=(P,s)=>[[P.root,P.split/2],[P.reach,P.split/2],[P.reach,P.neck/2],
    [P.barb_x,P.neck/2+P.barb],[P.barb_x,P.neck/2],[P.root,P.neck/2]].map(([x,y])=>[x,s*y]);
  function pieces(P,D) {
    const tenon=[A.cube(P.rail_l-P.clr,P.stock,P.stock,-P.rail_l,-P.stock/2,0),
      A.cube(P.root+P.clr,P.neck,P.tenon_t,-P.clr,-P.neck/2,D.low)];
    for(const s of [-1,1])tenon.push(A.extrude(A.poly(cheek(P,s)),P.tenon_t,D.low));
    const socket=[A.cube(P.socket_l,P.stock,D.zWall,0,-P.stock/2,0),
      A.cube(P.socket_l,P.stock,D.zWall,0,-P.stock/2,P.stock-D.zWall)];
    for(const [x,len,width] of [[0,D.catchX,D.throat],[D.catchX,P.socket_l-D.catchX,D.pocket]])
      for(const s of [-1,1])socket.push(A.cube(len,(P.stock-width)/2,P.tenon_t+2*P.clr,x,
        s<0?-P.stock/2:width/2,D.zWall));
    return [
      {part:1,tag:'split tenon with two relaxed barbs',geos:tenon,at:[-P.open,0,0],jump:true,explode:[-P.rail_l,0,0]},
      {part:2,tag:'mortise with internal catches',geos:socket,at:[0,0,0],explode:[0,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,tok,dx=0)=>b.push(`<polygon points="${pts.map(([x,y])=>`${x+dx},${y}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    const rect=(x,y,w,h,tok)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],tok);
    svg.setAttribute('viewBox',`${-P.rail_l-P.open-8} ${-P.stock/2-12} ${P.rail_l+P.socket_l+P.open+16} ${P.stock+31}`);
    for(const [x,len,width] of [[0,D.catchX,D.throat],[D.catchX,P.socket_l-D.catchX,D.pocket]]) {
      rect(x,-P.stock/2,len,(P.stock-width)/2,'--p4');rect(x,width/2,len,(P.stock-width)/2,'--p4');
    }
    rect(-P.rail_l-P.open,-P.stock/2,P.rail_l-P.clr,P.stock,'--p3');
    rect(-P.clr-P.open,-P.neck/2,P.root+P.clr,P.neck,'--p3');
    for(const s of [-1,1])poly(cheek(P,s),'--p3',-P.open);
    b.push(`<path d="M${-P.open-8},0h-14 m3,-2 l-3,2 l3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    for(const s of [-1,1])b.push(`<path d="M${P.barb_x-P.open+1},${s*(P.neck/2+P.barb+5)}v${-s*4}" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    b.push(`<text x="${-P.rail_l-P.open}" y="${P.stock/2+8}" font-size="2.6" fill="var(--ink)">XY SECTION · pull −x stops on catches · squeeze cheeks to release</text>`);
    b.push(`<text x="${-P.rail_l-P.open}" y="${-P.stock/2-5}" font-size="2.6" fill="var(--ink)">RELAXED · inward flex needed ${D.deflect.toFixed(2)} mm per cheek</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A tenon that clicks home.</b> The tenon carries transverse bearing in the mortise, and two outward barbs resist withdrawal along −x. Their rear faces catch behind the narrow entrance. The rail shoulder limits insertion. This small snap is not a substitute for a glued structural timber joint.',
    '<b>Push along +x.</b> The sloping barb noses meet the entrance and squeeze the two cheeks inward into their central split. Once the shoulders pass the internal catches, the cheeks spring outward into a wider pocket. In the assembled view they are relaxed and clear of the pocket walls.',
    '<b>Release before pulling.</b> Reach through the open back of the mortise to squeeze both cheeks, then withdraw along −x. Open and Explode show that withdrawal axis but do not deform the barbs; partial withdrawal can show interference with the catches, flagged in the readouts. It is the intended snap obstruction, not an available rigid slide.',
    '<b>PETG and pine.</b> Print the tenon on a cheek face so the long flexing arms lie in the layer plane, and the mortise on an open end to keep its passage vertical. Watch sharp split roots, weak barb layers and repeated-flex fatigue; a production design needs root radii and a fit coupon. Pine can teach the mortise layout, but these short snap cheeks need a resilient material.',
    '<b>Colour.</b> Tenon piece is Overture red PETG (<code>--p3</code>), mortise piece white (<code>--p4</code>). Red reveals both barb shoulders inside the white catches; separate prints let the actual snap fit be studied.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> The tenon and mortise use contrasting colours so the two barb shoulders remain distinct from the catches that retain them.':h);
  Atlas.run({
    title:'Snap tenon',eyebrow:'projects / shop / joinery-catalogue / snap-tenon',
    blurb:'Two split tenon cheeks spring behind internal mortise catches: a printed snap version of a retained through tenon.',
    meta:[['Index','A5-11 · timber analogue A1-03'],['Coupon','20 mm square stock'],['State','design · relaxed barbs']],how,
    public:{title:'Snap tenon',eyebrow:'Moraine Works / joinery / snap tenon',
      blurb:'A split tenon compresses as it enters a mortise, then springs open behind two catches. Squeezing the cheeks releases the joint.',
      meta:[['Joint','Printed mortise and snap tenon'],['Retention','Two outward barbs and internal catches']],how:howPub},
    params:P,controls:[
      {key:'stock',label:'Stock section',min:16,max:26,step:1,unit:' mm',affects:'all',note:'Square stock size; thinner mortise side walls warn.'},
      {key:'neck',label:'Tenon neck width',min:8,max:14,step:0.5,unit:' mm',affects:'all',note:'Throat and pocket follow the tenon; split width stays fixed.'},
      {key:'tenon_t',label:'Tenon thickness',min:6,max:12,step:0.5,unit:' mm',affects:'all',note:'Vertical thickness of both cheeks; opening is thicker by twice clearance.'},
      {key:'barb',label:'Barb projection',min:0.6,max:2,step:0.1,unit:' mm',affects:'all',note:'More retention overlap requires more inward deflection during insertion.'},
      {key:'clr',label:'Clearance per face',min:0.05,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Gaps at the throat, pocket, roof, floor and rear barb shoulders.'},
      {key:'open',label:'Withdraw — view only',min:0,max:40,step:1,unit:' mm',affects:'all',note:'Pulls tenon −x. Squeeze first in use; rigid barbs are not animated through the catches.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Neck / throat',P.neck.toFixed(2)+' / '+D.throat.toFixed(2)+' mm'],
      ['Barbed width / pocket',(P.neck+2*P.barb).toFixed(2)+' / '+D.pocket.toFixed(2)+' mm'],
      ['Remaining pocket wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Cheek thickness',D.arm.toFixed(2)+' mm',D.arm>=2?'ok':'warn'],
      ['Required inward flex',D.deflect.toFixed(2)+' mm each',D.squeeze>0?'ok':'warn'],['Cantilever strain estimate',D.strain.toFixed(2)+'% · unvalidated'],
      ['Retaining shoulder area',D.bearing.toFixed(1)+' mm²'],['Rigid withdrawal view',D.crossing?'squeeze needed — catches intersect relaxed barbs':'seated or separated',D.crossing?'warn':'ok'],
      ['Assembles along','+x with cheeks flexed inward',D.good?'ok':'warn']],
    parts:[{n:1,name:'tenon piece',dims:'split cheeks with two outward barbs',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'mortise piece',dims:'through throat, internal catches and wider pocket',qty:1,status:'design',tok:'--p4'}],
    view:(P,D)=>({center:[(P.socket_l-P.rail_l)/2,0,P.stock/2],span:(P.socket_l+P.rail_l)*1.3,theta:-0.8,phi:0.85}),
    elevation,elevationBox:'-48 -22 80 51'
  });
})();
