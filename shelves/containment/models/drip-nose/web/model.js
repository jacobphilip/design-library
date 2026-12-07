// C3-01 — detachable drip nose, Rittal rain-canopy reference; sectioned splash coupon.
// WET film down hood face → sharp drip edge → detached drop; DRY door seam behind.
// Close breaks the RETURN film underneath; it is a gravity break, not a contact seal.
// Gravity -Z detaches at the lip. Wind toward +X can bridge it; no pressure resistance.
// INDEX ⚠3 mm projection; no elastomer, squeeze/fill N/A. Splash only, untested.
// W06 .6 nozzle, ⚠4 × .65 roads = 2.6 wall, .20 layers, 1.2 skins; trial recipe.
// D: drafted axial draw, side action N; underside relief is open to the Y draw direction.
// ⚠Choices: 20 wall height, 10 seam height, 16 depth, 24 width, 2 lip, 2 roof rise.
// ⚠2 mm edge drop, 12 approach and 2 seating travel; sharp polygon edge (radius 0).
// Close is staged translation; projection/edge-drop controls rebuild dimensions.
// +Y section shows real cavity, door seam and underside air break at Close 1.
// ⚠3 mm film approach across section depth. Pattern countersink-seat; roof overhang is open relief, not an enclosed mould undercut.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.6,line:.65,wall:2.6,skin:1.2,layer:.2,
    height:20,seam:10,depth:16,width:24,projection:3,lip:2,drop:2,rise:2,lift:12,seat:2,lead:3,path:.8,ex:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function derive(p){const lift=p.lift*(1-win(p.s,0,.6))+p.seat*(1-win(p.s,.6,1));
    const edge=p.height-p.drop,profile=[[-p.projection,edge],[-p.projection,p.height+p.rise],
      [p.wall,p.height+p.wall],[p.wall,p.height],[-p.projection+p.lip,p.height],[-p.projection+p.lip,edge]];
    const film=[[p.wall,p.height+p.wall],[-p.projection,p.height+p.rise],[-p.projection,edge]];
    const returnPath=[[-p.projection,edge],[-p.projection+p.lip,edge],[-p.projection+p.lip,p.height],
      [0,p.height],[0,p.seam-p.clr/2],[p.wall+p.seat,p.seam-p.clr/2]];
    const open=[[0,p.height+p.rise+p.seat],[0,p.seam-p.clr/2],[p.wall+p.seat,p.seam-p.clr/2]];
    const drop=[[-p.projection,edge-p.seat],[-p.projection,p.seam+p.seat]];
    return {lift,edge,profile,film,returnPath,open,drop,roads:p.wall/p.line,
      leak:p.s===1?'film BREAK at drip edge · no contact seal':'open · wall film reaches seam'};}
  function section(points,depth){return A.extrude(A.poly(points),depth,0).rotateX(Math.PI/2).translate(0,depth,0);}
  function route(points,p){return points.slice(1).map((b,i)=>{const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?p.lead:0,L=Math.hypot(dx,dy,dz);
    return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.path-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / enclosure wall and wet cavity',at:[0,0,0],explode:[0,0,0],geos:[
      A.cube(p.depth,p.width,p.wall,0,0,0),A.cube(p.wall,p.width,p.height-p.seam,0,0,p.seam),
      A.cube(p.depth-p.wall,p.wall,p.height-p.wall,p.wall,p.width-p.wall,p.wall)]},
    {part:2,tag:'hood / detachable drip nose',at:[0,0,d.lift],stage:0,explode:[0,0,p.ex],geos:[section(d.profile,p.width)]},
    {part:3,tag:'leak path / film and detached drop',annot:true,at:[0,0,0],explode:[0,0,0],geos:
      p.s===1?[...route(d.film,p),...route(d.drop,p)]:route(d.open,p)},
    {part:4,tag:'door panel / seam below the nose',at:[0,0,0],stage:1,explode:[-p.ex,0,0],geos:[
      A.cube(p.wall,p.width-p.wall,p.seam-p.clr-p.wall,0,0,p.wall)]}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${70+8*x},${240-8*z}`;
    const rect=(x,z,w,h,t)=>`<rect x="${70+8*x}" y="${240-8*(z+h)}" width="${8*w}" height="${8*h}" fill="var(${t})"/>`;
    const line=q=>`<polyline points="${q.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    let out=rect(0,0,p.depth,p.wall,'--p3')+rect(0,p.seam,p.wall,p.height-p.seam,'--p3')+
      rect(0,p.wall,p.wall,p.seam-p.clr-p.wall,'--p7');
    out+=`<polygon points="${d.profile.map(([x,z])=>pt([x,z+d.lift])).join(' ')}" fill="var(--p4)"/>`;
    out+=p.s===1?line(d.film)+line(d.drop):line(d.open);
    svg.innerHTML=out+'<text x="8" y="18">WET film ↓ · gravity ↓ · wind → adverse</text><text x="105" y="170">DRY seam</text><text x="8" y="275">Film detaches; air gap blocks return underneath</text>';}
  Atlas.run({title:'Drip nose and film break',eyebrow:'design-library / containment / drip-nose',
    blurb:'A small overhang makes the water film leave the edge before it can track back to the seam.',
    meta:[['Row','C3-01'],['Reference','Rittal rain canopy'],['Projection','⚠3 mm trial']],
    how:['This nose sheds gravity-driven splash above a door seam. It is not a gasket or pressure seal.',
      'Close lowers the detachable hood, then seats it on the wall. At 1 the drawn film stops at the edge and a separate drop falls away from the seam.',
      'The open underside relief interrupts tracking back to the wall. Wind toward the wall can defeat it; the chosen projection is a trial.',
      'Print the constant section on its end so the underside relief stays open. Inspect edge rounding and strings that could bridge the break. Use W06 roads for the coupon.',
      'Body --p3 Overture red PETG; hood --p4 Overture white PETG; film --p6 Anycubic clear PETG annotation; door --p7 Anycubic grey PETG.'],
    public:{title:'Make the film leave the edge',eyebrow:'Moraine Works / containment / drip nose',
      blurb:'The section reveals the underside break above the door seam.',meta:[['Reference','Rittal rain canopy'],['Duty','Splash, untested']],
      how:['A drip nose sheds a water film under gravity. It does not form a contact seal.',
        'Close seats the hood. The film terminates at the edge, followed by a detached drop; the return route to the seam is interrupted.',
        'Adverse wind and a rounded or bridged edge can defeat the break. Projection is a trial choice.',
        'Print on the constant-section end and inspect the underside relief. Colours identify enclosure, hood, film and door.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Lower the hood, seat it, and show the film breaking at its edge.'},
      {key:'projection',label:'Nose projection',min:3,max:6,step:.5,affects:'all',note:'Moves the drip edge away from the wall and seam.'},
      {key:'drop',label:'Underside edge drop',min:2,max:4,step:.5,affects:'all',note:'Deepens the open return-path relief.'}],derive,
    readouts:(p,d)=>[['Squeeze','N/A · gravity break','ok'],['Gland fill','N/A · no elastomer','ok'],['Leak path',d.leak,'ok'],
      ['Projection','⚠'+p.projection.toFixed(1)+' mm trial','ok'],['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.6',d.roads<3?'warn':'ok'],
      ['Pressure','Splash · wind adverse, untested','warn']],
    works:{touch:[{a:'hood',b:'body',s:1},{a:'door panel',b:'body',s:1}],moves:['hood'],stays:['body','door panel']},
    parts:[{n:1,name:'Sectioned enclosure',tok:'--p3'},{n:2,name:'Detachable nose',tok:'--p4'},
      {n:3,name:'Film annotation',tok:'--p6'},{n:4,name:'Door below seam',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[4,7,15],span:42,theta:-2.25,phi:1.3},elevation,elevationBox:'0 0 330 290'});
})();
