// A4-32 · Full dovetail log corner, cut flush ✅ Matt Johnson Log House, Price County WI, 1898 (NRHP 78000128): "joined at the
// corners of the building with full dovetail notches"; its 1976 photograph shows the flush corner. No seed; A4-29 is the half dovetail.
// Two walls of hewn logs (two faces flat), the courses of one wall half a log above the other's. In the corner square each log keeps a
// tenon half its height between two sloped planes. Every plane tilts about the square's diagonal from the outer arris to the inner corner,
// alternately up and down, so each tenon WIDENS toward its own log's end (a dovetail in both side views) and every bed drains to a face.
// Load −z (the courses above) bears on the sloped beds; a log pulled outward along its length would have to lift the whole corner, so
// weight holds it — and as the walls settle the slopes draw the logs tighter. Dimension controls rebuild; slope s each way.
// Defaults: t 16, course 24, slope 1 in 5 → tenons 12.0 avg, 5.6 thinnest; gap .20 at every bed and shoulder. Choices: the wall's first
// course on the A wall; the B wall starts on a half log butted between the A sills. Explode lifts the logs course by course, top first.
// Print each log on a hewn face; the sloped beds print as shallow overhangs (≤ 12°). Geometry: extrusions whose caps are moved onto
// the bed planes (each face stays planar), no CSG.
(function () {
  const A=Atlas,P={t:16,h:24,len:56,s:.2,clr:.2,open:0};
  // a convex footprint with its bottom and top on two planes z=zb(x,y), z=zt(x,y): the caps stay planar, the sides plumb quads
  function slab(pts,zb,zt){const g=A.extrude(A.poly(pts),1,0),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)<.5?zb(x,y):zt(x,y));}
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;}
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const t=P.t,h=P.h,s=P.s,c=P.clr,m=t/2;
    // the corner square [0,t]²; A logs run +x, their ends at x=0; B logs run +y, their ends at y=0. d = how far a point is toward the
    // A end minus toward the B end: d = (m−x) − (m−y) = y − x, from −t to t
    const d=(x,y)=>y-x;
    const I=k=>(x,y)=>(k+.75)*h+s*d(x,y);   // the bed over A log k (under B log k+1): rises toward A's end
    const J=k=>(x,y)=>(k+.25)*h-s*d(x,y);   // the bed over B log k (under A log k): falls toward A's end, rises toward B's
    const thin=.5*h-2*s*t,thick=.5*h+2*s*t,deg=Math.atan(s)*180/Math.PI;
    return {t,h,s,c,m,d,I,J,thin,thick,deg,n:3,top:3.5*h,ok:thin>2&&s>=0};
  }
  function pieces(P,D){const {t,h,c,I,J}=D,L=t+P.len,out=[],o=P.open;
    const up=k=>[0,0,(k+1)*(h+4)];
    // A logs (the sills' wall): bodies x∈[t+c, L]; tenons in the square, footprint x∈[0,t+c] so the log is one piece
    for(let k=0;k<D.n;k++){
      const zb=k?(x,y)=>J(k)(x,y)+c/2:()=>0,zt=(x,y)=>I(k)(x,y)-c/2,b0=k?k*h+c/2:0,b1=(k+1)*h-c/2;
      out.push({part:1,tag:`A log ${k+1}`,geos:[slab(rect(0,0,t+c,t),zb,zt),box(t+c,0,b0,L,t,b1)],at:[0,0,o*k],stage:2*(D.n-1-k)+1,explode:up(2*k)});}
    // B logs: a half log under the first, butted between the A sills; then logs k=1..n, the top one flat on top
    out.push({part:2,tag:'B half log',geos:[box(0,t+c,0,t,L,.5*h-c/2)],at:[0,0,0],stage:2*D.n,explode:[0,0,0]});
    for(let k=1;k<=D.n;k++){
      const zb=(x,y)=>I(k-1)(x,y)+c/2,zt=k<D.n?(x,y)=>J(k)(x,y)-c/2:()=>(k+.5)*h,b1=(k+.5)*h-(k<D.n?c/2:0);
      out.push({part:2,tag:`B log ${k}`,geos:[slab(rect(0,0,t,t+c),zb,zt),box(0,t+c,(k-.5)*h+c/2,t,L,b1)],at:[0,0,o*k],stage:2*(D.n-k),explode:up(2*k-1)});}
    return out;}
  function elevation(svg,P,D){const {t,h,s,c,I,J}=D,k=3,o=[],L=t+P.len,X=x=>(x*k).toFixed(1),Z=z=>(-z*k).toFixed(1);
    const poly=(q,tok)=>o.push(`<polygon points="${q.map(([x,z])=>X(x)+','+Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`);
    // the A wall's outer face (y = 0) seen square on: A log bodies and tenon profiles, the B logs' end grain between them
    for(let j=0;j<D.n;j++){const lo=j?x=>J(j)(x,0)+c/2:()=>0,hi=x=>I(j)(x,0)-c/2;
      poly([[0,lo(0)],[t,lo(t)],[t+c,lo(t+c)],[t+c,j?j*h+c/2:0],[L,j?j*h+c/2:0],[L,(j+1)*h-c/2],[t+c,(j+1)*h-c/2],[t+c,hi(t+c)],[t,hi(t)],[0,hi(0)]],'--p3');}
    for(let j=1;j<=D.n;j++){const lo=x=>I(j-1)(x,0)+c/2,hi=j<D.n?x=>J(j)(x,0)-c/2:()=>(j+.5)*h;poly([[0,lo(0)],[t,lo(t)],[t,hi(t)],[0,hi(0)]],'--p4');}
    o.push(`<path d="M${X(-6)},${Z(D.top+8)}v${(4*k).toFixed(1)}m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".5"/>`);
    o.push(`<text x="${X(0)}" y="${Z(-8)}" font-size="7">Outer face of the A wall: its tenons widen toward the corner; the B logs' end grain narrows</text>`);
    svg.setAttribute('viewBox',`${X(-12)} ${Z(D.top+14)} ${((L+20)*k).toFixed(0)} ${((D.top+30)*k).toFixed(0)}`);svg.innerHTML=o.join('');}
  const nr='https://npgallery.nps.gov/AssetDetail/NRIS/78000128';
  Atlas.run({title:'Full dovetail log corner',eyebrow:'design-library / joinery / full-dovetail-corner',
    blurb:'The Finnish settlers’ corner in northern Wisconsin: hewn logs cut flush at the corner, each end a dovetail that widens both ways, so the walls lock without a peg and draw tighter as they settle.',
    meta:[['Index','A4-32'],['Reference','✅ NRHP 78000128, Matt Johnson Log House, 1898'],['Interfaces','sloped beds, one per course; shoulders']],
    how:['For a log wall whose corners carry the walls’ spread and keep each log from walking out along its length. Every course rests on a sloped bed; a log can only leave its corner by lifting everything above it. Nothing here takes uplift but weight.',
      'Lay the A wall’s sills, butt a half log between them for the B wall, then go up a course at a time, each log dropped onto the tenons below. Explode lifts them off top first.',
      'Each bed is one plane tilted about the diagonal from the outer arris to the inner corner, alternately up and down. Cut every tenon to that plane, not to a fixed depth: the A tenon’s top and the B tenon’s bottom are the same plane. Check the thinnest tenon (readout) at steep slopes.',
      'From the <a href="'+nr+'">Matt Johnson Log House nomination</a> (1898, hewn hemlock, "full dovetail notches", "tight fit obviating the use of chinking") and its 1976 photograph, where the south wall’s log ends widen toward the corner. The slope is ESTIMATED at 1 in 5. A4-29 is the half dovetail: one sloped bed, the other flat. A4-05’s model draws its dovetail in plan; whether laxknut is this joint is unverified.',
      'Print each log on a hewn face; the beds are 11° overhangs and print without support. In wood: hew two faces, lay out the tenons with a bevel set to the slope, saw the cheeks and chisel the beds (GAP: no chisels recorded).',
      'A logs --p3 Overture red PETG, B logs --p4 Overture white PETG: one colour a wall, so the alternating tenons read up the corner.'],
    public:{title:'Full dovetail log corner',eyebrow:'Moraine Works / joinery / Full dovetail log corner',
      blurb:'Hewn logs cut flush at the corner, each end a dovetail that widens both ways, so the walls lock without a peg and draw tighter as the house settles.',
      meta:[['Reference','✅ National Register 78000128, Matt Johnson Log House, Price County, Wisconsin (1898)'],['Interfaces','sloped beds, one per course; shoulders']],
      how:['This is the corner Finnish settlers cut in the cutover of northern Wisconsin, Michigan and Minnesota. The logs are hewn flat inside and out and cut off flush at the corner. Each log’s end is a dovetail: it widens toward the end, top and bottom, so it can only come out of the corner by lifting every log above it.',
        'Each bed between courses is a single plane, tilted about the corner’s diagonal and alternating up and down from course to course. So each tenon widens toward its own end and narrows toward the outer face of its wall, and rain on any bed runs outside. As the logs shrink and the house settles, the slopes pull the corner tighter.',
        'The walls go up a course at a time, one wall half a log above the other; the second wall starts on a half log laid between the first wall’s sills. Explode lifts them off in the reverse order.',
        'From the National Register nomination of the <a href="'+nr+'">Matt Johnson Log House</a> (1898): "hewn native hemlock … joined at the corners of the building with full dovetail notches", with "a tight fit obviating the use of chinking". The slope shown, 1 in 5, is an estimate.',
        'Colours separate the two walls. The half dovetail, with one sloped bed and one flat, is a separate entry.']},
    params:P,controls:[
      {key:'t',label:'Log thickness (hewn)',min:10,max:24,step:.5,unit:' mm',note:'The wall thickness and the corner square.',affects:'all'},
      {key:'h',label:'Course height',min:14,max:36,step:.5,unit:' mm',note:'Each tenon averages half of it.',affects:'all'},
      {key:'s',label:'Bed slope (each way)',min:0,max:.4,step:.02,note:'0 is a square (lapped) corner; steeper locks harder and thins the tenon at its inner corner.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap at every bed and shoulder.',affects:'all'},
      {key:'open',label:'Lift courses',min:0,max:6,step:.5,unit:' mm',note:'View only.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-36 -294 276 342',
    readouts:(P,D)=>[['Bed slope',D.deg.toFixed(1)+'° each way','ok'],['Tenon thinnest / thickest',D.thin.toFixed(1)+' / '+D.thick.toFixed(1)+' mm',D.ok?'ok':'warn'],
      ['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−z: each log dropped onto the tenons below']],
    works:{touch:[['A log 1','B log 1'],['B log 1','A log 2'],['A log 2','B log 2'],['B log 2','A log 3'],['A log 3','B log 3'],['B log 1','B half log']]},
    parts:[{n:1,name:'A wall logs',tok:'--p3',qty:3,status:'design'},{n:2,name:'B wall logs and half log',tok:'--p4',qty:4,status:'design'}],
    view:(P,D)=>({center:[(D.t+P.len)/3,(D.t+P.len)/3,D.top/2],span:1.25*Math.hypot(D.t+P.len,D.top),theta:-2.35,phi:1.15})
  });
})();
