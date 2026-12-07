// C6-04 — ball check seat and cage; Parker check-valve reference, not a product drawing.
// WET reverse outlet → around ball → cone → DRY inlet; seated ball cuts one annular path.
// Reverse pressure -Z seats ball; forward flow +Z lifts it into cage; no spring.
// INDEX ball/cone/contact width unknown; ⚠12 ball, 45° cone, ideal tangent contact chosen.
// Bought soft cone shown unloaded: no invented squeeze, stretch or gland-fill value.
// W04 .4 nozzle, ⚠4 × .45 roads = 1.8 wall; .20 layers, 1.2 skins; wet coupon only.
// Drafted axial cage; T threaded housing would need unscrewing core, side action N.
// ⚠Chosen 6 inlet ID, 22 cage OD, 24 cage top, 6 lift, 1.8 seat backing, 2 ribs/cap.
// Close translates ball down through its true lift; dimensions rebuild; all sections +Y.
// ⚠Route .8 diameter / 3 lead, 28 explode; cone carries ball → seat → body.
// Pressure unspecified; U6 reverse H+ 1 m proposed trial, untested. Bought service fittings.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    ball:12,bore:3,seatR:7,seatZ:4,angle:45,lift:6,cageR:9,cageTop:24,rib:2,
    path:.8,lead:3,ex:28,segments:32,profile:32};
  function rev(q,p){const cap=A.extrude(A.poly(q),0,0).rotateX(Math.PI/2);
    return [A.lathe([...q,q[0]],p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function derive(p){const m=Math.tan(p.angle*Math.PI/180),r=p.ball/2,top=p.seatZ+(p.seatR-p.bore)*m,
    z=p.seatZ-p.bore*m+r*Math.sqrt(1+m*m),lift=p.lift*(1-p.s),contact=r*m/Math.sqrt(1+m*m),cz=z-r/Math.sqrt(1+m*m);
    const seat=[[p.bore,p.seatZ-p.wall],[p.seatR,top-p.wall],[p.seatR,top],[p.bore,p.seatZ]],
      body=[[p.bore,0],[p.cageR+p.rib,0],[p.cageR+p.rib,top-p.wall],[p.seatR,top-p.wall],[p.bore,p.seatZ-p.wall]],
      ball=Array.from({length:p.profile+1},(_,i)=>{const a=-Math.PI/2+Math.PI*i/p.profile;return [r*Math.cos(a),z+lift+r*Math.sin(a)];});
    const path=[[p.cageR-p.lead,p.cageTop-p.lead],[p.seatR,top+p.lead],[contact,cz],
      [p.bore-p.path,p.seatZ-p.lead],[p.bore-p.path,0]];
    return {m,r,top,z,lift,contact,cz,seat,body,ball,path:p.s===1?path.slice(0,3):path,
      roads:p.wall/p.line,leak:p.s===1?'cut at ball / cone · 1 barrier':'open · forward flow lifts ball',
      margin:p.cageTop-(z+p.lift+r),wall:p.wall};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?2*p.path:0,L=Math.hypot(dx,dy,dz);
    return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.lead-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / open cage and inlet bore',at:[0,0,0],explode:[0,0,0],geos:[...rev(d.body,p),
      ...[-1,1].map(k=>A.cube(p.rib,p.rib,p.cageTop-(d.top-p.wall),k<0?-p.cageR-p.rib:p.cageR,0,d.top-p.wall)),
      ...rev([[p.cageR,p.cageTop],[p.cageR+p.rib,p.cageTop],[p.cageR+p.rib,p.cageTop+p.rib],[p.cageR,p.cageTop+p.rib]],p)]},
    {part:2,tag:'ball / reverse closer',at:[0,0,0],explode:[0,0,p.ex],geos:rev(d.ball,p)},
    {part:3,tag:'seal / bought conical seat',at:[0,0,0],explode:[0,0,p.ex/2],geos:rev(d.seat,p)},
    {part:4,tag:'leak path / reverse flow',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${160+8*x},${255-8*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const side=q=>q.map(([r,z])=>[k*r,z]);out+=poly(side(d.body),'--p3')+poly(side(d.seat),'--p5')+poly(side(d.ball),'--p4');
      out+=poly(side([[p.cageR,d.top-p.wall],[p.cageR+p.rib,d.top-p.wall],[p.cageR+p.rib,p.cageTop+p.rib],[p.cageR,p.cageTop+p.rib]]),'--p3');}
    svg.innerHTML=out+`<polyline points="${d.path.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/><text x="8" y="16">Reverse ↓ seats ball · forward ↑ lifts into cage</text><text x="8" y="282">WET outlet → cone → DRY inlet</text>`;}
  Atlas.run({title:'Ball check: seat and cage',eyebrow:'design-library / containment / ball-check',
    blurb:'Reverse flow returns a bought ball to its cone; forward flow visibly opens the annular seat.',
    meta:[['Row','C6-04'],['Reference','Parker check valve'],['Duty','Unknown']],
    how:['Reverse water approaches from above. Close lowers the ball onto the cone; opening lifts it into the cage so water can pass around it.',
      'The cage ribs and open inlet are real voids. A section exposes the ball and its annular contact with a bought soft seat.',
      'Ball diameter, cone angle and lift are coupon choices. Contact width and cracking head are unknown; no elastic squeeze is imposed on this unloaded cone.',
      'Print the cage base down; inspect rib layer bonds and seat finish. Use bought ball, seat and pressure-containing fittings for service.',
      'Body --p3 Overture red PETG; ball --p4 Overture white PETG proxy; seat --p5 Overture green PETG proxy; route --p6 Anycubic clear PETG annotation.'],
    public:{title:'A ball that stops reverse flow',eyebrow:'Moraine Works / containment / ball check',
      blurb:'A visible ball, conical seat and retaining cage explain directional flow.',meta:[['Reference','Parker check valve'],['Test','Untested coupon']],
      how:['Reverse pressure moves the ball down onto the cone. Forward flow lifts it and opens an annular passage.',
        'Close follows that return motion; the water route stops at the ball contact.',
        'Dimensions are trial choices; contact width and service pressure remain unknown.',
        'Print the cage base down and inspect ribs and seat finish. Colours distinguish cage, ball, bought seat and water route.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Reverse flow returns the ball to its seat.'},
      {key:'ball',label:'Ball diameter',min:11,max:13,step:.5,affects:'all',note:'Recomputes tangent seating height.'},
      {key:'angle',label:'Cone angle to radial plane',min:40,max:50,step:1,affects:'all',note:'Changes cone and ball contact radius together.'},
      {key:'lift',label:'Forward lift',min:4,max:6,step:.5,affects:'all',note:'Opens the passage within the cage.'}],derive,
    readouts:(p,d)=>[['Squeeze','Not specified · ball on unloaded soft cone','ok'],['Gland fill','N/A · cone seat','ok'],
      ['Leak path',d.leak,'ok'],['Seat contact','⚠ideal tangent; actual width TBD','ok'],
      ['Cage travel margin',d.margin.toFixed(2)+' mm',d.margin<0?'warn':'ok'],
      ['Wall',d.wall+' mm = '+d.roads+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','Duty unknown; 1 m reverse column proposed, untested','warn']],
    works:{touch:[{a:'ball /',b:'seal /',s:1},{a:'seal /',b:'body /',s:1}],moves:['ball /'],stays:['body /','seal /']},
    parts:[{n:1,name:'Body and retaining cage',tok:'--p3'},{n:2,name:'Bought ball closer',tok:'--p4'},
      {n:3,name:'Bought conical seat',tok:'--p5'},{n:4,name:'Leak path',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,2,13],span:36,theta:-Math.PI/2,phi:1.05},elevation,elevationBox:'0 0 325 300'});
})();
