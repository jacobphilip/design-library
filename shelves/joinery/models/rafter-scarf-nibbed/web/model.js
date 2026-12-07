// A6-46 · Halved and nibbed rafter scarf, two pins ✅ HABS TX-342 sheet 6 detail 7-C (the Inge-Stoneham House, Texas, 1850s), called on the
// main roof's rafter at mid-slope in sheet 5's section A-A. Reading it: two lengths of rafter meet end to end; each is halved over the lap —
// the lower length keeps its lower half, the upper length its upper half — and each half ends in a small nib that drops into a notch in the
// other, so the joint cannot draw apart along the rafter; two pins go down through the lap. Drawn level here (in the roof it lies at the pitch).
// Load: the rafter's bending passes across the lap through the halves' faces; tension along it through the nibs and the pins.
// Defaults (mm, a coupon): rafter 12 × 24; lap 64; nibs 5 long, 3 high; pins 4 square (the sheet draws them round); every face 0.20 apart.
// Explode: the pins lift out (+z, stage 0); the upper length lifts off (+z, stage 1); the lower length stays.
(function () {
  const A=Atlas,P={rt:12,rh:24,lp:64,nb:5,nd:3,pin:4,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,h=P.rh/2,xp=[P.lp/3,2*P.lp/3];return {c,h,xp,ok:P.nd<h-4&&P.nb*3<P.lp};}
  // a box with square bores (the pins) through it along z: sliced in x round each pin, and in y round the pin inside that band
  function bored(x,X,y,Y,z,Z,pins,r){const g=[];let a=x;for(const p of pins.filter(p=>p+r>x&&p-r<X).sort((p,q)=>p-q)){const b0=Math.max(x,p-r),b1=Math.min(X,p+r);
      if(b0>a)g.push(box(a,b0,y,Y,z,Z));g.push(box(b0,b1,y,-r,z,Z),box(b0,b1,r,Y,z,Z));a=b1;}if(X>a)g.push(box(a,X,y,Y,z,Z));return g;}
  function pieces(P,D){const {c,h,xp}=D,out=[],y0=-P.rt/2,y1=P.rt/2,L=P.lp,nb=P.nb,nd=P.nd,r=P.pin/2+c;
    const pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(1,'lower length',[box(-90,0,y0,y1,0,P.rh),...bored(0,nb+2*c,y0,y1,0,h-nd-c,xp,r),...bored(nb+2*c,L-nb,y0,y1,0,h-c/2,xp,r),...bored(L-nb,L,y0,y1,0,h+nd,xp,r)],2,[0,0,0]);
    pc(2,'upper length',[box(L+c,L+90,y0,y1,0,P.rh),...bored(c,nb+c,y0,y1,h-nd,P.rh,xp,r),...bored(nb+c,L-nb-c,y0,y1,h+c/2,P.rh,xp,r),...bored(L-nb-c,L+c,y0,y1,h+nd+c,P.rh,xp,r)],1,[0,0,1.8*P.rh]);
    xp.forEach((x,k)=>pc(3,`pin ${k+1}`,[box(x-P.pin/2,x+P.pin/2,-P.pin/2,P.pin/2,-3,P.rh+3)],0,[0,0,3.4*P.rh]));
    return out;}
  function elevation(svg,P,D){const {c,h,xp}=D,L=P.lp,nb=P.nb,nd=P.nd,o=[],poly=(q,tok)=>o.push(`<polygon points="${q.map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly([[-30,0],[L,0],[L,h+nd],[L-nb,h+nd],[L-nb,h],[nb+2*c,h],[nb+2*c,h-nd],[0,h-nd],[0,P.rh],[-30,P.rh]],'--p3');
    poly([[L+30,P.rh],[c,P.rh],[c,h-nd],[nb+c,h-nd],[nb+c,h+c],[L-nb-c,h+c],[L-nb-c,h+nd+c],[L+c,h+nd+c],[L+c,0],[L+30,0]],'--p4');
    for(const x of xp)o.push(`<rect x="${(x-P.pin/2).toFixed(2)}" y="${(-P.rh-3).toFixed(2)}" width="${P.pin}" height="${P.rh+6}" fill="var(--p1)" stroke="var(--ink)" stroke-width=".2"/>`);
    o.push(`<text x="-30" y="12" font-size="3.4">Side view: the halves, the nibs in their notches, two pins</text>`);
    svg.setAttribute('viewBox',`-36 ${(-P.rh-10).toFixed(1)} ${(L+72).toFixed(1)} ${(P.rh+26).toFixed(1)}`);svg.innerHTML=o.join('');}
  const how=['A rafter longer than the mill will saw is made of two lengths joined somewhere along the slope. Here they are halved over a lap: the lower length keeps its lower half, the upper length its upper half, so the two halves lie one on the other and the rafter keeps its full depth through the joint.',
    'Each half ends in a small nib — a lip a few millimetres high — that drops into a notch cut in the other length. Pulled along the rafter the nibs hook against each other, so the joint cannot slide apart; two pins through the lap hold the halves together. The Texas house this comes from has it halfway up the long rafters of its main roof.',
    'Explode lifts the pins out, then the upper length off the lower.'];
  Atlas.run({title:'Halved and nibbed rafter scarf',eyebrow:'design-library / joinery / rafter-scarf-nibbed',
    blurb:'Two lengths of rafter joined at mid-slope: halved over a lap, a nib at the end of each half hooked into a notch in the other, two pins through.',
    meta:[['Index','A6-46'],['Reference','✅ HABS TX-342 sheet 6 detail 7-C (the Inge-Stoneham House)'],['Interfaces','halved lap; nibs in notches; two pins']],
    how:[...how,'Lower length --p3 Overture green PETG; upper length --p4 Overture white PETG; pins --p1 Anycubic translucent purple PETG. Print the lengths on a side, the pins lengthwise.'],
    public:{title:'Halved and nibbed rafter scarf',eyebrow:'Moraine Works / joinery / Halved and nibbed rafter scarf',
      blurb:'Two lengths of rafter joined at mid-slope: halved over a lap, a nib at the end of each half hooked into a notch in the other, two pins through.',
      meta:[['Reference','✅ Historic American Buildings Survey TX-342, the Inge-Stoneham House, detail 7-C'],['Interfaces','halved lap; nibs in notches; two pins']],how},
    params:P,controls:[
      {key:'lp',label:'Lap length',min:40,max:100,step:2,unit:' mm',note:'Rebuilds. The pins move with it.',affects:'all'},
      {key:'nd',label:'Nib height',min:1,max:6,step:.5,unit:' mm',note:'Rebuilds.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face and bore.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-36 -34 136 50',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Nib',`${P.nb} long × ${P.nd} high`,D.ok?'ok':'warn'],['Assembly order','lower length · upper length ↓ onto it · pins ↓']],
    works:{touch:[['upper length','lower length'],['pin 1','lower length'],['pin 1','upper length'],['pin 2','lower length']]},
    parts:[{n:1,name:'lower length',tok:'--p3',qty:1,status:'design'},{n:2,name:'upper length',tok:'--p4',qty:1,status:'design'},{n:3,name:'pin',tok:'--p1',qty:2,status:'design'}],
    view:(P,D)=>({center:[P.lp/2,0,P.rh/2],span:2.2*P.lp,theta:-2.0,phi:1.2})});
})();
