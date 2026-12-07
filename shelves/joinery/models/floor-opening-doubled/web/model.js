// A10-20 · Floor opening, doubled trimmers/header; NLMA House Framing Details (1929), plates I and XVII.
// Seed: double-header board helpers. Plate I locates iron stirrups; XVII shows the doubled members.
// Choice: crop one end of a stair opening, with two tails and two top-hooked stirrups; far header omitted.
// Typical 1929 actual 2x10 = 1⅝×9½ throughout, sc=4 mm/in. Strap bends are schematic, not sized by plate I.
// Load −z: tails via omitted end nails → header → stirrup bottom seats → top hooks on trimmer tops.
// Trimmers carry the reaction to remote supports. Butt faces alone cannot carry the tails' vertical load.
// Default .20 at every bearing/end/ply face; real separate stirrups, no solid filling of their cradles.
// Explode +z: tails, header pair, stirrups; doubled trimmers stay. Nails omitted, no pegs.
// Opening width and clearance rebuild; Explode is rigid motion. Coupon lengths are chosen.
(function(){
  const A=Atlas,P={sc:4,t:1.625,h:9.5,opening:20,length:28,strap:.25,seat:2.5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,h=P.h*k,o=P.opening*k/2,L=P.length*k,s=P.strap*k,
    seat=P.seat*k,pair=2*t+c,end=o-s-2*c,tail=pair+c,outer=o+pair;
    return {k,c,t,h,o,L,s,seat,pair,end,tail,outer,bearing:seat-s-2*c,fit:o-c-s-end};}
  function pieces(P,D){const {c,t,h,o,L,s,seat,pair,end,tail,outer}=D,a=[];
    const put=(part,tag,geos,stage,lift)=>a.push({part,tag,geos,at:[0,0,0],stage,explode:[0,0,lift]});
    for(const sign of [-1,1]){
      for(let j=0;j<2;j++){const x=sign<0?-o-j*(t+c)-t:o+j*(t+c);
        put(1,'trimmer '+sign+' ply '+j,[box(x,x+t,-L/2,L/2,0,h)],0,0);}
      const x=sign*o/2;put(3,'tail '+sign,[box(x-t/2,x+t/2,tail,L/2,0,h)],0,h*3);
      // A bent strap: bottom seat, inside vertical leg, hook over both trimmer plies.
      const ranges=sign>0?[[o-seat,o-c,-s-c,-c],[o-s-c,o-c,-c,h+c+s],[o-c,outer,h+c,h+c+s]]:
        [[-o+c,-o+seat,-s-c,-c],[-o+c,-o+s+c,-c,h+c+s],[-outer,-o+c,h+c,h+c+s]];
      put(4,'stirrup '+sign,ranges.map(([x,X,z,Z])=>box(x,X,-c,pair+c,z,Z)),2,h);
    }
    for(let j=0;j<2;j++){const y=j*(t+c);put(2,'header ply '+j,[box(-end,end,y,y+t,0,h)],1,h*2);}
    return a;}
  function elevation(svg,P,D){const {c,t,h,o,L,s,seat,pair,end,tail,outer}=D,a=[];
    const r=(x,X,y,Y,tok)=>a.push(`<rect x="${x}" y="${y}" width="${X-x}" height="${Y-y}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    // Plan, opening toward negative y; both plies and the two tails remain separate.
    for(const sign of [-1,1]){for(let j=0;j<2;j++){const x=sign<0?-o-j*(t+c)-t:o+j*(t+c);r(x,x+t,-L/2,L/2,'--p3');}
      const x=sign*o/2;r(x-t/2,x+t/2,tail,L/2,'--p5');
      if(sign>0)r(o-c,outer,-c,pair+c,'--p6');else r(-outer,-o+c,-c,pair+c,'--p6');}
    for(let j=0;j<2;j++)r(-end,end,j*(t+c),j*(t+c)+t,'--p4');
    a.push(`<text x="${-o/2}" y="${-L/4}" font-size="4">OPENING</text><text x="${-outer}" y="${-L/2-5}" font-size="3">PLAN · doubled sides and header · two tails</text>`);
    // Transverse elevation below the plan shows the gravity-bearing strap seats.
    const base=L/2+h+12,rr=(x,X,z,Z,tok)=>r(x,X,base-Z,base-z,tok);
    for(const sign of [-1,1]){for(let j=0;j<2;j++){const x=sign<0?-o-j*(t+c)-t:o+j*(t+c);rr(x,x+t,0,h,'--p3');}
      const q=sign>0?[[o-seat,o-c,-s-c,-c],[o-s-c,o-c,-c,h+c+s],[o-c,outer,h+c,h+c+s]]:
        [[-o+c,-o+seat,-s-c,-c],[-o+c,-o+s+c,-c,h+c+s],[-outer,-o+c,h+c,h+c+s]];
      q.forEach(([x,X,z,Z])=>rr(x,X,z,Z,'--p6'));}
    rr(-end,end,0,h,'--p4');
    a.push(`<path d="M0,${base-h-10}v8m-2,-3l2,3 2,-3 M${end-seat/2},${base-h/2}v${h/3}m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    a.push(`<text x="${-outer}" y="${base+10}" font-size="3">Load ↓ header → bottom seats → hooks → trimmer tops</text>`);
    svg.setAttribute('viewBox',`${-outer-6} ${-L/2-12} ${2*outer+12} ${base+L/2+27}`);svg.innerHTML=a.join('');}
  Atlas.run({title:'Floor opening with doubled framing',eyebrow:'design-library / joinery / floor-opening-doubled',
    blurb:'A doubled header catches two cut joist tails between doubled trimmers. Two iron stirrups carry the header ends onto the trimmer tops.',
    meta:[['Index','A10-20'],['Reference','NLMA 1929 · plates I and XVII'],['Sections','Typical 2x10 · 1⅝ × 9½ actual · 4 mm/in']],
    how:['At a stair or chimney opening, cut joists end at a header instead of crossing the void. Their end nails transfer load into the doubled header, which passes it through stirrups into the doubled trimmers.',
      'Set the trimmers, lower the stirrup hooks over them, lower the header pair onto the bottom seats, then place and end-nail the tails. Explode lifts tails, header pair and stirrups in that order; trimmers stay.',
      'Plate I calls out iron stirrups; plate XVII shows doubled headers and trimmers. The strap section and square bends here are a schematic interpretation, not a hardware fabrication detail.',
      'End nails, ply nails, remote supports and the far end of the opening are omitted. A plain butt cannot support the tails vertically: the omitted end nails are essential to that load path.',
      'Print boards on broad side faces. Lay each stirrup on its broad bent-profile face so its corners remain in the bed plane; the thin strap bends are fragile.',
      'Trimmers --p3 Overture red PETG; headers --p4 Overture white; tails --p5 Overture green; stirrups --p6 Anycubic translucent clear. Separate roles expose the load around the open bay.'],
    public:{title:'Floor opening with doubled framing',eyebrow:'Moraine Works / joinery / Floor opening with doubled framing',
      blurb:'Doubled trimmers and a doubled header route floor loads around an opening, with stirrups beneath the header ends.',
      meta:[['Reference','NLMA · House Framing Details · 1929 · plates I and XVII'],['Scale','Typical 2x10 sections at 4 mm/in']],
      how:['The cut joist tails transfer load through end nails into the header pair. The header bears on stirrup seats, whose hooks transfer the load onto the trimmer tops and onward to remote supports.',
        'Hang the stirrups over the doubled trimmers, lower the header pair into the seats, then place and end-nail the tails. Explode reverses the placement, leaving the trimmers fixed.',
        'The floor plan identifies iron stirrups and the framing detail shows doubled members. The strap thickness and bends are schematic choices; this is not a specification for making hardware.',
        'End nails, ply nails, remote supports and the far header are omitted. The tail butt faces alone cannot support gravity load. These typical sections do not establish span or capacity.',
        'Print boards on broad faces and each stirrup on the broad face of its bent profile. Protect the thin bends and keep the seat faces flat.']},
    params:P,controls:[{key:'opening',label:'Opening width',min:16,max:26,step:1,unit:' in',note:'Rebuilds header length and moves the doubled trimmers and stirrups.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the bearing, end and ply gaps per face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-60 -70 120 190',
    readouts:(P,D)=>[['Fit per face',D.c.toFixed(2)+' mm',Math.abs(D.fit-D.c)<1e-6?'ok':'warn'],['Header seat engagement',D.bearing.toFixed(2)+' mm',D.bearing<2?'warn':'ok'],
      ['Strap thickness',D.s.toFixed(2)+' mm · schematic',D.s<.8?'warn':'ok'],['Tail support','end nails required; omitted from geometry'],['Assembly','stirrups ↓ · header pair ↓ · tails ↓ · end nails']],
    parts:[{n:1,name:'trimmer plies',tok:'--p3',qty:4,status:'design'},{n:2,name:'header plies',tok:'--p4',qty:2,status:'design'},
      {n:3,name:'joist tails',tok:'--p5',qty:2,status:'design'},{n:4,name:'iron stirrups',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,D.h/2],span:Math.max(2*D.outer,D.L)*1.2,theta:-.8,phi:.75})});
})();
