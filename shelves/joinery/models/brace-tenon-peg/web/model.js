// M02 · A6-03 · brace tenon and peg; seed: A4-11 bearing-seat logic.
// Choice: post end of a 45° brace; compression travels −x,−z along the brace.
// The post's sloping head face normal to that axis carries the brace shoulders.
// Peg retains during handling/reversal; it is not the compression bearing.
// Default tenon 8 wide × 6 high × 12 long; all cheeks gap .20, shoulders 0.
// Square coupon peg in square bore; no moulding draft; side-laid prints, not STL.
// Inspection choice: cut away the near post cheek above the mortise bottom.
// Full coupon restores it; peg and all bores stay coaxial at u=-l/2, v=0.
// Default peg 3 in a 3.4 bore crosses the full 8 mm tenon; frame all Explode stages.
(function () {
  const A=Atlas,P={stock:20,post_h:2.7,seat:.7,brace_l:2.3,brace_w:.8,brace_h:.6,
    tenon_w:.4,tenon_h:.3,tenon_l:.6,peg:.15,peg_proud:.25,clr:.2,open:0,cutaway:1};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P) {
    const s=P.stock,c=P.clr,k=Math.SQRT1_2,x=-s*P.seat/2,z=s*(P.post_h-P.seat/2);
    const w=s*P.tenon_w/2,h=s*P.tenon_h/2,l=s*P.tenon_l,bw=s*P.brace_w/2,bh=s*P.brace_h/2;
    return {s,c,k,x,z,w,h,l,bw,bh,r:s*P.peg/2+c,p:s*P.peg,L:s*P.brace_l,
      shoulder:4*bw*bh-4*w*h,wall:s/2-w-c,uv:(u,v)=>[x+k*(u-v),z+k*(u+v)]};
  }
  function pieces(P,D) {
    const {s,c,k,x,z,w,h,l,bw,bh,r,p,L,uv}=D,out=[];
    const poly=(a,y,Y)=>xz(a.map(([u,v])=>uv(u,v)),y,Y);
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const full=[[-s,0],[0,0],[0,s*(P.post_h-P.seat)],[-s*P.seat,s*P.post_h],[-s,s*P.post_h]];
    const bore=(pts,y,Y)=>{
      const q=A.poly(pts),hole=[[-l/2-r,-r],[-l/2-r,r],[-l/2+r,r],[-l/2+r,-r]].map(([u,v])=>uv(u,v));
      q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
    };
    pc(1,'post front cheek shoulder',[P.cutaway
      ? box(-s,0,-s/2,-w-c,0,uv(-l-c,-h-c)[1])
      : bore(full,-s/2,-w-c)]);
    pc(1,'post back cheek shoulder',[bore(full,w+c,s/2)]);
    const notch=[...full.slice(0,3),uv(0,-h-c),uv(-l-c,-h-c),uv(-l-c,h+c),uv(0,h+c),...full.slice(3)];
    pc(1,'post upper lower mortise cheeks',[xz(notch,-w-c,w+c)]);
    const ex=[[k*(l+s),0,k*(l+s)],[k*s,0,k*s]];
    pc(2,'brace shoulder',[poly([[0,-bh],[L,-bh],[L,bh],[0,bh]],-bw,bw)],1,ex);
    pc(2,'brace tenon',[bore([uv(-l,-h),uv(0,-h),uv(0,h),uv(-l,h)],-w,w)],1,ex);
    pc(3,'peg',[poly([[-l/2-p/2,-p/2],[-l/2+p/2,-p/2],[-l/2+p/2,p/2],[-l/2-p/2,p/2]],-s/2-s*P.peg_proud,s/2+s*P.peg_proud)],0,[0,-s*2,0],[0,-P.open,0]);
    return out;
  }
  function elevation(svg,P,D) {
    const {s,uv,bh,h,l,L}=D,o=[],poly=(pts,t)=>o.push(`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    svg.setAttribute('viewBox',`${-s-5} ${-D.z-L-10} ${s+L+20} ${D.z+L+20}`);
    poly([[-s,0],[0,0],[0,s*(P.post_h-P.seat)],uv(0,-h-P.clr),uv(-l-P.clr,-h-P.clr),uv(-l-P.clr,h+P.clr),uv(0,h+P.clr),[-s*P.seat,s*P.post_h],[-s,s*P.post_h]],'--p3');
    poly([[0,-bh],[L,-bh],[L,bh],[0,bh]].map(p=>uv(...p)),'--p4');
    poly([[-l,-h],[0,-h],[0,h],[-l,h]].map(p=>uv(...p)),'--p4');
    poly([[-l/2-D.p/2,-D.p/2],[-l/2+D.p/2,-D.p/2],[-l/2+D.p/2,D.p/2],[-l/2-D.p/2,D.p/2]].map(p=>uv(...p)),'--p5');
    const [ax,az]=uv(L*.8,bh+s*.3);o.push(`<path d="M${ax},${-az}l-10,10m0,-4v4h4" fill="none" stroke="var(--ink)"/>`);
    o.push(`<text x="${-s}" y="7" font-size="3">Compression ↙ · shoulder bears · peg retains</text>`);svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Brace tenon and peg',eyebrow:'design-library / joinery / brace-tenon-peg',
    blurb:'A 45° knee-brace end seats against an oblique post shoulder. The brace works in compression; the peg retains it.',meta:[['Index','A6-03'],['Choice','Post-end coupon']],
    how:['Compression travels along the brace into the sloping post face. Both shoulder lands bear; the peg only keeps the brace from falling out during handling or reversal.',
      'Insert along −x,−z at 45°, then drive the peg across y. Explode stage 0 removes the peg; the two segments of stage 1 both follow the brace’s own diagonal axis.',
      'Peg section cuts away the near post cheek above the mortise floor, exposing the peg entering the seated tenon. Full coupon restores the cheek and both shoulder lands. Square teaching bores simplify the print; this is a fit coupon, not a tension-brace capacity claim. Grain follows the brace.',
      'GAP: every timber version needs chisels and a mallet not recorded in the shop. The printed coupon is the point.',
      'Print the post on its broad side, brace on its y face and peg lengthwise. Watch the tenon root across layers. No moulding draft; make manufacturing solids before slicing.',
      'Post --p3 Overture red PETG; brace --p4 Overture white PETG; peg --p5 Overture green PETG. The separate fastener colour makes removal order visible.'],
    public:{title:'Brace tenon and peg',eyebrow:'Moraine Works / joinery / brace tenon',blurb:'A diagonal brace pushes through its shoulder into a post; a peg retains the end.',meta:[['Joint','A6-03'],['Force','Axial compression']],
      how:['The sloping post seat receives compression through the brace shoulder. The peg retains the joint during handling and force reversal.',
        'Peg section removes the near post cheek above the mortise floor so you can see the peg entering the seated tenon; Full coupon restores it. Slide the brace along its 45° axis and insert the peg. Explode withdraws the peg before moving the brace on that same axis.',
        'GAP: chisels and a mallet are not recorded. The printed coupon is the point: test the geometry without implying structural capacity.',
        'Print the members side down and peg lengthwise. Watch tenon-root layers; the colours identify the post, brace and fastener. No moulding draft is included.']},
    params:P,controls:[
      {type:'choice',key:'inspection',label:'View',options:[{label:'Peg section',set:{cutaway:1}},{label:'Full coupon',set:{cutaway:0}}],note:'View only: remove the near post cheek above the mortise floor to inspect peg engagement.',affects:'all'},
      {type:'choice',key:'section',label:'Stock size',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Scales both timber sections and the diagonal seat.',affects:'all'},
      {key:'stock',label:'Post section',min:20,max:139.7,step:.1,unit:' mm',note:'Brace proportions follow the post.',affects:'all'},
      {key:'tenon_l',label:'Tenon length / section',min:.45,max:.7,step:.05,note:'Engagement along the brace axis.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Normal cheek gap; shoulders remain seated.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:5,step:.5,unit:' mm',note:'View only; brace stays seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-25 -110 85 120',
    readouts:(P,D)=>[['View',P.cutaway?'Peg section — near cheek cut away':'Full coupon'],['Full-coupon shoulder bearing area',D.shoulder.toFixed(1)+' mm²','ok'],['Tenon length',D.l.toFixed(1)+' mm','ok'],['Cheek clearance',P.clr.toFixed(2)+' mm','ok'],
      ['Post cheek wall',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Assembles along','−x,−z at 45°, then peg +y']],
    // works.js checks the default view, and that is Peg section: the front cheek is cut away above the mortise
    // floor, so it asserts only the back cheek, its mirror. Full coupon passes all nine pairs (2026-09-25).
    works:{touch:[['brace tenon','post back cheek shoulder'],['brace tenon','post upper lower mortise cheeks'],
      ['brace shoulder','post back cheek shoulder'],['brace shoulder','post upper lower mortise cheeks'],['peg','brace tenon'],['peg','post back cheek shoulder']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'brace',tok:'--p4',qty:1,status:'design'},{n:3,name:'peg',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>{
      const top=D.z+D.k*(D.L+D.l+2*D.s+D.bh);
      return {center:[(D.x+D.k*(D.L+D.l+2*D.s+D.bh)-D.s)/2,-D.s,top/2],
        span:top*1.05,theta:-1.15,phi:1.15};
    }
  });
})();
