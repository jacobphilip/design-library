// M64 — 竿車知継 sao-shachi-tsugi; INDEX A3-10 (sao family, not the round variant); no seed.
// JAANUS: "A straight drop-rod joint with keys"; "Haunched mortises are cut in both male and female sections".
// Reading: 8 × 8 × 40 rod drops −z into an open channel; two square shachi enter +y.
// Shoulder stubs extend 3 mm sideways, 6 high, for the first 3 mm of the rod.
// Downward load meets channel floor; ±x pull meets cross-key walls; keys restrain uplift.
// Defaults: rod 8 / channel 8.40; keys 4 / slots 4.40; floor and end gaps .20.
// 4 mm keys through 8 mm rod leave 1.80 mm ligaments: warned, not hidden.
(function () {
  const A=Atlas,P={len:60,w:20,h:20,rod:8,rod_l:40,key:4,key_x:[12,28],proud:4,
    stub_l:3,stub_w:3,stub_h:6,clr:.20,open:0};
  function derive(P) {
    const bottom=P.h-P.rod,kz=P.h-P.rod/2,q=P.key/2+P.clr,channel=P.rod/2+P.clr;
    const wall=P.w/2-channel-P.stub_w,ligament=(P.rod-P.key)/2-P.clr,floor=bottom-P.clr;
    return {bottom,kz,q,channel,wall,ligament,floor,area:P.rod*P.rod_l,good:Math.min(wall,ligament,floor)>=2};
  }
  function pieces(P,D) {
    const aa=[A.cube(P.len-P.rod_l,P.w,P.h,-(P.len-P.rod_l),-P.w/2,0)],bb=[],c=P.clr;
    const xs=[0,...P.key_x.flatMap(x=>[x-D.q,x+D.q]),P.rod_l];
    for(let i=0;i<xs.length-1;i++) {
      const x0=xs[i],x1=xs[i+1],hole=P.key_x.some(x=>Math.abs((x0+x1)/2-x)<D.q);
      if(hole) {
        aa.push(A.cube(x1-x0,P.rod,D.kz-D.q-D.bottom,x0,-P.rod/2,D.bottom));
        aa.push(A.cube(x1-x0,P.rod,P.h-D.kz-D.q,x0,-P.rod/2,D.kz+D.q));
      } else aa.push(A.cube(x1-x0,P.rod,P.rod,x0,-P.rod/2,D.bottom));
    }
    for(const side of [-1,1])aa.push(A.cube(P.stub_l,P.stub_w,P.stub_h,0,side<0?-P.rod/2-P.stub_w:P.rod/2,P.h-P.stub_h));
    bb.push(A.cube(P.rod_l,P.w,D.floor,c,-P.w/2,0));
    bb.push(A.cube(P.len-P.rod_l-c,P.w,P.h,P.rod_l+c,-P.w/2,0));
    const bx=[c,P.stub_l+c,...P.key_x.flatMap(x=>[x-D.q,x+D.q]),P.rod_l+c];
    for(let i=0;i<bx.length-1;i++)for(const side of [-1,1]) {
      const x0=bx[i],x1=bx[i+1],hole=P.key_x.some(x=>Math.abs((x0+x1)/2-x)<D.q),stub=x1<=P.stub_l+c;
      const cheek=(inner,z0,z1)=>bb.push(A.cube(x1-x0,P.w/2-inner,z1-z0,x0,side<0?-P.w/2:inner,z0));
      if(stub) {
        cheek(D.channel,D.floor,P.h-P.stub_h-c);cheek(D.channel+P.stub_w,P.h-P.stub_h-c,P.h);
      } else if(hole) {
        cheek(D.channel,D.floor,D.kz-D.q);cheek(D.channel,D.kz+D.q,P.h);
      } else cheek(D.channel,D.floor,P.h);
    }
    return [{part:1, stage: 1,tag:'rod and shoulder stubs',geos:aa,at:[0,0,0], explode:[0,0,P.h*2]},
      {part:2, stage: 1,tag:'open saomichi channel',geos:bb,at:[0,0,0], explode:[0,0,0]},
      ...P.key_x.map(x=>({part:3, stage: 0,tag:'shachi '+x,
        geos:[A.cube(P.key,P.w+2*P.proud,P.key,x-P.key/2,-P.w/2-P.proud,D.kz-P.key/2)],
        at:[0,-P.open,0],explode:[0,-3*P.w,0]}))];
  }
  function elevation(svg,P,D) {
    const out=[],rect=(x,z,w,h,t)=>out.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-(P.len-P.rod_l)-5} ${-P.h-12} ${2*P.len-P.rod_l+10} ${P.h+27}`);
    rect(-(P.len-P.rod_l),0,P.len-P.rod_l,P.h,'--p3');
    rect(P.clr,0,P.rod_l,P.h-P.rod-P.clr,'--p4');rect(P.rod_l+P.clr,0,P.len-P.rod_l-P.clr,P.h,'--p4');
    rect(0,D.bottom,P.rod_l,P.rod,'--p3');
    for(const x of P.key_x) {
      rect(x-D.q,D.kz-D.q,2*D.q,2*D.q,'--bg');
      if(P.open<P.w+P.proud)rect(x-P.key/2,D.kz-P.key/2,P.key,P.key,'--p5');
    }
    out.push('<path d="M20,-30v8 m-2,-3 l2,3 l2,-3 M-17,-10h10 m-3,-2 l3,2 l-3,2" stroke="var(--ink)" fill="none"/>');
    out.push('<text x="-18" y="10" font-size="2.5" fill="var(--ink)">XZ CENTRE · rod ↓ onto floor · keys run through y</text>');svg.innerHTML=out.join('');
  }
  const how=[
    '<b>竿車知継 sao-shachi-tsugi.</b> Described by JAANUS as a straight drop-rod joint with keys and haunched slots in both members. The long rod rests on the channel floor; cross keys resist withdrawal and uplift. This is the keyed straight variant, not a round pole splice.',
    '<b>Assembly.</b> Lower A −z into the open saomichi, including the two short shoulder stubs. Slide the two square key stand-ins +y through both cheeks and the rod. Open withdraws keys −y. Remove them before lifting A; Explode shows both removal axes together.',
    '<b>Fit.</b> The channel and key openings grow on both faces with clearance. Square keys show the shared slots without simulating a tapered key’s preload. At the specified 8 mm rod and 4 mm key, the 1.8 mm ligaments warn: enlarge the rod for a less fragile coupon.',
    '<b>Pine and PETG.</b> Grain runs along the rod. Cut keys across both members from matching marks, keeping their floors level. Print A on an outside y face with support at the shoulders, B bottom down, and keys on their long sides. Layers around the pierced rod are the weak link.',
    '<b>Colour.</b> Overture red PETG (--p3) is the rod member, white (--p4) the receiving channel, and green (--p5) both cross keys. Green through both colours shows how the lock works.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'竿車知継 / Sao-shachi-tsugi',eyebrow:'projects / shop / joinery-catalogue / sao-shachi-tsugi',
    blurb:'A long square rod drops into an open channel, then two cross keys lock both members.',meta:[['Index','A3-10 · sao family'],['Coupon','8 × 8 × 40 rod']],how,
    public:{title:'竿車知継 / Sao-shachi-tsugi',eyebrow:'Moraine Works / joinery / sao-shachi-tsugi',
      blurb:'Described by JAANUS as a drop-rod joint with keys: a slender tongue rests in a channel and two keys pass through both timbers.',meta:[['Reference','JAANUS · saoshachitsugi'],['Variant','Straight keyed rod']],how: howPub},
    params:P,controls:[
      {key:'rod',label:'Rod section',min:8,max:10,step:.5,unit:' mm',affects:'all',note:'Larger rod leaves more material above and below the cross slots.'},
      {key:'w',label:'Stock width',min:20,max:28,step:1,unit:' mm',affects:'all',note:'Sets the channel cheeks outside the shoulder stubs.'},
      {key:'key',label:'Key section',min:3,max:5,step:.5,unit:' mm',affects:'all',note:'Larger keys reduce the rod ligaments; less than 2 mm warns.'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',affects:'all',note:'Channel, shoulder pockets and shared key slots follow this allowance.'},
      {key:'open',label:'Withdraw keys',min:0,max:32,step:1,unit:' mm',affects:'all',note:'View only: move both keys toward −y.'}
    ],derive,pieces,elevation,elevationBox:'-25 -32 90 47',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Rod / channel',P.rod+' / '+(2*D.channel).toFixed(2)+' mm'],
      ['Pierced rod ligament',D.ligament.toFixed(2)+' mm',D.ligament<2?'warn':'ok'],['Shoulder cheek',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],
      ['Channel floor',D.floor.toFixed(2)+' mm',D.floor<2?'warn':'ok'],['Rod seat area',D.area.toFixed(0)+' mm²'],['Assembles along','A −z; keys +y',D.good?'ok':'warn']],
    parts:[{n:1,name:'half A · rod tenon',dims:'shoulder stubs and two slots',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'half B · saomichi',dims:'open-top channel',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'shachi keys',dims:'square slot stand-ins',qty:2,status:'design',tok:'--p5'}],
    view:{center:[20,0,10],span:100,theta:-.75,phi:1.05}
  });
})();
