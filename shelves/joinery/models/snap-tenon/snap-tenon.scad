// A5-11 Snap tenon: two PETG printed parts, not a structural timber joint.
// Load: withdrawal -x loads the barb rear faces against the mortise pocket's -x catches;
// transverse load passes through the neck faces to the throat. Rail shoulder limits insertion.
// Source: web/model.js defaults; MEASURED: nothing. All fits and flex life UNVERIFIED.
// No library: polygon extrusion and box subtraction only. STOCK scales page proportions;
// CLR stays absolute. Default assembled envelope 64 x 20 x 20 mm.
// Chosen print adaptation: rail depth equals tenon thickness (page rail is full stock depth),
// giving the entire tenon a continuous flat cheek face for printing +z, underside on bed.
// Chosen motion: POSE 0 seated; first 40% squeezes cheeks, then withdraws 40 mm.
// Linear cheek shear is an illustrative imposed flex, not a stress/force simulation.
// Squeeze at the barbs equals BARB, leaving CLR at the throat during withdrawal.
// Print mortise +x: narrow entrance on bed, wider pocket above; no internal roof bridge.
// Print separately in PETG. Watch elephant foot, sharp split root, fatigue and barb accuracy.
// Test squeeze/release through the open back before loading; fit and retention need a coupon.
STOCK = 20;          // mm reference section; all proportions follow this; 20 mm is the page coupon
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
PART = "all";        // tenon | mortise | all | none
POSE = 0;            // fraction 0..1: squeeze, then withdraw; 0 assembled and working

module snap_tenon(stock=STOCK, clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    rail_l = 2*stock;
    socket_l = 1.2*stock;
    neck = 0.5*stock;
    thick = 0.4*stock;
    split = 0.2*stock;
    root = 0.1*stock;
    barb_x = 0.7*stock;
    reach = stock;
    barb = 0.06*stock;
    low = (stock-thick)/2;
    throat = neck+2*clr;
    pocket = neck+2*barb+2*clr;
    catch_x = barb_x-clr;
    wall_z = low-clr;
    arm = (neck-split)/2;
    flex_l = barb_x-root;
    squeeze_end = 0.4;
    squeeze = barb*min(POSE/squeeze_end, 1);
    pull = rail_l*max(0, (POSE-squeeze_end)/(1-squeeze_end));
    // Displacement grows from zero at the fixed root to squeeze at the retaining shoulder.
    shift = function(x) squeeze*max(0, (x-root)/flex_l);
    eps = 0.01; // mm Boolean overlap/cut overshoot; does not alter mating faces
    assert(stock > 0 && clr > 0 && POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "tenon" || PART == "mortise");
    assert(min((stock-pocket)/2, wall_z, arm) >= 1.2, "walls or arms too thin");
    assert(catch_x > root && catch_x < reach && reach < socket_l);
    assert(barb > clr, "no retaining overlap");
    assert(split/2-barb*(reach-root)/flex_l > 0, "squeezed cheeks meet");
    assert(rail_l > reach+clr, "withdrawal does not fully separate the parts");

    module tenon() translate([-pull, 0, low]) linear_extrude(thick) union() {
        translate([-rail_l, -stock/2]) square([rail_l-clr, stock]);
        translate([-clr-eps, -neck/2]) square([root+clr+eps, neck]);
        // Start just behind root so both cheek polygons overlap the unsplit root body.
        for (s = [-1, 1]) polygon([
            [root-eps, s*split/2],
            [reach, s*(split/2-shift(reach))],
            [reach, s*(neck/2-shift(reach))],
            [barb_x, s*(neck/2+barb-shift(barb_x))],
            [barb_x, s*(neck/2-shift(barb_x))],
            [root-eps, s*neck/2]
        ]);
    }
    module mortise() difference() {
        translate([0, -stock/2, 0]) cube([socket_l, stock, stock]);
        translate([-eps, -throat/2, wall_z]) cube([catch_x+eps, throat, thick+2*clr]);
        translate([catch_x, -pocket/2, wall_z]) cube([socket_l-catch_x+eps, pocket, thick+2*clr]);
    }
    if (PART == "tenon" || PART == "all") tenon();
    if (PART == "mortise" || PART == "all") mortise();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tenon\",\"mortise\"],\"bear\":[[\"tenon\",\"mortise\"]],\"moves\":[\"tenon\"],\"stays\":[\"mortise\"],\"clr\":", clr, ",\"print\":{\"tenon\":\"+z\",\"mortise\":\"+x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " neck=", neck, " throat=", throat,
        " barbed_width=", neck+2*barb, " pocket_width=", pocket, " thickness=", thick,
        " opening_height=", thick+2*clr, " pocket_wall=", (stock-pocket)/2,
        " roof_floor=", wall_z, " arm=", arm, " flex_length=", flex_l,
        " retaining_overlap=", barb-clr, " shoulder_gap=", clr, " rail_gap=", clr,
        " required_inward_flex=", barb-clr, " commanded_squeeze=", squeeze,
        " squeezed_tip_gap=", split-2*barb*(reach-root)/flex_l,
        " retaining_area=", 2*(barb-clr)*thick,
        " strain_estimate_percent=", 150*arm*barb/(flex_l*flex_l),
        " squeeze_end=", squeeze_end, " pull=", pull, " travel=", rail_l,
        " fit_verified=0 force_modelled=0"));
}
snap_tenon(EMIT=true);
