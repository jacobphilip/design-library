// M04 · A6-01 · English tying joint ✅ (TFG Glossary 2015); no seed.
// Roof load goes −z through tie/plate shoulders to the jowl's horizontal head.
// Plate spread +x is stopped by the tie's flared lap-dovetail cheeks.
// Choice: open eaves node; principal rafter omitted, no section or hidden fourth lock.
// View choice: frame the full swept envelope, including lifted timbers and withdrawn pegs.
// Post widens outward +x; separate inner teazle and outer plate tenon, square pegs.
// Default cheek gap .20; shoulder/lap bearing 0; blind tenon ends clear by .20.
// No moulding draft; print on broad sides, long grain/roads along members; not STL.
(function () {
  const A=Atlas,P={stock:20,post_h:2.25,jowl_start:1,jowl_out:1,plate_l:3,tie_l:2,
    member_h:.8,tie_w:.8,lap:.425,neck:.2,head:.4,teazle_x:-.275,teazle_w:.3,
    outer_x:.5,outer_w:.4,tenon_y:.4,tenon_h:.3,peg:.1,peg_proud:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,hole)=>{const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P) {
    const s=P.stock,c=P.clr,H=s*P.post_h,h=s*P.member_h,lap=s*P.lap,b=s*P.tie_w/2,w=s*P.tenon_y/2,t=s*P.tenon_h;
    const n=s*P.neck,e=s*P.head,X=s*P.jowl_out,m=(e-n)/X,g=c*Math.sqrt(1+m*m),p=s*P.peg;
    return {s,c,H,h,lap,b,w,t,n,e,X,g,p,r:p/2+c,L:s*P.plate_l/2,B:s*P.tie_l,
      tx:s*P.teazle_x,tw:s*P.teazle_w/2,ox:s*P.outer_x,ow:s*P.outer_w/2,pz:H+t/2,
      wall:Math.min(lap-t-c,s/2-w-c)};
  }
  function pieces(P,D) {
    const {s,c,H,h,lap,b,w,t,n,e,X,g,p,r,L,B,tx,tw,ox,ow,pz}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const hole=x=>[[x-r,pz-r],[x-r,pz+r],[x+r,pz+r],[x+r,pz-r]];
    const bored=(x,X,y,Y,z,Z,px)=>xz([[x,z],[X,z],[X,Z],[x,Z]],y,Y,hole(px));
    pc(1,'post jowl shoulders',[xz([[-s/2,0],[s/2,0],[s/2,s*P.jowl_start],[X,H],[-s/2,H]],-s/2,s/2)]);
    pc(1,'post teazle tenon',[bored(tx-tw,tx+tw,-w,w,H,H+t,tx)]);
    pc(1,'post outer tenon',[bored(ox-ow,ox+ow,-w,w,H,H+t,ox)]);
    const plateEx=[0,0,h+s],tieEx=[0,0,h+s*2];
    // Each socket is four real walls plus a roof; no solid fills either tenon.
    function socket(part,name,x,X,y,Y,cx,half,top,stage,ex) {
      pc(part,name+' left cheek',[box(x,cx-half-c,y,Y,H,top)],stage,ex);
      pc(part,name+' right cheek',[box(cx+half+c,X,y,Y,H,top)],stage,ex);
      pc(part,name+' front cheek',[bored(cx-half-c,cx+half+c,y,-w-c,H,top,cx)],stage,ex);
      pc(part,name+' back cheek',[bored(cx-half-c,cx+half+c,w+c,Y,H,top,cx)],stage,ex);
      pc(part,name+' blind-end roof',[box(cx-half-c,cx+half+c,-w-c,w+c,H+t+c,top)],stage,ex);
    }
    socket(2,'plate',0,X,-L,L,ox,ow,H+lap,2,plateEx);
    pc(2,'plate front dovetail cheek',[A.extrude(A.poly([[0,-L],[X,-L],[X,-e-g],[0,-n-g]]),h-lap,H+lap)],2,plateEx);
    pc(2,'plate back dovetail cheek',[A.extrude(A.poly([[0,n+g],[X,e+g],[X,L],[0,L]]),h-lap,H+lap)],2,plateEx);
    socket(3,'tie',-B,0,-b,b,tx,tw,H+h,1,tieEx);
    pc(3,'tie dovetail lap',[A.extrude(A.poly([[0,-n],[X,-e],[X,e],[0,n]]),h-lap,H+lap)],1,tieEx);
    for(const [cx,half,tag] of [[tx,b,'teazle peg'],[ox,L,'plate peg']])
      pc(4,tag,[box(cx-p/2,cx+p/2,-half-s*P.peg_proud,half+s*P.peg_proud,pz-p/2,pz+p/2)],0,[0,-2*(L+s),0],[0,-P.open,0]);
    return out;
  }
  function elevation(svg,P,D) {
    const {s,H,h,lap,b,w,t,n,e,X,L,B,tx,tw,ox,ow}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,z,dx,dz,tok)=>poly([[x,z],[x+dx,z],[x+dx,z+dz],[x,z+dz]],tok);
    svg.setAttribute('viewBox',`${-B-6} ${-H-h-2*L-15} ${B+X+20} ${H+h+2*L+30}`);
    poly([[-s/2,0],[s/2,0],[s/2,s*P.jowl_start],[X,H],[-s/2,H]],'--p3');
    rect(0,H,X,h,'--p4');rect(-B,H,B,h,'--p5');rect(0,H+lap,X,h-lap,'--p5');
    const base=H+h+L+8; // separate plan above elevation exposes the lap without sectioning the node.
    rect(0,base-L,X,2*L,'--p4');rect(-B,base-b,B,2*b,'--p5');
    poly([[0,base-n],[X,base-e],[X,base+e],[0,base+n]],'--p5');
    o.push(`<path d="M${X+3},${-H-h-3}v15m-2,-3l2,3 2,-3 M${X+1},${-base}h10m-3,-2l3,2 -3,2" stroke="var(--ink)" fill="none"/>`);
    o.push(`<text x="${-B}" y="8" font-size="3">Elevation: roof ↓ jowl · plan above: plate spread →</text>`);svg.innerHTML=o.join('');
  }
  const source='https://www.tfguild.org/downloads/Glossary2015.pdf';
  Atlas.run({title:'English tying joint',eyebrow:'design-library / joinery / english-tying-joint',
    blurb:'A jowled post carries a plate and tie. The tie’s lap-dovetail restrains outward plate spread; two separate post tenons locate the members.',meta:[['Index','A6-01'],['Name','✅ TFG glossary']],
    how:['Roof load bears downward through horizontal shoulders onto the enlarged jowl. Plate spreading outward meets the tie’s flared dovetail faces.',
      'Lower the plate over the outer post tenon, lower the tie onto the inner teazle tenon and plate lap, then insert both pegs. Explode: pegs 0, tie 1, plate 2. No section is removed from this open node.',
      '<a href="'+source+'">TFG glossary: English tying joint</a>. This coupon selects the three-interface node; the principal-rafter foot is an adjoining joint, omitted here.',
      'GAP: chisels and a mallet are not recorded. Every timber version needs them; the printed coupon is the point. Grain follows each timber, especially the widened post head.',
      'Print the post on its broad face, tie and plate side down, pegs lengthwise. Watch layers at the dovetail neck and jowl transition. No moulding draft; display mesh needs manufacturing CAD.',
      'Post --p3 Overture red PETG; plate --p4 Overture white PETG; tie --p5 Overture green PETG; pegs --p6 Anycubic translucent purple PETG. Four colours separate the three interfaces.'],
    public:{title:'English tying joint',eyebrow:'Moraine Works / joinery / English tying joint',blurb:'An enlarged post head joins a tie and wall plate through two tenons and a dovetail lap.',meta:[['Name','✅ Timber Framers Guild glossary'],['Interfaces','Post–tie, tie–plate, post–plate']],
      how:['Downward roof reaction reaches the enlarged post head through the member shoulders. The tie’s dovetail restrains outward plate movement.',
        'Assemble plate, tie, then pegs. Explode removes the pegs first, tie second and plate last. The open node is shown whole.',
        '<a href="'+source+'">The Timber Framers Guild glossary</a> identifies the teazle tenon, outer post tenon and lap-dovetail arrangement. The adjacent rafter foot is omitted.',
        'GAP: chisels and a mallet are not recorded. The printed coupon is the point; it demonstrates the three interfaces rather than structural capacity.',
        'Print members on broad sides and pegs lengthwise. Watch layers at the dovetail neck. Separate colours identify roles; no moulding draft is included.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Actual shaft section; jowl and member proportions follow.',affects:'all'},
      {key:'stock',label:'Post section',min:20,max:139.7,step:.1,unit:' mm',note:'Scales every timber dimension.',affects:'all'},
      {key:'head',label:'Dovetail half-head / section',min:.3,max:.45,step:.025,note:'Wider head increases the retaining flare.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Normal dovetail gap and mortise cheek gaps.',affects:'all'},
      {key:'open',label:'Withdraw pegs',min:0,max:5,step:.5,unit:' mm',note:'View only; all timbers stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -145 90 160',
    readouts:(P,D)=>[['Tenon cheek gap',P.clr.toFixed(2)+' mm','ok'],['Dovetail normal gap',P.clr.toFixed(2)+' mm','ok'],
      ['Jowl outward widening',(D.X-D.s/2).toFixed(1)+' mm','ok'],['Wood above plate tenon',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Assembly order','plate ↓, tie ↓, pegs →']],
    works:{touch:[...['left','right','front','back'].flatMap(side=>[[`post teazle tenon`,`tie ${side} cheek`],[`post outer tenon`,`plate ${side} cheek`],
      ['post jowl shoulders',`tie ${side} cheek`],['post jowl shoulders',`plate ${side} cheek`]]),
      ['tie dovetail lap','plate front dovetail cheek'],['tie dovetail lap','plate back dovetail cheek'],['tie dovetail lap','plate blind-end roof'],
      ['teazle peg','post teazle tenon'],['teazle peg','tie front cheek'],['plate peg','post outer tenon'],['plate peg','plate front cheek']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'plate',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'tie',tok:'--p5',qty:1,status:'design'},{n:4,name:'pegs',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>{
      const pegReach=Math.max(D.L,D.b)+D.s*P.peg_proud;
      const withdrawal=2*(D.L+D.s)+P.open,top=D.H+2*D.h+2*D.s;
      // A padded bounding sphere keeps the entire staged travel in the orbit view.
      return {center:[(D.X-D.B)/2,-withdrawal/2,top/2],
        span:.85*Math.hypot(D.B+D.X,2*pegReach+withdrawal,top),theta:-.65,phi:.9};
    }
  });
})();
