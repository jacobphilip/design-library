// A7-18 lien de faitage: ridge brace from the king post up to the ridge piece, halved across the sous-faitage. mm. 2026-10-20.
// Frame (web/model.js): x along the roof, y across it, z up; ridge piece underside z=0, king post face toward the brace x=KX/2.
// Load: racking along the ridge drives the brace end-on, its foot onto the king post's +x face and its head onto the ridge
// piece's underside; the halving's shoulders (z faces) hold brace and sous-faitage in one plane. Ends drawn butted (A6-03 has
// the pegged tenon); the ridge piece rests on the post top here (its fork is A7-17). No library: cube/polygon/circle only.
// From web/model.js (its 1:10 defaults x10 = full size, HABS MO-1105 sheet 6): king post 160 x 165, ridge and sous-faitage
// 100 x 140, 445 apart, brace 100 x 140, 1040 out, 1030 down. CHOSEN here: member ends (X0, X1, POST_BOT), PULL.
// The halving depth (half each) is the library's reading of the drawing's dashed crossing (INDEX A7-18).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; it sits at every face: foot, head, halving, mortise, post top.
// CNC "2". Setup 1, flat stock face up: the brace on its -y face (profile, and the halving dado from +y), the sous-faitage
// on its +y face (halving dado from -y). Both halvings are open dados: no inside vertical corner, no dogbone. Setup 2: the
// king post on its +x face, the sous-faitage's through mortise plunged along x; its four corners get BIT_D dogbones.
// The ridge piece is uncut stock. DOGBONE=false gives the square chiselled mortise.
// Print (PETG): ridge +z; brace and sous-faitage flat with the halving face up (brace +y, sous-faitage -y); king post on
// its side (+x) so the mortise and dogbones are vertical holes. Default SCALE 0.1 (1:10) is the smallest the 6.35 bit's
// dogbones fit the mortise; CLR stays 0.20 at every scale. -D SCALE=1 is full size.
SCALE = 0.1;          // full-size mm to model mm (1 = full size, HABS MO-1105)
KX = 160*SCALE;       // mm king post along x
KY = 165*SCALE;       // mm king post across y
W = 100*SCALE;        // mm ridge piece, sous-faitage and brace thickness across y
D = 140*SCALE;        // mm ridge piece and sous-faitage depth, z
GAP = 445*SCALE;      // mm ridge underside to sous-faitage top
RUN = 1040*SCALE;     // mm brace run along x, king post face to ridge (centreline)
DROP = 1030*SCALE;    // mm brace drop, ridge underside to the foot (centreline)
BW = 140*SCALE;       // mm brace width, normal to its axis
X0 = -300*SCALE;      // mm ridge piece and sous-faitage start, x (beyond the king post)
X1 = 1500*SCALE;      // mm ridge piece and sous-faitage end, x
POST_BOT = -1300*SCALE; // mm king post stub bottom, z
CLR = 0.20;           // mm clearance per face, UNVERIFIED; never scales
PULL = 2*W;           // mm brace slide out along -y at POSE 1
BIT_D = 6.35;         // mm router bit
DOGBONE = true;       // true: relieve the mortise's four inside corners for the bit
PART = "all";         // king_post | ridge_piece | sous_faitage | brace | all | none
POSE = 0;             // 0 = assembled, 1 = brace slid PULL out sideways (-y)
EPS = 0.01;           // mm cut overshoot

// Area of a simple polygon (shoelace), for the analytic volume.
function rb_area(q) = abs(0.5*rb_cross(q, 0));
function rb_cross(q, i) = i >= len(q) ? 0 :
    q[i][0]*q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0]*q[i][1] + rb_cross(q, i + 1);

