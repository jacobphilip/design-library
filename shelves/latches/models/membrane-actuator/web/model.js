// L1-24 — membrane-covered actuator, waterproof torch button. Vocabulary, not a teardown of any torch.
// A rigid moulded PUSHER sits under an elastomer MEMBRANE whose flange is clamped on the housing collar by a
// bezel ring. The membrane seals the opening at every stroke and is MUTE: it gives no click. The click here is
// a separate bought metal snap DOME on the PCB below — modelled, so clickAt is the dome's snap, not the boot's.
// Stroke 0 at rest; s·T mm of pusher travel: pre-travel g (stem to dome gap), then the dome deflects, snaps at
// `snap` of its travel (drawn at 60 % — illustrative, the real fraction is the dome maker's), then fall-through
// to the flat dome; the over-travel hard stop is the pusher head on the housing wall, never the dome.
// ⚠ Nothing deforms here: the boot's rolling fold and the dome's crown are DRAWN from the stroke, not simulated.
// Dome height is exaggerated (2 mm; real domes travel ~0.2–0.5 mm) so the snap reads. No force is claimed.
// Load −Z: finger → membrane pad → pusher head → stem → dome → PCB; the head-on-wall stop takes the excess.
// Section: every part is a +Y half lathe with drawn cut caps, so the probe stays exact across the open cut.
// Moulding: pusher and bezel open-shut; the housing well is a straight bore; the boot is a second, rubber tool
// (or an over-moulded TPE); the thread between collar and bezel is not drawn. Dome and PCB are bought.
(function () {
  const A=Atlas,P={s:0,clr:.2,g:1.2,hd:2,tk:.3,snap:.6,rd:5.5,rw:20,wall:4,rh:4,rc0:8,rc1:11,hc:4,fl:2,rf0:7.5,
    rpad:5.5,padT:2.5,zp0:5.5,rh0:5,headT:2,rs:3.5,bz0:11.2,bz1:13,bzH:8,lip:8.5,pcbT:1.6,pcbZ:-8.4};
  function derive(p) {
    const c=Math.max(.05,p.clr),domeT=p.hd-p.tk,T=p.g+domeT,xMax=p.zp0-c-p.headT,x=Math.min(p.s*T,xMax);
    const zp=p.zp0-x,headZ1=zp-c,headZ0=headZ1-p.headT,crown0=p.pcbZ+p.hd,tip=crown0+p.g-x;
    const pushed=Math.max(0,x-p.g),snapAt=p.snap*domeT,h=pushed<snapAt?p.hd-pushed:p.tk;
    const contactAt=+(p.g/T).toFixed(2),clickAt=+((p.g+snapAt)/T).toFixed(2),clamped=T>xMax+1e-9;
    return {c,T,x,xMax,zp,headZ0,headZ1,tip,pushed,h,contactAt,clickAt,overlapAt:null,clamped,
      gap:tip-(p.pcbZ+h),stop:headZ0,snapped:pushed>=snapAt,clickReach:p.g+snapAt<=xMax+1e-9};
  }
  function half(prof) {                    // closed [r,z] loop → +Y half lathe plus two drawn cut caps on the y=0 plane
    const cap=sgn=>A.extrude(A.poly(prof.map(([r,z])=>[sgn*r,z])),.05,-.05).rotateX(Math.PI/2);
    return [A.lathe(prof.concat([prof[0]]),64,0,Math.PI),cap(1),cap(-1)];
  }
  function pieces(p,d) {
    const zf=p.hc+p.fl,z0=p.pcbZ,hi=d.h-p.tk;
    const housing=half([[p.rh,-p.wall],[p.rw,-p.wall],[p.rw,0],[p.rc1,0],[p.rc1,p.hc],[p.rc0,p.hc],[p.rc0,0],[p.rh,0]]);
    const bezel=half([[p.bz0,0],[p.bz1,0],[p.bz1,p.bzH],[p.lip,p.bzH],[p.lip,zf],[p.bz0,zf]]);
    const boot=half([[0,d.zp+p.padT],[p.rpad,d.zp+p.padT],[p.rf0,zf],[p.rc1,zf],[p.rc1,p.hc],[p.rf0,p.hc],[p.rpad,d.zp],[0,d.zp]]);
    const pusher=half([[0,d.tip],[p.rs,d.tip],[p.rs,d.headZ0],[p.rh0,d.headZ0],[p.rh0,d.headZ1],[0,d.headZ1]]);
    const dome=half([[0,z0+d.h],[p.rd*.55,z0+p.tk+hi*.7],[p.rd,z0+p.tk],[p.rd,z0],[p.rd*.55,z0+hi*.7],[0,z0+hi]]);
    const pcb=half([[0,z0-p.pcbT],[p.rw,z0-p.pcbT],[p.rw,z0],[0,z0]]);
    return [{part:1,tag:'housing wall + collar / sectioned',geos:housing,at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'bezel ring (clamps the flange)',geos:bezel,at:[0,0,0],explode:[0,0,40]},
      {part:3,tag:'elastomer membrane, fold drawn',geos:boot,at:[0,0,0],explode:[0,0,20]},
      {part:4,tag:'rigid moulded pusher',geos:pusher,at:[0,0,0],stage:1,explode:[[0,0,12],[16,0,0]]},
      {part:5,tag:'bought snap dome, crown drawn',geos:dome,at:[0,0,0],stage:1,explode:[0,0,-8]},
      {part:6,tag:'PCB',geos:pcb,at:[0,0,0],stage:1,explode:[0,0,-14]}];
  }
  function elevation(svg,p,d) {
    const k=280/d.T,X=v=>30+v*k,seg=(a,b,tok,y=90,h=40)=>`<rect x="${X(a)}" y="${y}" width="${Math.max(0,b-a)*k}" height="${h}" fill="var(${tok})"/>`;
    const snapX=p.g+p.snap*(p.hd-p.tk),stopX=Math.min(d.xMax,d.T);
    svg.innerHTML=`${seg(0,p.g,'--p6')}${seg(p.g,snapX,'--p1')}${seg(snapX,d.T,'--p7')}
      <line x1="${X(stopX)}" y1="80" x2="${X(stopX)}" y2="140" stroke="var(--ink)" stroke-width="3"/>
      <line x1="${X(d.x)}" y1="70" x2="${X(d.x)}" y2="150" stroke="var(--p4)" stroke-width="3"/>
      <text x="8" y="16">TRAVEL BUDGET · ${d.T.toFixed(1)} mm total, ${d.x.toFixed(2)} mm now</text>
      <text x="${X(0)}" y="165">pre-travel ${p.g}</text><text x="${X(p.g)}" y="180">dome to snap</text>
      <text x="${X(snapX)}" y="165">fall-through</text><text x="${X(stopX)-30}" y="60">hard stop</text>
      <text x="8" y="215">membrane: mute, sealed throughout · click: the dome, s ${d.clickAt}</text>
      <text x="8" y="243">${p.s<d.contactAt?'stem above dome':d.snapped?'SNAPPED — dome flat, stem falling through':'dome deflecting'}</text>`;
  }
  Atlas.run({title:'Membrane actuator',eyebrow:'design-library / latches / membrane-actuator',
    blurb:'A rigid pusher under a sealing elastomer boot. The boot is mute; the click, if you want one, is a bought dome underneath.',
    meta:[['Row','L1-24'],['Seal','membrane, continuous'],['Click','bought snap dome'],['Force','unknown']],
    how:['Stroke 0 is at rest with the stem a pre-travel gap above the dome crown. The finger presses the boot pad; the pusher head and stem carry the push through the bore to the dome, which deflects, snaps at a set fraction of its travel, then lies flat while the stem falls through to it.',
      'The membrane never opens: its flange is clamped between the collar and the bezel lip, and its fold rolls as the pad moves. It contributes no click and no detent; a torch that clicks has a dome or a tact switch under the boot.',
      'The boot fold and the dome crown are drawn from the stroke, not simulated. The snap fraction is illustrative and the dome height is exaggerated for legibility. No force or dome rating is claimed.',
      'The over-travel stop is the pusher head landing on the housing wall, so a thumb cannot crush the dome. A pre-travel gap larger than the room above the wall makes the head stop before the dome snaps; the readout warns.',
      'Every part is sectioned as a +Y half lathe. The thread between collar and bezel is omitted; assembly is pusher in from above, boot over the collar, bezel down onto the flange.',
      'Print the housing well-up and the bezel lip-down. The boot is a rubber part: a second tool, or over-moulded TPE on the bezel. Dome and PCB are bought.',
      'Housing --p3; pusher --p4; membrane --p5 (there is no catch — the boot takes the slot); bezel --p6; PCB --p7; dome --p1.'],
    public:{title:'Membrane button',eyebrow:'Moraine Works / latches / membrane button',
      blurb:'A sealing rubber boot over a rigid pusher. The boot is silent; the click comes from a dome below.',meta:[['Mechanism','sealed pusher'],['Force','unmeasured']],
      how:['Stroke 0 is at rest. Pressing the boot drives the pusher to a snap dome on the board; the dome snaps at a set fraction of its travel and the stem then falls through to it.',
        'The boot seals at every stroke and clamps under a bezel ring. It gives no click of its own; the dome does.',
        'The fold and the dome shape are drawn from the stroke, not computed. Dome height is exaggerated so the snap reads.',
        'The pusher head stops on the housing wall so the dome is never over-driven. The bezel thread is omitted.']},
    params:P,controls:[{key:'s',label:'Stroke — 0 rest; 1 pressed to the dome',min:0,max:1,step:.01,note:'Pre-travel, dome deflection, snap, fall-through. The head-on-wall stop caps travel if the pre-travel is set too long.',affects:'all'},
      {key:'g',label:'Pre-travel — stem to dome gap',min:.5,max:2.5,step:.1,unit:' mm',note:'Free travel before the stem meets the dome crown.',affects:'all'},
      {key:'snap',label:'Snap point — fraction of dome travel',min:.4,max:.8,step:.05,note:'Where the dome collapses; illustrative, not a dome rating.',affects:'all'},
      {key:'clr',label:'Running clearance',min:.05,max:.35,step:.05,unit:' mm',note:'Drawn gap between the boot pad and the pusher head.',affects:'all'}],derive,
    readouts:(p,d)=>[['Seal','membrane continuous — sealed at every stroke','ok'],
      ['Click',d.clickReach?`dome snap at s ${d.clickAt}; the membrane gives none`:'head hits the wall before the dome snaps','ok'.replace('ok',d.clickReach?'ok':'warn')],
      ['Phase',p.s<d.contactAt?'pre-travel, stem clear of dome':d.snapped?(p.s>=1?'PRESSED — stem on flat dome':'snapped, falling through'):'dome deflecting','ok'],
      ['Stem to dome',d.gap>.005?d.gap.toFixed(2)+' mm gap':'in contact','ok'],
      ['Over-travel to hard stop',d.stop.toFixed(2)+' mm before the head lands on the wall',d.clamped?'warn':'ok'],
      ['Pusher guide clearance',(p.rh-p.rs).toFixed(2)+' mm in the bore','ok'],
      ['Assembly','pusher in from above, boot over the collar, bezel clamps the flange','ok']],
    works: { touch: [['elastomer', 'rigid'], ['bezel', 'elastomer'], ['elastomer', 'housing']], moves: ['elastomer', 'rigid'], stays: ['housing', 'bezel', 'PCB'] },
    parts:[{n:1,name:'Housing wall + collar',tok:'--p3'},{n:2,name:'Bezel ring',tok:'--p6'},
      {n:3,name:'Elastomer membrane',tok:'--p5',opacity:.9},{n:4,name:'Rigid pusher',tok:'--p4'},
      {n:5,name:'Snap dome (bought)',tok:'--p1'},{n:6,name:'PCB (bought)',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[0,0,-1],span:40,theta:-1.3,phi:1.25},elevation,elevationBox:'0 0 350 260'
  });
})();
