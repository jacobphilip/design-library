// F5-08 — Confirmat 7 × 50 (Häfele 264.30 family): panel to panel, through the FACE of one into the EDGE of the other, in one shot.
// Numbers from research/libraries-2026-09-24.md §A (Wikipedia): shank 7 mm (0.275 in), countersink 0.393 in (10 mm) at 82°, lengths
// 40 / 50 / 70; ⚠ the research flags the DEPTHS uncertain — the drill here is simply set to the screw. ⚠ Not in the research, assumed:
// Ø5 thread core, 18 mm neck, 4 mm hex socket, 23/32 ACX = 18.26 mm. Kreg-style depth stops are not drawn; the stepped drill is the stop.
// Load: tension down the screw — head → 82° countersink in the face panel, core → the edge panel's pilot; the face panel is clamped between.
// Tools: the stepped drill (Ø5 tip, Ø7 step, 82° cutter to Ø10; drill continues past its chuck stub), then a 4 mm hex bit on a 1/4 hex
// holder (handle continues). Both straight down −Z on the open face. First: nothing comes off.
// Service runs as the row's STROKE, forward: .02–.10 drill swings in from the left · .10–.48 drills to depth and withdraws · .48–.56 clears
// · .56–.64 driver swings in from the right with the screw on its bit · .64–.86 drives to flush · .86–.95 driver lifts. Explode separate.
// The pilot, the 7 mm bore, the neck overshoot and the countersink are VOIDS that appear as the drill cuts them (no CSG: the panels are
// Z-bands of a half-notched slab, all on +Y, sectioned at Y=0 through the screw). Threads omitted: the 7 mm major is cut into the wood,
// the Ø5 core is drawn. The head is two steps standing in for the 82° cone — a socket needs a hole and only extrusions take holes.
// Nozzle: nothing printed in this row is load-bearing; the adapted 0.4/0.6 drill guide of the INDEX is not drawn (the stepped drill is the guide).
// Access at defaults: open face — the holder stops 29.8 mm above the panel; nothing along the run. No slider blocks it.
// Moulding (INDEX): draft Y, undercut N, side action N — for the guide, which is not here. Torque and pull-out unknown.
// ⚠ The row's own caution, as a readout: in ACX 23/32 EDGE this is still F5-04 with a fancier thread — SPECULATIVE; Häfele rates
// particleboard and MDF, not this shop's ply. A 19 mm-panel screw in 18.26 stock also puts 1.5 mm of Ø7 neck into the edge; the drill's
// 7 mm step cuts that here, which is exactly the depth the research could not confirm. Tag 'edge' not 'receiver': solid wood until cut.
(function () {
  const A=Atlas,P={s:0,clr:.2,nozzle:.4,stock:'ACX 23/32 (this shop)',t:18.26,acx:1,screw_l:50,neck:18,head_d:10,shank_d:7,core_d:5,csk_deg:82,hex_af:4,
    W:36,aw:64,H:62,park:8,aside:55,ex:50};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),D=Math.PI/180,R3=Math.sqrt(3);
  function slab(x0,x1,w,r,h,z){const pts=[[x0,0]];if(r>0)for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;pts.push([r*Math.cos(a),r*Math.sin(a)]);}
    pts.push([x1,0],[x1,w],[x0,w]);return A.extrude(A.poly(pts),h,z);}
  const hex=af=>A.poly([0,1,2,3,4,5].map(i=>[af/R3*Math.cos(i*60*D),af/R3*Math.sin(i*60*D)]));
  const holed=(r,af,h,z)=>{const s=A.disc(r);s.holes.push(hex(af));return A.extrude(s,h,z);};
  function derive(p){
    const c=Math.max(.05,p.clr),t=p.t,rH=p.head_d/2,r7=p.shank_d/2,r5=p.core_d/2,csk=(rH-r7)/Math.tan(p.csk_deg/2*D);
    const thr=p.screw_l-p.neck,full=t-csk-p.screw_l,park=t+p.park;            // full: tip z of drill and screw when seated
    const xD=-p.aside*(1-win(p.s,.02,.1)+win(p.s,.48,.56)),zD=park-(park-full)*(win(p.s,.1,.35)-win(p.s,.35,.48)),tipMax=park-(park-full)*win(p.s,.1,.35);
    const xS=p.aside*(1-win(p.s,.56,.64)),zS=park-(park-full)*win(p.s,.64,.86),zV=zS+thr+p.neck-2.5+(park-full)*win(p.s,.86,.95);
    // void radius at world z: everything of the drill that has passed z, plus clr
    const rv=z=>{const zl=z-tipMax;return zl<0?0:zl<thr?r5+c:zl<thr+p.neck?r7+c:zl<thr+p.neck+csk?r7+(rH-r7)*(zl-thr-p.neck)/csk+c:rH+c;};
    const edges=[tipMax,tipMax+thr,tipMax+thr+p.neck,tipMax+thr+p.neck+csk/2,tipMax+thr+p.neck+csk];
    const bands=(lo,hi)=>{const e=[lo,...edges.filter(z=>z>lo+1e-6&&z<hi-1e-6),hi].sort((a,b)=>a-b),out=[];
      for(let i=0;i+1<e.length;i++)out.push([e[i],e[i+1],rv(e[i+1]-1e-6)]);return out;};
    const past=p.neck+csk-t,inEdge=thr-2,holder=34-4.2;
    return {c,t,rH,r7,r5,csk,thr,full,park,xD,zD,tipMax,xS,zS,zV,bandsA:bands(0,t),bandsB:bands(-p.H,0),past,inEdge,holder,
      headGap:Math.abs(zS-full),seated:zS-full<.01};
  }
  function pieces(p,d){const t=p.t,thr=d.thr,n=p.neck,W=p.W,af=p.hex_af;
    const screw=[A.cyl(0,d.r5,2,0,0,0),A.cyl(d.r5,d.r5,thr-2,0,0,2),A.cyl(d.r7,d.r7,n-2.5,0,0,thr),holed(d.r7,af+.4,2.5,thr+n-2.5),
      holed(d.rH-(d.rH-d.r7)/2,af+.4,d.csk/2,thr+n),holed(d.rH,af+.4,d.csk/2,thr+n+d.csk/2)];
    const drv=[A.extrude(hex(af),34,0),A.extrude(hex(6.35),12,34),A.cyl(8,8,20,0,0,46)];
    const drill=[A.cyl(0,d.r5,2,0,0,0),A.cyl(d.r5,d.r5,thr-2,0,0,2),A.cyl(d.r7,d.r7,n,0,0,thr),A.cyl(d.r7,d.rH,d.csk,0,0,thr+n),
      A.cyl(d.r7,d.r7,15,0,0,thr+n+d.csk),A.cyl(6.5,6.5,10,0,0,thr+n+d.csk+15)];
    return [
    {part:1,tag:'host / face panel, sectioned',geos:d.bandsA.map(b=>slab(-p.aw/2,p.aw/2,W,b[2],b[1]-b[0],b[0])),at:[0,0,0],explode:[0,0,p.ex]},
    {part:2,tag:'edge / panel whose edge takes the thread, sectioned',geos:d.bandsB.map(b=>slab(-t/2,t/2,W,b[2],b[1]-b[0],b[0])),at:[0,0,0],explode:[0,0,-p.ex]},
    {part:3,tag:'screw / Confirmat 7 × 50, Ø5 core, 82° head, 4 mm hex socket',geos:screw,at:[d.xS,0,d.zS],stage:2,jump:true,explode:[[0,0,p.ex*1.5],[p.ex,0,0]]},
    {part:4,tag:'driver / 4 mm hex bit on 1/4 hex holder, handle continues',geos:drv,at:[d.xS,0,d.zV],stage:2,explode:[p.ex,0,p.ex*2]},
    {part:5,tag:'drill / stepped Confirmat bit: Ø5 tip, Ø7 step, 82° cutter, drill continues',geos:drill,at:[d.xD,0,d.zD],stage:1,explode:[-p.ex,0,p.ex*2]}];}
  function elevation(svg,p,d){const S=2.2,X=180,Z=250,r=(x,z,w,h,tk)=>`<rect x="${X+x*S}" y="${Z-(z+h)*S}" width="${w*S}" height="${h*S}" fill="var(${tk})"/>`;
    const t=p.t,thr=d.thr,n=p.neck,vd=d.bandsA.concat(d.bandsB).filter(b=>b[2]>0).map(b=>r(-b[2],b[0],2*b[2],b[1]-b[0],'--stage')).join('');
    svg.innerHTML=r(-p.aw/2,0,p.aw,t,'--p3')+r(-t/2,-p.H,t,p.H,'--p6')+vd+
      r(d.xS-d.r5,d.zS,2*d.r5,thr,'--p4')+r(d.xS-d.r7,d.zS+thr,2*d.r7,n,'--p4')+r(d.xS-d.rH,d.zS+thr+n,2*d.rH,d.csk,'--p4')+
      r(d.xS-1.2*p.hex_af/2,d.zV,1.2*p.hex_af,34,'--p5')+r(d.xS-3.67,d.zV+34,7.33,12,'--p5')+r(d.xS-8,d.zV+46,16,20,'--p5')+
      r(d.xD-d.r5,d.zD,2*d.r5,thr,'--p7')+r(d.xD-d.r7,d.zD+thr,2*d.r7,n+d.csk+15,'--p7')+r(d.xD-6.5,d.zD+thr+n+d.csk+15,13,10,'--p7')+
      `<text x="8" y="18">Section through the screw · Service ${p.s.toFixed(2)} · ${p.acx?'ACX 23/32':'particleboard 19'} · neck ${d.past.toFixed(1)} mm past the joint</text>`;}
  Atlas.run({title:'Confirmat',eyebrow:'design-library / fasteners / confirmat',
    blurb:'The carcase screw: one stepped drill through the face of one panel into the edge of the other, then a 7 × 50 Confirmat driven flush. In this shop\'s ACX the edge is still the weak end — that is the readout.',
    meta:[['Row','F5-08'],['Tools','stepped Confirmat drill · 4 mm hex bit on 1/4 hex'],['Screw','Confirmat 7 × 50 (Häfele 264.30 family)'],['Torque / pull-out','unknown']],
    how:['Service runs forward as the row\'s stroke. The stepped drill swings in over the face panel, cuts the Ø5 pilot, the Ø7 bore and the 82° countersink in one plunge, withdraws and clears; the driver swings in with the screw on its bit, drives it flush and lifts.',
      'Both panels are cut on Y=0 through the screw and kept on +Y, so the countersink, the 7 mm bore through the face, the neck\'s overshoot into the edge and the Ø5 pilot below it are all in view. Every void appears only as the drill reaches it.',
      'Stock is the row\'s warning made into a switch. Häfele rates this screw in particleboard and MDF; in 23/32 ACX the thread sits in glue lines and inner-ply voids, and the page says so as a caution, not a measurement — nothing here was tested.',
      'A 7 × 50 is made for 19 mm panels: its 18 mm neck plus the countersink ends 1.5 mm past the joint in 18.26 stock, so the drill\'s 7 mm step must reach that far into the edge — the depth the research flags as uncertain. Neck and length are sliders; 40 / 50 / 70 are the catalogue lengths.',
      'Face panel --p3, edge panel --p6, screw --p4, driver --p5, drill --p7. Threads are smooth envelopes: the Ø5 core is drawn, the 7 mm major that cuts the wood is not.'],
    public:{title:'Confirmat',eyebrow:'Moraine Works / fasteners / confirmat',blurb:'A knock-down carcase screw from the first plunge of its stepped drill to the last turn of the driver, sectioned through both panels.',
      meta:[['Standard','Confirmat 7 × 50 · 82° countersink'],['Strength','unmeasured']],how:['Both panels are sectioned through the screw so the countersink, the bore and the pilot are all in view.',
        'Service runs in order: drill in and out, driver in with the screw, screw flush, driver up. Explode separates the parts.',
        'Switch the stock, set the screw length and neck. The readouts say how far the neck passes the joint and where the thread ends.',
        'Distinct colours mark the two panels, the screw, the driver and the drill. Threads are simplified.']},
    params:P,controls:[{key:'s',label:'Service',min:0,max:1,step:.01,affects:'all',note:'0 nothing cut; .10–.48 drill; .64–.86 drive; 1 flush and the driver lifted.'},
      {type:'choice',key:'stock',label:'Stock',options:[{label:'ACX 23/32 (this shop)',set:{t:18.26,acx:1}},{label:'Particleboard 19 mm (rated)',set:{t:19,acx:0}}],note:'Both panels change together. The screw does not.'},
      {key:'screw_l',label:'Screw length',min:40,max:70,step:10,unit:' mm',affects:'all',note:'40 / 50 / 70 are the catalogue lengths. The drill is set to the screw.'},
      {key:'neck',label:'Unthreaded neck',min:15,max:20,step:.5,unit:' mm',affects:'all',note:'18 assumed for a 7 × 50. Longer than the panel and the Ø7 step must reach into the edge.'}],derive,
    readouts:(p,d)=>[['Driver access','open face — holder stops '+d.holder.toFixed(1)+' mm above the panel','ok'],
      ['Substrate',p.acx?'ACX 23/32 edge — speculative: still F5-04 with a fancier thread; Häfele rates particleboard / MDF, not this ply':'particleboard 19 mm — the substrate the screw is rated for',p.acx?'warn':'ok'],
      ['Neck past the joint',d.past<0?(-d.past).toFixed(2)+' mm short — the thread cuts the face panel':d.past.toFixed(2)+' mm of Ø7 neck into the edge; the drill\'s 7 mm step cuts it (⚠ depth uncertain in the research)',d.past<0?'warn':'ok'],
      ['Thread in the edge',d.inEdge.toFixed(0)+' mm of Ø5 core below the joint; '+p.head_d+' mm head at '+p.csk_deg+'° is '+d.csk.toFixed(2)+' deep','ok'],
      ['Head → countersink',(d.seated?d.c:d.headGap).toFixed(2)+' mm'+(d.seated?'':' (not yet driven)'),'ok'],['Core → edge pilot',d.c.toFixed(2)+' mm radial; smooth envelope','ok']],
    works:{touch:[{a:'screw',b:'host',s:1},{a:'screw',b:'edge',s:1},{a:'host',b:'edge',s:1}],moves:['drill','driver','screw'],stays:['host','edge'],
      motion_windows:{host_stays:[[0,.1]],edge_stays:[[0,.1]]}},
    parts:[{n:1,name:'Face panel, sectioned',tok:'--p3'},{n:2,name:'Edge panel, sectioned',tok:'--p6'},{n:3,name:'Confirmat 7 × 50',tok:'--p4'},
      {n:4,name:'4 mm hex bit on 1/4 hex holder',tok:'--p5'},{n:5,name:'Stepped Confirmat drill',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,10,20],span:150,theta:-1.25,phi:1.35},elevation,elevationBox:'0 0 360 300'});
})();
