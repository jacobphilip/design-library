// A6-23 · Principal-rafter heel into the tie beam · ☑ "heel joint" (truss vocabulary); the abutment angle is the choice below.
// Pictures: reference/timber-framing/Trad-king-post.jpg (the eaves node, small) · EB1911-Roofs-Fig-4.jpg (tenon-and-peg idiom).
// LOAD: the principal's thrust runs down its axis (−x,−z at the pitch) and bears on the tie's abutment face, cut SQUARE
// to the rafter; the relish (tie end beyond the abutment) carries that thrust as shear along the notch floor. Gravity −z on the seat.
// Choice: single abutment (one toe, notch ¼ of the tie) · double (a shallow toe, then a deeper second step whose shear
// plane runs under the first; the tooth between them bears too). The tenon hangs under the LAST seat, pegged through the tie.
// Rafter drops in −z (both abutments lean away from the drop); peg −y. Explode: peg stage 0, rafter stage 1; the tie stays.
// Units of `stock` (6x at 150): tie 1×2, principal 1×1.667 (research L). Default gaps: .20 on every bearing face and in the bore.
// Dimension controls: stock, rise, notch, seat, relish, clr (rebuild); presets Abutment/Section; motion: withdraw peg (view only).
// If the double's steps would eat the toe, the principal is drawn deeper and a readout says so — the double spends rafter depth.
(function () {
  const A=Atlas,P={stock:20,steps:1,rise:9,notch:.5,seat:1,seat1:.35,step:.2,relish:1.5,tie_h:2,raft_h:1.667,raft_l:2.5,
    ten_l:.4,ten_w:.4,ten_d:.5,peg:.15,peg_proud:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,hole)=>{const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P) {
    const s=P.stock,c=P.clr,th=Math.atan2(P.rise,12),sn=Math.sin(th),cs=Math.cos(th),tn=sn/cs;
    const H=s*P.tie_h,hr0=s*P.raft_h,w=s/2,R=s*P.relish,d1=s*P.notch,k=c*(1-sn)/cs,k2=c*(1-cs)/sn,dbl=P.steps>1;
    const F1=[0,H-d1],T1=[-d1*tn,H],S1=[s*(dbl?P.seat1:P.seat),H-d1];
    let K,F2,Fl=F1,Sl=S1,dl=d1;
    if(dbl){const dk=d1/4,a=(d1-dk)/sn;K=[S1[0]+a*cs,H-dk];dl=d1+s*P.step;const t=(dl-dk)/cs;F2=[K[0]+t*sn,H-dl];Fl=F2;Sl=[F2[0]+s*P.seat,H-dl];}
    const S3=[Sl[0]+(H-Sl[1])/tn,H],L=S3[0]+.75*s;
    const Fr=[F1[0]+k,F1[1]+c],Slr=[Sl[0]-k2,Sl[1]+c];
    const run=-(Fr[0]-Slr[0])*sn+(Fr[1]-Slr[1])*cs;           // toe corner to the last soffit, measured across the rafter
    const hr=Math.max(hr0,run+.3*hr0),toe=hr-run;
    const Lr=s*P.raft_l,Eb=[Slr[0]+Lr*cs,Slr[1]+Lr*sn],Et=[Eb[0]-hr*sn,Eb[1]+hr*cs],Tr=[Fr[0]-toe*sn,Fr[1]+toe*cs];
    const raft=dbl?[Fr,[S1[0]-k2,S1[1]+c],[K[0]+c*(cs-sn),K[1]+c*(sn+cs)],[F2[0]+k,F2[1]+c],Slr,Eb,Et,Tr]:[Fr,Slr,Eb,Et,Tr];
    const tl=s*P.ten_l,tw=s*P.ten_w/2,td=s*P.ten_d,p=s*P.peg,r=p/2+c,tcx=(Fl[0]+Sl[0])/2,pz=Sl[1]+c-td/2;
    return {s,c,sn,cs,H,hr,hr0,w,R,d1,dl,dbl,F1,T1,S1,K,F2,S3,Fl,Sl,L,raft,Fr,Et,Eb,toe,tl,tw,td,p,r,tcx,pz,proud:s*P.peg_proud,
      mx0:tcx-tl/2-c,mx1:tcx+tl/2+c,cheek:(Sl[0]-Fl[0]-tl-2*c)/2,under:Sl[1]-td,relTop:R-d1*tn};
  }
  function pieces(P,D) {
    const {c,H,w,R,dbl,F1,T1,S1,K,F2,Fl,Sl,S3,L,raft,tl,tw,td,p,r,tcx,pz,mx0,mx1,proud,s}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const hole=[[tcx-r,pz-r],[tcx-r,pz+r],[tcx+r,pz+r],[tcx+r,pz-r]];
    const bored=(x,X,y,Y,z,Z)=>xz([[x,z],[X,z],[X,Z],[x,Z]],y,Y,hole);
    pc(1,'tie relish',[xz([[-R,0],[-R,H],T1,F1,[0,0]],-w,w)]);
    if(dbl)pc(1,'tie tooth',[xz([[0,0],F1,S1,K,F2,[F2[0],0]],-w,w)]);
    // the mortise under the last seat is four walls and a floor; nothing solid fills the tenon's space
    pc(1,'tie left cheek',[box(Fl[0],mx0,-w,w,0,Sl[1])]);
    pc(1,'tie right cheek',[box(mx1,Sl[0],-w,w,0,Sl[1])]);
    pc(1,'tie front cheek',[bored(mx0,mx1,-w,-tw-c,Sl[1]-td,Sl[1])]);
    pc(1,'tie back cheek',[bored(mx0,mx1,tw+c,w,Sl[1]-td,Sl[1])]);
    pc(1,'tie mortise floor',[box(mx0,mx1,-w,w,0,Sl[1]-td)]);
    pc(1,'tie inner block',[xz([[Sl[0],0],Sl,S3,[L,H],[L,0]],-w,w)]);
    const lift=[0,0,H];
    pc(2,'rafter foot',[xz(raft,-w,w)],1,lift);
    pc(2,'rafter tenon',[bored(tcx-tl/2,tcx+tl/2,-tw,tw,Sl[1]+c-td,Sl[1]+c)],1,lift);
    pc(3,'peg',[box(tcx-p/2,tcx+p/2,-w-proud,w+proud,pz-p/2,pz+p/2)],0,[0,-(2*w+proud+s),0],[0,-P.open,0]);
    return out;
  }
  function elevation(svg,P,D) {
    const {c,H,R,dbl,F1,T1,S1,K,F2,Fl,Sl,S3,L,raft,Fr,Et,Eb,toe,tl,td,p,tcx,pz,mx0,mx1,sn,cs}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,X,z,Z,tok)=>poly([[x,z],[X,z],[X,Z],[x,Z]],tok);
    const top=Math.max(Et[1],H)+10,right=Math.max(L,Eb[0]);
    svg.setAttribute('viewBox',`${-R-6} ${-top} ${right+R+12} ${top+12}`);
    poly([[-R,0],[-R,H],T1,F1,[0,0]],'--p3');
    if(dbl)poly([[0,0],F1,S1,K,F2,[F2[0],0]],'--p3');
    rect(Fl[0],mx0,0,Sl[1],'--p3');rect(mx1,Sl[0],0,Sl[1],'--p3');rect(mx0,mx1,0,Sl[1]-td,'--p3');
    poly([[Sl[0],0],Sl,S3,[L,H],[L,0]],'--p3');
    poly(raft,'--p4');rect(tcx-tl/2,tcx+tl/2,Sl[1]+c-td,Sl[1]+c,'--p4');
    rect(tcx-p/2,tcx+p/2,pz-p/2,pz+p/2,'--p5');
    // thrust arrow: down the rafter axis onto the abutment face (section at y = 0, through tenon and peg)
    const b=[Fr[0]-toe*sn/2,Fr[1]+toe*cs/2],a=[b[0]+14*cs,b[1]+14*sn],h=3,ux=-cs,uz=-sn;
    o.push(`<path d="M${a[0]},${-a[1]}L${b[0]},${-b[1]}M${b[0]-h*ux-.5*h*uz},${-(b[1]-h*uz+.5*h*ux)}L${b[0]},${-b[1]}L${b[0]-h*ux+.5*h*uz},${-(b[1]-h*uz-.5*h*ux)}" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    o.push(`<text x="${-R}" y="8" font-size="3">Thrust ↙ down the rafter · abutment square to it bears · relish beyond it takes the shear</text>`);
    svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Principal-rafter heel',eyebrow:'design-library / joinery / principal-rafter-heel',
    blurb:'A principal rafter’s foot notched into a tie beam behind an abutment cut square to the rafter, tenoned and pegged. Single or double abutment.',
    meta:[['Index','A6-23'],['Name','☑ heel joint — truss vocabulary'],['Timber','6x: tie 150×300, principal 150×250 — a purchase']],
    how:['For: the foot of every principal rafter that sits on a tie. The rafter pushes down its own axis; the tie’s abutment face, cut square to the rafter, takes that thrust in bearing, and the tie’s end beyond the face — the relish — carries it as shear along the notch floor. The tenon locates the foot sideways and the peg holds it through raising; neither is the load path.',
      'Together: drop the rafter straight down — both abutment faces lean away from the drop, so the foot seats and the tenon enters its mortise in one move — then drive the peg through the tie. Explode: peg first (stage 0), rafter lifts (stage 1), the tie stays.',
      'Single abutment: one toe, notch a quarter of the tie depth. Double: a shallower toe and a second, deeper step whose shear plane runs beneath the first, so the whole tie end is relish. The double spends rafter depth: past a point this page draws the principal deeper and a readout says so.',
      'Cutting it in 6x (a purchase — no 6x timber is recorded in the shop): lay the abutment out square to the rafter, never plumb; keep the notch at or under a quarter of the tie; leave the relish long. GAP: framing chisels and a slick are not recorded. The printed coupon is the point.',
      'Print: tie on its side with the notch up; rafter on a side face; peg lengthwise. Watch the tenon’s root across layers and the thin mortise end cheeks in the double.',
      'Tie --p3 Overture white PETG; principal --p4 Overture red PETG; peg --p5 Anycubic translucent purple PETG. Three colours separate the bearing face, the located foot and the retainer.'],
    public:{title:'Principal-rafter heel',eyebrow:'Moraine Works / joinery / Principal-rafter heel',
      blurb:'Where a truss’s principal rafter meets the tie beam: a notch with its face cut square to the rafter, a tenon, a peg — and the length of tie left beyond the notch that keeps it from shearing out.',
      meta:[['Name','Heel joint — standard truss vocabulary'],['Variants','Single abutment · double abutment']],
      how:['The principal rafter pushes down its own axis. The tie beam is notched with a face cut square to that push, and the length of tie left beyond the notch — the relish — carries the thrust as shear. The tenon and peg locate and hold; they are not the load path.',
        'Assembly: the rafter drops straight down, foot and tenon at once, then the peg is driven through the tie. Explode runs it backwards: peg out, rafter up.',
        'Single abutment — one notch, a quarter of the tie deep. Double abutment — a shallower toe and a deeper second step, so the shear plane runs under the first notch to the tie end. The double costs rafter depth; the page deepens the rafter and flags it when the steps would leave no toe.',
        'Lay the abutment out square to the rafter, never plumb; keep the notch at or under a quarter of the tie depth; leave the relish long. This page shows geometry and fit, not capacity — shear and bearing checks need the species and the load.',
        'Print the tie on its side with the notch up, the rafter on a side face, the peg lengthwise. Each colour is one role: the tie, the principal, the peg.']},
    params:P,controls:[
      {type:'choice',key:'abut',label:'Abutment',options:[{label:'Single abutment',set:{steps:1,notch:.5,seat:1}},{label:'Double abutment',set:{steps:2,notch:.25,seat:.65}}],note:'One toe, or a toe and a deeper second step.',affects:'all'},
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'6x',set:{stock:150}}],note:'Tie 1×2, principal 1×1.667 of this.',affects:'all'},
      {key:'stock',label:'Timber width',min:20,max:150,step:1,unit:' mm',note:'Scales every timber dimension.',affects:'all'},
      {key:'rise',label:'Pitch',min:4,max:12,step:1,unit:' /12',note:'Roof pitch; the abutment turns with it.',affects:'all'},
      {key:'notch',label:'Toe notch / width',min:.2,max:.7,step:.05,note:'Depth of the first notch. Over ¼ of the tie warns.',affects:'all'},
      {key:'seat',label:'Last seat / width',min:.6,max:1.4,step:.05,note:'Seat length over the mortise; short seats thin the mortise cheeks.',affects:'all'},
      {key:'relish',label:'Relish / width',min:1,max:2.5,step:.1,note:'Tie left beyond the abutment — the shear length.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap on every bearing face and in the peg bore.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:5,step:.5,unit:' mm',note:'View only; the rafter stays seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-36 -95 130 110',
    readouts:(P,D)=>[['Bearing gap per face',P.clr.toFixed(2)+' mm','ok'],
      ['Deepest notch / tie depth',(100*D.dl/D.H).toFixed(0)+' %',D.dl>D.H/4+1e-6?'warn':'ok'],
      ['Toe — abutment face',D.toe.toFixed(1)+' mm',D.hr>D.hr0+1e-6?'warn':'ok'],
      ['Principal depth',D.hr.toFixed(1)+' mm'+(D.hr>D.hr0+1e-6?' (raised to keep a toe)':''),D.hr>D.hr0+1e-6?'warn':'ok'],
      ['Relish at the top',D.relTop.toFixed(1)+' mm',D.relTop<2*D.d1?'warn':'ok'],
      ['Mortise end cheek',D.cheek.toFixed(1)+' mm',D.cheek<2?'warn':'ok'],
      ['Wood under the mortise',D.under.toFixed(1)+' mm',D.under<3?'warn':'ok'],
      ['Assembly order','rafter ↓ (foot and tenon), peg →']],
    works:{stroke:'explode',touch:[['rafter foot','tie relish'],['rafter foot','tie left cheek'],['rafter foot','tie inner block'],
      ['rafter tenon','tie front cheek'],['rafter tenon','tie mortise floor'],['peg','rafter tenon'],['peg','tie front cheek']],
      moves:['rafter foot','rafter tenon','peg'],stays:['tie relish','tie inner block']},
    parts:[{n:1,name:'tie beam',tok:'--p3',qty:1,status:'design'},{n:2,name:'principal rafter',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'peg',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>{const top=D.Et[1]+D.H*.6,wide=D.L+D.R,deep=2*(D.w+D.proud)+2*D.w+D.proud+D.s+P.open;
      return {center:[(D.L-D.R)/2,-deep/6,top/2],span:.62*Math.hypot(wide,deep,top),theta:-1.2,phi:.8};}
  });
})();
