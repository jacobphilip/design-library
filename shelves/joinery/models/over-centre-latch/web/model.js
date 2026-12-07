// M37 — Over-centre latch; INDEX A5-25; no seed. mm, 2026-09-17.
// Locked plan: fixed pivot O=(0,0), link pivot Q=(-10,-3), keeper C=(38,0).
// Keeper load +x tensions link; Q below O-C turns lever CCW into its lower stop.
// Choice: keeper integral with the teaching base; mounting hardware omitted.
// Pins belong to lever; lift link first, then lever, along +z to dismantle.
// Defaults: Ø4 pins / Ø4.40 holes; stack gaps .20; keeper 6 / throat 6.40.
// Hook wall 4; link eye ligament 3.80; base and lever thickness 4.
(function () {
  const A=Atlas;
  const P={reach:38,arm:10,over:3,handle:28,lever_w:10,t:4,pin_d:4,eye_r:6,
    keeper:6,hook_wall:4,base_w:36,margin:8,stop_t:4,clr:0.20,open:0};
  function derive(P) {
    const angle=Math.atan2(P.over,P.arm), qx=-P.arm,qy=-P.over;
    const leverZ=P.t+P.clr,linkZ=leverZ+P.t+P.clr,slot=P.keeper+2*P.clr;
    const bore=P.pin_d/2+P.clr,wall=P.eye_r-bore;
    const moment=P.over*P.reach/Math.hypot(P.reach+P.arm,P.over);
    return {angle,qx,qy,leverZ,linkZ,slot,bore,wall,moment,
      good:wall>=2 && P.over>0 && P.hook_wall>=2};
  }
  const round=(r,x=0,y=0)=>Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]);
  const leverPlan=(P,D)=>[[-P.handle,-P.lever_w/2],[P.eye_r,-P.lever_w/2],
    [P.eye_r,P.lever_w/2],[-P.handle,P.lever_w/2]].map(([x,y])=>[x*Math.cos(D.angle)-y*Math.sin(D.angle),x*Math.sin(D.angle)+y*Math.cos(D.angle)]);
  function hookPlan(P,D) {
    const h=D.slot/2,w=P.hook_wall,x=P.reach;
    return [[D.qx-P.eye_r,D.qy-P.eye_r],[x+h+w,-h-w],[x+h+w,h+w],
      [x-h,h+w],[x-h,h],[x+h,h],[x+h,-h],[x-h-w,-h],
      [D.qx+P.eye_r,D.qy+P.eye_r],[D.qx-P.eye_r,D.qy+P.eye_r]];
  }
  function pieces(P,D) {
    const base=A.poly([[-P.handle-P.margin,-P.base_w/2],[P.reach+P.margin,-P.base_w/2],
      [P.reach+P.margin,P.base_w/2],[-P.handle-P.margin,P.base_w/2]]);
    base.holes.push(A.circ(D.bore));
    const hook=A.poly(hookPlan(P,D));hook.holes.push(A.circ(D.bore,D.qx,D.qy));
    return [
      {part:1,tag:'base, keeper and closing stop',geos:[A.extrude(base,P.t),
        A.cube(P.keeper,P.keeper,D.linkZ,-P.keeper/2+P.reach,-P.keeper/2,P.t),
        A.cube(P.stop_t,P.stop_t,P.t+P.clr,-P.handle,-P.lever_w/2-P.stop_t,P.t).rotateZ(D.angle)],
        at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'lever with opposed pivot pins',geos:[A.extrude(A.poly(leverPlan(P,D)),P.t,D.leverZ),
        A.extrude(A.poly(round(P.pin_d/2)),D.leverZ),
        A.extrude(A.poly(round(P.pin_d/2,D.qx,D.qy)),P.t+P.clr,D.leverZ+P.t)],
        at:[0,0,P.open],explode:[0,0,3*P.t]},
      {part:3,tag:'hook link',geos:[A.extrude(hook,P.t,D.linkZ)],
        at:[0,0,2*P.open],explode:[0,0,6*P.t]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,tok)=>b.push(`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".25"/>`);
    svg.setAttribute('viewBox',`${-P.handle-P.margin-3} ${-P.base_w/2-10} ${P.handle+P.reach+2*P.margin+15} ${P.base_w+28}`);
    poly([[-P.handle-P.margin,-P.base_w/2],[P.reach+P.margin,-P.base_w/2],[P.reach+P.margin,P.base_w/2],[-P.handle-P.margin,P.base_w/2]],'--p3');
    poly(leverPlan(P,D),'--p4');poly(hookPlan(P,D),'--p5');
    const k=P.keeper/2;poly([[P.reach-k,-k],[P.reach+k,-k],[P.reach+k,k],[P.reach-k,k]],'--p3');
    for(const [x,y] of [[0,0],[D.qx,D.qy]])b.push(`<circle cx="${x}" cy="${y}" r="${P.pin_d/2}" fill="var(--p4)" stroke="var(--ink)" stroke-width=".2"/>`);
    b.push(`<path d="M0,0H${P.reach} M${P.reach},0h16 m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push(`<text x="${-P.handle}" y="${P.base_w/2+7}" font-size="2.7" fill="var(--ink)">XY LOCKED · Q below O–C · load +x · stop holds lever</text>`);
    b.push(`<text x="${-P.handle}" y="${-P.base_w/2-4}" font-size="2.7" fill="var(--ink)">Pivot separation +z: lever ${P.open.toFixed(1)}, link ${(2*P.open).toFixed(1)} mm</text>`);
    svg.innerHTML=b.join('');
  }
  const how=[
    '<b>For a lid or removable cover.</b> A tensioned hook pulls a keeper toward the latch base. It resists opening along x; it is not a hinge or a shear locator. This coupon joins the keeper to the base so the locked geometry can be studied on one fixture.',
    '<b>Past centre matters.</b> The link pivot sits below the line from the fixed pivot to the keeper. A keeper load along +x drives the handle farther into its closing stop. Lift the handle away from the stop and through centre to release tension; static geometry does not animate that rotation or elastic preload.',
    '<b>Assembly.</b> Lower the lever’s bottom pin into the base, then lower the hook link onto its upper pin and keeper. Open and Explode separate these layers along the z pin axes, with the link moving twice as far. Separate pin retainers are omitted.',
    '<b>Print and fit.</b> Print the base flat, the hook broad-face down, and the lever on an edge with support for its opposed pins. Pins bent across weak layers and a cracked hook corner are the likely PETG failures. A pine mounting surface needs screws clear of its end grain; this is a hardware mechanism, not a carved wooden spring.',
    '<b>Colour.</b> Base is Overture red PETG (<code>--p3</code>), lever and pins white (<code>--p4</code>), hook link green (<code>--p5</code>). Green traces the tension path back to the white lever.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> Base and keeper share a colour; the lever and its pins share another. The third colour follows the hook link that carries tension.':h);
  Atlas.run({
    title:'Over-centre latch',eyebrow:'projects / shop / joinery-catalogue / over-centre-latch',
    blurb:'A locked toggle with its link pivot past centre and its handle against a closing stop.',
    meta:[['Index','A5-25'],['State','design · locked teaching fixture']],how,
    public:{title:'Over-centre latch',eyebrow:'Moraine Works / joinery / over-centre latch',
      blurb:'A small handle tensions a hook and moves past centre, so the opening force holds the handle against its stop.',
      meta:[['Mechanism','Base, lever and hook link'],['View','Locked · separate along pivot axes']],how:howPub},
    params:P,controls:[
      {key:'reach',label:'Keeper reach',min:28,max:44,step:1,unit:' mm',affects:'all',note:'Distance from the fixed pivot to the keeper.'},
      {key:'over',label:'Past-centre offset',min:1,max:5,step:0.5,unit:' mm',affects:'all',note:'Link pivot below the fixed-pivot/keeper line; positive offset closes the lever under tension.'},
      {key:'pin_d',label:'Pivot diameter',min:3,max:6,step:0.5,unit:' mm',affects:'all',note:'Both pins and their matching bores change together.'},
      {key:'clr',label:'Clearance per face',min:0.05,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Radial pivot gaps, keeper throat and gaps between layers.'},
      {key:'open',label:'Separate pivots — view only',min:0,max:16,step:1,unit:' mm',affects:'all',note:'Lever lifts once and link twice along +z; this is dismantling, not handle rotation.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Pivot / bore Ø',P.pin_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm'],
      ['Eye ligament',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Closing moment arm',D.moment.toFixed(2)+' mm',D.good?'ok':'warn'],
      ['Keeper / throat',P.keeper.toFixed(2)+' / '+D.slot.toFixed(2)+' mm'],['Assembles along','lever −z, then link −z']],
    parts:[{n:1,name:'base with keeper',dims:'integral fixture and lever stop',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'lever',dims:'two integral pivot pins',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'hook link',dims:'open hook and pivot eye',qty:1,status:'design',tok:'--p5'}],
    view:(P,D)=>({center:[(P.reach-P.handle)/2,0,D.linkZ/2],span:P.reach+P.handle+3*P.margin,theta:-0.7,phi:0.8}),
    elevation,elevationBox:'-40 -28 100 64'
  });
})();
