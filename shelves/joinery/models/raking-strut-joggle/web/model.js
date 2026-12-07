// A6-25 · Raking strut joggle ☑ (session 2026-09-24, descriptive); no seed. Pictures: reference/timber-framing/Roof-timbers-Camowen-geograph-org-uk-626981.jpg (both struts stepped into the king post foot) and Trad-king-post.jpg.
// Load: the strut is in COMPRESSION along its own axis d, from the principal down into the king post joggle. Both abutments — the joggle's sloped face and the housing floor in the principal's soffit — are square to d and bear at gap 0. No peg: nothing here claims tension.
// Choice: strut normal to the principal (angle above horizontal = 90° − pitch), the king-post rule, so both housings are plain pockets square to the strut; pitch 9:12 default, a slider. 6x proportions on a 20 mm coupon: post s×s, principal s×1.6s, strut .7s×.7s. No 6x timber is in the shop.
// Choice: symmetric foot — the −x joggle carries the mirror strut's empty housing and mortise, so the cut the strut hides can be seen. The principal is a length only; the apex and rafter-foot joints are other rows.
// Controls are all DIMENSION controls (they rebuild the geometry); `open` is a view-only lift of the principal along d.
// Explode: principal +d off the strut head (stage 0), then the strut +d out of the joggle (stage 1); the post stays.
// Default gaps: housings and mortises .20 per cheek; both end-grain floors 0; wood under the foot mortise .25s = 5; joggle projection derived from the strut depth, not chosen.
// Print the post on a broad face, strut and principal on a y face; watch both stub-tenon roots across layers.
(function () {
  const A=Atlas,P={stock:20,rise:9,post_h:2.4,strut_w:.7,strut_d:.7,strut_l:1.6,rafter_h:1.6,rafter_up:.8,rafter_dn:1.2,
    tenon_w:.25,shoulder:.15,tenon_l:.4,abut:.15,lip:.15,under:.25,clr:.2,open:0};
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){
    const s=P.stock,c=P.clr,th=Math.atan2(P.rise,12),sn=Math.sin(th),cs=Math.cos(th);
    const sw=s*P.strut_w,sd=s*P.strut_d,L=s*P.strut_l,hr=s*P.rafter_h,up=s*P.rafter_up,dn=s*P.rafter_dn;
    const tw=s*P.tenon_w,tl=s*P.tenon_l,sh=s*P.shoulder,tk=sd-2*sh,a=s*P.abut,lip=s*P.lip,under=s*P.under,H=s*P.post_h;
    const vin=-(sd/2+c+lip),vout=sd/2+c+lip,J=(vout-vin)*cs;
    const zc=under+(a+tl+c)*cs-(vout-tk/2-c)*sn;            // joggle outer face height, set by the wood left under the mortise
    const ox=s/2-a*sn-vin*cs,oz=zc-a*cs+vout*sn;            // O: centre of the strut's foot end, on the joggle housing floor
    const X=(u,v)=>[ox+u*sn+v*cs,oz+u*cs-v*sn];             // u along the strut (d), v along the principal (r); x–z plane
    const Es=tl+a+.6*s,Er=Es+tl+a+.6*s;                      // explode travels along d
    return {s,c,th,sn,cs,sw,sd,L,hr,up,dn,tw,tl,sh,tk,a,lip,under,H,vin,vout,J,zc,ox,oz,X,Es,Er,
      rafterWall:hr-a-tl-c,strutCheek:(sw-tw)/2,deg:90-th*180/Math.PI};
  }
  // right-hand x–z profile of the post, bottom → top; n: 0 plain joggle face, 1 housing, 2 housing + mortise
  function postR(D,n){
    const {s,c,sd,tk,tl,a,vin,J,zc,H,X}=D,p=[[s/2+J,0],[s/2+J,zc]];
    if(n){p.push(X(a,sd/2+c),X(0,sd/2+c));if(n>1)p.push(X(0,tk/2+c),X(-tl-c,tk/2+c),X(-tl-c,-tk/2-c),X(0,-tk/2-c));p.push(X(0,-sd/2-c),X(a,-sd/2-c));}
    p.push(X(a,vin),[s/2,H]);return p;
  }
  const postPoly=(D,n)=>{const r=postR(D,n);return r.concat(r.slice().reverse().map(([x,z])=>[-x,z]));};
  function rafterPoly(D,n){
    const {L,a,hr,up,dn,sd,tk,tl,c,X}=D,u0=L-a,u1=u0+hr,p=[[u0,dn],[u1,dn],[u1,-up],[u0,-up]];
    if(n){p.push([u0,-sd/2-c],[L,-sd/2-c]);if(n>1)p.push([L,-tk/2-c],[L+tl+c,-tk/2-c],[L+tl+c,tk/2+c],[L,tk/2+c]);p.push([L,sd/2+c],[u0,sd/2+c]);}
    return p.map(([u,v])=>X(u,v));
  }
  const strutBody=D=>[[0,-D.sd/2],[D.L,-D.sd/2],[D.L,D.sd/2],[0,D.sd/2]].map(([u,v])=>D.X(u,v));
  const tenonPoly=(D,u0)=>[[u0,-D.tk/2],[u0+D.tl,-D.tk/2],[u0+D.tl,D.tk/2],[u0,D.tk/2]].map(([u,v])=>D.X(u,v));
  const bands=(D)=>{const {s,c,sw,tw}=D;return [['front slab',-s/2,-sw/2-c,0],['front cheek',-sw/2-c,-tw/2-c,1],['core',-tw/2-c,tw/2+c,2],['back cheek',tw/2+c,sw/2+c,1],['back slab',sw/2+c,s/2,0]];};
  function pieces(P,D){
    const {sw,tw,sn,cs,Es,Er,L,tl}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const dS=[Es*sn,0,Es*cs],dR=[Er*sn,0,Er*cs],lift=[P.open*sn,0,P.open*cs];
    for(const [name,y,Y,n] of bands(D)) pc(1,'post '+name,[xz(postPoly(D,n),y,Y)]);
    pc(2,'strut shaft',[xz(strutBody(D),-sw/2,sw/2)],1,dS);
    pc(2,'strut foot tenon',[xz(tenonPoly(D,-tl),-tw/2,tw/2)],1,dS);
    pc(2,'strut head tenon',[xz(tenonPoly(D,L),-tw/2,tw/2)],1,dS);
    for(const [name,y,Y,n] of bands(D)) pc(3,'principal '+name,[xz(rafterPoly(D,n),y,Y)],0,dR,lift);
    return out;
  }
  function elevation(svg,P,D){
    const {s,J,X,L,tl,sd,sn,cs,hr,up,dn,a}=D,o=[];
    const poly=(pts,t)=>o.push(`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    const top=X(L-a+hr,-up)[1],right=X(L-a+hr,dn)[0];
    svg.setAttribute('viewBox',`${-s/2-J-6} ${-top-8} ${right+s/2+J+14} ${top+22}`);
    poly(postPoly(D,2),'--p3');poly(rafterPoly(D,2),'--p5');
    poly(strutBody(D),'--p4');poly(tenonPoly(D,-tl),'--p4');poly(tenonPoly(D,L),'--p4');
    const [ax,az]=X(L*.8,sd/2+5),[bx,bz]=X(L*.2,sd/2+5),hd=k=>[bx+3*sn+k*1.5*cs,bz+3*cs-k*1.5*sn],[h1x,h1z]=hd(1),[h2x,h2z]=hd(-1);
    o.push(`<path d="M${ax},${-az}L${bx},${-bz}M${h1x},${-h1z}L${bx},${-bz}L${h2x},${-h2z}" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    o.push(`<text x="${-s/2-J-4}" y="10" font-size="3">Section at y = 0 · compression ↙ down the strut · both floors square to it · mirror housing left empty</text>`);
    svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Raking strut joggle',eyebrow:'design-library / joinery / raking-strut-joggle',
    blurb:'A king-post strut in compression between two abutments cut square to it: a shallow housing under the principal and the joggle on the post foot. Stub tenons locate; nothing takes tension.',
    meta:[['Index','A6-25'],['Name','☑ descriptive — joggle and abutment are the trade words'],['Extends','A6-03 brace seat, A2-18 birdsmouth']],
    how:['The strut is a compression member and nothing else: the principal pushes down the strut’s axis into the king post foot. Both ends bear on end grain — the head on the floor of a shallow housing cut square to it in the principal’s soffit, the foot on the joggle’s sloped face, also square to it. No peg: nothing here is asked to take tension and the row does not claim it.',
      'Explode is the raising order reversed: the principal comes off the strut head along the strut axis (stage 0), then the strut slides out of the joggle on the same line (stage 1). The stub tenons only locate; the housings keep the ends from walking sideways.',
      'The strut is drawn normal to the principal, the usual king-post rule, so its angle above horizontal is 90° minus the pitch — 53.1° at 9:12 — and both housings are plain pockets. Move the pitch and the joggle face turns with it. The −x joggle carries the mirror strut’s housing and mortise empty, so the cut the strut hides is in view.',
      'At truss scale these are 6x timbers — post 150×150, principal 150×250, strut about 100×100 — and none is in the shop: a full-size one is a purchase. GAP: chisels and a mallet are not recorded either. The printed coupon is the point.',
      'Print the post on a broad face with the joggles up, the strut and the principal on a y face; watch both stub-tenon roots across layers and the housing cheeks in the principal.',
      'Post --p3 Overture red PETG; strut --p4 Overture white PETG; principal --p5 Overture green PETG. Three members, three colours; the load path reads green → white → red.'],
    public:{title:'Raking strut joggle',eyebrow:'Moraine Works / joinery / raking strut joggle',
      blurb:'A king-post strut in compression between two abutments cut square to it: a shallow housing under the principal rafter and the joggle on the post foot.',meta:[['Joint','A6-25'],['Force','Axial compression only']],
      how:['The strut carries part of the principal rafter’s load down to the king post foot. It works only in compression, so both ends bear on end grain against a face cut square to the strut: a shallow housing in the rafter’s underside, and the sloped face of the joggle, the widened foot of the post.',
        'Explode reverses the raising: the principal lifts off the strut head along the strut’s axis, then the strut slides out of the joggle the same way. The stub tenons locate the ends; the housings stop them walking sideways.',
        'The strut is set normal to the principal, the usual rule for king-post struts, so both abutments are plain pockets. The pitch slider turns the joggle face with the roof. The far side of the post foot shows the mirror strut’s housing and mortise empty.',
        'GAP: chisels and a mallet are not recorded. The printed coupon shows the geometry and makes no claim about a real truss’s capacity.',
        'Print the post on a broad face and the other two members on a side; watch the stub-tenon roots. Colours identify the three members.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Post section; every member and cut scales with it.',affects:'all'},
      {key:'stock',label:'Post section',min:20,max:139.7,step:.1,unit:' mm',note:'Scales every dimension.',affects:'all'},
      {key:'rise',label:'Roof pitch, rise in 12',min:6,max:12,step:1,note:'Slope of the principal. The strut stays normal to it, so both abutments and the joggle face turn with it.',affects:'all'},
      {key:'abut',label:'Housing depth / section',min:.1,max:.25,step:.05,note:'How far each strut end is stepped into its abutment.',affects:'all'},
      {key:'tenon_l',label:'Stub tenon / section',min:.3,max:.6,step:.05,note:'Length of both stub tenons; they locate, they do not carry.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Housing and mortise cheek gap; the end-grain floors stay in contact.',affects:'all'},
      {key:'open',label:'Lift principal',min:0,max:5,step:.5,unit:' mm',note:'View only; the principal rises off the strut head along the strut axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-33 -81 120 103',
    readouts:(P,D)=>[['Fit per cheek',P.clr.toFixed(2)+' mm','ok'],['Strut above horizontal',D.deg.toFixed(1)+'° — normal to a '+P.rise+':12 principal','ok'],
      ['Housing depth · stub tenon',D.a.toFixed(1)+' · '+D.tl.toFixed(1)+' mm','ok'],['Joggle projection each side',D.J.toFixed(1)+' mm','ok'],
      ['Principal left above its mortise',D.rafterWall.toFixed(1)+' mm',D.rafterWall<3?'warn':'ok'],['Strut cheek beside the tenon',D.strutCheek.toFixed(1)+' mm',D.strutCheek<2?'warn':'ok'],
      ['Wood under the foot mortise',D.under.toFixed(1)+' mm',D.under<2?'warn':'ok'],['Comes apart','principal +d, then strut +d']],
    works:{touch:[['strut shaft','post core'],['strut shaft','post front cheek'],['strut shaft','post back cheek'],['strut foot tenon','post core'],['strut foot tenon','post front cheek'],['strut foot tenon','post back cheek'],
      ['strut shaft','principal core'],['strut shaft','principal front cheek'],['strut shaft','principal back cheek'],['strut head tenon','principal core'],['strut head tenon','principal front cheek'],['strut head tenon','principal back cheek']]},
    parts:[{n:1,name:'king post foot',tok:'--p3',qty:1,status:'design'},{n:2,name:'strut',tok:'--p4',qty:1,status:'design'},{n:3,name:'principal rafter',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>{const {X,L,a,hr,up,dn,s,J,Er,sn,cs}=D,xr=X(L-a+hr,dn)[0]+Er*sn,zt=X(L-a+hr,-up)[1]+Er*cs,xl=-s/2-J;
      // near-front view: the truss is planar and the strut sits under the principal's overhang, so a high oblique hides it
      return {center:[(xl+xr)/2,0,zt/2],span:.75*Math.hypot(xr-xl,zt,s),theta:-1.2,phi:1.25};}
  });
})();
