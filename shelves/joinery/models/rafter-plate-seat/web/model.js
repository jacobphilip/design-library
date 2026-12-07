// A6-20 · Rafter-on-plate seat · catalogue row: flat pergola saddle default, pitched bird's mouth choice.
// Seed: this family's x–z prism helpers; chosen 20 mm beam, 14 × 20 rafter, 80 mm coupon lengths.
// Flat load −z stops on the housed crossing's level floor; the two shoulders stop travel along ±x.
// Pitched load −z stops on the level seat; its outer heel limits inward (+x) travel, not outward roof spread.
// Choice: bare bearing seats, no peg or uplift lock; no universal notch-depth limit is asserted.
// Defaults: saddle 5 mm deep, 15 mm remaining; every level bearing and vertical shoulder face gap .20 mm.
// Explode: rafter +z (stage 0), plate stays; reverse is lowering onto the plate in either choice.
// Choice, stock, pitch, saddle depth, seat length and clearance rebuild; open is rigid rafter lift.
(function () {
  const A=Atlas,P={pitched:0,stock:20,beam_l:4,rafter_l:4,rafter_w:.7,rafter_h:1,saddle:.25,seat:.4,rise:6,clr:.2,open:0};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(q,y,Y)=>A.extrude(A.poly(q),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){const s=P.stock,c=P.clr,L=s*P.rafter_l,bl=s*P.beam_l,w=s*P.rafter_w,h=s*P.rafter_h;
    const left=-s/2-c,right=s/2+c,a=Math.atan(P.rise/12),t=P.rise/12,seat=s*P.seat,exit=left+seat,d=h*P.saddle;
    const low=x=>c+t*(x-exit),high=x=>low(x)+h/Math.cos(a),pitched=!!P.pitched;
    const flat=[[-L/2,c-d],[left,c-d],[left,c],[right,c],[right,c-d],[L/2,c-d],[L/2,c-d+h],[-L/2,c-d+h]];
    const bird=[[-L/2,low(-L/2)],[left,low(left)],[left,c],[exit,c],[L/2,low(L/2)],[L/2,high(L/2)],[-L/2,high(-L/2)]];
    const notch=pitched?seat*Math.sin(a):d,rem=h-notch,rafter=pitched?bird:flat;
    return {s,c,L,bl,w,h,left,right,seat,exit,d,pitched,notch,rem,rafter,bearing:pitched?seat-c:s,
      top:Math.max(...rafter.map(q=>q[1])),bottom:Math.min(-s,...rafter.map(q=>q[1])),fit:rem>0&&seat<=s+2*c&&2*right<L};}
  function pieces(P,D){return [
    {part:1,tag:'supporting plate',geos:[box(-D.s/2,D.s/2,-D.bl/2,D.bl/2,-D.s,0)],at:[0,0,0],stage:0,explode:[0,0,0]},
    {part:2,tag:'seated rafter',geos:[xz(D.rafter,-D.w/2,D.w/2)],at:[0,0,P.open],stage:0,explode:[0,0,2*D.s]}];}
  function elevation(svg,P,D){const o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(rect(-D.s/2,D.s/2,-D.s,0),'--p3');poly(D.rafter,'--p4');
    const x=D.pitched?(D.left+D.exit)/2:0,z=D.pitched?D.c+P.rise/12*(x-D.exit)+D.h/Math.cos(Math.atan(P.rise/12)):D.c-D.d+D.h;
    o.push(`<path d="M${x},${-z-13}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-D.L/2}" y="${-D.bottom+9}" font-size="3">${D.pitched?'Pitched bird’s mouth':'Flat housed saddle'} · load ↓ level seat → plate</text>`);
    svg.setAttribute('viewBox',`${-D.L/2-6} ${-D.top-18} ${D.L+12} ${D.top-D.bottom+32}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Rafter-on-plate seat',eyebrow:'design-library / joinery / rafter-plate-seat',
    blurb:'A flat pergola rafter housed over its beam by default. Choose the pitched bird’s mouth to see the same supporting role on a level wall plate.',
    meta:[['Index','A6-20'],['Default','Flat saddle / housed crossing'],['Choice','Pitched bird’s mouth']],
    how:['For the unpitched pergola, the rafter crosses above the plate with a saddle cut only into its underside. The level floor bears; the two shoulders limit movement along the rafter.',
      'The pitched choice keeps the plate level and cuts a short level seat into the sloping rafter. Its heel limits inward travel, but a bare seat does not tie outward roof spread or arrest uplift.',
      'Lower the rafter vertically over the beam in either form. Explode raises it on +z; the supporting plate stays. No hidden fastener is implied.',
      'The geometry follows the catalogue application names. Saddle depth and pitched seat length are separate controls because they remove rafter depth in different ways. The warning is a coupon threshold, not a universal notch prescription.',
      'Print the plate on its underside and the rafter on a side face. Watch the inside corners and thin remaining rafter for layer splitting. Plate --p3 Overture red PETG; rafter --p4 Overture white PETG so the seat is easy to follow.'],
    public:{title:'Rafter-on-plate seat',eyebrow:'Moraine Works / joinery / Rafter-on-plate seat',
      blurb:'A housed crossing supports a flat pergola rafter. A second choice shows a pitched rafter seated on a level plate.',
      meta:[['Default','Flat saddle'],['Alternative','Pitched bird’s mouth'],['Source','Catalogue application description']],
      how:['The flat saddle is the pergola baseline: the rafter passes above the plate, with a housing in its underside. The floor takes downward load and its two shoulders limit travel along the rafter.',
        'The pitched bird’s mouth has a level seat and an outer heel. The plate stays horizontal; changing pitch alters how much depth the seat removes from the rafter.',
        'Assemble either form by lowering the rafter vertically. Explode lifts it from the plate on the same axis. A bare seat provides no uplift retention or tie against roof spread.',
        'Saddle depth applies to the flat crossing; seat length applies to pitched work. Remaining-depth warnings are teaching thresholds for this coupon, not universal notch limits.',
        'Print the plate on its underside and the rafter on a side face. Inspect the seat corners and remaining rafter for layer splitting.']},
    params:P,controls:[
      {type:'choice',key:'form',label:'Plate seat',options:[{label:'Flat saddle / pergola',set:{pitched:0}},{label:'Pitched bird’s mouth',set:{pitched:1}}],note:'Rebuilds the underside as a housed flat crossing or a short pitched seat.',affects:'all'},
      {key:'stock',label:'Plate section',min:16,max:24,step:1,unit:' mm',note:'Rebuilds the supporting plate and rafter proportions.',affects:'all'},
      {key:'saddle',label:'Flat saddle / rafter depth',min:.15,max:.9,step:.05,note:'Rebuilds the flat housing; deeper cuts leave less rafter above the plate.',affects:'all'},
      {key:'rise',label:'Pitched roof slope',min:4,max:12,step:.25,unit:'/12',note:'Rebuilds the pitched choice; has no effect on the flat saddle.',affects:'all'},
      {key:'seat',label:'Pitched seat / plate width',min:.3,max:.8,step:.05,note:'Rebuilds the pitched bearing length; longer seats remove more rafter depth.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the level floor and vertical shoulder gaps.',affects:'all'},
      {key:'open',label:'Lift rafter',min:0,max:8,step:.5,unit:' mm',note:'Rigid vertical withdrawal from either seat.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-46 -36 92 70',
    readouts:(P,D)=>[['Form',D.pitched?'pitched bird’s mouth':'flat saddle / pergola'],['Fit per face',P.clr.toFixed(2)+' mm',D.fit?'ok':'warn'],
      ['Effective bearing length',D.bearing.toFixed(1)+' mm',D.bearing<3?'warn':'ok'],['Notch normal to rafter',D.notch.toFixed(1)+' mm',D.notch>D.h/2?'warn':'ok'],
      ['Remaining rafter',D.rem.toFixed(1)+' mm',D.rem<3?'warn':'ok'],['Assembly','rafter ↓ over supporting plate']],
    parts:[{n:1,name:'supporting plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'seated rafter',tok:'--p4',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,(D.top+D.bottom)/2],span:Math.max(D.L,D.top-D.bottom)*1.4,theta:-.9,phi:1.05})
  });
})();
