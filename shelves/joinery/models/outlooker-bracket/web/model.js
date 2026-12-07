// A6-63 · Outlooker through the gable on a curved bracket, oak-keyed · HABS CA-1981 sheets 6, 7, 10 (Greene & Greene, 1908-02-19):
// "Outlookers 8"x6"" through the gable wall under the end rafter, projecting 5'-10" past the frame line to carry the "4"x12" Verge boards";
// sheet 10's section through the north gable end draws under each a bracket "cut from 6"x12"", curved, its tip keyed to the outlooker with "Oak".
// Sizes: outlooker 6 wide x 8 deep; bracket 6 thick; verge 4x12; 2x4 gable studs; a 3x8 end rafter; sc=1.25 mm/in; the overhang 5'-10".
// Load −z: the verge on the outlooker's end; the outlooker levers over the gable wall, held down inside by the rafters on it; the bracket
// takes the outer part back to the wall. Explode: the verge up, the key up, the end rafter up, the outlooker up, the bracket out; the studs stay.
(function () {
  const A=Atlas,P={sc:1.25,ow:6,od:8,over:70,past:12,inside:30,vw:4,vd:12,rt:3,rd:8,st:1.625,sd:3.625,gw:36,studH:30,br:54,kw:2,kl:2.5,lift:30,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const xz=(q,y0,y1)=>A.extrude(A.poly(ccw(q)),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);   // q in (x,z), y0..y1
  function derive(P){const k=P.sc,c=P.clr,ow=P.ow*k,od=P.od*k,ov=P.over*k,pa=P.past*k,ins=P.inside*k,vw=P.vw*k,vd=P.vd*k,rt=P.rt*k,rd=P.rd*k,st=P.st*k,sd=P.sd*k,gw=P.gw*k,br=P.br*k;
    const zo=P.studH*k,zt=zo+od,zr=zt+c;                                    // the outlooker's bottom and top; the end rafter on it
    return {k,c,ow,od,ov,pa,ins,vw,vd,rt,rd,st,sd,gw,br,zo,zt,zr,xk:br-6*k,kw:P.kw*k,kl:P.kl*k,lift:P.lift*k};}
  function pieces(P,D){const {k,c,ow,od,ov,pa,ins,vw,vd,rt,rd,st,sd,gw,br,zo,zt,zr,xk,kw,kl,lift}=D,out=[];
    const put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    // gable studs (the wall's outer face at x 0, inside x<0): full height under the end rafter, the middle one stopped under the outlooker
    put(1,'gable studs / 2x4, the middle one cut under the outlooker',[box(-sd,0,-gw/2,-gw/2+st,0,zr-c),box(-sd,0,gw/2-st,gw/2,0,zr-c),box(-sd,0,-st/2,st/2,0,zo-c)],4,[0,0,0]);
    // the outlooker, slotted through for the oak key
    const o0=-ins,o1=ov+pa;put(2,'outlooker / 8x6 through the gable under the end rafter, projecting past the verge',
      [box(o0,xk-kl/2-c,-ow/2,ow/2,zo,zt),box(xk+kl/2+c,o1,-ow/2,ow/2,zo,zt),box(xk-kl/2-c,xk+kl/2+c,-ow/2,-kw/2-c,zo,zt),box(xk-kl/2-c,xk+kl/2+c,kw/2+c,ow/2,zo,zt)],2,[0,0,2*lift]);
    put(3,'end rafter / 3x8 on the gable studs and over the outlooker',[box(-rt,0,-gw/2,gw/2,zr,zr+rd)],1,[0,0,3*lift]);
    // the bracket: a curved strut from the wall's face up to under the outlooker, its tip under the key
    const q=[[0,-10],[20,-3],[36,0],[54,0],[54,-2],[40,-5],[22,-12],[8,-20],[0,-24]].map(([x,z])=>[c+x*k*br/(54*k),zo-c+z*k]);
    put(4,'bracket / curved, cut from a 6x12, its foot against the wall, its tip under the outlooker',[xz(q,-ow/2,ow/2)],3,[3*lift,0,-lift]);
    put(5,'oak key / through the outlooker\'s slot onto the bracket\'s tip',[box(xk-kl/2,xk+kl/2,-kw/2,kw/2,zo,zt+1.5*k)],0,[0,0,4*lift]);
    // the verge on the outlooker, notched over it
    const vx0=ov-vw,vx1=ov,vb=zr+rd-vd;put(6,'verge board / 4x12 at the rake, notched over the outlooker',
      [box(vx0,vx1,-gw/2,-ow/2-c,vb,zr+rd),box(vx0,vx1,ow/2+c,gw/2,vb,zr+rd),box(vx0,vx1,-ow/2-c,ow/2+c,zt+c,zr+rd)],0,[0,0,5*lift]);
    return out;}
  function elevation(svg,P,D){const {k,c,ow,od,ov,pa,ins,vw,vd,rd,sd,zo,zt,zr,br}=D,o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>x.toFixed(1)+','+(-z).toFixed(1)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`),r=(x,X,z,Z,t)=>poly([[x,z],[X,z],[X,Z],[x,Z]],t);
    r(-sd,0,0,zr,'--p3');r(-ins,ov+pa,zo,zt,'--p4');r(-sd-20*k,0,zr,zr+rd,'--p5');r(ov-vw,ov,zr+rd-vd,zr+rd,'--p1');
    poly([[0,-10],[20,-3],[36,0],[54,0],[54,-2],[40,-5],[22,-12],[8,-20],[0,-24]].map(([x,z])=>[c+x*k*br/(54*k),zo-c+z*k]),'--p6');
    o.push(`<text x="${-ins}" y="8" font-size="4">Section along the outlooker: the gable wall at 0, 5'-10" to the verge</text>`);
    svg.setAttribute('viewBox',`${-ins-4} ${-zr-rd-6} ${ins+ov+pa+8} ${zr+rd+18}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Outlooker on a curved bracket',eyebrow:'design-library / joinery / outlooker-bracket',
    blurb:'An 8x6 outlooker runs out through the gable under the end rafter to carry the verge 5\'-10" beyond the wall, a curved bracket under it keyed with oak.',
    meta:[['Index','A6-63'],['Reference','HABS CA-1981 sheets 6, 7, 10 (Greene & Greene, 1908)'],['Scale','1.25 mm/in']],
    how:['Greene & Greene carried the Gamble House\'s rakes 5\'-10" past the gable walls. The rafters can\'t reach that far sideways, so an 8x6 outlooker runs out through the gable wall under the end rafter, back inside under the commons, and carries the 4x12 verge board on its end.',
      'The outlooker is a lever over the gable wall: the commons on its inner end hold it down. A curved bracket cut from a 6x12 stands under its outer part, its foot against the wall, its tip keyed to the outlooker with an oak key through a slot. The gable studs under the outlooker stop at its underside.',
      'Watch the key: the sheet draws it, but "complete detail to be given later" — its size here is this library\'s reading. The verge is notched over the outlooker so their tops stay in the roof plane.',
      'Explode lifts the verge, the key, the end rafter and the outlooker, and draws the bracket out; the studs stay.',
      'Studs --p3 Overture red PETG, outlooker --p4 Overture white, end rafter --p5 Overture green, bracket --p6 Anycubic translucent clear, key --p1 Anycubic translucent purple, verge --p7 Anycubic translucent grey. Print the bracket flat on its face.'],
    public:{title:'Outlooker on a curved bracket',eyebrow:'Moraine Works / joinery / Outlooker on a curved bracket',
      blurb:'The beam that carries a deep Craftsman rake: an outlooker through the gable on a curved bracket, keyed with oak, as Greene & Greene drew it for the Gamble House.',
      meta:[['Reference','Greene & Greene, working drawings for the Gamble House, 1908 (HABS CA-1981, sheets 6, 7, 10)'],['Members','8x6 outlooker, a bracket cut from a 6x12, 4x12 verge']],
      how:['The Gamble House\'s gables overhang 5\'-10". An 8x6 outlooker runs out through each gable wall under the end rafter and carries the verge board on its end.',
        'The commons rest on the outlooker\'s inner end and hold it down. Under its outer part a curved bracket, cut from a 6x12, stands against the wall, its tip keyed to the outlooker with oak.',
        'Raising: the gable studs, the bracket, the outlooker, the end rafter, the key, the verge. Explode runs it backwards.',
        'Shown at 1.25 mm to the inch. The key\'s size is estimated; the architects noted the complete detail "to be given later".']},
    params:P,controls:[{key:'sc',label:'Scale',min:1,max:2,step:.25,unit:' mm/in',note:'Rebuilds every section and length.',affects:'all'},
      {key:'over',label:'Overhang',min:48,max:84,step:2,unit:' in',note:'Rebuilds the outlooker and moves the verge out; the bracket stays.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap at every bearing face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 150 70',
    readouts:(P,D)=>[['Overhang',(P.over/12).toFixed(2)+' ft',P.over<P.br+P.vw+2?'warn':'ok'],['Back span inside',P.inside+' in','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'gable studs',tok:'--p3',qty:3,status:'design'},{n:2,name:'outlooker',tok:'--p4',qty:1,status:'design'},{n:3,name:'end rafter',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'bracket',tok:'--p6',qty:1,status:'design'},{n:5,name:'oak key',tok:'--p1',qty:1,status:'design'},{n:6,name:'verge board',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.ov/2,0,D.zo],span:1.3*(D.ins+D.ov+D.pa),theta:-1.1,phi:1.2})});
})();
