// A4-33 · Log purlin laid in a log gable ⚠ name: the Nordic purlin roof (fi. orsi, se. ås: unverified). No HABS source; regional
// practice from NRHP 90000499 (Aho Farm, St. Louis County MN, 1902–07: "two purlins and a ridgepole"), and the log gables of NRHP
// 78000128 (Matt Johnson Log House, 1898: "walls are log to the roofline"). Built for assemblies/finnish-log-house.
// The gable wall's logs run across the gable; the purlin runs through the gable at right angles, laid in one course: the gable logs of
// that course butt its two sides, the course above lies on it. Its underside is notched up over the gable log below for the wall's
// thickness, so the notch's two shoulders hug that log's faces: the purlin cannot slide along its length, and the gable logs, wedged
// between purlins and pinned by the weight above, cannot fall outward. Load −z (the roof on the purlin) bears on the notch seat, the log
// below. Defaults: course 24, wall 16, cog 4; gaps .20 at every face. Explode: the course above lifts, the purlin lifts off its seat
// (+z: it was dropped in as the gable went up), the butted logs lift; the log below stays. Dimension controls rebuild.
(function () {
  const A=Atlas,P={t:16,h:24,pw:16,cog:4,gl:40,po:24,pi:36,clr:.2,open:0};
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const c=P.clr,t=P.t,h=P.h,pw=P.pw,cg=P.cog;
    // the gable wall: x ∈ [0,t] (its outer face x=0), its logs along y; the purlin along x at y ∈ [−pw/2, pw/2]
    return {c,t,h,pw,cg,z0:h,z1:2*h,ok:cg<h/2&&cg>0,left:h-cg};}
  function pieces(P,D){const {c,t,h,pw,cg,z0,z1}=D,o=P.open,L=pw/2+c+P.gl,y0=-pw/2,y1=pw/2,out=[];
    // log below: whole, under the purlin's notch; the cog shoulders bear on its two faces
    out.push({part:1,tag:'gable log below',geos:[box(0,-L,0,t,L,z0-c/2)],at:[0,0,0],stage:3,explode:[0,0,0]});
    // the purlin: through the wall at the course's full height, hanging cog below the course line outside and inside the wall
    out.push({part:2,tag:'purlin',geos:[box(-P.po,y0,z0-c/2-cg,-c,y1,z1-c/2),box(-c,y0,z0+c/2,t+c,y1,z1-c/2),box(t+c,y0,z0-c/2-cg,t+c+P.pi,y1,z1-c/2)],
      at:[0,0,o],stage:1,explode:[0,0,h*2.2]});
    // its course: two gable logs butted to the purlin's sides
    out.push({part:1,tag:'gable log, course of the purlin, south',geos:[box(0,-L,z0+c/2,t,y0-c,z1-c/2)],at:[0,0,o],stage:2,explode:[0,0,h*1.1]});
    out.push({part:1,tag:'gable log, course of the purlin, north',geos:[box(0,y1+c,z0+c/2,t,L,z1-c/2)],at:[0,0,o],stage:2,explode:[0,0,h*1.1]});
    out.push({part:3,tag:'gable log above',geos:[box(0,-L,z1+c/2,t,L,z1+h)],at:[0,0,2*o],stage:0,explode:[0,0,h*3.4]});
    return out;}
  function elevation(svg,P,D){const {c,t,h,pw,cg,z0,z1}=D,k=3,o=[],X=y=>(y*k).toFixed(1),Z=z=>(-z*k).toFixed(1),L=pw/2+P.gl;
    const R=(a,b,d,e,tok)=>o.push(`<rect x="${X(Math.min(a,d))}" y="${Z(Math.max(b,e))}" width="${(Math.abs(d-a)*k).toFixed(1)}" height="${(Math.abs(e-b)*k).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`);
    // left: the gable face (looking along the purlin); right: a section along the purlin through the wall
    R(-L,0,L,z0-c/2,'--p3');R(-L,z0+c/2,-pw/2-c,z1-c/2,'--p3');R(pw/2+c,z0+c/2,L,z1-c/2,'--p3');R(-L,z1+c/2,L,z1+h,'--p5');R(-pw/2,z0+c/2,pw/2,z1-c/2,'--p4');
    const x0=L+20;R(x0,0,x0+t,z0-c/2,'--p3');R(x0,z1+c/2,x0+t,z1+h,'--p5');
    R(x0-P.po,z0-c/2-cg,x0-c,z1-c/2,'--p4');R(x0-c,z0+c/2,x0+t+c,z1-c/2,'--p4');R(x0+t+c,z0-c/2-cg,x0+t+c+P.pi,z1-c/2,'--p4');
    o.push(`<path d="M${X(x0+t+P.pi/2)},${Z(z1+h+10)}v${(6*k).toFixed(1)}m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".5"/>`);
    o.push(`<text x="${X(-L)}" y="${Z(-8)}" font-size="7">Gable face: the purlin laid in a course · section along it: the cog over the log below</text>`);
    svg.setAttribute('viewBox',`${X(-L-6)} ${Z(z1+h+16)} ${((2*L+P.po+P.pi+t+40)*k).toFixed(0)} ${((z1+h+34)*k).toFixed(0)}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Log purlin laid in a log gable',eyebrow:'design-library / joinery / log-gable-purlin',
    blurb:'A purlin run through a gable of logs, laid in one course and notched over the log below, so it holds the gable up and the gable holds it still.',
    meta:[['Index','A4-33'],['Reference','☑ NRHP 90000499 (Aho Farm, 1902–07); the Matt Johnson Log House’s log gables'],['Interfaces','notch seat, two cog shoulders, butted sides, the course above']],
    how:['For a log house whose gables are logs to the ridge: the purlins (and the ridge purlin) span gable to gable and carry the rafters, and each gable log above the eaves is held between them. The roof’s load bears down on the notch seat.',
      'Raise the gable a course at a time. At a purlin’s course, drop the purlin into place with its notch over the log below, butt that course’s two logs to its sides, then lay the next course over all. Explode reverses it.',
      'The cog is the purlin’s underside notched up for the wall’s thickness; its two shoulders bear on the faces of the log below and stop it sliding. Keep the cog shallow (readout): it takes depth out of the purlin where it bears.',
      'No measured drawing of this joint has been found for the region. The Aho barn’s roof is stated as “two purlins and a ridgepole”; the cog is ESTIMATED from the general Nordic practice, not from a drawing.',
      'Print the logs flat; print the purlin on its side so the cog’s shoulders are vertical walls, not overhangs. In wood: saw the shoulders, chisel the seat (GAP: no chisels recorded).',
      'Gable logs --p3 Overture red PETG, purlin --p4 Overture white PETG, the course above --p5 Overture black PETG.'],
    public:{title:'Log purlin laid in a log gable',eyebrow:'Moraine Works / joinery / Log purlin laid in a log gable',
      blurb:'A purlin run through a gable of logs, laid in one of its courses and notched over the log below, so it carries the roof and holds the gable in.',
      meta:[['Reference','☑ National Register 90000499, Aho Farm, Minnesota (1902–07)'],['Interfaces','notch seat, two cog shoulders, butted sides, the course above']],
      how:['In a log house whose gables are logs right up to the ridge, the roof is carried on purlins that run from gable to gable. Each purlin passes through the gable in one of its courses, so it is built into the wall as the gable rises.',
        'The two gable logs of that course butt against the purlin’s sides, and the next course lies across the top of all three. The purlin’s underside is notched up for the thickness of the wall, so the notch’s shoulders hug the log below and the purlin cannot slide out along its length.',
        'The roof bears down through the purlin onto the log below; the gable logs, held between purlins and pressed down by the courses above, cannot lean out.',
        'The notch depth shown is an estimate: no measured drawing of this joint in the region has been found. A Minnesota Finnish farm’s barn roof is recorded on “two purlins and a ridgepole”.',
        'Colours separate the gable logs, the purlin and the course above.']},
    params:P,controls:[
      {key:'h',label:'Course height',min:14,max:36,step:.5,unit:' mm',note:'The purlin is one course deep.',affects:'all'},
      {key:'t',label:'Wall thickness',min:10,max:24,step:.5,unit:' mm',note:'The cog’s length: the shoulders are this far apart.',affects:'all'},
      {key:'pw',label:'Purlin width',min:8,max:24,step:.5,unit:' mm',note:'The butted logs’ gap.',affects:'all'},
      {key:'cog',label:'Cog depth',min:1,max:10,step:.5,unit:' mm',note:'How far the purlin hangs below the course line either side of the wall.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap at every face.',affects:'all'},
      {key:'open',label:'Lift',min:0,max:6,step:.5,unit:' mm',note:'View only.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-186 -234 702 252',
    readouts:(P,D)=>[['Purlin depth at its seat',D.left.toFixed(1)+' of '+(D.h+D.cg).toFixed(1)+' mm',D.ok?'ok':'warn'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−z: dropped in as the gable rises']],
    works:{touch:[['purlin','gable log below'],['gable log, course of the purlin, south','purlin'],['gable log, course of the purlin, north','purlin'],['gable log above','purlin'],['gable log, course of the purlin, south','gable log below']]},
    parts:[{n:1,name:'gable logs',tok:'--p3',qty:3,status:'design'},{n:2,name:'purlin',tok:'--p4',qty:1,status:'design'},{n:3,name:'course above',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.t/2,0,D.h*1.5],span:1.6*Math.max(P.po+P.pi+D.t,2*(P.gl+D.pw)),theta:-2.3,phi:1.2})
  });
})();
