// A6-29 · Log joist on a girder ✅ HABS PA-1259 Michael Barn, sheet 13 (Construction details B,
// left-hand detail) and sheet 10 (first-floor isometric). No seed.
// Two round joists hewn flat on top, notched on the underside over a squared girder so both flat
// tops sit at one level; the notch is cut to the TOP line, so the smaller log gets the shallower notch.
// Load −z: floor load bears on the notch seat (the flat cut under the log) onto the girder's top face.
// Sliding ±x along the joist is stopped by the notch shoulders each side of the girder (gap clr).
// Choice: girder square (stock); joist A = stock dia, joist B 0.85 dia; hew 0.2 dia off the top; the
// joist keeps 0.5 stock above the girder. Defaults: notch A 6.0, B 3.6; seat bearing 0; shoulders .20.
// Explode: both joists lift +z — they drop on from above; the girder stays. Dimension controls rebuild.
// Print girder on a side, joists flat top down (the only flat face); logs as 48-gons, no CSG.
(function () {
  const A=Atlas,P={stock:20,gird_l:3,dia:1,dia2:.85,hew:.2,rise:.5,tail:.5,span:2.5,sp:1.5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // a [y,z] section extruded along x from x to X
  const yz=(pts,x,X)=>A.extrude(A.poly(pts.map(([y,z])=>[z,y])),X-x,0).rotateY(-Math.PI/2).translate(X,0,0);
  // circle (yc,zc,r) clipped to z∈[zBot,zTop]: flat top (the hewn face), flat bottom (the notch seat)
  function logSec(yc,zc,r,zTop,zBot,n=24){
    const aT=Math.asin(Math.min(1,(zTop-zc)/r)),aB=Math.asin(Math.max(-1,(zBot-zc)/r)),pts=[];
    const push=a=>pts.push([yc+r*Math.cos(a),zc+r*Math.sin(a)]);
    for(let k=0;k<=n;k++)push(aT+(aB-aT)*k/n);
    for(let k=(aB<=-Math.PI/2+1e-9?1:0);k<=n;k++)push(-Math.PI-aB+(aB-aT)*k/n);
    return pts;
  }
  function derive(P){
    const s=P.stock,c=P.clr,gw=s,gh=s,T=gh+s*P.rise,L=s*P.gird_l/2,tail=s*P.tail,len=s*P.span;
    const log=(d,y)=>{const r=d/2,hew=d*P.hew,zc=T-r+hew,zb=zc-r,notch=gh-zb,depth=2*r-hew;
      return {r,hew,zc,zb,y,notch,depth,flat:2*Math.sqrt(Math.max(0,r*r-(r-hew)*(r-hew))),
        seat:notch>0?2*Math.sqrt(Math.max(0,r*r-(gh-zc)*(gh-zc))):0,frac:(T-gh)/depth};};
    return {s,c,gw,gh,T,L,tail,len,A:log(s*P.dia,-s*P.sp/2),B:log(s*P.dia2,s*P.sp/2)};
  }
  function pieces(P,D){
    const {c,gw,gh,T,L,tail,len}=D,out=[],ex=[0,0,gh+D.s],at=[0,0,P.open];
    out.push({part:1,tag:'girder',geos:[box(-gw/2,gw/2,-L,L,0,gh)],at:[0,0,0],stage:0,explode:[0,0,0]});
    for(const [name,J] of [['A',D.A],['B',D.B]]){
      const full=logSec(J.y,J.zc,J.r,T,J.zb),seat=logSec(J.y,J.zc,J.r,T,Math.max(gh,J.zb));
      out.push({part:2,tag:`joist ${name} tail`,geos:[yz(full,-gw/2-c-tail,-gw/2-c)],at,stage:0,explode:ex});
      out.push({part:2,tag:`joist ${name} seat`,geos:[yz(seat,-gw/2-c,gw/2+c)],at,stage:0,explode:ex});
      out.push({part:2,tag:`joist ${name} span`,geos:[yz(full,gw/2+c,len)],at,stage:0,explode:ex});
    }
    return out;
  }
  function elevation(svg,P,D){
    const {c,gw,gh,T,L,tail,len}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rect=(x,z,dx,dz,tok)=>poly([[x,z],[x+dx,z],[x+dx,z+dz],[x,z+dz]],tok);
    // left: end view looking along the joists — the level tops over one girder
    rect(-L,0,2*L,gh,'--p3');
    for(const J of [D.A,D.B])poly(logSec(J.y,J.zc,J.r,T,J.zb).map(([y,z])=>[y,z]),'--p4');
    o.push(`<line x1="${-L-2}" y1="${-T}" x2="${L+2}" y2="${-T}" stroke="var(--ink)" stroke-dasharray="1 1" stroke-width=".2"/>`);
    // right: side profile of joist A through the notch
    const x0=L+tail+gw/2+c+6,J=D.A,xl=x0-gw/2-c-tail;
    rect(x0-gw/2,0,gw,gh,'--p3');
    poly([[xl,T],[x0+len,T],[x0+len,J.zb],[x0+gw/2+c,J.zb],[x0+gw/2+c,gh],[x0-gw/2-c,gh],[x0-gw/2-c,J.zb],[xl,J.zb]],'--p4');
    o.push(`<path d="M${x0},${-T-8}v6m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<path d="M${x0+gw/2+c+10},${-(gh+J.notch/2)}h-8m3,-2l-3,2 3,2" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    o.push(`<text x="${-L}" y="6" font-size="3">End view: tops level, notches differ · profile: load ↓ on the seat, slide → stopped by the shoulder</text>`);
    svg.setAttribute('viewBox',`${-L-4} ${-T-12} ${2*L+tail+gw/2+c+len+14} ${T+22}`);svg.innerHTML=o.join('');
  }
  const src='https://commons.wikimedia.org/wiki/File:Michael_Barn,_River_Road_(Middle_Smithfield_Township),_Shawnee_on_Delaware,_Monroe_County,_PA_HABS_PA,45-SHAWD.V,2A-_(sheet_13_of_15).tif';
  Atlas.run({title:'Log joist on a girder',eyebrow:'design-library / joinery / log-joist-notch',
    blurb:'Round log joists hewn flat on top, each notched on its underside over a squared girder so the floor lands level while the bellies stay round. The Pennsylvania bank barn’s threshing floor.',
    meta:[['Index','A6-29'],['Reference','✅ HABS PA-1259 sheet 13, sheet 10'],['Interfaces','notch seat, two shoulders']],
    how:['Floor load goes straight down through the notch seat onto the girder’s top face. The two shoulders either side of the girder stop the joist sliding along its own length; nothing holds it down but its own weight and the floor.',
      'Lay the girder, drop each joist on from above. The notch is cut from the TOP line down, never a fixed depth from the belly: joist B is smaller, so its notch is shallower and its flat lands on the same level. Explode lifts both joists.',
      '<a href="'+src+'">HABS PA-1259, Michael Barn</a>: sheet 13, the left-hand detail, shows the logs over the beam; sheet 10 shows the whole floor of them. Only the top is hewn; the round underside is left as the tree grew.',
      'GAP: no log or hewn timber of any size is recorded here — a timber version is a purchase or a felled tree; the printed coupon is the point. In wood, snap the level line first and cut every notch to it.',
      'Print the girder on any side and each joist on its flat top, the one flat face it has; the 48-gon belly prints without support at this size. Watch the thin shoulder on the small joist.',
      'Girder --p3 Overture red PETG; joists --p4 Overture white PETG, two pieces in one colour so the level line reads as one floor.'],
    public:{title:'Log joist on a girder',eyebrow:'Moraine Works / joinery / Log joist on a girder',
      blurb:'Round log joists, hewn flat only on top, notched over a squared girder so their tops land level while their bellies stay round.',
      meta:[['Reference','✅ HABS PA-1259 Michael Barn, sheets 10 and 13'],['Interfaces','notch seat, two shoulders']],
      how:['Floor load passes down through the flat notch seat onto the girder’s top face. The shoulders either side of the girder stop the joist sliding lengthwise; weight alone holds it down.',
        'Lay the girder, then drop each joist on from above. The notch is measured from the top line, not from the belly, so a smaller log simply gets a shallower notch and its flat lands on the same level.',
        '<a href="'+src+'">Historic American Buildings Survey PA-1259, Michael Barn</a>, sheet 13 (details) and sheet 10 (first-floor isometric): logs hewn on top only, laid over hewn girders.',
        'The model shows two joists of different diameter on one girder so the level line is visible. Structural sizes are not implied; timber is not included.',
        'Print the girder on a side and each joist on its flat top. Colours separate the girder from the joists; the two joists share one colour because they are one part.']},
    params:P,controls:[
      {key:'stock',label:'Girder section',min:15,max:40,step:.5,unit:' mm',note:'Scales everything; the girder is square.',affects:'all'},
      {key:'dia',label:'Joist A diameter / girder',min:.7,max:1.2,step:.05,note:'Bigger log, deeper notch to reach the same top line.',affects:'all'},
      {key:'dia2',label:'Joist B diameter / girder',min:.6,max:1,step:.05,note:'The second log; usually smaller, so its notch is shallower.',affects:'all'},
      {key:'hew',label:'Hew off the top / diameter',min:.1,max:.35,step:.025,note:'How much is hewn off the top; wider flat, less depth left.',affects:'all'},
      {key:'rise',label:'Depth left over the girder / section',min:.3,max:.8,step:.05,note:'The joist depth remaining over the girder; less rise means a deeper notch.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap at each shoulder; the seat bears at zero.',affects:'all'},
      {key:'open',label:'Lift joists',min:0,max:5,step:.5,unit:' mm',note:'View only; the girder stays.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-34 -42 144 52',
    readouts:(P,D)=>[['Notch depth A / B',D.A.notch.toFixed(1)+' / '+D.B.notch.toFixed(1)+' mm',(D.A.notch<=0||D.B.notch<=0)?'warn':'ok'],
      ['Seat width A / B',D.A.seat.toFixed(1)+' / '+D.B.seat.toFixed(1)+' mm',(D.A.seat<3||D.B.seat<3)?'warn':'ok'],
      ['Depth left over girder',(D.T-D.gh).toFixed(1)+' mm of '+D.A.depth.toFixed(1),(D.A.frac<.4||D.B.frac<.4)?'warn':'ok'],
      ['Flat top width A / B',D.A.flat.toFixed(1)+' / '+D.B.flat.toFixed(1)+' mm','ok'],
      ['Shoulder gap',P.clr.toFixed(2)+' mm','ok'],['Assembles along','+z: joists drop on from above']],
    works:{touch:[['joist A seat','girder'],['joist B seat','girder'],['joist A span','girder'],['joist B span','girder']]},
    parts:[{n:1,name:'girder',tok:'--p3',qty:1,status:'design'},{n:2,name:'joists',tok:'--p4',qty:2,status:'design'}],
    view:(P,D)=>({center:[(D.len-D.gw/2-D.tail)/2,0,(D.T+D.gh+D.s)/2],span:.8*Math.hypot(D.len+D.gw/2+D.tail,2*D.L,D.T+D.gh+D.s),theta:-.65,phi:.9})
  });
})();
