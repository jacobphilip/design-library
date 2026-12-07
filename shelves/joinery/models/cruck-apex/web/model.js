// A6-28 · Cruck apex · INDEX ☑ (VAG apex types, session 2026-09-24, not re-checked). Picture: reference/timber-framing/Cruck-framing.jpg (Leigh Court barn).
// Two blades 150×250 meet at the pitch through X = (0,0). `apex` choice: CROSSED — halved where they cross (the rhombus), tips run on past to form
// the V, one peg through the halving; YOKE — heads plumb-cut at the centreline and truncated flat, a stub tenon each, a yoke dropped over them with
// a V notch on top, two pegs. Ridge purlin: a rhombus whose faces are cut to the blade angle so it beds in the crotch at any pitch (a square set
// diagonally at 45°); seated, not fixed. Cruck blades are steep: rise 9–18, default 12 — the 9/12 truss default is this slider's floor.
// Load: each blade's thrust toward the other is taken on the halving's shoulders (crossed) or on the butt face, the yoke's tenons holding the heads
// together (yoke); the ridge's weight −z goes into the V faces. Halving cheeks 2·clr apart, shoulders and seats 0, tenon cheeks and bores clr.
// Dimension controls (rebuild): apex, stock, rise, ridge, clr. Motion, view-only: open. Explode: pegs −y (0), ridge +z (1), right blade +y out of
// the halving (2) · yoke: pegs (0), ridge (1), yoke +z (2), right blade +x off the butt (3).
// Print blades on a side face, ridge on a face, yoke on its back, pegs lengthwise. GAP: chisels and a mallet are not recorded; no 6x timber — a purchase.
(function () {
  const A=Atlas,P={stock:20,blade_d:1.25,blade_l:2.6,ridge:.6,ridge_l:2.5,tip:.2,head_z:.2,yoke_h:1,yoke_end:.25,tw:.5,tx:.4,tt:.3,peg:.15,peg_proud:.2,rise:12,apex:0,clr:.2,open:0};
  const xz=(pts,y,Y,holes=[])=>{const q=A.poly(pts);for(const h of holes)q.holes.push(A.poly(h));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const sq=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]];
  function derive(P){
    const s=P.stock,c=P.clr,d=s*P.blade_d,h=d/2,w=s/2,L=s*P.blade_l,r=s*P.ridge,al=Math.atan2(P.rise,12),ca=Math.cos(al),sa=Math.sin(al),ta=sa/ca;
    const V0=h/ca,E=(t,v,m)=>[m*(t*ca-v*sa),t*sa+v*ca],t1=-h*ta,t2=-h/ta,t3=h/ta,t4=h*ta,e=t4+r+s*P.tip;   // blade frame: t along, v across; m = ±1 mirrors
    const tx=s*P.tx/2,tt=s*P.tt,tw=s*P.tw/2,p=s*P.peg,rb=p/2+c,zt=s*P.head_z,yh=s*P.yoke_h,nd=r*sa+s*.03,nw=nd/ta,xb=(zt-V0)/ta,xc=xb/2,Ly=-xb+s*P.yoke_end;
    const z0=P.apex?zt+yh-nd:V0,ridge=[[0,z0],[r*ca,z0+r*sa],[0,z0+2*r*sa],[-r*ca,z0+r*sa]];
    const shaft=m=>[E(-L,-h,m),E(t1,-h,m),E(t2,h,m),E(-L,h,m)],half=m=>[E(t1,-h,m),E(t3,-h,m),E(t4,h,m),E(t2,h,m)],tip=m=>[E(t3,-h,m),E(e,-h,m),E(e,h,m),E(t4,h,m)];
    const head=m=>[E(-L,-h,m),[0,-V0],[0,zt],[m*xb,zt],E(-L,h,m)],vt=(x,za,zb)=>[[x-tx,za],[x+tx,za],[x+tx,zb],[x-tx,zb]];
    const mort=x=>[[x-tx-c,zt],[x-tx-c,zt+tt+c],[x+tx+c,zt+tt+c],[x+tx+c,zt]];
    const yoke=[[-Ly,zt],[Ly,zt],[Ly,zt+yh],[nw,zt+yh],[0,zt+yh-nd],[-nw,zt+yh],[-Ly,zt+yh]],yokeStrip=[[-Ly,zt],...mort(xc),...mort(-xc),[Ly,zt],...yoke.slice(2)];
    const pegs=P.apex?[[xc,zt+tt/2],[-xc,zt+tt/2]]:[[0,0]];
    return {s,c,d,h,w,L,r,al,ca,sa,V0,E,t4,e,tx,tt,tw,p,rb,zt,yh,nd,xb,xc,Ly,z0,ridge,shaft,half,tip,head,vt,yoke,yokeStrip,pegs,
      crotch:180-2*al*180/Math.PI,seat:e-t4-r,yokeWood:yh-nd-tt-c,between:-xb-2*(tx+c),top:-xb,cheek:w-c};
  }
  function pieces(P,D){
    const {s,c,w,tw,tt,p,rb,zt,ridge,shaft,half,tip,head,vt,yoke,yokeStrip,pegs,xc}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const rl=s*P.ridge_l/2,y0=-w-s*P.peg_proud,y1=w+s*P.peg_proud,pegEx=[0,-2.5*s,0],pat=[0,-P.open,0];
    if(!P.apex){
      const exR=[0,2*w+s,0];
      pc(1,'left blade shaft',[xz(shaft(1),-w,w)]);pc(1,'left blade half cheek',[xz(half(1),-w,-c,[sq(0,0,rb)])]);pc(1,'left blade tip',[xz(tip(1),-w,w)]);
      pc(2,'right blade shaft',[xz(shaft(-1),-w,w)],2,exR);pc(2,'right blade half cheek',[xz(half(-1),c,w,[sq(0,0,rb)])],2,exR);pc(2,'right blade tip',[xz(tip(-1),-w,w)],2,exR);
      pc(3,'ridge purlin',[xz(ridge,-rl,rl)],1,[0,0,1.5*s]);
      pc(5,'crossing peg',[xz(sq(0,0,p/2),y0,y1)],0,pegEx,pat);
    } else {
      const exR=[s,0,0],exY=[0,0,1.2*s],bores=pegs.map(q=>sq(q[0],q[1],rb));
      pc(1,'left blade head',[xz(head(1),-w,w)]);pc(1,'left head tenon',[xz(vt(xc,zt,zt+tt),-tw,tw,[bores[0]])]);
      pc(2,'right blade head',[xz(head(-1),-w,w)],3,exR);pc(2,'right head tenon',[xz(vt(-xc,zt,zt+tt),-tw,tw,[bores[1]])],3,exR);
      pc(3,'ridge purlin',[xz(ridge,-rl,rl)],1,[0,0,2.5*s]);
      pc(4,'yoke left cheek',[xz(yoke,-w,-tw-c,bores)],2,exY);pc(4,'yoke right cheek',[xz(yoke,tw+c,w,bores)],2,exY);pc(4,'yoke mortised strip',[xz(yokeStrip,-tw-c,tw+c)],2,exY);
      pegs.forEach((q,k)=>pc(5,['yoke peg left','yoke peg right'][k],[xz(sq(q[0],q[1],p/2),y0,y1)],0,pegEx,pat));
    }
    return out;
  }
  function elevation(svg,P,D){
    const {s,h,L,r,ca,sa,V0,E,p,zt,yh,ridge,shaft,half,tip,head,vt,yokeStrip,pegs,xc,tt}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const top=V0+2*r*sa+(P.apex?yh+zt:0)+12;svg.setAttribute('viewBox',`${-L*ca-10} ${-top} ${2*L*ca+20} ${L*sa+h+top+12}`);
    if(!P.apex){poly(shaft(1),'--p3');poly(half(1),'--p3');poly(tip(1),'--p3');poly(shaft(-1),'--p4');poly(tip(-1),'--p4');}
    else{poly(head(1),'--p3');poly(vt(xc,zt,zt+tt),'--p3');poly(head(-1),'--p4');poly(vt(-xc,zt,zt+tt),'--p4');poly(yokeStrip,'--p6');}
    poly(ridge,'--p5');pegs.forEach(q=>poly(sq(q[0],q[1],p/2),'--p1'));
    const a=E(-L+4,-h-6,1),b=E(-L+16,-h-6,1),a2=E(-L+4,-h-6,-1),b2=E(-L+16,-h-6,-1);
    o.push(`<path d="M${a[0]},${-a[1]}L${b[0]},${-b[1]} M${a2[0]},${-a2[1]}L${b2[0]},${-b2[1]} M0,${-top+2}v8m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    o.push(`<text x="${-L*ca-8}" y="${L*sa+h+8}" font-size="3">Section · blade thrust along each blade into the ${P.apex?'butt and yoke':'halving shoulders'} · ridge weight ↓</text>`);svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Cruck apex',eyebrow:'design-library / joinery / cruck-apex',
    blurb:'Two cruck blades meet at the ridge: crossed and halved with the ridge purlin in the V of their tips, or truncated under a yoke with the ridge in a notch on it. The purlin only sits.',
    meta:[['Index','A6-28'],['Name','☑ VAG apex types, not re-checked'],['Timber','6x: blades 150×250']],
    how:['Each blade pushes along its length toward the other. Crossed, that push lands on the halving’s shoulders — the notch walls that run along the other blade — and the two blades hold each other up. Under a yoke, the plumb-cut heads butt on the centreline and the yoke’s two tenons stop them spreading. The ridge only bears its weight down into the crotch.',
      'Crossed: lay the halved blades together, pin the crossing, drop the ridge into the V. Yoke: stand the heads, drop the yoke over both stub tenons, peg them, drop the ridge into the yoke’s notch. Explode runs it backwards.',
      'The ridge is cut to the blade angle so its two lower faces bed on the V at any pitch; at 45° that is the square purlin set diagonally that the old crucks show. Cruck blades are steep, so the pitch slider floors at 9 in 12 and defaults to 12.',
      'GAP: chisels and a mallet are not recorded, and no 6x timber is — a purchase. In pine the halving leaves each blade at half thickness over the rhombus: cut the shoulders square to the other blade or they bear on a sliver. In PETG lay the blades on a side face so the halving’s shoulders are not layer lines.',
      'Left blade --p3 Overture red PETG; right blade --p4 Overture white; ridge --p5 Overture green; yoke --p6 Anycubic translucent purple; pegs --p1 Overture black. Two blade colours show which half is whose at the crossing.'],
    public:{title:'Cruck apex',eyebrow:'Moraine Works / joinery / cruck apex',
      blurb:'Where two cruck blades meet at the top of the frame: crossed and halved, or cut off under a yoke. Either way the ridge purlin just sits in the crotch.',
      meta:[['Joint','A6-28'],['Types','crossed · yoke'],['Pitch','rise in 12, steep']],
      how:['Each blade pushes along itself toward the other, and the apex has to take that push. Crossed, it lands on the shoulders of the halving; under a yoke, the plumb-cut heads butt and the yoke’s tenons keep them from spreading. The ridge purlin only rests its weight in the crotch.',
        'Crossed: the halved blades go together face to face, a peg pins the crossing, the ridge drops into the V. Yoke: the yoke drops over a stub tenon on each head, two pegs hold it, the ridge drops into the notch on top.',
        'The ridge is cut so its two lower faces match the blade angle; at a 45° pitch it is the square purlin set on the diagonal seen in old cruck barns.',
        'Cruck roofs are steep, so the pitch slider starts at 9 in 12 and defaults to 12 in 12. The apex types follow the standard cruck typology and have not been re-checked against a measured example.',
        'Print the blades on a side face so the halving’s shoulders are not made of layer lines; the ridge on a face; pegs lengthwise. Colours separate the two blades, the ridge, the yoke and the pegs.']},
    params:P,controls:[
      {type:'choice',key:'apex',label:'Apex',options:[{label:'Crossed',set:{apex:0}},{label:'Yoke',set:{apex:1}}],note:'Crossed and halved blades, or truncated heads under a yoke.',affects:'all'},
      {key:'stock',label:'Blade width (150 mm at 20)',min:18,max:24,step:1,unit:' mm',note:'Scales every timber; 20 mm stands for 150 mm.',affects:'all'},
      {key:'rise',label:'Pitch, rise in 12',min:9,max:18,step:1,note:'The blade angle at the apex; the crotch closes as the roof steepens and the ridge is recut to match.',affects:'all'},
      {key:'ridge',label:'Ridge side / stock',min:.4,max:.8,step:.05,note:'Size of the ridge purlin; the tips and the yoke notch grow to seat it.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Halving cheeks, tenon cheeks and peg bores; shoulders and seats stay at zero.',affects:'all'},
      {key:'open',label:'Withdraw pegs — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves the pegs out along their axis; every timber stays seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-84 -60 168 120',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Blade angle',(D.al*180/Math.PI).toFixed(1)+'° from level'],['Crotch included angle',D.crotch.toFixed(0)+'°'],
      ...(P.apex?[['Yoke wood between notch and mortises',D.yokeWood.toFixed(1)+' mm',D.yokeWood<2?'warn':'ok'],['Yoke wood between the two mortises',D.between.toFixed(1)+' mm',D.between<2?'warn':'ok'],
        ['Head top width',D.top.toFixed(1)+' mm',D.top<2*D.tx+2?'warn':'ok'],['Assembly','yoke ↓ over both tenons; pegs →; ridge ↓']]
      :[['Blade left at the halving',D.cheek.toFixed(1)+' mm',D.cheek<3?'warn':'ok'],['Tip beyond the ridge seat',D.seat.toFixed(1)+' mm',D.seat<1?'warn':'ok'],['Assembly','blades face to face; peg →; ridge ↓']])],
    works:{touch:[['right blade shaft','left blade half cheek'],['left blade shaft','right blade half cheek'],['right blade tip','left blade half cheek'],['left blade tip','right blade half cheek'],
      ['ridge purlin','left blade tip'],['ridge purlin','right blade tip'],['crossing peg','left blade half cheek'],['crossing peg','right blade half cheek']]},
    parts:[{n:1,name:'left blade',tok:'--p3',qty:1,status:'design'},{n:2,name:'right blade',tok:'--p4',qty:1,status:'design'},{n:3,name:'ridge purlin',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'yoke (yoke apex only)',tok:'--p6',qty:1,status:'design'},{n:5,name:'pegs (one crossed, two yoke)',tok:'--p1',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,0],span:.8*Math.hypot(2*D.L*D.ca,2*D.w,D.L*D.sa+D.V0+2*D.r*D.sa+D.yh),theta:-1.1,phi:1.15})
  });
})();
