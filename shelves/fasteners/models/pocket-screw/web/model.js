// F5-07 — Pocket screw: Kreg-style 15° pocket in 23/32 ACX (18.26 mm), 1-1/4 in (31.75 mm) fine-thread pocket screw, #2 square drive.
// Joinery A2-20 is the JOINT (fastener + butt); this page is the fastener and its two tools. The jig is a tool, so it is a part.
// Numbers: 15° from research/libraries-2026-09-24.md §A (Wikipedia). ⚠ Kreg's length chart was NOT fetched — lengths are parameters;
// 31.75 is the INDEX row's call for 3/4 ply. ⚠ Not in the research, assumed here: 3/8 in (9.525) bit body, Ø3.6 pilot tip, 12 mm
// step-to-tip, Ø7.5 washer head, 2.8 A/F square, Ø3.0 root envelope (#8 root Ø not found), exit 7 mm up the end grain, guide proportions.
// Load: tension along the inclined axis — head → pocket floor in the rail, root → the panel's face-grain path; shear across the butt.
// Tools: the stepped bit through the guide (drill continues past its chuck stub), then a 6 in #2 square driver on a 1/4 hex (handle
// continues). Both run along the pocket axis, not +Z of the board. First: the guide and its clamp go onto the rail.
// Service runs as the row's STROKE, forward: 0–.12 guide + clamp on · .12–.52 bit drills and withdraws · .52–.58 bit and guide clear
// · .58–.64 driver lands on the axis · .64–.88 drives · .88–.95 pulls the 2 mm butt closed · .95–1 driver withdraws. Explode is separate.
// Nozzle .4 for the guide bore (INDEX): lip under the bore at the mouth 0.9 mm = 2.3 walls, feathering to 0 at the exit — inherent to
// any 15° bore through a flat sole; Kreg lines it with steel. Access at defaults 1.10 mm radial (1/4 hex, 3.67 circumradius, in the
// 3/8 pocket) — under 3 mm so it warns by the shelf rule; the handle stays 24.7 mm outside the mouth. Pocket 8 mm leaves 0.33, never blocks.
// Moulding (INDEX): draft Y on the guide, undercut N, side action N. Clamps are in no inventory (rule 2); the face clamp is drawn as
// the guide's own C. Choice: the pocket, pilot and screw path are VOIDS that grow as the bit and screw cut them — no CSG; each board
// is Y-bands of a clipped section profile. Choice: the rail closes ALONG the screw axis (2.07 mm), so it rides 0.54 mm down too — that
// is the walk Kreg's face clamp prevents; drawn, not hidden, hence 'host' is in moves (windowed: works.js matches vertices by index
// and a growing void reads as travel). 1-1/4 leaves 1.8 mm of far veneer at 15°; 1-1/2 breaks through (readout warns). Into the panel's
// EDGE it is F5-04, not drawn. Tag 'panel' not 'receiver': solid wood until cut; the shape gate's housing regex would fail it. Y=0 section, boards +Y.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,angle:15,t:18.26,screw_l:31.75,seat:14.75,pocket_d:9.525,pilot_d:3.6,step:12,root_d:3,
    head_d:7.5,head_h:3,sq:2.8,hex_af:6.35,exit_z:7,gap:2,rail_l:92,W:36,panel_h:34,guide_l:22,jig_h:14,park:8,lift:26,aside:60,jig_off:44,ex:60};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),D=Math.PI/180,R3=Math.sqrt(3);
  function clip(poly,f){const o=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],fp=f(p),fq=f(q);
    if(fp>=0)o.push(p);if((fp>=0)!==(fq>=0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;}
  const slab=(pts,y0,y1)=>A.extrude(A.poly(pts),y1-y0,-y1).rotateX(Math.PI/2);   // XZ profile extruded across y0..y1
  // A board is Y-bands of its XZ profile with nested inclined slots removed. slots: [{r, a}] = void radius, depth (axis coord) reached.
  function carve(d,R,slots,W){const out=[],E=[0];for(const s of slots)E.push(s.r*.6,s.r*.9,s.r);E.sort((a,b)=>a-b);
    const ed=[0];for(const e of E)if(e-ed[ed.length-1]>.05&&e<W-.05)ed.push(e);ed.push(W);
    for(let k=0;k+1<ed.length;k++){const y0=ed[k],y1=ed[k+1],S=slots.map(s=>({h:s.r>y0?Math.sqrt(s.r*s.r-y0*y0):0,a:s.a})).filter(s=>s.h>0);
      const add=q=>{if(q.length>2)out.push(slab(q,y0,y1));};if(!S.length){add(R);continue;}
      add(clip(R,p=>d.nn(p)-S[0].h));add(clip(R,p=>-d.nn(p)-S[0].h));
      for(let i=0;i<S.length;i++){const hi=S[i].h,lo=i+1<S.length?S[i+1].h:0,deep=clip(R,p=>d.a(p)-S[i].a);
        if(lo>0){add(clip(clip(deep,p=>d.nn(p)-lo),p=>hi-d.nn(p)));add(clip(clip(deep,p=>-d.nn(p)-lo),p=>hi+d.nn(p)));}
        else add(clip(clip(deep,p=>hi-d.nn(p)),p=>hi+d.nn(p)));}}return out;}
  const hex=af=>A.poly([0,1,2,3,4,5].map(i=>[af/R3*Math.cos(i*60*D),af/R3*Math.sin(i*60*D)]));
  const sq=a=>A.poly([[-a/2,-a/2],[a/2,-a/2],[a/2,a/2],[-a/2,a/2]]);
  function derive(p){
    const c=Math.max(.05,p.clr),th=p.angle*D,C=Math.cos(th),Sn=Math.sin(th),ez=p.exit_z,t=p.t;
    const a=q=>q[0]*C-(q[1]-ez)*Sn,nn=q=>q[0]*Sn+(q[1]-ez)*C,pt=(aa,n)=>[aa*C+n*Sn,ez-aa*Sn+n*C];
    const aSeat=-p.seat,aM=-(t-ez)/Sn,aPil=aSeat+p.step,rP=p.pocket_d/2,rPi=p.pilot_d/2,rS=p.root_d/2,hexR=p.hex_af/R3;
    const dU=p.gap/C,shiftA=-dU+dU*win(p.s,.88,.95);                       // rail along the axis: open at -dU, closed at 0
    const aTop=aM-p.guide_l,bodyL=aSeat-aTop+4,aParkL=aTop-p.park,aParkW=aParkL-dU;
    const drill=win(p.s,.12,.4),bitA=aParkW+(aPil-dU-aParkW)*(drill-win(p.s,.4,.52)),bitMaxL=aParkL+(aPil-aParkL)*drill;
    const tipL=aParkL+(aSeat+p.screw_l-aParkL)*win(p.s,.64,.88),tipW=tipL+shiftA;   // screw tip: rail frame, world
    const drvW=tipW-(aSeat+p.screw_l-aParkW)*win(p.s,.95,1),liftZ=p.lift*(1-win(p.s,.58,.64));
    const yBit=p.aside*win(p.s,.52,.58),yJig=p.jig_off*(1-win(p.s,0,.12)+win(p.s,.52,.58));
    const voidA=[{r:rP+c,a:bitMaxL-p.step},{r:rPi+c,a:bitMaxL+c},{r:rS+c,a:Math.max(bitMaxL+c,tipL)}],voidB=[{r:rS+c,a:tipW}];
    const jh=p.jig_h,nnAt=z=>(z-ez+aTop*Sn)/C,xL=aTop*C+nnAt(t)*Sn,xTop=aTop*C+nnAt(t+jh)*Sn,xR=pt(aM,0)[0]+rP+4;
    const lip=(ez-aTop*Sn-(rP+c)*C)-t,roof=t+jh-(ez-aTop*Sn+(rP+c)*C);    // guide material under / over the bore at its mouth
    const inB=(aSeat+p.screw_l)*C,left=t-inB,access=rP-hexR,handleOut=aM-(aSeat-53.4);
    const uv=[C,0,-Sn],atA=[shiftA*C,0,-shiftA*Sn],atJ=[-dU*C,yJig,dU*Sn],phi=Math.PI/2+th;
    return {c,th,C,Sn,ez,a,nn,pt,aSeat,aM,aPil,rP,rPi,rS,hexR,dU,shiftA,aTop,bodyL,aParkW,bitA,tipW,drvW,liftZ,yBit,yJig,voidA,voidB,
      xL,xTop,xR,lip,roof,inB,left,access,handleOut,uv,atA,atJ,phi,butt:p.gap*(1-win(p.s,.88,.95)),walk:dU*Sn,
      atBit:[bitA*C,yBit,ez-bitA*Sn],atS:[tipW*C,0,ez-tipW*Sn+liftZ],atD:[drvW*C,0,ez-drvW*Sn+liftZ],
      headGap:Math.abs(tipL-(aSeat+p.screw_l)),lipWalls:lip/p.nozzle};
  }
  function pieces(p,d){const t=p.t,L=p.screw_l,W=p.W,rail=[[-p.rail_l,0],[0,0],[0,t],[-p.rail_l,t]],panel=[[0,-p.panel_h],[t,-p.panel_h],[t,t],[0,t]];
    const jig=[[d.xL,t],[d.xR,t],[d.xR,t+p.jig_h],[d.xTop,t+p.jig_h]],cx=d.xR-d.xL;
    const head=A.disc(p.head_d/2);head.holes.push(sq(p.sq+.4));
    const screw=[A.cyl(d.rS,0,3,0,0,-3),A.cyl(d.rS,d.rS,L-3,0,0,-L),A.cyl(p.head_d/2,p.head_d/2,.4,0,0,-L-.4),A.extrude(head,p.head_h-.4,-L-p.head_h)];
    const drv=[A.extrude(sq(p.sq),8,-L-.4-8),A.extrude(hex(p.hex_af),45,-L-8.4-45),A.cyl(8,8,20,0,0,-L-53.4-20)];
    const bL=d.bodyL,bit=[A.cyl(d.rPi,0,2,0,0,-2),A.cyl(d.rPi,d.rPi,10,0,0,-12),A.cyl(d.rP,d.rPi,1.5,0,0,-13.5),A.cyl(d.rP,d.rP,bL,0,0,-13.5-bL),
      A.extrude(hex(p.hex_af),12,-25.5-bL),A.cyl(6,6,10,0,0,-35.5-bL)];
    const R=g=>g.rotateY(d.phi);
    return [
    {part:1,tag:'host / rail with the pocket, sectioned',geos:carve(d,rail,d.voidA,W),at:d.atA,explode:[-p.ex,0,0]},
    {part:2,tag:'panel / face receives the screw, sectioned',geos:carve(d,panel,d.voidB,W),at:[0,0,0],explode:[p.ex,0,0]},
    {part:3,tag:'screw / 1-1/4 in fine-thread pocket, washer head, #2 square',geos:screw.map(R),at:d.atS,stage:2,jump:true,explode:[[0,0,p.ex/2],[-p.ex,0,0]]},
    {part:4,tag:'driver / 6 in #2 square bit on 1/4 hex, handle continues',geos:drv.map(R),at:d.atD,stage:2,explode:[0,0,p.ex]},
    {part:5,tag:'bit / stepped pocket bit, 3/8 body, drill continues',geos:bit.map(R),at:d.atBit,stage:1,explode:[0,0,p.ex*1.4]},
    {part:6,tag:'jig / 15° guide with its face clamp',geos:[...carve(d,jig,[{r:d.rP+d.c,a:1e4}],W),A.cube(cx-8,8,t+p.jig_h+7,d.xL+4,W,-7),
      A.cube(cx-8,24,7,d.xL+4,W-16,-7)],at:d.atJ,stage:0,explode:[0,p.ex,0]}];}
  function elevation(svg,p,d){const S=1.6,X=300,Z=190,r=(x,z,w,h,tk)=>`<rect x="${X+x*S}" y="${Z-(z+h)*S}" width="${w*S}" height="${h*S}" fill="var(${tk})"/>`;
    const ax=(a0,a1,n,tk)=>`<rect x="${a0*S}" y="${-n*S}" width="${(a1-a0)*S}" height="${2*n*S}" fill="var(${tk})"/>`,L=p.screw_l,v=d.voidA;
    const ex=d.pt(0,0),jig=[[d.xL,p.t],[d.xR,p.t],[d.xR,p.t+p.jig_h],[d.xTop,p.t+p.jig_h]];
    svg.innerHTML=r(-p.rail_l+d.atA[0],d.atA[2],p.rail_l,p.t,'--p3')+r(0,-p.panel_h,p.t,p.panel_h+p.t,'--p6')+
      `<polygon points="${jig.map(q=>(X+(q[0]+d.atJ[0])*S)+','+(Z-(q[1]+d.atJ[2])*S)).join(' ')}" fill="var(--p1)" opacity="${d.yJig>1?.25:1}"/>`+
      `<g transform="translate(${X+ex[0]*S} ${Z-ex[1]*S}) rotate(${p.angle})">`+ax(d.aM+d.shiftA,v[0].a+d.shiftA,v[0].r,'--stage')+
      ax(v[0].a+d.shiftA,v[1].a+d.shiftA,v[1].r,'--stage')+ax(v[1].a+d.shiftA,Math.max(v[2].a+d.shiftA,d.tipW),v[2].r,'--stage')+
      (d.liftZ<1?ax(d.tipW-L,d.tipW,d.rS,'--p4')+ax(d.tipW-L-p.head_h,d.tipW-L,p.head_d/2,'--p4')+ax(d.drvW-L-53.4,d.drvW-L-8.4,d.hexR,'--p5')+ax(d.drvW-L-73.4,d.drvW-L-53.4,8,'--p5'):'')+
      (d.yBit<1?ax(d.bitA-12,d.bitA,d.rPi,'--p5')+ax(d.bitA-13.5-d.bodyL,d.bitA-12,d.rP,'--p5')+ax(d.bitA-35.5-d.bodyL,d.bitA-13.5-d.bodyL,6,'--p5'):'')+`</g>`+
      `<text x="8" y="18">Section on the screw plane · Service ${p.s.toFixed(2)} · ${p.angle}° pocket · butt ${d.butt.toFixed(1)} mm</text><text x="8" y="256">Driver access ${d.access.toFixed(2)} mm radial in the pocket</text>`;}
  Atlas.run({title:'Pocket screw',eyebrow:'design-library / fasteners / pocket-screw',
    blurb:'A 15° pocket drilled through a guide, then a 1-1/4 in pocket screw driven down the same axis into the face of a second panel. The screw pulls the butt closed — and the rail rides down the axis as it does.',
    meta:[['Row','F5-07 · joint is joinery A2-20'],['Tools','stepped 3/8 bit in a 15° guide · 6 in #2 square driver'],['Screw','1-1/4 in fine-thread pocket screw (⚠ Kreg chart not fetched)'],['Torque / pull-out','unknown']],
    how:['Service runs forward as the row\'s stroke. The guide and its clamp slide onto the rail, the stepped bit drills the pocket and pilot through the guide\'s bushing and withdraws, both clear, then the driver lands on the axis with the screw on its tip and drives it through the pocket into the panel\'s face. The last 2 mm of drive pull the butt closed; the driver withdraws alone.',
      'The rail and panel are cut on Y=0 through the screw\'s plane and kept on +Y, so the pocket, its flat floor, the pilot and the screw\'s own path in the panel are visible; the screw and both tools lie whole on that plane. The pocket, pilot and path are voids that appear as the bit and the screw cut them.',
      'The rail closes along the screw axis, not along the bench: 2 mm of butt is 2.07 mm of axis, and the rail drops 0.54 mm doing it. That is the walk. Kreg\'s rule is a face clamp on the joint as well as the guide; clamps are in no inventory.',
      'Driver access is the radial room for the 1/4 hex inside the drilled pocket — 1.10 mm at 3/8. Embed reports how much far veneer the tip leaves in a 23/32 panel: 1-1/4 leaves 1.8 mm, 1-1/2 comes through. The same joint into the panel\'s edge is F5-04 and is not drawn.',
      'Host --p3, panel --p6, screw --p4, driver --p5, bit --p7 (a second tool), guide --p1. Print the guide sole-down; its bushing lip feathers to nothing at the exit, which is why the bought one is steel-lined. Threads are smooth envelopes; the bit\'s step is a short cone on a flat floor.'],
    public:{title:'Pocket screw',eyebrow:'Moraine Works / fasteners / pocket screw',blurb:'A pocket-hole joint in plywood, from the guide to the last turn of the driver. The page shows the 15° pocket being cut, the screw following it into the second panel, and the butt being pulled shut.',
      meta:[['Standard','15° pocket · 1-1/4 in fine-thread pocket screw'],['Strength','unmeasured']],how:['The rail and the panel are sectioned through the screw so the pocket, the pilot and the screw\'s path are all in view.',
        'Service runs in order: guide on, bit drills, driver lands and drives, butt closes, driver leaves. Explode separates the parts.',
        'Set the pocket angle, screw length, seat depth and pocket diameter. Embed warns when a longer screw would come through the far face; access is the room the driver has inside the pocket.',
        'Distinct colours mark rail, panel, screw, tools and guide. Threads are simplified.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 boards placed; .12–.52 drill; .64–.95 drive and close; 1 done.'},
      {key:'angle',label:'Pocket angle',min:10,max:20,step:1,unit:'°',affects:'all',note:'15 is the guide\'s angle for 3/4 stock. Flatter, and the guide loses its lip under the bore.'},
      {key:'screw_l',label:'Screw length',min:25,max:38.1,step:.05,unit:' mm',affects:'all',note:'31.75 = 1-1/4 in. 38.1 = 1-1/2 in comes through a 23/32 panel at 15°.'},
      {key:'seat',label:'Floor to rail end',min:12,max:20,step:.25,unit:' mm',affects:'all',note:'How much rail the screw crosses before the panel; the rest of the length goes into the panel.'},
      {key:'pocket_d',label:'Pocket bore',min:8,max:11,step:.125,unit:' mm',affects:'all',note:'9.525 = 3/8 in. The 1/4 hex driver needs 7.33; below that nothing passes.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED — hex does not enter the pocket':d.access.toFixed(2)+' mm radial to the pocket wall; handle '+d.handleOut.toFixed(1)+' mm outside the mouth',d.access<3?'warn':'ok'],
      ['Embed in panel',d.inB.toFixed(1)+' of '+p.t+' mm — '+(d.left<0?'BREAKS THROUGH by '+(-d.left).toFixed(1)+' mm':d.left.toFixed(1)+' mm of far veneer left'),d.left<0?'warn':'ok'],
      ['Butt',d.butt.toFixed(2)+' mm open'+(d.butt<.01?' — pulled closed by the screw':''),'ok'],
      ['Walk','rail rides '+d.walk.toFixed(2)+' mm down the axis as it closes (no face clamp on the joint)','ok'],
      ['Guide lip',d.lip<0?'none — the bore exits below the sole':d.lip.toFixed(2)+' mm = '+d.lipWalls.toFixed(1)+' walls on 0.4 at the mouth, feathering to 0 at the exit',d.lip<2*p.nozzle?'warn':'ok'],
      ['Head → floor',d.headGap.toFixed(2)+' mm'+(p.s<.64?' (not yet driven)':''),'ok'],['Root → panel',d.c.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[{a:'screw',b:'host',s:1},{a:'screw',b:'panel',s:1},{a:'host',b:'panel',s:1}],moves:['bit','driver','screw','jig','host'],stays:['panel'],motion_windows:{host_moves:[.88,.95],panel_stays:[[0,.64]]}},
    parts:[{n:1,name:'Rail with the pocket, sectioned',tok:'--p3'},{n:2,name:'Panel, face receives the screw, sectioned',tok:'--p6'},{n:3,name:'1-1/4 in pocket screw',tok:'--p4'},
      {n:4,name:'#2 square driver on 1/4 hex',tok:'--p5'},{n:5,name:'Stepped pocket bit',tok:'--p7'},{n:6,name:'15° guide with face clamp',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-62,10,28],span:205,theta:-1.25,phi:1.35},elevation,elevationBox:'0 0 360 270'});
})();
