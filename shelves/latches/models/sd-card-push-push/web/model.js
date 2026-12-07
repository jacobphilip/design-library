// M01 / L1-03 — Molex / Hirose SD socket vocabulary; enlarged coupon, not vendor dimensions.
// Flat stamped shell track beside a CARD; retaining roof removed for the teaching pose.
// Load -Y: card carriage → follower pin → heart cusp → steel shell; no refill or barrel.
// Negative Stroke: first push then park; 0 held; positive Stroke: second push then eject.
// L5-11: pin drops into stamped track cusp; closing overlapAt about -.08, clickAt 0.
// Slotted carrier stands in for follower-wire lateral compliance; no animated flexure.
// Production is stamped shell + insert-moulded carrier; PL parallel to card, roof separate.
// Closed track is an undercut; sectioned open tooling avoids a trapped core, not hot stripping.
// Chosen clearance .20/face; pin diameter 2.4, card thickness 3 mm for visibility; force unknown.
(function () {
  const A=Atlas,P={s:0,clr:.2,w:72,h:76,base:2,wall:3,roof:16,trackX:17,trackW:36,trackH:48,depth:3,
    pin:1.2,head:2,headT:2,cardX:-30,cardW:24,cardH:32,cardOffset:-10,cardT:3,cardZ:7,slotH:8,armW:36,
    anchor:33,springX:-18,springR:1.5,springZ:8.5,outerW:14,outerBottom:20,outerSide:-4,outerShoulder:12,
    outerRise:13,outerLobe:6,outerTop:18,outerCusp:12,innerW:6,innerBottom:12,innerSide:-3,innerShoulder:5,
    innerRise:8,innerLobe:3,innerTop:10,innerCusp:4,pathW:10,pathShoulder:9,pathSide:-4,pathRise:10,
    pathLobe:6,pathTop:14,pathLip:3,pathLipY:13,sides:32,exLift:24,exSide:60};
  const circle=(r,p)=>A.poly(Array.from({length:p.sides},(_,i)=>[r*Math.cos(i*2*Math.PI/p.sides),r*Math.sin(i*2*Math.PI/p.sides)]));
  function contour(p,outer) {
    const q=outer?'outer':'inner',v=k=>p[q+k];
    return [[0,-v('Bottom')],[-v('W'),v('Side')],[-v('Shoulder'),v('Rise')],[-v('Lobe'),v('Top')],
      [0,v('Cusp')],[v('Lobe'),v('Top')],[v('Shoulder'),v('Rise')],[v('W'),v('Side')]];
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),slope=(p.innerTop-p.innerCusp)/p.innerLobe;
    const cusp=p.innerCusp+p.pin*Math.max(...Array.from({length:p.sides},(_,i)=>slope*Math.cos(i*2*Math.PI/p.sides)-Math.sin(i*2*Math.PI/p.sides)));
    const rest=-p.outerBottom+(p.pin+c)*Math.hypot(p.outerW,p.outerBottom+p.outerSide)/p.outerW;
    const path=[[-1,0,rest],[-.6,-p.pathW,p.pathSide],[-.4,-p.pathShoulder,p.pathRise],[-.3,-p.pathLobe,p.pathTop],
      [-.2,-p.pathLip,p.pathLipY],[0,0,cusp],[.2,p.pathLip,p.pathLipY],[.3,p.pathLobe,p.pathTop],
      [.4,p.pathShoulder,p.pathRise],[.7,p.pathW,p.pathSide],[1,0,rest]];
    let i=1;while(i<path.length-1&&p.s>path[i][0])i++;
    const a=path[i-1],b=path[i],t=(p.s-a[0])/(b[0]-a[0]),x=a[1]+t*(b[1]-a[1]),y=a[2]+t*(b[2]-a[2]);
    const overlapAt=-.2+.2*(p.pathLipY-(p.innerTop-p.pin))/(p.pathLipY-cusp),clickAt=0;
    return {c,x,y,path,cusp,rest,overlapAt,clickAt,falseClick:clickAt<overlapAt,spring:p.anchor-y-p.cardOffset-p.cardH/2,
      state:p.s<-.3?'FIRST PUSH':p.s<0?'PARK':p.s===0?'CLICK / PARKED':p.s<.3?'SECOND PUSH':'SPRING EJECT'};
  }
  function pieces(p,d) {
    const rim=A.poly([[-p.trackW/2,-p.trackH/2],[p.trackW/2,-p.trackH/2],[p.trackW/2,p.trackH/2],[-p.trackW/2,p.trackH/2]]);
    rim.holes.push(A.poly(contour(p,true)));
    const shell=[A.cube(p.w,p.h,p.base,-p.w/2,-p.h/2,0),A.extrude(rim,p.depth,p.base).translate(p.trackX,0,0),
      A.cube(p.wall,p.h,p.roof,-p.w/2,-p.h/2,p.base),A.cube(p.wall,p.h,p.roof,p.w/2-p.wall,-p.h/2,p.base),
      A.cube(p.w-2*p.wall,p.wall,p.roof,-p.w/2+p.wall,p.h/2-p.wall,p.base),
      A.cube(2*p.springR,p.h/2-p.wall-p.anchor,p.springZ+p.springR-p.base,p.springX-p.springR,p.anchor,p.base)];
    const card=[A.cube(p.cardW,p.cardH,p.cardT,p.cardX,p.cardOffset-p.cardH/2,p.cardZ)];
    for(const sign of [-1,1])card.push(A.cube(p.armW,p.slotH/2-p.pin-d.c,p.cardT,p.cardX+p.cardW,
      sign>0?p.pin+d.c:-p.slotH/2,p.cardZ));
    const pin=[A.extrude(circle(p.pin,p),p.cardZ+p.cardT-p.base-d.c,p.base+d.c),
      A.extrude(circle(p.head,p),p.headT,p.cardZ+p.cardT)];
    return [{part:1,tag:'stamped shell / card bore / open roof',geos:shell,at:[0,0,0],explode:[0,0,-p.exLift]},
      {part:2,tag:'card payload and slotted eject carriage',geos:card,at:[0,d.y,0],stage:1,explode:[[0,0,p.exLift],[-p.exSide,0,0]]},
      {part:3,tag:'follower pin in flat track',geos:pin,at:[p.trackX+d.x,d.y,0],jump:true,explode:[[0,0,p.exLift],[p.exSide,0,0]]},
      {part:4,tag:'integral stamped heart cusp',geos:[A.extrude(A.poly(contour(p,false)),p.depth,p.base)],at:[p.trackX,0,0],stage:2,explode:[[0,0,p.exLift],[0,p.exSide,0]]},
      {part:5,tag:'return spring envelope',geos:[A.extrude(circle(p.springR,p),d.spring).rotateX(Math.PI/2)],
        at:[p.springX,p.anchor,p.springZ],explode:[[0,0,p.exLift],[-p.exSide,0,0]]}];
  }
  function elevation(svg,p,d) {
    const points=xs=>xs.map(([x,y])=>`${180+(p.trackX+x)*3},${130-y*3}`).join(' ');
    svg.innerHTML=`<rect x="${180-p.w*1.5}" y="${130-p.h*1.5}" width="${p.w*3}" height="${p.h*3}" fill="var(--p3)"/>
      <polygon points="${points(contour(p,true))}" fill="var(--stage)"/><polygon points="${points(contour(p,false))}" fill="var(--p6)"/>
      <rect x="${180+p.cardX*3}" y="${130-(d.y+p.cardOffset+p.cardH/2)*3}" width="${p.cardW*3}" height="${p.cardH*3}" fill="var(--p4)"/>
      <polyline points="${points(d.path.map(v=>v.slice(1)))}" fill="none" stroke="var(--muted)" stroke-dasharray="3 3"/>
      <circle cx="${180+(p.trackX+d.x)*3}" cy="${130-d.y*3}" r="${p.pin*3}" fill="var(--p5)"/>
      <path d="M ${180+p.springX*3} ${130-p.anchor*3} v ${d.spring*3}" stroke="var(--p1)" stroke-width="${p.springR*6}"/>
      <text x="8" y="16">CARD SOCKET · load / eject ↓ −Y</text><text x="8" y="266">${d.state}</text>`;
  }
  Atlas.run({title:'SD-card push-push',eyebrow:'design-library / latches / sd-card-push-push',
    blurb:'A flat shell track parks a card against an eject spring; the second push routes its follower out.',
    meta:[['Row','L1-03 / M01'],['Scale','enlarged teaching coupon'],['Force','unknown']],
    how:['Use negative Stroke for first push and park; zero holds; positive Stroke pushes again and ejects. The motion stages follow the track, not a linear thumb displacement.',
      'Insert the card in the open front bore. Its carriage floats the follower laterally; the stamped heart cusp supports the eject load. The roof is sectioned away.',
      'Production track depth steps select the one-way branch. This geometric route is prescribed; the spring envelope changes length without simulating rate.',
      'Print the shell floor down, card broad face down. Keep burrs off the cusp; production uses stamping and insert moulding, not a captive one-shot polymer track.',
      'Shell --p3 Overture red PETG; card --p4 Overture white PETG; follower --p5 Overture green PETG; cusp --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG. Separate colours expose the load path.'],
    public:{title:'SD-card push-push',eyebrow:'Moraine Works / latches / SD-card push-push',
      blurb:'Push, park, push again, eject: a card follows a flat heart track.',meta:[['Mechanism','stamped track'],['Force','unmeasured']],
      how:['The negative stroke range shows insertion and parking; zero is held, and the positive range releases.',
        'A follower in the flat shell track retains the card against the spring. The retaining roof is removed for inspection.',
        'The prescribed branch route represents production depth steps. The spring has no calculated rate.',
        'Print the shell floor down and inspect the cusp for burrs. Production shells are stamped, with an insert-moulded carrier.']},
    params:P,controls:[{key:'s',label:'Stroke — first push / park / second push / eject',min:-1,max:1,step:.01,note:'Zero parks the card; follow the stages from left to right.',affects:'all'},
      {key:'clr',label:'Running clearance',min:.05,max:.35,step:.05,unit:' mm',note:'Per-face follower slot and lower-stop clearance.',affects:'all'}],derive,
    readouts:(p,d)=>[['Cycle',d.state,'ok'],['Click vs overlap',`closing overlap ${d.overlapAt.toFixed(2)}; click ${d.clickAt.toFixed(2)}`,d.falseClick?'warn':'ok'],
      ['Detent',d.falseClick?'FALSE CLICK':p.s===0?'CLICK — pin parks at cusp':'click only on park',d.falseClick?'warn':'ok'],
      ['Spring length',d.spring.toFixed(2)+' mm; force unknown',d.spring<=0?'warn':'ok'],['Fit per face',d.c.toFixed(2)+' mm','ok']],
    works: { touch: [['follower pin', 'heart cusp'], ['follower pin', 'card payload']], moves: ['follower pin', 'card payload'], stays: ['stamped shell', 'heart cusp'] },
    parts:[{n:1,name:'Sectioned shell',tok:'--p3'},{n:2,name:'Card / eject carriage',tok:'--p4'},
      {n:3,name:'Track follower',tok:'--p5'},{n:4,name:'Shell cusp keeper',tok:'--p6'},{n:5,name:'Return spring',tok:'--p1'}]
      .map(x=>({...x,qty:1,status:'design',dims:'coupon mm'})),pieces,view:{center:[0,0,5],span:100,theta:-.25,phi:.45},elevation,elevationBox:'0 0 380 280'
  });
})();
