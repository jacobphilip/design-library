// A6-49 · Hip landing on a valley's head ☑ HABS TX-342 sheet 1's roof plan (the Inge-Stoneham House, Texas, 1850s: the house's hip, the
// east wing's valley and the wing's ridge meeting at one point); the framing at the node is not drawn — this is the ordinary way. Reading it:
// the wing's north wall is flush with the house's north end, so on that side the wing's slope runs straight on over the house as the house's
// end plane and there is no valley; on the other side a valley rises from the inside corner of the plates to J, where the wing's ridge
// meets the house roof. The house's hip, coming down from its ridge's end, stops at J: its foot is cut square and butted against the
// valley's side at its head (the hip runs at right angles to the valley in plan, so the square cut lies flat on the valley's face) and
// spiked. Load: the hip's thrust and the jacks' load on it pass into the valley's head, and down the valley to the plates' corner.
// Defaults (mm, a coupon): valley and hip 6 × 16, at the roof's 33° (7.9 in 12) — 25° along their 45° plan lines; the spike not drawn (as
// nails are not); every face 0.20 apart. Explode: the hip away down its own line (stage 1); the valley stays.
(function () {
  const A=Atlas,P={w:6,d:16,pitch:33.4,lv:70,lh:60,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  // a member along the plan direction (ex,ey) from (ox,oy): q is its side profile in (s,z); w its thickness, centred on the axis
  const member=(q,ox,oy,ex,ey,w)=>A.extrude(A.poly(ccw(q)),w,0).rotateX(Math.PI/2).translate(0,w/2,0).rotateZ(Math.atan2(ey,ex)).translate(ox,oy,0);
  function derive(P){const c=P.clr,t=Math.tan(P.pitch*Math.PI/180),sl=t/Math.SQRT2,D=P.d/Math.cos(Math.atan(sl)),s0=P.w/2+c;
    const valley=[[0,-P.lv*sl-D],[P.lv,-D],[P.lv,0],[0,-P.lv*sl]];                         // foot at s=0, head (J) at s=lv, top at z=0 at J
    const hip=[[s0,s0*sl-D],[P.lh,P.lh*sl-D],[P.lh,P.lh*sl],[s0,s0*sl]];                   // from J, rising; its square foot on the valley's side
    return {c,sl,D,s0,valley,hip,e:[-Math.SQRT1_2,Math.SQRT1_2],eh:[-Math.SQRT1_2,-Math.SQRT1_2],ok:P.w<P.d};}
  function pieces(P,D){const {c,valley,hip,e,eh,s0,sl}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const J=[0,0],vo=[J[0]-e[0]*P.lv,J[1]-e[1]*P.lv];                                       // the valley's foot, down to the south-east
    pc(1,'valley',[member(valley,vo[0],vo[1],e[0],e[1],P.w)],2,[0,0,0]);
    pc(2,'hip',[member(hip,J[0],J[1],eh[0],eh[1],P.w)],1,[eh[0]*1.2*P.lh,eh[1]*1.2*P.lh,.4*P.lh*sl]);
    return out;}
  function elevation(svg,P,D){const {valley,hip}=D,o=[],poly=(q,tok,dx)=>o.push(`<polygon points="${q.map(([s,z])=>`${(s+dx).toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(valley,'--p3',-P.lv);poly(hip,'--p4',0);
    o.push(`<text x="${(-P.lv).toFixed(1)}" y="16" font-size="3.4">Unfolded along the two lines: the valley up to J, the hip on from J, its square foot on the valley's side</text>`);
    svg.setAttribute('viewBox',`${(-P.lv-6).toFixed(1)} ${(-P.lh*D.sl-12).toFixed(1)} ${(P.lv+P.lh+12).toFixed(1)} ${(P.lh*D.sl+P.lv*D.sl+D.D+40).toFixed(1)}`);svg.innerHTML=o.join('');}
  const how=['Where a wing is built flush with one end of a house, its roof on that side runs straight on over the house: the wing’s slope and the house’s end plane are one plane, at one pitch, so there is no valley there. On the other side the wing’s roof meets the house’s slope in a valley that rises from the inside corner of the plates to the point where the wing’s ridge meets the house roof.',
    'The house’s hip, coming down from the end of its ridge, cannot reach its plate corner any more — the wing’s roof covers it. It stops at that point instead, its foot cut square and butted against the side of the valley’s head, and spiked. Because the hip runs at right angles to the valley in plan, the square cut lies flat on the valley’s face. The Texas house this comes from has one where its box-built east wing meets the main roof.',
    'Explode draws the hip away down its own line; the valley stays. The spike is not drawn.'];
  Atlas.run({title:'Hip landing on a valley’s head',eyebrow:'design-library / joinery / hip-valley-junction',
    blurb:'Where a wing flush with the house’s end runs its roof into the house roof: the house’s hip stops at the valley’s head, its square foot butted to the valley’s side and spiked.',
    meta:[['Index','A6-49'],['Reference','☑ HABS TX-342 sheet 1, the roof plan (the Inge-Stoneham House)'],['Interfaces','the hip’s square foot on the valley’s side, spiked']],
    how:[...how,'Valley --p3 Overture green PETG; hip --p4 Overture white PETG. Print both on a side.'],
    public:{title:'Hip landing on a valley’s head',eyebrow:'Moraine Works / joinery / Hip landing on a valley’s head',
      blurb:'Where a wing flush with the house’s end runs its roof into the house roof: the house’s hip stops at the valley’s head, its square foot butted to the valley’s side and spiked.',
      meta:[['Reference','☑ Historic American Buildings Survey TX-342, the Inge-Stoneham House, sheet 1'],['Interfaces','the hip’s square foot on the valley’s side, spiked']],how},
    params:P,controls:[
      {key:'pitch',label:'Roof pitch',min:20,max:45,step:.5,unit:'°',note:'Rebuilds. The valley and the hip rise at the roof’s pitch over √2.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-76 -40 142 90',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Slope of the valley and hip',(Math.atan(D.sl)*180/Math.PI).toFixed(1)+'°',D.ok?'ok':'warn'],['Assembly order','valley · hip ↓ onto its head, spiked']],
    works:{touch:[['hip','valley']]},
    parts:[{n:1,name:'valley',tok:'--p3',qty:1,status:'design'},{n:2,name:'hip',tok:'--p4',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,-8],span:2.2*P.lv,theta:-.4,phi:1.05})});
})();
