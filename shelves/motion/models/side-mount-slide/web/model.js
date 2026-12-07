// M4-11 side-mount-slide — jar-hutch NEW-ROWS; full scale, millimetres, Z up.
// Choices: 400 opening, 27 narrower drawer; one side and a 75-wide overlay-front section.
// Front plane y=0, case extends −y; flush cabinet member (the optional 2 setback is not used).
// NESTED channels, as a ball-bearing slide is in section (session, 2026-10-03; Codex drew them side by side,
// and works.js found 3.7 mm between members that must bear): the cabinet member on the case side, the
// intermediate inside its lips, the drawer member's bar inside the intermediate's, out to the drawer side.
// Profiles illustrative; the clearance (13.5 at the optimum 27 reduction) is spanned by the drawer bar.
// Model gaps .20 between members, to drawer, and behind overlay front; not screw allowances.
// Travel s translates drawer/front/member +y by s·406, intermediate by s·203.
// Weight acts −z: lower ball-race faces bear, then cabinet screws bear in case face grain.
// DIMENSION controls: opening, narrower, drawer_t; s is rigid Travel only.
// Test piece is pine offcuts and bought slides; this is placement, not a race profile drawing.
(function () {
  const A = Atlas;
  const P = {
    case_t:19.05, case_d:450, case_h:140, drawer_t:12.7, drawer_l:420, drawer_h:110,
    front_t:19.05, front_section_w:75, front_h:140, opening:400, narrower:27,
    // Accuride 3832 / KV 8400: per-side clearance 12.7 (+0.8/−0), optimum reduction 27.
    clearance_min:12.7, clearance_plus:0.8, optimum_reduction:27,
    // Accuride 3832-C16: envelope and travel; Accuride: 100 lb / 45.5 kg per pair.
    slide_h:45.7, slide_stack:12.7, slide_l:400, travel:406, rating_lb:100, rating_kg:45.5,
    // Accuride 3832TR Fig.3: drawer setback 17.8; flush cabinet chosen, frameless option 2.
    drawer_setback:17.8, cabinet_setback:0, frameless_setback:2, min_drawer_t:12.7,
    // Illustrative member sections, not manufacturer race/ball dimensions.
    cabinet_t:4.3, intermediate_t:3.8,
    web_t:0.8, lip_h:1.5, clr:0.20, s:0
  };
  function derive(P) {
    const clearance=P.narrower/2, width=P.opening-P.narrower;
    const stack=P.slide_stack;
    const drawerX=P.case_t+clearance, cabinetX=P.case_t+P.clr;
    const intermediateX=cabinetX+P.web_t+P.clr;
    const memberX=intermediateX+P.web_t+P.clr;
    // heights: each member sits between the lips of the one outside it, clr above and below
    const hI=P.slide_h-2*P.lip_h-2*P.clr, hM=hI-2*P.lip_h-2*P.clr;
    const frontY=P.clr, cabinetY=-P.cabinet_setback-P.slide_l;
    const memberY=frontY-P.drawer_setback-P.slide_l;
    const extension=P.s*P.travel, intermediateTravel=extension/2;
    const overlap=(a,b)=>Math.max(0,Math.min(a+P.slide_l,b+P.slide_l)-Math.max(a,b));
    return {clearance,width,stack,drawerX,cabinetX,intermediateX,memberX,frontY,cabinetY,memberY,
      extension,intermediateTravel,z:P.case_h/2,drawerZ:(P.case_h-P.drawer_h)/2,
      hI,hM,caseGap:cabinetX-P.case_t,drawerGap:clearance-P.slide_stack,
      overlapCI:overlap(cabinetY,cabinetY+intermediateTravel),
      overlapID:overlap(cabinetY+intermediateTravel,memberY+extension),
      clearanceOK:clearance>=P.clearance_min-1e-9 && clearance<=P.clearance_min+P.clearance_plus+1e-9,
      coherent:clearance>=stack-1e-9 && width>2*P.drawer_t && P.clr>=0 && hM>5 && P.intermediate_t<clearance-P.web_t-2*P.clr};
  }
  // A C-channel: its web at x, its lips at the top and bottom running out to x + t. The next member sits between them.
  function channel(P,x,y,z,t,h,reverse=false) {
    return [A.cube(P.web_t,P.slide_l,h,x+(reverse?t-P.web_t:0),y,z-h/2),
      ...[-1,1].map(k=>A.cube(t-P.web_t,P.slide_l,P.lip_h,
        x+(reverse?0:P.web_t),y,z+(k<0?-h/2:h/2-P.lip_h)))];
  }
  function pieces(P,D) {
    const piece=(part,tag,geos,dy=0)=>({part,tag,geos,at:[0,dy,0],explode:[0,0,0]});
    return [
      piece(1,'pine case side',[A.cube(P.case_t,P.case_d,P.case_h,0,-P.case_d,0)]),
      piece(2,'pine drawer side',[A.cube(P.drawer_t,P.drawer_l,P.drawer_h,D.drawerX,-P.drawer_l,D.drawerZ)],D.extension),
      piece(3,'overlay front section',[A.cube(P.front_section_w,P.front_t,P.front_h,0,D.frontY,(P.case_h-P.front_h)/2)],D.extension),
      piece(4,'cabinet member',channel(P,D.cabinetX,D.cabinetY,D.z,P.cabinet_t,P.slide_h)),
      piece(5,'intermediate member',channel(P,D.intermediateX,D.cabinetY,D.z,P.intermediate_t,D.hI),D.intermediateTravel),
      // the drawer member: a bar between the intermediate's lips, from just off its web out to the drawer side
      piece(6,'drawer member',[A.cube(D.drawerX-P.clr-D.memberX,P.slide_l,D.hM,D.memberX,D.memberY,D.z-D.hM/2)],D.extension)
    ];
  }
  const mm=n=>n.toFixed(2)+' mm';
  function readouts(P,D) {
    return [
      ['Clearance per side · 12.7 +0.8/−0',mm(D.clearance)+' · allowed '+mm(P.clearance_min)+'–'+mm(P.clearance_min+P.clearance_plus),D.clearanceOK?'ok':'warn'],
      ['Drawer width = opening − reduction',mm(P.opening)+' − '+mm(P.narrower)+' = '+mm(D.width),D.coherent?'ok':'warn'],
      ['Optimum opening reduction',mm(P.optimum_reduction),Math.abs(P.narrower-P.optimum_reduction)<1e-9?'ok':'warn'],
      ['Slide envelope (cited) / space between the sides',mm(P.slide_stack)+' / '+mm(D.clearance),D.coherent?'ok':'warn'],
      ['Slack the slide takes up',mm(D.drawerGap)+' (0 to 0.8 allowed)',D.drawerGap<-1e-9||D.drawerGap>0.8+1e-9?'warn':'ok'],
      ['Member heights · cabinet / intermediate / drawer',mm(P.slide_h)+' / '+mm(D.hI)+' / '+mm(D.hM),D.hM>5?'ok':'warn'],
      ['Extension now',mm(D.extension)+' of '+mm(P.travel),'ok'],
      ['Intermediate · half travel',mm(D.intermediateTravel),'ok'],
      ['Overlap · cabinet/intermediate / intermediate/drawer',mm(D.overlapCI)+' / '+mm(D.overlapID),Math.min(D.overlapCI,D.overlapID)>0?'ok':'warn'],
      // 2026-10-03 (session): the member, 17.8 back from the front and 400 long, overhung a 400 drawer side’s back by 17.6
      ['Drawer member inside the drawer side',mm(P.slide_l+P.drawer_setback)+' of '+mm(P.drawer_l),P.slide_l+P.drawer_setback>P.drawer_l+1e-9?'warn':'ok'],
      ['Drawer side · screw purchase',mm(P.drawer_t)+' · minimum '+mm(P.min_drawer_t),P.drawer_t<P.min_drawer_t?'warn':'ok'],
      ['Pair rating · bought hardware',P.rating_lb+' lb ('+P.rating_kg+' kg) · two slides; one shown','ok']
    ];
  }
  function elevation(svg,P,D) {
    svg.setAttribute('viewBox','0 0 760 440');
    const b=[], ky=690/(P.case_d+P.travel+P.front_t+P.clr), kx=1.9;
    const text=(x,y,s)=>b.push(`<text x="${x}" y="${y}" font-size="11" fill="var(--ink)">${s}</text>`);
    const box=(x,y,w,h,tok)=>b.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`);
    const plan=(x,y,w,l,tok)=>box(30+(y+P.case_d)*ky,40+x*kx,l*ky,w*kx,tok);
    text(20,18,'LONGITUDINAL PLAN SECTION · at slide centre · x enlarged to show the stack');
    plan(0,-P.case_d,P.case_t,P.case_d,'--p3');
    plan(D.drawerX,-P.drawer_l+D.extension,P.drawer_t,P.drawer_l,'--p4');
    plan(0,D.frontY+D.extension,P.front_section_w,P.front_t,'--p5');
    // At centre height the section cuts the channel webs, not their top/bottom lips.
    plan(D.cabinetX,D.cabinetY,P.web_t,P.slide_l,'--p6');
    plan(D.intermediateX,D.cabinetY+D.intermediateTravel,P.web_t,P.slide_l,'--p1');
    plan(D.memberX,D.memberY+D.extension,D.drawerX-P.clr-D.memberX,P.slide_l,'--p7');
    b.push('<path d="M 470 205 H 560 l -8 -4 m 8 4 l -8 4" fill="none" stroke="var(--ink)" stroke-width="1.5"/>');
    text(575,209,'Travel +y · '+mm(D.extension));
    text(20,230,'CLOSED XZ SECTION · through all three members · lower races carry weight');
    const scale=1.05, sx=45, sz=402, sec=(x,z,w,h,tok)=>box(sx+x*scale,sz-(z+h)*scale,w*scale,h*scale,tok);
    sec(0,0,P.case_t,P.case_h,'--p3'); sec(D.drawerX,D.drawerZ,P.drawer_t,P.drawer_h,'--p4');
    const cross=(x,t,h,tok,reverse=false)=>{
      sec(x+(reverse?t-P.web_t:0),D.z-h/2,P.web_t,h,tok);
      for(const k of [-1,1]) sec(x+(reverse?0:P.web_t),D.z+(k<0?-h/2:h/2-P.lip_h),t-P.web_t,P.lip_h,tok);
    };
    cross(D.cabinetX,P.cabinet_t,P.slide_h,'--p6');
    cross(D.intermediateX,P.intermediate_t,D.hI,'--p1');
    sec(D.memberX,D.z-D.hM/2,D.drawerX-P.clr-D.memberX,D.hM,'--p7');
    b.push('<path d="M 130 275 V 335 l -5 -9 m 5 9 l 5 -9" fill="none" stroke="var(--ink)" stroke-width="2"/>');
    text(145,310,'Weight −z → lower races → cabinet screws → case face grain');
    text(145,340,'Side clearance '+mm(D.clearance)+' · allowed 12.7 +0.8/−0');
    text(145,362,'Nested: each member rides inside the lips of the one outside it, '+mm(P.clr)+' clear');
    text(145,384,'Intermediate '+mm(D.intermediateTravel)+' · drawer '+mm(D.extension));
    text(20,428,'Illustrative channel profiles; balls, screws and opposite slide omitted. Front is a cropped section.');
    svg.innerHTML=b.join('');
  }
  Atlas.run({
    title:'Side-mount slide · full extension',eyebrow:'design-library / motion / side-mount-slide',
    blurb:'A bought ball-bearing slide between pine case and drawer sides. Travel moves the drawer 406 mm and the intermediate member 203 mm; each member rides inside the lips of the one outside it.',
    meta:[['Row','M4-11'],['Hardware','Accuride 3832-C16 · illustrative profiles'],['Scale','full size · millimetres'],['Material','pine + bought slides']],
    how:[
      '<b>Purpose.</b> Fit a full-extension slide to a pine drawer. The default 400 mm opening takes a 373 mm drawer: 27 mm narrower, leaving 13.5 mm each side. Clearance is checked against 12.7 +0.8/−0 mm.',
      '<b>Placement.</b> Case front is y = 0 and depth runs −y. Choose a flush cabinet member; 2 mm back is the cited frameless alternative. The drawer member starts 17.8 mm behind the overlay front’s rear face. The front is a 75 mm-wide section; the other side of the drawer is omitted.',
      '<b>Travel and gaps.</b> Drawer side, front and drawer member move +y by s × 406; the intermediate moves half as far. The members nest: the intermediate rides between the cabinet member’s lips and the drawer member’s bar between the intermediate’s, 0.20 mm clear, so the drawer’s weight goes down lip to lip. The cabinet member sits on the case side and the drawer member on the drawer side; at the optimum 27 mm reduction the space between the sides is 13.5 mm against the slide’s cited 12.7, and the slide takes up the 0.8. Profiles are illustrative; balls and screws are omitted.',
      '<b>Make it.</b> Size pine offcuts with the recorded table saw or circular saw and clamping straight-edge; pilot-drill on the drill press. The dado stack and router table are recorded but not needed for this mounting lesson. Clamps and slides are NOT recorded; obtain them for the trial. Mount both slides level and parallel.',
      '<b>Load.</b> Weight acts downward through the drawer member’s balls onto the lower race faces and into the cabinet member, then through screws into the case side’s face grain. Drawer sides under 12.7 mm lack the specified screw purchase. The cited 100 lb / 45.5 kg rating is for a pair of bought slides, not a strength result for this pine assembly.',
      '<b>Parts.</b> Case --p3, drawer side --p4, overlay front --p5, cabinet member --p6, intermediate --p1 and drawer member --p7 distinguish each role. Nothing is printed: test with pine offcuts and the bought hardware.'
    ],
    public:{
      title:'Full-extension drawer slide',eyebrow:'Moraine Works / motion / side-mount slide',
      blurb:'Three slide members carry a pine drawer out of its cabinet. Move Travel to see the middle member follow at half the drawer’s speed.',
      meta:[['Row','M4-11'],['Clearance','12.7 +0.8/−0 mm each side'],['Travel','406 mm'],['Hardware rating','100 lb / 45.5 kg per pair']],
      how:[
        '<b>Fit.</b> Subtract 27 mm from the opening for the default drawer width. That leaves 13.5 mm on each side, the upper end of the specified 12.7 +0.8/−0 mm clearance. The live readout warns outside that range.',
        '<b>Mounting.</b> The cabinet member is flush with the front; 2 mm back is the cited frameless alternative. Set the drawer member 17.8 mm behind the rear face of the overlay front. Only one drawer side and a short section of its front are shown.',
        '<b>Motion.</b> The drawer travels 406 mm, the middle member 203 mm. The three members nest, each riding inside the lips of the one outside it, so the drawer’s weight passes down from one to the next. Member profiles are illustrative, with no balls or screws drawn. The slide is 12.7 mm thick; the drawer is sized to leave 12.7 to 13.5 mm a side.',
        '<b>Making the trial.</b> Cut pine on a table saw or with a circular saw and clamping straight-edge; use a drill press for pilots. The available dado stack and router table are unnecessary here. Clamps and slides are not recorded among the available equipment; obtain them, then follow the bought hardware’s mounting instructions.',
        '<b>Carrying weight.</b> Lower race faces support the balls; cabinet screws transfer the downward load into the case’s face grain. Drawer sides should be at least 12.7 mm thick for screw purchase. The 45.5 kg rating belongs to a pair of bought slides. Each wood part and each moving member has its own fill so the load path stays visible. Test in pine with real slides; no printed parts are required.'
      ]
    },
    params:P,controlsTitle:'Travel and fit',
    controls:[
      {key:'s',label:'Travel',min:0,max:1,step:0.01,affects:'all',note:'Rigid translation: drawer 0–406 mm; intermediate exactly half. Cabinet stays fixed.'},
      {key:'opening',label:'Opening width',min:250,max:600,step:1,unit:' mm',affects:'all',note:'DIMENSION: full drawer width is opening minus the reduction; this view shows one side only.'},
      {key:'narrower',label:'Drawer narrower than opening',min:25.4,max:29,step:0.1,unit:' mm',affects:'all',note:'DIMENSION: half this reduction is each side clearance. 27 mm is optimum; above 27 is outside tolerance.'},
      {key:'drawer_t',label:'Drawer side thickness',min:9.5,max:19.05,step:0.05,unit:' mm',affects:'all',note:'DIMENSION: changes screw purchase; warns below the 12.7 mm standard drawer side.'}
    ],
    works:{touch:[['cabinet member','pine case side'],['drawer member','pine drawer side'],['intermediate member','cabinet member'],['intermediate member','drawer member'],['overlay front','pine drawer side']],
      moves:['pine drawer side','drawer member','intermediate member','overlay front'],stays:['pine case side','cabinet member']},
    derive,readouts,pieces,
    parts:[
      {n:1,name:'Case side',dims:'19.05 × 450 × 140 · pine',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'Drawer side',dims:'12.7 × 420 × 110 · pine',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'Overlay front section',dims:'19.05 thick · pine · cropped width',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'Cabinet member',dims:'fixed · on the case side',qty:1,status:'design',tok:'--p6'},
      {n:5,name:'Intermediate member',dims:'half travel · inside the cabinet member',qty:1,status:'design',tok:'--p1'},
      {n:6,name:'Drawer member',dims:'full travel · on the drawer side',qty:1,status:'design',tok:'--p7'}
    ],
    // from behind the case, at the slide's back end, where its nested section shows (session, 2026-10-03; the whole length is 469 mm of thin parts)
    view:(P,D)=>({center:[P.case_t+D.clearance/2,-P.slide_l+30,P.case_h/2],span:150,theta:-1.0,phi:1.2}),
    elevation,elevationBox:'0 0 760 440'
  });
})();
