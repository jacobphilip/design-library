// L7-09 / M09 — generic moulded female guide and male slider, conditioned fit gauge.
// Choice: GOOD compensates the female tool datum; BAD assumes equal shrink.
// Upper row is the real nominal-size pair; lower row is the current conditioned pair.
// Stroke withdraws gauges, rebuilds critical widths during cooling, then tries insertion.
// This L7 process exhibit uses conditioning, not latch release; no mesh is deformed.
// Insertion -Z ↓ stops on the rim if the free gap is negative; solids never cross.
// gap = female(1-s_f) - male(1-s_m); widths only, no material/thermal prediction.
// 6% / 1% are exaggerated teaching inputs, not resin data; same resin can differ.
// No flexure / click; clickAt null, overlapAt .138 when gauges leave their nominal guides.
// Front section exposes both gaps. Side action N; parting on rear nonbearing edge.
// Dimensions chosen 2026-09-24; final GOOD .20 mm/face; steel-safe land needs first article.
(function(){
  const A=Atlas,P={s:0,clr:.2,pitch:50,male:32,sf:.06,sm:.01,wall:3,depth:6,h:17,
    maleH:11,rowZ:37,extract:20,phaseOut:.2,phaseCool:.7,ex:28};
  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  function derive(p){
    const cool=Math.max(0,Math.min(1,(p.s-p.phaseOut)/(p.phaseCool-p.phaseOut)));
    const fGood=(p.male*(1-p.sm)+2*p.clr)/(1-p.sf),fBad=p.male+2*p.clr;
    const m=p.male*(1-p.sm*cool),fg=fGood*(1-p.sf*cool),fb=fBad*(1-p.sf*cool);
    const insert=Math.max(0,(p.s-p.phaseCool)/(1-p.phaseCool));
    const up=p.extract*Math.min(1,p.s/p.phaseOut),clear=p.h+p.clr-p.wall-p.clr;
    return {cool,fGood,fBad,m,fg,fb,gGood:fg-m,gBad:fb-m,
      liftGood:up*(1-insert),liftBad:up*(1-insert)+Math.max(0,fb<m?clear:0)*insert,
      clickAt:null,overlapAt:p.phaseOut*(p.h-p.wall-p.clr)/p.extract};
  }
  function pieces(p,d){
    const out=[];
    for(const good of [true,false])for(const nominal of [true,false]){
      const label=(good?'GOOD':'BAD')+(nominal?' nominal':' conditioned'),x=(good?-1:1)*p.pitch/2;
      const f=nominal?(good?d.fGood:d.fBad):(good?d.fg:d.fb),m=nominal?p.male:d.m;
      const z=nominal?p.rowZ:0,lift=nominal?0:(good?d.liftGood:d.liftBad);
      const shell=[A.cube(f+2*p.wall,p.depth+p.clr+p.wall,p.wall,-f/2-p.wall,0,0),
        A.cube(p.wall,p.depth,p.h-p.wall,-f/2-p.wall,0,p.wall),
        A.cube(p.wall,p.depth,p.h-p.wall,f/2,0,p.wall),
        A.cube(f+2*p.wall,p.wall,p.h-p.wall,-f/2-p.wall,p.depth+p.clr,p.wall)];
      out.push(piece(1,label+' guide housing',shell,[x,0,z],[0,0,0]));
      out.push(piece(2,label+' male gauge',[A.cube(m,p.depth,p.maleH,-m/2,0,p.wall+p.clr)],
        [x,0,z+lift],[[0,-p.ex,0],[0,0,p.ex]],{jump:true}));
    }
    return out;
  }
  const parts=[
    {n:1,name:'Female guide housings',tok:'--p3',qty:4,dims:'nominal above / conditioned below',status:'design'},
    {n:2,name:'Male slider gauges',tok:'--p4',qty:4,dims:'free size; stopped at rim if too wide',status:'design'}];
  const readouts=(p,d)=>[
    ['Nominal reference — upper row','UPPER gaps: GOOD '+(d.fGood-p.male).toFixed(3)+' / BAD '+(2*p.clr).toFixed(3)+' mm','ok'],
    ['Conditioned — lower row','LOWER gaps: GOOD '+d.gGood.toFixed(3)+' / BAD '+d.gBad.toFixed(3)+' mm',d.gBad<0?'warn':'ok'],
    ['BAD fit',d.gBad<0?'INTERFERENCE: gauge held above mouth, cannot insert':'Positive free gap; gauge can insert',d.gBad<0?'warn':'ok'],
    ['Critical dimensions','female shrink '+(100*p.sf*d.cool).toFixed(1)+'%; male '+(100*p.sm*d.cool).toFixed(1)+'% (illustrative)','ok'],
    ['Datum / steel-safe land','Qualify conditioned first article; keep correction stock at the female tool datum','ok'],
    ['Click vs overlap','no click — by design; clickAt null; overlapAt '+d.overlapAt.toFixed(2),'ok']];

  // Fallback projects the actual section meshes, including every recess and tool.
  function elevation(svg,p,d) {
    const faces=[],project=([x,y,z])=>[x-.18*y,-z+.22*y];
    for(const pc of pieces(p,d)) for(const g of pc.geos) {
      const a=g.getAttribute('position'),ix=g.getIndex(),n=ix?ix.count:a.count;
      for(let i=0;i<n;i+=3) {
        const v=[];for(let j=0;j<3;j++){const k=ix?ix.getX(i+j):i+j;v.push([a.getX(k)+pc.at[0],a.getY(k)+pc.at[1],a.getZ(k)+pc.at[2]]);}
        faces.push({v:v.map(project),depth:v.reduce((t,q)=>t+q[1]-q[2],0),tok:parts.find(q=>q.n===pc.part).tok});
      }
    }
    const all=faces.flatMap(f=>f.v),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(650/w,270/h);
    svg.innerHTML=faces.sort((a,b)=>b.depth-a.depth).map(f=>'<polygon points="'+f.v.map(q=>(25+(q[0]-x)*k)+','+(45+(q[1]-y)*k)).join(' ')+'" fill="var('+f.tok+')" stroke="var(--ink)" stroke-width=".15"/>').join('')+
      '<text x="25" y="20">GOOD · left</text><text x="375" y="20">BAD · right</text>'+
      '<text x="25" y="335">'+readouts(p,d)[0][1]+'</text><text x="25" y="357">'+readouts(p,d)[1][1]+'</text>';
  }

  Atlas.run({title:'Shrink closes a gap',eyebrow:'design-library / latches / shrink-closes-gap',
    blurb:'GOOD left compensates unequal shrink. BAD right loses its fit. The upper nominal pairs remain visible above the cooling pairs, so both gap sizes can be compared in one frame.',
    meta:[['Row','L7-09 / M09'],['Formula','female(1−s_f) − male(1−s_m)'],['Rates','Exaggerated display inputs']],
    how:['The same resin need not shrink identically in two parts. The critical dimension is the conditioned clearance.',
      'Upper pairs retain nominal dimensions. Stroke withdraws the lower gauges, cools both lower pairs, and attempts reinsertion.',
      'GOOD has a compensated female datum and finishes at 0.20 mm per face. BAD becomes too narrow; its gauge stops above the rim.',
      'The 6% and 1% rates amplify the lesson and are not material data. Reserve steel-safe correction stock and measure the first article after conditioning.',
      'Print sections down and check elephant foot at the gap. Housing --p3: Overture red PETG; male actuator --p4: Overture white PETG. Force is unknown.'],
    public:{title:'Shrink closes a gap',eyebrow:'Moraine Works / latches / shrink closes gap',
      blurb:'Two parts in the same resin can still lose their designed clearance.',meta:[['Row','L7-09'],['Comparison','Nominal above; conditioned below']],
      how:['GOOD left compensates the female datum. BAD right assumes its nominal gap will survive cooling.',
        'The upper nominal-size pairs stay visible. Stroke cools the lower pairs and attempts insertion with the actual free-size gauges.',
        'A gauge wider than its opening stops at the rim. The negative gap readout reports interference without passing solids through one another.',
        'Shrink rates are exaggerated teaching inputs. Reserve a steel-safe land and inspect the first article after conditioning.',
        'Print section faces down; check the critical gap for elephant foot and dimensional bias.']},
    exhibit:true,params:P,controls:[{key:'s',label:'STROKE — extract / condition / gauge both',min:0,max:1,step:.01,affects:'all',
      note:'Nominal references stay above. Critical widths below rebuild during cooling; gauges then test the actual fit.'}],
    derive,readouts,parts,pieces,works:{touch:[['GOOD conditioned male gauge','GOOD conditioned guide housing'],
      ['BAD conditioned male gauge','BAD conditioned guide housing']],
      moves:['GOOD conditioned male gauge','BAD conditioned male gauge','GOOD conditioned guide housing','BAD conditioned guide housing'],
      stays:['GOOD nominal guide housing','BAD nominal guide housing','GOOD nominal male gauge','BAD nominal male gauge']},
    elevation,elevationBox:'0 0 700 375',view:{center:[0,1,27],span:104,theta:-Math.PI/2,phi:1.15}
  });
})();
