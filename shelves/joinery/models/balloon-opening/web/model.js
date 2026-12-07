// A10-29 · Opening framed between full studs, header and sill nailed between them ✅ HABS DC-473 sheet 3, the axonometric projection of the
// frame (the John C. Cowing House, Peotone Township, Illinois, about 1855): the window frames set between full-length studs, a header across
// between the studs above each frame and a sill below, short studs over and under; sheet 1: "window and door frames, sashes and doors ... were
// supplied ready made". Reading it: the balloon frame's opening — no doubled jamb studs: the two studs either side run the whole height, a
// header laid flat is nailed between them at the head of the opening and a rough sill at its foot, and cripple studs carry the rest of the
// wall above and below; the ready-made frame goes in between. Load: the cripples above bear on the header, which is carried by the nails in
// the full studs.
// Defaults (mm, a coupon at 1:6): studs 7 x 17 at 67 apart, header and sill 7 x 17 laid flat, the opening 53 x 70; every face 0.20 apart.
// Explode: the cripples come away (stage 0), then the header and the sill slide out of the wall (1); the full studs stay.
(function () {
  const A=Atlas,P={st:7,sd:17,ow:53,oh:70,z0:40,H:170,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,x0=P.st+c,x1=x0+P.ow,z1=P.z0+P.oh;return {c,x0,x1,z1,ok:P.oh<P.H-2*P.st};}
  function pieces(P,D){const {c,x0,x1,z1}=D,st=P.st,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(1,'full studs',[box(0,st,0,P.sd,0,P.H),box(x1+c,x1+c+st,0,P.sd,0,P.H)],2,[0,0,0]);
    pc(2,'header',[box(x0,x1,0,P.sd,z1+c,z1+st)],1,[0,-2.5*P.sd,0]);pc(2,'rough sill',[box(x0,x1,0,P.sd,P.z0-st,P.z0-c)],1,[0,-2.5*P.sd,0]);
    const xm=(x0+x1)/2;pc(3,'cripples',[box(xm-st/2,xm+st/2,0,P.sd,z1+st+c,P.H),box(xm-st/2,xm+st/2,0,P.sd,0,P.z0-st-c)],0,[0,-1.2*P.sd,0]);
    return out;}
  function elevation(svg,P,D){const {x0,x1,z1}=D,st=P.st,o=[],r=(a,b,e,f,tok)=>o.push(`<rect x="${a}" y="${-f}" width="${e-a}" height="${f-b}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`),xm=(x0+x1)/2;
    r(0,0,st,P.H,'--p4');r(x1,0,x1+st,P.H,'--p4');r(x0,z1,x1,z1+st,'--p3');r(x0,P.z0-st,x1,P.z0,'--p3');r(xm-st/2,z1+st,xm+st/2,P.H,'--p6');r(xm-st/2,0,xm+st/2,P.z0-st,'--p6');
    o.push(`<text x="0" y="12" font-size="4.5">Face: the header and sill nailed between the full studs, cripples over and under</text>`);
    svg.setAttribute('viewBox',`-8 ${-P.H-8} ${x1+st+60} ${P.H+26}`);svg.innerHTML=o.join('');}
  const how=['In the balloon frames of the 1850s a window or door was framed as simply as the wall: the studs either side of it ran the whole height of the house, a header laid flat was nailed between them at the head of the opening and a rough sill at its foot, and short cripple studs filled the wall above and below. The ready-made window frame went in between.',
    'It is not the later doubled construction, where a second stud under each end of a doubled header carries it. The Historic American Buildings Survey’s drawing of an Illinois farmhouse of about 1855 frames its windows this way.',
    'Explode draws the cripples away, then the header and sill out of the wall; the full studs stay.'];
  Atlas.run({title:'Opening between full studs, header and sill nailed between',eyebrow:'design-library / joinery / balloon-opening',
    blurb:'A balloon frame’s window: full studs either side, a header and a rough sill nailed between them, cripples above and below.',
    meta:[['Index','A10-29'],['Reference','✅ HABS DC-473 sheet 3 (the John C. Cowing House)'],['Interfaces','header and sill end-nailed through the full studs · cripples on the header']],
    how:[...how,'Full studs --p4 Overture white PETG; header and sill --p3 Overture green PETG; cripples --p6 Anycubic translucent clear PETG.'],
    public:{title:'Opening between full studs, header and sill nailed between',eyebrow:'Moraine Works / joinery / Opening between full studs',
      blurb:'A balloon frame’s window: full studs either side, a header and a rough sill nailed between them, cripples above and below.',
      meta:[['Reference','✅ Historic American Buildings Survey DC-473, the John C. Cowing House, sheet 3'],['Interfaces','header and sill end-nailed through the full studs · cripples on the header']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-8 -178 142 204',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Opening',P.ow+' x '+P.oh+' mm',D.ok?'ok':'warn'],['Assembly order','full studs · header and sill nailed between · cripples']],
    works:{touch:[['header','full studs'],['rough sill','full studs'],['cripples','header'],['cripples','rough sill']]},
    parts:[{n:1,name:'full studs',tok:'--p4',qty:2,status:'design'},{n:2,name:'header and sill',tok:'--p3',qty:2,status:'design'},{n:3,name:'cripples',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[D.x1/2,P.sd/2,P.H/2],span:2.2*P.H,theta:-2.0,phi:1.2})});
})();
