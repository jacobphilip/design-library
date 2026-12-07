// F1-10 plastic thread former (EJOT DELTA PT-type, 30° flank) / F1-11 trilobular former (PLASTITE-type, three lobes) /
// F1-12 cutting screw (Type F-type, 60° machine thread, fluted point) / F1-13 high-low screw (Hi-Lo-type, two crest heights).
// One printed lid with a clearance hole and a rim, screwed to a printed boss with a blind pilot. ~3 mm nominal for all four.
// ⚠ Thread numbers are DISPLAY numbers, not a maker's drawing: root 0.73·d formers, 2.46 (ISO M3 minor) Type F, 2.0 Hi-Lo low
// 2.6; pitch 1.0 / 1.0 / 0.8 (ISO M3 is 0.5) / 1.2; trilobe out-of-round 0.15. ⚠ Pilot presets (0.8·d formers, 2.5 Type F, 2.3 Hi-Lo) are
// from memory of the makers' tables and UNVERIFIED — the slider is the design decision, the readout marks the rule ⚠.
// Load: tension +Z through the pan head into the lid, the lid onto the boss top; the formed or cut thread carries it in the
// boss wall. Pull-out, strip and drive torque UNKNOWN. Tool: a T10 / PH1 bit in a 1/4 in holder, handle stub, straight +Z,
// first: nothing comes off. Service runs the INSTALL direction (as wood-screw-substrate does): s0 lid on, screw started in
// the pilot, driver parked; 0–.3 driver seats; .3–.8 screw drives — the pilot opens to the screw envelope behind the point;
// .8–1 driver lifts. --p7 is the DISPLACED HOST MATERIAL: formers and Hi-Lo push it into a hoop bulge, volume-conserving,
// drawn ×10 (readout: true hoop strain); the cutter removes it as chips packed on the hole floor — ⚠ half of them pack, the
// rest ride the flutes (modelling choice), at ×2 bulk. A pilot too small for the well jams the screw on its own chips
// (head stands proud, warned). Fails warned: pilot under the root (shank must displace: hoop split / cracking), wall under
// 2 nozzle walls, chip well full (jamming), Hi-Lo high thread biting under half its height (worn helix). Nozzle .4: wall
// 2.5 from the major Ø = 6.3 walls (4.2 on .6). Access at defaults 4.0 mm, handle to the lid rim; rim offset ≤ 7 BLOCKED
// (warned). Moulding: round boss, +Z draft, no undercut; threads are made by the screw. Host, lid, bulge and chips cut at
// Y<0 (lathe parts on +Y); screw and driver full. ⚠ Host is NOT in works.stays: its bore re-meshes as the screw drives.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,mode:0,d:3,root_d:2.2,low_d:2.6,pitch:1,fill:.5,lobe:0,flutes:0,pilot_d:2.4,wall_t:2.5,boss_h:10,hole_depth:8,
    screw_l:8,head_r:3,head_h:2.2,rec_r:1.3,rec_d:1.2,point:1.5,lid_t:3,lid_x0:-12,lid_l:28,lid_half:9,lip_x:11,lip_t:2,lip_h:26,plate_x0:-14,plate_l:32,
    plate_half:10,plate_t:3,ahead:.5,fluff:2,strain_draw:10,rr:.05,bit_r:1.2,bit_l:8,holder_r:3.175,holder_l:10,neck:5,handle_r:7,handle_l:20,park:14,
    start:.5,ex:40,segments:32};
  const W=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),D=Math.PI/180;
  function arc(ro,ri,a0,a1,h,z,p) {                                // closed annular sector, angles in degrees
    const pts=[],n=p.segments;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    for(let i=n;i>=0;i--){const a=(a0+(a1-a0)*i/n)*D;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  const ring=(ro,ri,h,z,p)=>arc(ro,ri,0,180,h,z,p);
  function disc(r,h,z,p) {
    const pts=[];for(let i=0;i<=p.segments;i++){const a=i*Math.PI/p.segments;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    return A.extrude(A.poly(pts),h,z);
  }
  const lobePts=(rm,e,n)=>{const pts=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n,r=rm+e*Math.cos(3*a);pts.push([r*Math.cos(a),r*Math.sin(a)]);}return pts;};
  const lobe=(rm,e,h,z)=>A.extrude(A.poly(lobePts(rm,e,48)),h,z);                          // trilobular prism: r(θ) = rm + e·cos 3θ
  function slab(x0,x1,yd,h,z,rb,p) {                              // +Y slab with a half-round notch of radius rb at the axis
    const pts=[[x0,yd],[x0,0]];
    if(rb>0){for(let i=0;i<=p.segments;i++){const a=Math.PI-i*Math.PI/p.segments;pts.push([rb*Math.cos(a),rb*Math.sin(a)]);}}
    pts.push([x1,0],[x1,yd]);return A.extrude(A.poly(pts),h,z);
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),major_r=p.d/2+p.lobe,root_r=p.root_d/2,pilot_r=p.pilot_d/2,boss_r=major_r+p.wall_t,clear_r=p.d/2+.2+c,rc=pilot_r-p.rr;
    const zf=p.boss_h-p.hole_depth,lidTop=p.boss_h+p.lid_t,w1=W(p.s,0,.3),w2=W(p.s,.3,.8),w3=W(p.s,.8,1),cutting=p.mode===2;
    const envA=cutting?Math.PI*(major_r*major_r-pilot_r*pilot_r):0;                       // area removed per mm (cutter)
    const dispA=cutting?0:Math.max(0,p.fill*Math.PI*(major_r*major_r-pilot_r*pilot_r)-(p.mode===1?p.fill*Math.PI*(2*(p.d/2)*p.lobe+p.lobe*p.lobe/2):0));
    const k=cutting?p.ahead*p.fluff*(major_r*major_r-pilot_r*pilot_r)/(rc*rc):0;
    const tipSeat=lidTop-p.screw_l,tipJam=cutting?(zf+.05+k*p.boss_h)/(1+k):-1e9,tipEnd=Math.max(tipSeat,tipJam),proud=tipEnd-tipSeat;
    const tipStart=p.boss_h+p.start,tip=tipStart-(tipStart-tipEnd)*w2,headZ=tip+p.screw_l,tool=headZ+p.head_h-p.rec_d+p.park*(1-w1+w3);
    const cut=Math.max(0,p.boss_h-tip),chipH=cutting?k*cut:0;
    const n=Math.max(1,Math.round(p.boss_h-zf)),sh=(p.boss_h-zf)/n,slices=[];
    for(let i=0;i<n;i++){const za=zf+i*sh,opened=za+sh>tip+p.point-1e-6&&za+sh>tip,ri=opened?major_r+c:pilot_r,
      grow=opened&&!cutting?Math.sqrt(boss_r*boss_r+dispA/Math.PI)-boss_r:0;slices.push({za,h:sh,ri,grow,ro:boss_r+p.strain_draw*grow});}
    const growMax=Math.max(...slices.map(q=>q.grow)),strain=growMax/boss_r,handleLow=tipSeat+p.screw_l+p.head_h-p.rec_d+p.bit_l+p.holder_l+p.neck;
    const access=p.lip_x-(lidTop+p.lip_h>handleLow?p.handle_r:p.holder_r),bite=major_r-pilot_r,th=major_r-root_r;
    const pilotUnderRoot=pilot_r<root_r,noBite=pilot_r>=major_r;
    return {c,major_r,root_r,pilot_r,boss_r,clear_r,rc,zf,lidTop,tipSeat,tipEnd,proud,tip,headZ,tool,cut,chipH,slices,growMax,strain,access,bite,th,
      pilotUnderRoot,noBite,walls:p.wall_t/p.nozzle,well:tipSeat-zf,chipRoom:tipEnd-(zf+chipH),floor:zf+p.plate_t,cutting};
  }
  function screw(p,d) {
    const tri=p.mode===1,rm=p.d/2,g=[];
    g.push(A.cyl(.4,d.root_r,p.point,0,0,-p.screw_l));
    if(tri)g.push(lobe(d.root_r-p.lobe,p.lobe,p.screw_l-p.point,-p.screw_l+p.point));else g.push(A.cyl(d.root_r,d.root_r,p.screw_l-p.point,0,0,-p.screw_l+p.point));
    let i=0;for(let z=-p.screw_l+p.point;z+p.pitch*p.fill<=-.3;z+=p.pitch,i++){
      const hi=p.mode!==3||i%2===0,R=hi?d.major_r:p.low_d/2,tw=p.pitch*(p.mode===3&&hi?.3:p.fill);
      if(tri)g.push(lobe(rm-p.lobe,p.lobe,tw,z));                                             // lobes to d/2+lobe, waist to d/2−lobe
      else if(p.mode===2&&z<-p.screw_l+p.point+p.flutes*p.pitch)g.push(arc(R,d.root_r+.001,60,360,tw,z,p));   // fluted lead: a 60° chip flute
      else g.push(A.cyl(d.root_r,R,tw/2,0,0,z),A.cyl(R,d.root_r,tw/2,0,0,z+tw/2));}
    g.push(A.cyl(p.head_r,p.head_r,p.head_h-p.rec_d),ring(p.head_r,p.rec_r,p.rec_d,p.head_h-p.rec_d,p),ring(p.head_r,p.rec_r,p.rec_d,p.head_h-p.rec_d,p).rotateZ(Math.PI));
    return g;
  }
  function pieces(p,d) {
    const host=[slab(p.plate_x0,p.plate_x0+p.plate_l,p.plate_half,p.plate_t,-p.plate_t,0,p),disc(d.boss_r,d.zf,0,p),...d.slices.map(q=>ring(d.boss_r,q.ri,q.h,q.za,p))];
    const disp=d.slices.filter(q=>q.ro>d.boss_r+1e-6).map(q=>ring(q.ro,d.boss_r,q.h,q.za,p));
    if(d.chipH>1e-3)disp.push(disc(d.rc,d.chipH,d.zf,p));
    if(!disp.length)disp.push(ring(d.boss_r+.03,d.boss_r,1,p.boss_h-1,p));                    // nothing displaced yet: a 0.03 mm placeholder shell
    return [
      {part:1,tag:'host / sectioned boss on a plate, blind pilot, bore opening behind the point',at:[0,0,0],explode:[0,0,0],geos:host},
      {part:2,tag:'screw / '+['thread former','trilobular former','Type F cutter','high-low'][p.mode]+', pan head, display flanks',at:[0,0,d.headZ],stage:1,jump:true,explode:[0,0,2*p.ex],geos:screw(p,d)},
      {part:3,tag:'driver / T10 or PH1 bit, quarter-inch holder, handle stub',at:[0,0,d.tool],stage:0,explode:[0,0,3*p.ex],geos:[
        A.cyl(p.bit_r,p.bit_r,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l),A.cyl(p.holder_r,p.handle_r,p.neck,0,0,p.bit_l+p.holder_l),
        A.cyl(p.handle_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.holder_l+p.neck)]},
      {part:4,tag:'lid / sectioned lid with clearance hole and rim, clamped to the boss top',at:[0,0,0],stage:2,explode:[0,0,p.ex],geos:[
        slab(p.lid_x0,p.lid_x0+p.lid_l,p.lid_half,p.lid_t,p.boss_h,d.clear_r,p),A.cube(p.lip_t,p.lid_half,p.lip_h,p.lip_x,0,p.boss_h+p.lid_t)]},
      {part:5,tag:'displaced / host material the screw moved: hoop bulge or chips on the floor',at:[0,0,0],stage:3,explode:[0,p.ex,0],geos:disp}];
  }
  function elevation(svg,p,d) {
    const k=3.2,X=x=>110+k*x,Z=z=>245-k*z,r=(x,z,w,h,t)=>w>1e-6&&h>1e-6?`<rect x="${X(x)}" y="${Z(z+h)}" width="${k*w}" height="${k*h}" fill="var(${t})"/>`:'';
    const prof=(pts,z,t)=>`<polygon points="${pts.concat(pts.slice().reverse().map(q=>[-q[0],q[1]])).map(q=>`${X(q[0])},${Z(z+q[1])}`).join(' ')}" fill="var(${t})"/>`;
    let s=r(p.plate_x0,-p.plate_t,p.plate_l,p.plate_t,'--p3')+r(-d.boss_r,0,2*d.boss_r,d.zf,'--p3');
    for(const q of d.slices)s+=r(-d.boss_r,q.za,d.boss_r-q.ri,q.h,'--p3')+r(q.ri,q.za,d.boss_r-q.ri,q.h,'--p3')+(q.ro>d.boss_r?r(-q.ro,q.za,q.ro-d.boss_r,q.h,'--p7')+r(d.boss_r,q.za,q.ro-d.boss_r,q.h,'--p7'):'');
    if(d.chipH>1e-3)s+=r(-d.rc,d.zf,2*d.rc,d.chipH,'--p7');
    s+=r(p.lid_x0,p.boss_h,-d.clear_r-p.lid_x0,p.lid_t,'--p6')+r(d.clear_r,p.boss_h,p.lid_x0+p.lid_l-d.clear_r,p.lid_t,'--p6')+r(p.lip_x,d.lidTop,p.lip_t,p.lip_h,'--p6');
    const sp=[[0,-p.screw_l],[d.root_r,-p.screw_l+p.point]];let i=0;
    for(let z=-p.screw_l+p.point;z+p.pitch*p.fill<=-.3;z+=p.pitch,i++){const hi=p.mode!==3||i%2===0,R=hi?d.major_r:p.low_d/2,tw=p.pitch*(p.mode===3&&hi?.3:p.fill);sp.push([d.root_r,z],[R,z+tw/2],[d.root_r,z+tw]);}
    sp.push([d.root_r,0],[p.head_r,0],[p.head_r,p.head_h],[p.rec_r,p.head_h],[p.rec_r,p.head_h-p.rec_d],[0,p.head_h-p.rec_d]);
    s+=prof(sp,d.headZ,'--p4');
    s+=prof([[0,0],[p.bit_r,0],[p.bit_r,p.bit_l],[p.holder_r,p.bit_l],[p.holder_r,p.bit_l+p.holder_l],[p.handle_r,p.bit_l+p.holder_l+p.neck],[p.handle_r,p.bit_l+p.holder_l+p.neck+p.handle_l],[0,p.bit_l+p.holder_l+p.neck+p.handle_l]],d.tool,'--p5');
    const ex=250,ey=200,ek=8,circ=(R)=>`M${ex+ek*R},${ey} a${ek*R},${ek*R} 0 1 0 ${-2*ek*R},0 a${ek*R},${ek*R} 0 1 0 ${2*ek*R},0`;   // end view inset: boss ring, then the screw section
    const sec=p.mode===1?lobePts(p.d/2-p.lobe,p.lobe,48).map(q=>`${ex+ek*q[0]},${ey-ek*q[1]}`).join(' '):null;
    s+=`<path d="${circ(d.boss_r)} ${circ(d.pilot_r)}" fill-rule="evenodd" fill="var(--p3)"/>`+(sec?`<polygon points="${sec}" fill="var(--p4)"/>`:`<path d="${circ(d.major_r)}" fill="var(--p4)"/>`);
    svg.innerHTML=s+`<text x="8" y="18">+Z ↑ tension · driver comes down · section at y = 0 · end view right</text><text x="8" y="262">${d.cutting?'Chips '+d.chipH.toFixed(1)+' mm in a '+d.well.toFixed(1)+' mm well':'Hoop '+(100*d.strain).toFixed(1)+' % strain, drawn ×'+p.strain_draw}${d.proud>.01?' · JAMS, head '+d.proud.toFixed(1)+' mm proud':''}</text>`;
  }
  const NAME=['F1-10 thread former (DELTA PT-type)','F1-11 trilobular former (PLASTITE-type)','F1-12 cutting screw (Type F-type)','F1-13 high-low (Hi-Lo-type)'];
  Atlas.run({title:'Thread-forming and thread-cutting screws in a boss',eyebrow:'design-library / fasteners / thread-forming-screw',
    blurb:'A lid screwed to a printed boss with a plain pilot. Four screws that make their own thread: a 30° former, a trilobular former, a Type F cutter, a high-low. Where the material goes is drawn.',
    meta:[['Rows','F1-10 · F1-11 · F1-12 · F1-13'],['Nominal','~3 mm; thread profiles are display numbers ⚠'],['Pilot presets','⚠ from memory of the makers\' tables, unverified'],['Torque / pull-out','unknown']],
    how:['Service runs the install: the lid is on and the screw started in the pilot at s = 0; the driver seats, the screw drives while the pilot opens to the screw envelope behind the point, the driver lifts. Explode is separate. Section at the axis; the inset is the end view — pick the trilobular screw to see the three lobes in the round pilot.',
      'Formers and the high-low remove nothing: the material between pilot and major diameter is pushed into the wall, and the wall grows. The bulge is that volume put on the outside of the boss, drawn ten times life; the readout gives the true hoop strain. The trilobular screw displaces less than a round screw of its lobe diameter and leaves the between-lobe gaps for the plastic to relax into. The cutter removes the same annulus as chips; half are drawn packed on the hole floor and the rest are assumed to ride the flutes.',
      'The pilot slider is the design decision. Below the root diameter the shank itself has to displace material — that is the hoop split and the cracking. On the cutter a small pilot makes chips faster than the well can hold, the screw jams on them and the head stands proud. On the high-low a large pilot leaves the high thread biting under half its height: a helix that thin wears on the first service. The threshold at which any printed boss actually splits has not been measured.',
      'Print the boss axis up so the hoop is continuous perimeters, and give it two walls on the nozzle from the major diameter, not from the pilot. The makers publish pilot tables per plastic; none is cited here, so the presets are marked and the slider does the work.',
      'Boss --p3 Overture red PETG; screw --p4 Overture white PETG; driver --p5 Overture green PETG; lid --p6 Anycubic clear PETG; displaced material --p7 Anycubic grey PETG. Host, lid and the moved material are cut at the axis so the pilot opening and the bulge or chips are visible.'],
    public:{title:'Screws that make their own thread',eyebrow:'Moraine Works / fasteners / thread-forming screw',
      blurb:'Former, trilobular, cutter, high-low: four screws into the same printed boss, and what each one does to the wall.',
      meta:[['Nominal','about 3 mm; profiles are illustrative'],['Pilot sizes','presets are unverified; the slider is the decision'],['Strength','unmeasured']],
      how:['Service runs the install: the driver seats, the screw drives into the pilot, the driver lifts. The section shows the pilot opening to the screw behind its point.',
        'Forming screws push the wall material aside and the boss swells; the bulge is drawn at ten times life and the readout gives the real strain. The cutting screw turns the same material into chips that pack under the point.',
        'Drag the pilot: too small and the shank itself has to displace material (split, cracking) or the chips fill the well and the screw jams with its head proud; too large and the high-low\'s helix is a sliver that wears out.',
        'The end-view inset shows the trilobular screw\'s three lobes in a round hole. No split threshold or torque has been measured on a printed boss.']},
    params:P,controls:[{key:'s',label:'Service / install',min:0,max:1,step:.01,affects:'all',note:'0 lid on, screw started; 0–.3 driver seats; .3–.8 screw drives, wall bulges or chips pack; .8–1 driver lifts.'},
      {type:'choice',key:'row',label:'Screw',affects:'all',note:'Each preset brings its own thread profile and a pilot ⚠ from memory of the maker\'s table.',options:[
        {label:NAME[0],set:{mode:0,root_d:2.2,pitch:1,fill:.5,lobe:0,flutes:0,pilot_d:2.4}},{label:NAME[1],set:{mode:1,root_d:2.2,pitch:1,fill:.5,lobe:.15,flutes:0,pilot_d:2.4}},
        {label:NAME[2],set:{mode:2,root_d:2.46,pitch:.8,fill:.5,lobe:0,flutes:2,pilot_d:2.5}},{label:NAME[3],set:{mode:3,root_d:2,pitch:1.2,fill:.5,lobe:0,flutes:0,pilot_d:2.3}}]},
      {key:'pilot_d',label:'Pilot diameter',min:1.8,max:3.2,step:.05,unit:' mm',affects:'all',note:'Dimension: what the screw has to displace or cut. Under the root it splits; at the major there is nothing to bite.'},
      {key:'wall_t',label:'Boss wall',min:.6,max:5,step:.1,unit:' mm',affects:'all',note:'Dimension: wall from the major diameter outward, counted in nozzle walls; the hoop that takes the strain.'},
      {key:'hole_depth',label:'Pilot depth',min:5,max:9,step:.5,unit:' mm',affects:'all',note:'Dimension: the surplus below the screw tip is the chip well on the cutter.'},
      {key:'lip_x',label:'Lid rim offset',min:5,max:12,step:.5,unit:' mm',affects:'all',note:'Dimension: the Ø14 driver handle has to clear the rim.'}],derive,
    readouts:(p,d)=>[['Driver access',d.access<=0?'BLOCKED by the lid rim (driver handle)':d.access.toFixed(1)+' mm, driver handle to the lid rim',d.access<3?'warn':'ok'],
      ['Pilot',d.pilotUnderRoot?'Ø'+p.pilot_d.toFixed(2)+' is under the root Ø'+p.root_d.toFixed(2)+': the shank itself must displace — '+(d.cutting?'jam':p.mode===1?'displacement cracking':'hoop split')
        :d.noBite?'Ø'+p.pilot_d.toFixed(2)+' is not under the major Ø'+(2*d.major_r).toFixed(2)+': nothing to bite':'Ø'+p.pilot_d.toFixed(2)+' = '+(p.pilot_d/p.d).toFixed(2)+'·d; bite '+d.bite.toFixed(2)+' of a '+d.th.toFixed(2)+' mm thread ⚠ maker\'s rule not cited',d.pilotUnderRoot||d.noBite?'warn':'ok'],
      d.cutting?['Chips',d.chipH.toFixed(1)+' mm packed of a '+d.well.toFixed(1)+' mm well at ×'+p.fluff+', half ahead of the point (modelling choice); '+(d.proud>.01?'JAMS — head '+d.proud.toFixed(1)+' mm proud':d.chipRoom.toFixed(1)+' mm to spare'),d.proud>.01?'warn':'ok']
        :['Hoop',(100*d.strain).toFixed(1)+' % strain, '+d.growMax.toFixed(2)+' mm outer growth, volume-conserving, drawn ×'+p.strain_draw+(p.mode===1?' (lobes displace less than a round screw)':'')+'; split threshold unknown','ok'],
      p.mode===3?['Helix','high thread bites '+d.bite.toFixed(2)+' of '+d.th.toFixed(2)+' mm ('+(100*d.bite/d.th).toFixed(0)+' %); low crest Ø'+p.low_d+' '+(p.low_d/2>d.pilot_r?'bites':'does not reach the wall'),d.bite<.5*d.th?'warn':'ok']
        :['Flank',['30° flank (former)','48° flank on three lobes','60° flank, 2 fluted lead threads','30° high / blunt low crests'][p.mode]+' — drawn as display teeth, not the true angle','ok'],
      ['Boss wall',d.walls.toFixed(1)+' walls on '+p.nozzle+' ('+(p.wall_t/.6).toFixed(1)+' on 0.6) from the major Ø',d.walls<2?'warn':'ok'],
      ['Seat',d.proud>.01?'head '+d.proud.toFixed(1)+' mm proud of the lid':'head on the lid, lid on the boss top; clearance hole Ø'+(2*d.clear_r).toFixed(2),d.proud>.01?'warn':'ok'],
      ['Floor',d.floor.toFixed(1)+' mm under the pilot floor','ok']],
    works:{touch:[{a:'screw',b:'lid',s:1},{a:'screw',b:'host',s:1},['lid','host'],{a:'displaced',b:'host',s:1}],moves:['driver','screw'],stays:['lid']},
    parts:[{n:1,name:'Sectioned boss and plate',tok:'--p3'},{n:2,name:'Self-threading screw, pan head',tok:'--p4'},{n:3,name:'Driver envelope',tok:'--p5'},
      {n:4,name:'Sectioned lid with rim',tok:'--p6'},{n:5,name:'Displaced host material (bulge or chips)',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[0,0,14],span:56,theta:-1.9,phi:1.3},elevation,elevationBox:'0 0 330 272'});
})();
