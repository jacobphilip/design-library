// M17 — Captive hex-nut pocket; INDEX A5-17; no seed. mm, 2026-09-16.
// Choice: sleeve integral with the boss, preserving the specified three parts.
// Pocket opens +z; nut traps against rotation, not against escape from that face.
// Enlarged 10 mm AF teaching nut and 14 mm AF head surround a smooth Ø5 bolt.
// Defaults: nut / pocket 10 / 10.40 AF; bore Ø5.40; 0.20 per flat/radius.
// Nut floor and top recess 0.20; head-to-boss 0.20; sleeve wall 2.40.
// Nut wall 2.30; boss wall at hex corners 4.00. Threads are not modelled.
(function () {
  const A=Atlas, TAU=2*Math.PI;
  const P={width:20,height:12,nut_af:10,nut_h:4,bolt_d:5,head_af:14,head_h:4,
    sleeve_l:8,sleeve_wall:2.4,tip:2,clr:0.20,open:0};
  const circle=r=>Array.from({length:64},(_,i)=>[r*Math.cos(i*TAU/64),r*Math.sin(i*TAU/64)]);
  const hex=af=>Array.from({length:6},(_,i)=>[af/Math.sqrt(3)*Math.cos(i*TAU/6),af/Math.sqrt(3)*Math.sin(i*TAU/6)]);
  function derive(P) {
    const pocketAF=P.nut_af+2*P.clr, pocketR=pocketAF/Math.sqrt(3), nutR=P.nut_af/Math.sqrt(3);
    const bore=P.bolt_d/2+P.clr, sleeveR=bore+P.sleeve_wall;
    const floor=P.height-P.nut_h-2*P.clr, nutZ=floor+P.clr, headZ=P.height+P.clr;
    const boltZ=-P.sleeve_l-P.tip, nutWall=P.nut_af/2-bore, bossWall=P.width/2-pocketR;
    const wall=Math.min(nutWall,bossWall,P.sleeve_wall,floor);
    return {pocketAF,pocketR,nutR,bore,sleeveR,floor,nutZ,headZ,boltZ,nutWall,bossWall,wall,
      good:wall>=2 && sleeveR<P.width/2 && P.head_af>pocketAF,
      bearing:Math.sqrt(3)*P.nut_af*P.nut_h};
  }
  function pieces(P,D) {
    const h=P.width/2, outline=[[-h,-h],[h,-h],[h,h],[-h,h]];
    const base=A.poly(outline), pocket=A.poly(outline), sleeve=A.poly(circle(D.sleeveR)), nut=A.poly(hex(P.nut_af));
    base.holes.push(A.poly(circle(D.bore)));
    pocket.holes.push(A.poly(hex(D.pocketAF)));
    sleeve.holes.push(A.poly(circle(D.bore)));
    nut.holes.push(A.poly(circle(D.bore)));
    return [
      {part:1,tag:'boss with integral sleeve',geos:[A.extrude(base,D.floor),
        A.extrude(pocket,P.height-D.floor,D.floor),A.extrude(sleeve,P.sleeve_l,-P.sleeve_l)],
        at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'hex nut',geos:[A.extrude(nut,P.nut_h,D.nutZ)],at:[0,0,P.open],explode:[0,0,P.height*2]},
      {part:3,tag:'through bolt',geos:[A.extrude(A.poly(circle(P.bolt_d/2)),D.headZ-D.boltZ,D.boltZ),
        A.extrude(A.poly(hex(P.head_af)),P.head_h,D.headZ)],at:[0,0,2*P.open],explode:[0,0,P.height*4]}
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],top=D.headZ+P.head_h+2*P.open;
    svg.setAttribute('viewBox',`${-P.width/2-5} ${-top-7} ${P.width+10} ${top+P.sleeve_l+P.tip+18}`);
    const rect=(x,z,w,h,tok)=>bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    for(const s of [-1,1]) {
      rect(s<0?-P.width/2:D.bore,0,P.width/2-D.bore,D.floor,'--p3');
      rect(s<0?-P.width/2:D.pocketR,D.floor,P.width/2-D.pocketR,P.height-D.floor,'--p3');
      rect(s<0?-D.sleeveR:D.bore,-P.sleeve_l,P.sleeve_wall,P.sleeve_l,'--p3');
      rect(s<0?-D.nutR:D.bore,D.nutZ+P.open,D.nutR-D.bore,P.nut_h,'--p4');
    }
    rect(-P.bolt_d/2,D.boltZ+2*P.open,P.bolt_d,D.headZ-D.boltZ,'--p5');
    rect(-P.head_af/Math.sqrt(3),D.headZ+2*P.open,2*P.head_af/Math.sqrt(3),P.head_h,'--p5');
    bits.push(`<text x="${-P.width/2-3}" y="${P.sleeve_l+P.tip+7}" font-size="1.8" fill="var(--ink)">XZ · open top · flat gap ${P.clr.toFixed(2)}</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For fastening from one accessible side.</b> The pocket holds a hex nut against turning while a bolt passes through the boss and sleeve. The open face does not retain a loose nut against falling out; the completed assembly must cover it.',
    '<b>Assembly.</b> Drop the nut along −z into the top pocket, then pass the bolt down through the nut and sleeve. Remove the bolt upward before lifting the nut. Explode follows those axes; the sleeve stays with the boss.',
    '<b>What the sleeve does.</b> It lengthens the bolt guide below the boss. This coupon uses a smooth clearance bore in place of threads and an enlarged hex nut, so it shows capture and fit without pretending to clamp.',
    '<b>PETG and pine.</b> Print the boss sleeve-end down, with support beneath its overhanging square shoulder; print the nut flat and bolt on its side. Clean support scars and bore seams. The sleeve root can split across layers. A pine version needs enough grain around the hex corners to avoid splitting when tightened.',
    '<b>Colour.</b> Boss and integral sleeve are Overture red PETG (<code>--p3</code>), nut Overture white (<code>--p4</code>), bolt Overture green (<code>--p5</code>). White identifies the captive insert; green identifies the removable fastener.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Boss, nut and bolt each in their own colour — one marks the captive insert, one the removable fastener.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'Captive nut pocket',eyebrow:'projects / shop / joinery-catalogue / captive-nut-pocket',
    blurb:'A white hex nut in an open red boss, with a green bolt passing through an integral guide sleeve.',
    meta:[['Index','A5-17'],['Boss','20 mm square'],['State','design · unthreaded display coupon']],how,
    public:{title:'Captive nut pocket',eyebrow:'Moraine Works / joinery / captive nut pocket',
      blurb:'A hexagonal recess keeps a nut from spinning. A bolt passes through it and a guide sleeve, making a fastening point that needs access from only one side.',
      meta:[['Joint','Hex pocket with integral sleeve'],['Parts','Boss, nut, bolt'],['Fit','0.20 mm per mating face']],how: howPub},
    params:P,
    controls:[
      {key:'width',label:'Boss width',min:16,max:28,step:1,unit:' mm',affects:'all',note:'Square boss; the hex corners determine the thinnest outside wall.'},
      {key:'height',label:'Boss height',min:8,max:18,step:1,unit:' mm',affects:'all',note:'Adds material below the pocket without burying the nut.'},
      {key:'nut_af',label:'Nut across flats',min:9,max:12,step:0.5,unit:' mm',affects:'all',note:'Female pocket is this plus twice clearance; a small nut thins the bolt-hole wall.'},
      {key:'nut_h',label:'Nut thickness',min:3,max:6,step:0.5,unit:' mm',affects:'all',note:'Pocket depth follows the nut with a floor gap and a top recess.'},
      {key:'sleeve_l',label:'Sleeve length',min:4,max:16,step:1,unit:' mm',affects:'all',note:'Length of the integral guide below the boss; the bolt extends through it.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Per hex flat and bore radius; also the nut floor and head gaps.'},
      {key:'open',label:'Open — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Lifts the nut and lifts the bolt farther, exposing the upward-open pocket.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Nut / pocket across flats',P.nut_af.toFixed(2)+' / '+D.pocketAF.toFixed(2)+' mm','ok'],
      ['Bolt / through bore Ø',P.bolt_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Boss wall at hex corners',D.bossWall.toFixed(2)+' mm',D.bossWall>=2?'ok':'warn'],
      ['Nut / sleeve walls',D.nutWall.toFixed(2)+' / '+P.sleeve_wall.toFixed(2)+' mm',D.good?'ok':'warn'],
      ['Pocket floor',D.floor.toFixed(2)+' mm',D.floor>=2?'ok':'warn'],
      ['Hex side bearing area',D.bearing.toFixed(1)+' mm²'],
      ['Assembles along','nut −z, then bolt −z; top remains open',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'boss',dims:'open hex pocket and integral sleeve',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'nut',dims:'10 mm AF teaching hex, smooth bore',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'bolt',dims:'through shaft with hex head',qty:1,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[0,0,(P.height-P.sleeve_l)/2],span:Math.max(P.width,P.height+P.sleeve_l+P.head_h)*1.8,theta:-0.9,phi:0.85}),
    elevation,elevationBox:'-15 -24 30 42'
  });
})();
