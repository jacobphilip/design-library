// A6-38 · Wind brace in the roof plane · Comfort Starr House, HABS CONN,5-GUIL,18- sheet 4.
// Seed: purlin-post helper idiom; sheet 4's straight 3¾ × 2⅝ brace, reduced to a coupon.
// Choice: unpegged stub tenons (usual construction, not detailed on the sheet); square roof-normal purlin.
// Local x runs upslope, y along the ridge, z normal to the roof; the whole triangle is pitched together.
// Load: ridge-direction racking compresses the diagonal; its end shoulders bear on principal and purlin sides.
// Brace top is 6 mm below the commons' bearing line. All mating faces, including tenon ends, gap .20 mm.
// Raising reversed: principal −y releases both head tenons (stage 0); brace +upslope releases foot (stage 1).
// Pitch, stock and clearance are dimension controls; open is rigid principal withdrawal. No uplift lock implied.
// View: look down the roof normal so the brace's broad face and the whole triangle read.
(function () {
  const A=Atlas,P={stock:20,rise:13.375,principal_l:4,purlin_l:3.6,reach:3,brace_w:.375,brace_t:.4,
    ten_w:.4,ten_t:.2,ten_d:.4,main_t:.4,clr:.2,open:0};
  const rect=(x,X,y,Y)=>[[x,y],[X,y],[X,Y],[x,Y]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const s=P.stock,c=P.clr,a=Math.atan(P.rise/12),cs=Math.cos(a),sn=Math.sin(a),h=s/2;
    const L=P.principal_l*s,K=P.reach*s,b=P.brace_w*s/Math.SQRT2,t=P.brace_t*s,tw=P.ten_w*s,tt=P.ten_t*s;
    const e=h+c,q=K-e,back=h-P.ten_d*s,main=P.main_t*s;
    const brace=[[e,K-e-b],[K-e-b,e],[K-e+b,e],[e,K-e+b]];
    return {s,c,a,cs,sn,h,L,K,b,t,tw,tt,e,q,back,main,brace,pl:P.purlin_l*s,
      wall:back-c+h,cheek:(t-tt)/2,roofGap:h-t/2,fit:tw+2*c<2*b,tip:back-c+h};}
  function pieces(P,D){const {s,c,a,h,L,b,t,tw,tt,e,q,back,main,brace,pl}=D;
    const tilt=g=>g.rotateY(-a),principal=[],purlin=[];
    // Two blind side mortises, each bounded by a back wall and two roof-normal cheeks.
    const holes=[{u:0,w:tw,t:main},{u:q,w:tw,t:tt}];let start=-L/4;
    for(const m of holes){const lo=m.u-m.w/2-c,hi=m.u+m.w/2+c;
      principal.push(box(start,lo,-h,h,-h,h),box(lo,hi,-h,back-c,-h,h),
        box(lo,hi,back-c,h,-h,-m.t/2-c),box(lo,hi,back-c,h,m.t/2+c,h));start=hi;}
    principal.push(box(start,3*L/4,-h,h,-h,h));
    const lo=q-tw/2-c,hi=q+tw/2+c;
    purlin.push(box(-h,h,e,lo,-h,h),box(-h,h,hi,pl,-h,h),box(-h,back-c,lo,hi,-h,h),
      box(back-c,h,lo,hi,-h,-tt/2-c),box(back-c,h,lo,hi,tt/2+c,h),box(-tw/2,tw/2,back,e,-main/2,main/2));
    const braceGeos=[A.extrude(A.poly(brace),t,-t/2),box(q-tw/2,q+tw/2,back,e,-tt/2,tt/2),
      box(back,e,q-tw/2,q+tw/2,-tt/2,tt/2)];
    return [{part:1,tag:'principal rafter',geos:principal.map(tilt),at:[0,-P.open,0],stage:0,explode:[0,-2*s,0]},
      {part:2,tag:'purlin',geos:purlin.map(tilt),at:[0,0,0],stage:0,explode:[0,0,0]},
      {part:3,tag:'wind brace',geos:braceGeos.map(tilt),at:[0,0,0],stage:1,explode:[1.5*s*D.cs,0,1.5*s*D.sn]}];}
  function elevation(svg,P,D){const {h,L,e,q,tw,back,brace,pl,K}=D,o=[];
    const poly=(p,t)=>o.push(`<polygon points="${p.map(([x,y])=>`${y},${-x}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(rect(-L/4,3*L/4,-h,h),'--p3');poly(rect(-h,h,e,pl),'--p4');
    poly(rect(-tw/2,tw/2,back,e),'--p4');poly(brace,'--p5');
    poly(rect(q-tw/2,q+tw/2,back,e),'--p5');poly(rect(back,e,q-tw/2,q+tw/2),'--p5');
    o.push(`<path d="M${h+8},${-q-9}h18m-4,-2l4,2 -4,2" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-h}" y="${L/4+8}" font-size="3">Roof-plane view: rack → diagonal compression → end shoulders</text>`);
    o.push(`<text x="${e+5}" y="${-K+4}" font-size="3">Brace below commons by ${D.roofGap.toFixed(1)} mm</text>`);
    svg.setAttribute('viewBox',`${-h-5} ${-3*L/4-12} ${pl+h+15} ${L+26}`);svg.innerHTML=o.join('');}
  const src='https://commons.wikimedia.org/wiki/File:Comfort_Starr_House,_Guilford,_New_Haven_County,_CT_HABS_CONN,5-GUIL,18-_(sheet_4_of_14).tif';
  Atlas.run({title:'Wind brace in the roof plane',eyebrow:'design-library / joinery / roof-wind-brace',
    blurb:'A light diagonal from high on the end principal down to its purlin, below the common rafters. The three timbers close a triangle in the roof plane.',
    meta:[['Index','A6-38'],['Source','Comfort Starr House · HABS sheet 4'],['Choice','Unpegged stub tenons; coupon proportions']],
    how:['Racking along the ridge compresses the diagonal against the principal and purlin. The shoulder cuts bear; these unpegged tenons locate and do not make a tension brace.',
      'Assembly: insert the brace foot into the purlin along the slope, then bring the principal along the ridge onto the purlin and brace head tenons together. Explode reverses those two steps.',
      '<a href="'+src+'">Sheet 4</a> draws straight roof-plane braces at the gables. The tenons and their proportions are chosen here; the sheet does not detail them. Commons are omitted, with their bearing line above the brace.',
      'Lay out both shoulder cuts in the roof plane. Keep wood behind the two principal mortises and above and below the brace tenons.',
      'Print all three timbers on a broad face, with tenon roots running along the bed. Watch layer splitting at the reduced roots. Principal --p3 Overture red PETG; purlin --p4 Overture white PETG; brace --p5 Anycubic translucent purple PETG: separate roles expose both sockets.'],
    public:{title:'Wind brace in the roof plane',eyebrow:'Moraine Works / joinery / Wind brace in the roof plane',
      blurb:'A diagonal below the common rafters stiffens the roof along its length, joining a principal rafter to a purlin.',
      meta:[['Source','Comfort Starr House · HABS CONN,5-GUIL,18- sheet 4'],['Detail','Interpreted unpegged tenons']],
      how:['The brace lies in the sloping roof plane. Racking along the ridge puts it in compression, stopped by its shoulders against the principal and purlin.',
        'The brace foot enters the purlin first. The principal then moves along the ridge onto both projecting tenons. Explode reverses this raising sequence.',
        '<a href="'+src+'">The roof plan</a> shows the straight braces below the commons. The end tenons are a construction interpretation; their sizes are chosen for this coupon.',
        'These unpegged tenons locate the brace. They do not provide an uplift lock or make this single diagonal resist tension.',
        'Print the principal, purlin and brace on broad faces, with the tenon roots along the bed. Inspect the thin roots for layer splitting.']},
    params:P,controls:[
      {key:'stock',label:'Principal section',min:16,max:24,step:1,unit:' mm',note:'Rebuilds the triangle and both sets of sockets.',affects:'all'},
      {key:'rise',label:'Roof pitch',min:6,max:15,step:.25,unit:'/12',note:'Rebuilds all three members in one sloping roof plane.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds tenon cheeks, ends and shoulder gaps.',affects:'all'},
      {key:'open',label:'Withdraw principal',min:0,max:5,step:.5,unit:' mm',note:'Rigid motion along the ridge; releases both head tenons.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-15 -72 102 106',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',D.fit?'ok':'warn'],['Blind mortise back wall',D.wall.toFixed(1)+' mm',D.wall<3?'warn':'ok'],
      ['Brace tenon shoulder',D.cheek.toFixed(1)+' mm',D.cheek<2?'warn':'ok'],['Below commons line',D.roofGap.toFixed(1)+' mm',D.roofGap<2?'warn':'ok'],
      ['Assembly','brace −upslope into purlin; principal +ridge onto both tenons']],
    parts:[{n:1,name:'principal rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'purlin',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'wind brace',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.L*D.cs/4,D.pl/3,D.L*D.sn/4],span:1.35*D.L,theta:Math.PI,phi:D.a})
  });
})();
