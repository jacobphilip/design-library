// M61 v3 — 金輪継 kanawa-tsugi; INDEX A3-03; replaces M04; no seed.
// JAANUS: "must be inserted in a lengthwise direction"; reference Kanawa-tsugi.JPG.
// Reading: A below the stepped oblique seam; one central vertical komisen.
// A 7 mm T above the specified seam breaks the roof: recess its root 4.5 mm.
// Rail ends 6 mm before the right step; B's slot opens left and is blind right.
// B withdraws +x and down the slope; assembly reverses that vector, never sideways.
// Downward load bears on the lap; uplift meets T-flange undersides; ±x meets the pin.
// Defaults: stock 20 square, overlap 40; stem 4 / slot 4.40, flange 10 / 10.40.
// Pin 5 / opening 5.40; normal face gap .20; minimum roof 2.294, root 2.05 mm.
// R1 BLOCKER: B’s recessed tongues catch A’s end step during axial release.
// Stage-only revision cannot resolve this; probe correctly fails the requested path.
(function () {
  const A=Atlas,P={len:60,w:20,h:20,lap:40,step:5,stem:4,rise:4,flange:10,cap:3,
    recess:4.5,stop:6,pin:5,proud:6,clr:.20,open:0};
  function derive(P) {
    const s=(P.h-2*P.step)/P.lap,g=P.clr*Math.hypot(1,s),a=-P.lap/2,b=P.lap/2,e=b-P.stop;
    const f=x=>P.h/2-s*x,q=P.pin/2+P.clr;
    const roof=P.step+P.recess-P.rise-P.cap-g,root=f(e-P.clr)-P.recess;
    return {s,g,a,b,e,f,q,roof,root,wall:(P.w-P.flange)/2-P.clr,
      good:Math.min(roof,root,(P.w-P.flange)/2-P.clr)>=2,area:P.lap*P.w*Math.hypot(1,s)};
  }
  const xz=(p,y0,y1)=>A.extrude(A.poly(p),y1-y0).rotateX(Math.PI/2).translate(0,y1,0);
  function pieces(P,D) {
    const {a,b,e,f,q,g}=D,c=P.clr,aa=[],bb=[];
    aa.push(A.cube(P.len-P.lap,P.w,P.h,a-(P.len-P.lap),-P.w/2,0));
    bb.push(A.cube(P.len-P.lap,P.w,P.h,b+c,-P.w/2,0));
    // Explicit longitudinal lanes around the T and square pin; no overlapping solids.
    const ys=[-P.w/2,-P.flange/2-c,-P.flange/2,-q,-P.stem/2-c,-P.stem/2,
      P.stem/2,P.stem/2+c,q,P.flange/2,P.flange/2+c,P.w/2].sort((u,v)=>u-v);
    const xs=[a,a+c,-q,q,e-c,e,b,b+c];
    for(let i=0;i<ys.length-1;i++)for(let j=0;j<xs.length-1;j++) {
      const y0=ys[i],y1=ys[i+1],y=Math.abs((y0+y1)/2),x0=xs[j],x1=xs[j+1],x=(x0+x1)/2;
      if(y1-y0<1e-8 || (Math.abs(x)<q && y<q))continue;
      const band=(out,lo,hi)=>{if(hi(x)>lo(x))out.push(xz([[x0,lo(x0)],[x1,lo(x1)],[x1,hi(x1)],[x0,hi(x0)]],y0,y1));};
      // R1 2026-09-17: the recess (the rabbet the T sits in) runs the FULL lap so B's tongues can slide
      // along it; only the T-rail and B's slot roof stop at the blind end e. Before, the recess stopped at e
      // too and B's tongues ploughed into A's un-recessed lap end at 70–90 % Explode.
      if(x<b) {
        const rail=x<e-c,outer=y>=P.flange/2+c;
        band(aa,()=>0,t=>f(t)-(!outer?P.recess:0));
        if(rail&&y<P.stem/2)band(aa,t=>f(t)-P.recess,t=>f(t)-P.recess+P.rise);
        if(rail&&y<P.flange/2)band(aa,t=>f(t)-P.recess+P.rise,t=>f(t)-P.recess+P.rise+P.cap);
      }
      if(x>a+c) {
        if(y<P.flange/2+c) {
          if(x<e) {                                   // the blind T-slot: roof above the flange, tongues beside the stem
            band(bb,t=>f(t)-P.recess+P.rise+P.cap+g,()=>P.h);
            if(y>P.stem/2+c)band(bb,t=>f(t)-P.recess+g,t=>f(t)-P.recess+P.rise-g);
          } else band(bb,t=>f(t)-P.recess+g,()=>P.h);   // past the blind end: solid down into the recess
        } else band(bb,t=>f(t)+g,()=>P.h);
      }
    }
    return [{part:1, stage: 1,tag:'rabbeted T half A',geos:aa,at:[0,0,0], explode:[0,0,0]},
      {part:2, stage: 1,tag:'blind T-slot half B',geos:bb,at:[0,0,0], explode:[P.lap,0,-D.s*P.lap]},
      {part:3, stage: 0,tag:'komisen',geos:[A.cube(P.pin,P.pin,P.h+P.proud,-P.pin/2,-P.pin/2,0)],
        at:[0,0,P.open],explode:[0,0,P.len]}];
  }
  function elevation(svg,P,D) {
    const out=[],poly=(pts,tok)=>out.push(`<polygon points="${pts.map(([x,z])=>x+','+-z).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"/>`);
    const {a,b,f,q}=D,L=P.len-P.lap;
    svg.setAttribute('viewBox',`${a-L-5} ${-P.h-P.proud-P.open-6} ${2*L+P.lap+10} ${P.h+P.proud+P.open+22}`);
    poly([[a-L,0],[b,0],[b,f(b)],[a,f(a)],[a,P.h],[a-L,P.h]],'--p3');
    poly([[a+P.clr,P.h],[b+L+P.clr,P.h],[b+L+P.clr,0],[b+P.clr,0],[b+P.clr,f(b+P.clr)+D.g],[a+P.clr,f(a+P.clr)+D.g]],'--p4');
    out.push(`<path d="M${a},${-f(a)+P.recess-P.rise-P.cap} L${D.e},${-f(D.e)+P.recess-P.rise-P.cap}" stroke="var(--p3)" stroke-dasharray="1 1" fill="none"/>`);
    poly([[-q,0],[q,0],[q,P.h],[-q,P.h]],'--bg');
    poly([[-P.pin/2,P.open],[P.pin/2,P.open],[P.pin/2,P.h+P.proud+P.open],[-P.pin/2,P.h+P.proud+P.open]],'--p5');
    out.push(`<path d="M-10,-30v8 m-2,-3 l2,3 l2,-3 M10,6l12,${12*D.s} m-3,-2 l3,2 l-3,1" stroke="var(--ink)" fill="none"/>`);
    out.push('<text x="-38" y="13" font-size="2.5" fill="var(--ink)">SIDE · load ↓ lap; dashed T hidden · release pin first</text>');svg.innerHTML=out.join('');
  }
  const how=[
    '<b>金輪継 kanawa-tsugi.</b> Described by JAANUS as a housed T-shaped scarf requiring lengthwise insertion. The lap bears downward load, the inverted T restrains uplift, and the komisen bears against axial slip. This coupon establishes no beam capacity.',
    '<b>Assembly.</b> Slide B toward −x and up the oblique rail, then drive the green pin down. Withdraw the pin fully before sliding B +x and down the lap. Open withdraws only the pin. The pin releases in stage 0, but B’s recessed tongue then catches the end step. The pictured T exit blocks disassembly and needs correction.',
    '<b>The hidden rabbet.</b> The T root is recessed to preserve the roof of the 20 mm stock. Its slot is open at the left entry and stops before the right shoulder. A sideways push cannot pass the flange through the narrow throat.',
    '<b>Pine and PETG.</b> Keep grain along x and pare the blind slot from its entry. Print A bottom down, B top down with support under the slot lips, and the pin on a long side. Watch the thin T root and layer splitting; leave the clearance visible.',
    '<b>Colour.</b> Half A is Overture red PETG (--p3), B white (--p4), komisen green (--p5). Three colours expose the hidden rail and the independent locking pin.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'金輪継 / Kanawa-tsugi v3',eyebrow:'projects / shop / joinery-catalogue / kanawa-tsugi',
    blurb:'A stepped scarf with a recessed inverted T rail and one central komisen.',meta:[['Index','A3-03'],['Coupon','20 × 20 · 40 mm overlap']],how,
    public:{title:'金輪継 / Kanawa-tsugi',eyebrow:'Moraine Works / joinery / kanawa-tsugi',
      blurb:'Described by JAANUS as a scarf assembled lengthwise: a hidden T keeps the halves together and a square pin locks their slide.',
      meta:[['Joint','Blind T scarf'],['Reference','JAANUS · kanawatsugi']],how: howPub},params:P,
    controls:[
      {key:'w',label:'Stock width',min:18,max:26,step:1,unit:' mm',affects:'all',note:'Changes the side walls outside the hidden T.'},
      {key:'cap',label:'T flange thickness',min:2,max:4,step:.5,unit:' mm',affects:'all',note:'A thicker flange leaves a thinner blind roof; below 2 mm warns.'},
      {key:'clr',label:'Clearance per face',min:0,max:.5,step:.05,unit:' mm',affects:'all',note:'Normal slope gap and clearance on each side of the rail and pin.'},
      {key:'open',label:'Withdraw pin',min:0,max:32,step:1,unit:' mm',affects:'all',note:'View only: release the pin before sliding the scarf.'}
    ],derive,pieces,elevation,elevationBox:'-45 -40 90 60',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['T stem / throat',P.stem+' / '+(P.stem+2*P.clr).toFixed(2)+' mm'],
      ['Minimum roof',D.roof.toFixed(2)+' mm',D.roof<2?'warn':'ok'],['Rail root',D.root.toFixed(2)+' mm',D.root<2?'warn':'ok'],
      ['Side wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Gross lap area',D.area.toFixed(0)+' mm²'],
      ['Assembles along','B −x, uphill; then pin −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'half A · inverted T',dims:'recessed rail',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'half B · blind T-slot',dims:'lengthwise entry',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'komisen',dims:'square through pin',qty:1,status:'design',tok:'--p5'}],
    view:{center:[0,0,10],span:100,theta:-.75,phi:1.05}
  });
})();
