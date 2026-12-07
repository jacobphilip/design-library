// M01 / L7-01 — LEFT 0° printed boss/bore, RIGHT drafted; both always on screen.
// Radial gap + draft runout drawn × MAG (16); readout millimetres are true.
// 1° over 10 mm moves a face 0.175 mm — most of a 0.20 mm designed fit.
// Specify clearance AT the datum; the far end is a consequence, not a second number.
// Load radial → bore wall. No detent: overlapAt null, clickAt null. Side action N.
// Choice: side-on XZ longitudinal section, 6 mm deep; rear walls cannot mask the gaps.
// Both headed bosses lift; omit the lower flange that would trap each boss in its bore.
// Datum washer is sectioned on the datum face; no marker crosses the bore void.
// Far-end interference at high draft is warned and left visible. No shrink / moulder tolerance.
(function () {
  const A=Atlas,P={s:0,clr:.2,datum:1,draft:1,h:10,r:8,wall:6,mag:16,pitch:54,
    sh:5,shT:4,band:2.2,section:6,ex:28,travel:18};

  const piece=(part,tag,geos,at,explode)=>({part,tag,geos,at,explode});
  const slab=(pts,depth,y=0)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,y+depth/2,0);

  function derive(p){
    const loss=p.h*Math.tan(p.draft*Math.PI/180),vClr=p.clr*p.mag,vLoss=loss*p.mag;
    return {loss,vClr,vLoss,bottom:vClr-(p.datum?vLoss:0),top:vClr-(p.datum?0:vLoss),
      far:p.clr-loss,datum:p.datum?'TOP':'BOTTOM',lift:p.s*p.travel,overlapAt:null,clickAt:null};
  }
  function boreSection(p,d,ox,rb,rt){
    const o=p.r+p.wall+d.vClr+2;
    return [slab([[ox+rb,0],[ox+o,0],[ox+o,p.h],[ox+rt,p.h]],p.section),
      slab([[ox-o,0],[ox-rb,0],[ox-rt,p.h],[ox-o,p.h]],p.section)];
  }
  function pin(p,ox){
    return [A.cube(2*p.r,p.section,p.h+p.clr,ox-p.r,-p.section/2,0),
      A.cube(2*(p.r+p.sh),p.section,p.shT,ox-p.r-p.sh,-p.section/2,p.h+p.clr)];
  }
  function markerBounds(p,d){
    return {ri:p.datum?p.r+p.sh+p.clr+.3:p.r+d.vClr,
      ro:p.r+p.wall+d.vClr+2,z:p.datum?p.h:-p.band};
  }
  function marker(p,d,ox){
    const {ri,ro,z}=markerBounds(p,d);
    return [A.cube(ro-ri,p.section,p.band,ox-ro,-p.section/2,z),
      A.cube(ro-ri,p.section,p.band,ox+ri,-p.section/2,z)];
  }
  function pieces(p,d){
    const L=-p.pitch/2,R=p.pitch/2,u=p.r+d.vClr,o=p.r+p.wall+d.vClr+2;
    const xW=R+o+6,wedge=[A.cube(Math.max(1.2,d.vClr),8,p.h,L-o-14,-4,0)];
    if(p.datum) wedge.push(slab([[xW,0],[xW+Math.max(.8,d.vLoss),0],[xW,p.h]],8,-4));
    else wedge.push(slab([[xW,0],[xW,p.h],[xW+Math.max(.8,d.vLoss),p.h]],8,-4));
    return [piece(1,'sectioned bore housing / through-well',[...boreSection(p,d,L,u,u),...boreSection(p,d,R,p.r+d.bottom,p.r+d.top)],[0,0,0],[0,p.ex,0]),
      piece(2,'cylindrical locating boss',[...pin(p,L),...pin(p,R)],[0,0,d.lift],[0,-p.ex,0]),
      piece(3,'datum plane marker',[...marker(p,d,L),...marker(p,d,R)],[0,0,0],p.datum?[0,0,p.ex]:[0,0,-p.ex]),
      {...piece(4,'clearance / runout callout (drawn ×MAG)',wedge,[0,0,0],[0,0,p.ex]), annot:true}];
  }

  function elevation(svg,p,d){
    const k=4,ox=250,oz=190,X=x=>ox+x*k,Z=z=>oz-z*k;
    const o=p.r+p.wall+d.vClr+2,L=-p.pitch/2,R=p.pitch/2;
    const poly=(pts,tok)=>`<polygon points="${pts.map(([x,z])=>`${X(x)},${Z(z)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".45"/>`;
    const well=(cx,bot,top)=>poly([[cx-o,0],[cx-(p.r+bot),0],[cx-(p.r+top),p.h],[cx-o,p.h]],'--p3')+
      poly([[cx+(p.r+bot),0],[cx+o,0],[cx+o,p.h],[cx+(p.r+top),p.h]],'--p3');
    const boss=cx=>`<g transform="translate(0 ${-d.lift*k})">`+
      poly([[cx-p.r,0],[cx+p.r,0],[cx+p.r,p.h+p.clr],[cx-p.r,p.h+p.clr]],'--p4')+
      poly([[cx-p.r-p.sh,p.h+p.clr],[cx+p.r+p.sh,p.h+p.clr],[cx+p.r+p.sh,p.h+p.clr+p.shT],[cx-p.r-p.sh,p.h+p.clr+p.shT]],'--p4')+'</g>';
    const dim=(x1,z1,x2,z2,label,tx,tz)=>{
      const dx=X(x2)-X(x1),dy=Z(z2)-Z(z1),len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      return `<line x1="${X(x1)}" y1="${Z(z1)}" x2="${X(x2)}" y2="${Z(z2)}" stroke="var(--ink)" stroke-width="1.1"/>`+
        `<polygon points="${X(x2)},${Z(z2)} ${X(x2)-6*ux+3.2*uy},${Z(z2)-6*uy-3.2*ux} ${X(x2)-6*ux-3.2*uy},${Z(z2)-6*uy+3.2*ux}" fill="var(--ink)"/>`+
        `<text x="${X(tx)}" y="${Z(tz)}" font-size="10" fill="var(--ink)">${label}</text>`;
    };
    const {ri,ro,z}=markerBounds(p,d);
    const washer=cx=>poly([[cx-ro,z],[cx-ri,z],[cx-ri,z+p.band],[cx-ro,z+p.band]],'--p6')+
      poly([[cx+ri,z],[cx+ro,z],[cx+ro,z+p.band],[cx+ri,z+p.band]],'--p6');
    svg.innerHTML=`<text x="12" y="18" font-size="11">XZ SECTION · LEFT 0° PRINT · RIGHT DRAFTED · TAPER ×${p.mag} (deliberate)</text>`+
      well(L,d.vClr,d.vClr)+boss(L)+well(R,d.bottom,d.top)+boss(R)+
      washer(L)+washer(R)+
      dim(L+p.r,p.h/2,L+p.r+d.vClr,p.h/2,`datum ${p.clr.toFixed(2)} mm`,L+p.r+d.vClr+1,p.h/2+1.2)+
      dim(R+p.r,p.datum?0:p.h,R+p.r+Math.max(.4,p.datum?d.bottom:d.top),p.datum?0:p.h,`far ${d.far.toFixed(3)} mm`,R+p.r+3,p.datum?-2.2:p.h+2.4)+
      dim(L-o-2,0,L-o-2,p.h,`${p.h} mm`,L-o-8,p.h/2)+
      `<text x="${X(L)-24}" y="${Z(-8)}" font-size="11">0° PRINT</text>`+
      `<text x="${X(R)-60}" y="${Z(-8)}" font-size="11">DRAFTED · DATUM ${d.datum}</text>`+
      `<text x="12" y="268" font-size="10">${p.h} × tan(${p.draft}°) = ${d.loss.toFixed(3)} mm true runout · load radial → bore</text>`;
  }

  const parts=[{"n":1,"name":"Sectioned bore housing","tok":"--p3","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":2,"name":"Locating boss","tok":"--p4","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":3,"name":"Datum plane marker","tok":"--p6","qty":1,"status":"design","dims":"display coupon · mm"},
    {"n":4,"name":"Clearance / runout callout","tok":"--p7","qty":1,"status":"design","dims":"display coupon · mm"}];
  const readouts=(p,d)=>[['Clearance AT DATUM',`${d.datum}: ${p.clr.toFixed(3)} mm — stays designed`,'ok'],
    ['Far-end clearance',`${d.far.toFixed(3)} mm${d.far<0?' — INTERFERENCE':''}`,d.far<0?'warn':'ok'],
    ['True face displacement',`${d.loss.toFixed(3)} mm over ${p.h} mm  (${p.h} × tan ${p.draft}°)`,'ok'],
    ['Display scale',`Radial gap and taper drawn ×${p.mag}; numbers above are true`,'ok'],
    ['Click vs overlap','no click — by design; both null','ok']];
  Atlas.run({title:"Draft eats clearance",eyebrow:"design-library / latches / draft-eats-clearance",
    blurb:"A printed cylindrical fit changes when the bore gains draft. Specify the clearance at a datum plane.",
    meta:[["Row","L7-01 / M01"],["Status","teaching geometry; taper drawn ×16"]],
    how:["LEFT is the 0° printed boss-in-bore. RIGHT is the same pair with draft. A longitudinal section through both bosses, bores and datum washers exposes the gaps side by side; rear walls are omitted.",
      "The coloured washer sits ON the datum face. Designed clearance stays there; the far end loses h × tan(angle). 1° over 10 mm is 0.175 mm, most of a 0.20 mm fit.",
      "Radial gap and taper are drawn ×16 so a fraction of a millimetre reads as a wall. The exaggeration is deliberate; the readouts are true millimetres. No shrink or moulder tolerance is claimed.",
      "Stroke lifts both bosses out of the wells. Explode lifts the datum washer along the bore axis, off the face it marks. Print the section face down and inspect elephant foot at the datum.",
      "Housing --p3 Overture red PETG; boss --p4 Overture white PETG; datum washer --p6 Overture green PETG; callout --p7 Anycubic grey PETG."],
    public:{title:"Draft eats clearance",eyebrow:"Moraine Works / latches / draft eats clearance",
      blurb:"Draft changes the fit away from its specified datum.",
      meta:[["Row","L7-01 / M01"],["Purpose","print → mould"]],
      how:["A longitudinal section shows the cylindrical boss and bore at 0° on the left and with draft on the right. Both gaps and the sectioned datum washers are visible together.",
        "The coloured washer sits on the datum plane. Designed clearance stays there; the far end of the well changes with draft.",
        "The taper is drawn sixteen times true so the eaten gap is visible. The numbers on the drawing are the true millimetres.",
        "Stroke lifts both pins. Specify clearance at a datum, not as one number for the whole well."]},
    params:P,controls:[{type:'choice',key:'measure',label:'MEASURE FIT AT DATUM',options:[{label:'Top of bore',set:{datum:1}},{label:'Bottom of bore',set:{datum:0}}],note:'Holds the designed clearance at this plane and drafts the other end. Both wells stay in view.',affects:'all'},
      {key:'draft',label:'DRAFT ANGLE',min:0,max:3,step:.1,unit:'°',note:'0° printed baseline → drafted right-hand well. Taper drawn ×16; readout is true.',affects:'all'},
      {key:'s',label:'STROKE — lift bosses',min:0,max:1,step:.01,note:'Lift both locating bosses out of the wells along Z.',affects:'all'},
      {key:'clr',label:'Datum clearance / face',min:.05,max:.4,step:.01,unit:' mm',note:'Your designed radial fit, not a moulder tolerance.',affects:'all'}],
    derive,readouts,parts,pieces,elevation,elevationBox:"0 0 500 280",
    works:{touch:[['locating boss','bore housing']],moves:['locating boss'],stays:['bore housing','datum plane','callout']},
    view:{center:[-3,0,13],span:88,theta:-Math.PI/2,phi:Math.PI/2}
  });
})();
