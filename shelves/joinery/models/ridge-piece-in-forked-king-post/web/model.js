// A7-17 · Ridge piece in the king post's forked head, the sous-faîtage through it, both pinned — the longitudinal frame of a French
// roof at the king post: the post's head widened and slotted (forked) to take the faîtage (ridge piece) on edge, pinned through both cheeks;
// lower down a second longitudinal, the sous-faîtage, through a mortise in the post, pinned with a square peg. HABS MO-1105 sheet 6 (the
// Louis Bolduc House, 1938), "Section A-A" of the wood truss detail: the king post "6½"" thick, its head "8¼"" with a "4"" fork holding the
// ridge piece (its top chamfered to the roof), the sous-faîtage through a mortise below, "Wood peg-1¼" sq. tapered to fit a 1" dia. hole";
// the longitudinal detail: the sous-faîtage "5½"" deep, "1'-5½"" under the ridge piece. Load: the ridge piece carries the common rafters'
// heads and bears down in the fork; the sous-faîtage ties the king posts along the roof and takes the braces (A7-18); the pins hold both
// against lifting and drawing. ⚠ The pins' places and the ridge piece's and sous-faîtage's widths (4 in, as the fork) are this library's
// reading; the head's flare is drawn as a step.
// Defaults (mm, a coupon at 1:5): king post 31 along the roof, 33 across, its head 42 across with a 20 fork; ridge piece and sous-faîtage
// 20 x 28; pins 6.4 square; faces 0.20 apart. Explode: the pins draw out, the ridge piece lifts out of the fork, the sous-faîtage slides
// out along the roof; the king post stays.
(function () {
  const A=Atlas,P={kx:31,ky:33,hy:42,fw:20,fd:28,ld:28,gap:89,flare:40,pin:6.4,L:120,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // x along the roof (the ridge's line), y across it, z up; the ridge piece's underside at z = 0
  function derive(P){const c=P.clr,l1=-P.gap,l0=l1-P.ld,p1=P.fd/2,p2=(l0+l1)/2,zb=l0-50;return {c,l0,l1,p1,p2,zb,ok:P.fw<P.ky-8&&P.hy>P.fw+8};}
  function pieces(P,D){const {c,l0,l1,p1,p2,zb}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const kx=P.kx/2,ky=P.ky/2,hy=P.hy/2,f=P.fw/2+c,q=P.pin/2,qc=q+c,hz=-P.flare,lw=P.fw/2+c;
    // the king post: its body (a mortise through it for the sous-faîtage, bored for its pin), the widened head below the fork, the fork's cheeks
    const kp=[box(-kx,kx,-ky,ky,zb,l0-c),box(-kx,kx,-ky,ky,l1+c,hz),box(-kx,kx,-hy,hy,hz,-c)];
    for(const [y0,y1] of [[-ky,-lw],[lw,ky]])kp.push(box(-kx,-qc,y0,y1,l0-c,l1+c),box(qc,kx,y0,y1,l0-c,l1+c),box(-qc,qc,y0,y1,l0-c,p2-qc),box(-qc,qc,y0,y1,p2+qc,l1+c));
    for(const [y0,y1] of [[-hy,-f],[f,hy]])kp.push(box(-kx,-qc,y0,y1,-c,P.fd),box(qc,kx,y0,y1,-c,P.fd),box(-qc,qc,y0,y1,-c,p1-qc),box(-qc,qc,y0,y1,p1+qc,P.fd));
    pc(1,'king post',kp,3,[0,0,0]);
    // the ridge piece in the fork and the sous-faîtage through the mortise, each bored for its pin
    const bored=(z0,z1,pz,w)=>[box(-P.L/2,-qc,-w,w,z0,z1),box(qc,P.L/2,-w,w,z0,z1),box(-qc,qc,-w,w,z0,pz-qc),box(-qc,qc,-w,w,pz+qc,z1)];
    pc(2,'ridge piece',bored(0,P.fd,p1,P.fw/2),1,[0,0,80]);
    pc(3,'sous-faîtage',bored(l0,l1,p2,P.fw/2),2,[150,0,0]);
    pc(4,'pin, ridge piece',[box(-q,q,-hy-4,hy+4,p1-q,p1+q)],0,[0,70,0]);
    pc(4,'pin, sous-faîtage',[box(-q,q,-ky-4,ky+4,p2-q,p2+q)],0,[0,70,0]);
    return out;}
  function elevation(svg,P,D){const {l0,l1,p1,p2,zb}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    const r=(y0,z0,y1,z1)=>[[y0,z0],[y1,z0],[y1,z1],[y0,z1]],ky=P.ky/2,hy=P.hy/2,fw=P.fw/2,q=P.pin/2;
    pg([[-ky,zb],[ky,zb],[ky,-P.flare],[hy,-P.flare],[hy,P.fd],[fw,P.fd],[fw,0],[-fw,0],[-fw,P.fd],[-hy,P.fd],[-hy,-P.flare],[-ky,-P.flare]],'--p3');
    pg(r(-fw,0,fw,P.fd),'--p4');pg(r(-fw,l0,fw,l1),'--p5');pg(r(-hy-4,p1-q,hy+4,p1+q),'--p6');pg(r(-ky-4,p2-q,ky+4,p2+q),'--p6');
    o.push(`<text x="${-P.hy}" y="${-zb+10}" font-size="4">Across the roof at the king post: the ridge piece in the fork, the sous-faîtage below, both pinned</text>`);
    svg.setAttribute('viewBox',`${-P.hy-10} ${-P.fd-8} ${P.hy*2+20} ${P.fd-zb+22}`);svg.innerHTML=o.join('');}
  const how=['The top of a French king post, where the roof\'s longitudinal frame is hung. The post\'s head is widened and slotted down its middle — forked — and the ridge piece (faîtage) is set on edge in the slot and pinned through both cheeks. Lower down a second longitudinal, the sous-faîtage, runs through a mortise in the post and is pinned with a square peg. The survey of the Louis Bolduc House (Ste. Genevieve, about 1792) draws it in section: the post 6½ in thick, its head 8¼, the fork 4 in, a "Wood peg-1¼" sq. tapered to fit a 1" dia. hole".',
    'The ridge piece carries the common rafters\' heads (their undersides on its chamfered top) and bears down into the fork. The sous-faîtage, 1\'-5½" below it, ties the king posts together along the roof and takes the braces (A7-18) that triangulate the whole frame against racking. The pins hold both: the ridge piece against the wind lifting it out of the fork, the sous-faîtage against drawing.',
    'Cut the fork to the ridge piece\'s width and no more: the cheeks are thin. A square peg driven into a round hole grips by its corners; taper it so it drives tight.',
    'Explode draws the pins, lifts the ridge piece out of the fork and slides the sous-faîtage out along the roof. The king post stays.'];
  Atlas.run({title:'Ridge piece in the king post\'s forked head',eyebrow:'design-library / joinery / ridge-piece-in-forked-king-post',
    blurb:'A French king post\'s head: the ridge piece on edge in a fork, pinned; the sous-faîtage through a mortise below, pinned.',
    meta:[['Index','A7-17'],['Reference','HABS MO-1105 sheet 6 (the Louis Bolduc House, 1938): wood truss detail and its Section A-A — the head 8¼", the fork 4", "Wood peg-1¼" sq."'],['Interfaces','the ridge piece in the fork · the sous-faîtage through a mortise · two pins']],
    how:[...how,'King post --p3 Overture green PETG; ridge piece --p4 Overture white PETG; sous-faîtage --p5 Overture red PETG; pins --p6 Anycubic translucent clear PETG. Print the king post lying on its side so the fork and the mortise are open slots.'],
    public:{title:'Ridge piece in the king post\'s forked head',eyebrow:'Moraine Works / joinery / Ridge piece in the forked king post',
      blurb:'A French king post\'s head: the ridge piece on edge in a fork, pinned; the sous-faîtage through a mortise below, pinned.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 6, wood truss detail (the Louis Bolduc House, Ste. Genevieve, Missouri, 1938)'],['Interfaces','the ridge piece in the fork · the sous-faîtage through a mortise · two pins']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-31 -36 62 220',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Fork',`${(P.fw/5).toFixed(1)} in in an ${(P.hy/5).toFixed(2)} in head`,D.ok?'ok':'warn'],['Assembly order','king post · sous-faîtage through it · ridge piece into the fork · pins']],
    works:{touch:[['ridge piece','king post'],['sous-faîtage','king post'],['pin, ridge piece','ridge piece'],['pin, ridge piece','king post'],['pin, sous-faîtage','sous-faîtage']]},
    parts:[{n:1,name:'king post',tok:'--p3',qty:1,status:'design'},{n:2,name:'ridge piece',tok:'--p4',qty:1,status:'design'},{n:3,name:'sous-faîtage',tok:'--p5',qty:1,status:'design'},{n:4,name:'pins',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,D.l0/2],span:230,theta:-0.75,phi:1.3})});
})();
