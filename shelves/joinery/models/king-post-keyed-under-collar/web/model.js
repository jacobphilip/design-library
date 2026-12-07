// A7-16 · King post through the collar, keyed under it — the French poinçon standing on the entrait retroussé (A7-15): its foot cut to a
// tenon that runs down through a mortise in the collar and 5¾ in below it, where a square walnut key is driven through the tenon, so the
// collar hangs on the king post and the king post cannot lift out of it. HABS MO-1105 sheet 5 (the Louis Bolduc House, 1938), "Truss Detail":
// the king post "6"" wide above the collar, "5½"" below it, the collar "7¾"", the tenon running "5¾"" below it, "Square walnut peg 9" long
// shaved to fit 1¼" dia. hole", a mortise "1⅛" wide"; the 1985 section and HABS photograph 34 show the foot below the collar with the key.
// Load: the collar's weight (and whatever it carries) hangs on the key, the key on the tenon, the tenon on the king post; the king post
// carries the ridge piece (A7-17). ⚠ The tenon's thickness across the truss is this library's reading (3 in); the survey's "1⅛" wide" is
// read as the key's clearance, not the tenon.
// Defaults (mm, a coupon at 1:5): collar 30 wide x 39 deep; king post 31 x 33 above it; tenon 15 x 28, 29 below the collar; key 6.4
// square, 46 long; faces 0.20 apart. Explode: the key drives out, the king post lifts out of the collar; the collar stays.
(function () {
  const A=Atlas,P={cw:30,cd:39,kx:31,ky:33,tx:15,ty:28,below:29,key:6.4,kl:46,kh:80,cl:120,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // x across the truss (the members' width), y along the collar, z up; the collar's underside at z = 0
  function derive(P){const c=P.clr,kz=-c-P.key;return {c,kz,ok:P.below>P.key+4&&P.tx>P.key+3};}
  function pieces(P,D){const {c,kz}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const mx=P.tx/2+c,my=P.ty/2+c,cy=P.cl/2,cx=P.cw/2,q=P.key/2,qc=q+c;
    // the collar, a mortise through it for the tenon
    pc(1,'collar',[box(-cx,cx,-cy,-my,0,P.cd),box(-cx,cx,my,cy,0,P.cd),box(-cx,-mx,-my,my,0,P.cd),box(mx,cx,-my,my,0,P.cd)],2,[0,0,0]);
    // the king post on the collar, its tenon down through it, bored for the key below
    const tx=P.tx/2,ty=P.ty/2;
    pc(2,'king post',[box(-P.kx/2,P.kx/2,-P.ky/2,P.ky/2,P.cd+c,P.cd+P.kh),box(-tx,-qc,-ty,ty,-P.below,P.cd+c),box(qc,tx,-ty,ty,-P.below,P.cd+c),
      box(-qc,qc,-ty,ty,-P.below,kz-c),box(-qc,qc,-ty,ty,kz+P.key+c,P.cd+c)],1,[0,0,90]);
    pc(3,'walnut key',[box(-q,q,-P.kl/2,P.kl/2,kz,kz+P.key)],0,[0,70,0]);
    return out;}
  function elevation(svg,P,D){const {kz}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const r=(y0,z0,y1,z1)=>[[y0,z0],[y1,z0],[y1,z1],[y0,z1]];
    pg(r(-P.cl/2,0,P.cl/2,P.cd),'--p3');pg(r(-P.ky/2,P.cd,P.ky/2,P.cd+P.kh),'--p4');pg(r(-P.ty/2,-P.below,P.ty/2,P.cd),'--p4');pg(r(-P.ty/2,0,P.ty/2,P.cd),null,1);pg(r(-P.kl/2,kz,P.kl/2,kz+P.key),'--p6');
    o.push(`<text x="${-P.cl/2}" y="${P.below+10}" font-size="4">Along the collar: the king post's tenon down through it (dashed), keyed under it</text>`);
    svg.setAttribute('viewBox',`${-P.cl/2-5} ${-P.cd-P.kh-6} ${P.cl+10} ${P.cd+P.kh+P.below+20}`);svg.innerHTML=o.join('');}
  const how=['The short king post of a French truss stands on its collar, not on a tie: its foot is cut to a tenon that runs down through a mortise in the collar and out below it, and a square key is driven through the tenon there, under the collar. The survey of the Louis Bolduc House (Ste. Genevieve, about 1792) draws it: the tenon 5¾ in below the collar, a "square walnut peg 9" long shaved to fit 1¼" dia. hole". A HABS photograph of the attic (1985) shows the foot and its key.',
    'The key works in shear across the tenon. The collar\'s weight hangs on it, so the collar cannot drop off the king post; and the king post, holding the ridge piece above (A7-17), cannot be lifted out of the collar by the wind. Walnut was chosen for the key, a harder, tougher wood than the oak round it.',
    'Bore the key\'s hole so its top edge is a hair below the collar\'s underside: driven home, the key draws the collar up tight against the king post\'s shoulder. A square key shaved to a round hole grips by its corners.',
    'Explode drives the key out and lifts the king post out of the collar. The collar stays.'];
  Atlas.run({title:'King post through the collar, keyed under it',eyebrow:'design-library / joinery / king-post-keyed-under-collar',
    blurb:'The French king post\'s foot: a tenon down through the collar and a square walnut key driven through it underneath.',
    meta:[['Index','A7-16'],['Reference','HABS MO-1105 sheet 5 (the Louis Bolduc House, 1938): "Truss Detail" — the tenon 5¾" below the collar, "Square walnut peg 9" long shaved to fit 1¼" dia. hole"; HABS photograph MO-1105-34'],['Interfaces','the king post\'s shoulders on the collar · its tenon through the collar · a key under it']],
    how:[...how,'Collar --p3 Overture green PETG; king post --p4 Overture white PETG; key --p6 Anycubic translucent clear PETG. Print the king post lying down so the tenon and its key hole are walls, the collar flat.'],
    public:{title:'King post through the collar, keyed under it',eyebrow:'Moraine Works / joinery / King post keyed under the collar',
      blurb:'The French king post\'s foot: a tenon down through the collar and a square walnut key driven through it underneath.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 5, truss detail (the Louis Bolduc House, Ste. Genevieve, Missouri, 1938), and photograph 34'],['Interfaces','the king post\'s shoulders on the collar · its tenon through the collar · a key under it']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-65 -125 130 165',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Key',`${(P.key/5).toFixed(2)} in square, ${(P.kl/5).toFixed(0)} in long, under the collar`,D.ok?'ok':'warn'],['Assembly order','collar · king post\'s tenon down through it · key']],
    works:{touch:[['king post','collar'],['walnut key','king post'],['walnut key','collar']]},
    parts:[{n:1,name:'collar',tok:'--p3',qty:1,status:'design'},{n:2,name:'king post',tok:'--p4',qty:1,status:'design'},{n:3,name:'walnut key',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,20],span:190,theta:-0.7,phi:1.35})});
})();