// A band of half-width h about the brace axis (through [xf, zf], along u), as its two edge lines n.p = k -/+ h.
// x on edge s at height z, and z on edge s at x.
function rb_x(n, k, z) = (k - n[1]*z)/n[0];
function rb_z(n, k, x) = (k - n[0]*x)/n[1];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module ridge_brace_halved(kx=KX, ky=KY, w=W, d=D, gap=GAP, run=RUN, drop=DROP, bw=BW, x0=X0, x1=X1,
        post_bot=POST_BOT, clr=CLR, pull=PULL, bit_d=BIT_D, dogbone=DOGBONE, scale=SCALE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  l1 = -gap;  l0 = l1 - d;               // sous-faitage underside l0, top l1
    xf = kx/2 + c;  zf = -drop;                      // brace foot centre, c off the post face
    al = sqrt(run*run + drop*drop);  ang = atan2(drop, run);
    n = [-drop/al, run/al];  k = n[0]*xf + n[1]*zf;  // axis normal (up-left) and the axis line n.p = k
    // Brace profile in x-z: band +-bw/2, cut by x = xf (foot) and z = -c (head).
    q = [[xf, rb_z(n, k - bw/2, xf)], [xf, rb_z(n, k + bw/2, xf)],
         [rb_x(n, k + bw/2, -c), -c], [rb_x(n, k - bw/2, -c), -c]];
    // Sous-faitage notch: the band +-(bw/2 + c), past both its faces.
    hn = bw/2 + c;  za = l0 - 1;  zb = l1 + 1;
    qn = [[rb_x(n, k - hn, za), za], [rb_x(n, k - hn, zb), zb], [rb_x(n, k + hn, zb), zb], [rb_x(n, k + hn, za), za]];
    xc = rb_x(n, k, (l0 + l1)/2);                    // crossing centre, x
    mw = w/2 + c;  mh0 = l0 - c;  mh1 = l1 + c;      // king post mortise half-width and z faces
    r = bit_d/2;  dd = r - 0.05;  h = dd/sqrt(2);    // dogbone centre dd from the corner on the bisector, in the cut-away
    bite = h + sqrt(r*r - h*h);                      // each wall loses this from the corner
    seg = r*r*acos(h/r)*PI/180 - h*sqrt(r*r - h*h);  // area of one circular segment past one wall
    cheek = (ky - 2*mw)/2 - (dogbone ? r - h : 0);
    off = -pull*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(q[1][1] < -c && q[3][0] > q[2][0], "brace profile does not close under the ridge piece");
    assert(q[0][1] > post_bot + 2, "brace foot runs off the king post stub");
    assert(q[3][0] < x1 - 2, "brace head runs off the ridge piece");
    assert(min(qn[0][0], qn[1][0]) > xf + 2 && min(qn[0][1], qn[3][1]) > q[1][1],
        "halving is too near the foot");
    assert(qn[2][1] < q[2][1] - 2, "halving is too near the head");
    assert(cheek >= 1.2, "king post cheek beside the mortise is under three 0.4 mm lines");
    assert(!dogbone || 2*bite < 2*mw - 0.4, "dogbones meet across the mortise width");
    assert(x0 < -kx/2 - 2, "sous-faitage does not pass through the king post");

    module king_post() difference() {
        translate([-kx/2, -ky/2, post_bot]) cube([kx, ky, -c - post_bot]);
        translate([-kx/2 - 1, -mw, mh0]) cube([kx + 2, 2*mw, mh1 - mh0]);
        if (dogbone) for (sy = [-1, 1], sz = [-1, 1])
            translate([-kx/2 - 1, sy*(mw - h), (sz > 0 ? mh1 : mh0) - sz*h])
                rotate([0, 90, 0]) cylinder(r=r, h=kx + 2, $fn=32);
    }
    module ridge_piece() translate([x0, -w/2, 0]) cube([x1 - x0, w, d]);
    module sous_faitage() difference() {
        translate([x0, -w/2, l0]) cube([x1 - x0, w, d]);
        translate([0, c/2, 0]) rotate([90, 0, 0]) linear_extrude(w/2 + c/2 + 1) polygon(qn);
    }
    module brace() translate([0, off, 0]) difference() {
        translate([0, w/2, 0]) rotate([90, 0, 0]) linear_extrude(w) polygon(q);
        translate([xf - 1, -c/2, mh0]) cube([q[3][0] - xf + 2, w, mh1 - mh0]);
    }
    if (PART == "king_post" || PART == "all") king_post();
    if (PART == "ridge_piece" || PART == "all") ridge_piece();
    if (PART == "sous_faitage" || PART == "all") sous_faitage();
    if (PART == "brace" || PART == "all") brace();

    sn = sin(ang);
    v_post = kx*ky*(-c - post_bot) - kx*(2*mw*(mh1 - mh0) + (dogbone ? 8*seg : 0));
    v_ridge = (x1 - x0)*w*d;
    v_sous = v_ridge - d*(bw + 2*c)/sn*(w/2 + c/2);
    v_brace = rb_area(q)*w - (d + 2*c)*bw/sn*(w/2 + c/2);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"king_post\",\"ridge_piece\",\"sous_faitage\",\"brace\"],",
        "\"bear\":[[\"brace\",\"king_post\"],[\"brace\",\"ridge_piece\"],[\"brace\",\"sous_faitage\"],",
        "[\"sous_faitage\",\"king_post\"],[\"ridge_piece\",\"king_post\"]],",
        "\"moves\":[\"brace\"],\"stays\":[\"king_post\",\"ridge_piece\",\"sous_faitage\"],",
        "\"print\":{\"king_post\":\"+x\",\"ridge_piece\":\"+z\",\"sous_faitage\":\"-y\",\"brace\":\"+y\"},",
        "\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"king_post\":", v_post, ",\"ridge_piece\":", v_ridge, ",\"sous_faitage\":", v_sous,
        ",\"brace\":", v_brace, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " brace_deg=", ang, " brace_axis_len=", al,
        " brace_section=", w, "x", bw, " crossing_x=", xc, " halving_cut_each=", w/2 + c/2,
        " halving_kept_each=", w/2 - c/2, " halving_y_gap=", c, " halving_shoulder_gap=", c,
        " notch_along_x=", (bw + 2*c)/sn, " foot_gap=", c, " head_gap=", c,
        " mortise=", 2*mw, "x", mh1 - mh0, " cheek=", cheek, " dogbone=", dogbone ? 1 : 0,
        " dogbone_corners=", dogbone ? 4 : 0, " dogbone_bite=", bite, " pull=", -off,
        " ends=butted fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
ridge_brace_halved(EMIT=true);
