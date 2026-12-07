// A6-66 · Threshing-floor plank pinned to its sleepers ✅ HABS NY-6133 (Johannes Decker Barn) sheet 1: "12½" WIDE PLANK
// "THRESHING" FLOOR PEGGED WITH 1" SQ. PINS"; sheet 4 draws the sleepers in section (≈ 9½ x 5½). No seed.
// One sleeper along the barn; three planks across it, edge to edge; the middle plank in two lengths butted over the sleeper's
// centreline (the butts staggered, as the plan draws the plank ends). Every length is held by two square pins driven through a
// square hole in the plank into a blind square hole in the sleeper. Scale: stock = the sleeper's width (9½ in).
// Load −z: hooves and the flail bear through the plank onto the sleeper's top. The pins hold the plank against lifting (+z, the
// plank cupping or springing) and sliding (±x, ±y) by their grip and their faces in the holes (gap clr each face).
// Choices: plank 2 in thick (ESTIMATED, the section draws ~1¾), pins 1 in square through the plank and 2 in into the sleeper.
// Explode: the pins come out first (+z), then the planks lift; the sleeper stays. Dimension controls rebuild the geometry.
// Print the sleeper on its side, the planks flat, the pins upright in the third colour; no CSG — every hole is the part around it.
(function () {
  const A=Atlas,P={stock:20,plank_w:12.5,plank_t:2,sleeper_d:5.5,pin:1,embed:2,proud:.25,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // a slab x0..x1, y0..y1, z0..z1 with square holes [hx0,hx1,hy0,hy1] cut through it, emitted as boxes that miss the holes
  function holed(x0,x1,y0,y1,z0,z1,holes){const xs=[x0,x1,...holes.flatMap(h=>[h[0],h[1]])].filter(v=>v>=x0&&v<=x1).sort((a,b)=>a-b),out=[];
    for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];if(b-a<1e-6)continue;const m=(a+b)/2,cut=holes.filter(h=>h[0]<m&&h[1]>m).sort((p,q)=>p[2]-q[2]);let y=y0;
      for(const h of cut){if(h[2]>y)out.push(box(a,b,y,h[2],z0,z1));y=Math.max(y,h[3]);}if(y1>y)out.push(box(a,b,y,y1,z0,z1));}return out;}
  function derive(P){const k=P.stock/9.5,c=P.clr,sw=P.stock,sd=P.sleeper_d*k,pw=P.plank_w*k,pt=P.plank_t*k,pin=P.pin*k,emb=P.embed*k,pr=P.proud*k;
    const half=sw/2,pl=sw*1.5;                                                         // pl: the planks' length either side of the sleeper's centre
    const X=[-pw-c,0,pw+c];                                                            // plank centres along the sleeper, a gap clr between
    const yq=sw/4;                                                                     // a butted length's pins sit a quarter-sleeper off the butt
    return {k,c,sw,sd,pw,pt,pin,emb,pr,half,pl,X,yq,hole:pin+2*c,bearing:Math.min(sw,pw),wallX:(pw-2*(pin+2*c))/3};}
  function pieces(P,D){const {c,sw,sd,pw,pt,pin,emb,pr,half,pl,X,yq}=D,out=[],h=pin/2+c;
    const pins=[];                                                                     // [x,y,plank index,length]
    X.forEach((x,i)=>{if(i===1){for(const s of [-1,1])for(const t of [-1,1])pins.push([x+t*pw/4,s*yq,i,s]);}else for(const s of [-1,1])pins.push([x+s*pw/4,0,i,0]);});   // two pins to every length
    const sq=(x,y)=>[x-h,x+h,y-h,y+h];
    out.push({part:1,tag:'sleeper / along the barn, the pins\' blind holes in its top',geos:[box(-1.6*pw-c,1.6*pw+c,-half,half,-sd,-emb),...holed(-1.6*pw-c,1.6*pw+c,-half,half,-emb,0,pins.map(p=>sq(p[0],p[1])))],
      at:[0,0,0],stage:2,explode:[0,0,0],union:true});
    X.forEach((x,i)=>{const mine=pins.filter(p=>p[2]===i),ex=[0,0,pt+emb+sd+P.open],x0=x-pw/2,x1=x+pw/2;
      if(i!==1){out.push({part:2,tag:`plank ${i+1} / across the sleeper, pinned`,geos:holed(x0,x1,-pl,pl,0,pt,mine.map(p=>sq(p[0],p[1]))),at:[0,0,0],stage:1,explode:ex,union:true});return;}
      for(const s of [-1,1]){const [a,b]=s<0?[-pl,-c/2]:[c/2,pl];
        out.push({part:2,tag:`plank 2, ${s<0?'first':'second'} length / butted over the sleeper, pinned`,geos:holed(x0,x1,a,b,0,pt,mine.filter(p=>p[3]===s).map(p=>sq(p[0],p[1]))),at:[0,0,0],stage:1,explode:ex,union:true});}});
    pins.forEach(([x,y,i],n)=>out.push({part:3,tag:`pin ${n+1} / 1 in square, through plank ${i+1} into the sleeper`,geos:[box(x-pin/2,x+pin/2,y-pin/2,y+pin/2,-emb+c,pt+pr)],
      at:[0,0,0],stage:0,explode:[0,0,2*(pt+emb+sd)+P.open]}));
    return out;}
  function elevation(svg,P,D){const {c,sw,sd,pw,pt,pin,emb,pr,half,pl,X}=D,o=[];
    const R=(x,z,dx,dz,t)=>o.push(`<rect x="${x.toFixed(2)}" y="${(-z-dz).toFixed(2)}" width="${dx.toFixed(2)}" height="${dz.toFixed(2)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    // left: section along the sleeper through plank 1's pins; right: section across, through the butt of plank 2
    R(-1.6*pw,-sd,3.2*pw,sd,'--p3');
    for(const x of X)R(x-pw/2+c/2,0,pw-c,pt,'--p4');
    for(const s of [-1,1])R(X[0]+s*pw/4-pin/2,-emb,pin,emb+pt+pr,'--p5');
    const x0=1.6*pw+8;R(x0-half,-sd,sw,sd,'--p3');R(x0-pl,0,pl-c/2,pt,'--p4');R(x0+c/2,0,pl-c/2,pt,'--p4');
    for(const s of [-1,1])R(x0+s*D.yq-pin/2,-emb,pin,emb+pt+pr,'--p5');
    o.push(`<path d="M${X[2]},${-pt-9}v6m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${-1.6*pw}" y="${sd+5}" font-size="3">Along the sleeper: load ↓ through the plank · across: the butt over the sleeper, a pin each side</text>`);
    svg.setAttribute('viewBox',`${-1.6*pw-3} ${-pt-pr-12} ${3.2*pw+11+2*pl+3} ${pt+pr+sd+22}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/item/ny1150/';
  Atlas.run({title:'Threshing-floor plank pinned to its sleepers',eyebrow:'design-library / joinery / threshing-floor-pins',
    blurb:'Wide planks laid across a barn\'s threshing aisle on sleepers, each length held down by two square oak pins driven into the sleeper; one plank in two lengths, butted over the sleeper. The Dutch barn\'s threshing floor.',
    meta:[['Index','A6-66'],['Reference','✅ HABS NY-6133 sheets 1 and 4'],['Interfaces','plank on sleeper, pin in two square holes']],
    how:['Hooves and the flail come straight down through the plank onto the sleeper\'s top. The pins do the rest: they stop a plank lifting as it dries and cups, and stop it creeping sideways, so the joints stay tight enough that no grain falls through.',
      'Lay the sleepers on the levelled earth, then the planks across them, edge to edge. Bore through the plank into the sleeper, drive a square pin into each round-cornered square hole, cut it off a hair proud. Where a plank is in two lengths the butt lands on a sleeper with a pin each side; the next plank\'s butt goes on a different sleeper.',
      '<a href="'+src+'">HABS NY-6133, the Johannes Decker Barn</a>: sheet 1 — "12½" wide plank threshing floor pegged with 1" sq. pins"; sheet 4 draws the sleepers. The plank\'s thickness and where the pins go are this page\'s reading.',
      'GAP: no 12 in planks or square oak pin stock are recorded here; the printed coupon is the point. Explode pulls the pins first, then the planks.',
      'Print the sleeper on its side, the planks flat, the pins upright — at this scale a pin is about 2 mm square, so print them in a batch and check one fits before the rest.',
      'Sleeper --p3 Overture red PETG; planks --p4 Overture white PETG; pins --p5 the third colour so each one reads.'],
    public:{title:'Threshing-floor plank pinned to its sleepers',eyebrow:'Moraine Works / joinery / Threshing-floor plank pinned to its sleepers',
      blurb:'A barn\'s threshing floor: planks a foot wide laid across sleepers, every length held down by two square oak pins driven into the sleeper below.',
      meta:[['Reference','✅ Historic American Buildings Survey NY-6133, the Johannes Decker Barn, sheets 1 and 4'],['Interfaces','plank on sleeper, square pins']],
      how:['The load is straight down — hooves, wagons and the flail — and the sleeper carries it. The pins keep each plank flat and in place as it dries, so the seams stay tight and the grain stays on the floor.',
        'Sleepers go down along the barn, the planks across them edge to edge. Each crossing is bored through into the sleeper and a square pin driven home. A long plank comes in two lengths, butted over a sleeper with a pin each side, and the butts are staggered from plank to plank.',
        'From <a href="'+src+'">the Historic American Buildings Survey drawings of the Johannes Decker Barn</a>, Shawangunk, New York: "12½-inch wide plank threshing floor, pegged with 1-inch square pins".',
        'Explode draws the pins out first, then lifts the planks; the sleeper stays.',
        'Each part has its own colour: the sleeper, the planks, and the pins, which are small enough to need a careful look.']},
    params:P,controls:[
      {key:'stock',label:'Sleeper width',min:15,max:40,step:.5,unit:' mm',note:'Scales everything; the drawing\'s sleeper is 9½ in wide.',affects:'all'},
      {key:'plank_w',label:'Plank width',min:9,max:16,step:.5,unit:' in',note:'The record\'s planks are 12½ in; wider planks, fewer seams.',affects:'all'},
      {key:'plank_t',label:'Plank thickness',min:1.5,max:3,step:.25,unit:' in',note:'Thicker planks span between sleepers better; the pins get longer.',affects:'all'},
      {key:'pin',label:'Pin size',min:.75,max:1.5,step:.125,unit:' in',note:'The record\'s pins are 1 in square; a bigger pin grips harder and weakens the plank more.',affects:'all'},
      {key:'embed',label:'Pin depth in the sleeper',min:1,max:3.5,step:.25,unit:' in',note:'How far each pin goes into the sleeper: its hold-down.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap per face round each pin and at the butt.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-90 -25 230 45',
    readouts:(P,D)=>[['Plank / pin',`${P.plank_w}" plank, ${P.pin}" pin: ${(P.plank_w/P.pin).toFixed(1)} : 1`,P.plank_w/P.pin<8?'warn':'ok'],
      ['Wood left beside the pins',D.wallX.toFixed(1)+' mm',D.wallX<2*D.pin?'warn':'ok'],['Pin depth in the sleeper',(D.emb/D.k).toFixed(2)+' in of '+P.sleeper_d+' in',P.embed>P.sleeper_d*.6?'warn':'ok'],
      ['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−z: planks laid on, pins driven down']],
    works:{stroke:'explode',touch:[['plank 1','sleeper'],['plank 3','sleeper'],['plank 2, first length','sleeper'],['plank 2, second length','sleeper'],['pin 1','plank 1'],['pin 1','sleeper']],moves:['pin 1','plank 1'],stays:['sleeper']},
    parts:[{n:1,name:'sleeper',tok:'--p3',qty:1,status:'design'},{n:2,name:'planks',tok:'--p4',qty:4,status:'design'},{n:3,name:'square pins',tok:'--p5',qty:8,status:'design'}],
    view:(P,D)=>({center:[0,0,0],span:1.15*Math.max(3.4*D.pw,2*D.pl),theta:-.7,phi:.95})
  });
})();
