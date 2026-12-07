// F2-14 — bonded threaded bush: a grooved M6 bush Ø10 × 12 lowered into an oversize blind bore in a printed boss and held by
// an adhesive film alone; LOCTITE EA (epoxy) analogue. SKU and adhesive TBD. ⚠ No adhesive of this class is recorded in the shop.
// Load: bolt tension +Z, head → plate → host top; thread → bush; bush → adhesive in SHEAR → bore wall. Fails by DEBOND: the
// thread never bites the print, the film is the whole joint. No bond strength, cure or gap figure is claimed — "per adhesive".
// Tool: 5 mm hex bit in a holder, driver +Z straight down the axis, swing 0; first: NOTHING comes off. Handle drawn 6 mm; continues.
// Replay: 0–.05 bead of adhesive on the bore floor, bush parked above · .05–.35 bush lowers and lands on the bead · .35–.55 the
// displaced adhesive climbs the annular gap to the mouth, drawn as a sleeve whose height grows with s · .6–.75 plate descends ·
// .78–.95 bolt and driver descend into the bush · 1 seated, driver engaged. The bush is a plain lowered part, not pressed or heated.
// Bond gap is a slider, .2–1.0 mm per side, default .5: the bore is printed oversize by that much. The film is that thin on purpose;
// the 2 mm bead on the floor is the part of the adhesive that reads at strip scale. Grooves on the bush key the film; the print has none.
// Nozzle .4: rim (host R 12 − bore) 6.5 mm = 16 walls; floor 4 mm. Both far past 2 walls; the readout would warn below.
// Driver access at defaults: 7.5 mm from the holder face to the plate, nothing beside the axis; no slider blocks it.
// Moulding: straight-pull blind bore, no undercut, no side action; the keying is on the metal, not the plastic.
// Colours: host --p3 · bolt --p4 · driver --p5 · bush --p6 (the receiver, the insert already in) · adhesive --p7 · plate --p1 — the
// row has no prerequisite, so that colour carries the clamped member; stated here so nobody reads it as a prerequisite.
// Section: Y<0 cut from host, bush, adhesive and plate; axis parts are full cylinders, all on +Y. Round-in-round gaps floored at .05,
// so the film is drawn from bush + .05 to bore − .05 and the works gate sees it touching both. Bolt at 16 stops .05 above the bead.
// Explode stages: bolt and driver rise then step aside (0) · plate (1) · bush up, host down, adhesive up, all coaxial (2).
(function () {
  const A=Atlas,P={s:0,clr:.2,gap:.5,bolt_l:12,R:12,host_h:14,floor_t:4,bush_r:5,groove_r:4.5,bush_id:3,bush_l:12,bead:2,park:20,
    plate_r:10,plate_t:4,hole_r:3.3,bolt_r:2.95,head_r:5,head_h:6,sock_r:2.9,sock_d:3,bit_r:2.85,bit_l:6,cone_l:2.5,holder_r:5,holder_l:5,
    handle_r:6.5,handle_l:6,park_tools:44,nozzle:.4,ex:90,seg:24};
  const W=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),PI=Math.PI;
  const sec=(ro,ri,h,z,n)=>{const pts=[];for(let i=0;i<=n;i++){const a=PI*i/n;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0)for(let i=n;i>=0;i--){const a=PI*i/n;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}else pts.push([0,0]);
    return A.extrude(A.poly(pts),h,z);};
  const BANDS=[[0,3,'bush_r'],[3,2,'groove_r'],[5,3,'bush_r'],[8,2,'groove_r'],[10,2,'bush_r']];   // [z from bush bottom, h, radius key]
  function derive(p) {
    const c=Math.max(.05,p.clr),g=.05,bore_r=p.bush_r+p.gap,floorZ=-p.host_h,seat=floorZ+p.bead;
    const bushZ=seat+(p.park-seat)*(1-W(p.s,.05,.35)),filmTop=seat+p.bush_l*W(p.s,.35,.55);
    const plateZ=g+p.park_tools*(1-W(p.s,.6,.75)),drop=W(p.s,.78,.95);
    const tipEnd=p.plate_t+g-p.bolt_l,tip=plateZ+1+(tipEnd-g-1)*drop,headB=tip+p.bolt_l,headT=headB+p.head_h,bitZ=headT-p.sock_d+g;
    const access=p.head_h-p.sock_d+p.bit_l,rimWalls=(p.R-bore_r)/p.nozzle,engage=Math.min(p.bolt_l-p.plate_t,p.bush_l);
    const tipClear=tipEnd-seat,headGap=headB-p.plate_t-g,film=p.gap-2*g;
    return {c,g,bore_r,floorZ,seat,bushZ,filmTop,plateZ,drop,tip,headB,headT,bitZ,access,rimWalls,engage,tipClear,headGap,film};
  }
  function pieces(p,d) {
    const n=2*p.seg;
    const bush=BANDS.map(([z,h,k])=>sec(p[k],p.bush_id,h,z,n));
    const glue=[sec(d.bore_r-d.g,0,p.bead,d.floorZ,n)];
    for(const [z,h,k] of BANDS){const z0=d.seat+z,hh=Math.min(h,d.filmTop-z0);if(hh>.02)glue.push(sec(d.bore_r-d.g,p[k]+d.g,hh,z0,n));}
    return [
      {part:1,tag:'host / printed boss with the oversize blind bore',at:[0,0,0],stage:2,explode:[0,0,-p.ex],geos:[
        sec(p.R,d.bore_r,p.host_h,d.floorZ,n),sec(p.R,0,p.floor_t,d.floorZ-p.floor_t,n)]},
      {part:2,tag:'bush / threaded metal, grooved for the bond',at:[0,0,d.bushZ],stage:2,explode:[0,0,p.ex*.6],geos:bush},
      {part:3,tag:'adhesive / bead on the floor and the film climbing the gap',at:[0,0,0],stage:2,explode:[0,0,p.ex*.3],geos:glue},
      {part:4,tag:'plate / clamped member, clearance hole',at:[0,0,d.plateZ],stage:1,explode:[[p.ex*.4,0,0],[0,0,p.ex*.4]],geos:[sec(p.plate_r,p.hole_r,p.plate_t,0,n)]},
      {part:5,tag:'bolt / M6 socket head, smooth thread envelope',at:[0,0,d.tip],stage:0,jump:true,explode:[[0,0,p.ex*.7],[p.ex*.4,0,0]],geos:[
        A.cyl(p.bolt_r,p.bolt_r,p.bolt_l),A.cyl(p.head_r,p.head_r,p.head_h-p.sock_d,0,0,p.bolt_l),A.tube(p.head_r,p.sock_r,p.sock_d,0,0,p.bolt_l+p.head_h-p.sock_d)]},
      {part:6,tag:'driver / 5 mm hex bit, holder and handle stub',at:[0,0,d.bitZ],stage:0,explode:[[0,0,p.ex],[p.ex*.4,0,0]],geos:[
        A.cyl(p.bit_r,p.bit_r,p.bit_l),A.cyl(p.bit_r+.3,p.holder_r,p.cone_l,0,0,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l+p.cone_l),
        A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.cone_l+p.holder_l)]}];
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${200+3*x}" y="${170-3*(z+h)}" width="${3*w}" height="${3*h}" fill="var(${t})"/>`;
    const rim=p.R-d.bore_r,fh=Math.max(0,d.filmTop-d.seat);
    svg.innerHTML=r(-p.R,d.floorZ-p.floor_t,2*p.R,p.floor_t,'--p3')+r(-p.R,d.floorZ,rim,p.host_h,'--p3')+r(d.bore_r,d.floorZ,rim,p.host_h,'--p3')+
      r(-d.bore_r,d.floorZ,2*d.bore_r,p.bead,'--p7')+r(-d.bore_r,d.seat,p.gap,fh,'--p7')+r(p.bush_r,d.seat,p.gap,fh,'--p7')+
      r(-p.bush_r,d.bushZ,p.bush_r-p.bush_id,p.bush_l,'--p6')+r(p.bush_id,d.bushZ,p.bush_r-p.bush_id,p.bush_l,'--p6')+
      r(-p.plate_r,d.plateZ,2*p.plate_r,p.plate_t,'--p1')+r(-p.bolt_r,d.tip,2*p.bolt_r,p.bolt_l,'--p4')+r(-p.head_r,d.headB,2*p.head_r,p.head_h,'--p4')+
      r(-p.bit_r,d.bitZ,2*p.bit_r,p.bit_l,'--p5')+r(-p.holder_r,d.bitZ+p.bit_l,2*p.holder_r,p.cone_l+p.holder_l+p.handle_l,'--p5')+
      `<text x="8" y="18">↑ bolt tension · bush lowered, film climbs the gap</text><text x="8" y="252">Bond gap ${p.gap.toFixed(2)} mm per side, per the adhesive datasheet</text>`;
  }
  Atlas.run({title:'Bonded threaded bush',eyebrow:'design-library / fasteners / bonded-bush',
    blurb:'A grooved metal bush lowered into a printed bore cut oversize by the bond gap; the adhesive climbs the gap and is the whole joint. Then an M6 bolt.',
    meta:[['Row','F2-14'],['Bush','grooved threaded bush, M6, Ø10 × 12, SKU TBD'],['Adhesive','LOCTITE EA analogue — a structural epoxy']],
    how:['The bore is printed larger than the bush by the bond gap on each side. A bead of adhesive goes on the floor, the bush is lowered onto it, and the displaced adhesive climbs the annular gap. The grooves on the bush give the film something to key into; the printed bore stays plain and straight-pull.',
      'Set the gap from the adhesive datasheet, not from this page: the slider only changes the bore and the film. No bond strength, cure time or pull-out figure is claimed. The bond comparison coupon needs a structural epoxy on hand.',
      'The joint fails by debond. The thread bites only the metal bush; everything the bolt pulls on passes through the film in shear into the bore wall. That is the difference from a heat-set or moulded-in insert, where the plastic itself is deformed round the metal.',
      'Service is a plain straight run: plate on, bolt and driver down the axis. Threads are drawn as smooth envelopes; the bolt at its longest stops just above the bead.',
      'Colours: host, bolt, driver, bush, adhesive, plate. The plate wears the prerequisite colour because the row has none; it is the clamped member, not something that comes off first.'],
    public:{title:'Bond a bush in',eyebrow:'Moraine Works / fasteners / bonded bush',blurb:'A metal bush held in a printed bore by adhesive alone.',
      meta:[['Bush','grooved, M6 class'],['Bond','gap per the adhesive; strength unmeasured']],how:['The bore is printed oversize by the bond gap; a bead goes on the floor and the bush is lowered onto it.',
        'The displaced adhesive climbs the gap and keys into the grooves. Drag the gap: the bore and the film change, nothing else.',
        'The bolt threads into metal only. The joint lives or dies in the film, in shear, so it fails by debond.',
        'No adhesive figure is claimed here; take the gap and cure from the datasheet of the adhesive you use.']},
    params:P,controls:[{key:'s',label:'Service / bonding replay',min:0,max:1,step:.01,affects:'all',note:'Bead → bush lowers → film climbs the gap → plate → bolt and driver.'},
      {key:'gap',label:'Bond gap per side',min:.2,max:1,step:.05,unit:' mm',affects:'all',note:'Per the adhesive datasheet. Changes the bore and the film only.'},
      {key:'bolt_l',label:'Bolt length under the head',min:8,max:16,step:1,unit:' mm',affects:'all',note:'Engagement in the 12 mm bush; 16 stops just above the bead.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(1)+' mm holder face to the plate, straight down the axis; nothing beside it',d.access<3?'warn':'ok'],
      ['Bond gap',p.gap.toFixed(2)+' mm per side, bore Ø'+(2*d.bore_r).toFixed(1)+' for a Ø'+(2*p.bush_r)+' bush; set from the adhesive datasheet. a structural epoxy (LOCTITE EA analogue)','ok'],
      ['Film',d.bushZ>d.seat+.01?'bead on the floor, bush above it':d.filmTop<=d.seat+.01?'bush landed on the bead; gap still empty':d.filmTop<d.seat+p.bush_l-.01?'adhesive climbing the gap, keying into the grooves':'gap filled to the mouth; cure and strength per the datasheet, unknown here','ok'],
      ['Holds by','the film in shear against the bore wall; the thread bites only the bush. Fails by debond','ok'],
      ['Engagement',d.engage.toFixed(1)+' mm of thread in the '+p.bush_l+' mm bush; tip '+d.tipClear.toFixed(2)+' mm above the bead at full depth',d.engage<2*p.bolt_r?'warn':'ok'],
      ['Rim',(p.R-d.bore_r).toFixed(1)+' mm = '+d.rimWalls.toFixed(0)+' walls on '+p.nozzle,d.rimWalls<2?'warn':'ok'],
      ['Head → plate',d.headGap.toFixed(2)+' mm','ok'],
      ['Strength','unknown; no pull-out or torque figure exists for this bush, this adhesive or this print','ok']],
    works:{touch:[['adhesive','host'],{a:'bush',b:'adhesive',s:1},{a:'bolt',b:'plate',s:1},{a:'bolt',b:'bush',s:1},{a:'plate',b:'host',s:1},{a:'driver',b:'bolt',s:1}],
      moves:['bush','plate','bolt','driver'],stays:['host']},
    parts:[{n:1,name:'Printed boss with oversize bore',tok:'--p3'},{n:2,name:'Grooved threaded bush',tok:'--p6'},{n:3,name:'Adhesive bead and film',tok:'--p7'},
      {n:4,name:'Clamped plate',tok:'--p1'},{n:5,name:'M6 socket-head bolt',tok:'--p4'},{n:6,name:'5 mm hex driver',tok:'--p5'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[0,0,6],span:52,theta:-1.75,phi:1.15},elevation,elevationBox:'0 0 400 260'});
})();
