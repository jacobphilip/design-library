// M62 — 追掛大栓継 okkake-daisen-tsugi; INDEX A3-04; no seed.
// JAANUS: "The upper and lower pieces are exactly the same but reversed."
// "The upper part is fitted into the lower part from the side"
// Identical reversed stepped oblique halves, constant across y; no lip or T.
// B inserts −y from +y; pins insert −z. Explode: pins 0, B 1.
// Load −z bears on the oblique face; axial slip meets the two komisen.
// Defaults: stock 20 square, overlap 40, normal gap .20; pins 5 in 5.40 at x=±12.
(function () {
  const A=Atlas,P={len:60,w:20,h:20,lap:40,step:5,pin:5,pin_x:12,proud:6,clr:.20,open:0};
  function derive(P) {
    const a=-P.lap/2,b=P.lap/2,s=(P.h-2*P.step)/P.lap,g=P.clr*Math.hypot(1,s),q=P.pin/2+P.clr;
    const f=x=>P.h/2-s*x,edge=b-P.pin_x-q,wall=P.w/2-q;
    return {a,b,s,g,q,f,edge,wall,thin:P.step-g/2,area:P.lap*P.w*Math.hypot(1,s)};
  }
  const xz=(p,y0,y1)=>A.extrude(A.poly(p),y1-y0).rotateX(Math.PI/2).translate(0,y1,0);
  function pieces(P,D) {
    const {a,b,q,f,g}=D,c=P.clr,aa=[],bb=[],end=P.len-P.lap;
    // One half, then a rigid 180° reversal about y: identical cuts and pin bores.
    aa.push(A.cube(end,P.w,P.h,a-end-c/2,-P.w/2,0));
    const xs=[a-c/2,-P.pin_x-q,-P.pin_x+q,P.pin_x-q,P.pin_x+q,b-c/2];
    const ys=[-P.w/2,-q,q,P.w/2];
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++) {
      const x0=xs[i],x1=xs[i+1],x=(x0+x1)/2,y0=ys[j],y1=ys[j+1],y=(y0+y1)/2;
      if(Math.abs(y)<q&&Math.abs(Math.abs(x)-P.pin_x)<q)continue;
      aa.push(xz([[x0,0],[x1,0],[x1,f(x1)-g/2],[x0,f(x0)-g/2]],y0,y1));
    }
    for(const geo of aa)bb.push(geo.clone().rotateY(Math.PI).translate(0,0,P.h));
    return [{part:1,tag:'lower half A',geos:aa,at:[0,0,0],stage:1,explode:[0,0,0]},
      {part:2,tag:'identical reversed half B',geos:bb,at:[0,0,0],stage:1,explode:[0,2*P.w,0]},
      ...[-P.pin_x,P.pin_x].map(x=>({part:3,tag:'komisen '+x,stage:0,
        geos:[A.cube(P.pin,P.pin,P.h+P.proud,x-P.pin/2,-P.pin/2,0)],at:[0,0,P.open],explode:[0,0,P.len]}))];
  }
  function elevation(svg,P,D) {
    const out=[],poly=(p,t)=>out.push(`<polygon points="${p.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    const {a,b,f,q}=D,L=P.len-P.lap;
    svg.setAttribute('viewBox',`${a-L-5} ${-P.h-P.proud-P.open-5} ${P.lap+2*L+10} ${P.h+P.proud+P.open+20}`);
    const ap=[[a-L-P.clr/2,0],[b-P.clr/2,0],[b-P.clr/2,f(b-P.clr/2)-D.g/2],[a-P.clr/2,f(a-P.clr/2)-D.g/2],[a-P.clr/2,P.h],[a-L-P.clr/2,P.h]];
    poly(ap,'--p3');
    poly(ap.map(([x,z])=>[-x,P.h-z]),'--p4');
    for(const x of [-P.pin_x,P.pin_x]) {
      poly([[x-q,0],[x+q,0],[x+q,P.h],[x-q,P.h]],'--bg');
      poly([[x-P.pin/2,P.open],[x+P.pin/2,P.open],[x+P.pin/2,P.h+P.proud+P.open],[x-P.pin/2,P.h+P.proud+P.open]],'--p5');
    }
    out.push('<path d="M0,-30v8 m-2,-3 l2,3 l2,-3" stroke="var(--ink)" fill="none"/>');
    out.push('<text x="-38" y="9" font-size="2.5" fill="var(--ink)">XZ SECTION · ↓ bears on lap · side entry along y</text>');svg.innerHTML=out.join('');
  }
  const how=[
    '<b>追掛大栓継 okkake-daisen-tsugi.</b> Described by JAANUS as an oblique housed scarf assembled from the side and locked by two pins. The lap carries downward bearing; pins resist axial sliding. This is a teaching coupon, without a rated bending or tension capacity.',
    '<b>Assembly.</b> Bring B from the +y side and slide −y across the constant-width profile, then drive both pins −z. Open lifts pins first; Explode also withdraws B +y in stage 1 after pins in stage 0. Remove the pins fully before the side slide.',
    '<b>Reversed halves.</b> The same stepped oblique cut appears in both halves, reversed end for end and top for bottom. There is no side lip or T flange. Side entry is possible because the profile is constant across y.',
    '<b>Pine and PETG.</b> Run grain along x and bore the mortises through the assembled scarf. Print A bottom down and B top down; print pins on long sides. Watch splitting at the thin ends and elephant foot on the housing face.',
    '<b>Colour.</b> Overture red PETG (--p3) marks the lower half, white (--p4) the side-entry half, and green (--p5) both pins. The repeated pin colour makes the two locking points easy to follow.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the two pins share their own colour.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'追掛大栓継 / Okkake-daisen-tsugi',eyebrow:'projects / shop / joinery-catalogue / okkake-daisen-tsugi',
    blurb:'Identical reversed stepped oblique halves, assembled from the side and locked by two vertical pins.',meta:[['Index','A3-04'],['Coupon','20 square · 40 overlap']],how,
    public:{title:'追掛大栓継 / Okkake-daisen-tsugi',eyebrow:'Moraine Works / joinery / okkake-daisen-tsugi',
      blurb:'Described by JAANUS as a housed scarf assembled from the side: two square pins secure its sloping lap.',meta:[['Reference','JAANUS'],['Assembly','Side entry, then two pins']],how: howPub},
    params:P,controls:[
      {key:'w',label:'Stock width',min:18,max:28,step:1,unit:' mm',affects:'all',note:'Changes the cheeks beside the two pins.'},
      {key:'clr',label:'Clearance per face',min:0,max:.5,step:.05,unit:' mm',affects:'all',note:'Applies normal to the oblique lap and on each pin face.'},
      {key:'open',label:'Withdraw pins',min:0,max:32,step:1,unit:' mm',affects:'all',note:'View only: raises both pins before B slides out.'}
    ],derive,pieces,elevation,elevationBox:'-45 -35 90 50',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Pin / opening',P.pin+' / '+(2*D.q).toFixed(2)+' mm'],
      ['Pin side wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['End ligament',D.edge.toFixed(2)+' mm',D.edge<2?'warn':'ok'],
      ['Thin lap end',D.thin.toFixed(2)+' mm',D.thin<2?'warn':'ok'],['Gross bearing area',D.area.toFixed(0)+' mm²'],['Assembles along','B −y; pins −z','ok']],
    parts:[{n:1,name:'half A · stepped lap',dims:'full width',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'half B · reversed lap',dims:'side entry',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'komisen pins',dims:'square through pins',qty:2,status:'design',tok:'--p5'}],
    view:{center:[0,0,10],span:100,theta:-.75,phi:1.05}
  });
})();
