// M12 · A8-10 · 鲁班锁 Lǔbān suǒ · ✅ modern name: China Science and Technology Museum.
// Attribution withheld (Codex's register); the row is the sequential interlock principle.
// Choice: six-stick, end-relieved burr interpretation; X− is the KEY (part 1, --p3).
// Loads are translations ±x/±y/±z; notch cheeks and shoulders obstruct each other.
// Pure print: six separate PETG sticks, no glue/hardware; no furniture-strength claim.
// Stage 0 X− key +x; stage 1 Y− +y and Z− +z; stage 2 Z+ −z, X+ +x, Y+ +y.
// Stage 2 paths have different lengths: Z+ clears first, then X+, then Y+ can pass.
// Default sticks 20×20×70 before notching; smallest load-bearing web 9.8; gap .20.
// Key's end rebate and unequal open-end notches are asymmetric identity marks.
// Print on broad unnotched spine faces; Atlas unions are display geometry, not STL.
// View choice: frame the complete swept envelope, including the long Z+ extraction.
(function () {
  const A=Atlas;

  const P={stock:20,len:3.5,key_rebate:.5,travel:2.5,pace:2.6,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  function derive(P){const a=P.stock/2,c=P.clr/2,L=P.stock*P.len/2;
    return {a,c,L,wall:a-2*c,travel:P.stock*P.travel,pace:P.pace,fit:P.stock-2*c,slot:P.stock+2*c};}
  function pieces(P,D){const {a,c,L,travel,pace}=D,out=[],b=2*a,lo=-a+c,hi=a-c;
    const pc=(part,tag,rows,stage,explode,at=[0,0,0])=>out.push({part,tag,geos:rows.map(r=>box(...r)),stage,explode,at});
    pc(1,'X minus KEY',[
      [-L,L-P.stock*P.key_rebate,-b+c,-c,lo,hi],
      [L-P.stock*P.key_rebate,L,-b+c,-c,lo,0]],0,[2*L,0,0],[P.open,0,0]);
    pc(2,'Y minus released stick',[
      [lo,hi,-L,-b-c,-b+c,-c],[lo,hi,-b-c,b+c,-b+c,-a-c],[lo,hi,b+c,L,-b+c,-c]],1,[0,2*L,0]);
    pc(3,'Z minus released stick',[
      [-b+c,-a-c,lo,hi,-L,-a-c],[-b+c,-a-c,c,hi,-a-c,a+c],
      [-b+c,-a-c,lo,hi,a+c,b+c],[-b+c,-c,lo,hi,b+c,L]],1,[0,0,2*L]);
    pc(4,'X plus notched stick',[
      [-L,-b-c,c,b-c,lo,hi],[-b-c,-a-c,a+c,b-c,lo,hi],
      [-a-c,a+c,a+c,b-c,c,hi],[a+c,b+c,a+c,b-c,lo,hi],[b+c,L,c,b-c,lo,hi]],2,[travel*pace,0,0]);
    pc(5,'Y plus notched stick',[
      [lo,hi,-L,-b-c,c,b-c],[lo,hi,-b-c,b+c,a+c,b-c],[lo,hi,b+c,L,c,b-c]],2,[0,travel,0]);
    pc(6,'Z plus notched stick',[
      [c,b-c,lo,hi,-L,-b-c],[a+c,b-c,lo,hi,-b-c,-a-c],
      [a+c,b-c,c,hi,-a-c,c],[c,b-c,c,hi,c,a+c],[a+c,b-c,lo,hi,a+c,L]],2,[0,0,-travel*pace*pace]);
    return out;}
  function elevation(svg,P,D){const {a,c,L}=D,b=2*a,r=(x,y,w,h,t)=>`<rect x="${x}" y="${-y-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`;
    svg.setAttribute('viewBox',`${-L-8} ${-L-8} ${2*L+70} ${2*L+18}`);
    svg.innerHTML=r(-a,-L,2*a,2*L,'--p1')+r(-L,0,2*L,b,'--p6')+r(-L,-b,2*L,b,'--p3')+
      r(-b,-a,a,2*a,'--p5')+r(a,-a,a,2*a,'--p7')+r(-a,-L,2*a,L-b,'--p4')+
      `<path d="M0,${a}h25m-4,-3l4,3l-4,3" fill="none" stroke="var(--ink)"/>
      <text x="${L+5}" y="-20" font-size="3">0: X− KEY →</text><text x="${L+5}" y="-10" font-size="3">1: Y− ↑, Z− out</text><text x="${L+5}" y="0" font-size="3">2: Z+, X+, Y+</text><text x="${-L}" y="${L+7}" font-size="3">Plan · notch faces block translation · pure print</text>`;}
  Atlas.run({title:"鲁班锁 · Lǔbān suǒ",eyebrow:'design-library / joinery / luban-lock',
    blurb:"Six notched sticks obstruct one another. Remove the declared key first, then follow the staged slides to release the remaining pieces.",meta:[['Index',"A8-10"],['Units','mm · display coupon']],
    how:["This is pure print: a six-piece burr demonstrating sequential interlock, not furniture joinery. Notch cheeks and shoulders block translations along the three stick axes.", "Part 1, X minus, is the key. Its asymmetric end rebate identifies it. Explode stage 0 slides it +x; stage 1 releases Y minus +y and Z minus +z.", "Stage 2 coordinates Z plus −z, X plus +x and Y plus +y. Different path lengths let the first clear the crossing before the next arrives. Reverse the complete sequence to assemble; all moves follow stick axes.", "✅ Modern name 鲁班锁 Lǔbān suǒ: China Science and Technology Museum. Inventor and date attribution are withheld. End-relieved notches are a chosen teaching burr, not a claim to a canonical antique puzzle pattern.", "Print each stick on a broad spine face. Watch layer splitting at the notch shoulders; no glue or hardware. The notches and key rebate give asymmetric identities even in a single-material print.", "In token order: --p3 key Overture red; --p4 Y minus Overture white; --p5 Z minus Overture green; --p6 X plus Overture black; --p1 Y plus Anycubic translucent brown; --p7 Z plus Anycubic translucent purple PETG."],
    public:{title:"鲁班锁 · Lǔbān suǒ",eyebrow:'Moraine Works / joinery / luban lock',
      blurb:"Six notched sticks obstruct one another. Remove the declared key first, then follow the staged slides to release the remaining pieces.",meta:[['Joint',"A8-10"]],how:["鲁班锁, Lǔbān suǒ, is the modern name checked against the China Science and Technology Museum. Inventor and date attribution are withheld.", "This is a pure-print six-stick interlock interpretation. Notch shoulders obstruct translations; it is not a furniture joint or a strength specimen.", "The X-minus stick with the end rebate is the key. Remove it first, then the Y-minus and Z-minus sticks. The final three follow their own axes at different rates to clear the crossing.", "Reverse Explode to assemble. Print on the broad spine faces and protect notch roots from layer splitting. Six tokens and asymmetric notches identify the six sticks."]},
    params:P,controls:[
      {key:'stock',label:'Stock scale',min:18,max:24,step:1,unit:' mm',note:'Scales the members and all joint features.',affects:'all'},
      
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Mating cheeks clear by this amount; zero means contact.',affects:'all'},
      {key:'open',label:'First extraction — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves only the first removable piece along its extraction axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -90 170 180',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Remaining wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Notch running gap',P.clr.toFixed(2)+' mm'],['Assembly','Reverse stages 2 → 1 → 0; X− key last']],
    works:{touch:[["X minus KEY", "Y minus released stick"], ["X minus KEY", "Z minus released stick"], ["X minus KEY", "Y plus notched stick"], ["X minus KEY", "Z plus notched stick"], ["Y minus released stick", "X plus notched stick"], ["Y minus released stick", "Z plus notched stick"], ["X plus notched stick", "Y plus notched stick"], ["X plus notched stick", "Z plus notched stick"]]},
    parts:[{"n": 1, "name": "X minus — KEY", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "Y minus — released second", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "Z minus — released second", "tok": "--p5", "qty": 1, "status": "design"}, {"n": 4, "name": "X plus", "tok": "--p6", "qty": 1, "status": "design"}, {"n": 5, "name": "Y plus", "tok": "--p1", "qty": 1, "status": "design"}, {"n": 6, "name": "Z plus", "tok": "--p7", "qty": 1, "status": "design"}],
    view:(P,D)=>{
      const x=Math.max(2*D.L+P.open,D.travel*D.pace),y=Math.max(2*D.L,D.travel);
      const down=D.travel*D.pace*D.pace,up=2*D.L;
      // Straight, monotone slides stay inside these assembled-to-exploded bounds.
      // The box diagonal leaves perspective margin around all six complete sticks.
      return {center:[x/2,y/2,(up-down)/2],
        span:Math.hypot(2*D.L+x,2*D.L+y,2*D.L+up+down),theta:-.65,phi:1};
    }
  });
})();
