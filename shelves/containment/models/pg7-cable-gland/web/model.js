// C4-01 — PG-7 compression gland, Adafruit 3931; INDEX cable range 3.0–4.3 mm.
// WET cable → insert bore → DRY enclosure; parallel panel-hole route crosses base O-ring.
// Outside pressure acts inward (-Z), seating flange/ring on panel and insert on shoulder.
// ⚠Vendor compression unknown: chosen Ø3.6 cable, 5-long insert, free ID4.7/OD8.
// ⚠Panel O-ring 1.6 section, 20% axial squeeze, 2.4 groove width, 65.4% fill; stretch 0%.
// W04 panel .4 nozzle, ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins; untested.
// T: threaded core unscrews, side action N; draft toolmaker-defined; smooth thread proxy.
// ⚠Choices: 12 body shank OD, 5 through bore, 20.8 flange OD, 28 panel OD, 2 flange.
// ⚠Nut 18 across corners, 4 skirt, 2 shoulder, six slotted fingers over continuous cuff.
// Close inserts cable to .6, then nut turns ⚠¾ revolution and both elastomers compress.
// Body moves .32 onto panel seal; nut/body sections stay +Y while nut facets turn.
// Dimensional controls rebuild cable size and ring gland; nut rotation is sectioned motion.
// ⚠12 approach, 16 cable travel, 30 cable length with 3 bend after 22, 3 diagram approach; no catalogue section claim.
// Pattern countersink-seat. Bought gland/cable: recorded IP65 assembly is not coupon approval.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,cable:3.6,
    shank:6,bore:2.5,panelR:14,flangeR:10.4,flangeH:2,tail:3,seat:8,cageH:3,
    insertR:4,freeID:4.7,insertH:5,cuff:2,fingers:6,slot:.055,nutR:9,nutH:2,skirt:4,turns:.75,
    ringCS:1.6,grooveDepth:1.28,grooveWidth:2.4,ringInner:6.2,lift:12,cableLift:16,cableL:30,
    cableBase:-6,cableStraight:22,cableBend:3,lead:3,path:.8,ex:28,segments:32,profile:24};
  const win=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
  function ring(ro,ri,h,z,p,a0=0,a1=Math.PI){const q=[];for(let i=0;i<=p.segments;i++){const a=a0+(a1-a0)*i/p.segments;
    const r=typeof ro==='function'?ro(a):ro;q.push([r*Math.cos(a),r*Math.sin(a)]);}
    for(let i=p.segments;i>=0;i--){const a=a0+(a1-a0)*i/p.segments;q.push([ri*Math.cos(a),ri*Math.sin(a)]);}return A.extrude(A.poly(q),h,z);}
  function derive(p){const t=win(p.s,.6,1),c=Math.max(.05,p.clr),cr=p.cable/2,ri=p.freeID/2+(cr-p.freeID/2)*t;
    const coverage=1-p.fingers*p.slot/Math.PI,freeArea=p.insertR*p.insertR-p.freeID*p.freeID/4,area=p.insertR*p.insertR-ri*ri;
    const h=p.cuff+((p.cuff+(p.insertH-p.cuff)*coverage)*freeArea/area-p.cuff)/coverage;
    const rh=p.ringCS+(p.grooveDepth-p.ringCS)*t,rb=p.ringCS*p.ringCS/rh,rc=p.ringInner+p.grooveWidth/2;
    const shift=rh-p.grooveDepth,floor=p.wall+rh,top=p.seat+shift+h+p.lift*(1-win(p.s,0,.6));
    const angle=2*Math.PI*p.turns*t,hex=a=>p.nutR*Math.cos(Math.PI/6)/Math.cos(((a-angle)%(Math.PI/3)+Math.PI/3)%(Math.PI/3)-Math.PI/6);
    const insertVolume=Math.PI*area*(p.cuff+(h-p.cuff)*coverage);
    return {t,c,cr,ri,h,rh,rb,rc,shift,floor,top,hex,angle,cableZ:p.cableBase+p.cableLift*(1-win(p.s,0,.6)),
      squeeze:100*(1-h/p.insertH),ringSqueeze:100*(1-rh/p.ringCS),fill:100*insertVolume/(Math.PI*((p.insertR+c)**2-cr*cr)*h),
      ringFill:100*Math.PI*p.ringCS*p.ringCS/(4*p.grooveWidth*p.grooveDepth),roads:p.wall/p.line,
      leak:p.s===1?'cut at insert AND panel ring · 2 barriers':'open · cable / panel annuli'};}
  function torus(p,d){const q=Array.from({length:p.profile+1},(_,i)=>{const a=i*2*Math.PI/p.profile;return [d.rc+d.rb/2*Math.cos(a),p.wall+d.rh/2+d.rh/2*Math.sin(a)];});
    const cap=A.extrude(A.poly(q.slice(0,-1)),0,0).rotateX(Math.PI/2);return [A.lathe(q,p.segments,0,Math.PI),cap,cap.clone().rotateZ(Math.PI)];}
  function routes(p,d){const z=p.seat+d.shift,cut=p.s===1;
    const cable=[[d.cr,p.lead,-p.cableBase+p.cableL/2],[d.cr,0,z+(cut?p.cuff:d.h)],[d.cr,0,z-p.lead]];
    if(cut)cable.pop();
    const panel=[[p.flangeR+p.lead,-p.lead,d.floor],[p.flangeR,0,p.wall+d.rh/2],[cut?d.rc+d.rb/2:p.shank,0,p.wall+d.rh/2]];
    return [cable,panel].flatMap(points=>points.slice(1).map((b,i)=>{const a=points[i],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);
      return A.cyl(p.path/2,p.path/2,L,0,0,0).rotateY(Math.acos(dz/L)).rotateZ(Math.atan2(dy,dx)).translate(a[0],a[1]-p.path-p.lead,a[2]);}));}
  function pieces(p,d){const cableProfile=y=>Array.from({length:p.segments+1},(_,i)=>{const a=i*Math.PI/p.segments;return [d.cr*Math.cos(a),y+d.cr*Math.sin(a)];});
    const ins=[ring(p.insertR,d.ri,p.cuff,p.seat+d.shift,p)];
    for(let i=0;i<p.fingers;i++)ins.push(ring(p.insertR,d.ri,d.h-p.cuff,p.seat+d.shift+p.cuff,p,i*Math.PI/p.fingers+p.slot/2,(i+1)*Math.PI/p.fingers-p.slot/2));
    return [
      {part:1,tag:'body / through bore and insert shoulder',at:[0,0,d.shift],explode:[0,0,0],geos:[
        ring(p.shank,p.bore,p.seat+p.tail,-p.tail,p),ring(p.flangeR,p.shank,p.flangeH,p.wall+p.grooveDepth,p),
        ring(p.shank,p.insertR+d.c,p.cageH,p.seat,p),ring(p.flangeR,p.ringInner+p.grooveWidth,p.grooveDepth,p.wall,p),
        ring(p.ringInner,p.bore,p.grooveDepth,p.wall,p)]},
      {part:2,tag:'nut / turning compression shoulder',at:[0,0,d.top],stage:1,jump:true,explode:[0,0,p.ex],geos:[
        ring(d.hex,d.cr+d.c,p.nutH,0,p),ring(d.hex,p.shank+d.c,p.skirt,-p.skirt,p)]},
      {part:3,tag:'insert seal / fingers and continuous cuff',at:[0,0,0],stage:2,explode:[0,0,p.ex],geos:ins},
      {part:3,tag:'panel O-ring seal / elliptical section',at:[0,0,0],stage:3,explode:[0,0,-p.ex],geos:torus(p,d)},
      {part:4,tag:'leak path / two wet-to-dry routes',annot:true,at:[0,0,0],explode:[0,0,0],geos:routes(p,d)},
      {part:5,tag:'panel / real mounting hole',at:[0,0,0],explode:[0,0,-p.ex],geos:[ring(p.panelR,p.shank+d.c,p.wall,0,p)]},
      {part:5,tag:'cable / bought continuous jacket',at:[0,0,d.cableZ],stage:0,explode:[0,0,p.ex*2],geos:[ring(d.cr,0,p.cableStraight,0,p),
        A.loft(cableProfile(0),p.cableStraight,cableProfile(p.cableBend),p.cableL,true,true)]}];}
  function elevation(svg,p,d){const rect=(x,z,w,h,t)=>`<rect x="${170+9*x}" y="${310-9*(z+h)}" width="${9*w}" height="${9*h}" fill="var(${t})"/>`;
    let out='';for(const k of [-1,1]){const r=(a,b,z,h,t)=>rect(k<0?-b:a,z,b-a,h,t);
      out+=r(p.shank+d.c,p.panelR,0,p.wall,'--p7')+r(p.bore,p.shank,-p.tail+d.shift,p.seat+p.tail,'--p3');
      out+=r(p.shank,p.flangeR,d.floor,p.flangeH,'--p3')+r(p.ringInner+p.grooveWidth,p.flangeR,p.wall+d.shift,p.grooveDepth,'--p3')+r(p.insertR+d.c,p.shank,p.seat+d.shift,p.cageH,'--p3');
      out+=r(d.ri,p.insertR,p.seat+d.shift,d.h,'--p5')+r(d.cr+d.c,p.nutR,d.top,p.nutH,'--p4')+r(p.shank+d.c,p.nutR,d.top-p.skirt,p.skirt,'--p4');
      out+=`<ellipse cx="${170+9*k*d.rc}" cy="${310-9*(p.wall+d.rh/2)}" rx="${9*d.rb/2}" ry="${9*d.rh/2}" fill="var(--p5)"/>`;}
    out+=rect(-d.cr,d.cableZ,2*d.cr,p.cableL,'--p7');
    out+=`<path d="M ${170+9*d.cr} 55 V ${310-9*(p.s===1?p.seat+d.shift+p.cuff:p.seat-p.lead)} M ${170+9*(p.flangeR+p.lead)} ${310-9*(p.wall+d.rh/2)} H ${170+9*(p.s===1?d.rc+d.rb/2:p.shank)}" fill="none" stroke="var(--p6)" stroke-width="3"/>`;
    svg.innerHTML=out+'<text x="8" y="18">WET above ↓ pressure · DRY below panel</text><text x="8" y="395">Nut ↻ · fingers close · two sealing boundaries</text>';}
  Atlas.run({title:'PG-7 cable gland in section',eyebrow:'design-library / containment / pg7-cable-gland',
    blurb:'Nut travel closes the insert around the cable; a separate O-ring seals the panel hole.',
    meta:[['Row','C4-01'],['Reference','Adafruit 3931'],['Cable','3.0–4.3 mm']],
    how:['The section exposes both leak routes: down the cable jacket and under the gland flange into the panel hole.',
      'Close first inserts the cable, then turns the faceted nut. The slotted insert fingers close above a continuous sealing cuff; the cuff remains intact across the slots.',
      'The insert conserves rubber volume as its bore closes. The panel O-ring changes from round to elliptical while bearing on panel and flange. All compression is trial geometry, not vendor data.',
      'Print the panel flat with W04 roads and use a bought gland and cable for service. Smooth threads and the chosen section explain assembly; recorded IP65 belongs to the reference assembly.',
      'Body --p3 Overture red PETG; nut --p4 Overture white PETG; seals --p5 Overture green PETG proxies; routes --p6 Anycubic clear PETG annotations; cable and panel --p7 Anycubic grey PETG.'],
    public:{title:'Two seals around one cable entry',eyebrow:'Moraine Works / containment / PG-7 cable gland',
      blurb:'The moving nut compresses the cable insert while the base ring closes the panel route.',meta:[['Reference','Adafruit 3931'],['Cable range','3.0–4.3 mm']],
      how:['Water can follow the cable or the panel hole. Both boundaries need contact.',
        'Close inserts the cable and turns the nut; fingers close above a continuous cuff. The underside ring seats against panel and flange.',
        'Compression and section dimensions are illustrative choices. The reference assembly rating does not qualify this coupon.',
        'Print the panel flat and inspect the hole and seating surface. Buy the service gland and cable. Colours distinguish body, nut, seals, routes and the installed objects.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Cable enters to .6; nut turns and seals compress to 1.'},
      {key:'cable',label:'Cable diameter',min:3,max:4.3,step:.1,affects:'all',note:'INDEX range; insert deformation follows the selected cable.'},
      {key:'grooveWidth',label:'Panel groove width',min:2.3,max:2.6,step:.1,affects:'all',note:'Sets space available for the panel O-ring.'},
      {key:'grooveDepth',label:'Panel groove depth',min:1.2,max:1.4,step:.1,affects:'all',note:'Sets the panel ring squeeze and metal stop height.'}],derive,
    readouts:(p,d)=>[['Squeeze',d.squeeze.toFixed(1)+' % axial insert; ⚠vendor-set, unknown','ok'],
      ['Panel squeeze',d.ringSqueeze.toFixed(1)+' % · ⚠chosen','ok'],['Gland fill',d.fill.toFixed(1)+' % insert; '+d.ringFill.toFixed(1)+' % ring · ⚠chosen',Math.max(d.fill,d.ringFill)>85?'warn':'ok'],
      ['Leak path',d.leak,'ok'],['Cable gap',(d.ri-d.cr).toFixed(2)+' mm radial','ok'],['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],
      ['Pressure','Recorded IP65 assembly; this coupon untested','warn']],
    works:{touch:[{a:'insert seal',b:'body',s:1},{a:'insert seal',b:'nut',s:1},{a:'insert seal',b:'cable',s:1},
      {a:'panel O-ring seal',b:'body',s:1},{a:'panel O-ring seal',b:'panel /',s:1}],moves:['nut','cable'],stays:['panel /']},
    parts:[{n:1,name:'Gland body',tok:'--p3'},{n:2,name:'Compression nut',tok:'--p4'},{n:3,name:'Insert and panel O-ring',tok:'--p5'},
      {n:4,name:'Leak path annotations',tok:'--p6'},{n:5,name:'Cable and mounting panel',tok:'--p7'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,2,11],span:40,theta:-Math.PI/2,phi:1.0},elevation,elevationBox:'0 0 345 415'});
})();
