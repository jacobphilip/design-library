// A6-11 · Common-rafter seat on a principal purlin · catalogue A6-11, principal-and-common member roles.
// Seed: principal-rafter-heel's x–z extrusion idiom; chosen level seat in common over a longitudinal purlin.
// Choice: one supported crossing, no peg; purlin is the larger member below, common continues over it.
// Load −z is stopped by the common's level seat on the purlin top; the outer heel limits inward (+x) travel.
// A bare seat neither locks uplift nor ties roof spread. Defaults: 8 mm seat, 4.8 mm normal notch, 11.2 remaining.
// Every bearing face .20 mm apart: level seat and vertical heel; all remaining purlin faces miss the common.
// Explode: common +z (stage 0), purlin stays; reverse is a vertical drop onto the seat.
// Stock, pitch, seat fraction and clearance rebuild; open is rigid common-rafter lift.
(function () {
  const A=Atlas,P={stock:20,purlin_l:4,common_l:4,common_w:.5,common_h:.8,seat:.4,rise:9,clr:.2,open:0};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(q,y,Y)=>A.extrude(A.poly(q),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){const s=P.stock,c=P.clr,a=Math.atan(P.rise/12),t=P.rise/12,cs=Math.cos(a),sn=Math.sin(a);
    const L=s*P.common_l,pl=s*P.purlin_l,w=s*P.common_w,h=s*P.common_h,seat=s*P.seat,heel=-s/2-c,exit=heel+seat;
    const low=x=>c+t*(x-exit),high=x=>low(x)+h/cs,notch=seat*sn,rem=h-notch;
    const rafter=[[-L/2,low(-L/2)],[heel,low(heel)],[heel,c],[exit,c],[L/2,low(L/2)],[L/2,high(L/2)],[-L/2,high(-L/2)]];
    return {s,c,L,pl,w,h,seat,heel,exit,low,high,notch,rem,rafter,bearing:seat-c,fit:seat<=s+2*c&&rem>0,
      top:high(L/2),bottom:Math.min(-s,low(-L/2))};}
  function pieces(P,D){return [
    {part:1,tag:'principal purlin',geos:[box(-D.s/2,D.s/2,-D.pl/2,D.pl/2,-D.s,0)],at:[0,0,0],stage:0,explode:[0,0,0]},
    {part:2,tag:'common rafter',geos:[xz(D.rafter,-D.w/2,D.w/2)],at:[0,0,P.open],stage:0,explode:[0,0,D.s*2]}];}
  function elevation(svg,P,D){const o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(rect(-D.s/2,D.s/2,-D.s,0),'--p3');poly(D.rafter,'--p4');
    const x=(D.heel+D.exit)/2,z=D.high(x);
    o.push(`<path d="M${x},${-z-13}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-D.L/2}" y="${-D.bottom+9}" font-size="3">Common above · principal purlin below · load ↓ level seat</text>`);
    svg.setAttribute('viewBox',`${-D.L/2-6} ${-D.top-16} ${D.L+12} ${D.top-D.bottom+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Common-rafter seat on a principal purlin',eyebrow:'design-library / joinery / rafter-on-purlin',
    blurb:'The common rafter crosses above a heavier principal purlin. A short level seat transfers roof load to the purlin at an intermediate support.',
    meta:[['Index','A6-11'],['Source','Catalogue description; ordinary seat geometry'],['Members','Common above; principal purlin below']],
    how:['This is the principal-and-common arrangement: the longitudinal principal purlin supports a common rafter between its eaves and ridge. The names describe their roles, not a new joint shape.',
      'The level seat carries the downward reaction. The heel limits inward travel, but the bare crossing does not arrest uplift or tie the roof against outward spread.',
      'Lower the common vertically onto the purlin. Explode lifts only the common along +z; the purlin remains below it. Both members continue past the crossing.',
      'The coupon chooses a short seat in the common with the purlin left uncut. Lay out seat length against remaining rafter depth; the warning is a teaching threshold, not a universal timber rule.',
      'Print the common on a side face and the purlin on its underside. Watch the re-entrant seat corner for splitting across layers. Principal purlin --p3 Overture red PETG; common rafter --p4 Overture white PETG to distinguish support from supported member.'],
    public:{title:'Common-rafter seat on a principal purlin',eyebrow:'Moraine Works / joinery / Common-rafter seat',
      blurb:'A common rafter bears on a heavier purlin through a short level seat at an intermediate point along the roof slope.',
      meta:[['Source','Catalogue description; ordinary bearing seat'],['Arrangement','Principal purlin below; common rafter above']],
      how:['The longitudinal principal purlin supports the common rafter between eaves and ridge. Principal-and-common identifies these member roles rather than a special joint name.',
        'The common carries a short level seat that bears on the purlin top. The purlin remains uncut, and both timbers continue beyond the crossing.',
        'Lower the common vertically to assemble. Explode lifts it off the purlin on the same axis. The bare seat provides no uplift lock or tie against roof spread.',
        'Changing seat length changes the amount of rafter removed. The remaining-depth warning is a coupon teaching threshold; it does not establish a general notch limit.',
        'Print the common on a side face and the principal purlin on its underside. Inspect the seat corner and remaining rafter for layer splitting.']},
    params:P,controls:[
      {key:'stock',label:'Principal purlin section',min:16,max:24,step:1,unit:' mm',note:'Rebuilds both members while retaining their different roles and sizes.',affects:'all'},
      {key:'rise',label:'Common-rafter pitch',min:4,max:12,step:.25,unit:'/12',note:'Rebuilds the common; the seat remains level on the purlin.',affects:'all'},
      {key:'seat',label:'Seat length / purlin width',min:.3,max:.8,step:.05,note:'Rebuilds the bearing length; a longer seat removes more common-rafter depth.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the level-seat and vertical-heel gaps.',affects:'all'},
      {key:'open',label:'Lift common',min:0,max:8,step:.5,unit:' mm',note:'Rigid vertical withdrawal from the purlin.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -70 92 110',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',D.fit?'ok':'warn'],['Effective bearing length',D.bearing.toFixed(1)+' mm',D.bearing<3?'warn':'ok'],
      ['Notch normal to rafter',D.notch.toFixed(1)+' mm',D.notch>D.h/2?'warn':'ok'],['Remaining common depth',D.rem.toFixed(1)+' mm',D.rem<3?'warn':'ok'],
      ['Assembly','common ↓ onto principal purlin']],
    parts:[{n:1,name:'principal purlin',tok:'--p3',qty:1,status:'design'},{n:2,name:'common rafter',tok:'--p4',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,(D.top+D.bottom)/2],span:Math.max(D.L,D.top-D.bottom)*1.4,theta:-.9,phi:1.05})
  });
})();
