// M86 — Screw boss comparison; INDEX A5-14; no seed; mm.
// Left: M6-sized full-ring thread section, not a helix. Right: untapped Ø5 pilot.
// Axial pull +z meets the left thread flanks; the right core stand-in claims no grip.
// Defaults: major Ø6, root Ø4.8, radial thread gap .20, normal flank gap .171.
// Boss Ø14 leaves 3.8 wall at thread crests; plate 4; blind floor clearance .20.
// Ring profiles cannot unscrew. Open/Explode show axial travel; off-phase clash warns.
(function () {
  const A=Atlas,P={len:60,w:24,plate:4,pitch:2,turns:6,major:6,depth:.6,
    boss_r:7,spacing:28,pilot:5,head_r:5,head_t:3,clr:.20,open:0};
  const circle=r=>Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24)]);
  function derive(P) {
    const crest=P.major/2,root=crest-P.depth,z=P.plate+P.clr,h=P.turns*P.pitch,top=z+h;
    const phase=P.open%P.pitch,shift=Math.min(phase,P.pitch-phase)*2*P.depth/P.pitch;
    const clash=P.open<h&&shift>P.clr,wall=P.boss_r-Math.max(crest+P.clr,P.pilot/2);
    return {crest,root,z,h,top,wall,clash,core:P.pilot/2-P.clr,
      normal:P.clr/Math.hypot(1,2*P.depth/P.pitch),good:wall>=2&&root>0&&P.pilot/2>P.clr&&!clash};
  }
  function teeth(P,D,extra=0) {
    const p=[[D.root+extra,D.z]];
    for(let i=0;i<P.turns;i++)p.push([D.crest+extra,D.z+(i+.5)*P.pitch],[D.root+extra,D.z+(i+1)*P.pitch]);
    return p;
  }
  function ring(ro,ri,h,z) {
    const s=A.poly(circle(ro));s.holes.push(A.poly(circle(ri)));return A.extrude(s,h,z);
  }
  function pieces(P,D) {
    const female=[...teeth(P,D,P.clr),[P.boss_r,D.top],[P.boss_r,D.z]];
    return [
      {part:1,tag:'plate with printed-thread and pilot bosses',geos:[A.cube(P.len,P.w,P.plate,-P.len/2,-P.w/2,0),
        ring(P.boss_r,D.root+P.clr,P.clr||.001,P.plate).translate(-P.spacing/2,0,0),
        A.lathe(female,48).translate(-P.spacing/2,0,0),
        ring(P.boss_r,P.pilot/2,D.h+P.clr,P.plate).translate(P.spacing/2,0,0)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'printed-thread screw analogue',geos:[A.lathe([[0,D.z],...teeth(P,D),[0,D.top]],48),
        A.extrude(A.poly(circle(D.root)),P.clr||.001,D.top),
        A.extrude(A.poly(circle(P.head_r)),P.head_t,D.top+P.clr)],at:[-P.spacing/2,0,P.open],jump:true,explode:[0,0,2*D.h]},
      {part:2,tag:'pilot screw core stand-in',geos:[A.extrude(A.poly(circle(D.core)),D.h+P.clr,D.z),
        A.extrude(A.poly(circle(P.head_r)),P.head_t,D.top+P.clr)],at:[P.spacing/2,0,P.open],jump:true,explode:[0,0,2*D.h]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(p,t)=>b.push(`<polygon points="${p.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    svg.setAttribute('viewBox',`${-P.len/2-8} ${-D.top-P.head_t-P.open-14} ${P.len+16} ${D.top+P.head_t+P.open+30}`);
    rect(-P.len/2,0,P.len,P.plate,'--p3');
    for(const sign of [-1,1]) {
      poly([...teeth(P,D,P.clr),[P.boss_r,D.top],[P.boss_r,P.plate],[D.root+P.clr,P.plate]].map(([r,z])=>[-P.spacing/2+sign*r,z]),'--p3');
      rect(P.spacing/2+(sign<0?-P.boss_r:P.pilot/2),P.plate,P.boss_r-P.pilot/2,D.h+P.clr,'--p3');
    }
    poly([...teeth(P,D),...teeth(P,D).reverse().map(([r,z])=>[-r,z])].map(([r,z])=>[r-P.spacing/2,z+P.open]),'--p4');
    rect(P.spacing/2-D.core,D.z+P.open,2*D.core,D.h+P.clr,'--p4');
    for(const x of [-P.spacing/2,P.spacing/2])rect(x-P.head_r,D.top+P.clr+P.open,2*P.head_r,P.head_t,'--p4');
    b.push(`<path d="M${-P.spacing/2},${-D.top-P.head_t-P.open-1}v-7 m-2,3 l2,-3 l2,3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push('<text x="-29" y="10" font-size="2.5" fill="var(--ink)">AXIAL SECTION · printed rings left / untapped pilot right</text>');svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Two ways to make a screw seat.</b> The left boss has a printed internal thread; the right starts with a plain pilot for a tap. Thread flanks carry light axial screw load. Plastic threads can strip or creep under sustained preload.',
    '<b>Ring section only.</b> The left M6-sized profile uses full stacked sawtooth rings to show matching flanks. It has no helical lead and cannot literally screw together. Open and Explode indicate axial withdrawal; an off-pitch Open position warns when the ring sections cross.',
    '<b>The pilot is still uncut.</b> The right screw is a smooth core stand-in smaller than its pilot, not an M6 crest forced through a Ø5 hole. Withdraw it along +z, tap the bore with appropriate steel tooling, and then fit a real screw. No holding capacity is claimed for the shown plain pilot.',
    '<b>Print.</b> Print the plate flat and bosses upright, with sufficient perimeter walls. A working screw needs a helical model and a head-down print; tension can split upright screw layers. Clear the pilot and measure it before tapping. A pine screw hole has different thread engagement and is not represented here.',
    '<b>Colour.</b> Overture red PETG (--p3) is the single plate with both bosses; white (--p4) is both screw stand-ins. One screw colour keeps the comparison focused on the two hole preparations.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Screw boss comparison',eyebrow:'projects / shop / joinery-catalogue / screw-boss',
    blurb:'Printed thread rings beside a plain pilot for tapping, each with its own screw stand-in.',meta:[['Index','A5-14 · M86'],['State','design · thread section analogue']],how,
    public:{title:'Screw boss comparison',eyebrow:'Moraine Works / joinery / screw boss',
      blurb:'One boss receives a thread during printing. The other starts with a smooth pilot hole that a steel tap will cut afterward.',meta:[['Comparison','Printed thread / pilot for tapping'],['Size','M6-sized teaching model']],how: howPub},
    params:P,controls:[
      {key:'boss_r',label:'Boss outside radius',min:5,max:9,step:.5,unit:' mm',affects:'all',note:'Changes the remaining wall around both screw seats; below 2 mm warns.'},
      {key:'depth',label:'Printed thread depth',min:.3,max:.9,step:.1,unit:' mm',affects:'all',note:'Radial tooth depth; deeper teeth reduce the screw core.'},
      {key:'pilot',label:'Untapped pilot diameter',min:4.5,max:5.5,step:.1,unit:' mm',affects:'all',note:'Plain right-hand bore; its smooth screw-core stand-in follows with clearance.'},
      {key:'clr',label:'Radial clearance',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Radial thread offset and core-to-pilot gap; the sloped flank gap is smaller.'},
      {key:'open',label:'Screw withdrawal — view only',min:0,max:30,step:2,unit:' mm',affects:'all',note:'Whole-pitch axial stations; a working thread also rotates.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Radial fit per face',P.clr.toFixed(2)+' mm',P.clr?'ok':'warn'],['Flank-normal gap',D.normal.toFixed(3)+' mm'],
      ['Remaining boss wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Pilot / core Ø',P.pilot.toFixed(2)+' / '+(2*D.core).toFixed(2)+' mm'],
      ['Thread engagement',D.h.toFixed(1)+' mm'],['Axial ring phase',D.clash?'interference: requires helix':'matching or separated',D.clash?'warn':'ok'],
      ['Assembles along','left: screw rotation + z; right: tap first',D.good?'ok':'warn']],
    parts:[{n:1,name:'plate with two bosses',dims:'threaded left · plain pilot right',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'screws',dims:'ring-thread analogue and pilot core',qty:2,status:'design',tok:'--p4'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:85,theta:-.6,phi:.85}),elevation,elevationBox:'-38 -38 76 52'
  });
})();
