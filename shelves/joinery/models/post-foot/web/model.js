// M05 · A6-22 · post foot; choice: side-by-side sill and modern pier specimens.
// Gravity −z bears on sill shoulders or the bought standoff saddle, then the pier.
// Stub-tenon cheeks and pier pin locate sideways; neither claims uplift restraint.
// Pin is removable downward through the coupon pier; real foundation access differs.
// Pier part includes a simplified BOUGHT standoff, not a wooden or printed bracket.
// Default stub 8 × 8 × 10; cheek gap .20; end grain 3 mm above pier.
// View choice: frame the full exploded travel, from withdrawn pin to raised post tops.
// No moulding draft; print posts sideways, bases flat, pin lengthwise; display only.
(function () {
  const A=Atlas,P={stock:20,spacing:2.7,post_h:2.4,sill_l:2.2,sill_h:.8,pier_w:1.5,pier_h:.6,
    tenon:.4,tenon_l:.5,standoff:.15,seat:.1,pin:.15,pin_embed:.4,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P) {
    const s=P.stock,c=P.clr,sep=s*P.spacing/2,h=s*P.sill_h,ph=s*P.pier_h,t=s*P.tenon/2,l=s*P.tenon_l;
    return {s,c,sep,h,ph,t,l,p:s*P.pin,r:s*P.pin/2+c,gap:s*P.standoff,H:s*P.post_h,
      L:s*P.sill_l/2,R:s*P.pier_w/2,seat:s*P.seat,embed:s*P.pin_embed,wall:h-l-c};
  }
  function pieces(P,D) {
    const {s,c,sep,h,ph,t,l,p,r,gap,H,L,R,seat,embed}=D,out=[];
    const pc=(part,tag,geos,x,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos:geos.map(g=>g.translate(x,0,0)),at,stage,explode});
    function ring(part,name,x,X,y,Y,z,Z,a,cx,ex=[0,0,0]) {
      pc(part,name+' left cheek',[box(x,-a,y,Y,z,Z)],cx,1,ex);
      pc(part,name+' right cheek',[box(a,X,y,Y,z,Z)],cx,1,ex);
      pc(part,name+' front cheek',[box(-a,a,y,-a,z,Z)],cx,1,ex);
      pc(part,name+' back cheek',[box(-a,a,a,Y,z,Z)],cx,1,ex);
    }
    pc(1,'sill floor',[box(-L,L,-s/2,s/2,0,h-l-c)],-sep);
    ring(1,'sill',-L,L,-s/2,s/2,h-l-c,h,t+c,-sep);
    const ex=[0,0,H+s];
    pc(3,'sill post shoulders',[box(-s/2,s/2,-s/2,s/2,h,h+H)],-sep,1,ex);
    pc(3,'sill post tenon',[box(-t,t,-t,t,h-l,h)],-sep,1,ex);
    ring(2,'pier',-R,R,-R,R,0,ph,r,sep);
    // Bought saddle represented by two bearing rails; there is a real gap beneath end grain.
    pc(2,'pier bought standoff',[box(-s/2,-s/2+seat,-s/2,s/2,ph,ph+gap),box(s/2-seat,s/2,-s/2,s/2,ph,ph+gap)],sep);
    ring(3,'pier post',-s/2,s/2,-s/2,s/2,ph+gap,ph+gap+embed+c,r,sep,ex);
    pc(3,'pier post crown',[box(-s/2,s/2,-s/2,s/2,ph+gap+embed+c,ph+gap+H)],sep,1,ex);
    pc(4,'pin',[box(-p/2,p/2,-p/2,p/2,ph-embed,ph+gap+embed)],sep,0,[0,0,-(ph+gap+embed+s)],[0,0,-P.open]);
    return out;
  }
  function elevation(svg,P,D) {
    const {s,sep,h,ph,t,l,gap,H,L,R,p,embed,seat}=D,o=[];
    const r=(x,z,w,h,tok)=>o.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    svg.setAttribute('viewBox',`${-sep-L-5} ${-h-H-8} ${2*sep+L+R+12} ${h+H+20}`);
    r(-sep-L,0,2*L,h,'--p3');r(-sep-s/2,h,s,H,'--p5');r(-sep-t,h-l,2*t,l,'--p5');
    r(sep-R,0,2*R,ph,'--p4');r(sep-s/2,ph,seat,gap,'--p4');r(sep+s/2-seat,ph,seat,gap,'--p4');r(sep-s/2,ph+gap,s,H,'--p5');
    r(sep-p/2,ph-embed,p,gap+2*embed,'--p6');
    for(const x of [-sep,sep])o.push(`<path d="M${x},${-h-H-6}v10m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none"/>`);
    o.push(`<text x="${-sep-L}" y="8" font-size="3">Sill shoulder ↓</text><text x="${sep-R}" y="8" font-size="3">Bought saddle ↓ · gap ${gap.toFixed(1)} mm</text>`);svg.innerHTML=o.join('');
  }
  const fasteners='../../../../fasteners/INDEX.md#f5--fastening-into-wood-and-sheet-19';
  Atlas.run({title:'Post foot: sill and pier',eyebrow:'design-library / joinery / post-foot',exhibit:true,
    blurb:'Two separate specimens: a stub-tenoned post in a sill and the same post on a pier with a bought standoff and locating pin.',meta:[['Index','A6-22'],['Exhibit','Two base conditions']],
    how:['Gravity goes through the sill post’s shoulders or the pier post’s bought saddle. Stub and pin locate sideways. Neither specimen supplies an uplift or overturning design.',
      'Lower each post onto its seat. The pier pin is inserted from below through the coupon’s open bore. Explode removes it downward in stage 0, then lifts both posts in stage 1; foundation access is deliberately simplified.',
      'The standoff bracket is a bought fastener, represented with the pier as two support rails. See <a href="'+fasteners+'">fasteners F5</a>; this is not a proposal to print a structural post base.',
      'GAP: both timber cases need chisels and a mallet not recorded. The printed coupon is the point: compare the sill seat with the end-grain gap above the pier.',
      'Print bases flat, posts on broad sides and pin lengthwise. Watch layers around the stub root and pin bore. No moulding draft; Atlas is display geometry.',
      'Sill --p3 Overture red PETG; pier and bought saddle --p4 Overture white PETG; both posts --p5 Overture green PETG; pin --p6 Anycubic translucent purple PETG. Matching post colour connects the specimens.'],
    public:{title:'Post foot: sill and pier',eyebrow:'Moraine Works / joinery / post foot',blurb:'Compare a timber sill seat with a post held above a pier on a bought standoff.',meta:[['Joint','A6-22'],['Exhibit','Two independent specimens']],
      how:['Post shoulders carry gravity to the sill. In the pier specimen a bought standoff saddle carries the post while its pin locates sideways.',
        'Explode withdraws the pin beneath the coupon before lifting the posts. The accessible underside is a teaching choice, not an installed foundation detail.',
        'The standoff is bought hardware; see <a href="'+fasteners+'">fasteners F5</a>. A printed coupon does not establish uplift or overturning capacity.',
        'GAP: chisels and a mallet are not recorded. The printed coupon is the point, making the end-grain gap visible.',
        'Print bases flat, posts sideways and pin lengthwise. Watch the stub root across layers. Colours distinguish roles; no moulding draft is included.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Post section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Both specimens use the same actual timber section.',affects:'all'},
      {key:'stock',label:'Section',min:20,max:139.7,step:.1,unit:' mm',note:'Scales both specimens and their separation.',affects:'all'},
      {key:'standoff',label:'Pier gap / section',min:.1,max:.3,step:.025,note:'Visible distance from concrete to end grain.',affects:'all'},
      {key:'tenon_l',label:'Stub length / section',min:.35,max:.6,step:.025,note:'Blind sill engagement, independent of pier pin.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Per cheek and beneath the stub tip.',affects:'all'},
      {key:'open',label:'Withdraw pin',min:0,max:3,step:.5,unit:' mm',note:'View only; both posts remain on their seats.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-55 -72 105 84',
    readouts:(P,D)=>[['End grain clear of pier',D.gap.toFixed(1)+' mm','ok'],['Tenon length',D.l.toFixed(1)+' mm','ok'],
      ['Sill below mortise',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembly','posts ↓, pin ↑ through coupon underside']],
    works:{touch:[...['left','right','front','back'].flatMap(side=>[[`sill post tenon`,`sill ${side} cheek`],[`sill post shoulders`,`sill ${side} cheek`],
      ['pin',`pier post ${side} cheek`],['pin',`pier ${side} cheek`]]),['pier post left cheek','pier bought standoff'],['pier post right cheek','pier bought standoff']]},
    parts:[{n:1,name:'sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'pier + bought standoff',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'post × 2',tok:'--p5',qty:2,status:'design'},{n:4,name:'pin',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>{
      const bottom=D.ph-D.embed-(D.ph+D.gap+D.embed+D.s)-P.open;
      const top=Math.max(D.h,D.ph+D.gap)+D.H+(D.H+D.s);
      return {center:[(D.R-D.L)/2,0,(bottom+top)/2],
        span:Math.max(2*D.sep+D.L+D.R,top-bottom)*1.08,theta:-.9,phi:1.05};
    }
  });
})();
