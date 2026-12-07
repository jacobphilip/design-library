// C1-02 — Hammond 1554 reference; dry tongue/groove, display coupon, not its dimensions.
// WET outside → down groove → under tongue → climb inner flank → DRY cavity.
// No elastomer/contact seal: the ⚠3-turn labyrinth impedes splash; pressure bypasses.
// Pressure can lift the lid (+Z); rear stops carry the closing load (-Z).
// W04: .4 nozzle, ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins; untested.
// D: drafted axial draw, no undercut, side action N; toolmaker defines draft.
// ⚠ Choices: 32 × 24 cavity, 12 height, 2 tongue, 4 groove depth, 2 lid, 14 lift.
// Default per-face gap .20; groove = tongue + 2 clr; bottom and top passages .20.
// ⚠Path starts 3 mm forward of the section for a visible depth turn. Squeeze/fill not applicable. Splash only, untested; no claim of a watertight closure.
// Close is staged translation; depth/tongue/clearance controls rebuild dimensions.
// All pieces are closed +Y sections; rear stand-offs preserve the open bypass route.
// Pattern: countersink-seat; containment's open leak route overrides the generic cut rule.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    ix:16,iy:12,height:12,tongue:2,depth:4,lid:2,lift:14,stop:2,lead:3,path:.8,ex:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function rim(x,y,t,h,z){return [A.cube(2*(x+t),t,h,-x-t,y,z),
    A.cube(t,y,h,-x-t,0,z),A.cube(t,y,h,x,0,z)];}
  function derive(p){const width=p.tongue+2*p.clr,gx=p.ix+p.wall,gy=p.iy+p.wall;
    const ox=gx+width+p.wall,oy=gy+width+p.wall;
    const lift=p.lift*(1-win(p.s,0,.6))+p.depth*(1-win(p.s,.6,1));
    const top=p.height+p.clr+lift,bottom=top-p.depth;
    const path=[[ox+3,p.height+3],[gx+width-p.clr/2,p.height+p.clr/2],
      [gx+width-p.clr/2,p.height-p.depth+p.clr/2],[gx+p.clr/2,p.height-p.depth+p.clr/2],
      [gx+p.clr/2,p.height+p.clr/2],[p.ix-3,p.height+p.clr/2],[p.ix-3,p.height-4]];
    return {width,gx,gy,ox,oy,lift,top,bottom,path,wall:p.wall,roads:p.wall/p.line,
      overlap:Math.max(0,p.height-bottom),leak:p.s===1?'open · ⚠3 turns, no contact seal':'open · tongue raised'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],dy=i===0?p.lead:0,L=Math.hypot(dx,dy,dz);
    return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.path-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / cavity and groove floor',at:[0,0,0],explode:[0,0,0],geos:[
      A.cube(2*d.ox,d.oy,p.skin,-d.ox,0,0),...rim(p.ix,p.iy,d.ox-p.ix,p.height-p.depth-p.skin,p.skin),
      ...rim(p.ix,p.iy,p.wall,p.depth,p.height-p.depth),
      ...rim(d.gx+d.width,d.gy+d.width,p.wall,p.depth,p.height-p.depth),
      A.cube(p.stop,p.wall,p.clr,-p.stop/2,d.oy-p.wall,p.height)]},
    {part:2,tag:'lid / tongue and cover',at:[0,0,d.lift],stage:0,explode:[0,0,p.ex],geos:[
      A.cube(2*d.ox,d.oy,p.lid,-d.ox,0,p.height+p.clr),
      ...rim(d.gx+p.clr,d.gy+p.clr,p.tongue,p.depth,p.height+p.clr-p.depth)]},
    {part:3,tag:'leak path / WET to DRY bypass',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${170+6*x}" y="${220-6*(z+h)}" width="${6*w}" height="${6*h}" fill="var(${t})"/>`;
    let out=rect(-d.ox,0,2*d.ox,p.skin,'--p3');
    for(const k of [-1,1]){const x=k<0?-d.ox:p.ix;
      out+=rect(x,p.skin,d.ox-p.ix,p.height-p.depth-p.skin,'--p3');
      out+=rect(k<0?-d.ox:d.gx+d.width,p.height-p.depth,p.wall,p.depth,'--p3');
      out+=rect(k<0?-p.ix-p.wall:p.ix,p.height-p.depth,p.wall,p.depth,'--p3');
      out+=rect(k<0?-d.gx-p.clr-p.tongue:d.gx+p.clr,d.bottom,p.tongue,p.depth,'--p4');}
    out+=rect(-d.ox,d.top,2*d.ox,p.lid,'--p4');
    out+=`<polyline points="${d.path.map(([x,z])=>`${170+6*x},${220-6*z}`).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="12" y="18">WET → labyrinth → DRY · pressure ↑ lid</text><text x="12" y="255">No contact seal · splash bypass remains OPEN</text>';}
  Atlas.run({title:'Dry tongue-and-groove lid',eyebrow:'design-library / containment / tongue-groove-lid',
    blurb:'A sectioned dry labyrinth makes splash climb the tongue and turn back toward the cavity.',
    meta:[['Row','C1-02'],['Reference','Hammond 1554 class'],['Duty','Splash, untested']],
    how:['Use this dry rim to compare a tortuous dust/splash route; it contains no elastomer and cannot resist a sustained pressure difference.',
      'Close lowers the lid to the groove, then inserts the tongue. Rear stops seat the cover while the section exposes the bypass clearance.',
      'The path remains continuous at Close 1 because the INDEX explicitly says no contact seal. Water descends, turns under the tongue and climbs again.',
      'Print the body floor down and the lid top down. Inspect groove corners and continuous W04 roads; strings across the groove change the fit.',
      'Body --p3 Overture red PETG; lid --p4 Overture white PETG. Path --p6 Anycubic clear PETG is a diagram annotation, not a printed seal.'],
    public:{title:'A dry labyrinth lid',eyebrow:'Moraine Works / containment / tongue-and-groove lid',
      blurb:'Follow the open splash route around a tongue seated in a groove.',meta:[['Reference','Hammond 1554 class'],['Performance','Untested']],
      how:['A dry labyrinth lengthens the route into an enclosure. It has no contact seal.',
        'Close inserts the tongue; the section exposes both flank clearances and the passage underneath.',
        'The path remains open when seated. A pressure difference can drive water through it.',
        'Print the body on its floor and the lid on its top. Colours distinguish body, closer and the drawn water route. Inspect groove strings and wall continuity.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Approach to .6; insert tongue to 1.'},
      {key:'depth',label:'Groove depth',min:3,max:6,step:.5,affects:'all',note:'Sets tongue engagement and the climb in the bypass.'},
      {key:'tongue',label:'Tongue width',min:2,max:3,step:.2,affects:'all',note:'Groove follows this width plus two clearances.'},
      {key:'clr',label:'Fit per face',min:.1,max:.4,step:.05,affects:'all',note:'Opens both flank and end passages.'}],derive,
    readouts:(p,d)=>[['Squeeze','N/A · dry labyrinth','ok'],['Gland fill','N/A · no elastomer','ok'],
      ['Leak path',d.leak,'ok'],['Engagement',d.overlap.toFixed(2)+' mm','ok'],
      ['Groove',d.width.toFixed(2)+' wide × '+p.depth.toFixed(2)+' deep, mm','ok'],
      ['Fit per face',p.clr.toFixed(2)+' mm','ok'],['Wall',d.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','Splash · no sustained differential, untested','warn']],
    works:{touch:[{a:'lid',b:'body',s:1}],moves:['lid'],stays:['body']},
    parts:[{n:1,name:'Body with cavity and groove',tok:'--p3'},{n:2,name:'Lid and tongue',tok:'--p4'},
      {n:3,name:'Leak path annotation',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,5,12],span:54,theta:-Math.PI/2,phi:1.22},elevation,elevationBox:'0 0 360 270'});
})();
