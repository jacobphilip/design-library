// C6-10 — duckbill cartridge, Vernay reference; section of a bought elastic check.
// WET reverse outlet → slit between lips → DRY inlet; lip-to-lip contact cuts reverse path.
// Reverse pressure -Z and inward onto both outer faces closes slit; forward +Z parts lips.
// INDEX ⚠cracking head TBD; no prescribed squeeze. Chosen ⚠4 open slit / 1.5 lip wall.
// ⚠Captured root: 3 flange width, 4.2 groove width, 2 depth, 71.4% fill; no imposed squeeze.
// W04 .4 nozzle: ⚠4 × .45 roads = 1.8 wall, .20 layers, 1.2 skins.
// D: drafted axial cartridge, no undercut, side action N; flexible duckbill bought.
// ⚠Choices: 10 inlet width, 10 section breadth, 4 land height, 12 rising flaps,
// 2 terminal contact length, 2 retainer thickness; section omits the duckbill side seams.
// Close rebuilds BOTH curved flap profiles, tips approach over full stroke; base stays captured.
// There is no separate rigid closer: pressure bends the bought lips themselves.
// Dimensions rebuild. ⚠.8 route / 3 lead / 26 explode; clr .20 per face.
// H+ reverse 1 m column proposed, untested; force, cracking head and elastomer grade unknown.
(function(){
  const A=Atlas,P={s:1,clr:.2,nozzle:.4,line:.45,wall:1.8,skin:1.2,layer:.2,
    inlet:10,breadth:10,floor:4,width:4.2,depth:2,flange:3,lip:1.5,slit:4,rise:12,contact:2,
    retainer:2,path:.8,lead:3,ex:26,segments:16};
  function prism(q,p){return A.extrude(A.poly(q),p.breadth,0).rotateX(Math.PI/2).translate(0,p.breadth,0);}
  function derive(p){const root=p.inlet/2,z=p.floor+p.depth,tip=z+p.rise,gap=p.slit*(1-p.s),go=root+p.width,outer=go+p.wall;
    const inner=Array.from({length:p.segments+1},(_,i)=>{const u=i/p.segments;return [gap/2+(root-gap/2)*(1-u)**2,z+(p.rise-p.contact)*u];});
    inner.push([gap/2,tip]);const outside=inner.map(([x,z])=>[x+p.lip,z]);
    const q=[[root,p.floor],[root+p.flange,p.floor],[root+p.flange,z],...outside,...inner.slice().reverse()];
    const path=[[0,tip+p.lead],[0,tip],[0,p.floor],[0,-p.lead]];
    return {root,z,tip,gap,go,outer,q,path:p.s===1?path.slice(0,2):path,fill:100*p.flange/p.width,roads:p.wall/p.line,
      normal:p.lip/Math.sqrt(1+(2*root/(p.rise-p.contact))**2),leak:p.s===1?'cut at touching lips · 1 barrier':'open · forward flow parts slit'};}
  function route(p,d){return d.path.slice(1).map((b,i)=>{const a=d.path[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return A.cyl(p.path/2,p.path/2,L).rotateY(Math.atan2(dx,dz)).translate(a[0],-p.lead,a[1]);});}
  function pieces(p,d){const body=[],retainer=[];
    for(const k of [-1,1]){body.push(A.cube(d.outer-d.root,p.breadth,p.floor,k<0?-d.outer:d.root,0,0),
      A.cube(p.wall,p.breadth,p.depth,k<0?-d.outer:d.go,0,p.floor));
      const ri=d.root+p.lip+p.clr;retainer.push(A.cube(d.outer-ri,p.breadth,p.retainer,k<0?-d.outer:ri,0,d.z));}
    body.push(A.cube(2*d.outer,p.wall,d.z,-d.outer,p.breadth,0));retainer.push(A.cube(2*d.outer,p.wall,p.retainer,-d.outer,p.breadth,d.z));
    return [{part:1,tag:'body / open cartridge inlet and groove',at:[0,0,0],explode:[0,0,0],geos:body},
      {part:2,tag:'seal left / deforming duckbill lip',at:[0,0,0],stage:1,explode:[0,-p.ex,0],geos:[prism(d.q.map(([x,z])=>[-x,z]),p)]},
      {part:2,tag:'seal right / deforming duckbill lip',at:[0,0,0],stage:1,explode:[0,-p.ex,0],geos:[prism(d.q,p)]},
      {part:3,tag:'leak path / reverse through slit',annot:true,at:[0,0,0],explode:[0,0,0],geos:route(p,d)},
      {part:4,tag:'retainer / captured root frame',at:[0,0,0],stage:0,explode:[0,0,p.ex],geos:retainer}];}
  function elevation(svg,p,d){const pt=([x,z])=>`${155+8*x},${220-8*z}`,poly=(q,t)=>`<polygon points="${q.map(pt).join(' ')}" fill="var(${t})"/>`,rect=(x,z,w,h,t)=>poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
    let out='';for(const k of [-1,1]){out+=poly(d.q.map(([x,z])=>[k*x,z]),'--p5')+rect(k<0?-d.outer:d.root,0,d.outer-d.root,p.floor,'--p3')+
      rect(k<0?-d.outer:d.go,p.floor,p.wall,p.depth,'--p3');const ri=d.root+p.lip+p.clr;out+=rect(k<0?-d.outer:ri,d.z,d.outer-ri,p.retainer,'--p1');}
    svg.innerHTML=out+`<polyline points="${d.path.map(pt).join(' ')}" fill="none" stroke="var(--p6)" stroke-width="3"/><text x="8" y="16">Reverse ↓ and → ← close lips · forward ↑ opens</text><text x="8" y="267">WET reverse outlet → slit → DRY inlet</text>`;}
  Atlas.run({title:'Duckbill check cartridge',eyebrow:'design-library / containment / duckbill-check',blurb:'Two curved elastomer lips visibly part for forward flow and bend together under reverse pressure.',meta:[['Row','C6-10'],['Reference','Vernay'],['Section','Bought duckbill coupon']],
    how:['Close bends both lips inward. Their roots stay captured in the cartridge while the open slit narrows to actual lip-to-lip contact.',
      'The section cuts away the side seams of a bought duckbill to expose the lumen. The two displayed flaps belong to one elastic component.',
      'Reverse pressure presses the outer faces inward; forward pressure separates them. Cracking head, grade and contact preload remain unknown.',
      'Print cartridge base down and retainer face down. Inspect root lands and remove particles from the bought slit; use a bought duckbill for service.',
      'Body --p3 Overture red PETG; both seal lips --p5 Overture green PETG proxies; path --p6 Anycubic clear PETG annotation; retainer --p1 Overture black PETG. Pressure is the closer, so there is no separate --p4 part.'],
    public:{title:'Elastic lips stop reverse flow',eyebrow:'Moraine Works / containment / duckbill check',blurb:'The cartridge section reveals the changing slit and its captured roots.',meta:[['Reference','Vernay'],['Test','Untested reverse-head coupon']],
      how:['Forward flow separates two elastic lips; reverse pressure bends them together.',
        'Close visibly changes both flap profiles. The route stops at their contact while the roots remain captured.',
        'The section omits the side seams. Dimensions are illustrative; cracking head and elastomer selection remain unknown.',
        'Print the cartridge base down and retainer face down. Keep the bought slit free of particles. Colours identify cartridge, lips, route and retainer.']},
    params:P,controls:[{key:'s',label:'Close',min:0,max:1,step:.01,affects:'all',note:'Reverse pressure bends both lips shut.'},
      {key:'slit',label:'Forward slit opening',min:2,max:5,step:.5,affects:'all',note:'Sets open separation; closed lips always meet.'},
      {key:'width',label:'Root groove width',min:4,max:5,step:.1,affects:'all',note:'Changes space around the captured root flange.'},
      {key:'rise',label:'Flap rise',min:12,max:16,step:1,affects:'all',note:'Lengthens flexible walls and changes bending slope.'}],derive,
    readouts:(p,d)=>[['Squeeze','N/A · lips bend; no imposed rubber compression','ok'],['Gland fill',d.fill.toFixed(1)+' % root · ⚠chosen trial',d.fill>85?'warn':'ok'],
      ['Slit',d.gap.toFixed(2)+' mm · ⚠chosen open travel','ok'],['Lip minimum section',d.normal.toFixed(2)+' mm · ⚠profile approximation',d.normal<1?'warn':'ok'],
      ['Leak path',d.leak,'ok'],['Wall',p.wall+' mm = '+d.roads.toFixed(0)+' roads on 0.4',d.roads<3?'warn':'ok'],['Pressure','H+ reverse 1 m column proposed, untested; ⚠cracking head TBD','warn']],
    works:{touch:[{a:'seal left /',b:'seal right /',s:1},{a:'seal left /',b:'body /',s:1},{a:'seal right /',b:'body /',s:1},{a:'seal left /',b:'retainer /',s:1},{a:'seal right /',b:'retainer /',s:1},{a:'retainer /',b:'body /',s:1}],moves:['seal left /','seal right /'],stays:['body /','retainer /']},
    parts:[{n:1,name:'Cartridge and root groove',tok:'--p3'},{n:2,name:'Bought duckbill lips',tok:'--p5'},{n:3,name:'Reverse leak route',tok:'--p6'},{n:4,name:'Root retainer',tok:'--p1'}].map(x=>({...x,qty:1,status:'design',dims:'mm'})),
    pieces,view:{center:[0,3,10],span:36,theta:-Math.PI/2,phi:1.12},elevation,elevationBox:'0 0 315 280'});
})();
