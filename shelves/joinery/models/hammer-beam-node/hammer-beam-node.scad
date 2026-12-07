// A6-27 hammer-beam node: wall post, hammer beam, arch brace, hammer post, principal foot, five pegs. No library.
// Load: principal seat and hammer post press -z on the beam's top; the beam bears -z on the post's head round its
// tenon; the brace props the inner end, its two heels (cut square to the chord) pushing down into the post and up
// into the soffit; the pegged post tenon holds the +x pull the brace puts on the beam. Tenon cheeks only locate.
// Frame: post face x=0, post head z=HP, beam along +x, pegs along y. Proportions: web/model.js (a session reading of
// Westminster Hall, not a source drawing). MEASURED: nothing; CLR UNVERIFIED, also on the bearing faces (screening).
// CHOSEN: the arch bows only between the host faces (each heel a plain wedge housing); the principal's far end is cut
// level at the hammer post's top as its print bed; peg 4 squared to the chord. 1/8 in bit: the 5.4 mm brace mortises
// take no 1/4 in bit, and its dogbones would flatten the 8.4 mm post mortise. CNC setups (12): post end up (tenon);
// post +x face tilted to the chord (heel housing, foot mortise); post side (bores); beam soffit up (post, brace-head
// mortises); soffit tilted to the chord (head heel); beam top up (hammer post, principal mortises); beam side (bores);
// brace flat (profile, both tenons, bores); hammer post end up, then side; principal seat up, then side (profile, bore).
// Chiselled square, no dogbone: the drilled peg bores, and the brace's tenon-root corners on both heels (the bit's r 1.59
// fillet would hold a heel off; the foot's step above its tenon is 1.0). Assembly: brace foot slides down its chord into
// the post; beam drops -z over the post and brace-head tenons; hammer post, principal drop on; pegs driven +y. Print
// PETG: post +z; beam, hammer post -z; brace +y; principal on its level cut (-z, 53 deg face ~11 %); pegs flat, 4 on end.
STOCK = 20;          // mm post section; 20 stands for 150 mm (6x), -D STOCK=150 is full size
RISE = 9;            // in 12, roof pitch of the principal
BIT_D = 3.175;       // mm router bit (1/8 in, see header); never scales
DOGBONE = true;      // false: square-cornered hand-cut housings and mortises
CLR = 0.20;          // mm per face, UNVERIFIED; never scales
PART = "all";        // wall_post | hammer_beam | arch_brace | hammer_post | principal_foot | peg_1..peg_5 | all | none
POSE = 0;            // 0..1: 0 assembled and pegged, 1 all five pegs drawn -y clear of every tenon
FACETS = 24;         // count, dogbone facets

