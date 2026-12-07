// A4-35 · Joist housed flush in the top of a wall log ⚠ name unverified. Built for assemblies/finnish-log-house (the loft floor of the
// Matt Johnson Log House, NRHP 78000128, 1898, "story-and-a-half"; hewn joists exposed under the floor boards are stated for the
// Seitaniemi Housebarn, NRHP 90000771). No drawing of the detail found; ESTIMATED from general log practice.
// A hewn joist's end drops into a pocket cut into the top of a wall log from the inside face, part way through the wall, as deep as the
// joist, so the joist's top lands flush with the log's; the next course lies across both. Load −z bears on the pocket's floor; the
// pocket's cheeks stop the joist sliding sideways; the course above traps it, so it cannot lift; the wall's outer skin stays whole, and
// nothing shows outside. Defaults: wall 16, course 24, joist 10 x 16 (b x d), pocket 11 into the wall; gaps .20 at every face.
// Explode: the course above lifts, then the joist lifts out of its pocket (+z, the way it was dropped in); the wall log stays.
(function () {
  const A=Atlas,P={t:16,h:24,b:10,d:16,pd:11,len:70,jl:50,clr:.2,open:0};
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const c=P.clr,t=P.t,h=P.h;
    // the wall along x, its outer face y=0, inner y=t; the joist along +y, centred on x=0; the pocket y ∈ [t−pd, t], x ∈ ±(b/2+c), down d+c from the top
    const zt=h-c/2,zp=zt-P.d-c,skin=t-P.pd,under=zp;
    return {c,t,h,zt,zp,skin,under,ok:skin>=3&&under>=4};}
  function pieces(P,D){const {c,t,h,zt,zp}=D,o=P.open,L=P.len/2,bx=P.b/2+c,y0=t-P.pd,out=[];
    // the wall log as pieces that miss the pocket: either side, the outer skin beside it, and under it
    out.push({part:1,tag:'wall log',geos:[box(-L,0,0,-bx,t,zt),box(bx,0,0,L,t,zt),box(-bx,0,0,bx,y0,zt),box(-bx,y0,0,bx,t,zp)],at:[0,0,0],stage:2,explode:[0,0,0]});
    out.push({part:2,tag:'joist',geos:[box(-P.b/2,y0+c,zp+c,P.b/2,t+P.jl,zt)],at:[0,0,o],stage:1,explode:[0,0,P.d+10]});
    out.push({part:3,tag:'course above',geos:[box(-L,0,zt+c,L,t,zt+c+h)],at:[0,0,2*o],stage:0,explode:[0,0,P.d+h+20]});
    return out;}
  function elevation(svg,P,D){const {c,t,h,zt,zp}=D,k=4,o=[],X=v=>(v*k).toFixed(1),Z=z=>(-z*k).toFixed(1),y0=t-P.pd;
    const R=(a,b,d,e,tok)=>o.push(`<rect x="${X(Math.min(a,d))}" y="${Z(Math.max(b,e))}" width="${(Math.abs(d-a)*k).toFixed(1)}" height="${(Math.abs(e-b)*k).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`);
    // a section across the wall through the joist's centre: outer face on the left
    R(0,0,y0,zt,'--p3');R(y0,0,t,zp,'--p3');R(y0+c,zp+c,t+P.jl*.6,zt,'--p4');R(0,zt+c,t,zt+c+h,'--p5');
    o.push(`<path d="M${X(t+8)},${Z(zt+12)}v${(8*k).toFixed(1)}m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".5"/>`);
    o.push(`<text x="0" y="${Z(-6)}" font-size="6">Section through the wall: the joist flush in its pocket, the course above over both</text>`);
    svg.setAttribute('viewBox',`${X(-6)} ${Z(zt+h+10)} ${((t+P.jl*.6+16)*k).toFixed(0)} ${((zt+h+24)*k).toFixed(0)}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Joist housed flush in a wall log',eyebrow:'design-library / joinery / log-wall-joist-pocket',
    blurb:'A loft joist dropped into a pocket cut in the top of a wall log, flush with it, and trapped by the next course laid over both.',
    meta:[['Index','A4-35'],['Reference','⚠ general practice; built for the Matt Johnson Log House (NRHP 78000128)'],['Interfaces','pocket floor, two cheeks, the course above']],
    how:['For a floor or loft built into a log wall as it rises: the joist bears on the pocket’s floor, its cheeks stop it walking sideways, and the next course stops it lifting. The wall’s outer skin is left whole, so no joist end shows or lets in water.',
      'Raise the wall to the joists’ course, cut the pockets from the inside face, drop the joists in, lay the next course across. Explode lifts the course, then the joist.',
      'Cut the pocket to the joist’s TOP line so every joist lands flush whatever its depth; check the log left under the pocket and the skin left outside it (readouts).',
      'ESTIMATED: no measured drawing of the detail was found. The Seitaniemi Housebarn (Minnesota) records hewn joists exposed under the floor boards; the Matt Johnson Log House’s loft is stated, not its framing.',
      'Print the wall log on its outer face (the pocket opens up), the joist on its side. In wood, saw the cheeks and chisel the floor (GAP: no chisels recorded).',
      'Wall log --p3 Overture red PETG, joist --p4 Overture white PETG, course above --p5 Overture black PETG.'],
    public:{title:'Joist housed flush in a wall log',eyebrow:'Moraine Works / joinery / Joist housed flush in a wall log',
      blurb:'A loft joist dropped into a pocket cut in the top of a wall log, flush with it, and held down by the next course laid over both.',
      meta:[['Reference','⚠ general log-building practice; no measured drawing of the region'],['Interfaces','pocket floor, two cheeks, the course above']],
      how:['A loft in a log house is framed as the walls go up. When the wall reaches the loft’s course, a pocket is cut into the top of a log from the inside face, part way through the wall and as deep as the joist; the joist’s end drops in, flush with the log’s top.',
        'The pocket’s floor carries the joist, its cheeks keep it from moving sideways, and the next course of logs, laid across both, keeps it from lifting. The outside face of the wall stays whole, so no end grain is left out in the weather.',
        'Explode lifts the course above and then the joist out of its pocket.',
        'The proportions shown are estimates; this is general log-building practice, not a measured historic example.',
        'Colours separate the wall log, the joist and the course above.']},
    params:P,controls:[
      {key:'d',label:'Joist depth',min:6,max:20,step:.5,unit:' mm',note:'The pocket is as deep, so less log is left under it.',affects:'all'},
      {key:'b',label:'Joist width',min:4,max:20,step:.5,unit:' mm',note:'The pocket’s width.',affects:'all'},
      {key:'pd',label:'Pocket depth into the wall',min:4,max:15,step:.5,unit:' mm',note:'The joist’s bearing length; the rest is the outer skin.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap at every face of the pocket.',affects:'all'},
      {key:'open',label:'Lift',min:0,max:6,step:.5,unit:' mm',note:'View only.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-24 -232 316 288',
    readouts:(P,D)=>[['Log under the pocket',D.under.toFixed(1)+' mm',D.under>=4?'ok':'warn'],['Outer skin',D.skin.toFixed(1)+' mm',D.skin>=3?'ok':'warn'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−z: dropped into the pocket']],
    works:{touch:[['joist','wall log'],['course above','joist'],['course above','wall log']]},
    parts:[{n:1,name:'wall log',tok:'--p3',qty:1,status:'design'},{n:2,name:'joist',tok:'--p4',qty:1,status:'design'},{n:3,name:'course above',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,(D.t+P.jl)/3,D.h],span:1.3*Math.max(P.len,D.t+P.jl,2*D.h),theta:-2.2,phi:1.1})
  });
})();
