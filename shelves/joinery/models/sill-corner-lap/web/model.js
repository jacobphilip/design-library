// A6-17 · Sill corner, half-lap with locating tenon; descriptive catalogue family, not one historical profile.
// Seed: gambrel-purlin-break helpers and principal-rafter-heel's bored tenon construction.
// Choice: typical, not stated, 7x7 sills; vertical stub tongue on the lower lap and one square teaching peg.
// Scale 2.5 mm/in; lap, tongue cheeks, mortise roof and peg bore each have clr = 0.20 mm per face.
// Horizontal shear ±x/±y meets lap abutments and tongue cheeks; gravity −z reaches the supported sill bottoms.
// Explode reverses raising: peg −x first, upper sill +z second; lower sill stays. Clearance rebuilds geometry.
(function(){
  const A=Atlas,P={sc:2.5,sill:7,len:38,tw:3,td:2,peg:.75,proud:1.5,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const rect=(x,X,y,Y)=>[[x,y],[X,y],[X,Y],[x,Y]];
  const yz=(q,x,X,h)=>{const f=a=>a.map(([y,z])=>[z,y]),s=A.poly(f(q));if(h)s.holes.push(A.poly(f(h)));return A.extrude(s,X-x,0).rotateY(-Math.PI/2).translate(X,0,0);};
  function derive(P){const k=P.sc,w=P.sill*k,L=P.len*k,t=P.tw*k,d=P.td*k,c=P.clr,h=w/2,p=P.peg*k;
    return {w,L,t,d,c,h,p,a:(w-t)/2,b:(w+t)/2,zp:h+d/2,wall:(w-t)/2-c,roof:w-h-d-c,fit:t+2*c,travel:w+P.proud*k};}
  function pieces(P,D){const {w,L,t,d,c,h,p,a,b,zp}=D,r=p/2+c,hole=rect(w/2-r,w/2+r,zp-r,zp+r),out=[];
    const put=(part,tag,geos,stage,explode,at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    put(1,'lower sill',[box(0,w+c,0,w,0,h),box(w+c,L,0,w,0,w),yz(rect(a,b,h,h+d),a,b,hole)],0,[0,0,0]);
    put(2,'upper sill',[box(0,w,w+c,L,0,w),box(0,w,w,w+c,h+c,w),
      yz(rect(0,w,h+c,w),0,a-c,hole),yz(rect(0,w,h+c,w),b+c,w,hole),
      box(a-c,b+c,0,a-c,h+c,w),box(a-c,b+c,b+c,w,h+c,w),box(a-c,b+c,a-c,b+c,h+d+c,w)],1,[0,0,w*2]);
    put(3,'corner peg',[box(-P.proud*P.sc,w,w/2-p/2,w/2+p/2,zp-p/2,zp+p/2)],0,[-D.travel*1.5,0,0],[-P.open,0,0]);return out;}
  function elevation(svg,P,D){const {w,L,h,a,b,d,c,p,zp}=D,o=[],poly=(q,t)=>o.push(`<polygon points="${q.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    poly([[0,0],[L,0],[L,w],[w+c,w],[w+c,h],[0,h]],'--p3');
    poly([[0,h+c],[a-c,h+c],[a-c,h+d+c],[b+c,h+d+c],[b+c,h+c],[w,h+c],[w,w],[0,w]],'--p4');
    poly(rect(a,b,h,h+d),'--p3');poly(rect(-P.proud*P.sc,w,zp-p/2,zp+p/2),'--p5');
    o.push(`<path d="M${w/2},${-w-7}h12m-3,-2l3,2 -3,2" fill="none" stroke="var(--ink)" stroke-width=".4"/><text x="0" y="9" font-size="3">Shear → tongue cheeks / lap shoulders; foundation supports gravity.</text>`);
    svg.setAttribute('viewBox',`-8 ${-w-14} ${L+16} ${w+28}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Sill corner, half-lap with tenon',eyebrow:'design-library / joinery / sill-corner-lap',
    blurb:'Two perpendicular sills share a half-lap, located by a stub tongue and held by a removable peg.',meta:[['Index','A6-17'],['Source','Descriptive sill-corner family'],['Stock','Typical 7x7 at 2.5 mm/in']],
    how:['The lap shoulders and tongue cheeks resist horizontal corner shear. The foundation supports the bottom faces; this coupon leaves it out.',
      'Drop the upper sill over the tongue, then drive the peg from the exposed end. Explode withdraws the peg before lifting the upper sill.',
      'Keep the tongue integral with the lower lap. The blind mortise has a real roof and bored cheeks; the peg has a matching bore through the tongue.',
      'Print each sill on its broad side and the peg lengthwise. Watch the thin mortise roof and tongue root across layers.',
      'Lower sill --p3 Overture red PETG; upper sill --p4 Overture white PETG; peg --p5 Anycubic translucent purple PETG separates the retainer from the bearing members.'],
    public:{title:'Sill corner, half-lap with tenon',eyebrow:'Moraine Works / joinery / Sill corner',blurb:'A lapped corner with an added locating tongue and peg.',meta:[['Reference','Catalogue A6-17: descriptive family'],['Stock','Typical 7x7; dimensions not stated']],
      how:['Perpendicular sills meet on a half-lap. The lap abutments and tongue cheeks oppose horizontal sliding; the foundation carries gravity.',
        'The lower sill carries an integral tongue. The upper sill drops over it and a peg passes through both bored cheeks and the tongue.',
        'Explode removes the peg along its bore, then lifts the upper sill. The first sill remains in place.',
        'This is one coherent reading of the descriptive family, with typical timber sizes and a square teaching peg. It does not imply a universal historical profile.',
        'Print the sills on broad sides and the peg lengthwise. Protect the tongue root and mortise roof from weak layer orientation.']},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds every bearing gap, mortise and peg bore.',affects:'all'},
      {key:'open',label:'Withdraw peg',min:0,max:4,step:.5,unit:' mm',note:'Rigid motion along the peg bore only.',affects:'all'}],derive,pieces,elevation,elevationBox:'-8 -32 112 48',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Tongue / mortise',D.t.toFixed(1)+' / '+D.fit.toFixed(1)+' mm','ok'],['Mortise wall',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Mortise roof',D.roof.toFixed(1)+' mm',D.roof<2?'warn':'ok'],['Assembly','upper sill ↓ then peg →']],
    parts:[{n:1,name:'lower sill',tok:'--p3',qty:1,status:'design'},{n:2,name:'upper sill',tok:'--p4',qty:1,status:'design'},{n:3,name:'corner peg',tok:'--p5',qty:1,status:'design'}],
    view:(P,D)=>({center:[D.L/3,D.L/3,D.w/2],span:D.L*1.3,theta:-.8,phi:.8})});
})();
