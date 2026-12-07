// A6-24 king-post head: a joggled post head, two principals tenoned in square to their thrust, pegged. mm. 2026-10-20.
// Frame (web/model.js): post axis +z, truss plane xz, right principal at +x, left = right mirrored in x, pegs along y.
// Load: each principal thrusts up its own axis onto its joggle face, cut square to that axis; the thrusts cancel
// through the head and the post hangs from it. The plumb lower end shoulders on the shaft side (horizontal part only).
// Tenons locate; the pegs hold the principals through raising. Proportions are web/model.js's, all of STOCK.
// CHOSEN, not on the page: the principals' far ends cut plumb (a print bed), DOGBONE, the explode distances' split.
// MEASURED: nothing. CLR 0.20 per face (abutment, shoulder, tenon cheeks, tenon end, peg bores) is UNVERIFIED.
// Pegs and bores are square as the page draws them; in wood the bores are drilled and the pegs rived.
// CNC "2", 6.35 bit. Post, setup 1 lying on its y face: head profile and both bores; the obtuse inside corner at
// each joggle root gets a dogbone. Setups 2, 3: the head clamped with one joggle face square to the spindle, the
// oblique mortise plunged down the principal's axis, its four corners dogboned. Principal, setup 1 on its face:
// profile and bore; setup 2 its end held upright on the axis: abutment and tenon, square-rooted by the bit's end.
// Print (PETG): post standing (+z); at 9/12 the joggle faces lean 37 deg past vertical, the mortise roofs 53.
// Principals on their plumb far ends (right -x, left +x) so each tenon grows out of its abutment, not in mid-air;
// pegs flat (+z), layers along the peg. Watch the tenon root and the mortise roofs. Coupon tests fit, not load.
// The ridge seat above the head is not this row (A6-19 / A6-14): the head's top is flat.
STOCK = 20;          // mm post section, square (-D STOCK=150 is the page's 6x)
RISE = 9;            // pitch, rise per 12 of run
JOWL = 0.8;          // share of the principal's depth bearing on the joggle face
POST_H = 1.75*STOCK; // mm shaft below the joggle root
HEAD_H = 0.5*STOCK;  // mm head above the joggle's top corner
RAFT_H = 1.667*STOCK; // mm principal depth, square to its axis (width = STOCK)
RAFT_L = 2*STOCK;    // mm principal top edge from the abutment to the plumb far end
TEN_H = 0.4*STOCK;   // mm tenon depth across the principal
TEN_W = 0.35*STOCK;  // mm tenon thickness, y
TEN_L = 0.5*STOCK;   // mm tenon length past the joggle face
PEG = 0.15*STOCK;    // mm square peg side
PEG_PROUD = 0.2*STOCK; // mm peg proud of each post face
CLR = 0.20;          // mm clearance per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit, 1/4 in; does not scale
DOGBONE = true;      // false: square-cornered mortises and joggle roots, the hand-cut version
PEG_OUT = 2.2*STOCK + PEG_PROUD; // mm pegs withdraw -y (page's explode stage 0)
RAFT_OUT = 1.2*STOCK + TEN_L;    // mm principals withdraw down their axes (page's explode stage 1)
PART = "all";        // post | rafter_r | rafter_l | peg_r | peg_l | all | none
POSE = 0;            // 0 = assembled; 0..0.5 pegs withdraw -y; 0.5..1 principals slide down their axes
EPS = 0.01;          // mm cut overshoot

function kp_ad(a, b, k=1) = [a[0] + k*b[0], a[1] + k*b[1]];
function kp_mir(p) = [for (q = p) [-q[0], q[1]]];
function kp_area(q) = abs(0.5 * [for (i = [0:len(q) - 1]) let(a = q[i], b = q[(i + 1) % len(q)])
    a[0]*b[1] - b[0]*a[1]] * [for (i = [0:len(q) - 1]) 1]);