module hammer_beam_node(stock=STOCK, rise=RISE, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR, PART=PART, POSE=POSE,
                        facets=FACETS, EMIT=false) {
    s = stock;  c = clr;  eps = 0.01;  big = 10*s;
    hp = 3*s;  lb = 2.2*s;  hb = 1.25*s;  hh = 1.5*s;        // post height, beam reach past the post face, depths
    d = 0.7*s;  zf = 0.9*s;  sag = 0.3*s;  hd = 0.35*s;       // brace depth, foot height, bow, heel depth
    w = 0.25*s;  tx = 0.2*s;  tt = 0.3*s;                     // brace/tenon half width, vertical tenon half x, length
    tb = 0.25*s;  tl = 0.5*s;  tv = 0.35*s;                   // brace tenon thickness, foot length, head rise
    hpr = 1.25*s;  p = 0.12*s;  proud = 0.2*s;  r = p/2 + c;  // principal depth, peg side, peg proud, bore half side
    travel = s;  rb = bit_d/2;  db = (rb - 0.05)/sqrt(2);
    al = atan2(rise, 12);
    zs = hp + c;  zt = zs + hb;  zh0 = zt + c;  zc = zh0 + hh; // soffit, beam top, seats, hammer post top
    x0 = c;  z0 = hp;                                          // brace toe faces: CLR off the post face and soffit
    ph = atan2(hp - zf, lb - s/2);  cs = cos(ph);  sn = sin(ph);
    F = [x0 - hd + d/2*sn, zf];                                // chord origin: foot end, brace centre line
    function uv(u, v) = [F[0] + u*cs - v*sn, F[1] + u*sn + v*cs];
    ua = (hd - x0)/cs + 0.25*s;                                // bow span starts 0.25*s past the post face
    ub = (z0 - F[1] - d/2*cs)/sn - 0.25*s;                     // and ends 0.25*s short of the soffit
    lc = (z0 + hd - d/2*cs - F[1])/sn;                         // head end of the chord
    function bow(u) = (u > ua && u < ub) ? sag*pow(sin(180*(u - ua)/(ub - ua)), 2) : 0;
    vc = d/2 - hd/sn;  vh = d/2 - hd/cs;
    fh = uv(0, vc);  hh_ = uv(lc, vh);
    u0 = (hd - d*sn)/cs;  u1 = (z0 - F[1] + d/2*cs)/sn;        // belly meets the post face / the soffit
    N = 32;
    back = [for (i = [0:N]) let(u = lc*i/N) uv(u, d/2 + bow(u))];
    belly = [for (i = [0:N]) let(u = u1 - (u1 - u0)*i/N) uv(u, -d/2 + bow(u))];
    body = concat(back, [hh_], belly, [fh]);
    vt1 = d/2 - 0.05*s;  vt0 = vt1 - tb;  vm = (vt0 + vt1)/2;  // foot tenon band, under the heel's corner
    cot = cs/sn;
    xt = uv(lc, (vh + d/2)/2)[0];
    function zh(x) = z0 - (x - hh_[0])*cot;                    // the brace's head heel line
    ztt = zh(xt) + tv;                                         // head tenon top
    zp5 = (ztt + zh(xt - r))/2;
    pa = [-s/2, (zs + hp + tt)/2];                             // bore centres: post tenon, principal, hammer post
    pb = [-s/2, (zh0 - tt + zt)/2];
    pc = [lb - s/2, (zh0 - tt + zt)/2];
    p4 = uv(-tl/2, vm);  p5 = [xt, zp5];
    xe = lb - 1.1*s;  e1 = [xe, zh0 + xe*tan(al)];  e2 = [e1[0] - hpr*sin(al), e1[1] + hpr*cos(al)];
    zT = zh0 + hpr/cos(al) - s*tan(al);
    prin = [[-s, zh0], [0, zh0], e1, e2, [-s, zT]];
    bowpts = [for (i = [0:N]) let(u = lc*i/N) if (u > ua && u < ub) uv(u, d/2 + bow(u))];
    corner = min([for (q = bowpts) min(q[0], zs - q[1])]);
    bc_head = uv(lc + c, d/2 + c)[0];                          // beam housing's back corner and heel at the soffit
    hh_beam = F[0] + (lc + c)*cs - ((zs - F[1] - (lc + c)*sn)/cs)*sn;
    x1 = xt - tb/2 - c;  x2 = xt + tb/2 + c;
    wall = s + uv(-tl - c, vt1 + c)[0];  toe_wall = -uv(0, vt0 - c)[0];  foot_wood = uv(-tl - c, vt0 - c)[1];
    end_clear = lb - uv(u1, -d/2)[0];  between = hb - 2*tt;  over = zt - (ztt + c);

    assert(POSE >= 0 && POSE <= 1 && c > 0);
    assert(u0 < 0 && u1 > lc, "brace toes must run past both heels");
    assert(corner >= c, "arch back closer than CLR to the post face or soffit");
    assert(x1 > bc_head + 0.5 && x2 < hh_beam - 0.5, "head mortise leaves the heel housing");
    assert(min(wall, toe_wall, foot_wood) >= 1.5, "post wood round the foot mortise under 1.5 mm");
    assert(over >= 3 && between >= 3 && end_clear >= 2, "beam wood between joints too thin");
    assert(zc > zT && zc > e1[1] && zc < e2[1], "principal print cut misses its far end");
    assert(e1[0] < lb - s - c, "principal foot reaches the hammer post");
    assert(!dogbone || bit_d < min(tb, 2*tx, 2*w) + 2*c, "bit wider than a mortise");
    assert((tb - 2*r)/2 >= 0.8 && (tt - c - 2*r)/2 >= 0.8, "tenon wall round a peg bore under two lines");

    // Chord frame: children in (u, y, v), u along the brace chord from its foot end, v toward the corner.
    module chord() multmatrix([[cs, 0, -sn, F[0]], [0, 1, 0, 0], [sn, 0, cs, F[1]], [0, 0, 0, 1]]) children();
    module along_u(u, y, v, l) translate([u, y, v]) rotate([0, 90, 0]) cylinder(h=l, r=rb, $fn=facets);
    module xz(pts, y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(pts);
    module bore(q, l=s + 2) translate([q[0] - r, -l/2, q[1] - r]) cube([2*r, l, 2*r]);
    // A vertical mortise x0..x1 by +-(w+c), z za..zb, its four corners dogboned.
    module vmortise(xa, xb, za, zb) {
        yc = w + c;
        translate([xa, -yc, za]) cube([xb - xa, 2*yc, zb - za]);
        if (dogbone) for (x = [xa + db, xb - db], sy = [-1, 1])
            translate([x, sy*(yc - db), za]) cylinder(h=zb - za, r=rb, $fn=facets);
    }
    module post_cut() {
        yc = w + c;
        chord() {
            translate([-c, -yc, -big]) cube([big, 2*yc, big + d/2 + c]);                  // heel housing
            translate([-tl - c, -yc, vt0 - c]) cube([tl + c, 2*yc, tb + 2*c]);            // foot mortise
            if (dogbone) for (sy = [-1, 1]) {
                along_u(-c, sy*(yc - db), d/2 + c - db, big);
                for (v = [vt0 - c + db, vt1 + c - db]) along_u(-tl - c, sy*(yc - db), v, big);
            }
            translate([-tl/2 - r, -s/2 - 1, vm - r]) cube([2*r, s + 2, 2*r]);             // peg 4 bore
        }
        bore(pa);
    }
    module beam_cut() {
        yc = w + c;
        chord() {
            translate([lc + c - big, -yc, -big]) cube([big, 2*yc, big + d/2 + c]);        // head heel housing
            if (dogbone) for (sy = [-1, 1]) along_u(lc + c - big, sy*(yc - db), d/2 + c - db, big);
        }
        vmortise(x1, x2, zs - 0.5, ztt + c);                                              // brace head
        vmortise(-s/2 - tx - c, -s/2 + tx + c, zs - 0.5, hp + tt + c);                    // post tenon
        vmortise(-s/2 - tx - c, -s/2 + tx + c, zt - tt, zt + 0.5);                        // principal
        vmortise(lb - s/2 - tx - c, lb - s/2 + tx + c, zt - tt, zt + 0.5);                // hammer post
        for (q = [pa, pb, pc, p5]) bore(q);
    }
    module wall_post() difference() {
        union() {
            translate([-s, -s/2, 0]) cube([s, s, hp]);
            translate([-s/2 - tx, -w, hp - 0.5]) cube([2*tx, 2*w, tt + 0.5]);
        }
        post_cut();
    }
    module hammer_beam() difference() {
        translate([-s, -s/2, zs]) cube([lb + s, s, hb]);
        beam_cut();
    }
    module arch_brace() difference() {
        union() {
            xz(body, -w, w);
            chord() translate([-tl, -w, vt0]) cube([tl + 0.5, 2*w, tb]);
            translate([xt - tb/2, -w, zh(xt + tb/2) - 1]) cube([tb, 2*w, ztt - zh(xt + tb/2) + 1]);
        }
        chord() translate([-tl/2 - r, -s/2 - 1, vm - r]) cube([2*r, s + 2, 2*r]);
        bore(p5);
    }
    module hammer_post() difference() {
        union() {
            translate([lb - s, -s/2, zh0]) cube([s, s, hh]);
            translate([lb - s/2 - tx, -w, zh0 - tt]) cube([2*tx, 2*w, tt + 0.5]);
        }
        bore(pc);
    }
    module principal_foot() difference() {
        union() {
            intersection() {
                xz(prin, -s/2, s/2);
                translate([-big, -big, zh0 - 1]) cube([2*big, 2*big, zc - zh0 + 1]);
            }
            translate([-s/2 - tx, -w, zh0 - tt]) cube([2*tx, 2*w, tt + 0.5]);
        }
        bore(pb);
    }
    t = travel*POSE;  ly = s + 2*proud;
    module peg(q) translate([q[0] - p/2, -ly/2 - t, q[1] - p/2]) cube([p, ly, p]);
    module peg4() chord() translate([-tl/2 - p/2, -ly/2 - t, vm - p/2]) cube([p, ly, p]);

    if (PART == "wall_post" || PART == "all") wall_post();
    if (PART == "hammer_beam" || PART == "all") hammer_beam();
    if (PART == "arch_brace" || PART == "all") arch_brace();
    if (PART == "hammer_post" || PART == "all") hammer_post();
    if (PART == "principal_foot" || PART == "all") principal_foot();
    if (PART == "peg_1" || PART == "all") peg(pa);
    if (PART == "peg_2" || PART == "all") peg(pb);
    if (PART == "peg_3" || PART == "all") peg(pc);
    if (PART == "peg_4" || PART == "all") peg4();
    if (PART == "peg_5" || PART == "all") peg(p5);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"wall_post\",\"hammer_beam\",\"arch_brace\",\"hammer_post\",",
        "\"principal_foot\",\"peg_1\",\"peg_2\",\"peg_3\",\"peg_4\",\"peg_5\"],",
        "\"bear\":[[\"wall_post\",\"hammer_beam\"],[\"wall_post\",\"arch_brace\"],[\"hammer_beam\",\"arch_brace\"],",
        "[\"hammer_beam\",\"hammer_post\"],[\"hammer_beam\",\"principal_foot\"],[\"peg_1\",\"wall_post\"],",
        "[\"peg_2\",\"principal_foot\"],[\"peg_3\",\"hammer_post\"],[\"peg_4\",\"arch_brace\"],[\"peg_5\",\"arch_brace\"]],",
        "\"moves\":[\"peg_1\",\"peg_2\",\"peg_3\",\"peg_4\",\"peg_5\"],",
        "\"stays\":[\"wall_post\",\"hammer_beam\",\"arch_brace\",\"hammer_post\",\"principal_foot\"],\"clr\":", c, ",",
        "\"print\":{\"wall_post\":\"+z\",\"hammer_beam\":\"-z\",\"arch_brace\":\"+y\",\"hammer_post\":\"-z\",",
        "\"principal_foot\":\"-z\",\"peg_1\":\"+z\",\"peg_2\":\"+z\",\"peg_3\":\"+z\",\"peg_4\":\"+y\",\"peg_5\":\"+z\"},",
        "\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " scale=1:", 150/s, " pitch_deg=", al, " chord_deg=", ph,
        " chord=", lc, " heel=", hd, " bow=", sag, " brace=", d, "x", 2*w,
        " vtenon=", 2*tx, "x", 2*w, "x", tt, " vmortise=", 2*tx + 2*c, "x", 2*w + 2*c, "x", tt,
        " engagement=", tt - c, " foot_tenon=", tb, "x", 2*w, "x", tl, " foot_mortise_depth=", tl + c,
        " head_tenon=", tb, "x", 2*w, " head_rise=", tv, " peg=", p, " bore=", 2*r, " peg_len=", ly,
        " post_wall_behind=", wall, " toe_wall=", toe_wall, " foot_wood=", foot_wood, " end_clear=", end_clear,
        " between=", between, " over_head=", over, " arch_clear=", corner, " withdraw=", t,
        " height=", zc, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 12, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
hammer_beam_node(EMIT=true);
