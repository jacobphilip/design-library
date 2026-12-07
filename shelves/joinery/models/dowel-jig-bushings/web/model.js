// M52 — Dowel jig with steel bushings; INDEX A5-35; no seed. mm, 2026-09-17.
// Actual 1x pine is 19 thick; drilling down −z into its top edge.
// Feed reaction goes through steel sleeves to the jig; fence and clamps resist drift.
// Choice: Ø6 means drill size; Ø12 bush OD, Ø6.40 teaching bore, .20 radial drill gap.
// Pressed bushes shown at nominal line fit (12 / 12), without elastic interference.
// Defaults: board/fence .20; two blind holes 18 deep, 32 pitch; floor 22 thick.
// Clamp hardware omitted; shown registered and clamped. Depth stop is NOT modelled.
(function () {
  const A=Atlas;
  const P={stock:19,len:76,h:40,jig_l:68,jig_t:12,fence_t:5,fence_h:18,
    pitch:32,drill_d:6,bush_od:12,flange_d:16,flange_t:2,depth:18,stick:20,clr:.20,open:0};
  function derive(P) {
    const bore=P.drill_d/2+P.clr,ro=P.bush_od/2,xs=[-P.pitch/2,P.pitch/2];
    const z=P.h+P.clr,bottom=P.h-P.depth,y0=-P.stock/2-P.clr-P.fence_t;
    const wall=Math.min(ro-bore,P.stock/2+P.clr-ro,P.jig_l/2-P.pitch/2-ro,P.fence_t);
    return {bore,ro,xs,z,bottom,y0,wall,tip:bottom+P.clr,top:z+P.jig_t+P.flange_t+P.stick,
      good:wall>=2&&bottom>=2&&P.pitch>P.flange_d};
  }
  const ring=(r,x)=>Array.from({length:48},(_,i)=>[x+r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24)]);
  function slab(x0,x1,y0,y1,r,xs,z,t) {
    const s=A.poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
    for(const x of xs)s.holes.push(A.circ(r,x,0));
    return A.extrude(s,t,z);
  }
  function sleeve(ro,ri,x,z,t) {
    const s=A.poly(ring(ro,x));s.holes.push(A.circ(ri,x,0));return A.extrude(s,t,z);
  }
  function pieces(P,D) {
    const out=[
      {part:1,tag:'fenced jig',geos:[
        slab(-P.jig_l/2,P.jig_l/2,D.y0,P.stock/2+P.clr,D.ro,D.xs,D.z,P.jig_t),
        A.cube(P.jig_l,P.fence_t,P.fence_h+P.clr,-P.jig_l/2,D.y0,P.h-P.fence_h)],at:[0,0,0],explode:[0,0,P.h]},
      {part:3,tag:'drilled pine edge',geos:[A.cube(P.len,P.stock,D.bottom,-P.len/2,-P.stock/2,0),
        slab(-P.len/2,P.len/2,-P.stock/2,P.stock/2,D.bore,D.xs,D.bottom,P.depth)],at:[0,0,0],explode:[0,0,0]},
      {part:4,tag:'drill bit',geos:[A.extrude(A.poly(ring(P.drill_d/2,D.xs[0])),D.top-D.tip,D.tip)],
        at:[0,0,P.open],explode:[0,0,3*P.h]}
    ];
    for(const x of D.xs)out.push({part:2,tag:'steel bushing '+x,geos:[sleeve(D.ro,D.bore,x,D.z,P.jig_t),
      sleeve(P.flange_d/2,D.bore,x,D.z+P.jig_t,P.flange_t)],at:[0,0,0],explode:[0,0,2*P.h]});
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],rect=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.len/2-8} ${-D.top-P.open-10} ${P.len+25} ${D.top+P.open+27}`);
    const section=(x0,x1,r,z,t,tok)=>{let a=x0;for(const x of D.xs){rect(a,z,x-r-a,t,tok);a=x+r;}rect(a,z,x1-a,t,tok);};
    rect(-P.len/2,0,P.len,D.bottom,'--p5');section(-P.len/2,P.len/2,D.bore,D.bottom,P.depth,'--p5');
    section(-P.jig_l/2,P.jig_l/2,D.ro,D.z,P.jig_t,'--p3');
    for(const x of D.xs)for(const [ro,z,t] of [[D.ro,D.z,P.jig_t],[P.flange_d/2,D.z+P.jig_t,P.flange_t]]) {
      rect(x-ro,z,ro-D.bore,t,'--p4');rect(x+D.bore,z,ro-D.bore,t,'--p4');
    }
    rect(D.xs[0]-P.drill_d/2,D.tip+P.open,P.drill_d,D.top-D.tip,'--p6');
    b.push(`<path d="M${D.xs[0]+8},${-D.top-P.open}v14 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.len/2}" y="12" font-size="2.8" fill="var(--ink)">XZ SECTION · steel guides ↓ · pitch ${P.pitch} · blind depth ${P.depth}</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>Locate two dowel holes.</b> The jig sits on the edge of actual 19 mm 1x pine. Its fence registers one broad face; two steel sleeves establish hole spacing and perpendicular drill axes when the jig is clamped square. It does not set drilling depth or cut the wood itself.',
    '<b>Steel does the guiding.</b> The bushings are for a nominal Ø6 drill. Their display bores include the selected radial clearance; the pressed outer surfaces are shown at nominal line fit. Actual press interference and running clearance must suit the selected steel bushings, rather than copying the exaggerated teaching gap.',
    '<b>Assembly and cut.</b> Press the bushes down into the jig, register and clamp the fence, then feed the steel bit along −z. Two blind holes are already shown in the board, with the bit just clear of the first floor. A separate drill stop controls depth. Explode lifts bit, sleeves and jig along their insertion axes; Open lifts only the bit.',
    '<b>Pine and printing.</b> Keep grain along x and clear chips from the sleeves. Print the jig on its top face so its fence rises from the bed; print the board on a broad face, bushing stand-ins on their flanges, and bit stand-in on its side. Watch layer cracks around press seats. Working drill and sleeves are steel; clamp hardware is omitted from this view.',
    '<b>Colour.</b> Jig <code>--p3</code> is Overture red PETG; both bushing stand-ins <code>--p4</code> white; board <code>--p5</code> green; bit <code>--p6</code> Anycubic translucent purple. Shared white identifies the matched steel guides.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.</b>')?'<b>Colour.</b> The printed jig, pair of steel guides, wooden board and steel drill have separate colours. The two guides match because they establish one repeated hole pattern.':h);
  Atlas.run({
    title:'Dowel jig with bushings',eyebrow:'projects / shop / joinery-catalogue / dowel-jig-bushings',
    blurb:'A fenced jig locates two steel guides over the edge of 19 mm pine, with blind dowel holes visible below.',
    meta:[['Index','A5-35'],['Stock','Actual 1x · 19 mm'],['State','design · nominal press seats']],how,
    public:{title:'Dowel jig with steel bushings',eyebrow:'Moraine Works / joinery / dowel jig with bushings',
      blurb:'A fence registers against the board face while two steel sleeves keep repeated dowel holes aligned. The drill makes the cut; the printed body sets its position.',
      meta:[['Guides','Two nominal Ø6 drill bushings'],['Workpiece','19 mm pine']],how:howPub},
    params:P,controls:[
      {key:'pitch',label:'Hole pitch',min:24,max:44,step:1,unit:' mm',affects:'all',note:'Centre distance between both bushings and both finished holes.'},
      {key:'depth',label:'Blind hole depth',min:10,max:28,step:1,unit:' mm',affects:'all',note:'Shows the target cut; requires a separate drill stop in use.'},
      {key:'jig_t',label:'Guide engagement',min:8,max:18,step:1,unit:' mm',affects:'all',note:'Steel sleeve length and printed body thickness.'},
      {key:'clr',label:'Teaching clearance per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Bit-to-bore and fence-to-board gap; steel press seats remain nominal line fits.'},
      {key:'open',label:'Withdraw bit — view only',min:0,max:35,step:1,unit:' mm',affects:'all',note:'Pulls the drill straight out through the first sleeve.'}
    ],derive,pieces,
    readouts:(P,D)=>[['Bit fit per face',P.clr.toFixed(2)+' mm','ok'],['Bushing OD / press seat',P.bush_od+' / '+P.bush_od+' mm · nominal line fit'],
      ['Minimum sleeve / jig wall',D.wall.toFixed(2)+' mm',D.good?'ok':'warn'],['Blind floor',D.bottom.toFixed(1)+' mm',D.bottom>=2?'ok':'warn'],
      ['Face to hole centre',(P.stock/2).toFixed(2)+' mm'],['Hole pitch',P.pitch+' mm'],['Depth guarantee','none · external stop required'],
      ['Assembles along','jig, bushes and drill −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'fenced dowel jig',dims:'two press seats + face fence',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'steel bushings',dims:'nominal Ø6 drill · flanged sleeves',qty:2,status:'design',tok:'--p4'},
      {n:3,name:'pine board',dims:'actual 19 mm · two blind holes',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'drill bit stand-in',dims:'smooth Ø6 · steel in use',qty:1,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:120,theta:-.7,phi:.95}),elevation,elevationBox:'-46 -85 101 102'
  });
})();
