// A6-42 · Ridge piece let over rafter heads; HABS NJ-6-24 sheet 5, John Imlay Mansion, 1790.
// Source states 3x3 ridge and rafters mortised, tenoned and draw-pinned at peak; 3x6 rafters are typical, not stated.
// Seed: gambrel-purlin-break scale/helpers and principal-rafter-heel bored cheeks; sc = 2.5 mm/in.
// Choice: horizontal head tenon, square teaching pin with aligned bores (drawbore preload is not simulated).
// Load down each rafter axis meets the opposing head shoulder; ridge load −z meets the notch floors.
// Ridge aligns pairs along y; it is not a structural ridge beam. Every bearing and bore face has clr = .20 mm.
// Explode: pin −y first, ridge +z second, mortise rafter +x third; tenon rafter stays. Pitch/clearance rebuild.
// Choice: 1 in tenon in 3 in stock leaves 2.3 mm cheeks after clearance; view faces both rafter sides.
(function(){
  const A=Atlas,P={sc:2.5,rw:3,rh:6,ridge:3,rlen:22,run:21,peak:28,tw:1,th:2,td:3,roof:1,peg:.75,proud:1.5,rise:9,clr:.2,open:0};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(q,y,Y,h)=>{const s=A.poly(q);if(h)s.holes.push(A.poly(h));return A.extrude(s,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P){const k=P.sc,c=P.clr,w=P.rw*k,h=P.rh*k*Math.hypot(1,P.rise/12),m=P.rise/12,L=P.run*k,Z=P.peak*k,R=P.ridge*k,n=R/2+c,zb=Z-R;
    const tw=P.tw*k,th=P.th*k,td=P.td*k,mt=zb-c-P.roof*k,mb=mt-th,zp=(mt+mb)/2,p=P.peg*k,r=p/2+c,xp=td/2,top=x=>Z-m*x,bot=x=>top(x)-h;
    const left=[[-L,bot(L)],[-c,bot(c)],[-c,zb-c],[-n,zb-c],[-n,top(n)],[-L,top(L)]];
    const right=[[0,bot(0)],[L,bot(L)],[L,top(L)],[n,top(n)],[n,zb-c],[0,zb-c]];
    const middle=[[0,bot(0)],[L,bot(L)],[L,top(L)],[n,top(n)],[n,zb-c],[0,zb-c],[0,mt+c],[td+c,mt+c],[td+c,mb-c],[0,mb-c]];
    return {k,c,w,h,m,L,Z,R,n,zb,tw,th,td,mt,mb,zp,p,r,xp,top,bot,left,right,middle,wall:(w-tw)/2-c,under:mb-c-bot(0),roof:zb-c-mt-c};}
  function pieces(P,D){const {k,c,w,L,Z,R,zb,tw,td,mt,mb,zp,p,r,xp,left,right,middle}=D,hole=rect(xp-r,xp+r,zp-r,zp+r),out=[];
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    put(1,'tenon rafter',[xz(left,-w/2,w/2),xz(rect(-c,td,mb,mt),-tw/2,tw/2,hole)],0,[0,0,0]);
    put(2,'mortise rafter',[xz(right,-w/2,-tw/2-c,hole),xz(right,tw/2+c,w/2,hole),xz(middle,-tw/2-c,tw/2+c)],2,[td+R*3,0,0]);
    put(3,'ridge piece',[box(-R/2,R/2,-P.rlen*k/2,P.rlen*k/2,zb,Z)],1,[0,0,R*5]);
    put(4,'peak pin',[box(xp-p/2,xp+p/2,-w/2-P.proud*k,w/2+P.proud*k,zp-p/2,zp+p/2)],0,[0,-w*4,0]);return out;}
  function elevation(svg,P,D){const {L,Z,R,zb,left,right,td,mt,mb,xp,zp,p,c,tw}=D,o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly(left,'--p3');poly(D.middle,'--p4');poly(rect(-c,td,mb,mt),'--p3');poly(rect(-R/2,R/2,zb,Z),'--p5');poly(rect(xp-p/2,xp+p/2,zp-p/2,zp+p/2),'--p6');
    o.push(`<path d="M0,${-Z-13}v10m-2,-3l2,3 2,-3 M${-L*.6},${-D.top(L*.6)-5}l10,${-10*D.m}m-4,0l4,0 -1,4 M${L*.6},${-D.top(L*.6)-5}l-10,${-10*D.m}m1,4l-1,-4 4,0" stroke="var(--ink)" fill="none" stroke-width=".4"/><text x="${-L}" y="${-D.bot(L)+9}" font-size="3">Ridge ↓ notch floors; paired rafter thrust meets the head shoulders.</text>`);
    svg.setAttribute('viewBox',`${-L-6} ${-Z-18} ${2*L+12} ${Z-D.bot(L)+34}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Ridge piece let over rafter heads',eyebrow:'design-library / joinery / ridge-piece',blurb:'A light ridge piece lies in a notch across a tenoned and pinned pair of rafter heads.',meta:[['Index','A6-42'],['Source','HABS NJ-6-24 sheet 5, Imlay Mansion'],['Ridge','3x3 stated; rafter section typical']],
    how:['The paired rafters carry their own thrust through the peak. The small ridge aligns the pairs along the roof and supplies a roof-board nailing line.',
      'Enter the head tenon into its mortise, lower the ridge into the notch and drive the peak pin. Explode removes pin, ridge and mortise rafter in that order.',
      'The ridge is the stated 3x3. Rafter and tenon proportions are chosen. Aligned square bores explain the pin path without simulating drawbore bending.',
      'Print rafters on their sides, ridge on a broad face and pin lengthwise. Preserve the wood below the mortise and the thin cheek walls.',
      'Tenon rafter --p3 Overture red PETG; mortise rafter --p4 Overture white PETG; ridge --p5 Overture green PETG; pin --p6 Anycubic translucent purple PETG distinguish the four roles.'],
    public:{title:'Ridge piece let over rafter heads',eyebrow:'Moraine Works / joinery / Ridge piece',blurb:'A small ridge aligns rafter pairs whose heads are already joined by a tenon and pin.',meta:[['Reference','Imlay Mansion, HABS NJ-6-24 sheet 5'],['Stated size','3x3 ridge piece']],
      how:['Each rafter pair carries its thrust through its own peak joint. The ridge keeps the pairs upright along the roof and gives roof boards a nailing line.',
        'A head tenon enters a mortise in the opposing rafter. A separate pin crosses real bores through both cheeks and the tenon.',
        'The ridge sits in a notch across the heads. Its 3x3 section is stated by the survey; the rafter and tenon dimensions are typical choices.',
        'Explode removes the pin, lifts the ridge and withdraws the mortise rafter along the head tenon. Aligned bores omit the elastic preload of a real draw-pin.',
        'Print the rafters on side faces, the ridge on a broad face and the pin lengthwise. Watch the mortise cheeks and the remaining section beneath it.']},
    params:P,controls:[{key:'rise',label:'Pitch',min:6,max:12,step:.5,unit:' /12',note:'Rebuilds the rafter heads around the level ridge notch.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds head shoulder, tenon, pin and ridge-seat gaps.',affects:'all'}],derive,pieces,elevation,elevationBox:'-60 -90 120 100',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tenon / mortise width',D.tw.toFixed(2)+' / '+(D.tw+2*D.c).toFixed(2)+' mm','ok'],['Mortise cheek',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Below mortise',D.under.toFixed(1)+' mm',D.under<2?'warn':'ok'],['Above mortise',D.roof.toFixed(1)+' mm',D.roof<2?'warn':'ok'],['Assembly','head tenon → · ridge ↓ · pin →']],
    parts:['tenon rafter','mortise rafter','ridge piece','peak pin'].map((name,i)=>({n:i+1,name,tok:['--p3','--p4','--p5','--p6'][i],qty:1,status:'design'})),
    view:(P,D)=>({center:[0,0,(D.Z+D.bot(D.L))/2],span:D.L*2.3,theta:-1.4,phi:1.25})});
})();
