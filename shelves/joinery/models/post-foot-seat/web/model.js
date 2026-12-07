// A6-13 · King-post / queen-post foot seat ☑ names (INDEX campaign 2); no seed. Reference: King post (PSF).png
// (the foot on the tie) and Johann Wilhelm 1662 Tafel 21 (hanging posts strapped to the tie with iron).
// ⚠ Force sense: in a king- or queen-post truss the post HANGS the tie — uplift crosses this joint; the post
// does not push down. The seat (full-width housing + stub tenon) LOCATES the foot and bears only where a post
// really is pushed down (a crown post). A bare stub lifts straight out — the default, and the row's point.
// Choice `retain`: 0 bare stub · 1 pegged tenon (deeper tenon, drawbored peg through the tie's cheeks; the peg
// in double shear carries the tie) · 2 iron stirrup + bolt (bought: strap under the tie, bolted through the post).
// Explode: bare — post +z; pegged — peg −y, post +z; stirrup — bolt −y and nut +y, strap −z, post +z.
// Defaults (stock 20): seat 3; tenon 8×14×10 in 8.4×14.4×10.2, cheek gaps .20, shoulder on the seat 0.
// Pegged: tenon 20 deep, peg 4 in 4.4 at 45 % depth, relish 8.8. Stirrup: strap 8×2, bolt 3 in 3.4.
// works.touch is declared for the default (bare) only — works.js reads defaults. Controls rebuild geometry; `open` is view-only.
(function () {
  const A=Atlas,P={stock:20,tie_h:2,tie_l:4.5,post_h:2,tenon_x:.4,tenon_y:.7,stub:.5,house:.15,peg:.2,peg_at:.45,
    peg_proud:.2,strap_w:.4,strap_t:.1,bolt:.15,bolt_h:.7,retain:0,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,hole)=>{const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],sq=(x,z,r)=>rect(x-r,x+r,z-r,z+r);
  function derive(P) {
    const s=P.stock,c=P.clr,R=P.retain|0,w=s,H=s*P.tie_h,Lt=s*P.tie_l,ph=s*P.post_h,hd=s*P.house;
    const tx=s*P.tenon_x,ty=s*P.tenon_y,tl=s*P.stub,zhf=H-hd,zmf=zhf-tl-c,mx=tx/2+c,my=ty/2+c,hx=s/2+c;
    const p=s*P.peg,r=p/2+c,zp=zhf-P.peg_at*tl,pr=s*P.peg_proud;
    const sw=s*P.strap_w,st=s*P.strap_t,bd=s*P.bolt,br=bd/2+c,zb=zhf+s*P.bolt_h,ztop=zb+sw/2+st,bh=2*bd,yl=w/2+c;
    return {s,c,R,w,H,Lt,ph,hd,tx,ty,tl,zhf,zmf,mx,my,hx,p,r,zp,pr,sw,st,bd,br,zb,ztop,bh,yl,
      lift:tl+hd+s*.8,pegPull:w+2*pr+s,drop:ztop+st+c+s*.3,boltPull:w+2*(c+st+bh)+s,
      cheek:(w-ty)/2-c,relish:tl-P.peg_at*tl-r};
  }
  function pieces(P,D) {
    const {s,c,R,w,H,Lt,ph,tx,ty,tl,zhf,zmf,mx,my,hx,p,r,zp,pr,sw,st,bd,br,zb,ztop,bh,yl,lift,pegPull,drop,boltPull}=D,out=[];
    const pc=(part,tag,geos,stage=0,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const pegHole=R===1?sq(0,zp,r):undefined,boltHole=R===2?sq(0,zb,br):undefined;
    pc(2,'tie below mortise',[box(-Lt/2,Lt/2,-w/2,w/2,0,zmf)]);
    pc(2,'tie mortise left',[box(-Lt/2,-mx,-w/2,w/2,zmf,zhf)]);
    pc(2,'tie mortise right',[box(mx,Lt/2,-w/2,w/2,zmf,zhf)]);
    pc(2,'tie mortise front',[xz(rect(-mx,mx,zmf,zhf),-w/2,-my,pegHole)]);
    pc(2,'tie mortise back',[xz(rect(-mx,mx,zmf,zhf),my,w/2,pegHole)]);
    pc(2,'tie seat left',[box(-Lt/2,-hx,-w/2,w/2,zhf,H)]);
    pc(2,'tie seat right',[box(hx,Lt/2,-w/2,w/2,zhf,H)]);
    pc(1,'post shaft',[xz(rect(-s/2,s/2,zhf,zhf+ph),-s/2,s/2,boltHole)],R,[0,0,lift]);
    pc(1,'post tenon',[xz(rect(-tx/2,tx/2,zhf-tl,zhf),-ty/2,ty/2,pegHole)],R,[0,0,lift]);
    if(R===1) pc(3,'peg',[box(-p/2,p/2,-w/2-pr,w/2+pr,zp-p/2,zp+p/2)],0,[0,-pegPull,0],[0,-P.open,0]);
    if(R===2){
      pc(4,'stirrup',[box(-sw/2,sw/2,-yl,yl,-c-st,-c),xz(rect(-sw/2,sw/2,-c-st,ztop),-yl-st,-yl,sq(0,zb,br)),
        xz(rect(-sw/2,sw/2,-c-st,ztop),yl,yl+st,sq(0,zb,br))],1,[0,0,-drop]);
      pc(4,'bolt',[box(-bd/2,bd/2,-yl-st,yl+st,zb-bd/2,zb+bd/2),box(-bh/2,bh/2,-yl-st-bh,-yl-st,zb-bh/2,zb+bh/2)],0,[0,-boltPull,0],[0,-P.open,0]);
      pc(4,'nut',[box(-bh/2,bh/2,yl+st,yl+st+bh,zb-bh/2,zb+bh/2)],0,[0,boltPull,0]);
    }
    return out;
  }
  function elevation(svg,P,D) {
    const {R,H,Lt,ph,tx,tl,zhf,zmf,mx,hx,p,zp,sw,st,c,zb,ztop,bh,s}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-Lt/2-4} ${-(zhf+ph)-6} ${Lt+8} ${zhf+ph+st+c+20}`);
    poly([[-Lt/2,0],[Lt/2,0],[Lt/2,H],[hx,H],[hx,zhf],[mx,zhf],[mx,zmf],[-mx,zmf],[-mx,zhf],[-hx,zhf],[-hx,H],[-Lt/2,H]],'--p4');
    poly([[-s/2,zhf],[-tx/2,zhf],[-tx/2,zhf-tl],[tx/2,zhf-tl],[tx/2,zhf],[s/2,zhf],[s/2,zhf+ph],[-s/2,zhf+ph]],'--p3');
    if(R===1) poly(sq(0,zp,p/2),'--p5');
    if(R===2){poly(rect(-sw/2,sw/2,-c-st,ztop),'--p6');poly(sq(0,zb,bh/2),'--p6');}
    o.push(`<path d="M${s/2+6},${-(zhf+ph*.45)}v${-ph*.3}m-2.5,3l2.5,-3 2.5,3" fill="none" stroke="var(--ink)"/>`);
    o.push(`<path d="M${-Lt/2+8},${-H*.85}v${H*.5}m-2.5,-3l2.5,3 2.5,-3" fill="none" stroke="var(--ink)"/>`);
    o.push(`<text x="${-Lt/2}" y="${st+c+10}" font-size="2.8">Section · the post HANGS the tie: uplift ↑ crosses this joint · ${R?'held by the '+(R===1?'peg':'strap and bolt'):'a bare stub lifts out'}</text>`);
    svg.innerHTML=o.join('');
  }
  Atlas.run({title:'King-post / queen-post foot seat',eyebrow:'design-library / joinery / post-foot-seat',
    blurb:'A post’s foot housed on a tie beam with a stub tenon. The seat locates; it does not hang. In a king- or queen-post truss the post HANGS the tie, so a bare stub lifts out — the retained variants (a pegged tenon, an iron stirrup) are what carry the tie.',
    meta:[['Index','A6-13'],['Name','☑ member names'],['Force sense','the post hangs the tie']],
    how:['The foot of a king or queen post on the tie. ⚠ In a true king-post truss the post HANGS the tie: the tie’s midspan weight goes UP the post to the ridge, so this joint sees uplift and the post never pushes down. The seat — a full-width housing and a stub tenon — only locates the foot sideways and bears where a post really is loaded downward (a crown post under a collar purlin). A bare stub has no uplift path: it lifts out, which is what the default Explode shows.',
      'Retention is a separate decision, not a bigger stub. Pegged: a deeper tenon with a drawbored peg through the tie’s cheeks; the peg in double shear carries the tie, and the relish below the peg is the number to watch. Stirrup: a bought iron strap under the tie, up both faces of the post, bolted through it — the tie hangs in the strap. Explode: bare, the post lifts; pegged, peg out then the post; stirrup, bolt out and nut off, the strap drops, then the post.',
      'References: King post (PSF) for the foot on the tie; Johann Wilhelm’s 1662 Tafel 21 shows hanging posts strapped to the tie with iron — the retained form has been the answer for centuries, and research row L says the same: tenon and wedges, or a steel strap. Strut feet land on the post above this joint and are their own row.',
      'GAP: chisels, a mallet and a slick are not recorded, and no 6x timber is in the shop — a purchase. The stirrup and bolt are bought iron, drawn as stand-ins. Print the stub-only coupon and a retained one to feel why the stub lifts out.',
      'Print the tie on its bottom, the post standing on its shoulder with the tenon up, the peg lengthwise; the strap is display only. Watch the tie’s cheek walls beside the mortise. No moulding draft; display mesh.',
      'Post --p3 Overture red PETG; tie --p4 Overture white PETG; peg --p5 Overture green PETG; stirrup and bolt --p6 Anycubic translucent grey PETG, standing in for iron.'],
    public:{title:'King-post / queen-post foot seat',eyebrow:'Moraine Works / joinery / post foot seat',
      blurb:'A post’s foot housed on a tie beam with a stub tenon. The seat locates; it does not hang the tie — a pegged tenon or an iron stirrup does that.',meta:[['Joint','A6-13'],['Force sense','the post hangs the tie']],
      how:['The foot of a king or queen post on the tie beam. In a true king-post truss the post hangs the tie: the tie’s weight goes up the post to the ridge, so this joint is pulled apart, not pressed together. The seat — a shallow full-width housing and a stub tenon — locates the foot and carries a downward load only where a post really is pushed down. A bare stub has no uplift path; Explode shows it lifting straight out.',
        'Retention is a separate decision. A pegged tenon is deeper, with a drawbored peg through the tie’s cheeks that carries the tie in double shear; an iron stirrup passes under the tie, up both faces of the post and is bolted through it, so the tie hangs in the strap. Explode removes the fastener first, then the strap, then lifts the post.',
        'Drawn from a public-domain king-post truss diagram for the foot and a 1662 plate of hanging posts strapped to their tie with iron. The strut feet that land on the post above this joint are a separate entry.',
        'Cut the housing across the full width of the tie and keep the tenon’s cheek walls thick; a peg wants sound wood below it. Print the tie on its bottom and the post tenon-up; the colours separate the post, the tie, the peg and the ironwork.']},
    params:P,controls:[
      {type:'choice',key:'retain',label:'Retention',options:[{label:'Bare stub',set:{retain:0,stub:.5}},{label:'Pegged tenon',set:{retain:1,stub:1}},{label:'Iron stirrup',set:{retain:2,stub:.5}}],note:'A bare stub only locates; the pegged tenon or the strap is what hangs the tie.',affects:'all'},
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Post width; tie, tenon and ironwork scale with it.',affects:'all'},
      {key:'stock',label:'Post width',min:20,max:139.7,step:.1,unit:' mm',note:'Scales every dimension.',affects:'all'},
      {key:'stub',label:'Tenon depth / stock',min:.3,max:1.2,step:.05,note:'Stub at 0.5; a pegged tenon wants 1.0 so there is relish below the peg.',affects:'all'},
      {key:'tenon_y',label:'Tenon width / stock',min:.5,max:.8,step:.05,note:'Across the tie; what is left either side is the tie’s cheek wall.',affects:'all'},
      {key:'house',label:'Seat depth / stock',min:.05,max:.3,step:.05,note:'The full-width housing the post’s shoulder sits in; it locates, it does not hang.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap on tenon cheeks, housing walls, peg and bolt; the shoulder bears at zero.',affects:'all'},
      {key:'open',label:'Withdraw peg / bolt',min:0,max:5,step:.5,unit:' mm',note:'View only; nothing else moves.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-49 -83 98 99',
    readouts:(P,D)=>{const R=D.R;return [
      ['Force sense',R?'post HANGS the tie · uplift carried by the '+(R===1?'peg in double shear':'strap and bolt'):'post HANGS the tie · a bare stub has NO uplift path — it lifts out',R?'ok':'warn'],
      ['Seat (housing) depth',D.hd.toFixed(1)+' mm · locates; bears only where the post is pushed down','ok'],
      ['Tenon',`${D.tx.toFixed(1)}×${D.ty.toFixed(1)}×${D.tl.toFixed(1)} mm`,'ok'],
      ['Cheek gap',P.clr.toFixed(2)+' mm · shoulder on the seat 0','ok'],
      ['Tie cheek wall',D.cheek.toFixed(1)+' mm',D.cheek<2?'warn':'ok'],
      R===1?['Relish below peg',D.relish.toFixed(1)+' mm',D.relish<2*D.p?'warn':'ok']:R===2?['Strap · bolt',`${D.sw.toFixed(0)}×${D.st.toFixed(0)} mm · ${D.bd.toFixed(0)} mm bolt through post and both legs`,'ok']:['Uplift restraint','none','warn'],
      ['Assembles',R===0?'post −z onto the seat; lifts straight out':R===1?'post −z, then peg +y through tie and tenon':'post −z, strap up around the tie, bolt +y, nut']];},
    works:{touch:[['post shaft','tie seat left'],['post shaft','tie seat right'],['post shaft','tie mortise front'],['post tenon','tie mortise front'],['post tenon','tie mortise back'],['post tenon','tie mortise left'],['post tenon','tie mortise right']]},
    parts:[{n:1,name:'post (king or queen)',tok:'--p3',qty:1,status:'design'},{n:2,name:'tie beam',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'peg (pegged variant)',tok:'--p5',qty:1,status:'design'},{n:4,name:'iron stirrup + bolt (bought; stirrup variant)',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>{const {R,w,Lt,ph,zhf,lift,drop,pegPull,boltPull,st,c}=D;
      const zmin=R===2?-drop-st-c:0,zmax=zhf+ph+lift,y=R===1?pegPull:R===2?boltPull:0;
      return {center:[0,R===2?0:-y/2,(zmin+zmax)/2],span:.8*Math.hypot(Lt,w+2*y,zmax-zmin),theta:-.65,phi:.9};}
  });
})();
