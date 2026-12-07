// M39 — Cam-lock knock-down; INDEX A2-21; no seed. mm, 2026-09-17.
// Panel B pulls −x; the dowel head bears on the cam's inner left shoulder.
// Eccentric inner radius changes the draw as the cam rotates about z; drawn locked.
// Choice: C-cam with bottom-open neck slot; ribbed blind-hole anchor stand-in.
// Defaults: cam Ø16 / bore Ø16.40; eccentricity 1; minimum cam wall 2.
// Neck 4 / passage 4.40; head 6 / panel entry 6.40; head/cam gap ≥.20.
// Stages: cam lifts 0; dowel unscrewing stand-in withdraws +x 1; panel B −x 2.
// Real cam release is a quarter turn; straight service tunnel exposes the dowel route.
(function () {
  const A=Atlas;
  const P={len:48,w:32,h:20,panel_t:16,panel_h:48,cx:16,cam_r:8,inner_r:5,ecc:1,
    floor:3,cam_h:14,neck:4,head:6,head_t:2,anchor:10,anchor_r:3,rib_t:.6,rib_pitch:2,clr:0.20,open:0};
  function derive(P) {
    const bore=P.cam_r+P.clr,zc=P.h/2,lo=zc-P.head/2-P.clr,hi=zc+P.head/2+P.clr;
    const camZ=P.floor+P.clr,neckLo=zc-P.neck/2-P.clr,neckHi=zc+P.neck/2+P.clr;
    const headX=P.cx+P.ecc-Math.sqrt(P.inner_r**2-(P.head/2)**2)+P.clr;
    const wall=P.cam_r-P.inner_r-P.ecc,edge=Math.min(P.cx-bore,P.w/2-bore);
    return {bore,zc,lo,hi,camZ,neckLo,neckHi,headX,wall,edge,
      good:Math.min(wall,edge,P.floor,neckLo-camZ,camZ+P.cam_h-neckHi)>=2};
  }
  // An open ring profile, with its inner circle offset +x from the rotation axis.
  function camPlan(P,start,end) {
    const out=[];for(let i=0;i<=40;i++){const a=start+(end-start)*i/40;out.push([P.cx+P.cam_r*Math.cos(a),P.cam_r*Math.sin(a)]);}
    for(let i=40;i>=0;i--){const a=start+(end-start)*i/40;out.push([P.cx+P.ecc+P.inner_r*Math.cos(a),P.inner_r*Math.sin(a)]);}return out;
  }
  function panelPlan(P,D,entry) {
    const pts=[[0,-P.w/2],[P.len,-P.w/2],[P.len,P.w/2],[0,P.w/2]];
    if(!entry){const s=A.poly(pts);s.holes.push(A.circ(D.bore,P.cx,0));return s;}
    const q=P.head/2+P.clr,a=Math.asin(q/D.bore);pts.push([0,q]);
    for(let i=0;i<=64;i++){const t=Math.PI-a-(2*Math.PI-2*a)*i/64;pts.push([P.cx+D.bore*Math.cos(t),D.bore*Math.sin(t)]);}
    pts.push([0,-q]);return A.poly(pts);
  }
  function pieces(P,D) {
    // Blind anchorage has a solid outer back and a real bore from the mating face.
    const b=A.poly([[-P.w/2,0],[P.w/2,0],[P.w/2,P.panel_h],[-P.w/2,P.panel_h]]);
    b.holes.push(A.circ(P.anchor_r+P.clr,0,D.zc));
    const boreDepth=P.anchor+P.clr,back=P.panel_t-boreDepth;
    const anchorGeos=[A.cube(back,P.w,P.panel_h,-P.panel_t,-P.w/2,0),
      A.extrude(b,boreDepth-P.clr).rotateY(Math.PI/2).rotateX(Math.PI/2).translate(-boreDepth,0,0)];
    const ribs=[];
    for(let x=-P.anchor+P.rib_pitch/2;x<-P.rib_pitch/2;x+=P.rib_pitch)
      ribs.push(A.cyl(P.anchor_r,P.anchor_r,P.rib_t).rotateY(Math.PI/2).translate(x,0,D.zc));
    // Open service tunnel at head height allows axial removal after lifting the cam.
    const q=P.head/2+P.clr,a=Math.asin(q/D.bore);
    const upper=[[0,q],[0,P.w/2],[P.len,P.w/2],[P.len,q]];
    for(let i=0;i<=32;i++){const t=a+(Math.PI-2*a)*i/32;upper.push([P.cx+D.bore*Math.cos(t),D.bore*Math.sin(t)]);}
    const tunnel=[A.extrude(A.poly(upper),D.hi-D.lo,D.lo),A.extrude(A.poly(upper.map(([x,y])=>[x,-y])),D.hi-D.lo,D.lo)];
    const full=camPlan(P,3*Math.PI/4,9*Math.PI/4),slot=camPlan(P,5*Math.PI/4,9*Math.PI/4);
    return [
      {part:1,tag:'panel A with cam bore and entry',geos:[A.cube(P.len,P.w,P.floor,0,-P.w/2,0),
        A.extrude(panelPlan(P,D,false),D.lo-P.floor,P.floor),...tunnel,
        A.extrude(panelPlan(P,D,false),P.h-D.hi,D.hi)],at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'panel B with blind anchor bore',geos:anchorGeos,
        at:[0,0,0],stage:2,explode:[-P.panel_t*2,0,0]},
      {part:3,tag:'eccentric capture cam',geos:[A.extrude(A.poly(slot),D.neckHi-D.camZ,D.camZ),A.extrude(A.poly(full),D.camZ+P.cam_h-D.neckHi,D.neckHi)],
        at:[0,0,P.open],stage:0,explode:[0,0,P.panel_h]},
      {part:4,tag:'headed dowel with ribbed anchor',geos:[...ribs,
        A.cyl(P.neck/2,P.neck/2,P.anchor).rotateY(Math.PI/2).translate(-P.anchor,0,D.zc),
        A.cube(D.headX,P.neck,P.neck,0,-P.neck/2,D.zc-P.neck/2),
        A.cube(P.head_t,P.head,P.head,D.headX,-P.head/2,D.zc-P.head/2)],at:[0,0,0],stage:1,explode:[P.len+P.anchor,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const o=[],r=(x,z,w,h,t)=>o.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.panel_t-8} ${-P.panel_h-8-P.open} ${P.len+P.panel_t+20} ${P.panel_h+P.open+25}`);
    const ar=P.anchor_r+P.clr,depth=P.anchor+P.clr;
    r(-P.panel_t,0,P.panel_t-depth,P.panel_h,'--p4');
    r(-depth,0,depth-P.clr,D.zc-ar,'--p4');r(-depth,D.zc+ar,depth-P.clr,P.panel_h-D.zc-ar,'--p4');
    r(0,0,P.len,P.floor,'--p3');
    for(const [z,h] of [[P.floor,D.lo-P.floor],[D.hi,P.h-D.hi]]){
      r(0,z,P.cx-D.bore,h,'--p3');r(P.cx+D.bore,z,P.len-P.cx-D.bore,h,'--p3');
    }
    const left=P.cx-P.cam_r,right=P.cx+P.cam_r,il=P.cx+P.ecc-P.inner_r,ir=P.cx+P.ecc+P.inner_r;
    r(left,D.neckHi+P.open,il-left,D.camZ+P.cam_h-D.neckHi,'--p5');r(ir,D.camZ+P.open,right-ir,P.cam_h,'--p5');
    r(-P.anchor,D.zc-P.neck/2,D.headX+P.anchor,P.neck,'--p6');r(D.headX,D.zc-P.head/2,P.head_t,P.head,'--p6');
    for(let x=-P.anchor+P.rib_pitch/2;x<-P.rib_pitch/2;x+=P.rib_pitch)r(x,D.zc-P.anchor_r,P.rib_t,2*P.anchor_r,'--p6');
    o.push('<path d="M-4,-35h-10 m3,-2 l-3,2 l3,2" fill="none" stroke="var(--ink)"/>');
    o.push(`<text x="${-P.panel_t}" y="9" font-size="2.2" fill="var(--ink)">XZ · blind ribbed anchor · load ← head to cam lip · service tunnel</text>`);svg.innerHTML=o.join('');
  }
  const how=[
    '<b>For removable furniture panels.</b> A headed dowel anchored in one panel is caught by a rotating cam in the other. Panel separation along −x loads the head against the cam lip and the cam against its housing. Other dowels normally locate the panels against shear and twisting.',
    '<b>Turn to draw.</b> The cam’s inner circle is offset from its outer rotation axis. Turning it changes where the capture lip meets the head and draws the joint closed. The large mouth faces +y in this locked view; turn it toward the entering head to assemble. The square head and ribbed stub in a blind bore are teaching stand-ins for proprietary hardware. The rings denote threaded axial anchorage; thread flanks and unscrewing rotation are omitted. Panel B is held by that anchor while the cam is locked.',
    '<b>Assembly axes.</b> Lower the cam along −z with its mouth facing the panel edge, bring the dowel along +x, then turn to lock. Real release is a quarter turn. Explode uses a service disassembly: stage 0 lifts the bottom-slotted cam, stage 1 withdraws the dowel +x through an exposed service tunnel after its anchor is unscrewed, and stage 2 separates panel B. The tunnel makes this a cutaway teaching analogue. Open lifts only the cam; it cannot detach the anchored panel.',
    '<b>Cut and print.</b> Bore the flat-bottomed cam housing without breaking the panel floor. Print panel A floor-down, panel B on its large outer face, cam axis upright, and dowel on a head side. Support the cam’s neck opening if needed; brittle lip layers or an oversized housing lose the draw. Pine end grain alone is a poor screw anchorage.',
    '<b>Colour.</b> Panel A is Overture red PETG (<code>--p3</code>), panel B white (<code>--p4</code>), cam green (<code>--p5</code>), and dowel Anycubic translucent purple (<code>--p6</code>). Separate hardware colours make the capture visible inside the housing.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> Each panel has its own colour. The cam and headed dowel have two further colours, making the concealed capture mechanism easy to follow.':h);
  Atlas.run({
    title:'Cam-lock knock-down',eyebrow:'projects / shop / joinery-catalogue / cam-lock-knockdown',
    blurb:'A locked eccentric cam captures a headed dowel across a furniture-panel corner.',
    meta:[['Index','A2-21'],['State','design · Minifix-style teaching analogue']],how,
    public:{title:'Cam-lock knock-down',eyebrow:'Moraine Works / joinery / cam-lock knock-down',
      blurb:'A small turn of a concealed cam catches a dowel head and draws two furniture panels together. Reverse the turn to take the joint apart.',
      meta:[['Mechanism','Eccentric cam and headed dowel'],['View','Locked · simplified hardware']],how:howPub},
    params:P,controls:[
      {key:'h',label:'Housing panel thickness',min:19,max:26,step:1,unit:' mm',affects:'all',note:'Moves the dowel centre; warns if the cam capture bands become thin.'},
      {key:'ecc',label:'Cam eccentricity',min:0.5,max:2,step:0.25,unit:' mm',affects:'all',note:'Offset between cam axis and inner capture circle; larger offsets thin the rim.'},
      {key:'cam_r',label:'Cam outside radius',min:7,max:10,step:0.5,unit:' mm',affects:'all',note:'Housing bore follows this radius plus clearance.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Cam radial gap, neck passage and head entry allowance.'},
      {key:'open',label:'Lift cam — view only',min:0,max:24,step:1,unit:' mm',affects:'all',note:'Lifts the service cam; real release requires a quarter turn. Panel B and its anchored dowel stay together.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Cam radial fit',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],['Cam / housing Ø',(2*P.cam_r).toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm'],
      ['Minimum cam wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Housing floor',P.floor.toFixed(2)+' mm',P.floor>=2?'ok':'warn'],
      ['Head pocket minimum gap',P.clr.toFixed(2)+' mm'],['Theoretical eccentric travel',(2*P.ecc).toFixed(2)+' mm · before stops'],
      ['Assembles along','cam −z; dowel +x; rotate cam',D.good?'ok':'warn']],
    parts:[{n:1,name:'panel A',dims:'bored cam housing and edge entry',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'panel B',dims:'blind threaded-anchorage stand-in',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'cam',dims:'eccentric C-shaped capture rim',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'dowel',dims:'square head and ribbed blind-hole stub',qty:1,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[P.len/3,0,P.panel_h/2],span:P.len+P.panel_t+24,theta:-0.75,phi:0.85}),elevation,elevationBox:'-28 -25 82 58'
  });
})();
