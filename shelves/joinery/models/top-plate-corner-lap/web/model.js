// A10-21 · Double top plate lapped at a corner ✅ NLMA, *House Framing Details*, 7th ed. 1929 (public domain, archive.org
// `HouseFramingDetails`), plate IX (the western frame: every wall's plate doubled) and plate VII (the balloon frame's "plate" at the corner).
// Reading it: each stud wall is capped with two 2x4 plates laid flat. At a corner the lower plate of one wall runs through to the outer
// face and the other wall's lower plate butts it; the upper plates are laid the other way — the second wall's upper plate runs through
// over the first's butt joint, the first's stops against it — so the corner is lapped and nailed down through both layers. Load: it ties
// the two walls together at the top and carries the joists or rafters over the corner on a continuous bearing.
// Defaults (mm, a coupon): plates 13 × 29 (a 2x4 at 1:3.2), studs 13 × 29; every face 0.20 apart. Explode: the upper plates lift
// (stage 0), then the lower (1); the studs stay.
(function () {
  const A=Atlas,P={t:13,d:29,run:90,h:40,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,d=P.d,t=P.t;return {c,d,t,z0:P.h,ok:P.run>2*d};}
  function pieces(P,D){const {c,d,t,z0}=D,R=P.run,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // wall A along x at y 0..d, wall B along y at x 0..d; studs under both
    pc(1,'studs',[box(0,d,0,t,0,z0-c),box(0,t,t+c,d,0,z0-c),box(R-t,R,0,d,0,z0-c),box(0,d,R-t,R,0,z0-c)],2,[0,0,0]);
    pc(2,'lower plate, wall A (through)',[box(0,R,0,d,z0,z0+t)],1,[0,0,1.6*z0]);
    pc(3,'lower plate, wall B (butts)',[box(0,d,d+c,R,z0,z0+t)],1,[0,0,1.6*z0]);
    pc(4,'upper plate, wall B (through, lapping the corner)',[box(0,d,0,R,z0+t+c,z0+2*t)],0,[0,0,2.8*z0]);
    pc(5,'upper plate, wall A (butts)',[box(d+c,R,0,d,z0+t+c,z0+2*t)],0,[0,0,2.8*z0]);
    return out;}
  function elevation(svg,P,D){const {d,t,z0}=D,R=P.run,o=[],r=(x0,y0,x1,y1,tok)=>o.push(`<rect x="${x0}" y="${-y1}" width="${x1-x0}" height="${y1-y0}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".25"/>`);
    r(0,0,R,d,'--p5');r(0,d,d,R,'--p5');r(0,0,d,R,'--p6');r(d,0,R,d,'--p4');
    o.push(`<text x="0" y="14" font-size="4">Plan: lower plates (red: wall A through), upper plates over them (clear: wall B through) — the joints cross</text>`);
    svg.setAttribute('viewBox',`-6 ${-R-6} ${R+12} ${R+30}`);svg.innerHTML=o.join('');}
  const how=['A stud wall is capped with two plates laid flat. At a corner the two layers are laid opposite ways: the lower plate of one wall runs through to the outer corner and the other wall’s lower plate butts it; the upper plate of the second wall runs through over that butt joint and the first wall’s upper plate butts it. The corner is lapped, and nails driven down through both layers tie the walls together.',
    'The 1929 lumber manufacturers’ book draws every wall of its model house with a doubled plate; its western frame carries the next floor on it, and the roof’s rafters sit on the top one.',
    'Explode lifts the upper plates, then the lower; the studs stay.'];
  Atlas.run({title:'Double top plate lapped at a corner',eyebrow:'design-library / joinery / top-plate-corner-lap',
    blurb:'Two walls’ doubled plates laid opposite ways at the corner, so each layer’s butt joint is covered by the other and the walls are tied.',
    meta:[['Index','A10-21'],['Reference','✅ NLMA, House Framing Details (1929), plates VII and IX'],['Interfaces','plates on the studs · upper plate over the lower, nailed down']],
    how:[...how,'Studs --p4 Overture white PETG; lower plates --p5 Overture red PETG and --p3 Overture green PETG; upper plates --p6 Anycubic translucent clear PETG and --p1 Anycubic translucent purple PETG. Print every plate flat.'],
    public:{title:'Double top plate lapped at a corner',eyebrow:'Moraine Works / joinery / Double top plate lapped at a corner',
      blurb:'Two walls’ doubled plates laid opposite ways at the corner, so each layer’s butt joint is covered by the other and the walls are tied.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plates VII and IX'],['Interfaces','plates on the studs · upper plate over the lower, nailed down']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-6 -96 102 120',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembly order','studs · lower plates (A through) · upper plates (B through) ↓ nailed']],
    works:{touch:[['lower plate, wall A','studs'],['lower plate, wall B','lower plate, wall A'],['upper plate, wall B','lower plate, wall A'],['upper plate, wall A','upper plate, wall B']]},
    parts:[{n:1,name:'studs',tok:'--p4',qty:4,status:'design'},{n:2,name:'lower plate A',tok:'--p5',qty:1,status:'design'},{n:3,name:'lower plate B',tok:'--p3',qty:1,status:'design'},{n:4,name:'upper plate B',tok:'--p6',qty:1,status:'design'},{n:5,name:'upper plate A',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[25,25,D.z0],span:2.4*P.run,theta:-2.3,phi:1.0})});
})();
