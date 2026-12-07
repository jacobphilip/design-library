// A10-08 · Joists lapped over a girder · NLMA 1929 plate XI, L/I; plate inspected.
// Seed: gambrel-purlin-break / principal-rafter-heel / purlin-post Atlas idiom.
// Typical sizes: 2x10 joists 1⅝×9½; solid girder chosen 5⅝×9½ inches; sc=4 mm/in.
// L default: whole-depth ends side by side. I: underside of each bearing end sized down 1 inch.
// Lap is beside the opposing joist, not a half-lap. Nails through the overlap are omitted.
// Load −z: joist underside (L) or notch ceiling (I) stops on the girder's horizontal top.
// clr=.20 mm on bearing, shoulder and lap faces; cut ends reach the opposite girder edge.
// Explode: second joist +z first, first joist +z next; girder stays. Choice/scale/clearance rebuild.
(function () {
  const A=Atlas,P={sc:4,sized:0,t:1.625,jh:9.5,gw:5.625,gh:9.5,length:20,reach:16,
    notch:1,travel:8,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,h=P.jh*k,w=P.gw*k,g=P.gh*k,L=P.length*k,R=P.reach*k,
    n=P.sized?P.notch*k:0,seat=g+c,bottom=seat-n,top=bottom+h;
    const left=P.sized?[[-R,bottom],[-w/2-c,bottom],[-w/2-c,seat],[w/2,seat],[w/2,top],[-R,top]]:
      [[-R,seat],[w/2,seat],[w/2,top],[-R,top]];
    return {k,c,t,h,w,g,L,R,n,seat,bottom,top,left,right:left.map(([x,z])=>[-x,z]).reverse(),
      remaining:h-n,fit:h>n&&R>w/2+c,travel:P.travel*k};}
  function pieces(P,D){const {c,t,w,g,L,left,right,travel}=D;
    return [{part:1,tag:'girder',geos:[box(-w/2,w/2,-L/2,L/2,0,g)],at:[0,0,0],stage:0,explode:[0,0,0]},
      {part:2,tag:'first joist',geos:[xz(left,-t-c/2,-c/2)],at:[0,0,0],stage:1,explode:[0,0,travel]},
      {part:3,tag:'second joist',geos:[xz(right,c/2,t+c/2)],at:[0,0,0],stage:0,explode:[0,0,2*travel]}];}
  function elevation(svg,P,D){const {w,g,R,top,left,right}=D,o=[];
    const poly=(q,tok,extra='')=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2" ${extra}/>`);
    poly([[-w/2,0],[w/2,0],[w/2,g],[-w/2,g]],'--p3');poly(right,'--p5','opacity=".55"');poly(left,'--p4');
    o.push(`<path d="M0,${-top-12}v10m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".5"/>`);
    o.push(`<text x="${-R}" y="9" font-size="3">${P.sized?'I · one-inch sizing notch':'L · whole-depth lap'} · load ↓ onto girder top · far joist behind</text>`);
    svg.setAttribute('viewBox',`${-R-5} ${-top-16} ${2*R+10} ${top+30}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Joists lapped over a girder',eyebrow:'design-library / joinery / joists-over-girder',
    blurb:'Opposing joist ends pass beside one another over the girder. Choose whole-depth bearing or ends sized down one inch.',
    meta:[['Index','A10-08'],['Reference','NLMA 1929 · plate XI, L and I'],['Scale','4 mm/in · typical period lumber']],
    how:['Each span bears on the girder top. The ends overlap side by side, and nails through that overlap tie the spans together. This is not a half-lap cut through their thickness.',
      'L seats the whole joist depth on the girder. I removes one inch from the underside at the end, bringing the main joist body lower while the notch ceiling bears on the same top face.',
      'Lower the first joist, then the opposing joist alongside it, and nail the lap. Explode lifts the second joist first and the first joist next; the girder stays.',
      'Nails are omitted. The plate cautions that reducing beam depth at bearing reduces capacity. Print girder and joists on broad side faces; keep notch shoulders square and watch layer damage at the re-entrant corner.',
      'Girder --p3 Overture red PETG; first joist --p4 Overture white; second joist --p5 Overture green. The two joist roles make the side-by-side lap visible.'],
    public:{title:'Joists lapped over a girder',eyebrow:'Moraine Works / joinery / Joists lapped over a girder',
      blurb:'Two floor spans meet with their joist ends overlapping beside each other on a girder.',
      meta:[['Reference','National Lumber Manufacturers Association · 1929 · plate XI, L/I'],['Forms','Whole-depth lap · one-inch sizing cut']],
      how:['The girder top carries each joist in bearing. Nails through the side-by-side overlap connect the two spans; those nails are omitted from the model.',
        'L leaves the joists whole. I sizes the ends down one inch from underneath, so the notch ceiling rests on the girder while the body of the joist sits lower.',
        'Lower the first joist, then the second alongside it. Explode reverses that sequence, with the girder fixed.',
        'The source warns that reduced depth at a bearing reduces capacity. These are typical period sections at coupon scale. Print members on broad side faces and protect the notch corners from layer splitting.']},
    params:P,controls:[
      {type:'choice',key:'form',label:'Bearing form',options:[{label:'Lapped on top L',set:{sized:0}},{label:'Sized down 1 in I',set:{sized:1}}],note:'Rebuilds the underside with a one-inch end notch; both forms bear on the girder top.',affects:'all'},
      {key:'sc',label:'Scale',min:3,max:5,step:.25,unit:' mm/in',note:'Rebuilds sections, lap length and the one-inch sizing cut.',affects:'all'},
      {key:'clr',label:'Bearing clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds the bearing, shoulder and side-by-side lap gaps.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-70 -95 140 110',
    readouts:(P,D)=>[['Bearing and lap gap',P.clr.toFixed(2)+' mm','ok'],['Remaining end depth',D.remaining.toFixed(2)+' mm',D.fit&&D.remaining>=3?'ok':'warn'],
      ['Sizing cut',D.n.toFixed(2)+' mm'],['Overlap / bearing length',D.w.toFixed(2)+' mm',D.w<2?'warn':'ok'],['Assembly','first joist ↓ · second joist ↓ · nail lap']],
    parts:[{n:1,name:'girder',tok:'--p3',qty:1,status:'design'},{n:2,name:'first joist',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'opposing joist',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.top/2],span:2.2*D.R,theta:-.8,phi:.95})
  });
})();
