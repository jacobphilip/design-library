// L7-05 / M05 — generic cap lip / food-tub bead tooling section.
// Choice: GOOD shallow ramped bead, assuming hot stripping has been qualified;
// BAD deep square bead without that qualification: retain a slide or change design.
// Ejection +Z bears bead top against the core groove's upper shoulder.
// The skirt tip rotates about its root; a real beam curves, tip angle here is the chord.
// Stroke is rigid skirt rotation then cap ejection; BAD arrests at shoulder contact.
// No detent in this tooling cycle: clickAt null, overlapAt about .178, solved at bead tip.
// Front half removed; all geometry +Y. Parting at skirt rim; side action N conditional.
// Bead depths 2 / 5 mm are enlarged teaching choices, NOT qualified process limits.
// Dimensions chosen 2026-09-24; fit .20 mm, stripping force unknown.
(function(){
  const A=Atlas,P={s:0,clr:.2,pitch:44,w:24,depth:8,wall:3,h:22,beadZ:6,beadH:4,
    shallow:2,deep:5,skirtBottom:2,angle:14,phase:.35,lift:27,ex:30};
  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  const slab=(pts,depth)=>A.extrude(A.poly(pts),depth).rotateX(Math.PI/2).translate(0,depth,0);
  function derive(p){
    const right=p.w/2-p.wall,top=p.h+p.clr,tipX=right-p.shallow,tipZ=p.beadZ+p.beadH/2;
    let lo=0,hi=p.phase;
    for(let i=0;i<30;i++){const m=(lo+hi)/2,a=-p.angle*m/p.phase*Math.PI/180;
      const x=p.w/2+(tipX-p.w/2)*Math.cos(a)+(tipZ-top)*Math.sin(a);
      if(x<right-p.clr)lo=m;else hi=m;}
    return {angle:-p.angle*Math.min(1,p.s/p.phase)*Math.PI/180,
    lift:p.lift*Math.max(0,(p.s-p.phase)/(1-p.phase)),blocked:Math.min(p.clr,p.lift*p.s),
    clickAt:null,overlapAt:hi};}
  function pieces(p,d){
    const out=[],right=p.w/2-p.wall,top=p.h+p.clr;
    for(const good of [true,false]){
      const x=(good?-1:1)*p.pitch/2,label=good?'GOOD':'BAD',b=good?p.shallow:p.deep;
      const lift=good?d.lift:d.blocked,inner=right-b-p.clr;
      const shell=[A.cube(p.w,p.depth+p.wall+p.clr,p.wall,-p.w/2,0,top),
        A.cube(p.wall-p.clr,p.depth,top-p.skirtBottom,-p.w/2,0,p.skirtBottom),
        A.cube(p.w,p.wall,top-p.skirtBottom,-p.w/2,p.depth+p.clr,p.skirtBottom)];
      const profile=good?[[right,p.beadZ],[right,p.beadZ+p.beadH],[right-b,p.beadZ+p.beadH/2]]:
        [[right,p.beadZ],[right,p.beadZ+p.beadH],[right-b,p.beadZ+p.beadH],[right-b,p.beadZ]];
      const skirt=[A.cube(p.wall,p.depth,top-p.skirtBottom,right,0,p.skirtBottom),slab(profile,p.depth)];
      if(good)skirt.forEach(g=>g.translate(-p.w/2,0,-top).rotateY(d.angle).translate(p.w/2,0,top));
      const core=[A.cube(inner+right,p.depth,p.h,-right,0,0),
        A.cube(b,p.depth,p.beadZ-p.clr,inner,0,0),
        A.cube(b,p.depth,p.h-p.beadZ-p.beadH-p.clr,inner,0,p.beadZ+p.beadH+p.clr)];
      out.push(piece(1,label+' cap shell',shell,[x,0,lift],[0,0,0]));
      out.push(piece(2,label+' bead skirt',skirt,[x,0,lift],[[0,-p.ex,0],[p.wall,0,0]],{jump:true,stage:0}));
      out.push(piece(3,label+' grooved core',core,[x,0,0],[[0,-p.ex,0],[0,0,-p.ex]],{jump:true,stage:1}));
    }
    return out;
  }
  const parts=[
    {n:1,name:'Sectioned cap shells',tok:'--p3',qty:2,dims:'open front · mm',status:'design'},
    {n:2,name:'Integral bead and flexible skirt',tok:'--p5',qty:2,dims:'root rotation stands for flex',status:'design'},
    {n:3,name:'Grooved forming cores',tok:'--p7',qty:2,dims:'steel holds the bead',status:'design'}];
  const readouts=(p,d)=>[
    ['GOOD — qualified stripping','GOOD: skirt opens '+(-d.angle*180/Math.PI).toFixed(1)+' degrees; ejection ↑ '+d.lift.toFixed(1)+' mm','ok'],
    ['BAD — unqualified deep bead','BAD: square bead stops at '+d.blocked.toFixed(2)+' mm; needs slide / redesign','ok'],
    ['Side action','GOOD N only after hot-strip qualification; BAD Y for the drawn rigid bead','ok'],
    ['Click vs overlap','no click — by design; clickAt null; overlapAt '+d.overlapAt.toFixed(2),'ok']];

  // Fallback projects the actual section meshes, including every recess and tool.
  function elevation(svg,p,d) {
    const faces=[],project=([x,y,z])=>[x-.18*y,-z+.22*y];
    for(const pc of pieces(p,d)) for(const g of pc.geos) {
      const a=g.getAttribute('position'),ix=g.getIndex(),n=ix?ix.count:a.count;
      for(let i=0;i<n;i+=3) {
        const v=[];for(let j=0;j<3;j++){const k=ix?ix.getX(i+j):i+j;v.push([a.getX(k)+pc.at[0],a.getY(k)+pc.at[1],a.getZ(k)+pc.at[2]]);}
        faces.push({v:v.map(project),depth:v.reduce((t,q)=>t+q[1]-q[2],0),tok:parts.find(q=>q.n===pc.part).tok});
      }
    }
    const all=faces.flatMap(f=>f.v),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(650/w,270/h);
    svg.innerHTML=faces.sort((a,b)=>b.depth-a.depth).map(f=>'<polygon points="'+f.v.map(q=>(25+(q[0]-x)*k)+','+(45+(q[1]-y)*k)).join(' ')+'" fill="var('+f.tok+')" stroke="var(--ink)" stroke-width=".15"/>').join('')+
      '<text x="25" y="20">GOOD · left</text><text x="375" y="20">BAD · right</text>'+
      '<text x="25" y="335">'+readouts(p,d)[0][1]+'</text><text x="25" y="357">'+readouts(p,d)[1][1]+'</text>';
  }

  Atlas.run({title:'Strippable bead versus a slide',eyebrow:'design-library / latches / strippable-bead-vs-slide',
    blurb:'GOOD left illustrates a qualified shallow bead stripping off its core. BAD right traps a deep square bead under the core shoulder.',
    meta:[['Row','L7-05 / M05'],['Scale','Enlarged bead section'],['Stripping force','unknown']],
    how:['Beads capture core steel. A printable lip is not automatically a strippable moulded lip.',
      'Stroke opens the GOOD skirt before ejecting the cap. The deep BAD bead arrests on its upper groove shoulder.',
      'Qualification must cover material, temperature, strain and tooling. The chosen display depth is not a process allowance.',
      'The skirt rotates about its real root as a chord approximation. Explode uses the open teaching section to dismantle trapped tooling.',
      'Print section faces down; inspect skirt-root layers. Shell --p3: Overture red PETG; bead --p5: Overture green PETG; tool --p7: Overture white PETG.'],
    public:{title:'Strippable bead versus a slide',eyebrow:'Moraine Works / latches / strippable bead versus slide',
      blurb:'Hot stripping is a qualified process, not permission to ignore an undercut.',meta:[['Row','L7-05'],['Condition','Hot-strip qualification assumed only for GOOD']],
      how:['GOOD left has a shallow ramped bead; BAD right has a deep square shoulder.',
        'Stroke rotates the flexible skirt as a stand-in for bending, then ejects the GOOD cap. BAD stops against its core.',
        'The cut face exposes the bead and groove. Explode uses that teaching cut, not a production removal path.',
        'Display depths are enlarged. Print on section faces and inspect the skirt root. Actual stripping strain and force require qualification.']},
    exhibit:true,params:P,controls:[{key:'s',label:'STROKE — strip / eject both caps',min:0,max:1,step:.01,affects:'all',
      note:'GOOD skirt flexes then clears its core; the unqualified BAD shoulder remains trapped.'}],
    derive,readouts,parts,pieces,works:{touch:[['GOOD bead skirt','GOOD cap shell'],['BAD bead skirt','BAD grooved core'],
      ['GOOD grooved core','GOOD cap shell']],moves:['GOOD cap shell','GOOD bead skirt'],stays:['GOOD grooved core','BAD grooved core','BAD bead skirt']},
    elevation,elevationBox:'0 0 700 375',view:{center:[0,0,24],span:88,theta:-Math.PI/2,phi:1.1}
  });
})();
