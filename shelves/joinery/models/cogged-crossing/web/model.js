// A6-15 · Cog joint / cogged crossing. ✅ TFG glossary "cogged joint" — English home of A3-18 watariago and A4-14 Verkämmung.
// JAANUS watariago: side notches parallel to the lower beam, uncut centre, one dado across the upper. Right angle chosen
// (the text says both "right angles" and "45°"); one purlin, not a run of slats. Square coupon, not a measured 2×4.
// LOAD −z stops on the rebate floors. Cog cheeks stop slide along the purlin (±y); horn shoulders stop slide along the rafter (±x).
// Lift is free — a peg is a separate retainer and is not drawn. Explode: purlin +z, one stage; the rafter stays.
// At stock 20: tongue 8, rebate 6, horns ~30, gap 0.20 on lands, crown, cheeks and shoulders. Tongue and rebate are
// fractions (the shape holds when the section grows); clr is an absolute gap. Those rebuild; open is view-only.
(function () {
  const A=Atlas,P={stock:20,len:4,tongue:.4,rebate:.3,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){
    const s=P.stock,c=P.clr,L=P.len*s,tw=P.tongue*s,rb=P.rebate*s,half=s/2,halfOpen=half+c,land=s-rb,dadoY=tw/2+c;
    const z0=land+c,crown=s+c,z1=z0+s,cheek=(s-tw)/2,bridge=z1-crown,horn=(L-2*halfOpen)/2;
    return {s,c,L,tw,rb,half,halfOpen,land,dadoY,z0,crown,z1,cheek,bridge,horn,inRebate:cheek-c};
  }
  function pieces(P,D){
    const {s,L,tw,half,halfOpen,land,dadoY,z0,crown,z1,rb}=D,out=[];
    const pc=(part,tag,geos,stage,explode,at)=>out.push({part,tag,geos,at:at||[0,0,0],stage,explode});
    pc(1,'rafter',[
      box(-L/2,-halfOpen,-half,half,0,s),box(halfOpen,L/2,-half,half,0,s),
      box(-halfOpen,halfOpen,-half,half,0,land),box(-halfOpen,halfOpen,-tw/2,tw/2,land,s)
    ],0,[0,0,0]);
    pc(2,'purlin',[
      box(-half,half,-L/2,-dadoY,z0,z1),box(-half,half,dadoY,L/2,z0,z1),
      box(-half,half,-dadoY,dadoY,crown,z1)
    ],0,[0,0,s+rb],[0,0,P.open]);
    return out;
  }
  function elevation(svg,P,D){
    const {s,L,tw,half,land,dadoY,z0,crown,z1}=D,o=[];
    const rc=(y,Y,z,Z,tok)=>o.push(`<rect x="${y.toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(Y-y).toFixed(2)}" height="${(Z-z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    rc(-half,half,0,land,'--p3');rc(-tw/2,tw/2,land,s,'--p3');
    rc(-L/2,-dadoY,z0,z1,'--p4');rc(dadoY,L/2,z0,z1,'--p4');rc(-dadoY,dadoY,crown,z1,'--p4');
    const ay=-(tw/2+half)/2;
    o.push(`<path d="M${ay.toFixed(2)},${(-z1-11).toFixed(2)}v8m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".35"/>`);
    o.push(`<text x="${(-L/2).toFixed(1)}" y="8" font-size="3" fill="var(--ink)">Load ↓ onto the lands · cog cheeks stop the slide · lift is free</text>`);
    svg.setAttribute('viewBox',`${(-L/2-4).toFixed(1)} ${(-z1-16).toFixed(1)} ${(L+8).toFixed(1)} ${(z1+30).toFixed(1)}`);
    svg.innerHTML=o.join('');
  }
  const tfg='https://www.tfguild.org/downloads/Glossary2015.pdf',ja='https://www.aisf.or.jp/~jaanus/deta/w/watariago.htm';
  Atlas.run({title:'Cog joint',eyebrow:'design-library / joinery / cogged-crossing',
    blurb:'A purlin cogged over a rafter: a tongue left in the rafter’s top, a rebate each side of it, and one dado in the purlin that drops over the tongue. The lands carry the load; the tongue stops the slide; nothing stops lift.',
    meta:[['Index','A6-15'],['Reference','✅ Timber Framers Guild glossary, cogged joint'],['Interfaces','lands · cog cheeks · horn shoulders']],
    how:['For a purlin or a slat crossing a pergola rafter. Weight comes down onto the two rebate floors — the lands. The tongue’s cheeks stop the purlin sliding along its own length, and the ends of the rebates, the horn shoulders, stop it sliding along the rafter. Nothing holds it down.',
      'The rafter is notched on both sides of a tongue left standing, the notches running along the rafter. The purlin has one dado across its underside. It drops straight down: the dado takes the tongue and the wood beside the dado fills the rebates. Explode lifts the purlin back up. There is no peg — a peg would be a separate retainer.',
      'The English name is the <a href="'+tfg+'">Timber Framers Guild glossary</a>’s cogged joint. The same crossing is 渡り腮 watari-ago, which <a href="'+ja+'">JAANUS</a> describes as side notches and an uncut centre under one dado, and the German Verkämmung. JAANUS says “right angles” and “45°” in the same paragraph; this page is the right angle, the way a purlin crosses a rafter.',
      'Both members are a square coupon of a typical 2× — 20 mm, 80 long — not a measured stick, so the tongue can be seen. The section slider’s top end, 38 mm, is the narrow face of a sawn 2×4, still square. Tongue and rebate stay in proportion as the section grows; the 0.20 mm gap does not. Grain runs the length of each member.',
      'Cut the dado no deeper than the rebates, or the crown meets before the lands. Leave the tongue whole. Framing chisels, a mallet and clamps are not recorded; the printed coupon is the point. Printed soffit-down, the tongue stands across the layers and a thin one snaps at the root.',
      'Rafter --p3 Overture red PETG, soffit on the bed, rebates up. Purlin --p4 Overture white PETG, top face on the bed so the dado faces up. Two colours so the tongue and the rebates stay obvious when the two parts go together.'],
    public:{title:'Cog joint',eyebrow:'Moraine Works / joinery / Cog joint',
      blurb:'A purlin cogged over a rafter: a tongue left standing in the rafter’s top, a rebate each side of it, and one dado in the purlin that drops over the tongue.',
      meta:[['Reference','✅ Timber Framers Guild glossary, cogged joint'],['Also called','渡り腮 watari-ago · Verkämmung'],['Interfaces','lands · cog cheeks · horn shoulders']],
      how:['A purlin, or a roof slat, crosses a rafter. The rafter keeps a tongue in the middle of its top and a rebate on either side, running along the rafter. The purlin is dadoed across its underside, drops over that tongue, and the wood beside the dado fills the rebates.',
        'Weight on the purlin goes straight down onto the two rebate floors, the lands. The tongue’s cheeks stop the purlin sliding along its own length. The ends of the rebates stop it sliding along the rafter. Nothing holds it down: a peg would be another piece, and this joint does not have one.',
        'The purlin lowers onto the rafter in one move. Explode runs that backwards and lifts the purlin straight up. The rafter stays.',
        'The English name is the <a href="'+tfg+'">Timber Framers Guild glossary</a>’s cogged joint. The same crossing is the Japanese 渡り腮 (watari-ago), described by <a href="'+ja+'">JAANUS</a> as side notches with an uncut centre, and the German Verkämmung. Drawn here at a right angle. Both members are the same square section so the tongue and the rebates can be seen; a sawn 2×4 is the same joint in a deeper stick.',
        'Print the rafter with its soffit on the bed and the rebates facing up, and the purlin with its top face on the bed so the dado faces up. The two parts are the rafter and the purlin. The page shows the geometry and the fit, not a load rating.']},
    params:P,controls:[
      {key:'stock',label:'Section',min:16,max:38,step:1,unit:' mm',note:'Rebuilds. Square section of rafter and purlin. 38 is the narrow face of a sawn 2×4, still square.',affects:'all'},
      {key:'len',label:'Length / section',min:2.4,max:5,step:.2,note:'Rebuilds. Member length in sections. Short leaves little horn past the crossing.',affects:'all'},
      {key:'tongue',label:'Tongue / width',min:.25,max:.75,step:.05,note:'Rebuilds. Share of the width left as the cog. Wider starves the two rebates.',affects:'all'},
      {key:'rebate',label:'Rebate / depth',min:.2,max:.85,step:.05,note:'Rebuilds. Depth of the lands and of the dado. Deeper thins the wood under the lands and over the dado.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds. Gap on the lands, the cog crown, the cog cheeks and the horn shoulders. Zero faces touch.',affects:'all'},
      {key:'open',label:'Lift purlin',min:0,max:50,step:1,unit:' mm',note:'View only. Raises the purlin; the rafter stays.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-48 -58 96 80',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],
      ['Tongue',D.tw.toFixed(1)+' mm',D.tw<5?'warn':'ok'],
      ['Each rebate',D.cheek.toFixed(1)+' mm',D.cheek<3?'warn':'ok'],
      ['Wood in the rebate',D.inRebate.toFixed(1)+' mm',D.inRebate<1.5?'warn':'ok'],
      ['Rafter under the lands',D.land.toFixed(1)+' mm',D.land<3?'warn':'ok'],
      ['Purlin over the dado',D.bridge.toFixed(1)+' mm',D.bridge<3?'warn':'ok'],
      ['Horn past the crossing',D.horn.toFixed(1)+' mm',D.horn<8?'warn':'ok'],
      ['Assembly','purlin ↓ onto the rafter; lifts free, no peg']],
    works:{stroke:'explode',touch:[['purlin','rafter']],moves:['purlin'],stays:['rafter']},
    parts:[{n:1,name:'rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'purlin',tok:'--p4',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.z1*0.4],span:Math.max(D.L,D.z1)*1.55,theta:-0.8,phi:1.0})
  });
})();
