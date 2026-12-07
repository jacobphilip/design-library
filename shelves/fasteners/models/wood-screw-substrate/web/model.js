// F5-01..04 — #8 × 1-1/4 in flat-head wood screw through a printed seat into four substrates: pine side grain, pine end
// grain, 23/32 ACX face, 23/32 ACX edge (the failure everyone hits). The choice sets W, T, seat thickness and offset.
// Numbers from research/libraries-2026-09-24.md §A: #8 major 0.164 in (4.17 mm); flat head 0.292–0.332 in (drawn 7.9 mm);
// pilot 7/64 in softwood/ply ⚠ single source; clearance 11/64 in ⚠ single source; 82° countersink; edge distance 3×D ⚠ a
// glulam note, not a ply rule. #8 root Ø NOT FOUND ⚠ — drawn 2.9 mm. No wood-screw thread library exists anywhere: the
// thread is stacked buttress flanks at a 2 mm display pitch, not a helix; the head recess is not drawn, the bit lands on the head.
// Load: withdrawal tension +Z through the head into the 82° seat; the upper flanks of the thread carry it in the wood.
// Tool: PH2 / ISO 8764 in a 1/4 in holder on +Z, straight run; first: nothing — the pilot is already drilled at s = 0.
// Service runs the INSTALL direction on the session's instruction (pilot → drive → seated): s = 0 pilot drilled, screw
// started, driver clear; 0–.3 driver seats; .3–.8 screw drives and the wood bore opens from pilot to major behind the point;
// .8–1 driver lifts. Nozzle .4: rim around the countersink 17.9 mm = 45 walls (pine), 3.5 mm = 8.7 walls (ACX edge).
// Access 3.2 mm to the countersink mouth on a flat seat; no slider blocks it. Sectioned at y = 0, material on +Y; the screw
// and the tool are full round. Plies / dense rings are a second part so the layup and the grain direction read.
// Withdrawal words come from the INDEX rows, not from a pull test: good / poor / don't. ACX edge WARNS by design (F5-04).
// tp and xo are dimension controls, s is a motion control. 23/32 = 18.26 mm, not 19.1. Torque and pull-out unknown.
// Moulding: seat draft Y, undercut N, side action N. ⚠ The substrate and its layers are NOT in `works.stays`: their bore
// opens from pilot to major behind the point as the screw drives, so a point on the cut front travels ~25 mm by design.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,substrate:'pine_side',W:44,T:38,Yd:22,tp:6.35,xo:0,
    L:31.75,major_d:4.166,root_d:2.9,head_d:7.9,csk:82,pitch:2,tooth:1.2,thread_len:21,point:3,
    pilot_d:2.778,clear_d:4.366,tip_r:1,bit_r:3.175,bit_l:10,holder_r:4.5,holder_l:8,handle_r:9,handle_l:24,park:16,ex:30};
  const PLY=[2.5,4.42,4.42,4.42,2.5],RING=[3.6,2.2],WORD={
    pine_side:['good','thread across the fibres, the hole stays round'],
    pine_end:['poor','thread along the fibres; the hole slots and the end splits along the rings'],
    acx_face:['good','thread crosses every ply and glue line'],
    acx_edge:["don't",'thread in a glue line and inner-ply voids; splits on the first over-torque — face-fasten instead (A5-32)']};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function bands(p) {                       // layup: bands along z from the top face down, or along x across the width
    const ply=p.substrate.startsWith('acx'),axis=(p.substrate==='pine_side'||p.substrate==='acx_face')?'z':'x';
    const len=axis==='z'?p.T:p.W,out=[];let cum=0,i=0;
    while(cum<len-1e-3){const t=Math.min(ply?(PLY[i]||len):RING[i%2],len-cum),part=i%2?7:6;
      out.push(axis==='z'?{a:-(cum+t),b:-cum,part}:{a:-p.W/2+cum,b:-p.W/2+cum+t,part});cum+=t;i++;}
    return {axis,out};
  }
  function derive(p) {
    const c=Math.max(.05,p.clr),tan=Math.tan(p.csk/2*Math.PI/180),D=p.major_d,major_r=D/2,root_r=p.root_d/2,head_r=p.head_d/2,
      clear_r=p.clear_d/2,pilot_r=p.pilot_d/2,head_h=(head_r-root_r)/tan,csk_h=(head_r+c-clear_r)/tan,zc=p.tp-csk_h;
    const embed=p.L-p.tp,w1=win(p.s,0,.3),w2=win(p.s,.3,.8),w3=win(p.s,.8,1),tip=-embed*w2,tool=p.L+tip+p.park*(1-w1+w3);
    const pd=Math.min(embed,p.T),cut_r=major_r+c,lay=bands(p),cells=[];
    for(const b of lay.out){const xr=lay.axis==='x'?[b.a,b.b]:[-p.W/2,p.W/2],zr=lay.axis==='z'?[b.a,b.b]:[-p.T,0],zs=[zr[0]];
      for(const z of [-pd,tip])if(z>zr[0]+1e-6&&z<zr[1]-1e-6&&!zs.some(q=>Math.abs(q-z)<1e-6))zs.push(z);
      zs.sort((u,v)=>u-v);zs.push(zr[1]);
      for(let i=0;i<zs.length-1;i++)cells.push({x0:xr[0],x1:xr[1],z0:zs[i],z1:zs[i+1],part:b.part,
        rb:zs[i]>=tip-1e-6?cut_r:(zs[i]>=-pd-1e-6?pilot_r:0)});}    // cut behind the point, pilot below it, solid below that
    const host=[{x0:-p.W/2,x1:p.W/2,z0:0,z1:zc,rb:clear_r}];
    for(let i=0;i<4;i++){const z1=zc+csk_h*(i+1)/4;host.push({x0:-p.W/2,x1:p.W/2,z0:zc+csk_h*i/4,z1,rb:head_r+c-(p.tp-z1)*tan});}
    const t0=-embed+p.point,eng=Math.max(0,Math.min(t0+p.thread_len,0)-Math.max(t0,-p.T)),erupt=embed-p.T;
    const ed=p.W/2-Math.abs(p.xo),rim=ed-(head_r+c),access=head_r+c-p.tip_r;
    return {c,tan,D,major_r,root_r,head_r,clear_r,pilot_r,head_h,csk_h,zc,embed,tip,tool,pd,cut_r,cells,host,eng,erupt,ed,rim,
      access,walls:rim/p.nozzle,word:WORD[p.substrate]||WORD.pine_side};
  }
  function cell(k,p) {                      // a slab on +Y with a half-round notch of radius rb at x = xo cut into its y = 0 face
    const pts=[[k.x0,p.Yd]],a=Math.max(k.x0,p.xo-k.rb),b=Math.min(k.x1,p.xo+k.rb);
    if(k.rb>0&&b>a+1e-6){if(a>k.x0+1e-6)pts.push([k.x0,0]);
      const f=q=>Math.acos(Math.max(-1,Math.min(1,(q-p.xo)/k.rb))),ta=f(a),tb=f(b);   // by angle: even chords, sagitta < clr
      for(let i=0;i<=12;i++){const t=ta+(tb-ta)*i/12;pts.push([p.xo+k.rb*Math.cos(t),k.rb*Math.sin(t)]);}
      if(b<k.x1-1e-6)pts.push([k.x1,0]);}
    else pts.push([k.x0,0],[k.x1,0]);
    pts.push([k.x1,p.Yd]);
    return A.extrude(A.poly(pts),k.z1-k.z0,k.z0);
  }
  function screw(p,d) {
    const g=[A.cyl(.3,d.root_r,p.point),A.cyl(d.root_r,d.root_r,p.L-d.head_h-p.point,0,0,p.point),A.cyl(d.root_r,d.head_r,d.head_h,0,0,p.L-d.head_h)];
    for(let z=p.point;z+p.tooth<=p.point+p.thread_len+1e-6;z+=p.pitch)g.push(A.cyl(d.root_r,d.major_r,p.tooth,0,0,z));
    return g;
  }
  function driver(p) {return [A.cyl(p.tip_r,p.bit_r,p.bit_l),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,p.bit_l),
    A.cyl(p.holder_r,p.handle_r,p.handle_l,0,0,p.bit_l+p.holder_l)];}
  function pieces(p,d) {return [
    {part:1,tag:'printed seat / sectioned plate, 11/64 clearance and stepped 82° countersink',geos:d.host.map(k=>cell(k,p)),at:[0,0,0],stage:2,explode:[0,0,p.ex]},
    {part:2,tag:'screw / #8 x 1-1/4 flat head, point, stacked flanks',geos:screw(p,d),at:[p.xo,0,d.tip],stage:1,jump:true,explode:[0,0,2*p.ex]},
    {part:3,tag:'driver / PH2 bit, quarter-inch holder, handle stub',geos:driver(p),at:[p.xo,0,d.tool],stage:0,explode:[0,0,3*p.ex]},
    {part:4,tag:'substrate / sectioned wood, pilot bore opening to the thread behind the point',geos:d.cells.filter(k=>k.part===6).map(k=>cell(k,p)),at:[0,0,0],explode:[0,0,0]},
    {part:5,tag:'layers / inner plies or dense rings of the same block',geos:d.cells.filter(k=>k.part===7).map(k=>cell(k,p)),at:[0,0,0],explode:[0,0,0]}];}
  function elevation(svg,p,d) {
    const k=2.3,X=x=>170+x*k,Y=z=>250-z*k,R=(x0,x1,z0,z1,t)=>x1-x0>1e-6?`<rect x="${X(x0)}" y="${Y(z1)}" width="${(x1-x0)*k}" height="${(z1-z0)*k}" fill="var(${t})"/>`:'';
    const cellR=(c,t)=>R(c.x0,Math.min(c.x1,Math.max(c.x0,p.xo-c.rb)),c.z0,c.z1,t)+R(Math.max(c.x0,Math.min(c.x1,p.xo+c.rb)),c.x1,c.z0,c.z1,t);
    const prof=(pts,x,z,t)=>`<polygon points="${pts.concat(pts.slice().reverse().map(q=>[-q[0],q[1]])).map(q=>`${X(x+q[0])},${Y(z+q[1])}`).join(' ')}" fill="var(${t})"/>`;
    const sp=[[0,0],[d.root_r,p.point]];for(let z=p.point;z+p.tooth<=p.point+p.thread_len+1e-6;z+=p.pitch)sp.push([d.root_r,z],[d.major_r,z+p.tooth],[d.root_r,z+p.tooth]);
    sp.push([d.root_r,p.L-d.head_h],[d.head_r,p.L],[0,p.L]);
    const dp=[[p.tip_r,0],[p.bit_r,p.bit_l],[p.holder_r,p.bit_l],[p.holder_r,p.bit_l+p.holder_l],[p.handle_r,p.bit_l+p.holder_l+p.handle_l],[0,p.bit_l+p.holder_l+p.handle_l]];
    svg.innerHTML=d.cells.map(c=>cellR(c,c.part===7?'--p7':'--p6')).join('')+d.host.map(c=>cellR(c,'--p3')).join('')+
      prof(sp,p.xo,d.tip,'--p4')+prof(dp,p.xo,d.tool,'--p5')+
      `<text x="8" y="18">+Z ↑ withdrawal · section at y = 0 · Service ${p.s.toFixed(2)}</text><text x="8" y="332">${p.substrate.replace('_',' ')} · edge ${d.ed.toFixed(1)} mm · withdrawal ${d.word[0]}</text>`;
  }
  Atlas.run({title:'Wood screw vs substrate',eyebrow:'design-library / fasteners / wood-screw-substrate',
    blurb:'One #8 × 1-1/4 in flat head, one printed seat, four substrates: pine side grain, pine end grain, 23/32 ACX face, and the ACX edge everyone screws into anyway.',
    meta:[['Rows','F5-01 · F5-02 · F5-03 · F5-04'],['Screw','#8 × 1-1/4 in flat head, ASME B18.6.1'],['Pilot / clearance','7/64 in · 11/64 in ⚠ single source'],['Torque / pull-out','unknown']],
    how:['Pick a substrate and run Service: the pilot is drilled at s = 0 and the screw is started in it, the driver seats, the screw drives while the wood bore opens from the 7/64 pilot to the #8 major behind the point, then the driver lifts. Explode is separate.',
      'Sectioned at the screw axis so the plies or rings and the thread in them are seen. Side grain and the ACX face put the thread across the layers; end grain and the ACX edge run it along them — on the edge it sits in a glue line, which is why joinery A5-32 face-fastens instead.',
      'Seat thickness is a dimension control on a fixed 1-1/4 in screw: thin it on 23/32 ply and the point erupts the far veneer. The offset control walks the screw across the edge; a 3×D edge distance cannot be met on a 23/32 edge at any offset.',
      'Print the seat flat, countersink up, and expect the stepped countersink to need an 82° reamer pass for a flush head. The thread is stacked flanks, not a helix, and the head recess is not drawn; the real screw is steel, the print is the seat only.',
      'Seat --p3 Overture red PETG; screw --p4 Overture white PETG; driver --p5 Overture green PETG; wood --p6 Anycubic clear PETG; plies and rings --p7 Anycubic brown PETG, so the layup reads through the clear.'],
    public:{title:'Wood screw and the wood it goes into',eyebrow:'Moraine Works / fasteners / wood screw substrate',
      blurb:'The same #8 flat-head screw through the same printed seat into four pieces of wood. Only two of them hold.',
      meta:[['Standard','ASME B18.6.1 #8 flat head'],['Strength','unmeasured — good, poor and don\'t are judgements, not numbers']],
      how:['Service runs the install: the pilot is drilled, the driver seats, the screw drives, the driver lifts. Explode separates the parts.',
        'The section shows why the substrate matters: across the grain or across the plies the thread bites every layer; along end grain or along a plywood edge it sits between layers and in glue lines.',
        'Change the seat thickness and watch a fixed-length screw run out the back of 23/32 plywood. Move the screw across the edge and watch the edge distance vanish.',
        'Withdrawal is rated in words because nothing here was pulled to failure. The plywood edge is the case to design out with a face cleat, not to torque harder.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 pilot drilled, screw started, driver clear; 0–.3 driver seats; .3–.8 screw drives; .8–1 driver lifts, screw seated.'},
      {type:'choice',key:'substrate',label:'Substrate',affects:'all',note:'Sets the block, the layup and the seat thickness; the ACX edge is the one to look at.',options:[
        {label:'Pine side grain',set:{substrate:'pine_side',W:44,T:38,tp:6.35,xo:0}},
        {label:'Pine end grain',set:{substrate:'pine_end',W:44,T:38,tp:6.35,xo:0}},
        {label:'23/32 ACX face',set:{substrate:'acx_face',W:44,T:18.26,tp:16,xo:0}},
        {label:'23/32 ACX edge',set:{substrate:'acx_edge',W:18.26,T:38,tp:6.35,xo:1.5}}]},
      {key:'tp',label:'Printed seat thickness',min:4,max:18,step:.25,unit:' mm',affects:'all',note:'Dimension: sets the embed of the fixed 1-1/4 in screw; too thin on 23/32 ply and the point erupts the far veneer.'},
      {key:'xo',label:'Screw offset from centreline',min:-4,max:4,step:.25,unit:' mm',affects:'all',note:'Dimension: on the ply edge it walks the thread across a glue line and eats the edge distance.'}],
    derive,readouts:(p,d)=>[['Withdrawal',`${d.word[0]} — ${d.word[1]}`,p.substrate==='acx_edge'?'warn':'ok'],
      ['Pilot / clearance',`pilot 7/64 in = ${p.pilot_d.toFixed(2)} mm × ${d.pd.toFixed(1)} mm deep · clearance 11/64 in = ${p.clear_d.toFixed(2)} mm · #8 major ${d.D.toFixed(2)} mm`,'ok'],
      ['Thread engagement',`${d.eng.toFixed(1)} mm of ${p.thread_len} mm thread in the substrate · embed ${d.embed.toFixed(1)} mm`,d.eng<p.thread_len/2?'warn':'ok'],
      ['Point vs far face',d.erupt>0?`erupts ${d.erupt.toFixed(1)} mm past the far face — shorter screw or thicker seat`:`${(-d.erupt).toFixed(1)} mm short of the far face`,d.erupt>0?'warn':'ok'],
      ['Edge distance',`${d.ed.toFixed(1)} mm = ${(d.ed/d.D).toFixed(1)}×D to the nearest face (⚠ 3×D is a glulam note, not a ply rule)`,d.ed<3*d.D?'warn':'ok'],
      ['Driver access',`${d.access.toFixed(1)} mm to the countersink mouth; the seat is flat, nothing else in the run`,d.access<3?'warn':'ok'],
      ['Rim',`${d.rim.toFixed(1)} mm = ${d.walls.toFixed(1)} walls on ${p.nozzle} around the countersink`,d.walls<2?'warn':'ok']],
    works:{touch:[{a:'screw',b:'printed seat',s:1},{a:'screw',b:'substrate',s:1}],moves:['driver','screw'],stays:['printed seat']},
    parts:[{n:1,name:'Printed seat, sectioned',tok:'--p3'},{n:2,name:'#8 × 1-1/4 in flat-head wood screw',tok:'--p4'},{n:3,name:'PH2 driver envelope',tok:'--p5'},
      {n:4,name:'Substrate, sectioned',tok:'--p6'},{n:5,name:'Inner plies or dense rings',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,6,18],span:130,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 340 340'});
})();
