// M74 — Lashed frame to integral plank cleat; INDEX A4-18; no seed; mm.
// A4 / Batch 7 interpretation, not a measured Oseberg or Gokstad reconstruction.
// Plank exterior below; rib uplift +z tensions cord around rib and cleat tunnel floors.
// Defaults: plank 70 × 40 × 4; cleat 8 × 28 × 12; rib 16 × 64 × 8.
// Two square cord tunnels 3.40 around 3 mm straps, .20 per face; floor/roof 4.30.
// Rigid bars depict tied cord; lower runs separate in Explode to represent unthreading.
// Horizontal bars own corner volumes; shortened uprights meet them face-to-face.
// Explode: cord stage 0, rib stage 1, stationary plank stage 2; no jump needed.
(function () {
  const A=Atlas,P={len:70,w:40,t:4,cleat_w:8,cleat_l:28,cleat_h:12,rib_w:16,rib_l:64,rib_h:8,
    cord:3,pitch:14,clr:.20,open:0};
  function derive(P) {
    const hole=P.cord+2*P.clr,cz=P.t+P.cleat_h/2,base=P.t+P.cleat_h+P.clr;
    const top=base+P.rib_h,side=P.rib_w/2+P.clr,ys=[-P.pitch/2,P.pitch/2];
    return {hole,cz,base,top,side,ys,wall:(P.cleat_h-hole)/2,
      edge:(P.cleat_l-P.pitch-hole)/2,space:(P.rib_w-P.cleat_w)/2,
      bearing:P.cleat_w*P.cleat_l,good:P.rib_w>=P.cleat_w&&P.pitch>hole};
  }
  function pieces(P,D) {
    // Floor, roof and three webs leave exact square tunnels, including at zero clearance.
    const cleat=[A.cube(P.cleat_w,P.cleat_l,D.wall,-P.cleat_w/2,-P.cleat_l/2,P.t),
      A.cube(P.cleat_w,P.cleat_l,D.wall,-P.cleat_w/2,-P.cleat_l/2,D.cz+D.hole/2)];
    let edge=-P.cleat_l/2;
    for(const y of D.ys) {
      cleat.push(A.cube(P.cleat_w,y-D.hole/2-edge,D.hole,-P.cleat_w/2,edge,D.cz-D.hole/2));
      edge=y+D.hole/2;
    }
    cleat.push(A.cube(P.cleat_w,P.cleat_l/2-edge,D.hole,-P.cleat_w/2,edge,D.cz-D.hole/2));
    const upper=[],lower=[],z0=D.cz-P.cord/2,z1=D.top+P.clr;
    for(const y of D.ys) {
      lower.push(A.cube(2*(D.side+P.cord),P.cord,P.cord,-D.side-P.cord,y-P.cord/2,z0));
      upper.push(A.cube(P.cord,P.cord,z1-z0-P.cord,-D.side-P.cord,y-P.cord/2,z0+P.cord),
        A.cube(P.cord,P.cord,z1-z0-P.cord,D.side,y-P.cord/2,z0+P.cord),
        A.cube(2*(D.side+P.cord),P.cord,P.cord,-D.side-P.cord,y-P.cord/2,z1));
    }
    return [
      {part:1,tag:'plank with integral cleat',geos:[A.cube(P.len,P.w,P.t,-P.len/2,-P.w/2,0),...cleat],at:[0,0,0],stage:2,explode:[0,0,0]},
      {part:2,tag:'crossing rib',geos:[A.cube(P.rib_w,P.rib_l,P.rib_h,-P.rib_w/2,-P.rib_l/2,D.base)],at:[0,0,0],stage:1,explode:[0,0,P.cleat_h]},
      {part:3,tag:'cord over rib',geos:upper,at:[0,0,P.open],stage:0,explode:[0,0,P.rib_l]},
      {part:3,tag:'cord through cleat',geos:lower,at:[P.open,0,0],stage:0,explode:[P.len,0,0]}
    ];
  }
  function elevation(svg,P,D) {
    const b=[],r=(x,z,w,h,t)=>b.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.len/2-6} ${-D.top-P.open-15} ${P.len+P.open+18} ${D.top+P.open+29}`);
    r(-P.len/2,0,P.len,P.t,'--p3');r(-P.cleat_w/2,P.t,P.cleat_w,D.wall,'--p3');
    r(-P.cleat_w/2,D.cz+D.hole/2,P.cleat_w,D.wall,'--p3');r(-P.rib_w/2,D.base,P.rib_w,P.rib_h,'--p4');
    const z0=D.cz-P.cord/2,z1=D.top+P.clr;
    r(-D.side-P.cord+P.open,z0,2*(D.side+P.cord),P.cord,'--p5');
    for(const x of [-D.side-P.cord,D.side])r(x,z0+P.cord+P.open,P.cord,z1-z0-P.cord,'--p5');
    r(-D.side-P.cord,z1+P.open,2*(D.side+P.cord),P.cord,'--p5');
    b.push(`<text x="${-P.len/2}" y="10" font-size="2.7" fill="var(--ink)">XZ SECTION through one tunnel · two lashings along rib</text>`);svg.innerHTML=b.join('');
  }
  const how=[
    '<b>A compliant hull connection.</b> Early Viking plank cleats and lashed ribs, associated with Oseberg and Gokstad, let the shell flex. Cord carries rib uplift; the integral cleat bears against the rib. This is not a rigid moment connection or a measured reconstruction of either ship.',
    '<b>Leave the cleat standing.</b> The raised block belongs to the plank, left when it was hewn. Two real tunnels cross it along x. Lay the rib across it along y, thread cord through each tunnel and wrap over the rib. No nail pierces the outer hull skin.',
    '<b>Untie before lifting.</b> Explode represents opened knots: the lower cord runs unthread +x and the upper runs lift +z before lifting the rib. The square bars are relaxed cord stand-ins; rigid printed closed loops cannot be threaded like rope. Open separates these runs for inspection.',
    '<b>Pine and PETG.</b> Plank grain runs x and rib grain runs y. Keep continuous wood beneath the tunnels. Print plank exterior-face down and rib broad-face down; print cord stand-ins on a flat loop face, or use actual cord. PETG bars do not reproduce rope compliance and can fail across layers at corners.',
    '<b>Colour.</b> Overture red PETG (--p3) identifies plank and integral cleat, white (--p4) the rib, and green (--p5) both lashings. Shared red makes clear that the cleat is not an added bracket.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Lashed frame + cleat',eyebrow:'projects / shop / joinery-catalogue / lashed-frame-cleat',
    blurb:'An integral plank cleat receives two lashings around a crossing rib, leaving the outer hull skin intact.',
    meta:[['Index','A4-18 · M74'],['Coupon','70 mm plank · two cord tunnels'],['State','design · cord represented by bars']],how,
    public:{title:'Lashed frame + cleat',eyebrow:'Moraine Works / joinery / lashed frame cleat',
      blurb:'A rib is tied to a block left in the boat plank itself. The cord holds the parts together while allowing the hull to flex.',
      meta:[['System','Plank cleat and lashed rib'],['Form','Early Viking fastening study']],how: howPub},
    params:P,controls:[
      {key:'cleat_h',label:'Cleat rise',min:10,max:18,step:1,unit:' mm',affects:'all',note:'Changes wood above and below the lashing tunnels.'},
      {key:'rib_w',label:'Rib width',min:12,max:22,step:1,unit:' mm',affects:'all',note:'The cord legs follow the rib sides, outside the narrower cleat.'},
      {key:'cord',label:'Cord stand-in thickness',min:2,max:4,step:.5,unit:' mm',affects:'all',note:'Tunnels remain larger by twice the face clearance.'},
      {key:'clr',label:'Clearance per face',min:0,max:.6,step:.05,unit:' mm',affects:'all',note:'Sets tunnel, rib-seat and cord contact gaps.'},
      {key:'open',label:'Unthread cord — view only',min:0,max:35,step:1,unit:' mm',affects:'all',note:'Lower runs leave along x while the opened upper loops lift.'}
    ],derive,pieces,readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Cord / tunnel',P.cord+' / '+D.hole.toFixed(2)+' mm'],
      ['Tunnel roof / floor',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Cleat end ligament',D.edge.toFixed(2)+' mm',D.edge<2?'warn':'ok'],
      ['Rib seat area',D.bearing.toFixed(0)+' mm²'],['Assembles along','rib −z; cord threads x, wraps over rib',D.good?'ok':'warn']],
    parts:[{n:1,name:'plank + integral cleat',dims:'two through-tunnels',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'rib',dims:'crosses the cleat',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'lashing',dims:'two loops; unthreaded for printing',qty:1,status:'design',tok:'--p5'}],
    view:{center:[0,0,12],span:90,theta:-.8,phi:.9},elevation,elevationBox:'-41 -43 88 57'
  });
})();
