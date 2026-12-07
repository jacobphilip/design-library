// A6-09 · Trenched-purlin crossing · Atwood-Higgins House, HABS MA-1087 sheet 7 sections.
// Seed: purlin-post helpers; simple trench into the principal's back, continuous unnotched purlin.
// Choice: roof-square purlin section, top flush with principal at default; sizes are coupon estimates.
// Load −z: purlin → trench floor; downslope component → lower trench wall. No peg or uplift restraint.
// Defaults: principal 20 deep, trench 7.20 deep, purlin 12 × 7; remaining principal 12.80; all faces gap .20.
// Explode lifts purlin normal to the roof (stage 0), principal stays; this is the reverse of lowering into the trench.
// Stock, pitch, trench fraction and clearance rebuild; open is rigid roof-normal withdrawal.
(function () {
  const A=Atlas,P={stock:20,len:4,purlin_l:4,purlin_w:.6,purlin_h:.35,trench:.35,rise:9.47,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z),rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
  const xz=(q,y,Y)=>A.extrude(A.poly(q),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){const s=P.stock,c=P.clr,a=Math.atan(P.rise/12),cs=Math.cos(a),sn=Math.sin(a),L=s*P.len;
    const pw=s*P.purlin_w,ph=s*P.purlin_h,d=s*P.trench,m=pw/2+c,rem=s-d-c,pl=s*P.purlin_l;
    const principal=[[-L/2,-s],[L/2,-s],[L/2,0],[m,0],[m,-d-c],[-m,-d-c],[-m,0],[-L/2,0]];
    return {s,c,a,cs,sn,L,pw,ph,d,m,rem,pl,principal,purlin:rect(-pw/2,pw/2,-d,ph-d),fit:rem>0&&2*m<L,
      gap:(2*m-pw)/2,end:(L-2*m)/2};}
  function pieces(P,D){const {s,a,L,pw,ph,d,m,pl}=D,tilt=g=>g.rotateY(-a),normal=v=>[-D.sn*v,0,D.cs*v];
    return [{part:1,tag:'trenched principal',geos:[tilt(xz(D.principal,-s/2,s/2))],at:[0,0,0],stage:0,explode:[0,0,0]},
      {part:2,tag:'continuous purlin',geos:[tilt(box(-pw/2,pw/2,-pl/2,pl/2,-d,ph-d))],at:normal(P.open),stage:0,explode:normal(L/2)}];}
  function elevation(svg,P,D){const o=[],world=q=>q.map(([u,n])=>[u*D.cs-n*D.sn,u*D.sn+n*D.cs]);
    const poly=(q,t)=>o.push(`<polygon points="${world(q).map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(D.principal,'--p3');poly(D.purlin,'--p4');
    const z=D.ph-D.d;
    o.push(`<path d="M${-z*D.sn},${-z*D.cs-15}v12m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-D.L/2}" y="${D.L/2+8}" font-size="3">Load ↓ floor bearing; downslope slip stopped by trench wall</text>`);
    svg.setAttribute('viewBox',`${-D.L/2-8} ${-D.L/2-12} ${D.L+24} ${D.L+30}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/pictures/item/ma0080.sheet.00007a/';
  Atlas.run({title:'Trenched-purlin crossing',eyebrow:'design-library / joinery / trenched-purlin',
    blurb:'A continuous purlin crosses the back of a principal rafter in a shallow trench. The floor carries the reaction and the trench walls stop travel down the roof.',
    meta:[['Index','A6-09'],['Reference','Atwood-Higgins House · HABS MA-1087 sheet 7'],['Coupon','20 mm principal; continuous purlin']],
    how:['The purlin runs along the building and bears on successive principals. Its downward reaction reaches the trench floor; the lower trench wall stops the downslope component.',
      'Lower the unnotched purlin normal to the roof into the open trench. Explode lifts it along that same axis. A bare trench has no uplift retention.',
      '<a href="'+src+'">Sheet 7</a> shows purlins let into the backs of the Atwood-Higgins rafters. This roof-square section and the timber sizes are chosen coupon proportions, not measured joint dimensions.',
      'Cut the principal only. This is a simple trench, not a reciprocal cog. The depth control exposes how much of the principal remains below it; raising the purlin changes its relation to the roof-board line.',
      'Print the principal on a side face and the purlin on a broad face. Watch the trench corners for layer splitting. Principal --p3 Overture red PETG; purlin --p4 Overture white PETG so the continuous member and its bearing are distinct.'],
    public:{title:'Trenched-purlin crossing',eyebrow:'Moraine Works / joinery / Trenched-purlin crossing',
      blurb:'A continuous purlin rests in a trench across a principal rafter, carrying roof load into the heavier member below.',
      meta:[['Reference','Atwood-Higgins House · HABS MA-1087 sheet 7'],['Form','Simple trench; continuous purlin']],
      how:['The purlin spans along the building over successive principals. Downward load bears on the trench floor, while the lower trench wall arrests sliding down the slope.',
        'The purlin is unnotched. Only the principal is trenched, so this crossing does not form a reciprocal cog.',
        'Lower the purlin normal to the roof plane. Explode lifts it out along the same axis. Uplift retention would require a separate connection.',
        '<a href="'+src+'">The house sections</a> show purlins let into the rafters. The coupon uses estimated sizes and a roof-square purlin section, flush at the default setting.',
        'Print the principal on its side and the purlin on a broad face. Inspect the trench corners and remaining principal section for layer splitting.']},
    params:P,controls:[
      {key:'stock',label:'Principal section',min:16,max:24,step:1,unit:' mm',note:'Rebuilds the timber sections and coupon lengths.',affects:'all'},
      {key:'rise',label:'Roof pitch',min:6,max:12,step:.25,unit:'/12',note:'Rebuilds the roof plane; trench and purlin remain aligned.',affects:'all'},
      {key:'trench',label:'Trench / principal depth',min:.15,max:.85,step:.05,note:'Rebuilds the trench floor and reveals the remaining principal section.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds floor and both trench-wall gaps.',affects:'all'},
      {key:'open',label:'Lift purlin',min:0,max:8,step:.5,unit:' mm',note:'Rigid motion normal to the roof, out of the trench.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-48 -52 104 110',
    readouts:(P,D)=>[['Fit per face',D.gap.toFixed(2)+' mm',D.fit?'ok':'warn'],['Trench depth',(D.d+P.clr).toFixed(2)+' mm',D.d+P.clr>D.s/2?'warn':'ok'],
      ['Remaining principal',D.rem.toFixed(2)+' mm',D.rem<3?'warn':'ok'],['Purlin above principal back',(D.ph-D.d).toFixed(2)+' mm'],
      ['Assembly','purlin −roof normal into open trench']],
    parts:[{n:1,name:'principal rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'continuous purlin',tok:'--p4',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.s*D.sn/2,0,-D.s*D.cs/2],span:D.L*1.4,theta:-.9,phi:.9})
  });
})();
