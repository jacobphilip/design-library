// M23 — French cleat; INDEX A5-21 / A1-20; no seed. mm, 2026-09-17.
// Wall x=0; +x into room, y along wall, z up. Rail sharp edge is front-top.
// Matching cleat has its sharp edge at back-bottom; screw hardware omitted.
// Wall is context; panel and bottom spacer are two pieces of part 3.
// Coupon d=12; shop rail is ¾" ply. Cleat height fixed at 24, panel thickness 6.
// Defaults: rise 12; rail back / cleat front 12; normal gap .20; bearing 16.97.
// zc0=42.28284: vertical gap .28284 gives .20 normal to the 45° face.
// Open and Explode each lift 6 maximum: together they keep the spacer below rail.
(function () {
  const A = Atlas;
  const P = { d:12, hr:24, hc:24, ang:45, clr:0.20, span:40, open:0,
    z0:30, wall_t:6, wall_h:90, panel_t:6, hang:20, spacer_h:8,
    lift:6, rail_explode:3 };
  function derive(P) {
    const rad = P.ang*Math.PI/180, c = Math.cos(rad);
    const rise = P.d*Math.tan(rad), railBack = P.hr-rise, cleatFront = P.hc-rise;
    // Parallel lines z=x*tan(ang)+b are clr apart when their intercepts differ by clr/c.
    const railIntercept = P.z0+P.hr-rise, zc0 = railIntercept+P.clr/c;
    const top = zc0+P.hc, bottom = P.z0-P.hang, spacerThickness = P.d;
    return { rise, railBack, cleatFront, zc0, top, bottom, spacerThickness,
      normalGap:(zc0-railIntercept)*c, bearing:P.d/c,
      plumb:spacerThickness === P.d, good:railBack >= 3 && cleatFront >= 3 };
  }
  const railProfile = (P,D) => [[0,P.z0],[P.d,P.z0],[P.d,P.z0+P.hr],[0,P.z0+D.railBack]];
  const cleatProfile = (P,D) => [[0,D.zc0],[P.d,D.zc0+D.rise],[P.d,D.top],[0,D.top]];
  const xz = (pts,P) => A.extrude(A.poly(pts),P.span,0).rotateX(Math.PI/2).translate(0,P.span/2,0);
  function pieces(P,D) {
    // Explode is the real motion: lift a little to clear the bevel, then pull AWAY from the wall.
    // Mostly +x so the bottom spacer (which shares the rail's x-range) never passes through the
    // rail on the way out: it needs dx ≥ 3·dz here (spacer top is 4 mm under the rail). Session, 2026-09-17.
    const at = [0,0,P.open], explode = [[0,0,8],[40,0,0]];
    return [
      { part:1, tag:'wall rail', geos:D.railBack > 0 ? [xz(railProfile(P,D),P)] : [],
        at:[0,0,0], stage:0, explode:[0,0,0] },   // the rail is screwed to the wall: it does not move (R1 — moving it first slid it into the seated cleat)
      { part:2, tag:'hanging cleat', geos:D.cleatFront > 0 ? [xz(cleatProfile(P,D),P)] : [], at, stage:0, explode },
      { part:3, tag:'hung panel', geos:[A.cube(P.panel_t,P.span,D.top-D.bottom,P.d,-P.span/2,D.bottom)], at, stage:0, explode },
      { part:3, tag:'bottom spacer', geos:[A.cube(D.spacerThickness,P.span,P.spacer_h,0,-P.span/2,D.bottom)], at, stage:0, explode }
    ];
  }
  function context(P,D) {
    return [{ geo:A.cube(P.wall_t,P.span,P.wall_h,-P.wall_t,-P.span/2,0), mat:'context', tok:'--ctx', opacity:0.25 }];
  }
  function elevation(svg,P,D) {
    const bits = [], top = Math.max(P.wall_h,D.top+P.open), right = P.d+P.panel_t;
    svg.setAttribute('viewBox',`${-P.wall_t-5} ${-top-9} ${right+P.wall_t+65} ${top+22}`);
    const poly = (pts,tok,lift=0) => bits.push(`<polygon points="${pts.map(([x,z]) => `${x},${-z-lift}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    const rect = (x,z,w,h,tok,lift=0) => poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],tok,lift);
    const label = (x,z,s) => bits.push(`<text x="${x}" y="${-z}" font-size="2.8" font-family="var(--f-mono)" fill="var(--ink)">${s}</text>`);
    rect(-P.wall_t,0,P.wall_t,P.wall_h,'--ctx');
    if (D.railBack > 0) poly(railProfile(P,D),'--p3');
    if (D.cleatFront > 0) poly(cleatProfile(P,D),'--p4',P.open);
    rect(P.d,D.bottom,P.panel_t,D.top-D.bottom,'--p5',P.open);
    rect(0,D.bottom,D.spacerThickness,P.spacer_h,'--p5',P.open);
    label(-P.wall_t,top+4,'XZ SECTION · wall at x=0');
    label(1,P.wall_h-5,'wall');
    const leader = (x,z,s) => {
      bits.push(`<path d="M${x},${-z}H${right+7}" fill="none" stroke="var(--muted)" stroke-width=".2"/>`);
      label(right+8,z-1,s);
    };
    leader(P.d/2,P.z0+D.railBack/2,'wall rail');
    leader(P.d/2,D.top-3+P.open,'hanging cleat');
    leader(right,D.bottom+P.spacer_h+4+P.open,'hung panel');
    leader(P.d/2,D.bottom+P.spacer_h/2+P.open,'spacer');
    const ax = right+40, az = D.top+P.open;
    bits.push(`<path d="M${ax},${-az}v18 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    label(ax-5,az+3,'gravity');
    label(-P.wall_t,-6,`${P.ang}° · normal gap ${D.normalGap.toFixed(2)} mm · plumb ${D.plumb ? 'ok' : 'no'}`);
    svg.innerHTML = bits.join('');
  }
  const how = [
    '<b>One rail, many holders.</b> A French cleat is a wall hanging system where every hung thing shares one rail. The hanging load seats the bevel and pulls the holder into the wall. It takes downward load; it has no lock against uplift.',
    '<b>The bevel direction is the joint.</b> The rail’s sharp edge is at its front top, away from the wall; the hanging cleat’s sharp edge is at its back bottom. Get that backwards and the load slides off. Screw the panel to the cleat’s front face, then lower the assembly along −z. The normal clearance is a fit allowance; gravity closes it in use.',
    '<b>Cutting the rail.</b> In plywood, rip a board at 45° and both matching strips come out of one cut. The shop rail is ¾&quot; ply; this coupon uses 12 mm thickness. Keep enough material below the rail bevel and above the cleat bevel for the attachments.',
    '<b>Printing the cleat.</b> The printed cleat is for small holders. A 45° face prints clean lying on its back, with the wall face on the bed. Watch elephant foot at the sharp edge and layer adhesion near the screws. Print the rail stand-in on its wall face, the panel on its broad face, and the spacer on its wall face.',
    '<b>Keep it plumb.</b> A bottom spacer as thick as the rail keeps the panel parallel to the wall. Panel and spacer share one part colour and move with the cleat. Open and Explode show a short upward lift; pull the holder away before lifting farther so the spacer clears the rail. The rail shifts slightly toward the wall in Explode to reveal the bevel.',
    '<b>Colour.</b> Wall rail <code>--p3</code> → Overture red PETG as the wood stand-in; hanging cleat <code>--p4</code> → Overture white PETG; panel and spacer <code>--p5</code> → Overture green PETG. The shared third colour identifies the hung object. The wall is context, not a printed part.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>')
    ? '<b>Read the parts.</b> The wall rail stays fixed. The hanging cleat attaches to the panel; its matching bottom spacer keeps the panel plumb. Panel and spacer share a colour because they belong to the same hung object. The wall provides context.'
    : h.startsWith('<b>Cutting the rail.</b>')
      ? '<b>Cutting the pair.</b> Rip a plywood board at 45° and the two matching strips come from one cut. One becomes the wall rail and the other the hanging cleat. This model replaces the hanging strip with a printed cleat for a small holder.' : h);
  Atlas.run({
    title:'French cleat', eyebrow:'projects / shop / joinery-catalogue / french-cleat',
    blurb:'A wooden wall rail, its matching printed cleat, and a hung panel with a bottom spacer. The rail’s bevel rises toward the room: gravity seats the hung assembly against the wall.',
    meta:[['Index','A5-21 / A1-20'],['Coupon','12 mm thick · 24 mm rail and cleat · 40 mm span'],
      ['Fit','0.20 mm normal to the 45° bevel'],['State','design · display geometry']], how,
    public:{ title:'French cleat', eyebrow:'Moraine Works / joinery / french cleat',
      blurb:'One rail can carry a whole family of wall holders. A matching bevel on each holder drops onto the rail, drawing it toward the wall under its own weight. A spacer at the bottom keeps the panel upright.',
      meta:[['Joint','Wall rail and mating hanging cleat'],['Hung object','Panel with bottom spacer'],
        ['Release','Lift, then pull away'],['Model','45° bevel · 0.20 mm normal clearance']], how:howPub },
    params:P,
    controls:[
      { key:'d', label:'Rail / cleat thickness', min:8, max:20, step:0.5, unit:' mm', affects:'all', note:'Both strips and the bottom spacer share this thickness.' },
      { key:'hr', label:'Rail height', min:16, max:40, step:1, unit:' mm', affects:'all', note:'Full height at the front; the back is shorter by the bevel rise.' },
      { key:'ang', label:'Bevel angle', min:30, max:60, step:1, unit:'°', affects:'all', note:'Rise = thickness × tan(angle). Thin rail backs and cleat fronts warn below 3 mm.' },
      { key:'clr', label:'Normal clearance', min:0, max:0.6, step:0.05, unit:' mm', affects:'all', note:'Gap measured perpendicular to the mating faces; zero puts them in contact.' },
      { key:'span', label:'Span along wall', min:30, max:60, step:1, unit:' mm', affects:'all', note:'Width of the rail, cleat, panel, spacer and wall context.' },
      { key:'open', label:'Lift assembly — view only', min:0, max:P.lift, step:0.5, unit:' mm', affects:'all', note:'Lifts cleat, panel and spacer together. Limited travel keeps the spacer below the rail, including Explode.' }
    ],
    derive, pieces, context, contextLabel:'Wall',
    readouts:(P,D) => [
      ['Normal gap',D.normalGap.toFixed(2)+' mm','ok'],
      ['Bevel rise',D.rise.toFixed(2)+' mm'],
      ['Bearing length',D.bearing.toFixed(2)+' mm'],
      ['Rail back height',(D.railBack).toFixed(2)+' mm',D.railBack < 3 ? 'warn' : 'ok'],
      ['Cleat front height',D.cleatFront.toFixed(2)+' mm',D.cleatFront < 3 ? 'warn' : 'ok'],
      ['Hung assembly plumb',D.plumb ? 'ok — spacer = rail = '+P.d.toFixed(1)+' mm' : 'spacer differs from rail',D.plumb ? 'ok' : 'warn'],
      ['Assembles along','−z, hung piece drops onto the rail; gravity pulls it into the wall',D.good ? 'ok' : 'warn']
    ],
    parts:[
      { n:1, name:'wall rail', dims:'wood · bevel at front top', qty:1, status:'design', tok:'--p3' },
      { n:2, name:'hanging cleat', dims:'printed · matching bottom bevel', qty:1, status:'design', tok:'--p4' },
      { n:3, name:'hung panel + spacer', dims:'6 mm panel · spacer matches rail thickness', qty:2, status:'design', tok:'--p5' }
    ],
    view:(P,D) => ({ center:[P.d/2,0,P.wall_h/2], span:Math.max(P.wall_h,D.top+P.open)*1.25, theta:-0.8, phi:1.15 }),
    elevation, elevationBox:'-11 -99 89 112'
  });
})();
