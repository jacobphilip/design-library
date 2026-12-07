// F2-06 — ultrasonic insert (PEM SI, diamond knurl) in the same printed boss as heat-set-insert, sectioned on Y<0.
// Numbers: research/libraries-2026-09-24.md §B — NopSCADlib's insert table (GPLv3: NUMBERS used, code never), Ruthex /
// CNC Kitchen: M2 4.0/3.6/3.2 · M2.5 5.8/4.6/4.0 · M3 5.7/4.6/4.0 · M4 8.1/6.3/5.6 · M5 9.5/7.1/6.4 (length / OD / hole Ø);
// hole depth = length + relief. PEM SI is sold for either heat or ultrasonic installation; the geometry here is the same insert.
// Load: the bolt pulls +Z through the insert into the re-solidified plastic in the knurl (--p6); fails by interface damage (INDEX).
// Tools: an ultrasonic HORN on +Z — Ø10 titanium body with a Ø-OD nose 1.5 tall, the Ø25 converter continues 40 up — then a
// hex KEY on +Z for the socket-head bolt; first: nothing. The part sits on an anvil (--p1, the fixture — drawn as the
// prerequisite colour; it never leaves). Service: 0–.3 horn descends from park (above the wall top) · .3–.55 presses the
// insert flush, the interference band (--p6) is consumed and reappears in the knurl valleys and the relief · .55–.7 horn
// lifts · .75–.85 bolt and key come in from −x, clear of the horn · .85–.95 descend into the insert · .95–1 the key makes a quarter turn.
// Horn clearance: body Ø to the enclosure wall, 7.7 mm at defaults (M3, wall 8 off the boss); < 3 warns, < 0 BLOCKED and
// the horn stops on the wall top with nothing pressed. Horn descent: park to the insert top, a readout. The horn Ø slider
// is the trade: a wider face covers the insert better and hits the wall sooner. Nozzle .4: rim 2.4 = 6 walls (4 on .6).
// Geometry functions copied from heat-set-insert (no shared import): arc = closed sectioned lathe, bands = knurl slices.
// Knurl: 6 slices × 6 ribs, checkerboard (diamond), .35 deep; threads not drawn, socket drawn round and through the head.
// ⚠ Shop: no ultrasonic press, horn or fixture — the INDEX row says equipment blocked; nothing here claims otherwise.
// shape.js: a boss is legitimately solid around its bore. Moulding: straight boss, no undercut; the insert is post-mould.
(function () {
  const A=Atlas,PI=Math.PI,P={s:0,clr:.2,M:3,L:5.7,od:4.6,hole:4,head_r:2.75,head_h:3,af:2.5,relief:1.5,rim:2.4,floor:2.4,gap:8,horn:10,
    kd:.35,pl:.8,nz:6,nr:6,plate_t:3,plate_x:13,plate_y:11,wall_t:2.4,wall_h:26,nose_l:1.5,body_l:40,conv_r:12.5,conv_l:10,park:20,
    arm:8,bolt_park:6,anvil:6,ex:40};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function arc(ro,ri,a0,a1,h,z) {                       // closed sector / annulus segment on [a0,a1] ⊂ [0,π]
    const n=Math.max(2,Math.ceil((a1-a0)/(PI/24))),pts=[];
    for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0)for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}else pts.push([0,0]);
    return A.extrude(A.poly(pts),h,z);
  }
  function bands(p,k) {                                 // diamond knurl: checkerboard of rib / valley intervals per slice
    const pitch=PI/p.nr,w=pitch*.4,sh=(k%2)*pitch/2,ribs=[];
    for(let i=-1;i<=p.nr;i++){const c=(i+.5)*pitch+sh,a0=Math.max(0,c-w/2),a1=Math.min(PI,c+w/2);if(a1-a0>.02)ribs.push([a0,a1]);}
    const val=[];let a=0;for(const r of ribs){if(r[0]-a>.03)val.push([a+.01,r[0]-.01]);a=r[1];}if(PI-a>.03)val.push([a+.01,PI-.01]);
    return [ribs,val];
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),ri=p.M*.42,rod=p.od/2,rh=p.hole/2,rc=rod-p.kd,hz=(p.L-p.pl)/p.nz,D=p.L+p.relief,T=p.plate_t+p.floor+D,
      R=rod+p.rim,trav=p.L-p.pl,top0=T+p.L-p.pl,wallTop=p.plate_t+p.wall_h,hr=p.horn/2,zPark=Math.max(top0+.02+p.park,wallTop+1),
      margin=R+p.gap-hr,full=zPark-(top0+.02)+trav,lim=margin<0?clamp(zPark-wallTop-.05,0,full):full,
      down=Math.min((full-trav)*win(p.s,0,.3)+trav*win(p.s,.3,.55),lim),zH=zPark-down*(1-win(p.s,.55,.7)),
      pressed=clamp(down-(full-trav),0,trav),zkb=T-pressed,top=zkb+p.L-p.pl,
      Ad=PI*(rod*rod-rh*rh),Av=.6*PI*(rod*rod-rc*rc),Vd=Ad*pressed,Vv=Av*pressed,Vp=Math.max(0,Vd-Vv),
      tpNeed=Vp/(PI*rh*rh),tp=Math.min(tpNeed,Math.max(0,p.relief-.05)),rin=rod+.05,rout=rin+1.2,tv=(tpNeed-tp)*rh*rh/(rout*rout-rin*rin),
      headBot=top+.02+(p.head_r>rin?tv:0),zB=headBot+p.bolt_park*(1-win(p.s,.85,.95)),
      xB=-(hr+p.head_r+.5)*(1-win(p.s,.75,.85)),turn=-PI/2*win(p.s,.95,1),kr=p.af*.55,sr=p.af*.6;
    return {c,ri,rod,rh,rc,hz,D,T,R,trav,zPark,margin,zH,pressed,zkb,top,Vd,Vv,Vp,tpNeed,tp,rin,rout,tv,headBot,zB,xB,turn,kr,sr,
      descent:zPark-(top0+.02),z0:T-p.L+p.pl,rimW:p.rim/.4,floorW:p.floor/.4,hr};
  }
  function pieces(p,d) {
    const host=[],melt=[],ins=[arc(d.rh-.05,d.ri,0,PI,p.pl,-p.pl)];
    for(let j=0;j<p.nz;j++){const z=d.z0+j*d.hz;host.push(arc(d.R,d.rod+.05,0,PI,d.hz,z));
      const hs=clamp(d.zkb-.02-z,0,d.hz);if(hs>.02)melt.push(arc(d.rod,d.rh,0,PI,hs,z));}
    host.push(arc(d.R,d.rh,0,PI,p.relief+p.pl,d.T-d.D),arc(d.R,0,0,PI,p.floor,p.plate_t),
      A.cube(p.plate_x+d.R+p.gap+p.wall_t,p.plate_y,p.plate_t,-p.plate_x,0,0),A.cube(p.wall_t,p.plate_y,p.wall_h,d.R+p.gap,0,p.plate_t));
    if(d.tp>.02)melt.push(arc(d.rh-.03,0,0,PI,d.tp,d.T-d.D)); if(d.tv>.01)melt.push(arc(d.rout,d.rin,0,PI,d.tv,d.T));
    for(let k=0;k<p.nz;k++){const z=k*d.hz,[ribs,val]=bands(p,k);ins.push(arc(d.rc,d.ri,0,PI,d.hz,z));
      for(const [a0,a1] of ribs)ins.push(arc(d.rod,d.rc,a0,a1,d.hz,z));
      const fz=clamp(d.T-(d.zkb+z),0,d.hz);if(fz>.02)for(const [a0,a1] of val)melt.push(arc(d.rod,d.rc+.03,a0,a1,fz,d.zkb+z));}
    const keyZ=p.head_h*.4;
    return [
      {part:1,tag:'boss / host: sectioned boss on its plate, enclosure wall beside it',at:[0,0,0],explode:[0,0,0],geos:host},
      {part:2,tag:'insert / brass insert, diamond knurl, pilot below',at:[0,0,d.zkb],stage:2,explode:[[0,0,8],[-p.ex,0,0]],geos:ins},
      {part:3,tag:'horn / ultrasonic horn: nose, body, converter continues',at:[0,0,d.zH],stage:3,explode:[0,0,1.2*p.ex],geos:[
        A.cyl(d.rod,d.rod,p.nose_l,0,0,-p.nose_l),A.cyl(d.hr,d.hr,p.body_l),A.cyl(p.conv_r,p.conv_r,p.conv_l,0,0,p.body_l)]},
      {part:4,tag:'melt / displaced boss plastic: interference band, knurl valleys, relief plug, face',at:[0,0,0],stage:3,explode:[0,0,.6*p.ex],geos:melt},
      {part:5,tag:'bolt / socket-head bolt, round through-socket, shank at the minor Ø',at:[d.xB,0,d.zB],stage:1,explode:[-p.ex,0,0],geos:[
        A.cyl(d.ri-.05,d.ri-.05,p.L-.6,0,0,-(p.L-.6)),A.tube(p.head_r,d.sr,p.head_h)]},
      {part:3,tag:'key / hex key, long arm in the socket, short arm turns',at:[d.xB,0,d.zB],stage:0,explode:[[0,0,6],[-p.ex,0,0]],geos:[
        A.cyl(d.kr,d.kr,p.arm+keyZ,0,0,keyZ).rotateZ(d.turn),A.cyl(d.kr,d.kr,12).rotateY(-PI/2).translate(0,0,keyZ+p.arm+d.kr).rotateZ(d.turn)]},
      {part:6,tag:'anvil / fixture under the plate',at:[0,0,0],stage:0,explode:[0,0,-.5*p.ex],geos:[
        A.cube(p.plate_x+d.R+p.gap+p.wall_t,p.plate_y,p.anvil,-p.plate_x,0,-p.anvil-.02)]}];
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${190+4*x}" y="${232-4*(z+h)}" width="${4*w}" height="${4*h}" fill="var(${t})"/>`,rb=d.rod+.05,W=p.plate_x+d.R+p.gap+p.wall_t;
    svg.innerHTML=r(-p.plate_x,-p.anvil-.02,W,p.anvil,'--p1')+r(-p.plate_x,0,W,p.plate_t,'--p3')+r(d.R+p.gap,p.plate_t,p.wall_t,p.wall_h,'--p3')+
      r(-d.R,p.plate_t,d.R-d.rh,p.floor+p.relief+p.pl,'--p3')+r(d.rh,p.plate_t,d.R-d.rh,p.floor+p.relief+p.pl,'--p3')+
      r(-d.R,d.z0,d.R-rb,p.L-p.pl,'--p3')+r(rb,d.z0,d.R-rb,p.L-p.pl,'--p3')+r(-d.R,p.plate_t,2*d.R,p.floor,'--p3')+
      r(-d.rod,d.z0,d.rod-d.rh,d.zkb-.02-d.z0,'--p6')+r(d.rh,d.z0,d.rod-d.rh,d.zkb-.02-d.z0,'--p6')+r(-d.rh,d.T-d.D,2*d.rh,d.tp,'--p6')+
      r(-d.rod,d.zkb,d.rod-d.ri,p.L-p.pl,'--p4')+r(d.ri,d.zkb,d.rod-d.ri,p.L-p.pl,'--p4')+
      r(-d.rod,d.zH-p.nose_l,2*d.rod,p.nose_l,'--p5')+r(-d.hr,d.zH,2*d.hr,p.body_l,'--p5')+
      r(d.xB-p.head_r,d.zB,2*p.head_r,p.head_h,'--p7')+r(d.xB-d.ri+.05,d.zB-(p.L-.6),2*d.ri-.1,p.L-.6,'--p7')+r(d.xB-d.kr,d.zB+p.head_h*.4,2*d.kr,p.arm,'--p5')+
      `<text x="8" y="18">Section on the axis · horn then key on +Z · bolt pulls +Z</text><text x="8" y="252">Hole Ø${p.hole} × ${d.D.toFixed(1)} · horn Ø${p.horn} · descent ${d.descent.toFixed(1)}</text>`;
  }
  Atlas.run({title:'Ultrasonic insert',eyebrow:'design-library / fasteners / ultrasonic-insert',
    blurb:'An ultrasonic horn presses a knurled insert into a printed boss on an anvil; the displaced plastic goes into the knurl and the relief, then a hex key seats the bolt.',
    meta:[['Row','F2-06 · PEM SI'],['Numbers','research/libraries-2026-09-24.md §B — NopSCADlib table (numbers only, GPLv3 code never), Ruthex / CNC Kitchen'],
      ['Equipment','⚠ ultrasonic press, horn and fixture: specialist equipment, not a hand tool'],['Strength','unknown']],
    how:['The same boss, insert and relief as heat-set-insert; only the tool differs. The horn parks above the enclosure wall, descends on +Z and its Ø-OD nose seats on the insert; friction heat melts the interference band ahead of the knurl and the volume reappears in the knurl valleys and as a plug in the relief.',
      'Horn clearance is the horn body against the enclosure wall — 7.7 mm at defaults. Widen the horn or close the wall and it warns under 3 mm; when the horn would hit, it stops on the wall top and nothing is pressed. Horn descent is the stroke from park to the insert top.',
      'After the horn lifts, the bolt and its hex key come in from −x (parked beyond the horn body), drop into the insert, and the key makes a visible quarter turn. The socket is drawn round and through the head; no threads.',
      'Boss --p3, insert --p4, horn and key --p5, displaced plastic --p6, bolt --p7, anvil --p1. Volumes are full-revolution numbers; the knurl is a checkerboard that shows a diamond knurl, not a SKU.'],
    public:{title:'Ultrasonic insert',eyebrow:'Moraine Works / fasteners / ultrasonic insert',blurb:'The same insert as heat-set, pressed by a horn on a fixture instead of an iron in a hand.',
      meta:[['Sizes','M2 – M5, published insert numbers'],['Hole','insert length + 1.5 mm relief'],['Strength','unmeasured']],
      how:['The part sits on an anvil; the horn comes straight down, seats on the insert and presses it flush; the plastic it displaces fills the knurl and the relief.',
        'The horn body is wider than the insert, so the wall of a deep enclosure is what stops it — that is horn clearance.',
        'Then a hex key drops the bolt in and turns it. The equipment is a press, not a hand tool.']},
    params:P,controls:[{key:'s',label:'Service / install',min:0,max:1,step:.01,affects:'all',note:'Horn down → press flush → up · bolt and key in → quarter turn.'},
      {type:'choice',key:'size',label:'Size',options:[{label:'M2',set:{M:2,L:4,od:3.6,hole:3.2,head_r:1.9,head_h:2,af:1.5}},{label:'M2.5',set:{M:2.5,L:5.8,od:4.6,hole:4,head_r:2.25,head_h:2.5,af:2}},
        {label:'M3',set:{M:3,L:5.7,od:4.6,hole:4,head_r:2.75,head_h:3,af:2.5}},{label:'M4',set:{M:4,L:8.1,od:6.3,hole:5.6,head_r:3.5,head_h:4,af:3}},
        {label:'M5',set:{M:5,L:9.5,od:7.1,hole:6.4,head_r:4.25,head_h:5,af:4}}],affects:'all',note:'Length / OD / hole Ø from research §B.'},
      {key:'horn',label:'Horn body Ø',min:8,max:16,step:.5,unit:' mm',affects:'all',note:'Wider covers the insert better and hits the wall sooner.'},
      {key:'relief',label:'Relief under the insert',min:0,max:3,step:.1,unit:' mm',affects:'all',note:'Too little and the displaced plastic comes out on the face.'},
      {key:'rim',label:'Boss rim',min:1.2,max:4,step:.2,unit:' mm',affects:'all'},
      {key:'gap',label:'Boss to enclosure wall',min:2,max:14,step:.5,unit:' mm',affects:'all',note:'The horn body is what hits the wall.'}],derive,
    readouts:(p,d)=>[['Hole','Ø'+p.hole+' × '+d.D.toFixed(1)+' deep = '+p.L+' + '+p.relief+' relief'+(d.tv>.005?' — too shallow, '+d.tv.toFixed(2)+' mm squeezes out on the face':''),d.tv>.005?'warn':'ok'],
      ['Insert','M'+p.M+' · '+p.L+' long · Ø'+p.od+' OD · diamond knurl (balanced torque and pull-out, research §B)',''],
      ['Horn clearance',d.margin<0?'BLOCKED by the wall — the horn stops on it, nothing is pressed':d.margin.toFixed(1)+' mm, horn body to the wall',d.margin<3?'warn':'ok'],
      ['Horn descent',d.descent.toFixed(1)+' mm from park to the insert top, then '+d.trav.toFixed(1)+' pressing',''],
      ['Displaced plastic',d.Vd.toFixed(1)+' mm³ so far → '+d.Vv.toFixed(1)+' into the knurl, '+d.Vp.toFixed(1)+' into the relief ('+d.tpNeed.toFixed(2)+' mm plug)',''],
      ['Rim',p.rim+' mm = '+d.rimW.toFixed(1)+' walls on .4 ('+(p.rim/.6).toFixed(1)+' on .6)',d.rimW<2?'warn':'ok'],
      ['Floor',p.floor+' mm = '+d.floorW.toFixed(1)+' walls on .4',d.floorW<2?'warn':'ok'],
      ['Equipment','ultrasonic press, horn, fixture — specialist equipment','']],
    works:{touch:[{a:'insert',b:'melt',s:0},{a:'horn',b:'insert',s:.5},{a:'insert',b:'boss',s:1},{a:'bolt',b:'insert',s:1},{a:'key',b:'bolt',s:1},['boss','anvil']],
      moves:['horn','insert','bolt','key'],stays:['boss','anvil']},
    parts:[{n:1,name:'Boss, plate and wall (sectioned)',tok:'--p3'},{n:2,name:'Brass insert, diamond knurl',tok:'--p4'},{n:3,name:'Ultrasonic horn and hex key',tok:'--p5',qty:2},
      {n:4,name:'Displaced boss plastic',tok:'--p6'},{n:5,name:'Socket-head bolt',tok:'--p7'},{n:6,name:'Anvil / fixture',tok:'--p1'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[0,4,14],span:44,theta:-1.9,phi:1.25},elevation,elevationBox:'0 0 380 260'});
})();
