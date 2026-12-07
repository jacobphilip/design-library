// M89 — Three-barb hose fitting; INDEX A5-22; no seed; mm.
// Full rings, Ø16 crests, continuous Ø9 flow bore; translucent cylindrical hose.
// Hose inserts −z over long tapers; withdrawal +z meets the steep lower barb shoulders.
// Defaults: crest radius 8 / hose bore 8.00 — crest contact (clr 0), the honest picture of a barb; hose wall 2.50.
// Root radius 6.80 leaves 2.30 fitting wall. Shoulder/end gap .20.
// Positive teaching clearance cannot seal; clr=0 shows crest contact, not compression.
(function () {
  const A=Atlas,P={crest_d:16,barb:1.2,bore_d:9,pitch:6,count:3,neck:6,tip:3,
    flange_r:11,flange_t:3,hose_t:2.5,hose_l:36,clr:0,open:0}   // clr 0 by default: the hose sits ON the crests — a barb seals by the hose stretching over them (session, 2026-09-17);
  function derive(P) {
    const crest=P.crest_d/2,root=crest-P.barb,start=P.flange_t+P.neck,end=start+P.count*P.pitch,top=end+P.tip;
    const hi=crest+P.clr,ho=hi+P.hose_t,wall=root-P.bore_d/2;
    return {crest,root,start,end,top,hi,ho,wall,hoseZ:P.flange_t+P.clr,
      good:wall>=2&&P.hose_t>=2&&P.flange_r>ho,contact:P.clr===0,flow:Math.PI*(P.bore_d/2)**2};
  }
  function profile(P,D) {
    const p=[[P.flange_r,0],[P.flange_r,P.flange_t],[D.root,P.flange_t],[D.root,D.start]];
    for(let i=0;i<P.count;i++)p.push([D.crest,D.start+i*P.pitch],[D.root,D.start+(i+1)*P.pitch]);
    return [...p,[D.root,D.top],[P.bore_d/2,D.top],[P.bore_d/2,0],p[0]];
  }
  const circle=r=>Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24)]);
  function pieces(P,D) {
    const hose=A.poly(circle(D.ho));hose.holes.push(A.poly(circle(D.hi)));
    return [
      {part:1,tag:'hollow three-barb fitting',geos:[A.lathe(profile(P,D),48)],at:[0,0,0],explode:[0,0,0]},
      {part:2,tag:'transparent hose stand-in',geos:[A.extrude(hose,P.hose_l,D.hoseZ)],at:[0,0,P.open],explode:[0,0,D.top+P.neck]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],poly=(p,t,opacity=1)=>b.push(`<polygon points="${p.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" fill-opacity="${opacity}" stroke="var(--ink)" stroke-width=".18"/>`);
    const top=Math.max(D.top,D.hoseZ+P.hose_l+P.open),w=Math.max(P.flange_r,D.ho);
    svg.setAttribute('viewBox',`${-w-8} ${-top-10} ${2*w+32} ${top+26}`);
    for(const s of [-1,1]) {
      poly(profile(P,D).map(([x,z])=>[s*x,z]),'--p3');
      const z=D.hoseZ+P.open;poly([[D.hi,z],[D.ho,z],[D.ho,z+P.hose_l],[D.hi,z+P.hose_l]].map(([x,z])=>[s*x,z]),'--p4',.5);
    }
    b.push(`<path d="M${D.ho+4},${-D.start}v-13 m-2,3 l2,-3 l2,3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    b.push(`<text x="${-w-4}" y="10" font-size="2.3" fill="var(--ink)">AXIAL SECTION · +z pull meets shoulders · crest gap ${P.clr.toFixed(2)}</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Connect a flexible hose.</b> Three tapered barbs enter the hose and their steep shoulders oppose pull-off. In service the elastic hose presses against the crest rings to seal; the open centre carries fluid. This model does not establish a pressure rating.',
    '<b>Push over the tip.</b> Insert the hose along −z over the long tapers until it reaches the lower shoulder. Open and Explode pull it back +z. Real removal requires elastic expansion over the crests; the rigid teaching hose already has clearance and does not animate that stretch.',
    '<b>Read the seal honestly.</b> The default 0.20 mm gap per face makes the two display pieces fit without overlap. That gap leaks: it is not a working seal. Set clearance to zero to see crest contact. Actual hose interference, flexibility and any clamp must be established for the chosen hose.',
    '<b>Print.</b> Print the fitting shoulder-down with its flow bore vertical. Check the steep barb shoulders and seams for roughness; layer lines may leak and upright fittings may split under bending. Print the demonstration hose upright as a hollow tube. Rigid PETG is a viewing stand-in for flexible hose, not an elastomer.',
    '<b>Colour.</b> Fitting (--p3) is Overture red PETG and hose (--p4) Anycubic translucent clear PETG. The translucent second part exposes all three crests and the continuous flow passage.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Three-barb hose fitting',eyebrow:'projects / shop / joinery-catalogue / hose-barb',
    blurb:'A hollow Ø16 fitting with three full barbs inside a translucent hose; positive fit clearance is explicitly not a seal.',meta:[['Index','A5-22 · M89'],['State','design · hose stand-in']],how,
    public:{title:'Three-barb hose fitting',eyebrow:'Moraine Works / joinery / hose barb',
      blurb:'A flexible hose stretches over tapered rings. Their crests form the seal and their steep shoulders resist the hose pulling off.',meta:[['Geometry','Three complete barb rings'],['Display','Clear hose stand-in']],how: howPub},
    params:P,controls:[
      {key:'barb',label:'Barb height',min:.6,max:1.8,step:.1,unit:' mm',affects:'all',note:'Radial shoulder height; a deeper barb thins the root around the flow bore.'},
      {key:'pitch',label:'Barb pitch',min:4,max:8,step:.5,unit:' mm',affects:'all',note:'Length of each insertion taper; three complete rings remain.'},
      {key:'bore_d',label:'Flow bore diameter',min:7,max:11,step:.5,unit:' mm',affects:'all',note:'Continuous passage; warns when the root wall falls below 2 mm.'},
      {key:'clr',label:'Crest-to-hose gap',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Positive gap is for fit teaching and cannot seal; zero shows uncompressed contact.'},
      {key:'open',label:'Withdraw hose — view only',min:0,max:40,step:1,unit:' mm',affects:'all',note:'Moves the rigid hose stand-in upward along the fitting axis.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Crest fit per face',P.clr.toFixed(2)+' mm'],['Seal state',D.contact?'crest contact; no compression model':'clearance gap — not sealed',D.contact?'ok':'warn'],
      ['Minimum fitting wall',D.wall.toFixed(2)+' mm',D.wall>=2?'ok':'warn'],['Hose wall',P.hose_t.toFixed(2)+' mm'],
      ['Open flow area',D.flow.toFixed(1)+' mm²'],['Assembles along','hose −z over tip; removal needs hose stretch',D.good?'ok':'warn']],
    parts:[{n:1,name:'barbed fitting',dims:'three rings and open bore',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'hose stand-in',dims:'full translucent tube',qty:1,status:'design',tok:'--p4',opacity:.38}],
    view:(P,D)=>({center:[0,0,D.top/2],span:65,theta:-.7,phi:1.05}),elevation,elevationBox:'-19 -49 55 65'
  });
})();
