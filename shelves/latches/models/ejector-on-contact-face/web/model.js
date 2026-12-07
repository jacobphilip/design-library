// L7-06 / M06 — generic latch bearing land, ejector relocated to rib-backed pad.
// Choice: tool already open; pins eject -Z ↓, then retract +Z to reveal their marks.
// Service load +Z meets the contact land; BAD recess removes area from that land.
// GOOD recess lands on a separate rigid pad with a real supporting rib.
// Witness Ø6.4 × 0.7 mm is an enlarged shallow disc recess, not ink or a decal.
// Pins are longitudinally half-sectioned to expose the front half of each recess at s=0.
// Stroke translates rigid parts; no flexure. clickAt null, overlapAt .65 (pin retracts).
// Side action N for these open-backed pads; parting away from the upper bearing land.
// Dimensions chosen 2026-09-24; .20 mm pin/rim clearance; ejection force unknown.
(function(){
  const A=Atlas,P={s:0,clr:.2,pitch:44,w:24,depth:12,wall:3,deckZ:9,landW:8,faceDepth:9,
    padX:-8,pinY:4.5,pinR:3,markDepth:.7,pinH:12,eject:14,retract:16,phase:.65,ex:28};
  const piece=(part,tag,geos,at,explode,extra={})=>({part,tag,geos,at,explode,...extra});
  function derive(p){return {eject:-p.eject*p.s,retract:p.retract*Math.max(0,(p.s-p.phase)/(1-p.phase)),
    clickAt:null,overlapAt:p.phase};}
  function face(p,x,marked){
    const z=p.deckZ,w=p.landW,h=p.wall,r=p.pinR+p.clr;
    if(!marked)return [A.cube(w,p.faceDepth,h,x-w/2,0,z)];
    const ring=A.poly([[x-w/2,0],[x+w/2,0],[x+w/2,p.faceDepth],[x-w/2,p.faceDepth]]);
    ring.holes.push(A.circ(r,x,p.pinY));
    return [A.cube(w,p.faceDepth,h-p.markDepth,x-w/2,0,z),
      A.extrude(ring,p.markDepth,z+h-p.markDepth)];
  }
  function pieces(p,d){
    const out=[];
    for(const good of [true,false]){
      const x=(good?-1:1)*p.pitch/2,label=good?'GOOD':'BAD',px=good?p.padX:0;
      const body=[A.cube(p.w,p.depth,p.wall,-p.w/2,0,0),
        A.cube(p.w,p.wall,p.deckZ-p.wall,-p.w/2,p.depth-p.wall,p.wall),
        A.cube(p.wall,p.faceDepth,p.deckZ-p.wall,-p.w/2,0,p.wall),
        A.cube(p.wall,p.faceDepth,p.deckZ-p.wall,-p.wall/2,0,p.wall),
        A.cube(p.wall,p.faceDepth,p.deckZ-p.wall,p.w/2-p.wall,0,p.wall),...face(p,p.padX,good)];
      const semi=Array.from({length:25},(_,i)=>[px+p.pinR*Math.cos(Math.PI*i/24),p.pinY+p.pinR*Math.sin(Math.PI*i/24)]);
      const pin=A.extrude(A.poly(semi),p.pinH,p.deckZ+p.wall-p.markDepth);
      out.push(piece(1,label+' ribbed body and pad',body,[x,0,d.eject],[0,0,0]));
      out.push(piece(2,label+' contact land',face(p,0,!good),[x,0,d.eject],[[0,0,p.ex],[0,-p.ex,0]],{stage:1}));
      out.push(piece(3,label+' half-section ejector',[pin],[x,0,d.eject+d.retract],[0,0,p.ex],{stage:0}));
    }
    return out;
  }
  const parts=[
    {n:1,name:'Ribbed bodies and off-land pads',tok:'--p3',qty:2,dims:'open underside and front',status:'design'},
    {n:2,name:'Catch contact lands',tok:'--p5',qty:2,dims:'one intact, one recessed',status:'design'},
    {n:3,name:'Sectioned ejector pins',tok:'--p7',qty:2,dims:'half pin exposes witness',status:'design'}];
  const readouts=(p,d)=>[
    ['Ejection','Both parts eject ↓ '+(-d.eject).toFixed(1)+' mm; pins retract ↑ '+d.retract.toFixed(1)+' mm','ok'],
    ['Witness geometry','GOOD: on rib-backed pad; BAD: disc recess in contact land, depth '+p.markDepth.toFixed(2)+' mm','ok'],
    ['Bearing area lost','GOOD 0; BAD '+(Math.PI*(p.pinR+p.clr)**2).toFixed(1)+' mm² on land (display scale)','ok'],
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

  Atlas.run({title:'Ejector marks on a contact face',eyebrow:'design-library / latches / ejector-on-contact-face',
    blurb:'GOOD left takes the ejector witness on a rigid rib-backed pad. BAD right puts a real shallow recess into the bearing land.',
    meta:[['Row','L7-06 / M06'],['View','Open tool; downward ejection'],['Witness','Enlarged teaching geometry']],
    how:['Move ejection off the working land and give each ejector a stiff place to push.',
      'Both coupons eject down together. Pins then retract, exposing matching circular recesses on different faces.',
      'Half-section pins expose each recess at rest. The remaining contact land is real solid, with an actual missing disc above the recess floor.',
      'Print the open section down; inspect ribs for layer separation and pin pads for poor support. Force is unknown.',
      'Body --p3: Overture red PETG; catch land --p5: Overture green PETG; ejector --p7: Overture white PETG.'],
    public:{title:'Ejector marks on a contact face',eyebrow:'Moraine Works / latches / ejector on contact face',
      blurb:'An ejector witness belongs on a supported pad, away from the working contact.',meta:[['Row','L7-06'],['Witness','Actual shallow circular recess']],
      how:['GOOD left moves the ejector to a rib-backed pad. BAD right loses bearing area to the same mark.',
        'The tool is already open. Stroke ejects both coupons downward, then retracts the pins to expose the witness.',
        'Pins are sectioned so the recesses remain visible even at rest. The enlarged depth is illustrative, not a process prediction.',
        'Print the open sections down; inspect the ribs and pad support. Ejection force is unknown.']},
    exhibit:true,params:P,controls:[{key:'s',label:'STROKE — eject both / retract pins',min:0,max:1,step:.01,affects:'all',
      note:'Compare the real circular marks simultaneously as both parts leave the open tool.'}],
    derive,readouts,parts,pieces,works:{touch:[['GOOD half-section ejector','GOOD ribbed body and pad'],
      ['BAD half-section ejector','BAD contact land'],['GOOD contact land','GOOD ribbed body and pad']],
      moves:['GOOD ribbed body and pad','BAD ribbed body and pad','GOOD half-section ejector','BAD half-section ejector'],stays:[]},
    elevation,elevationBox:'0 0 700 375',view:{center:[0,1,6],span:80,theta:-Math.PI/2,phi:.85}
  });
})();

