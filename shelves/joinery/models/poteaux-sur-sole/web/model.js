// A7-11 · Poteaux sur sole — a wall of hewn posts standing close-set on a sill, each stub-tenoned into it: the French colonial wall of the
// Mississippi valley (the Louis Bolduc House, Ste. Genevieve, HABS MO-1105 sheet 5: "Hand-hewn upright posts (Poteaux sur sole) 9" to 12"
// in width with spaces of 4" to 9" filled with bouzillage"; the data pages: "Vertical, hewn, white oak logs, mortised into a sill").
// Load: each post stands on the sill's top on its shoulders; the stub tenon locates the foot against sliding along and across the sill.
// The spaces between the posts are the infill's (A7-12): nothing bears there. Each foot is A6-22's stub tenon; this row is the WALL — posts
// of uneven width, uneven spaces, one sill. ⚠ The tenon's size is not drawn: a third of the post's thickness, two thirds of its width,
// 3 in long — this library's reading.
// Defaults (mm, a coupon at 1:10): sill 28 x 25 (11 x 10 in); posts 22 thick (8¾ in) and 25, 30 and 23 wide (10, 12, 9 in), 15 apart
// (6 in), 76 tall (a stub); tenons 7 thick, 8 long; faces 0.20 apart. Explode: the posts lift off one by one, the last raised first.
(function () {
  const A=Atlas,P={sw:28,sh:25,pt:22,w1:25,w2:30,w3:23,gap:15,end:12,ph:76,tt:7,td:8,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const up=(q,z0,z1,holes=[])=>{const s=A.poly(ccw(q));for(const h of holes)s.holes.push(A.poly(cw(h)));return A.extrude(s,z1-z0,z0);};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const c=P.clr,ws=[P.w1,P.w2,P.w3],xs=[];let u=P.end;for(const w of ws){xs.push([u,u+w]);u+=w+P.gap;}const L=u-P.gap+P.end;
    const ty=[(P.pt-P.tt)/2,(P.pt+P.tt)/2],ten=xs.map(([a,b])=>[a+(b-a)/6,b-(b-a)/6]);
    return {c,ws,xs,L,ty,ten,ok:P.gap>=10&&P.gap<=23&&ws.every(w=>w>=22&&w<=31)};}
  function pieces(P,D){const {c,xs,L,ty,ten}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // the sill: a mortise in its top for each post's tenon
    const holes=ten.map(([a,b])=>rect(a-c,ty[0]-c,b+c,ty[1]+c));
    pc(1,'sill',[box(0,L,0,P.sw,-P.sh,-P.td-c),up(rect(0,0,L,P.sw),-P.td-c,0,holes)],3,[0,0,0]);
    xs.forEach(([a,b],i)=>pc(2,`post ${i+1}`,[box(a,b,0,P.pt,c,P.ph),box(ten[i][0],ten[i][1],ty[0],ty[1],-P.td,c)],2-i,[0,0,90]));
    return out;}
  function elevation(svg,P,D){const {xs,L,ten}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    pg(rect(0,-P.sh,L,0),'--p3');xs.forEach(([a,b],i)=>{pg(rect(a,0,b,P.ph),'--p4');pg(rect(ten[i][0],-P.td,ten[i][1],0),null,1);});
    xs.slice(1).forEach(([a],i)=>o.push(`<text x="${(xs[i][1]+1).toFixed(1)}" y="${(-P.ph/2).toFixed(1)}" font-size="3.4">${((a-xs[i][1])/2.54).toFixed(0)} in</text>`));
    o.push(`<text x="0" y="${P.sh+8}" font-size="4">The wall from outside: posts of uneven width, uneven spaces, each tenoned into the sill (dashed)</text>`);
    svg.setAttribute('viewBox',`-6 ${-P.ph-8} ${L+12} ${P.ph+P.sh+22}`);svg.innerHTML=o.join('');}
  const how=['The wall of the French colonial houses of the Mississippi valley: hewn oak posts, each 9 to 12 inches wide, set upright and close on a heavy sill, 4 to 9 inches apart. The survey of the Louis Bolduc House at Ste. Genevieve (about 1792) found them so; its data pages say the posts are "mortised into a sill".',
    'Each post is cut at its foot to a stub tenon that drops into a mortise in the sill\'s top. The post stands on its shoulders; the tenon only locates it, along the sill and across it. The spaces between are not bearing: they are packed with bousillage, clay and straw on staves (A7-12), and the wall is plastered both sides. A plate is lodged on the heads (A7-13).',
    'The posts are as the tree gave them: uneven widths, uneven spaces. Lay out the mortises from the posts, not the posts from a grid. Keep the tenon to a third of the post\'s thickness so the sill is not weakened where it bears.',
    'Explode lifts the posts off one at a time. The sill stays.'];
  Atlas.run({title:'Poteaux sur sole — posts on a sill',eyebrow:'design-library / joinery / poteaux-sur-sole',
    blurb:'The French colonial wall: hewn posts 9–12 in wide stood 4–9 in apart on a sill, each stub-tenoned into it; the spaces are the infill\'s.',
    meta:[['Index','A7-11'],['Reference','HABS MO-1105 sheet 5 (the Louis Bolduc House, Ste. Genevieve, 1938): "Hand-hewn upright posts (Poteaux sur sole) 9" to 12" in width with spaces of 4" to 9""'],['Interfaces','each post\'s shoulders on the sill · a stub tenon in a mortise (A6-22) · open spaces for the infill']],
    how:[...how,'Sill --p3 Overture green PETG; posts --p4 Overture white PETG. Print the sill flat, mortises up; the posts standing, tenon down, so the shoulders are a clean bed.'],
    public:{title:'Poteaux sur sole — posts on a sill',eyebrow:'Moraine Works / joinery / Poteaux sur sole',
      blurb:'The French colonial wall: hewn posts 9–12 in wide stood 4–9 in apart on a sill, each stub-tenoned into it; the spaces are filled with clay.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 5 (the Louis Bolduc House, Ste. Genevieve, Missouri, 1938)'],['Interfaces','each post on its shoulders on the sill · a stub tenon in a mortise · open spaces for the infill']],how},
    params:P,controls:[{key:'gap',label:'Space between posts',min:10,max:23,step:1,unit:' mm',note:'Rebuilds. The survey found 4 to 9 in (10 to 23 mm here).',affects:'all'},{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-6 -84 160 130',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Posts',D.ws.map(w=>(w/2.54).toFixed(0)+' in').join(', ')+' wide','ok'],['Spaces',`${(P.gap/2.54).toFixed(1)} in`,D.ok?'ok':'warn','the survey: 4 to 9 in'],['Assembly order','sill · each post dropped onto its tenon']],
    works:{touch:[['post 1','sill'],['post 2','sill'],['post 3','sill']]},
    parts:[{n:1,name:'sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'posts',tok:'--p4',qty:3,status:'design'}],
    view:(P,D)=>({center:[D.L/2,P.sw/2,P.ph/3],span:D.L*1.6,theta:-1.0,phi:1.15})});
})();
