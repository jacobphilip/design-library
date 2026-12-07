// A4-22 stave wall in a grooved sill (stav / svill / stavlægje, spelling unverified): a coupon. mm. 2026-10-20.
// Three tongue-and-groove staves stand in the sill's groove, their first edge in a corner post's slot; the wall
// plate drops over their tops. Wall along x, thickness y, up +z. Proportions are web/model.js's, times SCALE.
// Load: the staves' weight bears -z on the sill groove floor (lands CLR apart at rest, nothing fastened).
// The groove flanks, the plate groove and the post slot only stop tipping across y; nothing locks uplift.
// No library: cube() and difference() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (page value).
// Chosen here, not on the page: the corner post is SQUARE (POST side = page Ø20), as the grade says for CNC; the
// rails start CLR off the post face (the page's round post never met them); POSE lifts the plate LIFT = 30.
// CNC "2": setup 1, flat stock face up: the sill groove, the plate groove (underside up) and the post slot, each
// a through groove along its member. Setup 2, each stave held on edge: the edge tongue (two shoulders) and the
// edge socket. 1/8 in bit: the 4.4 mm socket is narrower than a 1/4 in bit. Every cut runs out at both ends,
// so no vertical inside corner exists and DOGBONE relieves none.
// Print (PETG): sill groove up (+z); plate flipped, groove up (-z); post on its back, slot up (+x); staves
// STANDING (+z), not on their broad faces as the page says, because lying down the 3 mm tongue is a ledge and
// the socket a ledge-roofed slot. Watch elephant foot on the tongues and the 60 mm staves' first layers.
// The coupon proves that both grooves, the slot and both edge seams line up at once, not a load rating.
SCALE = 1;           // page coupon = 1; every size below follows it, CLR does not (full size: not on the page)
LEN = 64*SCALE;      // mm sill and plate length, x
RAIL_W = 20*SCALE;   // mm sill and plate width, y
RAIL_H = 16*SCALE;   // mm sill and plate height, z
GROOVE = 6*SCALE;    // mm groove depth in sill and plate
STAVE_W = 20*SCALE;  // mm stave width along the wall, x
T = 10*SCALE;        // mm stave thickness, y
H = 60*SCALE;        // mm stave height, z
TONGUE = 4*SCALE;    // mm edge tongue thickness, y
DEPTH = 3*SCALE;     // mm edge tongue length and socket depth, x
POST = 20*SCALE;     // mm square corner post side (page: Ø20 round)
POST_SLOT = 6*SCALE; // mm post slot depth, x
CLR = 0.20;          // mm per face: grooves, slot, seams, groove floor; UNVERIFIED
LIFT = 30;           // mm plate lift at POSE 1 (page "Lift wall plate" maximum)
STOCK = T;           // mm stave thickness, the CNC stock
BIT_D = 3.175;       // mm router bit (1/8 in): the socket, TONGUE + 2*CLR = 4.4, is under 1/4 in
DOGBONE = true;      // kept for the brief: every cut is a through groove, so there is no corner to relieve
PART = "all";        // sill | stave_a | stave_b | stave_c | plate | post | all | none
POSE = 0;            // 0 = plate seated on the staves, 1 = plate lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local.
module stave_wall_sill(len=LEN, rail_w=RAIL_W, rail_h=RAIL_H, groove=GROOVE, stave_w=STAVE_W, t=T, h=H,
        tongue=TONGUE, depth=DEPTH, post=POST, post_slot=POST_SLOT, clr=CLR, lift=LIFT, stock=STOCK,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    g = t/2 + clr;                     // half width of the rail grooves and the post slot
    slot = tongue/2 + clr;             // half width of the edge socket
    floor = rail_h - groove;           // sill under its groove
    z0 = floor + clr;                  // stave bottoms
    top = z0 + h;                      // stave tops
    plate = top - groove + clr;        // plate underside
    total = plate + rail_h;            // plate top, post top
    pitch = stave_w + 2*clr;           // stave to stave
    x0 = -post_slot + clr;             // first stave's plain edge, inside the post slot
    xs = [x0, x0 + pitch, x0 + 2*pitch];
    cheek = t/2 - slot;                // stave wood each side of its socket
    wall = rail_w/2 - g;               // rail wood each side of its groove
    post_cheek = post/2 - g;           // post wood each side of its slot
    seat = groove - clr;               // stave end inside each groove
    up = lift*POSE;
    names = ["stave_a", "stave_b", "stave_c"];
    assert(POSE >= 0 && POSE <= 1);
    assert(min(cheek, wall, post_cheek) >= 1.2, "a cheek is under three 0.4 mm lines");
    assert(min(floor, seat, tongue) >= 2, "rail floor, end capture or tongue under 2 mm");
    assert(depth < stave_w/2 && post_slot < post, "edge seam or post slot too deep");
    assert(xs[2] + stave_w <= len, "staves overrun the rails");
    assert(lift > groove - clr, "LIFT does not clear the stave tops");

    module rail(z, down) translate([0, 0, z]) difference() {
        translate([clr, -rail_w/2, 0]) cube([len, rail_w, rail_h]);
        translate([clr - EPS, -g, down ? -EPS : floor]) cube([len + 2*EPS, 2*g, groove + EPS]);
    }
    module stave(i) {
        x = xs[i];  r = x + stave_w;
        translate([0, 0, z0]) difference() {
            union() {
                translate([x, -t/2, 0]) cube([stave_w, t, h]);
                if (i < 2) translate([r - EPS, -tongue/2, 0]) cube([depth + EPS, tongue, h]);
            }
            if (i > 0) translate([x - EPS, -slot, -EPS]) cube([depth + EPS, 2*slot, h + 2*EPS]);
        }
    }
    module corner_post() difference() {
        translate([-post, -post/2, 0]) cube([post, post, total]);
        translate([-post_slot, -g, -EPS]) cube([post_slot + EPS, 2*g, total + 2*EPS]);
    }

    if (PART == "sill" || PART == "all") rail(0, false);
    for (i = [0:2]) if (PART == names[i] || PART == "all") stave(i);
    if (PART == "plate" || PART == "all") translate([0, 0, up]) rail(plate, true);
    if (PART == "post" || PART == "all") corner_post();

    // Analytic volumes: stock less its through cuts.
    v_rail = len*rail_w*rail_h - len*2*g*groove;
    v_stave = function(i) stave_w*t*h + (i < 2 ? tongue*depth*h : 0) - (i > 0 ? 2*slot*depth*h : 0);
    v_post = post*post*total - post_slot*2*g*total;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"sill\",\"stave_a\",\"stave_b\",\"stave_c\",\"plate\",\"post\"],",
        "\"bear\":[[\"stave_a\",\"sill\"],[\"stave_b\",\"sill\"],[\"stave_c\",\"sill\"],[\"stave_a\",\"stave_b\"],",
        "[\"stave_b\",\"stave_c\"],[\"stave_a\",\"post\"],[\"plate\",\"stave_a\"],[\"plate\",\"stave_b\"],",
        "[\"plate\",\"stave_c\"]],",
        "\"moves\":[\"plate\"],\"stays\":[\"sill\",\"stave_a\",\"stave_b\",\"stave_c\",\"post\"],",
        "\"print\":{\"sill\":\"+z\",\"stave_a\":\"+z\",\"stave_b\":\"+z\",\"stave_c\":\"+z\",\"plate\":\"-z\",",
        "\"post\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"sill\":", v_rail, ",\"stave_a\":", v_stave(0), ",\"stave_b\":", v_stave(1),
        ",\"stave_c\":", v_stave(2), ",\"plate\":", v_rail, ",\"post\":", v_post, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", len/64, " stave=", stave_w, "x", t, "x", h, " groove=", 2*g, "x", groove,
        " socket=", 2*slot, "x", depth, " tongue=", tongue, "x", depth, " tongue_end_gap=", 2*clr,
        " seam_gap=", 2*clr, " stave_cheek=", cheek, " rail_cheek=", wall, " rail_floor=", floor,
        " end_capture=", seat, " post_slot=", 2*g, "x", post_slot, " post_engagement=", post_slot - clr,
        " post_cheek=", post_cheek, " stave_x=", xs, " wall_top=", total, " end_area=", 3*stave_w*t,
        " lift=", up, " of ", lift, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
stave_wall_sill(EMIT=true);
