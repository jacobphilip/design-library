// M78 — Stave wall in grooved sill; INDEX A4-22; no seed; mm.
// Batch 7 / A4 interpretation; no stave-church photo exists in local references.
// Svill / stav / stavlægje are catalogue spellings, not trade-glossary verified.
// Gravity −z bears on sill groove floor; top groove restrains tipping, not uplift.
// Defaults: rails 64 × 20 × 16, groove depth 6; three staves 20 × 10 × 60.
// Tongue 4 / socket 4.40; stave 10 / rail and post grooves 10.40; .20 per face.
// Tongue end gap .40; stave cheeks 2.80, rail cheeks 4.80, floor 10; round post Ø20.
(function () {
  const A=Atlas,P={len:64,rail_w:20,rail_h:16,groove:6,stave_w:20,t:10,h:60,tongue:4,depth:3,
    post_d:20,post_slot:6,clr:.20,open:0};
  function derive(P) {
    const g=P.t/2+P.clr,slot=P.tongue/2+P.clr,floor=P.rail_h-P.groove,z0=floor+P.clr;
    const top=z0+P.h,plate=top-P.groove+P.clr,total=plate+P.rail_h;
    const x0=-P.post_slot+P.clr,xs=[x0,x0+P.stave_w+2*P.clr,x0+2*(P.stave_w+2*P.clr)];
    return {g,slot,floor,z0,top,plate,total,xs,cheek:(P.t-2*slot)/2,wall:(P.rail_w-2*g)/2,
      seat:P.groove-P.clr,area:3*P.stave_w*P.t,good:xs[2]+P.stave_w<P.len&&g<P.post_d/2&&P.depth<P.stave_w};
  }
  function stave(P,D,i) {
    const x=D.xs[i],r=x+P.stave_w,a=P.t/2,b=P.tongue/2,p=[[x,-a],[r,-a]];
    if(i<2)p.push([r,-b],[r+P.depth,-b],[r+P.depth,b],[r,b]);
    p.push([r,a],[x,a]);
    if(i>0)p.push([x,D.slot],[x+P.depth,D.slot],[x+P.depth,-D.slot],[x,-D.slot]);
    return p;
  }
  function post(P,D) {
    const r=P.post_d/2,a=Math.asin(D.g/r),p=[];
    for(let i=0;i<=48;i++){const t=a+(2*Math.PI-2*a)*i/48;p.push([-r+r*Math.cos(t),r*Math.sin(t)]);}
    p.push([-P.post_slot,-D.g],[-P.post_slot,D.g]);return p;
  }
  function rail(P,D,upper) {
    const z=upper?D.plate:0,base=upper?z+P.groove:z,wallZ=upper?z:z+D.floor;
    return [A.cube(P.len,P.rail_w,D.floor,0,-P.rail_w/2,base),
      A.cube(P.len,D.wall,P.groove,0,-P.rail_w/2,wallZ),A.cube(P.len,D.wall,P.groove,0,D.g,wallZ)];
  }
  function pieces(P,D) {
    const out=[{part:1,tag:'grooved sill',geos:rail(P,D,false),at:[0,0,0],explode:[0,0,0]},
      {part:3,tag:'grooved wall plate',geos:rail(P,D,true),at:[0,0,P.open],explode:[0,0,1.5*P.h]},
      {part:4,tag:'round corner stave',geos:[A.extrude(A.poly(post(P,D)),D.total)],at:[0,0,0],explode:[-P.post_d,0,0]}];
    for(let i=0;i<3;i++)out.push({part:2,tag:'wall stave '+(i+1),geos:[A.extrude(A.poly(stave(P,D,i)),P.h,D.z0)],
      at:[0,0,0],explode:[0,0,P.h*.7]});
    return out;
  }
  function elevation(svg,P,D) {
    const b=[],poly=(pts,t)=>b.push(`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".22"/>`);
    const r=(x,z,w,h,t)=>poly([[x,-z],[x+w,-z],[x+w,-z-h],[x,-z-h]],t);
    svg.setAttribute('viewBox',`${-P.post_d-7} ${-D.total-P.open-13} ${P.len+P.post_d+23} ${D.total+P.open+55}`);
    r(-P.post_d,0,P.post_d,D.total,'--p6');r(0,0,P.len,D.floor,'--p3');
    for(let i=0;i<3;i++)r(D.xs[i],D.z0,P.stave_w,P.h,'--p4');
    r(0,D.plate+P.groove+P.open,P.len,D.floor,'--p5');
    // Front cheek outlines show where grooves capture the stave ends.
    b.push(`<rect x="0" y="${-P.rail_h}" width="${P.len}" height="${P.groove}" fill="var(--p3)" fill-opacity=".35" stroke="var(--ink)" stroke-width=".2"/>`);
    b.push(`<rect x="0" y="${-D.plate-P.groove-P.open}" width="${P.len}" height="${P.groove}" fill="var(--p5)" fill-opacity=".35" stroke="var(--ink)" stroke-width=".2"/>`);
    const py=P.post_d+8;poly(post(P,D).map(([x,y])=>[x,y+py]),'--p6');
    for(let i=0;i<3;i++)poly(stave(P,D,i).map(([x,y])=>[x,y+py]),'--p4');
    b.push(`<path d="M${P.len+7},${-D.total+8}v22 m-2,-3 l2,3 l2,-3" fill="none" stroke="var(--ink)" stroke-width=".6"/>`);
    b.push(`<text x="${-P.post_d}" y="${-D.total-P.open-6}" font-size="3" fill="var(--ink)">FRONT · gravity −z into sill floor</text>`);
    b.push(`<text x="${-P.post_d}" y="${py+P.post_d/2+7}" font-size="2.8" fill="var(--ink)">PLAN · post slot + two tongue-and-groove seams</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A captured wall.</b> Three vertical staves stand in a sill groove and fit a matching groove in the wall plate. Gravity seats their lower ends; the two grooves restrain sideways tipping. The loose grooves do not lock uplift or make a braced frame on their own.',
    '<b>Names.</b> Svill (sill), stav (stave) and stavlægje (wall plate) are the Norwegian spellings used in the catalogue; spelling, especially stavlægje, has not yet been checked against a trade glossary. This is a stave-church wall teaching fragment, not a reconstruction of one church.',
    '<b>Assembly.</b> Join the staves edge to edge along x, engaging both tongues, then lower the row −z into the sill and the open vertical slot in the corner post. Lower the wall plate last. Explode lifts the plate farther than the stave row and draws the post −x out of its slot. Open lifts only the plate.',
    '<b>Pine and PETG.</b> Stave and post grain runs vertically; sill and plate grain runs along x. Leave movement allowance and avoid wedging expanding boards hard into the rails. Print staves on broad faces, rails on their solid backs with grooves upward, and the post on its side with the slot upward. Watch elephant foot in the narrow tongues and weak layer bonds in an upright post.',
    '<b>Colour.</b> Overture red PETG (--p3) is the sill, white (--p4) all three staves, green (--p5) the plate, and Anycubic translucent purple (--p6) the corner post. Repeated white identifies the modular wall boards; the plan view exposes their seams.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Stave wall + grooved sill',eyebrow:'projects / shop / joinery-catalogue / stave-wall-sill',
    blurb:'Three tongue-and-groove staves stand between grooved rails beside a round slotted corner post.',
    meta:[['Index','A4-22 · M78'],['Coupon','60 mm staves · Ø20 corner post'],['Naming','svill / stav / stavlægje · spelling unverified']],how,
    public:{title:'Stave wall + grooved sill',eyebrow:'Moraine Works / joinery / stave wall sill',
      blurb:'Vertical boards interlock along their edges and sit in grooves above and below. A round corner post receives the wall edge in its own slot.',
      meta:[['System','Stave-church wall fragment'],['Names','svill / stav / stavlægje · spelling unverified']],how: howPub},
    params:P,controls:[
      {key:'t',label:'Stave thickness',min:8,max:12,step:.5,unit:' mm',affects:'all',note:'Rail and round-post grooves follow the stave thickness.'},
      {key:'tongue',label:'Edge tongue thickness',min:3,max:6,step:.5,unit:' mm',affects:'all',note:'Matching edge sockets add twice clearance; thin cheeks warn.'},
      {key:'groove',label:'Rail groove depth',min:4,max:8,step:.5,unit:' mm',affects:'all',note:'Sets end capture while preserving a solid rail floor.'},
      {key:'h',label:'Stave height',min:45,max:70,step:1,unit:' mm',affects:'all',note:'Plate and corner-post height follow the vertical boards.'},
      {key:'clr',label:'Clearance per face',min:0.05,max:.6,step:.05,unit:' mm',affects:'all',note:'Sets groove flank gaps, end-floor gaps and twice-clearance seam shoulders.'},
      {key:'open',label:'Lift wall plate',min:0,max:30,step:1,unit:' mm',affects:'all',note:'View only: remove the cap before lifting the stave row.'}
    ],derive,pieces,readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Stave / rail groove',P.t+' / '+(2*D.g).toFixed(2)+' mm'],
      ['Tongue / edge socket',P.tongue+' / '+(2*D.slot).toFixed(2)+' mm'],['Tongue end gap',(2*P.clr).toFixed(2)+' mm'],
      ['Stave groove cheek',D.cheek.toFixed(2)+' mm',D.cheek<2?'warn':'ok'],['Rail cheek',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],
      ['Rail floor',D.floor.toFixed(2)+' mm',D.floor<2?'warn':'ok'],['End capture',D.seat.toFixed(2)+' mm',D.seat<2?'warn':'ok'],
      ['Nominal stave end area',D.area.toFixed(0)+' mm²'],['Assembles along','edges x; row and plate −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'sill / svill',dims:'upward groove',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'wall staves',dims:'two interlocking edge seams',qty:3,status:'design',tok:'--p4'},
      {n:3,name:'wall plate / stavlægje',dims:'downward groove · spelling unverified',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'corner stave',dims:'round post with vertical wall slot',qty:1,status:'design',tok:'--p6'}],
    view:(P,D)=>({center:[P.len/3,0,D.total/2],span:160,theta:-.8,phi:1.1}),elevation,elevationBox:'-27 -94 107 136'
  });
})();