// Wood a dogbone circle removes beyond one wall line at distance dw from its centre.
function kp_seg(r, dw) = dw >= r ? 0 : r*r*acos(dw/r)*PI/180 - dw*sqrt(r*r - dw*dw);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module king_post_head(stock=STOCK, rise=RISE, jowl=JOWL, post_h=POST_H, head_h=HEAD_H, raft_h=RAFT_H,
        raft_l=RAFT_L, ten_h=TEN_H, ten_w=TEN_W, ten_l=TEN_L, peg=PEG, peg_proud=PEG_PROUD, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, peg_out=PEG_OUT, raft_out=RAFT_OUT, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  th = atan2(rise, 12);  sn = sin(th);  cs = cos(th);  w = stock/2;  hr = raft_h;
    u = [-cs, sn];  n = [sn, cs];                    // right principal: u up its axis into the post, n out of its top
    J0 = [w, post_h];  tj = jowl*hr;  J1 = kp_ad(J0, n, tj);  zt = J1[1] + head_h;
    tw = ten_w/2;  tn0 = (tj - ten_h)/2;  r = peg/2 + c;
    C = kp_ad(kp_ad(J0, n, tn0 + ten_h/2), u, ten_l/2);           // peg axis, mid-tenon
    outline = [[-w, 0], [w, 0], J0, J1, [J1[0], zt], [-J1[0], zt], [-J1[0], J1[1]], [-w, post_h]];
    // Principal: abutment face CLR off the joggle face, plumb shoulder CLR off the shaft, far end plumb.
    E1 = kp_ad(J1, u, -c);  E0 = [w + c, post_h - c*(1 - cs)/sn];
    B0 = kp_ad(E1, n, -hr);  t2 = (w + c - B0[0])/cs;  E2 = [w + c, B0[1] - t2*sn];
    St = kp_ad(E1, u, -raft_l);  k3 = (St[0] - B0[0])/cs;  Sb = [St[0], B0[1] - k3*sn];
    raft = [E1, St, Sb, E2, E0];
    R0 = kp_ad(kp_ad(J0, u, -c), n, tn0);                          // tenon root on the abutment face
    tenon = [kp_ad(R0, u, -1), kp_ad(R0, u, ten_l + c), kp_ad(kp_ad(R0, u, ten_l + c), n, ten_h),
             kp_ad(kp_ad(R0, u, -1), n, ten_h)];                   // runs 1 mm back into the principal: one body
    bore = [[C[0] - r, C[1] - r], [C[0] + r, C[1] - r], [C[0] + r, C[1] + r], [C[0] - r, C[1] + r]];
    shoulder = E0[1] - E2[1];  cheek = w - tw - c;
    M1 = kp_ad(kp_ad(J0, n, tn0 - c), u, ten_l + c);  between = 2*M1[0];
    mort_top = kp_ad(kp_ad(J0, n, tn0 + ten_h + c), u, ten_l + c)[1];
    br = bit_d/2;  dm = (br - 0.05)/sqrt(2);                       // mortise dogbone: centre in the cut-away
    half = (atan2(cs, sn) + 90)/2;                                 // joggle root: half the cut-away's angle
    bis = [cos(-90 + half), sin(-90 + half)];                      // its bisector, from the shaft side toward n
    dj = kp_ad(J0, bis, br - 0.05);                                // root dogbone centre, edge 0.05 past J0
    lift_p = peg_out*min(1, 2*POSE);  lift_r = raft_out*max(0, 2*POSE - 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(rise > 0 && rise <= 12, "past 12/12 a standing principal's top overhangs beyond 45 deg");
    assert(shoulder > 1, "no plumb shoulder on the shaft: raise JOWL or the pitch");
    assert(tn0 - c >= 2, "under 2 mm of joggle face beside the tenon");
    assert(cheek >= 2, "post cheek beside a mortise under 2 mm");
    assert(between >= 3, "under 3 mm of wood between the mortise ends");
    assert(zt - mort_top >= 3, "under 3 mm of head above a mortise");
    assert(!dogbone || 2*(tw + c) >= bit_d, "the bit does not fit the mortise: thicker tenon or DOGBONE=false");
    assert(dogbone == true || dogbone == false);

    module xz(pts, y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(pts);
    // One oblique mortise in a local frame: x along u (depth), y along y, z along n, origin J0.
    module mortise_r() multmatrix([[u[0], 0, n[0], J0[0]], [0, 1, 0, 0], [u[1], 0, n[1], J0[1]], [0, 0, 0, 1]]) {
        b0 = tn0 - c;  b1 = tn0 + ten_h + c;  y1 = tw + c;
        translate([-1, -y1, b0]) cube([ten_l + c + 1, 2*y1, b1 - b0]);
        if (dogbone) for (yy = [-y1 + dm, y1 - dm], bb = [b0 + dm, b1 - dm])
            translate([-1, yy, bb]) rotate([0, 90, 0]) cylinder(r=br, h=ten_l + c + 1, $fn=32);
    }
    module post() difference() {
        xz(outline, -w, w);
        mortise_r();  mirror([1, 0, 0]) mortise_r();
        xz(bore, -w - 1, w + 1);  xz(kp_mir(bore), -w - 1, w + 1);
        if (dogbone) for (m = [0, 1]) mirror([m, 0, 0]) translate([dj[0], 0, dj[1]]) rotate([90, 0, 0])
            cylinder(r=br, h=2*w + 2, center=true, $fn=32);
    }
    module rafter_r() translate([-u[0]*lift_r, 0, -u[1]*lift_r]) difference() {
        union() { xz(raft, -w, w);  xz(tenon, -tw, tw); }
        xz(bore, -w - 1, w + 1);
    }
    module peg_r(x=C[0]) translate([x - peg/2, -w - peg_proud - lift_p, C[1] - peg/2])
        cube([peg, 2*(w + peg_proud), peg]);
    if (PART == "post" || PART == "all") post();
    if (PART == "rafter_r" || PART == "all") rafter_r();
    if (PART == "rafter_l" || PART == "all") mirror([1, 0, 0]) rafter_r();
    if (PART == "peg_r" || PART == "all") peg_r();
    if (PART == "peg_l" || PART == "all") peg_r(-C[0]);

    // Analytic volumes. Dogbones as circular segments past each wall (their small overlaps neglected, < 0.1 %).
    bb = 2*r;  ml = ten_l + c;
    seg_m = 2*kp_seg(br, dm);  seg_j = 2*kp_seg(br, (br - 0.05)*sin(half));
    v_post = kp_area(outline)*stock - 2*ml*(ten_h + 2*c)*(ten_w + 2*c) - 2*bb*bb*2*cheek
        - (dogbone ? 2*4*seg_m*ml + 2*seg_j*stock : 0);
    v_raft = kp_area(raft)*stock + (ten_l + c)*ten_h*ten_w - bb*bb*ten_w;
    v_peg = peg*peg*2*(w + peg_proud);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"rafter_r\",\"rafter_l\",\"peg_r\",\"peg_l\"],",
        "\"bear\":[[\"rafter_r\",\"post\"],[\"rafter_l\",\"post\"],[\"peg_r\",\"rafter_r\"],[\"peg_r\",\"post\"],",
        "[\"peg_l\",\"rafter_l\"],[\"peg_l\",\"post\"]],",
        "\"moves\":[\"rafter_r\",\"rafter_l\",\"peg_r\",\"peg_l\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"rafter_r\":\"-x\",\"rafter_l\":\"+x\",\"peg_r\":\"+z\",\"peg_l\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"post\":", v_post, ",\"rafter_r\":", v_raft,
        ",\"rafter_l\":", v_raft, ",\"peg_r\":", v_peg, ",\"peg_l\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " pitch=", rise, ":12 angle_deg=", th, " principal=", stock, "x", hr,
        " joggle_face=", tj, " joggle_reach=", tj*sn, " head_w=", 2*J1[0], " head_top=", zt, " shoulder_on_shaft=", shoulder,
        " tenon=", ten_l, "x", ten_h, "x", ten_w, " mortise=", ml, "x", ten_h + 2*c, "x", ten_w + 2*c,
        " joggle_beside_tenon=", tn0, " between_tenon_tips=", between, " post_cheek=", cheek,
        " head_above_mortise=", zt - mort_top, " peg=", peg, " bore=", bb, " peg_len=", 2*(w + peg_proud),
        " peg_at=", C, " gaps=", c, " dogbone_root_angle=", 2*half, " peg_out=", lift_p, " rafter_out=", lift_r,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
king_post_head(EMIT=true);
