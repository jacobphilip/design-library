// L1-23 — guarded two-stage release; child-resistant buckle, conceptual coupon.
// Choice: sliding fork blocks a direct downward button/catch, no hidden cam.
// Load +X: keeper window's -X wall bears on tooth's -X face;
// carriage's +X face transfers that load into the housing guide cheek.
// Stroke 0–.4 withdraws guard +Y; .4–1 presses button and catch -Z.
// Default clr .20 mm/face; 3 mm engagement, 2 mm final vertical clearance.
// overlapAt=.76; clickAt=.40 ON RETURN, after overlap is restored.
// Click: L1-23 catch rebound against its upper stop (spring-plunger impact,
// L5-04); no separate detent or L5-14 flexure striker. No flexure approximation.
// Spring is a changing length envelope; force and exemplar dimensions unknown.
// L7-02/03: guard/window are straight-draw; one-piece housing stop ledges need
// a +Y side core. Housing PL at floor top, off load lands. Draft omitted.
// Only this file may change: the requested review is embedded below, not a second file.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: .20, L: 50, yMin: -10, yMax: 32, floor: 2, wall: 2.6,
    cx: 24, shoeL: 8, shoeY: -4, shoeEnd: 11, shoeZ: 8, shoeT: 2,
    toothL: 4, toothW: 6, tongueX: 8, tongueL: 42, tongueW: 10, tongueZ: 14, tongueT: 3,
    stemL: 4, stemY: 8, stemW: 3, headL: 10, headY: 6, headW: 8, headZ: 24, headT: 2,
    shell: 1, press: 5, guardL: 16, guardY: 5, guardEnd: 17, guardT: 2, guardTravel: 12,
    stopY: 6, stopEnd: 11, stopLap: .8, springR: 1.5, springSides: 16, ex: 32 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1-x0, y1-y0, z1-z0, x0, y0, z0);
  function derive(p) {
    const c = p.clr, slide = p.guardTravel * clamp(p.s/.4);
    const guardClear = p.guardY + slide >= p.headY + p.headW + c;
    const press = guardClear ? p.press * clamp((p.s-.4)/.6) : 0;
    const toothTop = p.tongueZ + p.tongueT, overlapAt = .4 + .6*p.tongueT/p.press;
    const clickAt = .4, engagement = Math.max(0, Math.min(p.tongueT, p.tongueT-press));
    return { c, slide, press, guardClear, overlapAt, clickAt, engagement,
      gap: press-p.tongueT, falseClick: clickAt >= overlapAt || p.tongueT <= 0,
      toothTop, shoeTop: p.shoeZ+p.shoeT, guardZ: p.headZ-p.guardT,
      xl: p.cx-p.shoeL/2, xr: p.cx+p.shoeL/2,
      hl: p.cx-p.headL/2, hr: p.cx+p.headL/2,
      gl: p.cx-p.guardL/2, gr: p.cx+p.guardL/2,
      wl: p.cx-p.toothL/2-c, wr: p.cx+p.toothL/2+c,
      wy: p.toothW/2+c, springLength: p.shoeZ-press-p.floor };
  }
  function housing(p,d) {
    const g = [box(0,p.L,p.yMin,p.yMax,0,p.floor)];
    // Tongue guide rails stop around the open -Y carriage assembly passage.
    for (const [a,b] of [[p.wall,d.xl-d.c],[d.xr+d.c,p.L]]) {
      g.push(box(a,b,-p.tongueW/2-d.c-p.wall,-p.tongueW/2-d.c,p.floor,d.toothTop));
      g.push(box(a,b,p.tongueW/2+d.c,p.tongueW/2+d.c+p.wall,p.floor,d.toothTop));
      g.push(box(a,b,-p.tongueW/2,p.tongueW/2,p.floor,p.tongueZ-d.c));
    }
    // Guide cheeks carry +X withdrawal load; their gap admits the catch carriage.
    g.push(box(d.xl-d.c-p.wall,d.xl-d.c,p.shoeY,p.stopY,p.floor,p.tongueZ-d.c));
    g.push(box(d.xr+d.c,d.xr+d.c+p.wall,p.shoeY,p.stopY,p.floor,p.tongueZ-d.c));
    // Outboard towers support the fork without obstructing the descending button.
    for (const [a,b] of [[d.gl,d.hl-d.c],[d.hr+d.c,d.gr]]) {
      g.push(box(a,b,p.stopY,p.yMax,p.floor,d.guardZ));
    }
    g.push(box(d.hl-d.c,d.xl+p.stopLap,p.stopY,p.stopEnd,d.shoeTop,d.shoeTop+p.wall));
    g.push(box(d.xr-p.stopLap,d.hr+d.c,p.stopY,p.stopEnd,d.shoeTop,d.shoeTop+p.wall));
    // Open guard tracks: straight pull in +Y, no captive cross-bore.
    g.push(box(d.gl-p.wall,d.gl-d.c,p.guardY,p.yMax,d.guardZ,d.guardZ+p.guardT));
    g.push(box(d.gr+d.c,d.gr+p.wall,p.guardY,p.yMax,d.guardZ,d.guardZ+p.guardT));
    return g;
  }
  function pieces(p,d) {
    const h = p.headY+p.headW, t = p.shell, stemTop = p.headZ+p.headT-t;
    const spring = A.poly(Array.from({length:p.springSides},(_,i) => {
      const a = 2*Math.PI*i/p.springSides; return [p.cx+p.springR*Math.cos(a),p.springR*Math.sin(a)];
    }));
    return [
      {part:1, tag:'housing / open guides and return stops', geos:housing(p,d), at:[0,0,0], explode:[0,0,0]},
      {part:2, tag:'button / cored cap and direct stem', geos:[
        box(d.hl,d.hr,p.headY,h,stemTop,p.headZ+p.headT),
        box(d.hl,d.hl+t,p.headY,h,p.headZ,stemTop), box(d.hr-t,d.hr,p.headY,h,p.headZ,stemTop),
        box(d.hl+t,d.hr-t,p.headY,p.headY+t,p.headZ,stemTop),
        box(d.hl+t,d.hr-t,h-t,h,p.headZ,stemTop),
        box(p.cx-p.stemL/2,p.cx+p.stemL/2,p.stemY,p.stemY+p.stemW,d.shoeTop,stemTop)
      ], at:[0,0,-d.press], explode:[0,0,p.ex], stage:1},
      {part:3, tag:'catch / carriage and upright tooth', geos:[
        box(d.xl,d.xr,p.shoeY,p.shoeEnd,p.shoeZ,d.shoeTop),
        box(p.cx-p.toothL/2,p.cx+p.toothL/2,-p.toothW/2,p.toothW/2,d.shoeTop,d.toothTop)
      ], at:[0,0,-d.press], explode:[0,-p.ex,0], stage:2},
      {part:4, tag:'keeper tongue / real through window', geos:[
        box(p.tongueX,d.wl,-p.tongueW/2,p.tongueW/2,p.tongueZ,d.toothTop),
        box(d.wr,p.tongueX+p.tongueL,-p.tongueW/2,p.tongueW/2,p.tongueZ,d.toothTop),
        box(d.wl,d.wr,-p.tongueW/2,-d.wy,p.tongueZ,d.toothTop),
        box(d.wl,d.wr,d.wy,p.tongueW/2,p.tongueZ,d.toothTop)
      ], at:[0,0,0], explode:[0,0,p.ex], stage:1},
      {part:5, tag:'compression spring / length envelope', geos:[A.extrude(spring,d.springLength,p.floor)],
        at:[0,0,0], explode:[0,0,p.ex], stage:3},
      {part:6, tag:'guard / fork physically under button rim', geos:[
        box(d.gl,p.cx-p.stemL/2-d.c,p.guardY,p.guardEnd-p.guardT,d.guardZ,p.headZ),
        box(p.cx+p.stemL/2+d.c,d.gr,p.guardY,p.guardEnd-p.guardT,d.guardZ,p.headZ),
        box(d.gl,d.gr,p.guardEnd-p.guardT,p.guardEnd,d.guardZ,p.headZ)
      ], at:[0,d.slide,0], explode:[0,p.ex,0]}
    ];
  }
  function elevation(svg,p,d) {
    const k=3, X=x=>18+k*x, Z=z=>124-k*z, Y=y=>250+k*y;
    const r=(x,y,w,h,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
    const xz=(a,b,z0,z1,t)=>r(X(a),Z(z1),k*(b-a),k*(z1-z0),t);
    const yz=(a,b,z0,z1,t)=>r(Y(a),Z(z1),k*(b-a),k*(z1-z0),t);
    svg.setAttribute('viewBox','0 0 390 182');
    svg.innerHTML = `${xz(0,p.L,0,p.floor,'--p3')}
      ${xz(d.xl-d.c-p.wall,d.xl-d.c,p.floor,p.tongueZ-d.c,'--p3')}
      ${xz(d.xr+d.c,d.xr+d.c+p.wall,p.floor,p.tongueZ-d.c,'--p3')}
      ${xz(p.tongueX,d.wl,p.tongueZ,d.toothTop,'--p6')}
      ${xz(d.wr,p.tongueX+p.tongueL,p.tongueZ,d.toothTop,'--p6')}
      ${xz(p.cx-p.springR,p.cx+p.springR,p.floor,p.shoeZ-d.press,'--p1')}
      ${xz(d.xl,d.xr,p.shoeZ-d.press,d.shoeTop-d.press,'--p5')}
      ${xz(p.cx-p.toothL/2,p.cx+p.toothL/2,d.shoeTop-d.press,d.toothTop-d.press,'--p5')}
      ${yz(p.yMin,p.yMax,0,p.floor,'--p3')}
      ${yz(p.guardY+d.slide,p.guardEnd+d.slide,d.guardZ,p.headZ,'--p7')}
      ${yz(p.headY,p.headY+p.headW,p.headZ-d.press,p.headZ+p.headT-d.press,'--p4')}
      <path d="M${X(p.L-8)},${Z(d.toothTop+3)}h24l-5,-3m5,3l-5,3" fill="none" stroke="var(--ink)"/>
      <text x="18" y="15" font-size="9" fill="var(--ink)">XZ catch section · load +X →</text>
      <text x="215" y="15" font-size="9" fill="var(--ink)">YZ fork arm · guard → / press ↓</text>
      <text x="18" y="148" font-size="9" fill="var(--ink)">0–.4 GUARD +Y · .4–1 BUTTON / CATCH −Z</text>
      <text x="18" y="168" font-size="9" fill="var(--ink)">Raises the bar and does not close the door.</text>`;
  }
  // Review (kept here because the user restricts edits to this single file):
  // 1. INDEX L1-23: a guarded two-stage release, child-resistant buckle exemplar,
  //    with separate guard, button and catch; the click comes from catch rebound.
  // 2. Housing now has open tracks, guide cheeks and stops; button has a cored cap;
  //    catch has a carriage/tooth profile; keeper a through window; guard a fork.
  //    The bought spring is deliberately only a length envelope, not a solid spring.
  // 3. Engaged at zero; only guard moves through .4. Direct -Z press then gives
  //    2 mm tooth clearance at one. Keeper stays still; withdrawal is a separate act.
  // 4. Window -X wall loads tooth -X face, carriage +X face and housing +X cheek.
  // 5. On return, overlap is regained at .76 before the .40 stop impact; no press click.
  // 6. Guard and window: no side action. One-piece housing: +Y side core beneath
  //    return stops, PL at floor top off bearing lands. Production draft omitted.
  // 7. Fixed undefined c, floating cover, disconnected lateral drive, spring/tongue
  //    clash and false L5-14 citation. Kept six roles and unknown force; disclosed
  //    the housing side core rather than claiming all parts share the guard’s M0 route.
  Atlas.run({
    title:'Guarded two-stage release', eyebrow:'design-library / latches / guarded-two-stage-release',
    blurb:'Slide the blocking fork, then press the button. Two distinct inputs raise the bar and do not close the door.',
    meta:[['Row','L1-23'],['Exemplar','child-resistant buckle / conceptual'],['Force','unknown']],
    how:[
      '<b>Load.</b> The tongue pulls +X against the upright catch tooth. Its carriage bears on a housing cheek; the spring only returns the catch. Force unknown.',
      '<b>Two inputs.</b> Stroke 0–0.4 slides the fork +Y out from under the button rim. Only then does 0.4–1 press the button and catch downward. The tongue stays in place to show the 2 mm release gap.',
      '<b>Assembly.</b> Seat the bought spring, slide the catch into the open front guide, lower tongue and button, then slide the guard onto its tracks. Explode reverses that order. Open guide profiles are a teaching coupon, not a qualified buckle.',
      '<b>Click.</b> Catch rebound at the upper stop occurs on RETURN at 0.40, after overlap returns at 0.76. It indicates catch position, not tongue presence. The spring is a length envelope, with no rate model.',
      '<b>Print.</b> Housing base and tongue broad face on the bed; button cap face down; catch on its side so the tooth root lies in the layer plane; guard broad face down. Keep elephant foot off the guides. The guard and window are straight-draw; the one-piece housing needs a side core beneath its return stops. Part at the floor top, off the load lands; draft is not detailed.',
      '<b>Colour.</b> Housing --p3 Overture red PETG; button --p4 Overture white PETG; catch --p5 Overture green PETG; tongue --p6 Overture black PETG; spring --p1 Anycubic grey PETG display; guard --p7 Anycubic purple PETG.'
    ],
    public:{
      title:'Guarded two-stage release', eyebrow:'Moraine Works / latches / two-stage release',
      blurb:'Move the guard, then press. This raises the bar and does not close the door.',
      meta:[['Sequence','0–0.4 guard; 0.4–1 button'],['Status','conceptual coupon'],['Force','unmeasured']],
      how:[
        '<b>Two inputs.</b> A fork under the button physically blocks pressing until slid aside. The button then pushes the catch directly down out of a through window.',
        '<b>Load.</b> The window wall, catch tooth and housing cheek carry withdrawal. The spring only returns the catch. The tongue remains stationary so the release gap stays visible.',
        '<b>Click on return.</b> The catch hits its upper stop after engagement is restored. That sound indicates catch position, not proof that a tongue is present.',
        '<b>Assembly and print.</b> Seat the spring, insert catch, lower tongue and button, then slide in the guard. Print housing and tongue on broad faces, button cap down, catch on its side and guard flat; keep guide edges free of flash.',
        '<b>Raises the bar and does not close the door.</b> The selection guide marks “impossible to release accidentally” no for every family. This is a conceptual mechanism, with unmeasured force.'
      ]
    },
    params:P, controls:[
      {key:'s',label:'Stroke',min:0,max:1,step:.01,note:'0–.4 slides guard +Y; .4–1 presses button/catch −Z. Tongue withdrawal is not animated.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.45,step:.05,unit:' mm',note:'Guide and keeper window gaps; the fork still contacts the button rim to block pressing.',affects:'all'}
    ],
    derive,pieces,elevation,elevationBox:'0 0 390 182',
    readouts:(p,d)=>[
      ['Accidental release','RAISES THE BAR AND DOES NOT CLOSE THE DOOR','ok'],
      ['Selection guide','Impossible to release accidentally: NO for every family','ok'],
      ['Stage',p.s<=.4?'1 — slide guard; button travel 0':(d.gap>0?'2 — catch clear; tongue may withdraw':'2 — press button / catch down'),'ok'],
      ['Guard interlock',d.guardClear?'Fork clear of button':'Fork under rim — press mechanically blocked','ok'],
      ['Button travel',d.press.toFixed(2)+' mm downward','ok'],
      ['Catch',d.gap>0?d.gap.toFixed(2)+' mm clear below tongue':d.engagement.toFixed(2)+' mm overlap',p.s===1&&d.gap<=0?'warn':'ok'],
      ['Click vs overlap','RETURN: overlap at '+d.overlapAt.toFixed(2)+' → click at '+d.clickAt.toFixed(2),d.falseClick?'warn':'ok'],
      ['Catch rebound',d.falseClick?'FALSE CLICK':(Math.abs(p.s-d.clickAt)<.005?'CLICK location — return only':'Quiet on press; return impact at 0.40'),d.falseClick?'warn':'ok'],
      ['Click meaning','Catch at stop; does not prove tongue is present','ok'],
      ['Fit per face',d.c.toFixed(2)+' mm',d.c>.4?'warn':'ok']
    ],
    works: { touch: [['catch', 'keeper'], ['catch', 'housing'], ['guard', 'button']], moves: ['button', 'catch', 'guard', 'compression'], stays: ['housing', 'keeper'] },
    parts:[
      {n:1,name:'Housing — open guides and stops',tok:'--p3'}, {n:2,name:'Button — cored cap',tok:'--p4'},
      {n:3,name:'Catch — sliding tooth carriage',tok:'--p5'}, {n:4,name:'Keeper — windowed tongue',tok:'--p6'},
      {n:5,name:'Return spring — bought / envelope',tok:'--p1'}, {n:6,name:'Guard — blocking fork',tok:'--p7'}
    ].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    view:{center:[25,10,13],span:76,theta:-.82,phi:1.02}
  });
})();
