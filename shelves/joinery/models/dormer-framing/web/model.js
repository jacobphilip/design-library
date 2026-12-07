// A6-43 · Dormer joints; HABS NJ-6-24 sheets 1/5 show dormer outlines, not their timber joints.
// Seed: purlin-post mortise walls and gambrel-purlin-break scale. Ordinary framing interpretation, not a traced detail.
// Typical, not stated: 4x8 trimmers, 4x7 header, 3x6 common, 4x4 cheek post and plates; sc = 2.5 mm/in.
// Choice: one header with two through tusk tenons, one headed common, one cheek post, short front/side plates.
// Rear side-plate support and other dormer posts/roof omitted: this is a connected group of joint coupons.
// Load −z: common tenon → header mortise floors → trimmers; plate lap → front plate → post shoulder → trimmer.
// All bearing faces .20 mm apart. Explode: tusks, side plate, front plate, post, common, second trimmer, header.
// First trimmer stays. Clearance rebuilds; Explode is rigid withdrawal along mortises and vertical lap seats.
(function(){
  const A=Atlas,P={sc:2.5,rise:9,span:24,run:20,trw:4,trh:8,hw:4,hh:7,ty:3,th:2.5,proj:4,tusk:1,taper:.12,
    crw:3,crh:6,clen:18,ctw:1.2,cth:3,ctd:2,post:4,postY:-8,postTop:28,footW:2,footY:2,footD:2,headD:.75,
    plate:4,frontEnd:14,sideEnd:8,top:18,proud:2,clr:.2,open:0};
  const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(q,y,Y,h)=>{const s=A.poly(q);if(h)s.holes.push(A.poly(h));return A.extrude(s,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const yz=(q,x,X,h)=>{const f=q=>q.map(([y,z])=>[z,y]),s=A.poly(f(q));if(h)s.holes.push(A.poly(f(h)));return A.extrude(s,X-x,0).rotateY(-Math.PI/2).translate(X,0,0);};
  function derive(P){const k=P.sc,c=P.clr,m=P.rise/12,S=P.span*k,w=P.trw*k,L=P.run*k,T=P.top*k,h=P.trh*k*Math.hypot(1,m),hw=P.hw*k,hh=P.hh*k;
    const ht=T-k,hb=ht-hh,hz=(ht+hb)/2,ty=P.ty*k,th=P.th*k,lo=hz-th/2,hi=hz+th/2,inner=S/2-w/2,outer=S/2+w/2,end=outer+P.proj*k;
    const tx=outer+c,wy=P.tusk*k,low=lo-P.proud*k,high=hi+P.proud*k,wx=z=>tx+wy+P.taper*(z-low),yp=P.postY*k,pw=P.post*k,pt=P.postTop*k,fw=P.footW*k,fy=P.footY*k,fd=P.footD*k,hd=P.headD*k;
    const gap=c*Math.hypot(1,m),pf=T+m*yp+gap,fl=pf-fd,ph=P.plate*k,px=-S/2,ctw=P.ctw*k,cth=P.cth*k,ctd=P.ctd*k,cz=hz,cl=P.clen*k,crw=P.crw*k,crh=P.crh*k*Math.hypot(1,m);
    const shaft=rect(-L,L,0,0);shaft[0][1]=T-m*L-h;shaft[1][1]=T+m*L-h;shaft[2][1]=T+m*L;shaft[3][1]=T-m*L;
    const a=yp-fy/2-c,b=yp+fy/2+c,notched=[shaft[0],shaft[1],shaft[2],[b,T+m*b],[b,fl-c],[a,fl-c],[a,T+m*a],shaft[3]];
    return {k,c,m,S,w,L,T,h,hw,hh,ht,hb,hz,ty,th,lo,hi,inner,outer,end,tx,wy,low,high,wx,yp,pw,pt,fw,fy,fd,hd,gap,pf,fl,ph,px,ctw,cth,ctd,cz,cl,crw,crh,shaft,notched,
      wall:(w-fw)/2-c,under:fl-c-(T+m*(yp+fy/2+c)-h),tuskWall:(ty-wy)/2-c};}
  function pieces(P,D){const {k,c,m,S,w,L,T,h,hw,ht,hb,hz,ty,lo,hi,inner,outer,end,tx,wy,low,high,wx,yp,pw,pt,fw,fy,hd,gap,pf,fl,ph,px,ctw,cth,ctd,cz,cl,crw,crh,shaft,notched}=D,out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const hole=rect(-ty/2-c,ty/2+c,lo-c,hi+c);
    put(1,'first trimmer',[yz(shaft,px-w/2,px-fw/2-c,hole),yz(shaft,px+fw/2+c,px+w/2,hole),yz(notched,px-fw/2-c,px+fw/2+c,hole)],0,[0,0,0]);
    put(2,'second trimmer',[yz(shaft,S/2-w/2,S/2+w/2,hole)],5,[S,0,0]);
    // Header body misses the blind common mortise; its end tongues have actual tapered tusk slots.
    const a=-ctw/2-c,b=ctw/2+c,z=cz-cth/2-c,Z=cz+cth/2+c,back=hw/2-ctd-c;
    const header=[box(-inner+c,a,-hw/2,hw/2,hb,ht),box(b,inner-c,-hw/2,hw/2,hb,ht),box(a,b,-hw/2,hw/2,hb,z),box(a,b,-hw/2,hw/2,Z,ht),box(a,b,-hw/2,back,z,Z)];
    for(const sign of [-1,1]){const mirror=g=>sign<0?g.scale(-1,1,1):g,ys=wy/2+c,ng=c*Math.hypot(1,P.taper);
      header.push(...[box(inner-c,end,-ty/2,-ys,lo,hi),box(inner-c,end,ys,ty/2,lo,hi),box(inner-c,tx-c,-ys,ys,lo,hi),
        xz([[wx(lo)+ng,lo],[end,lo],[end,hi],[wx(hi)+ng,hi]],-ys,ys)].map(mirror));}
    put(3,'tusk-tenoned header',header,6,[w+P.proj*k+c*2,0,0]);
    const y0=hw/2+c,common=[[y0,T+m*y0-crh],[cl,T+m*cl-crh],[cl,T+m*cl],[y0,T+m*y0]];
    put(4,'headed common',[yz(common,-crw/2,crw/2),box(-ctw/2,ctw/2,hw/2-ctd,y0,cz-cth/2,cz+cth/2)],4,[0,L,0]);
    const foot=[[yp-fy/2,fl],[yp+fy/2,fl],[yp+fy/2,T+m*(yp+fy/2)+gap],[yp-fy/2,T+m*(yp-fy/2)+gap]];
    const post=[[yp-pw/2,T+m*(yp-pw/2)+gap],[yp+pw/2,T+m*(yp+pw/2)+gap],[yp+pw/2,pt],[yp-pw/2,pt]];
    put(5,'cheek post',[yz(post,px-pw/2,px+pw/2),yz(foot,px-fw/2,px+fw/2),box(px-fw/2,px+fw/2,yp-fy/2,yp+fy/2,pt,pt+hd)],3,[0,0,ph*5]);
    // Front plate lower half has an underside head mortise; upper half stops beside the side-plate lap.
    const x0=px-ph/2,x1=P.frontEnd*k,yb=yp-ph/2,yt=yp+ph/2,bottom=pt+c,mid=pt+ph/2,top=pt+ph;
    const front=[box(x0,px-fw/2-c,yb,yt,bottom,mid),box(px+fw/2+c,x1,yb,yt,bottom,mid),
      box(px-fw/2-c,px+fw/2+c,yb,yp-fy/2-c,bottom,mid),box(px-fw/2-c,px+fw/2+c,yp+fy/2+c,yt,bottom,mid),
      box(px-fw/2-c,px+fw/2+c,yp-fy/2-c,yp+fy/2+c,pt+hd+c,mid),box(px+ph/2+c,x1,yb,yt,mid,top)];
    put(6,'front plate',front,2,[0,0,ph*8]);
    put(7,'side plate',[box(x0,px+ph/2,yb,yt+c,mid+c,top),box(x0,px+ph/2,yt+c,P.sideEnd*k,pt,top)],1,[0,0,ph*11]);
    for(const sign of [-1,1]){let g=xz([[tx,low],[wx(low),low],[wx(high),high],[tx,high]],-wy/2,wy/2);if(sign<0)g.scale(-1,1,1);
      put(8,`header tusk ${sign}`,[g],0,[0,0,ph*12]);}return out;}
  function elevation(svg,P,D){const {k,c,m,S,w,L,T,h,hw,ht,hb,ty,lo,hi,inner,outer,end,tx,low,high,wx,yp,pw,pt,fw,fy,hd,gap,fl,ph,px,shaft,notched}=D,o=[];
    const poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    // Section along the first trimmer; header is seen end-on, and the foot mortise is open in this slice.
    poly(notched,'--p3');poly(rect(-hw/2,hw/2,hb,ht),'--p5');
    poly([[yp-pw/2,T+m*(yp-pw/2)+gap],[yp+pw/2,T+m*(yp+pw/2)+gap],[yp+pw/2,pt],[yp-pw/2,pt]],'--p1');
    poly(rect(yp-fy/2,yp+fy/2,fl,T+m*yp+gap),'--p1');poly(rect(yp-ph/2,yp+ph/2,pt+c,pt+ph/2),'--p7');
    poly([[yp-ph/2,pt+ph/2+c],[yp+ph/2+c,pt+ph/2+c],[yp+ph/2+c,pt],[P.sideEnd*k,pt],[P.sideEnd*k,pt+ph],[yp-ph/2,pt+ph]],'--p9');
    o.push(`<path d="M${yp},${-pt-ph-13}v10m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".4"/><text x="${-L}" y="${-T+m*L+h+10}" font-size="3">Load ↓ lap → front plate → cheek post → trimmer; header ends locked by tusks.</text>`);
    const off=2*L+end,proj=q=>q.map(([x,z])=>[x+off,z]);
    for(const [x,t]of [[-S/2,'--p3'],[S/2,'--p4']])poly(proj(rect(x-w/2,x+w/2,T-h,T)),t);
    poly(proj(rect(-inner+c,inner-c,hb,ht)),'--p5');poly(proj(rect(-end,end,lo,hi)),'--p5');
    for(const sign of [-1,1])poly(proj([[tx,low],[wx(low),low],[wx(high),high],[tx,high]].map(([x,z])=>[sign*x,z])),'--p10');
    svg.setAttribute('viewBox',`${-L-6} ${-pt-ph-20} ${3*L+3*end+14} ${pt+ph-T+m*L+h+38}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Dormer framing joints',eyebrow:'design-library / joinery / dormer-framing',blurb:'Two trimmer rafters carry a tusk-tenoned header, a headed common and a cheek post beneath lapped dormer plates.',meta:[['Index','A6-43 / A2-08'],['Reference','Imlay Mansion: dormer outline only'],['Choice','Typical framing; one connected joint group']],
    how:['The header redirects the interrupted common into the trimmers. The cheek post sends plate load through its raked foot shoulders into one trimmer.',
      'Fit header to the first trimmer, slide the second trimmer over its other tenon, enter the common, raise the post and plates, then drop the tusks through the projecting header tenons.',
      'Explode removes the tusks, side plate, front plate, cheek post and common before sliding the second trimmer away and withdrawing the header from the first.',
      'Both tusk slots are open through the tenons. Keep the mortise floors and the post foot shoulders; the front and side plates share a true half-lap. The remaining dormer frame is cropped away.',
      'Print members on broad sides and tusks flat. Watch tenon roots and the foot-mortise floor across layers.',
      'First trimmer --p3 Overture red PETG; second --p4 Overture white; header --p5 Overture green; common --p6 Anycubic translucent brown; post --p1 Anycubic translucent grey; front plate --p7 Anycubic translucent purple; side plate --p9 Anycubic translucent pink; tusks --p10 Overture black.'],
    public:{title:'Dormer framing joints',eyebrow:'Moraine Works / joinery / Dormer framing',blurb:'The joints that route a dormer opening and its wall loads into the main roof rafters.',meta:[['Reference','HABS NJ-6-24 sheets 1 and 5'],['Interpretation','Dormer outline surveyed; timber joints and sizes typical']],
      how:['A header receives the interrupted common rafter and carries its load sideways into two trimmer rafters. Through tenons and removable tusks hold the header ends.',
        'A cheek post stands on a raked shoulder and stub tenon in the first trimmer. Its head locates the front plate, and a side plate laps down onto that plate.',
        'The second trimmer slides over the header tenon during raising. Explode first removes the tusks and upper members, then withdraws that trimmer and the header in sequence.',
        'This group stops at the joints. The other dormer posts, rear side-plate bearing and roof are omitted. The surveyed sheets show the dormer shape; these details are an ordinary framing interpretation.',
        'Print members on broad sides and tusks flat. Preserve the mortise floors and tenon roots when choosing layer direction.']},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds tenon cheeks, tapered tusk slots, sloping post seat and plate lap.',affects:'all'}],derive,pieces,elevation,elevationBox:'-60 -100 320 160',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Foot mortise cheek',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Under foot mortise',D.under.toFixed(1)+' mm',D.under<2?'warn':'ok'],['Beside tusk slot',D.tuskWall.toFixed(1)+' mm',D.tuskWall<2?'warn':'ok'],['Header assembly','one end enters first; second trimmer slides over other end']],
    parts:['first trimmer','second trimmer','header','headed common','cheek post','front plate','side plate','header tusks'].map((name,i)=>({n:i+1,name,tok:['--p3','--p4','--p5','--p6','--p1','--p7','--p9','--p10'][i],qty:i===7?2:1,status:'design'})),
    view:(P,D)=>({center:[0,0,D.pt/2],span:Math.max(D.L*2,D.end*2)*1.35,theta:-.8,phi:.95})});
})();
