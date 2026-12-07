// M03 · A6-05 · shouldered / diminished housing; choice: girt into post side.
// Beam weight acts −z onto the horizontal housing ledge, never onto the peg.
// Full housing has constant depth; diminished housing tapers to zero at beam top.
// Tenon locates sideways; housing depth and tenon length are independent params.
// Default ledge 4; tenon 8 × 8 × 10; cheek gap .20, bearing shoulder gap 0.
// No moulding draft; side-laid print coupon shows fit, not a printable solid.
// Review choice: expose the assembled centre section below the intact 3D joint.
// Shared mortise outline shows the seat touching while tip and peg remain clear.
(function () {
  const A=Atlas,P={stock:20,post_h:3,beam_l:2.5,beam_w:.75,beam_h:1,level:1,
    housing:'full',ledge:.2,tenon_l:.5,tenon_w:.4,tenon_h:.4,peg:.15,peg_proud:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,hole)=>{const s=A.poly(pts);if(hole)s.holes.push(A.poly(hole));return A.extrude(s,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P) {
    const s=P.stock,c=P.clr,d=s*P.ledge,l=s*P.tenon_l,z=s*P.level,h=s*P.beam_h,H=s*P.post_h;
    const w=s*P.tenon_w/2,t=s*P.tenon_h/2,b=s*P.beam_w/2,mid=z+h/2,p=s*P.peg,r=p/2+c;
    return {s,c,d,l,z,h,H,w,t,b,mid,p,r,L:s*P.beam_l,px:-d-l/2,back:s-d-l-c,
      face:Z=>P.housing==='diminished'?-d*(z+h-Z)/h:-d};
  }
  function mortiseProfile(D) {
    const {s,z,h,H,face,mid,t,c,d,l}=D;
    return [[-s,0],[0,0],[0,z],[face(z),z],[face(mid-t-c),mid-t-c],[-d-l-c,mid-t-c],
      [-d-l-c,mid+t+c],[face(mid+t+c),mid+t+c],[face(z+h),z+h],[0,z+h],[0,H],[-s,H]];
  }
  function pieces(P,D) {
    const {s,c,d,l,z,h,H,w,t,b,mid,p,r,L,px,face}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const hole=[[px-r,mid-r],[px-r,mid+r],[px+r,mid+r],[px+r,mid-r]];
    const full=[[-s,0],[0,0],[0,H],[-s,H]];
    const housed=[[-s,0],[0,0],[0,z],[face(z),z],[face(z+h),z+h],[0,z+h],[0,H],[-s,H]];
    pc(1,'post outer cheeks',[xz(full,-s/2,-b-c,hole),xz(full,b+c,s/2,hole)]);
    pc(1,'post front tenon cheek',[xz(housed,-b-c,-w-c,hole)]);
    pc(1,'post back tenon cheek',[xz(housed,w+c,b+c,hole)]);
    pc(1,'post ledge and tenon edges',[xz(mortiseProfile(D),-w-c,w+c)]);
    const ex=[s+l+L/2,0,0];
    pc(2,'beam bearing shoulder',[xz([[face(z),z],[L,z],[L,z+h],[face(z+h),z+h]],-b,b)],1,ex);
    // The tenon ends at the sloping housing face; one continuous printed beam.
    pc(2,'beam tenon',[xz([[-d-l,mid-t],[face(mid-t),mid-t],[face(mid+t),mid+t],[-d-l,mid+t]],-w,w,hole)],1,ex);
    pc(3,'peg',[box(px-p/2,px+p/2,-s/2-s*P.peg_proud,s/2+s*P.peg_proud,mid-p/2,mid+p/2)],0,[0,-s*2,0],[0,-P.open,0]);
    return out;
  }
  const sectionBox=D=>`${-D.s*1.25} ${-D.H-D.s*.5} ${D.s*1.5+D.L} ${D.H+D.s*1.1}`;
  function section(P,D) {
    const {s,z,h,H,L,face,mid,t,d,l,px,p,r,c}=D,o=[];
    const path=a=>`M${a.map(([x,z])=>`${x},${-z}`).join('L')}Z`;
    const poly=(a,tok,hole)=>o.push(`<path d="${path(a)}${hole?path(hole):''}" fill-rule="evenodd" fill="var(${tok})" stroke="var(--ink)" stroke-width="${s*.002}"/>`);
    const label=(x,z,text)=>o.push(`<text x="${x}" y="${-z}" font-size="${s*.12}" fill="var(--ink)">${text}</text>`);
    const line=a=>o.push(`<polyline points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="${s*.008}"/>`);
    poly(mortiseProfile(D),'--p3');
    poly([[face(z),z],[L,z],[L,z+h],[face(z+h),z+h]],'--p4');
    poly([[-d-l,mid-t],[face(mid-t),mid-t],[face(mid+t),mid+t],[-d-l,mid+t]],'--p4',
      [[px-r,mid-r],[px-r,mid+r],[px+r,mid+r],[px+r,mid-r]]);
    poly([[px-p/2,mid-p/2],[px+p/2,mid-p/2],[px+p/2,mid+p/2],[px-p/2,mid+p/2]],'--p5');
    label(-s,H+s*.2,`${P.housing} housing · assembled section y=0`);
    line([[L*.7,z+h+s*.55],[L*.7,z+h+s*.1]]);
    line([[L*.7-s*.07,z+h+s*.2],[L*.7,z+h+s*.1],[L*.7+s*.07,z+h+s*.2]]);
    label(L*.35,z+h+s*.65,'Beam weight');
    line([[-d/2,z],[s*.4,z-s*.45],[L*.9,z-s*.45]]);
    label(s*.4,z-s*.65,'Ledge contact · gap 0 mm');
    line([[px,mid+r],[s*.4,mid+s*.25],[L*.9,mid+s*.25]]);
    label(s*.4,mid+s*.35,`Peg gap ${c.toFixed(2)} mm / face`);
    label(s*.25,s*.35,`Tenon tip gap ${c.toFixed(2)} mm`);
    label(-s,-s*.25,`Housing depth: ${(-face(z)).toFixed(1)} mm bottom → ${(-face(z+h)).toFixed(1)} mm top`);
    return o.join('');
  }
  function elevation(svg,P,D) {
    svg.setAttribute('viewBox',sectionBox(D));
    svg.innerHTML=section(P,D);
  }
  Atlas.run({title:'Shouldered housing',eyebrow:'design-library / joinery / shouldered-housing',
    blurb:'A girt rests on a cut ledge in a post. Its tenon locates the beam; a peg retains the assembly.',meta:[['Index','A6-05'],['Variant','Full or diminished housing']],
    how:['Downward beam load lands on the bottom housing ledge. The tenon cheeks locate sideways; the peg retains withdrawal without carrying the beam’s weight.',
      'Choose full housing for constant depth or diminished for a depth tapering to zero at the upper edge. Slide the beam along −x, then insert the peg along y. Explode takes the peg first, then withdraws the beam along +x off the ledge.',
      'Housing depth and tenon length have independent proportions. The post is emitted around the housing and mortise voids. End clearance keeps the tenon from bottoming before the shoulder seats.',
      'GAP: chisels and a mallet are not recorded. Every wood version needs them; the printed coupon is the point. Grain runs along the beam and up the post.',
      'Print post and beam side down and peg lengthwise. Watch the diminished lip and tenon-root layers. No moulding draft; Atlas is display geometry, not a slicing solid.',
      'Post --p3 Overture red PETG; beam --p4 Overture white PETG; peg --p5 Overture green PETG. Distinct roles make the ledge visible when exploded.'],
    public:{title:'Shouldered housing',eyebrow:'Moraine Works / joinery / shouldered housing',blurb:'A bearing ledge supports a beam end while a tenon controls sideways movement.',meta:[['Joint','A6-05'],['Variants','Full and diminished']],
      how:['Beam weight bears on the housing’s bottom ledge. A peg holds the assembly together; it does not replace the seat.',
        'The diminished option tapers the recess to zero at its upper edge. Insert the beam horizontally before the peg; Explode reverses that order.',
        'GAP: chisels and a mallet are not recorded. The printed coupon is the point, showing fit and assembly before cutting timber.',
        'Print the members on their sides and peg lengthwise. Watch layers at the tenon root. Colours distinguish roles; no moulding draft or structural capacity is implied.']},
    params:P,controls:[
      {type:'choice',key:'housing',label:'Housing',options:[{label:'full',set:{housing:'full'}},{label:'diminished',set:{housing:'diminished'}}],note:'Diminished depth tapers to zero at the top.',affects:'all'},
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Scales all timber proportions.',affects:'all'},
      {key:'stock',label:'Post section',min:20,max:139.7,step:.1,unit:' mm',note:'Beam section follows its width and height ratios.',affects:'all'},
      {key:'ledge',label:'Housing depth / section',min:.15,max:.25,step:.025,note:'Bearing ledge depth independent of tenon length.',affects:'all'},
      {key:'tenon_l',label:'Tenon length / section',min:.4,max:.6,step:.025,note:'Deeper mortise leaves less post behind it.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Positive print-fit cheek and blind-end gaps; bearing seat stays in contact.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:5,step:.5,unit:' mm',note:'View only.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-25 -68 85 80',
    sheetsTitle:'Bearing section',sheetsBlurb:'The assembled joint cut through the tenon and peg. Change Housing to compare constant depth with the diminished taper.',
    sheets:(P,D)=>[{id:'bearing-section',title:'Assembled bearing contact',tag:P.housing,
      html:`<svg viewBox="${sectionBox(D)}" role="img" aria-label="Assembled centre section showing ledge contact, tenon clearance and housing depth" style="width:100%;height:auto">${section(P,D)}</svg><p>The beam underside and ledge share the same height. The tenon tip and peg have clearance, so the ledge is already supporting the seated beam. This section stays assembled while Explode or Withdraw peg opens the 3D view.</p>`}],
    readouts:(P,D)=>[['Bearing ledge depth',D.d.toFixed(1)+' mm','ok'],['Post behind housing',(D.s-D.d).toFixed(1)+' mm','ok'],
      ['Post behind mortise',D.back.toFixed(1)+' mm',D.back<2?'warn':'ok'],['Tenon length',D.l.toFixed(1)+' mm'],['Fit per cheek',P.clr.toFixed(2)+' mm','ok'],['Assembles along','beam −x, peg +y']],
    works:{touch:[['beam tenon','post front tenon cheek'],['beam tenon','post back tenon cheek'],['beam tenon','post ledge and tenon edges'],
      ['beam bearing shoulder','post front tenon cheek'],['beam bearing shoulder','post back tenon cheek'],['beam bearing shoulder','post ledge and tenon edges'],['beam bearing shoulder','post outer cheeks'],
      ['peg','beam tenon'],['peg','post front tenon cheek'],['peg','post back tenon cheek']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'beam',tok:'--p4',qty:1,status:'design'},{n:3,name:'peg',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[(D.L-D.s)/2,0,D.H/2],span:Math.max(D.s+D.L,D.H)*1.2,theta:-.8,phi:1.05})
  });
})();
