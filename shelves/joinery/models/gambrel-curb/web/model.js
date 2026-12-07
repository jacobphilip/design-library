// A6-33 · Gambrel curb — where a gambrel roof breaks from its steep lower slope to its shallow upper one ☑ standard vocabulary;
// ⬜ no photograph of this joint yet (2026-09-25: the one first cited, HABS NJ-19-MOGU.V-2-12, shows the Dutch break — now A6-34). Reading,
// it: the lower rafter's head is cut LEVEL and carries a curb tie (the ceiling beam at the break) on a stub tenon, pegged across; a
// curb plate lies along the roof on the tie's end; the upper rafter's foot is cut level and seats on the plate, its underside
// passing the plate's inner top corner. The tie's end, the plate's outer face and the upper rafter's tail are cut to the LOWER roof
// plane, so the boards run over them to the break. The same section as the framed-house kit's gambrel (assemblies/kit, roofOf).
// Load −z: upper rafter → its level seat on the plate → the plate on the tie → the tie on the rafter's level head → down the lower
// rafter. The upper rafters' outward push at the break goes plate → tie, and the tie, running across to the far side, holds it.
// Defaults: rafters 8 × 12, tie 8 × 9, plate 9 × 6; lower 10.4/12, upper 3.3/12 (the Wanton-Hunter House's traced section); tenon
// 8 × 3 × 6 into the tie; peg 3; every bearing face 0.20 apart. Explode: upper rafter +z 0; plate +z 1; peg +y 2; tie +z 3; the
// lower rafter stays. Pitch, depth and clearance controls rebuild the geometry.
(function () {
  const A=Atlas,P={rt:8,rh:12,kh:9,cw:9,ch:6,lo:10.4,up:3.3,tl:6,tw:3,peg:3,plen:30,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>.01?o:null;}
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],sq=(x,z,r)=>rect(x-r,x+r,z-r,z+r);
  const band=(o,u,n,s0,s1,t)=>ccw([[o[0]+u[0]*s0,o[1]+u[1]*s0],[o[0]+u[0]*s1,o[1]+u[1]*s1],[o[0]+u[0]*s1+n[0]*t,o[1]+u[1]*s1+n[1]*t],[o[0]+u[0]*s0+n[0]*t,o[1]+u[1]*s0+n[1]*t]]);
  const xz=(pts,y,Y,hole)=>{const q=A.poly(ccw(pts));if(hole)q.holes.push(A.poly(ccw(hole)));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x runs OUT toward the wall, z up; the outer surface breaks at the origin. Z1: lower roof plane (z = −t1·x), Z2: upper (z = −t2·x).
  function derive(P){const c=P.clr,t1=P.lo/12,t2=P.up/12,co1=Math.cos(Math.atan(t1)),si1=Math.sin(Math.atan(t1)),co2=Math.cos(Math.atan(t2)),si2=Math.sin(Math.atan(t2));
    const e1=P.rh/co1,e2=P.rh/co2,xB=(e2-P.cw*t2)/(t1-t2),xc=xB,zct=-t1*xc,zcb=zct-P.ch,zkt=zcb-c,zkb=zkt-P.kh,zh=zkb-c;
    const xh0=-(zh+e1)/t1,xh1=-zh/t1,xm=(xh0+xh1)/2,tlx=Math.min(P.tw*2.6,(xh1-xh0)*.6),zp=zkb+P.tl/2+c/2;   // head cut from the underside to the top plane
    const xin=xc-P.cw-28,xout=xc+42;
    const low=clip(clip(band([xout,-t1*xout-e1],[-co1,si1],[si1,co1],0,(xout-xin)/co1,P.rh),1,0,xout),0,1,zh);
    const tie=clip(rect(xin+10,xout,zkb,zkt),t1,1,0),plate=[[xc-P.cw,zcb],[xc+P.ch/t1,zcb],[xc,zct],[xc-P.cw,zct]];
    const upp=clip(clip(clip(band([xc-P.cw,zct],[-co2,si2],[si2,co2],-(P.cw+P.rh+20)/co2,(xc-P.cw-xin+12)/co2,P.rh),0,-1,-(zct+c)),t1,1,0),-1,0,-(xin-12));
    return {c,t1,t2,e1,e2,xB,xc,zct,zcb,zkt,zkb,zh,xh0,xh1,xm,tlx,zp,xin,xout,low,tie,plate,upp,ten:rect(xm-tlx/2,xm+tlx/2,zh,zkb+P.tl),
      breakAbove:-zct,headW:xh1-xh0,relish:P.tl-(zp-zkb)-P.peg/2,ok:xB>0&&t1>t2&&!!upp};}
  function pieces(P,D){const {c,zkb,xm,tlx,zp,low,tie,plate,upp,ten}=D,rt=P.rt,y0=-rt/2,y1=rt/2,tw=P.tw,out=[];
    const pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // 1 lower rafter: the band under Z1, a plumb cut at its lower end, the head cut level under the tie; a stub tenon up into the tie
    const ph=sq(xm,zp,P.peg/2+c);
    pc(1,'lower rafter',[xz(low,y0,y1)],0,[0,0,0]);
    pc(1,'lower rafter stub tenon',[xz(ten,-tw/2,tw/2,ph)],0,[0,0,0]);
    // 2 curb tie: across from the plumb cut at its inner end to the lower plane; the mortise from below misses the tenon, the cheeks bored for the peg
    const mo=[xm-tlx/2-c,xm+tlx/2+c,zkb+P.tl+c];
    const mid=clip(tie,1,0,mo[0]),mid2=clip(tie,-1,0,-mo[1]),top=clip(clip(clip(tie,-1,0,-mo[0]),1,0,mo[1]),0,-1,-mo[2]);
    pc(2,'curb tie cheek -y',[xz(tie,y0,-tw/2-c,ph)],3,[0,0,2.2*P.rh]);
    pc(2,'curb tie cheek +y',[xz(tie,tw/2+c,y1,ph)],3,[0,0,2.2*P.rh]);
    pc(2,'curb tie over the mortise',[mid,mid2,top].filter(Boolean).map(q=>xz(q,-tw/2-c,tw/2+c)),3,[0,0,2.2*P.rh]);
    // 3 curb plate along the roof, its outer face on the lower plane
    pc(3,'curb plate',[xz(plate,-P.plen/2,P.plen/2)],1,[0,0,2.2*P.rh]);
    // 4 upper rafter: underside through the plate's inner top corner, seat level on the plate, tail cut to the lower plane, plumb cut inboard
    pc(4,'upper rafter',[xz(upp,y0,y1)],0,[0,0,3*P.rh]);
    // 5 peg: across through the tie's cheeks and the tenon
    pc(5,'peg',[box(xm-P.peg/2,xm+P.peg/2,y0-2,y1+2,zp-P.peg/2,zp+P.peg/2)],2,[0,2*rt,0]);
    return out;}
  function elevation(svg,P,D){const {xc,zct,zkb,xm,zp,xin,xout,low,tie,plate,upp,ten}=D,o=[];
    const poly=(a,tok,x='')=>{if(a)o.push(`<polygon points="${a.map(([u,z])=>`${u.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15" ${x}/>`);};
    poly(low,'--p3');poly(tie,'--p4');poly(ten,'--p3','opacity=".8"');poly(plate,'--p5');poly(upp,'--p6');poly(sq(xm,zp,P.peg/2),'--p1');
    o.push(`<path d="M${(xc-P.cw/2).toFixed(1)},${(-zct-16).toFixed(1)}v9m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${(xin-14).toFixed(1)}" y="${(-zkb+26).toFixed(1)}" font-size="3.2">Load ↓ upper rafter → plate → tie → lower rafter’s level head</text>`);
    const lo=Math.max(...low.map(p=>-p[1]));svg.setAttribute('viewBox',`${(xin-16).toFixed(1)} ${(-zct-30).toFixed(1)} ${(xout-xin+22).toFixed(1)} ${(lo+zct+44).toFixed(1)}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Gambrel curb',eyebrow:'design-library / joinery / gambrel-curb',
    blurb:'The break of a gambrel roof: the steep lower rafters cut level at their heads and carrying a tie across, a curb plate along the roof on the tie’s end, and the shallow upper rafters seated on the plate. Every bearing face is level; the tie holds the break together.',
    meta:[['Index','A6-33'],['Reference','☑ standard vocabulary; the slopes from the Wanton-Hunter section (HABS RI-7 sheet 7); no photograph of the joint yet'],['Interfaces','stub tenon and peg into the tie; plate on the tie; level seat on the plate']],
    how:['A gambrel is two roofs one above the other. The lower rafters stand on the wall plates like any rafter, steep; the upper rafters are shallow and meet at the ridge. Where they change, something has to take the upper rafters’ weight and their outward push: here a curb tie runs across the house on the lower rafters’ heads — it is also the ceiling beam of the room below — and a curb plate runs along the roof on the tie’s end for the upper rafters to sit on.',
      'Going together: the lower rafter’s head is cut level with a stub tenon standing up from it; the tie drops over the tenon and a peg goes through both; the curb plate is laid along the tie’s end; the upper rafter’s foot, cut level, is set down on the plate. The tie’s end, the plate’s outer face and the upper rafter’s tail are all cut to the lower roof’s plane, so the boards run straight over them to the break.',
      'What to watch: the level cuts carry the roof, so cut them square and flat. The upper rafters push the plate outward; the plate passes that to the tie, and the tie — running right across to the other side — is in tension, so its end joints matter more than its size. No photograph of this joint is on file yet. The one first cited here, of the Foster-Armstrong attic, turned out to show the Dutch way — the rafters butted over a purlin on posts — which is A6-34; this row stays the New England reading, not measured from a picture.',
      'Explode is the raising reversed: the upper rafter lifts off, then the curb plate, the peg slides out along the roof, and the tie lifts off the tenon. The lower rafter stays.',
      'GAP: nothing at house scale is recorded — the coupon is the point. The 3 mm tenon is the thin spot; print it standing, not lying.',
      'Lower rafter --p3 Overture red PETG; curb tie --p4 Overture white; curb plate --p5 Overture green; upper rafter --p6 Anycubic translucent clear; peg --p1 Anycubic translucent purple. Print the rafters and tie on a side, the plate on its bevel’s back, the peg lengthwise.'],
    public:{title:'Gambrel curb',eyebrow:'Moraine Works / joinery / Gambrel curb',
      blurb:'The break of a gambrel roof: the steep lower rafters carry a tie across on their level-cut heads, a curb plate runs along the roof on the tie’s end, and the shallow upper rafters seat on the plate.',
      meta:[['Reference','☑ standard framing vocabulary; slopes from Historic American Buildings Survey RI-7'],['Interfaces','stub tenon and peg into the tie; plate on the tie; level seat on the plate']],
      how:['A gambrel roof has a steep lower slope and a shallow upper one. At the break, a curb tie runs across the building on the lower rafters’ level-cut heads, doubling as the ceiling beam below; a curb plate runs along the roof on the tie’s end; the upper rafters seat on the plate and meet at the ridge.',
        'The lower rafter’s stub tenon rises into a mortise in the tie’s underside and a peg crosses both. The tie’s end, the plate’s outer face and the upper rafter’s tail are cut to the lower slope’s plane so the roof boards run over them without a step.',
        'Load comes down through level faces: the upper rafter on the plate, the plate on the tie, the tie on the lower rafter’s head. The upper rafters’ outward push at the break passes from the plate to the tie, which crosses to the other side and holds it in tension.',
        'No photograph of this joint is on file. The arrangement is the standard reading of a New England curb; the Dutch way of framing the same break, on a purlin carried by posts, is its own entry.',
        'Explode reverses the raising: upper rafter, curb plate, peg, then the tie off its tenon. Print the rafters and tie on a side, the plate on the back of its bevel, the peg lengthwise.']},
    params:P,controls:[
      {key:'lo',label:'Lower slope',min:8,max:16,step:.2,unit:'/12',note:'Rebuilds. Steeper lowers the curb against the break; the upper rafter’s tail grows.',affects:'all'},
      {key:'up',label:'Upper slope',min:2,max:6,step:.1,unit:'/12',note:'Rebuilds. Must stay well under the lower slope, or there is no break.',affects:'all'},
      {key:'kh',label:'Tie depth',min:6,max:14,step:.5,unit:' mm',note:'Rebuilds. A deeper tie drops the lower rafter’s head cut.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every bearing face, the tenon’s cheeks and the peg bore.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-40 -40 110 90',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Curb plate under the break',D.breakAbove.toFixed(1)+' mm to the roof surface',D.ok?'ok':'warn'],
      ['Lower rafter’s level head',D.headW.toFixed(1)+' mm wide under the tie',D.headW<P.cw?'warn':'ok'],['Tenon relish over the peg',D.relish.toFixed(1)+' mm',D.relish<1?'warn':'ok'],
      ['Assembly order','lower rafter · tie ↓ onto the tenon · peg → · plate ↓ · upper rafter ↓']],
    works:{touch:[['curb tie cheek -y','lower rafter'],['curb tie over the mortise','lower rafter stub tenon'],['curb plate','curb tie cheek -y'],['upper rafter','curb plate'],
      ['peg','lower rafter stub tenon'],['peg','curb tie cheek -y'],['lower rafter stub tenon','lower rafter']]},
    parts:[{n:1,name:'lower rafter',tok:'--p3',qty:1,status:'design'},{n:2,name:'curb tie',tok:'--p4',qty:1,status:'design'},{n:3,name:'curb plate',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'upper rafter',tok:'--p6',qty:1,status:'design'},{n:5,name:'peg',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[(D.xin+D.xout)/2-6,0,D.zkb+6],span:1.15*(D.xout-D.xin),theta:-1.95,phi:1.3})
  });
})();
