// A2-21 · Bed bolt, as the floating bed's joinery proposal (garage-shop-space, approved 2026-10-02) closes each rim corner: the end rim's end
// drops into a stopped rabbet ½ in deep in the side rim and hangs on the ½ in lip under it; ONE ⅜-16 bolt through a 1 in counterbore in the
// side rim's outer face runs into the end rim's end grain and threads into a square nut dropped into a 1 in pocket bored from the inside face.
// LOAD: weight goes DOWN through the end rim's tail onto the lip (wood on wood, the lip stops it); the bolt only PULLS along −x — the nut
// bears on the pocket's near wall and draws the end rim's end grain onto the rabbet's floor; the washer bears on the counterbore's floor.
// Full scale, mm (a 2x8 is 38.1 x 184.15): the coupon is two offcuts and bought steel, not a print. Hardware nominal: hex head 9/16 AF x 15/64,
// SAE washer 13/16 x 13/32 x 0.065, square nut 5/8 AF x 21/64. ⚠ Choices, not the proposal's: the bolt at the rim's mid-height and mid-thickness;
// the end rim notched ½ x ½ at its bottom end (as the proposal notches the middle joists) so both rims stay flush top and bottom; the pocket
// as deep as puts the nut's flat on its floor, which stops it turning; the nut 4 mm short of the bolt's end. Every face 0.20 apart (clr).
// Controls: Rim stock, Bolt length, Counterbore, Clearance are DIMENSION controls; View cuts both rims off above the bolt (default) or not; Explode —
// the bolt backs out −x (stage 0, washer with it), the nut lifts out of its pocket +y (1), the end rim lifts out of the rabbet +z (2).
(function () {
  const A=Atlas,IN=25.4,P={rim:'2x8',view:'Section at the bolt',cut:1,S:38.1,T:38.1,H:184.15,r:12.7,lip:12.7,Ls:200,Le:200,cb:9.525,Rc:12.7,Rp:12.7,bd:9.525,hole:11.1125,blen:152.4,
    haf:14.2875,hh:5.953,wod:20.6375,wid:10.31875,wt:1.651,naf:15.875,nt:8.334,proj:4,m:1.5,clr:.2,seg:40};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;};
  const ccw=Q=>area(Q)<0?Q.slice().reverse():Q,cw=Q=>area(Q)>0?Q.slice().reverse():Q;
  const circle=(a,b,r,n)=>Array.from({length:n},(_,i)=>[a+r*Math.cos(i*2*Math.PI/n),b+r*Math.sin(i*2*Math.PI/n)]);
  const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
  const shape=(q,holes)=>{const s=A.poly(ccw(q));for(const h of holes||[])s.holes.push(A.poly(cw(h)));return s;};
  const yz=(q,x0,x1,holes)=>A.extrude(shape(q,holes),x1-x0,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x0,0,0);  // (y,z) along +x
  const xz=(q,y0,y1,holes)=>A.extrude(shape(q,holes),y1-y0,0).rotateX(Math.PI/2).translate(0,y1,0);                     // (x,z) along +y
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  // x: the bolt's axis, 0 = the side rim's inside face, + into the end rim · y: 0 = the corner's outer face (the bed's end), + inward · z up
  function derive(P){const c=P.clr,yb=P.T/2,zb=P.H/2,rh=P.hole/2+c,xcf=-P.S+P.cb,xw1=xcf-c,xw0=xw1-P.wt,xu=xw0-c,xe=xu+P.blen;
    const xn=xe-P.proj-P.nt,half=Math.sqrt(P.Rp**2-(P.naf/2)**2),pc=xn+half-c,yf=yb-P.naf/2-c,xa=pc-Math.sqrt(P.Rp**2-rh**2);
    const xr0=pc-P.Rp-P.m,xr1=pc+P.Rp+P.m,under=P.S-P.r-P.cb,sink=xu-P.hh+P.S,wA=Math.PI/4*(P.wod**2-P.wid**2);
    return {c,yb,zb,rh,xcf,xw0,xw1,xu,xe,xn,pc,yf,xa,xr0,xr1,under,sink,wA,lb:wA/IN/IN*425,tail:P.r*P.T,
      ok:xr0>c+1&&xr1<P.Le&&sink>=0&&under>=9.5&&yf>=6};}
  function keyhole(P,D){const {pc,zb,rh,xa,xr0,xr1}=D,R=P.Rp,a=Math.asin(rh/R),q=[[xr0,0],[xr1,0],[xr1,P.H],[xr0,P.H],[xr0,zb+rh],[xa,zb+rh]];
    for(let i=1;i<P.seg;i++){const f=Math.PI-a-(2*Math.PI-2*a)*i/P.seg;q.push([pc+R*Math.cos(f),zb+R*Math.sin(f)]);}
    return q.concat([[xa,zb-rh],[xr0,zb-rh]]);}
  // the section (cut = 1): a profile's top edge at the bolt's axis, the bore or pocket a half-round notch in it — never a hole on the contour
  function notch(u0,v0,u1,cu,cv,R,n){const q=[[u0,v0],[u1,v0],[u1,cv],[cu+R,cv]];for(let i=1;i<n;i++){const f=-Math.PI*i/n;q.push([cu+R*Math.cos(f),cv+R*Math.sin(f)]);}return q.concat([[cu-R,cv],[u0,cv]]);}
  function keyHalf(P,D){const {pc,zb,rh,xa,xr0,xr1}=D,R=P.Rp,a=Math.asin(rh/R),q=[[xr0,0],[xr1,0],[xr1,zb],[pc+R,zb]];
    for(let i=1;i<P.seg;i++){const f=-(Math.PI-a)*i/P.seg;q.push([pc+R*Math.cos(f),zb+R*Math.sin(f)]);}
    return q.concat([[xa,zb-rh],[xr0,zb-rh]]);}
  function pieces(P,D){const {c,yb,zb,rh,xcf,xw0,xw1,xu,xe,xn,pc,yf,xr0,xr1}=D,{S,T,H,r,lip,Ls,Le,seg}=P,x0=-r+c;
    const bore=circle(yb,zb,rh,seg),pocket=circle(pc,zb,P.Rp,seg),cut=P.cut>0,zT=cut?zb:H,R=P.Rp;
    const side=cut?[yz(notch(0,0,Ls,yb,zb,P.Rc,seg),-S,xcf),yz(notch(0,0,Ls,yb,zb,rh,seg),xcf,-r)]
      :[yz(rect(0,0,Ls,H),-S,xcf,[circle(yb,zb,P.Rc,seg)]),yz(rect(0,0,Ls,H),xcf,-r,[bore])];
    side.push(box(-r,0,T+c,Ls,0,zT),box(-r,0,0,T+c,0,lip));
    const end=cut?[yz(notch(0,lip+c,T,yb,zb,rh,seg),x0,c),yz(notch(0,0,T,yb,zb,rh,seg),c,xr0),
        xz(notch(xr0,0,xr1,pc,zb,R,seg),yf,yb-rh),xz(keyHalf(P,D),yb-rh,yb+rh),xz(notch(xr0,0,xr1,pc,zb,R,seg),yb+rh,T)]
      :[yz(rect(0,lip+c,T,H),x0,c,[bore]),yz(rect(0,0,T,H),c,xr0,[bore]),
        xz(rect(xr0,0,xr1,H),yf,yb-rh,[pocket]),xz(keyhole(P,D),yb-rh,yb+rh),xz(rect(xr0,0,xr1,H),yb+rh,T,[pocket])];
    end.push(box(xr0,xr1,0,yf,0,zT),box(xr1,Le,0,T,0,zT));
    const hexP=Array.from({length:6},(_,i)=>[yb+P.haf/Math.sqrt(3)*Math.cos(i*Math.PI/3),zb+P.haf/Math.sqrt(3)*Math.sin(i*Math.PI/3)]);
    return [
      {part:1,tag:'side rim',geos:side,at:[0,0,0],stage:0,explode:[0,0,0]},
      {part:2,tag:'end rim',geos:end,at:[0,0,0],stage:2,explode:[0,0,H+60]},
      {part:3,tag:'bolt',geos:[yz(circle(yb,zb,P.bd/2,seg),xu,xe),yz(hexP,xu-P.hh,xu)],at:[0,0,0],stage:0,explode:[-(xe+S+40),0,0]},
      {part:4,tag:'square nut',geos:[yz(rect(yb-P.naf/2,zb-P.naf/2,yb+P.naf/2,zb+P.naf/2),xn,xn+P.nt,[circle(yb,zb,P.bd/2+c,seg)])],at:[0,0,0],stage:1,explode:[0,T+50,0]},
      {part:5,tag:'washer',geos:[yz(circle(yb,zb,P.wod/2,seg),xw0,xw1,[circle(yb,zb,P.wid/2,seg)])],at:[0,0,0],stage:0,explode:[-(P.cb+30),0,0]}];}
  function elevation(svg,P,D){const {c,zb,rh,xcf,xw0,xu,xe,xn,pc,xa}=D,{S,H,r,lip,Le}=P,x0=-r+c,o=[];
    const pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,z])=>x.toFixed(2)+','+(-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`);
    const t=(x,z,s,a)=>o.push(`<text x="${x}" y="${-z}" font-size="6.5" fill="var(--ink)"${a?` text-anchor="${a}"`:''}>${s}</text>`);
    const ar=(x1,z1,x2,z2)=>{const ang=Math.atan2(-(z2-z1),x2-x1),h=5,p=(d)=>[x2-h*Math.cos(ang+d),-z2-h*Math.sin(ang+d)];
      o.push(`<path d="M${x1},${-z1}L${x2},${-z2}M${p(.45).join(',')}L${x2},${-z2}L${p(-.45).join(',')}" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`);};
    for(const [a,b,R] of [[-S,xcf,P.Rc],[xcf,-r,rh]]){pg(rect(a,0,b,zb-R),'--p3');pg(rect(a,zb+R,b,H),'--p3');}
    pg(rect(-r,0,0,lip),'--p3');
    const e=[[x0,zb-rh],[x0,lip+c],[c,lip+c],[c,0],[Le,0],[Le,H],[x0,H],[x0,zb+rh],[xa,zb+rh]],a=Math.asin(rh/P.Rp);
    for(let i=1;i<P.seg;i++){const f=Math.PI-a-(2*Math.PI-2*a)*i/P.seg;e.push([pc+P.Rp*Math.cos(f),zb+P.Rp*Math.sin(f)]);}
    pg(e.concat([[xa,zb-rh]]),'--p4');
    pg(rect(xw0,zb-P.wod/2,xw0+P.wt,zb+P.wod/2),'--p1');pg(rect(xu,zb-P.bd/2,xe,zb+P.bd/2),'--p5');pg(rect(xu-P.hh,zb-P.haf/2,xu,zb+P.haf/2),'--p5');
    pg(rect(xn,zb-P.naf/2,xn+P.nt,zb+P.naf/2),'--p6');
    ar(xn+P.nt+24,zb-26,xn+P.nt+4,zb-14);t(xn+P.nt+26,zb-30,'the bolt pulls');t(xn+P.nt+26,zb-38,'the nut to the joint');
    ar(-r/2,lip+48,-r/2,lip+3);t(6,lip+30,'weight on the lip');
    ar(46,zb+34,-r+1.5,zb+34);t(48,zb+32,'end grain drawn onto the rabbet floor');
    t(-S,-14,`Section through the bolt · ${P.rim} rims · ⅜-16 × ${(P.blen/IN).toFixed(0)} in bolt · nut pocket ${(D.pc/IN).toFixed(2)} in from the joint`);
    svg.setAttribute('viewBox',`${-S-14} ${-H-34} ${Le+S+24} ${H+56}`);svg.innerHTML=o.join('');}
  const how=[
    '<b>For a frame that has to come apart</b> — a bed, a workbench, anything that moves house. Wood carries the weight: the end rim\'s end drops into a stopped rabbet ½ in deep in the side rim and hangs on the ½ in lip at its foot. One ⅜-16 bolt only pulls the corner tight. It is hidden, takes one 9/16 wrench, and comes apart as often as you like without wallowing a screw hole.',
    '<b>How it goes together.</b> Lower the end rim into the rabbet. Drop the square nut into the 1 in pocket bored from the inside face: the pocket is as deep as puts the nut\'s flat on its floor, so the nut cannot turn. Put the washer on the bolt and run it through the counterbore and the bore into the nut. Tightening pulls the nut onto the pocket\'s near wall and the end rim\'s end grain onto the rabbet\'s floor. Explode is the same thing backwards.',
    '<b>Cutting it.</b> Bore the counterbore (1 in Forstner, ⅜ deep) and the ⅜ hole through the side rim on the drill press. ⚠ The end rim is too long to stand under the press for the hole into its end: assemble the corner and run the 12 in bit through the side rim\'s hole, which guides it straight into the end grain. Bore the pocket first so you can see the bit break into it. ⚠ A ⅜ bolt in a ⅜ hole is a drive fit in pine; 7/16 lets it find the nut.',
    '<b>Snug, not cranked.</b> The SAE washer bears on 0.39 in² of cross grain: at the proposal\'s 425 psi crush limit that is about 165 lb of bolt tension. The nut pushes along the grain, which is strong. The pocket sits at the rim\'s mid-height, on its neutral axis, and 4¾ in from the joint so the end grain ahead of the nut cannot shear out.',
    '<b>Colour.</b> Side rim --p3, end rim --p4, bolt --p5, square nut --p6, washer --p1. The coupon is two 2x8 offcuts and the bought steel, not a print, so no filament maps to it. ⚠ None of the hardware is recorded in the inventory: the proposal\'s buy list has 8 × ⅜-16 × 6 in bolts, square nuts and washers per bed, the ⅜ × 12 in bit and the 1 in Forstner.'];
  const howPub=[
    'The bed-maker\'s knock-down joint. One long bolt runs through one member into the end grain of the other and is caught by a nut set in a pocket. It is hidden, it takes one wrench, and it comes apart any number of times without wearing out.',
    'Here it closes the corner of a bed frame. The end rim\'s end drops into a stopped rabbet in the side rim and hangs on the lip at the bottom of the rabbet, so wood carries the weight. The bolt only pulls the corner tight: the nut bears on the near wall of its pocket and draws the end rim\'s end grain onto the rabbet\'s floor.',
    'The nut drops into a round pocket bored from the inside face, just deep enough that its flat rests on the pocket\'s floor and it cannot turn. The bolt goes in through a counterbore in the outer face, with a washer under its head. Explode backs the bolt out, lifts the nut out of its pocket and lifts the end rim out of the rabbet; assembly is the reverse.',
    'The long hole into the end rim\'s end grain is drilled with the corner assembled, through the side rim\'s hole, which keeps the bit straight. Tighten it snug, not hard: the washer bears on wood across the grain and will crush before the bolt notices.',
    'Each part has its own colour: the two rims, the bolt, the square nut and the washer. The three steel parts are bought, and only the rims are wood.'];
  Atlas.run({title:'Bed bolt, knock-down',eyebrow:'design-library / joinery / bed-bolt',
    blurb:'A bed-frame corner: the end rim hangs in a stopped rabbet on its lip, and one ⅜-16 bolt into its end grain, caught by a square nut in a pocket, pulls it tight.',
    meta:[['Index','A2-21'],['Seed','floating-bed JOINERY-PROPOSAL.md (approved 2026-10-02): 8 per bed, the slab v6 and the floor v5'],['Bore','7/16 in clearance through the side rim and into the end rim: a ⅜ bolt in a ⅜ hole is a drive fit in pine and won\'t find the nut'],['Hardware','⅜-16 × 6 in hex bolt · SAE washer · square nut — bought, not recorded']],how,
    params:P,controls:[
      {type:'choice',key:'rim',label:'Rim stock',options:[{label:'2x8',set:{H:184.15}},{label:'2x6',set:{H:139.7}}],affects:'all',note:'Rebuilds. 2x8 is the slab\'s rim, 2x6 the floor\'s; the bolt stays at mid-height.'},
      {key:'blen',label:'Bolt length',min:101.6,max:203.2,step:25.4,unit:' mm',affects:'all',note:'Rebuilds. The nut pocket moves with the bolt\'s end, 4 mm short of it.'},
      {key:'cb',label:'Counterbore depth',min:0,max:15.875,step:1.5875,unit:' mm',affects:'all',note:'Rebuilds. Sinks the head and washer; warns when the head stands proud or less than ⅜ in of wood is left under the washer.'},
      {type:'choice',key:'view',label:'View',options:[{label:'Section at the bolt',set:{cut:1}},{label:'Whole joint',set:{cut:0}}],affects:'all',note:'View only. The section takes both rims off above the bolt\'s axis, so the bolt, the nut in its pocket and the tail on its lip show; Whole is the corner as it stands.'},
      {key:'clr',label:'Clearance per face',min:.1,max:.6,step:.05,unit:' mm',affects:'all',note:'Rebuilds. The gap at every face: rabbet, lip, bores, pocket floor and wall.'}],
    derive,pieces,elevation,elevationBox:'-52 -218 262 240',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],
      ['Tail on the lip',`${(D.tail/IN/IN).toFixed(2)} in² of wood bearing`,'ok'],
      ['Head below the face',D.sink.toFixed(1)+' mm',D.sink>=0?'ok':'warn'],
      ['Wood under the washer',`${D.under.toFixed(1)} mm (${(D.under/IN).toFixed(2)} in)`,D.under>=9.5?'ok':'warn'],
      ['Washer on cross grain',`${(D.wA/IN/IN).toFixed(2)} in² · ≈${D.lb.toFixed(0)} lb at 425 psi`,'ok'],
      ['Nut pocket centre',`${(D.pc/IN).toFixed(2)} in from the joint`,D.ok?'ok':'warn'],
      ['Wood outside the nut',D.yf.toFixed(1)+' mm',D.yf>=6?'ok':'warn'],
      ['Bolt hole',`Ø${(P.bd+2*P.clr).toFixed(2)} mm drawn · ⅜ in bit 9.53 · 7/16 is 11.11`],
      ['Assembles along','end rim −z · nut −y · bolt +x, turned home']],
    works:{stroke:'explode',touch:[['end rim','side rim'],['washer','side rim'],['bolt','washer'],['square nut','end rim'],['square nut','bolt']],
      moves:['bolt','square nut','end rim'],stays:['side rim']},
    parts:[{n:1,name:'side rim',dims:'2x8 · stopped rabbet ½ deep, ½ lip · counterbore 1 in, bore',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'end rim',dims:'2x8 · ½ × ½ end notch · bore into the end grain · 1 in nut pocket',qty:1,status:'design',tok:'--p4'},
      {n:3,name:'bolt',dims:'⅜-16 × 6 in hex, steel',qty:1,status:'design',tok:'--p5'},
      {n:4,name:'square nut',dims:'⅜-16, ⅝ AF, steel',qty:1,status:'design',tok:'--p6'},
      {n:5,name:'washer',dims:'⅜ SAE, 13/16 OD, steel',qty:1,status:'design',tok:'--p1'}],
    view:(P,D)=>P.cut>0?{center:[P.Le*.32,P.Ls*.22,P.H*.25],span:300,theta:1.0,phi:.8}:{center:[P.Le*.3,P.T,P.H*.45],span:330,theta:.75,phi:1.05},
    public:{title:'Bed bolt',eyebrow:'Moraine Works / joinery / Bed bolt',
      blurb:'A bed-frame corner that comes apart with one wrench: the end rim hangs in a stopped rabbet, and one bolt into its end grain, caught by a nut in a pocket, pulls it tight.',
      meta:[['Mechanism','Bolt into end grain, square nut in a cross pocket'],['Load','Wood bears the weight; the bolt only pulls']],how:howPub}
  });
})();
