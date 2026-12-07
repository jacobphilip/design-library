// A10-50 · Basement post of five planks clasping the joist bearers — Shawver, Plank Frame Barn Construction (1904), p. 7: "posts of
// basement bent, consisting of five 2 × 8 planks, two of which are 8 feet long and three of which are 7 feet 2 inches. Upon these rest
// the joist bearers … three planks 2 × 10, extending lengthwise of the barn"; p. 12: on "solid pillars of stone no sills are necessary,
// and the fillers extend down to the lower ends of the posts and up to the joist bearers"; Fig. 5.
// Shown: the post cut to 30 in (the 10-in difference between the long planks and the fillers is kept), a stone pillar, three bearer
// stubs. Full-sawn 2-in plank; sc = 2.5 mm/in. Load −z: the bearers bear on the fillers' end grain, the post on the pillar; the outer
// planks hold the bearers sideways. Explode: the bearers lift, then the outer planks come away ±y; the fillers and pillar stay.
(function () {
  const A=Atlas,P={sc:2.5,t:2,w:8,bd:10,H:30,L:30,pil:14,pilH:8,clr:.2};
  const box=(x0,x1,y0,y1,z0,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const k=P.sc,c=P.clr,t=P.t*k,w=P.w*k,bd=P.bd*k,H=P.H*k,L=P.L*k,zf=H-bd;return {k,c,t,w,bd,H,L,zf,pil:P.pil*k,pilH:P.pilH*k};}
  function pieces(P,D){const {c,t,w,bd,H,L,zf,pil,pilH}=D,out=[],put=(part,tag,geos,stage,ex)=>out.push({part,tag,geos,at:[0,0,0],stage,explode:ex});
    put(6,'stone pillar / the post stands on it',[box(-pil/2,pil/2,-pil/2,pil/2,-pilH,-c)],3,[0,0,0]);
    put(2,'fillers / three 2x8s, 7\'-2" in the barn',[-1,0,1].map(i=>box(-w/2,w/2,i*t-t/2+c/2,i*t+t/2-c/2,0,zf-c)),3,[0,0,0]);
    for(const s of [-1,1])put(1,`outer plank, ${s<0?'south':'north'} / 2x8, 8 ft in the barn, flush with the bearers' tops`,[box(-w/2,w/2,s<0?-2.5*t:1.5*t,s<0?-1.5*t:2.5*t,0,H)],1,[0,s*4*t,0]);
    put(3,'joist bearers / three 2x10s along the barn, on the fillers',[-1,0,1].map(i=>box(-L/2,L/2,i*t-t/2+c/2,i*t+t/2-c/2,zf,H)),0,[0,0,1.2*bd]);
    return out;}
  function elevation(svg,P,D){const {t,w,bd,H,L,zf,pil,pilH}=D,o=[],rc=(y0,y1,z0,z1,tok)=>o.push(`<rect x="${y0.toFixed(1)}" y="${(-z1).toFixed(1)}" width="${(y1-y0).toFixed(1)}" height="${(z1-z0).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    rc(-pil/2,pil/2,-pilH,0,'--p7');rc(-2.5*t,-1.5*t,0,H,'--p3');rc(1.5*t,2.5*t,0,H,'--p3');rc(-1.5*t,1.5*t,0,zf,'--p4');rc(-1.5*t,1.5*t,zf,H,'--p5');
    o.push(`<text x="${-pil}" y="${pilH+8}" font-size="4">Section across the bearers: outer planks, fillers, three 2x10s on them</text>`);
    svg.setAttribute('viewBox',`${-pil-4} ${-H-4} ${2*pil+70} ${H+pilH+16}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Basement post of five planks',eyebrow:'design-library / joinery / plank-basement-post',
    blurb:'Five 2x8s spiked together: two long ones outside, three short fillers between, and the three 2x10 joist bearers lying on the fillers between the long planks.',
    meta:[['Index','A10-50'],['Reference','Shawver, Plank Frame Barn Construction (1904), p. 7, p. 12, Fig. 5'],['Scale','2.5 mm/in']],
    how:['The plank barn\'s basement posts carry the floor on joist bearers that run the barn\'s length. Each post is five 2x8s: two outer planks 8 ft long and three fillers 7\'-2"; the 10-in difference is a pocket the three 2x10 bearers drop into.',
      'Stand the fillers on the pillar, spike the outer planks to them, drop the bearers in and spike through the outer planks. Break the bearers over the posts; the outer planks hold the joint.',
      'Cut every filler the same length, or a bearer rides high. On stone pillars there is no basement sill: the fillers go to the foot.',
      'Explode lifts the bearers and takes the outer planks off.',
      'Outer planks --p3 Overture red PETG, fillers --p4 Overture white, bearers --p5 Overture green, pillar --p7 Anycubic grey. Print planks flat.'],
    public:{title:'Basement post of five planks',eyebrow:'Moraine Works / joinery / basement post of five planks',
      blurb:'A post built of five 2x8s, the joist bearers lying on the three short ones between the two long ones.',
      meta:[['Reference','John L. Shawver, Plank Frame Barn Construction, 1904'],['Members','2x8 and 2x10 plank, a stone pillar']],
      how:['In a plank-frame basement barn the posts under the floor are built up of plank. The two outer 2x8s are 8 ft long; the three between them, the fillers, are 7\'-2".',
        'The joist bearers, three 2x10s running the length of the barn, lie on the fillers\' ends between the outer planks, which rise past them to the bearers\' tops and are spiked through. No mortise, no tenon.',
        'Raising: pillar, fillers and outer planks, bearers. Explode runs it backwards.',
        'Shown at 2.5 mm to the inch, the post cut short.']},
    params:P,controls:[{key:'sc',label:'Scale',min:1.5,max:3.5,step:.25,unit:' mm/in',note:'Rebuilds every plank.',affects:'all'},
      {key:'clr',label:'Clearance',min:0,max:.4,step:.05,unit:' mm',note:'Rebuilds the gap between planks.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'0 0 120 60',
    readouts:(P,D)=>[['Pocket for the bearers',P.bd.toFixed(0)+' in (8 ft − 7\'-2")','ok'],['Clearance',P.clr.toFixed(2)+' mm','ok']],
    parts:[{n:1,name:'outer planks',tok:'--p3',qty:2,status:'design'},{n:2,name:'fillers',tok:'--p4',qty:3,status:'design'},{n:3,name:'joist bearers',tok:'--p5',qty:3,status:'design'},{n:6,name:'stone pillar',tok:'--p7',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,D.H/2],span:2*D.L,theta:-.8,phi:1.15})});
})();
