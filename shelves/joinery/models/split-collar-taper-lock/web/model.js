// M28 — Split clamp collar; INDEX A5-23 / A1-18; no seed. mm, 2026-09-17.
// Choice: the batch's split-clamp variant, not a separate taper bushing.
// One true slit in a circular collar, two integral ears, one smooth cross-bolt.
// Defaults: Ø8 shaft / Ø8.40 bore; Ø4 bolt / Ø4.40 ear holes: 0.20 radial.
// Collar wall 5.80; ear side ligament 2.80; slit 2; bolt head end gap 0.20.
// Relaxed clearance state: tightening closes the slit; flex/threads not animated.
// Open withdraws the bolt; remove it before sliding the collar along +z.
(function () {
  const A=Atlas, TAU=2*Math.PI;
  const P={outer_r:10,height:12,shaft_d:8,shaft_l:60,split:2,ear_w:10,ear_t:6,
    ear_overlap:2,bolt_d:4,head_r:4,head_h:3,tip:2,clr:0.20,open:0};
  function derive(P) {
    const bore=P.shaft_d/2+P.clr, boltBore=P.bolt_d/2+P.clr, gap=P.split/2;
    const earX=P.outer_r-P.ear_overlap, boltX=earX+P.ear_w/2, earEnd=gap+P.ear_t;
    const wall=P.outer_r-bore, earWall=Math.min(P.ear_w,P.height)/2-boltBore;
    const shaftZ=(P.height-P.shaft_l)/2, boltStart=-earEnd-P.tip, headY=earEnd+P.clr;
    return {bore,boltBore,gap,earX,boltX,earEnd,wall,earWall,shaftZ,boltStart,headY,
      good:wall>=2 && earWall>=2 && earX>bore && gap<bore && P.head_r>boltBore,
      bearing:Math.PI*P.shaft_d*P.height};
  }
  function collar(P,D) {
    const arc=(r,reverse)=>{
      const a=Math.asin(D.gap/r);
      return Array.from({length:65},(_,i)=>{const t=a+(TAU-2*a)*(reverse?1-i/64:i/64);return [r*Math.cos(t),r*Math.sin(t)];});
    };
    const g=[A.extrude(A.poly([...arc(P.outer_r,false),...arc(D.bore,true)]),P.height)];
    for(const side of [-1,1]) {
      const s=A.poly([[D.earX,0],[D.earX+P.ear_w,0],[D.earX+P.ear_w,P.height],[D.earX,P.height]]);
      s.holes.push(A.circ(D.boltBore,D.boltX,P.height/2));
      g.push(A.extrude(s,P.ear_t,side<0?D.gap:-D.earEnd).rotateX(Math.PI/2));
    }
    return g;
  }
  function pieces(P,D) {
    const bolt=[A.cyl(P.bolt_d/2,P.bolt_d/2,D.headY-D.boltStart,0,0,D.boltStart),
      A.cyl(P.head_r,P.head_r,P.head_h,0,0,D.headY)]
      .map(g=>g.rotateX(-Math.PI/2).translate(D.boltX,0,P.height/2));
    return [
      {part:1, stage: 1,tag:'slit collar with two ears',geos:collar(P,D),at:[0,0,0],explode:[0,0,P.shaft_l]},
      {part:2, stage: 1,tag:'round shaft',geos:[A.cyl(P.shaft_d/2,P.shaft_d/2,P.shaft_l,0,0,D.shaftZ)],at:[0,0,0],explode:[0,0,0]},
      {part:3, stage: 0,tag:'cross-bolt',geos:bolt,at:[0,P.open,0],explode:[0,4*D.earEnd,0]}
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],right=D.earX+P.ear_w,top=Math.max(P.outer_r,D.headY+P.head_h+P.open);
    svg.setAttribute('viewBox',`${-P.outer_r-5} ${-top-5} ${right+P.outer_r+10} ${top+P.outer_r+17}`);
    const rect=(x,y,w,h,tok)=>bits.push(`<rect x="${x}" y="${-y-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const outerX=Math.sqrt(P.outer_r**2-D.gap**2),innerX=Math.sqrt(D.bore**2-D.gap**2);
    bits.push(`<path d="M${outerX},${-D.gap} A${P.outer_r},${P.outer_r} 0 1 0 ${outerX},${D.gap} L${innerX},${D.gap} A${D.bore},${D.bore} 0 1 1 ${innerX},${-D.gap} Z" fill="var(--p3)" stroke="var(--ink)" stroke-width=".15"/>`);
    for(const y of [-D.earEnd,D.gap]) {
      rect(D.earX,y,P.ear_w/2-D.boltBore,P.ear_t,'--p3');
      rect(D.boltX+D.boltBore,y,P.ear_w/2-D.boltBore,P.ear_t,'--p3');
    }
    bits.push(`<circle cx="0" cy="0" r="${P.shaft_d/2}" fill="var(--p4)" stroke="var(--ink)" stroke-width=".15"/>`);
    rect(D.boltX-P.bolt_d/2,D.boltStart+P.open,P.bolt_d,D.headY-D.boltStart,'--p5');
    rect(D.boltX-P.head_r,D.headY+P.open,2*P.head_r,P.head_h,'--p5');
    bits.push(`<text x="${-P.outer_r}" y="${P.outer_r+8}" font-size="1.8" fill="var(--ink)">XY MID-HEIGHT SECTION · slit ${P.split.toFixed(2)} · bolt axis y</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For holding a shaft by friction.</b> A bolt draws the two ears together, closing the slit and squeezing the collar onto the shaft. Friction can resist axial movement and torque when properly preloaded. The relaxed clearance shown here provides neither a positive key nor a load rating.',
    '<b>Assembly.</b> Slide the collar over the shaft along −z, then insert the bolt from +y toward −y. Remove the bolt along +y before sliding the collar off along +z. Explode shows both removal axes; Open withdraws just the bolt.',
    '<b>Clamp variant.</b> This is the split-clamp member of the taper-lock/collet family in the catalogue. There is no separate taper sleeve. The far ear represents a threaded lug with a smooth display bore; real bolt tension closes the slit, but threads and elastic closure are not animated.',
    '<b>PETG and pine.</b> Print the collar end down with its shaft bore vertical; support and clean the horizontal ear holes. Print shaft and bolt on their sides. The ears can peel across layers and PETG preload creeps, so a working clamp needs testing and real hardware. A pine clamp needs generous grain around the slit and ears to resist splitting.',
    '<b>Colour.</b> Collar is Overture red PETG (<code>--p3</code>), shaft Overture white (<code>--p4</code>), bolt Overture green (<code>--p5</code>). The third colour makes the fastener crossing the slit visible.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Collar, shaft and bolt each have their own colour; the bolt colour identifies what draws the slit closed.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'Split clamp collar',eyebrow:'projects / shop / joinery-catalogue / split-collar-taper-lock',
    blurb:'A red slit collar surrounds a white Ø8 shaft. A green bolt crosses the two ears that would draw the collar tight.',
    meta:[['Index','A5-23 / A1-18'],['Variant','Split clamp, no taper sleeve'],['State','design · relaxed fit']],how,
    public:{title:'Split clamp collar',eyebrow:'Moraine Works / joinery / split clamp collar',
      blurb:'Tightening one bolt closes a slit around a shaft. The collar grips by friction, without needing a notch or key in the shaft.',
      meta:[['Joint','Friction clamp'],['Shaft','Ø8 mm stand-in'],['Fit','0.20 mm before tightening']],how:howPub},
    params:P,
    controls:[
      {key:'outer_r',label:'Collar outside radius',min:8,max:14,step:0.5,unit:' mm',affects:'all',note:'Adds wall around the shaft; the ears follow the outside radius.'},
      {key:'height',label:'Collar height',min:8,max:18,step:1,unit:' mm',affects:'all',note:'Length gripping the shaft and material above and below the ear holes.'},
      {key:'shaft_d',label:'Shaft diameter',min:6,max:10,step:0.5,unit:' mm',affects:'all',note:'The bore follows by twice clearance; a larger shaft thins the collar.'},
      {key:'split',label:'Slit width',min:0.5,max:3,step:0.25,unit:' mm',affects:'all',note:'True opening through the collar and between the integral ears.'},
      {key:'bolt_d',label:'Bolt diameter',min:3,max:5,step:0.5,unit:' mm',affects:'all',note:'Smooth ear holes follow the cross-bolt with radial clearance.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Shaft and bolt radial gaps plus bolt-head gap; this is the unpreloaded state.'},
      {key:'open',label:'Withdraw bolt — view only',min:0,max:28,step:1,unit:' mm',affects:'all',note:'Withdraws the cross-bolt along +y; remove it before lifting the collar.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Shaft / collar bore Ø',P.shaft_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Bolt / ear bore Ø',P.bolt_d.toFixed(2)+' / '+(2*D.boltBore).toFixed(2)+' mm','ok'],
      ['Remaining collar wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],
      ['Ear hole ligament',D.earWall.toFixed(2)+' mm',D.earWall>=2?'ok':'warn'],
      ['Available slit closure',P.split.toFixed(2)+' mm · elastic, not simulated'],
      ['Nominal grip surface',D.bearing.toFixed(1)+' mm² before slit deduction'],
      ['Assembles along','collar −z; bolt −y',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'collar',dims:'one slit and two integral bolt ears',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'shaft',dims:'round shaft stand-in',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'bolt',dims:'smooth cross-bolt; far ear represents thread',qty:1,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[D.earX/2,0,P.height/2],span:Math.max(P.shaft_l,2*P.outer_r+P.ear_w)*1.45,theta:-0.8,phi:0.9}),
    elevation,elevationBox:'-15 -20 40 42'
  });
})();
