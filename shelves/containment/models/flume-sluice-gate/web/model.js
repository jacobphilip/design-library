// C6-25 — sluice gate in a flume's end; Peirce Mill's overshot flume (HABS DC-22 sheet 15, c. 1969) and Evans 1795 art. 73's mill gate.
// WET upstream flume → under the board → DRY lip over the wheel; the board's bottom edge on the sill cuts the one path.
// The head pushes the board DOWNSTREAM (+Y) onto the grooves' downstream cheeks — the faces it seals on; its weight seats it on the sill.
// Lift meters the water: what passes goes under the board in proportion to its opening (Q = Cd·b·a·√(2gH)); not C7-17's stop-log.
// No gasket: wood on wood; a mill's board swells tight. Coupon scale; ⚠ every size chosen (sheet 15 draws the gate, states no size).
// W04 .4 nozzle: ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins; the trough holds water only after U1 proves W04.
// D: the trough is drafted, the grooves open to the top; the board drops in from above, side action N.
// ⚠ Chosen: 40 inner, 20 deep, 70 long, gate 50 from the inlet; groove 2.4 deep, board 3 thick in 3.4; lift 10; rod Ø3 in a 3.4 slot.
// Close lowers the board through its lift onto the sill (a rigid move: no dimension changes); clr .20 per face in the grooves.
// Sectioned on the centre line (+x half), the cut toward the viewer. ⚠ Route 1 Ø; the leak path stops at the board's upstream face when shut. Pressure: the flume's depth, ~1 ft at Peirce; untested.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    W:40,H:20,len:70,gate:50,floor:2.4,gd:2.4,back:2.4,post:9,t:3,bh:26,lift:10,bar:3,rod:1.5,ring:4,path:1};
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(p){const c=Math.max(.05,p.clr),gw=p.t+2*c,hw=p.W/2,xo=hw+p.wall,xg=xo+p.gd,xb=xg+p.back,open=p.lift*(1-p.s),
      zb=p.floor+open,zt=zb+p.bh,barZ=p.floor+p.bh+p.lift+2,G=p.gate;
    const up=[[1.5,6,p.floor+p.H*.6],[1.5,G-gw/2-1,p.floor+1.2]],through=[[1.5,G+gw/2+2,p.floor+1.2],[1.5,p.len-4,p.floor+1.2]];
    return {c,gw,hw,xo,xg,xb,open,zb,zt,barZ,G,path:open>.01?[...up,...through]:up,roads:p.wall/p.line,
      area:open*p.W,leak:open>.01?`open · ${open.toFixed(1)} mm under the board`:'cut at the sill · 1 barrier (the board\'s bottom edge)'};}
  function seg(a,b,r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);
    return A.cyl(r,r,L,0,0,0,12).rotateX(-Math.acos(d[2]/L)).rotateZ(Math.atan2(-d[0],d[1])).translate(...a);}
  function pieces(p,d){const {c,gw,hw,xo,xg,xb,zb,zt,barZ,G}=d,zt0=p.floor+p.H,pw=p.post/2,body=[box(0,0,0,xo,p.len,p.floor)];   // SECTIONED on the flume's centre line (the teaching pose): the +x half
    for(const k of [1]){const X=(a,b)=>k<0?[-b,-a]:[a,b];
      const [w0,w1]=X(hw,xo);body.push(box(w0,0,p.floor,w1,G-pw,zt0),box(w0,G+pw,p.floor,w1,p.len,zt0));      // the side walls, broken at the post
      const [c0,c1]=X(hw,xg);body.push(box(c0,G-pw,p.floor,c1,G-gw/2,barZ),box(c0,G+gw/2,p.floor,c1,G+pw,barZ));   // the post's cheeks: the groove between
      const [b0,b1]=X(xg,xb);body.push(box(b0,G-pw,0,b1,G+pw,barZ));}                                             // the groove's back
    const r=p.rod+c;body.push(box(r,G-pw,barZ,xb,G+pw,barZ+p.bar));             // the head bar, slotted for the rod
    const board=box(0,G-p.t/2,zb,xg-c,G+p.t/2,zt);
    const rodTop=barZ+p.bar+6+p.lift*(1-p.s),rod=[A.cyl(p.rod,p.rod,rodTop-zt,0,G,zt,24),A.tube(p.ring,p.ring-1.2,1.6,0,G,rodTop)];
    const route=d.path.slice(1).map((b,i)=>seg(d.path[i],b,p.path/2));
    return [{part:1,tag:'body / trough, sill and the gate\'s posts and head',at:[0,0,0],explode:[0,0,0],geos:body,union:true},
      {part:2,tag:'board / the gate, lifted in its grooves',at:[0,0,0],explode:[0,0,0],geos:[board]},
      {part:4,tag:'leak path / under the board',annot:true,at:[0,0,0],explode:[0,0,0],geos:route},
      {part:5,tag:'rod / lifts the board, ring at the top',at:[0,0,0],explode:[0,0,0],geos:rod,union:true}];}
  function elevation(svg,p,d){const k=5,X=y=>(20+k*y).toFixed(1),Z=z=>(300-k*z).toFixed(1),r=(y0,z0,y1,z1,t)=>`<rect x="${X(y0)}" y="${Z(z1)}" width="${(k*(y1-y0)).toFixed(1)}" height="${(k*(z1-z0)).toFixed(1)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".5"/>`;
    let o=r(0,0,p.len,p.floor,'--p3')+r(d.G-p.post/2,0,d.G-d.gw/2,d.barZ,'--p3')+r(d.G+d.gw/2,0,d.G+p.post/2,d.barZ,'--p3')+r(d.G-p.post/2,d.barZ,d.G+p.post/2,d.barZ+p.bar,'--p3');
    o+=r(d.G-p.t/2,d.zb,d.G+p.t/2,d.zt,'--p4')+r(d.G-p.rod,d.zt,d.G+p.rod,d.barZ+p.bar+6+p.lift*(1-p.s),'--p1');
    o+=`<line x1="${X(1)}" y1="${Z(p.floor+p.H*.8)}" x2="${X(d.G-d.gw/2)}" y2="${Z(p.floor+p.H*.8)}" stroke="var(--p6)" stroke-width="2"/>`;
    // labels in the open (review 2026-10-17: they were crossed by the rod, the board and the cheeks, and one ran off the canvas): the title
    // and the WET note left of the gate's post, the leak path's state under the floor
    const t=(x,y,str)=>`<text x="${x}" y="${y}" font-size="11" fill="var(--ink)">${str}</text>`,wy=+Z(p.floor+p.H*.8);
    o+=t(8,16,'Section along the flume · the rod lifts the board ↑')+t(8,30,'Close lowers it onto the sill ↓');
    o+=t(X(1),wy-20,'WET · the head pushes the board →')+t(X(1),wy-7,'onto the downstream cheeks');
    svg.innerHTML=o+t(8,+Z(0)+18,`DRY side, right of the board · ${d.leak}`);}
  Atlas.run({title:'Sluice gate in a flume',eyebrow:'design-library / containment / flume-sluice-gate',
    blurb:'A board slides in grooves at the end of a flume; lifted, the water runs out under it in proportion to the opening, and dropped onto the sill it shuts the flume. The gate that meters water onto an overshot wheel.',
    meta:[['Row','C6-25'],['Drawn from','HABS DC-22 sheet 15 (Peirce Mill, c. 1969); Evans 1795, art. 73'],['Seal','wood on wood: the downstream cheeks and the sill']],
    how:['<b>What it is for.</b> The miller\'s control on an overshot wheel: the flume brings the water to the wheel\'s top and this board, sliding in a groove at each side, lets it out underneath. The more it is lifted, the more water and the faster the wheel (Peirce Mill\'s page sets it with its Water choice). Shut, its bottom edge on the sill holds the flume back.',
      '<b>How it goes together.</b> The trough with its sill, two posts whose cheeks form the grooves, and a head bar across their tops, slotted for the rod. The board drops into the grooves from above; the rod stands on its top and passes up through the slot to a ring the miller pulls. Close lowers the board through its lift onto the sill.',
      '<b>Which way the water pushes.</b> The head behind the board pushes it downstream, onto the grooves\' downstream cheeks: those cheeks and the sill are the seal, and the water presses the board onto them, never off. Drawn centred with 0.20 mm each side in the grooves, the board moves 0.20 mm downstream under head. Grit on the sill holds it open; a dry board shrinks and leaks at its ends; a swollen one jams.',
      '<b>Print and colours.</b> The trough on its floor (W04 walls; it holds water only after coupon U1 proves W04), the board flat, the rod lying down. Body --p3 Overture red PETG; board --p4 Overture white PETG; leak path --p6 Anycubic clear PETG (an annotation); rod --p1 Overture black PETG.',
      '<b>From the record.</b> Sheet 15 draws Peirce Mill\'s gate in its frame at the flume\'s lip, a rod and a ring above it, and states no size: every dimension here is chosen. Not C7-17\'s stop-log, which holds a fixed board for the water to go over.'],
    public:{title:'Sluice gate in a flume',eyebrow:'Moraine Works / containment / sluice gate',
      blurb:'The miller\'s control on an overshot wheel: a board lifted in grooves lets water out under it, and dropped onto the sill it shuts the flume.',
      meta:[['Drawn from','The Historic American Buildings Survey\'s drawings of Peirce Mill, 1990'],['Seal','wood on wood']],
      how:['The flume brings water to the top of the wheel and this board lets it out underneath. Lifting it lets more water through and turns the wheel faster.',
        'The board slides in a groove at each side and stands on the sill when shut. A rod from its top passes through a slotted head bar to a ring the miller pulls.',
        'The water behind the board pushes it downstream onto the faces it seals against, so the head helps it shut. Grit on the sill or a dry, shrunken board lets water past.',
        'The drawings show the gate but give no sizes, so this coupon\'s proportions are chosen; it has not been tested with water.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Lowers the board through its lift onto the sill: open (water under it) → shut. A rigid move; nothing is resized.'},
      {key:'lift',label:'Full opening',min:4,max:14,step:1,affects:'all',note:'How far the board rises at Close 0 — the opening the water runs through.'}],
    derive,readouts:(p,d)=>[['Opening',`${d.open.toFixed(1)} mm × ${p.W} mm = ${d.area.toFixed(0)} mm²`,'ok','the flow under the board goes with this area (Q = Cd·b·a·√(2gH))'],
      ['Leak path',d.leak,'ok'],['Groove fit',`${d.c.toFixed(2)} mm each face; groove ${d.gw.toFixed(1)} wide, ${p.gd} deep`,'ok'],
      ['Seal','wood on wood: the downstream cheeks and the sill; the head pushes the board onto them','ok'],
      ['Wall',`${p.wall} mm = ${d.roads.toFixed(0)} roads on 0.4 · W04`,d.roads<3?'warn':'ok'],['Pressure','the flume\'s depth: about 1 ft at Peirce Mill; untested','warn']],
    works:{touch:[{a:'board /',b:'body /',s:1},{a:'rod /',b:'board /',s:1}],moves:['board /','rod /'],stays:['body /']},
    parts:[{n:1,name:'Trough, sill, posts and head',tok:'--p3'},{n:2,name:'Gate board',tok:'--p4'},{n:4,name:'Leak path',tok:'--p6'},{n:5,name:'Lifting rod and ring',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[8,36,18],span:85,theta:-2.85,phi:1.2},elevation,elevationBox:'0 0 400 330'});
})();
