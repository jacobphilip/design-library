// A6-57 · Valley board laid across the rafters (an overlay without a deck)
// Reference: ☑ descriptive — the library's reading (A6-56's valley board on rafters instead of a deck), no source checked.
// Reading it: two valley boards span all three uncut lower rafters along x; each carries one overlay rafter's level foot.
// Load −z: foot → valley board → lower rafters; plumb heads meet a ridge carried by the omitted front frame. Spikes are described only.
// Defaults (mm, a coupon at 1:6): lower rafters 7 x 23, 150 along the slope, 45 centres along x, 2.5 in 12 rising toward −y.
// Each valley board is 3 thick normal to the roof x 15 wide along the slope, with plumb ends, spanning 120 along x.
// Its straight underside parallels all three lower tops at clr normal clearance; its top is one board thickness higher.
// Overlay stock 7 x 23, 5.3 in 12 rising toward x = 0; ridge 3 x 30 x 60 along y; all member ends are plumb.
// Boards occupy adjacent slope positions with clr between edges; overlays are staggered along the ridge to sit on their own boards.
// Feet extend 15 beyond the outer lower centres, with 30-long level seats at the highest board top under their width + clr.
// Seat gaps are 0.20..1.66 vertically; head-to-ridge gaps are clr. The ridge covers both staggered heads and clears the lower roof.
// Explode: ridge up (0), both overlay rafters up (1), both valley boards up (2); all three lower rafters stay. No deck.
// Built 2026-10-16 for the Hinckley House's entry pediment (assemblies/hinckley-house/, HABS IL-1215)
(function () {
  const A=Atlas,P={rt:7,rh:23,rl:150,spacing:45,pitch:2.5,overlay:5.3,over:15,seat:30,bt:3,bh:30,bl:60,vt:3,vw:15,clr:.2,open:0};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0),side=(Q,y0,y1)=>pr(Q,-y1,-y0).rotateX(Math.PI/2);
  // Turn a (y,z) profile into a member extruded along x, preserving the sign of world y.
  const alongX=(Q,x0,x1)=>side(Q,-x1,-x0).rotateZ(Math.PI/2);
  function derive(P){const c=P.clr,p=P.pitch/12,s=P.overlay/12,co=Math.hypot(1,p),d=P.rh*co,ds=P.rh*Math.hypot(1,s),half=P.rl/(2*co),Z=d+p*half;
    const boardWidth=P.vw/co,boardDepth=P.vt*co,boardGap=c*co,offset=(boardWidth+c)/2,centres=[-offset,offset];
    const end=P.spacing+P.over,heel=end-P.seat,head=P.bt/2+c,zs=centres.map(y=>Z-p*(y-P.rt/2)+boardGap+boardDepth+c);
    const tops=zs.map(z=>z+s*(heel-head)+ds),top=Math.max(...tops),bottom=top-P.bh,remaining=ds-s*P.seat,ridgeGap=bottom-(Z+p*P.bl/2);
    return {c,p,s,co,d,ds,half,Z,boardWidth,boardDepth,boardGap,offset,centres,zs,end,heel,head,tops,top,bottom,remaining,ridgeGap,
      ok:c>=0&&p>0&&s>0&&P.vt>0&&boardWidth>=P.rt&&heel>head&&heel<=P.spacing-P.rt/2&&end>=P.spacing+P.rt/2&&remaining>=2&&P.spacing>P.rt&&offset+boardWidth/2<=half&&offset+P.rt/2<=P.bl/2&&P.bl/2<=half&&P.bh>=ds+Math.max(...tops)-Math.min(...tops)&&ridgeGap>=c*co&&P.open===0};}
  function profiles(P,D){const {p,s,d,ds,half,Z,zs,end,heel,head,centres,boardWidth,boardDepth,boardGap}=D,t=y=>Z-p*y;
    const lower=[[-half,t(-half)-d],[half,t(half)-d],[half,t(half)],[-half,t(-half)]];
    const overlays=zs.map((z,i)=>{const sign=i===0?-1:1,b=x=>z+s*(heel-x);return [[head,b(head)],[heel,z],[end,z],[end,b(end)+ds],[head,b(head)+ds]].map(([x,h])=>[sign*x,h]);});
    const boards=centres.map(y=>{const a=y-boardWidth/2,b=y+boardWidth/2;return [[a,t(a)+boardGap],[b,t(b)+boardGap],[b,t(b)+boardGap+boardDepth],[a,t(a)+boardGap+boardDepth]];});
    return {lower,overlays,boards};}
  function pieces(P,D){const out=[],pc=(part,tag,geo,stage,explode)=>out.push({part,tag,geos:[geo],at:[0,0,0],stage,explode}),Q=profiles(P,D);
    [-P.spacing,0,P.spacing].forEach((x,i)=>pc(1,`lower rafter ${i+1}`,alongX(Q.lower,x-P.rt/2,x+P.rt/2),3,[0,0,0]));
    D.centres.forEach((y,i)=>pc(2,`overlay rafter ${i+1}`,side(Q.overlays[i],y-P.rt/2,y+P.rt/2),1,[0,0,P.rh*2]));
    pc(3,'ridge board',A.cube(P.bt,P.bl,P.bh,-P.bt/2,-P.bl/2,D.bottom+P.open),0,[0,0,P.rh*4]);
    Q.boards.forEach((q,i)=>pc(4,`valley board ${i+1}`,alongX(q,-D.end,D.end),2,[0,0,P.rh]));return out;}
  function elevation(svg,P,D){const o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`),Q=profiles(P,D);
    // Separate gable sections at the uphill edge of each overlay: the two boards occupy different y positions.
    D.centres.forEach((y,i)=>{const z=D.Z-D.p*(y-P.rt/2),x0=i===0?-D.end:0,x1=i===0?0:D.end;
      [-P.spacing,0,P.spacing].forEach((x,j)=>{const a=Math.max(x0,x-P.rt/2),b=Math.min(x1,x+P.rt/2);if(a<b)pg([[a,z-D.d],[b,z-D.d],[b,z],[a,z]],['--p3','--p4','--p5'][j]);});
      pg([[x0,z+D.boardGap],[x1,z+D.boardGap],[x1,z+D.boardGap+D.boardDepth],[x0,z+D.boardGap+D.boardDepth]],'--p2');pg(Q.overlays[i],i===0?'--p6':'--p1');});
    pg([[-P.bt/2,D.bottom+P.open],[P.bt/2,D.bottom+P.open],[P.bt/2,D.top+P.open],[-P.bt/2,D.top+P.open]],'--p7');
    o.push('<text x="-65" y="2" font-size="3.2">Offset sections at feet: overlay → valley board → rafters</text><text x="-65" y="8" font-size="3.2">Each board spans all three rafters; ridge support off coupon</text>');svg.setAttribute('viewBox','-70 -95 140 110');svg.innerHTML=o.join('');}
  const how=['A small gable can stand across an unboarded lower roof. Three uncut lower rafters run along y, spaced along x. Two flat valley boards span all three along x, and each carries one overlay rafter rising toward the ridge.',
    'Each valley board is 3 mm thick normal to the roof and 15 mm wide along its slope, with a 120 mm span. Its straight underside follows the lower rafters’ sloped top arrises with 0.20 mm normal clearance. The boards sit side by side with 0.20 mm between their edges; their overlay rafters are staggered along the ridge.',
    'Each foot has a 30 mm level seat set 0.20 mm above the highest board top under its 7 mm width. The gap opens to 1.66 mm downhill: this is an edge bearing, not a bevelled seat. The board raises its overlay by its thickness plus the added board-to-rafter clearance.',
    'Cut each head plumb against its ridge face, leaving 0.20 mm. The ridge covers both heads and is carried by the gable’s front frame, outside this coupon. Spikes fixing each board to every lower rafter and head fasteners are described only; the loose pieces do not demonstrate uplift or lateral restraint.',
    'Explode lifts the ridge first (0), both overlay rafters next (1), then both valley boards (2); the lower rafters stay. Eight pieces: three lower rafters, two overlay rafters, the ridge board and two valley boards.',
    'Print the rafters on their broad side profiles, and the ridge and valley boards on broad faces. Keep level seats, board faces and plumb heads free of elephant foot; in pine, preserve grain along each member and check the seats against the actual boards.'];
  const reference="☑ descriptive — the library's reading (A6-56's valley board on rafters instead of a deck), no source checked";
  Atlas.run({title:'Valley boards laid across lower rafters',eyebrow:'design-library / joinery / overlay-rafters-on-rafters',blurb:'Two valley boards span three uncut lower rafters and carry the level feet of overlay rafters meeting a short ridge board.',
    meta:[['Index','A6-57'],['Reference',reference],['Interfaces','valley boards on lower rafter tops · level feet on boards · plumb heads against ridge']],how:[...how,'Lower rafters --p3 Overture green PETG; overlay rafters --p6 Anycubic translucent clear PETG; ridge board --p5 Overture red PETG; valley boards --p1 Anycubic translucent purple PETG. Print every piece on a broad face.'],
    public:{title:'Valley boards laid across lower rafters',eyebrow:'Moraine Works / joinery / Overlay rafters on rafters',blurb:'A small gable’s level rafter feet sit on two valley boards laid across the lower roof’s framing; their plumb heads meet a ridge board.',meta:[['Reference',reference]],how:[...how]},
    params:P,controls:[],derive,pieces,elevation,elevationBox:'-70 -95 140 110',
    readouts:(P,D)=>[['Board / rafter normal clearance',P.clr.toFixed(2)+' mm',D.ok?'ok':'warn'],['Seat / head minimum clearance',P.clr.toFixed(2)+' mm',D.ok?'ok':'warn'],['Valley boards (each)',P.vt+' thick × '+P.vw+' wide × '+(2*D.end)+' span mm'],['Seat gap across width',P.clr.toFixed(2)+'–'+(P.clr+D.p*P.rt).toFixed(2)+' mm'],['Added seat height at same slope position',(D.boardGap+D.boardDepth).toFixed(2)+' mm'],['Board / overlay stagger',(2*D.offset).toFixed(2)+' mm along y'],['Lower / overlay pitch',P.pitch+' in 12 / '+P.overlay+' in 12'],['Foot remaining depth',D.remaining.toFixed(2)+' mm',D.remaining>=2?'ok':'warn'],['Ridge above lower roof',D.ridgeGap.toFixed(2)+' mm vertically',D.ridgeGap>=D.c*D.co?'ok':'warn'],['Assembly order','lower rafters · valley boards · overlay rafters · ridge on front frame']],
    works:{touch:[['valley board 1','lower rafter 1'],['valley board 2','lower rafter 3'],['overlay rafter 1','valley board 1'],['overlay rafter 2','valley board 2'],['overlay rafter 1','ridge board'],['overlay rafter 2','ridge board']]},
    parts:[{n:1,name:'lower rafters',tok:'--p3',qty:3,status:'design'},{n:2,name:'overlay rafters',tok:'--p6',qty:2,status:'design'},{n:3,name:'ridge board',tok:'--p5',qty:1,status:'design'},{n:4,name:'valley boards',tok:'--p1',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:210,theta:-1.1-Math.PI/2,phi:1.15})});
})();
