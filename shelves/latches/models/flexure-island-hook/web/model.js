// L2-19 — rigid hook on a flexure island; Makita/DeWalt/Milwaukee slide-pack vocabulary.
// Choice: C-channel wall coupon, two side slots joined across the free end; integral return.
// Load +X: keeper's right face bears on the hook's LEFT vertical retention shoulder.
// Press island inward (-Z); hook stays rigid and clears below the stationary keeper.
// The tip is rotated about the island root; a real beam curves, and this angle is the chord.
// The root joins the wall across its full thickness; there is no pin or separate hook.
// Slots are genuine through-gaps in the web; +Z returns give the wall thickness.
// Defaults: clr .20 mm, slots 3.40 mm, overlapAt .58 release; full release margin 3.69 mm.
// clickAt null: no L5-14 striker/seat is fitted; rebound alone does not define a click.
// Choice: relaxed seated island, no invented preload or force; Open lifts only the keeper.
// Mould: side action N, +/-Z draw through slots; PL at wall rim, hook land in upper half.
// Keep weld lines off the flexure root (L7-08); draft/shutoff qualification is not modelled.
(function () {
  const A=Atlas, P={s:0,open:0,clr:.2,len:34,w:14,t:2,root:12,frame:6,slot:3,
    hookX:24,hookL:8,hookW:8,hookH:6,crest:2,rampToe:1,
    keeperL:8,keeperH:3,keeperZ:3,angle:20};
  function derive(p) {
    const a=p.angle*Math.PI/180, theta=a*p.s, top=p.t+p.hookH;
    const overlapAt=(Math.atan2(top,p.hookX)-Math.asin(p.keeperZ/Math.hypot(p.hookX,top)))/a;
    const hookTop=top*Math.cos(theta)-p.hookX*Math.sin(theta);
    const gap=p.slot+2*p.clr, end=p.len+gap, outer=p.w/2+gap+p.frame;
    return {theta,overlapAt,clickAt:null,hookTop,clearance:p.keeperZ-hookTop,gap,end,outer,
      keeperX:p.hookX-p.clr-p.keeperL,keeperW:p.hookW+2*p.clr,
      engagement:Math.max(0,Math.min(hookTop,p.keeperZ+p.keeperH)-p.keeperZ)};
  }
  const hookProfile=p=>[[p.hookX,p.t],[p.hookX+p.hookL,p.t],
    [p.hookX+p.hookL,p.t+p.rampToe],[p.hookX+p.crest,p.t+p.hookH],[p.hookX,p.t+p.hookH]];
  function wallBoxes(p,d) {
    const z=p.root,t=p.t,F=p.frame,e=d.end,o=d.outer,g=d.gap,hw=p.w/2;
    return [[F,2*o,t,-F,-o,z],[e+F,F,t,0,hw+g,z],[e+F,F,t,0,-o,z],[F,p.w+2*g,t,e,-hw-g,z],
      [e+2*F,F,F,-F,o-F,z+t],[e+2*F,F,F,-F,-o,z+t],[F,2*o-2*F,F,-F,-o+F,z+t]];
  }
  function pieces(p,d) {
    const rotate=g=>g.rotateY(d.theta).translate(0,0,p.root);
    const hook=A.extrude(A.poly(hookProfile(p)),p.hookW,0)
      .rotateX(Math.PI/2).translate(0,p.hookW/2,0);
    return [{part:1,tag:'housing / two slots and free-end opening',geos:wallBoxes(p,d).map(b=>A.cube(...b)),at:[0,0,0],explode:[0,0,0], },
      {part:2,tag:'integral compliant wall island',geos:[rotate(A.cube(p.len,p.w,p.t,0,-p.w/2,0))],at:[0,0,0],
        explode:[[0,0,-(p.t+p.frame)],[0,-(d.outer+p.w/2+p.frame),0]], },
      {part:3,tag:'integral rigid shoulder and entry ramp',geos:[rotate(hook)],at:[0,0,0],jump:true,
        explode:[[0,0,p.len*Math.sin(d.theta)+p.t+p.hookH+p.frame],[0,d.outer+p.hookW/2+p.frame,0]], },
      {part:4,tag:'keeper rib / withdrawal +X',geos:[A.cube(p.keeperL,d.keeperW,p.keeperH,
        d.keeperX,-d.keeperW/2,p.root+p.keeperZ)],at:[0,0,p.open],explode:[0,0,p.t+p.hookH+p.keeperH+p.frame], }];
  }
  function elevation(svg,p,d) {
    const k=4, X=x=>36+k*x, Z=z=>230-k*z, Y=y=>100-k*y;
    const poly=(pts,tok,project)=>`<polygon points="${pts.map(project).map(v=>v.join(',')).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    const rot=([x,z])=>[x*Math.cos(d.theta)+z*Math.sin(d.theta),p.root-x*Math.sin(d.theta)+z*Math.cos(d.theta)];
    const section=pts=>pts.map(rot);
    let out='<text x="12" y="16">PLAN · two slots join across the free end</text>';
    wallBoxes(p,d).slice(0,4).forEach(([w,h,t,x,y])=>{out+=poly(rect(x,y,w,h),'--p3',([x,y])=>[X(x),Y(y)]);});
    out+=poly([[0,-p.w/2],[p.len*Math.cos(d.theta),-p.w/2],
      [p.len*Math.cos(d.theta),p.w/2],[0,p.w/2]],'--p4',([x,y])=>[X(x),Y(y)]);
    const hx=hookProfile(p).map(rot).map(v=>v[0]), x0=Math.min(...hx), x1=Math.max(...hx);
    out+=poly(rect(x0,-p.hookW/2,x1-x0,p.hookW),'--p5',([x,y])=>[X(x),Y(y)]);
    out+=poly(rect(d.keeperX,-d.keeperW/2,p.keeperL,d.keeperW),'--p6',([x,y])=>[X(x),Y(y)]);
    out+='<text x="12" y="184">SECTION · press ↓ −Z · keeper load → +X</text>';
    for(const x of [-p.frame,d.end]) out+=poly(rect(x,p.root,p.frame,p.t),'--p3',([x,z])=>[X(x),Z(z)+75]);
    out+=poly(rect(-p.frame,p.root+p.t,p.frame,p.frame),'--p3',([x,z])=>[X(x),Z(z)+75]);
    out+=poly(section(rect(0,0,p.len,p.t)),'--p4',([x,z])=>[X(x),Z(z)+75]);
    out+=poly(section(hookProfile(p)),'--p5',([x,z])=>[X(x),Z(z)+75]);
    out+=poly(rect(d.keeperX,p.root+p.keeperZ+p.open,p.keeperL,p.keeperH),'--p6',([x,z])=>[X(x),Z(z)+75]);
    out+=`<text x="12" y="316">${d.engagement>0?'HOLDING':'CLEAR'} · tip gap ${d.clearance.toFixed(2)} mm</text>`;
    svg.innerHTML=out;
  }
  Atlas.run({title:'Flexure island hook',eyebrow:'design-library / latches / flexure-island-hook',
    blurb:'A rigid hook rides a broad island freed from the housing wall on three sides. Press the island inward to release the keeper.',
    meta:[['Row','L2-19'],['Force','unknown'],['Scale','chosen coupon']],
    how:['The keeper withdraws along +X; its right face meets the hook’s vertical left shoulder. The opposite ramp is the insertion lead-in.',
      'Two long through-slots join at the free end. The remaining full-thickness root connects the compliant island to the surrounding housing wall.',
      'The housing coupon is a C-channel: the slotted web is the same thickness as the island, and the +Z returns give the wall its visible thickness.',
      'Stroke presses the island inward. Rotation about its wall root approximates bending; the hook does not bend. Open lifts only the separate keeper for inspection.',
      'This coupon uses the island for return and sits relaxed. No separate L5-14 striker or return seat is fitted, so no timed click or preload is claimed.',
      'Print the housing underside on the bed with the island length in the bed plane. Watch root fatigue and layer cracks; qualify material and life on a coupon.',
      'Housing --p3 Overture red PETG; island --p4 and rigid hook --p5 Overture white PETG are regions of that same moulding. Keeper --p6 Overture green PETG is separate.'],
    public:{title:'Rigid hook on a flexure island',eyebrow:'Moraine Works / latches / flexure island hook',
      blurb:'Two slots place the compliance in the housing wall while the holding hook stays rigid.',
      meta:[['Mechanism','slotted wall island'],['Force','unmeasured']],
      how:['The keeper bears against a vertical shoulder. Pressing the island inward lowers the rigid hook out of its path.',
        'The housing, island and hook are one moulding. Only the keeper is a separate piece; the inspection control lifts it away.',
        'Two through-slots free the island on three sides. The wall is a C-channel so those slots are openings through a thickness, not a flat stencil.',
        'Rotation represents the chord of a bending island. The seated island is relaxed; this coupon has no separate striker or defined click event.',
        'Print the housing underside on the bed and inspect the island root for layer cracks. Keep mould weld lines away from that root.']},
    params:P,controls:[{key:'s',label:'Stroke',min:0,max:1,step:.01,note:'Press the wall island inward until the rigid hook clears below the keeper.',affects:'all'},
      {key:'open',label:'Open — view only',min:0,max:14,step:1,unit:' mm',note:'Lift the separate keeper to inspect the island; housing regions stay joined.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Shoulder running gap and additional allowance at each slot face.',affects:'all'},
      {key:'angle',label:'Island chord angle',min:18,max:24,step:1,unit:'°',note:'Inward tip travel represented by root rotation, not a mechanical hinge.',affects:'all'}],derive,
    readouts:(p,d)=>[['Click vs overlap',`no click — by design; overlap lost at ${d.overlapAt.toFixed(3)}`,'ok'],
      ['Return sound','No striker/seat; rebound is not a timed CLICK',''],
      ['Vertical engagement',d.engagement.toFixed(2)+' mm',p.s===0&&d.engagement<=0?'warn':'ok'],
      ['Release margin',d.clearance.toFixed(2)+' mm',p.s===1&&d.clearance<=p.clr?'warn':'ok'],
      ['Shoulder gap',p.clr.toFixed(2)+' mm','ok'],['Through-slot width',d.gap.toFixed(2)+' mm','ok'],
      ['Root / surrounding wall',`${p.w.toFixed(1)} × ${p.t.toFixed(1)} / ${p.frame.toFixed(1)} mm C-channel`,'ok'],
      ['Strain location','wall island; force unknown','']],
    works: { touch: [['shoulder', 'keeper']], moves: ['compliant', 'shoulder'], stays: ['housing', 'keeper'] },
    parts:[{n:1,name:'Housing wall — integral region',tok:'--p3'},
      {n:2,name:'Compliant island / actuator — integral region',tok:'--p4'},
      {n:3,name:'Rigid hook — integral region',tok:'--p5'},
      {n:4,name:'Keeper rib',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),
    pieces,view:{center:[18,0,14],span:72,theta:-.85,phi:.72},elevation,elevationBox:'0 0 255 330'
  });
})();
