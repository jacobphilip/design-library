// M21 watari-ago — INDEX A3-18 / A4-14; no seed; mm, Z up.
// JAANUS: "shallow notches are cut on each side of the lower beam"
// "leaving an uncut section in the center of the beam."
// Right-angle crossing chosen from the source's conflicting 90°/45° description.
// Lower side rebates retain an 8 mm full-height central ago; upper stepped dado
// receives it with a retained upper bridge. No full-width half-lap.
// Load −z meets the two side seats and cog crown; shoulders stop in-plane slip.
// Stock 20×20, side cut 6, centre 8; .20 mating gaps. B inserts −z, withdraws +z.
(function () {
  const A=Atlas, P={len:80,w:20,t:20,cog:6,centre:8,clr:.20,open:0};
  function derive(P) {
    const c=P.clr, n=P.w+2*c, a=P.centre/2, seat=P.t-P.cog;
    return {n,a,seat,lift:seat+c,roof:P.t-P.cog-c,
      cheek:(P.w-P.centre)/2,horn:(P.len-n)/2,
      good:P.centre>=6&&P.centre<P.w-4&&P.cog<P.t-2&&P.len>n+4};
  }
  function pieces(P,D) {
    const {n,a,seat}=D,w=P.w,L=P.len,c=P.clr;
    const aa=[A.cube((L-n)/2,w,P.t,-L/2,-w/2,0),A.cube((L-n)/2,w,P.t,n/2,-w/2,0),
      A.cube(n,w,seat,-n/2,-w/2,0),A.cube(n,2*a,P.cog,-n/2,-a,seat)];
    // The upper dado has side seats and a deeper central relief over A's uncut ago.
    const bb=[A.cube(w,(L-n)/2,P.t,-w/2,-L/2,0),A.cube(w,(L-n)/2,P.t,-w/2,n/2,0),
      A.cube(w,n,P.t-P.cog,-w/2,-n/2,P.cog),
      A.cube(w,n/2-a-c,P.cog,-w/2,-n/2,0),A.cube(w,n/2-a-c,P.cog,-w/2,a+c,0)];
    return [{part:1,tag:'A · side rebates and uncut ago',geos:aa,at:[0,0,0],stage:0,explode:[0,0,0]},
      {part:2,tag:'B · receiving underside dado',geos:bb,at:[0,0,D.lift+P.open],stage:0,explode:[0,0,P.t*2]}];
  }
  function elevation(svg,P,D) {
    const o=[],r=(y,z,w,h,t)=>o.push(`<rect x="${y}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`),z=D.lift+P.open;
    svg.setAttribute('viewBox',`${-P.len/2-5} ${-z-P.t-12} ${P.len+10} ${z+P.t+24}`);
    r(-P.w/2,0,P.w,D.seat,'--p3');r(-D.a,D.seat,P.centre,P.cog,'--p3');
    r(-P.len/2,z,(P.len-D.n)/2,P.t,'--p4');r(D.n/2,z,(P.len-D.n)/2,P.t,'--p4');
    r(-D.n/2,z+P.cog,D.n,P.t-P.cog,'--p4');
    r(-D.n/2,z,D.n/2-D.a-P.clr,P.cog,'--p4');r(D.a+P.clr,z,D.n/2-D.a-P.clr,P.cog,'--p4');
    o.push(`<path d="M0,${-z-P.t-9}v7 m-2,-3 l2,3 l2,-3" stroke="var(--ink)" fill="none"/>`);
    o.push('<text x="-38" y="8" font-size="2.6" fill="var(--ink)">YZ through crossing · ↓ load · uncut central ago</text>');svg.innerHTML=o.join('');
  }
  const how=[
    '<b>Cogged crossing.</b> 渡腮, watari-ago, described by JAANUS: side notches leave the lower beam’s central ago uncut. The upper underside is relieved around that cog. This right-angle coupon retains both horns and uses 20 mm square members.',
    '<b>Load path.</b> Downward load meets the side seats and cog crown after the display gap closes. The notch shoulders locate the crossing in plan. It can lift apart; these shapes alone do not establish a structural capacity.',
    '<b>Assembly.</b> A has upper side rebates; B has the receiving underside dado. Lower B along −z. Explode and Open lift B straight up, exposing the retained centre rather than a full-width half-lap floor.',
    '<b>Pine and PETG.</b> Grain follows each beam. Preserve at least 6 mm at the central cog and avoid splitting the short shoulders. Print A bottom down and B top down so the cuts face upward; watch elephant foot at the side seats.',
    '<b>Colour.</b> Lower A (--p3) is Overture red PETG; upper B (--p4) white. The two colours show which shoulders bear and which central wood remains.'
  ];
  const howPub=how.map(h=>h.startsWith('<b>Colour.')?'<b>Colour.</b> Lower beam and upper beam have different colours, exposing the central cog and its receiving dado.':h);
  Atlas.run({title:'渡腮 / Watari-ago',eyebrow:'projects / shop / joinery-catalogue / watari-ago',
    blurb:'A cogged crossing with side seats and an uncut central ago.',meta:[['Index','A3-18 / A4-14'],['Stock','20 × 20 × 80']],how,
    public:{title:'渡腮 / Watari-ago',eyebrow:'Moraine Works / joinery / watari-ago',blurb:'Two crossing beams locate around a retained central cog. Lift the upper beam to see the side rebates.',meta:[['Reference','JAANUS · watariago'],['Assembly','Upper beam lowers −z']],how:howPub},
    params:P,controls:[
      {key:'len',label:'Beam length',min:50,max:100,step:1,affects:'all',note:'Length beyond both sides of the crossing.'},
      {key:'w',label:'Stock width',min:12,max:36,step:1,affects:'all',note:'Width of both beams; side seats flank the retained central ago.'},
      {key:'t',label:'Stock thickness',min:12,max:28,step:1,affects:'all',note:'Thickness of both members; side-notch depth stays independent.'},
      {key:'centre',label:'Retained central ago',min:6,max:12,step:1,affects:'all',note:'Uncut lower centre; its receiver follows with clearance.'},
      {key:'cog',label:'Side notch depth',min:4,max:8,step:.5,affects:'all',note:'Depth of the shallow side seats and upper receiving cut.'},
      {key:'clr',label:'Clearance per face',min:0,max:.6,step:.05,affects:'all',note:'Side, crown and seat gaps; zero gives touching faces.'},
      {key:'open',label:'Lift B — view only',min:0,max:40,step:1,affects:'all',note:'Withdraws the upper beam along +z.'}],
    derive,pieces,elevation,elevationBox:'-45 -50 90 65',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Retained centre',P.centre+' mm',D.good?'ok':'warn'],
      ['Side seat width',D.cheek.toFixed(2)+' mm',D.cheek<2?'warn':'ok'],['Upper bridge thickness',(P.t-P.cog).toFixed(2)+' mm','ok'],
      ['Horn',D.horn.toFixed(2)+' mm',D.horn<2?'warn':'ok'],['Assembles along','B −z onto A','ok']],
    parts:[{n:1,name:'lower A · upper side rebates',qty:1,status:'design',tok:'--p3'},{n:2,name:'upper B · underside dado',qty:1,status:'design',tok:'--p4'}],
    view:{center:[0,0,17],span:125,theta:-.85,phi:.95}
  });
})();
