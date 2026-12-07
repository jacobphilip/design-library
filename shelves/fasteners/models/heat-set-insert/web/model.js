// F2-01..F2-05 — heat-set insert in a printed boss, sectioned on Y<0 (every piece kept on +Y); knurl and size are choices.
// Numbers: research/libraries-2026-09-24.md §B — NopSCADlib's insert table (GPLv3: its NUMBERS are used, its code never),
// cross-checked Ruthex / CNC Kitchen. Length / OD / hole Ø: M2 4.0/3.6/3.2 · M2.5 5.8/4.6/4.0 · M3 5.7/4.6/4.0 ·
// M4 8.1/6.3/5.6 · M5 9.5/7.1/6.4; hole depth = length + relief (1.5 default, a slider). Knurl trade-off, same file:
// straight = torque, helical = pull-out, diamond = balanced. Headed and tapered carry a straight knurl here — those rows are
// about the head seat (F2-04, fails by flange pull-through) and the matched taper (F2-05, fails by wedge split), not the knurl.
// Load: the bolt pulls +Z through the insert into the re-solidified plastic in the knurl valleys (--p6) — nothing else holds it.
// Tool: a soldering iron with an insert tip on +Z (pilot Ø = bore − .2, shoulder Ø = insert OD, nose Ø6.3, barrel Ø8 × 12,
// handle Ø18 continues); first: nothing. Service: 0–.15 iron swings over · .15–.35 descends and seats on the insert ·
// .35–.65 presses it flush — the interference band (--p6, hole Ø to insert OD) is consumed ahead of the knurl and its
// volume reappears in the knurl valleys and as a plug in the relief, on the face when the relief is too small ·
// .65–.9 iron lifts and swings away · .9–1 bolt comes in from +x and threads in (shank at the minor Ø; no threads drawn, no lead chamfer).
// Nozzle .4: rim 2.4 = 6 walls (4 on .6), floor 2.4 the same. Access at defaults: handle to the enclosure wall 3.7 mm (M3);
// gap < 5.3 warns, < 4.3 BLOCKED — the iron then stops on the wall top and nothing is pressed. Choice: relief 0 sends the
// excess to the face and the bolt head sits on it. Knurl drawn as 6 slices × 6 radial ribs on the half (12° rib, 18° valley),
// .35 deep; helical = ribs stepped ± per band, diamond = checkerboard. Taper: Ø.9 smaller at the foot, hole matched, and
// the hole above the melt front follows the insert that passed. ⚠ Shop: no heat gun, and the soldering-iron insert TIP is
// not recorded either — nothing here claims one is on hand. shape.js: a boss is solid around its bore. No undercut to mould.
(function () {
  const A=Atlas,PI=Math.PI,P={s:0,clr:.2,knurl:'straight',M:3,L:5.7,od:4.6,hole:4,head_r:2.75,head_h:3,relief:1.5,rim:2.4,floor:2.4,gap:8,
    kd:.35,pl:.8,nz:6,nr:6,plate_t:3,plate_x:13,plate_y:11,wall_t:2.4,wall_h:40,sh_l:4,nose_r:3.15,nose_l:4,bar_r:4,bar_l:12,hand_r:9,hand_l:14,
    park:12,side:16,bolt_park:6,bolt_side:8,ex:40};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const WORDS={straight:'straight — best torque, weakest pull-out (research §B)',helical:'opposed helical — better pull-out; the melt keys into both hands (research §B)',
    diamond:'diamond — balanced, the common choice: SPIROL, Ruthex (research §B)',headed:'headed, straight knurl — the head seats on the face; fails by flange pull-through',
    tapered:'tapered, straight knurl — the matched taper wedges in; fails by splitting the boss'};
  function arc(ro,ri,a0,a1,h,z) {                       // closed sector / annulus segment on [a0,a1] ⊂ [0,π]: a sectioned lathe that IS a closed mesh
    const n=Math.max(2,Math.ceil((a1-a0)/(PI/24))),pts=[];
    for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push([ro*Math.cos(a),ro*Math.sin(a)]);}
    if(ri>0)for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;pts.push([ri*Math.cos(a),ri*Math.sin(a)]);}else pts.push([0,0]);
    return A.extrude(A.poly(pts),h,z);
  }
  function bands(p,k) {                                 // rib and valley intervals for knurl slice k (0 = foot)
    const pitch=PI/p.nr,w=pitch*.4,half=p.nz/2;let sh=0;
    if(p.knurl==='helical')sh=k<half?k*pitch/3:-(k-half)*pitch/3; if(p.knurl==='diamond')sh=(k%2)*pitch/2;
    const ribs=[];for(let i=-1;i<=p.nr;i++){const c=(i+.5)*pitch+sh,a0=Math.max(0,c-w/2),a1=Math.min(PI,c+w/2);if(a1-a0>.02)ribs.push([a0,a1]);}
    const val=[];let a=0;for(const r of ribs){if(r[0]-a>.03)val.push([a+.01,r[0]-.01]);a=r[1];}if(PI-a>.03)val.push([a+.01,PI-.01]);
    return [ribs,val];
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),ri=p.M*.42,rod=p.od/2,rh=p.hole/2,dr=p.knurl==='tapered'?.45:0,hz=(p.L-p.pl)/p.nz,
      rodK=k=>rod-dr*(p.nz-1-k)/p.nz,rhK=k=>rh-dr*(p.nz-1-k)/p.nz,headed=p.knurl==='headed',fl=headed?1:0,fh=headed?.8:0,
      D=p.L+p.relief,T=p.plate_t+p.floor+D,R=rod+p.rim,trav=p.L-p.pl-(headed?.03:0),tipL=Math.min(3,p.L*.5),
      top0=T+p.L-p.pl+fh,zPark=top0+.02+p.park,above=p.sh_l+p.nose_l+p.bar_l,wallTop=p.plate_t+p.wall_h,
      reaches=top0-trav+.02+above<wallTop,margin=R+p.gap-(reaches?p.hand_r:p.bar_r),
      lim=margin<0?clamp(zPark-(wallTop+.05-above),0,p.park+trav):p.park+trav,
      down=Math.min(p.park*win(p.s,.15,.35)+trav*win(p.s,.35,.65),lim),zS=zPark-down*(1-win(p.s,.65,.8)),
      xS=-p.side*(1-win(p.s,0,.15)+win(p.s,.8,.9)),pressed=clamp(down-p.park,0,trav),zkb=T-pressed,top=zkb+p.L-p.pl+fh,
      Ad=PI*(rod*rod-rh*rh),Av=.6*PI*(rod*rod-(rod-p.kd)*(rod-p.kd)),Vd=Ad*pressed,Vv=Av*pressed,Vp=Math.max(0,Vd-Vv),rh0=rhK(0),
      tpNeed=Vp/(PI*rh0*rh0),tp=Math.min(tpNeed,Math.max(0,p.relief-.05)),rin=rod+fl+.05,rout=rin+1.2,
      tv=(tpNeed-tp)*rh0*rh0/(rout*rout-rin*rin),headBot=top+.02+(p.head_r>rin?tv:0),zB=headBot+p.bolt_park*(1-win(p.s,.95,1)),xB=Math.min(p.bolt_side,R+p.gap-p.head_r-.3)*(1-win(p.s,.9,.95)),
      rIns=z=>(z<zkb||z>zkb+p.L-p.pl)?0:rodK(clamp(Math.floor((z-zkb)/hz),0,p.nz-1));
    return {c,ri,rod,rh,rh0,hz,rodK,rhK,headed,D,T,R,trav,tipL,zS,xS,pressed,zkb,top,Vd,Vv,Vp,tpNeed,tp,rin,rout,tv,headBot,zB,xB,rIns,margin,
      z0:T-p.L+p.pl,rimW:p.rim/.4,floorW:p.floor/.4};
  }
  function pieces(p,d) {
    const host=[],melt=[],ins=[];
    for(let j=0;j<p.nz;j++){const z=d.z0+j*d.hz,rb=.05+Math.max(d.rodK(j),d.rIns(z+.001),d.rIns(z+d.hz-.001));
      host.push(arc(d.R,rb,0,PI,d.hz,z));const hs=clamp(d.zkb-.02-z,0,d.hz);if(hs>.02)melt.push(arc(d.rodK(j),d.rhK(j),0,PI,hs,z));}
    host.push(arc(d.R,d.rh0,0,PI,p.relief+p.pl,d.T-d.D),arc(d.R,0,0,PI,p.floor,p.plate_t),
      A.cube(p.plate_x+d.R+p.gap+p.wall_t,p.plate_y,p.plate_t,-p.plate_x,0,0),A.cube(p.wall_t,p.plate_y,p.wall_h,d.R+p.gap,0,p.plate_t));
    if(d.tp>.02)melt.push(arc(d.rh0-.03,0,0,PI,d.tp,d.T-d.D)); if(d.tv>.01)melt.push(arc(d.rout,d.rin,0,PI,d.tv,d.T));
    ins.push(arc(d.rh0-.05,d.ri,0,PI,p.pl,-p.pl)); if(d.headed)ins.push(arc(d.rod+1,d.ri,0,PI,.8,p.L-p.pl));
    for(let k=0;k<p.nz;k++){const ro=d.rodK(k),rc=ro-p.kd,z=k*d.hz,[ribs,val]=bands(p,k);ins.push(arc(rc,d.ri,0,PI,d.hz,z));
      for(const [a0,a1] of ribs)ins.push(arc(ro,rc,a0,a1,d.hz,z));
      const fz=clamp(d.T-(d.zkb+z),0,d.hz);if(fz>.02)for(const [a0,a1] of val)melt.push(arc(ro,rc+.03,a0,a1,fz,d.zkb+z));}
    return [
      {part:1,tag:'boss / host: sectioned boss on its plate, enclosure wall beside it',at:[0,0,0],explode:[0,0,0],geos:host},
      {part:2,tag:'insert / brass heat-set insert, pilot below the knurl',at:[0,0,d.zkb],stage:0,explode:[[0,0,8],[-p.ex,0,0]],geos:ins},
      {part:3,tag:'iron / soldering iron with insert tip',at:[d.xS,0,d.zS],stage:2,explode:[0,0,1.6*p.ex],geos:[
        A.cyl(d.ri-.1,d.ri-.1,d.tipL,0,0,-d.tipL),A.cyl(d.rod,d.rod,p.sh_l),A.cyl(p.nose_r,p.nose_r,p.nose_l,0,0,p.sh_l),
        A.cyl(p.bar_r,p.bar_r,p.bar_l,0,0,p.sh_l+p.nose_l),A.cyl(p.hand_r,p.hand_r,p.hand_l,0,0,p.sh_l+p.nose_l+p.bar_l)]},
      {part:4,tag:'melt / displaced boss plastic: the interference band, then the knurl valleys, the relief plug, the face',at:[0,0,0],stage:1,explode:[0,0,.6*p.ex],geos:melt},
      {part:5,tag:'bolt / socket-head bolt, shank at the minor Ø',at:[d.xB,0,d.zB],stage:2,explode:[0,0,2.2*p.ex],geos:[
        A.cyl(d.ri-.05,d.ri-.05,p.L-.6,0,0,-(p.L-.6)),A.cyl(p.head_r,p.head_r,p.head_h)]}];
  }
  function elevation(svg,p,d) {
    const r=(x,z,w,h,t)=>`<rect x="${190+4*x}" y="${232-4*(z+h)}" width="${4*w}" height="${4*h}" fill="var(${t})"/>`,rb=d.rod+.05;
    svg.innerHTML=r(-p.plate_x,0,p.plate_x+d.R+p.gap+p.wall_t,p.plate_t,'--p3')+r(d.R+p.gap,p.plate_t,p.wall_t,p.wall_h,'--p3')+
      r(-d.R,p.plate_t,d.R-d.rh0,p.floor+p.relief+p.pl,'--p3')+r(d.rh0,p.plate_t,d.R-d.rh0,p.floor+p.relief+p.pl,'--p3')+
      r(-d.R,d.z0,d.R-rb,p.L-p.pl,'--p3')+r(rb,d.z0,d.R-rb,p.L-p.pl,'--p3')+r(-d.R,p.plate_t,2*d.R,p.floor,'--p3')+
      r(-d.rod,d.z0,d.rod-d.rh,d.zkb-.02-d.z0,'--p6')+r(d.rh,d.z0,d.rod-d.rh,d.zkb-.02-d.z0,'--p6')+r(-d.rh0,d.T-d.D,2*d.rh0,d.tp,'--p6')+
      r(-d.rod,d.zkb,d.rod-d.ri,p.L-p.pl,'--p4')+r(d.ri,d.zkb,d.rod-d.ri,p.L-p.pl,'--p4')+r(-d.rh0+.05,d.zkb-p.pl,2*d.rh0-.1,p.pl,'--p4')+
      r(d.xS-d.rod,d.zS,2*d.rod,p.sh_l,'--p5')+r(d.xS-p.nose_r,d.zS+p.sh_l,2*p.nose_r,p.nose_l,'--p5')+r(d.xS-p.bar_r,d.zS+p.sh_l+p.nose_l,2*p.bar_r,p.bar_l,'--p5')+
      r(d.xB-p.head_r,d.zB,2*p.head_r,p.head_h,'--p7')+r(d.xB-d.ri+.05,d.zB-(p.L-.6),2*d.ri-.1,p.L-.6,'--p7')+
      `<text x="8" y="18">Section on the axis · iron on +Z · bolt pulls +Z</text><text x="8" y="252">Hole Ø${p.hole} × ${d.D.toFixed(1)} · insert ${p.L} × Ø${p.od} · relief ${p.relief}</text>`;
  }
  Atlas.run({title:'Heat-set insert',eyebrow:'design-library / fasteners / heat-set-insert',
    blurb:'A soldering iron presses a knurled brass insert into a printed boss; the plastic it displaces flows into the knurl and the relief below, and a bolt threads in.',
    meta:[['Rows','F2-01 straight · F2-02 opposed helical · F2-03 diamond · F2-04 headed · F2-05 tapered'],
      ['Numbers','research/libraries-2026-09-24.md §B — NopSCADlib table (numbers only, GPLv3 code never), Ruthex / CNC Kitchen'],
      ['Iron tip','one insert tip per size on a temperature-controlled iron'],['Strength','unknown — no torque or pull-out number']],
    how:['s0: the insert stands in the hole mouth on its pilot, the interference band (--p6) still solid below it, the iron parked beside the boss. The iron swings over, descends and seats its shoulder on the insert; from .35 the insert goes down and the band ahead of it is consumed.',
      'The displaced volume is π(OD² − hole²)/4 per mm pressed. Six-tenths of the knurl band is valley, so what fits there is drawn as valley fills the moment a slice is below the face; the rest is drawn as a plug at the bottom of the relief. Drag the relief to 0 and the excess comes out on the face as a ring the bolt head then sits on.',
      'Knurl choice: straight for torque, opposed helical for pull-out, diamond for both (research §B). Headed adds a Ø OD+2 flange that seats on the face; tapered is Ø.9 smaller at the foot with a matched hole, and the hole above the melt front follows the largest section that has passed.',
      'Access is the Ø18 handle against the enclosure wall: it clears by 3.7 mm at M3 with the wall 8 mm off the boss. Under 3 mm warns; when it would hit, the iron stops on the wall top and the insert is never pressed — that is what the row means by blocked.',
      'Boss --p3, insert --p4, iron --p5, displaced plastic --p6 (it is what the insert holds to), bolt --p7. Threads, the lead chamfer and the knurl pitch are not drawn to a datasheet; the knurl is a 6 × 6 stepped pattern that shows the type, not a SKU.'],
    public:{title:'Heat-set insert',eyebrow:'Moraine Works / fasteners / heat-set insert',blurb:'Where the plastic goes when a brass insert is pressed into a printed boss.',
      meta:[['Sizes','M2 – M5, published insert numbers'],['Hole','insert length + 1.5 mm relief, Ø from the table'],['Strength','unmeasured']],
      how:['Set the insert in the hole mouth, bring the iron down on it, press until flush, lift, then thread the bolt in.',
        'The plastic between the hole and the insert has to go somewhere: into the knurl valleys and into the relief under the insert. Too little relief and it comes out on the face.',
        'Straight knurl holds torque, opposed helical holds pull-out, diamond does both; a headed insert seats on the face; a tapered one wedges into a matched hole.',
        'The Ø18 handle of the iron is what hits the wall of a deep enclosure, not the tip — leave it room or the boss cannot be serviced.']},
    params:P,controls:[{key:'s',label:'Service / install',min:0,max:1,step:.01,affects:'all',note:'Iron over → down → press flush → up and away → bolt in.'},
      {type:'choice',key:'knurl',label:'Knurl / form',options:[{label:'straight',set:{knurl:'straight'}},{label:'opposed helical',set:{knurl:'helical'}},
        {label:'diamond',set:{knurl:'diamond'}},{label:'headed',set:{knurl:'headed'}},{label:'tapered',set:{knurl:'tapered'}}],affects:'all',note:'Rows F2-01 … F2-05.'},
      {type:'choice',key:'size',label:'Size',options:[{label:'M2',set:{M:2,L:4,od:3.6,hole:3.2,head_r:1.9,head_h:2}},{label:'M2.5',set:{M:2.5,L:5.8,od:4.6,hole:4,head_r:2.25,head_h:2.5}},
        {label:'M3',set:{M:3,L:5.7,od:4.6,hole:4,head_r:2.75,head_h:3}},{label:'M4',set:{M:4,L:8.1,od:6.3,hole:5.6,head_r:3.5,head_h:4}},
        {label:'M5',set:{M:5,L:9.5,od:7.1,hole:6.4,head_r:4.25,head_h:5}}],affects:'all',note:'Length / OD / hole Ø from research §B.'},
      {key:'relief',label:'Relief under the insert',min:0,max:3,step:.1,unit:' mm',affects:'all',note:'Hole depth = length + relief. Too little and the displaced plastic comes out on the face.'},
      {key:'rim',label:'Boss rim',min:1.2,max:4,step:.2,unit:' mm',affects:'all',note:'Walls counted on .4.'},
      {key:'gap',label:'Boss to enclosure wall',min:2,max:14,step:.5,unit:' mm',affects:'all',note:'The Ø18 handle is what hits the wall.'}],derive,
    readouts:(p,d)=>[['Hole','Ø'+p.hole+' × '+d.D.toFixed(1)+' deep = '+p.L+' + '+p.relief+' relief'+(d.tv>.005?' — too shallow, '+d.tv.toFixed(2)+' mm squeezes out on the face':''),d.tv>.005?'warn':'ok'],
      ['Insert','M'+p.M+' · '+p.L+' long · Ø'+p.od+' OD'+(d.headed?' + Ø'+(p.od+2).toFixed(1)+' head':'')+(p.knurl==='tapered'?' · Ø.9 smaller at the foot':''),''],
      ['Knurl',WORDS[p.knurl],''],
      ['Displaced plastic',d.Vd.toFixed(1)+' mm³ so far → '+d.Vv.toFixed(1)+' into the knurl, '+d.Vp.toFixed(1)+' into the relief ('+d.tpNeed.toFixed(2)+' mm plug)',''],
      ['Iron access',d.margin<0?'BLOCKED by the wall — the handle stops on it, nothing is pressed':d.margin.toFixed(1)+' mm, handle to the wall',d.margin<3?'warn':'ok'],
      ['Rim',p.rim+' mm = '+d.rimW.toFixed(1)+' walls on .4 ('+(p.rim/.6).toFixed(1)+' on .6)',d.rimW<2?'warn':'ok'],
      ['Floor',p.floor+' mm = '+d.floorW.toFixed(1)+' walls on .4 ('+(p.floor/.6).toFixed(1)+' on .6)',d.floorW<2?'warn':'ok'],
      ['Iron tip','one per size, on a temperature-controlled iron','']],
    works:{touch:[{a:'insert',b:'melt',s:0},{a:'iron',b:'insert',s:.5},{a:'insert',b:'boss',s:1},{a:'bolt',b:'insert',s:1},{a:'melt',b:'boss',s:1}],
      moves:['iron','insert','bolt'],stays:['boss']},
    parts:[{n:1,name:'Boss, plate and wall (sectioned)',tok:'--p3'},{n:2,name:'Brass heat-set insert',tok:'--p4'},{n:3,name:'Soldering iron, insert tip',tok:'--p5'},
      {n:4,name:'Displaced boss plastic',tok:'--p6'},{n:5,name:'Socket-head bolt',tok:'--p7'}].map(x=>({qty:1,status:'design',dims:'mm',...x})),
    pieces,view:{center:[0,4,13],span:40,theta:-1.9,phi:1.25},elevation,elevationBox:'0 0 380 260'});
})();
