// A6-01 English tying joint: jowled post, wall plate, tie with a lap dovetail, two pegs. mm. 2026-10-20.
// Frame (web/model.js): post axis +z, head shoulders at z=POST_H, jowl widening +x; plate along y over x 0..JOWL_OUT;
// tie along -x, its dovetail lap dropped into a housing in the plate's top. Load: roof weight bears -z through the
// plate's and tie's undersides onto the post head; outward plate spread (+x) bears on the lap's flared cheeks.
// The teazle tenon locates the tie, the outer tenon the plate; pegs hold both down. No library: cube/polygon only.
// From web/model.js: every proportion of STOCK 20. MEASURED: nothing. CLR 0.20 per face, UNVERIFIED, on every fit,
// bearing faces included. CHOSEN here: pegs set diamond-wise (square turned 45°) so every bore prints without a
// bridge; the plate peg crosses the plate (x), not its 60 mm length as the page draws it; WITHDRAW; the dogbones.
// CNC "2". Post: (1) broad face up, jowl profile (its 158° inside corner needs no relief); (2) end upright, tenon
// shoulders. Plate: (1) top up, dovetail housing (open both ends, no inside corner); (2) underside up, outer mortise,
// 4 dogbones. Tie: (1) underside up, rebate under the lap and teazle mortise, 4 dogbones; (2) top up, lap flanks,
// 2 dogbones where they meet the tie's end. Peg bores are drilled (round in wood), not routed.
// Print (PETG): post standing (+z), jowl 22° from vertical; plate as drawn (+z), mortise roof a closed bridge;
// tie upside down (-z) so the lap needs no support; pegs standing on an end. Watch the dovetail neck and the
// tenon wood above each bore (relish, in DERIVED): about 1.3 mm at STOCK 20, thin; -D STOCK=88.9 is a 4x4.
STOCK = 20;          // mm post shaft section; every length below follows it (-D STOCK=88.9 is a 4x4)
POST_H = 2.25*STOCK; // mm post height to the head shoulders (page 2.25)
JOWL_START = STOCK;  // mm height the jowl starts to widen (page 1)
JOWL_OUT = STOCK;    // mm head's reach +x from the post axis, also the plate's width (page 1)
PLATE_L = 3*STOCK;   // mm plate length along y (page 3)
TIE_L = 2*STOCK;     // mm tie length inboard of the plate (page 2)
MEMBER_H = 0.8*STOCK; // mm depth of plate and tie (page 0.8)
TIE_W = 0.8*STOCK;   // mm tie width, y (page 0.8)
LAP = 0.425*STOCK;   // mm plate left under the lap, the lap floor's height (page 0.425)
NECK = 0.2*STOCK;    // mm dovetail half-width at the plate's inner face (page 0.2)
HEAD = 0.4*STOCK;    // mm dovetail half-width at the plate's outer face (page 0.4)
TEAZLE_X = -0.275*STOCK; // mm teazle tenon centre, x (page -0.275)
TEAZLE_W = 0.3*STOCK; // mm teazle tenon along x (page 0.3)
OUTER_X = 0.5*STOCK; // mm outer tenon centre, x (page 0.5)
OUTER_W = 0.4*STOCK; // mm outer tenon along x (page 0.4)
TENON_Y = 0.4*STOCK; // mm both tenons across, y (page 0.4)
TENON_H = 0.3*STOCK; // mm both tenons' height (page 0.3)
PEG = 0.1*STOCK;     // mm square peg side, set diamond-wise (page 0.1)
PEG_PROUD = 0.2*STOCK; // mm peg proud of each face it leaves (page 0.2)
CLR = 0.20;          // mm clearance per face on every fit and bore, UNVERIFIED
WITHDRAW = TIE_W + 2*PEG_PROUD; // mm peg travel at POSE 1, one tie peg's length (chosen)
BIT_D = 6.35;        // mm router bit (1/4 in); does not scale
DOGBONE = true;      // true: relieve the mortises' and lap flanks' inside corners; false: square, hand-cut
PART = "all";        // post | plate | tie | peg_tie | peg_plate | all | none
POSE = 0;            // 0 = assembled and pegged, 1 = both pegs withdrawn WITHDRAW
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// A square of side `side` turned 45° about an axis along x (or y), from a to b.
module diamond_x(side, a, b, y, z) translate([a, y, z]) rotate([0, 90, 0])
    linear_extrude(b - a) rotate(45) square(side, center=true);
