// M75 — Riveted plank scarf (lask); INDEX A4-19; no seed; mm.
// Batch 7 selects the plank scarf, not A4-19's tension-taking hooked keel scarf.
// Exterior +z; water runs +x AFT over A's feather onto B; heads stop lap opening ±z.
// Defaults: overall 80 × 20 × 4; feather length 30; normal scarf gap .20.
// Square rivets 3 / holes 3.40; vertical gap .20177. True feathers reach zero thickness:
// intentional exception to 2 mm walls, with a thin-feather warning; no invented nib.
// Clenched tips are removable stand-ins; native name lask remains unverified.
(function () {
  const A=Atlas,P={len:80,w:20,t:4,lap:30,pin:3,head:7,cap:2,clr:.20,open:0};
  function derive(P) {
    const s=P.lap/2,m=P.t/P.lap,gap=P.clr*Math.hypot(1,m),hole=P.pin+2*P.clr;
    const xs=[-P.lap/4,P.lap/4],low=-P.clr-P.cap,top=P.t+gap+P.clr;
    return {s,m,gap,hole,xs,low,top,wall:(P.w-hole)/2,thin:P.t/4-m*hole/2,
      area:P.w*Math.hypot(P.lap,P.t)-2*hole*hole,good:P.lap<P.len&&P.lap/4>hole/2};
  }
  const xz=(pts,y,w)=>A.extrude(A.poly(pts),w).rotateX(Math.PI/2).translate(0,y+w,0);
  function profile(P,D,part) {
    return part===1?[[-P.len/2,D.gap],[-D.s,D.gap],[D.s,P.t+D.gap],[-P.len/2,P.t+D.gap]]:
      [[-D.s,0],[P.len/2,0],[P.len/2,P.t],[D.s,P.t]];
  }
  function plank(P,D,part) {
    const h=D.hole/2,geos=[xz(profile(P,D,part),-P.w/2,P.w/2-h),xz(profile(P,D,part),h,P.w/2-h)];
    const spans=part===1?[[-P.len/2,-D.s],[-D.s,D.xs[0]-h],[D.xs[0]+h,D.xs[1]-h],[D.xs[1]+h,D.s]]:
      [[-D.s,D.xs[0]-h],[D.xs[0]+h,D.xs[1]-h],[D.xs[1]+h,D.s],[D.s,P.len/2]];
    for(const [a,b] of spans) {
      const lo=x=>part===1?D.gap+Math.max(0,D.m*(x+D.s)):0;
      const hi=x=>part===1?P.t+D.gap:Math.min(P.t,D.m*(x+D.s));
      geos.push(xz([[a,lo(a)],[b,lo(b)],[b,hi(b)],[a,hi(a)]],-h,D.hole));
    }
    return geos;
  }
  function pieces(P,D) {
    const out=[{part:1,tag:'forward plank feather',geos:plank(P,D,1),at:[0,0,0],explode:[0,0,P.w]},
      {part:2,tag:'aft plank feather',geos:plank(P,D,2),at:[0,0,0],explode:[0,0,-P.w]}];
    for(const x of D.xs) {
      out.push({part:3,tag:'rivet '+x,geos:[A.cube(P.pin,P.pin,D.top-D.low,x-P.pin/2,-P.pin/2,D.low),
        A.cube(P.head,P.head,P.cap,x-P.head/2,-P.head/2,D.top)],at:[0,0,P.open],explode:[0,0,2*P.w]});
      out.push({part:3,tag:'clenched tip '+x,geos:[A.cube(P.head,P.head,P.cap,x-P.head/2,-P.head/2,D.low-P.cap)],
        at:[0,0,-P.open],explode:[0,0,-2*P.w]});
    }
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,t)=>b.push(`<polygon points="${pts.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".18"/>`);
    const r=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    svg.setAttribute('viewBox',`${-P.len/2-5} ${-D.top-P.open-17} ${P.len+10} ${D.top+2*P.open+39}`);
    // Section at the rivet row: the same intervals as the actual through-holes.
    for(const part of [1,2]) {
      const h=D.hole/2,ends=part===1?[-P.len/2,-D.s]:[-D.s],tail=part===1?[D.s]:[D.s,P.len/2];
      const ranges=[...ends,D.xs[0]-h,D.xs[0]+h,D.xs[1]-h,D.xs[1]+h,...tail];
      for(let i=0;i<ranges.length-1;i++) {
        const a=ranges[i],c=ranges[i+1];if(D.xs.some(x=>a===x-h&&c===x+h))continue;
        const lo=x=>part===1?D.gap+Math.max(0,D.m*(x+D.s)):0,hi=x=>part===1?P.t+D.gap:Math.min(P.t,D.m*(x+D.s));
        poly([[a,lo(a)],[c,lo(c)],[c,hi(c)],[a,hi(a)]],part===1?'--p3':'--p4');
      }
    }
    for(const x of D.xs){r(x-P.pin/2,D.low+P.open,P.pin,D.top-D.low,'--p5');r(x-P.head/2,D.top+P.open,P.head,P.cap,'--p5');r(x-P.head/2,D.low-P.cap-P.open,P.head,P.cap,'--p5');}
    b.push(`<path d="M${-P.len/2+5},${-D.top-8}h${P.len-10}m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.len/2+5}" y="${-D.top-11}" font-size="2.8" fill="var(--ink)">WATER +x AFT → · XZ SECTION · exterior above</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Lengthen a strake.</b> Lask is the traditional name used here for a plank scarf; the native naming has not yet been checked against a trade glossary. Two thin planks feather together over a long overlap. This is not the hooked keel scarf: rivet bearing and clamping keep this lap together; the feathers alone do not lock tension.',
    '<b>Face the seam aft.</b> Exterior is +z, bow is −x and stern is +x. The forward plank thins toward its aft edge over the aft plank. Water moving aft runs over that edge, not into an upstream-facing lip. Two rivets resist the force opening the scarf.',
    '<b>Assembly.</b> Bring the feathers together along z, drill both layers and insert the two nails from the outside. Clench the tips inside. Remove those tips first to withdraw the shanks; Explode shows these removal axes. Open withdraws hardware only. Real clenches must be cut away; the printed caps are removable stand-ins.',
    '<b>Pine and PETG.</b> Grain follows x. Knife-edge feathers are intentional and fragile: print each plank on its uncut broad face and trim elephant foot at the feather. Print nail heads and clench caps flat. Thin tips and shanks across layers can break; a printed lap is not a watertight hull test.',
    '<b>Colour.</b> Forward plank A is Overture red PETG (--p3), aft plank B white (--p4), and both rivets with their removable tips green (--p5). The two wood colours expose the full scarf slope.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Plank scarf / lask',eyebrow:'projects / shop / joinery-catalogue / plank-scarf-lask',
    blurb:'Two 4 mm strakes share a 30 mm feathered scarf with two rivets and an aft-facing outer seam.',
    meta:[['Index','A4-19 · M75'],['Naming','lask · traditional, unverified'],['State','design · true feather edges']],how,
    public:{title:'Plank scarf / lask',eyebrow:'Moraine Works / joinery / plank scarf',
      blurb:'A long tapered overlap joins two boat planks. Its exposed edge faces aft so water runs over the seam.',
      meta:[['Form','Riveted feather scarf'],['Name','lask · traditional, unverified']],how: howPub},
    params:P,controls:[
      {key:'t',label:'Plank thickness',min:3,max:6,step:.5,unit:' mm',affects:'all',note:'Changes scarf slope while both exterior faces remain parallel.'},
      {key:'lap',label:'Feather length',min:24,max:40,step:1,unit:' mm',affects:'all',note:'Longer feathers increase mating area; rivets stay at quarter points.'},
      {key:'pin',label:'Square rivet shank',min:2,max:4,step:.5,unit:' mm',affects:'all',note:'Both planks have matching open holes around each shank.'},
      {key:'clr',label:'Normal clearance',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Perpendicular scarf gap; also each square bore face gap.'},
      {key:'open',label:'Withdraw rivets',min:0,max:22,step:1,unit:' mm',affects:'all',note:'View only: shanks out +z and removable clenches −z.'}
    ],derive,pieces,readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Vertical scarf gap',D.gap.toFixed(3)+' mm'],
      ['Side ligament',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Thinnest wood beside a rivet',D.thin.toFixed(2)+' mm',D.thin<2?'warn':'ok'],
      ['Feather tip','0 mm · intentional; fragile','warn'],['Scarf area',D.area.toFixed(0)+' mm²'],['Assembles along','planks ±z; rivets −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'plank A',dims:'forward; aft-facing feather',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'plank B',dims:'aft; receiving feather',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'rivets',dims:'square shanks and removable clench tips',qty:2,status:'design',tok:'--p5'}],
    view:{center:[0,0,2],span:100,theta:-.9,phi:.9},elevation,elevationBox:'-45 -26 90 49'
  });
})();
