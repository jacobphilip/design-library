// L6-08 — elastomer block as a keypad RETURN; silicone-keypad vocabulary, not a teardown of any product.
// A rigid keycap with a central stem and carbon pill rides in a bezel window; two solid rubber blocks under its
// flange stand on the PCB and are the only spring. Press: the blocks shorten and barrel, the pill lands on the pad.
// Load -Z (the finger): keycap flange → block tops → block bottoms → PCB; the hard stop is the pill on the pad, never
// the blocks bottoming. Return: the blocks' own recovery; the bezel rails retain the flange at clr on the way back up.
// Blocks DRAWN deformed: height h0−δ, bonded ends keep r0, a sine barrel whose amplitude is solved so volume is exactly
// conserved (rubber is incompressible). The block never enters the keycap or the PCB: its end faces ARE their faces.
// clickAt null — a block in compression has no snap; a keypad that clicks collapses a web or a dome (L6-06 / L6-07).
// overlapAt null — there is no catch; the only "engagement" is the pill on the pad at s = 1. Shape factor S = D/4h0 =
// 0.17 at defaults; the rate is shape-factor dependent and NOT modelled — no force is claimed. Compression set is the toll.
// Bought: blocks (moulded silicone, no filament substitute), pill, pad (drawn 2 mm thick to be seen), PCB (1.6 mm, as real).
// Section: every part is its +Y half with drawn cut caps, so stem, pill and pad read under the flange and the bezel.
// Moulding: keycap and bezel open-shut, pulled ±Z, no side action; parting lines at the bezel underside and the flange top.
(function () {
  const A=Atlas,P={s:0,clr:.2,h0:9,r0:3,g:2.5,pillR:2.5,pillT:2,stemR:2,padR:2.5,padT:2,fT:3,kH:7,win:16,bT:3,legT:3,
    by:11,pcbT:1.6,M:14};
  function derive(p) {
    const c=Math.max(.05,p.clr),stem0=p.h0-p.pillT-p.padT-p.g,stemL=Math.max(.5,stem0),clamped=stem0<.5;   // stem is what the gap leaves
    const g=p.h0-p.pillT-p.padT-stemL,dMax=g-c,d=p.s*dMax,h=p.h0-d;
    const q=4*p.r0*h/Math.PI,b=h<p.h0-1e-9?(-q+Math.sqrt(q*q-2*h*p.r0*p.r0*(h-p.h0)))/h:0;   // bulge amplitude: volume conserved
    const bx=p.pillR+p.r0+2.5,fx=bx+p.r0,legX=fx+2.5,bezX=legX+p.legT,zf=h,zPillT=zf-stemL,zPill0=zPillT-p.pillT;
    const zBez=p.h0+p.fT+c,kw=p.win-2*c,S=p.r0/(2*p.h0),rMax=p.r0+b,inner=2.5-b;
    return {c,g,stemL,clamped,dMax,d,h,b,bx,fx,legX,bezX,zPill0,zPillT,zf,zBez,kw,S,rMax,inner,clickAt:null,overlapAt:null,
      gap:zPill0-p.padT,comp:100*d/p.h0,r:z=>p.r0+b*Math.sin(Math.PI*z/h)};
  }
  function half(prof) {                    // closed [r,z] loop → +Y half lathe plus two drawn cut caps on y = 0, the section plane
    const cap=sgn=>A.extrude(A.poly(prof.map(([r,z])=>[sgn*r,z])),.05,-.05).rotateX(Math.PI/2);
    return [A.lathe(prof.concat([prof[0]]),48,0,Math.PI),cap(1),cap(-1)];
  }
  function block(p,d,x) {                  // bonded-end bulge: [r,z] profile from the PCB (z 0) to the flange (z h), sectioned like the rest
    const prof=[[0,0]]; for (let i=0;i<=p.M;i++) { const z=d.h*i/p.M; prof.push([d.r(z),z]); } prof.push([0,d.h]);
    return half(prof).map(g=>g.translate(x,0,0));
  }
  const disc=(R,z0,z1)=>half([[0,z0],[R,z0],[R,z1],[0,z1]]);
  function pieces(p,d) {                   // boxes are emitted from y = 0 outward: the -Y half of everything is the cut
    const c=A.cube,W=p.win/2,B=p.by,zk=d.zf+p.fT;
    const bezel=[c(2*d.bezX,B-W,p.bT,-d.bezX,W,d.zBez),c(d.bezX-W,W,p.bT,-d.bezX,0,d.zBez),c(d.bezX-W,W,p.bT,W,0,d.zBez),
      c(p.legT,B,d.zBez,d.legX,0,0),c(p.legT,B,d.zBez,-d.bezX,0,0)];
    const key=[c(2*d.fx,d.fx,p.fT,-d.fx,0,d.zf),c(d.kw,d.kw/2,p.kH,-d.kw/2,0,zk)].concat(disc(p.stemR,d.zPillT,d.zf));
    return [{part:1,tag:'bezel frame with key window, on two end legs / sectioned',geos:bezel,at:[0,0,0],explode:[0,0,30]},
      {part:2,tag:'keycap + flange + stem (the plunger)',geos:key,at:[0,0,0],explode:[0,0,12]},
      {part:3,tag:'carbon pill under the stem (the catch)',geos:disc(p.pillR,d.zPill0,d.zPillT),at:[0,0,0],explode:[0,10,0]},
      {part:4,tag:'contact pad (keeper)',geos:disc(p.padR,0,p.padT),at:[0,0,0],explode:[0,0,3]},
      {part:5,tag:'left block — bulge drawn from the stroke',geos:block(p,d,-d.bx),at:[0,0,0],explode:[0,0,6]},
      {part:5,tag:'right block — bulge drawn from the stroke',geos:block(p,d,d.bx),at:[0,0,0],explode:[0,0,6]},
      {part:6,tag:'PCB (bought)',geos:[c(2*d.bezX+4,B,p.pcbT,-d.bezX-2,0,-p.pcbT)],at:[0,0,0],explode:[0,0,-8]}];
  }
  function elevation(svg,p,d) {
    const k=8,X=x=>180+x*k,Y=z=>250-z*k,R=(x0,x1,z0,z1,tok)=>`<rect x="${X(x0)}" y="${Y(z1)}" width="${(x1-x0)*k}" height="${(z1-z0)*k}" fill="var(${tok})"/>`;
    const barrel=x=>{ const up=[],dn=[]; for (let i=0;i<=p.M;i++) { const z=d.h*i/p.M,r=d.r(z); up.push(`${X(x-r)} ${Y(z)}`); dn.unshift(`${X(x+r)} ${Y(z)}`); }
      return `<path d="M${up.join(' L')} L${dn.join(' L')} Z" fill="var(--p1)"/>`; };
    const W=p.win/2,zk=d.zf+p.fT,ax=X(0),ay=Y(zk+p.kH)-40;
    svg.innerHTML=`${R(-d.bezX-2,d.bezX+2,-p.pcbT,0,'--p7')}${R(-p.padR,p.padR,0,p.padT,'--p6')}${barrel(-d.bx)}${barrel(d.bx)}
      ${R(-p.pillR,p.pillR,d.zPill0,d.zPillT,'--p5')}${R(-p.stemR,p.stemR,d.zPillT,d.zf,'--p4')}${R(-d.fx,d.fx,d.zf,zk,'--p4')}${R(-d.kw/2,d.kw/2,zk,zk+p.kH,'--p4')}
      ${R(-d.bezX,-W,d.zBez,d.zBez+p.bT,'--p3')}${R(W,d.bezX,d.zBez,d.zBez+p.bT,'--p3')}${R(-d.bezX,-d.legX,0,d.zBez,'--p3')}${R(d.legX,d.bezX,0,d.zBez,'--p3')}
      <line x1="${ax}" y1="${ay-30}" x2="${ax}" y2="${ay}" stroke="var(--ink)" stroke-width="3"/><polygon points="${ax-6},${ay} ${ax+6},${ay} ${ax},${ay+10}" fill="var(--ink)"/>
      <text x="8" y="16">SECTION at y = 0 · stroke ${p.s.toFixed(2)} · keycap down ${d.d.toFixed(2)} mm of ${d.dMax.toFixed(2)}</text>
      <text x="${ax+12}" y="${ay-12}">finger, −Z</text>
      <text x="8" y="${Y(-p.pcbT)+22}">blocks ${d.h.toFixed(2)} mm tall (${d.comp.toFixed(0)} % compression), barrel +${d.b.toFixed(2)} mm, volume conserved</text>
      <text x="8" y="${Y(-p.pcbT)+40}">${d.gap>.005?`pill ${d.gap.toFixed(2)} mm above the pad — open`:'pill ON the pad — hard stop, contact made'}</text>`;
  }
  Atlas.run({title:'Elastomer block key',eyebrow:'design-library / latches / elastomer-block-key',
    blurb:'A rigid keycap on two solid rubber blocks. Press and the blocks shorten and barrel until the pill meets the pad; let go and the rubber alone brings the key back.',
    meta:[['Row','L6-08'],['Return','two elastomer blocks, bought'],['Click','none — by design'],['Force','unknown — shape-factor dependent']],
    how:['Stroke 0 is at rest: the blocks stand at free height between the keycap flange and the PCB with no preload, the flange sits a clearance under the bezel rails that keep the key in, and the pill hangs a gap above the pad. The finger pushes the cap; the flange squeezes the blocks; the pill lands on the pad at full stroke and that is the hard stop.',
      'The blocks are the whole return. They are drawn shorter and fatter from the same stroke number that moves the key: bonded ends stay at the free radius, the middle barrels, and the barrel height is solved so the volume is exactly conserved, because rubber does not compress, it displaces. No block face ever enters the keycap or the board — they share faces.',
      'Rate is not a spring constant here. A bonded block\'s stiffness climbs steeply with its shape factor S = D/4h (0.17 at defaults) — squat blocks are stiff, tall ones soft — and with the compound. None of that is modelled and no force is claimed. What a year does is compression set: the block returns a little less each time, the key sits lower, the pill gap closes.',
      'There is no click. A solid block in compression has no snap-through; the keypad that clicks collapses a moulded web or carries a dome (L6-06, L6-07). This is the silent control of the section.',
      'Every part is drawn as its +Y half so the stem, pill and pad read under the flange; the cut plane is the elevation. Keycap and bezel print cap-up and plate-down respectively, with the window and legs needing no support. The blocks are bought: moulded silicone in a durometer you pick for the feel; there is no filament that does this job. The pad is drawn 2 mm thick to be seen; a real one is copper foil.',
      'Bezel --p3; keycap with flange and stem --p4; pill --p5 (it is the part that lands); pad --p6 (what it lands on); blocks --p1 because they are the spring; PCB --p7.'],
    public:{title:'Rubber block key',eyebrow:'Moraine Works / latches / rubber block key',
      blurb:'A rigid key on two solid rubber blocks. Press and the blocks shorten and bulge until the pill meets the pad; let go and the rubber alone returns it.',meta:[['Mechanism','elastomer in compression'],['Click','none by design'],['Force','unmeasured']],
      how:['At rest the blocks stand at free height with no preload, the flange sits just under the bezel rails that retain the key, and the pill hangs above the pad. Pressing squeezes the blocks; the pill on the pad is the stop.',
        'The blocks are drawn shorter and barrelled from the stroke, with their volume held constant, because rubber displaces rather than compresses. Their ends stay bonded to the key and the board.',
        'Stiffness depends on the block\'s proportions and compound and is not modelled. Over years the rubber takes a set and the key sits lower.',
        'Nothing clicks: a solid block has no snap. Keypads that click collapse a web or carry a dome instead. The model is cut down its middle so the stem and contacts show.']},
    params:P,controls:[{key:'s',label:'Stroke — 0 rest; 1 pill on the pad',min:0,max:1,step:.01,note:'Key descends, blocks shorten and barrel, the pill closes on the pad.',affects:'all'},
      {key:'h0',label:'Block free height',min:6,max:10,step:.5,unit:' mm',note:'Taller blocks: lower shape factor, softer; the same travel is a smaller strain.',affects:'all'},
      {key:'r0',label:'Block radius',min:2,max:4,step:.25,unit:' mm',note:'Fatter blocks: higher shape factor, stiffer; more barrel to fit between stem and leg.',affects:'all'},
      {key:'g',label:'Pill gap — the travel',min:1.5,max:3.5,step:.25,unit:' mm',note:'Pill to pad at rest; the blocks compress by this less one clearance. The stem takes up the rest of the block height.',affects:'all'},
      {key:'clr',label:'Running clearance',min:.05,max:.35,step:.05,unit:' mm',note:'Cap in the window, flange under the rails, pill above the pad at full stroke.',affects:'all'}],derive,
    readouts:(p,d)=>[['Click','no click — by design: a block in compression has no snap; the return is silent','ok'],
      ['Compression',`${d.comp.toFixed(0)} % — blocks ${d.h.toFixed(2)} mm of ${p.h0} mm free height`,d.comp>35?'warn':'ok'],
      ['Barrel',`+${d.b.toFixed(2)} mm at mid-height, ends bonded at ${p.r0} mm; volume held at 100 %`,'ok'],
      ['Bulge room',d.inner>0?`${d.inner.toFixed(2)} mm before the barrel touches the stem or the leg`:'BULGE CLASH — barrel meets the stem or the leg',d.inner>0?'ok':'warn'],
      ['Shape factor',`S = D/4h0 = ${d.S.toFixed(2)} — stiffness rises steeply with S; rate not modelled, force unknown`,'ok'],
      ['Contact',d.gap>.005?`pill ${d.gap.toFixed(2)} mm above the pad`:'pill ON the pad — hard stop; contact made','ok'],
      ['Travel',d.clamped?`CLAMPED to ${d.g.toFixed(2)} mm — the stem has no length left under a ${p.h0} mm block; raise the blocks or shorten the pill`:`${d.dMax.toFixed(2)} mm to the pad (gap ${d.g.toFixed(2)} less one clearance); stem ${d.stemL.toFixed(1)} mm`,d.clamped?'warn':'ok'],
      ['Retention',`flange ${d.c.toFixed(2)} mm under the bezel rails at rest; cap ${d.c.toFixed(2)} mm per side in the window`,'ok']],
    works:{touch:[['left block','keycap'],['right block','pcb'],['keycap','bezel'],{a:'carbon pill',b:'contact pad',s:1}],moves:['keycap','carbon pill'],stays:['bezel','pcb','contact pad']},
    parts:[{n:1,name:'Bezel frame',tok:'--p3'},{n:2,name:'Keycap + flange + stem',tok:'--p4'},{n:3,name:'Carbon pill (bought)',tok:'--p5'},
      {n:4,name:'Contact pad (bought)',tok:'--p6'},{n:5,name:'Elastomer blocks (bought)',tok:'--p1',qty:2},{n:6,name:'PCB (bought)',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'coupon mm',...x})),
    pieces,view:{center:[0,0,7],span:46,theta:-1.15,phi:1.2},elevation,elevationBox:'0 0 360 300'
  });
})();
