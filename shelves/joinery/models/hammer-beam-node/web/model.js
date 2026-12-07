// A6-27 · Hammer-beam node · INDEX ☑ session reading, no source drawing. Picture: reference/timber-framing/Westminster-Hall-Houses-of-Parliament-London-SW1-geograp.jpg.
// Wall post 150×150 · hammer beam 150×250 cantilevered +x on the post top · hammer post 150×150 tenoned down into the beam's inner end ·
// arch brace 105×150 under it from the post · principal foot 150×250 at rise/12 seated on the beam over the post. 6x → stock 20 = 150 mm.
// Load: principal seat and hammer post press −z on the beam; the brace props the inner end, pushing −x into the post's heel and −z down the post to
// the wall; the +x pull the brace puts on the beam is held by the pegged post tenon.
// Choices: the post-top tenon rises INTO the beam (the beam bears on the post's shoulders; a side tenon would carry the cantilever in shear).
// Each brace end is a Versatz seat: a heel `heel`·stock deep cut normal to the chord (takes the brace's push) plus a toe flush on the host face
// (post face at the foot, soffit at the head); foot tenon along the chord, head tenon vertical so the beam drops on. Tenons and brace 0.5·stock wide.
// Dimension controls (rebuild): stock, rise, brace_foot, sag, clr. Motion, view-only: open. Explode: pegs −y (0), hammer post + principal +z (1), beam +z (2), brace out along its chord then +x (3).
// Default gaps: tenon cheeks and ends .20, peg in bore .20, bearing faces 0. GAP: chisels and a mallet are not recorded; no 6x timber is — a purchase.
(function () {
  const A=Atlas,P={stock:20,post_h:3,beam_l:2.2,beam_d:1.25,hp_h:1.5,brace_d:.7,brace_foot:.9,sag:.3,heel:.35,tw:.5,tx:.4,tt:.3,tb:.25,tl:.5,tv:.35,
    rise:9,prin_d:1.25,peg:.12,peg_proud:.2,clr:.2,open:0};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xz=(pts,y,Y,holes=[])=>{const q=A.poly(pts);for(const h of holes)q.holes.push(A.poly(h));return A.extrude(q,Y-y,0).rotateX(Math.PI/2).translate(0,Y,0);};
  const sq=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]];
  function derive(P){
    const s=P.stock,c=P.clr,Hp=s*P.post_h,Lb=s*P.beam_l,hb=s*P.beam_d,Hh=s*P.hp_h,d=s*P.brace_d,zf=s*P.brace_foot,sag=s*P.sag,hd=s*P.heel;
    const w=s*P.tw/2,tx=s*P.tx/2,tt=s*P.tt,tb=s*P.tb,tl=s*P.tl,tv=s*P.tv,p=s*P.peg,r=p/2+c,al=Math.atan2(P.rise,12),hpr=s*P.prin_d;
    const ph=Math.atan2(Hp-zf,Lb-s/2),cs=Math.cos(ph),sn=Math.sin(ph),F=[d/2*sn-hd,zf];          // chord frame: heel corner hd inside the post
    const uv=(u,v)=>[F[0]+u*cs-v*sn,F[1]+u*sn+v*cs],Lc=(Hp+hd-d/2*cs-zf)/sn,vc=d/2-hd/sn,vh=d/2-hd/cs;
    const N=24,back=[],belly=[];
    for(let i=0;i<=N;i++){const u=Lc*i/N,h=sag*Math.sin(Math.PI*i/N)**2;back.push(uv(u,d/2+h));belly.push(uv(u,-d/2+h));}
    const fh=[0,zf+vc*cs],hh=[uv(Lc,vh)[0],Hp],toe0=[0,zf-(F[0]+d/2*sn)*sn/cs-d/2*cs],toe1=[F[0]+(Hp-zf+d/2*cs)*cs/sn+d/2*sn,Hp];
    let i=1;while(back[i][0]<0)i++;let a=back[i-1],b=back[i],t=a[0]/(a[0]-b[0]);const footNotch=[...back.slice(0,i),[0,a[1]+t*(b[1]-a[1])]];
    let j=N-1;while(back[j][1]>Hp)j--;a=back[j];b=back[j+1];t=(Hp-a[1])/(b[1]-a[1]);const headNotch=[[a[0]+t*(b[0]-a[0]),Hp],...back.slice(j+1)];
    const vt1=d/2-s*.05,vt0=vt1-tb,vm=(vt0+vt1)/2;                                                   // foot tenon sits in the heel, 1 mm under its corner
    const cot=cs/sn,xt=uv(Lc,(vh+d/2)/2)[0],zh=x=>Hp-(x-hh[0])*cot,zt=zh(xt)+tv,zp=(zt+zh(xt-r))/2,x1=xt-tb/2-c,x2=xt+tb/2+c;
    const xe=Lb-1.1*s,E1=[xe,Hp+hb+xe*Math.tan(al)],E2=[xe-hpr*Math.sin(al),E1[1]+hpr*Math.cos(al)],zT=Hp+hb+hpr/Math.cos(al)-s*Math.tan(al);
    const squv=(u,v,h)=>[uv(u-h,v-h),uv(u+h,v-h),uv(u+h,v+h),uv(u-h,v+h)],vt=(x,z0,z1)=>[[x-tx,z0],[x+tx,z0],[x+tx,z1],[x-tx,z1]];
    const mort=(x,z0,z1,e)=>[[x-e*(tx+c),z0],[x-e*(tx+c),z1],[x+e*(tx+c),z1],[x+e*(tx+c),z0]];
    const O={post:[[-s,0],[0,0],[0,Hp],[-s,Hp]],beam:[[-s,Hp],[Lb,Hp],[Lb,Hp+hb],[-s,Hp+hb]],
      postStrip:[[-s,0],[0,0],fh,uv(0,vt0-c),uv(-tl-c,vt0-c),uv(-tl-c,vt1+c),uv(0,vt1+c),...footNotch,[0,Hp],[-s,Hp]],
      beamStrip:[[-s,Hp],...mort(-s/2,Hp,Hp+tt+c,1),...headNotch,[x1,zh(x1)],[x1,zt+c],[x2,zt+c],[x2,zh(x2)],hh,[Lb,Hp],[Lb,Hp+hb],
        ...mort(Lb-s/2,Hp+hb,Hp+hb-tt-c,-1),...mort(-s/2,Hp+hb,Hp+hb-tt-c,-1),[-s,Hp+hb]],
      postT:vt(-s/2,Hp,Hp+tt),hamT:vt(Lb-s/2,Hp+hb-tt,Hp+hb),prinT:vt(-s/2,Hp+hb-tt,Hp+hb),ham:[[Lb-s,Hp+hb],[Lb,Hp+hb],[Lb,Hp+hb+Hh],[Lb-s,Hp+hb+Hh]],
      body:[...back,hh,toe1,...belly.slice().reverse(),toe0,fh],footT:[uv(-tl,vt0),uv(0,vt0),uv(0,vt1),uv(-tl,vt1)],
      headT:[[xt-tb/2,zh(xt-tb/2)],[xt+tb/2,zh(xt+tb/2)],[xt+tb/2,zt],[xt-tb/2,zt]],prin:[[-s,Hp+hb],[0,Hp+hb],E1,E2,[-s,zT]],
      bores:[sq(-s/2,Hp+tt/2,r),sq(-s/2,Hp+hb-tt/2,r),sq(Lb-s/2,Hp+hb-tt/2,r),sq(xt,zp,r)],footBore:squv(-tl/2,vm,r),
      pegs:[sq(-s/2,Hp+tt/2,p/2),sq(-s/2,Hp+hb-tt/2,p/2),sq(Lb-s/2,Hp+hb-tt/2,p/2),squv(-tl/2,vm,p/2),sq(xt,zp,p/2)]};
    const free=back.slice(2*N/5,3*N/5+1),corner=Math.min(...free.map(q=>q[0]),...free.map(q=>Hp-q[1]));   // the arch's back at mid-span vs post face and soffit
    return {s,c,Hp,Lb,hb,Hh,d,zf,w,tx,tt,tl,tv,p,r,al,ph,cs,sn,O,corner,wall:s+uv(-tl-c,vt1+c)[0],toeWall:-uv(0,vt0-c)[0],endClear:Lb-toe1[0],
      between:hb-2*(tt+c),over:Hp+hb-tt-c-zt-c,footWood:uv(-tl-c,vt0-c)[1]};
  }
  function pieces(P,D){
    const {s,c,Hp,Lb,hb,Hh,w,tl,cs,sn,O}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,at,stage,explode});
    pc(1,'wall post left cheek',[xz(O.post,-s/2,-w-c,[O.footBore])]);
    pc(1,'wall post right cheek',[xz(O.post,w+c,s/2,[O.footBore])]);
    pc(1,'wall post seat strip',[xz(O.postStrip,-w-c,w+c)]);
    pc(1,'wall post top tenon',[xz(O.postT,-w,w,[O.bores[0]])]);
    const up1=[0,0,s*2.25],up2=[0,0,s*1.5];
    pc(2,'hammer beam left cheek',[xz(O.beam,-s/2,-w-c,O.bores)],2,up2);
    pc(2,'hammer beam right cheek',[xz(O.beam,w+c,s/2,O.bores)],2,up2);
    pc(2,'hammer beam mortised strip',[xz(O.beamStrip,-w-c,w+c)],2,up2);
    const du=tl+2*c+2,out3=[[du*cs,0,du*sn],[du*cs+1.5*s,0,du*sn]];
    pc(3,'brace arch',[xz(O.body,-w,w)],3,out3);
    pc(3,'brace foot tenon',[xz(O.footT,-w,w,[O.footBore])],3,out3);
    pc(3,'brace head tenon',[xz(O.headT,-w,w,[O.bores[3]])],3,out3);
    pc(4,'hammer post shaft',[box(Lb-s,Lb,-s/2,s/2,Hp+hb,Hp+hb+Hh)],1,up1);
    pc(4,'hammer post tenon',[xz(O.hamT,-w,w,[O.bores[2]])],1,up1);
    pc(5,'principal foot',[xz(O.prin,-s/2,s/2)],1,up1);
    pc(5,'principal tenon',[xz(O.prinT,-w,w,[O.bores[1]])],1,up1);
    const y0=-s/2-s*P.peg_proud,y1=s/2+s*P.peg_proud,pegEx=[0,-2.5*s,0],pat=[0,-P.open,0];
    ['peg 1 post tenon','peg 2 principal','peg 3 hammer tenon','peg 4 brace foot','peg 5 brace head'].forEach((tag,k)=>pc(6,tag,[xz(O.pegs[k],y0,y1)],0,pegEx,pat));
    return out;
  }
  function elevation(svg,P,D){
    const {s,Hp,Lb,hb,Hh,zf,O}=D,o=[];
    const poly=(a,tok)=>o.push(`<polygon points="${a.map(([x,z])=>`${x},${-z}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    svg.setAttribute('viewBox',`${-s-14} ${-(Hp+hb+Hh)-16} ${Lb+s+30} ${Hp+hb+Hh+30}`);
    poly(O.postStrip,'--p3');poly(O.postT,'--p3');poly(O.beamStrip,'--p4');poly(O.ham,'--p6');poly(O.hamT,'--p6');
    poly(O.body,'--p5');poly(O.footT,'--p5');poly(O.headT,'--p5');poly(O.prin,'--p1');poly(O.prinT,'--p1');O.pegs.forEach(q=>poly(q,'--p7'));
    o.push(`<path d="M${Lb-s/2},${-(Hp+hb+Hh)-12}v9m-2,-3l2,3 2,-3 M${-s-3},${-zf}h-8m2,-2l-2,2 2,2" stroke="var(--ink)" fill="none" stroke-width=".4"/>`);
    o.push(`<text x="${-s-12}" y="10" font-size="3">Section · roof ↓ hammer post → beam → brace · brace thrust → wall post</text>`);svg.innerHTML=o.join('');
  }
  Atlas.run({title:'Hammer-beam node',eyebrow:'design-library / joinery / hammer-beam-node',
    blurb:'A wall post carries a hammer beam that cantilevers into the hall; a hammer post stands on its inner end, an arch brace props it from below and the principal’s foot sits on it over the wall. Five pegged tenons, one thrust path.',
    meta:[['Index','A6-27'],['Name','☑ session reading — Westminster Hall'],['Timber','6x: post 150², beam 150×250']],
    how:['Roof load comes down the principal onto the beam over the post and down the hammer post onto the beam’s cantilevered inner end. The brace props that end: its thrust goes −x into the post’s heel and −z down the post to the wall — the hammer-beam trick of roofing a hall with no tie across it.',
      'Order: slide the brace’s foot tenon into the post, drop the beam over the post tenon and the brace’s vertical head tenon, stand the hammer post and the principal foot on the beam, drive the five pegs. Explode reverses it in four stages.',
      'Each brace end is a Versatz seat: a heel cut square to the brace and housed 7 mm into the post or beam takes the push, a toe flush on the face steadies it, so the force goes into wood and not onto a tenon cheek. The pegged post tenon holds the inward pull the brace puts on the beam. The node is a session reading of Westminster Hall, not a measured drawing.',
      'GAP: chisels and a mallet are not recorded, and no 6x timber is — a purchase. In pine let the brace’s grain follow its curve or the tenon roots shear; in PETG those roots cross layers, so print the brace flat.',
      'Post --p3 Overture red PETG; beam --p4 Overture white; brace --p5 Overture green; hammer post --p6 Anycubic translucent purple; principal --p1 Overture black; pegs --p7 Anycubic translucent grey. Post and beam on a side face, principal on its plumb cut, pegs lengthwise.'],
    public:{title:'Hammer-beam node',eyebrow:'Moraine Works / joinery / hammer-beam node',
      blurb:'A beam that sticks out from the wall with only a curved brace under it, carrying a post that carries the roof: the joint that lets a hall go without a tie beam.',
      meta:[['Joint','A6-27'],['Seen at','Westminster Hall'],['Pitch','rise in 12']],
      how:['The roof pushes down through the principal rafter and the hammer post onto a beam that projects from the wall with nothing under its inner end but a curved brace. The brace carries that thrust back into the wall post, so no tie beam has to cross the hall.',
        'The brace’s foot slides into the post first; the beam drops over the post’s tenon and the brace’s head; the hammer post and the rafter foot stand on the beam; pegs lock every tenon. Explode plays that backwards in four stages.',
        'Each end of the brace has a heel cut square to the brace and housed into the timber it meets, with a toe flush on the face: the push goes into wood rather than onto a tenon. The pegged tenon between beam and post holds the inward pull the brace puts on the beam.',
        'The node is read from the roof of Westminster Hall, not from a measured drawing; the angles follow the roof pitch and where the brace lands on the post.',
        'Print the post and beam on a side, the brace flat and the pegs lengthwise; six colours separate the six roles.']},
    params:P,controls:[
      {key:'stock',label:'Post section (150 mm at 20)',min:18,max:24,step:1,unit:' mm',note:'Scales every timber; 20 mm stands for 150 mm.',affects:'all'},
      {key:'rise',label:'Roof pitch, rise in 12',min:4,max:12,step:1,note:'Sets the principal’s angle; its seat on the beam stays level.',affects:'all'},
      {key:'brace_foot',label:'Brace foot height / stock',min:.7,max:1.4,step:.05,note:'Where the brace lands on the post; a lower foot steepens the brace and its heels.',affects:'all'},
      {key:'sag',label:'Brace arch / stock',min:0,max:.3,step:.05,note:'How far the brace bows toward the corner; 0 is a straight strut.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:.05,max:.4,step:.05,unit:' mm',note:'Tenon cheeks, tenon ends and peg bores; bearing faces stay at zero.',affects:'all'},
      {key:'open',label:'Withdraw pegs — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves the five pegs out along their axis; every timber stays seated.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-34 -131 94 145',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Principal pitch',(D.al*180/Math.PI).toFixed(1)+'°'],['Brace chord',(D.ph*180/Math.PI).toFixed(1)+'° from level'],
      ['Post wood behind brace mortise',D.wall.toFixed(1)+' mm',D.wall<2?'warn':'ok'],['Post wood between mortise and toe',D.toeWall.toFixed(1)+' mm',D.toeWall<1.5?'warn':'ok'],
      ['Post wood below brace mortise',D.footWood.toFixed(1)+' mm',D.footWood<2?'warn':'ok'],['Beam past the brace toe',D.endClear.toFixed(1)+' mm',D.endClear<2?'warn':'ok'],
      ['Beam between post and principal tenons',D.between.toFixed(1)+' mm',D.between<3?'warn':'ok'],['Beam between brace head and hammer post tenons',D.over.toFixed(1)+' mm',D.over<3?'warn':'ok'],
      ['Brace back clear of the corner',D.corner.toFixed(1)+' mm',D.corner<1?'warn':'ok'],['Assembly','brace → post; beam ↓; hammer post, principal ↓; pegs →']],
    works:{touch:[['hammer beam left cheek','wall post left cheek'],['hammer beam right cheek','wall post right cheek'],['hammer beam mortised strip','wall post seat strip'],
      ['hammer post shaft','hammer beam left cheek'],['hammer post shaft','hammer beam mortised strip'],['principal foot','hammer beam left cheek'],['principal foot','hammer beam mortised strip'],
      ['brace arch','wall post seat strip'],['brace arch','hammer beam mortised strip'],['peg 1 post tenon','wall post top tenon'],['peg 1 post tenon','hammer beam left cheek'],
      ['peg 2 principal','principal tenon'],['peg 3 hammer tenon','hammer post tenon'],['peg 4 brace foot','brace foot tenon'],['peg 4 brace foot','wall post left cheek'],['peg 5 brace head','brace head tenon']]},
    parts:[{n:1,name:'wall post',tok:'--p3',qty:1,status:'design'},{n:2,name:'hammer beam',tok:'--p4',qty:1,status:'design'},{n:3,name:'arch brace',tok:'--p5',qty:1,status:'design'},
      {n:4,name:'hammer post',tok:'--p6',qty:1,status:'design'},{n:5,name:'principal foot',tok:'--p1',qty:1,status:'design'},{n:6,name:'pegs',tok:'--p7',qty:5,status:'design'}],
    view:(P,D)=>({center:[(D.Lb-D.s)/2,0,(D.Hp+D.hb+D.Hh)/2],span:.8*Math.hypot(D.Lb+D.s,D.s,D.Hp+D.hb+D.Hh),theta:-.55,phi:1.05})
  });
})();
