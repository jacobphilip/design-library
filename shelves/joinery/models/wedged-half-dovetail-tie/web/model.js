// M07 · A6-06 · ☑ wedged half-dovetail tie; seed: catalogue row, no source plate.
// Choice: plan flare on one cheek, tapered vertical wedge beside the straight cheek.
// Tie tension −x (post spread) bears on the FLARED cheek; wedge prevents +y release.
// A locked half-dovetail cannot pull straight out: wedge +z (0), tie +y then −x (1).
// Both tie motions are horizontal; reverse them for side entry, then drive wedge −z.
// Defaults: tenon neck 10, head 14; height 12 in 12.4; flank normal gap .20.
// Print post on x face, tie on broad z face, wedge on x face; watch short-grain flare.
// Display geometry only; chosen wedge disposition awaits a source-matched wood detail.
// Choice: default top cutaway at tenon mid-height; Whole joint restores the upper stock.
// The cut preserves the plan lock: head projects 3.80 past the throat; +y release is 4.40.
(function () {
  const A=Atlas;

  const P={stock:20,len:3,post_h:3,neck:.5,flare:.2,tenon_h:.6,wedge_tip:.3,wedge_taper:.08,clr:.2,open:0,section:1};
  const box=(x,X,y,Y,z,Z)=>A.cube(X-x,Y-y,Z-z,x,y,z);
  const xy=(p,z,Z)=>A.extrude(A.poly(p),Z-z,z);
  const yz=(p,x,X)=>A.extrude(A.poly(p),X-x,0).rotateX(Math.PI/2).rotateZ(Math.PI/2).translate(x,0,0);
  function derive(P){const s=P.stock,c=P.clr,n=s*P.neck/2,f=s*P.flare,h=s*P.tenon_h,z=s;
    return {s,c,n,f,h,z,L:s*P.len,H:s*P.post_h,b:s*.9,k:P.wedge_taper,w:s*P.wedge_tip,
      flank:c*Math.hypot(1,f/s),wall:s*.9-n-f-c,area:s*h*Math.hypot(1,f/s),sectionZ:z+h/2,
      cut:P.section?z+h/2:s*P.post_h};}
  function pieces(P,D){const {s,c,n,f,h,z,L,H,b,k,w,flank,cut}=D,out=[];
    const pc=(part,tag,geos,stage=1,explode=[0,0,0],at=[0,0,0])=>out.push({part,tag,geos,stage,explode,at});
    const lo=z-c,hi=z+h+c,top=t=>n+2*c+w+k*(t-z);
    const post=[box(0,s,-b,b,0,lo)];
    if(cut>hi)post.push(box(0,s,-b,n,hi,cut));
    pc(1,'post floor and lintel',post);
    pc(1,'post flared cheek',[xy([[0,-b],[s,-b],[s,-n-f-flank],[0,-n-flank]],lo,Math.min(hi,cut))]);
    pc(1,'post wedge cheek',[yz([[top(lo),lo],[b,lo],[b,cut],[top(cut),cut]],0,s)]);
    const ex=[[0,f+2*c,0],[-L,0,0]];
    pc(2,'tie shoulder',[box(-L,-c,-s/2,s/2,z-(s-h)/2,Math.min(cut,z+h+(s-h)/2))],1,ex);
    pc(2,'tie flared tenon',[xy([[-c,-n+f*c/s],[s,-n-f],[s,n],[-c,n]],z,Math.min(cut,z+h))],1,ex);
    const wedgeTop=Math.min(cut,z+h+s*.2);
    pc(3,'wedge',[yz([[n+c,z],[n+c+w,z],[n+c+w+k*(wedgeTop-z),wedgeTop],[n+c,wedgeTop]],0,s)],0,[0,0,H],[0,0,P.open]);
    return out;}
  function elevation(svg,P,D){const {s,c,n,f,b,L,k,z,sectionZ,flank}=D,w=D.w+k*(sectionZ-z),pol=(p,t)=>`<polygon points="${p.map(([x,y])=>`${x},${-y}`).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`;
    svg.setAttribute('viewBox',`${-L-5} ${-b-12} ${L+s+10} ${2*b+25}`);
    svg.innerHTML=pol([[0,-b],[s,-b],[s,-n-f-flank],[0,-n-flank]],'--p3')+pol([[0,n+w+2*c],[s,n+w+2*c],[s,b],[0,b]],'--p3')+
      pol([[-L,-s/2],[-c,-s/2],[-c,-n+f*c/s],[s,-n-f],[s,n],[-c,n],[-c,s/2],[-L,s/2]],'--p4')+
      pol([[0,n+c],[s,n+c],[s,n+c+w],[0,n+c+w]],'--p5')+
      `<path d="M${-L/2},0h-15m4,-3l-4,3l4,3 M${s/2},0v${-f-2*c}m-1,1l1,-1l1,1" fill="none" stroke="var(--ink)"/><text x="${-L}" y="${b+8}" font-size="3">Top section · spread ← · wedge out, shift ↑, pull ←</text>`;}
  Atlas.run({title:"Wedged half-dovetail tie",eyebrow:'design-library / joinery / wedged-half-dovetail-tie',
    blurb:"One flared tenon cheek holds a tie against post spread; a removable wedge closes its sideways escape.",meta:[['Index',"A6-06"],['Units','mm · display coupon']],
    how:["The tie pulls along −x. Its one flared cheek bears on the post; the straight cheek bears against the closing wedge. This is a tie against spread, not a complete frame brace.", "Insert the tie +x through the enlarged opening, shift −y into the flare, then drive the wedge −z. Explode removes the wedge first, shifts the tie +y, then withdraws it horizontally −x.", "The wedge is thickest at its upper end and comes out upward. The default top cutaway removes material above tenon mid-height from all three parts, exposing the flared cheek, wedge fit and release space. Choose Whole joint to restore the floor, lintel and cheeks around the mortise.", "Print post on its x face, tie flat on its broad face, wedge on its x face. Keep timber grain along the tie and watch the short grain at the flare; PETG is a fit demonstration.", "Post --p3 Overture red PETG; tie --p4 Overture white PETG; wedge --p5 Overture green PETG. The third colour identifies the piece removed first."],
    public:{title:"Wedged half-dovetail tie",eyebrow:'Moraine Works / joinery / wedged half dovetail tie',
      blurb:"One flared tenon cheek holds a tie against post spread; a removable wedge closes its sideways escape.",meta:[['Joint',"A6-06"]],how:["The flared cheek restrains withdrawal of the tie while the wedge blocks the sideways release. The top cutaway exposes these faces at tenon mid-height; Whole joint restores the upper material.", "Insert horizontally, shift into the flare and drive the wedge. Explode reverses these steps.", "The name is established descriptive vocabulary; this chosen wedge arrangement still needs a matching source plate before use as a historical cutting detail.", "Print the post and wedge on their end faces and the tie on its broad face. Colours identify post, tie and removable wedge; this is a fit model."]},
    params:P,controls:[
      {key:'section',type:'choice',label:'Section view',options:[{label:'Top cutaway',set:{section:1}},{label:'Whole joint',set:{section:0}}],note:'Cuts all three parts at tenon mid-height to expose the flared lock and sideways release space. Explode still follows the horizontal assembly path.',affects:'all'},
      {key:'stock',label:'Stock scale',min:18,max:24,step:1,unit:' mm',note:'Scales the members and all joint features.',affects:'all'},
      {key:'flare',label:'Flare / stock',min:.12,max:.25,step:.01,note:'One cheek widens toward the tenon end; controls the horizontal release shift.',affects:'all'},
      {key:'clr',label:'Clearance per face',min:0,max:.4,step:.05,unit:' mm',note:'Mating cheeks clear by this amount; zero means contact.',affects:'all'},
      {key:'open',label:'First extraction — view only',min:0,max:5,step:.5,unit:' mm',note:'Moves only the first removable piece along its extraction axis.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-80 -90 170 180',
    readouts:(P,D)=>[['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Remaining wall',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],['Flared bearing area (whole joint)',D.area.toFixed(0)+' mm²'],['Head beyond throat',(D.f-D.flank).toFixed(2)+' mm'],['Sideways release +y',(D.f+2*D.c).toFixed(2)+' mm'],['Assembly','+x, −y; wedge −z']],
    works:{touch:[["tie flared tenon", "post flared cheek"], ["tie flared tenon", "post floor and lintel"], ["tie shoulder", "post flared cheek"], ["wedge", "tie flared tenon"], ["wedge", "post wedge cheek"]]},
    parts:[{"n": 1, "name": "post", "tok": "--p3", "qty": 1, "status": "design"}, {"n": 2, "name": "tie", "tok": "--p4", "qty": 1, "status": "design"}, {"n": 3, "name": "wedge", "tok": "--p5", "qty": 1, "status": "design"}],
    view:(P,D)=>({center:[-D.L/4,0,P.section?D.sectionZ:D.H/2],span:D.L+D.s+25,theta:-1.25,phi:P.section?.32:1})
  });
})();
