// A2-24 Breadboard end: panel tongue, grooved cap, three separate pegs; mm.
// Load: tongue broad Z faces bear on groove cheeks against cupping; pegs locate X.
// No library. Dimensions/proportions from web/model.js; INDEX A2-24 supplies purpose.
// MEASURED: nothing; PETG fits, strength and router setups UNVERIFIED. CLR is absolute.
// STOCK=20 reproduces the drawing; all wood proportions scale with STOCK.
// Choices: cap mouth set back CLR from shoulder; groove back at tongue+CLR.
// 1/8 in bit: the 5.4 mm outer slots are narrower than 1/4 in. Routed round-ended (peg travel
// unchanged), so no dogbone anywhere; DOGBONE=false draws them square-ended, hand-cut.
// CNC setup 1: broad Z faces: drilled bores; outer slots routed through the tongue.
// CNC setup 2: panel end upright (shoulders, tongue); cap inner face up (groove, open both
// ends, its back corners horizontal so square: no dogbone). Bores use a drill.
// POSE is disassembly: first lift pegs +Z clear, then pull panel -X; 0 is assembled.
// All parts are held in service; the motion is manual removal, not sliding through pegs.
// Centre round hole locates; outer slots allow local width change, not rigid panel travel.
// PETG: panel and cap +y (-y end down: tongue, groove and slots print as profiles), pegs +z.
// Standing pegs are fit coupons: shear crosses layers. No wood swelling or glue simulated.
STOCK = 20; // mm reference thickness; drawing size 20, all proportions follow this
BIT_D = 3.175; // mm router cutter diameter (1/8 in, see header), does not scale
DOGBONE = true; // bool: round-ended routed slots; false for square hand-cut ends
CLR = 0.20; // mm per face, UNVERIFIED; never scales
PART = "all"; // panel | cap | peg_left | peg_centre | peg_right | all | none
POSE = 0; // fraction 0..1; assembled to manually disassembled
EPS = 0.01; // mm Boolean overshoot
$fn = 64; // facets per circle

module breadboard_end(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64, eps=EPS) {
    $fn = FACETS;
    pl = 2.5*stock;
    w = 3*stock;
    tl = 0.6*stock;
    tt = 0.3*stock;
    cd = stock;
    pd = 0.25*stock;
    sl = 0.4*stock;
    proud = 0.15*stock;
    hd = pd+2*clr;
    tz = (stock-tt)/2;
    gz = tz-clr;
    gh = tt+2*clr;
    gd = tl+clr;
    px = tl/2;
    py = w/3;
    lift = (stock+proud+clr)*min(1, POSE/0.5);
    pull = (tl+stock)*max(0, (POSE-0.5)/0.5);
    names = ["peg_left", "peg_centre", "peg_right"];
    assert(stock > 0 && clr > 0 && bit_d > 0.1);
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "panel" || PART == "cap" ||
        PART == "peg_left" || PART == "peg_centre" || PART == "peg_right");
    assert(sl >= hd && gz >= 1.2 && cd-gd >= 1.2,
        "Insufficient slot length, groove cheek or back web");
    assert(hd >= bit_d && gh >= bit_d,
        "Router cutter does not fit; use a smaller BIT_D or DOGBONE=false");
    assert(px-hd/2 > 1.2 && tl-px-hd/2 > 1.2,
        "Slot leaves too little tongue end ligament");
    assert(w/2-py-sl/2 > 1.2, "Slot breaks through panel edge");

    // Slot sx by sy in XY: routed, its ends are half-circles of the slot width (no
    // inside corner); hand-cut, square. A round peg reaches the same ends either way.
    module slot_shape(sx, sy) if (dogbone)
        hull() for (y = [sx/2, sy-sx/2]) translate([sx/2, y]) circle(d=sx);
        else square([sx, sy]);
    module panel() difference() {
        union() {
            translate([-pl, -w/2, 0]) cube([pl, w, stock]);
            // Overlap the body to avoid an edge-only connection at the root.
            translate([-eps, -w/2, tz]) cube([tl+eps, w, tt]);
        }
        translate([px, 0, tz-eps]) cylinder(d=hd, h=tt+2*eps);
        for (y = [-py, py]) translate([px-hd/2, y-sl/2, tz-eps])
            linear_extrude(tt+2*eps) slot_shape(hd, sl);
    }
    module cap() difference() {
        translate([clr, -w/2, 0]) cube([cd-clr, w, stock]);
        // XZ profile extruded through Y, routed from the inner face: the back corners
        // are floor-to-wall, horizontal in that setup, so square.
        translate([0, w/2+eps, 0]) rotate([90, 0, 0]) linear_extrude(w+2*eps)
            translate([-eps, gz]) square([gd+eps, gh]);
        for (y = [-py, 0, py]) translate([px, y, -eps])
            cylinder(d=hd, h=stock+2*eps);
    }
    module peg(y) translate([px, y, -proud+lift])
        cylinder(d=pd, h=stock+2*proud);

    if (PART == "panel" || PART == "all") translate([-pull, 0, 0]) panel();
    if (PART == "cap" || PART == "all") cap();
    for (i = [0:2]) if (PART == names[i] || PART == "all") peg((i-1)*py);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"panel\",\"cap\",\"peg_left\",\"peg_centre\",\"peg_right\"],\"bear\":[[\"panel\",\"cap\"],[\"panel\",\"peg_centre\"],[\"cap\",\"peg_left\"],[\"cap\",\"peg_centre\"],[\"cap\",\"peg_right\"]],\"moves\":[\"panel\",\"peg_left\",\"peg_centre\",\"peg_right\"],\"stays\":[\"panel\",\"cap\",\"peg_left\",\"peg_centre\",\"peg_right\"],\"motion_windows\":{\"panel_moves\":[0.5,1],\"panel_stays\":[[0,0.5]],\"peg_left_moves\":[0,0.5],\"peg_left_stays\":[[0,0],[0.5,1]],\"peg_centre_moves\":[0,0.5],\"peg_centre_stays\":[[0,0],[0.5,1]],\"peg_right_moves\":[0,0.5],\"peg_right_stays\":[[0,0],[0.5,1]]},\"clr\":", clr, ",\"print\":{\"panel\":\"+y\",\"cap\":\"+y\",\"peg_left\":\"+z\",\"peg_centre\":\"+z\",\"peg_right\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("panel=", pl, "x", w, "x", stock,
        " tongue=", tt, "x", tl, " groove_height=", gh, " groove_depth=", gd-clr,
        " cheek_min=", gz, " cap_web_min=", cd-gd,
        " shoulder_gap=", clr, " tip_gap=", clr, " engagement=", tl-clr,
        " peg_d=", pd, " peg_length=", stock+2*proud, " bore=", hd,
        " slots=", hd, "x", sl, " nominal_width_allowance_per_side=", (sl-pd)/2,
        " slot_ends=", dogbone ? "round" : "square", " peg_lift=", lift, " panel_withdrawal=", pull,
        " peg_clear_before_pull=", clr, " fit_verified=0 strength_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":2,\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
breadboard_end(EMIT=true, FACETS=$fn);
