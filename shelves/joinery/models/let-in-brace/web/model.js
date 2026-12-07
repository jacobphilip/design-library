// A6-04 · Let-in brace. Seed: catalogue American let-in brace; typical sizes, not a measured frame.
// Choice: 2.5 mm/in; 6x6 upright post and 6x8 level beam, cropped 20 in below/beyond the corner.
// A 2x4 brace runs 45° in their common +y faces; square ends bear on stopped trench ends.
// LOAD: in-plane racking compresses the diagonal; trench end walls stop it, headed pins retain +y peel.
// Beam has a plain blind stub tenon into the post behind the face trench; no CSG or polygon clipping.
// Defaults: brace 10x5, trench 10.4 wide x5.2 deep; face flush, floor/end/side/bore gaps .20 mm.
// Explode: pins +y (stage 0), brace +y normal to the faces (stage 1), beam +x off post (stage 2).
// Depth, width, thickness, clearance and retainer controls rebuild geometry; Explode is rigid motion.
(function () {
  const A = Atlas, P = {pw:15, ph:70, dp:15, bz:50, bl:50, bh:20, cx:7.5, cz:15, run:45,
    bw:10, bt:5, gain:5.2, bury:3, nail:1.5, head:3, headH:1.5, pinEnd:2,
    td:5, ty:2.5, tt:3, tz:55, th:10, pull:16, clr:.2, nails:1};
  const rect = (x, X, z, Z) => [[x, z], [X, z], [X, Z], [x, Z]];
  const sq = (x, z, r) => rect(x - r, x + r, z - r, z + r);
  const xz = (pts, y, Y, holes) => { const q = A.poly(pts); for (const h of holes || []) q.holes.push(A.poly(h));
    return A.extrude(q, Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0); };
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  function derive(P) {
    const s = Math.SQRT1_2, k = Math.SQRT2, c = P.clr, hw = P.bw / 2, w = hw + c, L = P.run * k;
    const pt = (t, v) => [P.cx + s * (t - v), P.cz + s * (t + v)];
    const bx = P.pw + c, x1 = bx + P.bl, z1 = P.ph;
    const post = [0, P.pw, 0, P.ph], beam = [bx, x1, P.bz, P.bz + P.bh];
    // Explicit concave face outlines go around each open-mouth, square-ended trench.
    const lo = P.cz + P.pw - P.cx - k * w, hi = lo + 2 * k * w;
    const xl = P.cx + P.bz - P.cz - k * w, xr = xl + 2 * k * w;
    const postFace = [[0,0],[P.pw,0],[P.pw,lo],pt(-c,-w),pt(-c,w),[P.pw,hi],[P.pw,P.ph],[0,P.ph]];
    const beamFace = [[bx,P.bz],[xl,P.bz],pt(L+c,w),pt(L+c,-w),[xr,P.bz],[x1,P.bz],[x1,P.bz+P.bh],[bx,P.bz+P.bh]];
    const brace = [pt(0,-hw),pt(L,-hw),pt(L,hw),pt(0,hw)];
    const n1 = pt(P.pinEnd,0), n2 = pt(L-P.pinEnd,0), r = P.nail / 2 + c;
    const yFloor = P.dp-P.gain, yBand = yFloor-P.bury, yBrace0 = yFloor+c, yBrace1 = yBrace0+P.bt;
    const yNail0 = yBand+c, yHead0 = Math.max(P.dp,yBrace1)+c, yHead1 = yHead0+P.headH;
    const Tb = P.gain+P.pull, Tn = Tb+yHead1-yNail0+P.pull;
    return {L,pt,post,beam,postFace,beamFace,brace,n1,n2,r,yFloor,yBand,yBrace0,yBrace1,yNail0,yHead0,yHead1,Tb,Tn,
      dp:P.dp,x1,z1,postWall:pt(-c,w)[0],beamWall:P.bz+P.bh-pt(L+c,w)[1],back:yFloor,
      shy:P.gain-c-P.bt,bored:P.pinEnd>k*r && hw>k*r};
  }
  function pieces(P, D) {
    const out = [], put = (part, tag, geos, stage, explode) => out.push({part, tag, geos, at:[0,0,0], stage, explode});
    const {post,beam,postFace,beamFace,brace,n1,n2,r,yFloor,yBand,yBrace0,yBrace1,yNail0,yHead0,yHead1,Tb,Tn,dp} = D;
    const c=P.clr, stay=[0,0,0], move=[P.td+P.pull,0,0], PR=rect(...post), BR=rect(...beam), hole=n=>[sq(n[0],n[1],r)];
    // The post's rear layer leaves a blind mortise for the beam tenon, behind both pin bores.
    const mx=P.pw-P.td-c, za=P.tz-c, zb=P.tz+P.th+c, ya=P.ty-c, yb=P.ty+P.tt+c;
    const rear=[box(0,mx,0,yBand,0,P.ph),box(mx,P.pw,0,yBand,0,za),box(mx,P.pw,0,yBand,zb,P.ph),
      box(mx,P.pw,0,ya,za,zb),box(mx,P.pw,yb,yBand,za,zb)];
    put(1,'post back',rear,0,stay);
    put(1,'post bore',[xz(PR,yBand,yFloor,P.nails?hole(n1):null)],0,stay);
    put(2,'beam back',[xz(BR,0,yBand),box(P.pw-P.td,beam[0],P.ty,P.ty+P.tt,P.tz,P.tz+P.th)],2,move);
    put(2,'beam bore',[xz(BR,yBand,yFloor,P.nails?hole(n2):null)],2,move);
    put(1,'post face',[xz(postFace,yFloor,dp)],0,stay);
    put(2,'beam face',[xz(beamFace,yFloor,dp)],2,move);
    put(3,'brace',[xz(brace,yBrace0,yBrace1,P.nails?hole(n1).concat(hole(n2)):null)],1,[0,Tb,0]);
    if(P.nails) for(const [tag,n] of [['post pin',n1],['beam pin',n2]]) {
      const h=P.nail/2, hr=P.head/2;
      put(4,tag,[box(n[0]-h,n[0]+h,yNail0,yHead0,n[1]-h,n[1]+h),
        box(n[0]-hr,n[0]+hr,yHead0,yHead1,n[1]-hr,n[1]+hr)],0,[0,Tn,0]);
    }
    return out;
  }
  function elevation(svg, P, D) {
    const {post, beam, brace, n1, n2, pt, L, x1, z1} = D, o = [];
    const poly = (a, tok) => o.push(`<polygon points="${a.map(([x, z]) => `${x.toFixed(2)},${(-z).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    poly(rect(...post), '--p3'); poly(rect(...beam), '--p4'); poly(brace, '--p5');
    if (P.nails) { poly(sq(n1[0], n1[1], P.nail / 2), '--p6'); poly(sq(n2[0], n2[1], P.nail / 2), '--p6'); }
    const a = pt(L * .7, 0), b = pt(L * .16, 0), ux = b[0] - a[0], uz = b[1] - a[1], len = Math.hypot(ux, uz) || 1, dx = ux / len, dz = uz / len, h = 3.4;
    o.push(`<path d="M${a[0].toFixed(2)},${(-a[1]).toFixed(2)}L${b[0].toFixed(2)},${(-b[1]).toFixed(2)}M${(b[0] - h * dx - .55 * h * dz).toFixed(2)},${(-(b[1] - h * dz + .55 * h * dx)).toFixed(2)}L${b[0].toFixed(2)},${(-b[1]).toFixed(2)}L${(b[0] - h * dx + .55 * h * dz).toFixed(2)},${(-(b[1] - h * dz - .55 * h * dx)).toFixed(2)}" fill="none" stroke="var(--ink)" stroke-width=".45"/>`);
    o.push(`<text x="0" y="7" font-size="3.1">Compression along the brace — both retained end walls stop it. Peel is out of the face.</text>`);
    svg.setAttribute('viewBox', `${-6} ${(-z1 - 12).toFixed(1)} ${(x1 + 14).toFixed(1)} ${(z1 + 26).toFixed(1)}`); svg.innerHTML = o.join('');
  }
  Atlas.run({title:'Let-in brace', eyebrow:'design-library / joinery / let-in-brace',
    blurb:'A diagonal brace let into a shallow notch in the face of a post and a beam. The stopped ends of the notches take the racking; the brace peels straight out of the face unless something holds it there.',
    meta:[['Index', 'A6-04'], ['Name', '☑ American let-in brace'], ['Sizes', 'Typical coupon — not a measured frame']],
    how:['For racking in the plane of the frame. The brace works in compression along its length: each end bears on the stopped end of its face notch. It does not resist the brace peeling out of the face, and it is not a tension brace. A pin or a screw keeps it in the notch. Friction is not the joint.',
      'Together: the post and the beam are already up. The brace drops straight into both notches from the front — the stopped ends will not let it slide in along the diagonal — and the pins are driven through the brace into the wood behind the notch. Explode reverses that: pins out along the face normal, then the brace peels out. Finally the beam withdraws from the post along its tenon.',
      'This is the cheap cousin of a pegged knee. The brace has no concealed tenon. It is also not a board pinned flat across the face with no notch: the notch ends are the racking path. A simple stub tenon frames the level beam into the upright post at the corner.',
      'Cut the notch with a circular saw or a router. Square the stopped corners with a chisel. Keep the end wall — running the notch out leaves nothing for the brace to bear on. The 2x4 brace crosses a 6x6 post and a 6x8 beam at 45 degrees, recessed flush in their common face.',
      'Print the post and the beam on their backs, notch open upward, so the recess needs no support. Print the brace on its broad face and the pins lengthwise. The end wall is the part that gets thin if the notch is crowded toward the end of the member.',
      'Post --p3 Overture red PETG; beam --p4 Overture white PETG; brace --p5 Overture green PETG; pins --p6 Anycubic translucent purple PETG. Four colours: the two timbers, the brace, and the retainer.'],
    public:{title:'Let-in brace', eyebrow:'Moraine Works / joinery / Let-in brace',
      blurb:'A diagonal brace set into a shallow notch in the face of a post and a beam. The stopped end of each notch takes the racking; nothing about the notch stops the brace peeling out of the face.',
      meta:[['Name', 'American let-in brace'], ['Sizes', 'Typical of the joint, not taken from one measured frame']],
      how:['A let-in brace is a diagonal let into the face of the two members it crosses. It is the economical brace: no tenon, a saw or a router for the notch, and a fastener only if the brace must stay in the notch.',
        'Racking in the plane of the frame compresses the brace along its length. Each end bears on the stopped end of its notch. That end wall is what stops the brace driving out along the diagonal. The same notch does nothing against the brace lifting straight out of the face. A pin, a screw or a peg does that, and it is a separate choice — the notch is not asked to work by friction.',
        'The brace drops into both notches from the front, square to the face, because the stopped ends will not let it slide in along its length. Explode runs the raising backwards: the pins come out, then the brace peels out of the face. Finally the beam withdraws from the post along its tenon.',
        'This is not a knee with a concealed tenon, and it is not a board merely pinned across the face. The notch is the joint. The fastener only keeps the brace in the notch. The sizes here are typical of that joint, not taken from one measured frame.',
        'Print the post and the beam on their backs so the notch is open upward, the brace on its broad face, and the pins on their sides. Leave the end wall beyond the brace — that is the face the brace bears on.']},
    params:P, controls:[
      {key:'gain', label:'Let-in depth', min:3, max:6, step:.1, unit:' mm', note:'Rebuilds. Depth of the face notch. Deeper leaves less wood behind; shallower than the brace, and the brace stands proud.', affects:'all'},
      {key:'bw', label:'Brace width', min:8, max:12, step:.5, unit:' mm', note:'Rebuilds. Across the brace. Wider thins the cheeks beside the notch.', affects:'all'},
      {key:'bt', label:'Brace thickness', min:2.5, max:6, step:.5, unit:' mm', note:'Rebuilds. Into the face. Past the let-in depth the brace stands proud of the face.', affects:'all'},
      {key:'clr', label:'Clearance', min:.05, max:.4, step:.05, unit:' mm', note:'Rebuilds. Gap on the cheeks, the end walls, the pocket floor and the pin bores.', affects:'all'},
      {type:'choice', key:'retainer', label:'Retainer', options:[{label:'Two pins', set:{nails:1}}, {label:'Unfastened', set:{nails:0}}], note:'The notch does not hold the brace in the face. Pins stop peel only; they are not the racking path.', affects:'all'}],
    derive, pieces, elevation, elevationBox:'-6 -82 80 96',
    readouts:(P, D) => [['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Post retained wood', D.postWall.toFixed(1) + ' mm', D.postWall < 3 ? 'warn' : 'ok'],
      ['Beam retained wood', D.beamWall.toFixed(1) + ' mm', D.beamWall < 3 ? 'warn' : 'ok'],
      ['Wood behind the notch', D.back.toFixed(1) + ' mm', D.back < 3 ? 'warn' : 'ok'],
      ['Brace against the face', (D.shy >= 0 ? D.shy.toFixed(1) + ' mm shy' : (-D.shy).toFixed(1) + ' mm proud'), 'ok'],
      ['Pin bore inside the brace', P.nails ? (D.bored ? 'yes' : 'no') : 'no pins', !P.nails || D.bored ? 'ok' : 'warn'],
      ['Assembly order', 'beam tenon, brace into face, pins; explode reverses all three']],
    works:{stroke:'explode', touch:[['brace', 'post face'], ['brace', 'beam face'], ['brace', 'post bore'], ['brace', 'beam bore'], ['post pin', 'brace'], ['beam pin', 'brace'], ['post pin', 'post bore'], ['beam pin', 'beam bore']],
      moves:['brace', 'post pin', 'beam pin', 'beam back', 'beam face', 'beam bore'], stays:['post back', 'post face', 'post bore']},
    parts:[{n:1, name:'post', tok:'--p3', qty:1, status:'design'}, {n:2, name:'beam', tok:'--p4', qty:1, status:'design'},
      {n:3, name:'brace', tok:'--p5', qty:1, status:'design'}, {n:4, name:'pins', tok:'--p6', qty:2, status:'design'}],
    view:(P, D) => ({center:[D.x1 / 2, D.dp / 2, D.z1 / 2], span:1.15 * Math.hypot(D.x1, D.dp + 8, D.z1), theta:1.85, phi:1.3})
  });
})();
