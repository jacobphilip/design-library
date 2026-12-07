// M08 · A6-18 · ✅ step-lap name (Timber Frame HQ); ☑ chosen housed plate detail.
// Seed: catalogue row. Choice: 6:12 / 12:12, housed tail, square teaching peg.
// Outward thrust −x bears at the step's vertical abutment; gravity −z on its seat.
// Unlike a plain birdsmouth, the plate itself is notched around the stepped tail.
// Default step depth 9, rafter width 12 in 12.4; peg 4 in 4.4; bearing gaps .20.
// Explode: transverse peg −y (0), rafter lifts +z (1); plate stays put.
// Print plate bottom down, rafter on y side, peg lengthwise; watch tail-root layers.
(function () {
  const A=Atlas;

  const P={stock:20,len:3,rise:6,seat:.55,tail:-.6,step:.4,rafter_w:.6,peg:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function xz(pts,y,Y,hole){const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);}
  function derive(P){const s=P.stock,c=P.clr,a=s*P.tail,b=s*P.step,z=s*P.seat,w=s*P.rafter_w/2,p=s*P.peg,r=p/2+c,m=P.rise/12,L=s*P.len;
    const px=(a+b)/2,pz=(s+z)/2,hole=[[px-r,pz-r],[px-r,pz+r],[px+r,pz+r],[px+r,pz-r]];
    const rafter=[[a+c,z+c],[b-c,z+c],[b-c,s+c],[L,s+c+(L-b)*m],[L,2*s+(L-b)*m],[a+c,2*s+(a+c-b)*m]];
    return {s,c,a,b,z,w,p,r,m,L,px,pz,hole,rafter,wall:Math.min(s/2-w-c,(s-z-p)/2-c),area:(b-a-2*c)*2*w};}
  function pieces(P,D){const {s,c,a,b,z,w,p,L,px,pz,hole,rafter}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,stage,explode,at});
    const full=[[-s,0],[s,0],[s,s],[-s,s]];
    pc(1,'plate outer cheeks',[xz(full,-s/2,-w-c,hole),xz(full,w+c,s/2,hole)]);
    pc(1,'plate seat',[box(-s,s,-w-c,w+c,0,z)]);
    pc(1,'plate abutment',[box(-s,a,-w-c,w+c,z,s)]);
    pc(1,'plate inner step',[box(b,s,-w-c,w+c,z,s)]);
    pc(2,'rafter stepped tail',[xz(rafter,-w,w,hole)],1,[0,0,L]);
    pc(3,'peg',[box(px-p/2,px+p/2,-s*.75,s*.75,pz-p/2,pz+p/2)],0,[0,-s*2,0],[0,-P.open,0]);return out;}
  function elevation(svg,P,D){const {s,a,b,z,L,px,pz,p,rafter}=D,poly=(pts,t)=>`<polygon points="${pts.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`;
    svg.setAttribute('viewBox',`${-s-5} ${-2*s-(L-b)*D.m-10} ${L+s+12} ${2*s+(L-b)*D.m+25}`);
    svg.innerHTML=poly([[-s,0],[s,0],[s,s],[b,s],[b,z],[a,z],[a,s],[-s,s]],'--p3')+poly(rafter,'--p4')+
      poly([[px-p/2,pz-p/2],[px+p/2,pz-p/2],[px+p/2,pz+p/2],[px-p/2,pz+p/2]],'--p5')+
      `<path d="M${a+12},${-z-7}h-18m4,-3l-4,3l4,3" fill="none" stroke="var(--ink)"/><text x="${-s}" y="8" font-size="3">Section · thrust ← abutment · weight ↓ seat</text>`;}
  Atlas.run({title:"Step-lap rafter foot",eyebrow:'design-library / joinery / step-lap-rafter-foot',
    blurb:"A stepped rafter tail nests in a shaped plate notch. Its upright abutment stops outward slip while the seat carries weight.",meta:[['Index',"A6-18"],['Units','mm · display coupon']],
    how:["Outward thrust −x reaches the plate through the tail abutment. Weight reaches the horizontal seat. The peg retains the foot; this coupon does not size a roof connection.", "Lower the rafter into the shaped plate, then insert the peg across y. Explode withdraws the peg in stage 0 and lifts the rafter in stage 1.", "Unlike the plain bird’s mouth (A2-18), this has a stepped tail and a matching notch in the plate. The vertical stop is inside the plate, with cheeks on either side.", "Print plate bottom down, rafter on its y face and peg lengthwise. In pine follow the grain along the rafter and protect the tail root; thin printed roots can split at layers.", "Plate --p3 Overture red PETG; rafter --p4 Overture white PETG; peg --p5 Overture green PETG. The fastener colour makes the extraction sequence visible."],
    public:{title:"Step-lap rafter foot",eyebrow:'Moraine Works / joinery / step lap rafter foot',
      blurb:"A stepped rafter tail nests in a shaped plate notch. Its upright abutment stops outward slip while the seat carries weight.",meta:[['Joint',"A6-18"]],how:["The step abutment takes outward thrust and its seat carries weight.", "Lower the rafter into the plate notch, then insert the transverse peg; Explode reverses that order.", "A plain bird’s mouth (A2-18) seats on the plate. Here both the rafter tail and plate have complementary stepped cuts. The name is checked; this exact plate detail is a chosen interpretation.", "Print plate bottom down, rafter side down and peg lengthwise. Watch the thin tail root; colours identify the two members and fastener."]},
    params:P,controls:[
      {key:'stock',label:'Stock scale',min:18,max:24,step:1,unit:' mm',note:'Scales the members and all joint features.',affects:'all'},
      {type:'choice',key:'pitch',label:'Roof pitch',options:[{label:'6:12',set:{rise:6}},{label:'12:12',set:{rise:12}}],note:'Changes the rafter slope; the bearing seat stays level.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Mating cheeks clear by this amount; zero means contact.',affects:'all'},
      {key:'open',label:'First extraction — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves only the first removable piece along its extraction axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -90 170 180',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Remaining wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Seat area',D.area.toFixed(0)+' mm²'],['Assembly','rafter −z; peg +y']],
    works:{touch:[["rafter stepped tail", "plate seat"], ["rafter stepped tail", "plate abutment"], ["rafter stepped tail", "plate inner step"], ["rafter stepped tail", "plate outer cheeks"], ["peg", "rafter stepped tail"], ["peg", "plate outer cheeks"]]},
    parts:[{"n": 1, "name": "plate", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "rafter", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "peg", "tok": "--p5", "qty": 1, "status": "design"}],
    view:(P,D)=>({center:[D.L/3,0,D.s*1.5],span:D.L+D.s+30,theta:-.8,phi:1.1})
  });
})();
