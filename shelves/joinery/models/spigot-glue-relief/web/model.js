// M66 — Spigot with glue relief; INDEX A5-04 / A1-17.
// Seed: water-scrubber downcomer glued socket, reduced to the brief's round coupon.
// No JAANUS reference applies: this is a modern adhesive socket, not a named Japanese joint.
// Defaults: Ø20 × 20 spigot / Ø20.80 socket; .40 radial gap; two 1 × 1 mm grooves.
// Full 64-sided annuli, continuous Ø14 flow bore; minimum groove wall 2 mm radial.
// Axial tension +z is carried by adhesive shear on the lands, not by a mechanical lock.
// Compression −z closes the .40 shoulder gap onto the socket rim; glue is not drawn.
(function () {
  const A=Atlas,P={od:20,bore:14,engage:20,body:40,collar_od:24,socket_od:28,
    floor:4,groove_w:1,groove_d:1,groove_at:[1/3,2/3],segments:64,clr:.40,open:0};
  function derive(P) {
    const r=P.od/2,ri=P.bore/2,socket=r+P.clr,bottom=P.floor+P.clr,top=bottom+P.engage;
    const grooves=P.groove_at.map(f=>bottom+P.engage*f),wall=r-P.groove_d-ri,shell=P.socket_od/2-socket;
    const land=P.engage-2*P.groove_w,area=Math.PI*P.od*land;
    const relief=2*Math.PI*(r*r-(r-P.groove_d)**2)*P.groove_w;
    return {r,ri,socket,bottom,top,grooves,wall,shell,land,area,relief,
      flatGap:P.clr*Math.cos(Math.PI/P.segments),good:Math.min(wall,shell,P.floor)>=2&&land>0};
  }
  const circle=(r,n)=>Array.from({length:n},(_,i)=>[r*Math.cos(2*Math.PI*i/n),r*Math.sin(2*Math.PI*i/n)]);
  function ring(P,ro,ri,z,h) {
    const shape=A.poly(circle(ro,P.segments));shape.holes.push(A.poly(circle(ri,P.segments)));
    return A.extrude(shape,h,z);
  }
  function pieces(P,D) {
    const stations=[D.bottom,...D.grooves.flatMap(z=>[z-P.groove_w/2,z+P.groove_w/2]),D.top],male=[];
    for(let i=0;i<stations.length-1;i++)male.push(ring(P,i%2?D.r-P.groove_d:D.r,D.ri,stations[i],stations[i+1]-stations[i]));
    male.push(ring(P,P.collar_od/2,D.ri,D.top,P.body));
    return [{part:1,tag:'grooved spigot',geos:male,at:[0,0,P.open],explode:[0,0,2*P.engage]},
      {part:2,tag:'open-bore socket',geos:[ring(P,P.socket_od/2,D.ri+P.clr,0,P.floor),
        ring(P,P.socket_od/2,D.socket,P.floor,P.engage)],at:[0,0,0], explode:[0,0,0]}];
  }
  function elevation(svg,P,D) {
    const out=[],rect=(x,z,w,h,t)=>out.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".2"/>`);
    svg.setAttribute('viewBox',`${-P.socket_od/2-7} ${-D.top-P.body-P.open-8} ${P.socket_od+36} ${D.top+P.body+P.open+22}`);
    const pair=(ro,ri,z,h,t)=>{rect(-ro,z,ro-ri,h,t);rect(ri,z,ro-ri,h,t);};
    pair(P.socket_od/2,D.ri+P.clr,0,P.floor,'--p4');pair(P.socket_od/2,D.socket,P.floor,P.engage,'--p4');
    const zs=[D.bottom,...D.grooves.flatMap(z=>[z-P.groove_w/2,z+P.groove_w/2]),D.top];
    for(let i=0;i<zs.length-1;i++)pair(i%2?D.r-P.groove_d:D.r,D.ri,zs[i]+P.open,zs[i+1]-zs[i],'--p3');
    pair(P.collar_od/2,D.ri,D.top+P.open,P.body,'--p3');
    out.push(`<path d="M0,${-D.top-P.body/2-P.open}v-12 m-2,3 l2,-3 l2,3" stroke="var(--ink)" fill="none"/>`);
    out.push(`<text x="${P.socket_od/2+2}" y="${-D.top+3}" font-size="2.5" fill="var(--ink)">glue shear</text>`);
    out.push(`<text x="${-P.socket_od/2}" y="10" font-size="2.5" fill="var(--ink)">AXIAL SECTION · tension ↑ needs adhesive</text>`);svg.innerHTML=out.join('');
  }
  const how=[
    '<b>A glued locating socket.</b> The spigot keeps two hollow members aligned. It has no latch against axial tension or rotation: the cured adhesive carries those loads in shear. Compression seats the shoulder on the socket rim after closing the fit allowance.',
    '<b>Assembly.</b> Coat the lands with a compatible adhesive, then insert the spigot −z. The two complete circumferential grooves provide extra bond-line volume for displaced adhesive. Before bonding, Open and Explode withdraw the spigot +z; after cure, that is not a service release.',
    '<b>Fit and flow.</b> The nominal radial gap is 0.40 mm, so a Ø20 land sits in a Ø20.80 socket. Each groove is 1 mm wide and 1 mm deep. Both members are full rings with a continuous flow bore; the adhesive is omitted so the openings remain visible.',
    '<b>Print and bond.</b> Print the spigot upright on its collar end with the grooved end upward; print the socket on its bottom annulus. Watch seam blobs, elephant foot and bridges at the groove returns. In wood, keep grain along the spigot and avoid thin short-grain walls. Adhesive choice and bond preparation need a real coupon; geometry gives no bond strength.',
    '<b>Colour.</b> Overture red PETG (--p3) is the spigot and white (--p4) the socket. Two colours make the radial glue gap and the two relief grooves easy to see when separated.'
  ];
  const howPub = how.map(h => /^<b>Colou?rs?(\.| key)/i.test(h) ? '<b>Colour.</b> Each part in its own colour, so the seams between them read at a glance; the shop page names the filament for each.' : h);  // site copy: roles, not filaments (R1, 2026-09-17)
  Atlas.run({title:'Spigot / glue relief',eyebrow:'projects / shop / joinery-catalogue / spigot-glue-relief',
    blurb:'The scrubber’s glued-socket idea as a hollow Ø20 coupon, with two real annular relief grooves.',meta:[['Index','A5-04 / A1-17'],['Fit','0.40 mm per side']],how,
    public:{title:'Spigot with glue relief',eyebrow:'Moraine Works / joinery / spigot with glue relief',
      blurb:'A hollow spigot locates inside a socket. Two shallow grooves make space for adhesive, which holds the joint against pulling apart.',meta:[['Joint','Adhesive socket'],['Fit','Ø20 into Ø20.80']],how: howPub},
    params:P,controls:[
      {key:'engage',label:'Spigot engagement',min:16,max:26,step:1,unit:' mm',affects:'all',note:'More engagement gives more cylindrical adhesive land area.'},
      {key:'groove_d',label:'Relief depth',min:.5,max:1.5,step:.1,unit:' mm',affects:'all',note:'Deeper grooves hold more adhesive but leave a thinner spigot wall.'},
      {key:'groove_w',label:'Relief width',min:.5,max:2,step:.25,unit:' mm',affects:'all',note:'Wider reliefs reduce the uninterrupted cylindrical lands.'},
      {key:'clr',label:'Radial adhesive gap',min:.2,max:.6,step:.05,unit:' mm',affects:'all',note:'Socket bore equals spigot diameter plus twice this gap.'},
      {key:'open',label:'Withdraw before bonding',min:0,max:30,step:1,unit:' mm',affects:'all',note:'View only: lifts the complete grooved spigot out along +z.'}
    ],derive,pieces,elevation,elevationBox:'-21 -74 64 88',
    readouts:(P,D)=>[['Fit per face — radial',P.clr.toFixed(2)+' mm','ok'],['Spigot / socket Ø',P.od.toFixed(2)+' / '+(2*D.socket).toFixed(2)+' mm'],
      ['Polygon flat gap',D.flatGap.toFixed(3)+' mm'],['Groove wall — radial',D.wall.toFixed(2)+' mm',D.wall<2?'warn':'ok'],
      ['Socket wall',D.shell.toFixed(2)+' mm',D.shell<2?'warn':'ok'],['Adhesive land area',D.area.toFixed(0)+' mm²'],
      ['Extra relief volume',D.relief.toFixed(1)+' mm³'],['Assembles along','spigot −z; adhesive cures in place',D.good?'ok':'warn']],
    parts:[{n:1,name:'spigot piece',dims:'two full-ring glue grooves',qty:1,status:'design',tok:'--p3'},
      {n:2,name:'socket piece',dims:'open flow bore and locating rim',qty:1,status:'design',tok:'--p4'}],
    view:{center:[0,0,32],span:85,theta:-.8,phi:1.1}
  });
})();
