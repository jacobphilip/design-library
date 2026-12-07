// A6-32 · Summer beam into an end girt, joists housed into its sides ✅ HABS NH-9-SALFA-1-63 (Wentworth house:
// the summer's end tenon with two pins through it) + HABS NH-8-NEWM-1-45 (Doe Garrison: summer meeting the chimney
// girt from above, joists lapped into its sides). Reading, not source-checked: the summer end is a TUSK tenon — a
// horizontal tenon at mid-depth with a full-width tusk (shoulder) below it housed 4 into the girt; pegged from the
// girt's top (one peg here; the photo shows two). Joists: dovetail in plan (A3-16 ari-kake), dropped in from above,
// staggered along the summer so the housings never face each other.
// Load −z: joist → tail bottom on the housing floor → summer → tusk bottom on the girt's lip; the flare of the
// tail stops the joist withdrawing (+y); the tenon and peg only locate and hold the girt against spreading (−x).
// Defaults: summer 20×25, girt 20×20 flush at the top; tenon 12 wide × 5 × 14 into a 20 girt (back wall 5.8,
// 4.8 above); tusk 4 deep on a 3 lip; tail 8 → 11.0 at 14°, 6 into the summer; cheeks .20, bearing faces 0.
// Explode: peg +z 0; joists +z 1; summer +x 2; girt stays. Dimension controls rebuild; `open` is view-only.
(function () {
  const A=Atlas,P={stock:20,sum_d:1.25,sum_l:2.2,girt_l:1.6,tenon_w:.6,tenon_t:.25,tenon_l:.7,tenon_z:.5,tusk_d:.2,tusk_z:.15,
    joist_w:.4,joist_d:1,joist_l:1.4,jx_a:.9,jx_b:1.5,tail_l:.3,ang:14,house:.5,peg:.15,peg_proud:.25,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const sq=(u,v,r)=>[[u-r,v-r],[u-r,v+r],[u+r,v+r],[u+r,v-r]];
  const rect=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]];
  const xy=(pts,z,Z,hole)=>{const q=A.poly(pts);if(hole)q.holes.push(A.poly(hole));return A.extrude(q,Z-z,z);};
  const xz=(pts,y,Y)=>A.extrude(A.poly(pts),Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);
  function derive(P){
    const s=P.stock,c=P.clr,D=s*P.sum_d,zg0=D-s,Lg=s*P.girt_l,Ls=s*P.sum_l;
    const tw=s*P.tenon_w,th=s*P.tenon_t,tl=s*P.tenon_l,zt=zg0+s*P.tenon_z,hd=s*P.tusk_d,zh=zg0+s*P.tusk_z;
    const p=s*P.peg,r=p/2+c,proud=s*P.peg_proud,xp=-(hd+c)-(tl-hd-c)/2;
    const jw=s*P.joist_w,jd=s*P.joist_d,Lj=s*P.joist_l,xa=s*P.jx_a,xb=s*P.jx_b,tail=s*P.tail_l,tan=Math.tan(P.ang*Math.PI/180);
    const zf=D-s*P.house,hm=jw/2+tail*tan,nF=jw/2+c,hF=nF+(tail+c)*tan,yb=s/2-tail-c;
    const overlap=Math.abs(xa-xb)<2*hF;
    return {s,c,D,zg0,Lg,Ls,tw,th,tl,zt,hd,zh,p,r,proud,xp,jw,jd,Lj,xa,xb,tail,tan,zf,hm,nF,hF,yb,
      above:D-zt-th-c,back:s-tl-c,lip:zh-zg0,relish:tl+xp-p/2,web:overlap?s-2*(tail+c):s-tail-c,
      tailH:D-zf,head:2*hm,joistBelow:zf-(D-jd),tuskH:zt-zh};
  }
  function pieces(P,D){
    const {s,c,D:d,zg0,Lg,Ls,tw,th,tl,zt,hd,zh,p,proud,xp,r,jw,jd,Lj,xa,xb,tail,zf,hm,nF,hF,yb}=D,out=[];
    const pc=(part,tag,geos,stage,explode,at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    const stay=[0,0,0],B=[-s/2-c,s/2+c],M=[-tw/2-c,tw/2+c],sumEx=[1.6*s,0,0],jEx=[0,0,1.4*s];
    // 1 girt along y: blocks either side of the band, then the pieces that miss the L-shaped mortise + tusk housing
    pc(1,'girt left',[box(-s,0,-Lg,B[0],zg0,d)],0,stay);
    pc(1,'girt right',[box(-s,0,B[1],Lg,zg0,d)],0,stay);
    pc(1,'girt back wall',[box(-s,-tl-c,B[0],B[1],zg0,d)],0,stay);
    pc(1,'girt mortise floor',[xy(rect(-tl-c,-hd-c,B[0],B[1]),zg0,zt-c,sq(xp,0,r))],0,stay);
    pc(1,'girt lip',[box(-hd-c,0,B[0],B[1],zg0,zh)],0,stay);
    const L=[[-tl-c,zt-c],[-hd-c,zt-c],[-hd-c,zt+c],[0,zt+c],[0,d],[-tl-c,d]];
    pc(1,'girt cheek -y',[xz(L,B[0],M[0])],0,stay);
    pc(1,'girt cheek +y',[xz(L,M[1],B[1])],0,stay);
    pc(1,'girt over mortise',[xy(rect(-tl-c,0,M[0],M[1]),zt+th+c,d,sq(xp,0,r))],0,stay);
    // 2 summer along x: lower body, upper body with the two dovetail housings notched out of its plan, tusk, tenon
    const up=[[0,-s/2],[xb-nF,-s/2],[xb-hF,-yb],[xb+hF,-yb],[xb+nF,-s/2],[Ls,-s/2],[Ls,s/2],
      [xa+nF,s/2],[xa+hF,yb],[xa-hF,yb],[xa-nF,s/2],[0,s/2]];
    pc(2,'summer lower',[box(0,Ls,-s/2,s/2,0,zf)],2,sumEx);
    pc(2,'summer upper',[xy(up,zf,d)],2,sumEx);
    pc(2,'summer tusk',[box(-hd,0,-s/2,s/2,zh,zt)],2,sumEx);
    pc(2,'summer tenon',[xy(rect(-tl,0,-tw/2,tw/2),zt,zt+th,sq(xp,0,r))],2,sumEx);
    // 3 joists: body outside the summer, dovetail tail (plan) dropped into the housing; +y at xa, -y at xb
    for(const [x0,sg,nm] of [[xa,1,'+y'],[xb,-1,'-y']]){
      pc(3,`joist ${nm} span`,[box(x0-jw/2,x0+jw/2,sg>0?s/2:-s/2-Lj,sg>0?s/2+Lj:-s/2,d-jd,d)],1,jEx);
      pc(3,`joist ${nm} tail`,[xy([[x0-jw/2,sg*s/2],[x0-hm,sg*(s/2-tail)],[x0+hm,sg*(s/2-tail)],[x0+jw/2,sg*s/2]],zf,d)],1,jEx);
    }
    // 4 peg: vertical through the girt's top and the tenon
    pc(4,'peg',[box(xp-p/2,xp+p/2,-p/2,p/2,zg0-proud,d+proud)],0,[0,0,1.5*s],[0,0,P.open]);
    return out;
  }
  function elevation(svg,P,D){
    const {s,c,D:d,zg0,Lg,Ls,tw,th,tl,zt,hd,zh,p,proud,xp,jw,jd,xa,zf,tail}=D,o=[];
    const poly=(a,tok,extra='')=>o.push(`<polygon points="${a.map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15" ${extra}/>`);
    const rc=(x,X,z,Z,tok,extra)=>poly(rect(x,X,z,Z),tok,extra);
    rc(-s,0,zg0,d,'--p3');                                                    // girt, sectioned at y = 0
    rc(-tl-c,0,zt-c,zt+th+c,'--panel2');rc(-hd-c,0,zh,zt+c,'--panel2');               // the mortise and the tusk housing
    rc(0,Ls,0,d,'--p4');rc(-hd,0,zh,zt,'--p4');rc(-tl,0,zt,zt+th,'--p4');     // summer body, tusk, tenon
    rc(xa-jw/2,xa+jw/2,d-jd,d,'--p5','opacity=".45" stroke-dasharray="1 .6"');// joist +y, behind the section plane
    rc(xa-jw/2,xa+jw/2,zf,d,'--p5','opacity=".7"');
    rc(xp-p/2,xp+p/2,zg0-proud,d+proud,'--p6');
    o.push(`<path d="M${(Ls/2).toFixed(1)},${-d-10}v8m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<path d="M${(-hd/2).toFixed(1)},${-zt}v${(zt-zh-1).toFixed(1)}m-1.5,-2.5l1.5,2.5 1.5,-2.5" stroke="var(--ink)" fill="none" stroke-width=".25"/>`);
    o.push(`<text x="${-s}" y="${proud+6}" font-size="3">Section at the summer’s centreline: floor load ↓ summer → tusk on the girt’s lip. Joist (dashed) sits behind the plane, its tail on the housing floor.</text>`);
    svg.setAttribute('viewBox',`${-s-4} ${-d-14} ${Ls+s+10} ${d+proud+26}`);svg.innerHTML=o.join('');
  }
  const src='https://commons.wikimedia.org/wiki/File:Historic_American_Buildings_Survey_R.A._Waugh,_Photographer_October_1936_TENON_and_PINS_on_WEST_END_of_EAST_SUMMER_BEAM_-_Colonel_Paul_Wentworth_House,_Dover_Street_(moved_to_MA,_HABS_NH,9-SALFA,1-63.tif',
    src2='https://commons.wikimedia.org/wiki/File:Historic_American_Buildings_Survey_L._C._Durette,_Photographer_INTERSECTION_OF_SUMMER_BEAM_and_CHIMNEY_GIRT_-2,_ATTIC_FLOOR_-_Doe_Garrison,_Lamprey_River_and_Great_Bay,_Newmarket,_HABS_NH,8-NEWM,1-45.tif';
  Atlas.run({title:'Summer beam',eyebrow:'design-library / joinery / summer-beam',
    blurb:'The heavy central floor beam of a timber-framed house: its end tusk-tenoned and pegged into the end girt, the floor joists dovetailed into its sides from above. The floor hangs on it and the room below needs no post.',
    meta:[['Index','A6-32'],['Reference','✅ HABS NH-9-SALFA-1-63; NH-8-NEWM-1-45 (photographs)'],['Interfaces','tusk tenon + peg into the girt; two dovetail housings (A3-16)']],
    how:['The joists’ load goes down each tail onto the housing floor in the summer, along the summer, and out through the tusk — the full-width shoulder under the tenon — onto the lip the girt keeps below its housing. The tenon itself only locates; the peg holds the girt from spreading away and keeps the frame together while it is raised.',
      'A dovetail housing (蟻掛 ari-kake, A3-16) holds each joist: the tail is wider inside the summer than at its face, so the joist cannot be pulled out sideways, and it drops in from above once the summer is in. The two joists are staggered along the summer so the housings never face each other and thin its web.',
      '<a href="'+src+'">HABS NH-9-SALFA-1-63</a> photographs the Wentworth house summer’s end tenon with two pins through it; <a href="'+src2+'">HABS NH-8-NEWM-1-45</a> shows a summer meeting its chimney girt from above with joists let into its sides. The tusk below the tenon is the standard reading of the joint, not measured from either photograph, and one peg is drawn where the photo shows two.',
      'Explode is the raising reversed: the peg lifts out, the joists lift out of their housings, then the summer slides out of the girt along its tenon. Nothing passes through anything at any stage.',
      'GAP: no 8x timber is recorded — a house-scale version is a purchase; this coupon is the point. Cut the housing floor and the girt’s lip square and flat: those two faces carry the floor, the peg does not.',
      'Girt --p3 Overture red PETG; summer --p4 Overture white; joists --p5 Overture green; peg --p6 Anycubic translucent grey. Print the girt and summer on a side, the joists on their top face so the tails are across layers, the peg lengthwise. The 3 mm lip under the tusk housing is the thin spot.'],
    public:{title:'Summer beam',eyebrow:'Moraine Works / joinery / Summer beam',
      blurb:'The heavy central beam of a timber-framed floor: tusk-tenoned and pegged into the end girt, with the joists dovetailed into its sides from above so the room below needs no post.',
      meta:[['Reference','✅ Historic American Buildings Survey photographs NH-9-SALFA-1-63 and NH-8-NEWM-1-45'],['Interfaces','tusk tenon and peg into the girt; two dovetail housings']],
      how:['The joists carry the floor to the summer; the summer carries it to the girts at each end. Each joist end is dovetailed in plan and dropped into a housing cut from the summer’s top: the tail bears on the housing floor and its flare keeps the joist from pulling out.',
        'At the summer’s end a horizontal tenon enters the girt at mid-depth with a full-width shoulder — the tusk — housed below it. The tusk bears on the girt; the tenon locates; a peg driven from the girt’s top holds the two together.',
        '<a href="'+src+'">A Historic American Buildings Survey photograph</a> of the Wentworth house shows the summer’s end tenon with two pins through it; <a href="'+src2+'">another</a> shows a summer meeting its chimney girt with joists let into its sides. The tusk is the standard reading of the joint rather than a measurement from the photographs; one peg is drawn where the photograph shows two.',
        'The joists are staggered along the summer so their housings never face each other. Explode reverses the raising: peg out, joists lifted from their housings, then the summer slid out of the girt along its tenon.',
        'Print the girt and summer on a side, the joists on their top face, the peg lengthwise. Colours separate the four roles; no structural sizing is implied.']},
    params:P,controls:[
      {key:'stock',label:'Girt section',min:15,max:40,step:.5,unit:' mm',note:'Scales every member; the summer is 1.25× as deep.',affects:'all'},
      {key:'ang',label:'Dovetail angle',min:8,max:20,step:1,unit:'°',note:'Flare of the joist tails in plan; more holds harder and leaves less summer beside the housing.',affects:'all'},
      {key:'tail_l',label:'Housing depth / section',min:.2,max:.4,step:.05,note:'How far the tail reaches into the summer.',affects:'all'},
      {key:'house',label:'Housing floor / section',min:.3,max:.6,step:.05,note:'How far down from the top the housing is cut; the tail is this tall.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Tenon and tail cheek gaps and the peg bore; bearing faces touch at zero.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:5,step:.5,unit:' mm',note:'View only; the timbers stay seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-24 -39 74 56',
    readouts:(P,D)=>[['Cheek gap per face',P.clr.toFixed(2)+' mm','ok'],['Girt over the mortise',D.above.toFixed(1)+' mm',D.above<2?'warn':'ok'],
      ['Girt behind the tenon',D.back.toFixed(1)+' mm',D.back<2?'warn':'ok'],['Lip under the tusk',D.lip.toFixed(1)+' mm',D.lip<2?'warn':'ok'],
      ['Tenon relish past the peg',D.relish.toFixed(1)+' mm',D.relish<2?'warn':'ok'],['Summer web beside housings',D.web.toFixed(1)+' mm',D.web<3?'warn':'ok'],
      ['Tail neck → head',D.jw.toFixed(1)+' → '+D.head.toFixed(1)+' mm, '+D.tailH.toFixed(1)+' tall','ok'],
      ['Assembly order','girt · summer → mortise · peg ↓ · joists ↓']],
    works:{touch:[['summer tusk','girt lip'],['summer lower','girt lip'],['summer upper','girt over mortise'],['summer tenon','girt over mortise'],
      ['joist +y tail','summer lower'],['joist -y tail','summer lower'],['joist +y tail','summer upper'],['joist -y tail','summer upper'],
      ['peg','summer tenon'],['peg','girt over mortise'],['peg','girt mortise floor']]},
    parts:[{n:1,name:'end girt',tok:'--p3',qty:1,status:'design'},{n:2,name:'summer beam',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'joists',tok:'--p5',qty:2,status:'design'},{n:4,name:'peg',tok:'--p6',qty:1,status:'design'}],
    view:(P,D)=>({center:[(D.Ls-D.s)/2,0,D.D/2+D.s*.4],span:.7*Math.hypot(D.Ls+D.s,2*D.Lg,D.D+2.5*D.s),theta:-2.35,phi:1.0})
  });
})();
