// F4-19 — Blind pilot with a chip well; #8-32 Type F thread-cutting screw (ASME B18.6.3), PH2 pan head.
// The pilot is bored deeper than the screw reaches so the tip never bottoms: the extra depth is the chip well,
// and a screw that bottoms lifts its own head off the seat instead of clamping the cover.
// Cover tension +Z through the pan head into the cover top; the thread bears in the boss it cut.
// Tool: PH2 / ISO 8764 in a ¼-inch holder, approach +Z down the axis, run 68 mm; first: nothing comes off.
// Nozzle .4; boss rim 4.25 mm = 10.6 walls; floor under the well 6 mm = 15 walls at default (2 mm = 5 at well 8).
// Access at defaults 10.1 mm to the housing rim; no slider blocks it. Bottoming is the slider extreme: a 1-inch
// screw in the 3/4-inch pilot sits 2.4 mm proud and the head floats — the readout warns, the probe sees no clash.
// Torque and pull-out unknown; thread-cutting screws have no published figure for printed plastic.
// Draft Y on the boss, undercut N, side action N; the blind bore moulds on a core pin, the well is its extra travel.
// Pilot Ø3.5 for a Ø4.17 major. The thread the screw has cut is drawn as a bore at the major plus clearance down
// to the tip, and the uncut Ø3.5 pilot continues below it as the well; flutes are not drawn, the thread is smooth.
// Boss, base and housing rim sectioned at Y=0 and kept on +Y; the cover is sectioned the same way.
// Service .3–.7 driver comes down and seats; .7–1 the screw rises with it until the tip is clear of the cover.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,base_t:3,boss_r:6,boss_h:26,pilot_r:1.75,design_reach:16,well:4,
    cover_t:3,cover_w:12,hole_r:2.3,rim_x:12.3,rim_t:2.7,rim_h:8,W:12,
    screw_len:19,shaft_r:2.08,tip_r:1.3,tip_l:1.5,head_r:4.1,head_h:2.5,
    tip_bit_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,park:26,ex:60};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z){const pts=[];for(let i=0;i<=24;i++){const a=i*Math.PI/24;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0)for(let i=24;i>=0;i--){const a=i*Math.PI/24;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(pts),h,z);}
  function slab(x0,x1,w,r,h,z){const pts=[[x0,0]];if(r>0)for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    pts.push([x1,0],[x1,w],[x0,w]);return A.extrude(A.poly(pts),h,z);}
  function radius(z,p){if(z<0)return 0;if(z<p.bit_l)return p.tip_bit_r+(p.bit_r-p.tip_bit_r)*z/p.bit_l;
    if(z<p.bit_l+p.holder_l)return p.holder_r;return Math.min(p.handle_r,p.holder_r+(p.handle_r-p.holder_r)*(z-p.bit_l-p.holder_l)/p.handle_l);}
  function derive(p){
    const c=Math.max(.05,p.clr),seat=p.boss_h+p.cover_t,pilot=p.design_reach+p.well,floorZ=p.boss_h-pilot,reach=p.screw_len-p.cover_t;
    const lift0=Math.max(0,reach+c-pilot),tipGap=pilot-reach+lift0,engage=Math.min(reach,pilot),top=seat+p.head_h+lift0;
    const rimTop=seat+p.rim_h,access=p.rim_x-radius(rimTop-top,p),travel=reach+4;
    const lift=lift0+travel*win(p.s,.7,1),tool=p.park*(1-win(p.s,.3,.7))+lift-lift0,cutZ=seat+lift0-p.screw_len;
    return {c,seat,pilot,floorZ,reach,lift0,tipGap,engage,top,access,travel,lift,tool,cutZ,run:p.bit_l+p.holder_l+p.handle_l+p.travel,
      rimWalls:(p.boss_r-p.pilot_r)/p.nozzle,floorWalls:floorZ/p.nozzle,dia:2*p.shaft_r};
  }
  function driver(p,d){return [A.cyl(p.tip_bit_r,p.bit_r,p.bit_l,0,0,d.top),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l),
    A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l)];}
  function pieces(p,d){const tipZ=d.seat-p.screw_len;return [
    {part:1,tag:'host / sectioned cover plate',geos:[slab(-p.cover_w,p.cover_w,p.W,p.hole_r,p.cover_t,p.boss_h)],at:[0,0,0],stage:2,explode:[0,0,p.ex*.7]},
    {part:2,tag:'screw / #8 Type F pan head, cutting tip',geos:[A.cyl(p.tip_r,p.shaft_r,p.tip_l,0,0,tipZ),
      A.cyl(p.shaft_r,p.shaft_r,p.screw_len-p.tip_l,0,0,tipZ+p.tip_l),A.cyl(p.head_r,p.head_r,p.head_h,0,0,d.seat)],
      at:[0,0,d.lift],stage:1,jump:true,explode:[[0,0,p.screw_len+5],[p.ex,0,0]]},
    {part:3,tag:'driver / PH2 bit holder handle envelope',geos:driver(p,d),at:[0,0,d.tool],stage:0,explode:[[0,0,p.ex],[0,-p.ex,0]]},
    {part:4,tag:'receiver / sectioned boss, base and housing rim',geos:[slab(-p.rim_x-p.rim_t,p.cover_w+3,p.W,0,p.base_t,-p.base_t),
      ring(p.boss_r,0,d.floorZ,0),ring(p.boss_r,p.pilot_r,d.cutZ-d.floorZ,d.floorZ),ring(p.boss_r,p.shaft_r+d.c,p.boss_h-d.cutZ,d.cutZ),
      A.cube(p.rim_t,p.W,d.seat+p.rim_h,-p.rim_x-p.rim_t,0,0)],
      at:[0,0,0],explode:[0,0,-p.ex]}];}
  function elevation(svg,p,d){const S=3.2,X=140,Z=300,rc=(x,z,w,h,t,extra='')=>`<rect x="${X+x*S}" y="${Z-(z+h)*S}" width="${w*S}" height="${h*S}" fill="var(${t})"${extra}/>`;
    const tipZ=d.seat-p.screw_len+d.lift;
    svg.innerHTML=rc(-p.rim_x-p.rim_t,-p.base_t,p.rim_x+p.rim_t+p.cover_w+3,p.base_t,'--p6')+rc(-p.boss_r,0,2*p.boss_r,d.floorZ,'--p6')+
      rc(-p.boss_r,d.floorZ,p.boss_r-p.pilot_r,d.cutZ-d.floorZ,'--p6')+rc(p.pilot_r,d.floorZ,p.boss_r-p.pilot_r,d.cutZ-d.floorZ,'--p6')+
      rc(-p.boss_r,d.cutZ,p.boss_r-p.shaft_r-d.c,p.boss_h-d.cutZ,'--p6')+rc(p.shaft_r+d.c,d.cutZ,p.boss_r-p.shaft_r-d.c,p.boss_h-d.cutZ,'--p6')+rc(-p.rim_x-p.rim_t,0,p.rim_t,d.seat+p.rim_h,'--p6')+
      rc(-p.cover_w,p.boss_h,p.cover_w-p.hole_r,p.cover_t,'--p3')+rc(p.hole_r,p.boss_h,p.cover_w-p.hole_r,p.cover_t,'--p3')+
      rc(-p.pilot_r,d.floorZ,2*p.pilot_r,Math.max(0,tipZ-d.floorZ),'--p6',' fill-opacity="0" stroke="var(--muted)" stroke-dasharray="3 2"')+
      rc(-p.shaft_r,tipZ,2*p.shaft_r,p.screw_len,'--p4')+rc(-p.head_r,d.seat+d.lift,2*p.head_r,p.head_h,'--p4')+
      `<polygon points="${[-1,1].flatMap(sign=>{const z=[0,p.bit_l,p.bit_l+p.holder_l,p.bit_l+p.holder_l+p.handle_l];return (sign<0?z:z.reverse()).map(h=>`${X+sign*radius(h,p)*S},${Z-(d.top+d.tool-d.lift0+h)*S}`);}).join(' ')}" fill="var(--p5)"/>`+
      `<text x="8" y="18">+Z ↑ head → cover → boss thread · Service ${p.s.toFixed(2)}</text><text x="8" y="335">Tip → well floor ${d.tipGap.toFixed(2)} mm · dashed: chip well</text>`;}
  Atlas.run({title:'Blind pilot with a chip well',eyebrow:'design-library / fasteners / blind-pilot-chip-well',
    blurb:'A thread-cutting screw in a blind boss needs somewhere for its chips and its tip: bore the pilot past the screw\'s reach. Shorten the well or lengthen the screw and the tip bottoms before the head seats.',
    meta:[['Row','F4-19'],['Screw','#8-32 Type F, pan head, PH2'],['Tool','PH2 / ¼-inch holder'],['Torque / pull-out','unknown']],
    how:['Service starts with the cover clamped and the driver parked above. Stage 1 lowers the driver onto the head; stage 2 backs the screw out with it until the tip is clear of the cover. Explode is separate.',
      'Boss, base, rim and cover are cut on Y=0 so the cut thread, the narrower uncut pilot below the tip, the floor under it and the seated head all read at rest. The well is the empty pilot below the tip; the elevation outlines it.',
      'Chip well sets how much deeper the pilot is bored than the screw reaches. Screw length changes the reach: a screw longer than the pilot bottoms, and the model lifts its head off the seat by the shortfall — that gap is the failure the row catalogues.',
      'Rim is the boss wall around the pilot; Floor is the material under the well, and it is printed as bottom layers rather than walls, so the count is a comparison figure. Engagement below two diameters warns.',
      'Host --p3, screw --p4, driver --p5, receiver --p6. Print the boss standing on the base, no support in the blind bore. The cutting flutes and the thread are not drawn; no pull-out figure exists for printed plastic.'],
    public:{title:'Blind pilot with a chip well',eyebrow:'Moraine Works / fasteners / chip well',blurb:'A thread-cutting screw must never bottom in a blind hole. The extra depth under its tip is the chip well, and the page shows what happens when it runs out.',
      meta:[['Standard','#8-32 Type F, ASME B18.6.3'],['Strength','unmeasured']],how:['A sectioned boss shows the blind pilot, the seated screw and the empty well beneath its tip.',
        'Service brings the driver down and then backs the screw out. Explode separates the parts.',
        'Change the well depth or the screw length. A screw that bottoms lifts its own head off the cover, and the readout says by how much.',
        'Distinct colours mark cover, screw, driver and boss. Threads and cutting flutes are simplified.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 clamped; .3–.7 driver seats; .7–1 screw backs out.'},
      {key:'well',label:'Chip well under the tip',min:0,max:8,step:.25,unit:' mm',affects:'all',note:'Extra pilot depth beyond the 3/4-inch screw\'s reach. 0 bottoms as the head seats.'},
      {key:'screw_len',label:'Screw length under head',min:12,max:25.4,step:.1,unit:' mm',affects:'all',note:'The pilot was bored for 19 mm (3/4 inch). Longer bottoms; shorter under-engages.'}],derive,
    readouts:(p,d)=>[['Tip → well floor',d.lift0>0?'BOTTOMS OUT — head '+d.lift0.toFixed(2)+' mm off its seat':d.tipGap.toFixed(2)+' mm of chip well',d.lift0>0||d.tipGap<1?'warn':'ok'],
      ['Engagement',d.engage.toFixed(1)+' mm = '+(d.engage/d.dia).toFixed(1)+'× dia in the boss',d.engage<2*d.dia?'warn':'ok'],
      ['Driver access',d.access.toFixed(2)+' mm to the housing rim',d.access<3?'warn':'ok'],
      ['Rim',d.rimWalls.toFixed(1)+' walls on 0.4',d.rimWalls<2?'warn':'ok'],['Floor under well',d.floorZ.toFixed(1)+' mm = '+d.floorWalls.toFixed(1)+' walls on 0.4',d.floorWalls<2?'warn':'ok'],
      ['Head → seat gap',(d.lift).toFixed(2)+' mm','ok'],['Thread → boss','cuts its own: Ø3.5 pilot, Ø'+d.dia.toFixed(2)+' major; smooth envelope','ok']],
    works:{touch:[['screw','host'],['screw','receiver']],moves:['driver','screw'],stays:['host','receiver']},
    parts:[{n:1,name:'Sectioned cover plate',tok:'--p3'},{n:2,name:'#8-32 Type F pan head screw',tok:'--p4'},
      {n:3,name:'PH2 swept tool envelope',tok:'--p5'},{n:4,name:'Boss, base and housing rim',tok:'--p6'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,0,26],span:92,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 345'});
})();
