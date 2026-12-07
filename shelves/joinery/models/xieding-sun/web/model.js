// M11 · A8-02 · 楔钉榫 xiēdīng sǔn · ✅ Palace Museum name and chair-ring use.
// Seed: catalogue curved-rail row; choice: rectangular transverse key and stepped hook.
// Tangential separation ±x bears on hook abutments; key blocks lap sliding along y.
// Arc plans are sampled circular bands extruded as polygons, never lathed.
// Explode key +z (0), arcs slide ±y along the hook's open transverse direction (1).
// Tangential pulling is NOT the release axis: it would drive the hooks together.
// Defaults: 20 deep, 20 wide, hook bite 4; square key 6 in 6.4; gaps .20.
// Print arcs on their broad lap faces and key lengthwise; watch hook short grain.
(function () {
  const A=Atlas;

  const P={stock:20,len:2.3,radius:4,lap:.8,hook:.25,bite:.2,key:.3,segments:16,clr:.2,open:0};
  function derive(P){const s=P.stock,c=P.clr,L=s*P.len,R=s*P.radius,t=s*P.lap,k=s*P.hook,d=s*P.bite,p=s*P.key;
    return {s,c,L,R,t,k,d,p,wall:s/2-d-c,area:2*t*s,
      arc:x=>Math.sqrt(R*R-x*x)-R,
      hole:[[-p/2-c,-p/2-c],[-p/2-c,p/2+c],[p/2+c,p/2+c],[p/2+c,-p/2-c]]};}
  function band(P,D,a,b,z,Z,bore=false){const p=[],n=P.segments;
    for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;p.push([x,D.arc(x)-D.s/2]);}
    for(let i=n;i>=0;i--){const x=a+(b-a)*i/n;p.push([x,D.arc(x)+D.s/2]);}
    const q=A.poly(p);if(bore)q.holes.push(A.poly(D.hole));return A.extrude(q,Z-z,z);}
  function pieces(P,D){const {s,c,L,t,k,d,p}=D,m=s/2,out=[];
    const aa=[[-L,-t,0,s],[-t,-t+k,0,m-d],[-t+k,t-k+c,0,m-c/2],[t-k+c,t-c,0,m+d-c/2]];
    const bb=aa.map(([x,X,z,Z])=>[-X,-x,s-Z,s-z]);
    for(const [part,tag,rows,dy] of [[1,'arc L hooked lap',aa,-s*1.5],[2,'arc R hooked lap',bb,s*1.5]]){
      const geos=rows.map(([x,X,z,Z])=>band(P,D,x,X,z,Z,x<0&&X>0));
      out.push({part,tag,geos,at:[0,0,0],stage:1,explode:[0,dy,0]});}
    out.push({part:3,tag:'transverse wooden key',geos:[A.cube(p,p,s*1.4,-p/2,-p/2,-s*.2)],at:[0,0,P.open],stage:0,explode:[0,0,s*2]});return out;}
  function elevation(svg,P,D){const {s,L,t,k,d,p}=D,poly=(pts,tok)=>`<polygon points="${pts.map(([x,y])=>`${x},${-y}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`;
    const strip=(a,b)=>{const q=[];for(let i=0;i<=P.segments;i++){const x=a+(b-a)*i/P.segments;q.push([x,D.arc(x)-s/2]);}for(let i=P.segments;i>=0;i--){const x=a+(b-a)*i/P.segments;q.push([x,D.arc(x)+s/2]);}return q;};
    svg.setAttribute('viewBox',`${-L-5} ${-s-10} ${2*L+10} ${s*3+15}`);
    svg.innerHTML=poly(strip(-L,t),'--p3')+poly(strip(-t,L),'--p4')+poly([[-p/2,-p/2],[p/2,-p/2],[p/2,p/2],[-p/2,p/2]],'--p5')+
      `<path d="M${-t-5},0h-14m4,-3l-4,3l4,3 M${t+5},0h14m-4,-3l4,3l-4,3" fill="none" stroke="var(--ink)"/><text x="${-L}" y="${s*2}" font-size="3">Plan · tangential tension ← → · key blocks side-slide</text>`;}
  Atlas.run({title:"楔钉榫 · xiēdīng sǔn",eyebrow:'design-library / joinery / xieding-sun',
    blurb:"Two curved rail segments overlap at a hooked lap. A transverse wooden key prevents the sideways slide that would release the lap.",meta:[['Index',"A8-02"],['Units','mm · display coupon']],
    how:["Tangential separation of the ring bears on the hook faces. The wooden key passes through both arc segments and blocks the transverse slide; this is a curved chair-rail splice.", "Slide the arcs together along y to nest the hooked lap, then drive the key −z. Explode takes out the key first, then slides the arcs sideways along the open hook profile. Pulling tangentially would stay locked.", "✅ 楔钉榫 xiēdīng sǔn: name and chair-ring use from the Palace Museum row. The square clearance key and stepped hook are the chosen teaching layout, not a measured restoration detail.", "Print each arc on a broad lap face and the key lengthwise. Keep timber grain following the curved rail; the hook is short grain and a printed root can peel at its layers.", "Arc L --p3 Overture red PETG; arc R --p4 Overture white PETG; key --p5 Overture green PETG. Its separate colour shows that the key locks both overlapping arcs."],
    public:{title:"楔钉榫 · xiēdīng sǔn",eyebrow:'Moraine Works / joinery / xieding sun',
      blurb:"Two curved rail segments overlap at a hooked lap. A transverse wooden key prevents the sideways slide that would release the lap.",meta:[['Joint',"A8-02"]],how:["楔钉榫, xiēdīng sǔn, is a wedged-nail splice used in curved chair rails; the name and use are checked against the Palace Museum catalogue row.", "The hooked lap opposes tangential separation. A transverse wooden key locks both overlapping segments against the sideways release slide.", "Slide the arcs together across the hook and insert the key. Explode removes the key before the arcs slide apart.", "This square-key layout is a teaching interpretation. Print arcs on their lap faces and key lengthwise; watch short grain and layer weakness at the hook. Colours identify the arcs and key."]},
    params:P,controls:[
      {key:'stock',label:'Stock scale',min:18,max:24,step:1,unit:' mm',note:'Scales the members and all joint features.',affects:'all'},
      {key:'radius',label:'Arc radius / stock',min:3,max:5,step:.25,note:'Changes the curvature of both extruded arc polygons.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Mating cheeks clear by this amount; zero means contact.',affects:'all'},
      {key:'open',label:'First extraction — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves only the first removable piece along its extraction axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -90 170 180',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Remaining wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Lap plan area',D.area.toFixed(0)+' mm²'],['Assembly','arcs slide ±y; key −z']],
    works:{touch:[["arc L hooked lap", "arc R hooked lap"], ["transverse wooden key", "arc L hooked lap"], ["transverse wooden key", "arc R hooked lap"]]},
    parts:[{"n": 1, "name": "arc L", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "arc R", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "wooden key", "tok": "--p5", "qty": 1, "status": "design"}],
    view:(P,D)=>({center:[0,-D.s/2,D.s/2],span:2*D.L+20,theta:-.6,phi:.8})
  });
})();
