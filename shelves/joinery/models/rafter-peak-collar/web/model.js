// A10-27 · Rafters butted at the peak, no ridge board; A10-28 · Collar spiked to the rafters' sides ✅ HABS DC-473 (the John C. Cowing House,
// Peotone Township, Illinois, about 1855): sheet 2, section A-A, "2"x4" rafters running N-S 2'-0"± o.c. without ridge pole"; sheet 1, the
// gable end at 1/2 in, a pair of rafters meeting at the peak and a collar across them at the upper floor's ceiling. Reading it: each pair of
// light rafters cut plumb at the head and butted against each other at the peak, nailed through — no ridge board between the pairs; a collar
// laid against the rafters' sides partway up and spiked to both. Load: the pair's thrust at the peak through the butted plumb cuts; the collar
// ties the pair against spreading and carries a ceiling.
// Defaults (mm, a coupon at 1:6): rafters 8 x 17 at 30° (6.9 in 12), collar 8 x 25 at a third of the rise; every face 0.20 apart.
// Explode: the collar comes away sideways (stage 0), then the rafters part (1).
(function () {
  const A=Atlas,P={rt:8,rd:17,pitch:29.9,run:110,ct:8,cd:25,cz:.4,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const yz=(q,x0,x1)=>A.extrude(A.poly(ccw(q)),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);   // poly in (y,z), x0..x1
  function derive(P){const c=P.clr,t=Math.tan(P.pitch*Math.PI/180),d=P.rd/Math.cos(P.pitch*Math.PI/180),R=P.run,top=y=>R*t-Math.abs(y)*t;
    const raft=s=>{const y0=s*c/2,y1=s*R;return ccw([[y0,top(y0)],[y1,top(y1)],[y1,top(y1)-d],[y0,top(y0)-d]]);};
    const zc=P.cz*R*t,yc=(R*t-zc)/t,col=ccw([[-yc,zc-P.cd],[yc,zc-P.cd],[yc+P.cd/t*0,zc],[-yc,zc]]).map(([y,z])=>[y,Math.min(z,top(y))]);
    return {c,t,d,raft,zc,yc,col:ccw([[-yc-P.cd/t,zc-P.cd],[yc+P.cd/t,zc-P.cd],[yc,zc],[-yc,zc]]),ok:P.cd<zc};}
  function pieces(P,D){const {c,raft,col}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(1,'rafter left',[yz(raft(-1),0,P.rt)],1,[0,-.5*P.run,0]);pc(2,'rafter right',[yz(raft(1),0,P.rt)],1,[0,.5*P.run,0]);
    pc(3,'collar',[yz(col,P.rt+c,P.rt+c+P.ct)],0,[2.5*P.ct,0,0]);
    return out;}
  function elevation(svg,P,D){const {raft,col}=D,o=[],poly=(q,tok)=>o.push(`<polygon points="${q.map(([y,z])=>`${y.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    poly(raft(-1),'--p3');poly(raft(1),'--p5');poly(col,'--p6');
    o.push(`<text x="${-P.run}" y="14" font-size="4.5">Section: the pair butted at the peak, no ridge board; the collar against their sides</text>`);
    svg.setAttribute('viewBox',`${-P.run-6} ${-P.run*D.t-10} ${2*P.run+12} ${P.run*D.t+40}`);svg.innerHTML=o.join('');}
  const how=['In the balloon-framed houses of the 1850s the roof was as light as the walls: pairs of 2x4 rafters two feet apart, each pair cut plumb at the head and butted against each other at the peak and nailed through, with no ridge board between the pairs. A collar laid against the rafters’ sides partway up and spiked to both ties the pair against spreading and, lower down, carries the upstairs ceiling.',
    'The Historic American Buildings Survey’s section of an Illinois farmhouse of about 1855 notes its rafters "without ridge pole"; the drawing of its gable shows the collar.',
    'Explode draws the collar away, then parts the rafters.'];
  Atlas.run({title:'Rafters butted at the peak, collar spiked on',eyebrow:'design-library / joinery / rafter-peak-collar',
    blurb:'A light rafter pair butted plumb at the peak without a ridge board, and a collar spiked across both rafters’ sides.',
    meta:[['Index','A10-27 · A10-28'],['Reference','✅ HABS DC-473 sheets 1 and 2 (the John C. Cowing House)'],['Interfaces','plumb heads butted, nailed · collar spiked to both sides']],
    how:[...how,'Rafters --p3 Overture green PETG and --p5 Overture red PETG; collar --p6 Anycubic translucent clear PETG. Print each on a side.'],
    public:{title:'Rafters butted at the peak, collar spiked on',eyebrow:'Moraine Works / joinery / Rafters butted at the peak, collar spiked on',
      blurb:'A light rafter pair butted plumb at the peak without a ridge board, and a collar spiked across both rafters’ sides.',
      meta:[['Reference','✅ Historic American Buildings Survey DC-473, the John C. Cowing House'],['Interfaces','plumb heads butted, nailed · collar spiked to both sides']],how},
    params:P,controls:[{key:'pitch',label:'Pitch',min:20,max:45,step:.5,unit:'°',note:'Rebuilds.',affects:'all'},{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-116 -74 232 110',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Collar',P.ct+' x '+P.cd+' mm',D.ok?'ok':'warn'],['Assembly order','the pair butted at the peak · the collar spiked on']],
    works:{touch:[['rafter left','rafter right'],['collar','rafter left'],['collar','rafter right']]},
    parts:[{n:1,name:'rafter left',tok:'--p3',qty:1,status:'design'},{n:2,name:'rafter right',tok:'--p5',qty:1,status:'design'},{n:3,name:'collar',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,P.run*D.t/2],span:2.4*P.run,theta:-.9,phi:1.2})});
})();
