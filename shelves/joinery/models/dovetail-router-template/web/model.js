// M53 — Dovetail router template; INDEX A5-33; no seed. mm, 2026-09-17.
// Actual 1x pine = 19 thick. Feed +y; template end stops guide, cheeks resist ±x.
// Finished housing takes −z on its floor; undercut cheeks resist uplift of a slider.
// Choice: straight stopped socket, square stop and prismatic cutter envelope;
// real rotating cutter leaves a rounded stop. Clamp hardware/router base omitted.
// Defaults: Ø14 cutter, 14° flank, depth 8; socket normal gap .20, floor contact.
// Ø18 guide / 18.40 slot gives .20/face; board/template gap .20; remaining floor 11.
// Cutter and guide must retract together −y, NEVER up through the neck.
// R1 exception: bit and bush share stage 0, retracting together through the open end.
// Separate bit 0 / bush 1 traps the shank. Template remains stage 2; geometry unchanged.
(function () {
  const A=Atlas;
  const P={stock:19,w:50,len:76,depth:8,angle:14,cutter_d:14,shank_d:6,stop:18,
    guide_d:18,guide_id:10,flange_d:26,flange_t:3,template_t:6,land:10,
    overhang:6,fence_h:10,stick:20,clr:.20,open:0};
  function derive(P) {
    const rad=P.angle*Math.PI/180,slope=Math.tan(rad),floor=P.stock-P.depth;
    const tip=P.cutter_d/2,neck=tip-P.depth*slope,bottom=tip+P.clr/Math.cos(rad),mouth=bottom-P.depth*slope;
    const slot=P.guide_d/2+P.clr,toolY=P.stop-tip,slotEnd=toolY+slot;
    const x=P.w/2+P.land,front=-P.len/2-P.overhang,back=P.len/2+P.overhang;
    const z=P.stock+P.clr,guideZ=z+P.clr,flangeZ=z+P.template_t+P.clr;
    const wall=Math.min(floor,P.w/2-bottom,x-slot,back-slotEnd,(P.guide_d-P.guide_id)/2);
    return {slope,floor,tip,neck,bottom,mouth,slot,toolY,slotEnd,x,front,back,z,guideZ,flangeZ,wall,
      top:flangeZ+P.flange_t+P.stick,normalGap:(bottom-tip)*Math.cos(rad),
      good:wall>=2&&neck>=P.shank_d/2&&P.guide_id>P.shank_d&&slotEnd<back};
  }
  const xz=(pts,y0,y1)=>A.extrude(A.poly(pts),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);
  const ring=(r,y)=>Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),y+r*Math.sin(i*Math.PI/24)]);
  function sleeve(ro,ri,y,z,t) {
    const s=A.poly(ring(ro,y));s.holes.push(A.circ(ri,0,y));return A.extrude(s,t,z);
  }
  function pieces(P,D) {
    const board=[A.cube(P.w,P.len,D.floor,-P.w/2,-P.len/2,0),
      A.cube(P.w,P.len/2-P.stop,P.depth,-P.w/2,P.stop,D.floor),
      xz([[-P.w/2,D.floor],[-D.bottom,D.floor],[-D.mouth,P.stock],[-P.w/2,P.stock]],-P.len/2,P.stop),
      xz([[D.bottom,D.floor],[P.w/2,D.floor],[P.w/2,P.stock],[D.mouth,P.stock]],-P.len/2,P.stop)];
    const template=[A.cube(D.x-D.slot,D.back-D.front,P.template_t,-D.x,D.front,D.z),
      A.cube(D.x-D.slot,D.back-D.front,P.template_t,D.slot,D.front,D.z),
      A.cube(2*D.slot,D.back-D.slotEnd,P.template_t,-D.slot,D.slotEnd,D.z),
      A.cube(2*D.x,P.overhang-P.clr,P.fence_h+P.clr,-D.x,P.len/2+P.clr,P.stock-P.fence_h)];
    return [
      {part:1, stage: 2,tag:'stopped guide template',geos:template,at:[0,0,0],explode:[0,0,P.len]},
      {part:2, stage: 0,tag:'router guide bush',geos:[
        sleeve(P.guide_d/2,P.guide_id/2,D.toolY,D.guideZ,P.template_t-P.clr),
        sleeve(P.flange_d/2,P.guide_id/2,D.toolY,D.flangeZ,P.flange_t)],
        at:[0,-P.open,0],explode:[0,-P.len-P.guide_d,0]},
      {part:3, stage: 2,tag:'stopped dovetail in pine',geos:board,at:[0,0,0],explode:[0,0,0]},
      {part:4, stage: 0,tag:'dovetail cutter envelope',geos:[
        xz([[-D.tip,D.floor],[D.tip,D.floor],[D.neck,P.stock],[-D.neck,P.stock]],D.toolY-D.tip,D.toolY+D.tip),
        A.extrude(A.poly(ring(P.shank_d/2,D.toolY)),D.top-P.stock,P.stock)],
        at:[0,-P.open,0],explode:[0,-P.len-P.guide_d,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,t)=>b.push(`<polygon points="${pts.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    const rect=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    svg.setAttribute('viewBox',`${-D.x-8} ${-D.top-10} ${2*D.x+35} ${D.top+35}`);
    rect(-P.w/2,0,P.w,D.floor,'--p5');
    poly([[-P.w/2,D.floor],[-D.bottom,D.floor],[-D.mouth,P.stock],[-P.w/2,P.stock]],'--p5');
    poly([[D.bottom,D.floor],[P.w/2,D.floor],[P.w/2,P.stock],[D.mouth,P.stock]],'--p5');
    rect(-D.x,D.z,D.x-D.slot,P.template_t,'--p3');rect(D.slot,D.z,D.x-D.slot,P.template_t,'--p3');
    for(const [ro,z,t] of [[P.guide_d/2,D.guideZ,P.template_t-P.clr],[P.flange_d/2,D.flangeZ,P.flange_t]]) {
      rect(-ro,z,ro-P.guide_id/2,t,'--p4');rect(P.guide_id/2,z,ro-P.guide_id/2,t,'--p4');
    }
    poly([[-D.tip,D.floor],[D.tip,D.floor],[D.neck,P.stock],[-D.neck,P.stock]],'--p6');
    rect(-P.shank_d/2,P.stock,P.shank_d,D.top-P.stock,'--p6');
    b.push(`<path d="M${P.w/2+5},${-P.stock+2}v12 m-2,-3 l2,3 l2,-3 M${-D.x},13h20 m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-D.x}" y="9" font-size="2.7" fill="var(--ink)">XZ SECTION at tool · ${P.angle}° · floor bears ↓</text>`);
    b.push(`<text x="${-D.x+23}" y="14" font-size="2.7" fill="var(--ink)">feed +y to stop; retract −y ${P.open} mm</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A jig that cuts a sliding housing.</b> A clamped template guides a router over actual 19 mm 1x pine. Its straight slot controls lateral position and its end limits forward travel. The cutter angle makes the undercut; the router depth setting makes the floor. The finished housing bears downward and captures a matching slider against uplift.',
    '<b>Guide offset.</b> The guide bush runs inside the template, with a flange above it. The displayed stop includes the difference between guide radius and cutter radius. Clamp the broad side lands to the board and register the rear fence; clamps and the router base are omitted from the drawing.',
    '<b>Enter and leave through the end.</b> Establish a cleared entry with the appropriate steel tooling, then feed along +y into the stopped cut. Withdraw along −y before lifting: the dovetail head cannot pass vertically through the narrow mouth. Open and Explode retract guide and bit together through the open end in stage 0; template removal is stage 2. Separate bit-first withdrawal would drive the shank through the stationary bush wall, so the tooling must remain coupled.',
    '<b>What is simplified.</b> The steel cutter is a prismatic section envelope and the stopped socket has a square end. A rotating cutter leaves a rounded stop, which must be allowed for in the mating slider. The normal gap is a teaching allowance around the envelope, not a claim about the finish left by that bit.',
    '<b>Pine and printing.</b> Grain runs along the cut. The jig guarantees a path only while securely clamped; steel does the cutting and the router controls depth. Print the template top-face down, board on its underside, guide stand-in flange-down and cutter stand-in on a flat envelope face. Watch guide wear and layer splitting at the stop.',
    '<b>Colour.</b> Template <code>--p3</code> is Overture red PETG, guide stand-in <code>--p4</code> white, board <code>--p5</code> green, and steel cutter stand-in <code>--p6</code> Anycubic translucent purple. Different guide and cutter colours explain the offset.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> Template, guide, wood and cutter have separate colours. The guide follows the printed opening while the smaller steel cutter forms the wooden socket below.':h);
  Atlas.run({
    title:'Dovetail router template',eyebrow:'projects / shop / joinery-catalogue / dovetail-router-template',
    blurb:'An open-entry guide template sits above a stopped dovetail socket in actual 19 mm pine.',
    meta:[['Index','A5-33'],['Stock','Actual 1x · 19 mm'],['State','design · square-stop teaching envelope']],how,
    public:{title:'Dovetail router template',eyebrow:'Moraine Works / joinery / dovetail router template',
      blurb:'A printed template guides the router along a straight stopped path. Below it, an undercut socket shows how a sliding dovetail captures its mating piece.',
      meta:[['Cut','Stopped sliding dovetail'],['Guidance','Steel guide bush · steel cutter']],how:howPub},
    params:P,controls:[
      {key:'depth',label:'Socket depth',min:5,max:11,step:.5,unit:' mm',affects:'all',note:'Router depth setting; deeper cuts reduce the floor and narrow the cutter neck.'},
      {key:'angle',label:'Cutter flank angle',min:10,max:18,step:1,unit:'°',affects:'all',note:'Angle from vertical; the socket cheeks follow the cutter section.'},
      {key:'stop',label:'Stopped end position',min:8,max:26,step:1,unit:' mm',affects:'all',note:'Moves the cut end and the corresponding guide-bush stop together.'},
      {key:'clr',label:'Teaching clearance',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Normal cutter-to-cheek gap and radial guide-to-template gap.'},
      {key:'open',label:'Retract tool — view only',min:0,max:70,step:1,unit:' mm',affects:'all',note:'Guide and cutter move toward the open end along −y, keeping the undercut head below the mouth.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Normal fit per face',D.normalGap.toFixed(2)+' mm','ok'],['Guide / slot',P.guide_d+' / '+(2*D.slot).toFixed(2)+' mm','ok'],
      ['Socket mouth / bottom',(2*D.mouth).toFixed(2)+' / '+(2*D.bottom).toFixed(2)+' mm'],
      ['Cutter neck',(2*D.neck).toFixed(2)+' mm',D.neck>=P.shank_d/2?'ok':'warn'],['Minimum wall',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],
      ['Remaining floor',D.floor.toFixed(1)+' mm'],['Guide-to-cutter stop offset',(D.slot-D.tip).toFixed(2)+' mm'],
      ['Assembles along','tool +y through open end; depth set by router',D.good?'ok':'warn']],
    parts:[{n:1,name:'router template',dims:'open slot, end stop, rear fence, clamp lands',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'guide bush',dims:'open steel sleeve and flange stand-in',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'pine board',dims:'actual 19 mm · stopped undercut socket',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'router bit stand-in',dims:'prismatic dovetail envelope + round shank',qty:1,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[0,0,P.stock],span:125,theta:-.6,phi:.8}),elevation,elevationBox:'-43 -62 105 87'
  });
})();
