// M85 — Torsional snap lever; INDEX A5-08; no seed; mm.
// Twin y-axis bars meet the lever at bonded colour seams: a working latch is continuous.
// Static, relaxed and latched. Lid uplift +z meets the underside of the hook at z=18.
// Default catch top 17.8 / hook underside 18; catch end 15.8 / upright x=16.
// Bars 2 square × 12 long; lever 4 thick; base 3 thick. No animated flex.
// Open withdraws the lid −x through the open hook mouth; lever explosion separates bonds.
(function () {
  const A=Atlas,P={len:60,w:42,base:3,lever_l:40,lever_w:10,lever_t:4,pivot:10,
    bar:2,bar_l:12,post:4,hook_h:10,hook_t:4,catch_t:4,lid_l:36,lid_w:6,clr:.20,open:0};
  const rect=(x,z,w,h)=>[[x,z],[x+w,z],[x+w,z+h],[x,z+h]];
  function derive(P) {
    const low=P.pivot-P.lever_t/2,top=low+P.lever_t,hx=P.lever_l/2-P.hook_t;
    const roof=top+P.hook_h-P.hook_t,catchTop=roof-P.clr,catchEnd=hx-P.clr;
    return {low,top,hx,roof,catchTop,catchEnd,barEnd:P.lever_w/2+P.bar_l,
      engagement:P.hook_t-P.clr,wall:Math.min(P.base,P.lever_t,P.hook_t,P.bar),
      twist:Math.atan2(P.hook_t+P.clr,hx)*180/Math.PI,
      good:P.bar>=2&&low>P.base&&P.clr<P.hook_t&&catchTop-P.catch_t>top};
  }
  function pieces(P,D) {
    const base=[A.cube(P.len,P.w,P.base,-P.len/2,-P.w/2,0)];
    for(const s of [-1,1]) {
      base.push(A.cube(P.post,P.post,P.pivot+P.bar/2-P.base,-P.post/2,s<0?-D.barEnd-P.post:D.barEnd,P.base));
      base.push(A.cube(P.bar,P.bar_l,P.bar,-P.bar/2,s<0?-D.barEnd:P.lever_w/2,P.pivot-P.bar/2));
    }
    return [
      {part:1,tag:'base and twin torsion bars',geos:base,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'lever with inward hook',geos:[A.cube(P.lever_l,P.lever_w,P.lever_t,-P.lever_l/2,-P.lever_w/2,D.low),
        A.cube(P.hook_t,P.lever_w,P.hook_h,D.hx,-P.lever_w/2,D.top),
        A.cube(P.hook_t,P.lever_w,P.hook_t,D.hx-P.hook_t,-P.lever_w/2,D.roof)],at:[0,0,0],explode:[-P.len,0,0]},
      {part:3,tag:'lid stub and catch',geos:[A.cube(P.lid_l,P.lid_w,P.catch_t,D.catchEnd-P.lid_l,-P.lid_w/2,D.catchTop-P.catch_t)],
        at:[-P.open,0,0],explode:[-2*P.len,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(p,t)=>b.push(`<polygon points="${p.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.len/2-P.open-8} ${-D.roof-P.hook_t-12} ${P.len+P.open+20} ${D.roof+P.hook_t+26}`);
    poly(rect(-P.len/2,0,P.len,P.base),'--p3');poly(rect(-P.lever_l/2,D.low,P.lever_l,P.lever_t),'--p4');
    poly(rect(D.hx,D.top,P.hook_t,P.hook_h),'--p4');poly(rect(D.hx-P.hook_t,D.roof,P.hook_t,P.hook_t),'--p4');
    poly(rect(-P.bar/2,P.pivot-P.bar/2,P.bar,P.bar),'--p3');
    poly(rect(D.catchEnd-P.lid_l-P.open,D.catchTop-P.catch_t,P.lid_l,P.catch_t),'--p5');
    b.push(`<path d="M${D.hx-P.hook_t/2-P.open},${-D.catchTop+2}v-10 m-2,3 l2,-3 l2,3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push('<text x="-28" y="10" font-size="2.4" fill="var(--ink)">XZ SECTION · uplift meets hook underside; bars run along y</text>');svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A releasable lid catch.</b> The hook catches upward lid load on its underside. Pressing the rear of the lever down rotates the hook upward about the two torsion bars. This is a light latch, not a sustained structural clamp.',
    '<b>Twist to release.</b> The bars are relaxed in the latched drawing. A working latch twists them to lift the hook clear before lifting the lid. No flex is animated; Open slides this shortened lid stub out through the hook mouth along −x.',
    '<b>Continuous spring.</b> Base and bars meet the lever at touching bonded colour seams. They must be printed continuously or securely bonded for torsion transfer; loose butt ends are not bearings. Explode separates the teaching pieces along x and does not simulate spring release.',
    '<b>Print.</b> Print the spring assembly on its base, with support beneath the raised lever and bars removed carefully. Keep continuous roads along the bars and watch the bar roots for layer cracks. A flat spring coupon should establish useful travel before a functional lid is made; pine cannot substitute for these thin torsion bars.',
    '<b>Colour.</b> Base and bars (--p3) use Overture red PETG, lever (--p4) white and lid (--p5) green. The white/red seam explains where torque enters the bars; a single-material functional spring is preferable to separately printed loose pieces.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Torsional snap lever',eyebrow:'projects / shop / joinery-catalogue / torsional-snap-lever',
    blurb:'A hooked lever twists two spring bars to release a lid; shown relaxed and latched.',
    meta:[['Index','A5-08 · M85'],['State','design · static latched spring']],how,
    public:{title:'Torsional snap lever',eyebrow:'Moraine Works / joinery / torsional snap lever',
      blurb:'Two slender bars let a small hooked lever twist. The hook holds a lid until the lever is pressed.',meta:[['Action','Twist to release'],['Model','Relaxed latched state']],how: howPub},
    params:P,controls:[
      {key:'bar',label:'Torsion bar thickness',min:1,max:3,step:.25,unit:' mm',affects:'all',note:'Thicker square bars resist twist more strongly; below 2 mm warns.'},
      {key:'hook_h',label:'Hook rise',min:9,max:13,step:1,unit:' mm',affects:'all',note:'Raises the hook and matching catch above the lever.'},
      {key:'clr',label:'Catch clearance',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Gap under the hook and beside its upright; bonded bar seams remain touching.'},
      {key:'open',label:'Slide lid out — view only',min:0,max:45,step:1,unit:' mm',affects:'all',note:'Slides the short lid −x out of the open mouth without animating torsion.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Catch fit per face',P.clr.toFixed(2)+' mm',P.clr?'ok':'warn'],['Minimum section',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],
      ['Hook overlap',D.engagement.toFixed(2)+' mm',D.engagement>0?'ok':'warn'],['Bar length',P.bar_l+' mm each'],
      ['Approximate release rotation',D.twist.toFixed(1)+'° · geometry only'],['Assembles along','lid −z with twist; display withdrawal −x']],
    parts:[{n:1,name:'base + twin bars',dims:'continuous spring supports',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'hooked lever',dims:'bonded to bar ends',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'lid stub / catch',dims:'catch below hook',qty:1,status:'design',tok:'--p5'}],
    view:{center:[0,0,10],span:90,theta:-.7,phi:.9},elevation,elevationBox:'-38 -34 80 50'
  });
})();
