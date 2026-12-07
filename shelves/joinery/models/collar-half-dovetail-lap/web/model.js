// A6-12 · Collar half-dovetail lap ☑ (INDEX campaign 2); no seed. No close-up on Commons: built from the
// row; Meyers b4 s0405 Fig. 2 for the collar's place, Kehlbalkendach.jpg for the force sense (Druck/Zug).
// Left rafter rising +x at rise/12 (default 9/12); the collar level, running +x toward the truss centre.
// Collar halved (y 0..t) and let t deep into the rafter's flush face; head flared on the TOP edge only,
// bottom edge straight; pocket stopped, its end wall parallel to the rafter (constant wall to the roof face).
// Tension +x on the collar bears on the flared top wall; compression −x bears on the sloped shoulder (gap 0).
// Through peg along y — the lift-off axis — holds the open lap shut; it is not the tension path.
// Explode: peg −y (stage 0), collar −y out of the face (stage 1); the rafter stays. Right end = mirror.
// Defaults (stock 20): lap 10 in a 10 pocket, floor 0; flare/bottom/end gaps .20; peg 4 in 4.4.
// Controls all rebuild geometry (dimension) except `open`, a view-only peg withdrawal.
(function () {
  const A=Atlas,P={stock:20,rise:9,rafter_d:1.667,rafter_w:1,collar_h:1,collar_w:1,collar_l:3,
    lap:.5,dov:10,peg:.2,peg_proud:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,hole)=>{const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P) {
    const s=P.stock,c=P.clr,th=Math.atan2(P.rise,12),sn=Math.sin(th),cs=Math.cos(th),tn=P.rise/12;
    const d=s*P.rafter_d,w=s*P.rafter_w,h=s*P.collar_h,wc=s*P.collar_w,t=wc/2,L=s*P.collar_l,q=P.lap*d,p=s*P.peg,r=p/2+c;
    const din=([x,z])=>-sn*x+cs*z;                                  // depth into the rafter from its inner face
    const hit=(o,v,k)=>{const l=(k-din(o))/(-sn*v[0]+cs*v[1]);return [o[0]+l*v[0],o[1]+l*v[1]];};
    const W=(u,k)=>[u*cs-k*sn,u*sn+k*cs],U=([x,z])=>x*cs+z*sn;    // along-rafter/depth → world, and back
    const ph=P.dov*Math.PI/180,fd=[-Math.cos(ph),Math.sin(ph)],nf=[Math.sin(ph),Math.cos(ph)];
    const T=[(h/2)/tn,h/2],B=[(-h/2)/tn,-h/2],E1=[(cs*(-h/2)-q)/sn,-h/2],E2=hit(T,fd,q);
    const To=[T[0]+c*nf[0],T[1]+c*nf[1]],Tc=hit(To,fd,0),E2c=hit(To,fd,q+c);
    const Bc=[(-h/2-c)/tn,-h/2-c],E1c=[(cs*(-h/2-c)-q-c)/sn,-h/2-c];
    const lo=Math.min(U(Bc),U(E1c))-s,hi=U(Tc)+s,xp=-q/(2*sn);
    const hole=[[xp-r,-r],[xp+r,-r],[xp+r,r],[xp-r,r]];
    return {s,c,sn,cs,d,w,h,wc,t,L,q,p,r,xp,hole,lo,hi,W,
      band:[W(lo,0),W(hi,0),W(hi,d),W(lo,d)],face:[W(lo,0),Bc,E1c,E2c,Tc,W(hi,0),W(hi,d),W(lo,d)],
      lapPoly:[B,E1,E2,T],body:[B,[L,-h/2],[L,h/2],T],
      hook:E2[1]-h/2,wall:d-q-c,pegMargin:q/2-r*(sn+cs),shoulder:h*(wc-t)};
  }
  function pieces(P,D) {
    const {s,w,t,p,xp,hole,band,face,lapPoly,body,wc}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const lift=wc+s*.6,pull=w+2*s*P.peg_proud+lift+s*.5;
    pc(1,'rafter face with pocket',[xz(face,0,t)]);
    pc(1,'rafter back',[xz(band,t,w,hole)]);
    pc(2,'collar arm',[xz(body,0,wc)],1,[0,-lift,0]);
    pc(2,'collar dovetail lap',[xz(lapPoly,0,t,hole)],1,[0,-lift,0]);
    pc(3,'peg',[box(xp-p/2,xp+p/2,-s*P.peg_proud,w+s*P.peg_proud,-p/2,p/2)],0,[0,-pull,0],[0,-P.open,0]);
    return out;
  }
  function elevation(svg,P,D) {
    const {d,h,L,p,xp,band,lapPoly,body,W,lo,hi}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    const x0=W(lo,d)[0],x1=Math.max(L,W(hi,0)[0]),z0=W(lo,0)[1],z1=W(hi,d)[1];
    svg.setAttribute('viewBox',`${x0-4} ${-z1-4} ${x1-x0+10} ${z1-z0+18}`);
    poly(band,'--p3');poly(body,'--p4');poly(lapPoly,'--p4');
    poly([[xp-p/2,-p/2],[xp+p/2,-p/2],[xp+p/2,p/2],[xp-p/2,p/2]],'--p5');
    o.push(`<path d="M${L-16},${-h/2-5}h12m-3,-2.5l3,2.5 -3,2.5" fill="none" stroke="var(--ink)"/>`);
    o.push(`<text x="${x0}" y="${-z0+9}" font-size="2.8">Flush face · tension → hooks on the flare · compression ← the sloped shoulder · lifts off toward you</text>`);
    svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Collar half-dovetail lap',eyebrow:'design-library / joinery / collar-half-dovetail-lap',
    blurb:'A collar’s halved end let into a principal rafter’s face, flared on its top edge only. Tension hooks on the flare; the sloped shoulder takes compression; a through peg keeps the open lap shut. Left end shown; the right end is its mirror.',
    meta:[['Index','A6-12'],['Name','☑ half-dovetail lap'],['Handed','left end shown · right = mirror']],
    how:['A collar ties, or props, the two principal rafters part-way up. Its end is halved and let into the rafter’s flush face; the head flares on the top edge only, so tension along the collar bears on that flared wall, while the straight bottom edge and the sloped shoulder take the compression case. Which case rules depends on the roof — the row leaves that to the truss.',
      'The collar goes on sideways, into the rafter’s face, never along its own axis: the flare makes the axial path impossible. The peg then goes through both along that same axis and holds the open lap shut. Explode: peg first, then the collar lifts off. This is the LEFT end; the right end is the mirror image, so it is cut handed.',
      'No close-up of this joint is on Commons. The geometry is the catalogue row — the lap-dovetail primitive of A2-04 / A4-15 applied to a collar — with Meyers’ Dachstuhl plate (Fig. 2) for where the collar sits and the Kehlbalken force diagram for the sense of load. Stopped pocket: its end wall runs parallel to the rafter so the wall to the roof face is constant; carried right through, the same joint shows the collar’s end flush with the rafter’s back.',
      'GAP: chisels, a mallet and a slick are not recorded, and no 6x timber is in the shop — a real one is a purchase. The printed coupon is the point: the shoulder sawn at the pitch, the one-sided flare, and the collar lifting out sideways once the peg is gone.',
      'Print the rafter on its back face, the collar on its flush face, the peg lengthwise. Watch the neck where the flare meets the shoulder — the collar’s layer lines run along it. No moulding draft; display mesh only.',
      'Rafter --p3 Overture red PETG; collar --p4 Overture white PETG; peg --p5 Overture green PETG. Three colours so the flared seam reads on the flush face and the fastener is obviously separate.'],
    public:{title:'Collar half-dovetail lap',eyebrow:'Moraine Works / joinery / collar half-dovetail lap',
      blurb:'A collar’s halved end let into a rafter’s face, flared on one edge so a pull along the collar hooks, with a peg keeping the open lap closed.',meta:[['Joint','A6-12'],['Handed','left end shown; the right end is its mirror']],
      how:['A collar joins the two principal rafters part-way up. Its end is halved and let into the rafter’s face; the head flares on one edge only, so a pull along the collar bears on that flared wall, while the straight edge and the sloped shoulder take the case where the collar is pushed.',
        'The collar goes on sideways into the rafter’s face; the flare makes it impossible to slide in along its own length. The peg then passes through both and keeps the open lap closed. Explode withdraws the peg first, then lifts the collar off. This is the left-hand end; the right-hand end is its mirror.',
        'The pocket stops inside the rafter with its end wall parallel to the rafter, leaving a constant wall to the roof face; carried right through, the same joint shows the collar’s end flush with the rafter’s back. Geometry from the catalogue’s description — no plate of this exact joint has been checked against it.',
        'Cut it handed and mark the flared edge; the shoulder is sawn at the roof pitch. Print the timbers on their flush faces and the peg lengthwise; the colours separate the two members and the fastener.']},
    params:P,controls:[
      {type:'choice',key:'section',label:'Section',options:[{label:'Coupon',set:{stock:20}},{label:'4×4',set:{stock:88.9}},{label:'6×6',set:{stock:139.7}}],note:'Timber width; every dimension scales with it.',affects:'all'},
      {key:'stock',label:'Timber width',min:20,max:139.7,step:.1,unit:' mm',note:'Scales rafter, collar, lap and peg together.',affects:'all'},
      {type:'choice',key:'pitch',label:'Roof pitch',options:[{label:'6:12',set:{rise:6}},{label:'9:12',set:{rise:9}},{label:'12:12',set:{rise:12}}],note:'The rafter slope; the collar stays level, so the shoulder angle and pocket shape follow.',affects:'all'},
      {key:'rise',label:'Pitch rise in 12',min:4,max:12,step:.5,note:'The pitch presets, continuously.',affects:'all'},
      {key:'lap',label:'Pocket depth / rafter depth',min:.35,max:.7,step:.05,note:'How far the lap is let into the rafter; the rest is the wall to the roof face.',affects:'all'},
      {key:'dov',label:'Flare angle',min:6,max:18,step:1,unit:'°',note:'The one-sided dovetail on the top edge: more angle, more hook, thinner neck.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap on the flare, bottom, end and peg; the pocket floor and the shoulder bear at zero.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:5,step:.5,unit:' mm',note:'View only; the collar stays seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-72 -53 138 103',
    readouts:(P,D)=>[['Dovetail hook (head over neck)',D.hook.toFixed(1)+' mm',D.hook<2?'warn':'ok'],['Flare / bottom / end gap',P.clr.toFixed(2)+' mm','ok'],
      ['Lap thickness',D.t.toFixed(1)+' of '+D.wc.toFixed(1)+' mm','ok'],['Wall to roof face',D.wall.toFixed(1)+' mm',D.wall<3?'warn':'ok'],
      ['Peg to shoulder and end',D.pegMargin.toFixed(1)+' mm',D.pegMargin<2?'warn':'ok'],['Shoulder bearing (compression)',D.shoulder.toFixed(0)+' mm²','ok'],
      ['Force sense','tension +x hooks the flare · compression −x bears the shoulder'],['Assembles','collar +y into the face, peg +y through · other end mirrored']],
    works:{touch:[['collar arm','rafter back'],['collar dovetail lap','rafter back'],['collar dovetail lap','rafter face with pocket'],['peg','collar dovetail lap'],['peg','rafter back']]},
    parts:[{n:1,name:'principal rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'collar (left end)',tok:'--p4',qty:1,status:'design'},{n:3,name:'peg',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>{
      const {s,w,d,L,W,lo,hi,wc}=D,x0=W(lo,d)[0],x1=Math.max(L,W(hi,0)[0]),z0=W(lo,0)[1],z1=W(hi,d)[1];
      const lift=wc+s*.6,pull=w+2*s*P.peg_proud+lift+s*.5;
      return {center:[(x0+x1)/2,(w-pull)/2,(z0+z1)/2],span:.8*Math.hypot(x1-x0,w+pull,z1-z0),theta:-1.15,phi:1.05};
    }
  });
})();
