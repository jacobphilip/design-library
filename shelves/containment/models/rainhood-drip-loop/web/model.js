// C3-11 — rainhood / drip-loop entry, IEC 60529 context; no ingress rating implied.
// WET film down cable → low point → free drip; DRY port lies uphill at Close=1.
// Gravity -Z sheds water; pressure is adverse and can drive it uphill into the open port.
// INDEX ⚠6 mm hood overlap; no elastomer gland, squeeze, stretch or fill specified.
// W06 .6 nozzle: ⚠4 × .65 roads = 2.6 wall, .20 layers, 1.2 skins.
// D: drafted axial hood, no undercut, side action N. Bought cable is bent, not sealed.
// ⚠Choices: 4 cable diameter, 12 entry height, 30 high × 20 wide panel, 12 bay depth,
// 30 cable reach, 26 supply height, 28 loop sag, 8 hood lift, 5 hood crown clearance.
// Close lowers hood in stage 0 and bends cable into its drip loop in stage 1;
// dimensions and Close rebuild cable geometry. At open the cable slopes into the port.
// ⚠.8 path / 3 route offset / 6 free drop / 24 explode; clr .20 per face.
// Port is deliberately unsealed (INDEX names only cable); this is a gravity break, not a gasket.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.6,line:.65,wall:2.6,skin:1.2,layer:.2,
    overlap:6,cable:4,entry:12,height:30,breadth:20,bay:12,reach:30,supply:26,sag:28,
    lift:8,crown:5,path:.8,lead:3,drop:6,ex:24,segments:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function rods(points,r){return points.slice(1).map((b,i)=>{const a=points[i],v=b.map((x,k)=>x-a[k]),L=Math.hypot(...v);return A.cyl(r,r,L).rotateY(Math.acos(v[2]/L)).rotateZ(Math.atan2(v[1],v[0])).translate(...a);});}
  function derive(p){const t=win(p.s,.6,1),r=p.cable/2,c=Math.max(.05,p.clr),lift=p.lift*(1-win(p.s,0,.6));
    const cable=Array.from({length:p.segments+1},(_,i)=>{const u=i/p.segments;return [-p.reach+(p.reach-p.overlap)*u,0,p.supply+(p.entry-p.supply)*u-p.sag*t*Math.sin(Math.PI*u)**2];});
    cable.push([-r-c,0,p.entry],[p.bay,0,p.entry]);
    let low=0;cable.forEach((q,i)=>{if(q[2]<cable[low][2])low=i;});
    const rise=p.entry-cable[low][2],cut=p.s===1&&rise>r,offset=r+p.path/2;
    let path=cable.map(q=>[q[0],-offset,q[2]]);
    if(cut){path=path.slice(0,low+1);const q=path[path.length-1];path.push([q[0],q[1],q[2]-p.drop]);}
    return {t,r,c,lift,cable,path,low,rise,cut,roof:p.entry+r+p.overlap+p.crown,roads:p.wall/p.line,
      leak:cut?'cut at low point · gravity film break':'open · cable film reaches port'};}
  function pieces(p,d){const w=p.breadth/2,lo=p.entry-d.r,hi=p.entry+d.r+d.c,hole=d.r+d.c;
    const body=[A.cube(p.wall,p.breadth,lo,0,-w,0),A.cube(p.wall,p.breadth,p.height-hi,0,-w,hi),
      ...[-1,1].map(k=>A.cube(p.wall,w-hole,hi-lo,0,k<0?-w:hole,lo)),
      A.cube(p.bay-p.wall,p.breadth,p.wall,p.wall,-w,0),A.cube(p.bay-p.wall,p.wall,p.height-p.wall,p.wall,w-p.wall,p.wall)];
    return [{part:1,tag:'body / sectioned entry bay',at:[0,0,0],explode:[0,0,0],geos:body},
      {part:2,tag:'hood / downward rain skirt',at:[0,0,d.lift],explode:[0,0,p.ex],geos:[
        A.cube(p.overlap+p.wall,p.breadth,p.wall,-p.overlap-p.wall,-w,d.roof),
        A.cube(p.wall,p.breadth,p.overlap,-p.overlap-p.wall,-w,d.roof-p.overlap),
        A.cube(p.overlap,p.wall,p.overlap,-p.overlap,w-p.wall,d.roof-p.overlap)]},
      {part:3,tag:'leak path / cable film and free drip',annot:true,at:[0,0,0],explode:[0,0,0],geos:rods(d.path,p.path/2)},
      {part:4,tag:'cable / bought flexible drip loop',at:[0,0,0],explode:[-p.ex,0,0],geos:rods(d.cable,d.r)}];}
  function elevation(svg,p,d){const pt=q=>`${250+5*q[0]},${240-5*q[2]}`,rect=(x,z,w,h,t)=>`<rect x="${250+5*x}" y="${240-5*(z+h)}" width="${5*w}" height="${5*h}" fill="var(${t})"/>`;
    svg.innerHTML=rect(0,0,p.wall,p.entry-d.r,'--p3')+rect(0,p.entry+d.r+d.c,p.wall,p.height-p.entry-d.r-d.c,'--p3')+
      rect(-p.overlap-p.wall,d.roof+d.lift,p.overlap+p.wall,p.wall,'--p4')+rect(-p.overlap-p.wall,d.roof-p.overlap+d.lift,p.wall,p.overlap,'--p4')+
      `<polyline points="${d.cable.map(pt).join(' ')}" fill="none" stroke="var(--p7)" stroke-width="${5*p.cable}" stroke-linejoin="round"/><polyline points="${d.path.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/><text x="8" y="16">WET cable ↓ low point ↓ free drip · DRY port uphill</text><text x="8" y="340">Pressure → adverse · hood is a splash shield</text>`;}
  Atlas.run({title:'Rainhood and drip-loop entry',eyebrow:'design-library / containment / rainhood-drip-loop',blurb:'Close seats the hood and bends the cable below its entry, so the water film falls away at the low point.',meta:[['Row','C3-11'],['Reference','IEC 60529 context'],['Duty','Splash only']],
    how:['The cable initially slopes toward the port. Close first seats the hood, then visibly forms a loop below the port.',
      'At closed, the water route follows the descending cable and drops from its low point. The uphill segment toward the port disappears.',
      'The INDEX names a cable, not a compression gland. The port is open: pressure-driven water can defeat this gravity break; no seal rating is claimed.',
      'Print the bay floor down and hood roof on the bed. Inspect road continuity and leave room for the bought cable bend radius; the chosen curve is illustrative.',
      'Body --p3 Overture red PETG; hood --p4 Overture white PETG; path --p6 Anycubic clear PETG annotation; cable --p7 Anycubic grey PETG proxy.'],
    public:{title:'Water falls before the entry',eyebrow:'Moraine Works / containment / rainhood drip loop',blurb:'A hood shelters the port while a visible cable loop sheds its surface film.',meta:[['Reference','IEC 60529 context'],['Test','Untested splash coupon']],
      how:['Close seats the hood and bends the cable below the entry. The changing curve creates a low point.',
        'Water follows the cable down and drops away. The route into the uphill port is removed at closure.',
        'The entry remains open; pressure can defeat gravity. Cable bend radius and coupon dimensions need validation.',
        'Print the bay floor down and hood roof on the bed. Colours identify the bay, hood, water route and bought cable.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Seat hood, then form the actual cable loop.'},
      {key:'sag',label:'Loop sag',min:22,max:32,step:1,affects:'all',note:'Lowers the cable below the entry; check cable bend radius.'},
      {key:'overlap',label:'Hood overlap',min:5,max:8,step:.5,affects:'all',note:'⚠6 mm INDEX trial; longer skirt shelters the entry.'}],derive,
    readouts:(p,d)=>[['Squeeze','N/A · no compression seal','ok'],['Gland fill','N/A · open cable port','ok'],['Leak path',d.leak,'ok'],
      ['Port above low point',d.rise.toFixed(1)+' mm · ⚠chosen curve',p.s===1&&d.rise<=d.r?'warn':'ok'],
      ['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.6',d.roads<3?'warn':'ok'],['Pressure','Splash; no sustained head, untested','warn']],
    works:{touch:[{a:'hood /',b:'body /',s:1},{a:'cable /',b:'body /',s:1}],moves:['hood /','cable /'],stays:['body /']},
    parts:[{n:1,name:'Body and open entry bay',tok:'--p3'},{n:2,name:'Rainhood closer',tok:'--p4'},{n:3,name:'Water route annotation',tok:'--p6'},{n:4,name:'Bought cable',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-9,0,12],span:70,theta:-Math.PI/2,phi:1.3},elevation,elevationBox:'0 0 350 355'});
})();
