// M06 · A6-21 · New World Dutch H-bent anchor-beam tenon; no seed.
// Reference: John Fitchen, The New World Dutch Barn (1968); extended keyed tenon.
// Tension pulls beam −x; two wedges bear on post outer face x=stock to resist it.
// Compression bears at beam shoulders; vertical beam load bears at mortise sill.
// Choice: two transverse tapered keys at different heights, both driven −y.
// Default extension 20; tenon 8 × 20; cheek gap .20, shoulder/wedge-post gap 0.
// No moulding draft; print broad faces down with grain/roads along beam; not STL.
(function () {
  const A=Atlas,P={stock:20,post_h:3,beam_l:2,beam_h:1.4,level:.8,tenon_w:.4,tenon_h:1,
    extension:1,wedge_l:1.6,wedge_thin:.1,wedge_thick:.3,wedge_h:.2,wedge_spacing:.5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(a,z,Z)=>A.extrude(A.poly(a),Z-z,z);
  function derive(P) {
    const s=P.stock,c=P.clr,H=s*P.post_h,z=s*P.level,h=s*P.beam_h,w=s*P.tenon_w/2,t=s*P.tenon_h;
    const mid=z+h/2,lo=mid-t/2,hi=mid+t/2,L=s*P.beam_l,end=s*(1+P.extension),R=s*P.wedge_l/2,k=s*P.wedge_h;
    const slope=(P.wedge_thick-P.wedge_thin)/P.wedge_l,g=c*Math.sqrt(1+slope*slope),edge=y=>s+s*P.wedge_thin+slope*(y+R);
    return {s,c,H,z,h,w,t,mid,lo,hi,L,end,R,k,g,edge,levels:[mid-s*P.wedge_spacing/2,mid+s*P.wedge_spacing/2],
      extension:end-s,bearing:2*(Math.min(R,s/2)-w-c),wall:s/2-w-c,relish:end-edge(w)-g};
  }
  function pieces(P,D) {
    const {s,c,H,z,h,w,lo,hi,L,end,R,k,g,edge,levels}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    pc(1,'post front mortise cheek',[box(0,s,-s/2,-w-c,0,H)]);
    pc(1,'post back mortise cheek',[box(0,s,w+c,s/2,0,H)]);
    pc(1,'post lower mortise cheek',[box(0,s,-w-c,w+c,0,lo-c)]);
    pc(1,'post upper mortise cheek',[box(0,s,-w-c,w+c,hi+c,H)]);
    const ex=[-(end+s),0,0];
    pc(2,'beam shoulders',[box(-L,0,-s/2,s/2,z,z+h)],1,ex);
    const geos=[],cuts=[lo,...levels.flatMap(v=>[v-k/2-c,v+k/2+c]),hi];
    for(let i=0;i<cuts.length-1;i++) {
      if(i%2===0)geos.push(box(0,end,-w,w,cuts[i],cuts[i+1]));
      else {
        geos.push(box(0,s-c,-w,w,cuts[i],cuts[i+1]));
        geos.push(xy([[edge(-w)+g,-w],[end,-w],[end,w],[edge(w)+g,w]],cuts[i],cuts[i+1]));
      }
    }
    pc(2,'beam extended tenon',geos,1,ex);
    levels.forEach((v,i)=>pc(3,`wedge ${i+1}`,[xy([[s,-R],[edge(-R),-R],[edge(R),R],[s,R]],v-k/2,v+k/2)],0,[0,2*R+s,0],[0,P.open,0]));
    return out;
  }
  function elevation(svg,P,D) {
    const {s,H,z,h,w,lo,hi,L,end,R,k,edge,levels}=D,o=[];
    const r=(x,z,w,h,t)=>o.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    svg.setAttribute('viewBox',`${-L-6} ${-H-8} ${L+end+15} ${H+20}`);
    r(0,0,s,lo-P.clr,'--p3');r(0,hi+P.clr,s,H-hi-P.clr,'--p3');
    r(-L,z,L,h,'--p4');r(0,lo,end,hi-lo,'--p4');
    for(const v of levels)r(s,v-k/2,edge(0)-s,k,'--p5');
    o.push(`<path d="M${-L/3},${-z-h/2}h-15m3,-2l-3,2 3,2" stroke="var(--ink)" fill="none"/><text x="${-L}" y="7" font-size="3">Tension ← · keys bear on outer post face</text>`);svg.innerHTML=o.join('');
  }
  const source='https://www.nps.gov/subjects/ncptt/upload/I-Tie-Below-Plate.pdf';
  Atlas.run({title:'Anchor-beam wedged tenon',eyebrow:'design-library / joinery / anchor-beam-wedged-tenon',
    blurb:'The Dutch H-bent’s anchor beam passes through the post. Two transverse wedges in the extended tenon bear against the outside post face.',
    meta:[['Index','A6-21'],['Reference','Fitchen, The New World Dutch Barn (1968)']],
    how:['Beam tension along −x is resisted by the wedges bearing against the post’s outer face. The beam shoulders bear compression and the mortise sill carries vertical reaction.',
      'Insert the long tenon through the post along +x until shoulders seat. Drive both tapered keys along −y through the exposed tenon. Explode stage 0 withdraws the keys along +y; stage 1 withdraws the beam through the post.',
      'John Fitchen, <i>The New World Dutch Barn</i> (1968), describes the H-bent tradition. Compare <a href="'+source+'">Sobon’s Historic American Timber Joinery, tie below plate</a>. The coupon selects two transverse wedges, not an exact historic barn’s dimensions.',
      'GAP: chisels and a mallet are not recorded. Every wood version needs them; the printed coupon is the point. Grain follows the anchor beam, with enough relish beyond the key mortises.',
      'Print post on its side, beam on its broad side and wedges broad-face down. Watch layer splitting at the long tenon and key slots. No moulding draft; display geometry needs manufacturing solids before slicing.',
      'Post --p3 Overture red PETG; beam --p4 Overture white PETG; both wedges --p5 Overture green PETG. The shared fastener colour shows what must leave before the beam.'],
    public:{title:'Anchor-beam wedged tenon',eyebrow:'Moraine Works / joinery / anchor-beam wedged tenon',
      blurb:'An extended through-tenon carries two wedges that lock a Dutch anchor beam against its post.',meta:[['Joint','A6-21'],['Reference','Fitchen, The New World Dutch Barn']],
      how:['The beam pulls inward along its length. The wedges transfer that pull to the post’s outside face while the shoulders seat on the inside face.',
        'Slide the beam through first, then drive the two transverse keys. Explode withdraws the keys before the beam; both follow their insertion axes.',
        'Fitchen’s <i>The New World Dutch Barn</i> documents the framing tradition. <a href="'+source+'">Historic American Timber Joinery</a> illustrates extended anchor-beam variants; this is a selected two-key coupon.',
        'GAP: chisels and a mallet are not recorded. The printed coupon is the point, demonstrating assembly and bearing without a strength claim.',
        'Print members on their broad sides and wedges flat; watch layers around key slots. Colours identify post, beam and keys. No moulding draft is included.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Scales timber sections and keyed-tenon proportions.',affects:'all'},
      {key:'stock',label:'Post section',min:20,max:139.7,step:.1,unit:' mm',note:'Beam depth and tenon height follow their ratios.',affects:'all'},
      {key:'extension',label:'Extension / section',min:.7,max:1.3,step:.05,note:'Wood beyond the outside post face and wedge slots.',affects:'all'},
      {key:'wedge_thick',label:'Wedge head / section',min:.25,max:.4,step:.025,note:'Changes wedge slope; matching slots follow.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Mortise and key-slot gaps; post bearing stays seated.',affects:'all'},
      {key:'open',label:'Withdraw keys',min:0,max:5,step:.5,unit:' mm',note:'View only; pulls both along their drive axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -68 95 80',
    readouts:(P,D)=>[['Tenon extension beyond post',D.extension.toFixed(1)+' mm','ok'],['Wedge bearing length',D.bearing.toFixed(1)+' mm per key','ok'],
      ['Relish beyond key slot',D.relish.toFixed(1)+' mm',D.relish<2?'warn':'ok'],['Post cheek wall',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Fit per cheek',P.clr.toFixed(2)+' mm','ok'],['Assembles along','beam +x, wedges −y']],
    works:{touch:[...['front','back','lower','upper'].flatMap(side=>[['beam extended tenon',`post ${side} mortise cheek`],['beam shoulders',`post ${side} mortise cheek`]]),
      ['wedge 1','post front mortise cheek'],['wedge 1','post back mortise cheek'],['wedge 1','beam extended tenon'],
      ['wedge 2','post front mortise cheek'],['wedge 2','post back mortise cheek'],['wedge 2','beam extended tenon']]},
    parts:[{n:1,name:'post',tok:'--p3',qty:1,status:'design'},{n:2,name:'beam',tok:'--p4',qty:1,status:'design'},{n:3,name:'wedges',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[(D.end-D.L)/2,0,D.H/2],span:Math.max(D.end+D.L,D.H)*1.15,theta:-.9,phi:1.05})
  });
})();
