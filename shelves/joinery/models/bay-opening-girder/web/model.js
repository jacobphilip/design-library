// A10-32 · Girder over a bay's opening, on studs spiked together ✅ NLMA, House Framing Details, 7th ed. 1929 (public domain, archive.org
// HouseFramingDetails), plate XVII, "Detail at Y": where the bay opens out of the house's wall, a GIRDER across the opening in the wall's
// line, a STUD at its end, the PLATE. Reading it: the wall's studs are left out across the opening; a girder of planks on edge, spiked
// together, spans it, carried at each end on a post of two or three studs spiked together; the plate lies on the girder, and the
// rafters on the plate. Load: the plate and the roof down through the girder into the posts, and down the posts to the sill.
// Defaults (mm, a coupon at 1:6): a sill 24 x 15 laid flat; studs 7 x 15, three to the post; the girder two plies of 7 x 40 (2x10);
// the plate 15 x 7; 90 of girder, its far end over the opening; every face 0.20 apart. Explode: the plate lifts (stage 0), the outer ply
// comes off the inner (1), the inner ply lifts off the post (2), the post lifts off the sill (3); the sill stays. Built 2026-09-27 for the
// Chisholm House (assemblies/chisholm-house/, HABS MD-1101), where plate beams of two 2x10s carry the plates and the rafters across the
// corner room's and the canted bay's sides.
(function () {
  const A=Atlas,P={w:24,h:15,st:7,sd:15,gt:7,gd:40,pt:7,H:36,Lg:90,clr:.2};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const c=P.clr,xs=[0,1,2].map(i=>i*(P.st+c)),pw=3*P.st+2*c,zg=P.h+c+P.H+c,y1=(P.sd-2*P.gt-c)/2;return {c,xs,pw,zg,y1,ok:2*P.gt+c<=P.sd};}
  function pieces(P,D){const {c,xs,pw,zg,y1}=D,{w,h,st,sd,gt,gd,pt,H,Lg}=P,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    pc(1,'sill',[box(-20,pw+15,0,w,0,h)],4,[0,0,0]);
    pc(2,'post of studs',xs.map(x=>box(x,x+st,0,sd,h+c,h+c+H)),3,[0,0,.9*H]);
    pc(3,'girder, inner ply',[box(0,Lg,y1+gt+c,y1+2*gt+c,zg,zg+gd)],2,[0,0,1.6*H]);
    pc(3,'girder, outer ply',[box(0,Lg,y1,y1+gt,zg,zg+gd)],1,[0,-1.2*sd,1.1*H]);
    pc(4,'plate',[box(0,Lg,0,sd,zg+gd+c,zg+gd+c+pt)],0,[0,0,3.2*H]);
    return out;}
  function elevation(svg,P,D){const {xs,zg,c}=D,{h,st,gd,pt,H,Lg,pw=D.pw}=P,o=[],r=(a,b,e,f,tok)=>o.push(`<rect x="${a}" y="${-f}" width="${e-a}" height="${f-b}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    r(-20,0,pw+15,h,'--p3');for(const x of xs)r(x,h+c,x+st,h+c+H,'--p4');r(0,zg,Lg,zg+gd,'--p5');r(0,zg+gd+c,Lg,zg+gd+c+pt,'--p6');
    o.push(`<path d="M${Lg-8} ${-(zg+gd+pt+14)} v8 M${Lg-11} ${-(zg+gd+pt+9)} l3 3 l3 -3" stroke="var(--ink)" stroke-width=".4" fill="none"/>`);
    o.push(`<text x="${pw+6}" y="${-(h+H/2)}" font-size="4.2">the opening</text><text x="-20" y="10" font-size="4.2">Face: the plate on the girder, the girder on a post of three studs spiked together, the post on the sill</text>`);
    svg.setAttribute('viewBox',`-24 ${-(zg+gd+pt+20)} 150 ${zg+gd+pt+34}`);svg.innerHTML=o.join('');}
  const how=['When a bay window or a room in a corner opens out of a house’s wall, the wall’s studs are left out across the opening. Something has to carry the plate and the roof across it. In a light frame that is a girder of two or three planks on edge, spiked together and set in the wall’s line at the plate, and a post at each end made of two or three studs spiked together. The plate lies on the girder as it lies on the studs anywhere else, and the rafters sit on the plate.',
    'The load path is short and plain: plate to girder, girder to the posts, posts to the sill. The National Lumber Manufacturers Association’s 1929 detail of a dining-room bay draws the girder over the opening with a stud at its end.',
    'Explode lifts the plate, peels the outer ply off the inner, lifts the girder off the post and the post off the sill. The arrow on the section is the load coming down onto the girder.'];
  Atlas.run({title:'Girder over a bay’s opening, on studs spiked together',eyebrow:'design-library / joinery / bay-opening-girder',
    blurb:'Where a bay opens out of the wall: a girder of planks spiked together across the opening, on a post of studs spiked together; the plate on the girder.',
    meta:[['Index','A10-32'],['Reference','✅ NLMA, House Framing Details (1929), plate XVII, “Detail at Y”'],['Interfaces','plies spiked together · girder end on the post · studs spiked into a post · plate on the girder']],
    how:[...how,'Sill --p3 Overture green PETG; post of studs --p4 Overture white PETG; girder plies --p5 Overture red PETG; plate --p6 Anycubic translucent clear PETG. Print the plies flat on their broad face; the post’s studs standing, so each is a separate stick as it would be on site.'],
    public:{title:'Girder over a bay’s opening',eyebrow:'Moraine Works / joinery / Girder over a bay’s opening',
      blurb:'Where a bay opens out of the wall: a girder of planks spiked together across the opening, on a post of studs spiked together; the plate on the girder.',
      meta:[['Reference','✅ National Lumber Manufacturers Association, House Framing Details (1929), plate XVII'],['Interfaces','plies spiked together · girder end on the post · studs spiked into a post · plate on the girder']],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-24 -118 150 132',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Girder in the wall',(2*P.gt+P.clr).toFixed(1)+' of '+P.sd+' mm',D.ok?'ok':'warn'],['Bearing on the post',D.pw.toFixed(1)+' mm','ok'],['Assembly order','post of studs · girder plies spiked together on it · plate']],
    works:{touch:[['post of studs','sill'],['girder, inner ply','post of studs'],['girder, outer ply','post of studs'],['girder, outer ply','girder, inner ply'],['plate','girder, inner ply']]},
    parts:[{n:1,name:'sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'post of studs',tok:'--p4',qty:3,status:'design'},{n:3,name:'girder plies',tok:'--p5',qty:2,status:'design'},{n:4,name:'plate',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[40,8,55],span:220,theta:-1.95,phi:1.2})});
})();
