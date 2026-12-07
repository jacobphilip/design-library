// A6-23 principal-rafter heel into the tie beam, single abutment, tenoned and pegged. mm. 2026-10-20.
// Frame (web/model.js): tie along x, its end (the relish) at -x, z up, abutment foot F1 at x=0, width along y.
// Load: the principal's thrust runs down its axis (-x,-z at the pitch) onto the ABUTMENT face, cut square to the
// rafter; the relish carries it as shear along the notch floor. Gravity -z on the SEAT. Tenon locates, peg retains.
// From web/model.js: stock 20, 9:12, tie 1x2, principal 1.667 deep, notch 0.5, seat 1, relish 1.5, tenon 0.4 wide
// and 0.5 deep, peg 0.15 square, 0.2 proud. Every length follows STOCK; CLR does not. No library.
// CHOSEN, not from the page: the tenon's heel face is cut at 45 (tip 0.3, toe 0.15 from F1) so the rafter prints
// standing on its far end with no ceiling; the far end is cut plumb; the peg sits between the tenon's faces.
// MEASURED: nothing. CLR 0.20 per face (abutment, seat, slope, mortise, bores) is UNVERIFIED.
// CNC "hand", 1 setup, tie top face up: the router cuts the mortise pocket (2 dogboned toe corners). A saw and
// chisel finish the sloped abutment, the seat, the inner slope and the mortise's 45 heel end; the bore is drilled.
// The rafter is sawn: abutment square to its axis, level seat, tenon, plumb far end. The peg is riven or bought.
// Print (PETG): tie on its bottom (+z), notch and mortise up, the bore a 3.4 mm square tunnel. Rafter standing on
// its plumb far end (-x): abutment and seat face up, tenon heel 45. Peg lying flat (+z). Watch the 1.8 mm toe
// cheek between abutment and dogbones, and the tenon root, which crosses no layer seam standing up.
// POSE: 0 = pegged and seated; 0..0.5 the peg withdraws -y, 0.5..1 the rafter lifts +z (the drop reversed).
STOCK = 20;            // mm tie width; every default is a proportion of it (-D STOCK=150 is the page's 6x)
RISE = 9;              // pitch, rise per 12 of run (page 9:12)
TIE_H = 2*STOCK;       // mm tie depth, z (page 2)
RAFT_H = 1.667*STOCK;  // mm principal depth, square to its axis (page 1.667)
RAFT_L = 2.5*STOCK;    // mm rafter underside from the seat's heel end to its far end (page 2.5)
NOTCH = 0.5*STOCK;     // mm notch depth below the tie top, at the abutment (page 0.5)
SEAT = STOCK;          // mm level seat from the abutment foot (page 1)
RELISH = 1.5*STOCK;    // mm tie beyond the abutment foot (page 1.5)
TIE_TAIL = 0.75*STOCK; // mm tie past the top of the inner slope (page 0.75)
TEN_W = 0.4*STOCK;     // mm tenon width, y (page 0.4)
TEN_D = 0.5*STOCK;     // mm tenon depth below the seat (page 0.5)
TEN_TOE = 0.15*STOCK;  // mm tenon toe face from the abutment foot, chosen
TEN_L = 0.3*STOCK;     // mm tenon length along x at its tip; the heel face rises at 45 from there, chosen
PEG = 0.15*STOCK;      // mm square peg side (page 0.15)
PEG_PROUD = 0.2*STOCK; // mm peg proud of each tie face (page 0.2)
CLR = 0.20;            // mm clearance per face, bearing faces and bores, UNVERIFIED
PEG_OUT = 2*STOCK;     // mm peg travel -y over POSE 0..0.5, chosen to clear the tie
LIFT = 2*STOCK;        // mm rafter lift +z over POSE 0.5..1 (one tie depth)
BIT_D = 6.35;          // mm router bit (1/4 in)
DOGBONE = true;        // true: dogbone the mortise's two toe corners; false: square, hand-cut
PART = "all";          // tie | rafter | peg | all | none
POSE = 0;              // 0 = pegged and seated; 0.5 = peg out; 1 = rafter lifted
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// a polygon in the xz plane, extruded along y from y0 to y1
module prh_xz(pts, y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(pts);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module principal_rafter_heel(stock=STOCK, rise=RISE, tie_h=TIE_H, raft_h=RAFT_H, raft_l=RAFT_L, notch=NOTCH,
        seat=SEAT, relish=RELISH, tie_tail=TIE_TAIL, ten_w=TEN_W, ten_d=TEN_D, ten_toe=TEN_TOE, ten_l=TEN_L,
        peg=PEG, peg_proud=PEG_PROUD, clr=CLR, peg_out=PEG_OUT, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  H = tie_h;  w = stock/2;  R = relish;  d1 = notch;
    th = atan2(rise, 12);  sn = sin(th);  cs = cos(th);  tn = sn/cs;
    // tie: abutment F1-T1 square to the rafter, seat F1-S1, inner slope S1-S3 parallel to the rafter underside
    F1 = [0, H - d1];  T1 = [-d1*tn, H];  S1 = [seat, H - d1];  S3 = [S1[0] + d1/tn, H];  L = S3[0] + tie_tail;
    // rafter: each fitted face CLR off the tie's, measured square to the face
    Fr = [F1[0] + c*(1 - sn)/cs, F1[1] + c];  Sr = [S1[0] - c*(1 - cs)/sn, S1[1] + c];
    run = (Sr[0] - Fr[0])*sn;  toe = raft_h - run;              // abutment face left on the rafter
    Tr = [Fr[0] - toe*sn, Fr[1] + toe*cs];
    Eb = [Sr[0] + raft_l*cs, Sr[1] + raft_l*sn];                 // far end of the underside, cut plumb
    Et = [Eb[0], Tr[1] + (Eb[0] - Tr[0])*tn];
    // tenon: plumb toe, 45 heel face; the mortise is it grown CLR on every face
    zs = Fr[1];  zt = zs - ten_d;  x0 = ten_toe;  xk = x0 + ten_l;  xh = xk + ten_d;   // root heel at xh
    K = xk - zt;  Km = K + c*sqrt(2);                             // heel lines x - z = K (tenon), Km (mortise)
    mx0 = x0 - c;  mz = zt - c;  my = ten_w/2 + c;
    land = S1[0] - (Km + S1[1]);                                  // tie seat left between mortise and slope
    // peg bore, square, equal wood to the toe face and (square to it) the heel face at the bore's low corner
    b = peg + 2*c;  pz = zs - ten_d/2;
    bx0 = (x0 + (K + pz - b/2 - b)/sqrt(2)) / (1 + 1/sqrt(2));  bx = bx0 + b/2;
    wall_toe = bx0 - x0;  wall_heel = (K + pz - b/2 - (bx0 + b))/sqrt(2);
    // dogbones: centred in the cut-away on the bisector, edge 0.05 past the corner
    r = bit_d/2;  q = (r - 0.05)/sqrt(2);  dogs = [[mx0 + q, my - q], [mx0 + q, -(my - q)]];
    cheek_toe = dogbone ? mx0 + q - r - F1[0] : mx0 - F1[0];      // wood between abutment foot and mortise
    s0 = min(1, 2*POSE);  s1 = max(0, 2*POSE - 1);
    plen = 2*(w + peg_proud);
    assert(POSE >= 0 && POSE <= 1);
    assert(dogbone == true || dogbone == false);
    assert(toe > 0.3*raft_h, "the steps leave the rafter under 0.3 of its depth at the toe");
    assert(xh < Sr[0] - 0.5 && land >= 0.5, "the tenon's heel runs into the inner slope");
    assert(min(cheek_toe, zt - c, w - my) >= 1.2, "a tie wall is under three 0.4 mm lines");
    assert(!dogbone || mx0 + q + r < Km + mz, "a dogbone cuts the mortise's 45 heel end");
    assert(min(wall_toe, wall_heel) >= 1.2, "the peg bore leaves under 1.2 mm of tenon");
    assert(peg_out > w + plen/2, "PEG_OUT does not clear the tie");
    assert(lift > zs - zt + c, "LIFT does not clear the tenon");

    tie_pts = [[-R, 0], [-R, H], T1, F1, S1, S3, [L, H], [L, 0]];
    raft_pts = [Fr, Sr, Eb, Et, Tr];
    ten_pts = [[x0, zt], [xk, zt], [xh, zs], [xh, zs + 1], [x0, zs + 1]];   // overlaps 1 mm into the foot
    mort_pts = [[mx0, mz], [Km + mz, mz], [Km + S1[1] + EPS, S1[1] + EPS], [mx0, S1[1] + EPS]];
    module bore() translate([bx - b/2, -w - 1, pz - b/2]) cube([b, 2*w + 2, b]);

    module tie() difference() {
        prh_xz(tie_pts, -w, w);
        prh_xz(mort_pts, -my, my);
        if (dogbone) for (d = dogs) translate([d[0], d[1], mz]) cylinder(r=r, h=S1[1] - mz + EPS);
        bore();
    }
    module rafter() translate([0, 0, lift*s1]) difference() {
        union() { prh_xz(raft_pts, -w, w);  prh_xz(ten_pts, -ten_w/2, ten_w/2); }
        bore();
    }
    module pegp() translate([bx - peg/2, -plen/2 - peg_out*s0, pz - peg/2]) cube([peg, plen, peg]);
    if (PART == "tie" || PART == "all") tie();
    if (PART == "rafter" || PART == "all") rafter();
    if (PART == "peg" || PART == "all") pegp();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tie\",\"rafter\",\"peg\"],",
        "\"bear\":[[\"rafter\",\"tie\"],[\"peg\",\"tie\"],[\"peg\",\"rafter\"]],",
        "\"moves\":[\"peg\",\"rafter\"],\"stays\":[\"tie\",\"peg\",\"rafter\"],",
        "\"motion_windows\":{\"peg_moves\":[0,0.5],\"peg_stays\":[0.5,1],",
        "\"rafter_moves\":[0.5,1],\"rafter_stays\":[0,0.5]},",
        "\"print\":{\"tie\":\"+z\",\"rafter\":\"-x\",\"peg\":\"+z\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " pitch=", rise, ":12 angle_deg=", th, " tie=", R + L, "x",
        stock, "x", H, " notch=", d1, " notch_pct=", 100*d1/H, " quarter_ok=", d1 <= H/4 + 1e-6 ? 1 : 0,
        " abutment_face=", d1/cs, " seat=", seat, " relish=", R, " relish_top=", R - d1*tn,
        " rafter_depth=", raft_h, " toe=", toe, " tenon_tip=", ten_l, " tenon_root=", xh - x0, " tenon_w=", ten_w,
        " tenon_d=", ten_d, " mortise_w=", 2*my, " wood_under_mortise=", mz, " land=", land,
        " cheek_toe=", cheek_toe, " peg=", peg, " peg_len=", plen, " bore=", b, " peg_x=", bx, " peg_z=", pz,
        " bore_wall_toe=", wall_toe, " bore_wall_heel=", wall_heel, " gap_per_face=", c,
        " peg_out=", peg_out*s0, " lift=", lift*s1, " dogbone_corners=", dogbone ? 2 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
principal_rafter_heel(EMIT=true);
