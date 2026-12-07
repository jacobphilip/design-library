// A10-24 · Stair landing framed on posts with double trimmers ✅ NLMA, *House Framing Details*, 7th ed. 1929 (public domain, archive.org
// `HouseFramingDetails`), plate XXI, "Detail of Stair Construction": a landing at the turn between two flights, its open sides "DOUBLE
// TRIMMER"s carried on "POST"s, the flights' stringers hung from it. Reading it: the landing is a small floor of its own; on each side open
// to the stair well its edge is a doubled trimmer, spiked together, carried at the open corner on a post from the floor below; on each
// side against a wall its edge is a single rim spiked to the studs and carried on a ledger nailed to them; joists run between, and the
// landing's boards over all. Load: the landing and the flights hung on its trimmers go down the posts and into the wall's studs through
// the ledgers.
// Defaults (mm, a coupon at 1:6): trimmer plies and rims 4 × 16, joists 4 × 16 at 24, ledgers 4 × 10, posts 12 square, the landing
// 90 × 80; every face 0.20 apart. Explode: the boards lift (stage 0), then the frame (1); the posts, the ledgers and the wall stay.
(function () {
  const A=Atlas,P={t:4,rd:16,lh:10,pq:12,W:90,D:80,zr:50,oc:24,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,t=P.t,z1=P.zr,z0=z1-P.rd;return {c,t,z0,z1,x2:2*t+c,ok:P.D>3*P.pq};}
  function pieces(P,D){const {c,t,z0,z1,x2}=D,W=P.W,Dp=P.D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const wall=[];for(const y of [6,40,Dp-10])wall.push(box(W+c,W+8,y,y+4,0,z1+30));for(const x of [30,64])wall.push(box(x,x+4,Dp+c,Dp+8,0,z1+30));
    pc(1,'wall studs',wall,2,[0,0,0]);
    pc(2,'ledgers',[box(W-t,W,x2+c,Dp-t-c,z0-P.lh,z0-c),box(P.pq+c,W-t-c,Dp-t,Dp,z0-P.lh,z0-c)],2,[0,0,0]);   // the ledger stops at the post
    pc(3,'posts',[box(0,P.pq,0,P.pq,0,z0-c),box(0,P.pq,Dp-P.pq,Dp,0,z0-c)],2,[0,0,0]);
    const fr=[box(0,t,0,Dp,z0,z1),box(t+c,x2,0,Dp,z0,z1),box(x2+c,W,0,t,z0,z1),box(x2+c,W,t+c,x2,z0,z1),box(W-t,W,x2+c,Dp-t-c,z0,z1),box(x2+c,W-t-c,Dp-t,Dp,z0,z1)];
    for(let x=x2+c+P.oc;x<W-t-c-t;x+=P.oc)fr.push(box(x-t/2,x+t/2,x2+c,Dp-t-c,z0,z1));
    pc(4,'double trimmers, rims and joists',fr,1,[0,0,1.6*P.rd]);
    pc(5,'landing boards',[box(0,W,0,Dp,z1+c,z1+4)],0,[0,0,3.2*P.rd]);
    return out;}
  function elevation(svg,P,D){const {t,x2}=D,W=P.W,Dp=P.D,o=[],r=(x0,y0,x1,y1,tok)=>o.push(`<rect x="${x0}" y="${-y1}" width="${x1-x0}" height="${y1-y0}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    r(0,0,P.pq,P.pq,'--p1');r(0,Dp-P.pq,P.pq,Dp,'--p1');r(0,0,t,Dp,'--p3');r(t+.2,0,x2,Dp,'--p3');r(x2+.2,0,W,t,'--p3');r(x2+.2,t+.2,W,x2,'--p3');r(W-t,x2+.2,W,Dp-t-.2,'--p5');r(x2+.2,Dp-t,W-t-.2,Dp,'--p5');
    for(let x=x2+.2+P.oc;x<W-2*t;x+=P.oc)r(x-t/2,x2+.2,x+t/2,Dp-t-.2,'--p6');
    o.push(`<text x="0" y="12" font-size="4">Plan: double trimmers on the two open sides over the posts, rims on ledgers along the walls, joists between</text>`);
    svg.setAttribute('viewBox',`-6 ${-Dp-8} ${W+20} ${Dp+26}`);svg.innerHTML=o.join('');}
  const how=['Where a stair turns, the carpenter frames a landing as a small floor of its own. On each side open to the stair well its edge is a doubled trimmer — two joists spiked together — carried at the open corner on a post that stands on the floor below. On each side against a wall its edge is a single rim spiked to the studs and sitting on a ledger nailed along them. Joists run between, and boards go over all.',
    'The flights hang from it: the lower flight’s stringers are cut plumb against one trimmer, the upper flight’s stand on the other. The lumber manufacturers’ book of 1929 draws its stair landings this way, on posts with double trimmers.',
    'Explode lifts the boards, then the frame; the posts, the ledgers and the wall stay.'];
  Atlas.run({title:'Stair landing framed on posts with double trimmers',eyebrow:'design-library / joinery / stair-landing-on-posts',
    blurb:'A stair landing as a small floor: doubled trimmers on its open sides carried on posts, rims on ledgers along the walls, joists between.',
    meta:[['Index','A10-24'],['Reference','✅ NLMA, House Framing Details (1929), plate XXI'],['Interfaces','trimmers on the posts · rims on the ledgers · joists between, end-nailed']],
    how:[...how,'Posts --p1 Anycubic translucent purple PETG; trimmers, rims and joists --p3 Overture green PETG; ledgers --p5 Overture red PETG; boards --p6 Anycubic translucent clear PETG; wall studs --p4 Overture white PETG.'],
    public:{title:'Stair landing framed on posts with double trimmers',eyebrow:'Moraine Works / joinery / Stair landing framed on posts with double trimmers',
      blurb:'A stair landing as a small floor: doubled trimmers on its open sides carried on posts, rims on ledgers along the walls, joists between.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plate XXI'],['Interfaces','trimmers on the posts · rims on the ledgers · joists between, end-nailed']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-6 -88 110 106',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembly order','posts and ledgers · trimmers and rims · joists · boards']],
    works:{touch:[['double trimmers, rims and joists','posts'],['double trimmers, rims and joists','ledgers'],['ledgers','wall studs'],['landing boards','double trimmers, rims and joists']]},
    parts:[{n:1,name:'wall studs',tok:'--p4',qty:5,status:'design'},{n:2,name:'ledgers',tok:'--p5',qty:2,status:'design'},{n:3,name:'posts',tok:'--p1',qty:2,status:'design'},{n:4,name:'frame',tok:'--p3',qty:8,status:'design'},{n:5,name:'boards',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[P.W/2,P.D/2,P.zr/2],span:2.3*P.W,theta:-2.3,phi:1.05})});
})();
