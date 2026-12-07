// A7-13 · Plate lodged in the posts' head rebates, the outer cheeks pegged — the head of a poteaux wall (A7-11): each post's head is cut
// down on its inside to a rebate as deep as the plate, the post's outer few inches left standing as a cheek; the plate is laid in the row of
// rebates and pegged through every cheek. HABS MO-1105 sheet 5 (the Louis Bolduc House, 1938), "Ceiling framing detail No. 1": the post
// 8¾" thick, the plate 6½" x 8¼" lying on its inner 6½", the post's outer 2¼" rising beside the plate to its top ("Spiked", in the wall
// section); the detail's elevation draws a hole in each cheek. Load: the plate's weight and the roof's bear down on the rebates' seats; the
// cheeks hold it against sliding outward (a rafter's thrust) and the pegs hold it into them. ⚠ The peg's size and its depth into the plate
// are this library's reading (1 in round, 2 in in); the wall section says "Spiked", so a wrought spike is as likely.
// Defaults (mm, a coupon at 1:5): posts 44 thick, 50 wide, 60 below the rebate, 30 apart; plate 33 x 42; cheek 11; pegs 5 round, 10 into the
// plate; faces 0.20 apart. Explode: the pegs draw out, the plate lifts out of the rebates; the posts stay.
(function () {
  const A=Atlas,PI=Math.PI,P={pt:44,pw:50,gap:30,pd:42,pb:60,ch:11,ext:12,peg:5,pin:10,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],circle=(x,y,r)=>Array.from({length:24},(_,i)=>[x+r*Math.cos(i*PI/12),y+r*Math.sin(i*PI/12)]);
  // a polygon in the (x,z) plane with holes, extruded along y from y0 to y1
  const xz=(q,y0,y1,holes=[])=>{const s=A.poly(ccw(q));for(const h of holes)s.holes.push(A.poly(cw(h)));return A.extrude(s,y1-y0,0).rotateX(PI/2).translate(0,y1,0);};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const c=P.clr,xs=[[P.ext,P.ext+P.pw],[P.ext+P.pw+P.gap,P.ext+2*P.pw+P.gap]],L=2*P.ext+2*P.pw+P.gap,pz=P.pd/2,px=xs.map(([a,b])=>(a+b)/2);
    return {c,xs,L,pz,px,ok:P.ch>=P.peg*1.6&&P.pin<P.pt-P.ch-5};}
  function pieces(P,D){const {c,xs,L,pz,px}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // each post: its inner part cut down to the rebate (the plate's seat at z = 0), its outer cheek standing to the plate's top, bored for the peg
    xs.forEach(([a,b],i)=>pc(1,`post ${i+1}`,[box(a,b,P.ch,P.pt,-P.pb,0),xz(rect(a,-P.pb,b,P.pd),0,P.ch,[circle(px[i],pz,P.peg/2+c)])],2,[0,0,0]));
    // the plate in the rebates, its outer face against the cheeks, bored blind for the pegs
    const pf=P.ch+c;pc(2,'plate',[xz(rect(0,c,L,P.pd),pf,pf+P.pin+c,px.map(x=>circle(x,pz,P.peg/2+c))),box(0,L,pf+P.pin+c,P.pt,c,P.pd)],1,[0,0,70]);
    px.forEach((x,i)=>pc(3,`peg ${i+1}`,[xz(circle(x,pz,P.peg/2),-4,pf+P.pin)],0,[0,-60,0]));
    return out;}
  function elevation(svg,P,D){const {xs,pz,px}=D,o=[],pg=(Q,tok,d)=>o.push(`<polygon points="${Q.map(([y,z])=>y.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="${tok?`var(${tok})`:'none'}" stroke="var(--ink)" stroke-width=".3"${d?' stroke-dasharray="1.5 1"':''}/>`);
    // a section across the wall through a post: the cheek outside, the plate in the rebate, the peg through
    pg([[0,-P.pb],[P.pt,-P.pb],[P.pt,0],[P.ch,0],[P.ch,P.pd],[0,P.pd]],'--p3');pg(rect(P.ch,0,P.pt,P.pd),'--p4');pg(rect(-4,pz-P.peg/2,P.ch+P.pin,pz+P.peg/2),'--p6');
    o.push(`<text x="-6" y="${P.pb+8}" font-size="4">Across the wall: outside on the left, the cheek pegged into the plate</text>`);
    svg.setAttribute('viewBox',`-10 ${-P.pd-8} ${P.pt+60} ${P.pd+P.pb+20}`);svg.innerHTML=o.join('');}
  const how=['How the plate is fixed on the head of a French colonial post wall. Each post is cut down on its inside to a rebate as deep as the plate, leaving its outer face standing as a cheek about a quarter of its thickness. The plate is laid along the row of rebates, and a peg (or a spike) is driven through every cheek into it. The survey of the Louis Bolduc House (Ste. Genevieve, about 1792) draws the head so in three sections: the post 8¾ in thick, the plate 6½ by 8¼ on its inner 6½ in, the outer 2¼ rising beside the plate.',
    'The plate bears down on the rebates\' seats. The cheeks hold it against sliding off outward — which the rafters\' feet would push it to do — and the pegs hold it into the cheeks, so the wall\'s heads are tied to the plate all along.',
    'Cut every rebate to one line, not to each post: the posts are uneven, the plate is straight. Keep the cheek thick enough that the peg hole does not split it.',
    'Explode draws the pegs out and lifts the plate out of the rebates. The posts stay.'];
  Atlas.run({title:'Plate lodged in the posts\' head rebates',eyebrow:'design-library / joinery / plate-in-post-rebates',
    blurb:'The head of a poteaux wall: each post rebated on its inside for the plate, its outer cheek standing beside it and pegged into it.',
    meta:[['Index','A7-13'],['Reference','HABS MO-1105 sheet 5 (the Louis Bolduc House, 1938): Ceiling Framing Detail No. 1 and the wall section'],['Interfaces','the plate on the rebates\' seats · the cheeks beside it · a peg through each cheek']],
    how:[...how,'Posts --p3 Overture green PETG; plate --p4 Overture white PETG; pegs --p6 Anycubic translucent clear PETG. Print the posts on their sides so the rebate\'s seat and the cheek are walls; the plate flat.'],
    public:{title:'Plate lodged in the posts\' head rebates',eyebrow:'Moraine Works / joinery / Plate in the posts\' head rebates',
      blurb:'The head of a poteaux wall: each post rebated on its inside for the plate, its outer cheek standing beside it and pegged into it.',
      meta:[['Reference','Historic American Buildings Survey MO-1105, sheet 5 (the Louis Bolduc House, Ste. Genevieve, Missouri, 1938)'],['Interfaces','the plate on the rebates\' seats · the cheeks beside it · a peg through each cheek']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-10 -50 104 130',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Cheek',`${(P.ch/5).toFixed(2)} in outside a ${(P.pd/5).toFixed(2)} in plate`,D.ok?'ok':'warn'],['Assembly order','posts · plate into the rebates · pegs through the cheeks']],
    works:{touch:[['plate','post 1'],['plate','post 2'],['peg 1','post 1'],['peg 1','plate'],['peg 2','plate']]},
    parts:[{n:1,name:'posts',tok:'--p3',qty:2,status:'design'},{n:2,name:'plate',tok:'--p4',qty:1,status:'design'},{n:3,name:'pegs',tok:'--p6',qty:2,status:'design'}],
    view:(P,D)=>({center:[D.L/2,P.pt/2,0],span:D.L*1.4,theta:-2.0,phi:1.15})});
})();
