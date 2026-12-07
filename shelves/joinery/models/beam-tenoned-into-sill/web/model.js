// A7-14 · Floor beam tenoned into the sill, its end on the stone — the first floor of a poteaux house: heavy beams across the house at
// about 5 ft, each tenoned into the inner face of the sill with its top flush with the sill's, its end deeper than the sill and bearing on
// the stone wall's inner part. HABS MO-1105 (the Louis Bolduc House): the data pages, "floor beams mortised into the sill"; sheet 6, "11"x12"
// cross beams" level with the "10"x11" sill" on the stone; the 1985 basement plan, beams 11-12 in wide about 5'-2" apart, the stone wall 23 in
// thick. Load: the beam's end bears on the stone; the tenon holds the sill and the beam together (the sill cannot roll off the wall, the
// beam cannot draw out of it). ⚠ The tenon is not drawn: a third of the beam's width, 6 in deep, 3 in long, centred in the sill — this
// library's reading; so is the step in the stone the beam's deeper end sits on.
// Defaults (mm, a coupon at 1:5): sill 56 wide x 51 high (11 x 10 in); beam 56 x 61 (11 x 12); tenon 18 x 30, 15 long; faces 0.20 apart.
// Explode: the beam draws out of the sill along its length, the sill lifts off; the stone stays.
(function () {
  const A=Atlas,P={sw:56,sh:51,bw:56,bd:61,tw:18,th:30,tl:15,sl:120,bl:110,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // x along the sill, y across it (0 its outer face, sw its inner face) and along the beam, z up from the floor's line (the tops)
  function derive(P){const c=P.clr,tz=[-P.sh/2-P.th/2,-P.sh/2+P.th/2];return {c,tz,ok:P.bd>P.sh&&P.tl<P.sw/2};}
  function pieces(P,D){const {c,tz}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const h=P.sl/2,tx=P.tw/2+c,m0=P.sw-P.tl-c;
    pc(1,'stone',[box(-h,h,-25,P.sw,-110,-P.sh),box(-h,h,P.sw,P.sw+45,-110,-P.bd)],2,[0,0,0]);
    // the sill on the stone, a mortise in its inner face for the beam's tenon
    pc(2,'sill',[box(-h,-tx,0,P.sw,-P.sh,0),box(tx,h,0,P.sw,-P.sh,0),box(-tx,tx,0,m0,-P.sh,0),box(-tx,tx,m0,P.sw,-P.sh,tz[0]-c),box(-tx,tx,m0,P.sw,tz[1]+c,0)],1,[0,0,80]);
    // the beam: its top flush with the sill's, its deeper end on the stone's step, its tenon into the sill
    pc(3,'beam',[box(-P.bw/2,P.bw/2,P.sw+c,P.sw+P.bl,-P.bd,0),box(-P.tw/2,P.tw/2,P.sw-P.tl,P.sw+c,tz[0],tz[1])],0,[0,90,0]);
    return out;}
  function elevation(svg,P,D){const {tz}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const r=(y0,z0,y1,z1)=>[[y0,z0],[y1,z0],[y1,z1],[y0,z1]];
    pg([[-25,-110],[P.sw+45,-110],[P.sw+45,-P.bd],[P.sw,-P.bd],[P.sw,-P.sh],[-25,-P.sh]],'--p3');pg(r(0,-P.sh,P.sw,0),'--p4');pg(r(P.sw,-P.bd,P.sw+P.bl,0),'--p5');pg(r(P.sw-P.tl,tz[0],P.sw,tz[1]),null,1);
    o.push(`<text x="-25" y="${118}" font-size="4">Along the beam: its tenon (dashed) in the sill, its end on the stone's step</text>`);
    svg.setAttribute('viewBox',`-30 -6 ${P.sw+P.bl+40} 130`);svg.innerHTML=o.join('');}
  const how=['How the first floor of a French colonial post house is framed. Heavy beams cross the house about 5 ft apart, each tenoned into the inner face of the sill with its top level with the sill\'s, so the floor boards run straight over both. The beam is deeper than the sill — 12 in against 10 at the Louis Bolduc House (Ste. Genevieve, about 1792) — and its end bears on the stone wall inside the sill.',
    'The stone carries the beam: its end sits on the wall\'s inner part. The tenon does the rest: it locks the beam to the sill, so the sill cannot roll off the wall and the beam cannot draw out. The survey\'s data pages say it in four words: "floor beams mortised into the sill".',
    'Lay the stone wall\'s inner part 2 in lower than the sill\'s bed, or bed each beam end on a flat stone. Keep the tenon to a third of the beam\'s width and in the sill\'s middle, where the mortise weakens it least.',
    'Explode draws the beam out along its length and lifts the sill off the stone. The stone stays.'];
  Atlas.run({title:'Floor beam tenoned into the sill',eyebrow:'design-library / joinery / beam-tenoned-into-sill',
    blurb:'A floor beam tenoned into the sill\'s inner face, its top flush with the sill\'s, its deeper end on the stone wall.',
    meta:[['Index','A7-14'],['Reference','HABS MO-1105 (the Louis Bolduc House): the data pages ("floor beams mortised into the sill"), sheet 6 (11x12 beams level with the 10x11 sill), 1985 sheet 2'],['Interfaces','the beam\'s end on the stone · a tenon into the sill\'s inner face · the tops flush']],
    how:[...how,'Stone --p3 Overture green PETG; sill --p4 Overture white PETG; beam --p5 Overture red PETG. Print the sill on its outer face so the mortise is a pocket, not an overhang; the beam on its side.'],
    public:{title:'Floor beam tenoned into the sill',eyebrow:'Moraine Works / joinery / Floor beam tenoned into the sill',
      blurb:'A floor beam tenoned into the sill\'s inner face, its top flush with the sill\'s, its deeper end on the stone wall.',
      meta:[['Reference','Historic American Buildings Survey MO-1105 (the Louis Bolduc House, Ste. Genevieve, Missouri): the written data and sheet 6 (1938)'],['Interfaces','the beam\'s end on the stone · a tenon into the sill\'s inner face · the tops flush']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-30 -6 230 130',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Beam below the sill',`${((P.bd-P.sh)/5).toFixed(1)} in, on the stone`,D.ok?'ok':'warn'],['Assembly order','stone · sill · beam\'s tenon into the sill, its end on the step']],
    works:{touch:[['sill','stone'],['beam','stone'],['beam','sill']]},
    parts:[{n:1,name:'stone',tok:'--p3',qty:1,status:'design'},{n:2,name:'sill',tok:'--p4',qty:1,status:'design'},{n:3,name:'beam',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,P.sw,-40],span:230,theta:-0.6,phi:1.1})});
})();
