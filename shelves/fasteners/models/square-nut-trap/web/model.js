// F3-03 — DIN 557 full square nut, M5 illustrative AF8 × 4; ISO 4762 bolt; F3-03 pattern.
// Choice: open +Z drop-in, 0.3 mm printed corner radius, 3 mm ligament, 3 mm floor; measure purchased nuts.
// T +Z: bolt head bears up on bracket, nut down on pocket floor; Q bears across square flats at clr.
// Driver: 4 mm hex bit approaches +Z from below, 18 mm straight run; first nothing; handle continues.
// Service .3–.6 tool seats, .6–.85 bolt backs out, .85–1 nut lifts +Z. Reverse shows drop from above.
// Nozzle .4: ligament and floor 3 mm = 7.5 walls; rounded inside corners ≥ nozzle/2.
// Access default 5 mm to downstand; flange extreme 14 blocks and halts service. No threads; torque unknown.
// Draft Y open +Z, undercut N, side action N. Sectioned host, nut and bracket keep +Y.
// Service is rigid motion; AF, corner radius, nut height and clearance rebuild geometry.
// Rounded pocket corners may bind square nut corners: warn when clr < corner_r × (1 − 1/sqrt(2)).
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,af:8,nut_h:4,shank_r:2.5,head_r:4.25,head_h:5,socket_d:2.5,key_r:2.31,hole_r:2.75,
    lig:3,corner_r:.3,plate_w:36,depth:12,floor_t:3,extra:.5,mem_t:4,flange_x:20,flange_t:4,flange_h:30,
    bit_l:18,holder_r:4.5,holder_l:8,handle_r:15,handle_show:16,flare:6,park:8,ex:40,segments:32};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  const arc=(r,p)=>{const o=[];for(let i=p.segments;i>=0;i--){const a=i*Math.PI/p.segments;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;};
  const plate=(x0,x1,h,z,r,p)=>A.extrude(A.poly([[x0,0],...arc(r,p),[x1,0],[x1,p.depth],[x0,p.depth]]),h,z);
  const hexR=af=>af/2;
  const halfHex=(af,ri,h,z,p)=>{const R=af/2;return A.extrude(A.poly([[-R,0],...arc(ri,p),[R,0],[R,R],[-R,R]]),h,z);};
  const boss=(af,afo,h,z,p)=>{const r=af/2,o=afo/2,k=p.corner_r,pts=[[-o,0],[-r,0],[-r,r-k]];
    for(let i=0;i<=8;i++){const a=Math.PI-i*Math.PI/16;pts.push([-r+k+k*Math.cos(a),r-k+k*Math.sin(a)]);}
    pts.push([r-k,r]);for(let i=0;i<=8;i++){const a=Math.PI/2-i*Math.PI/16;pts.push([r-k+k*Math.cos(a),r-k+k*Math.sin(a)]);}
    pts.push([r,0],[o,0],[o,o],[-o,o]);return A.extrude(A.poly(pts),h,z);};
  const gap=(a,b)=>{const dx=Math.max(0,b[0]-a[1],a[0]-b[1]),dz=Math.max(0,b[2]-a[3],a[2]-b[3]);return Math.hypot(dx,dz);};
  function derive(p) {
    const c=Math.max(.05,p.clr),afp=p.af+2*c,pocket_h=p.nut_h+p.extra,headB=-p.mem_t-p.head_h,seat=headB+p.socket_d-c;
    const flange=[-p.flange_x-p.flange_t,-p.flange_x,-p.mem_t-p.flange_h,-p.mem_t];
    const bit=[-p.key_r,p.key_r,seat-p.bit_l,seat],holder=[-p.holder_r,p.holder_r,seat-p.bit_l-p.holder_l,seat-p.bit_l],
      handle=[-p.handle_r,p.handle_r,seat-p.bit_l-p.holder_l-p.handle_show,seat-p.bit_l-p.holder_l];
    const access=Math.min(gap(bit,flange),gap(holder,flange),gap(handle,flange)),blocked=access<=0;
    const stop=blocked?flange[2]-c+p.bit_l+p.holder_l:seat,rise=win(p.s,.3,.6);
    const travel=p.mem_t+p.floor_t+p.nut_h+2,drop=blocked?0:travel*win(p.s,.6,.85),nutLift=blocked?0:(pocket_h+4)*win(p.s,.85,1);
    const tz=stop-p.park+p.park*rise-drop,lig=p.lig,afo=afp+2*lig;
    return {c,afp,afo,pocket_h,headB,seat,access,blocked,tz,drop,nutLift,travel,lig,lig4:lig/.4,lig6:lig/.6,floor4:p.floor_t/.4,floor6:p.floor_t/.6,
      bolt_l:p.mem_t+p.floor_t+p.nut_h,headGap:drop,threadGap:c,R:hexR(p.af)};
  }
  function driver(p,d) {const z1=-p.bit_l,z2=z1-p.holder_l,z3=z2-p.handle_show;return [
    A.cyl(p.key_r,1.2,2,0,0,-2),A.cyl(p.key_r,p.key_r,p.bit_l-2,0,0,z1),A.cyl(p.holder_r,p.holder_r,p.holder_l,0,0,z2),
    A.cyl(p.handle_r,p.holder_r,p.flare,0,0,z2-p.flare),A.cyl(p.handle_r,p.handle_r,p.handle_show-p.flare,0,0,z3)];}
  function pieces(p,d) {const x0=-p.flange_x-p.flange_t,x1=p.plate_w/2+4;return [
    {part:1,tag:'host / sectioned plate with clearance hole and square boss, pocket open on top',at:[0,0,0],explode:[0,0,0],geos:[
      plate(-p.plate_w/2,p.plate_w/2,p.floor_t,0,p.hole_r,p),boss(d.afp,d.afo,d.pocket_h,p.floor_t,p)]},
    {part:2,tag:'bolt / ISO 4762 cap head and smooth shank from below',at:[0,0,-d.drop],stage:2,jump:true,explode:[0,0,-1.5*p.ex],geos:[
      A.tube(p.head_r,p.key_r+d.c,p.socket_d,0,0,d.headB),A.cyl(p.head_r,p.head_r,p.head_h-p.socket_d,0,0,d.headB+p.socket_d),
      A.cyl(p.shank_r,p.shank_r,d.bolt_l,0,0,-p.mem_t)]},
    {part:3,tag:'driver / hex bit, holder and handle rising from below, handle continues',at:[0,0,d.tz],stage:1,explode:[0,0,-2.5*p.ex],geos:driver(p,d)},
    {part:4,tag:'nut / DIN 557 half square with bore, drops in from the open face',at:[0,0,d.nutLift],stage:3,explode:[0,0,p.ex],geos:[halfHex(p.af,p.shank_r+d.c,p.nut_h,p.floor_t,p)]},
    {part:5,tag:'bracket / sectioned clamped member with clearance hole and downstand flange',at:[0,0,0],stage:4,explode:[0,0,-p.ex/2],geos:[
      plate(x0,x1,p.mem_t,-p.mem_t,p.hole_r,p),A.cube(p.flange_t,p.depth,p.flange_h,x0,0,-p.mem_t-p.flange_h)]}];}
  function elevation(svg,p,d) {
    const X=x=>150+x*3.4,Z=z=>80-z*3.4,r=(x,z,w,h,t)=>`<rect x="${X(x)}" y="${Z(z+h)}" width="${w*3.4}" height="${h*3.4}" fill="var(${t})"/>`;
    const x0=-p.flange_x-p.flange_t,x1=p.plate_w/2+4,R=d.R,Rp=hexR(d.afp),Ro=hexR(d.afo),W=p.plate_w,nz=p.floor_t+d.nutLift,z1=d.tz-p.bit_l,z2=z1-p.holder_l;
    svg.innerHTML=r(-W/2,0,W/2-p.hole_r,p.floor_t,'--p3')+r(p.hole_r,0,W/2-p.hole_r,p.floor_t,'--p3')+
      r(-Ro,p.floor_t,Ro-Rp,d.pocket_h,'--p3')+r(Rp,p.floor_t,Ro-Rp,d.pocket_h,'--p3')+
      r(-R,nz,R-p.shank_r-d.c,p.nut_h,'--p6')+r(p.shank_r+d.c,nz,R-p.shank_r-d.c,p.nut_h,'--p6')+
      r(x0,-p.mem_t,-p.hole_r-x0,p.mem_t,'--p7')+r(p.hole_r,-p.mem_t,x1-p.hole_r,p.mem_t,'--p7')+r(x0,-p.mem_t-p.flange_h,p.flange_t,p.flange_h,'--p7')+
      r(-p.shank_r,-p.mem_t-d.drop,2*p.shank_r,d.bolt_l,'--p4')+r(-p.head_r,d.headB-d.drop,p.head_r-p.key_r-d.c,p.socket_d,'--p4')+r(p.key_r+d.c,d.headB-d.drop,p.head_r-p.key_r-d.c,p.socket_d,'--p4')+
      r(-p.head_r,d.headB+p.socket_d-d.drop,2*p.head_r,p.head_h-p.socket_d,'--p4')+
      r(-p.key_r,z1,2*p.key_r,p.bit_l,'--p5')+r(-p.holder_r,z2,2*p.holder_r,p.holder_l,'--p5')+r(-p.handle_r,z2-p.handle_show,2*p.handle_r,p.handle_show,'--p5')+
      `<text x="8" y="18">T +Z ↑ head → bracket · nut → pocket floor · Service ${p.s.toFixed(2)}</text><text x="8" y="336">Driver ${d.blocked?'BLOCKED by the flange':d.access.toFixed(1)+' mm to the flange'} · square faces ${d.c.toFixed(2)} mm</text>`;
  }
  Atlas.run({title:'Drop-in square-nut trap',eyebrow:'design-library / fasteners / square-nut-trap',
    blurb:'A nut dropped into a square pocket, drawn tight by a bolt from below. The flats stop it turning; the open top lets it out again — and lets it fall out the moment the bolt is gone.',
    meta:[['Row','F3-03'],['Tool','4 mm hex bit + holder, from below'],['Torque / pull-out','unknown']],
    how:['Service starts tight: nut on the pocket floor, bolt head against the bracket. Stage 1 raises the bit into the socket from below; stage 2 backs the bolt out until the shank clears the bracket; stage 3 lifts the free nut out of the open pocket. Explode is separate.',
      'The near half of the block, nut and bracket is removed on the bolt axis, so three square faces of the pocket, the nut sitting on its floor and the shank through both clearance holes are all visible.',
      'The pocket is the nut AF plus 0.20 mm per face; that gap is what the flats bear across when the bolt is torqued. Open it to 0.40 and the nut turns before a flat carries — the readout warns.',
      'Driver access is measured from below: the bit, holder and handle against the bracket flange as boxes. Bring the flange in to 15 mm and the handle cannot come up beside it; the driver stops short and nothing backs out.',
      'The boss wall — a square flat to the outside face — is counted on both shop nozzles; a 0.6 mm nozzle eats a pocket designed on 0.4. The nut drops from above AFTER printing; printed corner radii must clear the measured nut corners.',
      'Colour by role: host --p3, bolt --p4, driver --p5, nut --p6, bracket --p7. Print the block pocket-up; the rounded inside corners reduce stress but must clear the square nut. Host Overture red PETG, bolt white, driver green, nut Anycubic clear PETG, bracket grey.'],
    public:{title:'Square-nut pocket',eyebrow:'Moraine Works / fasteners / square-nut trap',blurb:'A metal thread in a printed part: a square nut dropped into a pocket that stops it turning.',
      meta:[['Standard','DIN 557 nut · ISO 4762 bolt'],['Strength','unmeasured']],how:['A sectioned block shows the square pocket, the nut on its floor and the bolt coming up through the bracket below.',
        'Service raises the driver into the socket, backs the bolt out, then lifts the free nut out of the open pocket. Explode separates the components.',
        'The pocket is the nut plus a fifth of a millimetre per face. Loosen it and the nut turns before a flat bears; close the bracket flange in and the driver cannot come up.',
        'The wall between a flat and the outside is counted in nozzle widths for both printers. Square nuts and socket bolts are bought parts, none in stock.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 tight; .3–.6 driver rises; .6–.85 bolt backs out; .85–1 nut lifts out.'},
      {key:'af',label:'Measured square AF',min:7.5,max:9,step:.1,unit:' mm',affects:'all',note:'Rebuilds pocket around the measured square nut.'},
      {key:'corner_r',label:'Printed corner radius',min:.2,max:1.2,step:.1,unit:' mm',affects:'all',note:'At least nozzle/2; too large crowds a sharp metal corner.'},
      {key:'nut_h',label:'Measured nut height',min:3,max:6,step:.2,unit:' mm',affects:'all',note:'Full nut height; floor remains seated and bolt length follows.'},
      {key:'clr',label:'Pocket clearance per face',min:.1,max:.4,step:.05,unit:' mm',affects:'all',note:'0.20 is the test spec; 0.40 lets the nut turn before a flat bears.'},
      {key:'lig',label:'Ligament, square flat to outside',min:1,max:8,step:.5,unit:' mm',affects:'all',note:'Counted in walls on both nozzles; 1 mm warns on 0.6.'},
      {key:'flange_x',label:'Bracket flange from the axis',min:14,max:30,step:1,unit:' mm',affects:'all',note:'The Ø30 handle needs 15; at 15 it is blocked and stops short.'}],derive,
    readouts:(p,d)=>[['Corner fit',(d.c-p.corner_r*(1-1/Math.sqrt(2))).toFixed(2)+' mm diagonal allowance',p.corner_r<p.nozzle/2||d.c<p.corner_r*(1-1/Math.sqrt(2))?'warn':'ok'],['Driver access',d.blocked?'BLOCKED by the flange — driver stops short':d.access.toFixed(1)+' mm to the flange',d.access<3?'warn':'ok'],
      ['Square faces','3 of 4 faces visible, '+d.c.toFixed(2)+' mm/face — they carry Q'+(d.c>.3?'; loose, the nut turns first':''),d.c>.3?'warn':'ok'],
      ['Pocket ligament',d.lig.toFixed(1)+' mm = '+d.lig4.toFixed(1)+' walls on 0.4, '+d.lig6.toFixed(1)+' on 0.6',Math.min(d.lig4,d.lig6)<2?'warn':'ok'],
      ['Floor under the nut',p.floor_t+' mm = '+d.floor4.toFixed(1)+' / '+d.floor6.toFixed(1)+' walls',d.floor6<2?'warn':'ok'],
      ['Roof','open (roof_t 0) — the nut lifts out, and falls out once the bolt backs off; a roof is F3-02','ok'],
      ['Bolt',d.bolt_l.toFixed(1)+' mm under the head, backs out '+d.travel.toFixed(1)+' mm to clear the bracket','ok'],
      ['Head → bracket gap',d.headGap.toFixed(2)+' mm','ok'],['Thread → nut',d.threadGap.toFixed(2)+' mm radial; smooth envelope, no thread drawn','ok']],
    works:{touch:[['bolt','bracket'],['bolt','nut'],['nut','host'],['host','bracket']],moves:['driver','bolt','nut'],stays:['host','bracket']},
    parts:[{n:1,name:'Sectioned plate and square boss',tok:'--p3'},{n:2,name:'ISO 4762 M5 bolt',tok:'--p4'},{n:3,name:'4 mm hex bit driver',tok:'--p5'},
      {n:4,name:'DIN 557 M5 nut',tok:'--p6'},{n:5,name:'Bracket with flange, clamped member',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[-4,0,-18],span:80,theta:-1.2,phi:1.05},elevation,elevationBox:'0 0 300 350'});
})();
