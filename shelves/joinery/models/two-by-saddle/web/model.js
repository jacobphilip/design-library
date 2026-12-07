// M50 — Two-by saddle; INDEX A5-31; no seed. mm, 2026-09-17.
// Actual 2x4 = 38.1 × 88.9, overriding the table's rounded 89; full section retained.
// T layout: upright stub below, cross stub along x above a printed bearing cap.
// Load −z: cross stub underside → cap top → upright end; cheeks locate sideways.
// Defaults: lower window 38.50 gives .20/face; upper window 89.30 gives .20/face.
// Cap/wood vertical gaps .20. Window below 38.1 is an explicitly warned rigid clash.
// No flex, screws or friction lock assumed; uplift can separate the connector.
(function () {
  const A=Atlas;
  const P={stock:38.1,width:88.9,post_h:70,cross_l:110,window:38.5,wall:6,
    cap:6,grip:22,clr:.20,open:0};
  function derive(P) {
    const lowerGap=(P.window-P.stock)/2,upper=P.width+2*P.clr;
    const outerX=P.window+2*P.wall,outerY=upper+2*P.wall;
    const capZ=P.post_h+P.clr,crossZ=capZ+P.cap+P.clr;
    return {lowerGap,upper,outerX,outerY,capZ,crossZ,wall:Math.min(P.wall,P.cap),
      good:lowerGap>=-1e-8&&Math.min(P.wall,P.cap)>=2,
      bearing:Math.min(P.window,P.stock)*P.width};
  }
  function pieces(P,D) {
    const gs=[A.cube(D.outerX,D.outerY,P.cap,-D.outerX/2,-D.outerY/2,D.capZ)];
    for(const s of [-1,1]) {
      gs.push(A.cube(P.wall,D.outerY,P.grip+P.clr,s<0?-D.outerX/2:P.window/2,-D.outerY/2,P.post_h-P.grip));
      gs.push(A.cube(D.outerX,P.wall,P.grip,-D.outerX/2,s<0?-D.outerY/2:D.upper/2,D.capZ+P.cap));
    }
    return [
      {part:1,tag:'two-axis saddle',geos:gs,at:[0,0,0],explode:[0,0,P.post_h]},
      {part:2,tag:'upright 2x4',geos:[A.cube(P.stock,P.width,P.post_h,-P.stock/2,-P.width/2,0)],at:[0,0,0],explode:[0,0,0]},
      {part:3,tag:'cross 2x4',geos:[A.cube(P.cross_l,P.width,P.stock,-P.cross_l/2,-P.width/2,D.crossZ)],
        at:[0,0,P.open],explode:[0,0,2*P.post_h]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".25"/>`);
    svg.setAttribute('viewBox',`${-P.cross_l/2-10} ${-D.crossZ-P.stock-P.open-18} ${P.cross_l+35} ${D.crossZ+P.stock+P.open+35}`);
    rect(-P.stock/2,0,P.stock,P.post_h,'--p4');rect(-D.outerX/2,D.capZ,D.outerX,P.cap,'--p3');
    for(const x of [-D.outerX/2,P.window/2])rect(x,P.post_h-P.grip,P.wall,P.grip+P.clr,'--p3');
    rect(-P.cross_l/2,D.crossZ+P.open,P.cross_l,P.stock,'--p5');
    const x=P.cross_l/2+10,z=D.crossZ+P.stock+P.open;
    b.push(`<path d="M${x},${-z}v30 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)" stroke-width=".7"/>`);
    b.push(`<text x="${-P.cross_l/2}" y="12" font-size="3" fill="var(--ink)">XZ SECTION · load ↓ cap ↓ end grain · ${D.lowerGap.toFixed(2)} mm/face</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A T between full-size sections.</b> Both stubs use actual 38.1 × 88.9 mm 2x4 stock. Downward load crosses the printed cap into the upright end grain. Lower cheeks locate the narrow faces; upper cheeks locate the cross member. This geometry has no uplift lock or rated framing capacity.',
    '<b>Assembly.</b> Lower the saddle onto the upright, then lower the cross stub into its upper channel. Explode reverses these vertical insertion axes. The visible cap gaps are fit allowances that close under load; the cross member can also slide along x.',
    '<b>Measure the timber.</b> The 36.8–39.6 mm window deliberately includes undersize settings. A negative readout is interference with the rigid 38.1 mm stub, not a promise that PETG will flex over it. Plane or re-size the opening to suit actual timber and moisture changes.',
    '<b>Printing.</b> Print the saddle on a side with support beneath the bridging cap and opposite cheeks. Print both timber stand-ins on broad faces. Watch layer splitting at cheek roots and creep under sustained compression; a real framing connection also needs designed retention and fasteners.',
    '<b>Colour.</b> Saddle <code>--p3</code> is Overture red PETG, upright <code>--p4</code> white, and cross stub <code>--p5</code> green. The two timber colours distinguish the perpendicular members from the printed connector.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> The saddle and the two timber members use three colours so the bearing cap and perpendicular grain directions stay easy to distinguish.':h);
  Atlas.run({
    title:'Two-by saddle',eyebrow:'projects / shop / joinery-catalogue / two-by-saddle',
    blurb:'A printed two-axis saddle locates a full-section 2x4 cross member over an upright stub.',
    meta:[['Index','A5-31'],['Stock','Actual 2x4 · 38.1 × 88.9 mm'],['State','design · gravity bearing']],how,
    public:{title:'Two-by saddle',eyebrow:'Moraine Works / joinery / two-by saddle',
      blurb:'A printed cap helps two pieces of framing timber meet in a T. Its cheeks position the wood while its centre carries downward bearing.',
      meta:[['Stock','38.1 × 88.9 mm'],['Fit','Adjustable lower window']],how:howPub},
    params:P,controls:[
      {key:'window',label:'Lower clearance window',min:36.8,max:39.6,step:.1,unit:' mm',affects:'all',note:'Opening around actual 38.1 mm timber; undersize settings warn and visibly clash.'},
      {key:'wall',label:'Cheek thickness',min:2,max:10,step:.5,unit:' mm',affects:'all',note:'Adds material outside both locating channels.'},
      {key:'cap',label:'Bearing cap thickness',min:2,max:10,step:.5,unit:' mm',affects:'all',note:'Sets the printed layer between the two timber ends.'},
      {key:'grip',label:'Cheek engagement',min:12,max:30,step:1,unit:' mm',affects:'all',note:'Length of the faces that limit sideways movement.'},
      {key:'clr',label:'Upper and cap clearance',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Upper side gap and each cap-to-wood gap; lower side gap follows the separate window.'},
      {key:'open',label:'Lift cross stub — view only',min:0,max:40,step:1,unit:' mm',affects:'all',note:'Lifts the cross member straight out of its upper channel.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Lower fit per face',D.lowerGap.toFixed(2)+' mm',D.lowerGap>=-1e-8?'ok':'warn'],
      ['Upper fit per face',P.clr.toFixed(2)+' mm','ok'],['Minimum wall',D.wall.toFixed(1)+' mm',D.wall>=2?'ok':'warn'],
      ['End-bearing area',D.bearing.toFixed(0)+' mm²'],['Glue area','0 · dry bearing'],
      ['Assembles along',D.good?'−z saddle, then −z cross stub':'NO · lower window too tight',D.good?'ok':'warn']],
    parts:[{n:1,name:'printed saddle',dims:'orthogonal cheeks + bearing cap',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'upright 2x stub',dims:'actual 38.1 × 88.9 mm section',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'cross stub',dims:'actual 38.1 × 88.9 mm section',qty:1,status:'design',tok:'--p5'}],
    view:(P,D)=>({center:[0,0,(D.crossZ+P.stock)/2],span:180,theta:-.8,phi:1.05}),elevation,elevationBox:'-65 -135 145 152'
  });
})();
