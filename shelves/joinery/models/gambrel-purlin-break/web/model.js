// A6-34 · Gambrel break on a purlin (the Dutch way) ✅ HABS NJ-19-MOGU.V-2 sheet 9, "Detail of attic framing" (Foster-Armstrong
// House, 1790s): 4x5 lower and 4x4 upper rafters at 3'-0", a 5x7 sawed purlin on 2x7 sawed posts, 3x5½ tie beams at 3'-0" pegged
// to the rafters; and photograph NJ-19-MOGU.V-2-12, the same break from the attic. Reading: the rafters are cut to one plane through
// the break and butt end to end over the purlin; the lower one is notched down onto the purlin's top; the purlin sits on the knee-wall
// post's stub tenon; the tie lies on the purlin beside the pair and is pegged through the lower rafter. The sheet's sizes at 2.5 mm/in.
// Load −z: upper rafter → the butt joint → the lower rafter's notch on the purlin → the post → the attic floor. The rafters' outward
// push at the break goes into the purlin and is held by the tie, which crosses to the other side. Same section as the framed-house
// kit's `purlin` gambrel (assemblies/kit, roofOf). Defaults 9/12 and 2.9/12 as traced on the section; every bearing face 0.20 apart.
// Explode: upper rafter +z 0; peg +y 1; tie +y 2; lower rafter +z 3; purlin +z 4; the post stays. Pitch and clearance rebuild.
(function () {
  const A=Atlas,P={sc:2.5,rt:4,rh:5,rh2:4,pw:5,ph:7,pt:2,pd:7,tt:3,th:5.5,lo:9,up:2.9,tl:1.6,peg:1,plen:14,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>.01?o:null;}
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],sq=(x,z,r)=>rect(x-r,x+r,z-r,z+r);
  const band=(o,u,n,s0,s1,t)=>ccw([[o[0]+u[0]*s0,o[1]+u[1]*s0],[o[0]+u[0]*s1,o[1]+u[1]*s1],[o[0]+u[0]*s1+n[0]*t,o[1]+u[1]*s1+n[1]*t],[o[0]+u[0]*s0+n[0]*t,o[1]+u[1]*s0+n[1]*t]]);
  const outside=(Q,M)=>{const out=[];let R=Q;const Mc=ccw(M);for(let i=0;i<Mc.length;i++){const p=Mc[i],q=Mc[(i+1)%Mc.length],a=q[1]-p[1],b=p[0]-q[0],c=a*p[0]+b*p[1];
    if(!R)break;const o=clip(R,-a,-b,-c);if(o)out.push(o);R=clip(R,a,b,c);}return out;};   // convex pieces of Q outside the convex M
  const xz=(pts,y,Y,hole)=>{const q=A.poly(ccw(pts));if(hole)q.holes.push(A.poly(ccw(hole)));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x runs OUT toward the wall, z up; the outer surface breaks at the origin. Z1: z = −t1·x (lower), Z2: z = −t2·x (upper).
  function derive(P){const k=P.sc,c=P.clr,t1=P.lo/12,t2=P.up/12,co1=Math.cos(Math.atan(t1)),si1=Math.sin(Math.atan(t1)),co2=Math.cos(Math.atan(t2)),si2=Math.sin(Math.atan(t2));
    const rh=P.rh*k,rh2=P.rh2*k,pw=P.pw*k,ph=P.ph*k,pd=P.pd*k,th=P.th*k,e1=rh/co1,e2=rh2/co2,dX=(e1-e2)/(t1-t2),xX=-dX,zX=-t1*xX-e1;   // X: the undersides meet
    const xin=xX-pw/2-34,xout=xX+pw/2+40,zbot=zX-c-ph-c-26;
    const mx=zX,my=-xX,nl=Math.hypot(mx,my),sg=(mx*xout+my*(-t1*xout-e1))>0?1:-1,A_=-sg*mx/nl,B_=-sg*my/nl;   // the mitre through B (origin) and X
    const lowBand=clip(band([xout,-t1*xout-e1],[-co1,si1],[si1,co1],0,(xout-xin)/co1,rh),1,0,xout);
    const low=clip(lowBand,A_,B_,-c/2),seat=rect(xX-pw/2-c,xX+pw/2+c,zX-c-ph-c,zX),lower=low?outside(low,seat):[];
    const upp=clip(clip(band([xX,zX],[-co2,si2],[si2,co2],-(pw+rh2+20)/co2,(xX-xin+10)/co2,rh2),-A_,-B_,-c/2),-1,0,-(xin-10));
    const purlin=rect(xX-pw/2,xX+pw/2,zX-c-ph,zX-c),post=rect(xX-pd/2,xX+pd/2,zbot,zX-2*c-ph),tw=pd/3,ten=rect(xX-tw/2,xX+tw/2,zX-2*c-ph,zX-2*c-ph+P.tl*k);
    let tie=rect(xin,xout,zX,zX+th);for(const [a,b] of [[t1,1],[t2,1]])tie=clip(tie,a,b,-c);
    // the peg: through the tie and the lower rafter, at the middle of where they overlap in section
    const ov=lower.map(q=>{let r=q;for(let i=0;i<tie.length;i++){const p=tie[i],q2=tie[(i+1)%tie.length],a=q2[1]-p[1],b=p[0]-q2[0];r=clip(r,a,b,a*p[0]+b*p[1]);}return r;}).filter(Boolean).sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))[0];
    const pc=ov?[ov.reduce((s,p)=>s+p[0],0)/ov.length,ov.reduce((s,p)=>s+p[1],0)/ov.length]:[xX,zX+th/2];
    return {k,c,t1,t2,rh,rh2,pw,ph,pd,th,e1,e2,xX,zX,xin,xout,zbot,lower,upp,purlin,post,ten,tie,pc,ov,tw,
      notch:zX-Math.min(...(low||[[0,zX]]).map(p=>p[1])),ok:t1>t2&&!!upp&&lower.length>0&&!!ov,
      bored:lower.some(q=>{const Q=ccw(q),r=P.peg*k/2+c;return [[-r,-r],[r,-r],[r,r],[-r,r]].every(([dx,dz])=>{const x=pc[0]+dx,z=pc[1]+dz;for(let i=0;i<Q.length;i++){const p=Q[i],n=Q[(i+1)%Q.length];if((n[0]-p[0])*(z-p[1])-(n[1]-p[1])*(x-p[0])<.06)return false;}return true;});})};}
  function pieces(P,D){const {k,c,purlin,post,ten,tie,lower,upp,pc,tw,xX,zX,ph}=D,rt=P.rt*k,pt=P.pt*k,tt=P.tt*k,y0=-rt/2,y1=rt/2,L=P.plen*k,out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode}),r=P.peg*k/2,hole=sq(pc[0],pc[1],r+c);
    // 1 post (stays) and its stub tenon up into the purlin
    put(1,'knee-wall post',[xz(post,-pt/2,pt/2)],0,[0,0,0]);
    put(1,'knee-wall post stub tenon',[xz(ten,-pt/2,pt/2)],0,[0,0,0]);
    // 2 purlin along the roof: full outside the post's band; over the post, the section less the mortise from below
    const mo=rect(xX-tw/2-c,xX+tw/2+c,zX-c-ph,ten[2][1]+c),mids=outside(purlin,mo);
    put(2,'purlin',[xz(purlin,-L/2,-pt/2-c),xz(purlin,pt/2+c,L/2),...mids.map(q=>xz(q,-pt/2-c,pt/2+c))],4,[0,0,3.2*D.ph]);
    // 3 lower rafter, notched onto the purlin and mitred to the upper; bored for the peg
    const inside=(q,[x,z])=>{const Q=ccw(q);for(let i=0;i<Q.length;i++){const p=Q[i],n=Q[(i+1)%Q.length];if((n[0]-p[0])*(z-p[1])-(n[1]-p[1])*(x-p[0])<.06)return false;}return true;};
    put(3,'lower rafter',lower.map(q=>xz(q,y0,y1,hole.every(v=>inside(q,v))?hole:null)),3,[0,0,2.4*D.ph]);   // bored where the peg crosses it
    // 4 upper rafter, mitred foot to the lower rafter
    put(4,'upper rafter',[xz(upp,y0,y1)],0,[0,0,4*D.ph]);
    // 5 tie beam beside the pair, on the purlin; 6 the peg through both
    put(5,'tie beam',[xz(tie,y1+c,y1+c+tt,hole)],2,[0,3*rt,0]);
    put(6,'peg',[box(pc[0]-r,pc[0]+r,y0-2,y1+c+tt+2,pc[1]-r,pc[1]+r)],1,[0,5*rt,0]);
    return out;}
  function elevation(svg,P,D){const {xX,zX,xin,xout,zbot,lower,upp,purlin,post,ten,tie,pc}=D,o=[];
    const poly=(a,tok,x='')=>{if(a)o.push(`<polygon points="${a.map(([u,z])=>`${u.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15" ${x}/>`);};
    poly(post,'--p3');poly(ten,'--p3');poly(purlin,'--p4');lower.forEach(q=>poly(q,'--p5'));poly(upp,'--p6');poly(tie,'--p1','opacity=".55"');poly(sq(pc[0],pc[1],P.peg*D.k/2),'--p7');
    o.push(`<path d="M${(xX-4).toFixed(1)},${(-zX-26).toFixed(1)}v9m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${(xin-2).toFixed(1)}" y="${(-zbot+8).toFixed(1)}" font-size="3.2">Load ↓ upper rafter → butt → lower rafter’s notch → purlin → post. Tie (behind) pegged.</text>`);
    svg.setAttribute('viewBox',`${(xin-6).toFixed(1)} ${(-zX-36).toFixed(1)} ${(xout-xin+12).toFixed(1)} ${(zX-zbot+50).toFixed(1)}`);svg.innerHTML=o.join('');}
  const src='https://commons.wikimedia.org/wiki/File:ATTIC,_DETAIL_OF_BREAK_IN_GAMBREL_ROOF_ON_SOUTH_-_Foster-Armstrong_Farm,_Old_Mine_Road,_Montague,_Sussex_County,_NJ_HABS_NJ,19-MOGU.V,2-12.tif',
    sh='https://commons.wikimedia.org/wiki/File:Foster-Armstrong_Farm,_Old_Mine_Road,_Montague,_Sussex_County,_NJ_HABS_NJ,19-MOGU.V,2-_(sheet_9_of_10).tif';
  Atlas.run({title:'Gambrel break on a purlin',eyebrow:'design-library / joinery / gambrel-purlin-break',
    blurb:'The Dutch way to break a gambrel roof: the steep and the shallow rafter cut to one plane and butted over a purlin, the lower one notched onto it, the purlin on a knee-wall post in the attic, and a tie beam beside the pair pegged through the rafter.',
    meta:[['Index','A6-34'],['Reference','✅ HABS NJ-19-MOGU.V-2 sheet 9 (attic framing detail) and photograph 2-12'],['Interfaces','rafters butted on one plane; notch on the purlin; stub tenon into the purlin; tie pegged']],
    how:['Where the New England curb (A6-33) carries the break on a tie across the lower rafters’ heads, this carries it on a purlin standing on posts: a knee wall in the attic, braced along its length. The rafters meet end to end at the break, both cut to one plane, and the lower rafter is notched down onto the purlin’s top so the joint cannot slide.',
      'Going together: the post stands on the attic floor with a stub tenon at its head; the purlin drops over the tenon; the lower rafter is set on the wall plate and notched onto the purlin; the tie beam lies on the purlin beside it and a peg goes through both; the upper rafter butts against the lower rafter’s cut and meets its mate at the ridge.',
      '<a href="'+sh+'">Sheet 9</a> of the survey draws and sizes it: 4x5 lower and 4x4 upper rafters 3 ft apart, a 5x7 purlin, 2x7 posts with 4x6 X braces, 3x5½ ties 3 ft apart pegged to the rafters. <a href="'+src+'">Photograph 2-12</a> shows the same break from the attic. The one-plane butt and the notch are the reading of the drawing; the peg is where the sheet draws it.',
      'Explode is the raising reversed: the upper rafter lifts off the butt, the peg slides out, the tie slides off sideways, the lower rafter lifts off its notch, the purlin lifts off the tenon. The post stays.',
      'GAP: the coupon is the point; nothing at house scale is recorded. The 5 mm post is the thin part — print it on its side.',
      'Post --p3 Overture red PETG; purlin --p4 Overture white; lower rafter --p5 Overture green; upper rafter --p6 Anycubic translucent clear; tie --p1 Anycubic translucent purple; peg --p7 Anycubic translucent grey. Print the rafters, tie and post on a side, the purlin on its broad face, the peg lengthwise.'],
    public:{title:'Gambrel break on a purlin',eyebrow:'Moraine Works / joinery / Gambrel break on a purlin',
      blurb:'The Dutch way to break a gambrel roof: the steep and shallow rafters butted end to end over a purlin that stands on a knee-wall post, the lower rafter notched onto it, a tie beside the pair pegged through.',
      meta:[['Reference','✅ Historic American Buildings Survey NJ-19-MOGU.V-2, sheet 9 and photograph 12'],['Interfaces','rafters butted on one plane; notch on the purlin; stub tenon; pegged tie']],
      how:['A gambrel roof changes from a steep lower slope to a shallow upper one. In this framing the change sits on a purlin carried by posts in the attic — a braced knee wall — rather than on a tie across the lower rafters’ heads.',
        'The two rafters are cut to one plane through the break and butt end to end. The lower rafter is notched down onto the purlin’s top, so the joint bears on it and cannot slide. The purlin sits on a stub tenon at the post’s head.',
        'A tie beam lies on the purlin beside each pair of rafters and is pegged through the lower rafter. It crosses to the other side of the roof and holds the break against the rafters’ outward push.',
        'The survey’s <a href="'+sh+'">attic framing detail</a> draws and sizes this frame in a New Jersey house of the 1790s, and a <a href="'+src+'">photograph</a> shows the break from inside. The one-plane butt and the notch are the reading of the drawing.',
        'Explode reverses the raising: upper rafter, peg, tie, lower rafter, purlin; the post stays. Print every part on a side, the purlin on its broad face.']},
    params:P,controls:[
      {key:'lo',label:'Lower slope',min:7,max:14,step:.2,unit:'/12',note:'Rebuilds. Steeper moves the undersides’ meeting point, the purlin and the notch with it.',affects:'all'},
      {key:'up',label:'Upper slope',min:2,max:6,step:.1,unit:'/12',note:'Rebuilds. Must stay well under the lower slope, or there is no break.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every bearing face, the tenon and the peg bore.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-60 -40 120 110',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Notch on the purlin',D.notch.toFixed(1)+' mm deep',D.ok&&D.notch>0?'ok':'warn'],
      ['Peg bore inside the lower rafter',D.bored?'yes':'no — the peg would cross solid timber',D.bored?'ok':'warn'],['Undersides meet',(-D.xX).toFixed(1)+' mm inboard of the break',D.ok?'ok':'warn'],['Assembly order','post · purlin ↓ onto the tenon · lower rafter ↓ · tie → · peg → · upper rafter ↓']],
    works:{touch:[['purlin','knee-wall post stub tenon'],['purlin','knee-wall post'],['lower rafter','purlin'],['upper rafter','lower rafter'],['tie beam','purlin'],['peg','tie beam'],['peg','lower rafter']]},
    parts:[{n:1,name:'knee-wall post',tok:'--p3',qty:1,status:'design'},{n:2,name:'purlin',tok:'--p4',qty:1,status:'design'},{n:3,name:'lower rafter',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'upper rafter',tok:'--p6',qty:1,status:'design'},{n:5,name:'tie beam',tok:'--p1',qty:1,status:'design'},{n:6,name:'peg',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[(D.xin+D.xout)/2,0,(D.zX+D.zbot)/2+8],span:1.25*(D.xout-D.xin),theta:-1.95,phi:1.3})
  });
})();
