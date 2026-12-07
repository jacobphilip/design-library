// M87 — Living hinge; INDEX A5-18; no seed; mm.
// One continuous part: base, 20 mm long hinge line and lid 30° above the base.
// Static circular bend, not deformed geometry: web .50 thick, bend radius 3.
// Flexure intentionally violates the 2 mm wall rule and gets its own thin-web warning.
// Leaf thickness 3; web bending arc 150°; no mating clearance or separate second colour.
// clr=.20 is retained as a teaching fit reference, not a crack through the continuous web.
(function () {
  const A=Atlas,P={leaf:30,web_len:20,thick:3,web:.5,radius:3,angle:30,clr:.20,open:0};
  const rect=(x,z,w,h)=>[[x,z],[x+w,z],[x+w,z+h],[x,z+h]];
  function derive(P) {
    const bend=(180-P.angle)*Math.PI/180,r=P.radius,theta=(180-P.angle)*Math.PI/180;
    const end=[r*Math.sin(bend),r*(1-Math.cos(bend))],ri=r-P.web/2,ro=r+P.web/2;
    const strain=P.web/(2*r),gap=end[1]-P.thick*(1+Math.cos(theta))/2;
    return {bend,theta,end,ri,ro,strain,gap,arc:r*bend,good:ri>0&&gap>0&&P.web>=.4&&P.web<=.6};
  }
  function web(P,D) {
    const arc=r=>Array.from({length:25},(_,i)=>{const a=-Math.PI/2+D.bend*i/24;return [r*Math.cos(a),P.radius+r*Math.sin(a)];});
    return [...arc(D.ro),...arc(D.ri).reverse()];
  }
  const xz=(p,w)=>A.extrude(A.poly(p),w).rotateX(Math.PI/2).translate(0,w/2,0);
  function lid(P,D) {
    return rect(0,-P.thick/2,P.leaf,P.thick).map(([x,z])=>
      [D.end[0]+x*Math.cos(D.theta)-z*Math.sin(D.theta),D.end[1]+x*Math.sin(D.theta)+z*Math.cos(D.theta)]);
  }
  function pieces(P,D) {
    return [
      {part:1,tag:'base leaf',geos:[xz(rect(-P.leaf,-P.thick/2,P.leaf,P.thick),P.web_len)],at:[0,0,P.open],explode:[0,0,0]},
      {part:1,tag:'continuous thin web',geos:[xz(web(P,D),P.web_len)],at:[0,0,P.open],explode:[0,0,0]},
      {part:1,tag:'lid at open angle',geos:[xz(lid(P,D),P.web_len)],at:[0,0,P.open],explode:[0,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=p=>b.push(`<polygon points="${p.map(([x,z])=>x+','+(-z-P.open)).join(' ')}" fill="var(--p3)" stroke="var(--ink)" stroke-width=".15"/>`);
    const height=D.end[1]+P.leaf*Math.sin(D.theta)+P.thick;
    svg.setAttribute('viewBox',`${-P.leaf-8} ${-height-P.open-10} ${P.leaf+2*P.radius+22} ${height+P.open+26}`);
    poly(rect(-P.leaf,-P.thick/2,P.leaf,P.thick));poly(web(P,D));poly(lid(P,D));
    b.push(`<text x="${-P.leaf}" y="10" font-size="2.5" fill="var(--ink)">XZ SECTION · ${P.angle}° open · one continuous ${P.web.toFixed(2)} mm web</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A hinge without a pin.</b> Two rigid leaves are joined by a thin flexible web. The web permits rotation and carries only light lid loads; it is not a structural strap or a hold-open mechanism.',
    '<b>One printed part.</b> The lid is drawn 30° above the base using a static curved web. Base, web and lid stay together when Explode moves: there is nothing to take apart. A second separate-part colour is not possible without breaking the continuous hinge.',
    '<b>Thickness and bend.</b> The 0.5 mm web runs along a 20 mm hinge line. Its curved span and radius are also shown in the readouts. The strain number is a simple geometric estimate, not a fatigue limit; this deliberately thin feature always gets a warning.',
    '<b>Road direction.</b> Manufacture the coupon unfolded and flat, both leaves and the web on the bed. Run uninterrupted extrusion roads across the hinge from one leaf to the other, perpendicular to the hinge axis. A seam, gap or an abrupt thickness change at a root can start a tear. The curved display is the use pose, not its print orientation.',
    '<b>PETG versus PP.</b> PETG can demonstrate a few bends but needs cycle testing; it does not inherit the long life of a properly designed polypropylene hinge. PP needs its own adhesion and print process. Pine cannot reproduce the thin plastic web.',
    '<b>Colour.</b> Use Overture red PETG (--p3) for the entire teaching coupon. All three displayed pieces share that one colour and form one part; do not introduce a material change across the working web.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Living hinge',eyebrow:'projects / shop / joinery-catalogue / living-hinge',
    blurb:'One red part: two stiff leaves connected by a 0.5 mm web, with the lid drawn 30° open.',meta:[['Index','A5-18 · M87'],['State','design · integral flexure']],how,
    public:{title:'Living hinge',eyebrow:'Moraine Works / joinery / living hinge',
      blurb:'A thin strip of the same plastic joins a lid to its base. The strip bends, so there is no separate pin to assemble.',meta:[['Construction','One continuous part'],['Pose','30° open']],how: howPub},
    params:P,controls:[
      {key:'web',label:'Web thickness',min:.3,max:.8,step:.05,unit:' mm',affects:'all',note:'Thinner webs bend more easily but are harder to print continuously; .4–.6 mm is the study band.'},
      {key:'radius',label:'Bend radius',min:2,max:5,step:.25,unit:' mm',affects:'all',note:'Larger radius reduces the geometric strain estimate and increases curved span.'},
      {key:'angle',label:'Lid angle',min:15,max:75,step:5,unit:'°',affects:'all',note:'Static open pose, measured above the base; the web is rebuilt as a circular bend.'},
      {key:'web_len',label:'Hinge line length',min:16,max:30,step:1,unit:' mm',affects:'all',note:'Width shared by the web and both leaves; default 20 mm.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Continuous web',P.web.toFixed(2)+' mm · intentional flexure','warn'],['Leaf thickness',P.thick.toFixed(1)+' mm',P.thick>=2?'ok':'warn'],
      ['Curved span',D.arc.toFixed(2)+' mm'],['Geometric outer-fibre strain',(100*D.strain).toFixed(1)+'% · unqualified'],
      ['Pose / web band',D.good?'clear pose; .4–.6 mm web':'check bend radius / web thickness',D.good?'ok':'warn'],
      ['Fit per face','not applicable · continuous material'],['Assembles along','no assembly; print flat then bend']],
    parts:[{n:1,name:'integral hinge',dims:'two leaves + continuous web',qty:1,status:'design',tok:'--p3'}],
    view:{center:[-10,0,8],span:62,theta:-.8,phi:1.05},elevation,elevationBox:'-38 -34 64 48'
  });
})();
