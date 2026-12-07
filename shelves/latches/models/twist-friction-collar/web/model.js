// L3-20 — twist friction collar; vacuum-flask / Maglite class (INDEX ☑: mechanism confident, exemplar unverified).
// Drawn as the external twist-lock family: a collar with an internal cone screws down an outer body's neck and
// squeezes a SEPARATE split wedge ring (M0, INDEX) onto the inner tube. Nothing hooks; friction alone holds.
// Sister rows: L3-11 expands a plug OUTWARD against an outer bore; L3-19 is a slotted metal collet. This ring
// closes INWARD and is its own part. Threads suppressed; the equivalent lead is reported (4 mm × 270°).
// Load −Z (pull on the inner tube): ring bore on the tube, hoop friction; the ring's base bears on the body's end.
// Click: none — an L3 control row; clickAt null. overlapAt 0.17 = the first cone step the ring can relax into.
// Stroke 0 = collar tightened, ring squeezed to clr on the tube; 1 = collar 270° anticlockwise (RH thread),
// lifted 3.0 mm, ring relaxed 0.98 mm off the tube. The ring follows the cone AS DRAWN: 0.5 mm bands, a step.
// The C-ring is two rigid quarter sections translating ±X as a stand-in for the hoop opening; a real slit widens.
// Body, collar, ring AND tube sectioned to +Y as closed sector extrudes (no open lathes): one section plane.
// Cone 18° for teaching; production cones are usually shallower. Force unknown — not invented.
// Mould: collar and body open-shut on the axis, side action N, PL on the collar rim; the ring is a separate split
// moulding (or an elastomer). Colours: body --p3, collar --p4, ring --p5, tube --p6.
(function () {
  const A=Atlas,P={s:0,clr:.2,lead:4,turn:270,rt:6,rti:4,tubeZ:-18,tubeL:44,bodyRi:6.5,bodyRo:12.5,bodyZ:-14,
    flangeRo:15.5,flangeH:4,ringRo:11,ringH:8,alpha:18,band:.5,collarRo:15.5,collarZ:-6,collarTop:12,lipR:7.5,
    ribs:6,ribH:2.2,ribArc:10,seg:72,ex:30};
  const piece=(part,tag,geos,explode)=>({part,tag,geos,at:[0,0,0],explode});
  function arc(ro,ri,a0,a1,p){const n=Math.max(2,Math.ceil((a1-a0)*p.seg/360)),pts=[];
    for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=(a0+(a1-a0)*i/n)*Math.PI/180;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.poly(pts);}
  // one quarter of a C-ring on +Y: cut face on y = 0, slit face on x = ±g (half the slit width)
  function quarter(ri,ro,g,sgn){const n=18,a1=Math.acos(g/ro),b1=Math.acos(g/ri),pts=[];
    for(let i=0;i<=n;i++){const a=a1*i/n;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=b1*i/n;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    if(sgn<0){pts.reverse();for(const q of pts)q[0]=-q[0];}
    return A.poly(pts);}
  function derive(p){
    const c=Math.max(.05,p.clr),tanA=Math.tan(p.alpha*Math.PI/180),R=h=>p.ringRo-h*tanA;
    const perS=p.turn/360*p.lead,lift=p.s*perS,steps=Math.floor(lift/p.band+1e-9);
    // the cone is drawn in bands of `band`; the ring can only relax into a whole band the collar has vacated,
    // so its opening is quantised to the drawing — never past what the stepped cone actually clears
    const open=steps*p.band*tanA;
    return {c,tanA,R,lift,open,turnNow:p.turn*p.s,engage:-p.collarZ-lift,
      overlapAt:Math.min(1,p.band/perS),clickAt:null,openMax:perS*tanA,ringTop:R(p.ringH-p.band)};
  }
  function pieces(p,d){
    const c=d.c,ringZ=c,nb=Math.round(p.ringH/p.band);
    const body=[A.extrude(arc(p.bodyRo,p.bodyRi,0,180,p),-p.bodyZ,p.bodyZ),
      A.extrude(arc(p.flangeRo,p.bodyRo,0,180,p),p.flangeH,p.bodyZ)];
    // collar: plain bore over the neck (thread suppressed), then the cone in bands matched to the ring's, then a lip
    const collar=[A.extrude(arc(p.collarRo,p.bodyRo+c,0,180,p),ringZ-p.collarZ,p.collarZ)];
    for(let k=0;k<=nb;k++) collar.push(A.extrude(arc(p.collarRo,d.R(k*p.band)+c,0,180,p),p.band,ringZ+k*p.band));
    const lipZ=ringZ+(nb+1)*p.band;
    collar.push(A.extrude(arc(p.collarRo,p.lipR,0,180,p),p.collarTop-lipZ,lipZ));
    for(let i=0;i<p.ribs;i++){const a=((15+i*360/p.ribs+d.turnNow)%360+360)%360;
      if(a<p.ribArc/2||a>180-p.ribArc/2)continue;   // a rib that has turned into the cut-away half is gone
      collar.push(A.extrude(arc(p.collarRo+p.ribH,p.collarRo,a-p.ribArc/2,a+p.ribArc/2,p),p.collarTop-p.collarZ-2,p.collarZ+1));}
    const half=sgn=>{const g=[];for(let j=0;j<nb;j++)
      g.push(A.extrude(quarter(p.rt+c,d.R(j*p.band),c,sgn),p.band,ringZ+j*p.band).translate(sgn*d.open,0,0));return g;};
    return [piece(1,'outer body / threaded neck and end stop',body,[0,0,-p.ex]),
      piece(2,'twist collar / cone bore',collar.map(g=>g.translate(0,0,d.lift)),[0,0,p.ex]),
      // the ring starts inside the collar: first leg drops it clear (the collar is rising), then it spreads
      piece(3,'split wedge ring / +X quarter',half(1),[[0,0,-p.ex/3],[p.ex*.6,0,0]]),
      piece(3,'split wedge ring / -X quarter',half(-1),[[0,0,-p.ex/3],[-p.ex*.6,0,0]]),
      piece(4,'inner tube / held by friction',[A.extrude(arc(p.rt,p.rti,0,180,p),p.tubeL,p.tubeZ)],[0,0,p.ex*1.6])];
  }
  function elevation(svg,p,d){
    const k=5.5,X=x=>70+x*k,Z=z=>190-z*k,c=d.c,L=d.lift,o=d.open;
    const rect=(x0,x1,z0,z1,tok)=>`<rect x="${X(x0)}" y="${Z(z1)}" width="${(x1-x0)*k}" height="${(z1-z0)*k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const poly=(pts,tok)=>`<polygon points="${pts.map(q=>`${X(q[0])},${Z(q[1])}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const cone=[];for(let h=0;h<=p.ringH+p.band;h+=p.band)cone.push([d.R(h)+c,c+h+L]);
    svg.innerHTML=`<text x="8" y="16" font-size="11">HALF SECTION · collar cone → split ring → inner tube · x ≥ 0</text>`+
      `<line x1="${X(0)}" y1="${Z(p.tubeZ+p.tubeL+2)}" x2="${X(0)}" y2="${Z(p.tubeZ-2)}" stroke="var(--ink)" stroke-width=".6" stroke-dasharray="6 3 1 3"/>`+
      rect(p.rti,p.rt,p.tubeZ,p.tubeZ+p.tubeL,'--p6')+
      rect(p.bodyRi,p.bodyRo,p.bodyZ,0,'--p3')+rect(p.bodyRo,p.flangeRo,p.bodyZ,p.bodyZ+p.flangeH,'--p3')+
      poly([[p.bodyRo+c,p.collarZ+L],[p.bodyRo+c,c+L],...cone,[p.lipR,cone[cone.length-1][1]],[p.lipR,p.collarTop+L],
        [p.collarRo,p.collarTop+L],[p.collarRo,p.collarZ+L]],'--p4')+
      poly([[p.rt+c+o,c],[p.ringRo+o,c],[d.ringTop+o,c+p.ringH],[p.rt+c+o,c+p.ringH]],'--p5')+
      `<text x="8" y="322" font-size="10">${o>0?`ring ${o.toFixed(2)} mm off the tube · collar up ${L.toFixed(2)} mm · load −Z on the tube`:'ring squeezed to clr on the tube · friction hold · load −Z on the tube'}</text>`;
  }
  const parts=[{n:1,name:'Outer body / threaded neck',tok:'--p3',qty:1},{n:2,name:'Twist collar (cone bore)',tok:'--p4',qty:1},
    {n:3,name:'Split wedge ring',tok:'--p5',qty:1},{n:4,name:'Inner tube (held)',tok:'--p6',qty:1}].map(x=>({...x,status:'design',dims:'coupon · mm'}));
  const readouts=(p,d)=>[['Collar',`${d.turnNow.toFixed(0)}° anticlockwise · up ${d.lift.toFixed(2)} mm on a ${p.lead} mm lead`,'ok'],
    ['Ring on inner tube',d.open>0?`relaxed ${d.open.toFixed(2)} mm off the tube — free (${d.openMax.toFixed(2)} at full turn)`:'squeezed to clr — friction hold','ok'],
    ['Thread engagement',`${d.engage.toFixed(1)} mm of collar on the neck`,'ok'],
    ['Click vs overlap',`no click — by design; overlapAt ${d.overlapAt.toFixed(2)}, clickAt null`,'ok'],
    ['Holding force','unknown — collar torque × cone angle × ring/tube friction; not modelled','ok'],
    ['Cone',`${p.alpha}° teaching cone drawn in ${p.band} mm steps; production cones are usually shallower`,'ok']];
  Atlas.run({title:'Twist friction collar',eyebrow:'design-library / latches / twist-friction-collar',
    blurb:'A collar with an internal cone screws down and squeezes a separate split ring onto the inner tube. Friction holds; nothing hooks and nothing clicks.',
    meta:[['Row','L3-20'],['Click','none — by design'],['Force','unknown']],
    how:['Twist the collar anticlockwise: it backs up its thread (suppressed here; a 4 mm lead is reported) and its internal cone lifts off the split ring. The ring, its own part, relaxes outward off the inner tube and the tube is free to slide.',
      'At rest the load path is friction only: cone squeezes ring, ring squeezes tube. There is no hook and no click, which is why this is an L3 control row. How hard it holds is set by collar torque, cone angle and the ring/tube friction pair — unknown, not invented.',
      'The cone is drawn in 0.5 mm steps so the sectioned collar and the ring stay closed meshes, and the ring is two rigid quarter sections that translate outward as a stand-in for the hoop opening. Body, collar, ring and tube are cut on one plane so the interface reads.',
      'Print the collar and body on their section faces and the ring as a real C-ring. As the L3-11 coupon notes, a PETG ring creeps under a parked load — the failure mode of this family; production rings are moulded or elastomer.',
      'Body --p3 Overture red PETG; collar --p4 Overture white PETG; ring --p5 Overture green PETG; inner tube --p6 Anycubic clear PETG.'],
    public:{title:'Twist friction collar',eyebrow:'Moraine Works / latches / twist friction collar',
      blurb:'A cone in a collar squeezes a split ring onto a tube. Friction holds; nothing hooks.',
      meta:[['Row','L3-20'],['Click','none — by design'],['Force','unmeasured']],
      how:['Turn the collar loose and its internal cone rises off a separate split ring; the ring relaxes outward and lets go of the inner tube. Tightened, the cone squeezes the ring onto the tube and friction alone holds.',
        'Nothing hooks and nothing clicks: the hold is set by how hard the collar is turned, the cone angle and the friction between ring and tube. Force is unmeasured.',
        'Body, collar, ring and tube are sectioned on one plane so the cone-to-ring and ring-to-tube contacts read. The stepped cone and the two rigid ring quarters are drawing conventions; a real cone is smooth and a real split ring opens at its slit.',
        'Coupon only. A printed ring creeps under a parked load; production rings are moulded or elastomer.']},
    params:P,controls:[{key:'s',label:'STROKE — twist loose',min:0,max:1,step:.01,note:'Collar turns anticlockwise and rises on its lead; the ring relaxes into the room the cone gives it.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Ring bore on the tube, cone on the ring, collar on the neck.',affects:'all'},
      {key:'lead',label:'Thread lead',min:2,max:5,step:.5,unit:' mm/turn',note:'A coarser lead lifts the collar further per turn and opens the ring more.',affects:'all'}],
    derive,readouts,parts,pieces,elevation,elevationBox:'0 0 300 330',
    works:{touch:[['+X quarter','inner tube'],['+X quarter','collar'],['+X quarter','body'],['collar','body']],
      moves:['collar','+X quarter','-X quarter'],stays:['body','inner tube']},
    view:{center:[0,0,3],span:50,theta:-1.25,phi:1.05}
  });
})();
