// A1-04 / A2-11 through dovetail, two tails: a box corner coupon. mm. 2026-10-19.
// Tail board along x (end at the corner), pin board along y, board height z. The tail board goes in along +y; it can't
// go in along x because the heads won't pass the undercut. Load: pulling the tail board -x puts its two flared heads
// on the pin flanks (the faces 10 deg off x). The necks are the weak spot. Racking and the +y/-y slide are left to glue.
// From web/model.js: boards 20 x 40 x 60, two equal tails, 10 deg flanks, root neck 0.175 of the board height,
// tails flush through the pin board, one CLR on the shoulders and CLR measured square to the flanks. No library.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. WITHDRAW = 32 mm is the page's explode distance.
// CNC "2", both boards held end up: tail board end up, a 10 deg dovetail bit (axis x, 20 mm cutting length, under
// 5.9 mm at the shank) cuts between the tails and leaves the shoulder; pin board end up, a BIT_D straight bit (axis y)
// cuts the sockets STOCK + CLR deep. The grade gives the dovetail bit to the pin board, but in this geometry it's the
// tail board. Every socket and gap runs out through two faces, so no vertical inside corner needs a dogbone: DOGBONE
// changes nothing, and nothing has to be finished with a chisel.
// Print (PETG): tail board on its -y broad face (+y) so the layers run along the necks; pin board on its inner face x=0
// (+x), so the socket flanks lean out 10 deg and nothing overhangs. Clean first-layer squish off the mating faces.
// Look for neck fracture and split half-pins (2.7 mm at the outer face).
STOCK = 20;          // mm board thickness (page 20); every default follows it (-D STOCK=19.05 is 3/4 in board)
WIDTH = 2*STOCK;     // mm board height, z (page 40)
MEMBER = 3*STOCK;    // mm board length, each board (page 60)
TAILS = 2;           // tails across the board height (page 2)
NECK_F = 0.175;      // root neck as a fraction of WIDTH (page 0.175: 7 mm)
ANGLE = 10;          // deg flank angle off the board length (page 10)
CLR = 0.20;          // mm per face, shoulders and normal to the flanks, UNVERIFIED
WITHDRAW = 32;       // mm tail board travel along -y at POSE 1 (page explode)
BIT_D = 6.35;        // mm straight bit for the pin sockets (1/4 in)
DOGBONE = true;      // no inside vertical corner exists (see header); kept for the CNC interface
PART = "all";        // tails | pins | all | none
POSE = 0;            // 0 = assembled, 1 = tail board withdrawn WITHDRAW along -y
EPS = 0.01;          // mm overlap so the tails fuse into the tail board

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module through_dovetail(stock=STOCK, width=WIDTH, member=MEMBER, tails=TAILS, neck_f=NECK_F, angle=ANGLE,
        clr=CLR, withdraw=WITHDRAW, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    slope = tan(angle);  sec = sqrt(1 + slope*slope);
    root = width*neck_f;                 // tail width at the tail board shoulder, x = -clr
    neck = root + 2*clr*slope;           // tail width at the pin board's inner face, x = 0
    head = neck + 2*stock*slope;         // tail width at the outer face, x = stock
    off = clr*sec;                       // z offset that gives CLR square to a flank
    pitch = width/tails;
    wall = (pitch - head - 2*off)/2;     // thinnest half-pin, at the outer face
    mid_pin = pitch - head - 2*off;      // thinnest inner pin, at the outer face
    socket_min = neck + 2*off;           // narrowest socket, at x = 0: the straight bit must pass
    gap_min = pitch - head;              // narrowest tail board gap, at x = stock: the dovetail bit neck
    hz = function(x) neck/2 + x*slope;   // tail half width at x
    dy = -withdraw*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tails >= 1 && angle > 0 && neck > 0 && member > stock, "incoherent board");
    assert(wall >= 1.2, "half-pins under three 0.4 mm lines");
    assert(tails < 2 || mid_pin >= 1.2, "inner pins under three 0.4 mm lines");
    assert(socket_min >= bit_d, "the straight bit doesn't fit the socket at the inner face");
    assert(withdraw > stock, "WITHDRAW doesn't clear the tails from the sockets");

    module tail_board() translate([0, dy, 0]) {
        translate([stock - member, -stock, 0]) cube([member - stock - clr, stock, width]);
        for (i = [0:1:tails - 1]) let(zc = (i + 0.5)*pitch, x0 = -clr - EPS)
            rotate([90, 0, 0]) linear_extrude(stock)
                polygon([[x0, zc - hz(x0)], [stock, zc - hz(stock)], [stock, zc + hz(stock)], [x0, zc + hz(x0)]]);
    }
    module pin_board() {
        translate([0, clr, 0]) cube([stock, member - stock - clr, width]);
        difference() {
            translate([0, -stock, 0]) cube([stock, stock + clr + EPS, width]);
            for (i = [0:1:tails - 1]) let(zc = (i + 0.5)*pitch)
                translate([0, clr + 2*EPS, 0]) rotate([90, 0, 0]) linear_extrude(stock + clr + 4*EPS)
                    polygon([[-EPS, zc - hz(-EPS) - off], [stock + EPS, zc - hz(stock + EPS) - off],
                             [stock + EPS, zc + hz(stock + EPS) + off], [-EPS, zc + hz(-EPS) + off]]);
        }
    }
    if (PART == "tails" || PART == "all") tail_board();
    if (PART == "pins" || PART == "all") pin_board();

    // Analytic volumes: stock less its cuts, by hand.
    v_tails = (member - stock - clr)*stock*width + tails*stock*(stock + clr)*(neck + slope*(stock - clr));
    v_pins = (member - stock - clr)*stock*width + (stock + clr)*(stock*width - tails*stock*(neck + slope*stock + 2*off));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tails\",\"pins\"],\"bear\":[[\"tails\",\"pins\"]],",
        "\"moves\":[\"tails\"],\"stays\":[\"pins\"],",
        "\"print\":{\"tails\":\"+y\",\"pins\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"tails\":", v_tails, ",\"pins\":", v_pins, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " width=", width, " member=", member, " tails=", tails,
        " angle=", angle, " root_neck=", root, " neck_at_pins=", neck, " head=", head, " pitch=", pitch,
        " flank_z_offset=", off, " half_pin_min=", wall, " mid_pin_min=", mid_pin, " socket_min=", socket_min,
        " tail_gap_min=", gap_min, " engagement=", stock, " withdraw=", -dy, " of ", withdraw,
        " glue_area=", 2*tails*stock*stock*sec, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
through_dovetail(EMIT=true);
