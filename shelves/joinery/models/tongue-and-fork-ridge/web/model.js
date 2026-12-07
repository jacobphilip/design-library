// M09 · A6-19 · ✅ tongue-and-fork ridge (Timber Frame HQ); no separate seed.
// Choice: vertical apex shoulders, full-depth open bridle and square teaching peg.
// Fork cheeks bear transverse ±y; opposed compression ±x passes through shoulders.
// Ridge separation means horizontal ±x across the apex, along the open tongue axis;
// it is not a slide through the solid fork cheeks in the longitudinal ridge direction.
// Default tongue 8 in 8.4, fork cheeks 5.8, peg 4 in 4.4; shoulders gap .20.
// Peg −y (0), rafters ±x (1); print rafters on their y faces, peg lengthwise.
(function () {
  const A=Atlas;

  const P={stock:20,len:2.5,rise:6,tongue:.4,engage:.8,peg:.2,clr:.2,open:0};
  function xz(pts,y,Y,hole){const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);}
  function derive(P){const s=P.stock,c=P.clr,h=s/2,w=s*P.tongue/2,t=s*P.engage,L=s*P.len,m=P.rise/12,p=s*P.peg,r=p/2+c,x=t/2,z=-m*x;
    return {s,c,h,w,t,L,m,p,r,x,z,wall:h-w-c,area:s*s-2*w*s,
      hole:[[x-r,z-r],[x-r,z+r],[x+r,z+r],[x+r,z-r]],
      band:(a,b)=>[[a,-m*a-h],[b,-m*b-h],[b,-m*b+h],[a,-m*a+h]]};}
  function pieces(P,D){const {s,c,h,w,t,L,m,p,x,z,hole,band}=D,out=[];
    const pc=(part,tag,geos,stage,explode,at=[0,0,0])=>out.push({part,tag,geos,stage,explode,at});
    const left=[[-L,-m*L-h],[-c,-h],[-c,h],[-L,-m*L+h]];
    pc(1,'rafter L shoulder',[xz(left,-h,h)],1,[-L,0,0]);
    pc(1,'rafter L tongue',[xz(band(-c,t-c),-w,w,hole)],1,[-L,0,0]);
    pc(2,'rafter R front fork cheek',[xz(band(0,t),-h,-w-c,hole)],1,[L,0,0]);
    pc(2,'rafter R back fork cheek',[xz(band(0,t),w+c,h,hole)],1,[L,0,0]);
    pc(2,'rafter R fork root',[xz(band(t,L),-h,h)],1,[L,0,0]);
    pc(3,'peg',[A.cube(p,s*1.5,p,x-p/2,-s*.75,z-p/2)],0,[0,-s*2,0],[0,-P.open,0]);return out;}
  function elevation(svg,P,D){const {s,c,h,t,L,m,x,z,p,band}=D,poly=(pts,tok)=>`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`;
    svg.setAttribute('viewBox',`${-L-5} ${-h-15} ${2*L+10} ${L*m+s+25}`);
    svg.innerHTML=poly(band(0,L),'--p4')+poly([[-L,-m*L-h],[-c,-h],[-c,h],[-L,-m*L+h]],'--p3')+poly(band(-c,t-c),'--p3')+
      poly([[x-p/2,z-p/2],[x+p/2,z-p/2],[x+p/2,z+p/2],[x-p/2,z+p/2]],'--p5')+
      `<path d="M-25,-12h18m-4,-3l4,3l-4,3 M25,-12h-18m4,-3l-4,3l4,3" fill="none" stroke="var(--ink)"/><text x="${-L}" y="${L*m+h+8}" font-size="3">Apex section · shoulders carry compression → ←</text>`;}
  Atlas.run({title:"Tongue-and-fork ridge",eyebrow:'design-library / joinery / tongue-and-fork-ridge',
    blurb:"One rafter tongue fits between the other rafter’s fork cheeks. The cheeks register the pair; their shoulders carry compression.",meta:[['Index',"A6-19"],['Units','mm · display coupon']],
    how:["Fork cheeks resist transverse misalignment across y; the shoulders at the apex carry opposed rafter compression. This is a ridge joint, not a ridge beam or a complete roof design.", "Bring the rafters together horizontally across the apex and drive the transverse peg. Explode removes the peg in stage 0, then parts the rafters along the tongue axis in stage 1.", "The open fork is two cheeks joined to the rafter root, not a solid block hiding the tongue. Pitch changes the roof legs and tongue outline while the shoulders remain vertical.", "Print rafters on their y faces and peg lengthwise. Grain follows each rafter; watch splitting of fork cheeks and layer weakness at the tongue root.", "Rafter L --p3 Overture red PETG; rafter R --p4 Overture white PETG; peg --p5 Overture green PETG. The third colour marks the first removable part."],
    public:{title:"Tongue-and-fork ridge",eyebrow:'Moraine Works / joinery / tongue and fork ridge',
      blurb:"One rafter tongue fits between the other rafter’s fork cheeks. The cheeks register the pair; their shoulders carry compression.",meta:[['Joint',"A6-19"]],how:["The tongue and open fork align two rafters at their apex; the shoulders carry compression.", "Insert the tongue horizontally across the apex, then drive the transverse peg. Explode removes the peg before the rafters part.", "The tongue-and-fork ridge name is checked against Timber Frame HQ. This coupon chooses vertical shoulders and a square peg; it does not establish roof capacity.", "Print rafters side down and peg lengthwise. Watch the fork cheeks and tongue root; colours distinguish the rafters and fastener."]},
    params:P,controls:[
      {key:'stock',label:'Stock scale',min:18,max:24,step:1,unit:' mm',note:'Scales the members and all joint features.',affects:'all'},
      {type:'choice',key:'pitch',label:'Roof pitch',options:[{label:'6:12',set:{rise:6}},{label:'12:12',set:{rise:12}}],note:'Changes the rafter slope; the bearing seat stays level.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Mating cheeks clear by this amount; zero means contact.',affects:'all'},
      {key:'open',label:'First extraction — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves only the first removable piece along its extraction axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -90 170 180',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Remaining wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Shoulder area',D.area.toFixed(0)+' mm²'],['Assembly','rafters toward apex; peg +y']],
    works:{touch:[["rafter L tongue", "rafter R front fork cheek"], ["rafter L tongue", "rafter R back fork cheek"], ["rafter L shoulder", "rafter R front fork cheek"], ["rafter L shoulder", "rafter R back fork cheek"], ["rafter L tongue", "rafter R fork root"], ["peg", "rafter L tongue"], ["peg", "rafter R front fork cheek"], ["peg", "rafter R back fork cheek"]]},
    parts:[{"n": 1, "name": "rafter L", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "rafter R", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "peg", "tok": "--p5", "qty": 1, "status": "design"}],
    view:(P,D)=>({center:[0,0,-D.L*D.m/3],span:2*D.L+20,theta:-.7,phi:1})
  });
})();
