// M65 — 地獄ほぞ / 地獄枘 jigoku-hozo; INDEX A3-21; no seed.
// JAANUS: "Only the wedges extend the depth of the mortise. The tenon itself does not."
// Assembled spread state: 8 × 16 × 18 tenon, two 1.5 kerfs, outer arms spread 2 each.
// Mortise tapers 8.40 at mouth to 12.40 at toe; a 2 mm bottom allowance receives wedges.
// Upward pull meets the undercut cheeks; downward wedge drive spreads the outer arms.
// Defaults: side gap .20, oblique gap .20 normal; wedges touch floor, tenon ends 2 above.
// Outer arms are 1.50 mm at their toes (warned); two kerfs cannot leave three 2 mm arms in 8 mm.
// Explode/Open are explanatory separation of an irreversible lock, not a removal path.
(function () {
  const A=Atlas,P={tenon:8,depth:16,length:18,spread:2,kerf:1.5,core:2,root:4,
    floor:4,toe_gap:2,stock:20,stock_y:24,body:40,clr:.20,open:0};
  function derive(P) {
    const toe=P.floor+P.toe_gap,mouth=toe+P.length,split=mouth-P.root,run=split-toe;
    const slope=P.spread/P.length,wedgeSlope=P.spread/run,g=P.clr*Math.hypot(1,slope),wg=P.clr*Math.hypot(1,wedgeSlope);
    const outside=z=>P.tenon/2+P.spread*(mouth-z)/P.length;
    const slot=z=>P.core/2+P.kerf+P.spread*(split-z)/run;
    const arm=P.tenon/2-P.core/2-P.kerf,wall=P.stock/2-P.tenon/2-P.spread-g;
    return {toe,mouth,split,run,slope,g,wg,outside,slot,arm,wall,side:(P.stock_y-P.depth)/2-P.clr,
      tip:P.kerf-P.clr-wg,good:Math.min(arm,wall,(P.stock_y-P.depth)/2-P.clr)>=2};
  }
  const xz=(p,y0,y1)=>A.extrude(A.poly(p),y1-y0).rotateX(Math.PI/2).translate(0,y1,0);
  function pieces(P,D) {
    const {toe,mouth,split,outside,slot}=D,c=P.clr,aa=[],bb=[],wedges=[];
    aa.push(A.cube(P.stock,P.stock,P.body,-P.stock/2,-P.stock/2,mouth+c));
    aa.push(xz([[-outside(split),split],[outside(split),split],[P.tenon/2,mouth],
      [P.tenon/2,mouth+c],[-P.tenon/2,mouth+c],[-P.tenon/2,mouth]],-P.depth/2,P.depth/2));
    aa.push(A.cube(P.core,P.depth,split-toe,-P.core/2,-P.depth/2,toe));
    for(const s of [-1,1]) {
      aa.push(xz([[s*slot(toe),toe],[s*outside(toe),toe],[s*outside(split),split],[s*slot(split),split]],-P.depth/2,P.depth/2));
      const upper=split-c,inner=P.core/2+c;
      wedges.push({part:3,tag:'hidden wedge '+s,geos:[xz([[s*inner,P.floor],[s*(slot(toe)-D.wg),P.floor],
        [s*(slot(toe)-D.wg),toe],[s*(slot(upper)-D.wg),upper],[s*inner,upper]],-P.depth/2,P.depth/2)],at:[0,0,0], jump:true, explode:[0,0,-P.length]});
      bb.push(xz([[s*(outside(toe)+D.g),P.floor],[s*P.stock/2,P.floor],[s*P.stock/2,mouth],
        [s*(P.tenon/2+D.g),mouth],[s*(outside(toe)+D.g),toe]],-P.depth/2-c,P.depth/2+c));
    }
    bb.push(A.cube(P.stock,P.stock_y,P.floor,-P.stock/2,-P.stock_y/2,0));
    for(const s of [-1,1])bb.push(A.cube(P.stock,D.side,mouth-P.floor,-P.stock/2,s<0?-P.stock_y/2:P.depth/2+c,P.floor));
    return [{part:1,tag:'spread tenon',geos:aa,at:[0,0,P.open],jump:true,explode:[0,0,P.body]},
      {part:2,tag:'blind tapered mortise',geos:bb,at:[0,0,0], jump:true, explode:[0,0,-P.body]},...wedges];
  }
  function elevation(svg,P,D) {
    const out=[],poly=(p,t,opacity=1)=>out.push(`<polygon points="${p.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" fill-opacity="${opacity}" stroke="var(--ink)" stroke-width=".2"/>`);
    const rect=(x,z,w,h,t,op=1)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t,op),lift=P.open;
    svg.setAttribute('viewBox',`${-P.stock/2-8} ${-D.mouth-P.body-lift-6} ${P.stock+45} ${D.mouth+P.body+lift+19}`);
    rect(-P.stock/2,0,P.stock,P.floor,'--p4',.45);
    for(const s of [-1,1]) {
      poly([[s*(D.outside(D.toe)+D.g),P.floor],[s*P.stock/2,P.floor],[s*P.stock/2,D.mouth],
        [s*(P.tenon/2+D.g),D.mouth],[s*(D.outside(D.toe)+D.g),D.toe]],'--p4',.45);
      poly([[s*D.slot(D.toe),D.toe+lift],[s*D.outside(D.toe),D.toe+lift],
        [s*D.outside(D.split),D.split+lift],[s*D.slot(D.split),D.split+lift]],'--p3');
      poly([[s*(P.core/2+P.clr),P.floor],[s*(D.slot(D.toe)-D.wg),P.floor],
        [s*(D.slot(D.toe)-D.wg),D.toe],[s*(D.slot(D.split-P.clr)-D.wg),D.split-P.clr],
        [s*(P.core/2+P.clr),D.split-P.clr]],'--p5');
    }
    rect(-P.core/2,D.toe+lift,P.core,D.split-D.toe,'--p3');
    poly([[-D.outside(D.split),D.split+lift],[D.outside(D.split),D.split+lift],[P.tenon/2,D.mouth+P.clr+lift],[-P.tenon/2,D.mouth+P.clr+lift]],'--p3');
    rect(-P.stock/2,D.mouth+P.clr+lift,P.stock,P.body,'--p3');
    out.push(`<path d="M${P.stock/2+5},${-D.mouth}v-12 m-2,3 l2,-3 l2,3" stroke="var(--ink)" fill="none"/>`);
    out.push(`<text x="${P.stock/2+3}" y="${-D.mouth-15}" font-size="2.5" fill="var(--ink)">pull ↑ blocked</text>`);
    out.push(`<text x="${-P.stock/2}" y="9" font-size="2.5" fill="var(--ink)">XZ · only wedges reach the floor</text>`);svg.innerHTML=out.join('');
  }
  const how=[
    '<b>地獄ほぞ jigoku-hozo.</b> Also written 地獄枘 in the catalogue; described by JAANUS as a blind wedged tenon that cannot be withdrawn. Upward pull seats the expanded end against undercut cheeks. The name means “hell tenon”: it locks permanently.',
    '<b>Real assembly.</b> Start wedges loosely in the two end kerfs of an unspread tenon. Drive the tenon down; wedges meet the mortise floor first and spread the arms as the shoulder seats. Only the wedges reach the floor. The timber tenon stops above it.',
    '<b>What is drawn.</b> This is the final spread state, not a flexible simulation. The translucent mortise reveals both wedges. Open and Explode separate locked solids to teach the shape; they are not possible rigid withdrawal motions. The printed spread piece cannot be pushed through the smaller mouth.',
    '<b>Pine and PETG.</b> Grain must follow the tenon, with kerfs ending below its root. Print the tenon on a y face and wedges on their broad x–z faces; print the mortise bottom down with support for its inward overhang. A PETG coupon does not reproduce wood’s wedging response; 1.5 mm arms warn about fragility.',
    '<b>Colour.</b> Overture red PETG (--p3) marks the tenon, Anycubic translucent clear PETG (--p4, opacity 0.45) the mortise, and Overture green (--p5) both wedges. The clear block exposes the hidden lock.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'地獄ほぞ / Jigoku-hozo',eyebrow:'projects / shop / joinery-catalogue / jigoku-hozo',
    blurb:'The assembled hell tenon: two buried wedges spread its toes into a blind undercut mortise.',meta:[['Index','A3-21'],['State','Spread and permanently locked']],how,
    public:{title:'地獄ほぞ / Jigoku-hozo',eyebrow:'Moraine Works / joinery / jigoku-hozo',
      blurb:'Described by JAANUS as a tenon that cannot be withdrawn: hidden wedges reach the mortise floor and spread the end into its tapered walls.',meta:[['Reference','JAANUS · jigokuhozo'],['View','Assembled spread state']],how: howPub},
    params:P,controls:[
      {key:'spread',label:'Spread per arm',min:1,max:3,step:.25,unit:' mm',affects:'all',note:'Widens the buried end and increases the undercut in its matching mortise.'},
      {key:'kerf',label:'Original kerf width',min:1,max:2,step:.25,unit:' mm',affects:'all',note:'Wider kerfs leave thinner outer arms; below 2 mm warns.'},
      {key:'stock',label:'Receiving stock width',min:18,max:26,step:1,unit:' mm',affects:'all',note:'Controls the remaining cheek outside the expanded toe.'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',affects:'all',note:'Normal undercut allowance and wedge fit; wedge bottoms still touch the floor.'},
      {key:'open',label:'Teaching separation',min:0,max:32,step:1,unit:' mm',affects:'all',note:'View only, physically impossible withdrawal of the already spread tenon.'}
    ],derive,pieces,elevation,elevationBox:'-18 -72 65 85',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon mouth / spread toe',P.tenon+' / '+(P.tenon+2*P.spread)+' mm'],
      ['Outer arm toe',D.arm.toFixed(2)+' mm',D.arm<2?'warn':'ok'],['Mortise cheek',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],
      ['Mortise side wall',D.side.toFixed(2)+' mm',D.side<2?'warn':'ok'],['Tenon above floor',P.toe_gap.toFixed(2)+' mm','ok'],
      ['Wedge tip',D.tip.toFixed(2)+' mm',D.tip<.5?'warn':'ok'],['Assembles along','unspread tenon −z; wedges stop on floor'],
      ['Withdrawal',P.open?'Teaching separation only':'Locked by expanded toes',P.open?'warn':'ok']],
    parts:[{n:1,name:'tenon piece · spread',dims:'two kerfs and expanded arms',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'blind mortise piece',dims:'tapered undercut',qty:1,status:'design',tok:'--p4',opacity:.45},
      {n:3,name:'hidden wedges',dims:'floor-contacting pair',qty:2,status:'design',tok:'--p5'}],
    view:{center:[0,0,32],span:85,theta:-.8,phi:1.15}
  });
})();
