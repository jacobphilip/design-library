// A10-07 · Built-up girder with ledgers · NLMA 1929 plate XI, H/J; plate inspected.
// Seed: gambrel-purlin-break / principal-rafter-heel / purlin-post Atlas idiom.
// Typical 1929 actual sizes: plies/joists 1⅝×9½, ledgers 1⅝×3⅝ inches; sc=4 mm/in.
// Choice H default: flush tops. J: 1⅝×7½ girder plies, joist tongues overlap above it.
// J's nonbearing relief chosen 1 inch; only ledger seats bear. Notches are real missing volumes.
// Load −z: joist notch ceiling → ledger top → ledger nails → three-ply girder; girder stays.
// Nails/spikes omitted, including ply stitching; the independent strips are real parts.
// clr=.20 mm at seats, sides and between plies. J top relief is intentionally larger.
// Explode: joists lift first, ledgers withdraw ±x second. Choice/scale/clearance rebuild.
(function () {
  const A=Atlas,P={sc:4,balloon:0,t:1.625,jh:9.5,ghH:9.5,ghJ:7.5,ledgerH:3.625,
    length:20,reach:16,relief:1,travel:12,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,h=P.jh*k,g=(P.balloon?P.ghJ:P.ghH)*k,
    w=3*t+2*c,L=P.length*k,R=P.reach*k,lh=P.ledgerH*k,relief=P.relief*k,
    edge=-w/2-c,heel=edge-t-c,seat=lh+c;
    const left=P.balloon?[[-R,0],[heel,0],[heel,seat],[edge,seat],[edge,g+relief],[w/2,g+relief],[w/2,h],[-R,h]]:
      [[-R,0],[heel,0],[heel,seat],[edge,seat],[edge,h],[-R,h]];
    return {k,c,t,h,g,w,L,R,lh,relief,edge,heel,seat,left,right:left.map(([x,z])=>[-x,z]).reverse(),
      neck:P.balloon?h-g-relief:h-seat,fit:seat<h&&(!P.balloon||g+relief<h),travel:P.travel*k};}
  function pieces(P,D){const {c,t,g,w,L,lh,left,right,travel}=D,out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    for(let i=0;i<3;i++){const x=-w/2+i*(t+c);put(1,'girder ply '+(i+1),[box(x,x+t,-L/2,L/2,0,g)],0,[0,0,0]);}
    put(2,'left ledger',[box(-w/2-c-t,-w/2-c,-L/2,L/2,0,lh)],1,[-travel,0,0]);
    put(2,'right ledger',[box(w/2+c,w/2+c+t,-L/2,L/2,0,lh)],1,[travel,0,0]);
    put(3,'left joist',[xz(left,-t-c/2,-c/2)],0,[0,0,travel]);
    put(4,'right joist',[xz(right,c/2,t+c/2)],0,[0,0,travel]);return out;}
  function elevation(svg,P,D){const {c,t,h,g,w,L,R,lh,left,right,relief}=D,o=[];
    const poly=(q,tok,extra='')=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2" ${extra}/>`);
    const rc=(x,X,z,Z,tok)=>poly([[x,z],[X,z],[X,Z],[x,Z]],tok);
    for(let i=0;i<3;i++){const x=-w/2+i*(t+c);rc(x,x+t,0,g,'--p3');}
    rc(-w/2-c-t,-w/2-c,0,lh,'--p4');rc(w/2+c,w/2+c+t,0,lh,'--p4');
    poly(right,'--p6','opacity=".55"');poly(left,'--p5');
    o.push(`<path d="M${-w/2-t/2},${-h-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-R}" y="9" font-size="3">${P.balloon?'J · relieved above girder '+relief.toFixed(1)+' mm':'H · flush tops'} · load ↓ notch → ledger</text>`);
    svg.setAttribute('viewBox',`${-R-5} ${-h-16} ${2*R+10} ${h+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Built-up girder with ledger strips',eyebrow:'design-library / joinery / built-up-girder-ledgers',
    blurb:'Joist ends are notched over strips nailed along the foot of a three-ply girder. The balloon form laps above the girder without bearing on its top.',
    meta:[['Index','A10-07'],['Reference','NLMA 1929 · plate XI, H and J'],['Sizes','Typical 1929 actual sections · 4 mm/in']],
    how:['The notch ceiling bears on the ledger top. Ledger nails transfer that load into the girder; the ledger is not self-supporting. This arrangement puts the bearing low to equalize floor and wall shrinkage.',
      'H, for braced and western frames, has joists butted against the girder with flush tops. J uses shallower girder plies and overlapping joist tongues whose undersides must not bear on the girder top.',
      'Spike the girder plies together, nail each ledger to its side, then lower and spike the notched joist ends. Explode lifts both joists before withdrawing the strips outward. The girder stays.',
      'All nails and ply spikes are omitted. J uses a chosen one-inch relief above the girder. Print plies and joists on broad faces, strips on a side; watch the thin tongue left above that relief.',
      'Girder --p3 Overture red PETG; ledgers --p4 Overture white; left joist --p5 Overture green; right joist --p6 Anycubic translucent clear. The separate strips reveal which surface bears.'],
    public:{title:'Built-up girder with ledger strips',eyebrow:'Moraine Works / joinery / Built-up girder with ledger strips',
      blurb:'A low ledger on each side of a built-up girder carries a notched joist end.',
      meta:[['Reference','National Lumber Manufacturers Association · 1929 · plate XI, H/J'],['Forms','Braced and western · balloon']],
      how:['The joist notch bears on the ledger top. Nails connecting the ledger to the girder transfer the load; the drawn bearing alone cannot secure the strip.',
        'H has flush joist and girder tops. In J, the joist ends overlap above the girder, with a relief so their tongues do not bear there. The low seats address differential shrinkage.',
        'Assemble the girder, attach ledgers, then lower and spike the joists. Explode removes joists upward before ledgers move outward; the three girder plies stay.',
        'Nails are omitted. Sections use typical 1929 sizes, and the top relief in J is chosen as one inch. Print each member on a broad face and protect the thin relieved tongues; this model illustrates geometry.']},
    params:P,controls:[
      {type:'choice',key:'form',label:'Frame',options:[{label:'Braced / western H',set:{balloon:0}},{label:'Balloon J',set:{balloon:1}}],note:'Rebuilds the girder depth and joist end: J overlaps without top bearing.',affects:'all'},
      {key:'sc',label:'Scale',min:3,max:5,step:.25,unit:' mm/in',note:'Rebuilds the period sections, notches and member lengths.',affects:'all'},
      {key:'clr',label:'Bearing clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds each ledger seat, side gap and ply seam.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-70 -60 140 75',
    readouts:(P,D)=>[['Bearing gap',P.clr.toFixed(2)+' mm','ok'],['Remaining end depth',D.neck.toFixed(2)+' mm',D.fit&&D.neck>=3?'ok':'warn'],
      ['Ledger seat length',D.t.toFixed(2)+' mm',D.t<2?'warn':'ok'],['Above girder',P.balloon?D.relief.toFixed(2)+' mm — no bearing':'flush tops'],
      ['Assembly','ledgers → sides · joists ↓ onto ledgers']],
    parts:[{n:1,name:'girder plies',tok:'--p3',qty:3,status:'design'},{n:2,name:'ledger strips',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'left joist',tok:'--p5',qty:1,status:'design'},{n:4,name:'right joist',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.h/2],span:2.2*D.R,theta:-.8,phi:.95})
  });
})();
