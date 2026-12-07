// A6-30 · Purlin post and purlin plate ✅ HABS PA-1259 Michael Barn, sheet 9 (Section B-B: plumb posts on the
// upper tie, braces up to the purlin plate, a collar between the pair) + HABS PA-6748 Ohler sheet 5 axonometric.
// Load −z: rafters → purlin plate → post top face (the head tenon only locates) → post → foot shoulders on the tie.
// Racking ±y along the barn is stopped by the V-braces bearing plumb on the post's y faces and level under the plate.
// Choice: straight (plumb, as drawn) or canted 12° — ⚠ the raked Pennsylvania German form is NOT in these
// drawings; built as a sheared post with plumb tenons and the collar shoulder cut to the rake. Braces drawn
// bare-faced (compression bears on the cuts); their own tenons and pegs are omitted and `how` says so.
// Defaults: tenons 8×14, cheeks .20, shoulders 0; collar tenon 8×12 in a 12 blind mortise, back wall 7.8, 3.8 above.
// Explode: braces 0 (±y, unpegged); pegs 1; plate +z and collar +x 2; post +z 3; tie stays. Dimension controls rebuild.
// Print tie/post/plate/collar on a side, braces on a side, pegs lengthwise; watch the thin post above the collar.
(function () {
  const A=Atlas,P={stock:20,cant:0,tie_h:1.4,tie_l:2,post_h:2.5,plate_l:2.6,plate_h:1,tenon_w:.4,tenon_l:.7,tenon_d:.6,
    head_d:.5,collar_w:.7,collar_h:.8,ct_w:.4,ct_h:.6,ct_d:.6,collar_z:.5,collar_l:2,brace_z:.6,brace_t:.5,brace_w:.5,
    peg:.15,peg_proud:.25,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const sq=(u,v,r)=>[[u-r,v-r],[u-r,v+r],[u+r,v+r],[u+r,v-r]];
  const rect=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]];
  const xz=(pts,y,Y,hole)=>{const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const yz=(pts,x,X,hole)=>{const f=a=>a.map(([y,z])=>[z,y]),q=A.poly(f(pts));if(hole)q.holes.push(A.poly(f(hole)));return A.extrude(q,X-x,0).rotateY(-Math.PI/2).translate(X,0,0);};
  function derive(P){
    const s=P.stock,c=P.clr,t=Math.tan(P.cant*Math.PI/180),th=s*P.tie_h,Lt=s*P.tie_l,top=th+s*P.post_h,Lp=s*P.plate_l,ph=s*P.plate_h;
    const tw=s*P.tenon_w,tl=s*P.tenon_l,td=s*P.tenon_d,hd=s*P.head_d,p=s*P.peg,r=p/2+c,proud=s*P.peg_proud;
    const ox=z=>(z-th)*t,xt=ox(top);                       // post centreline x at height z (the cant); head centre
    const zc=top-s*P.collar_z,cw=s*P.collar_w,ch=s*P.collar_h,ctw=s*P.ct_w,cth=s*P.ct_h,md=s*P.ct_d;
    const fx=z=>ox(z)+s/2,xb=fx(zc)-md-c,xp2=xb+c+md/2,zmLo=zc-cth/2-c,zmHi=zc+cth/2+c;
    const zb=th+s*P.brace_z,bt=s*P.brace_t,bw=s*P.brace_w,bv=bt*Math.SQRT2,xc=ox((zb+top)/2);
    return {s,c,t,th,Lt,top,Lp,ph,tw,tl,td,hd,p,r,proud,ox,xt,zc,cw,ch,ctw,cth,md,fx,xb,xp2,zmLo,zmHi,zb,bt,bw,bv,xc,
      zp1:th-td/2,zp3:top+hd/2,braceMargin:(s-bw)/2-(top-zb)/2*t,backWall:xb-(ox(zmHi)-s/2),above:top-zmHi,
      pegClear:(zc-p/2)-(zb+bv+proud+P.open),headY:s/2+top-zb,colEnd:fx(zc)+s*P.collar_l};
  }
  function pieces(P,D){
    const {s,c,th,Lt,top,Lp,ph,tw,tl,td,hd,p,r,proud,ox,xt,zc,cw,ctw,cth,ch,fx,xb,xp2,zmLo,zmHi,zb,bw,bv,xc,zp1,zp3,colEnd}=D,out=[];
    const pc=(part,tag,geos,stage,explode,at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const para=(z,Z)=>[[ox(z)-s/2,z],[ox(z)+s/2,z],[ox(Z)+s/2,Z],[ox(Z)-s/2,Z]];   // a post slice, sheared by the cant
    const stay=[0,0,0],pegAt=[0,-P.open,0],postEx=[0,0,1.2*s],plateEx=[0,0,2*s],colEx=[2*s,0,0];
    // 1 tie: two blocks, two bored cheeks, a floor — the foot mortise is the space they miss
    pc(1,'tie left',[box(-Lt,-tw/2-c,-s/2,s/2,0,th)],0,stay);
    pc(1,'tie right',[box(tw/2+c,Lt,-s/2,s/2,0,th)],0,stay);
    pc(1,'tie front cheek',[xz(rect(-tw/2-c,tw/2+c,0,th),-s/2,-tl/2-c,sq(0,zp1,r))],0,stay);
    pc(1,'tie back cheek',[xz(rect(-tw/2-c,tw/2+c,0,th),tl/2+c,s/2,sq(0,zp1,r))],0,stay);
    pc(1,'tie floor',[box(-tw/2-c,tw/2+c,-tl/2-c,tl/2+c,0,th-td-c)],0,stay);
    // 2 post: foot tenon, shaft below the collar mortise, two bored cheeks + a back wall beside it, block above, head tenon
    pc(2,'post foot tenon',[xz(rect(-tw/2,tw/2,th-td,th),-tl/2,tl/2,sq(0,zp1,r))],3,postEx);
    pc(2,'post lower shaft',[xz(para(th,zmLo),-s/2,s/2)],3,postEx);
    pc(2,'post front cheek',[xz(para(zmLo,zmHi),-s/2,-ctw/2-c,sq(xp2,zc,r))],3,postEx);
    pc(2,'post back cheek',[xz(para(zmLo,zmHi),ctw/2+c,s/2,sq(xp2,zc,r))],3,postEx);
    pc(2,'post mortise back wall',[xz([[ox(zmLo)-s/2,zmLo],[xb,zmLo],[xb,zmHi],[ox(zmHi)-s/2,zmHi]],-ctw/2-c,ctw/2+c)],3,postEx);
    pc(2,'post upper block',[xz(para(zmHi,top),-s/2,s/2)],3,postEx);
    pc(2,'post head tenon',[yz(rect(-tl/2,tl/2,top,top+hd),xt-tw/2,xt+tw/2,sq(0,zp3,r))],3,postEx);
    // 3 purlin plate along y: two bored walls, two cheeks, a roof over the head tenon
    pc(3,'plate near wall',[yz(rect(-Lp,Lp,top,top+ph),xt-s/2,xt-tw/2-c,sq(0,zp3,r))],2,plateEx);
    pc(3,'plate far wall',[yz(rect(-Lp,Lp,top,top+ph),xt+tw/2+c,xt+s/2,sq(0,zp3,r))],2,plateEx);
    pc(3,'plate front cheek',[box(xt-tw/2-c,xt+tw/2+c,-Lp,-tl/2-c,top,top+ph)],2,plateEx);
    pc(3,'plate back cheek',[box(xt-tw/2-c,xt+tw/2+c,tl/2+c,Lp,top,top+ph)],2,plateEx);
    pc(3,'plate roof',[box(xt-tw/2-c,xt+tw/2+c,-tl/2-c,tl/2+c,top+hd+c,top+ph)],2,plateEx);
    // 4 collar: body with its shoulder cut to the post face, tenon into the blind mortise
    const z1=zc-cth/2,z2=zc+cth/2,z3=zc-ch/2,z4=zc+ch/2;
    pc(4,'collar beam',[xz([[fx(z3),z3],[colEnd,z3],[colEnd,z4],[fx(z4),z4]],-cw/2,cw/2)],2,colEx);
    pc(4,'collar tenon',[xz([[xb+c,z1],[fx(z1),z1],[fx(z2),z2],[xb+c,z2]],-ctw/2,ctw/2,sq(xp2,zc,r))],2,colEx);
    // 5 braces: 45° bars, foot cut plumb against the post's y face, head cut level under the plate
    for(const sgn of [1,-1]){
      const pts=[[s/2,zb],[s/2+top-zb,top],[s/2+top-zb-bv,top],[s/2,zb+bv]].map(([y,z])=>[sgn*y,z]);
      pc(5,`brace ${sgn>0?'+y':'-y'}`,[yz(pts,xc-bw/2,xc+bw/2)],0,[0,sgn*1.5*s,0]);
    }
    // 6 pegs: foot and collar along y, plate along x
    pc(6,'foot peg',[box(-p/2,p/2,-s/2-proud,s/2+proud,zp1-p/2,zp1+p/2)],1,[0,-1.5*s,0],pegAt);
    pc(6,'collar peg',[box(xp2-p/2,xp2+p/2,-s/2-proud,s/2+proud,zc-p/2,zc+p/2)],1,[0,-1.5*s,0],pegAt);
    pc(6,'plate peg',[box(xt-s/2-proud,xt+s/2+proud,-p/2,p/2,zp3-p/2,zp3+p/2)],1,[-1.5*s,0,0],[-P.open,0,0]);
    return out;
  }
  function elevation(svg,P,D){
    const {s,c,th,Lt,top,ph,tw,tl,td,hd,p,proud,ox,xt,zc,ch,cth,fx,xb,xp2,zp1,zp3,colEnd}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rc=(x,X,z,Z,tok)=>poly(rect(x,X,z,Z),tok);
    rc(-Lt,Lt,0,th,'--p3');                                                   // tie, sectioned at y = 0
    poly([[ox(th)-s/2,th],[ox(th)+s/2,th],[ox(top)+s/2,top],[ox(top)-s/2,top]],'--p4');
    rc(-tw/2,tw/2,th-td,th,'--p4');rc(xt-tw/2,xt+tw/2,top,top+hd,'--p4');   // foot and head tenons
    rc(xt-s/2,xt+s/2,top,top+ph,'--p5');rc(xt-tw/2,xt+tw/2,top,top+hd,'--p4');
    poly([[fx(zc-ch/2),zc-ch/2],[colEnd,zc-ch/2],[colEnd,zc+ch/2],[fx(zc+ch/2),zc+ch/2]],'--p6');
    poly([[xb+c,zc-cth/2],[fx(zc-cth/2),zc-cth/2],[fx(zc+cth/2),zc+cth/2],[xb+c,zc+cth/2]],'--p6');
    rc(-p/2,p/2,zp1-p/2,zp1+p/2,'--p7');rc(xp2-p/2,xp2+p/2,zc-p/2,zc+p/2,'--p7');rc(xt-s/2-proud,xt+s/2+proud,zp3-p/2,zp3+p/2,'--p7');
    o.push(`<path d="M${xt},${-top-ph-10}v8m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${-Lt}" y="7" font-size="3">Transverse section: roof load ↓ plate → post → tie. Braces lie in the other plane (along the barn).</text>`);
    svg.setAttribute('viewBox',`${-Lt-4} ${-top-ph-14} ${Lt+colEnd+10} ${top+ph+24}`);svg.innerHTML=o.join('');
  }
  const src='https://commons.wikimedia.org/wiki/File:Michael_Barn,_River_Road_(Middle_Smithfield_Township),_Shawnee_on_Delaware,_Monroe_County,_PA_HABS_PA,45-SHAWD.V,2A-_(sheet_9_of_15).tif',src2='https://commons.wikimedia.org/wiki/File:Barn-_Sections,_Framing_Axonometric_-_Ohler_Farmstead,_1375_Mill_Run_Road,_Mill_Run,_Fayette_County,_PA_HABS_PA-6748_(sheet_5_of_6).tif';
  Atlas.run({title:'Purlin post and purlin plate',eyebrow:'design-library / joinery / purlin-post',
    blurb:'A post standing on the upper tie beam carries the purlin plate on a head tenon; a V of braces up to the plate stops it racking along the barn, and a collar ties the pair of posts across it. The bank barn’s roof carriage.',
    meta:[['Index','A6-30'],['Reference','✅ HABS PA-1259 sheet 9; PA-6748 sheet 5'],['Interfaces','foot tenon, head tenon, collar tenon, two brace seats']],
    how:['The rafters’ mid-span load comes down the purlin plate onto the post’s top face and out through the foot shoulders onto the tie. The head and foot tenons only locate; the pegs hold the frame together while it is raised and against wind uplift, not against the roof’s weight.',
      'Racking along the barn is the plate’s enemy, so a V of braces rises from each post to the plate: each brace foot bears plumb on the post’s side, its head level on the plate’s underside. The collar tenons into the post’s inner face and ties the pair of posts across the barn.',
      '<a href="'+src+'">HABS PA-1259, Michael Barn</a>, sheet 9 (Section B-B) shows the posts plumb on the upper-loft tie with the collar between them; the Ohler axonometric (<a href="'+src2+'">HABS PA-6748</a>, sheet 5) shows the plate running along the post heads. The canted form leans the post outward; it is the common Pennsylvania German form but NOT in these drawings, so the choice is marked.',
      'Simplifications, stated: the braces are drawn bare-faced — the compression seats are the joint, and their own tenons and pegs are left out; the collar is a stub. Explode: braces slide out along the plate first, then the pegs, then plate up and collar out, then the post lifts off the tie.',
      'GAP: no 6x or 8x timber is recorded here — a timber version is a purchase; the printed coupon is the point. Cut the canted post’s tenons plumb and its collar shoulder to the rake, as the model does.',
      'Tie --p3 Overture red PETG; post --p4 Overture white; plate --p5 Overture green; collar --p6 Anycubic translucent grey; braces --p1 Anycubic translucent clear; pegs --p7 Anycubic translucent purple. Print members on a side, pegs lengthwise; the 3.8 mm of post above the collar mortise is the thin spot.'],
    public:{title:'Purlin post and purlin plate',eyebrow:'Moraine Works / joinery / Purlin post and purlin plate',
      blurb:'A post on the upper tie carries the purlin plate on a head tenon, braced in a V along the barn and collared to its twin across it.',
      meta:[['Reference','✅ HABS PA-1259 Michael Barn, sheet 9; HABS PA-6748 Ohler barn, sheet 5'],['Interfaces','foot tenon, head tenon, collar tenon, two brace seats']],
      how:['Roof load comes down the purlin plate onto the post’s top face and through the post to the tie. The tenons at head and foot locate; the pegs hold the frame together during raising and against uplift.',
        'A V of braces from each post to the plate stops the plate racking along the barn: each brace bears plumb on the post’s side and level under the plate. The collar ties the pair of posts across the barn.',
        '<a href="'+src+'">Historic American Buildings Survey PA-1259, Michael Barn</a>, sheet 9, shows the posts plumb with the collar between; the <a href="'+src2+'">Ohler barn axonometric</a> shows the plate along the post heads. The canted (outward-leaning) post is a common regional form but is not in these drawings, so it is offered as a marked choice.',
        'The braces are drawn without their own tenons so the bearing cuts read; the collar is a stub. Explode removes braces, pegs, plate and collar, then lifts the post off the tie.',
        'Print the members on a side and the pegs lengthwise. Colours separate the six roles; no structural sizing is implied.']},
    params:P,controls:[
      {type:'choice',key:'form',label:'Post',options:[{label:'Straight (plumb, as drawn)',set:{cant:0}},{label:'Canted 12° (not in the drawings)',set:{cant:12}}],note:'Plumb as sheet 9 shows, or raked outward, the Pennsylvania German form.',affects:'all'},
      {key:'cant',label:'Cant',min:0,max:15,step:1,unit:'°',note:'Outward rake of the post; tenons stay plumb, the collar shoulder follows the face.',affects:'all'},
      {key:'stock',label:'Post section',min:15,max:40,step:.5,unit:' mm',note:'Scales every member.',affects:'all'},
      {key:'brace_z',label:'Brace foot height / section',min:.5,max:.8,step:.05,note:'Where the brace foot meets the post; higher is a steeper reach to the plate.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Tenon cheek and peg bore gaps; shoulders bear at zero.',affects:'all'},
      {key:'open',label:'Withdraw pegs',min:0,max:5,step:.5,unit:' mm',note:'View only; the timbers stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-44 -112 94 122',
    readouts:(P,D)=>[['Tenon cheek gap',P.clr.toFixed(2)+' mm','ok'],['Post above collar mortise',D.above.toFixed(1)+' mm',D.above<2?'warn':'ok'],
      ['Wall behind collar tenon',D.backWall.toFixed(1)+' mm',D.backWall<2?'warn':'ok'],['Brace inside post and plate',D.braceMargin.toFixed(1)+' mm',D.braceMargin<0?'warn':'ok'],
      ['Brace clears collar peg',D.pegClear.toFixed(1)+' mm',D.pegClear<0?'warn':'ok'],['Post form',P.cant?'canted '+P.cant+'°, not in the drawings':'plumb, as sheet 9'],
      ['Assembly order','post ↓ tie · collar → post · plate ↓ · pegs · braces']],
    works:{touch:[['post lower shaft','tie left'],['post lower shaft','tie right'],['post foot tenon','tie front cheek'],['plate near wall','post upper block'],
      ['collar beam','post upper block'],['collar tenon','post mortise back wall'],['brace +y','post lower shaft'],['brace -y','post lower shaft'],
      ['brace +y','plate back cheek'],['brace -y','plate front cheek'],['foot peg','post foot tenon'],['collar peg','collar tenon'],['plate peg','post head tenon']]},
    parts:[{n:1,name:'tie beam',tok:'--p3',qty:1,status:'design'},{n:2,name:'purlin post',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'purlin plate',tok:'--p5',qty:1,status:'design'},{n:4,name:'collar',tok:'--p6',qty:1,status:'design'},
      {n:5,name:'braces',tok:'--p1',qty:2,status:'design'},{n:6,name:'pegs',tok:'--p7',qty:3,status:'design'}],
    view:(P,D)=>({center:[D.xt/2+D.s/2,0,(D.top+D.ph+2*D.s)/2],span:.75*Math.hypot(2*D.Lt+2*D.s,2*D.Lp+3*D.s,D.top+D.ph+2*D.s),theta:-.65,phi:.9})
  });
})();
