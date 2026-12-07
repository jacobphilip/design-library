// A6-88 · Collar housed into the rafter's side, square-ended, pinned ✅ HABS NJ-364 (the De Clerque barn, Closter NJ; C. P. Johnson
// 1936–37): sheet 24 draws the "6" x 5" collar beam" lapped across the 4x4 rafters' faces, each end cut along the rafter's back, a pin
// in each lap; sheet 23 the "5" x 6" tie beams" on alternate pairs, drawn on the rafters' line. No seed. Contrast A6-12 (half-dovetail).
// One end of the joint: a length of rafter at the barn's pitch (9.23 in 12) and a collar end. The collar (5 thick along x, 6 deep)
// lies in a housing 1 in deep in the rafter's +x face, its end cut flush with the rafter's back; one 1 in pin along x through both.
// Scale: stock = the collar's depth (6 in).
// Load: the collar's push or pull along its length (±y) is carried by the pin in shear — the housing runs across the rafter, so its
// walls do not stop that; what the housing's lower and upper walls carry is any load across the collar (±z), gap clr.
// Choices: the housing's depth (1 in) and the pin (one, 1 in, at the lap's middle) are this library's reading — the sheets show the
// lap and a pin, not whether the lap is let in. Explode: the pin out along +x, then the collar off along +x; the rafter stays.
// Print the rafter and the collar on their broad faces (the housing up), the pin upright; the bores are drawn as holes.
(function () {
  const A=Atlas,PI=Math.PI,P={stock:20,pitch:9.23,raft:4,col_t:5,col_d:6,house:1,pin:1,below:12,above:16,reach:14,clr:.2,open:0};
  const ccw=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s<0?Q.slice().reverse():Q;};
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2?o:null;}
  const yzx=(q,holes,x0,x1)=>{const s=A.poly(ccw(q));for(const [y,z,r] of holes)s.holes.push(A.circ(r,y,z));
    return A.extrude(s,x1-x0,0,48).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,0);};
  function derive(P){const k=P.stock/P.col_d,c=P.clr,th=Math.atan(P.pitch/12),sn=Math.sin(th),cs=Math.cos(th),d=P.raft*k,ct=P.col_t*k,cd=P.col_d*k,h=P.house*k,r=P.pin*k/2;
    const yb=z=>(z*cs-d)/sn,yu=z=>z*cs/sn;                                  // the rafter's back and underside, at height z (its underside through the origin)
    const zp=cd/2,yp=(yb(zp)+yu(zp))/2;                                        // the pin: at the lap's middle
    const band=[[-P.below*k*cs,-P.below*k*sn],[P.above*k*cs,P.above*k*sn]].flatMap(([y,z])=>[[y,z],[y-d*sn,z+d*cs]]);
    const B=[band[0],band[2],band[3],band[1]];                                // the rafter's outline in (y,z): along its slope, d deep
    return {k,c,th,sn,cs,d,ct,cd,h,r,yb,yu,zp,yp,B,Y1:yu(0)+P.reach*k,lap:d/sn,wall:Math.min(yp-yb(zp),yu(zp)-yp)-r-c,left:d*0+P.raft*k-h};}
  function pieces(P,D){const {c,d,ct,cd,h,r,yb,zp,yp,B,Y1}=D,rt=P.raft*D.k,out=[],open=P.open||0;
    const pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos:geos.filter(Boolean),at:[0,0,0],stage,explode});
    // the rafter: its full section behind the housing (bored for the pin), and the face layer either side of the housing
    const lo=clip(B,0,1,-c),hi=clip(B,0,-1,-(cd+c));
    pc(1,'rafter / bored for the pin, the housing in its face',[yzx(B,[[yp,zp,r+c]],0,rt-h),lo&&yzx(lo,[],rt-h,rt),hi&&yzx(hi,[],rt-h,rt)],2,[0,0,0]);
    // the collar: in the housing, its end cut along the rafter's back
    const x0=rt-h+c,Q=[[yb(0),0],[Y1,0],[Y1,cd],[yb(cd),cd]];
    pc(2,'collar / housed into the rafter, its end flush with the back',[yzx(Q,[[yp,zp,r+c]],x0,x0+ct)],1,[ct+h+open,0,0]);
    pc(3,'pin / through the collar and the rafter',[A.cyl(r,r,x0+ct,0,0,0,32).rotateY(PI/2).translate(0,yp,zp)],0,[x0+ct+open,0,0]);
    return out;}
  function elevation(svg,P,D){const {c,cd,r,yb,zp,yp,B,Y1}=D,o=[],F=v=>v.toFixed(2);
    const poly=(q,tk,dash)=>o.push(`<polygon points="${q.map(([y,z])=>F(y)+','+F(-z)).join(' ')}" fill="${tk?`var(${tk})`:'none'}" stroke="var(--ink)" stroke-width=".15"${dash?' stroke-dasharray=".6 .6"':''}/>`);
    poly(B,'--p3');poly([[yb(0),0],[Y1,0],[Y1,cd],[yb(cd),cd]],'--p4');poly([[yb(-c),-c],[D.yu(-c),-c],[D.yu(cd+c),cd+c],[yb(cd+c),cd+c]],null,true);
    o.push(`<circle cx="${F(yp)}" cy="${F(-zp)}" r="${F(r)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".15"/>`);
    o.push(`<path d="M${F(Y1-12)},${F(-cd/2)}h8m-2,-2l2,2 -2,2M${F(Y1-12)},${F(-cd/2)}m0,-2l-2,2 2,2" stroke="var(--ink)" fill="none" stroke-width=".3"/>`);
    const ys=B.map(p=>p[0]),zs=B.map(p=>p[1]),y0=Math.min(...ys)-3,y1=Y1+3,z0=Math.min(...zs)-3,z1=Math.max(...zs)+3;
    o.push(`<text x="${F(y0)}" y="${F(-z0+5)}" font-size="3">Seen along the barn: the housing dashed; the collar's push or pull (↔) is the pin's</text>`);
    svg.setAttribute('viewBox',`${F(y0)} ${F(-z1)} ${F(y1-y0)} ${F(z1-z0+9)}`);svg.innerHTML=o.join('');}
  const src='https://www.loc.gov/item/nj0216/';
  Atlas.run({title:'Collar housed into the rafter\'s side, square-ended, pinned',eyebrow:'design-library / joinery / collar-housed-lap',
    blurb:'A light collar laid across a pair of common rafters, each end let into a shallow housing in the rafter\'s face and cut off along the rafter\'s back, one pin through the lap.',
    meta:[['Index','A6-88'],['Reference','✅ HABS NJ-364 sheets 23–24 (the De Clerque barn)'],['Contrast','A6-12: the end flared to a half-dovetail']],
    how:['The collar ties a pair of rafters about two-thirds of the way up. Its push or pull along its length (↔ in the elevation) goes through the pin in shear, because the housing runs across the rafter and its walls don\'t stop that. The housing\'s lower and upper walls take any load across the collar, and they set it square on the rafter.',
      'Lay out the housing across the rafter\'s face at the collar\'s height and cut it 1 in deep. Drop the collar\'s end in, its end flush with the rafter\'s back, and bore for the pin through both. Explode draws the pin along +x, then lifts the collar out of the housing along +x.',
      '<a href="'+src+'">HABS NJ-364, the De Clerque Farm Group, Closter NJ</a>, drawn by C. P. Johnson in 1936–37: sheet 24 draws the 6 x 5 collar beam lapped across the 4x4 rafters, each end cut along the rafter\'s back and a pin drawn in the lap; sheet 23 draws the collars on alternate pairs. The housing\'s depth and the pin are this page\'s reading. Compare A6-12, where the end is flared to a half-dovetail so the lap itself holds the pull.',
      'Housing 1 in into a 4 in rafter leaves 3 in behind it, which is where the pin bears. The pitch slider tilts the rafter; the lap gets longer as the roof flattens.',
      'Print the rafter and the collar on their broad faces with the housing up, and the pin upright.',
      'Rafter --p3 Overture red PETG; collar --p4 Overture white PETG; pin --p5 the third colour.'],
    public:{title:'Collar housed into the rafter\'s side, square-ended, pinned',eyebrow:'Moraine Works / joinery / Collar housed into the rafter\'s side, pinned',
      blurb:'A light collar let into a shallow housing in each rafter\'s face, its end cut along the rafter\'s back and held with one pin.',
      meta:[['Reference','✅ Historic American Buildings Survey NJ-364, the De Clerque barn, sheets 23–24'],['Contrast','the half-dovetail collar lap']],
      how:['A collar ties a pair of rafters part way up the roof. Here the pin carries the collar\'s push or pull; the shallow housing it sits in sets it square and carries any load across it.',
        'The housing is cut across the rafter\'s face at the collar\'s height. The collar\'s end drops in, flush with the rafter\'s back, and a pin is driven through both.',
        'From <a href="'+src+'">the Historic American Buildings Survey drawings of the De Clerque barn</a>, Closter, New Jersey: 6 by 5 inch collars lapped across the 4 by 4 rafters on alternate pairs, a pin in each lap. Whether the lap is let in is this page\'s reading of the drawings.',
        'A half-dovetail lap, the other common way, flares the collar\'s end so the joint itself resists a pull; this one leaves that to the pin.',
        'Each part has its own colour: the rafter, the collar, and the pin.']},
    params:P,controls:[
      {key:'stock',label:'Collar depth',min:12,max:60,step:.5,unit:' mm',note:'Scales everything; the barn\'s collar is 6 in deep.',affects:'all'},
      {key:'pitch',label:'Roof pitch',min:6,max:14,step:.25,unit:' in 12',note:'The barn\'s is 9.23 in 12; a flatter roof, a longer lap.',affects:'all'},
      {key:'house',label:'Housing depth',min:.5,max:2,step:.25,unit:' in',note:'Deeper sets the collar firmer and leaves less rafter behind the pin.',affects:'all'},
      {key:'pin',label:'Pin diameter',min:.75,max:1.5,step:.125,unit:' in',note:'The barn\'s pins drawn about 1 in.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap at the housing\'s walls and round the pin.',affects:'all'},
      {key:'open',label:'Draw the pin',min:0,max:20,step:1,unit:' mm',note:'View only: the pin and the collar farther out in Explode.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-30 -40 70 50',
    readouts:(P,D)=>[['Lap along the collar',(D.lap/D.k).toFixed(2)+' in','ok'],['Rafter left behind the housing',(D.left/D.k).toFixed(2)+' in',D.left/D.k<2.5?'warn':'ok'],
      ['Wood beside the pin',(D.wall/D.k).toFixed(2)+' in',D.wall/D.k<1.5?'warn':'ok'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','+x: the collar into the housing, then the pin']],
    works:{stroke:'explode',touch:[['collar','rafter'],['pin','collar'],['pin','rafter']],moves:['pin','collar'],stays:['rafter']},
    parts:[{n:1,name:'rafter',tok:'--p3',qty:2,status:'design'},{n:2,name:'collar',tok:'--p4',qty:1,status:'design'},{n:3,name:'pin',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[D.ct/2,D.yp,D.zp],span:2.4*(D.Y1-D.yb(D.cd)),theta:-.9,phi:1.2})
  });
})();
