// A6-35 · Town lattice node, notched and bolted ✅ HAER NH-8 (Cornish-Windsor Covered Bridge, 1866), data pages 6 and 19–20:
// "The lattice is composed of 6"x8" timbers, notched together (1¼" notches) and bolted with 5/8" diameter bolts"; the chords
// "sandwich a lattice web ... fastened at each intersection with a 7/8" diameter bolt"; "The lattice-lattice joints interlocked the
// members, but lattice members typically butted against chord members" (as built); Figure 4, the 1989 joint detail, "1¼" notch".
// Reading: two squared timbers cross at the lattice angle, each let 1¼ in into the other so their faces meet on the web's
// mid-plane; the web is 12 − 2 × 1¼ = 9½ in thick. At a chord line a chord timber lies flat on each face of the web, not notched,
// and one bolt runs through all four. Between chords the crossing takes a 5/8 in bolt alone. Sizes at 2.5 mm/in.
// Load: the web carries shear as a lattice of struts and ties; each crossing passes force between the two layers by bearing on
// the notch walls (the bolt holds the notch closed); at a chord the bolt clamps the sandwich so the lattice hands its force to it.
// Explode: nut and washer +y 0; bolt −y 1; inner chord +y 2; inner lattice timber +y 3 (off the notch); outer chord −y 4; the
// outer lattice timber stays. Angle, notch, node and clearance rebuild. Cited by assemblies/cornish-windsor (the whole bridge).
(function () {
  const A=Atlas,P={sc:2.5,lw:8,lt:6,notch:1.25,cw:5,ch:10,clen:30,mlen:36,ang:51.07,node:'chord',wt:.25,clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  function clip(Q,a,b,c){if(!Q)return null;const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-c,fq=a*q[0]+b*q[1]-c;
    if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o.length>2&&Math.abs(area(o))>.01?o:null;}
  const outside=(Q,M)=>{const out=[];let R=Q;const Mc=ccw(M);for(let i=0;i<Mc.length;i++){const p=Mc[i],q=Mc[(i+1)%Mc.length],a=q[1]-p[1],b=p[0]-q[0],c=a*p[0]+b*p[1];
    if(!R)break;const o=clip(R,-a,-b,-c);if(o)out.push(o);R=clip(R,a,b,c);}return out;};   // convex pieces of Q outside the convex M
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
  const band=(u,n,s,t)=>ccw([[u[0]*-s+n[0]*-t,u[1]*-s+n[1]*-t],[u[0]*s+n[0]*-t,u[1]*s+n[1]*-t],[u[0]*s+n[0]*t,u[1]*s+n[1]*t],[u[0]*-s+n[0]*t,u[1]*-s+n[1]*t]]);
  // a polygon in (x,z) extruded across y from y to Y; `hole` a THREE.Path (the bolt's bore)
  const xz=(pts,y,Y,hole)=>{const q=A.poly(ccw(pts));if(hole)q.holes.push(hole);return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const alongY=(g,y)=>g.rotateX(-Math.PI/2).translate(0,y,0);            // a z-axis solid from A.cyl/A.extrude laid along +y from y
  function derive(P){const k=P.sc,c=P.clr,th=P.ang*Math.PI/180,co=Math.cos(th),si=Math.sin(th),w=P.lw*k/2,L=P.mlen*k/2,chord=P.node==='chord';
    const uA=[co,si],nA=[-si,co],uB=[co,-si],nB=[si,co];                    // A rises to +x (the outer layer), B falls
    const Ab=band(uA,nA,L,w),Bb=band(uB,nB,L,w),Aw=band(uA,nA,3*L,w+c),Bw=band(uB,nB,3*L,w+c);
    const W=(2*P.lt-2*P.notch)*k,yA0=-W/2,yA1=-W/2+P.lt*k,yB0=W/2-P.lt*k,yB1=W/2,d=(chord?.875:.625)*k,r=d/2;
    const yo=chord?yA0-c-P.cw*k:yA0,yi=chord?yB1+c+P.cw*k:yB1,wt=P.wt*k,ht=.7*d,wd=3.4*d/2,hs=1.6*d/2;
    return {k,c,th,W,Ab,Bb,Ain:outside(Ab,Bw),Bin:outside(Bb,Aw),yA0,yA1,yB0,yB1,d,r,yo,yi,wt,ht,wd,hs,chord,
      cl:P.clen*k/2,cz:P.ch*k/2,cross:180-2*P.ang,ok:P.notch<P.lt/2&&Ab.length===4};}
  function pieces(P,D){const {k,c,Ab,Bb,Ain,Bin,yA0,yA1,yB0,yB1,r,yo,yi,wt,ht,wd,hs,cl,cz,chord}=D,out=[],bore=()=>A.circ(r+c,0,0);
    const put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    // 1 the outer lattice timber: its full section outside the crossing, cut back to the mid-plane inside it
    put(1,'lattice timber, outer layer',[xz(Ab,yA0,-c/2,bore()),...Ain.map(q=>xz(q,-c/2,yA1))],0,[0,0,0]);
    // 2 the inner lattice timber, let into the outer one the same depth from the other side
    put(2,'lattice timber, inner layer',[xz(Bb,c/2,yB1,bore()),...Bin.map(q=>xz(q,yB0,c/2))],3,[0,3*D.W,0]);
    if(chord){const ch=rect(-cl,cl,-cz,cz);
      put(3,'outer chord',[xz(ch,yo,yA0-c,bore())],4,[0,-3*D.W,0]);
      put(4,'inner chord',[xz(ch,yB1+c,yi,bore())],2,[0,4*D.W,0]);}
    // 5 the bolt: square head and its washer on the outer face, the shank through everything; 6 washer and nut on the inner face
    const y0=yo-c-wt-ht,len=(yi+c+wt+ht+.6*D.d)-y0;
    put(5,'bolt',[A.cube(2*hs,ht,2*hs,-hs,y0,-hs),alongY(A.extrude(A.disc(wd),wt,0).clone(),yo-c-wt),alongY(A.cyl(r,r,len),y0)],1,[0,-2*len,0]);
    const ring=A.disc(wd);ring.holes.push(A.circ(r+c,0,0));const sqn=A.poly([[-hs,-hs],[hs,-hs],[hs,hs],[-hs,hs]]);sqn.holes.push(A.circ(r+c,0,0));
    put(6,'nut and washer',[alongY(A.extrude(ring,wt,0),yi+c),alongY(A.extrude(sqn,ht,0),yi+c+wt)],0,[0,2*len,0]);
    return out;}
  // the elevation: a plan section through the bolt, as the 1989 joint detail draws it (x along the chord, y across the web)
  function elevation(svg,P,D){const {k,W,yA0,yA1,yB0,yB1,yo,yi,r,cl,chord}=D,hw=P.lw*k/2/Math.sin(D.th),o=[];
    const R=(x,X,y,Y,tok,x2='')=>o.push(`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(X-x).toFixed(2)}" height="${(Y-y).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2" ${x2}/>`);
    if(chord){R(-cl,cl,yo,yA0,'--p5');R(-cl,cl,yB1,yi,'--p6');}
    R(-hw,hw,yA0,0,'--p3');R(-hw,hw,0,yB1,'--p4');
    R(-hw,hw,0,yA1,'--p3','opacity=".35" stroke-dasharray="1 .6"');R(-hw,hw,yB0,0,'--p4','opacity=".35" stroke-dasharray="1 .6"');
    o.push(`<line x1="0" y1="${(yo-4).toFixed(1)}" x2="0" y2="${(yi+4).toFixed(1)}" stroke="var(--ink)" stroke-width="${(2*r).toFixed(2)}" opacity=".7"/>`);
    o.push(`<text x="${(hw+2).toFixed(1)}" y="1.2" font-size="3">web mid-plane — each timber let in ${P.notch} in</text>`);
    o.push(`<text x="${(-cl).toFixed(1)}" y="${(yi+9).toFixed(1)}" font-size="3">Section through the bolt. Dashed: what each notch removes.</text>`);
    svg.setAttribute('viewBox',`${(-cl-4).toFixed(1)} ${(yo-8).toFixed(1)} ${(2*cl+56).toFixed(1)} ${(yi-yo+22).toFixed(1)}`);svg.innerHTML=o.join('');}
  const haer='https://www.loc.gov/item/nh0177/',
    cw='https://commons.wikimedia.org/wiki/File:Assembly_Detail_-_Cornish-Windsor_Covered_Bridge,_Spanning_Connecticut_River_between_Cornish,_NH,_and_Windsor,_VT,_Cornish_City,_Sullivan_County,_NH_HAER_NH,10-CORN,2-_(sheet_5_of_5).tif';
  Atlas.run({title:'Town lattice node, notched and bolted',eyebrow:'design-library / joinery / town-lattice-node',
    blurb:'Where two squared lattice timbers cross in a Town lattice truss: each let 1¼ in into the other, a chord flat on each face of the web, one iron bolt through all four. The joint of the Cornish-Windsor Covered Bridge, 1866.',
    meta:[['Index','A6-35'],['Reference','✅ HAER NH-8, data pages 6 and 19–20, and Figure 4 (the 1989 joint detail)'],['Interfaces','lattice let into lattice 1¼ in; chords butted flat on the web; one bolt through the sandwich']],
    how:['Ithiel Town’s lattice truss (1820) is a web of planks crossing at a steep angle and pinned with treenails at every crossing. The Cornish-Windsor builders used squared 6x8 timbers instead, let into each other at every crossing and bolted — a regional form of the upper Connecticut Valley, of which this bridge is the last.',
      'Each timber is notched 1¼ in where the other crosses it, so their faces meet on the web’s mid-plane and the web is 9½ in thick. The notch walls bear against each other; the bolt only holds them closed. At a chord line a chord timber lies flat on each face — as built, not notched — and a 7/8 in bolt runs through chord, both lattice timbers and chord. Between chords a crossing takes a 5/8 in bolt.',
      'Going together: the outer lattice timber stands against the outer chord; the inner one comes in from the other side and drops its notch over the first; the inner chord goes on; the bolt goes through from outside, washer and nut on the inside.',
      '<a href="'+haer+'">HAER NH-8</a> states the timbers, the notch and both bolts, and quotes an 1892 description of the same joint: members “let into each other about one third and pinned by an iron bolt with washers.” Its Figure 4, the 1989 rehabilitation detail, draws the notch “typical in web and chord”; the report’s own text says that as built the lattice butted against the chords, and that is what is drawn here. The <a href="'+cw+'">assembly sheet</a> shows the web between its chords.',
      'Explode is the order reversed: nut off, bolt out, inner chord off, the inner timber lifted off its notch, the outer chord off. The outer timber stays.',
      'GAP: a real coupon takes an M3 bolt, and none is recorded; the printed bolt is a headed pin. The notch is the point of the coupon — print both lattice timbers on their broad face so the notch floors are flat.',
      'Outer timber --p3 Overture red PETG; inner timber --p4 Overture white; outer chord --p5 Overture green; inner chord --p6 Anycubic translucent clear; bolt --p7 Anycubic translucent grey; nut and washer --p1 Anycubic translucent purple.'],
    public:{title:'Town lattice node, notched and bolted',eyebrow:'Moraine Works / joinery / Town lattice node',
      blurb:'Where two squared lattice timbers cross in a Town lattice truss: each let 1¼ in into the other, a chord flat on each face of the web, one iron bolt through all four — the joint of the Cornish-Windsor Covered Bridge, 1866.',
      meta:[['Reference','✅ Historic American Engineering Record NH-8, data pages and the 1989 joint detail'],['Interfaces','lattice let into lattice; chords flat on the web; one bolt through all four']],
      how:['A Town lattice truss has no posts and no single diagonals: its web is a close lattice of timbers crossing at a steep angle, held between chords above and below. Ithiel Town patented it in 1820 with planks pinned by treenails. The builders of the Cornish-Windsor bridge used squared timbers instead, notched into each other and bolted.',
        'Each 6x8 timber is let 1¼ in into the other where they cross, so the two faces meet on the middle of the web and the web is 9½ in thick. The walls of the notches bear on each other; the bolt holds them closed.',
        'Where a chord crosses, a chord timber lies flat on each face of the web and a 7/8 in bolt runs through all four. As built the lattice was not notched for the chords. Between chords a crossing takes a smaller, 5/8 in bolt.',
        'The <a href="'+haer+'">engineering record</a> states the timbers, the notch and both bolts, and quotes an 1892 visitor: the members were “let into each other about one third and pinned by an iron bolt with washers.”',
        'Explode reverses the assembly: nut, bolt, inner chord, the inner timber off its notch, the outer chord. The Node choice drops the chords to show a crossing in the open web.']},
    params:P,controls:[
      {type:'choice',key:'node',label:'Node',options:[{label:'at a chord',set:{node:'chord'}},{label:'in the web',set:{node:'web'}}],note:'At a chord line, or a crossing between chords with its smaller bolt.',affects:'all'},
      {key:'ang',label:'Lattice angle',min:40,max:60,step:.5,unit:'°',note:'Rebuilds. From the chord; Cornish-Windsor’s diamonds, 4 ft by 4 ft 11⅜ in, make 51°.',affects:'all'},
      {key:'notch',label:'Notch',min:.5,max:2.5,step:.125,unit:' in',note:'Rebuilds. Each timber’s notch; the web is twice the timber less twice this.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every bearing face and the bores.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -40 200 80',
    readouts:(P,D)=>[['Web thickness',(D.W/D.k).toFixed(2)+' in',D.ok?'ok':'warn'],['Crossing angle',D.cross.toFixed(1)+'° between the timbers','ok'],
      ['Bolt',D.chord?'7/8 in through chord, both timbers and chord':'5/8 in through both timbers','ok'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],
      ['Assembly order','outer timber · inner timber onto its notch · '+(D.chord?'chords · ':'')+'bolt → · washer and nut']],
    works:{touch:[['lattice timber, inner layer','lattice timber, outer layer'],['outer chord','lattice timber, outer layer'],['inner chord','lattice timber, inner layer'],['bolt','outer chord'],['nut and washer','inner chord']]},
    parts:[{n:1,name:'lattice timber, outer layer',tok:'--p3',qty:1,status:'design'},{n:2,name:'lattice timber, inner layer',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'outer chord',tok:'--p5',qty:1,status:'design'},{n:4,name:'inner chord',tok:'--p6',qty:1,status:'design'},
      {n:5,name:'bolt',tok:'--p7',qty:1,status:'design'},{n:6,name:'nut and washer',tok:'--p1',qty:1,status:'design'}],
    view:(P,D)=>({center:[0,0,0],span:2.9*D.cl,theta:-2.3,phi:1.15})
  });
})();
