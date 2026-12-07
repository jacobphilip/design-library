// M25 — Heat-set insert boss; INDEX A5-15; no seed. mm, 2026-09-17.
// Choice: enlarged Ø8 insert and Ø11 screw head around a smooth M3 stand-in.
// Knurling and threads omitted; the removable display insert is not a heat-fit mesh.
// Assumed pilot Ø7.60, not a supplier specification; lower pilot remains visible.
// Installed seat Ø8.40 / insert Ø8; screw Ø3 / bore Ø3.40: 0.20 radial gaps.
// Defaults: boss wall 5.80, insert wall 2.30, floor 2; insert end gaps 0.20.
(function () {
  const A=Atlas;
  const P={width:20,height:12,insert_d:8,insert_h:6,pilot_shrink:0.4,floor:2,
    screw_d:3,screw_tip:1,head_r:5.5,head_h:3,clr:0.20,open:0};
  function derive(P) {
    const seat=P.insert_d/2+P.clr, pilot=(P.insert_d-P.pilot_shrink)/2;
    const bore=P.screw_d/2+P.clr, seatZ=P.height-P.insert_h-2*P.clr;
    const insertZ=seatZ+P.clr, headZ=P.height+P.clr;
    const bossWall=P.width/2-seat, insertWall=P.insert_d/2-bore, pilotDepth=seatZ-P.floor;
    return {seat,pilot,bore,seatZ,insertZ,headZ,bossWall,insertWall,pilotDepth,
      good:Math.min(bossWall,insertWall,P.floor)>=2 && pilotDepth>0 && pilot>bore && P.head_r>seat,
      area:Math.PI*P.insert_d*P.insert_h};
  }
  function pieces(P,D) {
    const h=P.width/2, outline=[[-h,-h],[h,-h],[h,h],[-h,h]];
    const layer=(r,z,t)=>{const s=A.poly(outline);s.holes.push(A.circ(r));return A.extrude(s,t,z);};
    return [
      {part:1,tag:'boss with pilot and installed seat',geos:[layer(D.bore,0,P.floor),
        layer(D.pilot,P.floor,D.pilotDepth),layer(D.seat,D.seatZ,P.height-D.seatZ)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'heat-set insert stand-in',geos:[A.tube(P.insert_d/2,D.bore,P.insert_h,0,0,D.insertZ)],
        at:[0,0,P.open],explode:[0,0,P.height*2]},
      {part:3,tag:'M3 screw stand-in',geos:[A.cyl(P.screw_d/2,P.screw_d/2,D.headZ+P.screw_tip,0,0,-P.screw_tip),
        A.cyl(P.head_r,P.head_r,P.head_h,0,0,D.headZ)],at:[0,0,2*P.open],explode:[0,0,P.height*4]}
    ];
  }
  function elevation(svg,P,D) {
    const bits=[],top=D.headZ+P.head_h+2*P.open;
    svg.setAttribute('viewBox',`${-P.width/2-5} ${-top-6} ${P.width+10} ${top+P.screw_tip+15}`);
    const rect=(x,z,w,h,tok)=>bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    for(const side of [-1,1]) {
      for(const [r,z,t] of [[D.bore,0,P.floor],[D.pilot,P.floor,D.pilotDepth],[D.seat,D.seatZ,P.height-D.seatZ]])
        rect(side<0?-P.width/2:r,z,P.width/2-r,t,'--p3');
      rect(side<0?-P.insert_d/2:D.bore,D.insertZ+P.open,D.insertWall,P.insert_h,'--p4');
    }
    rect(-P.screw_d/2,-P.screw_tip+2*P.open,P.screw_d,D.headZ+P.screw_tip,'--p5');
    rect(-P.head_r,D.headZ+2*P.open,2*P.head_r,P.head_h,'--p5');
    bits.push(`<text x="${-P.width/2}" y="7" font-size="1.8" fill="var(--ink)">XZ · pilot Ø${(2*D.pilot).toFixed(2)} · installed seat Ø${(2*D.seat).toFixed(2)}</text>`);
    svg.innerHTML=bits.join('');
  }
  const how=[
    '<b>For a serviceable screw.</b> A brass insert gives a plastic boss a reusable thread. The surrounding plastic takes pull-out and tightening loads; a thin boss can split or soften. This enlarged teaching insert shows the load path, not a rated fastening.',
    '<b>Assembly.</b> A real insert enters the pilot along −z with controlled heat; softened plastic fills its knurls. Here the upper seat has display clearance so the insert can lift out. Insert first, screw second; Explode lifts the screw farther to expose both.',
    '<b>Pilot versus seat.</b> The smaller lower bore represents the unheated pilot. Its assumed diameter follows insert diameter minus the pilot reduction; use the actual insert supplier’s hole specification for a working part. Smooth bores replace threads and the enlarged head makes the screw visible.',
    '<b>PETG and pine.</b> Print the boss base down, insert end down and screw on its side with head support. Watch bore seams, boss splitting across layers and heat distortion. The coloured insert is a cold teaching piece; use brass for heat setting. Pine needs a wood insert or captive nut instead of this heat-setting process.',
    '<b>Colour.</b> Boss is Overture red PETG (<code>--p3</code>), insert Overture white (<code>--p4</code>), screw Overture green (<code>--p5</code>). The insert colour distinguishes the permanent threaded seat from the removable screw.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Boss, insert and screw each in their own colour — the insert marks the permanent seat, the screw the removable fastener.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title:'Heat-set insert boss',eyebrow:'projects / shop / joinery-catalogue / heat-set-insert-boss',
    blurb:'A white insert sits in a red boss around a green M3 screw stand-in. The section separates the pilot from the installed seat.',
    meta:[['Index','A5-15'],['Boss','20 mm square'],['State','design · enlarged smooth hardware']],how,
    public:{title:'Heat-set insert boss',eyebrow:'Moraine Works / joinery / heat-set insert boss',
      blurb:'A metal insert gives a plastic part a thread that can be used again. Pull the model apart to see the insert, its supporting wall and the screw.',
      meta:[['Joint','Insert in a plastic boss'],['Pilot','Assumed, supplier-dependent'],['Fit','0.20 mm display clearance']],how:howPub},
    params:P,
    controls:[
      {key:'width',label:'Boss width',min:14,max:28,step:1,unit:' mm',affects:'all',note:'Outside stock; sets the plastic wall around the installed seat.'},
      {key:'height',label:'Boss height',min:10,max:18,step:1,unit:' mm',affects:'all',note:'Adds pilot depth below the insert while keeping its top recessed.'},
      {key:'insert_d',label:'Insert outside diameter',min:7,max:10,step:0.5,unit:' mm',affects:'all',note:'Enlarged teaching insert; both pilot and installed seat follow it.'},
      {key:'insert_h',label:'Insert length',min:4,max:8,step:0.5,unit:' mm',affects:'all',note:'Length supported by the installed seat; longer inserts reduce pilot depth.'},
      {key:'pilot_shrink',label:'Pilot diameter reduction',min:0.2,max:0.8,step:0.1,unit:' mm',affects:'all',note:'Unheated pilot is smaller than the insert by this assumed amount.'},
      {key:'clr',label:'Clearance per face',min:0,max:0.6,step:0.05,unit:' mm',affects:'all',note:'Installed seat and screw bore radial gaps; also insert end and head gaps.'},
      {key:'open',label:'Open — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Lifts the insert along +z and the screw twice as far.'}
    ],
    derive,pieces,
    readouts:(P,D)=>[
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr===0?'warn':'ok'],
      ['Assumed pilot / installed seat Ø',(2*D.pilot).toFixed(2)+' / '+(2*D.seat).toFixed(2)+' mm'],
      ['Screw / bore Ø',P.screw_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Remaining boss wall',D.bossWall.toFixed(2)+' mm',D.bossWall>=2?'ok':'warn'],
      ['Insert wall',D.insertWall.toFixed(2)+' mm',D.insertWall>=2?'ok':'warn'],
      ['Pilot below insert',D.pilotDepth.toFixed(2)+' mm',D.pilotDepth>0?'ok':'warn'],
      ['Insert envelope bearing area',D.area.toFixed(1)+' mm²'],
      ['Assembles along','insert −z, then screw −z',D.good?'ok':'warn']
    ],
    parts:[
      {n:1,name:'boss',dims:'pilot below installed insert seat',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'insert',dims:'enlarged brass insert stand-in, smooth bore',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'screw',dims:'M3 smooth shaft, enlarged head',qty:1,status:'design',tok:'--p5'}
    ],
    view:(P,D)=>({center:[0,0,P.height/2],span:Math.max(P.width,P.height+P.head_h)*1.8,theta:-0.9,phi:0.85}),
    elevation,elevationBox:'-15 -22 30 32'
  });
})();
