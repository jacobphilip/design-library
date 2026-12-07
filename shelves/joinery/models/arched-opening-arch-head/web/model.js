// A10-42 · Round-arched opening framed under a flat header with a sawn arch head ⚠ HABS TX-142, sheet 9 (the House of the Seasons) draws the
// cupola's twelve round-arched openings, 2 ft 4 in wide, but not their framing. The common way, estimated: full studs either side, a flat header at
// the crown, a block sawn to the half-round from a plank as deep as the wall nailed between the studs under it; a rough sill and cripples.
// Defaults (mm, a coupon at 1:6): 2x6 studs, an opening 28 in wide, its crown 10 ft up, a 1 1/2 in crown on the arch head. Built 2026-10-16.
(function () {
  const A=Atlas,S=25.4/6,P={clr:.2};
  const area=Q=>{let s=0;for(let i=0;i<Q.length;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%Q.length];s+=a*d-c*b;}return s/2;},ccw=Q=>area(Q)<0?Q.slice().reverse():Q;
  const pr=(Q,z0,z1)=>A.extrude(A.poly(ccw(Q)),z1-z0,z0);                                   // a plan polygon, z0..z1
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  // a member in a vertical plane: q a polygon in (s, z), s along the plan direction d from o, t thick centred on the line
  const mem=(o,d,q,t)=>A.extrude(A.poly(ccw(q)),t).rotateX(Math.PI/2).translate(0,t/2,0).rotateZ(Math.atan2(d[1],d[0])).translate(o[0],o[1],0);
  const clip=(Q,a,b,k)=>{const o=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],fp=a*p[0]+b*p[1]-k,fq=a*q[0]+b*q[1]-k;if(fp<=0)o.push(p);if(fp*fq<0){const t=fp/(fp-fq);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return o;};
  // a wall along x, its outer face on y = 0, depth sd; one round-arched opening w wide, its crown at zc
  function derive(P){const c=P.clr,w=28*S,r=w/2,st=2*S,sd=6*S;return {c,w,r,st,sd,zs:0,z0:24*S,zc:120*S,crn:1.5*S,L:w+2*st+16*S,H:140*S};}
  function pieces(P,D){const {c,w,r,st,sd,z0,zc,crn,H}=D,out=[],pc=(part,tag,geos,stage,explode)=>out.push({part,tag,geos,at:[0,0,0],stage,explode});
    const x0=st+c+8*S,x1=x0+w,spr=zc-r,a=(x0+x1)/2;
    pc(1,'sole',[box(0,0,0,x1+st+c+8*S,sd,st)],5,[0,0,0]);
    pc(2,'studs beside the opening',[box(x0-st-c,0,st+c,x0-c,sd,H),box(x1+c,0,st+c,x1+st+c,sd,H)],4,[0,-1.2*H,0]);
    pc(3,'rough sill and the cripple under it',[box(x0,0,z0-st,x1,sd,z0-c),box(a-st/2,0,st+c,a+st/2,sd,z0-st-c)],3,[0,-.8*H,.2*H]);
    const arc=[];for(let k=1;k<16;k++){const th=Math.PI*k/16;arc.push([a+r*Math.cos(th),spr+r*Math.sin(th)]);}
    pc(4,'arch head, sawn to the round',[A.extrude(A.poly(ccw([[x0,spr],[x0,zc+crn],[x1,zc+crn],[x1,spr],...arc])),sd).rotateX(Math.PI/2).translate(0,sd,0)],2,[0,-.6*H,.3*H]);
    pc(5,'header, flat',[box(x0,0,zc+crn+c,x1,sd,zc+crn+st)],1,[0,0,.4*H]);
    pc(6,'cripple over the header and the cap',[box(a-st/2,0,zc+crn+st+c,a+st/2,sd,H-c),box(0,0,H+c,x1+st+c+8*S,sd,H+c+st)],0,[0,0,.8*H]);
    return out;}
  function elevation(svg,P,D){const {c,w,r,st,z0,zc,crn,H}=D,o=[],pg=(Q,tok)=>o.push(`<polygon points="${Q.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    const x0=st+c+8*S,x1=x0+w,spr=zc-r,a=(x0+x1)/2,arc=[];for(let k=1;k<16;k++){const th=Math.PI*k/16;arc.push([a+r*Math.cos(th),spr+r*Math.sin(th)]);}
    pg([[x0-st-c,st],[x0-c,st],[x0-c,H],[x0-st-c,H]],'--p4');pg([[x1+c,st],[x1+st+c,st],[x1+st+c,H],[x1+c,H]],'--p4');pg([[x0,spr],[x0,zc+crn],[x1,zc+crn],[x1,spr],...arc],'--p6');
    pg([[x0,zc+crn+c],[x1,zc+crn+c],[x1,zc+crn+st],[x0,zc+crn+st]],'--p5');pg([[x0,z0-st],[x1,z0-st],[x1,z0-c],[x0,z0-c]],'--p3');
    o.push(`<text x="-20" y="12" font-size="5">Elevation: the arch head sawn to the opening's half-round, nailed between the studs under a flat header</text>`);
    svg.setAttribute('viewBox',`-25 ${-(H+10*S).toFixed(0)} ${(x1+40*S).toFixed(0)} ${(H+20*S).toFixed(0)}`);svg.innerHTML=o.join('');}
  const readouts=(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Opening',(D.w/S).toFixed(0)+' in wide, a half-round head','ok'],['Arch head','sawn from a plank the wall\'s depth','ok']];
  const how=['A round-arched window in a stud wall is framed square and the arch is put inside the square. The studs either side run full height, a flat header spans between them at the arch\'s crown, and a block sawn from a plank, as deep as the wall, is cut to the half-round and nailed between the studs under the header. The sash\'s frame is set against its curve.',
    'The House of the Seasons\' lantern has twelve of them, three on each side, 2 ft 4 in wide on 2 ft 1 in piers. Its drawings show the openings and their glass but not the framing, so this is how such an opening is commonly framed, not a drawn detail.',
    'Explode lifts the cap and the cripple, the header, the arch head and the rough sill, and draws the studs off the sole.'];

  Atlas.run({title:"Round-arched opening: a sawn arch head under a flat header",eyebrow:'design-library / joinery / arched-opening-arch-head',blurb:"A round-arched window in a stud wall: framed square, full studs either side and a flat header at the crown, and an arch head sawn to the half-round nailed between the studs under it.",
    meta:[['Index','A10-42'],['Reference',"\u26a0 the openings from HABS TX-142, sheet 9; the framing is the usual way, not drawn"],['Interfaces',"studs either side \u00b7 arch head nailed between them \u00b7 flat header over it \u00b7 rough sill and cripples"]],
    how:[...how,"Sole --p3 Overture green PETG; studs --p4 Overture white PETG; rough sill and cripple --p7 Anycubic translucent grey PETG; arch head --p6 Anycubic translucent clear PETG; header --p5 Overture red PETG; cripple and cap --p1 Anycubic translucent purple PETG."],
    public:{title:"Round-arched opening framed",eyebrow:'Moraine Works / joinery / '+"Round-arched opening framed",blurb:"A round-arched window in a stud wall: framed square, full studs either side and a flat header at the crown, and an arch head sawn to the half-round nailed between the studs under it.",meta:[['Reference',"\u26a0 the openings from HABS TX-142, sheet 9; the framing is the usual way, not drawn"],['Interfaces',"studs either side \u00b7 arch head nailed between them \u00b7 flat header over it \u00b7 rough sill and cripples"]],how},
    params:P,controls:[{key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Rebuilds. The gap at every face.',affects:'all'}],
    derive,pieces,elevation,elevationBox:"-25 -640 290 680",readouts,works:{touch:[["studs beside the opening", "sole"], ["arch head", "studs beside the opening"], ["header", "arch head"], ["rough sill", "studs beside the opening"]]},parts:[{"n": 1, "name": "sole", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "studs beside the opening", "tok": "--p4", "qty": 2, "status": "design"}, {"n": 3, "name": "rough sill and cripple", "tok": "--p7", "qty": 2, "status": "design"}, {"n": 4, "name": "arch head", "tok": "--p6", "qty": 1, "status": "design"}, {"n": 5, "name": "header", "tok": "--p5", "qty": 1, "status": "design"}, {"n": 6, "name": "cripple and cap", "tok": "--p1", "qty": 2, "status": "design"}],view:(P,D)=>({center:[110,20,300],span:900,theta:-1.75,phi:1.35})});
})();
