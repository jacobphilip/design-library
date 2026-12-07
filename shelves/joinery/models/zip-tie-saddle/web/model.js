// M41 — Zip-tie cable saddle; INDEX A5-26; no seed. mm, 2026-09-17.
// Cable load −z bears on the V faces; uplift +z meets the tie's overhead strap.
// Choice: two slots open at +y for lateral loading of a preformed tie stand-in.
// Rear bridge closes the slots at −y; no mount screws or ratchet teeth are drawn.
// Defaults: Ø8 cable, 45° cradle, .20 normal cable gap; strap thickness 2.
// Slots 2.40 / strap 2; tie/base underside gap .20; cable/top-strap gap .20.
// Closed strap is rigid display geometry; +y removes it through the open slots.
(function () {
  const A=Atlas;
  const P={base_x:40,base_y:28,base_t:6,bridge:4,cradle:8,cradle_y:16,cable_d:8,cable_l:60,
    slot_x:10,tie_t:2,tie_w:6,head_w:6,head_h:4,tail:8,clr:0.20,open:0};
  function derive(P) {
    const r=P.cable_d/2,zc=P.base_t+(r+P.clr)*Math.SQRT2,top=zc+r+P.clr;
    const half=P.tie_t/2+P.clr,inner=P.slot_x-half,outer=P.slot_x+half;
    const side=P.base_x/2-outer,cradleWall=inner-P.cradle,bottom=-P.clr-P.tie_t;
    return {r,zc,top,half,inner,outer,side,cradleWall,bottom,
      good:side>=2 && P.bridge>=2 && inner>=P.cradle && P.slot_x-P.tie_t/2>r+P.clr,
      normal:(zc-P.base_t)/Math.SQRT2-r};
  }
  const cradlePlan=(P,s)=>s<0?[[-P.cradle,P.base_t],[0,P.base_t],[-P.cradle,P.base_t+P.cradle]]:
    [[0,P.base_t],[P.cradle,P.base_t],[P.cradle,P.base_t+P.cradle]];
  function pieces(P,D) {
    const saddle=[A.cube(2*D.inner,P.base_y,P.base_t,-D.inner,-P.base_y/2,0)];
    for(const s of [-1,1]) {
      saddle.push(A.cube(D.side,P.base_y,P.base_t,s<0?-P.base_x/2:D.outer,-P.base_y/2,0));
      saddle.push(A.cube(2*D.half,P.bridge,P.base_t,s*P.slot_x-D.half,-P.base_y/2,0));
      saddle.push(A.extrude(A.poly(cradlePlan(P,s)),P.cradle_y).rotateX(Math.PI/2).translate(0,P.cradle_y/2,0));
    }
    const x0=-P.slot_x-P.tie_t/2,x1=P.slot_x-P.tie_t/2;
    const strap=[A.cube(2*P.slot_x+P.tie_t,P.tie_w,P.tie_t,x0,-P.tie_w/2,D.bottom),
      A.cube(P.tie_t,P.tie_w,D.top+P.clr,x0,-P.tie_w/2,-P.clr),
      A.cube(P.tie_t,P.tie_w,D.top+P.clr+P.tail,x1,-P.tie_w/2,-P.clr),
      A.cube(2*P.slot_x-P.tie_t,P.tie_w,P.tie_t,x0+P.tie_t,-P.tie_w/2,D.top),
      A.cube(P.head_w,P.tie_w+P.tie_t,P.head_h,P.slot_x+P.tie_t/2,-(P.tie_w+P.tie_t)/2,D.top-P.head_h/2)];
    const circle=Array.from({length:48},(_,i)=>[D.r*Math.cos(i*Math.PI/24),D.zc+D.r*Math.sin(i*Math.PI/24)]);
    return [
      {part:1,tag:'V saddle with two open tie slots',geos:saddle,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'preformed tie and head stand-in',geos:strap,at:[0,P.open,0],explode:[0,P.base_y+P.tie_w,0]},
      {part:3,tag:'cable',geos:[A.extrude(A.poly(circle),P.cable_l).rotateX(Math.PI/2).translate(0,P.cable_l/2,0)],
        at:[0,0,0],explode:[0,-P.cable_l,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,tok)=>b.push(`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    const rect=(x,z,w,h,tok)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],tok),top=D.top+P.tail;
    svg.setAttribute('viewBox',`${-P.base_x/2-8} ${-top-8} ${P.base_x+28} ${top-D.bottom+23}`);
    rect(-D.inner,0,2*D.inner,P.base_t,'--p3');rect(-P.base_x/2,0,D.side,P.base_t,'--p3');rect(D.outer,0,D.side,P.base_t,'--p3');
    for(const s of [-1,1])poly(cradlePlan(P,s),'--p3');
    b.push(`<circle cx="0" cy="${-D.zc}" r="${D.r}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".2"/>`);
    const x=-P.slot_x-P.tie_t/2;rect(x,D.bottom,2*P.slot_x+P.tie_t,P.tie_t,'--p4');
    rect(x,-P.clr,P.tie_t,D.top+P.clr,'--p4');rect(P.slot_x-P.tie_t/2,-P.clr,P.tie_t,D.top+P.clr+P.tail,'--p4');
    rect(x+P.tie_t,D.top,2*P.slot_x-P.tie_t,P.tie_t,'--p4');
    rect(P.slot_x+P.tie_t/2,D.top-P.head_h/2,P.head_w,P.head_h,'--p4');
    b.push(`<path d="M0,${-D.zc-2}v8 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.base_x/2}" y="${-D.bottom+8}" font-size="2.5" fill="var(--ink)">XZ · load −z into V · tie shifts +y ${P.open.toFixed(1)} mm</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>For cable routing.</b> The V cradle supports the cable downward, while the strap limits uplift and side escape. It does not lock the cable against sliding along y and is not strain relief for a pulled connector. Mounting screws and a supporting surface are omitted.',
    '<b>Two loading slots.</b> Both tie slots open at the front (+y) and stop at a rear bridge. Feed a flexible tie around the cable and through the slots, then pull its tail through the head. This coupon instead shows a relaxed, preformed loop with an enlarged head stand-in and no ratchet teeth.',
    '<b>Pull apart.</b> Open and Explode slide the rigid tie toward +y through the slot mouths; the cable withdraws along −y. Open-ended slots make that separation possible without passing the strap through the base. The head and ratchet flex of a real zip tie are not animated.',
    '<b>Print and fit.</b> Print the saddle base-down, the preformed tie on its broad loop face, and the cable stand-in on its end. Keep the two slot mouths free of elephant foot. Repeated flex across PETG layers can split a printed strap; a working saddle normally uses a bought nylon tie. Against pine, spread mounting load and leave room for the strap underneath.',
    '<b>Colour.</b> Saddle is Overture red PETG (<code>--p3</code>), tie white (<code>--p4</code>), cable green (<code>--p5</code>). The white loop can be followed through both slots and around the green cable.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> Saddle, tie and cable have separate colours; the tie colour traces the loop through the two slots.':h);
  Atlas.run({
    title:'Zip-tie saddle',eyebrow:'projects / shop / joinery-catalogue / zip-tie-saddle',
    blurb:'A V cradle, two open-ended tie slots and a preformed strap around an 8 mm cable stand-in.',
    meta:[['Index','A5-26'],['Slot type','Front-loading · rear bridge'],['State','design · relaxed tie stand-in']],how,
    public:{title:'Zip-tie saddle',eyebrow:'Moraine Works / joinery / zip-tie saddle',
      blurb:'A small cradle supports a cable while a tie loops through two slots to hold it down. Open slot ends let the loop slide out for inspection.',
      meta:[['Cable','8 mm diameter stand-in'],['Parts','Saddle, tie and cable']],how:howPub},
    params:P,controls:[
      {key:'cable_d',label:'Cable diameter',min:7,max:10,step:0.5,unit:' mm',affects:'all',note:'Cable height and overhead strap follow the 45° cradle tangency.'},
      {key:'base_t',label:'Base thickness',min:3,max:8,step:0.5,unit:' mm',affects:'all',note:'Sets the support below the cradle; strap loop height follows.'},
      {key:'tie_t',label:'Strap thickness',min:1,max:3,step:0.25,unit:' mm',affects:'all',note:'Both slot widths follow strap thickness plus twice clearance; thin straps warn.'},
      {key:'tie_w',label:'Strap width',min:4,max:10,step:0.5,unit:' mm',affects:'all',note:'Band width along the cable; slot rear bridge stays outside the band.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Side gap in slots, underside gap and normal gap to the V faces.'},
      {key:'open',label:'Slide tie out — view only',min:0,max:34,step:1,unit:' mm',affects:'all',note:'Moves the preformed loop +y through the open slot mouths.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Slot fit per face',P.clr.toFixed(2)+' mm','ok'],['Cable / cradle normal gap',D.normal.toFixed(2)+' mm','ok'],
      ['Strap / slot width',P.tie_t.toFixed(2)+' / '+(2*D.half).toFixed(2)+' mm'],['Strap wall',P.tie_t.toFixed(2)+' mm',P.tie_t>=2?'ok':'warn'],
      ['Base side ligament',D.side.toFixed(2)+' mm',D.side>=2?'ok':'warn'],['Rear bridge',P.bridge.toFixed(2)+' mm'],
      ['Assembles along','preformed tie −y; flexible tie threads through slots',D.good?'ok':'warn']],
    parts:[{n:1,name:'saddle',dims:'V support, rear bridge and two open slots',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'zip tie',dims:'strap, tail and head stand-in',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'cable',dims:'round cable stand-in',qty:1,status:'design',tok:'--p5'}],
    view:(P,D)=>({center:[0,0,D.zc/2],span:P.cable_l*1.3,theta:-0.7,phi:0.95}),elevation,elevationBox:'-28 -36 68 55'
  });
})();
