// M10 · A8-01 · 粽角榫 zòngjiǎo sǔn · ✅ name: Palace Museum; no source plate.
// Choice: internal tenon layout is my interpretation, NOT a documented cutaway variant.
// Leg's two upright tenons enter both rails; rail X enters FIRST (−z), rail Y second.
// A hidden X-rail tab beneath Y's top shoulder imposes that insertion order.
// Review choice: open rail-top sections expose sockets; Y keeps a bridge over X's tab.
// Camera frames the full staged lift from the outside corner, including both rails.
// Explode Y +z (0), X +z (1); leg fixed. Three show planes carry mitred seams.
// Lateral ±x/±y loads bear on tenon cheeks; compression bears on mitred shoulders.
// Default show lands 3, tenons 4×2.6 / 2.6×2.8, socket enlargement .40; gaps .20.
// Mitre tips truncated to 3 mm lands; visible features ≥2 mm at default.
// Print leg on side, rails show-face down; support tenons; Atlas is not a print mesh.
(function () {
  const A=Atlas;

  const P={stock:20,len:3,skin:.15,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(p,z,Z,hole)=>{const q=A.poly(p);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Z-z,z);};
  const xz=(p,y,Y)=>A.extrude(A.poly(p),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  const swap=g=>g.rotateZ(Math.PI/2).scale(-1,1,1);
  const railTop=(s,c,k,L)=>[[c,0],[L,0],[L,s],[s+c,s],[s+c,k],[k+c,k]];
  function derive(P){const s=P.stock,c=P.clr,k=s*P.skin,L=s*P.len;
    return {s,c,k,L,u:s/2,wall:s*.11-c,area:2*s*s*.15,
      hx:[[s*.65-c,s*.26-c],[s*.65-c,s*.39+c],[s*.85+c,s*.39+c],[s*.85+c,s*.26-c]],
      hy:[[s*.26-c,s*.75-c],[s*.26-c,s*.89+c],[s*.39+c,s*.89+c],[s*.39+c,s*.75-c]]};}
  function pieces(P,D){const {s,c,k,L,u,hx,hy}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,stage,explode,at});
    const legSide=[[0,-s],[s,-s],[k,-k-c],[0,-k-c]];
    const lg=[box(0,s,0,s,-L,-s),xz(legSide,0,k),swap(xz([[k,-s],[s,-s],[k,-k-c]],0,k))];
    lg.push(box(s*.65,s*.85,s*.26,s*.39,-s,-k-c),box(s*.26,s*.39,s*.75,s*.89,-s,-k-c));
    pc(1,'leg tenon cheeks and mitred shoulders',lg);
    const side=[[k+c,-k],[L,-k],[L,-s],[s+c,-s]];
    // Omit the top over each socket, retaining the outer mitre land and full arm.
    const top=railTop(s,c,k,L);
    const gx=[xy(top,-k,0),xz(side,0,k),box(s+c,L,k,s,-s,-k),
      xy([[u,k],[s+c,k],[s+c,u],[u,u]],-u,-k,hx),box(s*.39,s*.7,s*.39,s*.6,-2*k,-k-c)];
    pc(2,'rail X mitres socket and tab',gx,1,[0,0,L]);
    const gy=[swap(xy(top,-k,0)),swap(xz(side,0,k)),box(k,s,s+c,L,-s,-k),
      // This retained shoulder covers only part of the tab: its exposed edge shows the order.
      xy([[k,u],[u-c,u],[s*.6,s*.6+c],[k,s*.6+c]],-k,0),
      xy([[k,u],[s*.39-c,u],[s*.39-c,s*.6+c],[u,s*.6+c],[u,s+c],[k,s+c]],-u,-k,hy)];
    pc(3,'rail Y mitres socket and tab roof',gy,0,[0,0,L+s],[0,0,P.open]);return out;}
  function elevation(svg,P,D){const {s,c,k,L,u,hx,hy}=D,poly=(p,t)=>`<polygon points="${p.map(([x,y])=>`${x},${-y}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`;
    svg.setAttribute('viewBox',`-8 ${-L-8} ${L+20} ${L+25}`);
    svg.innerHTML=poly([[0,0],[s,0],[s,s],[0,s]],'--p3')+
      poly([[u,k],[s+c,k],[s+c,u],[u,u]],'--p4')+
      poly([[k,u],[s*.39-c,u],[s*.39-c,s*.6+c],[u,s*.6+c],[u,s+c],[k,s+c]],'--p5')+
      poly(hx,'--p3')+poly(hy,'--p3')+
      poly([[s*.39,s*.39],[s*.7,s*.39],[s*.7,s*.6],[s*.39,s*.6]],'--p4')+
      poly(railTop(s,c,k,L),'--p4')+poly(railTop(s,c,k,L).map(([x,y])=>[y,x]),'--p5')+
      poly([[k,u],[u-c,u],[s*.6,s*.6+c],[k,s*.6+c]],'--p5')+
      `<path d="M${s*1.5},-5h-12m4,-3l-4,3l4,3" fill="none" stroke="var(--ink)"/><text x="0" y="9" font-size="3">Cutaway plan · X first ↓ · Y second ↓ · cheeks take shear</text>`;}
  Atlas.run({title:"粽角榫 · zòngjiǎo sǔn",eyebrow:'design-library / joinery / zongjiao-sun',
    blurb:"A leg and two rails make a three-way mitred corner. Open top sections reveal the tenon sockets and the tab beneath the second rail’s retained shoulder.",meta:[['Index',"A8-01"],['Units','mm · display cutaway']],
    how:["The leg’s tenon cheeks resist lateral displacement. Mitred shoulders transfer compression; the model makes no furniture strength claim.", "Lower rail X first over the leg’s X tenon. Lower rail Y over the other tenon and X’s hidden tab. Explode lifts Y in stage 0, then X in stage 1; the leg stays fixed.", "✅ 粽角榫 zòngjiǎo sǔn is checked against the Palace Museum. The two vertical tenons and tab are a chosen internal interpretation, not a source-matched historical cutaway. Tips have broad printable lands.", "Print leg on its side and rails on their show faces. Watch unsupported tenons and layer splitting at their roots; these display meshes need manufacturing solids before slicing.", "Leg --p3 Overture red PETG; rail X --p4 Overture white PETG; rail Y --p5 Overture green PETG. Three colours expose all three mitres and the insertion order."],
    public:{title:"粽角榫 · zòngjiǎo sǔn",eyebrow:'Moraine Works / joinery / zongjiao sun',
      blurb:"A leg and two rails make a three-way mitred corner. Open top sections reveal the tenon sockets and the tab beneath the second rail’s retained shoulder.",meta:[['Joint',"A8-01"]],how:["粽角榫, zòngjiǎo sǔn, is the Palace Museum’s name for this three-way mitred corner.", "The name is checked; the displayed internal tenon layout is a chosen interpretation and awaits a documented variant before a historical cutaway is published.", "Lower the first rail onto its leg tenon, then lower the second onto the other tenon and the first rail’s tab. Explode reverses that order.", "Tenon cheeks locate the members and mitred shoulders bear compression. Print rails show-face down and leg side down, protecting the tenon roots; colours identify the three members."]},
    params:P,controls:[
      {key:'stock',label:'Stock scale',min:18,max:24,step:1,unit:' mm',note:'Scales the members and all joint features.',affects:'all'},
      
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Mating cheeks clear by this amount; zero means contact.',affects:'all'},
      {key:'open',label:'First extraction — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves only the first removable piece along its extraction axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -90 170 180',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Remaining wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Mitre lands',D.k.toFixed(1)+' mm'],['Assembly','X rail −z first; Y rail −z second']],
    works:{touch:[["leg tenon cheeks and mitred shoulders", "rail X mitres socket and tab"], ["leg tenon cheeks and mitred shoulders", "rail Y mitres socket and tab roof"], ["leg tenon cheeks and mitred shoulders", "rail X mitres socket and tab"], ["leg tenon cheeks and mitred shoulders", "rail Y mitres socket and tab roof"], ["rail X mitres socket and tab", "rail Y mitres socket and tab roof"]]},
    parts:[{"n": 1, "name": "leg", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "rail X — enters first", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "rail Y — enters second", "tok": "--p5", "qty": 1, "status": "design"}],
    view:(P,D)=>({center:[D.L/3,D.L/3,D.s/2],span:D.L*2.4,theta:-2.35,phi:.8})
  });
})();
