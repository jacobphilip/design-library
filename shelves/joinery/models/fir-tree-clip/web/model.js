// M27 — Fir-tree panel clip; INDEX A5-24; no seed. mm, 2026-09-17.
// Choice: 19.05 mm ply stand-in; all three relaxed ribs lie below the exit face.
// Full frusta taper from Ø6 roots to Ø10 shoulders; flex is explained, not animated.
// Defaults: Ø6 stem / Ø6.40 bore; 0.20 radial, head and first-shoulder gaps.
// Panel edge wall 16.80; rib root height 2.50, tapering to a flexible rim.
// Rib overhang beyond bore 1.80; withdrawing through the panel requires flex.
(function () {
  const A=Atlas;
  const P={width:40,panel_t:19.05,stem_d:6,rib_d:10,rib_h:2.5,rib_pitch:4,ribs:3,
    head_r:8,head_h:3,tip_h:3,tip_r:1,clr:0.20,open:0};
  function derive(P) {
    const stem=P.stem_d/2, rib=P.rib_d/2, bore=stem+P.clr, headZ=P.panel_t+P.clr;
    const rootZ=-P.clr-P.rib_h-(P.ribs-1)*P.rib_pitch, tipZ=rootZ-P.tip_h;
    const wall=P.width/2-bore, catchDepth=rib-bore;
    const flex=Array.from({length:P.ribs},(_,i)=>-P.clr-i*P.rib_pitch+P.open)
      .some(z=>z>0 && z-P.rib_h<P.panel_t);
    return {stem,rib,bore,headZ,rootZ,tipZ,wall,catchDepth,flex,
      good:wall>=2 && catchDepth>0 && P.rib_h>=2 && P.rib_pitch>=P.rib_h && P.head_r>rib,
      bearing:Math.PI*(rib*rib-bore*bore)};
  }
  function pieces(P,D) {
    const h=P.width/2, panel=A.poly([[-h,-h],[h,-h],[h,h],[-h,h]]);
    panel.holes.push(A.circ(D.bore));
    const clip=[A.cyl(D.stem,D.stem,D.headZ-D.rootZ,0,0,D.rootZ),
      A.cyl(P.tip_r,D.stem,P.tip_h,0,0,D.tipZ),A.cyl(P.head_r,P.head_r,P.head_h,0,0,D.headZ)];
    for(let i=0;i<P.ribs;i++)clip.push(A.cyl(D.stem,D.rib,P.rib_h,0,0,-P.clr-i*P.rib_pitch-P.rib_h));
    return [
      {part:1,tag:'relaxed fir-tree clip',geos:clip,at:[0,0,P.open],jump:true,explode:[0,0,D.headZ-D.tipZ+P.panel_t]},
      {part:2,tag:'ply panel stand-in',geos:[A.extrude(panel,P.panel_t)],at:[0,0,0],explode:[0,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],top=D.headZ+P.head_h+P.open,bottom=Math.min(0,D.tipZ+P.open);
    svg.setAttribute('viewBox',`${-P.width/2-5} ${-top-7} ${P.width+10} ${top-bottom+20}`);
    const poly=(pts,tok)=>bits.push(`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,z,w,h,tok)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],tok);
    rect(-P.width/2,0,D.wall,P.panel_t,'--p4');rect(D.bore,0,D.wall,P.panel_t,'--p4');
    rect(-D.stem,D.rootZ+P.open,2*D.stem,D.headZ-D.rootZ,'--p3');
    poly([[-P.tip_r,D.tipZ+P.open],[P.tip_r,D.tipZ+P.open],[D.stem,D.rootZ+P.open],[-D.stem,D.rootZ+P.open]],'--p3');
    for(let i=0;i<P.ribs;i++) {
      const z=-P.clr-i*P.rib_pitch+P.open;
      poly([[-D.stem,z-P.rib_h],[D.stem,z-P.rib_h],[D.rib,z],[-D.rib,z]],'--p3');
    }
    rect(-P.head_r,D.headZ+P.open,2*P.head_r,P.head_h,'--p3');
    bits.push(`<text x="${-P.width/2}" y="${-bottom+8}" font-size="2" fill="var(--ink)">XZ · relaxed ribs · ${D.flex?'FLEX REQUIRED AT BORE':'shoulders below panel'}</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For a push-in panel fixing.</b> Sloping ribs bend as the clip enters a hole and their shoulders resist pulling back out. The stem locates sideways; the head stops push-through. This is a light panel fixing, not a structural bolt or a measured pull-out rating.',
    '<b>Assembly.</b> Push the pointed end along −z from above the panel until the head seats. The ribs pass through the hole by flexing and relax below its lower face. Explode and Open withdraw along +z; the ribs stay relaxed on screen, so intermediate overlap means flex is required, not a rigid sliding fit.',
    '<b>Grip.</b> The uppermost shoulder sits one clearance below the panel, with the head one clearance above it. The lower ribs repeat the lead-in shape. Pulling back can damage rims or the hole; do not expect a printed clip to survive repeated removal.',
    '<b>PETG and pine.</b> Print the clip head-face down; each cone then narrows as it rises and avoids a supported rib underside. Print the panel flat. Watch layer separation at rib roots and a brittle stem; a printed panel is only a stand-in for plywood. Drill actual plywood with backing and deburr the hole without rounding away its retaining edge.',
    '<b>Colour.</b> Clip is Overture red PETG (<code>--p3</code>), panel Overture white (<code>--p4</code>). Contrasting parts make the flexible shoulders and the panel exit face easy to follow.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> The clip and panel use separate colours so the flexible shoulders remain distinct from the edge they catch.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'Fir-tree panel clip',eyebrow:'projects / shop / joinery-catalogue / fir-tree-clip',
    blurb:'A red Christmas-tree clip through a white ¾-inch panel. Three complete tapered ribs sit relaxed below the exit face.',
    meta:[['Index','A5-24'],['Panel','19.05 mm nominal ply stand-in'],['State','design · relaxed ribs']],how,
    public:{title:'Fir-tree panel clip',eyebrow:'Moraine Works / joinery / fir-tree clip',
      blurb:'A pointed clip pushes through a panel. Its tapered ribs flex on the way in, then open beneath the panel to resist being pulled back out.',
      meta:[['Joint','Push-in panel fixing'],['Panel','¾-inch stand-in'],['Motion','Flex explained, not animated']],how:howPub},
    params:P,
    controls:[
      {key:'panel_t',label:'Panel thickness',min:12,max:24,step:0.05,unit:' mm',affects:'all',note:'Stem grip length follows the panel, keeping the first rib below its exit face.'},
      {key:'stem_d',label:'Stem diameter',min:5,max:8,step:0.5,unit:' mm',affects:'all',note:'Panel hole follows by twice clearance; larger stems reduce the shoulder catch.'},
      {key:'rib_d',label:'Rib outside diameter',min:7,max:13,step:0.5,unit:' mm',affects:'all',note:'Relaxed shoulder diameter; must exceed the bore to retain the panel.'},
      {key:'rib_h',label:'Rib height',min:2,max:3.5,step:0.5,unit:' mm',affects:'all',note:'Axial taper length; taller ribs give a shallower insertion ramp.'},
      {key:'ribs',label:'Rib count',min:2,max:5,step:1,unit:'',affects:'all',note:'Adds complete ribs below the first shoulder; grip length stays matched to the panel.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Stem radial gap and head/first-shoulder end gaps; ribs deliberately overhang the bore.'},
      {key:'open',label:'Withdraw — view only',min:0,max:65,step:1,unit:' mm',affects:'all',note:'Moves the relaxed clip along +z; crossing the hole requires real rib flex.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Stem fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Stem / bore Ø',P.stem_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Shoulder catch per side',D.catchDepth.toFixed(2)+' mm',D.catchDepth>0?'ok':'warn'],
      ['Remaining panel wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],
      ['Rib root height',P.rib_h.toFixed(2)+' mm',P.rib_h>=2?'ok':'warn'],
      ['First shoulder bearing envelope',D.bearing.toFixed(1)+' mm²'],
      ['Relaxed ribs at bore',D.flex?'flex required during travel':'clear of panel',D.flex?'warn':'ok'],
      ['Assembles along','−z with rib flex; no rigid passage',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'clip',dims:'head, stem and complete tapered ribs',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'panel',dims:'nominal ¾-inch ply stand-in, through-hole',qty:1,status:'design',tok:'--p4'}
    ],
    view:(P,D)=>({center:[0,0,(D.headZ+D.tipZ)/2],span:Math.max(P.width,D.headZ-D.tipZ+P.head_h)*1.6,theta:-0.9,phi:1.05}),
    elevation,elevationBox:'-25 -30 50 55'
  });
})();
