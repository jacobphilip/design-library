// A6-24 · King-post head · ☑ joggled (jowled) head with abutments square to the principals — carpentry texts, not re-checked.
// Pictures: reference/timber-framing/EB1911-Roofs-Fig-4.jpg (a: a joggled post head taking an oblique member on a tenon) · Trad-king-post.jpg (the apex).
// LOAD: each principal thrusts UP its own axis into the head; the joggle's abutment face is cut SQUARE to that axis and
// bears it. The two thrusts cancel through the head and the post HANGS from it — the tie's load goes −z down the shaft.
// The plumb lower part of each principal's end shoulders against the shaft side (steadies; takes only the horizontal part).
// Tenons run up each rafter's axis into oblique mortises in the head; a peg through the head holds each one through raising.
// The ridge seat above is NOT this row (A6-19 / A6-14): the head's top is drawn flat.
// Principals withdraw DOWN their own axes (explode stage 1), pegs −y (stage 0); the post stays. Left side = right mirrored in x.
// Units of `stock` (6x at 150): post 1×1, principal 1×1.667 (research L). Default gaps: .20 on abutment, shoulder, cheeks, tenon end, bore.
// Dimension controls: stock, rise, jowl, clr (rebuild); preset Section; motion: withdraw pegs (view only).
(function () {
  const A=Atlas,P={stock:20,rise:9,jowl:.8,post_h:1.75,head_h:.5,raft_h:1.667,raft_l:2,ten_h:.4,ten_w:.35,ten_l:.5,peg:.15,peg_proud:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,holes=[])=>{const q=A.poly(pts);for(const h of holes)q.holes.push(A.poly(h));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const mir=pts=>pts.map(([x,z])=>[-x,z]);
  function derive(P) {
    const s=P.stock,c=P.clr,th=Math.atan2(P.rise,12),sn=Math.sin(th),cs=Math.cos(th),hr=s*P.raft_h,w=s/2;
    const u=[-cs,sn],n=[sn,cs],ad=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1]];      // right principal: u up its axis into the post, n up out of its top face
    const zj=s*P.post_h,J0=[w,zj],tj=P.jowl*hr,jw=tj*sn,J1=ad(J0,n,tj),zt=J1[1]+s*P.head_h;
    const tl=s*P.ten_l,tw=s*P.ten_w/2,tnh=s*P.ten_h,tn0=(tj-tnh)/2,p=s*P.peg,r=p/2+c;
    const M0=ad(J0,n,tn0-c),M1=ad(M0,u,tl+c),M2=ad(M1,n,tnh+2*c),M3=ad(M0,n,tnh+2*c);      // mortise, open on the joggle face
    const R0=ad(ad(J0,u,-c),n,tn0),R1=ad(R0,u,tl+c),R2=ad(R1,n,tnh),R3=ad(R0,n,tnh);      // tenon, rooted c behind the face
    const C=ad(ad(J0,n,tn0+tnh/2),u,tl/2);
    const outline=[[-w,0],[w,0],J0,J1,[J1[0],zt],[-J1[0],zt],[-J1[0],J1[1]],[-w,zj]];
    const core=[[-w,0],[w,0],J0,M0,M1,M2,M3,J1,[J1[0],zt],[-J1[0],zt],...mir([J1,M3,M2,M1,M0,J0])];
    const E1=ad(J1,u,-c),k2=c*(1-cs)/sn,E0=[w+c,zj-k2];
    const t=(w+c-E1[0]+hr*sn)/cs,E2=[w+c,E1[1]-hr*cs-t*sn],v=E0[1]-E2[1];
    const Lr=s*P.raft_l,St=ad(E1,u,-Lr),Sb=ad(St,n,-hr);
    const raft=v>1e-6?[E1,St,Sb,E2,E0]:[E1,St,Sb,ad(E1,n,-hr)];
    const bore=[[C[0]-r,C[1]-r],[C[0]-r,C[1]+r],[C[0]+r,C[1]+r],[C[0]+r,C[1]-r]];
    return {s,c,sn,cs,w,hr,zj,J0,J1,zt,tj,jw,tl,tw,tnh,tn0,p,r,C,outline,core,raft,tenon:[R0,R1,R2,R3],bore,St,Sb,v,wd:s*1.2+tl,
      proud:s*P.peg_proud,between:2*M1[0],cheek:w-tw-c,head:s+2*jw};
  }
  function pieces(P,D) {
    const {s,c,sn,cs,w,tw,p,C,outline,core,raft,tenon,bore,wd,proud}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const boreL=mir(bore);
    pc(1,'post front cheek',[xz(outline,-w,-tw-c,[bore,boreL])]);
    pc(1,'post back cheek',[xz(outline,tw+c,w,[bore,boreL])]);
    pc(1,'post core',[xz(core,-tw-c,tw+c)]);                       // the two oblique mortises are open slots in this slab
    const exR=[wd*cs,0,-wd*sn],exL=[-wd*cs,0,-wd*sn];
    pc(2,'right principal head',[xz(raft,-w,w)],1,exR);
    pc(2,'right principal tenon',[xz(tenon,-tw,tw,[bore])],1,exR);
    pc(2,'left principal head',[xz(mir(raft),-w,w)],1,exL);
    pc(2,'left principal tenon',[xz(mir(tenon),-tw,tw,[boreL])],1,exL);
    const pegEx=[0,-(2*w+proud+s),0];
    pc(3,'right peg',[box(C[0]-p/2,C[0]+p/2,-w-proud,w+proud,C[1]-p/2,C[1]+p/2)],0,pegEx,[0,-P.open,0]);
    pc(3,'left peg',[box(-C[0]-p/2,-C[0]+p/2,-w-proud,w+proud,C[1]-p/2,C[1]+p/2)],0,pegEx,[0,-P.open,0]);
    return out;
  }
  function elevation(svg,P,D) {
    const {zt,core,raft,tenon,C,p,St,Sb,J0,tj,sn,cs}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,X,z,Z,tok)=>poly([[x,z],[X,z],[X,Z],[x,Z]],tok);
    const R=St[0]+8,bot=Math.min(0,Sb[1])-8;
    svg.setAttribute('viewBox',`${-R} ${-zt-8} ${2*R} ${zt+8-bot+8}`);
    poly(core,'--p3');poly(raft,'--p4');poly(mir(raft),'--p4');poly(tenon,'--p4');poly(mir(tenon),'--p4');
    rect(C[0]-p/2,C[0]+p/2,C[1]-p/2,C[1]+p/2,'--p5');rect(-C[0]-p/2,-C[0]+p/2,C[1]-p/2,C[1]+p/2,'--p5');
    // thrust arrows: up each principal's axis onto its joggle face (section at y = 0, through tenons and pegs)
    for(const m of [1,-1]){const ux=-m*cs,uz=sn,b=[m*(J0[0]+tj/2*sn+2*cs),J0[1]+tj/2*cs-2*sn],a=[b[0]-14*ux,b[1]-14*uz],h=3;
      o.push(`<path d="M${a[0]},${-a[1]}L${b[0]},${-b[1]}M${b[0]-h*ux-.5*h*uz},${-(b[1]-h*uz+.5*h*ux)}L${b[0]},${-b[1]}L${b[0]-h*ux+.5*h*uz},${-(b[1]-h*uz-.5*h*ux)}" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);}
    o.push(`<text x="${-R+2}" y="${-bot-2}" font-size="3">Thrust ↖ ↗ up each principal · joggle faces square to it bear · the post hangs from the head</text>`);
    svg.innerHTML=o.join('');
  }
  Atlas.run({title:'King-post head',eyebrow:'design-library / joinery / king-post-head',
    blurb:'A king post’s widened (joggled) head taking both principal rafters on abutments cut square to them, each tenoned into the head and pegged. The ridge above is not this row.',
    meta:[['Index','A6-24'],['Name','☑ joggled king-post head — carpentry texts, not re-checked'],['Timber','6x: post 150×150, principals 150×250 — a purchase']],
    how:['For: the apex of a king-post truss. Each principal pushes up its own axis into the post head; the joggle — the head widened beyond the shaft — gives each one an abutment face cut square to that push. The two thrusts cancel through the head, and the post hangs from it to carry the tie. The ridge seat above is a separate row.',
      'Together: slide each principal up its own axis until its end meets the joggle and its tenon bottoms in the oblique mortise, then peg through the head. The plumb lower part of each end shoulders against the shaft. Explode: pegs first (stage 0), principals withdraw down their axes (stage 1); the post stays.',
      'The joggle spends timber: the head is the shaft plus twice the joggle’s reach, so the post is got out of a wider baulk. The Joggle slider is the share of the rafter’s depth that bears on it — the rest shoulders on the shaft and takes only the horizontal part. Under about half the abutment is a sliver and the readout says so.',
      'Cutting it in 6x (a purchase — no 6x timber is recorded in the shop): lay both abutments out square to the rafters, never plumb, from one centreline; the oblique mortises follow the same lines. GAP: framing chisels and a slick are not recorded. The printed coupon is the point.',
      'Print: post on its back (y) face; principals on a side face — left and right are mirror images; pegs lengthwise. Watch the tenon’s root across layers and the head’s two mortise walls.',
      'Post --p3 Overture white PETG; principals --p4 Overture red PETG (a mirrored pair); pegs --p5 Anycubic translucent purple PETG. Three colours separate the head, the thrusting members and the retainers.'],
    public:{title:'King-post head',eyebrow:'Moraine Works / joinery / King-post head',
      blurb:'The apex of a king-post truss: the post’s head is widened into a joggle so each principal rafter meets a face cut square to its thrust, tenoned in and pegged.',
      meta:[['Name','Joggled king-post head — carpentry texts'],['Not this row','The ridge seat above the head']],
      how:['Each principal rafter pushes up its own axis into the post head. The head is widened into a joggle so each rafter meets a face cut square to its push; the two thrusts cancel through the head and the post hangs from it to carry the tie beam. The ridge seat above the head is a separate joint.',
        'Assembly: each principal slides up its own axis until its end meets the joggle and its tenon bottoms in the mortise, then a peg is driven through the head. Explode runs it backwards: pegs out, principals down their axes.',
        'The joggle costs timber — the head is the shaft plus twice the joggle’s reach, so the post is cut from a wider baulk. The Joggle control is the share of the rafter’s depth that bears on it; the rest shoulders against the shaft and steadies the head.',
        'Lay both abutments out square to the rafters from one centreline; the mortises follow the same lines. This page shows geometry and fit, not capacity — bearing and shear checks need the species and the load.',
        'Print the post on its back, the principals on a side face as a mirrored pair, the pegs lengthwise. Each colour is one role: the post, the principals, the pegs.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'6x',set:{stock:150}}],note:'Post 1×1, principals 1×1.667 of this.',affects:'all'},
      {key:'stock',label:'Timber width',min:20,max:150,step:1,unit:' mm',note:'Scales every timber dimension.',affects:'all'},
      {key:'rise',label:'Pitch',min:4,max:12,step:1,unit:' /12',note:'Roof pitch; both abutments and mortises turn with it.',affects:'all'},
      {key:'jowl',label:'Joggle / rafter depth',min:.4,max:1,step:.05,note:'Share of the principal’s depth bearing on the joggle; the rest shoulders on the shaft.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap on every bearing face and in the peg bores.',affects:'all'},
      {key:'open',label:'Withdraw pegs',min:0,max:5,step:.5,unit:' mm',note:'View only; the principals stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-70 -85 140 100',
    readouts:(P,D)=>[['Bearing gap per face',P.clr.toFixed(2)+' mm','ok'],
      ['Joggle face, square to the rafter',D.tj.toFixed(1)+' mm',D.tj<.5*D.hr?'warn':'ok'],
      ['Head width',D.head.toFixed(1)+' mm','ok'],
      ['Shoulder on the shaft',Math.max(D.v,0).toFixed(1)+' mm','ok'],
      ['Joggle beyond the tenon, each side',D.tn0.toFixed(1)+' mm',D.tn0<2?'warn':'ok'],
      ['Wood between the tenon tips',D.between.toFixed(1)+' mm',D.between<3?'warn':'ok'],
      ['Post cheek beside a mortise',D.cheek.toFixed(1)+' mm',D.cheek<2?'warn':'ok'],
      ['Assembly order','principals ↗ up their axes, pegs →']],
    works:{stroke:'explode',touch:[['right principal head','post core'],['left principal head','post core'],['right principal tenon','post front cheek'],
      ['left principal tenon','post back cheek'],['right peg','right principal tenon'],['right peg','post front cheek'],['left peg','left principal tenon'],['left peg','post back cheek']],
      moves:['right principal head','left principal head','right peg','left peg'],stays:['post core']},
    parts:[{n:1,name:'king post',tok:'--p3',qty:1,status:'design'},{n:2,name:'principal rafters (mirrored pair)',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'pegs',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>{const wide=2*(D.St[0]+D.wd*D.cs),deep=2*(D.w+D.proud)+2*D.w+D.proud+D.s+P.open,tall=D.zt-Math.min(0,D.Sb[1])+10;
      return {center:[0,-deep/6,D.zt/2-2],span:.6*Math.hypot(wide,deep,tall),theta:-1.2,phi:.8};}
  });
})();
