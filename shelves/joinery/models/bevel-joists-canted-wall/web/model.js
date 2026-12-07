// A10-33 · Joists cut on the bevel at a canted wall ✅ NLMA, House Framing Details, 7th ed. 1929 (public domain, archive.org
// HouseFramingDetails), plate XVII, "FLOOR JOISTS PARALLEL TO MAIN JOISTS": the joists run out under the bay's plate and are cut on its
// line. Reading it: the floor's joists keep their direction into a bay, so at its canted walls they meet the wall at 45° and each is cut
// on the bevel to the wall's line. On the first floor it bears on the canted sill's inner edge, inside the studs, which stand square to
// their own wall. On an upper floor of a balloon frame a ribbon cannot be let into studs set at an angle to the joists, so the joists
// bear on a ledger spiked to the inner faces of the canted wall's studs (☑ the session's reading for the balloon frame; plate XVII draws
// the platform frame's). Load: each joist's bevelled end down onto the sill, or onto the ledger and through its spikes into the studs.
// Defaults (mm, a coupon at 1:8): a sill 18 x 11.5 laid flat; studs 5 x 11.5; joists 5 x 30 (2x10); the ledger 5 x 18 (2x6); every face
// 0.20 apart. Explode: the upper joists lift off the ledger (stage 0), the ledger comes off the studs into the room (1), the first floor's
// joists slide back off the sill (2), the studs lift (3); the sill stays. Built 2026-09-27 for the Chisholm House
// (assemblies/chisholm-house/, HABS MD-1101), whose floors run into its canted bay this way.
(function () {
  const A=Atlas,P={hs:11.5,ws:18,st:5,sd:11.5,jt:5,jd:30,lt:5,lh:18,gap:8,Lw:40,Ly:70,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // the canted wall's outer face on the line y = x (along e), the room on its +t side (x > y); the joists run along +y into it
  const r=Math.SQRT1_2,Wp=(e,t)=>[r*(e+t),r*(e-t)],WR=(e0,e1,t0,t1)=>[Wp(e0,t0),Wp(e1,t0),Wp(e1,t1),Wp(e0,t1)];
  function derive(P){const c=P.clr,z1=P.hs+c+P.jd,zl=z1+P.gap,zu=zl+P.lh+c;return {c,z1,zl,zu,top:zu+P.jd+6,xs:[-8,18],es:[-30,20],bear:P.ws-P.sd-c};}
  function pieces(P,D){const {c,z1,zl,zu,top,xs,es}=D,{hs,ws,st,sd,jt,jd,lt,lh,Lw,Ly}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const joist=x=>clip([[x-jt/2,-Ly],[x+jt/2,-Ly],[x+jt/2,60],[x-jt/2,60]],-r,r,-(sd+c));   // cut on the bevel at the studs' inner face
    pc(1,'canted sill',[pr(WR(-Lw,Lw,0,ws),0,hs)],4,[0,0,0]);
    pc(2,'studs',es.map(e=>pr(WR(e,e+st,0,sd),hs+c,top)),3,[0,0,1.1*P.jd]);
    pc(3,'first-floor joists',xs.map(x=>pr(joist(x),hs+c,z1)),2,[0,-1.6*P.jd,0]);
    pc(4,'ledger',[pr(WR(-Lw,Lw,sd+c,sd+c+lt),zl,zl+lh)],1,[1.1*P.jd*r,-1.1*P.jd*r,0]);
    pc(5,'upper joists',xs.map(x=>pr(joist(x),zu,zu+jd)),0,[0,0,1.3*P.jd]);
    return out;}
  function elevation(svg,P,D){const {c,xs,es}=D,{ws,st,sd,jt,lt,Lw,Ly}=P,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg(WR(-Lw,Lw,0,ws),'--p3');for(const e of es)pg(WR(e,e+st,0,sd),'--p4');pg(WR(-Lw,Lw,sd+c,sd+c+lt),null,1);
    for(const x of xs)pg(clip([[x-jt/2,-Ly],[x+jt/2,-Ly],[x+jt/2,60],[x-jt/2,60]],-r,r,-(sd+c)),'--p5');
    o.push(`<text x="-40" y="${Ly+8}" font-size="4.2">Plan: each joist cut on the bevel at the studs’ inner face, bearing on the sill; the ledger above (dashed)</text>`);
    svg.setAttribute('viewBox',`-44 -34 110 ${Ly+46}`);svg.innerHTML=o.join('');}
  const how=['A bay’s floor is framed with the house’s joists carried straight on into it. Where they meet the bay’s canted walls they arrive at 45°, so each is cut on the bevel to the wall’s line.',
    'On the first floor the joist bears on the canted sill’s inner edge, just inside the studs, which stand square to their own wall. Upstairs, a balloon frame usually carries its joists on a ribbon let into the studs, but a ribbon cannot be let into studs that stand at an angle to the joists. There a ledger is spiked to the inner faces of the canted wall’s studs, and the bevelled joists bear on it.',
    'The National Lumber Manufacturers Association’s 1929 plate of a dining-room bay draws the joists running out and cut on the bay’s line. Explode lifts the upper joists off the ledger, takes the ledger off the studs into the room, slides the first floor’s joists back off the sill and lifts the studs. The sill stays.'];
  Atlas.run({title:'Joists cut on the bevel at a canted wall',eyebrow:'design-library / joinery / bevel-joists-canted-wall',
    blurb:'A bay’s floor: the joists carried straight in and cut on the bevel at its canted walls — on the sill below, on a ledger spiked to the studs above.',
    meta:[['Index','A10-33'],['Reference','✅ NLMA, House Framing Details (1929), plate XVII'],['Interfaces','joists on the sill’s inner edge · ledger spiked to the studs · upper joists on the ledger']],
    how:[...how,'Sill --p3 Overture green PETG; studs --p4 Overture white PETG; first-floor joists --p5 Overture red PETG; ledger --p6 Anycubic translucent clear PETG; upper joists --p1 Anycubic translucent purple PETG. Print the joists on a side face so the bevel is a straight wall of layers.'],
    public:{title:'Joists cut on the bevel at a canted wall',eyebrow:'Moraine Works / joinery / Joists cut on the bevel',
      blurb:'A bay’s floor: the joists carried straight in and cut on the bevel at its canted walls — on the sill below, on a ledger spiked to the studs above.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plate XVII'],['Interfaces','joists on the sill’s inner edge · ledger spiked to the studs · upper joists on the ledger']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-44 -34 110 116',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Joist’s bearing on the sill',D.bear.toFixed(1)+' mm across the wall',D.bear>=4?'ok':'warn'],['Assembly order','sill · studs · first-floor joists · ledger · upper joists']],
    works:{touch:[['studs','canted sill'],['first-floor joists','canted sill'],['ledger','studs'],['upper joists','ledger']]},
    parts:[{n:1,name:'canted sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'studs',tok:'--p4',qty:2,status:'design'},{n:3,name:'first-floor joists',tok:'--p5',qty:2,status:'design'},
      {n:4,name:'ledger',tok:'--p6',qty:1,status:'design'},{n:5,name:'upper joists',tok:'--p1',qty:2,status:'design'}],
    view:(P,D)=>({center:[8,-12,48],span:200,theta:-0.45,phi:1.15})});
})();