module diamond_y(side, a, b, x, z) translate([x, a, z]) rotate([-90, 0, 0])
    linear_extrude(b - a) rotate(45) square(side, center=true);
// Four dogbones inside a rectangular pocket [x0,x1] x [y0,y1], each centred in the cut-away on the corner's bisector.
module pocket_bones(x0, x1, y0, y1, z0, z1, r) {
    k = (r - 0.05)/sqrt(2);
    for (sx = [0, 1], sy = [0, 1])
        translate([sx ? x1 - k : x0 + k, sy ? y1 - k : y0 + k, z0]) cylinder(r=r, h=z1 - z0);
}

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module english_tying_joint(stock=STOCK, post_h=POST_H, jowl_start=JOWL_START, jowl_out=JOWL_OUT,
        plate_l=PLATE_L, tie_l=TIE_L, member_h=MEMBER_H, tie_w=TIE_W, lap=LAP, neck=NECK, head=HEAD,
        teazle_x=TEAZLE_X, teazle_w=TEAZLE_W, outer_x=OUTER_X, outer_w=OUTER_W, tenon_y=TENON_Y,
        tenon_h=TENON_H, peg=PEG, peg_proud=PEG_PROUD, clr=CLR, withdraw=WITHDRAW, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  H = post_h;  X = jowl_out;  L = plate_l/2;  b = tie_w/2;  w = tenon_y/2;
    h = member_h;  t = tenon_h;  n = neck;  e = head;
    m = (e - n)/X;                     // dovetail flare, dy/dx
    g = c*sqrt(1 + m*m);               // y offset giving CLR normal to the flank
    flank = function(x) n + m*x;       // lap half-width at x
    z0 = H + c;                        // plate and tie undersides
    top = z0 + h;                      // plate and tie tops, flush
    lapz = z0 + lap;                   // plate's lap floor
    lz = lapz + c;                     // tie lap's underside
    tie_end = -c;                      // tie's end face, CLR off the plate's inner face
    roof = H + t + 2*c;                // both mortises' blind ends: CLR past the tenon with the member seated
    pz = H + t/2;                      // both peg axes
    bore = peg + 2*c;                  // bore side; CLR normal to every peg face
    relish = H + t - (pz + bore/sqrt(2));
    tw = teazle_w/2;  ow = outer_w/2;
    r = bit_d/2;
    // Lap-flank dogbone: the waste angle at (tie_end, flank) lies between +y and the flank; centre on its bisector.
    fa = atan(m);
    bis = [cos(fa), 1 + sin(fa)]/norm([cos(fa), 1 + sin(fa)]);
    lap_bone = [tie_end, flank(tie_end)] + (r - 0.05)*bis;
    k = (r - 0.05)/sqrt(2);
    mort_bite = r - k;                 // a pocket dogbone's reach past each wall
    teazle_web = tie_end - (teazle_x + tw + c + (dogbone ? mort_bite : 0)); // tie wood between mortise and end
    plate_peg_len = X + peg_proud;
    tie_peg_len = tie_w + 2*peg_proud;
    out = withdraw*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(X > s/2 && jowl_start < H, "the jowl must widen the head");
    assert(teazle_x - tw >= -s/2 && teazle_x + tw + c < 0, "teazle tenon must stand on the shaft, inboard of the plate");
    assert(outer_x - ow - c > 0 && outer_x + ow + c < X, "outer tenon must sit under the plate");
    assert(lapz - roof >= 1.2, "under three 0.4 mm lines between the plate mortise and its lap floor");
    assert(top - lz >= 1.2 && n - m*c > 0, "lap too thin or no neck");
    assert(e <= b, "dovetail head wider than the tie");
    assert(relish >= 1.2 && pz - bore/sqrt(2) > H, "tenon has under three lines of wood round its bore");
    assert(teazle_web >= 0.8, "tie end under two lines past the teazle mortise");
    assert(withdraw >= max(tie_peg_len, plate_peg_len) - peg_proud, "WITHDRAW does not clear the pegs");
    assert(!dogbone || (2*(tw + c) >= bit_d && 2*(ow + c) >= bit_d), "the bit does not fit the mortise");

    module post() difference() {
        union() {
            rotate([90, 0, 0]) translate([0, 0, -s/2]) linear_extrude(s)
                polygon([[-s/2, 0], [s/2, 0], [s/2, jowl_start], [X, H], [-s/2, H]]);
            translate([teazle_x - tw, -w, H - EPS]) cube([2*tw, 2*w, t + EPS]);
            translate([outer_x - ow, -w, H - EPS]) cube([2*ow, 2*w, t + EPS]);
        }
        diamond_y(bore, -w - 1, w + 1, teazle_x, pz);
        diamond_x(bore, outer_x - ow - 1, outer_x + ow + 1, 0, pz);
    }
    module plate() difference() {
        translate([0, -L, z0]) cube([X, 2*L, h]);
        translate([0, 0, lapz]) linear_extrude(top - lapz + EPS)
            polygon([[-EPS, -(flank(-EPS) + g)], [X + EPS, -(flank(X + EPS) + g)],
                     [X + EPS, flank(X + EPS) + g], [-EPS, flank(-EPS) + g]]);
        translate([outer_x - ow - c, -w - c, z0 - EPS]) cube([2*(ow + c), 2*(w + c), roof - z0 + EPS]);
        if (dogbone) pocket_bones(outer_x - ow - c, outer_x + ow + c, -w - c, w + c, z0 - EPS, roof, r);
        diamond_x(bore, -EPS, X + EPS, 0, pz);
    }
    module tie() difference() {
        union() {
            translate([tie_end - tie_l, -b, z0]) cube([tie_l, 2*b, h]);
            translate([0, 0, lz]) linear_extrude(top - lz)
                polygon([[tie_end - 1, -flank(tie_end - 1)], [X, -e], [X, e], [tie_end - 1, flank(tie_end - 1)]]);
        }
        translate([teazle_x - tw - c, -w - c, z0 - EPS]) cube([2*(tw + c), 2*(w + c), roof - z0 + EPS]);
        if (dogbone) pocket_bones(teazle_x - tw - c, teazle_x + tw + c, -w - c, w + c, z0 - EPS, roof, r);
        if (dogbone) for (my = [0, 1]) mirror([0, my, 0])
            translate([lap_bone[0], lap_bone[1], lz]) cylinder(r=r, h=top - lz + EPS);
        diamond_y(bore, -b - EPS, b + EPS, teazle_x, pz);
    }
    module peg_tie() diamond_y(peg, -tie_peg_len/2 - out, tie_peg_len/2 - out, teazle_x, pz);
    module peg_plate() diamond_x(peg, out, plate_peg_len + out, 0, pz);

    if (PART == "post" || PART == "all") post();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "tie" || PART == "all") tie();
    if (PART == "peg_tie" || PART == "all") peg_tie();
    if (PART == "peg_plate" || PART == "all") peg_plate();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"plate\",\"tie\",\"peg_tie\",\"peg_plate\"],",
        "\"bear\":[[\"plate\",\"post\"],[\"tie\",\"post\"],[\"tie\",\"plate\"],[\"peg_tie\",\"post\"],",
        "[\"peg_tie\",\"tie\"],[\"peg_plate\",\"post\"],[\"peg_plate\",\"plate\"]],",
        "\"moves\":[\"peg_tie\",\"peg_plate\"],\"stays\":[\"post\",\"plate\",\"tie\"],",
        "\"print\":{\"post\":\"+z\",\"plate\":\"+z\",\"tie\":\"-z\",\"peg_tie\":\"+y\",\"peg_plate\":\"+x\"},",
        "\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " head=", X + s/2, "x", s, " jowl_widening=", X - s/2,
        " dovetail_neck=", 2*n, " dovetail_head=", 2*e, " flare_deg=", fa, " dovetail_normal_gap=", c,
        " lap=", top - lz, " plate_under_lap=", lap, " wood_over_plate_mortise=", lapz - roof,
        " teazle=", 2*tw, "x", 2*w, " outer=", 2*ow, "x", 2*w, " tenon_h=", t, " mortise_gap=", c, " mortise_depth=", roof - z0, " tenon_end_gap_seated=", roof - c - (H + t),
        " peg=", peg, " bore=", bore, " relish=", relish, " tie_end_web=", teazle_web,
        " peg_tie_len=", tie_peg_len, " peg_plate_len=", plate_peg_len, " withdraw=", out, " of ", withdraw,
        " dogbone_corners=", dogbone ? 10 : 0, " mortise_bite=", dogbone ? mort_bite : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
english_tying_joint(EMIT=true);
