// M77 — Fox-wedged trenail; INDEX A4-21; no seed; mm.
// Reference viewed: trenail/Sharpening-trenails.jpg; Batch 7 supplies fox-wedge detail.
// Exterior z=0, inside +z. Flush Ø10 head; expanded point stays proud of frame.
// Withdrawal −z is stopped by the spread tip at the inner bore rim; draw assembled spread.
// Defaults: Ø10 shank / Ø10.40 bore; plank 4, frame 20, gap .20; tip height 8.
// Polygonal tip prongs fit inside round root: 6 wide, 2.75 wall; tip span 12 > bore 10.40.
// Kerf 2.50 → 6.50; wedge face gap .20 normal. Pull out +z toward the spread end.
(function () {
  const A=Atlas,P={len:70,w:30,plank_t:4,frame_w:20,frame_l:60,frame_h:20,d:10,
    tip:8,tip_w:6,kerf:2.5,spread:2,clr:.20,open:0};
  function derive(P) {
    const r=P.d/2,bore=r+P.clr,H=P.plank_t+P.clr+P.frame_h;
    const reach=Math.sqrt(r*r-P.tip_w*P.tip_w/4),slope=P.spread/P.tip,g=P.clr*Math.hypot(1,slope);
    return {r,bore,H,reach,slope,g,wall:reach-P.kerf/2,edge:P.frame_w/2-bore,
      lock:2*(reach+P.spread)-2*bore,bearing:P.d*P.plank_t,good:reach>P.kerf/2&&P.kerf/2>g};
  }
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const circle=r=>Array.from({length:32},(_,i)=>[r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16)]);
  const xz=(p,w)=>A.extrude(A.poly(p),w).rotateX(Math.PI/2).translate(0,w/2,0);
  function drilled(x,y,t,z,D) {
    const s=A.poly(rect(-x/2,-y/2,x/2,y/2));s.holes.push(A.circ(D.bore));return A.extrude(s,t,z);
  }
  function prongs(P,D) {
    const a=P.kerf/2,h=D.H,top=h+P.tip;
    return [[[-D.reach,h],[-a,h],[-a-P.spread,top],[-D.reach-P.spread,top]],
      [[a,h],[D.reach,h],[D.reach+P.spread,top],[a+P.spread,top]]];
  }
  function wedge(P,D) {
    const z=D.H+P.clr,a=P.kerf/2+D.slope*P.clr-D.g,b=P.kerf/2+P.spread-D.g;
    return [[-a,z],[a,z],[b,D.H+P.tip],[-b,D.H+P.tip]];
  }
  function pieces(P,D) {
    return [
      {part:1,tag:'outer plank',geos:[drilled(P.len,P.w,P.plank_t,0,D)],at:[0,0,0],explode:[0,0,-P.frame_h]},
      {part:2,tag:'inner frame',geos:[drilled(P.frame_w,P.frame_l,P.frame_h,P.plank_t+P.clr,D)],at:[0,0,0],explode:[0,0,0]},
      {part:3,tag:'flush trenail with split point',geos:[A.extrude(A.poly(circle(D.r)),D.H),...prongs(P,D).map(p=>xz(p,P.tip_w))],
        at:[0,0,P.open],explode:[0,0,2*P.frame_h]},
      {part:4,tag:'fox wedge',geos:[xz(wedge(P,D),P.tip_w-2*P.clr)],at:[0,0,2*P.open],explode:[0,0,3*P.frame_h]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(p,t,lift=0)=>b.push(`<polygon points="${p.map(([x,z])=>x+','+(-z-lift)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    const r=(x,z,w,h,t)=>poly(rect(x,z,x+w,z+h),t);
    svg.setAttribute('viewBox',`${-P.len/2-5} ${-D.H-P.tip-2*P.open-13} ${P.len+10} ${D.H+P.tip+2*P.open+27}`);
    for(const [w,z,h,t] of [[P.len,0,P.plank_t,'--p3'],[P.frame_w,P.plank_t+P.clr,P.frame_h,'--p4']]) {
      r(-w/2,z,w/2-D.bore,h,t);r(D.bore,z,w/2-D.bore,h,t);
    }
    r(-D.r,P.open,P.d,D.H,'--p5');for(const p of prongs(P,D))poly(p,'--p5',P.open);poly(wedge(P,D),'--p6',2*P.open);
    b.push(`<path d="M${P.frame_w/2+8},${-D.H-P.tip}v20 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.len/2}" y="10" font-size="2.8" fill="var(--ink)">XZ SECTION · outward pull −z stopped by expanded point</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A wooden ship fastening.</b> A trenail (treenail; trenagle in the catalogue) passes through a plank and its frame. The shank carries shear; a fox wedge spreads the inside point so it resists being pulled back outward. The outside head is trimmed flush with the plank.',
    '<b>Drive, then wedge.</b> Bore both pieces, drive the trenail from the exterior along +z and drive the small wedge into its point from inside along −z. This model shows a spread point above the frame face, with simplified flat prongs on a round root. The little fit gaps are for a teaching assembly; actual wedging closes the gaps and stresses the wood.',
    '<b>Pull toward the point.</b> Explode and Open remove the wedge +z and pull the trenail farther inward +z, toward its enlarged end; the flush outer head fits through the bore. Pulling it back −z would require closing or cutting off the spread tip. No flex or swelling is animated.',
    '<b>Pine and PETG.</b> Trenail grain runs along its shaft; keep the kerf oriented to avoid splitting the frame. Pine is a weak stand-in for suitable fastening stock. Print plank and frame broad-face down, the trenail on its flush end, and the wedge on a broad side. Upright prongs can split across FDM layers: assemble gently, without hammering.',
    '<b>Colour.</b> Overture red PETG (--p3) is the plank, white (--p4) the frame, green (--p5) the trenail, and Anycubic translucent purple (--p6) the wedge. A separate wedge colour makes the spreading action visible.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Fox-wedged trenail',eyebrow:'projects / shop / joinery-catalogue / trenail',
    blurb:'A flush wooden fastening passes through plank and frame; a wedge spreads its proud inside point.',
    meta:[['Index','A4-21 · M77'],['Coupon','Ø10 trenail · 4 mm plank · 20 mm frame'],['State','design · spread point']],how,
    public:{title:'Fox-wedged trenail',eyebrow:'Moraine Works / joinery / trenail',
      blurb:'A wooden pin connects a boat plank to its frame. A small wedge opens the inside end, helping keep the pin from pulling back out.',
      meta:[['Fastener','Trenail / treenail'],['Detail','Flush outside head, wedged inside point']],how: howPub},
    params:P,controls:[
      {key:'d',label:'Trenail diameter',min:9,max:12,step:.5,unit:' mm',affects:'all',note:'Both bores grow with the shaft; the split tip follows its round root.'},
      {key:'frame_h',label:'Frame thickness',min:14,max:26,step:1,unit:' mm',affects:'all',note:'The uncut shank spans the complete plank and frame stack.'},
      {key:'spread',label:'Spread per prong',min:1,max:3,step:.5,unit:' mm',affects:'all',note:'Widens the inside point; warns if its span no longer exceeds the bore.'},
      {key:'clr',label:'Clearance per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Radial bore gap and normal gap at the tapered wedge faces.'},
      {key:'open',label:'Pull fastening inward',min:0,max:35,step:1,unit:' mm',affects:'all',note:'View only: trenail +z, wedge +z faster; expanded point stays clear of the frame.'}
    ],derive,pieces,readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Trenail / bore Ø',P.d+' / '+(2*D.bore).toFixed(2)+' mm'],
      ['Prong wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Frame bore ligament',D.edge.toFixed(2)+' mm',D.edge<2?'warn':'ok'],
      ['Expanded span minus bore',D.lock.toFixed(2)+' mm',D.lock<=0?'warn':'ok'],['Plank bearing area',D.bearing.toFixed(0)+' mm²'],
      ['Assembles along','trenail +z, wedge −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'plank',dims:'flush exterior fastening',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'frame',dims:'through-bore',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'trenail',dims:'round shank; split and spread point',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'fox wedge',dims:'fits the point kerf',qty:1,status:'design',tok:'--p6'}],
    view:{center:[0,0,15],span:90,theta:-.8,phi:.9},elevation,elevationBox:'-40 -46 80 60'
  });
})();
