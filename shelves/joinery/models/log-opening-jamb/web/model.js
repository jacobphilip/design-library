// A4-34 · Grooved jamb in a log-wall opening, the log ends tongued into it ⚠ name unverified (no. karm / fi. karmi for the frame).
// No drawing of the region's jambs has been found; general Nordic and American log practice, built for assemblies/finnish-log-house,
// whose 1898 openings (NRHP 78000128) cut through hewn-log courses. The logs beside the opening end in a tongue the wall's height; the
// jamb, a plank as thick as the wall, has a groove down its back that takes the tongues. It holds the cut log ends in line (they cannot
// swing out of the wall) and lets them slide DOWN past it as the wall settles; the log over the opening clears the jamb's top by a
// settling gap, so the wall never rests on the frame. Load −z stays on the logs; the jamb takes only the log ends' sideways push (±x).
// Defaults: wall 16, course 24, tongue 4 x 6, settling gap 4; gaps .20 at every face. Explode: the log over the opening lifts, the jamb
// slides out into the opening (−y, the way it went in once the opening was cut), the log ends lift off the log below. Dimension controls rebuild.
(function () {
  const A=Atlas,P={t:16,h:24,jw:10,tw:6,td:4,gap:4,n:2,len:44,clr:.2,open:0};
  const box=(x0,y0,z0,x1,y1,z1)=>A.cube(x1-x0,y1-y0,z1-z0,x0,y0,z0);
  function derive(P){const c=P.clr,t=P.t,h=P.h,n=P.n;
    // the wall along y, its faces x=0 and x=t; the opening at y < 0, the logs' ends at y=0; the jamb in y ∈ [−jw−c, −c]
    const H=n*h,gx=[(t-P.tw)/2-c,(t+P.tw)/2+c];   // the groove's sides, the tongue centred
    return {c,t,h,n,H,gx,back:P.jw-P.td-c,ok:P.tw<t-4&&P.td<P.jw-2};}
  function pieces(P,D){const {c,t,h,n,H,gx}=D,o=P.open,jw=P.jw,td=P.td,out=[];
    out.push({part:3,tag:'log below the opening',geos:[box(0,-jw-24,0,t,P.len,h-c/2)],at:[0,0,0],stage:3,explode:[0,0,0]});
    for(let k=0;k<n;k++){const z0=h+k*h+c/2,z1=h+(k+1)*h-c/2;
      out.push({part:1,tag:`log end ${k+1}`,geos:[box(0,0,z0,t,P.len,z1),box((t-P.tw)/2,-td,z0,(t+P.tw)/2,0,z1)],at:[0,0,o*k],stage:2,explode:[0,0,(k+1)*(h+2)]});}
    // the jamb: a back and two cheeks either side of the groove, standing on the log below, its top a settling gap under the log over
    const z0=h+c/2,z1=h+H-P.gap,y0=-jw-c,y1=-c,yb=-td-c;
    out.push({part:2,tag:'jamb',geos:[box(0,y0,z0,t,yb,z1),box(0,yb,z0,gx[0],y1,z1),box(gx[1],yb,z0,t,y1,z1)],at:[0,-o,0],stage:1,explode:[0,-(jw+12),0]});
    out.push({part:3,tag:'log over the opening',geos:[box(0,-jw-24,h+H+c/2,t,P.len,2*h+H)],at:[0,0,2*o],stage:0,explode:[0,0,(n+2)*(h+2)]});
    return out;}
  function elevation(svg,P,D){const {c,t,h,n,H,gx}=D,k=3,o=[],X=v=>(v*k).toFixed(1),Z=z=>(-z*k).toFixed(1),jw=P.jw,td=P.td;
    const R=(a,b,d,e,tok)=>o.push(`<rect x="${X(Math.min(a,d))}" y="${Z(Math.max(b,e))}" width="${(Math.abs(d-a)*k).toFixed(1)}" height="${(Math.abs(e-b)*k).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`);
    // left: the wall face (y across, z up); right: a plan section through a log end and the jamb (y across, x down the page)
    R(-jw-24,0,P.len,h-c/2,'--p5');R(-jw-24,h+H+c/2,P.len,2*h+H,'--p5');
    for(let j=0;j<n;j++)R(0,h+j*h+c/2,P.len,h+(j+1)*h-c/2,'--p3');R(-jw-c,h+c/2,-c,h+H-P.gap,'--p4');
    const yo=P.len+30,q=(a,b,d,e,tok)=>R(yo+a,b,yo+d,e,tok);
    q(0,0,P.len,t,'--p3');q(-td,(t-P.tw)/2,0,(t+P.tw)/2,'--p3');q(-jw-c,0,-td-c,t,'--p4');q(-td-c,0,-c,gx[0],'--p4');q(-td-c,gx[1],-c,t,'--p4');
    o.push(`<path d="M${X(-jw/2)},${Z(h+H+c)}v${(P.gap*k*.8).toFixed(1)}" stroke="var(--ink)" stroke-width=".4" stroke-dasharray="1 1"/>`);
    o.push(`<text x="${X(-jw-24)}" y="${Z(-8)}" font-size="7">Wall face: settling gap over the jamb · plan: the tongue in the jamb’s groove</text>`);
    svg.setAttribute('viewBox',`${X(-jw-30)} ${Z(2*h+H+8)} ${((2*P.len+jw+90)*k).toFixed(0)} ${((2*h+H+26)*k).toFixed(0)}`);svg.innerHTML=o.join('');}
  Atlas.run({title:'Grooved jamb in a log-wall opening',eyebrow:'design-library / joinery / log-opening-jamb',
    blurb:'Where a door or window is cut through a log wall, the cut log ends are tongued into a grooved jamb, which keeps them in line and lets the wall settle past it.',
    meta:[['Index','A4-34'],['Reference','⚠ general practice; built for the Matt Johnson Log House (NRHP 78000128)'],['Interfaces','tongue in groove, settling gap over the jamb']],
    how:['For any opening in a log wall. Cutting it leaves every log beside it with a free end that can swing out of the wall; the jamb holds those ends in line. It carries no weight: the wall settles a little as the logs dry, and the jamb must not be crushed, so the log over the opening clears the jamb’s top.',
      'Raise the wall through the opening, cut it, saw a tongue on each log end, then slide the jamb in from the opening so its groove takes the tongues. Explode lifts the log over the opening, slides the jamb out and lifts the log ends.',
      'Leave the settling gap (readout) and pack it with moss or oakum; nail the jamb to nothing that settles. The groove is a hair wider than the tongue so the logs slide down freely.',
      'No drawing of this detail has been found for the region; it is ESTIMATED from general Nordic and American log practice. The Matt Johnson Log House’s openings are stated, not their framing.',
      'Print the log ends flat, the jamb on its back with the groove up. In wood the tongue is two saw cuts and a chisel; the groove a plough plane or a router (GAP: no chisels recorded).',
      'Log ends --p3 Overture red PETG, jamb --p4 Overture white PETG, the logs above and below --p5 Overture black PETG.'],
    public:{title:'Grooved jamb in a log-wall opening',eyebrow:'Moraine Works / joinery / Grooved jamb in a log-wall opening',
      blurb:'Where a door or window is cut through a log wall, the cut log ends are tongued into a grooved jamb that holds them in line and lets the wall settle past it.',
      meta:[['Reference','⚠ general log-building practice; no measured drawing of the region'],['Interfaces','tongue in groove, settling gap over the jamb']],
      how:['Cutting a door or window through a log wall leaves every log beside the opening with a loose end. Each end is cut to a tongue, and a jamb as thick as the wall, grooved down its back, is slid onto the tongues. The logs can no longer swing out of the wall.',
        'The jamb carries no weight. A log wall settles as its logs dry and shrink, so the log over the opening is left clear of the jamb’s top by a settling gap, packed with moss or oakum, and the tongues slide down the groove as the wall comes down.',
        'Explode lifts the log over the opening, slides the jamb out into the opening and lifts the log ends.',
        'This is general log-building practice; the proportions shown are estimates, not measured from a historic example.',
        'Colours separate the log ends, the jamb, and the logs above and below the opening.']},
    params:P,controls:[
      {key:'t',label:'Wall thickness',min:10,max:24,step:.5,unit:' mm',note:'The jamb is as thick as the wall.',affects:'all'},
      {key:'tw',label:'Tongue width',min:2,max:12,step:.5,unit:' mm',note:'The cheeks either side of the groove get thinner as it grows.',affects:'all'},
      {key:'td',label:'Tongue length',min:1,max:8,step:.5,unit:' mm',note:'How far the log ends reach into the jamb.',affects:'all'},
      {key:'gap',label:'Settling gap',min:1,max:10,step:.5,unit:' mm',note:'How far the wall can settle before it bears on the jamb.',affects:'all'},
      {key:'clr',label:'Clearance',min:.05,max:.4,step:.05,unit:' mm',note:'Gap at every face of the groove.',affects:'all'},
      {key:'open',label:'Pull apart',min:0,max:6,step:.5,unit:' mm',note:'View only.',affects:'all'}],
    derive,pieces,elevation,elevationBox:'-120 -264 594 300',
    readouts:(P,D)=>[['Jamb back behind the groove',D.back.toFixed(1)+' mm',D.ok?'ok':'warn'],['Settling gap',P.gap.toFixed(1)+' mm','ok'],['Fit per face',P.clr.toFixed(2)+' mm','ok'],['Assembles along','−y: the jamb slides onto the tongues']],
    works:{touch:[['log end 1','jamb'],['log end 2','jamb'],['log end 1','log below the opening'],['jamb','log below the opening'],['log over the opening','log end 2']]},
    parts:[{n:1,name:'log ends',tok:'--p3',qty:2,status:'design'},{n:2,name:'jamb',tok:'--p4',qty:1,status:'design'},{n:3,name:'logs above and below',tok:'--p5',qty:2,status:'design'}],
    view:(P,D)=>({center:[D.t/2,P.len/4,D.h+D.H/2],span:1.4*Math.max(P.len+P.jw+24,2*D.h+D.H),theta:-2.6,phi:1.15})
  });
})();
