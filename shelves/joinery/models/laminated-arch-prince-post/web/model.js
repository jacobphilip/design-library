// A6-37 · Laminated arch rib and radiating prince post ✅ HABS NY-3254 sheet 8 (Mount Lebanon, 1824):
// "10x10 = four 2½x10 laminated principal rafter", "4x5 prince posts set radiating", tenons "through 3 layers",
// "¾ round pegs … one into each of the lower laminations", tie "two 6x12 2\" apart" housed 1 in, "¾\" iron bolt"
// through the three; the ceiling rafter "bolted to prince post" (sheets 8–9). The assembly draws the same sizes.
// LOAD −radial, down the post toward the arch centre. Stopping face: the innermost soffit, against the shoulders.
// The tenon and pegs locate; the tie takes the arch's thrust; the housings stop the post shifting along the tie.
// Sections at 2.5 mm/in. Radius 100 mm and the shaft shortened — the sheet's arch is 45'-10½", the vault 99'-11".
// Straps (¼×1½×30) omitted. Tenon is the full 4 in thick, narrower in the plane, and stops clear of the outer plank.
// Explode: pegs −y and bolts out 0; ceiling rafter −y 1; arch out along the post 2; post out along itself 3; ties stay.
// Angle and clearance rebuild the meshes. Default gap 0.20 mm on every face and in every bore.
(function () {
  const A=Atlas,P={sc:2.5,ang:12,R:100,stub:12,span:20,lam:2.5,aw:10,ppT:4,ppW:5,tenF:.6,tieW:6,tieH:12,gap:2,crT:2.5,crD:10,peg:.75,bolt:.75,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>.4?o:null;}
  const outside=(Q,M)=>{const out=[];let R=Q;const Mc=ccw(M);for(let i=0;i<Mc.length;i++){const p=Mc[i],q=Mc[(i+1)%Mc.length],a=q[1]-p[1],b=p[0]-q[0],c=a*p[0]+b*p[1];
    if(!R)break;const o=clip(R,-a,-b,-c);if(o)out.push(o);R=clip(R,a,b,c);}return out;};
  // inner edge circumscribed so its chords stay outside the true radius (they would otherwise cut the post)
  function ann(r0,r1,a0,a1,n){const h=(a1-a0)/n/2,ri=r0/Math.cos(h),q=[];
    for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n;q.push([r1*Math.sin(t),r1*Math.cos(t)]);}
    for(let i=n;i>=0;i--){const t=a0+(a1-a0)*i/n,r=i===0||i===n?r0:ri;q.push([r*Math.sin(t),r*Math.cos(t)]);}return q;}
  const xz=(pts,y,Y,holes)=>{const q=A.poly(ccw(pts));if(holes)for(const h of holes)q.holes.push(A.circ(h[0],h[1],h[2]));return A.extrude(q,Y-y,0,48).rotateX(Math.PI/2).translate(0,Y,0);};
  const alongY=(g,y)=>g.rotateX(-Math.PI/2).translate(0,y,0);
  function derive(P){
    const k=P.sc,c=P.clr,a=P.ang*Math.PI/180,co=Math.cos(a),si=Math.sin(a),u=[si,co],n=[co,-si];
    const lam=P.lam*k,aw=P.aw*k,ppT=P.ppT*k,ppW=P.ppW*k,tenW=ppW*P.tenF,tieW=P.tieW*k,tieH=P.tieH*k,gap=P.gap*k,crT=P.crT*k,crD=P.crD*k;
    const pegR=P.peg*k/2,boltR=P.bolt*k/2,R0=P.R,lams=[0,1,2,3].map(i=>[R0+i*(lam+c),R0+i*(lam+c)+lam]);
    const sSh=Math.sqrt(Math.max(4,(R0-c)*(R0-c)-(ppW/2)*(ppW/2))),r3=lams[3][0];
    const sTip=Math.sqrt(Math.max(4,(r3-c)*(r3-c)-(tenW/2)*(tenW/2)));
    const zSh=sSh*co-(ppW/2)*si,z1=zSh-P.stub,z0=z1-tieH,hh=ppW/2+c;
    let xA=1e9,xB=-1e9;for(const t of [hh,-hh])for(const z of [z0,z1]){const s=(z+t*si)/co,x=s*si+t*co;if(x<xA)xA=x;if(x>xB)xB=x;}
    xA-=12;xB+=12;
    let span=P.span*Math.PI/180;
    for(let k=0;k<24&&span>.09;k++){let bad=false;for(let i=0;i<=16;i++){const t=a-span+2*span*i/16,x=R0*Math.sin(t),z=R0*Math.cos(t);if(x>=xA&&x<=xB&&z<z1+1.5)bad=true;}if(!bad)break;span*=.9;}
    const a0=a-span,a1=a+span,rs=Math.min(span,9*Math.PI/180),aC0=a-rs,aC1=a+rs,aNear=aC0<=0&&aC1>=0?0:(Math.abs(aC0)<Math.abs(aC1)?aC0:aC1);
    const rOut=(z0-2.5)/Math.cos(aNear),rIn=rOut-crD,sFoot=rIn;
    const band=(s0,s1,h)=>{const p=(s,t)=>[u[0]*s+n[0]*t,u[1]*s+n[1]*t];return ccw([p(s0,h),p(s1,h),p(s1,-h),p(s0,-h)]);};
    const pegs=lams.slice(0,3).map(([r0,r1])=>{const s=(r0+r1)/2;return [s*si,s*co];});
    const zB=(z0+z1)/2,sB=zB/co,bt=[sB*si,zB],sC=(rIn+rOut)/2,bc=[sC*si,sC*co];
    const yOut=gap/2+tieW,yM0=-(ppT/2+c),yM1=ppT/2+c,yR1=-(ppT/2+c),yR0=yR1-crT,proud=1.4,ht=boltR*1.9,hd=boltR*4.6;
    const zLow=sFoot*co-(ppW/2)*si,postD=(z1+2-zLow)/co+4,archD=postD+(sTip-sSh)+8;
    const tie=ccw([[xA,z0],[xB,z0],[xB,z1],[xA,z1]]),slot=band(sFoot-30,R0+40,hh),mort=band(sSh-2,sTip+2,tenW/2+c);
    const shaft=band(sFoot,sSh,ppW/2),tenon=band(sSh-.4,sTip,tenW/2);
    const zTop=lams[3][1]*Math.cos(a0<0&&a1>0?0:(Math.abs(a0)<Math.abs(a1)?a0:a1)),zBot=Math.min(rIn*Math.cos(aC0),rIn*Math.cos(aC1));
    return {k,c,a,u,n,lam,aw,ppT,ppW,tenW,tieH,R0,lams,sSh,sTip,sFoot,z0,z1,xA,xB,a0,a1,span,rIn,rOut,aC0,aC1,pegs,bt,bc,pegR,boltR,
      yOut,yM0,yM1,yR0,yR1,proud,ht,hd,postD,archD,tie,slot,mort,shaft,tenon,zTop,zBot,pegLen:aw+2*proud,
      boltTravel:2*yOut+proud+ht+8,crBoltTravel:(ppT/2+proud)-(yR0-c-ht)+8,crTravel:crT+14,pegTravel:aw+2*proud+10,
      archEx:[u[0]*archD,0,u[1]*archD],postEx:[u[0]*postD,0,u[1]*postD],
      shoulder:(ppW-tenW)/2,third:sTip-(lams[2][0]),endGap:r3-sTip,ok:span>.1&&rIn>8&&sTip>lams[2][0]+2};
  }
  function pieces(P,D){
    const {c,aw,ppT,yOut,yM0,yM1,yR0,yR1,pegR,boltR,proud,ht,hd,pegs,bt,bc}=D,out=[];
    const put=(part,tag,geos,stage,explode)=>{geos=geos.filter(Boolean);if(geos.length)out.push({part,tag,geos,at:[0,0,0],stage,explode});};
    const pegH=pegs.map(p=>[pegR+c,p[0],p[1]]),boltH=[[boltR+c,bt[0],bt[1]],[boltR+c,bc[0],bc[1]]];
    for(let i=0;i<4;i++){const Q=ann(D.lams[i][0],D.lams[i][1],D.a0,D.a1,8),geos=[];
      if(i<3){const h=[[pegR+c,pegs[i][0],pegs[i][1]]];geos.push(xz(Q,-aw/2,yM0,h),xz(Q,yM1,aw/2,h));for(const q of outside(Q,D.mort))geos.push(xz(q,yM0,yM1));}
      else geos.push(xz(Q,-aw/2,aw/2));
      put(1,'lamination '+(i+1)+(i===3?' (outer)':' (inner)'),geos,2,D.archEx);}
    put(2,'prince post',[xz(D.shaft,-ppT/2,ppT/2,boltH),xz(D.tenon,-ppT/2,ppT/2,pegH)],3,D.postEx);
    for(const [sg,name] of [[-1,'south'],[1,'north']]){const yO0=sg<0?-yOut:ppT/2+c,yO1=sg<0?-(ppT/2+c):yOut,yI0=sg<0?yM0:D.k,yI1=sg<0?-D.k:yM1;
      put(3,'tie half, '+name,[xz(D.tie,yO0,yO1,[[boltR+c,bt[0],bt[1]]]),...outside(D.tie,D.slot).map(q=>xz(q,yI0,yI1))],0,[0,0,0]);}
    put(4,'ceiling rafter',[xz(ann(D.rIn,D.rOut,D.aC0,D.aC1,6),yR0,yR1,[[boltR+c,bc[0],bc[1]]])],1,[0,-D.crTravel,0]);
    pegs.forEach((p,i)=>put(5,'peg '+(i+1),[alongY(A.cyl(pegR,pegR,D.pegLen,p[0],-p[1],0),-aw/2-proud)],0,[0,-D.pegTravel,0]));
    const ySh=-yOut-proud,lenT=(yOut+c+ht)-ySh;
    put(6,'tie bolt',[alongY(A.cyl(boltR,boltR,lenT,bt[0],-bt[1],0),ySh),A.cube(hd,ht,hd,bt[0]-hd/2,yOut+c,bt[1]-hd/2)],0,[0,D.boltTravel,0]);
    const yH=yR0-c-ht;put(6,'rafter bolt',[alongY(A.cyl(boltR,boltR,ppT/2+proud-yH,bc[0],-bc[1],0),yH),A.cube(hd,ht,hd,bc[0]-hd/2,yH,bc[1]-hd/2)],0,[0,-D.crBoltTravel,0]);
    return out;
  }
  function elevation(svg,P,D){
    const {u,a0,a1,lams,sSh,sTip,sFoot,ppW,tenW,z0,z1,xA,xB,rIn,rOut,aC0,aC1,pegs,bt,bc,pegR,boltR,R0}=D,o=[];
    const poly=(q,tok,x)=>o.push(`<polygon points="${q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15" ${x||''}/>`);
    const band=(s0,s1,h)=>{const p=(s,t)=>[u[0]*s+u[1]*0+D.n[0]*t,u[1]*s+D.n[1]*t];return [p(s0,h),p(s1,h),p(s1,-h),p(s0,-h)];};
    poly([[xA,z0],[xB,z0],[xB,z1],[xA,z1]],'--p5');
    poly(ann(rIn,rOut,aC0,aC1,6),'--p6','opacity=".8"');
    for(let i=0;i<4;i++)poly(ann(lams[i][0],lams[i][1],a0,a1,8),'--p3');
    poly(band(sFoot,sSh,ppW/2),'--p4');poly(band(sSh,sTip,tenW/2),'--p4');
    for(const p of pegs)poly([[p[0]-pegR,p[1]-pegR],[p[0]+pegR,p[1]-pegR],[p[0]+pegR,p[1]+pegR],[p[0]-pegR,p[1]+pegR]],'--p1');
    for(const p of [bt,bc])o.push(`<circle cx="${p[0].toFixed(2)}" cy="${(-p[1]).toFixed(2)}" r="${boltR.toFixed(2)}" fill="var(--p7)" stroke="var(--ink)" stroke-width=".15"/>`);
    const sA=sSh-8,sB=sA-16,p1=[u[0]*sA,u[1]*sA],p2=[u[0]*sB,u[1]*sB],dx=p2[0]-p1[0],dz=p2[1]-p1[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;
    o.push(`<path d="M${p1[0].toFixed(2)},${(-p1[1]).toFixed(2)} L${p2[0].toFixed(2)},${(-p2[1]).toFixed(2)} M${(p2[0]-3*ux+1.3*uz).toFixed(2)},${(-(p2[1]-3*uz-1.3*ux)).toFixed(2)} L${p2[0].toFixed(2)},${(-p2[1]).toFixed(2)} L${(p2[0]-3*ux-1.3*uz).toFixed(2)},${(-(p2[1]-3*uz+1.3*ux)).toFixed(2)}" fill="none" stroke="var(--ink)" stroke-width=".35"/>`);
    o.push(`<text x="${(xA-2).toFixed(1)}" y="${(-z0+8).toFixed(1)}" font-size="3.2">Load down the post onto the shoulders. The tie (through the post) takes the thrust.</text>`);
    const zTop=lams[3][1]+6;svg.setAttribute('viewBox',`${(xA-8).toFixed(1)} ${(-zTop).toFixed(1)} ${(xB-xA+70).toFixed(1)} ${(zTop-D.zBot+18).toFixed(1)}`);svg.innerHTML=o.join('');
  }
  const src='https://commons.wikimedia.org/wiki/File:Shaker_Meetinghouse_(second),_Shaker_Road,_New_Lebanon,_Columbia_County,_NY_HABS_NY,11-NELEB.V,3-_(sheet_8_of_13).tif',loc='https://www.loc.gov/item/ny0531/';
  Atlas.run({title:'Laminated arch rib and radiating prince post',eyebrow:'design-library / joinery / laminated-arch-prince-post',
    blurb:'A short arc of a meeting-house roof: four planks bent and laminated into the principal, a prince post set radial to the curve with its tenon up through the inner three, passing between the two halves of the tie, and a curved ceiling rafter bolted to its side.',
    meta:[['Index','A6-37'],['Reference','✅ HABS NY-3254 sheets 8 and 9, Shaker Meeting House, Mount Lebanon'],['Interfaces','tenon through three laminations, pegged; tie housed and bolted; ceiling rafter bolted to the side']],
    how:['For a curved roof over a clear span. The arch is four 2½×10 planks bent and laminated to a 10×10. A 4×5 prince post stands radial to the curve: its shoulders bear on the innermost soffit and a tenon rises through the inner three planks, one ¾ in peg in each. The post passes between two 6×12s set 2 in apart, each housed 1 in for it, with a ¾ in bolt through all three. A 2½×10 ceiling rafter is bolted to the post’s side.',
      'The arch’s weight comes down the post onto those shoulders — that face stops it. The tenon and the pegs only locate the head. The tie takes the arch’s outward thrust; the housings keep the post from walking along the tie, and the bolt clamps the sandwich. The ceiling rafter shares the load through its bolt.',
      'Going together, as the raising: the two tie halves, the post down between them along its own line, the bolt through the three, the four planks down over the tenon and pegged, the ceiling rafter onto the side and its bolt. Explode runs that backwards. The iron straps on the sheet (¼×1½×30) are not in the coupon.',
      '<a href="'+src+'">Sheet 8</a> of <a href="'+loc+'">HABS NY-3254</a> states the planks, the posts, the pegs, the tie and the bolt, and that the tenons appear to run through three layers. The ceiling rafter’s bolt is drawn at the same ¾ in — the sheet does not size it. Radius and the clear length of the post are shortened so the node fits on a bench; every section is the sheet’s, at 2.5 mm to the inch.',
      'The coupon is the point — a 6×12 and a bent 2½×10 are a purchase. Print the planks and the ceiling rafter on their broad face, the post and the ties on a side, pegs and bolts lengthwise. The shoulder steps and the housing floors are the thin cuts.',
      'Laminations --p3 Overture red PETG; prince post --p4 Overture white; tie halves --p5 Overture green; ceiling rafter --p6 Anycubic translucent clear; pegs --p1 Anycubic translucent purple; bolts --p7 Anycubic translucent grey.'],
    public:{title:'Laminated arch rib and radiating prince post',eyebrow:'Moraine Works / joinery / Laminated arch rib and radiating prince post',
      blurb:'How a meeting house carried a curved roof over a clear span: an arch of four bent planks, a prince post radial to the curve, a tie of two timbers, and a curved ceiling rafter, all pinned together at the post.',
      meta:[['Reference','✅ Historic American Buildings Survey NY-3254, sheets 8 and 9'],['Interfaces','tenon through three laminations; housed tie, bolted; ceiling rafter bolted to the post']],
      how:['Four planks, each 2½ by 10 inches, are bent to the curve and laminated into the principal rafter. Prince posts stand radial to that curve, like spokes, and pin the arch to the tie and to a curved ceiling rafter below.',
        'The head of the post is a tenon up through the inner three laminations, with one peg in each. The shoulders of the post bear on the soffit of the innermost plank — that face carries the arch. The outer plank is not cut for the tenon.',
        'The tie is two 6×12s, two inches apart. The post passes between them, housed an inch into each inner face, and a bolt runs through all three. Below, the ceiling rafter is bolted to the side of the post. The tie holds the arch’s outward thrust; the post shares the load among the three members.',
        'The measured drawing of the Shakers’ meeting house at Mount Lebanon (1824) sizes the planks, the posts, the pegs and the bolt, and notes that the tenons appear to pass through three layers. Iron straps on the arch are not shown here.',
        'Explode reverses the raising: pegs and bolts, the ceiling rafter off the side, the arch off along the post, then the post out along itself. The tie stays. The curve and the length of the post are shortened so the joint can be seen; the sections are the drawing’s.']},
    params:P,controls:[
      {key:'ang',label:'Radiating angle',min:0,max:30,step:1,unit:'°',note:'Rebuilds. From plumb, toward the side of the room. The two posts by the crown are plumb; the rest radiate.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap on every bearing face, in the housings, and in the peg and bolt bores.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-40 -140 120 160',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],
      ['Arc on the coupon',(D.span*180/Math.PI).toFixed(0)+'° at '+(D.R0/D.k).toFixed(0)+' in radius',D.ok?'ok':'warn'],
      ['Shoulder each side',D.shoulder.toFixed(1)+' mm',D.shoulder<2?'warn':'ok'],
      ['Tenon into the third plank',D.third.toFixed(1)+' mm',D.third<3?'warn':'ok'],
      ['Gap, tenon end to outer plank',D.endGap.toFixed(2)+' mm',D.endGap<P.clr-.01?'warn':'ok'],
      ['Assembly order','ties · post along its axis · tie bolt · planks down the tenon · pegs · ceiling rafter · its bolt']],
    parts:[{n:1,name:'arch laminations',tok:'--p3',qty:4,status:'design'},{n:2,name:'prince post',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'tie beam half',tok:'--p5',qty:2,status:'design'},{n:4,name:'ceiling rafter',tok:'--p6',qty:1,status:'design'},
      {n:5,name:'pegs',tok:'--p1',qty:3,status:'design'},{n:6,name:'bolts',tok:'--p7',qty:2,status:'design'}],
    view:(P,D)=>({center:[(D.xA+D.xB)/2,0,(D.zBot+D.zTop)/2],span:1.25*Math.hypot(D.xB-D.xA+30,2*D.yOut+16,D.zTop-D.zBot),theta:-.75,phi:1.05})
  });
})();
