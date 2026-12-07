// A6-47 · Ceiling joist run out over the plate and cut for a concealed gutter ☑ HABS TX-342 sheet 6 (the Inge-Stoneham House, Texas,
// 1850s): the framing detail shows the ceiling joists running out through the cornice, the tops of their outer ends cut down in a step —
// "cut-out in ceiling joists for early concealed gutter" — and detail 7-A a joist over the plate so cut ("at addition of rear wing"). Reading
// it: the joist lies across the wall plate and runs on past the wall to the eave; the step in the top of its outer end beds the gutter's
// bottom board, the gutter running along the eave behind the cornice. 7-A also draws a tenon at the joist's inner end and a groove in its
// top; they are not read here. Load −z: the gutter → the joists' cut-outs → the joists → the plate → the post.
// Defaults (mm, a coupon): plate 20 × 20; joists 8 × 22, 44 out past the plate's outer face; cut-out 20 long × 8 deep; gutter bottom 3 thick;
// gutter side 3 × 26; every face 0.20 apart. Explode: gutter side +x (0), gutter bottom +z (1), joists +z (2); the plate and post stay.
(function () {
  const A=Atlas,P={pw:20,ph:20,jt:8,jd:22,out:44,gl:20,gd:8,gb:3,gs:26,sp:60,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,xo=P.pw/2+P.out,ys=[-P.sp/2,P.sp/2],L=P.sp+40;return {c,xo,ys,L,ok:P.gd<P.jd-8&&P.gl<P.out};}
  function pieces(P,D){const {c,xo,ys,L}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(5,'post',[box(-P.pw/2,P.pw/2,-P.pw/2,P.pw/2,-70,-P.ph-c)],3,[0,0,0]);
    pc(1,'plate',[box(-P.pw/2,P.pw/2,-L/2,L/2,-P.ph,0)],3,[0,0,0]);
    ys.forEach((y,k)=>pc(2,`joist ${k+1}`,[box(-70,xo-P.gl,y-P.jt/2,y+P.jt/2,c,c+P.jd),box(xo-P.gl,xo,y-P.jt/2,y+P.jt/2,c,c+P.jd-P.gd)],2,[0,0,2.4*P.jd]));
    const zb=c+P.jd-P.gd+c;pc(3,'gutter bottom',[box(xo-P.gl+c,xo,-L/2,L/2,zb,zb+P.gb)],1,[0,0,3.6*P.jd]);
    pc(4,'gutter side',[box(xo+c,xo+c+3,-L/2,L/2,zb,zb+P.gs)],0,[2.2*P.jd,0,0]);
    return out;}
  function elevation(svg,P,D){const {c,xo}=D,o=[],r=(x,X,z,Z,tok)=>o.push(`<rect x="${x.toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(X-x).toFixed(2)}" height="${(Z-z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    r(-P.pw/2,P.pw/2,-40,-P.ph-c,'--p1');r(-P.pw/2,P.pw/2,-P.ph,0,'--p3');
    o.push(`<polygon points="${[[-50,c],[xo,c],[xo,c+P.jd-P.gd],[xo-P.gl,c+P.jd-P.gd],[xo-P.gl,c+P.jd],[-50,c+P.jd]].map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(--p4)" stroke="var(--ink)" stroke-width=".2"/>`);
    const zb=c+P.jd-P.gd+c;r(xo-P.gl+c,xo,zb,zb+P.gb,'--p5');r(xo+c,xo+c+3,zb,zb+P.gs,'--p6');
    o.push(`<text x="-50" y="${(44).toFixed(1)}" font-size="3.4">Section: the joist over the plate, its outer end cut down for the gutter</text>`);
    svg.setAttribute('viewBox',`-56 ${(-P.jd-P.gs).toFixed(1)} ${(xo+66).toFixed(1)} ${(P.jd+P.gs+54).toFixed(1)}`);svg.innerHTML=o.join('');}
  const how=['The ceiling joists of this house do not stop at the wall: they lie across the plate and run on out to the eave, so the cornice hangs on their ends. The top of each end is cut down in a step, and the bottom board of a box gutter lies in the steps all along the eave — a gutter hidden inside the cornice instead of hung on the front of it.',
    'The joist carries the gutter and the water in it on its projecting end, which the plate holds up; the gutter’s outer board closes the box. The survey found the cut-outs in the joists, from an early concealed gutter, and drew them where the rear wing was added.',
    'Explode takes the gutter’s side off, lifts its bottom board out of the steps, then the joists off the plate.'];
  Atlas.run({title:'Ceiling joist cut for a concealed gutter',eyebrow:'design-library / joinery / joist-gutter-cut',
    blurb:'Ceiling joists run out over the wall plate to the eave, the tops of their ends cut down in a step to bed a box gutter hidden in the cornice.',
    meta:[['Index','A6-47'],['Reference','☑ HABS TX-342 sheet 6, the framing detail and detail 7-A (the Inge-Stoneham House)'],['Interfaces','joist on the plate; gutter bottom in the joists’ steps']],
    how:[...how,'Plate --p3 Overture green PETG; joists --p4 Overture white PETG; gutter bottom --p5 Overture red PETG; gutter side --p6 Anycubic translucent clear PETG; post --p1 Anycubic translucent purple PETG. Print every piece on a broad face.'],
    public:{title:'Ceiling joist cut for a concealed gutter',eyebrow:'Moraine Works / joinery / Ceiling joist cut for a gutter',
      blurb:'Ceiling joists run out over the wall plate to the eave, the tops of their ends cut down in a step to bed a box gutter hidden in the cornice.',
      meta:[['Reference','☑ Historic American Buildings Survey TX-342, the Inge-Stoneham House, sheet 6'],['Interfaces','joist on the plate; gutter bottom in the joists’ steps']],how},
    params:P,controls:[
      {key:'gd',label:'Cut-out depth',min:3,max:12,step:.5,unit:' mm',note:'Rebuilds. The gutter drops with it.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-56 -50 126 110',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Joist left under the gutter',(P.jd-P.gd).toFixed(1)+' mm',D.ok?'ok':'warn'],['Assembly order','post · plate · joists ↓ · gutter bottom ↓ · gutter side ←']],
    works:{touch:[['joist 1','plate'],['joist 2','plate'],['gutter bottom','joist 1'],['gutter side','gutter bottom'],['plate','post']]},
    parts:[{n:1,name:'plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'joist',tok:'--p4',qty:2,status:'design'},{n:3,name:'gutter bottom',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'gutter side',tok:'--p6',qty:1,status:'design'},{n:5,name:'post',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.xo-30,0,0],span:1.6*D.L,theta:-2.4,phi:1.15})});
})();
