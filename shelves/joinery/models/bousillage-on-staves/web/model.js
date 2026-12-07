// A7-12 · Bousillage on staves (barreaux) — the infill between the posts of a poteaux wall (A7-11): short staves sprung between the posts
// into grooves cut in their facing sides, and clay mixed with straw packed round them in loaves, then plastered both faces. HABS MO-1105
// sheet 5 (the Louis Bolduc House): "spaces of 4" to 9" filled with bouzillage & plastered on both sides"; 1985 sheet 1: "the spaces between
// the logs being filled with clay nogging and bouzillage, or chopped straw". Load: none carried — the posts and plate carry the house; the
// staves hold the clay up and in, each stave's ends in the grooves, the clay's weight on the staves. ⚠ The STAVES AND GROOVES ARE NOT DRAWN
// on the survey: they are this library's reading of how bousillage was keyed into poteaux walls (the common practice; not source-checked
// here), as are their sizes (1 in staves every 3 in, a 1¼ in groove ¾ in deep).
// Defaults (mm, a coupon at 1:5): posts 44 thick (8¾ in), a 30 stub of each shown, 30 apart (6 in); grooves 6 wide, 4 deep; staves 5 x 5
// at 15 apart; the wall 100 tall; faces 0.20 apart. Explode: each stave and its loaf slide up out of the grooves, the top one first.
(function () {
  const A=Atlas,P={pt:44,pw:30,gap:30,gw:6,gd:4,sv:5,sp:15,H:100,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  // a polygon in the (y,z) plane with holes, extruded along x from x0 to x1
  const yz=(q,x0,x1,holes=[])=>{const s=A.poly(ccw(q));for(const h of holes)s.holes.push(A.poly(cw(h)));return A.extrude(s,x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const c=P.clr,yc=P.pt/2,n=Math.floor((P.H-P.sp/2)/P.sp),zs=[...Array(n)].map((_,k)=>P.sp/2+k*P.sp);
    const x0=P.pw,x1=P.pw+P.gap;return {c,yc,n,zs,x0,x1,ok:P.sv<=P.gw-2*c&&P.gd>=3};}
  function pieces(P,D){const {c,yc,zs,x0,x1}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const g0=yc-P.gw/2,g1=yc+P.gw/2,n=zs.length;
    // the posts: each with a groove the height of the wall down its face toward the other
    pc(1,'post A',[box(-P.pw+x0,x0-P.gd,0,P.pt,0,P.H),box(x0-P.gd,x0,0,g0,0,P.H),box(x0-P.gd,x0,g1,P.pt,0,P.H)],n,[0,0,0]);
    pc(1,'post B',[box(x1+P.gd,x1+P.pw,0,P.pt,0,P.H),box(x1,x1+P.gd,0,g0,0,P.H),box(x1,x1+P.gd,g1,P.pt,0,P.H)],n,[0,0,0]);
    // each stave sprung into the two grooves, its loaf of clay packed round it between the posts' faces
    zs.forEach((z,k)=>{const zb=k?(zs[k-1]+z)/2+P.sv/2:0,zt=k<n-1?(z+zs[k+1])/2+P.sv/2:P.H,sq=rect(yc-P.sv/2,z,yc+P.sv/2,z+P.sv),hole=rect(yc-P.sv/2-c,z-c,yc+P.sv/2+c,z+P.sv+c);
      pc(2,`stave ${k+1}`,[box(x0-P.gd+c,x1+P.gd-c,yc-P.sv/2,yc+P.sv/2,z,z+P.sv)],n-1-k,[0,0,P.H*1.2]);
      pc(3,`loaf ${k+1}`,[yz(rect(0,zb+(k?c/2:0),P.pt,zt-(k<n-1?c/2:0)),x0+c,x1-c,[hole])],n-1-k,[0,0,P.H*1.2]);});
    return out;}
  function elevation(svg,P,D){const {yc,zs,x0,x1}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    // a plan section through a stave: the posts with their grooves, the stave in them, the clay round it
    const z0=0;pg([[0,0],[x0,0],[x0,yc-P.gw/2],[x0-P.gd,yc-P.gw/2],[x0-P.gd,yc+P.gw/2],[x0,yc+P.gw/2],[x0,P.pt],[0,P.pt]].map(([x,y])=>[x,-y]),'--p3');
    pg([[x1+P.pw,0],[x1,0],[x1,yc-P.gw/2],[x1+P.gd,yc-P.gw/2],[x1+P.gd,yc+P.gw/2],[x1,yc+P.gw/2],[x1,P.pt],[x1+P.pw,P.pt]].map(([x,y])=>[x,-y]),'--p3');
    pg(rect(x0,0,x1,P.pt).map(([x,y])=>[x,-y]),'--p5');pg(rect(x0-P.gd,yc-P.sv/2,x1+P.gd,yc+P.sv/2).map(([x,y])=>[x,-y]),'--p4');
    o.push(`<text x="0" y="12" font-size="4">Plan through a stave: its ends sprung into the grooves, the clay packed round it</text>`);
    svg.setAttribute('viewBox',`-4 -6 ${x1+P.pw+8} ${P.pt+26}`);svg.innerHTML=o.join('');}
  const how=['How the spaces of a French colonial post wall were filled: between two posts, short staves are sprung into grooves cut down the posts\' facing sides, every few inches up the wall, and clay mixed with straw — bousillage — is packed round them in loaves until the space is full. Both faces are then plastered. The survey of the Louis Bolduc House (Ste. Genevieve, about 1792) records the spaces "filled with bouzillage & plastered on both sides".',
    'Nothing bears on the infill: the posts and the plate carry the house. The staves hold the clay: each stave\'s ends sit in the grooves, so the wet clay cannot slump out of the wall or fall through it while it dries, and the dry panel cannot be pushed out.',
    '⚠ The staves and the grooves are not drawn on the survey; they are this library\'s reading of how such infill was keyed, and their sizes are guesses. Work the clay wet and pack it hard round each stave before the next goes in.',
    'Explode slides each stave and its loaf up out of the grooves, the top one first. The posts stay.'];
  Atlas.run({title:'Bousillage on staves',eyebrow:'design-library / joinery / bousillage-on-staves',
    blurb:'The infill of a French colonial post wall: staves sprung into grooves in the posts\' sides, clay and straw packed round them.',
    meta:[['Index','A7-12'],['Reference','HABS MO-1105 sheet 5 (the Louis Bolduc House, 1938): "spaces of 4" to 9" filled with bouzillage & plastered on both sides" — the staves and grooves are this library\'s reading'],['Interfaces','each stave\'s ends in the grooves · the clay round the staves']],
    how:[...how,'Posts --p3 Overture green PETG; staves --p4 Overture white PETG; clay --p5 Anycubic translucent brown PETG. Print the posts on their outer faces so the grooves are open slots; the loaves flat.'],
    public:{title:'Bousillage on staves',eyebrow:'Moraine Works / joinery / Bousillage on staves',
      blurb:'The infill of a French colonial post wall: staves sprung into grooves in the posts\' sides, clay and straw packed round them.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 5 (1938) — the staves and grooves are a reading, not a survey'],['Interfaces','each stave\'s ends in the grooves · the clay round the staves']],how},
    params:P,controls:[{key:'sp',label:'Stave spacing',min:10,max:25,step:1,unit:' mm',note:'Rebuilds. How far apart the staves go up the wall.',affects:'all'},{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-4 -6 110 70',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Staves',`${D.n}, ${(P.sp/5).toFixed(1)} in apart, each ${(P.gd/5).toFixed(2)} in into each post`,D.ok?'ok':'warn'],['Assembly order','posts · stave, loaf, stave, loaf … from the bottom up · plaster']],
    works:{touch:[['stave 1','post A'],['stave 1','post B'],['loaf 1','stave 1'],['loaf 2','loaf 1']]},
    parts:[{n:1,name:'posts',tok:'--p3',qty:2,status:'design'},{n:2,name:'staves',tok:'--p4',qty:6,status:'design'},{n:3,name:'clay loaves',tok:'--p5',qty:6,status:'design'}],
    view:(P,D)=>({center:[D.x0+P.gap/2,P.pt/2,P.H/2],span:170,theta:-1.25,phi:1.2})});
})();
