// C5-03 — single-shank barb; Banjo HB-style polypropylene reference, not its drawing.
// WET hose lumen → around barb tip → between hose/barb → DRY root; ridges/clamp cut it.
// Pressure expands hose and pushes it OFF toward +Z; steep rootward ridge faces resist.
// INDEX ⚠¾ inch chosen = 19.05 hose ID; ⚠0.3 diametral interference is coupon-only.
// ⚠Stretch 1.57% at ridge crests; no gland fill. Hose section area conserved as it stretches.
// W06 .6 nozzle, ⚠4 × .65 roads = 2.6 wall, .20 layers, 1.2 skins; unproved wall integrity.
// Drafted body, barb undercut: axial stripping proposed; U split/collapsible/side action unresolved.
// Conditional ~40–60 PSI if section hose, NOT coupon rating; H+ 1 m trial also untested.
// ⚠Choices: 3 ridges at 6 pitch, 1 shoulder rise, 30 shank length, 3 root, 2.6 hose wall.
// ⚠Clamp width4/thickness2, land z4–8; free shank gap .20 radial, root OD24.6, 34 hose length.
// Close inserts hose 0–.6, then closes clamp .6–1; dimensions rebuild hose/ridge sections.
// +Y closed sections reveal real bore, stretched hose and contact; hose itself is the seal.
// ⚠Tip relief .5 leaves 2.1 minimum wall; 32 insertion travel, 3 diagram approach, 4 clamp housing; clamp screw is an envelope.
// Pattern countersink-seat; exploded hose jumps because stripping past barbs requires flex.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.6,line:.65,wall:2.6,skin:1.2,layer:.2,hoseID:19.05,
    interference:.3,hoseWall:2.6,length:30,rootR:12.3,rootH:3,ridges:3,pitch:6,ridgeStart:10,
    rise:1,tipRelief:.5,clampZ:4,clampW:4,band:2,grip:4,hoseL:34,lift:32,lead:3,path:.8,ex:42,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function revolve(profile,p){const q=[...profile,profile[0]],cap=A.extrude(A.poly(profile),0,0).rotateX(Math.PI/2);
    return [A.lathe(q,p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function atZ(q,z){for(let i=1;i<q.length;i++)if(z<=q[i][1]){const [a,za]=q[i-1],[b,zb]=q[i];return za===zb?b:a+(b-a)*(z-za)/(zb-za);}return q[q.length-1][0];}
  function derive(p){const c=Math.max(.05,p.clr),t=win(p.s,.6,1),free=p.hoseID/2,shank=free-c,bore=shank-p.wall,peak=free+p.interference/2;
    const outer=[[shank,p.rootH],[shank,p.ridgeStart]];
    for(let i=0;i<p.ridges;i++){const z=p.ridgeStart+i*p.pitch;outer.push([peak,z+p.rise],[shank,z+p.pitch]);}
    outer.push([shank-p.tipRelief,p.length]);
    const bottom=p.rootH+p.lift*(1-win(p.s,0,.6)),end=bottom+p.hoseL,area=(free+p.hoseWall)**2-free*free;
    const zs=[bottom,end,p.rootH,p.clampZ,p.clampZ+p.clampW,p.ridgeStart,p.length,...outer.map(q=>q[1])];
    for(let i=1;i<outer.length;i++){const [a,za]=outer[i-1],[b,zb]=outer[i];if((a-free)*(b-free)<0)zs.push(za+(free-a)*(zb-za)/(b-a));}
    const weight=z=>z<p.rootH||z>p.ridgeStart?0:z<p.clampZ?(z-p.rootH)/(p.clampZ-p.rootH):
      z<=p.clampZ+p.clampW?1:(p.ridgeStart-z)/(p.ridgeStart-p.clampZ-p.clampW);
    const innerAt=z=>Math.max(free-c*t*weight(z),z>=p.rootH&&z<=p.length?atZ(outer,z):free);
    const levels=[...new Set(zs.filter(z=>z>=bottom&&z<=end))].sort((a,b)=>a-b);
    const inside=levels.map(z=>[innerAt(z),z]),outside=inside.map(([r,z])=>[Math.sqrt(r*r+area),z]);
    const clampInner=Math.sqrt((free-c*t)**2+area)+c*(1-t),clampZ=bottom+p.clampZ-p.rootH;
    const last=p.ridgeStart+(p.ridges-1)*p.pitch,cutZ=last+p.rise+(peak-free)*(p.pitch-p.rise)/(peak-shank);
    const path=[[bore-p.lead,p.length+p.lead],[free,p.length+p.lead],[free,p.length],
      [free,p.s===1?cutZ:p.rootH],[p.s===1?free:p.rootR+p.lead,p.s===1?cutZ:p.rootH]];
    if(p.s===1)path.pop();
    return {c,t,free,shank,bore,peak,outer,bottom,end,area,inside,outside,clampInner,clampZ,cutZ,path,
      stretch:100*(peak/free-1),takeup:100*c*t/free,minWall:p.wall-p.tipRelief,roads:(p.wall-p.tipRelief)/p.line,
      leak:p.s===1?'cut at ridges + clamp land · '+(p.ridges+1)+' contact bands':'open · hose approaching / clamp loose'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dy=i===0?p.lead:0,dz=b[1]-a[1],L=Math.hypot(dx,dy,dz);
    return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],-p.path-dy,a[1]);});}
  function pieces(p,d){return [
    {part:1,tag:'body / barb ridges with continuous through bore',at:[0,0,0],explode:[0,0,0],geos:revolve([
      [d.bore,0],[p.rootR,0],[p.rootR,p.rootH],...d.outer,[d.bore,p.length]],p)},
    {part:2,tag:'hose / stretched sealing wall',at:[0,0,0],stage:1,jump:true,explode:[0,0,p.ex*2],geos:revolve([...d.outside,...d.inside.slice().reverse()],p)},
    {part:3,tag:'leak path / tip-to-root route',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
    {part:4,tag:'clamp band / radial closure and screw housing',at:[0,0,d.clampZ],stage:0,jump:true,explode:[p.ex,0,0],geos:[
      ...revolve([[d.clampInner,0],[d.clampInner+p.band,0],[d.clampInner+p.band,p.clampW],[d.clampInner,p.clampW]],p),
      A.cube(p.grip,p.grip,p.clampW,d.clampInner+p.band/2,0,0)]}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${165+7*x},${290-7*z}`;
    const poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const side=q=>q.map(([r,z])=>[k*r,z]);
      out+=poly(side([[d.bore,0],[p.rootR,0],[p.rootR,p.rootH],...d.outer,[d.bore,p.length]]),'--p3');
      out+=poly(side([...d.outside,...d.inside.slice().reverse()]),'--p4');
      out+=poly(side([[d.clampInner,d.clampZ],[d.clampInner+p.band,d.clampZ],[d.clampInner+p.band,d.clampZ+p.clampW],[d.clampInner,d.clampZ+p.clampW]]),'--p1');}
    out+=`<polyline points="${d.path.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="8" y="18">WET lumen → tip → DRY root · pressure ejects ↑</text><text x="8" y="325">Hose expands around ridges; clamp closes on rear land</text>';}
  Atlas.run({title:'Hose barb, stretched wall and clamp',eyebrow:'design-library / containment / hose-barb',
    blurb:'The hose changes section around each ridge; a closing clamp adds a contact band on the shank.',
    meta:[['Row','C5-03'],['Reference','Banjo HB class'],['Hose ID','⚠¾ inch choice']],
    how:['The hose wall is the seal. Water trying to escape around the tip meets stretched contact at the ridges and the clamped rear land.',
      'Close slides the hose over the barbs to .6, then reduces the band diameter. The hose section follows the ridge surfaces and conserves annular area; it never overlaps the barb.',
      'The 0.3 mm diametral interference is a coupon trial. Pressure pushes the hose toward the tip; the steep rootward faces and clamp resist withdrawal. Retention force is unknown.',
      'Print the barb root down with a continuous bore. Inspect the ridge shoulders and layer seams; use bought hose and clamp. This W06 geometry coupon is not a spray-service fitting.',
      'Body --p3 Overture red PETG; hose --p4 Overture white PETG proxy; route --p6 Anycubic clear PETG annotation; clamp --p1 Overture black PETG proxy.'],
    public:{title:'A hose stretched around a barb',eyebrow:'Moraine Works / containment / hose barb',
      blurb:'The exposed section shows the contact bands and an open fluid bore.',meta:[['Reference','Banjo HB class'],['Interference','Unverified trial']],
      how:['The hose itself forms the seal against the ridges and clamp land.',
        'Close pushes the hose onto the shank, then closes the clamp. The changing hose section leaves the bore open and blocks the external escape route.',
        'The selected hose size and interference are trial values. Pressure urges the hose off; neither pressure capacity nor pullout force has been tested.',
        'Print a geometry coupon root down and inspect ridge shoulders and layer seams. Use bought service hardware. Colours identify barb, hose, drawn route and clamp.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Hose slides on to .6; clamp takes up the rear-land gap to 1.'},
      {key:'interference',label:'Trial diametral interference',min:.2,max:.5,step:.05,affects:'all',note:'Changes ridge height and the stretched hose contour; no hose-specific approval.'},
      {key:'hoseWall',label:'Free hose wall',min:2.2,max:3.2,step:.2,affects:'all',note:'Sets conserved annular area and the clamp diameter.'},
      {key:'clr',label:'Free shank gap per face',min:.05,max:.3,step:.05,affects:'all',note:'Hose initially clears the shank; clamp closes this gap.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.takeup.toFixed(2)+' % radial take-up · ⚠chosen; rubber not volume-compressed','ok'],
      ['Stretch',d.stretch.toFixed(2)+' % at crests · ⚠trial interference','ok'],['Gland fill','N/A · hose, no gland','ok'],
      ['Interference','⚠'+p.interference.toFixed(2)+' mm diametral trial','ok'],['Leak path',d.leak,'ok'],
      ['Wall',d.minWall.toFixed(1)+' mm minimum = '+d.roads.toFixed(1)+' roads on 0.6',d.roads<3?'warn':'ok'],
      ['Pressure','Conditional ~40–60 PSI section-hose duty; coupon untested (H+ trial)','warn']],
    works:{touch:[{a:'hose',b:'body',s:1},{a:'clamp band',b:'hose',s:1}],moves:['hose','clamp band'],stays:['body']},
    parts:[{n:1,name:'Hollow barb body',tok:'--p3'},{n:2,name:'Bought hose / sealing wall',tok:'--p4'},
      {n:3,name:'Leak path annotation',tok:'--p6'},{n:4,name:'Bought clamp',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[1,3,19],span:48,theta:-Math.PI/2,phi:1.0},elevation,elevationBox:'0 0 340 345'});
})();
