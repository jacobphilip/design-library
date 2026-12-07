// M54 — Lap indexing fixture; INDEX A5-36; no seed. mm, 2026-09-17.
// Actual 1x board = 19 thick; actual 1x fence stub = 19 thick, ripped 40 high.
// Feed −y presses board against fixture face → sled fence; teeth stop drift ±x.
// Choice: three underside dadoes on a three-tooth comb; blade and sled omitted.
// Fixture hooks over the fence; clamp it in service. Blade station is beyond teeth.
// Defaults: dado 8 / tooth 7.60 = .20/side; depth 9.50 / tooth 9.30 = .20 roof gap.
// Roof 9.50 remains; fence hook gap .20/face. Remove board +y before lifting fixture.
(function () {
  const A=Atlas;
  const P={stock:19,board_w:40,end:16,pitch:20,dado:8,depth:9.5,tooth_l:12,
    margin:8,wall:5,fence_t:19,fence_h:40,fence_l:100,hook_drop:12,clr:.20,open:0};
  function derive(P) {
    const xs=[-P.pitch,0,P.pitch],len=2*(P.pitch+P.end),fixture_l=2*(P.pitch+P.margin);
    const tooth=P.dado-2*P.clr,tooth_h=P.depth-P.clr,front=P.clr+P.wall,boardY=front+P.clr;
    const roof=P.stock-P.depth,web=P.pitch-P.dado,bladeX=2*P.pitch;
    const bladeGap=bladeX-P.dado/2-fixture_l/2,wall=Math.min(P.wall,tooth,roof,web);
    return {xs,len,fixture_l,tooth,tooth_h,front,boardY,roof,web,bladeX,bladeGap,wall,
      good:wall>=2&&tooth_h>0&&bladeGap>=2&&fixture_l<=P.fence_l};
  }
  function pieces(P,D) {
    const fixture=[
      A.cube(D.fixture_l,P.wall,P.fence_h+P.clr,-D.fixture_l/2,P.clr,0),
      A.cube(D.fixture_l,P.fence_t+2*P.clr+2*P.wall,P.wall,-D.fixture_l/2,-P.fence_t-P.clr-P.wall,P.fence_h+P.clr),
      A.cube(D.fixture_l,P.wall,P.hook_drop+P.clr,-D.fixture_l/2,-P.fence_t-P.clr-P.wall,P.fence_h-P.hook_drop)
    ];
    for(const x of D.xs)fixture.push(A.cube(D.tooth,P.tooth_l,D.tooth_h,x-D.tooth/2,D.front,0));
    const board=[A.cube(D.len,P.board_w,D.roof,-D.len/2,D.boardY,P.depth)];
    let x0=-D.len/2;
    for(const x of D.xs) {
      board.push(A.cube(x-P.dado/2-x0,P.board_w,P.depth,x0,D.boardY,0));x0=x+P.dado/2;
    }
    board.push(A.cube(D.len/2-x0,P.board_w,P.depth,x0,D.boardY,0));
    return [
      {part:1, stage: 1,tag:'fence-hook indexing comb',geos:fixture,at:[0,0,0],explode:[0,0,P.fence_h]},
      {part:2, stage: 0,tag:'three-dado board',geos:board,at:[0,P.open,0],explode:[0,P.board_w,0]},
      {part:3, stage: 1,tag:'sled fence stub',geos:[A.cube(P.fence_l,P.fence_t,P.fence_h,-P.fence_l/2,-P.fence_t,0)],
        at:[0,0,0],explode:[0,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,z,w,h,t,opacity=1)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" fill-opacity="${opacity}" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.fence_l/2-8} ${-P.fence_h-P.wall-12} ${P.fence_l+20} ${P.fence_h+P.wall+45}`);
    rect(-P.fence_l/2,0,P.fence_l,P.fence_h,'--p5',.3);
    rect(-D.fixture_l/2,0,D.fixture_l,P.fence_h+P.clr,'--p3',.3);
    rect(-D.fixture_l/2,P.fence_h+P.clr,D.fixture_l,P.wall,'--p3');
    rect(-D.len/2,P.depth,D.len,D.roof,'--p4');
    let x0=-D.len/2;
    for(const x of D.xs) {
      rect(x0,0,x-P.dado/2-x0,P.depth,'--p4');x0=x+P.dado/2;
      rect(x-D.tooth/2,0,D.tooth,D.tooth_h,'--p3');
    }
    rect(x0,0,D.len/2-x0,P.depth,'--p4');
    b.push(`<path d="M${D.bladeX},5V${-P.stock-5}" fill="none" stroke="var(--ink)" stroke-dasharray="2 2" stroke-width=".5"/>`);
    b.push(`<path d="M${-P.pitch},10h${P.pitch} m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.fence_l/2}" y="18" font-size="2.7" fill="var(--ink)">FRONT · dados sectioned; fence behind · pitch ${P.pitch} mm →</text>`);
    b.push(`<text x="${-P.fence_l/2}" y="25" font-size="2.7" fill="var(--ink)">Press −y to fence; teeth stop ±x · board withdrawal ${P.open} mm</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Repeat a dado spacing.</b> Three teeth locate three underside cuts in actual 19 mm 1x pine. Pressing the board toward the fixture transfers feed force into the sled fence; the dado sides bear against teeth to stop sideways drift. The actual 19 mm fence stub is ripped 40 mm high.',
    '<b>Index, then cut.</b> Hook and clamp the fixture onto the crosscut sled fence. Make the first reference dado, seat it on a tooth, and repeat at the fixed pitch. Pull the board toward +y clear of the teeth before shifting it one pitch along x, then register it again along −y. This view shows the finished three-dado pattern.',
    '<b>The blade stays outside the fixture.</b> The next cutting station is one pitch beyond the last tooth; its displayed clearance is measured from the entire fixture end. The steel blade and sled are omitted. The fixture controls spacing and registration, while the blade setup controls width and depth; the printed teeth never cut wood.',
    '<b>Half-lap setting.</b> Default depth is half the 19 mm board. Deeper cuts leave a thinner roof and warn when they exceed half thickness. Open withdraws the board along +y. Explode shows board withdrawal followed by lifting the fixture off the fence; remove the board before lifting the teeth.',
    '<b>Pine and print.</b> Grain follows x. Print the comb on its broad front face with support under the rear hook; print the board with its uncut face down and fence on a broad face. Keep elephant foot off the locating teeth and watch splitting at their layer roots. Clamp the fixture firmly and keep all plastic outside the blade path.',
    '<b>Colour.</b> Fixture <code>--p3</code> is Overture red PETG, cut board <code>--p4</code> white, and fence stub <code>--p5</code> green. Red teeth in white slots make the indexing pitch visible; green stays fixed with the sled.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> The indexing comb, cut workpiece and sled fence have separate colours. Matching repeated teeth and slots show what moves and what stays registered.':h);
  Atlas.run({
    title:'Lap indexing fixture',eyebrow:'projects / shop / joinery-catalogue / lap-indexing-fixture',
    blurb:'A fence-mounted printed comb locates three repeated dadoes in actual 19 mm pine.',
    meta:[['Index','A5-36'],['Stock','Actual 1x · 19 mm board and fence'],['State','design · three completed dadoes']],how,
    public:{title:'Lap indexing fixture',eyebrow:'Moraine Works / joinery / lap indexing fixture',
      blurb:'A row of teeth fits previously cut grooves to repeat their spacing. The workpiece registers against the fixture while a steel blade makes each new cut beyond it.',
      meta:[['Purpose','Repeated dado and lap spacing'],['Workpiece','19 mm pine']],how:howPub},
    params:P,controls:[
      {key:'pitch',label:'Indexing pitch',min:16,max:24,step:1,unit:' mm',affects:'all',note:'Spacing of all three teeth, all three dadoes and the next cutting station.'},
      {key:'dado',label:'Dado width',min:6,max:12,step:.5,unit:' mm',affects:'all',note:'Blade setup width; teeth are narrower by twice the selected clearance.'},
      {key:'depth',label:'Dado depth',min:6,max:14,step:.5,unit:' mm',affects:'all',note:'Blade depth and matching tooth height; warns beyond half the actual board thickness.'},
      {key:'clr',label:'Fit per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Tooth side and roof gap, board registration gap and fence-hook allowance.'},
      {key:'open',label:'Withdraw board — view only',min:0,max:30,step:1,unit:' mm',affects:'all',note:'Pulls the board along +y until the teeth clear, before shifting it along x.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Tooth fit per face',((P.dado-D.tooth)/2).toFixed(2)+' mm','ok'],
      ['Tooth roof gap',(P.depth-D.tooth_h).toFixed(2)+' mm','ok'],['Remaining board roof',D.roof.toFixed(2)+' mm',D.roof>=2?'ok':'warn'],
      ['Depth / stock',(100*P.depth/P.stock).toFixed(0)+'%',P.depth>P.stock/2?'warn':'ok'],['Minimum wall',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],
      ['Blade-to-fixture clearance',D.bladeGap.toFixed(2)+' mm',D.bladeGap>=2?'ok':'warn'],['Guaranteed by fixture','pitch and face registration; not cutting depth'],
      ['Assembles along','fixture −z onto fence; board −y onto teeth',D.good?'ok':'warn']],
    parts:[{n:1,name:'indexing fixture',dims:'fence hook + three locating teeth',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'dadoed pine board',dims:'actual 19 mm · three underside dadoes',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'sled fence stub',dims:'actual 19 mm pine · 40 mm high',qty:1,status:'design',tok:'--p5'}],
    view:(P,D)=>({center:[0,10,P.fence_h/2],span:135,theta:.7,phi:1.1}),elevation,elevationBox:'-58 -57 120 90'
  });
})();
