// A10-48 · Platform joists run out past the wall to carry an overhanging story · HABS CA-1981 sheets 3, 4 and 10 (Greene & Greene,
// 1908-02-19): the second floor's 2x11½ joists at 12 in lie on the first story's doubled plate and run on past it, a rim at their ends on
// the upper frame line, the rough floor over, the upper wall's sole on it — the Gamble House's second story stands 3'-8" to 5'-10" out.
// Sizes: 2x4 walls, 2x11½ joists, a 1-in rough floor; sc=2 mm/in; the overhang shown 24 in, the back span 36 in.
// Load −z: the upper wall on the rim's end of the joists; the joists bear on the plate and hold down at their inner ends (the back span).
// The lower wall stays; Explode lifts the upper studs, sole, floor, rim, joists, plates. Dimension controls rebuild.
(function () {
  const A=Atlas,P={sc:2,st:1.625,sd:3.625,jt:1.625,jd:11.5,oc:12,over:24,back:36,L:30,rough:1,lowH:16,upH:10,lift:14,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,st=P.st*k,sd=P.sd*k,jt=P.jt*k,jd=P.jd*k,ov=P.over*k,bk=P.back*k,L=P.L*k,rf=P.rough*k,lh=P.lowH*k;
    const zp1=lh+c,zp2=zp1+st+c,zj=zp2+st+c,zf=zj+jd+c,zs=zf+rf+c,zu=zs+st+c;return {k,c,st,sd,jt,jd,ov,bk,L,rf,lh,zp1,zp2,zj,zf,zs,zu,uh:P.upH*k,lift:P.lift*k,oc:P.oc*k};}
  function pieces(P,D){const {c,st,sd,jt,jd,ov,bk,L,rf,lh,zp1,zp2,zj,zf,zs,zu,uh,lift,oc}=D,out=[],ys=[-oc/2,oc/2];
    const put=(part,tag,geos,stage,lz)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:[0,0,lz]});
    put(1,'lower wall / studs, the frame line at 0',ys.map(x=>box(x-st/2-oc/4,x+st/2-oc/4,0,sd,0,lh)),5,0);
    put(2,'lower wall plates / doubled',[box(-L/2,L/2,0,sd,zp1,zp1+st),box(-L/2,L/2,0,sd,zp2,zp2+st)],4,lift);
    put(3,'joists / 2x11½ on the plate, run out past the wall',ys.map(x=>box(x-jt/2,x+jt/2,-ov+jt+c,bk,zj,zj+jd)),3,2*lift);
    put(4,'rim / on the joists\' ends at the upper frame line',[box(-L/2,L/2,-ov,-ov+jt,zj,zj+jd)],2,3*lift);
    put(5,'rough floor / 1 in, out to the upper frame line',[box(-L/2,L/2,-ov,bk,zf,zf+rf)],1,4*lift);
    put(6,'upper wall / sole and studs over the rim',[box(-L/2,L/2,-ov,-ov+sd,zs,zs+st),...ys.map(x=>box(x-st/2-oc/4,x+st/2-oc/4,-ov,-ov+sd,zu,zu+uh))],0,5*lift);return out;}
  function elevation(svg,P,D){const {sd,jt,jd,ov,bk,lh,zp1,zp2,zj,zf,zs,zu,uh,st,rf}=D,o=[],r=(y,Y,z,Z,t)=>o.push(`<rect x="${y}" y="${-Z}" width="${Y-y}" height="${Z-z}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`);
    r(0,sd,0,lh,'--p3');r(0,sd,zp1,zp1+st,'--p4');r(0,sd,zp2,zp2+st,'--p4');r(-ov+jt,bk,zj,zj+jd,'--p5');r(-ov,-ov+jt,zj,zj+jd,'--p6');r(-ov,bk,zf,zf+rf,'--p1');r(-ov,-ov+sd,zs,zs+st,'--p7');r(-ov,-ov+sd,zu,zu+uh,'--p7');
    o.push(`<text x="${-ov}" y="8" font-size="4">Section: the lower wall at 0, the upper ${(ov/D.k).toFixed(0)} in out</text>`);
    svg.setAttribute('viewBox',`${-ov-4} ${-zu-uh-6} ${ov+bk+8} ${zu+uh+18}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Joists run out under an overhanging story',eyebrow:'design-library / joinery / overhang-platform-joists',
    blurb:'The upper floor\'s joists lie on the lower wall\'s plate and run on past it, so the story above stands out beyond the one below.',
    meta:[['Index','A10-48'],['Reference','HABS CA-1981 sheets 3, 4, 10 (Greene & Greene, 1908)'],['Scale','2 mm/in']],
    how:['The Gamble House\'s second story overhangs its first on every side. In a platform frame that costs nothing new: the second floor\'s joists, framed on the first story\'s plate, simply run on past it, a rim closes their ends on the upper frame line, and the upper wall is framed on the rough floor over them.',
      'The joists must run perpendicular to the overhanging wall and have a back span inside at least as long as the overhang, held down by the floor and walls on it. Where the joists run the other way the house uses a beam on the partition, run out the same way (the hall\'s 6x11½s).',
      'Watch the rim: it carries the upper wall\'s sole and ties the joists\' ends; nail it into each.',
      'Explode lifts the upper studs and sole, the floor, the rim, the joists and the plates; the lower studs stay.',
      'Lower studs --p3 Overture red PETG, plates --p4 Overture white, joists --p5 Overture green, rim --p6 Anycubic translucent clear, floor --p1 Anycubic translucent purple, upper wall --p7 Anycubic translucent grey.'],
    public:{title:'Joists run out under an overhanging story',eyebrow:'Moraine Works / joinery / Joists under an overhanging story',
      blurb:'An upper floor\'s joists run on past the wall below to carry a story that stands out beyond it, as on the Gamble House of 1908.',
      meta:[['Reference','Greene & Greene, working drawings for the Gamble House, 1908 (HABS CA-1981, sheets 3, 4, 10)'],['Members','2x4 walls, 2x11½ joists at 12 in']],
      how:['The second story of the Gamble House stands out beyond the first: 4\'-6" to the west, 3\'-8" toward the street, 5\'-10" over the screened porch.',
        'The second floor\'s joists lie on the first story\'s doubled plate and run on past it. A rim closes their ends on the upper wall\'s line, the rough floor runs out over them, and the upper wall is framed on it.',
        'Raising: the lower wall, its plates, the joists, the rim, the floor, the upper wall. Explode runs it backwards.',
        'Shown at 2 mm to the inch with a 24-inch overhang. Nails are not drawn.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3,step:.25,unit:' mm/in',note:'Rebuilds every section.',affects:'all'},
      {key:'over',label:'Overhang',min:12,max:36,step:2,unit:' in',note:'Rebuilds the joists, rim and upper wall; warns past the back span.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at every bearing face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 130 80',
    readouts:(P,D)=>[['Overhang',P.over+' in','ok'],['Back span',P.back+' in',P.back<P.over?'warn':'ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'lower studs',tok:'--p3',qty:2,status:'design'},{n:2,name:'plates',tok:'--p4',qty:2,status:'design'},{n:3,name:'joists',tok:'--p5',qty:2,status:'design'},
      {n:4,name:'rim',tok:'--p6',qty:1,status:'design'},{n:5,name:'rough floor',tok:'--p1',qty:1,status:'design'},{n:6,name:'upper wall',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,(D.bk-D.ov)/2,D.zf],span:1.6*(D.ov+D.bk),theta:-.7,phi:1.15})});
})();
