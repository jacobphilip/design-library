// A6-39 · Lean-to rafter lapped onto house roof · Comfort Starr, HABS CONN,5-GUIL,18- sheet 9.
// Seed: gambrel-purlin-break's roof-plane reading; lap is inferred, not a joint detail on the sheet.
// Choice: house 13⅜/12, lean-to 7.7/12; feathered head bears on the house rafter's back, square teaching pin.
// House tail is cropped at the wall; its level foot seat bears on the plate. Lean-to rear support is off coupon.
// Load −z: lean-to head → sloping lap face → house rafter → level plate seat; pin arrests sliding/uplift.
// Defaults: all bearing faces and pin-bore faces .20 mm apart. Lap length follows the two pitches.
// Explode: pin out normal to house roof (0), lean-to up normal (1), house rafter vertically off plate (2).
// Roof pitches, lap stock and clearance rebuild; open withdraws the pin rigidly. Dimensions are chosen coupons.
(function () {
  const A=Atlas,P={house:13.375,lean:7.7,rh:14,rw:12,lh:8,lw:12,house_l:54,lean_l:40,
    seat:10,lap_start:8,plate_w:20,plate_h:16,plate_l:56,peg:2.4,proud:3,travel:38,clr:.2,open:0};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(p,y,Y)=>A.extrude(A.poly(p),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){const a=Math.atan(P.house/12),b=Math.atan(P.lean/12),cs=Math.cos(a),sn=Math.sin(a),c=P.clr;
    const d=a-b,t=Math.tan(d),v=P.lh/Math.cos(d),start=P.lap_start,end=start+v/t,up=(start+end)/2,r=P.peg/2+c;
    const H=c+P.rh/cs-P.seat*Math.tan(a),local=(x,z)=>[cs*x+sn*(z-H),-sn*x+cs*(z-H)];
    const foot=local(0,c),seat=local(P.seat,c),top=u=>c+v-t*(u-start),base=u=>c-t*(u-start);
    const house=[foot,seat,[P.house_l,-P.rh],[P.house_l,0],[0,0]];
    const houseLeft=[foot,seat,[up-r,-P.rh],[up-r,0],[0,0]],houseRight=rect(up+r,P.house_l,-P.rh,0);
    const lean=[[-P.lean_l,base(-P.lean_l)],[start,c],[end,c],[-P.lean_l,top(-P.lean_l)]];
    const leanLeft=[[-P.lean_l,base(-P.lean_l)],[start,c],[up-r,c],[up-r,top(up-r)],[-P.lean_l,top(-P.lean_l)]];
    const leanRight=[[up+r,c],[end,c],[up+r,top(up+r)]];
    return {a,cs,sn,c,t,v,start,end,up,r,H,house,houseLeft,houseRight,lean,leanLeft,leanRight,top,
      pinTop:top(up-r)+P.proud,pinBottom:-P.rh-P.proud,lap:end-start,tipMargin:end-up-r,
      pegWall:Math.min((P.rw-2*r)/2,(P.lw-2*r)/2),fit:d>0&&up+r<P.house_l&&up-r>seat[0]};}
  function pieces(P,D){const {a,cs,sn,H,r,up,house,houseLeft,houseRight,lean,leanLeft,leanRight,pinTop,pinBottom}=D;
    const put=g=>g.rotateY(-a).translate(0,0,H),bored=(Q,left,right,w)=>[
      xz(Q,-w/2,-r),xz(Q,r,w/2),xz(left,-r,r),xz(right,-r,r)].map(put);
    return [{part:1,tag:'house plate',geos:[box(0,P.plate_w,-P.plate_l/2,P.plate_l/2,-P.plate_h,0)],at:[0,0,0],stage:0,explode:[0,0,0]},
      {part:2,tag:'house rafter',geos:bored(house,houseLeft,houseRight,P.rw),at:[0,0,0],stage:2,explode:[0,0,P.travel]},
      {part:3,tag:'lean-to rafter',geos:bored(lean,leanLeft,leanRight,P.lw),at:[0,0,0],stage:1,explode:[-sn*P.travel,0,cs*P.travel]},
      {part:4,tag:'lap pin',geos:[put(box(up-P.peg/2,up+P.peg/2,-P.peg/2,P.peg/2,pinBottom,pinTop))],
        at:[-sn*P.open,0,cs*P.open],stage:0,explode:[-sn*2*P.travel,0,cs*2*P.travel]}];}
  function elevation(svg,P,D){const o=[],world=Q=>Q.map(([u,n])=>[u*D.cs-n*D.sn,D.H+u*D.sn+n*D.cs]);
    const poly=(Q,t)=>o.push(`<polygon points="${Q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    poly(rect(0,P.plate_w,-P.plate_h,0),'--p3');
    [D.houseLeft,D.houseRight].forEach(q=>poly(world(q),'--p4'));[D.leanLeft,D.leanRight].forEach(q=>poly(world(q),'--p5'));
    poly(world(rect(D.up-P.peg/2,D.up+P.peg/2,D.pinBottom,D.pinTop)),'--p6');
    const load=world([[D.start,D.c+D.v]])[0];
    o.push(`<path d="M${load[0]-5},${-load[1]-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="-50" y="${P.plate_h+8}" font-size="3">Load ↓ sloped lap → house rafter → level plate seat</text>`);
    svg.setAttribute('viewBox',`-55 -75 120 ${P.plate_h+90}`);svg.innerHTML=o.join('');}
  const src='https://commons.wikimedia.org/wiki/File:Comfort_Starr_House,_Guilford,_New_Haven_County,_CT_HABS_CONN,5-GUIL,18-_(sheet_9_of_14).tif';
  Atlas.run({title:'Lean-to rafter lapped onto the house roof',eyebrow:'design-library / joinery / lean-to-rafter-lap',
    blurb:'The added roof climbs at a flatter pitch. Its head is cut to the house roof plane and laid over the house rafter, with a pin through the lap and the house foot seated on its plate.',
    meta:[['Index','A6-39'],['Reference','Comfort Starr House · HABS sheet 9'],['Detail','Interpreted lap; square teaching pin']],
    how:['The sloping bearing face sends the lean-to head reaction into the house rafter. The pin restrains motion along that face; the house rafter carries the load to its level seat on the plate.',
      'Raise the house rafter onto its plate, lower the lean-to head normal to the house roof and drive the pin down that same normal. Explode withdraws the pin first, lifts the added rafter, then lifts the house rafter.',
      '<a href="'+src+'">Sheet 9</a> shows the added lean-to and two pitches. The head lap is an interpretation, not a surveyed detail. The house tail is cropped at the wall; the lean-to rear plate is beyond this coupon.',
      'Cut the head to the house plane, not to the lean-to pitch. A smaller pitch difference makes a longer feathered lap; protect its thin tip and keep the pin away from it.',
      'Print rafters on side faces, plate on its underside, pin lengthwise. Watch the feathered head across layers. Plate --p3 Overture red PETG; house rafter --p4 Overture white PETG; lean-to --p5 Anycubic translucent purple PETG; pin --p6 Overture green PETG.'],
    public:{title:'Lean-to rafter lapped onto the house roof',eyebrow:'Moraine Works / joinery / Lean-to rafter lap',
      blurb:'A flatter added roof bears on the back of the original house rafter through a head cut to the house roof plane.',
      meta:[['Reference','Comfort Starr House · HABS CONN,5-GUIL,18- sheet 9'],['Detail','Lap interpreted from the section']],
      how:['The lean-to head bears on the sloping back of the house rafter. Its pin restrains sliding along that face; the house rafter bears on a level seat above the plate.',
        'Explode reverses the raising: withdraw the pin normal to the house roof, lift off the lean-to head along that normal, then lift the house rafter off its plate.',
        '<a href="'+src+'">The house section</a> identifies the addition and shows both roof slopes. It does not detail this lap; the head cut and pin are an interpretation.',
        'The original tail is cut off at the wall. The added rafter continues beyond the coupon to its own rear plate. Changing either pitch changes the lap length.',
        'Print the rafters on their side faces, the plate on its underside and the pin lengthwise. Protect the feathered head from damage and inspect the pin bore for layer separation.']},
    params:P,controls:[
      {key:'house',label:'House roof pitch',min:12,max:16,step:.125,unit:'/12',note:'Rebuilds the head cut and pin axis to the house roof plane.',affects:'all'},
      {key:'lean',label:'Lean-to roof pitch',min:5,max:9,step:.1,unit:'/12',note:'Rebuilds the added rafter; approaching the house pitch lengthens the lap.',affects:'all'},
      {key:'lh',label:'Lean-to depth',min:6,max:10,step:.5,unit:' mm',note:'Rebuilds the feathered head; deeper stock gives more lap.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds normal lap gap, level seat gap and pin bore.',affects:'all'},
      {key:'open',label:'Withdraw pin',min:0,max:5,step:.5,unit:' mm',note:'Rigid pin movement normal to the house roof.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-55 -75 120 106',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm',D.fit?'ok':'warn'],['Lap along house roof',D.lap.toFixed(1)+' mm',D.fit?'ok':'warn'],
      ['Timber beside pin bore',D.pegWall.toFixed(1)+' mm',D.pegWall<2?'warn':'ok'],['Bore to feather tip',D.tipMargin.toFixed(1)+' mm',D.tipMargin<3?'warn':'ok'],
      ['Assembly','house ↓ plate · lean-to −roof normal · pin −roof normal']],
    parts:[{n:1,name:'house plate',tok:'--p3',qty:1,status:'design'},{n:2,name:'house rafter',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'lean-to rafter',tok:'--p5',qty:1,status:'design'},{n:4,name:'lap pin',tok:'--p6',qty:1,status:'design'}],
    view:{center:[0,0,20],span:115,theta:-1.1,phi:1.05}
  });
})();
