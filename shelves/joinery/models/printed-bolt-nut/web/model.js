// M40 — Printed bolt and nut; INDEX A5-16; no seed. mm, 2026-09-17.
// Axial load ±z bears on opposed thread flanks; hex flats transmit tightening torque.
// Required full-ring sawtooth is a thread SECTION analogue, not a working helix.
// Choice: 12 mm major Ø, 2 mm pitch, 1 mm radial depth; four engaged pitches.
// Defaults: radial clearance .20, flank-normal gap .141, nut wall ≥2.80.
// Open advances by whole pitches; Explode indicates the real screw's axial travel.
// Rings cannot physically unscrew: intermediate axial phases can clash and warn.
(function () {
  const A=Atlas;
  const P={major:12,pitch:2,depth:1,turns:16,engaged:4,start:4,head_r:10,head_t:4,
    nut_flat:18,sleeve:7,clr:0.20,open:0};
  function derive(P) {
    const crest=P.major/2,root=crest-P.depth,len=P.turns*P.pitch,nutZ=P.start*P.pitch,nutH=P.engaged*P.pitch;
    const outer=P.nut_flat/Math.sqrt(3),join=Math.max(P.sleeve,crest+P.clr+P.depth/2);
    const wall=P.nut_flat/2-crest-P.clr,normal=P.clr/Math.sqrt(1+(2*P.depth/P.pitch)**2);
    const phase=((P.open%P.pitch)+P.pitch)%P.pitch,offset=Math.min(phase,P.pitch-phase)*2*P.depth/P.pitch;
    const clash=nutZ+P.open<len && offset>P.clr;
    return {crest,root,len,nutZ,nutH,outer,join,wall,normal,clash,good:wall>=2 && root>=2 && !clash};
  }
  function teeth(P,D,z,count,extra=0) {
    const pts=[[D.root+extra,z]];
    for(let i=0;i<count;i++)pts.push([D.crest+extra,z+(i+0.5)*P.pitch],[D.root+extra,z+(i+1)*P.pitch]);return pts;
  }
  const hex=r=>Array.from({length:6},(_,i)=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)]);
  function pieces(P,D) {
    const bolt=[[0,0],...teeth(P,D,0,P.turns),[0,D.len],[0,0]];
    const inner=teeth(P,D,D.nutZ,P.engaged,P.clr),nut=[...inner,[D.join,D.nutZ+D.nutH],[D.join,D.nutZ],inner[0]];
    const shell=A.poly(hex(D.outer));shell.holes.push(A.circ(D.join));
    return [
      {part:1,tag:'coarse bolt ring-profile analogue',geos:[A.lathe(bolt,48),A.extrude(A.poly(hex(P.head_r)),P.head_t,-P.head_t)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'matching internally profiled nut',geos:[A.lathe(nut,48),A.extrude(shell,D.nutH,D.nutZ)],at:[0,0,P.open],jump:true,explode:[0,0,D.len]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,tok)=>b.push(`<polygon points="${pts.map(([r,z])=>`${r},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const top=Math.max(D.len,D.nutZ+D.nutH+P.open),width=Math.max(P.head_r,D.outer);
    svg.setAttribute('viewBox',`${-width-8} ${-top-10} ${2*width+35} ${top+P.head_t+25}`);
    const profile=teeth(P,D,0,P.turns);poly([...profile,...profile.slice().reverse().map(([r,z])=>[-r,z])],'--p3');
    poly([[-P.head_r,-P.head_t],[P.head_r,-P.head_t],[P.head_r,0],[-P.head_r,0]],'--p3');
    const inside=teeth(P,D,D.nutZ+P.open,P.engaged,P.clr);
    for(const sign of [-1,1])poly([...inside,[D.outer,D.nutZ+D.nutH+P.open],[D.outer,D.nutZ+P.open]].map(([r,z])=>[sign*r,z]),'--p4');
    b.push(`<path d="M0,${-D.len+3}v-10 m-2,3 l2,-3 l2,3 M0,${P.head_t-1}v9 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push(`<text x="${width+3}" y="${-D.nutZ-D.nutH/2-P.open}" font-size="2.5" fill="var(--ink)">±z load</text>`);
    b.push(`<text x="${-width-5}" y="${P.head_t+12}" font-size="2.4" fill="var(--ink)">AXIAL SECTION · full rings, no helical lead</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>For a removable clamp.</b> A coarse printed thread transfers axial force through its flanks; the head and nut spread that force into the clamped pieces. The narrow bolt root and layer adhesion limit tension. This M12×2-sized study is not a rated or standards-matched fastener.',
    '<b>Read the rings as a section.</b> The required stacked sawtooth rings show major diameter, root diameter, pitch and the matching female flanks. They have no helical lead, so these exact display shapes cannot screw together. A printable version needs a continuous helix and lead-in.',
    '<b>Assembly direction.</b> A real nut rotates while travelling along z. Open uses whole-pitch axial stations; Explode shows axial separation only. Intermediate positions of these full-ring display surfaces can intersect, because no rotation can advance a closed ring through another ring. The phase readout flags that limitation.',
    '<b>Print and fit.</b> Print a real helical bolt head-down and the nut on a broad end face, then remove elephant foot from the first turn. Upright bolt layers are vulnerable in tension; PETG threads also creep under a sustained clamp load. Use broad washers against pine and avoid crushing its fibres.',
    '<b>Colour.</b> Bolt is Overture red PETG (<code>--p3</code>) and nut white (<code>--p4</code>). Contrasting colours make the separate male and female flanks visible in the section.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> Bolt and nut use contrasting colours so the mating thread flanks remain distinct in the section.':h);
  Atlas.run({
    title:'Printed bolt and nut',eyebrow:'projects / shop / joinery-catalogue / printed-bolt-nut',
    blurb:'An M12×2-sized coarse thread shown as full sawtooth rings, with a genuinely open matching nut profile.',
    meta:[['Index','A5-16'],['Geometry','Full-ring section analogue · no helical lead'],['State','design']],how,
    public:{title:'Printed bolt and nut',eyebrow:'Moraine Works / joinery / printed bolt and nut',
      blurb:'Matching thread flanks transfer axial load between a bolt and nut. This full-ring model exposes the fit; a working screw also needs a helical lead.',
      meta:[['Size','12 mm major diameter · 2 mm pitch analogue'],['Model','Ring profile, not a printable screw']],how:howPub},
    params:P,controls:[
      {key:'major',label:'Major diameter',min:10,max:14,step:0.5,unit:' mm',affects:'all',note:'Outside bolt crest diameter; the female thread follows with radial clearance.'},
      {key:'pitch',label:'Thread pitch',min:1.5,max:3,step:0.5,unit:' mm',affects:'all',note:'Spacing of the sawtooth rings; length and engagement follow the pitch count.'},
      {key:'depth',label:'Radial thread depth',min:0.6,max:1.4,step:0.1,unit:' mm',affects:'all',note:'Difference between crest and root radii; deeper flanks reduce the bolt core.'},
      {key:'nut_flat',label:'Nut across flats',min:16,max:22,step:1,unit:' mm',affects:'all',note:'Hex outside size; a wall below 2 mm warns.'},
      {key:'clr',label:'Radial clearance',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Female radius minus male radius at each axial station; flank-normal gap is smaller.'},
      {key:'open',label:'Nut axial station — view only',min:0,max:48,step:2,unit:' mm',affects:'all',note:'Default-pitch stations; these rings cannot physically unscrew. Off-phase overlap warns.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Radial fit per face',P.clr.toFixed(2)+' mm','ok'],['Flank-normal clearance',D.normal.toFixed(3)+' mm'],
      ['Root / major Ø',(2*D.root).toFixed(2)+' / '+P.major.toFixed(2)+' mm'],['Minimum nut wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],
      ['Engagement',P.engaged+' pitches · '+D.nutH.toFixed(1)+' mm'],['Axial display phase',D.clash?'ring interference — requires a helix':'matching phase or separated',D.clash?'warn':'ok'],
      ['Assembles along','real thread: rotation + z; ring model: section only',D.good?'ok':'warn']],
    parts:[{n:1,name:'bolt',dims:'hex head and full sawtooth rings',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'nut',dims:'hex shell and matching internal rings',qty:1,status:'design',tok:'--p4'}],
    view:(P,D)=>({center:[0,0,D.len/2],span:D.len+3*P.head_r,theta:-0.7,phi:1.05}),elevation,elevationBox:'-18 -46 55 65'
  });
})();
