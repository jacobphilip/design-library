// A7-13: plate lodged in two post-head rebates; five bodies, three part types.
// Load: plate underside bears on z=0 seats; outer y cheeks resist outward thrust.
// Pegs through cheeks into blind plate bores resist plate lift; loose pins are removable.
// Source: INDEX.md and web/model.js: 44 post, 50 width, 60 below seat, 42 plate depth,
// 11 cheek, 30 post gap, 12 plate end extension, 5 peg diameter, 10 engagement (mm).
// MEASURED: nothing. Proportions from the page; STOCK=32 chosen for a 112 mm coupon.
// Peg diameter chosen >= BIT_D so CNC bores are possible; not a historical peg size.
// CLR=0.20 mm per face UNVERIFIED; clearance does not scale. No library required.
// CNC 1 setup per piece: posts inside face (+y) up, pocket rebate then bore cheek;
// plate outer face (-y) up, blind bores; pegs profiled end-up from suitable stock.
// Rebate is open across the entire post width and top: no enclosed vertical corners.
// DOGBONE is exposed for the CNC contract; there are no corners to relieve here.
// PETG: posts outer cheek down (grow +y), plate inner face down (grow -y),
// pegs end-down (grow +y). Holes vertical; no supports. Watch bore/peg elephant foot.
// POSE is staged disassembly: withdraw pins completely, then lift plate; no strength claim.
STOCK = 32; // mm post thickness; source coupon 44; full-size post 222.25 (8.75 in)
BIT_D = 6.35; // mm router diameter
DOGBONE = true; // boolean; full-width open rebate has no enclosed pocket corners
CLR = 0.20; // mm clearance per face, UNVERIFIED, never scaled
PART = "all"; // post_a | post_b | plate | peg_a | peg_b | all | none
POSE = 0; // fraction 0 assembled, 0.5 pins clear, 1 plate lifted
$fn = 48; // facets per circle

module plate_in_post_rebates(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE,
        clr=CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    s = stock/44;
    pw = 50*s;
    below = 60*s;
    depth = 42*s;
    cheek = 11*s;
    gap = 30*s;
    ext = 12*s;
    len = 2*ext + 2*pw + gap;
    peg = max(5*s, bit_d); // round peg, bore is peg + 2*clr
    pin = 10*s;
    tail = 4*s;
    pf = cheek + clr;
    bore = peg + 2*clr;
    zpin = depth/2;
    xs = [ext, ext + pw + gap];
    withdraw = (pf + pin + clr)*min(1, 2*POSE);
    lift = (depth + 28*s)*max(0, 2*POSE - 1);
    eps = 0.01;
    assert(POSE >= 0 && POSE <= 1);
    assert(stock > 0 && bit_d > 0 && clr > 0);
    assert(pw > bore + 2.4 && depth/2 - bore/2 > 1.2);
    assert(cheek > 1.2 && stock - (pf + pin + clr) > 1.2);
    assert(pin > clr && depth > clr && stock > pf);
    assert(PART == "all" || PART == "none" || PART == "post_a" ||
        PART == "post_b" || PART == "plate" || PART == "peg_a" || PART == "peg_b");

    // Cylinders share their angular phase: concentric fitted surfaces stay separated.
    module along_y(x, y, z, d, h) {
        translate([x,y,z]) rotate([-90,0,0]) cylinder(d=d,h=h);
    }
    module post(x) difference() {
        translate([x,0,-below]) cube([pw,stock,below+depth]);
        // Full-width rebate, milled from inner (+y) face to the cheek depth.
        translate([x-eps,cheek,0]) cube([pw+2*eps,stock-cheek+eps,depth+eps]);
        along_y(x+pw/2,-eps,zpin,bore,cheek+2*eps);
    }
    module plate() translate([0,0,lift]) difference() {
        translate([0,pf,clr]) cube([len,stock-pf,depth-clr]);
        for (x=xs) along_y(x+pw/2,pf-eps,zpin,bore,pin+clr+eps);
    }
    module peg_at(x) {
        along_y(x+pw/2,-tail-withdraw,zpin,peg,tail+pf+pin);
    }
    if (PART == "post_a" || PART == "all") post(xs[0]);
    if (PART == "post_b" || PART == "all") post(xs[1]);
    if (PART == "plate" || PART == "all") plate();
    if (PART == "peg_a" || PART == "all") peg_at(xs[0]);
    if (PART == "peg_b" || PART == "all") peg_at(xs[1]);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post_a\",\"post_b\",\"plate\",\"peg_a\",\"peg_b\"],",
        "\"bear\":[[\"plate\",\"post_a\"],[\"plate\",\"post_b\"],[\"peg_a\",\"post_a\"],[\"peg_a\",\"plate\"],[\"peg_b\",\"post_b\"],[\"peg_b\",\"plate\"]],",
        "\"moves\":[\"peg_a\",\"peg_b\",\"plate\"],\"stays\":[\"post_a\",\"post_b\",\"plate\"],",
        "\"motion_windows\":{\"plate_stays\":[[0,0.5]],\"plate_moves\":[0.5,1]},",
        "\"clr\":",clr,",\"print\":{\"post_a\":\"+y\",\"post_b\":\"+y\",\"plate\":\"-y\",\"peg_a\":\"+y\",\"peg_b\":\"+y\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=",stock," plate_length=",len," plate_width=",stock-pf,
        " plate_depth=",depth-clr," post_width=",pw," post_height=",below+depth,
        " cheek=",cheek," seat_width=",stock-cheek," seat_gap=",clr," cheek_gap=",clr,
        " peg_d=",peg," bore_d=",bore," engagement=",pin," blind_end_gap=",clr,
        " peg_length=",tail+pf+pin," withdrawal=",withdraw," withdrawal_max=",pf+pin+clr,
        " plate_lift=",lift," fit_verified=0 dogbones_needed=0 dogbone_enabled=",dogbone));
    if (EMIT) echo("CNC", str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
plate_in_post_rebates(EMIT=true, FACETS=$fn);
