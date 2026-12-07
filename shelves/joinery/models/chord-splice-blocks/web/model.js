// A6-36 · Spaced chord splice on shear blocks ✅ HAER NH-8 data p. 6 and Figure 4 (Cornish-Windsor, 1866):
// a 5x10 against the web and a 3x10 outside it, 1¾ in apart, on 10x10x1¾ shear blocks. Butts between bolt
// lines, staggered, are the bridge page estimate — the sheet does not locate them. Coupon: the 5x10 butted
// between two bolts, one 3x10 running through, a block and a bolt at each. Web left out (that node is A6-35).
// Section at 2.5 mm/in; 3 in of stick past each block. Bolt spacing defaults to 18 in so the coupon is short;
// the lattice pitch on the bridge is 4 ft (slider). Head and nut at the A6-35 washer width (3.4× the bolt).
// LOAD ±x along the chord. The butt faces do not stop it — they are the break. Each bolt bears on the bore
// walls of the broken timber and of the unbroken plank; the block side faces take the shear between them.
// Defaults: 0.20 mm on each block face and each bore, 0.40 mm at the butt, nut cheek 2.4 mm. Bay and
// clearance rebuild; Explode is staged motion. Nuts −y 0, bolts +y 1, plank +y 2, blocks +y 3, halves ±x 4.
(function () {
  const A=Atlas,P={sc:2.5,t5:5,t3:3,deep:10,blk:10,gp:1.75,bolt:.875,bay:18,tail:3,clr:.2};
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
  const xz=(pts,y,Y,holes)=>{const q=A.poly(pts);for(const h of holes||[])q.holes.push(h);return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  function derive(P){
    const k=P.sc,c=P.clr,d=P.deep*k,t5=P.t5*k,t3=P.t3*k,gp=P.gp*k,bL=P.blk*k,dia=P.bolt*k,r=dia/2,rb=r+c;
    const hs=1.7*dia,ht=.7*dia,proud=.55*dia,yBa=t5+c,yBb=yBa+gp,y3a=yBb+c,y3b=y3a+t3,zc=d/2;
    const yNut1=-c,yNut0=yNut1-ht,ySh0=yNut0-proud,yHead0=y3b+c,bx=P.bay*k/2,xEnd=bx+bL/2+P.tail*k,shLen=yHead0-ySh0;
    const plankEx=22,blockEx=14;   // block lift stays short of the parked plank; bolt travel clears that plank too
    return {k,c,d,t5,t3,bL,r,rb,hs,ht,yBa,yBb,y3a,y3b,zc,yNut0,yNut1,ySh0,yHead0,bx,xEnd,shLen,
      wall:hs-rb,buttClear:bx-bL/2-c,nutEx:(yNut1-ySh0)+3,boltEx:shLen+plankEx+4,plankEx,blockEx,halfEx:24};
  }
  function pieces(P,D){
    const {c,d,t5,yBa,yBb,y3a,y3b,bx,bL,xEnd,r,rb,hs,ht,zc,yNut0,yNut1,ySh0,yHead0,shLen,nutEx,boltEx,plankEx,blockEx,halfEx}=D,out=[];
    const bore=x=>A.circ(rb,x,zc),put=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const shank=x=>A.cyl(r,r,shLen).rotateX(-Math.PI/2).translate(x,ySh0,zc);
    put(1,'chord timber, west half',[xz(rect(-xEnd,-c,0,d),0,t5,[bore(-bx)])],4,[-halfEx,0,0]);
    put(1,'chord timber, east half',[xz(rect(c,xEnd,0,d),0,t5,[bore(bx)])],4,[halfEx,0,0]);
    put(2,'chord plank',[xz(rect(-xEnd,xEnd,0,d),y3a,y3b,[bore(-bx),bore(bx)])],2,[0,plankEx,0]);
    for(const s of [-1,1]){const x=s*bx,side=s<0?'west':'east';
      put(3,`shear block, ${side}`,[xz(rect(x-bL/2,x+bL/2,0,d),yBa,yBb,[bore(x)])],3,[0,blockEx,0]);
      put(4,`bolt, ${side}`,[shank(x),A.cube(2*hs,ht,2*hs,x-hs,yHead0,zc-hs)],1,[0,boltEx,0]);
      put(5,`nut, ${side}`,[xz(rect(x-hs,x+hs,zc-hs,zc+hs),yNut0,yNut1,[bore(x)])],0,[0,-nutEx,0]);}
    return out;
  }
  function elevation(svg,P,D){
    const {xEnd,c,t5,yBa,yBb,y3a,y3b,bx,bL,r,hs,ht,yNut0,yNut1,ySh0,yHead0}=D,o=[];
    const R=(x,X,y,Y,tok)=>o.push(`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(X-x).toFixed(2)}" height="${(Y-y).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    R(-xEnd,-c,0,t5,'--p3');R(c,xEnd,0,t5,'--p3');
    R(-bx-bL/2,-bx+bL/2,yBa,yBb,'--p5');R(bx-bL/2,bx+bL/2,yBa,yBb,'--p5');
    R(-xEnd,xEnd,y3a,y3b,'--p4');
    for(const s of [-1,1]){const x=s*bx;R(x-r,x+r,ySh0,yHead0,'--p6');R(x-hs,x+hs,yHead0,yHead0+ht,'--p6');R(x-hs,x+hs,yNut0,yNut1,'--p1');}
    const yA=yNut0-5;
    o.push(`<path d="M${(-bx).toFixed(2)},${yA.toFixed(2)} H${bx.toFixed(2)} m-2.6,-1.5 l2.6,1.5 -2.6,1.5" fill="none" stroke="var(--ink)" stroke-width=".35"/>`);
    o.push(`<text x="${(-xEnd).toFixed(1)}" y="${(yHead0+ht+6).toFixed(1)}" font-size="3.2">Plan through the bolts. Chord force, either way, passes the butt in the unbroken plank.</text>`);
    o.push(`<text x="${(-xEnd).toFixed(1)}" y="${(yHead0+ht+10.4).toFixed(1)}" font-size="3.2">The butt faces do not bear. Bolts stop on the bore walls; the blocks stop on the two inner faces.</text>`);
    const y0=yA-6,y1=yHead0+ht+16;
    svg.setAttribute('viewBox',`${(-xEnd-6).toFixed(1)} ${y0.toFixed(1)} ${(2*xEnd+170).toFixed(1)} ${(y1-y0).toFixed(1)}`);
    svg.innerHTML=o.join('');
  }
  const haer='https://www.loc.gov/item/nh0177/';
  Atlas.run({title:'Spaced chord splice on shear blocks',eyebrow:'design-library / joinery / chord-splice-blocks',
    blurb:'A Town-lattice chord of a 5x10 against the web and a 3x10 plank outside it, spaced on shear blocks. One member is butted between two bolts; the other runs through and carries that joint.',
    meta:[['Index','A6-36'],['Reference','✅ HAER NH-8 data p. 6 and Figure 4'],['Interfaces','butt between the bolts; one block at each bolt; one bolt through timber, block and plank']],
    how:['For lengthening a chord of a Town lattice truss past one stick. The 5x10 is cut between two bolts and the 3x10 runs through, unbroken. Force in the cut timber goes into its bolt, across the shear block, and into the plank, which carries it past the butt and back into the other half at the next bolt. The butt faces are the break. They do not bear.',
      'Together: the two halves of the 5x10 lie against the web — the lattice crossing is its own joint, not drawn here — with a 10x10x1¾ block on each bolt line, the 3x10 on the blocks, and a bolt through all three from the plank side. The nut is on the timber side. The plank is cut the same way one bay along, where this timber is the unbroken one, so the two butts never share a bay.',
      '<a href="'+haer+'">HAER NH-8</a> states the upper chord as one 3x10 plank and one 5x10 timber with shear blocks between them, and Figure 4 sizes the block 10x10x1¾ at a butt. It does not locate the butts. The bridge page puts them every 20 ft, staggered, between the bolt lines, and that is the reading drawn here.',
      'Explode is the raising reversed: the nut off the back, the bolt out through the plank, the plank off, the blocks off, then the two halves apart along the chord. The spacing slider opens the bay out to the 4 ft lattice pitch; the default is a short length of the same section.',
      'Print the timber, the plank and the blocks on an inner face so each bore stands vertical, and the bolts and nuts on end. The block is the thin part, 4.4 mm. GAP: the real bolts are 7/8 in iron, and none are recorded here — the printed pin is the stand-in.',
      'Timber --p3 Overture red PETG; plank --p4 Overture white; blocks --p5 Overture green; bolts --p6 Anycubic translucent grey; nuts --p1 Anycubic translucent purple. Five colours: the two chord members, the blocks that space them, and the two fastener parts.'],
    public:{title:'Spaced chord splice on shear blocks',eyebrow:'Moraine Works / joinery / Spaced chord splice',
      blurb:'How a timber truss lengthens a chord built from two members with a gap between them: one is cut, the other runs past the cut, and blocks and bolts carry the force across.',
      meta:[['Reference','✅ Historic American Engineering Record NH-8, data page 6 and Figure 4'],['Interfaces','butt between the bolts; a shear block at each bolt; one bolt through timber, block and plank']],
      how:['A chord of this truss is two members with a gap between them: a 5x10 against the web and a 3x10 plank outside it, held apart by 10x10x1¾ blocks, one at every bolt. The bolt clamps the three together.',
        'Neither member is long enough for the span, so each is butted between two bolts and the other runs through unbroken. The force in the cut member goes into the bolt, through the block, and into the member that is still whole. The faces of the cut do not bear — the block and the bolts are the joint.',
        'The two cuts are staggered, one bay apart, so they never fall on the same pair of bolts. This page shows one of them: the 5x10 cut, the plank continuous, a block and a bolt on each side. The plank is cut the same way where the timber is still whole.',
        'The <a href="'+haer+'">engineering record</a> of the Cornish-Windsor Covered Bridge, built in 1866, states the plank, the timber and the shear block. It does not say where the butts fall. Between the bolts is where a splice of this kind has to put them.',
        'Explode runs the assembly backwards: nuts, bolts, plank, blocks, then the two halves of the timber apart along the chord. Print the members on a face so each bore stands vertical.']},
    params:P,controls:[
      {key:'bay',label:'Bolt spacing',min:14,max:48,step:1,unit:' in',note:'Rebuilds. Inches between the two bolts. 48 is the bridge lattice pitch; less keeps the coupon a short length. The butt stays between them.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. Gap on each block face and in each bore. The butt opens by twice this.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-50 -16 220 70',
    readouts:(P,D)=>[['Fit per face',D.c.toFixed(2)+' mm','ok'],['Butt gap',(2*D.c).toFixed(2)+' mm','ok'],
      ['Bore, each side',D.c.toFixed(2)+' mm','ok'],['Nut and head cheek',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],
      ['Block clear of the butt',D.buttClear.toFixed(1)+' mm',D.buttClear<1?'warn':'ok'],
      ['Bolt spacing',P.bay+' in'+(P.bay<48?' — bridge pitch is 4 ft':' — the bridge pitch'),'ok'],
      ['Assembly order','nuts off · bolts out · plank off · blocks off · the two timbers apart']],
    works:{stroke:'explode',touch:[['shear block, west','chord timber, west half'],['shear block, east','chord timber, east half'],
      ['chord plank','shear block, west'],['chord plank','shear block, east'],['bolt, west','chord plank'],['bolt, east','chord timber, east half'],
      ['nut, west','chord timber, west half'],['nut, east','bolt, east']]},
    parts:[{n:1,name:'chord timber',tok:'--p3',qty:2,status:'design'},{n:2,name:'chord plank',tok:'--p4',qty:1,status:'design'},
      {n:3,name:'shear blocks',tok:'--p5',qty:2,status:'design'},{n:4,name:'bolts',tok:'--p6',qty:2,status:'design'},
      {n:5,name:'nuts',tok:'--p1',qty:2,status:'design'}],
    view:(P,D)=>({center:[0,D.y3b/2,D.d/2],span:1.2*(2*D.xEnd),theta:-.6,phi:1.12})
  });
})();
