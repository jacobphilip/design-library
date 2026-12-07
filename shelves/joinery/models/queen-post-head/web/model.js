// A6-26 · Queen-post head and straining beam ☑ (session 2026-09-24; "straining beam" is standard); no seed. Pictures: reference/timber-framing/Straining-Beam-PSF.jpg and Queen-Post-Truss-Architecture-PSF.jpg (the layout), Trad-queen-post.jpg (the 3D form).
// Load: the principal thrusts UP-SLOPE into the joggle — the step face on the head, square to the principal — and the head passes that thrust into the straining beam, whose shoulders bear on the head's inner face (compression, gap 0). The rafter's weight sits on the sloped seat; the post hangs the tie in tension.
// Choice: the principal runs on past the head, as in the pictures, its soffit stepped over the raised inner part of the head; no rafter tenon or strap drawn. The jowl flares outward, under the seat. The queen-post foot is A6-13, not here.
// Choice: 6x proportions on a 20 mm coupon: post s×s, principal s×1.6s, straining beam s×1.2s, its stub tenon .3s wide. No 6x timber is in the shop.
// Controls are all DIMENSION controls (they rebuild the geometry); `open` is a view-only lift of the principal off the joggle along its soffit normal.
// Explode: principal lifts along the soffit normal n (stage 0), then the straining beam withdraws +x out of its side mortise (stage 1); the post stays.
// Default gaps: mortise .20 per cheek and at the floor; seat, step and shoulders 0; the beam top sits .2s = 4 below the principal's soffit at the post face.
// Print the post on a broad face, the principal and the beam on a y face; watch the tenon root and the thin lip where the principal's notch runs out.
(function () {
  const A=Atlas,P={stock:20,rise:9,post_h:2,jowl:.4,jowl_h:1,step:.3,step_at:.55,runout:.1,rafter_h:1.6,rafter_lo:1,rafter_up:.8,
    beam_h:1.2,beam_l:1.6,drop:.2,tenon_w:.3,shoulder:.2,tenon_l:.4,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){
    const s=P.stock,c=P.clr,th=Math.atan2(P.rise,12),sn=Math.sin(th),cs=Math.cos(th),tn=P.rise/12;
    const zo=s*P.post_h,jw=s*P.jowl,hj=s*P.jowl_h,step=s*P.step,m=s*P.runout,hr=s*P.rafter_h,lo=s*P.rafter_lo;
    const hb=s*P.beam_h,Lb=s*P.beam_l,drop=s*P.drop,tw=s*P.tenon_w,sh=s*P.shoulder,tl=s*P.tenon_l;
    const px=-s/2-jw,S=(v,w)=>[px+v*cs-w*sn,zo+v*sn+w*cs];        // v up the principal (r), w off its soffit (n); x–z plane
    const v0=(s+jw)*P.step_at/cs,B=S(v0,step),vi=v0+(s/2-B[0])/cs,zi=S(vi,step)[1],v1=vi+m,Lu=v1+s*P.rafter_up;
    const zs=zo+(s+jw)*tn,zt=zs-drop,zb=zt-hb,zlo=zb+sh-c,zhi=zb+hb-sh+c,xm=s/2-tl-c;
    const topAt=x=>x>=B[0]?zi-(s/2-x)*tn:zo+(x-px)*tn;              // the head's top surface over x
    const Er=step+s,Eb=tl+c+.8*s;
    return {s,c,th,sn,cs,tn,zo,jw,hj,step,m,hr,lo,hb,Lb,drop,tw,sh,tl,px,S,v0,B,vi,zi,v1,Lu,zs,zt,zb,zlo,zhi,xm,Er,Eb,
      above:topAt(xm)-zhi,seat:v0,rise:zi-zo};
  }
  function postPoly(D,mortise){
    const {s,zo,jw,hj,S,v0,step,vi,zi,zlo,zhi,xm}=D,p=[[-s/2,0],[s/2,0]];
    if(mortise)p.push([s/2,zlo],[xm,zlo],[xm,zhi],[s/2,zhi]);
    p.push([s/2,zi],S(v0,step),S(v0,0),S(0,0),[-s/2,zo-hj]);return p;
  }
  const rafterPoly=D=>{const {S,lo,v0,step,v1,Lu,hr}=D;return [S(-lo,0),S(v0,0),S(v0,step),S(v1,step),S(v1,0),S(Lu,0),S(Lu,hr),S(-lo,hr)];};
  function pieces(P,D){
    const {s,c,tw,sn,cs,zb,hb,sh,tl,Lb,Er,Eb}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    pc(1,'post front slab',[xz(postPoly(D,0),-s/2,-tw/2-c)]);
    pc(1,'post core',[xz(postPoly(D,1),-tw/2-c,tw/2+c)]);
    pc(1,'post back slab',[xz(postPoly(D,0),tw/2+c,s/2)]);
    pc(2,'principal',[xz(rafterPoly(D),-s/2,s/2)],0,[-Er*sn,0,Er*cs],[-P.open*sn,0,P.open*cs]);
    pc(3,'straining beam',[box(s/2,s/2+Lb,-s/2,s/2,zb,zb+hb)],1,[Eb,0,0]);
    pc(3,'beam tenon',[box(s/2-tl,s/2,-tw/2,tw/2,zb+sh,zb+hb-sh)],1,[Eb,0,0]);
    return out;
  }
  function elevation(svg,P,D){
    const {s,S,lo,Lu,hr,sn,cs,zb,hb,sh,tl,tw,Lb,zi,px,jw}=D,o=[];
    const poly=(pts,t)=>o.push(`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    const top=S(Lu,hr)[1],left=S(-lo,hr)[0],right=s/2+Lb;
    svg.setAttribute('viewBox',`${left-6} ${-top-6} ${right-left+14} ${top+20}`);
    poly(postPoly(D,1),'--p3');poly(rafterPoly(D),'--p4');
    poly([[s/2,zb],[s/2+Lb,zb],[s/2+Lb,zb+hb],[s/2,zb+hb]],'--p5');poly([[s/2-tl,zb+sh],[s/2,zb+sh],[s/2,zb+hb-sh],[s/2-tl,zb+hb-sh]],'--p5');
    const [ax,az]=S(-lo*.9,hr/2),[bx,bz]=S(-lo*.9+12,hr/2),h=k=>[bx-3*cs+k*1.5*sn,bz-3*sn-k*1.5*cs],[h1x,h1z]=h(1),[h2x,h2z]=h(-1);
    o.push(`<path d="M${ax},${-az}L${bx},${-bz}M${h1x},${-h1z}L${bx},${-bz}L${h2x},${-h2z}" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    const bx2=s/2+Lb*.9,by=-(zb+hb/2),bx1=bx2-12;
    o.push(`<path d="M${bx2},${by}L${bx1},${by}M${bx1+3},${by-1.5}L${bx1},${by}L${bx1+3},${by+1.5}" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    o.push(`<text x="${left-4}" y="10" font-size="3">Section at y = 0 · principal thrusts ↗ into the joggle step · straining beam pushes ← back · the post hangs the tie</text>`);
    svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Queen-post head and straining beam',eyebrow:'design-library / joinery / queen-post-head',
    blurb:'A jowled queen post head: the principal rafter thrusts into a joggle step cut square to it, and the head passes that thrust sideways into the straining beam, tenoned in from the inner face.',
    meta:[['Index','A6-26'],['Name','☑ straining beam is standard; joggle and jowl are the trade words'],['Extends','A6-24, A6-05']],
    how:['The queen post head does two jobs at once. The principal pushes up-slope into the joggle — the step cut on the head’s top, square to the principal — and the head hands that thrust straight into the straining beam, which pushes back in compression between the two posts. The rafter’s weight rests on the sloped seat beside the step, and the post itself hangs the tie beam from this head, in tension.',
      'Explode is the raising order reversed: the principal lifts off the joggle along its own soffit normal (stage 0), then the straining beam draws out of its side mortise along +x (stage 1). The beam’s shoulders are the bearing; its stub tenon only locates.',
      'The principal is drawn continuous over the head, as in the pictures, with its soffit stepped to match the head’s raised inner part; the notch runs out a little past the post face. The jowl flares outward under the seat, where the extra bearing length is wanted. Pitch turns seat, step and raised top together.',
      'At truss scale these are 6x timbers — post 150×150, principal 150×250, straining beam 150×200 — and none is in the shop: a full-size one is a purchase. GAP: chisels and a mallet are not recorded either. The printed coupon is the point; the queen-post foot is A6-13.',
      'Print the post on a broad face with the jowl up, the principal and the beam on a y face; watch the beam’s tenon root across layers and the thin lip where the principal’s notch runs out.',
      'Post --p3 Overture red PETG; principal --p4 Overture white PETG; straining beam --p5 Overture green PETG. Three members, three colours; the thrust reads white → red → green.'],
    public:{title:'Queen-post head and straining beam',eyebrow:'Moraine Works / joinery / queen post head',
      blurb:'A jowled queen post head: the principal rafter thrusts into a joggle step cut square to it, and the head passes that thrust into the straining beam tenoned in from the inner face.',meta:[['Joint','A6-26'],['Force','Rafter thrust into beam compression']],
      how:['A queen post’s head does two things. Its joggle — a step cut square to the principal rafter — takes the rafter’s thrust up the slope, and its inner face passes that thrust into the straining beam, which holds the two post heads apart in compression. The rafter’s weight rests on the sloped seat beside the step, and the post hangs the tie beam from this head.',
        'Explode reverses the raising: the principal lifts off the joggle first, along the normal to its own underside, then the straining beam draws out of its side mortise. The beam’s shoulders bear on the post; its stub tenon only locates.',
        'The principal is drawn running on past the head, its underside stepped over the raised inner part of the head. The jowl flares outward under the seat. The pitch slider turns seat, step and raised top together.',
        'GAP: chisels and a mallet are not recorded. The printed coupon shows the geometry and makes no claim about a real truss’s capacity. The queen-post foot is its own entry.',
        'Print the post on a broad face and the other two members on a side; watch the tenon root and the thin lip at the end of the rafter’s notch. Colours identify the three members.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Post section; every member and cut scales with it.',affects:'all'},
      {key:'stock',label:'Post section',min:20,max:139.7,step:.1,unit:' mm',note:'Scales every dimension.',affects:'all'},
      {key:'rise',label:'Roof pitch, rise in 12',min:6,max:12,step:1,note:'Slope of the principal; the seat, the joggle step and the raised top turn with it.',affects:'all'},
      {key:'step',label:'Joggle step / section',min:.2,max:.4,step:.05,note:'Depth of the step the principal bears against; the notch in the principal follows.',affects:'all'},
      {key:'tenon_l',label:'Beam stub tenon / section',min:.3,max:.6,step:.05,note:'Length of the straining beam’s tenon; it locates, the shoulders carry.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Mortise cheek and floor gap; seat, step and shoulders stay in contact.',affects:'all'},
      {key:'open',label:'Lift principal',min:0,max:5,step:.5,unit:' mm',note:'View only; the principal rises off the joggle along its soffit normal.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-60 -107 122 126',
    readouts:(P,D)=>[['Fit per cheek',P.clr.toFixed(2)+' mm','ok'],['Joggle step',D.step.toFixed(1)+' mm, square to a '+P.rise+':12 principal','ok'],
      ['Seat length up the slope',D.seat.toFixed(1)+' mm','ok'],['Head rises across its width',D.rise.toFixed(1)+' mm','ok'],
      ['Wood above the beam mortise',D.above.toFixed(1)+' mm',D.above<3?'warn':'ok'],['Beam top below the soffit at the post',D.drop.toFixed(1)+' mm','ok'],
      ['Comes apart','principal off along n, then beam +x']],
    works:{touch:[['principal','post front slab'],['principal','post core'],['principal','post back slab'],['straining beam','post front slab'],['straining beam','post core'],['straining beam','post back slab'],
      ['beam tenon','post core'],['beam tenon','post front slab'],['beam tenon','post back slab']]},
    parts:[{n:1,name:'queen post head',tok:'--p3',qty:1,status:'design'},{n:2,name:'principal rafter',tok:'--p4',qty:1,status:'design'},{n:3,name:'straining beam',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>{const {S,lo,Lu,hr,s,Lb,Er,Eb,sn,cs}=D,xl=Math.min(S(-lo,hr)[0]-Er*sn,-s/2),xr=s/2+Lb+Eb,zt=S(Lu,hr)[1]+Er*cs;
      // near-front view: a planar frame, and the joggle step is only readable from the front
      return {center:[(xl+xr)/2,0,zt/2],span:.75*Math.hypot(xr-xl,zt,s),theta:-1.2,phi:1.25};}
  });
})();
