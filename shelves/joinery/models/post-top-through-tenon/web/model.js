// M01 · A6-02 / A2-09 · post-top through tenon; seed: drawbored-tenon.
// Tie weight acts −z on the post's horizontal shoulders; peg resists withdrawal.
// Choice: square teaching peg, UNDRIVEN at the offset bore; wood bends when driven.
// Tenon bore is 1/16 in toward shoulder at reference 4x4, proportioned for coupon.
// Proud end remains above tie; peg crosses tie and tenon below its top surface.
// Default tenon 8 × 12 in 8.4 × 12.4 mortise; shoulder gap 0; proud 8 mm.
// Review choice: frame the full explode and show a true-scale YZ bore section.
// No moulding draft: print separate side-laid coupons; display mesh is not an STL.
(function () {
  const A=Atlas, P={stock:20, post_h:2.5, tie_l:3.5, tie_h:1, tenon_x:.4, tenon_y:.6,
    proud:.4, peg:.15, peg_level:.72, peg_tip:.2, peg_tail:.35, inch:25.4, reference:88.9, offset_in:1/16, clr:.2, open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function bored(x,X,y,Y,z,Z,hx,hz,r) {
    const s=A.poly([[x,z],[X,z],[X,Z],[x,Z]]);
    s.holes.push(A.poly([[hx-r,hz-r],[hx-r,hz+r],[hx+r,hz+r],[hx+r,hz-r]]));
    return A.extrude(s,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  }
  function derive(P) {
    const s=P.stock,c=P.clr,H=s*P.post_h,h=s*P.tie_h,a=s*P.tenon_x/2,b=s*P.tenon_y/2;
    const p=s*P.peg,r=p/2+c,z=H+h*P.peg_level,off=P.inch*P.offset_in*s/P.reference;
    return {s,c,H,h,a,b,p,r,z,off,L:s*P.tie_l/2,top:H+h+s*P.proud,shoulder:s/2-a-c,
      proud:s*P.proud,pegEnd:-b-c,pegStart:-s/2-s*P.peg_tail,tip:s*P.peg_tip};
  }
  function pieces(P,D) {
    const {s,c,H,h,a,b,p,r,z,off,L,top}=D, out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    pc(1,'post shoulders',[box(-s/2,s/2,-s/2,s/2,0,H)]);
    pc(1,'post tenon',[bored(-a,a,-b,b,H,top,0,z-off,r)]);
    const ex=[0,0,h+D.proud+s];
    pc(2,'tie left cheek',[box(-L,-a-c,-s/2,s/2,H,H+h)],1,ex);
    pc(2,'tie right cheek',[box(a+c,L,-s/2,s/2,H,H+h)],1,ex);
    pc(2,'tie front cheek',[bored(-a-c,a+c,-s/2,-b-c,H,H+h,0,z,r)],1,ex);
    pc(2,'tie back cheek',[bored(-a-c,a+c,b+c,s/2,H,H+h,0,z,r)],1,ex);
    // Tapered nose stops at the tenon mouth; no fictitious rigid driven drawbore.
    const tip=D.pegEnd,base=tip-D.tip;
    const peg= A.extrude(A.poly([[D.pegStart,z-p/2],[base,z-p/2],[tip,z],[base,z+p/2],[D.pegStart,z+p/2]]),p,-p/2)
      .rotateZ(Math.PI/2).rotateY(Math.PI/2); // local (drive,z,thickness) -> world (thickness,drive,z)
    pc(3,'peg',[peg],0,[0,-s*2,0],[0,-P.open,0]);
    return out;
  }
  function boreSection(P,D) {
    const {s,c,H,h,b,top,z,off,r,p}=D,o=[],line=s*.005;
    const rect=(y,lo,w,hi,t)=>o.push(`<rect x="${y}" y="${-hi}" width="${w}" height="${hi-lo}" fill="var(${t})" stroke="var(--ink)" stroke-width="${line}"/>`);
    // Section at x=0: all three bores are empty bands through their member.
    rect(-s/2,H-s*.2,s,H,'--p3');
    for(const [y,Y,lo,hi,axis,t] of [[-b,b,H,top,z-off,'--p3'],
      [-s/2,-b-c,H,H+h,z,'--p4'],[b+c,s/2,H,H+h,z,'--p4']]) {
      rect(y,lo,Y-y,axis-r,t);rect(y,axis+r,Y-y,hi,t);
    }
    const tip=D.pegEnd-P.open,base=tip-D.tip,start=D.pegStart-P.open;
    o.push(`<polygon points="${start},${-z+p/2} ${base},${-z+p/2} ${tip},${-z} ${base},${-z-p/2} ${start},${-z-p/2}" fill="var(--p5)" stroke="var(--ink)" stroke-width="${line}"/>`);
    o.push(`<path d="M${-s*.65},${-z}H${s*.8} M${-b},${-z+off}H${s*.8}" stroke="var(--ink)" stroke-width="${line/2}" stroke-dasharray="${s*.035} ${s*.02}"/>`);
    o.push(`<path d="M${s*.72},${-z}v${off} M${s*.69},${-z}h${s*.06} M${s*.69},${-z+off}h${s*.06}" stroke="var(--ink)" stroke-width="${line/2}" fill="none"/>`);
    o.push(`<path d="M${-s*.42},${-H-h-s*.15}v${s*.15}m${-s*.04},${-s*.05}l${s*.04},${s*.05} ${s*.04},${-s*.05}" stroke="var(--ink)" stroke-width="${line}" fill="none"/>`);
    return {box:`${start-s*.15} ${-top-s*.1} ${s*.95-start} ${top-H+s*.4}`,html:o.join('')};
  }
  function elevation(svg,P,D) {
    const section=boreSection(P,D);svg.setAttribute('viewBox',section.box);svg.innerHTML=section.html;
  }
  Atlas.run({title:'Post-top through tenon',eyebrow:'design-library / joinery / post-top-through-tenon',
    blurb:'A vertical post tenon passes through a tie. Its shoulders carry the tie; a drawbored peg retains it. The peg is shown undriven.',
    meta:[['Index','A6-02 · A2-09'],['Scale','20 mm coupon; section presets for 4×4 and 6×6']],
    how:[
      'Tie weight bears downward on the post shoulders. The cheeks locate the tie; the peg resists withdrawal after driving.',
      'Lower the tie over the tenon, then drive the peg across y. Explode removes the peg first and lifts the tie second. The tenon hole is offset 1/16 inch toward the shoulder at the reference 4×4 section; this coupon scales that illustration, not a cutting prescription.',
      'The square pilot peg stops at the tenon mouth. Real driving bends the peg and crushes wood; this rigid display does not simulate that action. Open only withdraws the peg.',
      'GAP: chisels and a mallet are not recorded. The printed coupon is the point: test fit and assembly before cutting wood. Keep grain along each member.',
      'Print post and tie on their sides and peg on its long face. Watch layer splitting at the tenon root; no moulding draft is included. Atlas display geometry needs manufacturing CAD before slicing.',
      'Post --p3: Overture red PETG; tie --p4: Overture white PETG; peg --p5: Overture green PETG. Separate colours identify timber and removable fastener.'
    ],
    public:{title:'Post-top through tenon',eyebrow:'Moraine Works / joinery / post-top through tenon',
      blurb:'A tie sits on a post’s shoulders while a long tenon locates it and a cross-peg retains it.',meta:[['Joint','A6-02'],['Display','Undriven drawbore coupon']],
      how:['The tie’s downward load lands on the horizontal post shoulders; its tenon cheeks locate sideways.',
        'Lower the tie, then drive the peg. Explode reverses that sequence. The offset bore draws the shoulder tight through deformation in wood; the rigid peg is shown undriven.',
        'GAP: chisels and a mallet are not recorded. The printed coupon is the point, demonstrating assembly rather than timber capacity.',
        'Print members on their sides and the peg along its length; watch layers at the tenon root. Each role has its own colour. No moulding draft or printable solid is implied.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Timber section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Actual square timber section; all proportions follow.',affects:'all'},
      {key:'stock',label:'Section',min:20,max:139.7,step:.1,unit:' mm',note:'Scales post, tie and tenon.',affects:'all'},
      {key:'proud',label:'Proud / section',min:.2,max:.6,step:.05,note:'Tenon above tie; warns below one inch at reference scale.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Mortise and bore grow by twice this gap.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:5,step:.5,unit:' mm',note:'View only; leaves timber seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-20 -80 40 36',
    sheets:(P,D)=>{const section=boreSection(P,D);return [{id:'bore-section',title:'Peg alignment · YZ section at x = 0',tag:'Seated tie · undriven peg',
      html:`<svg viewBox="${section.box}" role="img" aria-label="Section along the peg showing the tie bores above the tenon bore" style="width:100%;max-height:640px">${section.html}</svg><p>Tie bore and peg axis: z = ${D.z.toFixed(3)} mm. Tenon bore axis: z = ${(D.z-D.off).toFixed(3)} mm. Offset: ${D.off.toFixed(3)} mm down toward the shoulder. Dashed lines mark both axes; the offset is drawn to scale.</p><p>The peg nose stops at the tenon mouth; the full peg has not entered the offset bore. This section keeps the tie seated regardless of Explode. The arrow shows downward load onto the shoulders. The offset remains an illustration, not a timber drilling prescription.</p>`}];},
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon proud',D.proud.toFixed(2)+' mm',D.proud<P.inch*D.s/P.reference?'warn':'ok'],
      ['Remaining post shoulder',D.shoulder.toFixed(2)+' mm',D.shoulder<2?'warn':'ok'],['Drawbore offset',D.off.toFixed(3)+' mm toward shoulder'],['Assembles along','tie −z, peg +y']],
    works:{touch:[['post tenon','tie left cheek'],['post tenon','tie right cheek'],['post tenon','tie front cheek'],['post tenon','tie back cheek'],
      ['post shoulders','tie left cheek'],['post shoulders','tie right cheek'],['post shoulders','tie front cheek'],['post shoulders','tie back cheek'],['peg','tie front cheek'],['peg','post tenon']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'tie',tok:'--p4',qty:1,status:'design'},{n:3,name:'peg',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,-D.s*.5,(D.H+2*D.h+D.proud+D.s)/2],
      span:Math.max(D.H+2*D.h+D.proud+D.s,2*D.L)*1.2,theta:-.8,phi:1.05})
  });
})();
