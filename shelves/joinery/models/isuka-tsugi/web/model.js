// M63 — いすか継 / 鵤継 isuka-tsugi; INDEX A3-05; no seed.
// JAANUS: "half the width of the timber cut off from the top and the other half cut off on the underside".
// Reading: two width lanes, reversed oblique faces; not the contradictory single Z in the table.
// A keeps the front lower and rear upper lane; both slide lengthwise into B.
// JAANUS uses kana; 鵤継 is the catalogue spelling, traditional but unverified here.
// Shachi is a straight square teaching key, 55% deep; 3 × 6 shoulder stubs run along x.
// Compression ±x seats shoulders; the shallow lap locates, not a strong tension joint.
// Defaults: normal lap/side gap .20; key 4 / pocket 4.40, bottom 9 / floor 8.80.
// Stub 3 × 6 / slot 3.40 × 6.40; outer pocket cheek 1.80 mm (warned at coupon scale).
(function () {
  const A=Atlas,P={len:60,w:20,h:20,lap:32,rise:4,key:4,key_depth:.55,stub_l:3,stub_w:6,stub_h:3,clr:.20,open:0};
  function derive(P) {
    const a=-P.lap/2,b=P.lap/2,s=P.rise/P.lap,g=P.clr*Math.hypot(1,s),q=P.key/2+P.clr;
    const f=x=>P.h/2-s*x,cy=-P.w/4,lo=P.h/5,hi=P.h-lo,floor=P.h*(1-P.key_depth)-P.clr;
    const wall=Math.min(P.w/4-P.stub_w/2-P.clr,hi-P.stub_h/2-P.clr-f(a)-g);
    return {a,b,s,g,q,f,cy,lo,hi,floor,wall,area:P.lap*P.w*Math.hypot(1,s),good:wall>=2&&floor>=2};
  }
  const xz=(p,y0,y1)=>A.extrude(A.poly(p),y1-y0).rotateX(Math.PI/2).translate(0,y1,0);
  function pieces(P,D) {
    const {a,b,q,f,g,cy,lo,hi}=D,c=P.clr,L=P.len-P.lap,aa=[],bb=[];
    aa.push(A.cube(L,P.w,P.h,a-L,-P.w/2,0));bb.push(A.cube(L,P.w,P.h,b,-P.w/2,0));
    const xs=[a,a+c,a+P.stub_l,a+P.stub_l+c,-q,q,b-P.stub_l-c,b-P.stub_l,b-c,b];
    const ys=[-P.w/2,cy-P.stub_w/2-c,-q,cy+P.stub_w/2+c,-c/2,c/2,q,P.w/2].sort((u,v)=>u-v);
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++) {
      const x0=xs[i],x1=xs[i+1],x=(x0+x1)/2,y0=ys[j],y1=ys[j+1],y=(y0+y1)/2;
      if(x1-x0<1e-8||y1-y0<1e-8||Math.abs(y)<c/2)continue;
      const key=Math.abs(x)<q&&Math.abs(y)<q,stub=Math.abs(y-cy)<P.stub_w/2+c;
      const band=(out,z0,z1)=>out.push(xz([[x0,z0(x0)],[x1,z0(x1)],[x1,z1(x1)],[x0,z1(x0)]],y0,y1));
      if(x<b-c) {
        if(y<0) {
          if(key)band(aa,()=>0,()=>D.floor);
          else if(stub&&x>b-P.stub_l-c) {
            band(aa,()=>0,()=>lo-P.stub_h/2-c);band(aa,()=>lo+P.stub_h/2+c,f);
          } else band(aa,()=>0,f);
        } else if(!key)band(aa,t=>P.h-f(t),()=>P.h);
      }
      if(x>a+c) {
        if(y<0&&!key) {
          if(stub&&x<a+P.stub_l+c) {
            band(bb,t=>f(t)+g,()=>hi-P.stub_h/2-c);band(bb,()=>hi+P.stub_h/2+c,()=>P.h);
          } else band(bb,t=>f(t)+g,()=>P.h);
        } else if(y>0)band(bb,()=>0,key?()=>D.floor:t=>P.h-f(t)-g);
      }
    }
    aa.push(A.cube(P.stub_l,P.stub_w,P.stub_h,a,cy-P.stub_w/2,hi-P.stub_h/2));
    bb.push(A.cube(P.stub_l,P.stub_w,P.stub_h,b-P.stub_l,cy-P.stub_w/2,lo-P.stub_h/2));
    return [{part:1, stage: 1,tag:'crossbill A',geos:aa,at:[0,0,0], explode:[-P.lap,0,0]},
      {part:2, stage: 1,tag:'crossbill B',geos:bb,at:[0,0,0], explode:[0,0,0]},
      {part:3, stage: 0,tag:'blind shachi',geos:[A.cube(P.key,P.key,P.h*P.key_depth,-P.key/2,-P.key/2,P.h*(1-P.key_depth))],
        at:[0,0,P.open],explode:[0,0,P.len]}];
  }
  function elevation(svg,P,D) {
    const out=[],poly=(p,t,off=0)=>out.push(`<polygon points="${p.map(([x,z])=>x+','+(-z+off)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    const {a,b,f}=D,L=P.len-P.lap;
    svg.setAttribute('viewBox',`${a-L-5} ${-P.h-P.open-7} ${P.lap+2*L+10} ${2*P.h+P.open+27}`);
    for(const rear of [false,true]) {
      const off=rear?P.h+12:0,za=x=>rear?P.h-f(x):f(x);
      poly([[a-L,0],[a,0],[a,za(a)],[b-P.clr,za(b-P.clr)],[b-P.clr,rear?P.h:0],[a-L,rear?P.h:0]],'--p3',off);
      poly([[a+P.clr,rear?0:P.h],[b+L,rear?0:P.h],[b+L,rear?P.h:0],[b,rear?P.h:0],[b,za(b)+(rear?-D.g:D.g)],[a+P.clr,za(a+P.clr)+(rear?-D.g:D.g)]],'--p4',off);
      // Full A butt behind the width-lane profile.
      poly([[a-L,0],[a,0],[a,P.h],[a-L,P.h]],'--p3',off);
      out.push(`<text x="${a-L}" y="${off+5}" font-size="2.5" fill="var(--ink)">${rear?'REAR lane · A above':'FRONT lane · A below'} · reversed slopes</text>`);
    }
    poly([[-D.q,D.floor],[D.q,D.floor],[D.q,P.h],[-D.q,P.h]],'--bg');
    poly([[-P.key/2,P.h*(1-P.key_depth)+P.open],[P.key/2,P.h*(1-P.key_depth)+P.open],[P.key/2,P.h+P.open],[-P.key/2,P.h+P.open]],'--p5');
    out.push('<path d="M-37,-10h10 m-3,-2 l3,2 l-3,2 M37,-10h-10 m3,-2 l-3,2 l3,2" stroke="var(--ink)" fill="none"/>');svg.innerHTML=out.join('');
  }
  const how=[
    '<b>いすか継 isuka-tsugi.</b> Described by JAANUS as a halved oblique scarf cut from opposite faces across the two width halves. 鵤継 is the traditional catalogue spelling, unverified here; the reference uses kana. This weak splice locates light members and bears compression, with no structural tension claim.',
    '<b>Chosen reading.</b> A keeps the lower front lane and upper rear lane; B fills their reversed complements. Slide A +x into B, locating both 3 × 6 shoulder stubs, then lower the square shachi. Its bottom is 55% of the stock depth below the top, never through the lower face.',
    '<b>Taking it apart.</b> Lift the key fully before withdrawing A −x. Open moves only the key; Explode shows both removal axes. The key is a straight coupon representation, without a driven taper or preload.',
    '<b>Pine and PETG.</b> Grain runs along the members. Keep the blind key floor intact and pare the two opposite faces from one marking gauge. Print both members on their outside y faces with support at the stubs, and the key on a long side. Thin pocket walls and layers at stub roots are the risks.',
    '<b>Colour.</b> Half A is Overture red PETG (--p3), B white (--p4), and the blind key green (--p5). The opposite red faces explain why a crossbill is more than one ordinary lap.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'いすか継 / Isuka-tsugi',eyebrow:'projects / shop / joinery-catalogue / isuka-tsugi',
    blurb:'Two opposite oblique width lanes, shoulder stubs, and a key that stops inside the timber.',meta:[['Index','A3-05'],['Reading','Double-faced crossbill']],how,
    public:{title:'いすか継 / Isuka-tsugi',eyebrow:'Moraine Works / joinery / isuka-tsugi',
      blurb:'Described by JAANUS as a crossbill scarf: the two width halves are cut from opposite faces and secured by a blind key.',meta:[['Reference','JAANUS · isukatsugi'],['Name','鵤継 spelling unverified']],how: howPub},
    params:P,controls:[
      {key:'w',label:'Stock width',min:20,max:28,step:1,unit:' mm',affects:'all',note:'Changes the cheek outside each shoulder stub pocket.'},
      {key:'key_depth',label:'Blind key depth fraction',min:.52,max:.65,step:.01,unit:' × stock',affects:'all',note:'Leaves the lower face intact; deeper keys reduce the floor.'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',affects:'all',note:'Sets normal oblique fit and enlarges key and stub mortises.'},
      {key:'open',label:'Withdraw key',min:0,max:24,step:1,unit:' mm',affects:'all',note:'View only: lift the key before separating the crossbill.'}
    ],derive,pieces,elevation,elevationBox:'-49 -30 98 70',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Key / pocket',P.key+' / '+(2*D.q).toFixed(2)+' mm'],
      ['Pocket wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Blind key floor',D.floor.toFixed(2)+' mm',D.floor<2?'warn':'ok'],
      ['Gross scarf face area',D.area.toFixed(0)+' mm²'],['Assembles along','A +x, then key −z',D.good?'ok':'warn']],
    parts:[{n:1,name:'half A · opposite faces',dims:'lower front / upper rear',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'half B · reversed faces',dims:'upper front / lower rear',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'blind shachi key',dims:'55% stock depth',qty:1,status:'design',tok:'--p5'}],
    view:{center:[0,0,10],span:110,theta:-.75,phi:1.05}
  });
})();
