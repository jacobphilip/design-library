// M09 / F4-12 — gripper orientation lesson; the same boss standing and lying.
// T/Q along each bore: head → seat; thread → annulus. The split plane follows build-Z.
// ISO 8764 driver, F4-01 envelope, +Z / +X approach; run 68 mm; first: nothing.
// Nozzle .4; solid floor 3 mm = 7.5 walls; rim defaults to 14.38 walls.
// Default access 3.25 mm; bore_d changes bridge span, not a manufactured strength rating.
// Standing draft Y; lying hole is an undercut, side action Y in a mould.
// Choice: bridge warning above 5 mm is a stated SHOP COUPON threshold, not a published limit.
// Reverse Service inserts each screw; forward removes. Smooth threads; strengths unknown.
// Same solid blind floor and bore in both orientations; closed +Y sections expose the roof.
// Thin .4 mm external sheets are layer-direction annotations, intentionally below 2 mm.
// Handle continues beyond 30 mm; receiving length is integral with the coloured seat/floor.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,bore_d:4.5,boss_r:8,boss_h:14,floor:3,seat_t:3,
    head_land:1.75,head_h:3,spacing:28,bridge_limit:5,layer_t:.4,layer_depth:3,layer_step:4,
    tip_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:30,
    park:26,travel:20,ex:95,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),b=p.bore_d/2,lift=p.travel*win(p.s,.7,1);
    return {c,b,lift,shaft:b-c,head:b+p.head_land,top:p.boss_h+p.head_h,
      tool:p.park*(1-win(p.s,.3,.7))+lift,access:Math.hypot(p.head_h,b-p.tip_r),
      bridge:p.bore_d,rim:(p.boss_r-b)/p.nozzle,floorWalls:p.floor/p.nozzle,headGap:lift,threadGap:c};
  }
  function pieces(p,d) {
    const out=[];for(const lying of [false,true]) {
      const name=lying?'lying':'standing',x=lying?0:-p.spacing,z=lying?p.boss_r:0;
      const orient=g=>lying?g.rotateY(Math.PI/2):g;
      const at=move=>[x+(lying?move:0),0,z+(lying?0:move)];
      const lift=lying?[p.ex,0,0]:[0,0,p.ex];
      out.push({part:1,tag:name+' host / blind floor and seat',at:at(0),explode:[0,0,0],geos:[
        orient(ring(p.boss_r,0,p.floor,0,p)),orient(ring(p.boss_r,d.b,p.seat_t,p.boss_h-p.seat_t,p))]},
        {part:2,tag:name+' screw / head and thread',at:at(d.lift),stage:1,jump:true,explode:[lift,[0,-p.ex,0]],geos:[
          orient(A.cyl(d.shaft,d.shaft,p.boss_h-p.floor-d.c,0,0,p.floor+d.c)),orient(A.cyl(d.head,d.head,p.head_h,0,0,p.boss_h))]},
        {part:3,tag:name+' driver / cone holder handle',at:at(d.tool),stage:0,explode:[lift,[0,-p.ex,0]],geos:[
          orient(A.cyl(p.tip_r,p.bit_r,p.bit_l,0,0,d.top)),orient(A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,d.top+p.bit_l)),
          orient(A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,d.top+p.bit_l+p.holder_l))]},
        {part:4,tag:name+' receiver / integral annulus',at:at(0),stage:2,explode:[[0,-p.ex,0],[0,0,-p.ex]],
          geos:[orient(ring(p.boss_r,d.b,p.boss_h-p.floor-p.seat_t,p.floor,p))]});
      const sheets=[];for(let i=1;i<=3;i++)sheets.push(A.cube(lying?p.boss_h:2*p.boss_r,p.layer_depth,p.layer_t,
        lying?0:-p.boss_r,p.boss_r,i*p.layer_step));
      out.push({part:5,tag:name+' build-Z / horizontal layer sheets',annot:true,geos:sheets,at:[x,0,0],explode:[0,p.ex,0]});
    }
    return out;
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${110+x*2.5}" y="${260-(z+h)*2.5}" width="${w*2.5}" height="${h*2.5}" fill="var(${t})"/>`;
    let out=r(-p.spacing-p.boss_r,0,2*p.boss_r,p.floor,'--p3');
    for(const sign of [-1,1]){const q=sign<0?-p.boss_r:d.b;
      out+=r(-p.spacing+q,p.floor,p.boss_r-d.b,p.boss_h-p.floor-p.seat_t,'--p6')+r(-p.spacing+q,p.boss_h-p.seat_t,p.boss_r-d.b,p.seat_t,'--p3');
      out+=r(p.floor,p.boss_r+q,p.boss_h-p.floor-p.seat_t,p.boss_r-d.b,'--p6')+r(p.boss_h-p.seat_t,p.boss_r+q,p.seat_t,p.boss_r-d.b,'--p3');}
    out+=r(0,0,p.floor,2*p.boss_r,'--p3')+r(-p.spacing-d.shaft,p.floor+d.c+d.lift,2*d.shaft,p.boss_h-p.floor-d.c,'--p4')+
      r(-p.spacing-d.head,p.boss_h+d.lift,2*d.head,p.head_h,'--p4')+r(p.floor+d.c+d.lift,p.boss_r-d.shaft,p.boss_h-p.floor-d.c,2*d.shaft,'--p4')+
      r(p.boss_h+d.lift,p.boss_r-d.head,p.head_h,2*d.head,'--p4');
    out+=r(-p.spacing-p.bit_r,d.top+d.tool,2*p.bit_r,p.bit_l,'--p5')+r(-p.spacing-p.holder_r,d.top+d.tool+p.bit_l,2*p.holder_r,p.holder_l,'--p5')+
      r(-p.spacing-p.handle_r,d.top+d.tool+p.bit_l+p.holder_l,2*p.handle_r,p.handle_l,'--p5')+
      r(d.top+d.tool,p.boss_r-p.bit_r,p.bit_l,2*p.bit_r,'--p5')+r(d.top+d.tool+p.bit_l,p.boss_r-p.holder_r,p.holder_l,2*p.holder_r,'--p5')+
      r(d.top+d.tool+p.bit_l+p.holder_l,p.boss_r-p.handle_r,p.handle_l,2*p.handle_r,'--p5');
    for(let i=1;i<=3;i++)out+=r(-p.spacing-p.boss_r,i*p.layer_step,2*p.boss_r,p.layer_t,'--p7')+r(0,i*p.layer_step,p.boss_h,p.layer_t,'--p7');
    svg.innerHTML=out+`<text x="8" y="18">Build +Z ↑ for both · tension ↑ / → along bores</text><text x="8" y="292">Standing: roads split · lying: roof ${d.bridge.toFixed(1)} mm / layer peel</text>`;
  }
  Atlas.run({title:'Boss standing versus lying',eyebrow:'design-library / fasteners / boss-standing-vs-lying',exhibit:true,
    blurb:'Rotate the same boss onto its side and a vertical bore becomes a bridged roof across the layers.',
    meta:[['Row','F4-12 / M09'],['Shop bridge threshold','5 mm coupon assumption'],['Strength','unknown']],
    how:['Both specimens have the same boss, blind solid floor and bore. The standing bore is +Z; the lying bore is +X. The thin sheets mark horizontal printed layers on both.',
      'Standing owns a clean unbridged bore and hoop split along a road. Lying owns a sagged roof that can nip the screw, and peel across layers under tension.',
      'The 5 mm bridge-span warning is a shop coupon threshold chosen here, not a published material limit. Gauge the bore after printing; no sag displacement or load rating is invented.',
      'First nothing. Service brings a tool along each bore and backs both screws out; reverse it to insert. Print one base down and one on its cylindrical side with appropriate bed support.',
      'Host --p3 Overture red PETG; screws --p4 Overture white PETG; tools --p5 Overture green PETG; annuli --p6 Anycubic clear PETG; layer sheets --p7 Anycubic purple PETG. Sheets are annotations; floor, seat and annulus form one printed boss.'],
    public:{title:'Build direction changes the bore',eyebrow:'Moraine Works / fasteners / boss orientation',blurb:'The same geometry can split along roads or bridge and peel across layers.',
      meta:[['Bridge warning','5 mm shop coupon threshold'],['Strength','unknown']],how:['The same blind boss appears in two orientations, with horizontal layer sheets marking build direction.',
        'The standing bore needs no bridge and can split along a road. The lying bore bridges its roof and can sag or peel across layers.',
        'The stated bridge threshold calls for a coupon and gauge check; it is not a load rating or a prediction of sag.',
        'Service withdraws both screws with tools along their own bore axes. Distinct colours identify host, screws, tools, receiving material and layer annotations.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'Tools approach along +Z / +X, then both screws withdraw; reverse to insert.'},
      {key:'bore_d',label:'Bore / bridge span',min:4,max:8,step:.25,unit:' mm',affects:'all',note:'Same bore on both specimens; above 5 mm requests a bridge coupon.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access.toFixed(2)+' mm to each seat edge',d.access<3?'warn':'ok'],
      ['Standing failure','split along a road; solid floor, no bridge','ok'],['Lying failure','sagged roof / peel across layers','ok'],
      ['Lying bridge span',d.bridge.toFixed(2)+' mm; shop threshold '+p.bridge_limit+' mm',d.bridge>p.bridge_limit?'warn':'ok'],
      ['Rim / floor',d.rim.toFixed(2)+' / '+d.floorWalls.toFixed(1)+' walls on 0.4',Math.min(d.rim,d.floorWalls)<2?'warn':'ok'],
      ['Head → seat gap',d.headGap.toFixed(2)+' mm, both','ok'],['Thread → receiver',d.threadGap.toFixed(2)+' mm radial, both','ok']],
    works:{touch:[['standing screw','standing host'],['standing screw','standing receiver'],['lying screw','lying host'],['lying screw','lying receiver']],
      moves:['standing driver','lying driver','standing screw','lying screw'],stays:['standing host','standing receiver','lying host','lying receiver']},
    parts:[{n:1,name:'Matching floors and seats',tok:'--p3'},{n:2,name:'Matching screws',tok:'--p4'},
      {n:3,name:'F4-01 drivers',tok:'--p5'},{n:4,name:'Integral receiving annuli',tok:'--p6'},{n:5,name:'Layer direction sheets',tok:'--p7'}].map(x=>({...x,qty:2,status:'design',dims:'mm'})),
    pieces,view:{center:[22,0,38],span:155,theta:-1.35,phi:1.05},elevation,elevationBox:'0 0 390 315'});
})();
