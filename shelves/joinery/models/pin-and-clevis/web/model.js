// M30 — Pin-and-clevis linkage; INDEX A1-14; no seed. mm, 2026-09-17.
// Choice: horizontal fork and eye, vertical Ø8 headed pin; retainer not supplied.
// Pin has a flat cross-drilled tail inscribed inside its round insertion envelope.
// Defaults: Ø8 pin / Ø8.40 bores; eye 8 / fork slot 8.40: 0.20 per face.
// Cheeks 5; eye radial wall 5.80; tail 6.93 × 4 with Ø2.50 transverse hole.
// Cross-hole side ligament 2.21; pin head gap 0.20; tail begins 0.20 below fork.
// Open withdraws only the pin; remove it before pulling the eye along +x.
(function () {
  const A=Atlas;
  const P={len:40,width:20,cheek:5,eye_t:8,back_t:8,pin_d:8,head_r:6,head_h:3,
    tail_h:8,tail_t:4,cross_d:2.5,clr:0.20,open:0};
  function derive(P) {
    const r=P.width/2, bore=P.pin_d/2+P.clr, slot=P.eye_t+2*P.clr;
    const eyeZ=P.cheek+P.clr, upperZ=P.cheek+slot, forkTop=upperZ+P.cheek, headZ=forkTop+P.clr;
    const tailW=2*Math.sqrt((P.pin_d/2)**2-(P.tail_t/2)**2), tailZ=-P.clr-P.tail_h;
    const crossZ=-P.clr-P.tail_h/2, tailWall=(Math.min(tailW,P.tail_h)-P.cross_d)/2;
    const wall=r-bore, backGap=P.len-P.back_t-r;
    return {r,bore,slot,eyeZ,upperZ,forkTop,headZ,tailW,tailZ,crossZ,tailWall,wall,backGap,
      good:Math.min(wall,tailWall,P.cheek,P.eye_t,P.back_t)>=2 && backGap>=P.clr && P.head_r>bore,
      bearing:P.pin_d*Math.min(P.eye_t,2*P.cheek)};
  }
  function member(P,D,side,z,t) {
    const pts=[[-P.len,-D.r],[0,-D.r],...Array.from({length:33},(_,i)=>{
      const a=-Math.PI/2+Math.PI*i/32;return [D.r*Math.cos(a),D.r*Math.sin(a)];}),[-P.len,D.r]];
    const s=A.poly(pts);s.holes.push(A.circ(D.bore));
    const g=A.extrude(s,t,z);
    return side<0?g:g.rotateZ(Math.PI);
  }
  function pieces(P,D) {
    const tail=A.poly([[-D.tailW/2,D.tailZ],[D.tailW/2,D.tailZ],[D.tailW/2,-P.clr],[-D.tailW/2,-P.clr]]);
    tail.holes.push(A.circ(P.cross_d/2,0,D.crossZ));
    return [
      {part:1, stage: 1,tag:'fork with two bored cheeks',geos:[member(P,D,-1,0,P.cheek),member(P,D,-1,D.upperZ,P.cheek),
        A.cube(P.back_t,P.width,D.slot,-P.len,-D.r,P.cheek)],at:[0,0,0],explode:[0,0,0]},
      {part:2, stage: 1,tag:'eye link',geos:[member(P,D,1,D.eyeZ,P.eye_t)],at:[0,0,0],explode:[P.len+2*D.r,0,0]},
      {part:3, stage: 0,tag:'headed pin with cross-drilled tail',geos:[A.cyl(P.pin_d/2,P.pin_d/2,D.headZ+P.clr,0,0,-P.clr),
        A.cyl(P.head_r,P.head_r,P.head_h,0,0,D.headZ),A.extrude(tail,P.tail_t,-P.tail_t/2).rotateX(Math.PI/2)],
        at:[0,0,P.open],explode:[0,0,D.forkTop+P.tail_h+P.head_h]}
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],top=D.headZ+P.head_h+P.open,bottom=Math.min(0,D.tailZ+P.open);
    svg.setAttribute('viewBox',`${-P.len-5} ${-top-7} ${2*P.len+10} ${top-bottom+20}`);
    const rect=(x,z,w,h,tok)=>bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".18"/>`);
    for(const z of [0,D.upperZ]) {
      rect(-P.len,z,P.len-D.bore,P.cheek,'--p3');rect(D.bore,z,D.wall,P.cheek,'--p3');
    }
    rect(-P.len,P.cheek,P.back_t,D.slot,'--p3');
    rect(-D.r,D.eyeZ,D.wall,P.eye_t,'--p4');rect(D.bore,D.eyeZ,P.len-D.bore,P.eye_t,'--p4');
    rect(-P.pin_d/2,-P.clr+P.open,P.pin_d,D.headZ+P.clr,'--p5');
    rect(-P.head_r,D.headZ+P.open,2*P.head_r,P.head_h,'--p5');
    const cr=P.cross_d/2,cy=-D.crossZ-P.open;
    bits.push(`<path d="M${-D.tailW/2},${P.clr-P.open}h${D.tailW}v${P.tail_h}h${-D.tailW}Z M${-cr},${cy}a${cr},${cr} 0 1 0 ${2*cr},0 a${cr},${cr} 0 1 0 ${-2*cr},0Z" fill="var(--p5)" fill-rule="evenodd" stroke="var(--ink)" stroke-width=".18"/>`);
    bits.push(`<text x="${-P.len}" y="${-bottom+8}" font-size="2.4" fill="var(--ink)">XZ · pin axis z · clip hole Ø${P.cross_d.toFixed(2)} along y</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For an articulated link.</b> The eye loads the pin between two fork cheeks, putting the pin in double shear. The joint permits rotation about the pin rather than carrying a fixed corner moment. Side loads can bend the cheeks or bind the eye.',
    '<b>Assembly.</b> Slide the eye into the fork along −x, align the three bores, then lower the pin along −z. A separate retaining clip would pass through the tail hole along y. Remove that clip and withdraw the pin along +z before pulling the eye along +x; Explode shows these removal axes.',
    '<b>Pin retention.</b> The head stops the pin in one direction. The transverse hole is real, but no retaining clip is supplied in this three-part coupon. Its flattened tail fits inside the round pin envelope, so the tail can pass through every bore. Open withdraws the complete pin without moving the links.',
    '<b>PETG and pine.</b> Print the fork on its closed back with support as needed at the curved ends, and the eye broad-face down. Print the pin on a tail flat with support under its round body and head; an upright pin can shear across layers. Clean the three bores together. A pine fork needs grain along its arms and generous material beyond each pin hole.',
    '<b>Colour.</b> Fork is Overture red PETG (<code>--p3</code>), eye Overture white (<code>--p4</code>), pin Overture green (<code>--p5</code>). The third colour follows the fastener through both shear planes and out to its retaining hole.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Fork, eye and pin each have their own colour; the pin colour traces the fastener through both fork cheeks and the central eye.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'Pin-and-clevis linkage',eyebrow:'projects / shop / joinery-catalogue / pin-and-clevis',
    blurb:'A white eye between two red fork cheeks, joined by a green headed pin with an open transverse retaining hole.',
    meta:[['Index','A1-14'],['Pin','Ø8 mm with cross-drilled tail'],['State','design · retaining clip omitted']],how,
    public:{title:'Pin-and-clevis linkage',eyebrow:'Moraine Works / joinery / pin and clevis',
      blurb:'A fork supports a moving link on both sides of a pin. The link can pivot while the pin transfers its load into the two fork cheeks.',
      meta:[['Joint','Fork, eye and removable pin'],['Retention','Head and hole for a separate clip'],['Fit','0.20 mm radial and side gaps']],how:howPub},
    params:P,
    controls:[
      {key:'len',label:'Link length from pin',min:30,max:45,step:1,unit:' mm',affects:'all',note:'Length of each link away from the pin; the fork back stays clear of the eye.'},
      {key:'width',label:'Link width',min:16,max:26,step:1,unit:' mm',affects:'all',note:'Sets the rounded ends and remaining material around all three bores.'},
      {key:'cheek',label:'Fork cheek thickness',min:3,max:8,step:0.5,unit:' mm',affects:'all',note:'Thickness at each shear plane; pin length follows the fork stack.'},
      {key:'eye_t',label:'Eye thickness',min:4,max:12,step:0.5,unit:' mm',affects:'all',note:'Fork slot follows by twice clearance, keeping the eye centred.'},
      {key:'pin_d',label:'Pin diameter',min:7,max:10,step:0.5,unit:' mm',affects:'all',note:'Bores follow by twice clearance; tail width stays within the round insertion envelope.'},
      {key:'cross_d',label:'Retaining hole diameter',min:2,max:4,step:0.5,unit:' mm',affects:'all',note:'True transverse tail hole; a larger hole leaves thinner side ligaments.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Pin radial gap, eye side gaps, head gap and distance to the flattened tail.'},
      {key:'open',label:'Withdraw pin — view only',min:0,max:45,step:1,unit:' mm',affects:'all',note:'Lifts the complete pin along +z, including the insertable cross-drilled tail.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Pin / three bores Ø',P.pin_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Eye / fork slot',P.eye_t.toFixed(2)+' / '+D.slot.toFixed(2)+' mm','ok'],
      ['Remaining eye/cheek radial wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],
      ['Cross-hole ligament',D.tailWall.toFixed(2)+' mm',D.tailWall>=2?'ok':'warn'],
      ['Tail insertion envelope',P.pin_d.toFixed(2)+' mm · corners within pin Ø','ok'],
      ['Limiting projected bearing',D.bearing.toFixed(1)+' mm²'],
      ['Assembles along','eye −x, then pin −z; clip along y',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'fork',dims:'two bored cheeks joined at the back',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'eye',dims:'central bored link',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'pin',dims:'headed pin with transverse clip hole',qty:1,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[0,0,D.forkTop/2],span:Math.max(2*P.len,D.forkTop+P.tail_h)*1.45,theta:-0.9,phi:0.95}),
    elevation,elevationBox:'-45 -30 90 55'
  });
})();
