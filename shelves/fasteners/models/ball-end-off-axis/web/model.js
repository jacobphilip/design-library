// F4-05 — Ball-end hex off-axis; Bondhus Balldriver / Wera Hex-Plus Ball 4 mm on an ISO 4762 M5 socket head.
// A lip over the screw blocks the straight run; the ball-end enters the hex socket tilted and still drives it.
// Coupon tension +Z through the head into the well floor; the thread bears in the tapped receiver below.
// Tool: 4 mm ball-end L-key, long arm shown 60 mm (it continues), short arm 22; it comes in along its own
// tilted arm from +X+Z, hovers the ball over the socket, drops it in. Straight run: none — that is the row.
// First: nothing comes off (as F4-01). Nozzle .4; well wall 6.5 mm = 16 walls; lip 4 mm = 10 walls; floor 5.
// Access at defaults (15°, lip to the axis, 30 mm head room): 4.9 mm to the lip on the approach, 3.6 mm at full
// lift — the margin closes as the screw rises under the lip. 0° to ~6° is BLOCKED and the key stops clear.
// 15° is the working angle; 25° is the maker's geometry cap, not a load figure (not measured here).
// Torque and pull-out unknown. Draft Y on the well, undercut N, side action N; the lip stands in for
// whatever overhangs the screw in a real assembly. Ball Ø3.9 sits 0.9 mm under the socket mouth of a 4 A/F hex
// with a corner toward the lean; the Ø3.0 neck clears the mouth at 25°. Threads are smooth envelopes.
// Host and receiver are sectioned at Y=0 and kept on +Y; the key lies in that plane so the cut shows it whole.
// The tapped boss is legitimately solid around its bore; its fill flag is expected (as F4-01's wood).
// Service .3–.62 key comes down its arm, .62–.7 ball drops into the socket, .7–1 screw rises with the key.
// Blocked motion stops before contact; a screw the key cannot follow stops where the key meets the lip.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,floor:5,well_r:7.5,well_h:6,ox:14,W:14,hole_r:2.75,
    shaft_r:2.5,head_r:4.25,head_h:5,hex_af:4,socket_d:3,engage:6,
    lip_reach:0,head_room:30,lip_t:4,off_axis_deg:15,
    recv_r:12,ball_r:1.95,ball_sink:.9,neck_l:5,arm_af:4,arm_l:60,short_l:22,park:30,ex:60};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),R3=Math.sqrt(3),D=Math.PI/180;
  function slab(x0,x1,w,r,h,z){const pts=[[x0,0]];if(r>0)for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    pts.push([x1,0],[x1,w],[x0,w]);return A.extrude(A.poly(pts),h,z);}
  function ring(ro,ri,h,z){const pts=[];for(let i=0;i<=24;i++){const a=i*Math.PI/24;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=24;i>=0;i--){const a=i*Math.PI/24;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(pts),h,z);}
  const hex=af=>A.poly([0,1,2,3,4,5].map(i=>[af/R3*Math.cos(i*60*D),af/R3*Math.sin(i*60*D)]));
  const ballPts=p=>{const pts=[];for(let a=-90;a<=40;a+=10)pts.push([p.ball_r*Math.cos(a*D),p.ball_r*Math.sin(a*D)]);
    pts.push([p.ball_r*Math.cos(40*D),p.neck_l],[0,p.neck_l]);return pts;};
  const NAME={wellL:'well wall',rim:'well rim',wall:'wall',lip:'lip'};
  // Least clearance of the key envelope (arm circumradius, conservative) to the host's section rectangles, ball centre at (cx,cz).
  function keyClear(p,d,cx,cz,only){let m=1e9,who='';const pts=[];
    for(let t=-p.ball_r;t<=p.arm_l;t+=.4)pts.push([cx+t*d.u[0],cz+t*d.u[1]]);
    const E=[cx+p.arm_l*d.u[0],cz+p.arm_l*d.u[1]];for(let t=0;t<=p.short_l;t+=.4)pts.push([E[0]+t*d.v[0],E[1]+t*d.v[1]]);
    for(const [k,r] of Object.entries(d.R)){if(only&&k!==only)continue;for(const q of pts){if(q[1]<d.top)continue;
      const dx=Math.max(r[0]-q[0],0,q[0]-r[1]),dz=Math.max(r[2]-q[1],0,q[1]-r[3]);
      const dist=(dx||dz)?Math.hypot(dx,dz):-Math.min(q[0]-r[0],r[1]-q[0],q[1]-r[2],r[3]-q[1]);
      if(dist<m){m=dist;who=k;}}}
    return {m:m-d.rArm,who};}
  function derive(p){
    const c=Math.max(.05,p.clr),th=p.off_axis_deg*D,u=[Math.sin(th),Math.cos(th)],v=[Math.cos(th),-Math.sin(th)];
    const top=p.floor+p.head_h,zb=top-p.ball_sink,hover=p.ball_r+p.ball_sink+.3,lipZ=top+p.head_room,rArm=p.arm_af/R3,travel=p.engage+2,t=p.floor+p.well_h;
    const R={wellL:[-p.ox,-p.well_r,p.floor,t],rim:[p.well_r,p.ox,p.floor,t],wall:[-p.ox,-p.well_r,t,lipZ+p.lip_t],lip:[-p.well_r,p.lip_reach,lipZ,lipZ+p.lip_t]};
    const d={c,th,u,v,top,zb,hover,lipZ,rArm,travel,R};
    // Approach along the arm's own line through the hover point; the key stops just above its first clash.
    let stop=0,acc={m:1e9,who:''};
    for(let a=0;a<=p.park+30;a+=.25){const k=keyClear(p,d,a*u[0],zb+hover+a*u[1]);if(a<=p.park&&k.m<acc.m)acc=k;if(k.m<c)stop=a+.25;}
    const park=Math.max(p.park,stop+5);
    const seated=keyClear(p,d,0,zb);if(!stop&&seated.m<acc.m)acc=seated;
    let liftMax=0;if(!stop)for(let l=0;l<=travel;l+=.25){if(keyClear(p,d,0,zb+l).m<c)break;liftMax=l;}
    const lifted=keyClear(p,d,0,zb+liftMax);
    const lift=liftMax*win(p.s,.7,1),a=stop+(park-stop)*(1-win(p.s,.3,.62)),plunge=stop?hover:hover*(1-win(p.s,.62,.7));
    const straight=p.lip_reach>-rArm;
    return {...d,stop,acc,liftMax,lifted,lift,a,plunge,straight,
      keyAt:[a*u[0],0,a*u[1]+plunge+lift],wellWalls:(p.ox-p.well_r)/p.nozzle,lipWalls:p.lip_t/p.nozzle,headGap:lift,threadGap:c,
      accText:stop?'BLOCKED by the '+NAME[acc.who]:acc.m.toFixed(2)+' mm to the '+NAME[acc.who]};
  }
  function pieces(p,d){const t=p.floor+p.well_h,headTop=A.disc(p.head_r);headTop.holes.push(hex(p.hex_af));
    const key=[A.lathe(ballPts(p),32),A.extrude(hex(p.arm_af),p.arm_l-p.neck_l,p.neck_l),
      A.extrude(hex(p.arm_af),p.short_l,0).rotateY(Math.PI/2).translate(0,0,p.arm_l-2)].map(g=>g.rotateY(d.th).translate(0,0,d.zb));
    return [
    {part:1,tag:'host / sectioned well, wall and lip',geos:[slab(-p.ox,p.ox,p.W,p.hole_r,p.floor,0),slab(-p.ox,p.ox,p.W,p.well_r,p.well_h,p.floor),
      A.cube(p.ox-p.well_r,p.W,d.lipZ+p.lip_t-t,-p.ox,0,t),A.cube(p.lip_reach+p.well_r,p.W,p.lip_t,-p.well_r,0,d.lipZ)],at:[0,0,0],explode:[0,0,0]},
    {part:2,tag:'screw / M5 socket head cap, hex socket',geos:[A.cyl(p.shaft_r,p.shaft_r,p.floor+p.engage,0,0,-p.engage),
      A.cyl(p.head_r,p.head_r,p.head_h-p.socket_d,0,0,p.floor),A.extrude(headTop,p.socket_d,p.floor+p.head_h-p.socket_d)],
      at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,p.well_h+p.engage+2],[p.ex,0,0]]},
    {part:3,tag:'key / 4 mm ball-end hex L',geos:key,at:d.keyAt,stage:0,explode:[[0,0,p.ex/2],[0,-p.ex,0]]},
    {part:4,tag:'receiver / sectioned tapped boss',geos:[ring(p.recv_r,p.shaft_r+d.c,p.engage,-p.engage)],at:[0,0,0],stage:2,explode:[0,0,-p.ex]}];}
  function elevation(svg,p,d){const S=3,X=110,Z=330,rc=(x,z,w,h,t)=>`<rect x="${X+x*S}" y="${Z-(z+h)*S}" width="${w*S}" height="${h*S}" fill="var(${t})"/>`;
    const rr=(r,t)=>rc(r[0],r[2],r[1]-r[0],r[3]-r[2],t),kx=X+d.keyAt[0]*S,kz=Z-(d.zb+d.keyAt[2])*S,ra=d.rArm*S;
    svg.innerHTML=rc(-p.ox,0,p.ox-p.hole_r,p.floor,'--p3')+rc(p.hole_r,0,p.ox-p.hole_r,p.floor,'--p3')+Object.values(d.R).map(r=>rr(r,'--p3')).join('')+
      rc(-p.recv_r,-p.engage,p.recv_r-p.shaft_r-d.c,p.engage,'--p6')+rc(p.shaft_r+d.c,-p.engage,p.recv_r-p.shaft_r-d.c,p.engage,'--p6')+
      rc(-p.shaft_r,-p.engage+d.lift,2*p.shaft_r,p.engage+p.floor,'--p4')+rc(-p.head_r,p.floor+d.lift,2*p.head_r,p.head_h,'--p4')+
      `<g transform="rotate(${p.off_axis_deg} ${kx} ${kz})" fill="var(--p5)"><circle cx="${kx}" cy="${kz}" r="${p.ball_r*S}"/><rect x="${kx-ra}" y="${kz-p.arm_l*S}" width="${2*ra}" height="${(p.arm_l-1)*S}"/><rect x="${kx}" y="${kz-(p.arm_l+.3)*S}" width="${p.short_l*S}" height="${2*ra}"/></g>`+
      `<text x="8" y="18">+Z ↑ head → well floor · Service ${p.s.toFixed(2)} · ${p.off_axis_deg}° off-axis</text><text x="8" y="348">Driver access ${d.accText}</text>`;}
  Atlas.run({title:'Ball-end hex off-axis',eyebrow:'design-library / fasteners / ball-end-off-axis',
    blurb:'A lip stands over an M5 socket head. No straight key reaches it; a ball-end hex comes in tilted, drops its ball into the socket and drives — until the rising screw closes the gap to the lip.',
    meta:[['Row','F4-05'],['Tool','4 mm ball-end hex L-key (Bondhus / Wera)'],['Screw','ISO 4762 M5 socket head cap'],['Torque / pull-out','unknown']],
    how:['Service starts loaded with the key parked out along its own tilted arm. Stage 1 brings it down that line, hovers the ball over the socket and drops it in; stage 2 backs the screw out with the key still in it. Explode is separate.',
      'The near half of the well, wall, lip and tapped block is cut away on Y=0 so the seat, the through hole, the socket and the engaged shank are all visible; the key lies in that plane.',
      'Off-axis is the key angle. Driver access is the least clearance of the whole key envelope to the lip, the well rim or the wall along the seated approach; under 3 mm warns, and a blocked key stops short. Extraction reports how far the screw can rise before the key meets the lip.',
      'Slide the lip past the axis or lower it: a lip that ends more than an arm radius short of the axis lets a straight key in and the row stops mattering. Past 15° the ball still fits but its drive is a maybe; 25° is the maker\'s figure and was not measured here.',
      'Host --p3, screw --p4, key --p5, receiver --p6. Print the host well-up; the lip is a mating part in a real assembly and is drawn on the host here only to block the straight run. Threads are smooth envelopes.'],
    public:{title:'Ball-end hex off-axis',eyebrow:'Moraine Works / fasteners / ball-end hex',blurb:'When nothing straight can reach a socket head, a ball-end key comes in at an angle. The page shows how much angle, and how little room is left once the screw starts to rise.',
      meta:[['Standard','ISO 4762 M5 · 4 mm A/F ball-end'],['Strength','unmeasured']],how:['A sectioned well shows the seated screw and the tapped block under it, with a lip overhanging the axis.',
        'Service brings the key down its tilted arm, drops the ball into the socket, then lifts the screw out with it. Explode separates the parts.',
        'Set the key angle and the lip reach. Access is the least clearance of the key to the lip or the well rim; a blocked key stops short of contact. Above 15° the ball fits but drives poorly; 25° is the maker\'s limit.',
        'Distinct colours mark host, screw, key and receiver. Threads are simplified.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 loaded; .3–.7 key seats; .7–1 screw rises with the key.'},
      {key:'off_axis_deg',label:'Key angle off the axis',min:0,max:25,step:1,unit:'°',affects:'all',note:'0 is a straight key and is blocked by the lip; 15 working; 25 the maker\'s cap.'},
      {key:'lip_reach',label:'Lip reach past the axis',min:-4,max:4,step:.25,unit:' mm',affects:'all',note:'Negative ends short of the axis; below −2.3 a straight key fits.'},
      {key:'head_room',label:'Head room under the lip',min:16,max:40,step:.5,unit:' mm',affects:'all',note:'Lip underside above the head top. Lower it and the key runs out of angle.'}],derive,
    readouts:(p,d)=>[['Driver access',d.accText,d.stop||d.acc.m<3?'warn':'ok'],
      ['Off-axis',p.off_axis_deg+'° — '+(p.off_axis_deg>15?'ball fits; drive is a maybe past 15°':'within the 15° working angle'),p.off_axis_deg>15?'warn':'ok'],
      ['On-axis key',d.straight?'blocked — lip ends '+p.lip_reach.toFixed(1)+' mm past the axis, arm needs '+d.rArm.toFixed(2):'fits — lip ends '+(-p.lip_reach).toFixed(1)+' mm short of the axis','ok'],
      ['Extraction',d.stop?'none — key never seats':d.liftMax<d.travel?d.liftMax.toFixed(2)+' of '+d.travel+' mm before the key meets the '+NAME[d.lifted.who]:d.travel+' mm; key '+d.lifted.m.toFixed(2)+' mm from the '+NAME[d.lifted.who]+' at full lift',d.stop||d.liftMax<d.travel||d.lifted.m<3?'warn':'ok'],
      ['Well wall / lip',d.wellWalls.toFixed(1)+' / '+d.lipWalls.toFixed(1)+' walls on 0.4',d.lipWalls<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['key','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Sectioned host: well, wall and lip',tok:'--p3'},{n:2,name:'M5 socket head cap screw',tok:'--p4'},
      {n:3,name:'4 mm ball-end hex key',tok:'--p5'},{n:4,name:'Tapped receiver boss',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[6,0,30],span:104,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 360 360'});
})();
