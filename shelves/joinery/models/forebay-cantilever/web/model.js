// A6-31 · Forebay cantilever ☑ HABS PA,15-SAMAC,1A-3 Cochranville barn forebay photo (the overhang carried out
// past the stable wall) + HABS PA-1259 sheet 6 (stone lower level). The joint geometry is the session's reading.
// Load −z: forebay wall (the post stub) → sill → beam ends → bending in the cantilevered beams; the stone wall's
// outer edge is the fulcrum (reaction +z); the inboard beam ends are held DOWN by the floor load inside (arrow).
// The sill is dapped over each beam end (housing depth `dap`), so it cannot slide along the beams and its own
// hang-down ties the two beam ends together; the post foot is a stub tenon into the sill (A6-22 is the full row).
// Choices: two beams, one sill, one post stub; no floor planks drawn (the hold-down is stated, not modelled);
// stone wall as one block. Defaults: overhang 30 of 60 inboard; dap 4; housing cheeks .20, seats 0; tenon 6×10×8.
// Explode: post 0, sill 1, beams 2, all +z (everything is laid on from above); wall stays. Dimension controls rebuild.
// Print wall and beams on a side, sill on its top (the daps face up), post on a side; watch the 4 mm mortise floor.
(function () {
  const A=Atlas,P={stock:20,wall_w:1.5,wall_h:1.2,wall_l:2,beam_w:1,beam_h:1.2,inboard:3,cant:1.5,sp:2,
    sill_w:1,sill_h:.8,sill_l:2.2,dap:.2,post_w:.8,post_h:1.5,tenon_x:.3,tenon_y:.5,tenon_d:.4,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){
    const s=P.stock,c=P.clr,ww=s*P.wall_w,wh=s*P.wall_h,Lw=s*P.wall_l,bw=s*P.beam_w,bh=s*P.beam_h,Lin=s*P.inboard,cant=s*P.cant;
    const sw=s*P.sill_w,sh=s*P.sill_h,Ls=s*P.sill_l,dap=s*P.dap,pw=s*P.post_w,ph=s*P.post_h,tx=s*P.tenon_x,ty=s*P.tenon_y,td=s*P.tenon_d;
    const yA=-s*P.sp/2,yB=s*P.sp/2,zb=wh+bh,zsb=zb-dap,zst=zsb+sh,x0=cant-sw,x1=cant,xc=cant-sw/2;
    return {s,c,ww,wh,Lw,bw,bh,Lin,cant,sw,sh,Ls,dap,pw,ph,tx,ty,td,yA,yB,zb,zsb,zst,x0,x1,xc,
      xm0:xc-tx/2-c,xm1:xc+tx/2+c,floor:zst-td-c-zsb,lever:cant/Lin,overBeam:zst-zb,gapPost:(yB-bw/2)-pw/2};
  }
  function pieces(P,D){
    const {s,c,ww,wh,Lw,bw,bh,Lin,cant,Ls,ty,td,pw,ph,yA,yB,zb,zsb,zst,x0,x1,xc,xm0,xm1,tx}=D,out=[];
    const pc=(part,tag,geos,stage,explode,at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    pc(1,'wall top',[box(-ww,0,-Lw,Lw,0,wh)],0,[0,0,0]);
    pc(2,'beam A',[box(-Lin,cant,yA-bw/2,yA+bw/2,wh,zb)],2,[0,0,s]);
    pc(2,'beam B',[box(-Lin,cant,yB-bw/2,yB+bw/2,wh,zb)],2,[0,0,s]);
    // the sill: full section hanging `dap` below the beam tops, dapped (housed) over each beam end, mortised for the post
    const sEx=[0,0,2*s],hA=[yA-bw/2-c,yA+bw/2+c],hB=[yB-bw/2-c,yB+bw/2+c],my=[-ty/2-c,ty/2+c];
    pc(3,'sill end A',[box(x0,x1,-Ls,hA[0],zsb,zst)],1,sEx);
    pc(3,'sill dap A',[box(x0,x1,hA[0],hA[1],zb,zst)],1,sEx);
    pc(3,'sill middle A',[box(x0,x1,hA[1],my[0],zsb,zst)],1,sEx);
    pc(3,'sill mortise front wall',[box(x0,xm0,my[0],my[1],zsb,zst)],1,sEx);
    pc(3,'sill mortise back wall',[box(xm1,x1,my[0],my[1],zsb,zst)],1,sEx);
    pc(3,'sill mortise floor',[box(xm0,xm1,my[0],my[1],zsb,zst-td-c)],1,sEx);
    pc(3,'sill middle B',[box(x0,x1,my[1],hB[0],zsb,zst)],1,sEx);
    pc(3,'sill dap B',[box(x0,x1,hB[0],hB[1],zb,zst)],1,sEx);
    pc(3,'sill end B',[box(x0,x1,hB[1],Ls,zsb,zst)],1,sEx);
    const pAt=[0,0,P.open],pEx=[0,0,3*s];
    pc(4,'wall post',[box(xc-pw/2,xc+pw/2,-pw/2,pw/2,zst,zst+ph)],0,pEx,pAt);
    pc(4,'post tenon',[box(xc-tx/2,xc+tx/2,-ty/2,ty/2,zst-td,zst)],0,pEx,pAt);
    return out;
  }
  function elevation(svg,P,D){
    const {c,ww,wh,Lin,cant,pw,ph,tx,td,zb,zsb,zst,x0,x1,xc,xm0,xm1}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rc=(x,X,z,Z,tok)=>poly([[x,z],[X,z],[X,Z],[x,Z]],tok);
    rc(-ww,0,0,wh,'--p3');rc(-Lin,cant,wh,zb,'--p4');                       // wall top; beam A behind the section plane
    rc(x0,xm0,zsb,zst,'--p5');rc(xm1,x1,zsb,zst,'--p5');rc(xm0,xm1,zsb,zst-td-c,'--p5');   // sill sectioned at y = 0
    rc(xc-pw/2,xc+pw/2,zst,zst+ph,'--p6');rc(xc-tx/2,xc+tx/2,zst-td,zst,'--p6');
    const arr=(x,z,dz)=>o.push(`<path d="M${x},${-z}v${-dz}m-2,${dz>0?3:-3}l2,${dz>0?-3:3} 2,${dz>0?3:-3}" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    arr(xc,zst+ph+10,-8);arr(-Lin+4,zb+10,-8);arr(-1,-2,8);
    o.push(`<text x="${-Lin}" y="${-(zb+13)}" font-size="3">floor load holds down</text><text x="${xc-8}" y="${-(zst+ph+12)}" font-size="3">forebay wall</text><text x="-8" y="6" font-size="3">fulcrum</text>`);
    o.push(`<text x="${-Lin}" y="14" font-size="3">Section at the post: the sill hangs ${D.dap.toFixed(0)} mm below the beam tops, dapped over each beam end.</text>`);
    svg.setAttribute('viewBox',`${-Lin-4} ${-zst-ph-16} ${Lin+cant+12} ${zst+ph+34}`);svg.innerHTML=o.join('');
  }
  const src='https://commons.wikimedia.org/wiki/File:FOREBAY_DETAIL,_FRONT_SECTION_OF_BARN_-_Barn,_State_Route_41,_Cochranville,_Chester_County,_PA_HABS_PA,15-SAMAC,1A-3.tiff';
  const src2='https://commons.wikimedia.org/wiki/File:Michael_Barn,_River_Road_(Middle_Smithfield_Township),_Shawnee_on_Delaware,_Monroe_County,_PA_HABS_PA,45-SHAWD.V,2A-_(sheet_6_of_15).tif';
  Atlas.run({title:'Forebay cantilever',eyebrow:'design-library / joinery / forebay-cantilever',
    blurb:'The upper floor’s beams run out past the stone stable wall and carry the forebay sill on their ends, the sill dapped over them and a wall post standing on the sill. The bank barn’s overhang, as a joint.',
    meta:[['Index','A6-31'],['Reference','☑ HABS PA,15-SAMAC,1A-3 photo; PA-1259 sheet 6'],['Interfaces','beam on wall, sill dapped on beam ends, post foot in sill']],
    how:['The forebay wall’s weight comes down the post onto the sill, from the sill onto the beam ends, and into the beams as bending. The stone wall’s outer edge is the fulcrum; the inboard ends of the beams are held down by the floor load inside the barn, which is why a forebay is never framed empty. Nothing here takes tension but the beams themselves.',
      'Lay the beams on the wall top, drop the sill onto their ends — its daps (housings) seat over each beam so it cannot slide along them and its hang-down ties the two ends together — then stand the post in its mortise. Explode: post, sill, beams, all straight up.',
      '<a href="'+src+'">HABS PA,15-SAMAC,1A-3, Cochranville barn</a> shows the forebay carried out past the stable wall; <a href="'+src2+'">HABS PA-1259, sheet 6</a> shows the stone lower level. The dap and the stub tenon are this catalogue’s reading of the joint, not measured from a drawing — the row is marked ☑ for that reason.',
      'Not drawn: the floor planks that provide the hold-down, and the peg in the post foot (A6-22 has it). The lever readout is overhang over inboard length; past 0.5 the floor has to be heavy to hold the inboard end down.',
      'GAP: no beam-sized timber is recorded here — a timber version is a purchase; the printed coupon is the point. In wood, the daps are cut after the beams are set, to the beams as laid, not to a drawing.',
      'Wall --p3 Anycubic translucent grey PETG (stone); beams --p4 Overture red; sill --p5 Overture white; post --p6 Overture green. Print the sill on its top so the daps face up, everything else on a side; the 4 mm floor under the post mortise is the thin spot.'],
    public:{title:'Forebay cantilever',eyebrow:'Moraine Works / joinery / Forebay cantilever',
      blurb:'Floor beams run out past a stone wall and carry the forebay sill on their ends; the sill is dapped over them and a wall post stands on the sill.',
      meta:[['Reference','☑ HABS PA,15-SAMAC,1A-3 photograph; HABS PA-1259 sheet 6'],['Interfaces','beam on wall, sill on beam ends, post foot in sill']],
      how:['The overhanging wall’s weight passes down the post to the sill, from the sill to the beam ends, and into the beams as bending. The stone wall’s outer edge is the fulcrum, and the floor load inside holds the inboard ends down.',
        'Beams are laid on the wall, the sill is dropped onto their ends with a shallow housing over each so it cannot slide along them, and the post stands in a mortise in the sill. Explode lifts post, sill and beams in turn.',
        '<a href="'+src+'">Historic American Buildings Survey PA,15-SAMAC,1A-3</a> shows the forebay carried past the stable wall; <a href="'+src2+'">HABS PA-1259, sheet 6</a> shows the stone lower level. The housing and stub tenon are this catalogue’s reading, not measured details.',
        'The floor planks that supply the hold-down are described, not drawn; the post foot peg belongs to its own entry. The lever readout is overhang over inboard length.',
        'Print the sill on its top so the housings face up and the other parts on a side. Colours separate wall, beams, sill and post; no structural sizing is implied.']},
    params:P,controls:[
      {key:'stock',label:'Beam width',min:15,max:40,step:.5,unit:' mm',note:'Scales every member.',affects:'all'},
      {key:'cant',label:'Overhang / beam width',min:1.2,max:2.5,step:.1,note:'How far the beams run out past the wall; the lever gets longer.',affects:'all'},
      {key:'inboard',label:'Inboard length / beam width',min:1.5,max:3.5,step:.1,note:'The beam inside the wall line — the arm the floor load holds down.',affects:'all'},
      {key:'dap',label:'Sill dap / beam width',min:0,max:.3,step:.05,note:'How far the sill hangs below the beam tops; at zero it just sits on them and can slide.',affects:'all'},
      {key:'beam_h',label:'Beam depth / width',min:.8,max:1.5,step:.1,note:'Deeper beams bend less; the sill rides up with them.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Dap cheeks and tenon cheeks; every seat bears at zero.',affects:'all'},
      {key:'open',label:'Lift post',min:0,max:5,step:.5,unit:' mm',note:'View only; sill and beams stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-64 -106 102 124',
    readouts:(P,D)=>[['Overhang / inboard',D.cant.toFixed(0)+' / '+D.Lin.toFixed(0)+' mm, lever '+D.lever.toFixed(2),D.lever>.5?'warn':'ok'],
      ['Sill dap over beams',D.dap.toFixed(1)+' mm',D.dap<=0?'warn':'ok'],['Sill over beam top',D.overBeam.toFixed(1)+' mm',D.overBeam<3?'warn':'ok'],
      ['Floor under post mortise',D.floor.toFixed(1)+' mm',D.floor<2?'warn':'ok'],['Post clear of beams',D.gapPost.toFixed(1)+' mm',D.gapPost<1?'warn':'ok'],
      ['Cheek gap',P.clr.toFixed(2)+' mm','ok'],['Assembles along','+z: beams, then sill, then post']],
    works:{touch:[['beam A','wall top'],['beam B','wall top'],['sill dap A','beam A'],['sill dap B','beam B'],['wall post','sill mortise front wall'],['post tenon','sill mortise floor']]},
    parts:[{n:1,name:'stone wall top',tok:'--p3',qty:1,status:'design'},{n:2,name:'floor beams',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'forebay sill',tok:'--p5',qty:1,status:'design'},{n:4,name:'wall post',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[(D.cant-D.Lin)/2,0,(D.zst+D.ph+3*D.s)/2],span:.8*Math.hypot(D.Lin+D.cant,2*D.Ls,D.zst+D.ph+3*D.s),theta:-.65,phi:.9})
  });
})();
